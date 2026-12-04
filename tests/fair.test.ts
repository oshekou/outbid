import { describe, expect, it } from "vitest";
import { FAIR_IDEAS, PRACTICE_ITEM } from "@/content/fair";
import {
  applyBid,
  applyFeedback,
  applyJoin,
  applyVote,
  bidInput,
  businessKey,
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
const [i1, i2] = FAIR_IDEAS;
const n1 = i1!.name;
const n2 = i2!.name;
const count = (s: ReturnType<typeof summarize>, name: string) => s.businesses.find((b) => b.key === businessKey(name))?.votes ?? 0;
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
    expect(vote(emptyPeople(), { deviceId: A, picks: [n1] })).toHaveProperty("error");
    let doc = vote(twoPeople(), { deviceId: A, picks: [n1, n2] }) as PeopleDoc;
    doc = vote(doc, { deviceId: B, picks: [n1] }) as PeopleDoc;
    doc = vote(doc, { deviceId: A, picks: [n2] }) as PeopleDoc; // A changes their mind
    const s = summarize(doc, emptyBids());
    expect(s.voters).toEqual({ total: 2, students: 1, teachers: 1, joined: 2 });
    expect(count(s, n1)).toBe(1);
    expect(count(s, n2)).toBe(1);
  });

  it("counts typed-in businesses, however they're spelled", () => {
    let doc = vote(twoPeople(), { deviceId: A, picks: ["Mill Valley Pizza", "equator coffees"] }) as PeopleDoc;
    doc = vote(doc, { deviceId: B, picks: ["  mill valley pizza "] }) as PeopleDoc;
    const s = summarize(doc, emptyBids());
    const mvp = s.businesses.find((b) => b.key === businessKey("Mill Valley Pizza"))!;
    expect(mvp).toMatchObject({ name: "Mill Valley Pizza", votes: 2, students: 1, teachers: 1, idea: false });
    // A typed idea snaps to the idea's exact name
    expect(doc.people[A]!.picks).toContain("Equator Coffees");
    expect(s.businesses[0]!.name).toBe("Mill Valley Pizza");
  });

  it("rejects empty, duplicate, too many and rude picks; allows real names with rude letters inside", () => {
    expect(voteInput.safeParse({ deviceId: A, picks: [] }).success).toBe(false);
    expect(voteInput.safeParse({ deviceId: A, picks: ["Gravity Vault", "gravity vault"] }).success).toBe(false);
    expect(voteInput.safeParse({ deviceId: A, picks: ["A1", "B2", "C3", "D4"] }).success).toBe(false);
    expect(voteInput.safeParse({ deviceId: A, picks: ["shit pizza"] }).success).toBe(false);
    expect(voteInput.safeParse({ deviceId: A, picks: ["Bass Pro Shops", "Associated Grocers"] }).success).toBe(true);
  });
});

describe("fair feedback and responses", () => {
  it("stores feedback by person and exports it by name", () => {
    let doc = vote(twoPeople(), { deviceId: A, picks: ["=HYPERLINK(1)", n1] }) as PeopleDoc;
    doc = applyFeedback(doc, feedbackInput.parse({ deviceId: A, rating: 5, wouldUse: "yes", comment: "So fun" })) as PeopleDoc;
    const bids = bid(emptyBids(), doc, { deviceId: A, amountCents: PRACTICE_ITEM.startCents }, t0) as BidsDoc;
    const rows = responses(doc, bids);
    const lb = rows.find((r) => r.name === "Lightning Bolt")!;
    expect(lb).toMatchObject({ role: "student", bids: 1, topBidCents: PRACTICE_ITEM.startCents, feedback: { rating: 5, wouldUse: "yes", comment: "So fun" } });
    const csv = responsesCsv(rows);
    expect(csv.split("\n")[0]).toContain('"Name"');
    expect(csv).toContain('"Lightning Bolt"');
    expect(csv).toContain(n1);
    expect(csv).toContain(`"'=HYPERLINK(1); ${n1}"`); // spreadsheet formulas are neutralised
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
    const d1 = bid(emptyBids(), people, { deviceId: A, amountCents: PRACTICE_ITEM.startCents }, t0) as BidsDoc;
    expect(bid(d1, people, { deviceId: A, amountCents: PRACTICE_ITEM.startCents + PRACTICE_ITEM.incrementCents }, later(1))).toHaveProperty("error");
    expect(bid(d1, people, { deviceId: A, amountCents: PRACTICE_ITEM.startCents + PRACTICE_ITEM.incrementCents }, later(3))).not.toHaveProperty("error");
    expect(bid(d1, people, { deviceId: B, amountCents: PRACTICE_ITEM.maxCents + 100 }, later(3))).toHaveProperty("error");
  });

  it("never exposes device ids in public state", () => {
    const people = twoPeople();
    const d1 = bid(emptyBids(), people, { deviceId: A, amountCents: PRACTICE_ITEM.startCents }, t0) as BidsDoc;
    const json = JSON.stringify(summarize(vote(people, { deviceId: A, picks: [n1] }) as PeopleDoc, d1));
    expect(json).not.toContain(A);
    expect(json).not.toContain(B);
  });
});
