// In-app product guide — every word of the tour and the feature tips lives here (2026-10-05).
//
// UPDATING THE GUIDE: when a feature ships or changes, edit its entry below and bump its `version`
// (or TOUR_VERSION for the tour). Users who already saw the old version see the new one once.
// Tour steps point at elements carrying data-tour="…"; a missing target shows the step centred.
// Wording rules (CLAUDE.md): never "non-custodial", never "bank-grade"; $SHIFT is a usage-reward point.

export const TOUR_VERSION = 2;   // 2: Kobo Pal + live support (2026-10-05)
export const tourKey = () => `tour@${TOUR_VERSION}`;

export interface TourStep { target?: string; title: string; body: string; bullets?: string[] }

export const TOUR: TourStep[] = [
  {
    title: 'Welcome to Kobocent 👋',
    body: 'Kobocent is your money app on stablecoin rails — hold digital dollars, pay anyone in naira, pay bills, earn, and move money across borders and chains. This quick tour shows you around. It takes about a minute, and you can skip it anytime.',
    bullets: ['One account on the web app and on Telegram (@kobocentbot) — same balance, same history.', 'Use the arrows below, or tap Skip to explore on your own.'],
  },
  {
    target: 'balance',
    title: 'Your balance',
    body: 'Everything you hold, in US dollars. Most of it is usually USDC or USDT — stablecoins that stay worth one dollar each.',
    bullets: ['Tap the eye to hide your balance when someone is looking over your shoulder. Settings can make it ask for your PIN to show it again.', 'Your balance refreshes on its own, including payments you make on Telegram.'],
  },
  {
    target: 'add-money',
    title: 'Add money',
    body: 'Two ways to bring money in, in one place.',
    bullets: [
      'Bank transfer (₦): you get your own account number. Send naira from any Nigerian bank app — it arrives as USDC in seconds. You verify your BVN or NIN once.',
      'Crypto: your addresses to receive USDC, USDT, SOL or ETH from any wallet or exchange.',
    ],
  },
  {
    target: 'action-send',
    title: 'Send to bank',
    body: 'Pay anyone with a Nigerian bank account straight from your balance — vendors, family, rent.',
    bullets: ['You see the exact naira amount and fee before you confirm.', 'Every payment earns 0.2% cashback — switch it on when you review your next payment and you pay less. Every payment comes with a shareable receipt.'],
  },
  {
    target: 'action-wallet',
    title: 'Send to wallet',
    body: 'Send crypto to any wallet or exchange on six networks: Solana, Ethereum, BNB Chain, Polygon, Arbitrum and Robinhood Chain.',
    bullets: ['We check the address as you paste it — wrong network, typos and your own address are caught.', 'Onchain transfers can’t be reversed, so always check the first and last characters.'],
  },
  {
    target: 'action-bills',
    title: 'Pay bills',
    body: 'Airtime, data, electricity and cable TV, paid from your stablecoins in seconds.',
    bullets: ['Electricity gives you the token right away, and we remember your meters and numbers for next time.', '0.2% cashback on every bill, spent with one switch when you review your next payment.'],
  },
  {
    target: 'action-withdraw',
    title: 'Withdraw to bank',
    body: 'Turn USDC or USDT into naira in your own bank account, usually in seconds.',
    bullets: ['Network fees are on us; the quote shows exactly what lands in your bank.'],
  },
  {
    target: 'action-swap',
    title: 'Swap',
    body: 'Switch between SOL, USDC and USDT in seconds at the best route we can find.',
  },
  {
    target: 'action-earn',
    title: 'Earn',
    body: 'Put idle stablecoins to work. Pick a flexible plan or lock for a higher rate — earnings build every hour and you watch them grow live.',
    bullets: ['Rates are what each plan pays today and can change.', 'Withdraw your stake plus earnings when you like (locked plans: after the unlock date).'],
  },
  {
    target: 'action-bridge',
    title: 'Bridge',
    body: 'Move money between chains — bring crypto from Ethereum, BNB Chain, Polygon or Arbitrum in as USDC, or send your USDC out. You don’t need it to spend: Withdraw, Send and Bills pay from any chain.',
    bullets: ['Every fee is paid from what you bridge — you never need to buy gas first.', 'We track the transfer and message you the moment it lands.'],
  },
  {
    target: 'card',
    title: 'Kobo Card — coming soon',
    body: 'A debit card that spends your stablecoin balance anywhere cards are accepted: online shopping, subscriptions, travel, and later tap-to-pay in stores.',
  },
  {
    target: 'tab-activity',
    title: 'Activity',
    body: 'Every deposit, payment, bill, swap, transfer and bridge — from the web and from Telegram.',
    bullets: ['Tap a payment for its receipt. Tap a transfer or bridge for the explorer link — proof you sent it.'],
  },
  {
    target: 'tab-rewards',
    title: 'Rewards',
    body: 'Using Kobocent pays you back.',
    bullets: [
      '0.2% cashback on bank transfers, bills and withdrawals — use it on the review screen to pay less or receive more.',
      '$SHIFT points for using the app — climb the weekly, monthly and all-time leaderboards. ($SHIFT is a usage-reward point.)',
      'Invite friends and earn 20% of the fees they pay.',
    ],
  },
  {
    target: 'pal',
    title: 'Kobo Pal — ask anything',
    body: 'Tap Pal at the top of any screen. Ask how to do something, check on a payment, or get advice on your money — answers come with buttons that take you straight there.',
    bullets: [
      'Free answers every day.',
      'Something didn’t work? Tap “Ask Kobo Pal” under the message — Pal sees what happened and tells you what to do next.',
      'Tip Pal to unlock Pal VIP: money check-ups, Earn plans, spending insights and market deep-dives from a far more capable AI.',
      'Need a person? Tap “Talk to a person” — someone from the Kobocent team joins the chat by name.',
    ],
  },
  {
    target: 'tab-settings',
    title: 'Settings & safety',
    body: 'Your PIN, how you sign in, your recovery phrase, and this guide.',
    bullets: [
      'App PIN: asked when the app opens, after 15 minutes idle, and before payments — you can change the timing.',
      'Keep two ways to sign in (Telegram and Google) so losing one never locks you out.',
      'Back up your recovery phrase offline. Anyone with it controls your wallet.',
    ],
  },
  {
    title: 'You’re all set 🎉',
    body: 'Your keys are encrypted, and only you can trigger a transaction. Kobocent will never message you first asking for money, your PIN, your recovery phrase or a code.',
    bullets: ['Official links: kobocent.com and t.me/kobocentbot.', 'Replay this tour anytime: Settings → Product guide.'],
  },
];

export interface Tip { key: string; version: number; title: string; intro: string; steps: string[]; good: string[] }

/** First-visit tips, matched by route (longest prefix wins). */
export const TIPS: Array<{ route: string } & Tip> = [
  { route: '/app/add-money', key: 'add-money', version: 4, title: 'Adding money',
    intro: 'Bring money into Kobocent — naira from your bank, or crypto from another wallet.',
    steps: ['Bank transfer: verify your BVN or NIN once to get your own account number.', 'Send any amount from your bank app to that number. We notice it and credit USDC, usually in seconds.', 'Crypto: switch to the Crypto tab. Copy the address for the right network, or let the sender scan its QR code. Tap the QR to show it full screen, or save it as an image.'],
    good: ['The estimate uses today’s rate; your USDC is priced when the transfer arrives.', 'Always match the network: Solana address for Solana, 0x address for Ethereum, BNB Chain, Polygon and Arbitrum.', 'When crypto arrives, we tell you on Telegram and with a phone notification (turn notifications on in Settings), usually within a few minutes.'] },
  { route: '/app/send-wallet', key: 'send-wallet', version: 1, title: 'Sending to a wallet',
    intro: 'Send crypto to any wallet or exchange.',
    steps: ['Pick the network first, then what to send.', 'Paste the address — we check it as you go.', 'Enter the amount and review: you see what they receive, the 1.5% fee and the network fee.', 'Tick that you checked the address, then hold to send.'],
    good: ['Onchain transfers can’t be undone. Check the first and last 6 characters.', 'Sending to an exchange? Use the deposit address for that exact network.', 'Every transfer shows in Activity with an explorer link you can share as proof.'] },
  { route: '/app/send', key: 'send', version: 5, title: 'Sending to a bank',
    intro: 'Pay any Nigerian bank account from any balance — on any chain.',
    steps: ['Choose the bank and enter the 10-digit account number — the account name appears so you know it’s right. Paid them before? Everyone you’ve paid at that bank shows under the box, and each digit you type narrows it down: tap one to fill it in.', '“Pay from” picks the cheapest balance (USDC/USDT, SOL, or USDT, USDC, ETH, BNB, POL on other chains). Tap Change to choose.', 'Enter the naira amount, review exactly what you pay, then hold to confirm. The recipient usually gets it in seconds.'],
    good: ['No bridging — we handle the network behind the scenes.', 'Every transfer earns 0.2% cashback. When you have ₦50 or more, switch on “Use cashback” at review and it comes off the fee.', 'Download or share the receipt as proof of payment.'] },
  { route: '/app/bills', key: 'bills', version: 3, title: 'Paying bills',
    intro: 'Airtime, data, electricity and cable TV — paid from any balance, on any chain.',
    steps: ['“Pay from” at the top picks the cheapest balance — tap Change to use ETH, BNB, SOL or stablecoins on another chain.', 'Pick the bill type, then enter the phone number, meter or smartcard — we confirm the name where the provider allows it.', 'Choose the amount or plan, review, and hold to pay.'],
    good: ['Electricity: your token shows straight away and stays in Activity.', 'We remember recent numbers, meters and cards so repeat payments take seconds.', 'Every bill earns 0.2% cashback. When you have ₦50 or more, switch on “Use cashback” at review and pay less.'] },
  { route: '/app/withdraw', key: 'withdraw', version: 4, title: 'Withdrawing to your bank',
    intro: 'Turn what you hold into naira in your own account — from any chain.',
    steps: ['Add your bank once (the account name is checked).', 'Enter the amount in dollars. “Pay from” picks the cheapest balance — USDC/USDT, SOL, or USDT, USDC, ETH, BNB and POL on Ethereum, BNB Chain, Polygon, Arbitrum or Robinhood Chain. Tap Change to choose.', 'Review exactly how much naira lands, then hold to confirm. Most withdrawals arrive in seconds.'],
    good: ['No bridging — we handle the network behind the scenes.', 'Holding only USDT/USDC on BNB Chain, Polygon or Arbitrum? We cover the network fee.', 'Your receipt is ready as soon as the bank confirms.', 'Withdrawals earn 0.2% cashback. Switch on “Use cashback” at review and more naira lands in your account.'] },
  { route: '/app/swap', key: 'swap', version: 2, title: 'Swapping',
    intro: 'Switch between coins and stablecoins on Solana, Ethereum, BNB Chain, Polygon and Arbitrum.',
    steps: ['Pick the network at the top.', 'Choose what you pay with and what you receive (use the arrow to flip).', 'Enter an amount — the quote shows what you get after the fee, and the minimum you’ll receive.', 'Review and hold to swap.'],
    good: ['A little SOL stays in your wallet so payments keep working — Max leaves it for you.', 'On the other networks your own ETH, BNB or POL pays the network fee. Swapping a stablecoin with none? We buy the gas and you pay it back in that stablecoin — the quote shows exactly how much.'] },
  { route: '/app/trade', key: 'trade', version: 6, title: 'Trading',
    intro: 'Your tokens, how each is doing, what’s moving — and buying or selling any of them.',
    steps: ['The top card shows what your tokens are worth, your open profit or loss, and what you’ve already realised.', 'Search any token by name, or paste its address, to see a live chart, our read on it and how risky its holders are.', 'Smart Picks lists tokens with strong momentum right now, scored out of 100 and rug-checked. It refreshes live every 20 seconds while you watch. Tap one to see why.', 'On a token’s page, choose Buy or Sell and what you pay with or receive: USDC or USDT (no SOL needed, from $5) or SOL. Then Normal (1% fee) or, with SOL, Ultra (priority and MEV protection: +3%, or included with an Ultra subscription). Review the quote and hold to confirm.'],
    good: ['In a hurry? Tap Automate under the analysis: take profit, stop loss and trailing are set as advised in one tap (or the moment your buy lands), on Solana and BNB Chain.', 'Numbers match Telegram exactly — it is the same wallet.', 'A shield means take profit, stop loss or trailing is protecting that token. On the token’s page, “Protect” suggests levels from recent price action — use them in one tap, or set your own in %, ×, price or market cap. Take profit, stop loss and trailing all run together, checked every few seconds, 24/7, and can sell into USDC so you never need SOL.', 'DCA buys over time: on a schedule or each time the price dips.', 'Signals are never guarantees — only trade what you can afford to lose.'] },
  { route: '/app/trade/bnb', key: 'trade-bnb', version: 2, title: 'Trading on BNB Chain',
    intro: 'Buy and sell BNB Chain tokens from your 0x wallet — the same Kobocent account.',
    steps: ['Switch chains at the top of Trade: Solana or BNB Chain. Trade opens on the one you used last.', 'Search a token or paste its 0x address, or open Trending — tokens moving on BNB Chain right now, with real liquidity.', 'Every token page runs a contract check first: honeypots, heavy taxes and owners who can change balances are refused automatically.', 'Pay with USDT, USDC or BNB. Choose an amount, check the quote (what you get, the 1% fee, slippage), then hold to confirm.', 'Automate on any token page: protect it (take profit, stop loss, trailing), buy at a price (the dip or the breakout), or DCA. Automation → Copy a BNB Chain wallet mirrors any wallet you paste.'],
    good: ['Paying with USDT or USDC needs no BNB — Kobocent covers the network fee (about a cent).', 'Every swap goes out through a private, MEV-protected relay — bots can’t front-run it.', 'Every trade has a BscScan link as proof.', 'Only trade what you can afford to lose.'] },
  { route: '/app/trade/premium', key: 'premium', version: 2, title: 'Premium',
    intro: 'Tools for active traders — on the same engine as Telegram.',
    steps: ['Plans: Kobocent Pro is everything for $35 a month ($85 bought one by one). Each plan shows what it removes and your own numbers from the last 30 days, so you can see if it pays for itself. Auto-renew is optional.', 'Copy: Alpha wallets are re-ranked every 6 hours from their real trades. Pick one, choose how much SOL to spend each time it buys, and your wallet follows it — buys and sells. You can also copy any wallet you paste.', 'Sniper: paste a token, then snipe now or set a price — the dip or the breakout, checked every 5 seconds. Add take profit and stop loss for when it fills.', 'Alerts: when several of the best wallets buy the same token, you get an alert. Every past alert shows how it did since.'],
    good: ['Pay with USDC or USDT (Kobocent pays the network fee) or any other balance. Renewing early never loses a day.', 'Every snipe and alert is rug-checked first; fees are only taken when a buy goes through.', 'Past results never promise future ones — only trade what you can afford to lose.'] },
  { route: '/app/earn', key: 'earn', version: 1, title: 'Earning',
    intro: 'Grow idle stablecoins.',
    steps: ['Pick a plan: flexible (withdraw anytime) or locked (higher rate, available after the unlock date).', 'Choose USDC, USDT or SOL and an amount — you see what it earns per day, month and year.', 'Hold to stake. Watch your earnings tick up in real time.'],
    good: ['Earnings are added every hour.', 'Rates are today’s rates and can change.', 'Withdrawing returns your stake plus everything earned to your wallet.'] },
  { route: '/app/bridge', key: 'bridge', version: 5, title: 'Bridging',
    intro: 'Move money between chains.',
    steps: ['Chain to chain (opens first): go straight between any of our six chains, like SOL on Solana to USDT on BNB Chain.', 'Bridge in: move USDT, USDC, ETH, BNB and more from another chain to USDC on Solana.', 'Bridge out: move your USDC on Solana to any of our other chains, to your own 0x wallet or another address.', 'Review, hold to bridge, then follow the tracker until it lands.'],
    good: ['All fees come out of what you bridge — no gas to buy.', 'You see the exact amount you will receive before you confirm.', 'Small bridges lose a big share to fixed network costs; we show a recommended minimum.', 'Sending from Ethereum costs the most in network fees. For small amounts, start from another chain.', 'Once it lands as USDC you can spend, send, withdraw, pay bills, earn or trade it.'] },
  { route: '/app/activity', key: 'activity', version: 1, title: 'Your activity',
    intro: 'Everything you do, from the web and Telegram, newest first.',
    steps: ['Switch the period at the top.', 'Tap a payment for its receipt; tap a transfer or bridge for the explorer link.', 'Download a PDF statement whenever you need one.'],
    good: ['Use “Share proof” to send someone the explorer link for a transfer.'] },
  { route: '/app/rewards', key: 'rewards', version: 2, title: 'Rewards',
    intro: 'What you earn back for using Kobocent.',
    steps: ['See your $SHIFT points, your tier and your rank on the leaderboard.', 'Copy your referral link and share it — you earn 20% of the fees your friends pay.'],
    good: ['Cashback (0.2% of every payment) waits here until you spend it: switch on “Use cashback” when you review a transfer, bill or withdrawal.', '$SHIFT is a usage-reward point. Points come from payments, bills, withdrawals, staking and friends who start transacting.'] },
  { route: '/app/card', key: 'card', version: 1, title: 'Kobo Card',
    intro: 'Coming soon: a card that spends your stablecoin balance.',
    steps: ['Keep your account verified and hold some USDC — you’ll be ready on launch day.'],
    good: ['We’ll announce it in the app and on Telegram first.'] },
  { route: '/app/year', key: 'year', version: 1, title: 'Your year with Kobocent',
    intro: 'Everything you did with Kobocent this year, added up.',
    steps: ['Each card is one thing you did: people you paid, bills sorted, money brought in, the networks you used.', 'Only real activity counts: failed or refunded payments are left out.', 'Your busiest month is at the bottom.'],
    good: ['Merry Christmas from all of us at Kobocent.'] },
  { route: '/app/settings', key: 'settings', version: 5, title: 'Settings',
    intro: 'Everything is grouped now: tap a row to open it, and go back to the list when you are done.',
    steps: ['Account protection: set three security questions, and freeze your account in one tap if your phone is lost. A freeze stops all money leaving, on every device.', 'Ready for the quantum age (inside Account protection): five of our seven security layers already stand up to quantum computers. Tap the small i to see which.', 'App lock & sign-in: change your PIN and how long before the app locks, whether payments ask for the PIN, and (new) whether your balances stay hidden until you enter it.', 'Add a second way to sign in so losing Telegram or Google never locks you out.', 'Show your recovery phrase to back up your wallet offline.', 'Product guide: replay the tour or bring back the feature tips.'],
    good: ['Kobocent never asks for your phrase, PIN or a code in a message.'] },
];

export const tipKey = (t: Tip) => `tip:${t.key}@${t.version}`;
export function tipFor(pathname: string): (Tip & { route: string }) | null {
  const matches = TIPS.filter(t => pathname === t.route || pathname.startsWith(`${t.route}/`) || pathname.startsWith(`${t.route}?`));
  return matches.sort((a, b) => b.route.length - a.route.length)[0] || null;
}

// ── What's new (2026-10-09) ────────────────────────────────────────────────────────────────────────────
// A one-time announcement per account for a feature that just shipped — existing users see it on their next
// visit, new users right after the tour. Seen = `new:<key>@<version>` in the same per-account guide store.
// Bump `version` to show an updated announcement again.
export interface Announcement { key: string; version: number; eyebrow: string; title: string; body: string; bullets: string[]; cta: { label: string; href: string } }
export const ANNOUNCEMENTS: Announcement[] = [
  {
    key: 'automate', version: 1, eyebrow: 'New', title: 'Automate a trade in one tap',
    body: 'After you analyse a token, one tap sets your take profit, stop loss and trailing exactly as the analysis advises, on Solana and BNB Chain.',
    bullets: [
      'Holding it already? It is set straight away, and we tell you exactly what was set.',
      'Not yet? Arm it, buy, and it sets itself the moment your buy lands.',
      'Checked every few seconds, day and night. Change or stop it any time.',
    ],
    cta: { label: 'Open Trade', href: '/app/trade' },
  },
  {
    key: 'wallet-qr', version: 1, eyebrow: 'New', title: 'Get paid with a scan',
    body: 'Your wallet addresses now have QR codes. Anyone can scan one with their wallet or exchange app and send to you, with no copying and pasting long addresses.',
    bullets: [
      'One QR for Solana (USDC, USDT, SOL) and one for Ethereum, BNB Chain, Polygon, Arbitrum and Robinhood Chain.',
      'Tap the code to show it full screen, ready to hold up.',
      'Save or share it as an image for your status, a flyer or a slide.',
    ],
    cta: { label: 'Show my QR codes', href: '/app/add-money?tab=crypto' },
  },
  {
    key: 'move-wallet', version: 1, eyebrow: 'New', title: 'If your phrase leaks, move',
    body: 'Think your recovery phrase got out? You can now get brand new keys, and your money moves there by itself.',
    bullets: [
      'New addresses on every chain. Your balance and history stay.',
      'You only need your three security answers.',
      'It works even while your account is frozen.',
    ],
    cta: { label: 'See how', href: '/app/settings#security' },
  },
  {
    key: 'direct-bridge', version: 1, eyebrow: 'New', title: 'Bridge straight from chain to chain',
    body: 'Move money from Solana to BNB Chain, Robinhood to Arbitrum, or any of our six chains to another, in one step.',
    bullets: [
      'One step, no stops along the way.',
      'Pick what you send and what should arrive: SOL to USDT, BNB to ETH, or anything in between.',
      'You see the exact fee and what arrives before you confirm.',
    ],
    cta: { label: 'Open Bridge', href: '/app/bridge' },
  },
  {
    key: 'protection', version: 1, eyebrow: 'New', title: 'Freeze your account in one tap',
    body: 'Lost your phone? Think someone got in? You can now stop all money leaving your account, on every device, in one tap.',
    bullets: [
      'Set three security questions. Only you know the answers, and they unfreeze your account and reset your PIN.',
      'Money coming in and your stop losses keep working while you are frozen.',
      'You can freeze from Settings, the lock screen, Telegram or Kobo Pal.',
    ],
    cta: { label: 'Protect my account', href: '/app/settings#security' },
  },
  {
    key: 'premium', version: 1, eyebrow: 'New', title: 'Premium is on the web',
    body: 'Copy the best wallets, snipe at your price and get Smart Money alerts — right here, on the same engine as Telegram.',
    bullets: [
      'Copy trading: Alpha wallets ranked from their real trades, or any wallet you paste.',
      'Sniper: buy the dip or the breakout automatically, with take profit and stop loss set the moment it fills.',
      'Smart Money alerts, rug-checked — and every past alert shows how it did since.',
    ],
    cta: { label: 'Open Premium', href: '/app/trade/premium' },
  },
  {
    key: 'trade', version: 1, eyebrow: 'New', title: 'Trading is live on the web',
    body: 'Buy and sell tokens right here — the same wallet and the same numbers as Telegram.',
    bullets: [
      'See every token you hold, with your profit or loss in dollars and percent.',
      'Buy any token in seconds with USDC, USDT or SOL — with stablecoins you need no SOL at all.',
      'Normal or Ultra speed. Sell 25%, 50% or everything, then share your result card.',
    ],
    cta: { label: 'Open Trade', href: '/app/trade' },
  },
];
export const announcementKey = (a: Announcement) => `new:${a.key}@${a.version}`;
