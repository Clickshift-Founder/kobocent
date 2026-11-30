'use client';
import { useCallback, useEffect, useState } from 'react';
import { kc } from '@/lib/kc';
import { ErrorNote } from '@/components/app/ErrorNote';
import { price } from '@/components/app/trade';
import type { Recommended } from '@/components/app/StrategyPanel';

/**
 * Automate in one tap (user feedback, 2026-11-30): after the analysis, set the suggested take profit, stop loss and trailing
 * together, then say exactly what was set. Holding the token: it is set now. Not yet: it is armed and set the moment the buy
 * lands (this page reloads the position after a trade). Solana → /trade/protect (prices); BNB Chain → /trade/bnb/protect
 * (% from your entry, which the server measures). Suggestions read market data, never guarantees.
 */
const ARM_MS = 2 * 60 * 60_000;
const armKey = (chain: string, token: string) => `kc-automate:${chain}:${token}`;

export function AutomateButton({ chain, token, symbol, held, protectedAlready, priceUsd, entryPriceUsd, recommended, onDone }: {
  chain: 'sol' | 'bnb'; token: string; symbol: string; held: boolean; protectedAlready: boolean; priceUsd: number | null; entryPriceUsd?: number | null;
  recommended: Recommended | null | undefined; onDone: () => void;
}) {
  const rec = recommended && recommended.takeProfitPrice && recommended.stopLossPrice && priceUsd && recommended.stopLossPrice < priceUsd ? recommended : null;
  const [armed, setArmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [report, setReport] = useState<string | null>(null);

  useEffect(() => { try { const at = Number(localStorage.getItem(armKey(chain, token)) || 0); setArmed(at > 0 && Date.now() - at < ARM_MS); } catch { /* ignore */ } }, [chain, token]);
  const disarm = useCallback(() => { try { localStorage.removeItem(armKey(chain, token)); } catch { /* ignore */ } setArmed(false); }, [chain, token]);

  const apply = useCallback(async () => {
    if (!rec) return;
    setBusy(true); setErr('');
    try {
      let tp: number | null = rec.takeProfitPrice, sl: number | null = rec.stopLossPrice;
      const trail = rec.trailingPct || 15;
      if (chain === 'sol') {
        const r = await kc<{ protection?: { takeProfitPrice: number | null; stopLossPrice: number | null; trailingPct: number | null } }>('trade/protect', { method: 'POST', body: { mint: token, exitTo: 'USDC', takeProfitPrice: tp, stopLossPrice: sl, trailingPct: trail } });
        tp = r.protection?.takeProfitPrice ?? tp; sl = r.protection?.stopLossPrice ?? sl;
      } else {
        const entry = entryPriceUsd && entryPriceUsd > 0 ? entryPriceUsd : (priceUsd as number);
        const tpPct = Math.round((tp! / entry - 1) * 1000) / 10;
        const slPct = Math.min(95, Math.max(1, Math.round((1 - sl! / entry) * 1000) / 10));
        const body: Record<string, unknown> = { token, stopLossPct: slPct, trailingPct: Math.min(50, trail) };
        if (tpPct >= 1) body.takeProfitPct = tpPct; else tp = null;
        const r = await kc<{ protect?: { takeProfitPrice: number | null; stopLossPrice: number | null } }>('trade/bnb/protect', { method: 'POST', body });
        tp = r.protect?.takeProfitPrice ?? tp; sl = r.protect?.stopLossPrice ?? sl;
      }
      disarm();
      setReport([tp ? `take profit at ${price(tp)}` : null, sl ? `stop loss at ${price(sl)}` : null, `then trailing ${trail}% below the peak`].filter(Boolean).join(', '));
      onDone();
    } catch (e) { setErr(e instanceof Error ? e.message : 'Could not set it'); }
    setBusy(false);
  }, [rec, chain, token, entryPriceUsd, priceUsd, disarm, onDone]);

  // Armed before buying: set it as soon as the position shows up.
  useEffect(() => { if (armed && held && rec && !busy && !report) apply(); }, [armed, held, rec, busy, report, apply]);

  if (!rec || (protectedAlready && !report)) return null;
  if (report) return (
    <div className="rounded-2xl border border-[#58834C]/40 bg-[#58834C]/10 p-4 text-[14px]">
      <div className="font-semibold text-[#58834C]">Automated: {symbol} is protected</div>
      <p className="mt-1 text-ink dark:text-cream-warm">Set as advised: {report}. Checked every few seconds, day and night, and sold into stablecoins when hit.</p>
      <p className="mt-1 text-[12.5px] muted">Change or stop it any time under Protect, further down.</p>
    </div>
  );
  return (
    <div className="space-y-2">
      <button onClick={() => (held ? apply() : (() => { try { localStorage.setItem(armKey(chain, token), String(Date.now())); } catch { /* ignore */ } setArmed(true); })())}
        disabled={busy || (armed && !held)} className="btn-primary w-full min-h-[52px] disabled:opacity-60">
        {busy ? 'Setting it…' : armed && !held ? 'Armed: buy below and it sets itself' : held ? 'Automate: set it all as advised' : 'Automate my exit when I buy'}
      </button>
      <p className="text-[12.5px] muted">
        One tap sets take profit {price(rec.takeProfitPrice)}, stop loss {price(rec.stopLossPrice)} and a {rec.trailingPct || 15}% trail{held ? '' : ', the moment your buy lands'}. Suggestions, not guarantees.
        {armed && !held ? <> <button onClick={disarm} className="underline">Cancel</button></> : null}
      </p>
      <ErrorNote msg={err} className="text-[13.5px] text-[#B84A40]" />
    </div>
  );
}
