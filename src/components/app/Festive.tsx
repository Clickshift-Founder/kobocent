'use client';
// Christmas 2026 (founder, 2026-12-22): a splash after unlocking, a little tree that twinkles while a payment is in progress,
// and a home card that opens "Your year with Kobocent". Only between 15 December and 6 January (Lagos time); outside that
// window every piece renders nothing or the normal spinner. Brand colours only (terracotta, success green, warning gold,
// cream). Motion stops for people who ask their phone for reduced motion.
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

export function isFestive(now = Date.now()): boolean {
  const d = new Date(now + 3600_000);   // Lagos is UTC+1
  const m = d.getUTCMonth(), day = d.getUTCDate();
  return (m === 11 && day >= 15) || (m === 0 && day <= 6);
}

const GREEN = '#58834C', GOLD = '#B68B2A', TERRA = '#C1502E', CREAM = '#F7F3EE';

const CSS = `
@keyframes kcTwinkle { 0%,100% { opacity: .35 } 50% { opacity: 1 } }
@keyframes kcSway { 0%,100% { transform: rotate(-3deg) } 50% { transform: rotate(3deg) } }
@keyframes kcStar { 0%,100% { transform: scale(.85) } 50% { transform: scale(1.15) } }
@keyframes kcFall { 0% { transform: translate3d(0,-10vh,0) rotate(0) } 100% { transform: translate3d(var(--dx),110vh,0) rotate(720deg) } }
@keyframes kcRibbon { 0% { transform: scale(.6) rotate(-6deg); opacity: 0 } 60% { transform: scale(1.06) rotate(1deg); opacity: 1 } 100% { transform: scale(1) rotate(0); opacity: 1 } }
@keyframes kcFadeOut { to { opacity: 0 } }
@media (prefers-reduced-motion: reduce) { .kc-motion, .kc-motion * { animation: none !important } }
`;

/** A small tree with twinkling lights: the "in progress" mark at Christmas. */
export function TreeSpinner({ size = 20, light = false }: { size?: number; light?: boolean }) {
  const leaf = light ? '#FFFFFF' : GREEN;
  return (
    <span className="kc-motion inline-block" style={{ width: size, height: size }} role="img" aria-label="Working on it">
      <svg width={size} height={size} viewBox="0 0 24 24" style={{ animation: 'kcSway 1.6s ease-in-out infinite', transformOrigin: '50% 90%' }}>
        <path d="M12 3 5 13h3.5L5 18h14l-3.5-5H19L12 3Z" fill={leaf} />
        <rect x="10.5" y="18" width="3" height="3" rx=".6" fill={light ? '#FFFFFF' : '#6B5D52'} />
        <path d="M12 1.2l.8 1.6 1.8.3-1.3 1.2.3 1.8L12 5.3l-1.6.8.3-1.8-1.3-1.2 1.8-.3z" fill={GOLD} style={{ animation: 'kcStar 1.2s ease-in-out infinite', transformOrigin: '12px 3.6px' }} />
        {[[10, 10, 0], [14, 12.5, .3], [9, 15, .6], [15, 16, .9], [12, 14, 1.2]].map(([x, y, d], i) => (
          <circle key={i} cx={x} cy={y} r="1" fill={i % 2 ? GOLD : (light ? TERRA : '#F0E6D8')} style={{ animation: `kcTwinkle 1s ${d}s ease-in-out infinite` }} />
        ))}
      </svg>
      <style>{CSS}</style>
    </span>
  );
}

/** The spinner to show while something is in progress: a tree at Christmas, the usual ring the rest of the year. */
export function BusyMark({ light = true, size = 20 }: { light?: boolean; size?: number }) {
  const [festive, setFestive] = useState(false);
  useEffect(() => { setFestive(isFestive()); }, []);
  if (festive) return <TreeSpinner size={size} light={light} />;
  return <span className={`rounded-full border-2 ${light ? 'border-white' : 'border-terracotta'} border-t-transparent animate-spin`} style={{ width: size, height: size }} />;
}

/** At Christmas a tree; otherwise `children` (the usual icon). */
export function FestiveOr({ children, size = 40 }: { children: React.ReactNode; size?: number }) {
  const [festive, setFestive] = useState(false);
  useEffect(() => { setFestive(isFestive()); }, []);
  return festive ? <TreeSpinner size={size} /> : <>{children}</>;
}

/** Full-screen "Merry Christmas" with falling confetti. Tap anywhere to close; closes itself after a few seconds. */
export function ChristmasSplash({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    const a = setTimeout(() => setLeaving(true), 3000);
    const b = setTimeout(onDone, 3500);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [onDone]);
  // Fixed pieces (same every render): position, delay, drift, colour, shape.
  const bits = useMemo(() => Array.from({ length: 42 }, (_, i) => {
    const r = (n: number) => ((Math.sin(i * 9301 + n * 49297) + 1) / 2);
    return { left: r(1) * 100, delay: r(2) * 1.2, dur: 2.2 + r(3) * 1.6, dx: (r(4) - .5) * 120, color: [TERRA, GREEN, GOLD, '#FFFFFF'][i % 4], round: i % 3 === 0, w: 6 + r(5) * 6 };
  }), []);
  return (
    <div className="kc-motion fixed inset-0 z-[90] grid place-items-center overflow-hidden" onClick={onDone} role="dialog" aria-label="Merry Christmas from Kobocent"
      style={{ background: 'rgba(28,24,21,.55)', backdropFilter: 'blur(2px)', animation: leaving ? 'kcFadeOut .5s ease forwards' : undefined }}>
      {bits.map((b, i) => (
        <span key={i} aria-hidden className="absolute top-0" style={{ left: `${b.left}%`, width: b.w, height: b.round ? b.w : b.w * 1.6, background: b.color,
          borderRadius: b.round ? '50%' : 2, ['--dx' as string]: `${b.dx}px`, animation: `kcFall ${b.dur}s ${b.delay}s linear forwards`, transform: 'translate3d(0,-10vh,0)' }} />
      ))}
      <div className="relative mx-6 text-center" style={{ animation: 'kcRibbon .7s cubic-bezier(.2,.9,.3,1.2) both' }}>
        <div className="mx-auto mb-3 grid place-items-center h-24 w-24 rounded-full" style={{ background: CREAM }}><TreeSpinner size={64} /></div>
        <div className="relative inline-block px-8 py-3 rounded-xl shadow-card" style={{ background: TERRA }}>
          <span aria-hidden className="absolute -left-4 top-2 h-full w-6 -z-10 rounded-l" style={{ background: '#9A3E22', clipPath: 'polygon(0 0,100% 0,100% 100%,0 100%,40% 50%)' }} />
          <span aria-hidden className="absolute -right-4 top-2 h-full w-6 -z-10 rounded-r" style={{ background: '#9A3E22', clipPath: 'polygon(0 0,100% 0,60% 50%,100% 100%,0 100%)' }} />
          <span className="font-display text-[30px] font-bold text-white">Merry Christmas</span>
        </div>
        <p className="mt-3 text-[15px] text-white/90">Thank you for spending this year with Kobocent</p>
      </div>
      <style>{CSS}</style>
    </div>
  );
}

const SPLASH_KEY = 'kc-xmas-splash';
/** Shows the splash once per day during the season. `ready` = the app is unlocked and on screen. */
export function useChristmasSplash(ready: boolean) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!ready || !isFestive()) return;
    const today = new Date(Date.now() + 3600_000).toISOString().slice(0, 10);
    try { if (window.localStorage.getItem(SPLASH_KEY) === today) return; window.localStorage.setItem(SPLASH_KEY, today); } catch { return; }
    setShow(true);
  }, [ready]);
  return { show, close: () => setShow(false) };
}

/** Home: "Merry Christmas" and the way into "Your year with Kobocent". */
export function ChristmasCard({ name }: { name?: string | null }) {
  const [festive, setFestive] = useState(false);
  useEffect(() => { setFestive(isFestive()); }, []);
  if (!festive) return null;
  return (
    <Link href="/app/year" className="block relative overflow-hidden rounded-3xl p-5 min-h-[44px] shadow-card" style={{ background: GREEN, color: '#FFFFFF' }}>
      <span aria-hidden className="absolute -right-3 -bottom-3 opacity-90"><TreeSpinner size={96} light /></span>
      <div className="text-[13px] font-semibold uppercase tracking-wide text-white/80">Season’s greetings</div>
      <div className="font-display text-[22px] font-bold leading-tight mt-1">Merry Christmas{name ? `, ${name}` : ''} 🎄</div>
      <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-[14px] font-semibold">See your year with Kobocent →</div>
      <style>{CSS}</style>
    </Link>
  );
}
