'use client';
import { CopyButton } from '@/components/app/ui';
import { BOT, BOT_URL } from '@/lib/kc';

/**
 * The Telegram link command, ready to copy (user feedback, 2026-11-30): copy "/link CODE", open the bot, paste, send.
 * Used in Settings → Telegram and in the Connect Telegram sheet.
 */
export function LinkCommand({ code }: { code: string }) {
  const cmd = `/link ${code}`;
  return (
    <div className="rounded-2xl bg-cream dark:bg-night p-4 space-y-3">
      <div className="flex items-center gap-3">
        <span className="flex-1 font-mono text-[22px] tracking-[0.08em] font-semibold text-ink dark:text-cream-warm select-all break-all">{cmd}</span>
        <CopyButton value={cmd} label="Copy" />
      </div>
      <ol className="text-[13.5px] muted list-decimal pl-5 space-y-0.5">
        <li>Tap <b>Copy</b>.</li>
        <li>Open <a href={BOT_URL} target="_blank" rel="noopener noreferrer" className="underline text-terracotta font-semibold">@{BOT}</a> on Telegram.</li>
        <li>Paste it in the chat and send. Done: both accounts are linked.</li>
      </ol>
      <p className="text-[12.5px] muted">The code works once, within 10 minutes.</p>
    </div>
  );
}
