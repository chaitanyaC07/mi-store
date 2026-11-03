"use client";

import { useEffect, useRef, useState } from "react";
import JsBarcode from "jsbarcode";
import { Button, Card, Field, Notice, download, inputCls } from "@/components/ui";
import {
  buildBarcodePdf,
  type BarcodeFormat,
  type BarcodeItem,
} from "@/lib/pdf/barcodes";
import { validateCode128, validateEan13 } from "@/lib/barcode/ean13";
import { parseBarcodeCsv } from "@/lib/barcode/csv";
import { LAYOUTS, perPage } from "@/lib/barcode/layouts";
import { track } from "@/lib/analytics";
import { t } from "@/lib/i18n";

const MAX_LABELS = 2000;

export function BarcodeTool() {
  const B = t.barcodeTool;
  const [format, setFormat] = useState<BarcodeFormat>("CODE128");
  const [layoutId, setLayoutId] = useState(LAYOUTS[0].id);
  const [value, setValue] = useState("");
  const [caption, setCaption] = useState("");
  const [copies, setCopies] = useState(1);
  const [csvItems, setCsvItems] = useState<BarcodeItem[]>([]);
  const [csvErrors, setCsvErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const layout = LAYOUTS.find((l) => l.id === layoutId)!;
  const check = !value
    ? null
    : format === "EAN13"
      ? validateEan13(value)
      : validateCode128(value);

  useEffect(() => {
    if (!svgRef.current) return;
    if (!value || check) {
      svgRef.current.replaceChildren();
      return;
    }
    try {
      JsBarcode(svgRef.current, value, {
        format,
        displayValue: true,
        margin: 4,
        height: 70,
        fontSize: 14,
      });
    } catch {
      svgRef.current.replaceChildren();
    }
  }, [value, format, check]);

  // Validate batch rows against the chosen format.
  const batchProblems: string[] = [];
  const validCsv: BarcodeItem[] = [];
  for (const it of csvItems) {
    const msg = format === "EAN13" ? validateEan13(it.value) : validateCode128(it.value);
    if (msg) batchProblems.push(`"${it.value}": ${msg}`);
    else validCsv.push(it);
  }

  const items: BarcodeItem[] = [
    ...(value && !check
      ? Array.from({ length: copies }, () => ({ caption, value }))
      : []),
    ...validCsv,
  ];

  const make = async () => {
    setError(null);
    if (items.length === 0) return setError(B.nothing);
    if (items.length > MAX_LABELS) return setError(B.tooMany(MAX_LABELS));
    setBusy(true);
    try {
      download(await buildBarcodePdf(items, format, layout), "barcodes.pdf");
      track("tool_started", { marketplace: "none" });
      track("tool_completed", { marketplace: "none" });
      track("feature_used", { feature: "barcode" });
    } catch {
      setError(B.failed);
    } finally {
      setBusy(false);
    }
  };

  const onCsv = async (f: File) => {
    const r = parseBarcodeCsv(await f.text());
    const expanded = r.rows.flatMap((row) =>
      Array.from({ length: row.copies }, () => ({ caption: row.sku, value: row.value })),
    );
    setCsvItems(expanded);
    setCsvErrors(r.errors);
  };

  return (
    <section className="space-y-4" data-testid="barcode-tool" aria-label={B.title}>
      <Notice tone="info">{B.ownStock}</Notice>
      <Card>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={B.format} htmlFor="fmt">
            <select
              id="fmt"
              className={inputCls}
              value={format}
              onChange={(e) => setFormat(e.target.value as BarcodeFormat)}
            >
              <option value="CODE128">Code 128 (letters and numbers)</option>
              <option value="EAN13">EAN-13 (13 digits)</option>
            </select>
          </Field>
          <Field label={B.layout} htmlFor="lay" hint={B.layoutHint(perPage(layout))}>
            <select
              id="lay"
              className={inputCls}
              value={layoutId}
              onChange={(e) => setLayoutId(e.target.value)}
            >
              {LAYOUTS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label={B.value} htmlFor="val" error={check}>
            <input
              id="val"
              data-testid="barcode-value"
              className={inputCls}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={format === "EAN13" ? "4006381333931" : "SKU-001"}
            />
          </Field>
          <Field label={B.caption} htmlFor="cap">
            <input
              id="cap"
              className={inputCls}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
            />
          </Field>
          <Field label={B.copies} htmlFor="cop">
            <input
              id="cop"
              type="number"
              min={1}
              max={500}
              className={inputCls}
              value={copies}
              onChange={(e) =>
                setCopies(Math.min(500, Math.max(1, Number(e.target.value) || 1)))
              }
            />
          </Field>
        </div>
        <div
          className="mt-4 flex min-h-24 items-center justify-center rounded-lg bg-slate-50 p-2"
          aria-live="polite"
        >
          <svg
            ref={svgRef}
            role="img"
            aria-label="Barcode preview"
            className="max-h-28 max-w-full"
          />
          {(!value || check) && (
            <span className="text-sm text-slate-600">{B.previewEmpty}</span>
          )}
        </div>
      </Card>

      <Card>
        <h2 className="font-semibold">{B.csvTitle}</h2>
        <p className="mt-1 text-sm text-slate-600">{B.csvHelp}</p>
        <label className="mt-3 inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-slate-300 px-4 text-sm font-semibold hover:bg-slate-50">
          {B.chooseCsv}
          <input
            data-testid="barcode-csv"
            type="file"
            accept=".csv,text/csv"
            className="sr-only"
            onChange={(e) => e.target.files?.[0] && void onCsv(e.target.files[0])}
          />
        </label>
        {csvItems.length > 0 && (
          <p className="mt-2 text-sm">{B.csvLoaded(validCsv.length)}</p>
        )}
        {[...csvErrors, ...batchProblems].slice(0, 8).map((m) => (
          <p key={m} className="mt-1 text-sm text-red-700" role="alert">
            {m}
          </p>
        ))}
      </Card>

      {!layout.verified && <Notice tone="warn">{B.unverified}</Notice>}
      {error && <Notice tone="error">{error}</Notice>}
      <Button
        onClick={make}
        disabled={busy}
        data-testid="barcode-download"
        className="w-full sm:w-auto"
      >
        {busy ? B.working : B.download(items.length)}
      </Button>
      <p className="text-xs text-slate-600">{B.printNote}</p>
    </section>
  );
}
