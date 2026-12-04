import { describe, expect, it } from "vitest";
import { FAIR_BUSINESSES, PRACTICE_ITEM } from "@/content/fair";
import {
  applyBid,
  applyFeedback,
  applyJoin,
  applyVote,
  bidInput,
  emptyBids,
  emptyPeople,
  feedbackInput,
  joinInput,
  responses,
  responsesCsv,
  summarize,
  voteInput,
  type BidsDoc,
  type PeopleDoc,
} from "@/lib/fair/logic";

const A = "aaaaaaaaaaaaaaaaaaaa";
const B = "bbbbbbbbbbbbbbbbbbbb";
const [b1, b2] = FAIR_BUSINESSES;
const t0 = new Date("2026-12-10T10:00:00Z");
const later = (s: number) => new Date(t0.getTime() + s * 1000);

const join = (doc: PeopleDoc, deviceId: string, name: string, role: "student" | "teacher") => applyJoin(doc, joinInput.parse({ deviceId, name, role }), t0);
const vote = (doc: PeopleDoc, raw: unknown) => applyVote(doc, voteInput.parse(raw));
const bid = (doc: BidsDoc, people: PeopleDoc, raw: { deviceId: string; amountCents: number }, now?: Date) =>
  applyBid(doc, bidInput.parse(raw), people.people[raw.deviceId], now);

function twoPeople() {
  return join(join(emptyPeople(), A, "  Lightning   Bolt ", "student"), B, "Ms. K", "teacher");
}

describe("fair people and votes", () => {
  it("accepts any name, tidies spaces, and keeps one record per phone", () => {
    let doc = twoPeople();
    expect(doc.people[A]!.name).toBe("Lightning Bolt");
    doc = join(doc, A, "LB", "student"); // renamed, same phone
    expect(Object.keys(doc.people)).toHaveLength(2);
    expect(doc.people[A]!.name).toBe("LB");
  });

  it("rejects empty or rude names", () => {
    expect(joinInput.safeParse({ deviceId: A, name: "   ", role: "student" }).success).toBe(false);
    expect(joinInput.safeParse({ deviceId: A, name: "shit head", role: "student" }).success).toBe(false);
    expect(joinInput.safeParse({ deviceId: A, name: "Cassie", role: "student" }).success).toBe(true);
  });

  it("needs a name before voting, then tallies by role", () => {
    expect(vote(emptyPeople(), { deviceId: A, picks: [b1!.id] })).toHaveProperty("error");
    let doc = vote(twoPeople(), { deviceId: A, picks: [b1!.id, b2!.id] }) as PeopleDoc;
    doc = vote(doc, { deviceId: B, picks: [b1!.id] }) as PeopleDoc;
    doc = vote(doc, { deviceId: A, picks: [b2!.id] }) as PeopleDoc; // A changes their mind
    const s = summarize(doc, emptyBids());
    expect(s.voters).toEqual({ total: 2, students: 1, teachers: 1, joined: 2 });
    expect(s.businesses.find((b) => b.id === b1!.id)!.votes).toBe(1);
    expect(s.businesses.find((b) => b.id === b2!.id)!.votes).toBe(1);
  });

  it("rejects unknown businesses and empty ballots; allows real names that contain rude letters", () => {
    expect(voteInput.safeParse({ deviceId: A, picks: ["nope"] }).success).toBe(false);
    expect(vote(twoPeople(), { deviceId: A, picks: [] })).toHaveProperty("error");
    expect(voteInput.safeParse({ deviceId: A, picks: [], suggestion: "Bass Pro Shops" }).success).toBe(true);
    expect(voteInput.safeParse({ deviceId: A, picks: [], suggestion: "Associated Grocers" }).success).toBe(true);
  });

  it("groups duplicate suggestions", () => {
    let doc = vote(twoPeople(), { deviceId: A, picks: [], suggestion: "Mill Valley Pizza" }) as PeopleDoc;
    doc = vote(doc, { deviceId: B, picks: [], suggestion: "mill valley pizza!" }) as PeopleDoc;
    expect(summarize(doc, emptyBids()).suggestions).toEqual([{ text: "Mill Valley Pizza", count: 2 }]);
  });
});

describe("fair feedback and responses", () => {
  it("stores feedback by person and exports it by name", () => {
    let doc = vote(twoPeople(), { deviceId: A, picks: [b1!.id], suggestion: "=HYPERLINK(1)" }) as PeopleDoc;
    doc = applyFeedback(doc, feedbackInput.parse({ deviceId: A, rating: 5, wouldUse: "yes", comment: "So fun" })) as PeopleDoc;
    const bids = bid(emptyBids(), doc, { deviceId: A, amountCents: PRACTICE_ITEM.startCents }, t0) as BidsDoc;
    const rows = responses(doc, bids);
    const lb = rows.find((r) => r.name === "Lightning Bolt")!;
    expect(lb).toMatchObject({ role: "student", bids: 1, topBidCents: PRACTICE_ITEM.startCents, feedback: { rating: 5, wouldUse: "yes", comment: "So fun" } });
    const csv = responsesCsv(rows);
    expect(csv.split("\n")[0]).toContain('"Name"');
    expect(csv).toContain('"Lightning Bolt"');
    expect(csv).toContain(`"${b1!.name}"`);
    expect(csv).toContain(`"'=HYPERLINK(1)"`); // spreadsheet formulas are neutralised
  });

  it("needs a name before feedback", () => {
    expect(applyFeedback(emptyPeople(), feedbackInput.parse({ deviceId: A, rating: 3, wouldUse: "maybe" }))).toHaveProperty("error");
  });
});

describe("fair practice auction", () => {
  it("needs a name, starts at the starting bid and needs the increment after that", () => {
    const people = twoPeople();
    expect(bid(emptyBids(), emptyPeople(), { deviceId: A, amountCents: PRACTICE_ITEM.startCents })).toHaveProperty("error");
    expect(bid(emptyBids(), people, { deviceId: A, amountCents: PRACTICE_ITEM.startCents - 100 }, t0)).toHaveProperty("error");
    const d1 = bid(emptyBids(), people, { deviceId: A, amountCents: PRACTICE_ITEM.startCents }, t0) as BidsDoc;
    expect(bid(d1, people, { deviceId: B, amountCents: PRACTICE_ITEM.startCents }, later(5))).toHaveProperty("error");
    const d2 = bid(d1, people, { deviceId: B, amountCents: PRACTICE_ITEM.startCents + PRACTICE_ITEM.incrementCents }, later(5)) as BidsDoc;
    const s = summarize(people, d2, A);
    expect(s.auction.top).toMatchObject({ name: "Ms. K", role: "teacher" });
    expect(s.me).toMatchObject({ leading: false, myTopCents: PRACTICE_ITEM.startCents });
    expect(s.auction.bidders).toBe(2);
  });

  it("slows down rapid repeat bids from the same phone and caps the amount", () => {
    const people = twoPeople();
    const d1 = bid(emptyBids(), people, { deviceId: A, amountCents: 2500 }, t0) as BidsDoc;
    expect(bid(d1, people, { deviceId: A, amountCents: 3000 }, later(1))).toHaveProperty("error");
    expect(bid(d1, people, { deviceId: A, amountCents: 3000 }, later(3))).not.toHaveProperty("error");
    expect(bid(d1, people, { deviceId: B, amountCents: PRACTICE_ITEM.maxCents + 100 }, later(3))).toHaveProperty("error");
  });

  it("never exposes device ids in public state", () => {
    const people = twoPeople();
    const d1 = bid(emptyBids(), people, { deviceId: A, amountCents: 2500 }, t0) as BidsDoc;
    const json = JSON.stringify(summarize(vote(people, { deviceId: A, picks: [b1!.id] }) as PeopleDoc, d1));
    expect(json).not.toContain(A);
    expect(json).not.toContain(B);
  });
});
