/**
 * Content for the fair app (/fair) and its big screen (/fair/live).
 * Everything a person might want to change before the fair lives here.
 */

/**
 * Change this to start fresh: votes and bids are stored under this name, so a new
 * value means an empty vote and a new practice auction (old data stays in Blob storage).
 */
export const FAIR_ROUND = "fair-2026-12-test";

export const CHARITY = {
  name: "St. Jude Children's Research Hospital",
  short: "St. Jude",
  // From St. Jude's own description of its work.
  about:
    "St. Jude treats kids with cancer and other life-threatening diseases. Families never receive a bill from St. Jude for treatment, travel, housing or food.",
};

export type FairBusiness = {
  id: string;
  name: string;
  /** Short description shown under the name. */
  kind: string;
  /** Path under /public, or null for a lettered tile. */
  logo: string | null;
};

/**
 * Businesses people can vote on.
 * TODO(confirm): replace with the list the team sends. Ids must stay stable once voting starts.
 */
export const FAIR_BUSINESSES: FairBusiness[] = [
  { id: "gotts-roadside", name: "Gott's Roadside", kind: "Burgers and shakes", logo: "/businesses/gotts-roadside.png" },
  { id: "tennis-nation", name: "Brad Gilbert Tennis Nation", kind: "Tennis shop", logo: "/businesses/tennis-nation.png" },
  { id: "focaccia-bakery", name: "Focaccia Bakery", kind: "Bakery", logo: null },
  { id: "flyte-racquet-club", name: "Flyte Racquet Club", kind: "Racquet club", logo: null },
];

/** How many businesses each person can pick. */
export const MAX_PICKS = 3;

/** The pretend item everyone at the fair bids on together. No money changes hands. */
export const PRACTICE_ITEM = {
  title: "$50 gift certificate",
  businessId: "gotts-roadside",
  businessName: "Gott's Roadside",
  logo: "/businesses/gotts-roadside.png",
  startCents: 2500,
  incrementCents: 500,
  maxCents: 100000,
};
