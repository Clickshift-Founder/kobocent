'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { kc, KcError } from '@/lib/kc';
import { CopyButton, Skeleton, EmptyState } from '@/components/app/ui';
import { WalletQr } from '@/components/app/WalletQr';

/**
 * Receive crypto — the user's onchain addresses. Lives inside Add money (2026-10-05: "money in" in one
 * place — naira by bank transfer, or crypto to these addresses). /app/receive redirects here.
 */

interface Addresses { exists: true; solana: string; evm: string | null }

export function ReceiveCrypto() {
  const router = useRouter();
  const [a, setA] = useState<Addresses | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    kc<Addresses>('wallet/addresses').then(setA).catch(e => {
      if (e instanceof KcError && e.status === 404) return router.replace('/app/setup');
      setError(e instanceof Error ? e.message : 'Could not load your addresses');
    });
  }, [router]);

  if (error) return <EmptyState title="Could not load addresses" body={error} />;
  if (!a) return <div className="space-y-3"><Skeleton className="h-40" /><Skeleton className="h-40" /></div>;
  return (
    <div className="space-y-4 animate-fade-up">
      <p className="muted text-[14px] leading-relaxed">Share an address, or let someone scan its QR code with their wallet or exchange app. Always check the network before anyone sends.</p>
      <AddressCard title="Solana" tag="Best for USDC, USDT & SOL" address={a.solana} network="Solana" sendWhat="Send USDC, USDT or SOL on Solana only."
        note="Send USDC or USDT on Solana (SPL), or SOL. Lands as spendable balance right away." />
      {a.evm && (
        <AddressCard title="Ethereum · BNB Chain · Polygon · Arbitrum · Robinhood" tag="One address, five networks" address={a.evm} network={'Ethereum & BNB Chain'} sendWhat="Works on Ethereum, BNB Chain, Polygon, Arbitrum and Robinhood Chain."
          note="Same address on every network listed. Choose the network carefully — Ethereum and Arbitrum both use ETH but are different networks. Once it lands you can spend it directly: Withdraw, Send and Bills pay from any chain." />
      )}
    </div>
  );
}

function AddressCard({ title, tag, address, note, network, sendWhat }: { title: string; tag: string; address: string; note: string; network: string; sendWhat: string }) {
  return (
    <section className="surface rounded-3xl p-5 sm:p-6">
      <div className="eyebrow mb-1">{tag}</div>
      <div className="font-display text-[18px] font-bold text-ink dark:text-cream-warm mb-4">{title}</div>
      <WalletQr address={address} network={network} sendWhat={sendWhat} />
      <div className="mt-4 rounded-2xl bg-cream dark:bg-night px-4 py-4 font-mono text-[14px] sm:text-[15px] break-all text-ink dark:text-cream-warm select-all">{address}</div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <CopyButton value={address} label="Copy address" />
        <button onClick={() => { if (navigator.share) navigator.share({ title: 'My Kobocent address', text: address }).catch(() => {}); }}
          className="inline-flex items-center rounded-xl px-4 min-h-[44px] text-[14px] font-medium muted hover:text-terracotta">Share</button>
      </div>
      <p className="mt-4 text-[13px] muted leading-relaxed">{note}</p>
    </section>
  );
}
