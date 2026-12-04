/**
 * Content for the fair app (/fair) and its big screen (/fair/live).
 * Everything a person might want to change before the fair lives here.
 */

/**
 * Change this to start fresh: votes and bids are stored under this name, so a new
 * value means an empty vote and a new practice auction (old data stays in Blob storage).
 */
export const FAIR_ROUND = "fair-2026-12-test3";

/** The public address the fair QR codes point to (printed poster, slides). */
export const FAIR_PUBLIC_URL = "https://outbid-eta.vercel.app/fair";

/** Words on the pitch deck's last slide and the printed poster (kept in one place). */
export const SCAN_CALL = {
  eyebrow: "Your turn",
  title: "Which businesses should we",
  highlight: "ask?",
  bodyBefore: "Scan the code to vote on the local businesses we should ask to donate, then try a practice bid against everyone here. Everything we raise goes to",
  steps: ["Learn what Outbid is (20 seconds)", "Vote: who should we ask?", "Bid on a practice item. No real money"],
};

export const CHARITY = {
  name: "St. Jude Children's Research Hospital",
  short: "St. Jude",
  // From St. Jude's own description of its work.
  about:
    "St. Jude treats kids with cancer and other life-threatening diseases. Families never receive a bill from St. Jude for treatment, travel, housing or food.",
};

export type FairIdea = {
  name: string;
  /** Short description shown under the name. */
  kind: string;
  /** Path under /public, or null for a lettered tile. */
  logo: string | null;
};

/**
 * A few ideas people can tap (the team's list, Dec 4). The app encourages people to type
 * their own idea first; typed-in names count as votes just the same.
 */
export const FAIR_IDEAS: FairIdea[] = [
  { name: "iFLY", kind: "Indoor skydiving", logo: null },
  { name: "Seaplane Adventures", kind: "Fly in a seaplane over the bay", logo: null },
  { name: "Peacock Gap Golf Club", kind: "Tee time · San Rafael", logo: null },
  { name: "Flyte Racquet Club", kind: "Pickleball gear + a day pass", logo: null },
  { name: "Gravity Vault", kind: "Rock climbing", logo: null },
  { name: "Equator Coffees", kind: "A month of drinks", logo: null },
  { name: "Starbucks", kind: "A month of drinks", logo: null },
];

/** How many businesses each person can pick. */
export const MAX_PICKS = 3;

/** The pretend item everyone at the fair bids on together. No money changes hands. */
export const PRACTICE_ITEM = {
  title: "Starbucks for a month: a free drink every day",
  businessName: "Starbucks",
  logo: null as string | null,
  art: "coffee" as const,
  startCents: 2500,
  incrementCents: 500,
  maxCents: 100000,
};

/**
 * Where QR codes send people. Always the main address, so a deck opened from an older
 * deployment link never sends phones to an old copy of the app. Local testing keeps localhost.
 */
export function fairJoinUrl(origin: string) {
  if (!origin) return "";
  return /\/\/(localhost|127\.0\.0\.1)(:|$)/.test(origin) ? `${origin}/fair` : FAIR_PUBLIC_URL;
}
