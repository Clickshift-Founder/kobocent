'use client';
import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Sheet } from '@/components/app/ui';

/**
 * Scannable wallet addresses (founder, 2026-11-26): someone points their wallet or exchange app at the QR and gets the
 * address, no WhatsApp round trip. The QR holds the bare address (what Binance, Bybit, Phantom, Trust Wallet and
 * MetaMask all read), dark on white with a quiet zone so it scans off a phone screen in a bright hall.
 * Tap → full screen to hold up; Save / Share give a branded image (network + address printed under the code).
 */

const INK = '#20211F', CREAM = '#F7F3EE', TERRA = '#C1502E', MUTED = '#6B5D52';

export function QrCanvas({ value, size, className = '' }: { value: string; size: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    QRCode.toCanvas(ref.current, value, { width: size, margin: 2, errorCorrectionLevel: 'M', color: { dark: INK, light: '#FFFFFF' } }).catch(() => {});
  }, [value, size]);
  return <canvas ref={ref} width={size} height={size} className={`rounded-2xl bg-white ${className}`} style={{ width: size, height: size, maxWidth: '100%', aspectRatio: '1 / 1' }} aria-label="QR code of the address" role="img" />;
}

// A 1080×1350 card: Kobocent, network, QR, the address, what to send. For WhatsApp status, a printout, a slide.
async function cardBlob(address: string, network: string, sendWhat: string): Promise<Blob | null> {
  const W = 1080, H = 1350, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  if (!g) return null;
  g.fillStyle = CREAM; g.fillRect(0, 0, W, H);
  g.fillStyle = TERRA; g.font = '700 54px Georgia, serif'; g.textAlign = 'center';
  g.fillText('Kobocent', W / 2, 120);
  g.fillStyle = INK; g.font = '700 46px system-ui, -apple-system, Segoe UI, Arial, sans-serif';
  g.fillText('Scan to send to my wallet', W / 2, 200);
  g.fillStyle = TERRA; g.font = '700 36px system-ui, -apple-system, Segoe UI, Arial, sans-serif';
  g.fillText(network, W / 2, 250);
  const qr = document.createElement('canvas');
  await QRCode.toCanvas(qr, address, { width: 750, margin: 2, errorCorrectionLevel: 'M', color: { dark: INK, light: '#FFFFFF' } });
  g.fillStyle = '#FFFFFF';
  const x = (W - 790) / 2, y = 285;
  g.beginPath(); if (g.roundRect) g.roundRect(x, y, 790, 790, 40); else g.rect(x, y, 790, 790); g.fill();
  g.drawImage(qr, x + 20, y + 20, 750, 750);
  g.fillStyle = INK; g.font = '500 34px ui-monospace, Consolas, Menlo, monospace';
  const half = Math.ceil(address.length / 2);
  g.fillText(address.slice(0, half), W / 2, 1135); g.fillText(address.slice(half), W / 2, 1180);
  g.fillStyle = MUTED; g.font = '400 30px system-ui, -apple-system, Segoe UI, Arial, sans-serif';
  g.fillText(sendWhat, W / 2, 1250);
  g.fillText('kobocent.com', W / 2, 1300);
  return new Promise(res => c.toBlob(b => res(b), 'image/png'));
}

export function WalletQr({ address, network, sendWhat }: { address: string; network: string; sendWhat: string }) {
  const [big, setBig] = useState(false);
  const [msg, setMsg] = useState('');
  const fileName = `kobocent-${network.toLowerCase().replace(/[^a-z]+/g, '-')}-address.png`;

  async function save() {
    setMsg('');
    const blob = await cardBlob(address, network, sendWhat);
    if (!blob) return setMsg('Could not make the image on this phone.');
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = fileName; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    setMsg('Saved. Look in your downloads or photos.');
  }
  async function share() {
    setMsg('');
    const blob = await cardBlob(address, network, sendWhat);
    const file = blob ? new File([blob], fileName, { type: 'image/png' }) : null;
    try {
      if (file && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: `My ${network} address`, text: address });
      else if (navigator.share) await navigator.share({ title: `My ${network} address`, text: address });
      else await save();
    } catch { /* closed the share sheet */ }
  }

  return (
    <>
      <button type="button" onClick={() => setBig(true)} className="mx-auto block rounded-2xl p-2 bg-white shadow-sm" aria-label={`Show the ${network} QR code full screen`}>
        <QrCanvas value={address} size={176} />
        <span className="block text-[13px] font-semibold text-terracotta mt-1 pb-1">Tap to show full screen</span>
      </button>
      <Sheet open={big} onClose={() => setBig(false)} title={`${network} address`}>
        <div className="text-center pb-2">
          <p className="text-[16px] font-semibold text-ink dark:text-cream-warm">Scan to send to my {network} wallet</p>
          <div className="mt-4 mx-auto w-fit rounded-3xl bg-white p-3">
            <QrCanvas value={address} size={300} />
          </div>
          <p className="mt-4 font-mono text-[13px] break-all text-ink dark:text-cream-warm px-2">{address}</p>
          <p className="mt-2 text-[13px] muted">{sendWhat}</p>
          <p className="mt-1 text-[12px] muted">Turn your screen brightness up if a scanner struggles.</p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <button onClick={share} className="btn-primary min-h-[48px]">Share image</button>
            <button onClick={save} className="rounded-2xl border border-[#E4D8C6] dark:border-white/15 min-h-[48px] font-semibold">Save image</button>
          </div>
          {msg && <p className="mt-3 text-[13px] muted" role="status">{msg}</p>}
        </div>
      </Sheet>
    </>
  );
}
