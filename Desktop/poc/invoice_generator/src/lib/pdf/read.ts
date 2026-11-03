// Reads PDFs in the browser with pdf.js. Nothing leaves the device.
// Text extracted here is used only in memory to detect a courier / sort key; it is never
// stored, logged or sent anywhere.
import type { PDFDocumentProxy } from "pdfjs-dist";

type PdfJs = typeof import("pdfjs-dist");
let pdfjsPromise: Promise<PdfJs> | null = null;

export function getPdfJs(): Promise<PdfJs> {
  if (!pdfjsPromise) {
    pdfjsPromise = import("pdfjs-dist").then((m) => {
      m.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url,
      ).toString();
      return m;
    });
  }
  return pdfjsPromise;
}

// Courier names are matched as plain text anywhere on the page. This is a heuristic on
// well-known company names, not a model of any marketplace's label layout.
export const COURIER_NAMES = [
  "Delhivery",
  "Xpress Bees",
  "XpressBees",
  "Shadowfax",
  "Ecom Express",
  "Ekart",
  "Valmo",
  "Blue Dart",
  "BlueDart",
  "DTDC",
  "India Post",
  "Amazon Transport",
  "Amazon Shipping",
];

export interface PageInfo {
  /** 0-based page index within its PDF. */
  index: number;
  widthPt: number;
  heightPt: number;
  hasText: boolean;
  courier: string | null;
  sortKey: string | null;
}

export interface LoadedPdf {
  doc: PDFDocumentProxy;
  pages: PageInfo[];
}

export class PdfReadError extends Error {}

export async function loadPdf(
  data: ArrayBuffer,
  opts: { keyRegex?: string } = {},
  onProgress?: (done: number, total: number) => void,
): Promise<LoadedPdf> {
  const pdfjs = await getPdfJs();
  let doc: PDFDocumentProxy;
  try {
    // pdf.js transfers the buffer, so give it a copy.
    doc = await pdfjs.getDocument({ data: new Uint8Array(data.slice(0)) }).promise;
  } catch (e) {
    const name = (e as { name?: string }).name;
    if (name === "PasswordException")
      throw new PdfReadError("This PDF is password protected.");
    throw new PdfReadError("This file could not be read as a PDF.");
  }

  let re: RegExp | null = null;
  if (opts.keyRegex) {
    try {
      re = new RegExp(opts.keyRegex, "i");
    } catch {
      throw new PdfReadError("The sort pattern is not a valid regular expression.");
    }
  }

  const pages: PageInfo[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const vp = page.getViewport({ scale: 1 });
    const content = await page.getTextContent();
    const text = content.items.map((it) => ("str" in it ? it.str : "")).join(" ");
    const lower = text.toLowerCase();
    const courier = COURIER_NAMES.find((c) => lower.includes(c.toLowerCase())) ?? null;
    let sortKey: string | null = null;
    if (re) {
      const m = re.exec(text);
      if (m) sortKey = (m[1] ?? m[0]).trim();
    }
    pages.push({
      index: i - 1,
      widthPt: vp.width,
      heightPt: vp.height,
      hasText: text.trim().length > 0,
      courier,
      sortKey,
    });
    page.cleanup();
    onProgress?.(i, doc.numPages);
    if (i % 10 === 0) await new Promise((r) => setTimeout(r, 0)); // keep the page responsive
  }
  return { doc, pages };
}

export interface CropRect {
  /** Fractions of the page (0..1): left, top, right, bottom of the region to keep. */
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** Region of a page for a given grid cell and insets (percent, applied inside the cell). */
export function cellRect(
  rows: number,
  cols: number,
  row: number,
  col: number,
  insets: { top: number; right: number; bottom: number; left: number },
): CropRect {
  const cw = 1 / cols;
  const ch = 1 / rows;
  const x0 = col * cw;
  const y0 = row * ch;
  return {
    x0: x0 + (cw * insets.left) / 100,
    y0: y0 + (ch * insets.top) / 100,
    x1: x0 + cw - (cw * insets.right) / 100,
    y1: y0 + ch - (ch * insets.bottom) / 100,
  };
}

/** Renders the cropped region of a page to a canvas for the preview. */
export async function renderRegion(
  doc: PDFDocumentProxy,
  pageIndex: number,
  rect: CropRect,
  targetWidthPx: number,
): Promise<HTMLCanvasElement> {
  const page = await doc.getPage(pageIndex + 1);
  const base = page.getViewport({ scale: 1 });
  const regionW = (rect.x1 - rect.x0) * base.width;
  const scale = targetWidthPx / Math.max(1, regionW);
  const vp = page.getViewport({ scale });
  const full = document.createElement("canvas");
  full.width = Math.ceil(vp.width);
  full.height = Math.ceil(vp.height);
  const ctx = full.getContext("2d")!;
  await page.render({ canvasContext: ctx, canvas: full, viewport: vp }).promise;
  page.cleanup();

  const sx = rect.x0 * full.width;
  const sy = rect.y0 * full.height;
  const sw = Math.max(1, (rect.x1 - rect.x0) * full.width);
  const sh = Math.max(1, (rect.y1 - rect.y0) * full.height);
  const out = document.createElement("canvas");
  out.width = Math.ceil(sw);
  out.height = Math.ceil(sh);
  out.getContext("2d")!.drawImage(full, sx, sy, sw, sh, 0, 0, out.width, out.height);
  full.width = full.height = 0; // release memory early on low-end phones
  return out;
}
