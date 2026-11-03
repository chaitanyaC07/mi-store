import { GST_STATES } from "./states";

const CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const FORMAT = /^(\d{2})([A-Z]{5}\d{4}[A-Z])([1-9A-Z])Z([0-9A-Z])$/;

/** GSTIN check character (mod-36 weighted checksum over the first 14 characters). */
export function gstinCheckChar(first14: string): string {
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const v = CHARS.indexOf(first14[i]);
    if (v < 0) return "";
    const product = v * (i % 2 === 0 ? 1 : 2);
    sum += Math.floor(product / 36) + (product % 36);
  }
  return CHARS[(36 - (sum % 36)) % 36];
}

export type GstinResult =
  { valid: true; stateCode: string } | { valid: false; reason: string };

export function validateGstin(input: string): GstinResult {
  const g = input.trim().toUpperCase();
  const m = FORMAT.exec(g);
  if (!m)
    return { valid: false, reason: "Format must be 15 characters like 27AAPFU0939F1ZV" };
  if (!GST_STATES[m[1]]) return { valid: false, reason: "Unknown state code" };
  if (gstinCheckChar(g.slice(0, 14)) !== g[14])
    return { valid: false, reason: "Check character does not match" };
  return { valid: true, stateCode: m[1] };
}
