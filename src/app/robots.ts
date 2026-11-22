import type { MetadataRoute } from 'next';

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.kobocent.com';

// Public pages are open to search engines; the signed-in app, the API proxy and private pages are not (2026-11-22).
// (public/robots.txt was removed: it pointed crawlers at the non-www address, which only redirects.)
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/app/', '/api/', '/investor', '/signin', '/freeze', '/delete-account'] },
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}
