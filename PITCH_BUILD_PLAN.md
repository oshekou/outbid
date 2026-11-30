# Outbid Pitch Website: Build Plan

**What this is.** A plan for a website that presents the Outbid project to L+D Expedition judges and meets **rubric items 1–4** (Challenge and Context, Using Design Thinking, Key Insights and Learning, Impact and What Comes Next). Item 5 and the general information are out of scope, apart from the rules that shape every section (below).

**How to use this file.** Section 3 lists the content each part of the pitch needs. Most of it has to come from the team: your interviews, your tests, what you learned. Nothing gets built until those boxes are filled. Anything marked **Draft (confirm)** comes from work already in this repo. It's a starting point only: keep it if it's true for your team, rewrite it if it isn't, and delete it if it didn't happen.

---

## 1. Rules from the rubric that shape the whole site

| Rule | What it means for the website |
|---|---|
| Judges score 1–4 on **clarity, depth of learning and thoughtful use of design thinking**, not polish | Plain words, one idea per screen, no feature tours |
| **Most time on design thinking and learning** | Sections 2 and 3 get the most screens and the most words |
| It's **not a recap of milestones** and **not a step-by-step walkthrough** | Show the 2–3 moments that changed decisions, not every phase |
| **Judges haven't seen your milestones** | Every screen has to make sense with no background |
| **6 minutes to pitch, then questions.** Overtime comes out of question time | Built-in timer; the site works as a presentation, not as a page to read |
| **Depth over coverage, clarity over polish** | Cut content before adding screens |

### Time budget (items 1–4)

| # | Section | Rubric time | Screens ("slides") | Planned time |
|---|---|---|---|---|
| — | Title | — | 1 | 0:10 |
| 1 | Challenge and Context | 30–45 s | 1 | 0:40 |
| 2 | Using Design Thinking | 1–1.5 min | 2 | 1:30 |
| 3 | Key Insights and Learning | ~2 min (**most important**) | 2 | 2:00 |
| 4 | Impact and What Comes Next | ~45 s | 1 | 0:45 |
| | **Total** | | **7** | **~5:05** |

That leaves about 55 seconds for item 5 (out of scope here) or a buffer inside the 6 minutes.

---

## 2. What the website will be

A presentation you run in the browser, at **`/pitch`** in the existing Outbid app on Vercel (so it can show the live prototype), with:

- **One full-screen section per slide**, moved with the arrow keys, a clicker or swipes. No scrolling through a long page.
- **Presenter mode** (press `P`): a countdown timer for each section against the rubric time, a running 6-minute clock, and speaker notes. The audience view doesn't show notes.
- **The live app inside the phone frame** on the design-thinking screen, so you can show a real test instead of describing it.
- **A "judge view" link** (`/pitch?read`) that shows the same content as one scrolling page, in case judges want to look again during questions.
- Works offline if the venue Wi-Fi drops: the pages load once and keep working.
- Readable from the back of the room: big type, high contrast, the Outbid colours and fonts already in the app.

**Decision for the team:** use `/pitch` inside the Outbid site (recommended: one link, and the prototype is right there), or a separate site? Answer in section 6.

---

## 3. Content checklist

Each part below lists: **what judges look for → the content that proves it → who provides it**. Tick the boxes as content comes in.

### Title screen (0:10)

- [ ] Team name and members' first names (first name + last initial, matching the app's privacy rule)
- [ ] One-line description: *Draft (confirm):* "Outbid: silent auctions run by students. Local businesses donate, students make them famous, charities get every dollar."
- [ ] School name and the Expedition

---

### Section 1: Challenge and Context (1 screen, 30–45 s)

**Judges look for:** a clear challenge · who it affects · why it matters to your school or community.

| Content needed | Who provides | Draft / notes |
|---|---|---|
| [ ] **The challenge in one sentence**, ideally as "How might we…" | Team | *Draft (confirm):* "How might we raise more money for a local charity in a way that gets students involved and gives local businesses something back?" |
| [ ] **What happens today**: how the school fundraises now and what goes wrong (low turnout, paper bid sheets, the same few families, volunteers burning out…) | Team, from your research | Needs a real example or a photo. Don't guess |
| [ ] **Who it affects**: name the groups and one sentence on each one's problem | Team | *Draft (confirm)* from the app's four roles: students (no real way to lead), local businesses (donate and get no visibility), families and community (fundraisers feel like a chore), the charity (unpredictable money) |
| [ ] **Why it matters here**: one fact or number about your school or community | Team | Examples: what the last auction raised, how many families, how much the food bank needs. **Confirmed:** @bransonschool has **3,167** Instagram followers. **Confirmed:** Branson has **423 students** (shown instead of the mockup's "430 families") |
| [ ] **One image** that shows the problem (a photo of today's event or bid sheets, or a quote) | Team | Photos with students in them need the school's OK (open question 3 in `BUILD_PLAN.md`) |

**Write-up target:** no more than 60 words on screen. The rest goes in speaker notes.

---

### Section 2: Using Design Thinking (2 screens, 1–1.5 min)

**Judges look for:** how you used empathy, inquiry, prototyping or iteration · moments where the design process changed a decision · learning through testing or engagement.

**Rubric warning:** "Focus on what mattered rather than every step." Pick **2–3 moments**, not the five stages.

#### Screen 2a: Who we listened to and what we tried

| Content needed | Who provides | Draft / notes |
|---|---|---|
| [ ] **Who you talked to**: number and type (e.g. 6 students, 3 business owners, 2 teachers, 4 parents) | Team | Must be real counts |
| [ ] **2–3 short quotes** from those conversations, each tied to a decision | Team | First name or role only ("a café owner in Larkspur") |
| [ ] **How you questioned your assumptions**: what you thought at first vs what you found | Team | Links into section 3 |
| [ ] **The prototype path**: sketches → mockups → clickable app | Team + repo | *Available:* 14 mockups in `design/screens/`, the live demo at `/demo`, the phone-frame version. Need: your earliest sketches or notes, if you have any |

#### Screen 2b: Moments the process changed our decisions

Show each moment as **"We heard / saw → so we changed → result."** Pick 2–3.

| Candidate moment | Status | Evidence in the repo |
|---|---|---|
| [ ] Winners pay the charity directly on Every.org; **the school never holds the money** | *Draft (confirm):* did this come from a conversation (a teacher? the business office?) or from your own idea? | `BUILD_PLAN.md` §1 "core promise" |
| [ ] Scoring is **points per person**, so small grades and teachers can compete fairly | *Draft (confirm):* who raised fairness? | `lib/scoring.ts`; screen 03 says "every grade has a fair shot" |
| [ ] Businesses donate in **about two minutes with no account**, from a student's QR card | *Draft (confirm):* did business owners say they don't have time? | Screens 04–06 |
| [ ] Students show only **first name + last initial**, and nobody collects student phones or emails | *Draft (confirm):* did privacy come up with a teacher or admin? | `BUILD_PLAN.md` open question 3 |
| [ ] Testing the first web version showed long pages didn't feel like an app, **so we rebuilt it inside a phone frame** | Happened in this project (Nov 2026). Add who tested it and what they said | Commit "Show the app inside a phone frame on larger screens" |
| [ ] A business **dashboard** of views and bids, because donors want to see their impact | *Draft (confirm):* did a business ask for this? | Screen 08 |

| Content needed | Who provides | Notes |
|---|---|---|
| [ ] **At least one real test**: who used the prototype, what confused them, what you changed | Team | This covers "learning through testing." If you haven't run a test yet, run one before the pitch: 3 people, 10 minutes each, using `/demo` |
| [ ] **Before/after images** for one change | Team + repo | We can screenshot old and new versions from git history |

---

### Section 3: Key Insights and Learning (2 screens, about 2 min, the MOST important)

**Judges look for:** two to three meaningful insights · learning about people, systems or leadership · shifts in thinking or assumptions.

This section can't be drafted from the code. It has to be what **your team** understands differently now. For each insight, fill in:

> **We used to think…** → **Then we saw / heard…** (evidence from section 2) → **Now we understand…** → **So it changed…** (a decision, or how we work)

| # | Insight | Category | Who provides |
|---|---|---|---|
| [ ] 1 | | People / systems / leadership | Team |
| [ ] 2 | | People / systems / leadership | Team |
| [ ] 3 (optional) | | People / systems / leadership | Team |

**Prompts to find your insights** (pick the ones that are true):

- **People:** What do local businesses actually want in return for donating: visibility, community goodwill, customers? What surprised you about what motivates students: competition, recognition, the cause?
- **Systems:** What did you learn about how money, tax receipts or school approval work? *Draft lead (confirm):* the tax-receipt question (`BUILD_PLAN.md` open question 1) shows that a "simple" fundraiser involves rules about what's deductible. Did that change how you think about school projects?
- **Leadership:** How did you split the work? What did you learn about deciding as a team, or about getting adults (teachers, business owners, admin) on board? What would you do differently?
- **Shifts in assumptions:** One belief you had at the start that turned out to be wrong.

**Also needed:**
- [ ] One **sentence per insight** for the screen; the story behind it goes in speaker notes
- [ ] Optional: a supporting quote or number per insight
- [ ] Decide **who presents this section**: the person who lived the insight tells it best

---

### Section 4: Impact and What Comes Next (1 screen, about 45 s)

**Judges look for:** what has already shifted in thinking, practice or relationships · the first step to move the work forward · open questions or future possibilities. *A finished solution isn't needed.*

| Content needed | Who provides | Draft / notes |
|---|---|---|
| [ ] **What has already shifted**: e.g. a business that said yes, a teacher who agreed to approve posts, students who signed up, a change in how your team works | Team | Has to be real. Even "3 businesses said they'd donate" counts |
| [ ] **Where it stands now** | Repo | *Draft (confirm):* "A working prototype: all 14 screens, live at outbid-eta.vercel.app, tested end to end with demo data" |
| [ ] **The first next step**, with an owner and a date | Team | *Draft options (pick one):* email Every.org about tax receipts (open question 1) · get admin sign-off on student privacy (open question 3) · build the real database so two phones can bid live (Phase 2) · run a one-hour test auction with real phones (Phase 6 dress rehearsal) |
| [ ] **Is this part of something bigger?** Other schools, other charities, a yearly event | Team | One sentence |
| [ ] **Open questions** (2–3) | Team + repo | *Candidates* from `BUILD_PLAN.md` §12: Is paying for auction wins through a donate link allowed, and how does the receipt read? Who's allowed to bid (18+)? What happens if a winner never pays? |

---

## 4. Assets to collect

| Asset | Needed for | Status |
|---|---|---|
| [ ] Photos of the current fundraiser or bid sheets | Section 1 | Team (check consent for any student faces) |
| [ ] Interview notes with quotes | Sections 2, 3 | Team |
| [ ] Early sketches or notes, photographed | Section 2a | Team |
| [ ] Test notes: who, what happened, what changed | Section 2b | Team |
| [x] Mockups (14 screens) | Section 2a | `design/screens/` |
| [x] Live prototype in the phone frame | Section 2a / 2b | outbid-eta.vercel.app/demo |
| [ ] Before/after screenshots of one change | Section 2b | Repo (I can generate these from git history) |
| [ ] Real numbers: past auction totals, families, followers | Sections 1, 4 | Team / school office |
| [x] Logo, colours, fonts | Everywhere | `design/brand/`, `app/globals.css` |

---

## 5. Build steps (after the content is in)

1. **Content lock.** Fill in section 3 above, then cut every screen to the word target. Read it aloud against the timer.
2. **Pitch shell.** `/pitch` route: full-screen screens, keyboard, clicker and swipe navigation, progress dots, the Outbid design system. One component per screen type: title, statement plus image, quote cards, "heard → changed → result" cards, insight cards, next steps.
3. **Presenter mode.** `P` toggles notes and timers; a per-section countdown turns amber at the rubric limit and red past it; a total 6:00 clock.
4. **Live prototype embed.** The phone-frame app inside screen 2a, opening on `/demo`, with a fallback screenshot if the network is down.
5. **Judge view.** `/pitch?read` renders all screens as one scrolling page with the speaker notes shown as captions.
6. **Offline and venue checks.** Cache the pitch so it works without Wi-Fi; test on the actual laptop and projector resolution; check contrast from 5 m away.
7. **Rehearsal pass.** Two timed run-throughs with the presenter timer. Cut anything that pushes a section past its rubric time.
8. **Deploy.** Push to the branch; Vercel publishes it at outbid-eta.vercel.app/pitch.

Content stays in one file (`content/pitch.ts`), separate from layout, so the team can edit words without touching code.

---

## 6. Decisions the team needs to make

1. **`/pitch` inside the Outbid site, or a separate site?** Recommended: `/pitch`, so the prototype is one tap away.
2. **Who presents which section?** Put names in the speaker notes.
3. **Have you run a user test with the prototype yet?** If not, schedule one before content lock. Section 2 is much stronger with it.
4. **Which 2–3 design-thinking moments** (section 2b) are the most true and interesting?
5. ~~Are the mockup numbers real?~~ Followers: **3,167** (confirmed). Students: **423** (confirmed; replaces "430 families").
6. **Photo consent:** can any photos with students in them be shown publicly?
7. **Pitch date and the device you'll present on**, so we can test on the real setup.

---

## 7. Collected content (answers from the team)

### Testing: who gave feedback
- Showed the prototype to **my cousin, my brother** (both younger students) and **my dad**; later talked it through with **my parents**.

### Feedback → what it changed

| # | Who | What they said | What we changed | Status |
|---|---|---|---|---|
| 1 | Dad, then parents | Bidding is straightforward, but people may bid to **support a kid**, not for the item. "We might not care about some items, or want to go to a certain restaurant, but we'd care about supporting the kid behind it." | Every item shows the student who secured it; new **"By student"** view; a filter for one student; a **"Support a student"** card on each item | **Built** (Nov 30) |
| 2 | Cousin and brother | Showing up at a business with a QR code feels doable, but owners need **more than "doing good"** to say yes | Business landing page lists what they get (posts with their logo, a views dashboard, one-scan redemption, reach, $0 cost) | Was already in the mockup; feedback **confirmed** it |
| 3 | Cousin and brother | Walking into a restaurant and asking feels **intimidating**: people around you are listening and it's easy to forget what to say. Students need to see **what's in it for them** | Ask card now has a 3-point **cheat sheet** and "tips for walking in"; the page the business lands on adds **"Why it matters"** (who asked, money goes straight to the charity) and **"How it works"** (the winner walks in as a new customer), so the page does the explaining | **Built** (Nov 30) |
| 4 | Cousin and brother | The student who asked would want to **know when the store actually donated** | Student gets an in-app **alert** the moment the business donates (and again when it's approved), a **badge** on the Me tab, and a **"My asks"** list showing each business and its status | **Built** (Nov 30) |
| 7 | Parents | Might not want any of a student's items, but would still support the kid | *Idea:* "Give to support Olivia": a direct donation to the charity credited to the student | **Next step** (scoring to be decided) |
| 5 | Team | Winners pay the charity **directly through Every.org**; Outbid never touches the money. The partner webhook closes the loop: payment confirmed → prize pass unlocked → business redeems | Core design (`BUILD_PLAN.md` §1, §9) | Designed; Phase 3 builds the live integration |
| 6 | Team | **Student privacy**: first name + last initial, or first name only | Join form already accepts either; nothing else about students is collected | Built |

### Section 1: Challenge and Context (team's words, Nov 30; draft statement pending approval)
- **Why Outbid exists:** Teenagers want to do fundraising, but getting started is hard. It takes a good idea for raising money, and it means handling money. The idea was to make fundraising easy: no handling money, any of millions of charities, and the whole community involved (the school, plus local businesses and the towns around it).
- **Draft challenge:** "Teenagers want to raise money for causes they care about, but getting started is hard. You need a good idea, you have to handle money, and it's tough to get people beyond your friends involved."
- **Draft HMW:** "How might we make it easy for students to run a fundraiser that brings in their whole community (school, families and local businesses) without anyone having to handle money?"
- **Who it affects:** everyone in the community. Students build leadership and confidence and direct money to causes they care about; businesses get visibility and customers; families and neighbors get a fun way to give; charities get the money directly. "A win across the board."
- **Charity:** the SF-Marin Food Bank is only the demo example. Students choose from 1M+ nonprofits through Every.org. *Caveat for questions:* the prototype's charity search uses a sample list; live Every.org search comes in Phase 3.

### Section 3: Key insights (team's words, Nov 30)

1. **People: people bid for the student, not the item.** We used to think people would bid because they wanted the items. We realized they bid to support the community and the students, more than for the item itself. That changed how we build: the product now centres on the kids behind each item (student on every item, browse by student).
2. **Leadership: the app's job is to give students a framework and confidence, not to do the pitch for them.** We thought businesses would just understand why to get involved, and that the hardest part would be building the app. The hardest part is getting teens to want to do charitable fundraising, and making walking into a business less intimidating. "It's not as easy as giving them a QR code and walking out the door." Students need to give a short pitch, and the website has to back it up. Working **in pairs** breaks down the intimidation; the materials in front of them (cheat sheet, landing page) help them pitch properly. *Suggested as the lead insight.*
3. **Systems: partner on the money instead of touching it.** We used to think fundraising meant handling money. We realized we could partner with Every.org so the money goes straight to the charity. Making that step seamless made it much easier for people to go out and raise money.

### Section 4: Impact and what comes next (team's words, Nov 30)
- **Already shifted:** verbal commitments from a number of local businesses to donate to the silent auction (exact count to confirm); students are very excited to take part.
- **Next step 1: field test.** Students go to a local business and test the real flow: the pitch, the QR scan, the business registering and donating an item.
- **Next step 2: go live with payments.** Wire up bidding so winners pay through Every.org (Phase 2 live bidding + Phase 3 Every.org in `BUILD_PLAN.md`). Wording: people bid in Outbid; the winner pays the charity directly on Every.org.
- **Later:** "support a student" donation (idea D); support for asking in pairs.

### Numbers
- **Branson: 423 students** (confirmed by the team). Shown to businesses as "423 Branson students".
- **@bransonschool Instagram: 3,167 followers** (confirmed by the team).
- Past fundraiser totals: **not known**, so leave them out of the pitch. Use enrollment and followers for scale. Shown to businesses as "3.2k school followers".

### Background worth mentioning
- The team has **prior experience with the Every.org platform** from a previous product, **Netty Miracles**. That's why paying the charity directly was a realistic choice, not a guess.
