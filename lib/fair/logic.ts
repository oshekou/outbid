/**
 * Rules for the fair app: people (name, role, votes, feedback) and the shared practice auction.
 * Pure functions, so they're easy to test and identical on server and client.
 */

import { z } from "zod";
import { FAIR_BUSINESSES, MAX_PICKS, PRACTICE_ITEM } from "@/content/fair";

export type FairRole = "student" | "teacher";
export type WouldUse = "yes" | "maybe" | "no";

export type Feedback = { rating: number; wouldUse: WouldUse; comment: string | null; at: string };

/** Everything one person did at the fair, keyed by their phone's random id. */
export type Person = {
  name: string;
  role: FairRole;
  joinedAt: string;
  picks: string[];
  suggestion: string | null;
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

export const voteInput = z.object({
  deviceId: deviceIdSchema,
  picks: z
    .array(z.string())
    .max(MAX_PICKS, `Pick up to ${MAX_PICKS}`)
    .refine((ids) => ids.every((id) => FAIR_BUSINESSES.some((b) => b.id === id)), "Unknown business")
    .refine((ids) => new Set(ids).size === ids.length, "Duplicate pick"),
  suggestion: z
    .string()
    .max(60, "Keep it under 60 characters")
    .nullish()
    .transform((s) => (s && clean(s) ? clean(s) : null))
    .refine((s) => !s || isClean(s), "Please suggest a real business"),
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
    : { name: input.name, role: input.role, joinedAt: now.toISOString(), picks: [], suggestion: null, votedAt: null, feedback: null };
  return { v: 2, people: { ...doc.people, [input.deviceId]: person } };
}

/** Record (or replace) this person's business picks. Needs at least one pick or a suggestion. */
export function applyVote(doc: PeopleDoc, input: z.output<typeof voteInput>, now = new Date()): PeopleDoc | Err {
  const cur = doc.people[input.deviceId];
  if (!cur) return NOT_JOINED;
  if (input.picks.length === 0 && !input.suggestion) return { error: "Pick at least one business, or suggest one" };
  const person: Person = { ...cur, picks: input.picks, suggestion: input.suggestion, votedAt: now.toISOString() };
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
  businesses: { id: string; name: string; kind: string; logo: string | null; votes: number; students: number; teachers: number }[];
  suggestions: { text: string; count: number }[];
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
  const businesses = FAIR_BUSINESSES.map((b) => {
    const mine = voted.filter((p) => p.picks.includes(b.id));
    return {
      ...b,
      votes: mine.length,
      students: mine.filter((p) => p.role === "student").length,
      teachers: mine.filter((p) => p.role === "teacher").length,
    };
  }).sort((a, b) => b.votes - a.votes || a.name.localeCompare(b.name));

  const counts = new Map<string, { text: string; count: number }>();
  for (const p of voted) {
    if (!p.suggestion) continue;
    const key = p.suggestion.toLowerCase().replace(/[^a-z0-9]/g, "");
    const cur = counts.get(key);
    counts.set(key, { text: cur?.text ?? p.suggestion, count: (cur?.count ?? 0) + 1 });
  }

  const top = topBid(bids);
  const state: FairState = {
    voters: {
      total: voted.length,
      students: voted.filter((p) => p.role === "student").length,
      teachers: voted.filter((p) => p.role === "teacher").length,
      joined: all.length,
    },
    businesses,
    suggestions: [...counts.values()].sort((a, b) => b.count - a.count).slice(0, 20),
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
  const nameOf = (id: string) => FAIR_BUSINESSES.find((b) => b.id === id)?.name ?? id;
  const head = ["Name", "Role", "Joined", "Business picks", "Suggested business", "Rating (1-5)", "Would use it", "Comment", "Practice bids", "Highest bid ($)"];
  const lines = rows.map((r) =>
    [
      r.name,
      r.role,
      r.joinedAt,
      r.picks.map(nameOf).join("; "),
      r.suggestion,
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
