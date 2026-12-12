'use client';
import { useEffect, useRef, useState } from 'react';

/**
 * 6-digit PIN entry (sign-in v2). Big keys for thumbs, works with a hardware keyboard too.
 * onComplete fires with the six digits; the parent verifies and calls reset() via `resetKey` on a miss.
 *
 * Keys register on pointer DOWN, not on click (2026-12-12, user report: fast typing dropped digits and the page zoomed).
 * A click fires only after the finger lifts, and two quick taps on one key were read by the phone as a double-tap zoom,
 * so the second digit was lost. touch-action: manipulation turns that zoom off; keyboard Enter/Space still work via onClick.
 */
export function PinPad({ onComplete, busy = false, error = '', resetKey = 0, autoFocusKeyboard = true }: {
  onComplete: (pin: string) => void; busy?: boolean; error?: string; resetKey?: number; autoFocusKeyboard?: boolean;
}) {
  const [pin, setPin] = useState('');
  const busyRef = useRef(busy);
  busyRef.current = busy;
  useEffect(() => { setPin(''); }, [resetKey]);
  useEffect(() => {
    if (pin.length === 6) onComplete(pin);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin]);
  useEffect(() => {
    if (!autoFocusKeyboard) return;
    const onKey = (e: KeyboardEvent) => {
      if (busy) return;
      if (/^\d$/.test(e.key)) setPin(p => (p.length < 6 ? p + e.key : p));
      else if (e.key === 'Backspace') setPin(p => p.slice(0, -1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [busy, autoFocusKeyboard]);

  const buzz = () => { try { navigator.vibrate?.(8); } catch { /* not supported */ } };
  const press = (d: string) => { if (busyRef.current) return; buzz(); setPin(p => (p.length < 6 ? p + d : p)); };
  const back = () => { if (busyRef.current) return; buzz(); setPin(p => p.slice(0, -1)); };
  // Finger or mouse: act the moment it lands. Keyboard activation (Enter/Space) has detail 0: act on click.
  const keyProps = (fn: () => void) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => { if (e.button !== 0) return; e.preventDefault(); fn(); },
    onClick: (e: React.MouseEvent<HTMLButtonElement>) => { if (e.detail === 0) fn(); },
  });
  const keyCls = 'h-16 rounded-2xl font-semibold touch-manipulation select-none [-webkit-tap-highlight-color:transparent] active:scale-[.94] transition-transform duration-75 disabled:opacity-50';
  const digitCls = `${keyCls} text-[24px] bg-cream-warm dark:bg-night text-ink dark:text-cream-warm active:bg-cream-border dark:active:bg-night-border`;

  return (
    <div className="select-none touch-manipulation">
      <div className="flex justify-center gap-3 my-5" aria-label={`${pin.length} of 6 digits entered`}>
        {Array.from({ length: 6 }).map((_, i) => (
          <span key={i} className={`h-3.5 w-3.5 rounded-full border-2 transition-colors duration-75 ${i < pin.length ? 'bg-terracotta border-terracotta' : 'border-cream-border dark:border-night-border'} ${error ? 'animate-pulse' : ''}`} />
        ))}
      </div>
      <div className="min-h-[22px] text-center text-[13.5px] text-[#B84A40]" role="alert">{error}</div>
      <div className="grid grid-cols-3 gap-3 max-w-[300px] mx-auto mt-2">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(d => (
          <button key={d} type="button" {...keyProps(() => press(d))} disabled={busy} className={digitCls}>{d}</button>
        ))}
        <span />
        <button type="button" {...keyProps(() => press('0'))} disabled={busy} className={digitCls}>0</button>
        <button type="button" {...keyProps(back)} disabled={busy} aria-label="Delete"
          className={`${keyCls} text-[20px] muted active:bg-cream-warm dark:active:bg-night`}>⌫</button>
      </div>
    </div>
  );
}
