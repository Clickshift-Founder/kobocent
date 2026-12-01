'use client';
// The signed-in person's invite link and referral numbers, from the server (2026-12-01, founder: Settings → Invite friends
// said "Connect Telegram" although Telegram was connected). The old code built the link only from the Telegram id saved on
// this device at a Telegram sign-in, so anyone who signed in with Google and linked Telegram later, or changed device, got
// nothing. The server's /shift answer carries the same link for every account (shift.js), so it is the source; the
// on-device id is only a fallback while it loads or if the server is older.
import { useEffect, useState } from 'react';
import { kc, loadProfile, referralLink } from './kc';

export interface InviteInfo {
  link: string | null;
  referrals: { invited: number; traded: number; waiting: number; pointsEach: number; pointsUnlocked: number; pointsToUnlock: number; commissionPct: number } | null;
  earnedUsd: number | null;     // referral commission paid so far (USD, incl. SOL valued)
  pendingUsd: number | null;
  loading: boolean;
}

interface ShiftAnswer {
  inviteLink?: string | null;
  referrals?: InviteInfo['referrals'];
  earned?: { referral?: { paidUsd: number; pendingUsd: number; paidSolUsd: number | null } } | null;
}

let cache: Promise<ShiftAnswer | null> | null = null;
const fetchShift = () => (cache ??= kc<ShiftAnswer>('shift').catch(() => { cache = null; return null; }));

export function useInvite(): InviteInfo {
  const [info, setInfo] = useState<InviteInfo>({ link: null, referrals: null, earnedUsd: null, pendingUsd: null, loading: true });
  useEffect(() => {
    let live = true;
    const local = referralLink(loadProfile()?.telegramId);
    setInfo(i => ({ ...i, link: local }));
    fetchShift().then(r => {
      if (!live) return;
      const ref = r?.earned?.referral;
      setInfo({
        link: r?.inviteLink || local,
        referrals: r?.referrals ?? null,
        earnedUsd: ref ? ref.paidUsd + (ref.paidSolUsd || 0) : null,
        pendingUsd: ref ? ref.pendingUsd : null,
        loading: false,
      });
    });
    return () => { live = false; };
  }, []);
  return info;
}
