"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button, Card, Field, Notice, download, inputCls } from "@/components/ui";
import { buildLabelPdf, type LabelJob } from "@/lib/pdf/crop";
import {
  cellRect,
  loadPdf,
  PdfReadError,
  renderRegion,
  type LoadedPdf,
} from "@/lib/pdf/read";
import {
  DEFAULT_LABEL_PREFS,
  loadLabelPrefs,
  saveLabelPrefs,
  type LabelPrefs,
} from "@/lib/storage";
import { track } from "@/lib/analytics";
import { t } from "@/lib/i18n";
import type { MarketplaceId } from "@/config/marketplaces";

interface Item {
  id: string;
  source: number;
  page: number;
  row: number;
  col: number;
  courier: string | null;
  sortKey: string | null;
  hasText: boolean;
}

const GRIDS: Record<string, [number, number]> = {
  "1x1": [1, 1],
  "1x2": [1, 2],
  "2x1": [2, 1],
  "2x2": [2, 2],
};
const PREVIEW_LIMIT = 60;
const MAX_FILE_MB = 60;

function CanvasView({ canvas }: { canvas: HTMLCanvasElement }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.replaceChildren(canvas);
  }, [canvas]);
  return <div ref={ref} className="[&>canvas]:h-auto [&>canvas]:w-full" />;
}

export function LabelTool({ marketplace }: { marketplace: MarketplaceId }) {
  const L = t.labelTool;
  const [prefs, setPrefs] = useState<LabelPrefs>(DEFAULT_LABEL_PREFS);
  const [sources, setSources] = useState<ArrayBuffer[]>([]);
  const [loaded, setLoaded] = useState<LoadedPdf[]>([]);
  const [removed, setRemoved] = useState<Set<string>>(new Set());
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [thumbs, setThumbs] = useState<Record<string, HTMLCanvasElement>>({});
  const [dragging, setDragging] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPrefs(loadLabelPrefs());
  }, []);

  const update = (patch: Partial<LabelPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveLabelPrefs(next);
  };

  const [rows, cols] = GRIDS[prefs.grid] ?? [1, 1];
  const insets = useMemo(
    () => ({
      top: prefs.insetTop,
      right: prefs.insetRight,
      bottom: prefs.insetBottom,
      left: prefs.insetLeft,
    }),
    [prefs.insetTop, prefs.insetRight, prefs.insetBottom, prefs.insetLeft],
  );

  const items = useMemo(() => {
    const list: Item[] = [];
    loaded.forEach((pdf, s) =>
      pdf.pages.forEach((p) => {
        for (let r = 0; r < rows; r++)
          for (let c = 0; c < cols; c++)
            list.push({
              id: `${s}-${p.index}-${r}-${c}`,
              source: s,
              page: p.index,
              row: r,
              col: c,
              courier: p.courier,
              sortKey: p.sortKey,
              hasText: p.hasText,
            });
      }),
    );
    if (prefs.sortBy === "courier")
      list.sort((a, b) => (a.courier ?? "~").localeCompare(b.courier ?? "~"));
    if (prefs.sortBy === "key")
      list.sort((a, b) =>
        (a.sortKey ?? "~").localeCompare(b.sortKey ?? "~", undefined, { numeric: true }),
      );
    return list;
  }, [loaded, rows, cols, prefs.sortBy]);

  const kept = items.filter((i) => !removed.has(i.id));
  const imageOnly = loaded.reduce(
    (n, p) => n + p.pages.filter((x) => !x.hasText).length,
    0,
  );

  const addFiles = useCallback(
    async (files: FileList | File[]) => {
      const errs: string[] = [];
      const list = Array.from(files);
      if (!started.current && list.length) {
        started.current = true;
        track("tool_started", { marketplace });
      }
      setBusy(L.reading);
      setProgress(0);
      const newSources: ArrayBuffer[] = [];
      const newLoaded: LoadedPdf[] = [];
      for (const f of list) {
        const label = `File ${newSources.length + sources.length + 1}`;
        if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) {
          errs.push(`${label}: ${L.notPdf}`);
          continue;
        }
        if (f.size > MAX_FILE_MB * 1024 * 1024) {
          errs.push(`${label}: ${L.tooBig(MAX_FILE_MB)}`);
          continue;
        }
        try {
          const buf = await f.arrayBuffer();
          const pdf = await loadPdf(buf, { keyRegex: prefs.keyRegex }, (d, n) =>
            setProgress(d / n),
          );
          newSources.push(buf);
          newLoaded.push(pdf);
        } catch (e) {
          errs.push(`${label}: ${e instanceof PdfReadError ? e.message : L.unreadable}`);
        }
      }
      setSources((s) => [...s, ...newSources]);
      setLoaded((l) => [...l, ...newLoaded]);
      setErrors(errs);
      setBusy(null);
    },
    [L, marketplace, prefs.keyRegex, sources.length],
  );

  // Render previews (first PREVIEW_LIMIT labels only, to stay light on phones).
  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const next: Record<string, HTMLCanvasElement> = {};
      for (const it of items.slice(0, PREVIEW_LIMIT)) {
        if (cancelled) return;
        try {
          next[it.id] = await renderRegion(
            loaded[it.source].doc,
            it.page,
            cellRect(rows, cols, it.row, it.col, insets),
            220,
          );
        } catch {
          /* a failed preview must not block the rest */
        }
      }
      if (!cancelled) setThumbs(next);
    };
    const h = setTimeout(run, 250);
    return () => {
      cancelled = true;
      clearTimeout(h);
    };
  }, [items, loaded, rows, cols, insets]);

  const make = async () => {
    setBusy(L.building);
    setProgress(0);
    try {
      const jobs: LabelJob[] = kept.map((i) => ({
        source: i.source,
        page: i.page,
        rect: cellRect(rows, cols, i.row, i.col, insets),
      }));
      const bytes = await buildLabelPdf(sources, jobs, (d, n) => setProgress(d / n));
      download(bytes, "labels-4x6.pdf");
      track("tool_completed", { marketplace });
      track("feature_used", { feature: "crop" });
    } catch {
      setErrors([L.buildFailed]);
    } finally {
      setBusy(null);
    }
  };

  const reset = () => {
    setSources([]);
    setLoaded([]);
    setRemoved(new Set());
    setThumbs({});
    setErrors([]);
    started.current = false;
  };

  const pct = (k: keyof LabelPrefs, label: string) => (
    <Field label={label} htmlFor={`inset-${k}`}>
      <input
        id={`inset-${k}`}
        type="number"
        min={0}
        max={90}
        step={1}
        inputMode="numeric"
        className={inputCls}
        value={prefs[k] as number}
        onChange={(e) =>
          update({
            [k]: Math.min(90, Math.max(0, Number(e.target.value) || 0)),
          } as Partial<LabelPrefs>)
        }
      />
    </Field>
  );

  return (
    <section aria-labelledby="tool-h" className="space-y-4" data-testid="label-tool">
      <h2 id="tool-h" className="sr-only">
        {L.title}
      </h2>
      <Notice tone="warn">{L.noPreset(marketplace)}</Notice>

      <label
        htmlFor="label-files"
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void addFiles(e.dataTransfer.files);
        }}
        className={`flex min-h-40 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-6 text-center transition ${
          dragging
            ? "border-indigo-600 bg-indigo-50"
            : "border-slate-300 bg-slate-50 hover:border-indigo-400"
        }`}
      >
        <span className="text-base font-semibold text-slate-900">{L.drop}</span>
        <span className="text-sm text-slate-600">{L.dropHint}</span>
        <input
          id="label-files"
          data-testid="label-input"
          type="file"
          accept="application/pdf,.pdf"
          multiple
          className="sr-only"
          onChange={(e) => {
            if (e.target.files) void addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </label>

      {busy && (
        <div role="status" aria-live="polite">
          <p className="text-sm font-medium">{busy}</p>
          <progress className="mt-1 w-full" value={progress} max={1} />
        </div>
      )}
      {errors.map((e) => (
        <Notice key={e} tone="error">
          {e}
        </Notice>
      ))}

      <Card>
        <h2 className="mb-3 font-semibold">{L.settings}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label={L.grid} htmlFor="grid" hint={L.gridHint}>
            <select
              id="grid"
              className={inputCls}
              value={prefs.grid}
              onChange={(e) => update({ grid: e.target.value })}
            >
              <option value="1x1">1 label per page</option>
              <option value="2x1">2 labels, stacked (top / bottom)</option>
              <option value="1x2">2 labels, side by side</option>
              <option value="2x2">4 labels (2 x 2)</option>
            </select>
          </Field>
          {pct("insetTop", L.cropTop)}
          {pct("insetBottom", L.cropBottom)}
          {pct("insetLeft", L.cropLeft)}
          {pct("insetRight", L.cropRight)}
          <Field label={L.sortBy} htmlFor="sort">
            <select
              id="sort"
              className={inputCls}
              value={prefs.sortBy}
              onChange={(e) => update({ sortBy: e.target.value as LabelPrefs["sortBy"] })}
            >
              <option value="page">Original order</option>
              <option value="courier">Courier (detected from page text)</option>
              <option value="key">Custom text pattern</option>
            </select>
          </Field>
          <Field label={L.keyPattern} htmlFor="key" hint={L.keyHint}>
            <input
              id="key"
              className={inputCls}
              value={prefs.keyRegex}
              placeholder="SKU[:\s]+(\S+)"
              onChange={(e) => update({ keyRegex: e.target.value })}
            />
          </Field>
        </div>
        {prefs.sortBy === "key" && loaded.length > 0 && (
          <p className="mt-2 text-xs text-slate-600">{L.rescan}</p>
        )}
      </Card>

      {imageOnly > 0 && <Notice tone="warn">{L.imageOnly(imageOnly)}</Notice>}

      {items.length > 0 && (
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-semibold" data-testid="label-count">
              {L.count(kept.length, items.length - kept.length)}
            </p>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={reset} disabled={!!busy}>
                {L.clear}
              </Button>
              <Button
                onClick={make}
                disabled={!!busy || kept.length === 0}
                data-testid="label-download"
              >
                {L.download}
              </Button>
            </div>
          </div>
          {items.length > PREVIEW_LIMIT && (
            <p className="mt-2 text-xs text-slate-600">{L.previewLimit(PREVIEW_LIMIT)}</p>
          )}
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {items.map((it) => {
              const gone = removed.has(it.id);
              return (
                <li
                  key={it.id}
                  className={`rounded-lg border p-2 ${gone ? "opacity-40" : "bg-white"}`}
                >
                  <div className="aspect-[2/3] overflow-hidden rounded bg-slate-100">
                    {thumbs[it.id] && <CanvasView canvas={thumbs[it.id]} />}
                  </div>
                  <p className="mt-1 truncate text-xs text-slate-600">
                    {it.courier ?? L.unknownCourier}
                  </p>
                  <button
                    type="button"
                    className="mt-1 min-h-9 w-full rounded border border-slate-300 text-xs font-medium hover:bg-slate-50"
                    onClick={() =>
                      setRemoved((r) => {
                        const n = new Set(r);
                        if (n.has(it.id)) n.delete(it.id);
                        else n.add(it.id);
                        return n;
                      })
                    }
                  >
                    {gone ? L.restore : L.remove}
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </section>
  );
}
