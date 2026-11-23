import { FAQ } from '@/data/faq';
import { SOCIAL } from '@/data/social';

/**
 * Structured data for search engines (2026-11-22). Organization and WebSite tell Google what Kobocent is, its logo and
 * where to reach it; FAQPage is built from the landing FAQ (src/data/faq.ts), so answers stay identical to the page.
 * Rendered once on the home page. Add a social profile to SAME_AS only when the account is real and active.
 */
const SITE = 'https://www.kobocent.com';
const SAME_AS = SOCIAL.map((s) => s.href);   // src/data/social.ts: live, confirmed accounts only

export function SiteSchema() {
  const org = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Kobocent',
    url: SITE,
    logo: `${SITE}/icons/icon-512.png`,
    slogan: 'Multichain, powered by stablecoins.',
    description: 'Buy digital dollars with local currency, send them across borders, pay bills, withdraw to a bank, swap, bridge and earn.',
    email: 'support@kobocent.com',
    sameAs: SAME_AS,
    contactPoint: [{ '@type': 'ContactPoint', contactType: 'customer support', email: 'support@kobocent.com', url: `${SITE}/support`, availableLanguage: ['English'] }],
  };
  const site = { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Kobocent', url: SITE };
  const faq = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.flatMap((g) => g.items).map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })),
  };
  return (
    <>
      {[org, site, faq].map((d, k) => <script key={k} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d) }} />)}
    </>
  );
}
