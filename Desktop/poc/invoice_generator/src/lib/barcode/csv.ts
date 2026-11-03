export interface BarcodeRow {
  sku: string;
  value: string;
  copies: number;
}

/** Minimal CSV parser (handles quotes and commas inside quotes). */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let q = false;
  const flush = () => {
    row.push(cell);
    cell = "";
    if (row.some((x) => x.trim() !== "")) rows.push(row);
    row = [];
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") {
      row.push(cell);
      cell = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      flush();
    } else cell += c;
  }
  flush();
  return rows;
}

/** Columns: sku,value,copies (header row optional). */
export function parseBarcodeCsv(text: string): { rows: BarcodeRow[]; errors: string[] } {
  const all = parseCsv(text);
  const errors: string[] = [];
  const rows: BarcodeRow[] = [];
  const start = all[0]?.[0]?.trim().toLowerCase() === "sku" ? 1 : 0;
  for (let i = start; i < all.length; i++) {
    const [sku = "", value = "", copies = "1"] = all[i].map((x) => x.trim());
    const n = copies === "" ? 1 : Number(copies);
    if (!value) {
      errors.push(`Row ${i + 1}: value is empty`);
      continue;
    }
    if (!Number.isInteger(n) || n < 1 || n > 500) {
      errors.push(`Row ${i + 1}: copies must be 1 to 500`);
      continue;
    }
    rows.push({ sku, value, copies: n });
  }
  return { rows, errors };
}
