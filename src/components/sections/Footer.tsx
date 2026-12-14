import Link from 'next/link';
import { LogoLockup } from '@/components/ui/Logo';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { SOCIAL } from '@/data/social';

// Platform glyphs, drawn at 18px in the current text colour.
const ICON: Record<string, string> = {
  X: 'M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3zm-1.08 16.2h1.7L7.4 4.7H5.58l11.09 14.5z',
  YouTube: 'M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.75 15.02V8.98L15.5 12l-5.75 3.02z',
  Facebook: 'M24 12.07C24 5.41 18.63 0 12 0S0 5.41 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07z',
  LinkedIn: 'M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z',
  Telegram: 'M21.9 4.3 18.7 19.4c-.24 1.06-.87 1.32-1.76.82l-4.86-3.58-2.35 2.26c-.26.26-.48.48-.98.48l.35-4.96 9.03-8.16c.39-.35-.09-.54-.61-.2L6.36 13.07 1.56 11.57c-1.04-.33-1.06-1.04.22-1.54L20.54 2.8c.87-.32 1.63.2 1.36 1.5z',
};

const BOT = process.env.NEXT_PUBLIC_TELEGRAM_BOT || 'kobocentbot';

const COLS = [
  {
    title: 'Product',
    links: [
      { label: 'Send & Spend', href: '#spending' },
      { label: 'Trading', href: '#trading' },
      { label: 'Staking to Earn', href: '#staking' },
      { label: 'Multichain', href: '#multichain' },
      { label: 'Get the app', href: '#download' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'Blog', href: '/blog' },
      { label: 'Product videos', href: '/videos' },
      { label: 'Support', href: `https://t.me/${BOT}` },
      { label: 'Privacy & Terms', href: '/legal' },
      { label: 'Delete my account', href: '/delete-account' },
      { label: 'support@kobocent.com', href: 'mailto:support@kobocent.com' },
    ],
  },
  {
    title: 'Start',
    links: [
      { label: 'Create account', href: '/signup' },
      { label: 'Open in Telegram', href: `https://t.me/${BOT}` },
      { label: 'Try practice mode', href: `https://t.me/${BOT}?start=practice` },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-cream-border dark:border-night-border py-14">
      <div className="container-page">
        <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <LogoLockup />
            <p className="mt-4 text-[13.5px] leading-[1.75] muted max-w-[300px]">
              Your local kobo, working globally. Buy stablecoins with local currency, send across
              borders, pay bills, withdraw to any bank, trade and earn — in one account.
            </p>
            <p className="mt-3 text-[12.5px] muted max-w-[300px]">Multichain, powered by stablecoins.</p>
            <ul className="mt-5 flex gap-2" aria-label="Kobocent on social media">
              {SOCIAL.map((p) => (
                <li key={p.name}>
                  <a href={p.href} target="_blank" rel="noopener noreferrer" aria-label={`Kobocent on ${p.name} (${p.handle})`}
                     className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-cream-border dark:border-night-border muted hover:text-terracotta hover:border-terracotta transition-colors">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d={ICON[p.name]} /></svg>
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-5"><ThemeToggle /></div>
          </div>

          {COLS.map((c) => (
            <div key={c.title}>
              <h3 className="eyebrow mb-4">{c.title}</h3>
              <ul className="space-y-2.5">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="text-[13.5px] muted hover:text-terracotta transition-colors">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-6 border-t border-cream-border dark:border-night-border flex flex-wrap justify-between gap-3 font-mono text-[11.5px] muted">
          <span>© {new Date().getFullYear()} Kobocent</span>
          <span>kobocent.com · Multichain, powered by stablecoins</span>
        </div>
      </div>
    </footer>
  );
}
