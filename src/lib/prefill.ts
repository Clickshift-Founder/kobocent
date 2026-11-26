/**
 * Kobo Pal fills a payment screen (founder, 2026-11-26): Pal proposes a payment in chat and opens the screen with the
 * details in the address (?tab=airtime&phone=…&amount=…). The screen only FILLS its fields: the quote, the bank's account
 * name, the review sheet, the PIN and hold-to-pay all still run as normal. Nothing is paid from a link.
 */
export function prefill(): URLSearchParams {
  if (typeof window === 'undefined') return new URLSearchParams();
  try { return new URLSearchParams(window.location.search); } catch { return new URLSearchParams(); }
}
/** Digits only, at most `max` long. */
export const digitsOf = (v: string | null, max = 13) => String(v || '').replace(/\D/g, '').slice(0, max);
/** A positive amount with up to 2 decimals, as the input string the screens use; '' when absent. */
export const amountOf = (v: string | null) => { const n = Number(String(v || '').replace(/[^\d.]/g, '')); return n > 0 ? String(Math.round(n * 100) / 100) : ''; };
