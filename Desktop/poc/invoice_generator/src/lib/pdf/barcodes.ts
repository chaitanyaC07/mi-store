import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import JsBarcode from "jsbarcode";
import {
  MM_TO_PT,
  cellPosition,
  pageCount,
  type SheetLayout,
} from "@/lib/barcode/layouts";

export type BarcodeFormat = "CODE128" | "EAN13";

/** Renders a barcode to PNG bytes using a canvas (browser only). */
export function barcodePng(value: string, format: BarcodeFormat): Uint8Array {
  const canvas = document.createElement("canvas");
  JsBarcode(canvas, value, {
    format,
    displayValue: false,
    margin: 0,
    width: 3,
    height: 100,
  });
  const b64 = canvas.toDataURL("image/png").split(",")[1];
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export interface BarcodeItem {
  caption: string;
  value: string;
}

/** Physical sizes are exact (mm -> pt), so printing at 100% / "actual size" is accurate. */
export async function buildBarcodePdf(
  items: BarcodeItem[],
  format: BarcodeFormat,
  layout: SheetLayout,
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pw = layout.pageWmm * MM_TO_PT;
  const ph = layout.pageHmm * MM_TO_PT;
  const pages = Array.from({ length: pageCount(layout, items.length) }, () =>
    doc.addPage([pw, ph]),
  );
  const cache = new Map<string, Awaited<ReturnType<typeof doc.embedPng>>>();

  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const pos = cellPosition(layout, i);
    const page = pages[pos.page];
    const x = pos.xMm * MM_TO_PT;
    const w = layout.labelWmm * MM_TO_PT;
    const h = layout.labelHmm * MM_TO_PT;
    const top = ph - pos.yMmFromTop * MM_TO_PT;
    const pad = Math.min(w, h) * 0.06;

    let img = cache.get(it.value);
    if (!img) {
      img = await doc.embedPng(barcodePng(it.value, format));
      cache.set(it.value, img);
    }
    const captionSize = Math.max(5, Math.min(9, h * 0.11));
    const textH = captionSize * 2.3;
    const bw = w - 2 * pad;
    const bh = Math.max(4, h - 2 * pad - textH);
    page.drawImage(img, { x: x + pad, y: top - pad - bh, width: bw, height: bh });
    const line1 = it.value;
    page.drawText(line1, {
      x: x + (w - font.widthOfTextAtSize(line1, captionSize)) / 2,
      y: top - pad - bh - captionSize - 1,
      size: captionSize,
      font,
      color: rgb(0, 0, 0),
    });
    if (it.caption) {
      const cap = it.caption.replace(/[^\x20-\x7e]/g, "?").slice(0, 40);
      page.drawText(cap, {
        x: x + (w - font.widthOfTextAtSize(cap, captionSize)) / 2,
        y: top - pad - bh - captionSize * 2 - 2,
        size: captionSize,
        font,
        color: rgb(0.2, 0.2, 0.2),
      });
    }
  }
  return doc.save();
}
