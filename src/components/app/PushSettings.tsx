'use client';
import { ErrorNote } from './ErrorNote';
import { useEffect, useState } from 'react';
import { pushState, enablePush, disablePush, withTimeout, type PushState } from '@/lib/push';
import { IconBell } from './Icons';
import { nativePlatform } from '@/lib/platform';

/** Settings → Phone notifications (2026-10-06; inside the iOS / Android apps: native push, 2026-10-13).
 *  2026-12-01: never renders blank (it returned nothing while checking or when the server/app wasn't ready, so the
 *  Notifications screen opened empty), and the switch can't freeze: every step has a time limit and says what to do. */
export function PushSettings() {
  const [state, setState] = useState<PushState | 'checking'>('checking');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => {
    withTimeout(pushState(), 10_000, 'timeout').then(setState).catch(() => setState('off'));
  }, []);

  async function toggle() {
    if (busy) return;
    setBusy(true); setErr('');
    try {
      const next = state === 'on'
        ? await withTimeout(disablePush(), 20_000, 'That took too long. Check your connection and try again.')
        : await withTimeout(enablePush(), 45_000, 'That took too long. Check your connection and try again.');
      setState(next);
    } catch (e) { setErr(e instanceof Error ? e.message : 'Could not change notifications'); }
    finally { setBusy(false); }
  }

  const app = !!nativePlatform();
  const note = state === 'checking' ? 'Checking this device…'
    : state === 'on' ? 'On for this device: money in, payments done, bridges landed, replies from support.'
    : state === 'denied' ? (app ? 'Blocked for Kobocent. Open your phone’s Settings → Kobocent → Notifications, allow them, then come back.' : 'Blocked in your browser settings. Allow notifications for kobocent.com, then come back.')
    : state === 'ios-install' ? 'On iPhone: tap Share → “Add to Home Screen”, open Kobocent from there, then turn this on.'
    : state === 'unsupported' ? 'This browser can’t show notifications. Try Chrome, or add Kobocent to your home screen.'
    : state === 'off-server' ? (app ? 'Notifications aren’t ready in this version of the app yet. Use kobocent.com in your browser for now, or update the app when a new version is out.' : 'Notifications are being set up. Please try again a little later.')
    : 'Get a notification when money arrives, a payment finishes, or support replies.';

  const canToggle = state === 'on' || state === 'off';
  return (
    <section id="notifications">
      <div className="surface rounded-3xl p-5 flex items-center gap-4">
        <span className="grid place-items-center h-10 w-10 shrink-0 rounded-xl bg-terracotta-soft text-terracotta"><IconBell size={20} /></span>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-ink dark:text-cream-warm">Notifications on this device</p>
          <p className="text-[13.5px] muted leading-snug mt-0.5">{busy ? (state === 'on' ? 'Turning off…' : 'Turning on… allow notifications if your phone asks.') : note}</p>
          <ErrorNote msg={err} className="text-[13px] text-[#B84A40] mt-1" />
        </div>
        {canToggle && (
          <button type="button" role="switch" aria-checked={state === 'on'} aria-busy={busy} aria-label="Phone notifications" onClick={toggle}
            className={`relative h-8 w-14 shrink-0 rounded-full transition-colors touch-manipulation ${state === 'on' ? 'bg-terracotta' : 'bg-cream-border dark:bg-night-border'} ${busy ? 'opacity-60' : ''}`}>
            <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${state === 'on' ? 'left-7' : 'left-1'}`} />
          </button>
        )}
      </div>
    </section>
  );
}
