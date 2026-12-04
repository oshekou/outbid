/**
 * Rules for the fair app: votes and the shared practice auction.
 * Pure functions, so they're easy to test and identical on server and client.
 */

import { z } from "zod";
import { FAIR_BUSINESSES, MAX_PICKS, PRACTICE_ITEM } from "@/content/fair";

export type FairRole = "student" | "teacher";

export type Ballot = { role: FairRole; picks: string[]; suggestion: string | null; at: string };
export type VotesDoc = { v: 1; ballots: Record<string, Ballot> };

export type FairBid = { amountCents: number; nickname: string; role: FairRole; device: string; at: string };
export type BidsDoc = { v: 1; bids: FairBid[] };

export const emptyVotes = (): VotesDoc => ({ v: 1, ballots: {} });
export const emptyBids = (): BidsDoc => ({ v: 1, bids: [] });

/** Random per-phone id, made by the browser. Only used to keep one ballot per phone. */
export const deviceIdSchema = z.string().regex(/^[a-z0-9-]{16,64}$/i);
const roleSchema = z.enum(["student", "teacher"]);

// A short list of words we never want on the big screen. Suggestions are also hidden there by default.
const BLOCKED = /\b(fuck\w*|shit\w*|bitch\w*|ass|asshole|dick|cock|pussy|cunt|slut\w*|whore\w*|fag\w*|nigg\w*|retard\w*|porn\w*|sex|sexy|nazi\w*)\b/i;

export const voteInput = z.object({
  deviceId: deviceIdSchema,
  role: roleSchema,
  picks: z
    .array(z.string())
    .max(MAX_PICKS, `Pick up to ${MAX_PICKS}`)
    .refine((ids) => ids.every((id) => FAIR_BUSINESSES.some((b) => b.id === id)), "Unknown business")
    .refine((ids) => new Set(ids).size === ids.length, "Duplicate pick"),
  suggestion: z
    .string()
    .trim()
    .max(60, "Keep it under 60 characters")
    .nullish()
    .transform((s) => (s ? s.replace(/\s+/g, " ") : null))
    .refine((s) => !s || !BLOCKED.test(s), "Please suggest a real business"),
});

export const bidInput = z.object({
  deviceId: deviceIdSchema,
  role: roleSchema,
  amountCents: z.number().int().positive(),
});

/** Record (or replace) this phone's ballot. Needs at least one pick or a suggestion. */
export function applyVote(doc: VotesDoc, input: z.output<typeof voteInput>, now = new Date()): VotesDoc | { error: string } {
  if (input.picks.length === 0 && !input.suggestion) return { error: "Pick at least one business, or suggest one" };
  return {
    v: 1,
    ballots: {
      ...doc.ballots,
      [input.deviceId]: { role: input.role, picks: input.picks, suggestion: input.suggestion, at: now.toISOString() },
    },
  };
}

export function topBid(doc: BidsDoc): FairBid | null {
  return doc.bids.reduce<FairBid | null>((top, b) => (!top || b.amountCents > top.amountCents ? b : top), null);
}

export function minimumBid(doc: BidsDoc) {
  const top = topBid(doc);
  return top ? top.amountCents + PRACTICE_ITEM.incrementCents : PRACTICE_ITEM.startCents;
}

/** Place a practice bid. Same rules as the real app: at least the top bid plus the increment. */
export function applyBid(
  doc: BidsDoc,
  input: z.output<typeof bidInput>,
  now = new Date(),
): BidsDoc | { error: string } {
  const min = minimumBid(doc);
  const { amountCents } = input;
  if (amountCents < min) return { error: `Someone got there first. Bid at least $${min / 100}.` };
  if (amountCents > PRACTICE_ITEM.maxCents) return { error: `Practice bids top out at $${PRACTICE_ITEM.maxCents / 100}.` };
  if (amountCents % 100 !== 0) return { error: "Whole dollars only" };
  const last = [...doc.bids].reverse().find((b) => b.device === input.deviceId);
  if (last && now.getTime() - new Date(last.at).getTime() < 2000) return { error: "Easy! Wait a second between bids." };
  const bid: FairBid = {
    amountCents,
    nickname: nickname(input.deviceId),
    role: input.role,
    device: input.deviceId,
    at: now.toISOString(),
  };
  // Keep the file small: the last 300 bids are plenty for a practice round.
  return { v: 1, bids: [...doc.bids, bid].slice(-300) };
}

// ── Friendly, safe nicknames for the big screen ─────────────────────────

const ADJECTIVES = ["Lime", "Swift", "Bold", "Lucky", "Bright", "Clever", "Brave", "Sunny", "Turbo", "Cosmic", "Mighty", "Jolly", "Rapid", "Golden", "Silver", "Electric"];
const ANIMALS = ["Falcon", "Otter", "Panda", "Tiger", "Dolphin", "Koala", "Fox", "Owl", "Lynx", "Moose", "Bison", "Hawk", "Gecko", "Puffin", "Badger", "Orca"];

/** "Lime Falcon": the same phone always gets the same name. */
export function nickname(deviceId: string) {
  let h = 2166136261;
  for (const c of deviceId) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return `${ADJECTIVES[h % ADJECTIVES.length]} ${ANIMALS[(h >>> 8) % ANIMALS.length]}`;
}

// ── What phones and the big screen get back (no device ids, ever) ───────

export type FairState = {
  voters: { total: number; students: number; teachers: number };
  businesses: { id: string; name: string; kind: string; logo: string | null; votes: number; students: number; teachers: number }[];
  suggestions: { text: string; count: number }[];
  auction: {
    top: { amountCents: number; nickname: string; role: FairRole } | null;
    minimumCents: number;
    bidCount: number;
    bidders: number;
    recent: { amountCents: number; nickname: string; role: FairRole; at: string }[];
  };
  /** Only when the request names a device: that phone's own ballot and bidding status. */
  me?: { ballot: Ballot | null; nickname: string; leading: boolean; myTopCents: number | null };
};

export function summarize(votes: VotesDoc, bids: BidsDoc, deviceId?: string): FairState {
  const ballots = Object.values(votes.ballots);
  const businesses = FAIR_BUSINESSES.map((b) => {
    const mine = ballots.filter((x) => x.picks.includes(b.id));
    return {
      ...b,
      votes: mine.length,
      students: mine.filter((x) => x.role === "student").length,
      teachers: mine.filter((x) => x.role === "teacher").length,
    };
  }).sort((a, b) => b.votes - a.votes || a.name.localeCompare(b.name));

  const counts = new Map<string, { text: string; count: number }>();
  for (const x of ballots) {
    if (!x.suggestion) continue;
    const key = x.suggestion.toLowerCase().replace(/[^a-z0-9]/g, "");
    const cur = counts.get(key);
    counts.set(key, { text: cur?.text ?? x.suggestion, count: (cur?.count ?? 0) + 1 });
  }

  const top = topBid(bids);
  const state: FairState = {
    voters: {
      total: ballots.length,
      students: ballots.filter((x) => x.role === "student").length,
      teachers: ballots.filter((x) => x.role === "teacher").length,
    },
    businesses,
    suggestions: [...counts.values()].sort((a, b) => b.count - a.count).slice(0, 20),
    auction: {
      top: top ? { amountCents: top.amountCents, nickname: top.nickname, role: top.role } : null,
      minimumCents: minimumBid(bids),
      bidCount: bids.bids.length,
      bidders: new Set(bids.bids.map((b) => b.device)).size,
      recent: [...bids.bids]
        .reverse()
        .slice(0, 8)
        .map(({ amountCents, nickname, role, at }) => ({ amountCents, nickname, role, at })),
    },
  };
  if (deviceId) {
    const mine = bids.bids.filter((b) => b.device === deviceId);
    state.me = {
      ballot: votes.ballots[deviceId] ?? null,
      nickname: nickname(deviceId),
      leading: !!top && top.device === deviceId,
      myTopCents: mine.length ? Math.max(...mine.map((b) => b.amountCents)) : null,
    };
  }
  return state;
}
