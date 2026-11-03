/** EAN-13 check digit for the first 12 digits. */
export function ean13CheckDigit(first12: string): number {
  if (!/^\d{12}$/.test(first12)) throw new Error("Need exactly 12 digits");
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += Number(first12[i]) * (i % 2 === 0 ? 1 : 3);
  return (10 - (sum % 10)) % 10;
}

export function validateEan13(value: string): string | null {
  if (!/^\d{13}$/.test(value)) return "EAN-13 needs exactly 13 digits";
  const want = ean13CheckDigit(value.slice(0, 12));
  return want === Number(value[12]) ? null : `Check digit should be ${want}`;
}

export function validateCode128(value: string): string | null {
  if (!value) return "Value is empty";
  if (!/^[\x20-\x7e]+$/.test(value)) return "Code 128 supports printable ASCII only";
  return value.length > 40 ? "Value is too long (max 40 characters)" : null;
}
