import { ImageResponse } from 'next/og';

// The picture shown when kobocent.com is shared on WhatsApp, X, LinkedIn or Telegram (2026-11-22). Before this the home
// page had none, so links showed as plain text. Kobocent palette, light treatment, same layout as the blog's.
export const alt = 'Kobocent: buy digital dollars with local currency, send them across borders, pay bills at home';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#F7F3EE', padding: '64px 72px', color: '#20211F' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <svg width="64" height="64" viewBox="0 0 120 120">
            <g transform="translate(60,60)">
              <circle cx="-14" cy="0" r="30" fill="none" stroke="#C1502E" strokeWidth="9" />
              <circle cx="26" cy="0" r="20" fill="#C1502E" />
              <circle cx="26" cy="0" r="6.5" fill="#F7F3EE" />
            </g>
          </svg>
          <div style={{ display: 'flex', fontSize: 40, fontWeight: 700 }}>
            <span>Kobo</span>
            <span style={{ color: '#C1502E' }}>cent</span>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ display: 'flex', fontSize: 74, fontWeight: 700, lineHeight: 1.06, letterSpacing: -2 }}>Money should move like a message.</div>
          <div style={{ display: 'flex', fontSize: 32, color: '#6B5D52', lineHeight: 1.3 }}>Buy digital dollars with local currency. Send them across borders. Pay bills and withdraw at home.</div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 26, color: '#6B5D52', borderTop: '2px solid #E4D8C6', paddingTop: 24 }}>
          <span>Multichain, powered by stablecoins.</span>
          <span style={{ color: '#C1502E', fontWeight: 700 }}>kobocent.com</span>
        </div>
      </div>
    ),
    size,
  );
}
