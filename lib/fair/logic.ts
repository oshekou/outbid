/**
 * Rules for the fair app: people (name, role, votes, feedback) and the shared practice auction.
 * Pure functions, so they're easy to test and identical on server and client.
 */

import { z } from "zod";
import { FAIR_IDEAS, MAX_PICKS, PRACTICE_ITEM } from "@/content/fair";

export type FairRole = "student" | "teacher";
export type WouldUse = "yes" | "maybe" | "no";

export type Feedback = { rating: number; wouldUse: WouldUse; comment: string | null; at: string };

/** Everything one person did at the fair, keyed by their phone's random id. */
export type Person = {
  name: string;
  role: FairRole;
  joinedAt: string;
  /** Business names as typed (or tapped from the ideas), up to MAX_PICKS. */
  picks: string[];
  votedAt: string | null;
  feedback: Feedback | null;
};
export type PeopleDoc = { v: 2; people: Record<string, Person> };

export type FairBid = { amountCents: number; name: string; role: FairRole; device: string; at: string };
export type BidsDoc = { v: 1; bids: FairBid[] };

export const emptyPeople = (): PeopleDoc => ({ v: 2, people: {} });
export const emptyBids = (): BidsDoc => ({ v: 1, bids: [] });

/** Random per-phone id, made by the browser. Keeps one record per phone. */
export const deviceIdSchema = z.string().regex(/^[a-z0-9-]{16,64}$/i);
const roleSchema = z.enum(["student", "teacher"]);

// Words we never want on the big screen (whole words only, so "Bass Pro" or "Associates" are fine).
const BLOCKED = /\b(fuck\w*|shit\w*|bitch\w*|ass|asshole|dick|cock|pussy|cunt|slut\w*|whore\w*|fag\w*|nigg\w*|retard\w*|porn\w*|sex|sexy|nazi\w*)\b/i;
export const isClean = (s: string) => !BLOCKED.test(s);

const clean = (s: string) => s.trim().replace(/\s+/g, " ");

export const nameSchema = z
  .string()
  .transform(clean)
  .pipe(
    z
      .string()
      .min(1, "Type a name, initials or a nickname")
      .max(30, "Keep it under 30 characters")
      .refine(isClean, "Try a different name"),
  );

export const joinInput = z.object({ deviceId: deviceIdSchema, name: nameSchema, role: roleSchema });

/**
 * "Gravity Vault", "gravity vault!" and "The Gravity Vault" all count as the same business.
 * Used to group votes; the name people see is the idea's name or the first spelling typed.
 */
export function businessKey(name: string) {
  return name
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/^the /, "")
    .replace(/ /g, "");
}

const businessName = z
  .string()
  .transform(clean)
  .pipe(
    z
      .string()
      .min(2, "Type a business name")
      .max(40, "Keep business names under 40 characters")
      .refine(isClean, "Please name a real business")
      .refine((s) => businessKey(s).length >= 2, "Type a business name"),
  );

export const voteInput = z.object({
  deviceId: deviceIdSchema,
  picks: z
    .array(businessName)
    .min(1, "Add at least one business")
    .max(MAX_PICKS, `Pick up to ${MAX_PICKS}`)
    .refine((names) => new Set(names.map(businessKey)).size === names.length, "You added the same business twice"),
});

export const feedbackInput = z.object({
  deviceId: deviceIdSchema,
  rating: z.number().int().min(1).max(5),
  wouldUse: z.enum(["yes", "maybe", "no"]),
  comment: z
    .string()
    .max(500, "Keep it under 500 characters")
    .nullish()
    .transform((s) => (s && s.trim() ? s.trim() : null)),
});

export const bidInput = z.object({ deviceId: deviceIdSchema, amountCents: z.number().int().positive() });

type Err = { error: string };
const NOT_JOINED: Err = { error: "Start from the first screen and add your name" };

/** Add someone, or update their name and role if they come back. Keeps their votes and feedback. */
export function applyJoin(doc: PeopleDoc, input: z.output<typeof joinInput>, now = new Date()): PeopleDoc {
  const cur = doc.people[input.deviceId];
  const person: Person = cur
    ? { ...cur, name: input.name, role: input.role }
    : { name: input.name, role: input.role, joinedAt: now.toISOString(), picks: [], votedAt: null, feedback: null };
  return { v: 2, people: { ...doc.people, [input.deviceId]: person } };
}

/** Record (or replace) this person's business picks. A tapped idea is stored with its exact name. */
export function applyVote(doc: PeopleDoc, input: z.output<typeof voteInput>, now = new Date()): PeopleDoc | Err {
  const cur = doc.people[input.deviceId];
  if (!cur) return NOT_JOINED;
  const picks = input.picks.map((n) => FAIR_IDEAS.find((i) => businessKey(i.name) === businessKey(n))?.name ?? n);
  const person: Person = { ...cur, picks, votedAt: now.toISOString() };
  return { v: 2, people: { ...doc.people, [input.deviceId]: person } };
}

export function applyFeedback(doc: PeopleDoc, input: z.output<typeof feedbackInput>, now = new Date()): PeopleDoc | Err {
  const cur = doc.people[input.deviceId];
  if (!cur) return NOT_JOINED;
  const person: Person = {
    ...cur,
    feedback: { rating: input.rating, wouldUse: input.wouldUse, comment: input.comment, at: now.toISOString() },
  };
  return { v: 2, people: { ...doc.people, [input.deviceId]: person } };
}

export function topBid(doc: BidsDoc): FairBid | null {
  return doc.bids.reduce<FairBid | null>((top, b) => (!top || b.amountCents > top.amountCents ? b : top), null);
}

export function minimumBid(doc: BidsDoc) {
  const top = topBid(doc);
  return top ? top.amountCents + PRACTICE_ITEM.incrementCents : PRACTICE_ITEM.startCents;
}

/** Place a practice bid. Same rules as the real app: at least the top bid plus the increment. */
export function applyBid(doc: BidsDoc, input: z.output<typeof bidInput>, person: Person | undefined, now = new Date()): BidsDoc | Err {
  if (!person) return NOT_JOINED;
  const min = minimumBid(doc);
  const { amountCents } = input;
  if (amountCents < min) return { error: `Someone got there first. Bid at least $${min / 100}.` };
  if (amountCents > PRACTICE_ITEM.maxCents) return { error: `Practice bids top out at $${PRACTICE_ITEM.maxCents / 100}.` };
  if (amountCents % 100 !== 0) return { error: "Whole dollars only" };
  const last = [...doc.bids].reverse().find((b) => b.device === input.deviceId);
  if (last && now.getTime() - new Date(last.at).getTime() < 2000) return { error: "Easy! Wait a second between bids." };
  const bid: FairBid = { amountCents, name: person.name, role: person.role, device: input.deviceId, at: now.toISOString() };
  // Keep the file small: the last 300 bids are plenty for a practice round.
  return { v: 1, bids: [...doc.bids, bid].slice(-300) };
}

// ── What phones and the big screen get back (no device ids, ever) ───────

export type FairState = {
  voters: { total: number; students: number; teachers: number; joined: number };
  /** Every business anyone picked, most votes first. Ideas nobody picked come last with 0. */
  businesses: { key: string; name: string; kind: string | null; logo: string | null; idea: boolean; votes: number; students: number; teachers: number }[];
  auction: {
    top: { amountCents: number; name: string; role: FairRole } | null;
    minimumCents: number;
    bidCount: number;
    bidders: number;
    recent: { amountCents: number; name: string; role: FairRole; at: string }[];
  };
  /** Only when the request names a device: that phone's own record and bidding status. */
  me?: { person: Person | null; leading: boolean; myTopCents: number | null };
};

export function summarize(people: PeopleDoc, bids: BidsDoc, deviceId?: string): FairState {
  const all = Object.values(people.people);
  const voted = all.filter((p) => p.votedAt);
  const tally = new Map<string, FairState["businesses"][number]>();
  for (const idea of FAIR_IDEAS) {
    tally.set(businessKey(idea.name), { key: businessKey(idea.name), name: idea.name, kind: idea.kind, logo: idea.logo, idea: true, votes: 0, students: 0, teachers: 0 });
  }
  // For typed-in businesses, show the most common spelling (ties go to the better-capitalized one).
  const spellings = new Map<string, Map<string, number>>();
  for (const p of voted) {
    for (const pick of p.picks) {
      const key = businessKey(pick);
      const row = tally.get(key) ?? { key, name: pick, kind: null, logo: null, idea: false, votes: 0, students: 0, teachers: 0 };
      row.votes += 1;
      if (p.role === "student") row.students += 1;
      else row.teachers += 1;
      tally.set(key, row);
      if (!row.idea) {
        const forKey = spellings.get(key) ?? new Map<string, number>();
        forKey.set(pick, (forKey.get(pick) ?? 0) + 1);
        spellings.set(key, forKey);
      }
    }
  }
  const capitals = (t: string) => (t.match(/\b[A-Z]/g) ?? []).length;
  for (const [key, forKey] of spellings) {
    const best = [...forKey.entries()].sort((x, y) => y[1] - x[1] || capitals(y[0]) - capitals(x[0]) || x[0].length - y[0].length)[0]!;
    tally.get(key)!.name = best[0];
  }
  const businesses = [...tally.values()].sort((a, b) => b.votes - a.votes || Number(b.idea) - Number(a.idea) || a.name.localeCompare(b.name));

  const top = topBid(bids);
  const state: FairState = {
    voters: {
      total: voted.length,
      students: voted.filter((p) => p.role === "student").length,
      teachers: voted.filter((p) => p.role === "teacher").length,
      joined: all.length,
    },
    businesses,
    auction: {
      top: top ? { amountCents: top.amountCents, name: top.name, role: top.role } : null,
      minimumCents: minimumBid(bids),
      bidCount: bids.bids.length,
      bidders: new Set(bids.bids.map((b) => b.device)).size,
      recent: [...bids.bids]
        .reverse()
        .slice(0, 8)
        .map(({ amountCents, name, role, at }) => ({ amountCents, name, role, at })),
    },
  };
  if (deviceId) {
    const mine = bids.bids.filter((b) => b.device === deviceId);
    state.me = {
      person: people.people[deviceId] ?? null,
      leading: !!top && top.device === deviceId,
      myTopCents: mine.length ? Math.max(...mine.map((b) => b.amountCents)) : null,
    };
  }
  return state;
}

// ── Responses, for the organizer only (behind the host passcode) ─────────

export type Response = Person & { bids: number; topBidCents: number | null };

/** One row per person, newest first, with their practice-bid summary. */
export function responses(people: PeopleDoc, bids: BidsDoc): Response[] {
  return Object.entries(people.people)
    .map(([device, p]) => {
      const mine = bids.bids.filter((b) => b.device === device);
      return { ...p, bids: mine.length, topBidCents: mine.length ? Math.max(...mine.map((b) => b.amountCents)) : null };
    })
    .sort((a, b) => b.joinedAt.localeCompare(a.joinedAt));
}

const csvCell = (v: unknown) => {
  const s = v == null ? "" : String(v);
  // Quote everything; neutralise spreadsheet formulas.
  return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};

export function responsesCsv(rows: Response[]) {
  const head = ["Name", "Role", "Joined", "Business picks", "Rating (1-5)", "Would use it", "Comment", "Practice bids", "Highest bid ($)"];
  const lines = rows.map((r) =>
    [
      r.name,
      r.role,
      r.joinedAt,
      r.picks.join("; "),
      r.feedback?.rating,
      r.feedback?.wouldUse,
      r.feedback?.comment,
      r.bids,
      r.topBidCents == null ? "" : r.topBidCents / 100,
    ]
      .map(csvCell)
      .join(","),
  );
  return [head.map(csvCell).join(","), ...lines].join("\n");
}
