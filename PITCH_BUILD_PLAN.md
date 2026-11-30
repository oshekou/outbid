# Outbid Pitch Website: Build Plan

**What this is.** The plan for a pitch website that presents Outbid to the L+D Expedition judges and meets **rubric items 1–4** of *Design Your Journey*: 1 Challenge and Context, 2 Using Design Thinking, 3 Key Insights and Learning, 4 Impact and What Comes Next. Item 5 and the general information are out of scope, apart from the rules in §2 that shape everything.

**Status (Nov 30, 2026).** **Built as a slide deck at `/pitch`** (see "What's built" below). Two questions about the testing businesses remain (§8).

**Format change (Nov 30): slides, not a scrolling page.** The team chose a deck you flip through, with each app screen a click away, because the rubric is written in slides and slides are easier to pace when presenting solo. §3's scrollytelling layout and §4's 15-step walkthrough are **superseded**; the copy in §5 is still the source for every word. The full 15-screen journey lives in `/demo`, linked from the last slide.

### What's built

| # | Slide | Rubric | Live screens (click to use) |
|---|---|---|---|
| 1 | Title: "Silent auctions run by *students.*", credit line | — | — |
| 2 | The challenge, How might we, who it affects, 423 / 3,167 | 1 | — |
| 3 | How families *bid*: testing panel + 2 changes (parents, dad) | 2 | Browse by student · item with its student |
| 4 | How students *ask*: 3 changes (cousin and brother) | 2 | Ask card + tips · business landing · student alerts |
| 5 | Insight 1 (people), lead card | 3 | Browse by student |
| 6 | Insights 2 (leadership) and 3 (systems) | 3 | — |
| 7 | What comes next + "Open the full demo" | 4 | — |

- **Code:** copy in `content/pitch.ts`; deck in `components/pitch/PitchDeck.tsx`; route `app/pitch/page.tsx`.
- **Laptop (≥ 1024 × 600):** one slide at a time; ← → / PageUp / PageDown / J K / Home / End; URL hash per slide (`#bidding`); live phones are scaled iframes, click one to open it full-size and tap around (Esc closes).
- **Phone / tablet:** slides stack and scroll; each screen is an "Open the live screen" button.
- **Separate demo data:** `/pitch` and its iframes use their own storage keys (`…:pitch`, see `storageNamespace()` in `lib/data/store.ts`), set up fresh on every load by `lib/pitch-demo.ts` (viewing as Olivia, one new donation, two new bids). `/demo` is never touched.
- **Phone frame:** switched off on `/pitch` with CSS (`body:has(.pitch-root)` in `globals.css`), so prerendering still works.
- Small app params: `?view=students` (items list), `?tips=open` (ask card), `?code=` (redeem).

**Original format (superseded).** A website people read: it explains the problem, then walks through the live app screens in order. The team member presents **solo**, so the deck has to work for a judge reading alone and for a 6-minute spoken pitch.

---

## 0. Instructions for Claude Code (read first)

You may be on a different machine from the one that wrote this. Everything you need is in the repo.

1. **Repo:** `oshekou/outbid`. Work on the branch the user names; this plan was written on `claude/friendly-carson-6oswxl`, which is also what Vercel deploys to production (https://outbid-eta.vercel.app).
2. **Read first:** this file, then `PROGRESS.md` (what exists) and `BUILD_PLAN.md` (the product plan). Look at `design/screens/*.png` for the visual style.
3. **The app already exists** (Phase 1, mock data in the browser). Run it with `npm install` then `npm run dev`. Open `/demo` to click through the whole story. `npm test` runs the unit tests.
4. **Next.js here is 16.x with Cache Components.** Read `AGENTS.md` and the bundled docs in `node_modules/next/dist/docs/` before writing routes. Two known gotchas in this codebase:
   - Client code that reads URL params or search params must sit inside `<Suspense>` (every existing `app/**/page.tsx` already does this).
   - Don't call `new Date()` / `Date.now()` during render in a component that prerenders; do it in effects or data loaders.
5. **Build in the order of §7.** Stop after each step, show the user (screenshots at 390px and 1440px), and wait for approval.
6. **Don't invent content.** Every claim on the site comes from §5. If something is missing, ask the user. Never make up quotes, numbers, test results or businesses.
7. Keep `PROGRESS.md` updated, and commit and push after each step.

---

## 1. Goal and audience

| | |
|---|---|
| **Audience** | L+D Expedition judges. They have **not** seen the milestones and know nothing about Outbid |
| **Goal** | A judge finishes the page knowing: the challenge, how design thinking shaped the app, the 3 insights, and what's next |
| **Used two ways** | (a) the presenter scrolls through it during a 6-minute pitch; (b) judges read it alone, during questions or afterwards |
| **Where** | `https://outbid-eta.vercel.app/pitch`, a route in the existing Next.js app, so the live screens are the real app |
| **Presenter** | One person (the project is solo) |

---

## 2. Rubric → how the site meets it

Judges score each item 1–4 on **clarity, depth of learning and thoughtful use of design thinking, not polish**. Spend the most time and words on design thinking (item 2) and insights (item 3).

| Rubric item | Rubric time | Judges look for | How the site delivers it | Word budget on page |
|---|---|---|---|---|
| **1. Challenge and Context** | 30–45 s | clarity of the challenge · who it affects · why it matters to the school or community | One short section: challenge statement, "How might we", 4 groups it affects, Branson's numbers | ≤ 110 words |
| **2. Using Design Thinking** | 1–1.5 min | empathy, inquiry, prototyping, iteration · moments the process changed decisions · learning through testing | The **live walkthrough** (§4): 15 app screens in order, with a "**We heard → so we changed**" callout on the 5 steps that feedback changed. Opens with who tested it and how | ≤ 60 words per step; feedback callouts ≤ 45 words |
| **3. Key Insights and Learning** (most important) | ~2 min | 2–3 meaningful insights · about people, systems or leadership · shifts in thinking | 3 insight cards, each "We used to think → We learned → So we changed", each linking back to the walkthrough step that shows it. Insight 1 (people) leads | ≤ 90 words per insight |
| **4. Impact and What Comes Next** | ~45 s | what has already shifted · the first step · open questions | "Already happening" (3 businesses, excited students), 2 next steps with timing, 3 open questions | ≤ 120 words |

**Rules that apply everywhere:** clarity over polish · depth over coverage · not a recap of milestones · no step-by-step "and then we…" history. The walkthrough shows *the product as the user experiences it*, with learning attached, which is not the same thing as a timeline.

**For the spoken 6-minute pitch** (solo): sections 1 → 2 → 3 → 4 take about 0:40 + 1:30 + 2:00 + 0:45 = **4:55**. In section 2, the presenter shows only the 5 steps with feedback callouts, not all 15.

---

## 3. Site structure and layout

### Page order (`/pitch`)

1. **Hero:** Outbid logo, the one-line pitch, "A project by [first name + last initial]" (ask the user how to credit themselves), and a "Start" scroll cue.
2. **§1 The challenge**
3. **§2 How we designed it**
   - 2a. Who we listened to (family testers and three local businesses, see §5.3)
   - 2b. **The walkthrough:** 15 steps, grouped into 5 acts (Set up → Ask → Donate → Bid → Win and redeem)
4. **§3 What we learned:** 3 insights
5. **§4 What's next**
6. **Footer:** "Try the full demo" → `/demo` · credits · "Built with Next.js, Vercel and Every.org"

A slim **progress nav** (1 Challenge · 2 Design · 3 Insights · 4 Next) sticks to the top and highlights the current section.

### Layout of the walkthrough (the core of the site)

- **Desktop (≥ 1024px): scrollytelling.** The left column holds the step text; the right column holds a **sticky phone** (the same bezel style as `components/app/DeviceFrame.tsx`) showing the **live app screen** for the step in view. Scrolling to the next step swaps the phone to that screen with a quick crossfade.
- **Tablet and phone (< 1024px):** each step stacks as text, then a **static screenshot** of the screen in a small phone frame, then an "Open this screen live" button that opens the real screen in a bottom sheet (or a new tab).
- Each step shows: step number and act, **who** is using the app (Organizer / Student / Business / Bidder chip), a 1–3 sentence explanation, and, on the 5 changed steps, a lime **"We heard → so we changed"** callout naming who gave the feedback.
- `prefers-reduced-motion`: no crossfade or animated scrolling.

### Visual style

Reuse the app's design system: the tokens in `app/globals.css`, components in `components/ui/` (`GradientHeader`, `Headline`, `Callout`, `Card`, `Pill`, `Avatar`, `PrimaryButton`…), Poppins italic headlines with the lime last word ("What we *learned.*"). The page is wider than the app: max content width about 1100px; body text 18–20px; ≥ 4.5:1 contrast.

---

## 4. The walkthrough: 15 live screens in order

Each row is one step on the page. **Preset** is the demo state the live screen loads in (see §6.2). **Changed** marks the 5 steps with a feedback callout. Insight numbers refer to §5.4.

| # | Act | Who | App screen (route) | Preset | What the step says (draft) | Changed / links |
|---|---|---|---|---|---|---|
| 1 | Set up | Organizer | `/setup` | `organizer` | A teacher or student lead names the auction, sets dates, and picks **any of 1M+ charities** on Every.org | Insight 3 |
| 2 | Set up | Student | `/a/branson/join` | `fresh` | Students join with a first name (and optional last initial) and pick their grade. Grades compete on **points per person**, so small classes and teachers have a fair shot | — |
| 3 | Ask | Student | `/a/branson/ask?tips=open` | `student-olivia` | Every student gets a personal QR card, a **3-point cheat sheet** and **tips for walking in** (bring a friend, go at a quiet time, ask for the manager) | **Changed (feedback 3)** · Insight 2 |
| 4 | Ask | Business | `/give/branson/olivia` | `fresh` | The owner scans the QR. The page does the explaining: **Why it matters** (Olivia chose to ask *you*; the money goes straight to the charity) and **How it works** (the winner walks in as a new customer) | **Changed (feedback 2 + 3)** · Insight 2 |
| 5 | Donate | Business | `/give/branson/olivia/item` | `fresh` | Donating takes about two minutes, with no account and no cost. Credit goes to the student who asked | — |
| 6 | Donate | Student | `/a/branson/me` | `alert-new-donation` | The student gets an alert the moment the business donates, plus a **My asks** list showing each donation's status | **Changed (feedback 4)** · Insight 2 |
| 7 | Donate | Organizer | `/admin/branson` | `organizer` | The organizer approves each item and each student post before anything goes public | — |
| 8 | Donate | Student | `/a/branson/items/itm-stringing/post` | `student-olivia` | Students make a story or feed post; it goes to the approver, then out from the school account | — |
| 9 | Donate | Business | `/b/biz_demo_tennis_9f3c1a7e5b2d4c6f8a0b1c2d3e4f5a6b` | `fresh` | The business gets a private dashboard: views, posts, bids and the top bid | — |
| 10 | Bid | Bidder | `/a/branson?view=students` | `bidder-jamie` | Families browse items, or **browse by student** to support a particular kid | **Changed (feedback 1)** · Insight 1 |
| 11 | Bid | Bidder | `/a/branson/items/itm-gotts50` | `bidder-jamie` | Every item shows **who secured it** and that every bid earns them a point. Bidding takes one tap | **Changed (feedback 1)** · Insight 1 |
| 12 | Bid | Bidder | `/a/branson/items/itm-gotts50/outbid` | `outbid` | When you're outbid, you get a text with a link to take the lead back | — |
| 13 | Win | Bidder | `/pass/<pending pass token>` | `won-unpaid` | When bidding closes, the winner pays the charity **directly on Every.org**. Outbid and the school never touch the money | Insight 3 |
| 14 | Win | Bidder | `/pass/pass_demo_7f1e3d5c7b9a1e3d5c7b9a1e3d5c7b9a` | `fresh` | Payment confirmed: the winner gets a prize pass with a QR code | Insight 3 |
| 15 | Win | Business | `/b/biz_demo_gotts_4a6b8c0d2e4f6a8b0c2d4e6f8a0b2c4d/redeem?code=5C7B9A` | `fresh` | The winner walks in; the business scans the pass (or types the code) and taps Redeem. Full circle | — |

Tokens and ids come from `DEMO` in `lib/mock/seed.ts`. Check them there rather than copying from this table.

### The 5 feedback callouts (exact copy, from the team's testing)

| Step | Callout |
|---|---|
| 3 | **We heard:** my younger cousin and brother said walking into a restaurant to ask is intimidating: people are listening and it's easy to forget what to say. **So we changed:** a 3-point cheat sheet and tips on every ask card, and we encourage going in pairs. |
| 4 | **We heard:** "doing good" alone won't convince a business owner. **So we changed:** the page the business lands on now explains why it matters and what they get, so the student doesn't have to say it all out loud. |
| 6 | **We heard:** the student who asked would want to know the store actually followed through. **So we changed:** an alert the moment the business donates, and a "My asks" list. |
| 10 | **We heard:** my parents said they might not want any particular item or restaurant, but they'd bid to support the kid behind it. **So we changed:** you can now browse by student. |
| 11 | **We heard:** my dad said bidding was straightforward, but people may want to support a kid more than win an item. **So we changed:** every item shows the student who secured it, their grade and their points. |

---

## 5. Content (final copy drafts)

Use this copy as written unless the user edits it. Items marked **[confirm]** are listed in §8.

### 5.1 Hero

- **Headline:** "Silent auctions run by *students.*"
- **Sub:** "Local businesses donate, students make them famous, charities get every dollar."
- **Credit:** "A Catalyst Scholars Project by **Olivia Shekou**"

### 5.2 Section 1: The challenge (≤ 110 words) (wording approved)

- **Challenge:** "Teenagers want to raise money for causes they care about, but getting started is hard. You need a good idea, you have to handle money, and it's tough to get people beyond your friends involved."
- **How might we** "make it easy for students to run a fundraiser that brings in their whole community (school, families and local businesses) without anyone having to handle money?"
- **Who it affects** (4 small cards):
  - **Students:** build leadership and confidence, and choose the cause they care about
  - **Local businesses:** get seen by the school community and gain new customers
  - **Families and neighbors:** a fun way to give that gets them something back
  - **Charities:** any of 1M+ nonprofits on Every.org, with the money going straight to them
- **Why it matters at Branson:** "**423 students** and **3,167 followers** on the school's Instagram: a community ready to rally, if the hard parts get out of the way."

### 5.3 Section 2: How we designed it

**2a. Who we listened to** (≤ 60 words): "I built a clickable prototype and tested it with my **younger cousin and brother** (the students who'd do the asking), my **dad and mom** (the families who'd bid), and **three local businesses: Focaccia Bakery, Flyte Racquet Club and Brad Gilbert Tennis Nation**. Their feedback changed five screens. You'll see each change below, marked *We heard → so we changed*." **[confirm: what the businesses said, see §8]**

**2b. The walkthrough:** §4. Intro line: "Here's the whole journey, using the real app. Scroll, and the phone follows along."

**Also worth one line in 2a or step 1** (Insight 3 background): "Paying the charity directly wasn't a guess: I'd already worked with the Every.org platform on a previous product, *Netty Miracles*."

### 5.4 Section 3: What we learned (3 insight cards; Insight 1 leads and is visually bigger; order approved)

1. **Insight 1 (people), lead card: "People bid to support the student before their desire for the item."**
   - *We used to think* people would bid because they wanted the items.
   - *We learned* they bid to support the community and the students, more than for the item itself.
   - *So we changed* the product to centre on the kids behind each item. → links to steps 10, 11
2. **Insight 2 (leadership): "The app can't do the pitch for them. It has to build their confidence."**
   - *We used to think* the hardest part was building the app, and that businesses would just get why to join.
   - *We learned* the hardest part is getting teens to want to fundraise, and to feel brave enough to walk into a store. "It's not as easy as giving them a QR code and walking out the door."
   - *So we changed* the app's job: give students a framework (a cheat sheet, a page that backs up their pitch, proof when it works), and encourage going in pairs. → links to steps 3, 4, 6
3. **Insight 3 (systems): "Remove the money, and more people can fundraise."**
   - *We used to think* fundraising meant handling money.
   - *We learned* we could partner instead: Every.org sends the money straight to the charity.
   - *So we changed:* making that step seamless made it much easier for people to go out and raise money. → links to steps 1, 13, 14

### 5.5 Section 4: What's next (≤ 120 words)

- **Already happening:** "**3 local businesses** have said yes to donating, and students are excited to take part."
- **Next steps:**
  1. **Field test**, over or just after the **Christmas break**: students visit a local business and test the real flow, from the pitch and QR scan to registering and donating an item.
  2. **Go live with payments:** connect bidding to real payments, so winners pay the charity through Every.org.
- **Open questions:**
  - Will Every.org's automatic tax receipt work for an auction win, where the winner gets something back?
  - How should we support students going in pairs, for example by sharing credit?
  - Should families be able to give directly to support a student, without bidding on an item?

---

## 6. Technical approach

### 6.1 Route and frame

- New route **`app/pitch/page.tsx`** (server component that renders a client `Pitch` screen inside `<Suspense>`). Copy lives in **`content/pitch.ts`** as typed data (sections, steps, callouts, insights), so the copy can change without touching layout.
- **The app's desktop phone frame must not wrap `/pitch`.** `components/app/DeviceFrame.tsx` wraps every route on screens ≥ 640px. Add a bypass for `/pitch` (and its children): render `children` plain, with the body allowed to scroll. Note that `globals.css` sets `html, body { overflow: hidden }` at that breakpoint; the bypass must undo it, for example with a `data-frame="off"` attribute on `<html>`/`<body>` and a matching CSS rule.
- Pitch components live in `components/pitch/`: `PitchNav`, `Section`, `ChallengeCards`, `TestingPanel`, `Walkthrough`, `WalkStep`, `StickyPhone`, `FeedbackCallout`, `InsightCard`, `NextSteps`.

### 6.2 Live screens in the sticky phone

- `StickyPhone` renders an **`<iframe>`** (390 × 844 CSS px, scaled down to fit the viewport height) of the step's route with **`?demo=<preset>`** added. At 390px wide the app renders full-screen inside the iframe; the frame bypass isn't needed there.
- **Only one live iframe at a time.** All iframes share the origin's `localStorage`, so several would interfere. Swap the single iframe's `src` as steps change (IntersectionObserver on each `WalkStep`, threshold about 0.6).
- **Isolate pitch state from the real demo.** Add an optional namespace to the mock store and the viewer session:
  - `lib/data/store.ts` → storage key `outbid:mock-db:v5` becomes `outbid:mock-db:v5:pitch` when `sessionStorage["outbid:ns"] === "pitch"`. Do the same for `lib/session.ts` (`outbid:viewer:v1`).
  - A `?demo=` param sets that sessionStorage flag. sessionStorage is per iframe browsing context, so clicking around inside the pitch phone never touches someone's `/demo` state.
- **Presets** (`lib/demo-presets.ts`): one function per preset, run once when `?demo=` is present (before the first data read). Each starts from a **fresh seed** (`resetDB()` in the pitch namespace), then:

| Preset | Viewer | Extra state |
|---|---|---|
| `fresh` | none | seed only |
| `organizer` | `{ role: "organizer" }` | — |
| `student-olivia` | Olivia (`DEMO.studentId`) | — |
| `alert-new-donation` | Olivia | `donateItem(...)` from a new business, e.g. "Tamalpais Taco Truck", "Taco lunch for 8", leaving an **unread** alert |
| `bidder-jamie` | Jamie (`DEMO.bidderId`) | — |
| `outbid` | Jamie | Coach Daniels outbids Jamie on `DEMO.bidItemId` (same logic as `rivalBid()` in `components/screens/Demo.tsx`) |
| `won-unpaid` | Jamie | Jamie leads the Gott's certificate, `closeAuction()`, then open Jamie's **pending** win; the step's route must use that win's `passToken` (resolve it in the preset and `router.replace` to `/pass/<token>?demo=won-unpaid`, or give the win a fixed demo token) |

- **Small app changes the walkthrough needs:**
  - `ItemsList`: read **`?view=students`** to open the "By student" view (step 10).
  - `Redeem`: read **`?code=`** and run the lookup automatically, so step 15 lands on "Auction Item Found".
  - `AskCard`: read **`?tips=open`** to open "Tips for walking in" (step 3).
- **Fallback screenshots** for phones, print and offline: a script `scripts/pitch-shots.mjs` (Playwright; it's preinstalled in the cloud environment, otherwise `npx playwright install chromium`) visits every step's route with its preset at 390 × 844, deviceScaleFactor 2, and writes `public/pitch/step-XX.png`. Run it whenever screens change; commit the PNGs.

### 6.3 Behaviour details

- **Hash links:** `#challenge`, `#design`, `#step-3`, `#insights`, `#next`. Insight cards link to steps.
- **Keyboard:** Tab reaches every link; on desktop, `J`/`K` (or ↓/↑ when focus is outside the iframe) move between steps. Optional; see step 8 in §7.
- **Iframe accessibility:** `title="Live Outbid screen: <step title>"`; the step text must carry the meaning on its own (the iframe is extra).
- **Performance:** lazy-load the iframe after first paint; preload the next step's screenshot.
- **Metadata:** `title: "Outbid: the pitch"`, a description, and an OG image (`next/og`) with the hero line.

---

## 7. Build steps (stop for review after each)

| Step | Work | Done when |
|---|---|---|
| **1. Content file** | `content/pitch.ts` with every string from §4–§5, typed. Mark `[confirm]` items with a `TODO(confirm)` comment | Every word on the page comes from this file; word budgets in §2 are met (add a Vitest test that counts words per section) |
| **2. Route and frame bypass** | `app/pitch/page.tsx`, the `DeviceFrame` bypass, the page scrolls normally at every width | `/pitch` at 1440px shows a normal scrolling page (no phone bezel around the whole page); `/demo` and every app route still show the frame |
| **3. Static sections** | Hero, §1, §2a, §3, §4 and the footer, with the progress nav | Matches the app's look; readable at 390 and 1440; no horizontal scroll; Lighthouse accessibility ≥ 90 |
| **4. Store namespace and presets** | §6.2 namespace, `lib/demo-presets.ts`, `?view=`, `?code=`, `?tips=` | Each of the 15 routes plus its preset loads the right state in a fresh browser; `/demo` state is untouched afterwards (test with Playwright) |
| **5. Walkthrough** | `Walkthrough`, `WalkStep`, `StickyPhone` (desktop), the stacked layout with screenshots (mobile), the 5 feedback callouts | Scrolling through the 15 steps swaps the live screen; callouts appear on steps 3, 4, 6, 10 and 11 |
| **6. Screenshots** | `scripts/pitch-shots.mjs`, `public/pitch/step-01.png` to `step-15.png` | Mobile layout shows all 15; the images match the live screens |
| **7. Verify and deploy** | Playwright tests: all 15 iframes load without page errors; links work; no overflow at 390, 768 and 1440. Push and confirm the Vercel deployment | https://outbid-eta.vercel.app/pitch loads on a phone and a laptop |
| **8. Optional: presenter extras** | A small "Present" toggle: a 6:00 countdown and a per-section timer in a corner pill; `J`/`K` step navigation | Only if the user wants it after seeing step 7 |

Update `PROGRESS.md` and push after each step.

---

## 8. Still to confirm with the user (ask, don't guess)

1. **Business feedback:** Focaccia Bakery, Flyte Racquet Club and Brad Gilbert Tennis Nation are now on the testing panel (§5.3). What did they say, and did it change anything? Without their words, the site names them but gives them no "We heard" callout.
2. **Same three businesses?** Are they the "3 local businesses" that said yes to donating (§5.5)? If so, name them there too.

Answered Nov 30, 2026: challenge wording approved as written · credit is "A Catalyst Scholars Project by Olivia Shekou" · testers are dad, mom, brother, cousin and the three businesses above · Insight 1 (people) leads, headlined "People bid to support the student before their desire for the item."

Already settled: solo presenter · the website format described above · hosted at `/pitch` · numbers (423 students, 3,167 followers) · past fundraiser totals unknown, so left out · 3 businesses said yes · field test over or after the Christmas break · photos not needed (app screens are the visuals).

---

## 9. Verification checklist (before calling it done)

- [ ] Each rubric item (1–4) has its section, within its word budget
- [ ] Sections 2 and 3 are visibly the largest parts of the page
- [ ] All 5 feedback callouts name who gave the feedback and what changed
- [ ] Every insight follows "used to think → learned → changed" and links to a walkthrough step
- [ ] No invented facts: everything traces back to §5 or the appendix
- [ ] All 15 live screens load with the right state; `/demo` is unaffected
- [ ] 390px, 768px and 1440px: no horizontal scroll, readable text
- [ ] Works if the iframe fails (screenshots and text carry the story)
- [ ] Read aloud: sections 1–4 take ≤ 5 minutes
- [ ] Deployed and checked on a real phone

---

## Appendix A: The team's answers (source material, Nov 30, 2026)

**Testing.** "I showed it to my cousin, brother and dad."

**Cousin and brother (younger students).** "It would be easy to show up at a local business with a QR code and convince them it would be a good idea to sign up and donate an item to the auction. However, they said I should show more incentives to donate rather than just doing good." Later: "Going into a restaurant and talking to somebody there could feel very intimidating (because the people around you could be listening, and it'd be easy to forget things). To get people to actually want to do it, they may need to see more about what's in it for them. Maybe the QR code page that they land on has more information about why it matters to donate something, and then also maybe being notified when they actually do do it (because the person who went into the store would want to know that the store actually donated something)."

**Dad.** "Thought it was straightforward too, but it would be better to see what students were involved with certain items rather than just the items… some people might want to support a certain kid. They might not even care about the items but just want to support the kid."

**Parents.** "They might not be compelled to bid on some of the items since they don't care about some of them, but they would care about supporting the kid behind it. They might not want to go to a certain restaurant."

**Every.org.** "The winner's paying the charity directly is our integration with Every.org. We don't touch the money. It goes directly to the charity, and we can close the loop knowing that it got there to help the person who made the donation redeem the reward with the business that donated it." Prior experience with Every.org from a previous product, **Netty Miracles**.

**Privacy.** First name and last initial, or first name only.

**Challenge.** "Teenagers want to do fundraising. But getting started can be difficult. Additionally, fundraising requires handling money and coming up with good ideas for how to generate money for the causes that you care about. The idea was born off of making it easier to do fundraising by not having to worry about handling money and being able to direct it to millions of charities without much effort. More importantly, to get your community involved, that means your school community and the community outside of the school, which is local businesses and the cities around them." Affects "everybody in the community… It's kind of a win across the board." The SF-Marin Food Bank was only an example; any charity on Every.org can be chosen.

**Insights.** (1) "We used to think that people would bid because they wanted the items, but what we realized is that they bid because they want to support the community and the students… That adjusted the way that we're building the product." (2) "We used to think… that the businesses would just understand why they should be involved, but… we have to support the student (fostering the confidence and leadership to be able to convince the businesses to want to be involved). It's not as easy as just giving them a QR code and walking out the door… I thought the hardest part would be to build this app, but actually, the hardest part is convincing teens to want to do charitable fundraising and then not intimidating them to walk into businesses. Working in pairs is something that we thought would help… The app's real job is to give the student a framework that they can use and the confidence to be able to deliver their pitch, not to do it for them." (3) "I used to think fundraising meant touching the money, but what we realized is that we could partner with that. Making that step seamless made it a lot easier for people to go out and raise the money required."

**Impact.** "We've already gotten verbals from a bunch of businesses" (later: **three businesses** said yes) "and students are very excited about participating. The next step is to actually have some students go to a local business and test the flow for getting them to go through the registration process and donating an item. Also, to wire up the app so that people can bid and that the bidding goes through the Every.org platform." Field tests: during or after the **Christmas break**.

**Numbers.** Branson has **423 students**; @bransonschool has **3,167** Instagram followers. Past fundraiser totals: unknown.

**Format.** "A website that delivers the pitch in a way that people can read it and understand the problem that we're trying to solve, and go through the live screens of the app to understand how it works. We should align those screens to walk through the entire process." Solo project, solo presenter.

## Appendix B: Feedback already built into the app (Nov 30)

| Feedback | Built | Where |
|---|---|---|
| Show the student behind each item (dad, parents) | Student on item cards, "By student" view, `?student=` filter, "Support a student" card | `components/screens/ItemsList.tsx`, `ItemDetail.tsx` |
| Asking is intimidating; owners need reasons (cousin, brother) | Ask card cheat sheet and tips; business page "Why it matters" and "How it works" | `AskCard.tsx`, `GiveLanding.tsx` |
| Tell the student when the business donates (cousin, brother) | In-app alerts, Me-tab badge, "My asks" | `components/app/StudentAlerts.tsx`, `Me.tsx`, `lib/data/index.ts` |
| Real numbers | 423 students, 3,167 followers | `lib/mock/seed.ts` |

## Appendix C: First prompt to give Claude Code on the other machine

> Read PITCH_BUILD_PLAN.md, PROGRESS.md and AGENTS.md. Then do step 1 and step 2 of section 7 of the pitch plan: create content/pitch.ts with all the copy, and the /pitch route with the DeviceFrame bypass. Ask me the four questions in section 8 first. Show me /pitch at 390px and 1440px before going further.
