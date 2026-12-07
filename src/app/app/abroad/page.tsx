'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { kc, KcError, usd } from '@/lib/kc';
import { PageHeader } from '@/components/app/PageHeader';
import { ErrorNote } from '@/components/app/ErrorNote';
import { Sheet, Skeleton } from '@/components/app/ui';
import { TelegramLogin, type TelegramUser } from '@/components/app/TelegramLogin';
import { IconCheck, IconChevron, IconGlobe, IconPlus, IconShield } from '@/components/app/Icons';
import { initials } from '@/components/app/money';

/**
 * Send abroad: pay a supplier or a person in another country from USDC/USDT. They receive the exact amount typed;
 * our fee goes on top (backend docs/BLOXFI.md, src/services/globalpay.js).
 *
 * 2026-12-05, preview: countries, saved recipients (form built from the payout corridor's requirements) and an
 * indicative price work. Paying opens with backend step 3 (`paymentsOpen`). On Home since 2026-12-07.
 * 2026-12-07, step 3a: the amount screen shows the partner's exact price for the chosen recipient (/abroad/quote). Never name the payments partner on this screen.
 */

interface Way { beneficiaryType: 'business' | 'individual'; destinationType: string; label: string; min: number | null; max: number | null }
interface Country { code: string; country: string; name: string; currencyName: string; ways: Way[] }
interface Corridors { available: boolean; currencies: Country[]; paymentsOpen: boolean }
interface Field { path: string; label: string; type: string; required: boolean; description?: string | null; options: Array<{ value: string; label: string }> | null; maxLength?: number | null }
interface Form { ok: true; currency: string; country: string; beneficiaryType: string; destinationType: string; payoutLabel: string; identity: Field[]; fields: Field[] }
interface Recipient { id: string; currency: string; country: string; destinationType: string; beneficiaryType: string; label: string; summary: { name: string; bank: string | null; last4: string | null } }
interface Estimate { ok: true; indicative: boolean; currency: string; amount: number; rate: number; costUsd: number; feeUsd: number; totalUsd: number; minUsd: number; belowMin: boolean }

const flag = (cc: string) => cc.toUpperCase().replace(/./g, c => String.fromCodePoint(127397 + c.charCodeAt(0)));
const money = (n: number, cur: string) => { try { return new Intl.NumberFormat('en', { style: 'currency', currency: cur, maximumFractionDigits: 2 }).format(n); } catch { return `${n.toLocaleString('en')} ${cur}`; } };
const typeLabel = (t: string) => (t === 'business' ? 'A business' : 'A person');

export default function AbroadPage() {
  const [data, setData] = useState<Corridors | null>(null);
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [error, setError] = useState('');
  const [needsLink, setNeedsLink] = useState(false);
  const [country, setCountry] = useState<Country | null>(null);
  const [to, setTo] = useState<Recipient | null>(null);
  const [adding, setAdding] = useState(false);

  const loadRecipients = useCallback(() => kc<{ recipients: Recipient[] }>('abroad/recipients').then(r => setRecipients(r.recipients)).catch(() => {}), []);
  useEffect(() => {
    kc<Corridors>('abroad/corridors').then(setData).catch(e => {
      if (e instanceof KcError && e.status === 409) setNeedsLink(true);
      else setError(e instanceof Error ? e.message : 'Could not load');
    });
    loadRecipients();
  }, [loadRecipients]);

  if (needsLink) {
    return (<div className="space-y-6"><PageHeader title="Send abroad" />
      <div className="surface rounded-3xl p-6 text-center"><p className="muted text-[15px] mb-4">Link your Telegram account to send money abroad from the web app.</p><Link href="/app/settings" className="btn-primary">Open Settings</Link></div></div>);
  }

  const mine = country ? recipients.filter(r => r.currency === country.code) : [];

  return (
    <div className="space-y-6">
      <PageHeader title="Send abroad" subtitle="Pay suppliers and people in other countries from your USDC or USDT. They receive the exact amount you type." />

      {data && !data.paymentsOpen && (
        <div className="rounded-2xl bg-terracotta-soft px-4 py-3 text-[14px] leading-relaxed">
          <span className="font-semibold text-ink dark:text-cream-warm">Preview.</span> <span className="muted">You can save recipients and see today’s price. Payments open soon, and we’ll tell you the moment they do.</span>
        </div>
      )}

      {error ? <div className="surface rounded-2xl p-5 text-[15px]">{error}</div>
        : !data ? <div className="space-y-3"><Skeleton className="h-16" /><Skeleton className="h-16" /><Skeleton className="h-16" /></div>
        : !data.available ? <div className="surface rounded-3xl p-6 text-center muted text-[15px]">Send abroad isn’t available yet. Check back soon.</div>
        : !country ? (
          <section className="space-y-3 animate-fade-up">
            <div className="eyebrow">Where to?</div>
            <ul className="surface rounded-2xl divide-y divide-cream-border dark:divide-night-border px-2">
              {data.currencies.map(c => (
                <li key={c.code}>
                  <button onClick={() => { setCountry(c); setTo(null); setAdding(false); }} className="w-full flex items-center gap-3.5 px-2 py-3 min-h-[64px] text-left hover:text-terracotta">
                    <span className="text-[28px] leading-none w-11 text-center" aria-hidden="true">{flag(c.country)}</span>
                    <div className="flex-1 min-w-0"><div className="font-medium text-ink dark:text-cream-warm">{c.name}</div><div className="text-[13px] muted">{c.currencyName} · {c.code}{recipients.some(r => r.currency === c.code) ? ' · saved recipients' : ''}</div></div>
                    <IconChevron size={16} className="muted" />
                  </button>
                </li>
              ))}
            </ul>
            <p className="text-[12.5px] muted text-center">More countries are being added, including Kenya.</p>
          </section>
        ) : to ? (
          <Amount country={country} to={to} paymentsOpen={data.paymentsOpen} onBack={() => setTo(null)} />
        ) : adding || mine.length === 0 ? (
          <NewRecipient country={country} onCancel={() => (mine.length ? setAdding(false) : setCountry(null))}
            onSaved={(r) => { setRecipients(x => [r, ...x]); setTo(r); setAdding(false); }} />
        ) : (
          <section className="space-y-3 animate-fade-up">
            <CountryChip c={country} onChange={() => setCountry(null)} />
            <div className="eyebrow pt-2">Send to</div>
            <button onClick={() => setAdding(true)} className="w-full surface rounded-2xl p-4 flex items-center gap-3.5 text-left hover:border-terracotta min-h-[64px]">
              <span className="grid place-items-center h-12 w-12 rounded-2xl bg-terracotta text-white"><IconPlus size={22} /></span>
              <div className="flex-1"><div className="font-semibold text-ink dark:text-cream-warm">New recipient</div><div className="text-[13px] muted">A business or a person in {country.name}</div></div>
              <IconChevron size={18} className="muted" />
            </button>
            <ul className="surface rounded-2xl divide-y divide-cream-border dark:divide-night-border px-2">
              {mine.map(r => (
                <li key={r.id} className="flex items-center">
                  <button onClick={() => setTo(r)} className="flex-1 flex items-center gap-3.5 px-2 py-3 min-h-[64px] text-left hover:text-terracotta min-w-0">
                    <span className="grid place-items-center h-11 w-11 rounded-full bg-cream-warm dark:bg-night font-semibold text-terracotta">{initials(r.summary.name)}</span>
                    <div className="flex-1 min-w-0"><div className="font-medium text-ink dark:text-cream-warm truncate">{r.summary.name}</div><div className="text-[13px] muted truncate">{[r.summary.bank, r.summary.last4 && `····${r.summary.last4}`, typeLabel(r.beneficiaryType).replace('A ', '')].filter(Boolean).join(' · ')}</div></div>
                  </button>
                  <button aria-label={`Remove ${r.summary.name}`} onClick={async () => { if (!confirm(`Remove ${r.summary.name}?`)) return; await kc(`abroad/recipients/${r.id}/remove`, { method: 'POST', body: {} }).catch(() => {}); loadRecipients(); }}
                    className="h-11 px-3 text-[13px] muted hover:text-[#B84A40]">Remove</button>
                </li>
              ))}
            </ul>
          </section>
        )}
    </div>
  );
}

function CountryChip({ c, onChange }: { c: Country; onChange: () => void }) {
  return (
    <button onClick={onChange} className="w-full flex items-center gap-3 rounded-2xl border border-terracotta bg-terracotta-soft p-3 text-left min-h-[56px]">
      <span className="text-[26px] leading-none w-10 text-center" aria-hidden="true">{flag(c.country)}</span>
      <span className="flex-1 font-medium text-ink dark:text-cream-warm">{c.name} · {c.code}</span>
      <span className="text-[13px] text-terracotta font-semibold">Change</span>
    </button>
  );
}

function NewRecipient({ country, onSaved, onCancel }: { country: Country; onSaved: (r: Recipient) => void; onCancel: () => void }) {
  const types = Array.from(new Set(country.ways.map(w => w.beneficiaryType)));
  const [type, setType] = useState<string>(types.includes('business') ? 'business' : types[0]);
  const ways = country.ways.filter(w => w.beneficiaryType === type);
  const [way, setWay] = useState<Way | null>(ways[0] || null);
  useEffect(() => { setWay(country.ways.find(w => w.beneficiaryType === type) || null); }, [type, country]);
  const [form, setForm] = useState<Form | null>(null);
  const [formErr, setFormErr] = useState('');
  const [identity, setIdentity] = useState<Record<string, string>>({});
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    setForm(null); setFormErr(''); setValues({}); setErrors({});
    if (!way) return;
    let live = true;
    kc<Form>(`abroad/form?currency=${country.code}&beneficiaryType=${way.beneficiaryType}&destinationType=${encodeURIComponent(way.destinationType)}`)
      .then(f => { if (live) setForm(f); }).catch(e => { if (live) setFormErr(e instanceof Error ? e.message : 'Could not load the form'); });
    return () => { live = false; };
  }, [way, country.code]);

  const missing = useMemo(() => {
    if (!form) return true;
    return [...form.identity.map(f => [f, identity[f.path]] as const), ...form.fields.map(f => [f, values[f.path]] as const)].some(([f, v]) => f.required && !String(v || '').trim());
  }, [form, identity, values]);

  async function onAuth(user: TelegramUser) {
    if (!form || !way) return;
    setSaving(true); setErr(''); setErrors({});
    try {
      const { reauthToken } = await kc<{ reauthToken: string }>('auth/reauth', { method: 'POST', body: user });
      const r = await kc<{ ok: true; recipient: Recipient }>('abroad/recipients', { method: 'POST', headers: { 'X-Reauth-Token': reauthToken },
        body: { currency: country.code, beneficiaryType: way.beneficiaryType, destinationType: way.destinationType, identity, values } });
      setConfirmOpen(false);
      onSaved({ ...r.recipient, id: String(r.recipient.id) });
    } catch (e) {
      if (e instanceof KcError && e.data && typeof e.data === 'object' && 'errors' in e.data && e.data.errors) setErrors(e.data.errors as Record<string, string>);
      setErr(e instanceof Error ? e.message : 'Could not save this recipient');
      setConfirmOpen(false);
    } finally { setSaving(false); }
  }

  const input = 'w-full rounded-xl border border-cream-border dark:border-night-border bg-cream dark:bg-night px-4 min-h-[48px] text-[16px] outline-none focus:border-terracotta';
  const renderField = (f: Field, val: string, set: (v: string) => void) => (
    <label key={f.path} className="block">
      <span className="block text-[13.5px] font-medium text-ink dark:text-cream-warm mb-1.5">{f.label}{!f.required && <span className="muted font-normal"> (optional)</span>}</span>
      {f.options ? (
        <select value={val} onChange={e => set(e.target.value)} className={input}>
          <option value="">Choose…</option>
          {f.options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ) : (
        <input value={val} onChange={e => set(e.target.value)} maxLength={f.maxLength || undefined} autoComplete="off"
          type={f.type === 'email' ? 'email' : f.type === 'tel' ? 'tel' : 'text'} inputMode={f.type === 'tel' ? 'tel' : undefined} className={input} />
      )}
      {f.description && <span className="block text-[12.5px] muted mt-1">{f.description}</span>}
      <ErrorNote msg={errors[f.path] || ''} className="text-[13px] text-[#B84A40] mt-1" />
    </label>
  );

  return (
    <div className="space-y-5 animate-fade-up">
      <CountryChip c={country} onChange={onCancel} />

      <section className="surface rounded-3xl p-5">
        <div className="eyebrow mb-3">1 · Who are you paying?</div>
        <div className="grid grid-cols-2 gap-2">
          {(['business', 'individual'] as const).map(t => (
            <button key={t} disabled={!types.includes(t)} onClick={() => setType(t)}
              className={`rounded-2xl border min-h-[56px] font-semibold text-[15px] disabled:opacity-40 ${type === t ? 'bg-terracotta text-white border-terracotta' : 'border-cream-border dark:border-night-border hover:border-terracotta'}`}>
              {typeLabel(t)}{!types.includes(t) && <span className="block text-[11.5px] font-normal">not yet</span>}
            </button>
          ))}
        </div>
        {ways.length > 1 && (
          <div className="mt-3 flex flex-wrap gap-2">{ways.map(w => (
            <button key={w.destinationType} onClick={() => setWay(w)} className={`rounded-full px-4 min-h-[40px] text-[14px] font-semibold border ${way?.destinationType === w.destinationType ? 'bg-ink text-cream border-ink' : 'border-cream-border dark:border-night-border'}`}>{w.label}</button>
          ))}</div>
        )}
        {way && <p className="mt-3 text-[13px] muted">Paid by {way.label.toLowerCase()}{way.min ? ` · minimum ${money(way.min, country.code)}` : ''}.</p>}
      </section>

      <section className="surface rounded-3xl p-5 space-y-4">
        <div className="eyebrow">2 · Their details</div>
        {formErr ? <ErrorNote msg={formErr} className="text-[14px] text-[#B84A40]" />
          : !form ? <div className="space-y-3"><Skeleton className="h-12" /><Skeleton className="h-12" /><Skeleton className="h-12" /></div>
          : (<>
            {form.identity.map(f => renderField(f, identity[f.path] || '', v => setIdentity(x => ({ ...x, [f.path]: v }))))}
            <div className="border-t border-cream-border dark:border-night-border pt-4 eyebrow">Where the money goes</div>
            {form.fields.map(f => renderField(f, values[f.path] || '', v => setValues(x => ({ ...x, [f.path]: v }))))}
          </>)}
      </section>

      <ErrorNote msg={err} className="text-[14px] text-[#B84A40]" />
      <button disabled={missing} onClick={() => setConfirmOpen(true)} className="btn-primary w-full min-h-[56px] disabled:opacity-40 disabled:pointer-events-none">Save recipient</button>
      <button onClick={onCancel} className="btn-ghost w-full">Back</button>

      <Sheet open={confirmOpen} onClose={() => setConfirmOpen(false)} title="Confirm it’s you">
        <div className="flex items-start gap-3 mb-5 rounded-2xl bg-terracotta-soft p-4">
          <IconShield size={22} className="text-terracotta shrink-0 mt-0.5" />
          <div className="text-[14.5px] leading-relaxed">
            <div className="font-semibold text-ink dark:text-cream-warm">This step is for your security</div>
            <p className="muted mt-1">Saving where money goes needs your Telegram, so nobody else can add a recipient even if they got into your web session. We’ll also message you on Telegram.</p>
          </div>
        </div>
        <div className="rounded-2xl bg-cream-warm dark:bg-night p-4 mb-5 text-[14.5px]">
          <div className="font-semibold text-ink dark:text-cream-warm">{identity.fullName}</div>
          <div className="muted">{country.name} · {country.code} · {way?.label}</div>
        </div>
        <div className={saving ? 'opacity-50 pointer-events-none' : ''}><TelegramLogin onAuth={onAuth} /></div>
      </Sheet>
    </div>
  );
}

function Amount({ country, to, paymentsOpen, onBack }: { country: Country; to: Recipient; paymentsOpen: boolean; onBack: () => void }) {
  const [raw, setRaw] = useState('');
  const value = Number(raw) || 0;
  const [est, setEst] = useState<Estimate | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [note, setNote] = useState('');
  const [review, setReview] = useState(false);

  const [tick, setTick] = useState(0);
  const priced = useRef('');
  // The exact price for this recipient (they receive exactly `value`); if the partner can't price it right now, today's
  // estimate instead. An exact price is re-asked every 50 s, since the partner's price lasts about a minute.
  useEffect(() => {
    setErr('');
    if (!value) { setEst(null); return; }
    // A new amount or recipient hides the old numbers until the new price arrives; a refresh keeps them on screen.
    const key = `${value}|${to.id}`;
    let live = true; if (priced.current !== key) { priced.current = key; setBusy(true); }
    const t = setTimeout(async () => {
      try {
        const q = await kc<Estimate>(`abroad/quote?recipientId=${to.id}&amount=${value}`).catch(async (e) => {
          if (e instanceof KcError && e.status === 503) return kc<Estimate>(`abroad/estimate?currency=${country.code}&amount=${value}`);
          throw e;
        });
        if (live) setEst(q);
      } catch (e) { if (live) { setEst(null); setErr(e instanceof Error ? e.message : 'Could not price this'); } }
      finally { if (live) setBusy(false); }
    }, tick ? 0 : 350);
    return () => { live = false; clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, country.code, to.id, tick]);
  useEffect(() => {
    if (!est || est.indicative) return;
    const i = setTimeout(() => setTick(n => n + 1), 50_000);
    return () => clearTimeout(i);
  }, [est]);

  const minAmount = est ? Math.ceil(est.minUsd * est.rate) : null;
  const ready = !!est && !est.belowMin && !busy;
  const first = to.summary.name.split(' ')[0];

  return (
    <div className="space-y-5 animate-fade-up">
      <button onClick={onBack} className="w-full surface rounded-2xl p-4 flex items-center gap-3.5 text-left hover:border-terracotta min-h-[64px]">
        <span className="grid place-items-center h-12 w-12 rounded-full bg-terracotta text-white font-semibold">{initials(to.summary.name)}</span>
        <div className="flex-1 min-w-0"><div className="font-semibold text-ink dark:text-cream-warm truncate">{to.summary.name}</div><div className="text-[13.5px] muted truncate">{flag(country.country)} {country.name}{to.summary.bank ? ` · ${to.summary.bank}` : ''}{to.summary.last4 ? ` ····${to.summary.last4}` : ''}</div></div>
        <span className="text-[13px] font-semibold text-terracotta">Change</span>
      </button>

      <section className="surface rounded-3xl p-6 text-center">
        <label htmlFor="amt" className="eyebrow">{first} receives exactly</label>
        <div className="mt-2 flex items-baseline justify-center gap-2">
          <input id="amt" value={raw} onChange={e => setRaw(e.target.value.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1').slice(0, 12))} inputMode="decimal" placeholder="0" autoFocus
            style={{ width: `${Math.max(1, (raw || '0').length) + 0.5}ch` }}
            className="bg-transparent font-display font-bold text-[48px] leading-none text-ink dark:text-cream-warm outline-none text-center placeholder:text-cream-border max-w-full" />
          <span className="font-display text-[24px] text-warmgray">{country.code}</span>
        </div>
        {minAmount && <p className="mt-2 text-[12.5px] muted">Minimum about {money(minAmount, country.code)} ({usd(est!.minUsd)})</p>}
        <input value={note} onChange={e => setNote(e.target.value.slice(0, 60))} placeholder="What’s it for? e.g. Invoice 1043" aria-label="Note"
          className="mt-4 w-full rounded-xl border border-cream-border dark:border-night-border bg-cream dark:bg-night px-4 min-h-[48px] text-[15px] text-center outline-none focus:border-terracotta" />
      </section>

      {err ? <ErrorNote msg={err} className="surface rounded-3xl p-5 text-[14.5px] text-[#B84A40]" />
        : value ? (
          <div className="rounded-3xl p-5 bg-ink dark:bg-night-card text-cream shadow-card">
            <div className="text-[13.5px] text-cream/70">You pay</div>
            <div className="font-display font-bold text-[34px] leading-tight tabular-nums">{busy || !est ? <span className="inline-block h-9 w-32 rounded-xl bg-white/10 animate-pulse align-middle" /> : usd(est.totalUsd)}<span className="text-[15px] font-sans font-medium text-cream/70 ml-2">USDC or USDT</span></div>
            {est && !busy && (
              <dl className="mt-3 grid grid-cols-2 gap-y-1.5 text-[13.5px]">
                <dt className="text-cream/70">{first} receives</dt><dd className="text-right font-mono">{money(est.amount, country.code)}</dd>
                <dt className="text-cream/70">Rate</dt><dd className="text-right font-mono">$1 = {est.rate.toLocaleString('en', { maximumFractionDigits: 4 })} {country.code}</dd>
                <dt className="text-cream/70">Fee</dt><dd className="text-right font-mono">{usd(est.feeUsd)}</dd>
              </dl>
            )}
            {est?.belowMin && <p className="mt-3 text-[13px] text-terracotta-light">The minimum per payment is {usd(est.minUsd)}.</p>}
            {est && !est.belowMin && <p className="mt-3 text-[12px] text-cream/60">{est.indicative ? 'Today’s estimate. The exact price is locked when you confirm.' : `Exact price: ${first} receives exactly ${money(est.amount, country.code)}. It refreshes every minute.`}</p>}
          </div>
        ) : null}

      <button disabled={!ready} onClick={() => setReview(true)} className="btn-primary w-full min-h-[56px] text-[16px] disabled:opacity-40 disabled:pointer-events-none">
        {busy && value ? 'Getting the rate…' : value ? `Review ${money(value, country.code)} to ${first}` : 'Enter an amount'}
      </button>

      <Sheet open={review} onClose={() => setReview(false)} title="Review payment">
        {est && (
          <>
            <div className="text-center py-2">
              <div className="muted text-[13.5px]">{to.summary.name} receives exactly</div>
              <div className="font-display font-bold text-[38px] text-ink dark:text-cream-warm leading-tight">{money(est.amount, country.code)}</div>
              <div className="muted text-[13.5px]">{flag(country.country)} {country.name}{to.summary.bank ? ` · ${to.summary.bank}` : ''}{to.summary.last4 ? ` ····${to.summary.last4}` : ''}</div>
            </div>
            <dl className="mt-4 rounded-2xl bg-cream-warm dark:bg-night p-4 grid grid-cols-2 gap-y-2 text-[14px]">
              <dt className="muted">Rate</dt><dd className="text-right font-mono">$1 = {est.rate.toLocaleString('en', { maximumFractionDigits: 4 })} {country.code}</dd>
              <dt className="muted">Fee</dt><dd className="text-right font-mono">{usd(est.feeUsd)}</dd>
              <dt className="muted font-semibold">You pay</dt><dd className="text-right font-mono font-semibold">{usd(est.totalUsd)}</dd>
              {note && (<><dt className="muted">Note</dt><dd className="text-right truncate">{note}</dd></>)}
            </dl>
            <p className="mt-3 text-[12.5px] muted text-center">Bank transfers abroad follow each country’s banking hours. A business payment may ask for an invoice.</p>
            {paymentsOpen ? (
              <div className="mt-5 rounded-2xl bg-cream-warm dark:bg-night p-4 text-[14px] muted text-center">Payments are switching on. Try again in a few minutes.</div>
            ) : (
              <div className="mt-5 rounded-2xl bg-terracotta-soft p-4 flex gap-3 items-start">
                <IconGlobe size={22} className="text-terracotta shrink-0 mt-0.5" />
                <p className="text-[14px] leading-relaxed"><span className="font-semibold text-ink dark:text-cream-warm">Payments open soon.</span> <span className="muted">{to.summary.name} is saved, and this is what you’d pay today. We’ll tell you on Telegram when you can send.</span></p>
              </div>
            )}
            <button disabled className="btn-primary w-full min-h-[56px] mt-4 opacity-40 pointer-events-none"><IconCheck size={18} />Opens soon</button>
            <button onClick={() => setReview(false)} className="btn-ghost w-full mt-3">Close</button>
          </>
        )}
      </Sheet>
    </div>
  );
}
