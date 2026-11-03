import { describe, expect, it } from "vitest";
import {
  amountInWords,
  calcLine,
  formatINR,
  formatInvoiceNumber,
  gstinCheckChar,
  sumLines,
  validateGstin,
  validateSeries,
} from "@/lib/tax";

describe("GSTIN", () => {
  it("accepts a well-known valid GSTIN", () => {
    const r = validateGstin("27AAPFU0939F1ZV");
    expect(r.valid).toBe(true);
    if (r.valid) expect(r.stateCode).toBe("27");
  });
  it("computes the check char", () => expect(gstinCheckChar("27AAPFU0939F1Z")).toBe("V"));
  it("rejects bad check char, format and state", () => {
    expect(validateGstin("27AAPFU0939F1ZA").valid).toBe(false);
    expect(validateGstin("abc").valid).toBe(false);
    expect(validateGstin("28AAPFU0939F1ZV").valid).toBe(false);
  });
});

describe("calcLine", () => {
  it("splits intra-state tax into CGST + SGST (inclusive price keeps the total)", () => {
    const l = calcLine(
      { unitPricePaise: 11800, quantity: 1, ratePercent: 18, priceIncludesTax: true },
      true,
    );
    expect(l).toMatchObject({
      taxablePaise: 10000,
      cgstPaise: 900,
      sgstPaise: 900,
      igstPaise: 0,
      totalPaise: 11800,
    });
  });
  it("uses IGST for inter-state", () => {
    const l = calcLine(
      { unitPricePaise: 10000, quantity: 2, ratePercent: 12, priceIncludesTax: false },
      false,
    );
    expect(l).toMatchObject({
      taxablePaise: 20000,
      igstPaise: 2400,
      cgstPaise: 0,
      totalPaise: 22400,
    });
  });
  it("handles zero-rated items", () => {
    const l = calcLine(
      { unitPricePaise: 5000, quantity: 1, ratePercent: 0, priceIncludesTax: true },
      true,
    );
    expect(l).toMatchObject({ taxablePaise: 5000, totalTaxPaise: 0, totalPaise: 5000 });
  });
  it("rounds odd paise without losing any", () => {
    const l = calcLine(
      { unitPricePaise: 9999, quantity: 1, ratePercent: 5, priceIncludesTax: true },
      true,
    );
    expect(l.cgstPaise + l.sgstPaise).toBe(l.totalTaxPaise);
    expect(l.taxablePaise + l.totalTaxPaise).toBe(9999);
  });
  it("rejects bad input", () => {
    expect(() =>
      calcLine(
        { unitPricePaise: 1.5, quantity: 1, ratePercent: 5, priceIncludesTax: true },
        true,
      ),
    ).toThrow();
    expect(() =>
      calcLine(
        { unitPricePaise: 100, quantity: 0, ratePercent: 5, priceIncludesTax: true },
        true,
      ),
    ).toThrow();
  });
  it("sums lines", () => {
    const a = calcLine(
      { unitPricePaise: 11800, quantity: 1, ratePercent: 18, priceIncludesTax: true },
      true,
    );
    expect(sumLines([a, a]).totalPaise).toBe(23600);
  });
});

describe("formatting", () => {
  it("formats rupees Indian style", () => {
    expect(formatINR(123456789)).toBe("12,34,567.89");
    expect(formatINR(5)).toBe("0.05");
  });
  it("writes amounts in words", () => {
    expect(amountInWords(11800)).toBe("One Hundred Eighteen Rupees Only");
    expect(amountInWords(12345050)).toBe(
      "One Lakh Twenty Three Thousand Four Hundred Fifty Rupees and Fifty Paise Only",
    );
    expect(amountInWords(0)).toBe("Zero Rupees Only");
  });
});

describe("numbering", () => {
  it("formats and offsets", () => {
    expect(formatInvoiceNumber({ prefix: "INV/", next: 7, padding: 4 }, 2)).toBe(
      "INV/0009",
    );
  });
  it("validates series", () => {
    expect(validateSeries({ prefix: "INV-", next: 1, padding: 4 })).toBeNull();
    expect(validateSeries({ prefix: "INVOICE-2026-", next: 1, padding: 6 })).toMatch(
      /16/,
    );
    expect(validateSeries({ prefix: "A B", next: 1, padding: 3 })).toMatch(/letters/);
  });
});
