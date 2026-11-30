import { DEMO } from "@/lib/mock/seed";
import type { Viewer } from "@/lib/session";

/**
 * The guided demo at /demo: the story, chapter by chapter, beside the live app screen it describes.
 * Copy lives here; what each step sets up before its screen loads (`setup`) is in DemoTour.tsx.
 */

const A = DEMO.auctionSlug;

export type TourSetup =
  /** Nothing to prepare. */
  | "none"
  /** A business Olivia asked has just donated (Olivia's "they donated" alert). */
  | "donation"
  /** Same, a moment after the screen loads, so the pop-up appears while you watch. */
  | "donation-live"
  /** Bidding closed, Jamie won the Gott's certificate, not paid yet: open the pass for it. */
  | "win"
  /** Jamie has paid: open Gott's Roadside's redeem screen with the pass code filled in. */
  | "redeem";

export type TourStep = {
  id: string;
  title: string;
  body: string[];
  /** What to tap on the live screen. */
  tryIt?: string;
  /** Who the screen is shown as, e.g. "Olivia S., student". */
  as: string;
  viewer: Partial<Viewer>;
  /** Bidding must be "open" (resets the demo if it was closed) or "closed"; "any" leaves it. */
  phase: "open" | "closed" | "any";
  /** The live screen. "win" and "redeem" setups work out their own. */
  src: string;
  setup?: TourSetup;
};

export type TourChapter = { id: string; title: string; short: string; steps: TourStep[] };

const OLIVIA: Partial<Viewer> = { role: "student", studentId: DEMO.studentId };
const JAMIE: Partial<Viewer> = { role: "bidder", bidderId: DEMO.bidderId };
const NOBODY: Partial<Viewer> = { role: null, studentId: null, bidderId: null, businessToken: null };

export const CHAPTERS: TourChapter[] = [
  {
    id: "why",
    title: "Why a silent auction?",
    short: "Why",
    steps: [
      {
        id: "everyone",
        title: "Everyone gets involved",
        body: [
          "Students ask, local businesses give, and families and neighbors bid. One event brings the whole community together around the school.",
          "Every prize shows the student who brought it in, so bidders know who they're supporting.",
        ],
        tryIt: "Scroll through the students and their prizes, then tap one.",
        as: "Olivia S., student",
        viewer: OLIVIA,
        phase: "open",
        src: `/a/${A}?view=students`,
      },
      {
        id: "uncapped",
        title: "No limit on what you can raise",
        body: [
          "A bake sale can only earn what a cookie costs. In an auction the price is whatever people will pay to support a student and a good cause.",
          "This $50 Gott's Roadside gift certificate has already been bid up past what it's worth, and bidding is still open.",
        ],
        tryIt: "Look at the bid history at the bottom.",
        as: "Jamie T., bidder",
        viewer: JAMIE,
        phase: "open",
        src: `/a/${A}/items/${DEMO.bidItemId}`,
      },
      {
        id: "easy",
        title: "Easy to organize and run",
        body: [
          "A teacher sets the auction up in a few minutes: pick the charity, set the dates, and every class gets its own team automatically.",
          "After that the app runs it: bids, outbid texts, winners, payments to the charity and prize pickup at the business.",
        ],
        tryIt: "Step through the setup, as Chris Mazzola would.",
        as: "Chris Mazzola, organizer",
        viewer: { role: "organizer" },
        phase: "open",
        src: "/setup",
      },
      {
        id: "skills",
        title: "Students learn real skills",
        body: [
          "Every student practices asking a business owner for support, following up, and working with a team toward a goal.",
          "They see their own results as they go, which turns a fundraiser into a lesson in fundraising and leadership.",
        ],
        as: "Olivia S., student",
        viewer: OLIVIA,
        phase: "open",
        src: `/a/${A}/me`,
      },
    ],
  },
  {
    id: "student",
    title: "Student setup",
    short: "Sign up",
    steps: [
      {
        id: "signup",
        title: "A student signs up",
        body: [
          "No email, no password and no app to download. Olivia opens the school's link and types a first name and last initial, which keeps students private.",
        ],
        tryIt: "Type a name.",
        as: "a new student",
        viewer: NOBODY,
        phase: "open",
        src: `/a/${A}/join`,
      },
      {
        id: "class",
        title: "Joins their class",
        body: [
          "Your class is your team. Classes are ranked on points per person, so a small grade can beat a big one, and the teachers have a team too.",
        ],
        tryIt: "Pick a class, then tap “Next: team up”.",
        as: "a new student",
        viewer: NOBODY,
        phase: "open",
        src: `/a/${A}/join?name=${encodeURIComponent("Olivia S.")}&class=seniors`,
      },
      {
        id: "team",
        title: "Joins a team: Girls Soccer",
        body: [
          "Students can team up with up to four friends, often a club or a sports team. Olivia joins Girls Soccer.",
          "A team asks businesses together, which makes walking in easier, and their points still count for their class.",
        ],
        tryIt: "Tap “Join squad”.",
        as: "a new student",
        viewer: NOBODY,
        phase: "open",
        src: `/a/${A}/join?step=team&squad=sq-soccer`,
      },
    ],
  },
  {
    id: "asks",
    title: "Teams secure donations",
    short: "Donations",
    steps: [
      {
        id: "ask-card",
        title: "Show the QR code and the pitch",
        body: [
          "When Olivia's team walks into a business, they show this card. The QR code opens a page made for the owner, so the students don't have to explain everything.",
          "The short pitch and the tips underneath help in the moment: go at a quiet time, ask for the owner, and a “not now” is fine.",
        ],
        tryIt: "Scroll down to the tips for walking in.",
        as: "Olivia S., student",
        viewer: OLIVIA,
        phase: "open",
        src: `/a/${A}/ask?tips=open`,
      },
      {
        id: "feedback",
        title: "The feedback loop",
        body: [
          "When a business scans the code and donates, Olivia hears straight away, and the donation shows up in “My asks” with its bids.",
          "Students told me in testing that they wanted to know their ask had worked. Now they see it.",
        ],
        tryIt: "Look at the “New” alert and “My asks”.",
        as: "Olivia S., student",
        viewer: OLIVIA,
        phase: "open",
        src: `/a/${A}/me`,
        setup: "donation",
      },
    ],
  },
  {
    id: "business",
    title: "The business",
    short: "Business",
    steps: [
      {
        id: "cause",
        title: "Supporting a good cause",
        body: [
          "The QR code opens this page: who's asking, which charity the money goes to, and why it matters.",
          "Donating a prize takes a couple of minutes, with no account to set up.",
        ],
        tryIt: "Read “Why it matters”, then tap the donate button.",
        as: "the business owner",
        viewer: NOBODY,
        phase: "open",
        src: `/give/${A}/${DEMO.studentSlug}`,
      },
      {
        id: "value",
        title: "Getting something back",
        body: [
          "Businesses get new customers and exposure. Their dashboard shows how many local families saw their prize and where it was posted.",
          "The winner then comes in to redeem the prize, often bringing friends.",
        ],
        tryIt: "Look at the views chart and “Where you appeared”.",
        as: "Brad Gilbert Tennis Nation",
        viewer: { role: "business", businessToken: DEMO.businessToken },
        phase: "open",
        src: `/b/${DEMO.businessToken}`,
      },
    ],
  },
  {
    id: "bidder",
    title: "The bidder",
    short: "Bidder",
    steps: [
      {
        id: "bid-signup",
        title: "Signing up to bid",
        body: [
          "Bidders sign up with a name, town and mobile number, confirmed with a texted code. That's how they hear when they're outbid or win.",
        ],
        tryIt: "Fill in the form and tap “Text me a code”.",
        as: "a new bidder",
        viewer: NOBODY,
        phase: "open",
        src: `/a/${A}/items/${DEMO.bidItemId}?signin=1`,
      },
      {
        id: "bid",
        title: "Bidding on an item",
        body: [
          "Jamie bids on the $50 Gott's Roadside gift certificate that Olivia secured. One tap on a bid amount does it.",
          "The page shows which student the prize supports, so people bid for the student as much as for the prize.",
        ],
        tryIt: "Scroll down and tap a bid amount.",
        as: "Jamie T., bidder",
        viewer: JAMIE,
        phase: "open",
        src: `/a/${A}/items/${DEMO.bidItemId}`,
      },
      {
        id: "win",
        title: "Winning your bid",
        body: [
          "When bidding closes, Jamie gets a text: you won. Jamie pays the charity directly on Every.org, so the school never handles the money.",
          "Next comes a prize pass to show at the business.",
        ],
        tryIt: "Tap “Pay” to get the prize pass.",
        as: "Jamie T., bidder",
        viewer: JAMIE,
        phase: "closed",
        src: `/a/${A}/me`,
        setup: "win",
      },
    ],
  },
  {
    id: "game",
    title: "Students compete",
    short: "Compete",
    steps: [
      {
        id: "leaderboard",
        title: "Leaderboards for grades and clubs",
        body: [
          "Students earn points for every prize they secure and every bid on it. Grades compete on points per person.",
          "Inside each grade, teams like Girls Soccer and individual students compete too.",
        ],
        tryIt: "Tap “My grade” to see the teams.",
        as: "Olivia S., student",
        viewer: OLIVIA,
        phase: "any",
        src: `/a/${A}/leaderboard`,
      },
      {
        id: "alerts",
        title: "A notification when a business donates",
        body: [
          "Watch the top of the screen. A business Olivia asked has just donated, and Olivia hears about it straight away.",
          "The same kind of notification arrives for every new bid on Olivia's prizes, so students can see it working.",
        ],
        as: "Olivia S., student",
        viewer: OLIVIA,
        phase: "any",
        src: `/a/${A}`,
        setup: "donation-live",
      },
      {
        id: "impact",
        title: "How much you raised, and who saw it",
        body: [
          "Olivia sees more than points: how much the prizes Olivia secured have raised for the cause, and how many people viewed them.",
        ],
        tryIt: "Look at “raised” and “viewed”.",
        as: "Olivia S., student",
        viewer: OLIVIA,
        phase: "any",
        src: `/a/${A}/me`,
      },
    ],
  },
  {
    id: "redeem",
    title: "Redeeming the prize",
    short: "Redeem",
    steps: [
      {
        id: "redeem",
        title: "The business redeems the winning bid",
        body: [
          "Jamie shows the prize pass at Gott's Roadside. Staff scan the QR code or type its 6-character code.",
          "The app checks that the prize is paid for and hasn't been used, then marks it redeemed.",
        ],
        tryIt: "Tap “Redeem”.",
        as: "Gott's Roadside",
        viewer: { role: "business", businessToken: DEMO.redeemBusinessToken },
        phase: "closed",
        src: `/b/${DEMO.redeemBusinessToken}/redeem`,
        setup: "redeem",
      },
    ],
  },
  {
    id: "raised",
    title: "Raised for the cause",
    short: "Raised",
    steps: [
      {
        id: "raised",
        title: "What we raised together",
        body: [
          "When it's over, everyone sees the result: the total for SF-Marin Food Bank, how much has already been paid, and what each class brought in.",
          "Students, families and local businesses, all working for the same cause.",
        ],
        as: "everyone",
        viewer: OLIVIA,
        phase: "closed",
        src: `/a/${A}/raised`,
      },
    ],
  },
];

/** Every step in order, with its chapter. */
export const TOUR = CHAPTERS.flatMap((c, ci) => c.steps.map((s, si) => ({ ...s, chapter: c, chapterIndex: ci, stepIndex: si })));
export type TourEntry = (typeof TOUR)[number];
