'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { kc, KcError, usd } from '@/lib/kc';
import { PageHeader } from '@/components/app/PageHeader';
import { ErrorNote } from '@/components/app/ErrorNote';
import { Sheet, Skeleton } from '@/components/app/ui';
import { TelegramLogin, type TelegramUser } from '@/components/app/TelegramLogin';
import { IconCheck, IconChevron, IconGlobe, IconPlus, IconShield } from '@/components/app/Icons';
import { initials, newKey, HoldToConfirm, Outcome } from '@/components/app/money';
import { prepareFile as prepareUpload } from '@/lib/upload';
import { usePayFrom, PayFromPicker, fundingLines, type Funding } from '@/components/app/PayFrom';

/**
 * Send abroad: pay a supplier or a person in another country from USDC/USDT. They receive the exact amount typed;
 * our fee goes on top (backend docs/BLOXFI.md, src/services/globalpay.js).
 *
 * 2026-12-05, preview: countries, saved recipients (form built from the payout corridor's requirements) and an
 * indicative price work. Paying opens with backend step 3 (`paymentsOpen`). On Home since 2026-12-07.
 * 2026-12-07, step 3a: the amount screen shows the partner's exact price for the chosen recipient (/abroad/quote). Never name the payments partner on this screen.
 * 2026-12-09, step 3b: paying. Every payment abroad is a third-party payout: an invoice each time, an agreement or contract
 * with the recipient once (kept on the recipient), a purpose and a line of remarks. Files ≤ 3 MB (photos are shrunk here).
 * Nigeria opens Send to bank (instant, no documents).
 * 2026-12-10: real flag images (Windows shows emoji flags as two letters), the minimum always on the amount screen
 * (the partner's floor in the recipient's currency, and ours), a "Which should I choose?" explainer for payout methods,
 * and naira through the partner for testers only (backend GLOBALPAY_TESTERS).
 */

interface Way { beneficiaryType: 'business' | 'individual'; destinationType: string; label: string; min: number | null; max: number | null }
interface Country { code: string; country: string; name: string; currencyName: string; ways: Way[]; testOnly?: boolean }
interface Corridors { available: boolean; currencies: Country[]; paymentsOpen: boolean; tester?: boolean }
interface Field { path: string; label: string; type: string; required: boolean; description?: string | null; options: Array<{ value: string; label: string }> | null; maxLength?: number | null }
interface Form { ok: true; currency: string; country: string; beneficiaryType: string; destinationType: string; payoutLabel: string; identity: Field[]; fields: Field[] }
interface Recipient { id: string; currency: string; country: string; destinationType: string; beneficiaryType: string; label: string; summary: { name: string; bank: string | null; last4: string | null }; ownAccount?: boolean }
interface Estimate { ok: true; indicative: boolean; currency: string; amount: number; rate: number; costUsd: number; feeUsd: number; totalUsd: number; minUsd: number; belowMin: boolean; purposes?: Array<{ value: string; label: string }>; hasProof?: boolean; ownAccount?: boolean;
  // "Pay from" another balance (2026-12-11): the server's plan for the chosen balance.
  canPay?: boolean; funding?: Funding | null; fundingError?: string | null; maxUsd?: number | null }
interface Payment { id: string; status: string; currency: string; amount: number; asset: string; totalUsd: number | null; feeUsd: number | null; error: string | null; userTx: string | null }
interface PayResult { ok?: boolean; payment?: Payment; code?: string; error?: string; paymentId?: string | null }

/** A real flag image (public/flags): Windows shows emoji flags as two letters. The euro gets the EU flag. */
function Flag({ cc, currency, size = 28 }: { cc: string; currency?: string; size?: number }) {
  const code = currency === 'EUR' ? 'eu' : cc.toLowerCase();
  return <img src={`/flags/${code}.svg`} alt="" aria-hidden="true" width={Math.round(size * 1.5)} height={size} className="inline-block rounded-[4px] object-cover shadow-[0_0_0_1px_rgba(0,0,0,0.08)] shrink-0" style={{ width: Math.round(size * 1.5), height: size }} />;
}

/** Plain-language help for the payout methods the partner offers (labels vary, so match on the type and label). */
function wayHelp(w: Way, country: Country): { title: string; body: string } {
  const s = `${w.destinationType} ${w.label}`.toLowerCase();
  if (/fed ?wire|domestic wire|us wire/.test(s)) return { title: 'Fedwire (US domestic wire)', body: 'For a bank account in the United States. Arrives the same business day when sent before the bank’s cut-off. Needs the account number and the bank’s wire routing number (ABA), which can differ from the routing number on cheques.' };
  if (/\bach\b/.test(s)) return { title: 'ACH (US bank transfer)', body: 'For a bank account in the United States. Usually 1 to 3 business days. Needs the account number and the ACH routing number.' };
  if (/swift|international/.test(s) || (w.destinationType === 'wire' && !/local/.test(s))) return { title: 'International wire (SWIFT)', body: `Through the global SWIFT network. Use it when the bank gives you a SWIFT/BIC code${country.code === 'USD' ? ', or when the dollar account is held outside the United States' : ''}. Usually 1 to 3 business days, following banking hours.` };
  if (/mobile/.test(s)) return { title: 'Mobile money', body: 'Straight to a mobile money wallet, using the phone number registered on it. Usually the fastest option where it exists.' };
  if (/iban|sepa/.test(s)) return { title: 'Bank transfer (IBAN)', body: 'For bank accounts that have an IBAN. Usually the same or next business day.' };
  return { title: 'Local bank transfer', body: `Through ${country.name}’s own banking system, to an account in ${country.currencyName}. Usually the cheapest and fastest way when the account is in ${country.name}.` };
}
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
              <li>
                <Link href="/app/send" className="w-full flex items-center gap-3.5 px-2 py-3 min-h-[64px] text-left hover:text-terracotta">
                  <span className="w-11 grid place-items-center"><Flag cc="NG" /></span>
                  <div className="flex-1 min-w-0"><div className="font-medium text-ink dark:text-cream-warm">Nigeria</div><div className="text-[13px] muted">Naira · NGN · any Nigerian bank, in seconds</div></div>
                  <IconChevron size={16} className="muted" />
                </Link>
              </li>
              {data.currencies.map(c => (
                <li key={c.code}>
                  <button onClick={() => { setCountry(c); setTo(null); setAdding(false); }} className="w-full flex items-center gap-3.5 px-2 py-3 min-h-[64px] text-left hover:text-terracotta">
                    <span className="w-11 grid place-items-center"><Flag cc={c.country} currency={c.code} /></span>
                    <div className="flex-1 min-w-0"><div className="font-medium text-ink dark:text-cream-warm">{c.name}</div><div className="text-[13px] muted">{c.currencyName} · {c.code}{c.testOnly ? ' · testers only' : ''}{recipients.some(r => r.currency === c.code) ? ' · saved recipients' : ''}</div></div>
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
                    <div className="flex-1 min-w-0"><div className="font-medium text-ink dark:text-cream-warm truncate">{r.summary.name}</div><div className="text-[13px] muted truncate">{[r.summary.bank, r.summary.last4 && `····${r.summary.last4}`, r.ownAccount ? 'Your own account' : typeLabel(r.beneficiaryType).replace('A ', '')].filter(Boolean).join(' · ')}</div></div>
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
      <span className="w-10 grid place-items-center"><Flag cc={c.country} currency={c.code} size={24} /></span>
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
  // "This is my own account" (2026-12-12): naira to an account in the user's own name. The bank's name for it must match
  // the name on the account they withdraw to; it is then paid with no invoice or agreement, and offered in Withdraw too.
  const canOwn = country.code === 'NGN' && type === 'individual';
  const [own, setOwn] = useState(false);
  useEffect(() => { if (!canOwn) setOwn(false); }, [canOwn]);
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
        body: { currency: country.code, beneficiaryType: way.beneficiaryType, destinationType: way.destinationType, identity, values, ...(own && canOwn ? { ownAccount: true } : {}) } });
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
        {way && <WayHelp ways={ways} way={way} country={country} />}
      </section>

      <section className="surface rounded-3xl p-5 space-y-4">
        <div className="eyebrow">2 · Their details</div>
        {formErr ? <ErrorNote msg={formErr} className="text-[14px] text-[#B84A40]" />
          : !form ? <div className="space-y-3"><Skeleton className="h-12" /><Skeleton className="h-12" /><Skeleton className="h-12" /></div>
          : (<>
            {canOwn && (
              <button type="button" role="switch" aria-checked={own} onClick={() => setOwn(o => !o)}
                className={`w-full flex items-start gap-3 rounded-2xl border p-4 text-left min-h-[56px] ${own ? 'border-terracotta bg-terracotta-soft' : 'border-cream-border dark:border-night-border'}`}>
                <span className={`mt-0.5 grid place-items-center h-6 w-6 shrink-0 rounded-md border-2 ${own ? 'bg-terracotta border-terracotta text-white' : 'border-cream-border dark:border-night-border'}`}>{own && <IconCheck size={14} />}</span>
                <span>
                  <span className="block font-semibold text-ink dark:text-cream-warm">This is my own account</span>
                  <span className="block text-[13px] muted mt-0.5">We check the name with your bank. If it matches the account you withdraw to, you send without an invoice or agreement, and it shows in Withdraw too.</span>
                </span>
              </button>
            )}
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
          <div className="muted">{country.name} · {country.code} · {way?.label}{own && canOwn ? ' · your own account' : ''}</div>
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

  // Solana USDC and USDT: the classic path pays from ONE of them (backend payments.js), so the larger one is what counts.
  // Any other balance, or a split across up to three, goes through "Pay from" (2026-12-11).
  const [bal, setBal] = useState<{ usdc: number; usdt: number } | null>(null);
  useEffect(() => {
    kc<{ sources: Array<{ kind: string; symbol: string; valueUsd: number | null; balance: number | null }> }>('withdraw/sources')
      .then(r => {
        const of = (s: string) => r.sources.filter(x => x.kind === 'solana_stable' && x.symbol === s).reduce((n, x) => n + (x.valueUsd ?? x.balance ?? 0), 0);
        setBal({ usdc: of('USDC'), usdt: of('USDT') });
      })
      .catch(() => setBal(null));   // unknown: the server still checks at Pay
  }, []);

  const pf = usePayFrom(est?.totalUsd || 0, bal ? Math.max(bal.usdc, bal.usdt) : null);
  const fromQ = pf.isSolana ? '' : `&from=${encodeURIComponent(pf.from)}`;

  const [tick, setTick] = useState(0);
  const priced = useRef('');
  // The exact price for this recipient (they receive exactly `value`); if the partner can't price it right now, today's
  // estimate instead. An exact price is re-asked every 50 s, since the partner's price lasts about a minute.
  useEffect(() => {
    setErr('');
    if (!value) { setEst(null); return; }
    // A new amount or recipient hides the old numbers until the new price arrives; a refresh keeps them on screen.
    const key = `${value}|${to.id}|${pf.from}`;
    let live = true; if (priced.current !== key) { priced.current = key; setBusy(true); }
    const t = setTimeout(async () => {
      try {
        const q = await kc<Estimate>(`abroad/quote?recipientId=${to.id}&amount=${value}${fromQ}`).catch(async (e) => {
          if (e instanceof KcError && e.status === 503) return kc<Estimate>(`abroad/estimate?currency=${country.code}&amount=${value}`);
          throw e;
        });
        if (live) setEst(q);
      } catch (e) { if (live) { setEst(null); setErr(e instanceof Error ? e.message : 'Could not price this'); } }
      finally { if (live) setBusy(false); }
    }, tick ? 0 : 350);
    return () => { live = false; clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, country.code, to.id, tick, fromQ]);
  useEffect(() => {
    if (!est || est.indicative) return;
    const i = setTimeout(() => setTick(n => n + 1), 50_000);
    return () => clearTimeout(i);
  }, [est]);

  // The minimum: the partner's floor for this payout method (in the recipient's currency) or ours in dollars, whichever is higher.
  const recWay = country.ways.find(w => w.beneficiaryType === to.beneficiaryType && w.destinationType === to.destinationType) || null;
  const ourMin = est ? Math.ceil(est.minUsd * est.rate) : null;
  const minAmount = Math.max(recWay?.min || 0, ourMin || 0) || null;
  const below = !!value && !!minAmount && value < minAmount;
  const canPay = bal ? Math.max(bal.usdc, bal.usdt) : null;
  const short = !!est && !busy && (pf.isSolana ? canPay !== null && canPay + 1e-6 < est.totalUsd : est.canPay === false);
  const fl = fundingLines(pf.isSolana ? null : est?.funding);
  const ready = !!est && !est.belowMin && !below && !busy && !short;
  const first = to.summary.name.split(' ')[0];

  return (
    <div className="space-y-5 animate-fade-up">
      <button onClick={onBack} className="w-full surface rounded-2xl p-4 flex items-center gap-3.5 text-left hover:border-terracotta min-h-[64px]">
        <span className="grid place-items-center h-12 w-12 rounded-full bg-terracotta text-white font-semibold">{initials(to.summary.name)}</span>
        <div className="flex-1 min-w-0"><div className="font-semibold text-ink dark:text-cream-warm truncate">{to.summary.name}</div><div className="text-[13.5px] muted truncate"><Flag cc={country.country} currency={country.code} size={13} /> {country.name}{to.summary.bank ? ` · ${to.summary.bank}` : ''}{to.summary.last4 ? ` ····${to.summary.last4}` : ''}</div></div>
        <span className="text-[13px] font-semibold text-terracotta">Change</span>
      </button>

      <PayFromPicker pf={pf} note="Recipients abroad are always paid in dollars. Coins are priced live, and we take care of the rest." />

      <section className="surface rounded-3xl p-6 text-center">
        <label htmlFor="amt" className="eyebrow">{first} receives exactly</label>
        <div className="mt-2 flex items-baseline justify-center gap-2">
          <input id="amt" value={raw} onChange={e => setRaw(e.target.value.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1').slice(0, 12))} inputMode="decimal" placeholder="0" autoFocus
            style={{ width: `${Math.max(1, (raw || '0').length) + 0.5}ch` }}
            className="bg-transparent font-display font-bold text-[48px] leading-none text-ink dark:text-cream-warm outline-none text-center placeholder:text-cream-border max-w-full" />
          <span className="font-display text-[24px] text-warmgray">{country.code}</span>
        </div>
        <p className={`mt-2 text-[12.5px] ${below ? 'text-[#B84A40] font-semibold' : 'muted'}`}>{minAmount ? `${below ? 'Below the minimum of' : 'Minimum'} ${money(minAmount, country.code)}${recWay ? ` by ${recWay.label.toLowerCase()}` : ''}` : 'Checking the minimum…'}</p>
        <input value={note} onChange={e => setNote(e.target.value.slice(0, 60))} placeholder="What’s it for? e.g. Invoice 1043" aria-label="Note"
          className="mt-4 w-full rounded-xl border border-cream-border dark:border-night-border bg-cream dark:bg-night px-4 min-h-[48px] text-[15px] text-center outline-none focus:border-terracotta" />
      </section>

      {err ? <ErrorNote msg={err} className="surface rounded-3xl p-5 text-[14.5px] text-[#B84A40]" />
        : value ? (
          <div className="rounded-3xl p-5 bg-ink dark:bg-night-card text-cream shadow-card">
            <div className="text-[13.5px] text-cream/70">You pay</div>
            <div className="font-display font-bold text-[34px] leading-tight tabular-nums">{busy || !est ? <span className="inline-block h-9 w-32 rounded-xl bg-white/10 animate-pulse align-middle" /> : usd(est.totalUsd)}<span className="text-[15px] font-sans font-medium text-cream/70 ml-2">{pf.isSolana ? 'USDC or USDT' : ''}</span></div>
            {est && !busy && (
              <dl className="mt-3 grid grid-cols-2 gap-y-1.5 text-[13.5px]">
                <dt className="text-cream/70">{first} receives</dt><dd className="text-right font-mono">{money(est.amount, country.code)}</dd>
                <dt className="text-cream/70">Rate</dt><dd className="text-right font-mono">$1 = {est.rate.toLocaleString('en', { maximumFractionDigits: 4 })} {country.code}</dd>
                <dt className="text-cream/70">Fee</dt><dd className="text-right font-mono">{usd(est.feeUsd)}</dd>
              </dl>
            )}
            {!pf.isSolana && est && !busy && !est.indicative && (
              <p className={`mt-3 text-[13px] ${short ? 'text-terracotta-light font-semibold' : 'text-cream/70'}`}>
                {short
                  ? <>{est.fundingError || 'Not enough in this balance.'} Choose another balance, or <Link href="/app/add-money" className="underline underline-offset-2 text-cream">add money</Link>.</>
                  : fl.paidFrom ? <>Paid from {fl.paidFrom}</> : null}
              </p>
            )}
            {pf.isSolana && bal && (
              <p className={`mt-3 text-[13px] ${short ? 'text-terracotta-light font-semibold' : 'text-cream/70'}`}>
                {short
                  ? <>You have {usd(canPay)} in {bal.usdc >= bal.usdt ? 'USDC' : 'USDT'}, {usd((est?.totalUsd || 0) - (canPay || 0))} short. <Link href="/app/add-money" className="underline underline-offset-2 text-cream">Add money</Link>{bal.usdc > 0 && bal.usdt > 0 ? ' (a payment is made from USDC or USDT, not both)' : ''}</>
                  : <>Available on Solana: {usd(bal.usdc)} USDC · {usd(bal.usdt)} USDT</>}
              </p>
            )}
            {est?.belowMin && <p className="mt-3 text-[13px] text-terracotta-light">The minimum per payment is {usd(est.minUsd)}.</p>}
            {est && !est.belowMin && <p className="mt-3 text-[12px] text-cream/60">{est.indicative ? 'Today’s estimate. The exact price is locked when you confirm.' : `Exact price: ${first} receives exactly ${money(est.amount, country.code)}. It refreshes every minute.`}</p>}
          </div>
        ) : null}

      <button disabled={!ready} onClick={() => setReview(true)} className="btn-primary w-full min-h-[56px] text-[16px] disabled:opacity-40 disabled:pointer-events-none">
        {below && minAmount ? `Minimum is ${money(minAmount, country.code)}` : short ? 'Not enough balance' : busy && value ? 'Getting the rate…' : value ? `Review ${money(value, country.code)} to ${first}` : 'Enter an amount'}
      </button>

      <Sheet open={review} onClose={() => setReview(false)} title="Review payment">
        {est && (
          <>
            <div className="text-center py-2">
              <div className="muted text-[13.5px]">{to.summary.name} receives exactly</div>
              <div className="font-display font-bold text-[38px] text-ink dark:text-cream-warm leading-tight">{money(est.amount, country.code)}</div>
              <div className="muted text-[13.5px]"><Flag cc={country.country} currency={country.code} size={13} /> {country.name}{to.summary.bank ? ` · ${to.summary.bank}` : ''}{to.summary.last4 ? ` ····${to.summary.last4}` : ''}</div>
            </div>
            <dl className="mt-4 rounded-2xl bg-cream-warm dark:bg-night p-4 grid grid-cols-2 gap-y-2 text-[14px]">
              <dt className="muted">Rate</dt><dd className="text-right font-mono">$1 = {est.rate.toLocaleString('en', { maximumFractionDigits: 4 })} {country.code}</dd>
              <dt className="muted">Fee</dt><dd className="text-right font-mono">{usd(est.feeUsd)}</dd>
              <dt className="muted font-semibold">You pay</dt><dd className="text-right font-mono font-semibold">{usd(est.totalUsd)}</dd>
              {fl.paidFrom && (<><dt className="muted">Paid from</dt><dd className="text-right">{fl.paidFrom}</dd></>)}
              {fl.feeLine && (<><dt className="muted">Network fees</dt><dd className="text-right">{fl.feeLine}</dd></>)}
              {note && (<><dt className="muted">Note</dt><dd className="text-right truncate">{note}</dd></>)}
            </dl>
            {fl.priceNote && <p className="mt-2 text-[12px] muted">{fl.priceNote}</p>}
            {paymentsOpen ? (
              <PayForm est={est} to={to} country={country} note={note} from={pf.isSolana ? '' : pf.from} onDone={onBack} />
            ) : (
              <>
                <p className="mt-3 text-[12.5px] muted text-center">Bank transfers abroad follow each country’s banking hours.</p>
                <div className="mt-5 rounded-2xl bg-terracotta-soft p-4 flex gap-3 items-start">
                  <IconGlobe size={22} className="text-terracotta shrink-0 mt-0.5" />
                  <p className="text-[14px] leading-relaxed"><span className="font-semibold text-ink dark:text-cream-warm">Payments open soon.</span> <span className="muted">{to.summary.name} is saved, and this is what you’d pay today. We’ll tell you on Telegram when you can send.</span></p>
                </div>
                <button disabled className="btn-primary w-full min-h-[56px] mt-4 opacity-40 pointer-events-none"><IconCheck size={18} />Opens soon</button>
              </>
            )}
            <button onClick={() => setReview(false)} className="btn-ghost w-full mt-3">Close</button>
          </>
        )}
      </Sheet>
    </div>
  );
}


// ── Paying (step 3b) ─────────────────────────────────────────────────────────────────────────────────
const MAX_BYTES = 3 * 1024 * 1024;
const prepareFile = (f: File) => prepareUpload(f, { maxBytes: MAX_BYTES });

function FilePick({ label, hint, done, busy, onPick }: { label: string; hint: string; done: string | null; busy: boolean; onPick: (f: File) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <button type="button" onClick={() => ref.current?.click()} disabled={busy}
      className={`w-full rounded-2xl border p-3.5 flex items-center gap-3 text-left min-h-[60px] ${done ? 'border-[#58834C] bg-[#58834C]/10' : 'border-dashed border-cream-border dark:border-night-border hover:border-terracotta'}`}>
      <span className={`grid place-items-center h-10 w-10 rounded-xl shrink-0 ${done ? 'bg-[#58834C] text-white' : 'bg-cream-warm dark:bg-night text-terracotta'}`}>{done ? <IconCheck size={18} /> : <IconPlus size={18} />}</span>
      <span className="flex-1 min-w-0"><span className="block font-medium text-ink dark:text-cream-warm text-[14.5px]">{busy ? 'Uploading…' : label}</span><span className="block text-[12.5px] muted truncate">{done || hint}</span></span>
      <input ref={ref} type="file" accept="application/pdf,image/jpeg,image/png,image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onPick(f); }} />
    </button>
  );
}

function PayForm({ est, to, country, note, from, onDone }: { est: Estimate; to: Recipient; country: Country; note: string; from: string; onDone: () => void }) {
  const purposes = est.purposes || [];
  const [purpose, setPurpose] = useState(purposes.length === 1 ? purposes[0].value : '');
  const [remarks, setRemarks] = useState(note);
  const [invoice, setInvoice] = useState<{ key: string; name: string } | null>(null);
  const [proof, setProof] = useState<string | null>(est.hasProof ? 'Saved for this recipient' : null);
  const [uploading, setUploading] = useState<'' | 'invoice' | 'proof'>('');
  const [err, setErr] = useState('');
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<PayResult | null>(null);
  const keyRef = useRef(newKey());
  const first = to.summary.name.split(' ')[0];

  async function upload(kind: 'invoice' | 'proof', f: File) {
    setErr(''); setUploading(kind);
    try {
      const file = await prepareFile(f);
      const r = await kc<{ fileKey: string; filename: string }>('abroad/files', { method: 'POST', body: { ...file, purpose: kind === 'invoice' ? 'invoice' : 'proof_of_business', ...(kind === 'proof' ? { recipientId: to.id } : {}) } });
      if (kind === 'invoice') setInvoice({ key: r.fileKey, name: r.filename }); else setProof(r.filename);
    } catch (e) { setErr(e instanceof Error ? e.message : 'Upload failed'); }
    finally { setUploading(''); }
  }

  async function pay() {
    setErr(''); setSending(true);
    try {
      const r = await kc<PayResult>('abroad/pay', { method: 'POST', body: { recipientId: to.id, amount: est.amount, purposeOfPayment: purpose, invoiceFileKey: invoice?.key, invoiceFilename: invoice?.name, remarks, note, idempotencyKey: keyRef.current, ...(from ? { from } : {}) } });
      setResult(r);
    } catch (e) {
      if (e instanceof KcError && e.status === 423) { setErr(e.message); return; }   // PIN asked: the same key is kept for the retry
      const d = e instanceof KcError ? e.data : {};
      setResult({ ok: false, code: String(d.code || ''), error: e instanceof Error ? e.message : 'Something went wrong' });
    } finally { setSending(false); }
  }

  if (result) return <PayOutcome result={result} est={est} to={to} country={country} onDone={onDone} onRetry={() => { keyRef.current = newKey(); setResult(null); }} />;

  const self = !!est.ownAccount;   // the user's own naira account: no documents (2026-12-12)
  const ready = !!purpose && !uploading && (self || (remarks.trim().length >= 3 && !!invoice && !!proof));
  return (
    <div className="mt-4 space-y-3">
      <div className="eyebrow">For the payout bank</div>
      {purposes.length > 0 ? (
        <select value={purpose} onChange={e => setPurpose(e.target.value)} aria-label="What is this payment for?"
          className="w-full rounded-xl border border-cream-border dark:border-night-border bg-cream dark:bg-night px-4 min-h-[48px] text-[15px] outline-none focus:border-terracotta">
          <option value="">What is this payment for?</option>
          {purposes.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
        </select>
      ) : (
        <input value={purpose} onChange={e => setPurpose(e.target.value.slice(0, 60))} placeholder="What is this payment for? e.g. goods" aria-label="Purpose"
          className="w-full rounded-xl border border-cream-border dark:border-night-border bg-cream dark:bg-night px-4 min-h-[48px] text-[15px] outline-none focus:border-terracotta" />
      )}
      {self ? (
        <p className="rounded-2xl bg-cream-warm dark:bg-night p-4 text-[13.5px] muted leading-relaxed">This is your own account, checked with your bank, so no invoice or agreement is needed.</p>
      ) : (<>
      <textarea value={remarks} onChange={e => setRemarks(e.target.value.slice(0, 300))} rows={2} placeholder={`A line about it, e.g. 200 phone cases, order 1043`} aria-label="Remarks"
        className="w-full rounded-xl border border-cream-border dark:border-night-border bg-cream dark:bg-night px-4 py-3 text-[15px] outline-none focus:border-terracotta resize-none" />
      <FilePick label="Invoice for this payment" hint="PDF or photo, up to 3 MB" done={invoice?.name || null} busy={uploading === 'invoice'} onPick={f => upload('invoice', f)} />
      <FilePick label={`Your agreement with ${first}`} hint="Contract, purchase order or agreement. Asked once." done={proof} busy={uploading === 'proof'} onPick={f => upload('proof', f)} />
      <p className="text-[12px] muted leading-relaxed">Banks abroad ask for these on every business payment. They go only to the bank that pays {first}.</p>
      </>)}
      {err && <ErrorNote msg={err} className="text-[14px] text-[#B84A40]" />}
      <div className="pt-1">{ready
        ? <HoldToConfirm label={`Hold to pay ${usd(est.totalUsd)}`} busy={sending} onConfirm={pay} />
        : <button disabled className="btn-primary w-full min-h-[56px] opacity-40 pointer-events-none">Add the details above</button>}</div>
      <p className="text-[12px] muted text-center">{first} receives exactly {money(est.amount, country.code)}. The price is locked when you hold.</p>
    </div>
  );
}

function PayOutcome({ result, est, to, country, onDone, onRetry }: { result: PayResult; est: Estimate; to: Recipient; country: Country; onDone: () => void; onRetry: () => void }) {
  const [p, setP] = useState<Payment | null>(result.payment || null);
  const id = result.payment?.id || result.paymentId || null;
  useEffect(() => {
    if (!id) return;
    let live = true;
    const poll = async () => { try { const x = await kc<Payment>(`abroad/payments/${id}`); if (live) setP(x); } catch { /* keep the last answer */ } };
    const h = setInterval(poll, 8000);
    return () => { live = false; clearInterval(h); };
  }, [id]);
  const amt = money(est.amount, country.code);
  const done = <Link href="/app" onClick={onDone} className="btn-ghost w-full">Done</Link>;
  if (result.code === 'OUTCOME_UNKNOWN') return <Outcome tone="warn" title="Being confirmed" body="Please don’t pay again. We’re confirming the payment and will complete it or refund you. You’ll hear from us on Telegram." reference={id} actions={done} />;
  if (!result.ok && !p) return <Outcome tone="error" title="Nothing was sent" body={`${result.error || 'This payment did not go through.'}${/Nothing/.test(result.error || '') ? '' : ' No money left your wallet.'}`} reference={id} actions={<><button onClick={onRetry} className="btn-primary w-full">Try again</button>{done}</>} />;
  const st = p?.status || 'processing';
  if (st === 'completed') return <Outcome tone="success" title={`${amt} delivered`} body={`${to.summary.name} has been paid.`} reference={id} actions={done} />;
  if (st === 'refunded') return <Outcome tone="info" title="Refunded" body={`The bank couldn’t deliver this payment, so ${usd(p?.totalUsd || est.totalUsd)} is back in your wallet.`} reference={id} actions={done} />;
  if (st === 'needs_attention') return <Outcome tone="warn" title="Our team is checking this payment" body="Your money is safe. We’ll finish it or refund you, and tell you on Telegram." reference={id} actions={done} />;
  if (st === 'failed') return <Outcome tone="error" title="Nothing was sent" body={p?.error || 'This payment did not go through. No money left your wallet.'} reference={id} actions={<><button onClick={onRetry} className="btn-primary w-full">Try again</button>{done}</>} />;
  return <Outcome tone="success" title={`${amt} is on its way`} body={`You paid ${usd(p?.totalUsd || est.totalUsd)}. Bank payments abroad can take from minutes to a day or two, following ${country.name}’s banking hours. This screen updates, and we’ll tell you on Telegram when ${to.summary.name.split(' ')[0]} is paid.`} reference={id} actions={done} />;
}

function WayHelp({ ways, way, country }: { ways: Way[]; way: Way; country: Country }) {
  const [open, setOpen] = useState(false);
  const list = ways.length > 1 ? ways : [way];
  return (
    <div className="mt-3">
      <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open} className="text-[13.5px] font-semibold text-terracotta min-h-[44px] inline-flex items-center gap-1.5">
        {ways.length > 1 ? 'Which one should I choose?' : `What is ${wayHelp(way, country).title.toLowerCase()}?`}
        <span className={`transition-transform ${open ? 'rotate-90' : ''}`}><IconChevron size={14} /></span>
      </button>
      {open && (
        <ul className="mt-1 space-y-2">
          {list.map(w => { const h = wayHelp(w, country); return (
            <li key={w.destinationType} className={`rounded-2xl p-3.5 text-[13.5px] leading-relaxed ${w.destinationType === way.destinationType ? 'bg-terracotta-soft' : 'bg-cream-warm dark:bg-night'}`}>
              <span className="block font-semibold text-ink dark:text-cream-warm">{w.label}{h.title.toLowerCase() !== w.label.toLowerCase() ? <span className="font-normal muted"> · {h.title}</span> : null}</span>
              <span className="muted">{h.body}</span>
            </li>); })}
          <li className="text-[12.5px] muted px-1">Not sure? Ask your recipient which details their bank gave them: a SWIFT code means international wire; a routing number in the US means ACH or Fedwire.</li>
        </ul>
      )}
    </div>
  );
}
