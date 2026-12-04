/**
 * Content for the fair app (/fair) and its big screen (/fair/live).
 * Everything a person might want to change before the fair lives here.
 */

/**
 * Change this to start fresh: votes and bids are stored under this name, so a new
 * value means an empty vote and a new practice auction (old data stays in Blob storage).
 */
export const FAIR_ROUND = "fair-2026-12-test2";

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
 * Popular Marin spots shown as tap-to-add ideas. People can also type any business,
 * and typed-in names count as votes just the same.
 * TODO(confirm): check these are still open and add or swap any the team prefers.
 */
export const FAIR_IDEAS: FairIdea[] = [
  { name: "Sol Food", kind: "Puerto Rican food · San Rafael", logo: null },
  { name: "Equator Coffees", kind: "Coffee · Mill Valley", logo: null },
  { name: "Pizzeria Picco", kind: "Pizza and soft serve · Larkspur", logo: null },
  { name: "Joe's Taco Lounge", kind: "Tacos · Mill Valley", logo: null },
  { name: "Gott's Roadside", kind: "Burgers and shakes · Greenbrae", logo: "/businesses/gotts-roadside.png" },
  { name: "Book Passage", kind: "Bookstore · Corte Madera", logo: null },
  { name: "Lark Theater", kind: "Movie theater · Larkspur", logo: null },
  { name: "Brad Gilbert Tennis Nation", kind: "Tennis shop", logo: "/businesses/tennis-nation.png" },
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
