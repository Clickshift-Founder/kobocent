'use client';
// "Your year with Kobocent" (Christmas 2026, founder 2026-12-22): the year's history added up by the API (GET /year,
// statement.getYear). Only real figures: a card whose number is 0 is not shown. Mobile-first: one card per idea, big numbers.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { kc, KcError } from '@/lib/kc';
import { PageHeader } from '@/components/app/PageHeader';
import { Skeleton, EmptyState } from '@/components/app/ui';
import { useCountUp } from '@/components/app/money';
import { TreeSpinner } from '@/components/app/Festive';

interface Year {
  year: number; actions: number; firstAt: number | null; busiestMonth: number | null; months: number[]; paidNgn: number;
  bankTransfers: { count: number; ngn: number; people: number }; bills: { count: number; ngn: number; top: string | null };
  withdrawals: { count: number; ngn: number }; deposits: { count: number; ngn: number };
  abroad: { count: number; usd: number; currencies: string[] }; bridges: { count: number }; walletSends: { count: number };
  chains: string[]; trades: { count: number }; earn: { count: number; earned: number }; shiftPoints: number;
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const ngn = (n: number) => '₦' + Math.round(n).toLocaleString('en-NG');
const plural = (n: number, one: string, many = one + 's') => `${n.toLocaleString('en-NG')} ${n === 1 ? one : many}`;
const TONES = ['#C1502E', '#58834C', '#20211F', '#B68B2A', '#9A3E22', '#6B5D52'];

function Big({ value, format }: { value: number; format: (n: number) => string }) {
  const [target, setTarget] = useState(0);   // start at 0 so the number counts up when the card appears
  useEffect(() => { setTarget(value); }, [value]);
  const v = useCountUp(target, 900);
  return <span>{format(v ?? value)}</span>;
}

function Card({ i, kicker, children, note }: { i: number; kicker: string; children: React.ReactNode; note?: string }) {
  return (
    <section className="rounded-3xl p-6 text-white shadow-card animate-fade-up" style={{ background: TONES[i % TONES.length], animationDelay: `${Math.min(i, 8) * 80}ms` }}>
      <div className="text-[12.5px] font-semibold uppercase tracking-wide text-white/75">{kicker}</div>
      <div className="font-display text-[34px] sm:text-[40px] font-bold leading-tight mt-2">{children}</div>
      {note && <p className="text-[14.5px] text-white/85 mt-2 leading-relaxed">{note}</p>}
    </section>
  );
}

export default function YearPage() {
  const [y, setY] = useState<Year | null>(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    kc<Year>('year').then(setY).catch(e => setErr(e instanceof KcError && e.status === 409 ? 'Link your Telegram in Settings to see your year.' : (e instanceof Error ? e.message : 'Could not load your year')));
  }, []);

  if (err) return (<><PageHeader title="Your year with Kobocent" /><EmptyState title="Not right now" body={err} action={<Link href="/app" className="btn-primary">Back home</Link>} /></>);
  if (!y) return (<><PageHeader title="Your year with Kobocent" /><div className="space-y-4"><Skeleton className="h-40 rounded-3xl" /><Skeleton className="h-32 rounded-3xl" /><Skeleton className="h-32 rounded-3xl" /></div></>);

  const cards: Array<{ kicker: string; body: React.ReactNode; note?: string }> = [];
  if (y.firstAt) cards.push({ kicker: 'Where it started', body: new Date(y.firstAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }), note: `Your first move with Kobocent in ${y.year}.` });
  if (y.paidNgn > 0) cards.push({ kicker: 'Paid from your wallet', body: <Big value={y.paidNgn} format={ngn} />, note: 'To bank accounts, bills and your own bank, in seconds each time.' });
  if (y.bankTransfers.people > 0) cards.push({ kicker: 'People you paid', body: <Big value={y.bankTransfers.people} format={n => plural(Math.round(n), 'person', 'people')} />, note: `${plural(y.bankTransfers.count, 'bank transfer')} in all.` });
  if (y.bills.count > 0) cards.push({ kicker: 'Bills sorted', body: <Big value={y.bills.count} format={n => plural(Math.round(n), 'bill')} />, note: y.bills.top ? `Most often: ${y.bills.top}.` : undefined });
  if (y.withdrawals.count > 0) cards.push({ kicker: 'Cashed out to your bank', body: <Big value={y.withdrawals.ngn} format={ngn} />, note: `${plural(y.withdrawals.count, 'withdrawal')}.` });
  if (y.deposits.count > 0) cards.push({ kicker: 'Naira you brought in', body: <Big value={y.deposits.ngn} format={ngn} />, note: `${plural(y.deposits.count, 'deposit')} turned into digital dollars.` });
  if (y.abroad.count > 0) cards.push({ kicker: 'Sent abroad', body: <Big value={y.abroad.count} format={n => plural(Math.round(n), 'payment')} />, note: y.abroad.currencies.length ? `Paid out in ${y.abroad.currencies.join(', ')}.` : undefined });
  if (y.chains.length > 0) cards.push({ kicker: 'Across the chains', body: plural(y.chains.length, 'network'), note: `${y.chains.join(', ')}. ${y.bridges.count ? plural(y.bridges.count, 'bridge') + '. ' : ''}${y.walletSends.count ? plural(y.walletSends.count, 'wallet send') + '.' : ''}` });
  if (y.trades.count > 0) cards.push({ kicker: 'Trades', body: <Big value={y.trades.count} format={n => plural(Math.round(n), 'trade')} /> });
  if (y.earn.earned > 0) cards.push({ kicker: 'Earned while you slept', body: <Big value={y.earn.earned} format={n => `$${n.toFixed(2)}`} />, note: 'From Earn.' });
  if (y.shiftPoints > 0) cards.push({ kicker: '$SHIFT points', body: <Big value={y.shiftPoints} format={n => Math.round(n).toLocaleString('en-NG')} />, note: 'Usage rewards you collected along the way.' });

  const max = Math.max(1, ...y.months);
  const thisMonth = new Date(Date.now() + 3600_000).getUTCMonth();

  return (
    <div className="space-y-4 pb-6">
      <PageHeader title="Your year with Kobocent" subtitle={`${y.year}, added up`} />

      <section className="rounded-3xl p-6 bg-cream-warm dark:bg-night-card text-center">
        <div className="mx-auto w-fit"><TreeSpinner size={72} /></div>
        <div className="font-display text-[44px] font-bold text-ink dark:text-cream-warm leading-none mt-3"><Big value={y.actions} format={n => Math.round(n).toLocaleString('en-NG')} /></div>
        <p className="muted text-[15px] mt-2">{y.actions === 1 ? 'thing you did with Kobocent this year' : 'things you did with Kobocent this year'}</p>
      </section>

      {y.actions === 0 ? (
        <EmptyState title="Your story starts now" body="Add money, pay a bill or send to a bank, and next year this page will be full." action={<Link href="/app/add-money" className="btn-primary">Add money</Link>} />
      ) : (
        <>
          {cards.map((c, i) => <Card key={c.kicker} i={i} kicker={c.kicker} note={c.note}>{c.body}</Card>)}

          {y.busiestMonth !== null && (
            <section className="surface rounded-3xl p-6">
              <div className="text-[12.5px] font-semibold uppercase tracking-wide muted">Your busiest month</div>
              <div className="font-display text-[30px] font-bold text-ink dark:text-cream-warm mt-1">{MONTHS[y.busiestMonth]}</div>
              <div className="mt-4 flex items-end gap-1.5 h-24" role="img" aria-label={`Activity by month. Busiest: ${MONTHS[y.busiestMonth]} with ${y.months[y.busiestMonth]}.`}>
                {y.months.slice(0, thisMonth + 1).map((n, m) => (
                  <div key={m} className="flex-1 flex flex-col items-center justify-end h-full" title={`${MONTHS[m]}: ${n}`}>
                    <div className="w-full rounded-t-[4px]" style={{ height: `${Math.max(n ? 6 : 2, (n / max) * 100)}%`, background: m === y.busiestMonth ? '#C1502E' : '#E4D8C6' }} />
                    <span className="text-[10.5px] muted mt-1">{MONTHS[m][0]}</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <section className="rounded-3xl p-6 text-center text-white" style={{ background: '#58834C' }}>
        <div className="font-display text-[26px] font-bold">Merry Christmas 🎄</div>
        <p className="text-[15px] text-white/90 mt-2">Thank you for building your money life with us. Here’s to an even better {y.year + 1}.</p>
        <Link href="/app" className="mt-5 inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-white text-[#20211F] font-semibold">Back home</Link>
      </section>
    </div>
  );
}
