/**
 * Kobocent's official social accounts (founder, 2026-11-23: @kobocent on every platform). One list for the footer and
 * the structured data Google reads (SiteSchema sameAs). Add an account only once it is live and its link is confirmed:
 * a link to an empty or unclaimed profile is worse than none. Kobo Pal has the same list (clickbot src/services/palBrain.js SOCIAL).
 * LinkedIn confirmed by the founder 2026-11-26. Pending: TikTok and Facebook (not created yet).
 */
export type Social = { name: string; href: string; handle: string };

export const SOCIAL: Social[] = [
  { name: 'X', href: 'https://x.com/kobocent', handle: '@kobocent' },
  { name: 'YouTube', href: 'https://www.youtube.com/channel/UCY7haXKwC6QEU0hGNMKSQgA', handle: '@kobocent' },
  { name: 'LinkedIn', href: 'https://www.linkedin.com/company/kobocent/', handle: 'kobocent' },
  { name: 'Telegram', href: 'https://t.me/kobocentbot', handle: '@kobocentbot' },
];
