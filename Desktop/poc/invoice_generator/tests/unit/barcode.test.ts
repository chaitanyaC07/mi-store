import { describe, expect, it } from "vitest";
import { ean13CheckDigit, validateCode128, validateEan13 } from "@/lib/barcode/ean13";
import { parseBarcodeCsv } from "@/lib/barcode/csv";
import { LAYOUTS, cellPosition, pageCount, perPage } from "@/lib/barcode/layouts";

describe("EAN-13", () => {
  it("computes known check digits", () => {
    expect(ean13CheckDigit("400638133393")).toBe(1);
    expect(ean13CheckDigit("590123412345")).toBe(7);
  });
  it("validates", () => {
    expect(validateEan13("4006381333931")).toBeNull();
    expect(validateEan13("4006381333932")).toMatch(/Check digit should be 1/);
    expect(validateEan13("123")).toMatch(/13 digits/);
  });
  it("validates Code 128", () => {
    expect(validateCode128("SKU-001")).toBeNull();
    expect(validateCode128("")).not.toBeNull();
    expect(validateCode128("नमस्ते")).not.toBeNull();
  });
});

describe("CSV", () => {
  it("parses rows, header and errors", () => {
    const r = parseBarcodeCsv('sku,value,copies\nA,"X,1",3\nB,,1\nC,Y,0\nD,Z\n');
    expect(r.rows).toEqual([
      { sku: "A", value: "X,1", copies: 3 },
      { sku: "D", value: "Z", copies: 1 },
    ]);
    expect(r.errors).toHaveLength(2);
  });
});

describe("layouts", () => {
  it("positions cells across pages", () => {
    const l = LAYOUTS.find((x) => x.id === "a4-3x7")!;
    expect(perPage(l)).toBe(21);
    expect(cellPosition(l, 0)).toMatchObject({
      page: 0,
      xMm: l.marginLeftMm,
      yMmFromTop: l.marginTopMm,
    });
    expect(cellPosition(l, 3).yMmFromTop).toBeCloseTo(l.marginTopMm + l.labelHmm);
    expect(cellPosition(l, 21).page).toBe(1);
    expect(pageCount(l, 22)).toBe(2);
  });
  it("fits every layout on its page", () => {
    for (const l of LAYOUTS) {
      const w = l.marginLeftMm + l.cols * l.labelWmm + (l.cols - 1) * l.gapXmm;
      const h = l.marginTopMm + l.rows * l.labelHmm + (l.rows - 1) * l.gapYmm;
      expect(w).toBeLessThanOrEqual(l.pageWmm + 0.01);
      expect(h).toBeLessThanOrEqual(l.pageHmm + 0.01);
    }
  });
});
