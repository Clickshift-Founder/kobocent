import { NextResponse } from 'next/server';
import { getPost } from '@/lib/blog';

/** kobocent.com/security (founder, 2026-12-19): the link to share when someone asks how Kobocent is secured. Opens the
 *  security article, or the landing page's security section while the article isn't published. */
const SLUG = 'how-kobocent-protects-your-money';
export const revalidate = 300;

export async function GET() {
  const to = (await getPost(SLUG)) ? `/blog/${SLUG}` : '/#security';
  return new NextResponse(null, { status: 307, headers: { Location: to } });
}
