import { beforeEach, describe, expect, it } from "vitest";
import {
  closeAuction,
  createSquad,
  listStudentAlerts,
  MAX_SQUAD_SIZE,
  DataError,
  getItem,
  joinAuction,
  listBids,
  placeBid,
  quickBids,
  getAuction,
  redeemPass,
  resetDB,
} from "@/lib/data";
import { DEMO } from "@/lib/mock/seed";

beforeEach(() => resetDB());

describe("placeBid", () => {
  it("accepts current + increment and returns the previous leader", async () => {
    const r = await placeBid(DEMO.bidItemId, DEMO.rivalBidderId, 7000);
    expect(r.previousLeaderId).toBe(DEMO.bidderId);
    expect(r.item.currentBidCents).toBe(7000);
    expect(r.item.bidCount).toBe(6);
    expect((await listBids(DEMO.bidItemId))[0]!.bidderName).toBe("Coach Daniels");
  });

  it("rejects a bid below current + increment", async () => {
    await expect(placeBid(DEMO.bidItemId, DEMO.rivalBidderId, 6500)).rejects.toMatchObject({ code: "bid_too_low" });
  });

  it("rejects a tie", async () => {
    await expect(placeBid(DEMO.bidItemId, DEMO.rivalBidderId, 6000)).rejects.toBeInstanceOf(DataError);
  });

  it("rejects bids after close", async () => {
    const a = (await getAuction("branson"))!;
    const after = new Date(new Date(a.closesAt).getTime() + 1000);
    await expect(placeBid(DEMO.bidItemId, DEMO.rivalBidderId, 20000, after)).rejects.toMatchObject({ code: "auction_closed" });
  });

  it("only one of two equal back-to-back bids wins", async () => {
    const results = await Promise.allSettled([
      placeBid(DEMO.bidItemId, "bdr-evan", 7000),
      placeBid(DEMO.bidItemId, "bdr-rosa", 7000),
    ]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
  });

  it("quick bids start at the minimum", async () => {
    const item = (await getItem(DEMO.bidItemId))!;
    const a = (await getAuction("branson"))!;
    expect(quickBids(item, a)).toEqual([7000, 8000, 9500]);
  });
});

describe("closing and redeeming", () => {
  it("creates pending wins for items with bids", async () => {
    const a = (await getAuction("branson"))!;
    const wins = await closeAuction(a.id);
    expect(wins.length).toBe(6); // six live items with bids; pending item and existing win excluded
    expect(wins.every((w) => w.paymentStatus === "pending")).toBe(true);
  });

  it("redeems a paid pass exactly `uses` times", async () => {
    await redeemPass(DEMO.passBusinessToken, DEMO.passToken);
    await expect(redeemPass(DEMO.passBusinessToken, DEMO.passToken)).rejects.toMatchObject({ code: "pass_used" });
  });

  it("refuses a pass from another business", async () => {
    await expect(redeemPass(DEMO.businessToken, DEMO.passToken)).rejects.toMatchObject({ code: "wrong_business" });
  });
});

describe("joinAuction", () => {
  it("normalises the name and makes a unique slug", async () => {
    const s = await joinAuction("auc-branson", { displayName: "olivia k", teamId: "team-juniors", squadId: null });
    expect(s.displayName).toBe("Olivia K.");
    expect(s.slug).toBe("olivia2");
  });

  it("rejects full last names", async () => {
    await expect(joinAuction("auc-branson", { displayName: "Olivia Smith", teamId: "team-juniors", squadId: null })).rejects.toThrow();
  });
});

describe("friend squads", () => {
  it("caps a squad at 5 people: you plus 4 friends", async () => {
    const a = (await getAuction(DEMO.auctionSlug))!;
    const sq = await createSquad("team-seniors", "The Fundraisers", "users", null);
    for (const name of ["Ana B.", "Ben C.", "Cy D.", "Di E.", "Ed F."]) {
      await joinAuction(a.id, { displayName: name, teamId: "team-seniors", squadId: sq.id });
    }
    await expect(joinAuction(a.id, { displayName: "Flo G.", teamId: "team-seniors", squadId: sq.id })).rejects.toMatchObject({
      code: "squad_full",
    });
    expect(MAX_SQUAD_SIZE).toBe(5);
  });
});

describe("student bid alerts", () => {
  it("tells the student who secured an item about each new bid", async () => {
    await placeBid(DEMO.bidItemId, DEMO.rivalBidderId, 7000);
    const alerts = await listStudentAlerts(DEMO.studentId);
    const bid = alerts.find((x) => x.kind === "student_bid");
    expect(bid).toMatchObject({ itemId: DEMO.bidItemId, amountCents: 7000, read: false, itemTitle: "Starbucks for a month" });
  });
});
