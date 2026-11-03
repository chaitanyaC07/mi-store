"use client";

import { useEffect, useMemo, useState } from "react";
import { Button, Card, Field, Notice, download, inputCls } from "@/components/ui";
import { buildInvoicePdf, type InvoiceData, type InvoiceLine } from "@/lib/pdf/invoice";
import { interleavePdfs } from "@/lib/pdf/crop";
import { parseCsv } from "@/lib/barcode/csv";
import {
  GST_STATES,
  calcLine,
  formatInvoiceNumber,
  formatINR,
  isIntraState,
  rupeesToPaise,
  sumLines,
  validateGstin,
  validateSeries,
} from "@/lib/tax";
import {
  DEFAULT_SELLER,
  DEFAULT_SERIES,
  clearAllData,
  loadCatalogue,
  loadSeller,
  loadSeries,
  saveCatalogue,
  saveSeller,
  saveSeries,
  type CatalogueItem,
  type SellerProfile,
  type SeriesSetting,
} from "@/lib/storage";
import { track } from "@/lib/analytics";
import { t } from "@/lib/i18n";

const SAMPLE_ORDERS =
  "order_id,sku,qty,price,buyer_name,buyer_address,buyer_state_code\nA1,SKU-001,1,499,Sample Buyer,12 Sample Street Sample City 400001,27\n";

function todayDdMmYyyy(): string {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

function csvEscape(s: string): string {
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function InvoiceTool() {
  const I = t.invoiceTool;
  const [seller, setSeller] = useState<SellerProfile>(DEFAULT_SELLER);
  const [catalogue, setCatalogue] = useState<CatalogueItem[]>([]);
  const [series, setSeries] = useState<SeriesSetting>(DEFAULT_SERIES);
  // Orders (with buyer details) live only in this component's memory.
  const [ordersCsv, setOrdersCsv] = useState("");
  const [defaultBuyerState, setDefaultBuyerState] = useState("");
  const [inclusive, setInclusive] = useState(true);
  const [labelPdf, setLabelPdf] = useState<Uint8Array | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [missing, setMissing] = useState<string[]>([]);
  const [done, setDone] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    setSeller(loadSeller());
    setCatalogue(loadCatalogue());
    setSeries(loadSeries());
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const gst = useMemo(
    () => (seller.gstin ? validateGstin(seller.gstin) : null),
    [seller.gstin],
  );
  const seriesError = validateSeries(series);

  const updSeller = (p: Partial<SellerProfile>) => {
    const n = { ...seller, ...p };
    setSeller(n);
    saveSeller(n);
  };
  const updSeries = (p: Partial<SeriesSetting>) => {
    const n = { ...series, ...p };
    setSeries(n);
    saveSeries(n);
  };
  const updCat = (rows: CatalogueItem[]) => {
    setCatalogue(rows);
    saveCatalogue(rows);
  };
  const setItem = (i: number, p: Partial<CatalogueItem>) =>
    updCat(catalogue.map((c, k) => (k === i ? { ...c, ...p } : c)));

  const exportCatalogue = () => {
    const csv =
      "sku,description,hsn,gst_rate,price\n" +
      catalogue
        .map((c) =>
          [c.sku, c.description, c.hsn, c.ratePercent, (c.pricePaise / 100).toFixed(2)]
            .map((x) => csvEscape(String(x)))
            .join(","),
        )
        .join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "catalogue.csv";
    a.click();
  };

  const importCatalogue = async (file: File) => {
    const rows = parseCsv(await file.text());
    const start = rows[0]?.[0]?.trim().toLowerCase() === "sku" ? 1 : 0;
    const out: CatalogueItem[] = [];
    const errs: string[] = [];
    for (let i = start; i < rows.length; i++) {
      const [sku = "", description = "", hsn = "", rate = "0", price = "0"] = rows[i].map(
        (x) => x.trim(),
      );
      const r = Number(rate);
      const p = Number(price);
      if (!sku || !Number.isFinite(r) || !Number.isFinite(p)) {
        errs.push(`Catalogue row ${i + 1} skipped`);
        continue;
      }
      out.push({ sku, description, hsn, ratePercent: r, pricePaise: rupeesToPaise(p) });
    }
    updCat(out);
    setErrors(errs);
  };

  const generate = async () => {
    const errs: string[] = [];
    setDone(null);
    setMissing([]);
    if (!seller.businessName.trim() || !seller.address.trim()) errs.push(I.errSeller);
    if (!gst || !gst.valid) errs.push(I.errGstin);
    if (seriesError) errs.push(seriesError);
    const parsed = parseCsv(ordersCsv);
    const start = parsed[0]?.[0]?.trim().toLowerCase() === "order_id" ? 1 : 0;
    if (parsed.length - start < 1) errs.push(I.errNoOrders);
    if (errs.length) return setErrors(errs);

    const sellerState = gst && gst.valid ? gst.stateCode : seller.stateCode;
    const bySku = new Map(catalogue.map((c) => [c.sku.toLowerCase(), c]));
    const groups = new Map<string, InvoiceData>();
    const unknown = new Set<string>();
    const order: string[] = [];

    for (let i = start; i < parsed.length; i++) {
      const [
        orderId = "",
        sku = "",
        qty = "1",
        price = "",
        name = "",
        address = "",
        st = "",
      ] = parsed[i].map((x) => x.trim());
      const row = i + 1;
      const item = bySku.get(sku.toLowerCase());
      if (!item) {
        unknown.add(sku || "(blank SKU)");
        continue;
      }
      const stateCode = st || defaultBuyerState;
      if (!GST_STATES[stateCode]) {
        errs.push(I.errState(row));
        continue;
      }
      const q = Number(qty || "1");
      const unitPaise = price ? rupeesToPaise(price) : item.pricePaise;
      if (!Number.isInteger(q) || q < 1 || !Number.isFinite(unitPaise) || unitPaise < 0) {
        errs.push(I.errRow(row));
        continue;
      }
      const intra = isIntraState(sellerState, stateCode);
      const tax = calcLine(
        {
          unitPricePaise: unitPaise,
          quantity: q,
          ratePercent: item.ratePercent,
          priceIncludesTax: inclusive,
        },
        intra,
      );
      const line: InvoiceLine = {
        description: item.description || item.sku,
        hsn: item.hsn,
        quantity: q,
        unitPricePaise: unitPaise,
        ratePercent: item.ratePercent,
        tax,
      };
      const key = orderId || `row-${row}`;
      let inv = groups.get(key);
      if (!inv) {
        inv = {
          seller: {
            name: seller.businessName,
            address: seller.address,
            gstin: seller.gstin.toUpperCase(),
            stateCode: sellerState,
          },
          invoiceNumber: "",
          date: todayDdMmYyyy(),
          buyer: { name: name || "Customer", address, stateCode },
          lines: [],
          totals: sumLines([]),
          intra,
        };
        groups.set(key, inv);
        order.push(key);
      }
      inv.lines.push(line);
    }

    if (unknown.size) setMissing([...unknown]);
    if (unknown.size || errs.length) {
      if (unknown.size) errs.unshift(I.errUnknownSku);
      return setErrors(errs);
    }

    setBusy(true);
    try {
      const invoices = order.map((k, n) => {
        const inv = groups.get(k)!;
        inv.invoiceNumber = formatInvoiceNumber(series, n);
        inv.totals = sumLines(inv.lines.map((l) => l.tax));
        return inv;
      });
      let bytes = await buildInvoicePdf(invoices);
      let name = "invoices.pdf";
      if (labelPdf) {
        bytes = await interleavePdfs(labelPdf, bytes);
        name = "labels-and-invoices.pdf";
      }
      download(bytes, name);
      updSeries({ next: series.next + invoices.length });
      setErrors([]);
      setDone(
        I.done(
          invoices.length,
          formatINR(sumLines(invoices.map((x) => x.totals)).totalPaise),
        ),
      );
      track("tool_completed", { marketplace: "none" });
      track("feature_used", { feature: "invoice" });
    } catch {
      setErrors([I.errBuild]);
    } finally {
      setBusy(false);
      // Buyer details are discarded as soon as the PDF is built.
      setOrdersCsv("");
    }
  };

  const downloadTemplate = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([SAMPLE_ORDERS], { type: "text/csv" }));
    a.download = "orders-template.csv";
    a.click();
  };

  return (
    <section className="space-y-4" data-testid="invoice-tool" aria-label={I.title}>
      <Notice tone="warn">{I.disclaimer}</Notice>

      <Card>
        <h2 className="mb-3 font-semibold">{I.sellerTitle}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={I.businessName} htmlFor="biz">
            <input
              id="biz"
              className={inputCls}
              value={seller.businessName}
              onChange={(e) => updSeller({ businessName: e.target.value })}
            />
          </Field>
          <Field
            label={I.gstin}
            htmlFor="gstin"
            error={seller.gstin && gst && !gst.valid ? gst.reason : null}
            hint={gst?.valid ? I.gstinOk : undefined}
          >
            <input
              id="gstin"
              className={inputCls}
              value={seller.gstin}
              maxLength={15}
              autoCapitalize="characters"
              onChange={(e) => updSeller({ gstin: e.target.value.toUpperCase() })}
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label={I.address} htmlFor="addr">
              <textarea
                id="addr"
                rows={2}
                className={inputCls}
                value={seller.address}
                onChange={(e) => updSeller({ address: e.target.value })}
              />
            </Field>
          </div>
        </div>
        <div className="mt-3">
          <Button
            variant="danger"
            onClick={() => {
              clearAllData();
              setSeller(DEFAULT_SELLER);
              setCatalogue([]);
              setSeries(DEFAULT_SERIES);
              setDone(I.deleted);
            }}
          >
            {I.deleteData}
          </Button>
          <p className="mt-1 text-xs text-slate-600">{I.storageNote}</p>
        </div>
      </Card>

      <Card>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">{I.catalogueTitle}</h2>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              onClick={() =>
                updCat([
                  ...catalogue,
                  { sku: "", description: "", hsn: "", ratePercent: 18, pricePaise: 0 },
                ])
              }
            >
              {I.addProduct}
            </Button>
            <label className="inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-slate-300 px-4 text-sm font-semibold hover:bg-slate-50">
              {I.importCsv}
              <input
                type="file"
                accept=".csv,text/csv"
                className="sr-only"
                onChange={(e) =>
                  e.target.files?.[0] && void importCatalogue(e.target.files[0])
                }
              />
            </label>
            <Button
              variant="secondary"
              onClick={exportCatalogue}
              disabled={!catalogue.length}
            >
              {I.exportCsv}
            </Button>
          </div>
        </div>
        {catalogue.length === 0 && (
          <p className="text-sm text-slate-600">{I.catalogueEmpty}</p>
        )}
        <ul className="space-y-3">
          {catalogue.map((c, i) => (
            <li
              key={i}
              className="grid gap-2 rounded-lg border border-slate-200 p-3 sm:grid-cols-6"
            >
              <Field label="SKU" htmlFor={`sku${i}`}>
                <input
                  id={`sku${i}`}
                  className={inputCls}
                  value={c.sku}
                  onChange={(e) => setItem(i, { sku: e.target.value })}
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Description" htmlFor={`d${i}`}>
                  <input
                    id={`d${i}`}
                    className={inputCls}
                    value={c.description}
                    onChange={(e) => setItem(i, { description: e.target.value })}
                  />
                </Field>
              </div>
              <Field label="HSN" htmlFor={`h${i}`}>
                <input
                  id={`h${i}`}
                  inputMode="numeric"
                  className={inputCls}
                  value={c.hsn}
                  onChange={(e) => setItem(i, { hsn: e.target.value })}
                />
              </Field>
              <Field label="GST %" htmlFor={`r${i}`}>
                <input
                  id={`r${i}`}
                  type="number"
                  min={0}
                  step="any"
                  className={inputCls}
                  value={c.ratePercent}
                  onChange={(e) => setItem(i, { ratePercent: Number(e.target.value) })}
                />
              </Field>
              <Field label="Price (Rs)" htmlFor={`p${i}`}>
                <input
                  id={`p${i}`}
                  type="number"
                  min={0}
                  step="0.01"
                  className={inputCls}
                  value={c.pricePaise / 100}
                  onChange={(e) =>
                    setItem(i, { pricePaise: rupeesToPaise(e.target.value || 0) })
                  }
                />
              </Field>
              <div className="sm:col-span-6">
                <button
                  type="button"
                  className="text-sm font-medium text-red-700 underline"
                  onClick={() => updCat(catalogue.filter((_, k) => k !== i))}
                >
                  {I.removeProduct}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <h2 className="mb-3 font-semibold">{I.seriesTitle}</h2>
        <div className="grid gap-3 sm:grid-cols-4">
          <Field label={I.prefix} htmlFor="pre" error={seriesError}>
            <input
              id="pre"
              className={inputCls}
              value={series.prefix}
              onChange={(e) => updSeries({ prefix: e.target.value })}
            />
          </Field>
          <Field label={I.nextNumber} htmlFor="nxt">
            <input
              id="nxt"
              type="number"
              min={1}
              className={inputCls}
              value={series.next}
              onChange={(e) => updSeries({ next: Number(e.target.value) })}
            />
          </Field>
          <Field label={I.padding} htmlFor="pad">
            <input
              id="pad"
              type="number"
              min={1}
              max={10}
              className={inputCls}
              value={series.padding}
              onChange={(e) => updSeries({ padding: Number(e.target.value) })}
            />
          </Field>
          <div className="self-end text-sm">
            {I.nextIs} <strong>{formatInvoiceNumber(series)}</strong>
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="mb-1 font-semibold">{I.ordersTitle}</h2>
        <p className="mb-3 text-sm text-slate-600">{I.ordersHelp}</p>
        <Field label={I.ordersLabel} htmlFor="orders">
          <textarea
            id="orders"
            data-testid="orders-input"
            rows={6}
            className={`${inputCls} font-mono`}
            value={ordersCsv}
            onChange={(e) => setOrdersCsv(e.target.value)}
            placeholder={SAMPLE_ORDERS}
          />
        </Field>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Field label={I.defaultState} htmlFor="dst" hint={I.defaultStateHint}>
            <select
              id="dst"
              className={inputCls}
              value={defaultBuyerState}
              onChange={(e) => setDefaultBuyerState(e.target.value)}
            >
              <option value="">Not set</option>
              {Object.entries(GST_STATES).map(([c, n]) => (
                <option key={c} value={c}>
                  {c} - {n}
                </option>
              ))}
            </select>
          </Field>
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={inclusive}
              onChange={(e) => setInclusive(e.target.checked)}
              className="size-5"
            />
            {I.inclusive}
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={downloadTemplate}>
            {I.template}
          </Button>
          <label className="inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-slate-300 px-4 text-sm font-semibold hover:bg-slate-50">
            {labelPdf ? I.labelsAttached : I.attachLabels}
            <input
              type="file"
              accept="application/pdf"
              className="sr-only"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                setLabelPdf(f ? new Uint8Array(await f.arrayBuffer()) : null);
              }}
            />
          </label>
        </div>
        <p className="mt-1 text-xs text-slate-600">{I.attachNote}</p>
      </Card>

      {missing.length > 0 && (
        <Notice tone="warn">
          {I.missingSkus}
          <ul className="mt-2 flex flex-wrap gap-2">
            {missing.map((m) => (
              <li key={m}>
                <Button
                  variant="secondary"
                  className="!min-h-9"
                  onClick={() =>
                    updCat([
                      ...catalogue,
                      {
                        sku: m,
                        description: "",
                        hsn: "",
                        ratePercent: 18,
                        pricePaise: 0,
                      },
                    ])
                  }
                >
                  + {m}
                </Button>
              </li>
            ))}
          </ul>
        </Notice>
      )}
      {errors.map((e) => (
        <Notice key={e} tone="error">
          {e}
        </Notice>
      ))}
      {done && <Notice tone="ok">{done}</Notice>}

      <Button
        onClick={generate}
        disabled={busy}
        data-testid="invoice-generate"
        className="w-full sm:w-auto"
      >
        {busy ? I.working : I.generate}
      </Button>
    </section>
  );
}
