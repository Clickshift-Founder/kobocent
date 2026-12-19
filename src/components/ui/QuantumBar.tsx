'use client';
import { useState } from 'react';
import { Sheet } from '@/components/app/ui';

/**
 * How many of Kobocent's security layers already stand up to quantum computers (founder, 2026-12-19): five of seven.
 * The count comes from the security document's layer table (clickbot src/utils/keyCrypto.js, scrypt/bcrypt, HMAC-SHA-256,
 * Cloudflare TLS). It is a count, never a percentage and never "quantum-proof". Change it only when a layer really changes.
 */
const READY = [
  ['Your wallet keys in storage', 'Locked with AES-256 encryption.'],
  ['Stored data and backups', 'Locked the same way.'],
  ['PINs, passwords and security answers', 'Scrambled one way, so nobody can read them back.'],
  ['Your sign-in session', 'Sealed with a signature only our server can make.'],
  ['Your connection to Kobocent', 'Uses new post-quantum protection on up-to-date browsers.'],
];
const NEXT = [
  ['Blockchain signatures', 'Set by the blockchains themselves, the same for every wallet on them. When they upgrade, Kobocent already has the tool to move you to brand new keys.'],
  ['Connections to our partners', 'These upgrade as the wider industry does.'],
];

export function QuantumBar({ className = '' }: { className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`surface rounded-3xl p-5 text-left ${className}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="font-medium text-ink dark:text-cream-warm leading-snug">
          Ready for the quantum age
          <sup className="relative -top-1.5">
            <button type="button" onClick={() => setOpen(true)} aria-label="What does this mean?" className="relative ml-1 inline-grid place-items-center h-[18px] w-[18px] rounded-full border border-terracotta text-terracotta text-[11px] font-bold leading-none before:absolute before:-inset-[13px] before:content-['']">i</button>
          </sup>
        </div>
        <span className="shrink-0 text-[14px] font-semibold text-[#58834C]">{READY.length} of {READY.length + NEXT.length}</span>
      </div>
      <div className="flex gap-1.5 mt-3" role="img" aria-label={`${READY.length} of ${READY.length + NEXT.length} security layers are already quantum-resistant`}>
        {[...READY, ...NEXT].map(([name], i) => <span key={name} className={`h-2 flex-1 rounded-full ${i < READY.length ? 'bg-[#58834C]' : 'bg-cream-border dark:bg-night-border'}`} />)}
      </div>
      <p className="mt-3 text-[13.5px] muted leading-relaxed">{READY.length} of our {READY.length + NEXT.length} security layers are already quantum-resistant. We started early, so you never have to think about it.</p>

      <Sheet top open={open} onClose={() => setOpen(false)} title="Ready for the quantum age">
        <div className="space-y-5 text-left">
          <p className="text-[14.5px] leading-relaxed text-ink dark:text-cream-warm">One day, quantum computers may be strong enough to open some of today’s digital locks. No known computer can do that now. We chose stronger locks early, so Kobocent is ahead of it.</p>
          <div>
            <h3 className="text-[13px] font-semibold text-[#58834C] mb-2">Already quantum-resistant</h3>
            <ul className="space-y-2.5">{READY.map(([t, d]) => <li key={t} className="flex gap-2.5 text-[14px]"><span aria-hidden className="text-[#58834C]">✓</span><span><span className="font-medium text-ink dark:text-cream-warm">{t}.</span> <span className="muted">{d}</span></span></li>)}</ul>
          </div>
          <div>
            <h3 className="text-[13px] font-semibold muted mb-2">Upgrading with the whole industry</h3>
            <ul className="space-y-2.5">{NEXT.map(([t, d]) => <li key={t} className="flex gap-2.5 text-[14px]"><span aria-hidden className="muted">→</span><span><span className="font-medium text-ink dark:text-cream-warm">{t}.</span> <span className="muted">{d}</span></span></li>)}</ul>
          </div>
          <p className="rounded-2xl bg-terracotta-soft px-4 py-3 text-[14px] text-ink dark:text-cream-warm">There is nothing you need to do.</p>
        </div>
      </Sheet>
    </div>
  );
}
