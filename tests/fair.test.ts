import { describe, expect, it } from "vitest";
import { FAIR_BUSINESSES, PRACTICE_ITEM } from "@/content/fair";
import { applyBid, applyVote, bidInput, emptyBids, emptyVotes, nickname, summarize, voteInput, type BidsDoc, type VotesDoc } from "@/lib/fair/logic";

const A = "aaaaaaaaaaaaaaaaaaaa";
const B = "bbbbbbbbbbbbbbbbbbbb";
const [b1, b2] = FAIR_BUSINESSES;

const vote = (doc: VotesDoc, raw: unknown) => applyVote(doc, voteInput.parse(raw));
const bid = (doc: BidsDoc, raw: unknown, now?: Date) => applyBid(doc, bidInput.parse(raw), now);

describe("fair votes", () => {
  it("keeps one ballot per phone and tallies by role", () => {
    let doc = vote(emptyVotes(), { deviceId: A, role: "student", picks: [b1!.id, b2!.id] }) as VotesDoc;
    doc = vote(doc, { deviceId: B, role: "teacher", picks: [b1!.id] }) as VotesDoc;
    doc = vote(doc, { deviceId: A, role: "student", picks: [b2!.id] }) as VotesDoc; // A changes their mind
    const s = summarize(doc, emptyBids());
    expect(s.voters).toEqual({ total: 2, students: 1, teachers: 1 });
    expect(s.businesses.find((b) => b.id === b1!.id)!.votes).toBe(1);
    expect(s.businesses.find((b) => b.id === b2!.id)!.votes).toBe(1);
  });

  it("rejects unknown businesses, too many picks and empty ballots", () => {
    expect(voteInput.safeParse({ deviceId: A, role: "student", picks: ["nope"] }).success).toBe(false);
    expect(voteInput.safeParse({ deviceId: A, role: "student", picks: FAIR_BUSINESSES.map((b) => b.id).concat("x") }).success).toBe(false);
    expect(vote(emptyVotes(), { deviceId: A, role: "student", picks: [] })).toHaveProperty("error");
  });

  it("filters rude suggestions but allows real names that contain the letters", () => {
    expect(voteInput.safeParse({ deviceId: A, role: "student", picks: [], suggestion: "Bass Pro Shops" }).success).toBe(true);
    expect(voteInput.safeParse({ deviceId: A, role: "student", picks: [], suggestion: "Associated Grocers" }).success).toBe(true);
    expect(voteInput.safeParse({ deviceId: A, role: "student", picks: [], suggestion: "shit pizza" }).success).toBe(false);
  });

  it("groups duplicate suggestions", () => {
    let doc = vote(emptyVotes(), { deviceId: A, role: "student", picks: [], suggestion: "Mill Valley Pizza" }) as VotesDoc;
    doc = vote(doc, { deviceId: B, role: "student", picks: [], suggestion: "mill valley pizza!" }) as VotesDoc;
    expect(summarize(doc, emptyBids()).suggestions).toEqual([{ text: "Mill Valley Pizza", count: 2 }]);
  });
});

describe("fair practice auction", () => {
  const t0 = new Date("2026-12-10T10:00:00Z");
  const later = (s: number) => new Date(t0.getTime() + s * 1000);

  it("starts at the starting bid and needs the increment after that", () => {
    expect(bid(emptyBids(), { deviceId: A, role: "student", amountCents: PRACTICE_ITEM.startCents - 100 }, t0)).toHaveProperty("error");
    const d1 = bid(emptyBids(), { deviceId: A, role: "student", amountCents: PRACTICE_ITEM.startCents }, t0) as BidsDoc;
    expect(bid(d1, { deviceId: B, role: "teacher", amountCents: PRACTICE_ITEM.startCents }, later(5))).toHaveProperty("error");
    const d2 = bid(d1, { deviceId: B, role: "teacher", amountCents: PRACTICE_ITEM.startCents + PRACTICE_ITEM.incrementCents }, later(5)) as BidsDoc;
    const s = summarize(emptyVotes(), d2, A);
    expect(s.auction.top?.nickname).toBe(nickname(B));
    expect(s.me).toMatchObject({ leading: false, myTopCents: PRACTICE_ITEM.startCents });
    expect(s.auction.bidders).toBe(2);
  });

  it("slows down rapid repeat bids from the same phone and caps the amount", () => {
    const d1 = bid(emptyBids(), { deviceId: A, role: "student", amountCents: 2500 }, t0) as BidsDoc;
    expect(bid(d1, { deviceId: A, role: "student", amountCents: 3000 }, later(1))).toHaveProperty("error");
    expect(bid(d1, { deviceId: A, role: "student", amountCents: 3000 }, later(3))).not.toHaveProperty("error");
    expect(bid(d1, { deviceId: B, role: "student", amountCents: PRACTICE_ITEM.maxCents + 100 }, later(3))).toHaveProperty("error");
  });

  it("never exposes device ids", () => {
    const d1 = bid(emptyBids(), { deviceId: A, role: "student", amountCents: 2500 }, t0) as BidsDoc;
    expect(JSON.stringify(summarize(emptyVotes(), d1))).not.toContain(A);
  });

  it("gives each phone a stable, friendly nickname", () => {
    expect(nickname(A)).toBe(nickname(A));
    expect(nickname(A)).toMatch(/^[A-Z][a-z]+ [A-Z][a-z]+$/);
  });
});
