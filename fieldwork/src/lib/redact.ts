/**
 * Removes personal details from text before it is saved.
 * Applied to every question and answer that goes into a transcript.
 */

const CARD = /(?<![\w-])(?:\d[ -]?){12,18}\d(?![\w-])/g;
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/g;
const PHONE_CANDIDATE = /(?<![\w$.,:/-])\+?\(?\d[\d ().-]{5,}\d(?![\w:/]|[.,]\d)/g;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function looksLikePhone(candidate: string): boolean {
  const digits = candidate.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) return false;
  if (ISO_DATE.test(candidate.trim())) return false;
  if (candidate.trim().startsWith("+")) return true;
  if (/\(\d{2,4}\)/.test(candidate)) return true;
  const groups = candidate.trim().split(/[ .-]+/).filter(Boolean);
  if (groups.length >= 3) return true;
  return /\d{9,}/.test(candidate);
}

export function redact(text: string): string {
  return text
    .replace(CARD, "[card number removed]")
    .replace(EMAIL, "[email removed]")
    .replace(PHONE_CANDIDATE, (m) => (looksLikePhone(m) ? "[phone removed]" : m));
}
