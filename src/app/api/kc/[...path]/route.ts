import { NextRequest, NextResponse } from 'next/server';
import { backend, getSessionToken, setSessionToken, clearSessionToken, isSessionError, maybeRefreshSession } from '@/lib/server/backend';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/**
 * Authenticated proxy: /api/kc/<path> → backend /api/v1/<path> with the session cookie
 * attached as a Bearer token. Only the routes the web app uses are allowed.
 */
const ALLOWED: Record<string, Array<'GET' | 'POST'>> = {
  'me': ['GET'],
  'wallet': ['GET'],
  'wallet/addresses': ['GET'],
  'history': ['GET'],
  'year': ['GET'],   // "Your year with Kobocent" (Christmas 2026)
  'shift': ['GET'],
  'statement.pdf': ['GET'],
  'wallet/import': ['POST'],
  'wallet/create': ['POST'],
  'link/telegram-code': ['POST'],
  'auth/link': ['POST'],
  'auth/reauth': ['POST'],
  'wallet/recovery-phrase': ['GET'],
  'withdraw': ['GET', 'POST'],
  'withdraw/banks': ['GET'],
  'withdraw/resolve': ['POST'],
  'withdraw/bank': ['POST'],
  'withdraw/sources': ['GET'],
  'withdraw/quote': ['POST'],
  'withdraw/own-accounts': ['GET'],   // "my own account", shared with Send abroad (2026-12-12)
  'bills': ['GET'],
  'bills/network': ['POST'],
  'bills/verify': ['POST'],
  'bills/quote': ['POST'],
  'bills/pay': ['POST'],
  'bills/plans': ['GET'],   // data plans / cable packages (was missing → "Not found")
  'bills/recent': ['GET'],  // remembered meters, phones, smartcards (was missing → no Recent row)
  'onramp': ['GET'],
  'onramp/quote': ['POST'],
  'onramp/account': ['POST'],
  'onramp/kyc': ['POST'],
  'send': ['GET'],
  'send/quote': ['POST'],
  'send/pay': ['POST'],
  'swap': ['GET'],
  'swap/quote': ['POST'],
  'swap/execute': ['POST'],
  'earn': ['GET'],
  'earn/deposit': ['POST'],
  'earn/withdraw': ['POST'],
  'transfer': ['GET'],
  'transfer/address': ['POST'],
  'transfer/quote': ['POST'],
  'transfer/send': ['POST'],
  'bridge': ['GET'],
  'security': ['GET'],
  'guide': ['GET'],
  'guide/seen': ['POST'],
  'guide/reset': ['POST'],
  'security/pin': ['POST'],
  'security/pin/verify': ['POST'],
  'security/settings': ['POST'],
  // Account protection (2026-11-03)
  'security/questions': ['GET', 'POST'],
  'security/questions/check': ['POST'],
  'security/wallet-move': ['GET', 'POST'],
  'security/pin/unlock': ['POST'],
  'security/freeze': ['POST'],
  'security/unfreeze': ['POST'],
  'auth/google/link': ['POST'],
  'bridge/quote': ['POST'],
  'bridge/execute': ['POST'],
  'bridge/out/quote': ['POST'],
  'bridge/out/execute': ['POST'],
  'bridge/direct/quote': ['POST'],
  'bridge/direct/execute': ['POST'],
  'bridge/orders': ['GET'],
  // Kobo Pal + live human support (2026-10-05)
  'pal': ['GET'],
  'pal/chat': ['POST'],
  'pal/tip': ['POST'],
  'support/open': ['POST'],
  'support/case': ['GET'],
  'support/message': ['POST'],
  'support/attachment': ['POST'],   // screenshots into a support case, ≤ 2 MB (2026-12-10)
  'support/close': ['POST'],
  'support/rate': ['POST'],
  'notifications': ['GET'],
  'push/key': ['GET'],
  'push/subscribe': ['POST'],
  'push/unsubscribe': ['POST'],
  // Trade T1, read-only (2026-10-09)
  'trade': ['GET'],
  'trade/picks': ['GET'],
  'trade/search': ['GET'],
  'trade/quote': ['POST'],
  'trade/execute': ['POST'],
  // Trade T3 (2026-10-09): protect + DCA
  'trade/strategies': ['GET'],
  'trade/protect': ['POST'],
  'trade/protect/cancel': ['POST'],
  'trade/dca': ['POST'],
  'trade/dca/cancel': ['POST'],
  'account/name': ['POST'],
  'account/delete': ['GET', 'POST'],   // App Store / Google Play: delete from inside the app (2026-10-12)
  // BNB Chain trading (2026-10-11)
  'trade/bnb': ['GET'],
  'trade/bnb/search': ['GET'],
  'trade/bnb/trending': ['GET'],
  'trade/bnb/alpha': ['GET'],
  'trade/bnb/alerts': ['GET'],
  'trade/bnb/quote': ['POST'],
  'trade/bnb/execute': ['POST'],
  'trade/bnb/strategies': ['GET'],
  'trade/bnb/protect': ['POST'],
  'trade/bnb/limit': ['POST'],
  'trade/bnb/dca': ['POST'],
  'trade/bnb/copy': ['POST'],
  'trade/bnb/strategy/cancel': ['POST'],
  // Trade T4, the premium hub (2026-10-11)
  'premium': ['GET'],
  'premium/payments': ['GET'],
  'premium/subscribe': ['POST'],
  'premium/autorenew': ['POST'],
  'premium/copy/wallets': ['GET'],
  'premium/copy/mine': ['GET'],
  'premium/copy/start': ['POST'],
  'premium/copy/stop': ['POST'],
  'premium/snipe/preview': ['GET'],
  'premium/snipes': ['GET'],
  'premium/snipe': ['POST'],
  'premium/snipe/cancel': ['POST'],
  'premium/alerts': ['GET', 'POST'],
  // Send abroad (2026-12-05 preview; paying since 2026-12-09)
  'abroad/corridors': ['GET'],
  'abroad/form': ['GET'],
  'abroad/estimate': ['GET'],
  'abroad/quote': ['GET'],
  'abroad/recipients': ['GET', 'POST'],
  'abroad/files': ['POST'],        // Send abroad documents, ≤ 3 MB as base64 (2026-12-09)
  'abroad/pay': ['POST'],
  'abroad/payments': ['GET'],
};
// Routes with an id in the path.
const ALLOWED_PATTERNS: Array<{ re: RegExp; methods: Array<'GET' | 'POST'> }> = [
  { re: /^withdraw\/jobs\/[0-9a-f-]{36}$/, methods: ['GET'] },
  { re: /^receipts\/(withdrawal|utility|bill)\/[A-Za-z0-9_-]{4,100}$/, methods: ['GET'] },
  { re: /^bills\/jobs\/[0-9a-f-]{36}$/, methods: ['GET'] },
  { re: /^(send|swap|earn|transfer|bridge|pal|trade|premium)\/jobs\/[0-9a-f-]{36}$/, methods: ['GET'] },
  { re: /^bridge\/orders\/0x[0-9a-fA-F]{64}$/, methods: ['GET'] },
  { re: /^trade\/token\/[1-9A-HJ-NP-Za-km-z]{32,44}$/, methods: ['GET'] },
  { re: /^trade\/bnb\/token\/0x[0-9a-fA-F]{40}$/, methods: ['GET'] },
  { re: /^trade\/jobs\/[0-9a-f-]{36}\/card$/, methods: ['GET'] },
  { re: /^abroad\/recipients\/\d{1,15}\/remove$/, methods: ['POST'] },
  { re: /^abroad\/payments\/\d{1,15}$/, methods: ['GET'] },
];
function allowed(key: string, method: 'GET' | 'POST') {
  return !!ALLOWED[key]?.includes(method) || ALLOWED_PATTERNS.some(p => p.re.test(key) && p.methods.includes(method));
}

async function handle(req: NextRequest, path: string[], method: 'GET' | 'POST') {
  const key = path.join('/');
  if (!allowed(key, method)) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const token = await getSessionToken();
  if (!token) return NextResponse.json({ error: 'Sign in required' }, { status: 401 });

  const qs = req.nextUrl.search || '';
  const headers: Record<string, string> = {};
  const reauth = req.headers.get('x-reauth-token');
  if (reauth) headers['X-Reauth-Token'] = reauth;
  const pin = req.headers.get('x-kc-pin');   // app PIN token for payments (sign-in v2)
  if (pin) headers['X-Kc-Pin'] = pin;
  const app = req.headers.get('x-kc-app');   // 'ios' | 'android' from the app shell (src/lib/kc.ts)
  if (app === 'ios' || app === 'android') headers['X-Kc-App'] = app;

  let body: unknown;
  if (method === 'POST') body = await req.json().catch(() => ({}));

  let res: Response;
  try {
    res = await backend(`/${key}${qs}`, { method, body, token, headers });
  } catch {
    return NextResponse.json({ error: 'Kobocent is unreachable right now — please try again in a moment' }, { status: 503 });
  }

  if (res.ok) await maybeRefreshSession(token);

  // Files (statement PDF, receipt PNG) pass straight through.
  const isFile = key === 'statement.pdf' || key.startsWith('receipts/') || /^trade\/jobs\/[0-9a-f-]{36}\/card$/.test(key);
  if (isFile && res.ok) {
    const buf = await res.arrayBuffer();
    return new NextResponse(buf, {
      status: 200,
      headers: {
        'Content-Type': res.headers.get('content-type') || (key === 'statement.pdf' ? 'application/pdf' : 'image/png'),
        'Content-Disposition': res.headers.get('content-disposition') || 'attachment; filename="Kobocent-Statement.pdf"',
        'Cache-Control': 'no-store',
      },
    });
  }

  const data = await res.json().catch(() => ({}));
  // Clear the cookie only when the backend says the session itself is gone — never for a
  // 401 from the recovery-phrase re-auth gate or anything else.
  if (isSessionError(res.status, data) && !key.startsWith('wallet/recovery-phrase') && key !== 'auth/reauth') await clearSessionToken();
  // Linking may move the session to another account — keep the new token server-side only.
  if (data && typeof data === 'object' && 'token' in data && typeof data.token === 'string') {
    if (key === 'auth/link') await setSessionToken(data.token);
    delete (data as { token?: string }).token;
  }
  return NextResponse.json(data, { status: res.status, headers: { 'Cache-Control': 'no-store' } });
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return handle(req, (await params).path, 'GET');
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return handle(req, (await params).path, 'POST');
}
