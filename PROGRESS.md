# Outbid: Progress

Running log against `BUILD_PLAN.md`. Newest at the top.

## Fair app and story deck (Dec 4)

- **/fair**: QR-code app for the school fair (St. Jude). Name (anything, nickname OK) and
  student/teacher, vote on up to 3 businesses to ask (+ suggestion), shared practice auction,
  feedback (rating, would-use, comment). Data is stored in the private Vercel Blob store
  `outbid-fair` (`BLOB_READ_WRITE_TOKEN`), one JSON file per round (`content/fair.ts` → `FAIR_ROUND`).
- **/fair/live**: big screen for the table. **/fair/responses**: everyone's answers by name +
  CSV download, needs the `FAIR_HOST_KEY` env var (not set yet).
- **/story**: storyboard deck (why St. Jude, how it began, what worked/didn't, what I learned,
  feedback QR). "Olivia to add" boxes mark personal parts still to write (`content/story.ts`).
- Pitch deck has a final "Your turn" slide with the /fair QR code.
- St. Jude is now the charity across the demo.
- Voting is free text (any business, up to 3) plus tap-to-add ideas (`FAIR_IDEAS`, popular Marin spots).
- **To do before the fair:** check the ideas list in `content/fair.ts`; set `FAIR_HOST_KEY`;
  switch `FAIR_ROUND` from `fair-2026-12-test` to a clean name.

## Demo story is now a guided tour (Nov 30)

- `/demo` walks through the app page by page: the story and "Try it" hint on the left, the live,
  usable screen in a phone on the right. 8 chapters, 19 steps, following the team's script: why a
  silent auction, student setup (sign up, join your class, join Girls Soccer), teams securing
  donations (QR + pitch + tips, the feedback loop), the business (good cause, value back), the bidder
  (sign up, bid, win), students compete (leaderboards, donation pop-up, raised + views),
  redeeming at Gott's Roadside, and what was raised. Arrow keys move; each step has its own link (`/demo#team`).
- Each step sets up its own data first (viewer, bidding open or closed, a fresh donation, Jamie's
  win, paid before redeem). On a phone, each step opens its screen full size instead; Back returns to it.
- New screen: `/a/branson/raised` (total for the charity, paid so far, who took part, each class's share).
- Student Me shows money raised by their items and how many people viewed them.
- The old hub (view as + every screen) moved to `/demo/screens`.

## Demo story reordered + friend squads + bid alerts (Nov 30)

- `/demo` now follows one prize in three acts: **student** (sign up and join your class,
  team up with up to 4 friends, pitch a business with the ask card) → **business** (scan the QR,
  sign up and donate, student gets the "they donated" alert) → **bidder** (sign up, bid on
  a $50 Gott's Roadside gift certificate, student watches bids come in, win, pay the charity and
  get the pass, redeem at Gott's Roadside). Organizer setup/approval, posts, dashboard, outbid and leaderboard moved to "More screens".
- Join is two steps: name + class, then "Team up" (join a squad, start one, or go solo).
  Squads cap at 5 (`MAX_SQUAD_SIZE`: you + 4 friends); full squads show "Full".
- New `student_bid` alert on every bid for an item the student secured: a toast in the app and a
  grouped line on Me ("2 new bids on $50 gift certificate, now $80. +2 pts").
- Redeem reads `?code=` and looks the pass up straight away.
- Tests: 19 passing (adds squad cap and bid alert).

## Pitch deck (L+D Expedition, rubric items 1–4): built (Nov 30)

7 slides at `/pitch`: title, challenge, how families bid, how students ask, lead insight,
insights 2 and 3, what comes next. Live app screens sit in small phones; click one to use it.
Arrow keys on a laptop; slides stack on a phone. Its demo data is separate from `/demo`.
Details and the slide list: `PITCH_BUILD_PLAN.md` ("What's built"). Also renamed the organizer
Ms. Okafor → Chris Mazzola (saved demo data key bumped to v3).

App changes already made from testing feedback (Nov 30): student shown on every item
and "By student" browsing; ask-card cheat sheet and tips; "Why it matters" / "How it works"
on the business landing page; student alerts and "My asks"; real numbers (423 students,
3,167 followers).

## Phase 1: Frontend prototype (mock data)

### Done: step 4 (all screens) + app polish

Live at https://outbid-eta.vercel.app (Vercel deploys this branch on every push).

**Phone frame**
- On screens wider than a phone, the app renders inside a phone (bezel, status bar, camera
  island, home indicator) and scrolls inside it; the browser page itself never scrolls.
  Tab bar, toasts and bottom sheets stay pinned inside the phone. On a real phone there's no
  frame and the app is full-screen. Pure CSS switch (`.device-*` in `app/globals.css`).
- Big screens also show a side panel with a QR code to open the current screen on a phone.
- Screens read `--app-h`, `--safe-top` and `--safe-bottom` instead of the raw viewport, so the
  frame can supply its own values.

**App feel**
- Installable: web app manifest, home-screen icon (the tag mark from the logo), full-screen launch,
  safe-area padding for notched phones, theme colour.
- Screens ease in; bottom sheets slide up; pop-up confirmation messages; loading skeletons;
  "not found" and "closed" states; reduced-motion respected.
- Back buttons in headers; bottom tab bar on student/bidder screens.

**Screens** (all work against the mock store, all checked at 390px with no sideways scroll)
- `/` landing page, `/demo` story hub with "View as" and 14 story steps + reset.
- 01 `/setup`, 02 `/setup/teams`, `/setup/social` (step 3, no mockup). Launching creates a real
  auction with the five default teams and opens its admin page.
- 03 join, 04 ask card (real QR, share/copy), 05 business landing, 06 donate item (photo + logo
  upload resized on the device, success screen with dashboard link).
- 07 make a post (story/feed/TikTok preview, editable caption, send for approval).
- 08 business dashboard (views chart, where you appeared, item switcher, scan button).
- 09 item detail (bid history, quick bids + Other, bidder sign-in sheet with phone + code),
  10 outbid page, 11 leaderboard (grades + businesses), 12 team leaderboard (squads + individuals).
- 13 prize pass with "You won, pay now" step before it (demo payment stands in for Every.org),
  14 scan & redeem (camera scanning via BarcodeDetector where supported, plus a 6-character code).
- Items list, Me (student and bidder views), Admin (post queue, item queue, join link QR,
  winners and payment status with 48-hour flag, close bidding).

**Checks**
- Playwright run of 9 end-to-end flows: join, donate, approve item, new bidder sign-in + bid,
  too-low bid rejected, outbid + take it back, close + pay + pass, redeem by code, setup wizard.
- `npm test`: 17 unit tests passing. Lint, typecheck and production build clean.

### Still to do in Phase 1
- Lighthouse accessibility audit (target 90+).
- Side-by-side pixel comparison of each screen with its PNG.

### Done: steps 1–3 (awaiting review before screens)

**Step 1: Scaffold, tokens, shared components**
- Next.js 16.4 (App Router, Turbopack) + TypeScript + Tailwind v4, React 19.3.
- Tokens from §4 live in `app/globals.css` under `@theme`. Tailwind v4 has no
  `tailwind.config.ts`; `@theme` is its replacement and also exposes every token as a CSS variable
  (`var(--color-navy-900)`).
- Fonts: Poppins 700/800 (normal and italic) for headlines and buttons, Inter for body, via `next/font`.
- Brand: `public/brand/logo-white.png` (for gradient headers) and `logo-color.png`, trimmed and
  resized from `design/brand/`.
- Shared components in `components/ui/` (exported from `components/ui/index.ts`):
  `GradientHeader` (+ `HeaderSubtitle`, curved bottom, optional watermark), `Logo`, `Headline`,
  `PrimaryButton` (lime / gradient), `SecondaryButton` (outline / navy / lime), `Card`, `ListCard`,
  `StatTile`/`StatRow`, `Chip`/`ChipGroup`/`Pill`, `SectionLabel`, `TextField`/`TextArea`, `Callout`,
  `ProgressSteps`/`ProgressBar`, `ListRow`/`IconTile`, `Avatar`, `TabBar`, `QRCode`/`QRCard`, `Toggle`,
  `PageShell`/`PageBody`, `BullWatermark`, `InstagramIcon`/`TikTokIcon`.
- `/dev/components` shows all of them on mock content. Checked at 390px: no horizontal scroll.

**Step 2: Mock data** (`lib/mock/`)
- `seed.ts` builds the whole DB: 1 auction, 5 teams, 3 squads, 9 participants (8 students + 1 teacher),
  6 businesses, 8 items (6 live, 1 pending, 1 paid), 6 bidders, 40 bids, 4 posts, 7 days of item views,
  1 paid win with a prize pass. Dates are relative to "now" so the auction is always live in the demo.
- `DEMO` exports the ids and tokens the story uses (Olivia, Jamie the bidder, Coach Daniels the rival,
  the business dashboard token, the pass token).
- `nonprofits.ts`: static charity list for the screen 01 search.
- Grade teams are computed from the school year (`lib/school-year.ts`): Class of 2027 = seniors
  from Aug 2026 to Jul 2027.

**Step 3: Data access** (`lib/data/`)
- `index.ts`: every read and write the UI will use (`getAuction`, `listItems`, `placeBid`, `joinAuction`,
  `donateItem`, `submitPost`, `reviewPost`, `closeAuction`, `redeemPass`, leaderboards, …). All async,
  validated with zod. Phase 2 changes only this file.
- `store.ts`: in-memory DB mirrored to `localStorage`, synced across tabs, with `resetDB()`.
- `hooks.ts`: `useData(fn)` re-runs a query whenever the store changes.
- `placeBid` follows the Phase 2 `place_bid` rules: live + before close, ≥ current + increment,
  returns the previous leader, logs an "outbid" notification.
- Scoring constants and the reference implementation are in `lib/scoring.ts`.
- Tests: `npm test` (Vitest), 17 passing: scoring, bid rules (too low, tie, after close, two at once),
  closing, redemption limits, join validation.

### Stubbed / decisions to review
- **The two story businesses are real** (Nov 30, the team's choice): **Gott's Roadside** ($50 gift
  certificate: bid on, won and redeemed) and **Brad Gilbert Tennis Nation** (free racquet stringing:
  dashboard and posts). No addresses on file; stringing retail value ($40) is a placeholder to confirm.
  The other businesses (Redwood Slice Co., Blue Fin Burger Bar, …) are fictional background, per open question 8.
  The mockups' Gott's Roadside and Marin Joe's are real businesses, so they're not in the seed.
  Items have no photos; screens will use generated placeholder art + a logo tile until uploads exist.
- **Charity list is placeholder.** EINs are `00-000000x`, not real. Phase 3 swaps in Every.org search.
- **Bull watermark** is the team's bull logo (`public/brand/bull.png`, Nov 30), shown faintly in gradient headers.
- **Team-card jerseys (screen 02)** aren't separate assets either; they only exist inside the mockup PNG.
- Starting bid defaults to 40% of retail rounded to $5, increment $10 (open question 5's suggestion).
- One item ("Burger night for 2") is seeded as already won and paid so the prize pass and redeem
  screens have data while the auction is still live.
- Feature flags in `lib/flags.ts`: `FEATURE_MAX_BID`, `FEATURE_WALLET` (off), `FEATURE_RESHARES`
  (on in Phase 1).


## Phase 2+
Not started.
