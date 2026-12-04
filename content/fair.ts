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
 * Ideas people can tap: Marin businesses and the kind of experience they could donate.
 * People can also type any business; typed-in names count as votes just the same.
 * TODO(confirm): check each business before the fair and swap in the team's favourites.
 */
export const FAIR_IDEAS: FairIdea[] = [
  { name: "Equator Coffees", kind: "A month of coffee · Mill Valley", logo: null },
  { name: "Seaplane Adventures", kind: "Scenic seaplane flight · Mill Valley", logo: null },
  { name: "Flyte Racquet Club", kind: "Pickleball session, gear included", logo: null },
  { name: "Gravity Vault", kind: "Rock climbing day", logo: null },
  { name: "Peacock Gap Golf Club", kind: "Tee time for four · San Rafael", logo: null },
  { name: "Modern Sailing", kind: "Sail on the bay · Sausalito", logo: null },
  { name: "Sea Trek", kind: "Kayak or paddleboard tour · Sausalito", logo: null },
  { name: "Live Water Surf Shop", kind: "Surf lesson · Stinson Beach", logo: null },
  { name: "Five Brooks Ranch", kind: "Trail ride · Point Reyes", logo: null },
  { name: "Lark Theater", kind: "Private movie screening · Larkspur", logo: null },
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
