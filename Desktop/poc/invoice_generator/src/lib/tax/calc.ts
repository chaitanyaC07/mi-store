// All GST arithmetic lives here so it can be reviewed in one place.
// Money is integer paise. UNVERIFIED against CGST Rules 2017: CA review required.

export interface LineInput {
  /** Unit price in paise, as entered by the seller. */
  unitPricePaise: number;
  quantity: number;
  /** GST rate in percent, e.g. 0, 5, 12, 18, 28. */
  ratePercent: number;
  /** True when unitPricePaise already includes GST (typical for marketplace selling prices). */
  priceIncludesTax: boolean;
}

export interface LineTax {
  taxablePaise: number;
  cgstPaise: number;
  sgstPaise: number;
  igstPaise: number;
  totalTaxPaise: number;
  totalPaise: number;
}

export function isIntraState(
  sellerStateCode: string,
  placeOfSupplyCode: string,
): boolean {
  return sellerStateCode === placeOfSupplyCode;
}

export function calcLine(line: LineInput, intra: boolean): LineTax {
  if (!Number.isInteger(line.unitPricePaise) || line.unitPricePaise < 0)
    throw new Error("Price must be a non-negative whole number of paise");
  if (!Number.isInteger(line.quantity) || line.quantity < 1)
    throw new Error("Quantity must be at least 1");
  if (line.ratePercent < 0) throw new Error("Rate cannot be negative");

  const gross = line.unitPricePaise * line.quantity;
  let taxable: number;
  let tax: number;
  if (line.priceIncludesTax) {
    taxable = Math.round((gross * 100) / (100 + line.ratePercent));
    tax = gross - taxable; // total stays equal to the price the buyer paid
  } else {
    taxable = gross;
    tax = Math.round((taxable * line.ratePercent) / 100);
  }
  if (line.ratePercent === 0) tax = 0;

  if (intra) {
    const cgst = Math.floor(tax / 2);
    return {
      taxablePaise: taxable,
      cgstPaise: cgst,
      sgstPaise: tax - cgst,
      igstPaise: 0,
      totalTaxPaise: tax,
      totalPaise: taxable + tax,
    };
  }
  return {
    taxablePaise: taxable,
    cgstPaise: 0,
    sgstPaise: 0,
    igstPaise: tax,
    totalTaxPaise: tax,
    totalPaise: taxable + tax,
  };
}

export function sumLines(lines: LineTax[]): LineTax {
  return lines.reduce(
    (a, l) => ({
      taxablePaise: a.taxablePaise + l.taxablePaise,
      cgstPaise: a.cgstPaise + l.cgstPaise,
      sgstPaise: a.sgstPaise + l.sgstPaise,
      igstPaise: a.igstPaise + l.igstPaise,
      totalTaxPaise: a.totalTaxPaise + l.totalTaxPaise,
      totalPaise: a.totalPaise + l.totalPaise,
    }),
    {
      taxablePaise: 0,
      cgstPaise: 0,
      sgstPaise: 0,
      igstPaise: 0,
      totalTaxPaise: 0,
      totalPaise: 0,
    },
  );
}

export function rupeesToPaise(rupees: string | number): number {
  const n = typeof rupees === "number" ? rupees : Number(rupees);
  if (!Number.isFinite(n)) throw new Error("Not a number");
  return Math.round(n * 100);
}

export function formatINR(paise: number): string {
  const sign = paise < 0 ? "-" : "";
  const abs = Math.abs(paise);
  const r = Math.floor(abs / 100);
  const p = String(abs % 100).padStart(2, "0");
  const s = String(r);
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3);
  const grouped = rest ? rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + last3 : last3;
  return `${sign}${grouped}.${p}`;
}

const ONES = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];
const TENS = [
  "",
  "",
  "Twenty",
  "Thirty",
  "Forty",
  "Fifty",
  "Sixty",
  "Seventy",
  "Eighty",
  "Ninety",
];

function below1000(n: number): string {
  const parts: string[] = [];
  if (n >= 100) {
    parts.push(ONES[Math.floor(n / 100)] + " Hundred");
    n %= 100;
  }
  if (n >= 20) {
    parts.push(TENS[Math.floor(n / 10)] + (n % 10 ? " " + ONES[n % 10] : ""));
  } else if (n > 0) parts.push(ONES[n]);
  return parts.join(" ");
}

/** Indian-system amount in words (crore / lakh / thousand). */
export function amountInWords(paise: number): string {
  const rupees = Math.floor(paise / 100);
  const ps = paise % 100;
  const units: [number, string][] = [
    [10000000, "Crore"],
    [100000, "Lakh"],
    [1000, "Thousand"],
  ];
  let n = rupees;
  const out: string[] = [];
  for (const [v, name] of units) {
    if (n >= v) {
      out.push(below1000(Math.floor(n / v)) + " " + name);
      n %= v;
    }
  }
  if (n > 0) out.push(below1000(n));
  let words = out.length ? out.join(" ") : "Zero";
  words += " Rupees";
  if (ps) words += " and " + below1000(ps) + " Paise";
  return words + " Only";
}
