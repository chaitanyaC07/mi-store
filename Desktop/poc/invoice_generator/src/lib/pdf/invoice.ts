import { PDFDocument, PDFFont, PDFPage, StandardFonts, rgb } from "pdf-lib";
import { amountInWords, formatINR, stateName, type LineTax } from "@/lib/tax";

export interface InvoiceLine {
  description: string;
  hsn: string;
  quantity: number;
  unitPricePaise: number;
  ratePercent: number;
  tax: LineTax;
}

export interface InvoiceData {
  seller: { name: string; address: string; gstin: string; stateCode: string };
  invoiceNumber: string;
  /** dd/mm/yyyy */
  date: string;
  /** Buyer details exist only in memory while the PDF is built. */
  buyer: { name: string; address: string; stateCode: string };
  lines: InvoiceLine[];
  totals: LineTax;
  intra: boolean;
}

const A4: [number, number] = [595.28, 841.89];
const M = 36;

/** Standard PDF fonts only cover WinAnsi. Replace anything else so embedding never throws. */
export function winAnsi(s: string): string {
  return s.replace(/[\r\n\t]+/g, " ").replace(/[^\x20-\x7e\xa0-\xff]/g, "?");
}

function wrap(text: string, font: PDFFont, size: number, maxW: number): string[] {
  const words = winAnsi(text).split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const t = cur ? cur + " " + w : w;
    if (font.widthOfTextAtSize(t, size) > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

export async function buildInvoicePdf(invoices: InvoiceData[]): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  for (const inv of invoices) drawInvoice(doc.addPage(A4), font, bold, inv);
  return doc.save();
}

function drawInvoice(page: PDFPage, font: PDFFont, bold: PDFFont, inv: InvoiceData) {
  const W = A4[0];
  let y = A4[1] - M;
  const text = (s: string, x: number, yy: number, size = 9, f = font) =>
    page.drawText(winAnsi(s), { x, y: yy, size, font: f, color: rgb(0.1, 0.1, 0.1) });
  const right = (s: string, xr: number, yy: number, size = 9, f = font) =>
    text(s, xr - f.widthOfTextAtSize(winAnsi(s), size), yy, size, f);
  const block = (s: string, x: number, yy: number, maxW: number, size = 9) => {
    let cy = yy;
    for (const l of wrap(s, font, size, maxW)) {
      text(l, x, cy, size);
      cy -= size + 3;
    }
    return cy;
  };

  text("TAX INVOICE", M, y, 16, bold);
  right(`Invoice No: ${inv.invoiceNumber}`, W - M, y, 10, bold);
  y -= 16;
  right(`Date: ${inv.date}`, W - M, y, 10);
  y -= 22;

  const colW = (W - 2 * M - 20) / 2;
  text("Sold by", M, y, 8, bold);
  text("Bill to / Ship to", M + colW + 20, y, 8, bold);
  y -= 13;
  text(inv.seller.name, M, y, 10, bold);
  text(inv.buyer.name, M + colW + 20, y, 10, bold);
  y -= 13;
  const ly = block(inv.seller.address, M, y, colW);
  const ry = block(inv.buyer.address, M + colW + 20, y, colW);
  y = Math.min(ly, ry) - 2;
  text(`GSTIN: ${inv.seller.gstin}`, M, y, 9);
  text(
    `Place of supply: ${stateName(inv.buyer.stateCode) ?? inv.buyer.stateCode} (${inv.buyer.stateCode})`,
    M + colW + 20,
    y,
    9,
  );
  y -= 22;

  // Table. Columns: description, HSN, qty, rate, taxable, tax%, CGST/IGST, SGST, total
  const cols = [
    { h: "Description", w: 150, a: "l" },
    { h: "HSN", w: 45, a: "l" },
    { h: "Qty", w: 28, a: "r" },
    { h: "Taxable", w: 60, a: "r" },
    { h: "Rate", w: 32, a: "r" },
    { h: inv.intra ? "CGST" : "IGST", w: 58, a: "r" },
    { h: inv.intra ? "SGST" : "", w: 58, a: "r" },
    { h: "Total", w: 0, a: "r" },
  ];
  cols[7].w = W - 2 * M - cols.slice(0, 7).reduce((a, c) => a + c.w, 0);
  const xs: number[] = [];
  let cx = M;
  for (const c of cols) {
    xs.push(cx);
    cx += c.w;
  }
  const cell = (i: number, s: string, yy: number, f = font, size = 8.5) => {
    if (cols[i].a === "r") right(s, xs[i] + cols[i].w - 4, yy, size, f);
    else text(s, xs[i] + 4, yy, size, f);
  };

  page.drawRectangle({
    x: M,
    y: y - 4,
    width: W - 2 * M,
    height: 16,
    color: rgb(0.93, 0.93, 0.93),
  });
  cols.forEach((c, i) => cell(i, c.h, y, bold, 8));
  y -= 18;
  for (const l of inv.lines) {
    const descLines = wrap(l.description, font, 8.5, cols[0].w - 8);
    cell(1, l.hsn, y);
    cell(2, String(l.quantity), y);
    cell(3, formatINR(l.tax.taxablePaise), y);
    cell(4, `${l.ratePercent}%`, y);
    cell(5, formatINR(inv.intra ? l.tax.cgstPaise : l.tax.igstPaise), y);
    if (inv.intra) cell(6, formatINR(l.tax.sgstPaise), y);
    cell(7, formatINR(l.tax.totalPaise), y);
    descLines.forEach((dl, k) => text(dl, xs[0] + 4, y - k * 11, 8.5));
    y -= Math.max(1, descLines.length) * 11 + 5;
    page.drawLine({
      start: { x: M, y: y + 7 },
      end: { x: W - M, y: y + 7 },
      thickness: 0.4,
      color: rgb(0.8, 0.8, 0.8),
    });
    if (y < 140) break; // single-page invoices; long orders are rare for small sellers
  }

  y -= 6;
  const t = inv.totals;
  cell(0, "Total", y, bold);
  cell(3, formatINR(t.taxablePaise), y, bold);
  cell(5, formatINR(inv.intra ? t.cgstPaise : t.igstPaise), y, bold);
  if (inv.intra) cell(6, formatINR(t.sgstPaise), y, bold);
  cell(7, formatINR(t.totalPaise), y, bold);
  y -= 22;
  text(`Amount in words: ${amountInWords(t.totalPaise)}`, M, y, 9, bold);
  y -= 30;
  text("Amounts in INR.", M, y, 8);

  const note =
    "This invoice is issued by the seller named above. The seller is responsible for the accuracy of this invoice, " +
    "including GSTIN, HSN codes, tax rates and amounts. It was generated with a free tool and is not tax advice.";
  let fy = 56;
  for (const l of wrap(note, font, 7.5, W - 2 * M)) {
    text(l, M, fy, 7.5);
    fy -= 10;
  }
}
