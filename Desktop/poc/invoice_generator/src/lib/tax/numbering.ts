export interface Series {
  prefix: string;
  next: number;
  padding: number;
}

// GST rules limit invoice numbers to 16 characters: letters, digits, "-" and "/". (Verify with CA.)
const ALLOWED = /^[A-Za-z0-9/-]+$/;

export function formatInvoiceNumber(s: Series, offset = 0): string {
  return `${s.prefix}${String(s.next + offset).padStart(s.padding, "0")}`;
}

export function validateSeries(s: Series): string | null {
  if (!Number.isInteger(s.next) || s.next < 1) return "Starting number must be 1 or more";
  const sample = formatInvoiceNumber(s, 0);
  if (sample.length > 16) return "Invoice number must be 16 characters or fewer";
  if (!ALLOWED.test(sample)) return "Use only letters, digits, - and /";
  return null;
}
