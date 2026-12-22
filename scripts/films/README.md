# Kobocent films

Three 30-second portrait films (1080×1920, 30 fps), made on 2026-11-16 for social posts and the landing page's
"See it working" section. They are **illustrated walkthroughs**: faithful recreations of the real screens with example
amounts, drawn in the browser frame by frame, so they can be re-rendered whenever the product or the copy changes.

| Film | What it shows | Landing page copy |
|---|---|---|
| 1 `?v=1` | Pay an electricity bill: meter check, exact cost, hold to pay, token, cashback | `public/videos/pay-bills.mp4` |
| 2 `?v=2` | Withdraw to a bank: amount → exact naira, name check, hold to send, bank alert | `public/videos/withdraw.mp4` |
| 3 `?v=3` | Kobo Pal: airtime from one typed sentence, "what is a stablecoin?", freeze a lost phone | `public/videos/kobo-pal.mp4` |
| 4 `?v=4` | Trading: paste a token, our read out of 100, buy with USDC, take profit and stop loss, automatic exit | `public/videos/trade.mp4` |
| 5 `?v=5` | Earn: flexible or locked, stake, earnings build every hour, withdraw with earnings | `public/videos/earn.mp4` |
| 6 `?v=6` | Cashback: 0.2% adds up, the switch at checkout, pay less | `public/videos/cashback.mp4` |
| 7 `?v=7` | Send to any wallet: paste, network, 1.5% fee shown, tick the address check, hold to send | `public/videos/send.mp4` |
| 8 `?v=8` | First deposit: verify once, own account number, bank transfer, naira in and USDC out | `public/videos/add-money.mp4` |
| 9 `?v=9` | Account protection: freeze, unfreeze with security questions, move to a new wallet | `public/videos/protect.mp4` |
| 10 `?v=10` | Send to bank: their bank, account number, name check, naira amount, hold to send | `public/videos/send-bank.mp4` |
| 11 `?v=11` | Bridge in: ETH on Arbitrum to USDC on Solana, tracker to "Arrived" (no dollar value shown, so the fee rate cannot be derived) | `public/videos/bridge.mp4` |
| 12 `?v=12` | Swap: USDC to SOL, rate, 1% fee included, "At least", network fee covered | `public/videos/swap.mp4` |
| 13 `?v=13` | Crypto deposit: Add money, Crypto tab, both address cards, then what the balance can do | `public/videos/deposit-crypto.mp4` |
| 14–16 | Bridge out, chain to chain, move to a new wallet | `bridge-out`, `chain-to-chain`, `new-wallet` |
| 17 `?v=17` | Get paid from abroad: Crypto tab, copy the Solana address, "Money in" 1,150 USDC, withdraw $500 → ₦740,000, bank alert | `public/videos/get-paid-abroad.mp4` |
| 18 `?v=18` | Invite friends: Rewards, copy invite link, referral commission rows, 20% of fees, referral counts (no points figure: it is live data) | `public/videos/invite.mp4` |
| 19 `?v=19` | Statement: Activity, 30 → 90 days, Statement, the PDF (layout of clickbot statementEngine.js), visas / loans / accounting | `public/videos/statement.mp4` |
| 21 `?v=21` | Christmas 2026: unlock with the PIN, the Christmas splash, the home card, Your year with Kobocent, a bank transfer with the tree on Hold to send (mirrors Festive.tsx, LockScreen, year/page.tsx) | social only: Desktop\Kobocent Global\Kobocent Videos\Kobocent - Merry Christmas 2026.mp4 |

**Festive flyers (2026-12-22):** `flyer.html?k=xmas|ny&w=&h=` + `node flyers.mjs` render Merry Christmas and Happy New Year 2027 at 4:5, 9:16 and 16:9 into out/; copies in Desktop\Kobocent Global\Kobocent Marketing Designs\Festive 2026.

The catalogue page is **/videos** (`src/app/videos/page.tsx`), fed by `src/data/videos.ts`; the landing page shows the first three.
**Film 4 was rebuilt on 2026-11-17 to mirror the real screens** (founder: the first cut did not): buy in `TradePanel`
(Pay with, Speed, amount, Review, "Hold to buy", fee 1%), then the `StrategyPanel` "Protect your ZURI" card — suggested
levels with "Protect with these", or "Set my own levels" (take profit chips, trail, stop loss chips, "Protect ZURI"), then the
status going to "Trailing — target reached". **Before drawing any screen, read its component and copy its labels.**

Films 4–9 reuse the three music styles in new keys. Film 4 ends with "Trading is risky. Not financial advice." and film 5
with "Rates can change and are not guaranteed." Keep both lines.

## Files

- `video.html` — the stage (phone frame, captions, end card) and the app styles, in the Kobocent brand.
- `scenes.js` — the three films: screens, timings, captions, taps, and the list of sound effects. `window.seek(t)` draws
  the frame at `t` seconds, so rendering is exact and repeatable.
- `music.mjs` — the soundtrack for each film, **composed in code** (no samples, nothing licensed): an afro-house groove
  with kalimba (1), warm lo-fi with electric piano (2), bright pop with an arpeggio (3), plus tap, typing and success
  sounds timed to the film.
- `render.mjs` — opens `video.html` in Chrome, captures every frame, and encodes the MP4 with the music.
- `launch.html` + `render-launch.mjs` — the **launch film** (2026-11-22, v2 2026-11-23): 69.7 s, 1920×1080 landscape, the brand story
  (globe → fragmented money → one balance → buy digital dollars → send to Kenya, China, Ghana, Japan, the UK, the US and
  45 more → (v2) salary wallet: receive USDC, USDT, SOL or ETH → send out → (v2) from Kenya, China, Japan, the UK back to Nigeria, "rolling out with our payments partner" → activity: get paid, pay suppliers, support family → use it at home → six chains, no gas → our security sentence → end card). Music is
  style 4 in `music.mjs` (film 20: piano and strings, riser into a pop drive). Render:
  `node render-launch.mjs stills 0 && node music.mjs 20 && node render-launch.mjs film` → `out/kobocent-launch.mp4`.
  Web copy: 1280×720 CRF 26 (`public/videos/launch.mp4`, about 3 MB) + poster at 34.6 s; shown by
  `src/components/sections/LaunchFilm.tsx` right after the hero. Sending abroad is described truthfully: recipients
  get USDC or USDT in their own wallet or exchange (local-currency payout abroad is not live).

## Re-rendering

Needs Node and Google Chrome. In a scratch folder (don't add these packages to the web app):

```bash
cp scripts/films/* <scratch>/ && cd <scratch>
npm init -y && npm pkg set type=module && npm i ffmpeg-static puppeteer-core
node render.mjs stills 1 4,10,16,27     # optional: check a few frames first (out/stills)
node render.mjs stills 1 0 && node music.mjs 1 && node render.mjs film 1    # → out/kobocent-1.mp4 (repeat for 2 and 3)
```

Landing-page copies are 720×1280 at CRF 25 (under 2 MB each) with a 540×960 poster:

```bash
ffmpeg -i out/kobocent-1.mp4 -vf scale=720:1280:flags=lanczos -c:v libx264 -preset slow -crf 25 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 128k public/videos/pay-bills.mp4
ffmpeg -ss 9.8 -i out/kobocent-1.mp4 -frames:v 1 -vf scale=540:960 -q:v 4 public/videos/pay-bills.jpg
```

## Rules for the copy in the films

Same language rules as everywhere (clickbot CLAUDE.md): never "non-custodial", no bridge fee rates, "Multichain, powered
by stablecoins.", gasless only where it is true (payments, bills, withdrawals). Amounts, rates, names, meter and account
numbers are examples; the end card says "Screens are illustrations. Amounts and rates vary." Keep that line.
Cashback figures must stay 0.2% of the amount shown (₦10 on ₦5,000; ₦296 on ₦148,000; ₦2 on ₦1,000).

**Local-currency payout abroad (2026-11-23):** the founder is signing a payments partnership for yen, yuan, shillings and
pounds. Until each corridor is live, films and copy say it is "rolling out with our payments partner", and the partner
is not named until it is announced. Recipients today get USDC or USDT in their own wallet or exchange.
