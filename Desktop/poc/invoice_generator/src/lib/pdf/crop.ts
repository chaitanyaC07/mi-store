import { PDFDocument } from "pdf-lib";
import type { CropRect } from "./read";

export const LABEL_W_PT = 4 * 72; // 4 in
export const LABEL_H_PT = 6 * 72; // 6 in

export interface LabelJob {
  /** Index into the sources array passed to buildLabelPdf. */
  source: number;
  page: number;
  rect: CropRect;
}

/**
 * Builds one PDF with a 4x6 page per label. The chosen region of the source page is scaled
 * (never stretched) to fit the 4x6 page and centred. Runs in chunks so the UI stays alive.
 */
export async function buildLabelPdf(
  sources: ArrayBuffer[],
  jobs: LabelJob[],
  onProgress?: (done: number, total: number) => void,
): Promise<Uint8Array> {
  const out = await PDFDocument.create();
  const loaded = await Promise.all(
    sources.map((s) => PDFDocument.load(s, { ignoreEncryption: false })),
  );

  for (let i = 0; i < jobs.length; i++) {
    const job = jobs[i];
    const srcPage = loaded[job.source].getPage(job.page);
    const { width, height } = srcPage.getSize();
    const left = job.rect.x0 * width;
    const right = job.rect.x1 * width;
    const top = height - job.rect.y0 * height; // PDF origin is bottom-left
    const bottom = height - job.rect.y1 * height;
    const w = right - left;
    const h = top - bottom;
    if (w <= 0 || h <= 0) throw new Error("Crop region is empty");

    const embedded = await out.embedPage(srcPage, { left, right, top, bottom });
    const scale = Math.min(LABEL_W_PT / w, LABEL_H_PT / h);
    const dw = w * scale;
    const dh = h * scale;
    const page = out.addPage([LABEL_W_PT, LABEL_H_PT]);
    page.drawPage(embedded, {
      x: (LABEL_W_PT - dw) / 2,
      y: (LABEL_H_PT - dh) / 2,
      width: dw,
      height: dh,
    });
    onProgress?.(i + 1, jobs.length);
    if (i % 10 === 9) await new Promise((r) => setTimeout(r, 0));
  }
  return out.save();
}

/** Interleaves pages: label 1, invoice 1, label 2, invoice 2, ... (by position only). */
export async function interleavePdfs(a: Uint8Array, b: Uint8Array): Promise<Uint8Array> {
  const [da, db] = await Promise.all([PDFDocument.load(a), PDFDocument.load(b)]);
  const out = await PDFDocument.create();
  const n = Math.max(da.getPageCount(), db.getPageCount());
  for (let i = 0; i < n; i++) {
    if (i < da.getPageCount()) out.addPage((await out.copyPages(da, [i]))[0]);
    if (i < db.getPageCount()) out.addPage((await out.copyPages(db, [i]))[0]);
  }
  return out.save();
}
