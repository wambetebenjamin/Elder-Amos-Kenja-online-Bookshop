const KE_PHONE_PATTERN = /^(?:\+?254|0)([17]\d{8})$/;

export function normalizeKePhone(value: string): string | null {
  const cleaned = value.replace(/[\s-]/g, "");
  const match = cleaned.match(KE_PHONE_PATTERN);
  if (!match) return null;
  return `254${match[1]}`;
}

export function isValidKePhone(value: string): boolean {
  return normalizeKePhone(value) !== null;
}

const MPESA_CODE_PATTERN = /^[A-Za-z0-9]{8,14}$/;

export function isValidMpesaCode(value: string): boolean {
  return MPESA_CODE_PATTERN.test(value.trim());
}

export function sanitizeText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}
