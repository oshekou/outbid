/**
 * Every word on the pitch deck (/pitch). Source: PITCH_BUILD_PLAN.md §4–§5 and the team's
 * answers (Appendix A). Don't add claims that aren't in the plan: no invented quotes or numbers.
 */

import { DEMO } from "@/lib/mock/seed";

const A = DEMO.auctionSlug;

/** Which rubric item a slide belongs to (drives the progress nav). */
export type RubricPart = "intro" | "challenge" | "design" | "insights" | "next";

export const RUBRIC_NAV: { part: Exclude<RubricPart, "intro">; label: string }[] = [
  { part: "challenge", label: "1 Challenge" },
  { part: "design", label: "2 Design" },
  { part: "insights", label: "3 Insights" },
  { part: "next", label: "4 Next" },
];

export type LiveScreen = {
  /** App route shown live in a phone (pitch preview data, viewing as Olivia). */
  src: string;
  /** Short label under the phone and the iframe title. */
  label: string;
};

/** "I heard → so I changed": one per screen that testing changed. */
export type Change = {
  who: string;
  heard: string;
  changed: string;
  screen: LiveScreen;
};

export const hero = {
  credit: "A Catalyst Scholars Project by Olivia Shekou",
  headline: "Silent auctions run by",
  highlight: "students.",
  sub: "Local businesses donate, students make them famous, charities get every dollar.",
};

export const challenge = {
  title: "The",
  highlight: "challenge.",
  statement:
    "Teenagers want to raise money for causes they care about, but getting started is hard. You need a good idea, you have to handle money, and it's tough to get people beyond your friends involved.",
  howMightWe:
    "make it easy for students to run a fundraiser that brings in their whole community (school, families and local businesses) without anyone having to handle money?",
  affects: [
    { who: "Students", what: "build leadership and confidence, and choose the cause they care about" },
    { who: "Local businesses", what: "get seen by the school community and gain new customers" },
    { who: "Families and neighbors", what: "a fun way to give that gets them something back" },
    { who: "Charities", what: "any of 1M+ nonprofits on Every.org, with the money going straight to them" },
  ],
  why: {
    students: "423",
    followers: "3,167",
    line: "a community ready to rally, if the hard parts get out of the way.",
  },
};

export const testing = {
  intro:
    "I built a clickable prototype and tested it with my younger cousin and brother (the students who'd do the asking), my dad and mom (the families who'd bid), and three local businesses: Focaccia Bakery, Flyte Racquet Club and Brad Gilbert Tennis Nation.",
  panel: [
    { who: "Cousin and brother", role: "Students who'd ask" },
    { who: "Dad and mom", role: "Families who'd bid" },
    { who: "Focaccia Bakery · Flyte Racquet Club · Brad Gilbert Tennis Nation", role: "Local businesses" },
  ],
};

/** Design thinking, part 1: bidding (the parents' feedback). Leads into Insight 1. */
export const bidding = {
  title: "How families",
  highlight: "bid.",
  changes: [
    {
      who: "Mom and dad",
      heard:
        "my parents said they might not want any particular item or restaurant, but they'd bid to support the kid behind it.",
      changed: "you can now browse by student.",
      screen: { src: `/a/${A}?view=students`, label: "Browse by student" },
    },
    {
      who: "Dad",
      heard: "my dad said bidding was straightforward, but people may want to support a kid more than win an item.",
      changed: "every item shows the student who secured it, their grade and their points.",
      screen: { src: `/a/${A}/items/${DEMO.bidItemId}`, label: "The student behind the item" },
    },
  ] satisfies Change[],
};

/** Design thinking, part 2: asking a business (the cousin's and brother's feedback). */
export const asking = {
  title: "How students",
  highlight: "ask.",
  changes: [
    {
      who: "Cousin and brother",
      heard:
        "my younger cousin and brother said walking into a restaurant to ask is intimidating: people are listening and it's easy to forget what to say.",
      changed: "a 3-point cheat sheet and tips on every ask card, and the app encourages going in pairs.",
      screen: { src: `/a/${A}/ask?tips=open`, label: "Ask card + tips" },
    },
    {
      who: "Cousin and brother",
      heard: "“doing good” alone won't convince a business owner.",
      changed:
        "the page the business lands on now explains why it matters and what they get, so the student doesn't have to say it all out loud.",
      screen: { src: `/give/${A}/${DEMO.studentSlug}`, label: "What the business sees" },
    },
    {
      who: "Cousin and brother",
      heard: "the student who asked would want to know the store actually followed through.",
      changed: "an alert the moment the business donates, and a \u201cMy asks\u201d list.",
      screen: { src: `/a/${A}/me`, label: "Student alerts" },
    },
  ] satisfies Change[],
};

export type Insight = {
  kind: string;
  headline: string;
  usedToThink: string;
  learned: string;
  quote?: string;
  changed: string;
  /** Slide (0-based) that shows this insight in the app, if any. */
  seeSlide?: number;
};

/** Insight 1 (people) leads, per the team (Nov 30). */
export const insights: Insight[] = [
  {
    kind: "People",
    headline: "People bid to support the student before their desire for the item.",
    usedToThink: "people would bid because they wanted the items.",
    learned: "they bid to support the community and the students, more than for the item itself.",
    changed: "the product to centre on the kids behind each item.",
    seeSlide: 2,
  },
  {
    kind: "Leadership",
    headline: "The app can't do the pitch for them. It has to build their confidence.",
    usedToThink: "the hardest part was building the app, and that businesses would just get why to join.",
    learned:
      "the hardest part is getting teens to want to fundraise, and to feel brave enough to walk into a store.",
    quote: "It's not as easy as giving them a QR code and walking out the door.",
    changed:
      "the app's job: give students a framework (a cheat sheet, a page that backs up their pitch, proof when it works), and encourage going in pairs.",
    seeSlide: 3,
  },
  {
    kind: "Systems",
    headline: "Remove the money, and more people can fundraise.",
    usedToThink: "fundraising meant handling money.",
    learned:
      "I could partner instead: Every.org sends the money straight to the charity. I'd already worked with Every.org on a previous product, Netty Miracles.",
    changed: "making that step seamless made it much easier for people to go out and raise money.",
  },
];

export const next = {
  title: "What comes",
  highlight: "next.",
  already: "3 local businesses have said yes to donating, and students are excited to take part.",
  steps: [
    {
      head: "Field test",
      when: "Over or just after the Christmas break",
      body: "Students visit a local business and test the real flow, from the pitch and QR scan to registering and donating an item.",
    },
    {
      head: "Go live with payments",
      body: "Connect bidding to real payments, so winners pay the charity through Every.org.",
    },
  ],
  questions: [
    "Will Every.org's automatic tax receipt work for an auction win, where the winner gets something back?",
    "How should I support students going in pairs, for example by sharing credit?",
    "Should families be able to give directly to support a student, without bidding on an item?",
  ],
  demoHref: "/demo",
};

/** Slide order. The rubric's slide counts: 1 · 1–2 · 1–2 · 1. */
export const SLIDES: { id: string; part: RubricPart; title: string }[] = [
  { id: "title", part: "intro", title: "Outbid" },
  { id: "challenge", part: "challenge", title: "The challenge" },
  { id: "bidding", part: "design", title: "Design: bidding" },
  { id: "asking", part: "design", title: "Design: asking" },
  { id: "insight-lead", part: "insights", title: "Insight 1" },
  { id: "insights-more", part: "insights", title: "Insights 2 and 3" },
  { id: "next", part: "next", title: "What comes next" },
  { id: "scan", part: "next", title: "Your turn: vote and bid" },
];
