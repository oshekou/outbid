"use client";

import { donateItem, getAuction, getItem, minimumNextBid, placeBid, resetDB } from "@/lib/data";
import { DEMO } from "@/lib/mock/seed";
import { setViewer } from "@/lib/session";

/**
 * Sets up the pitch deck's own copy of the demo (see storageNamespace in lib/data/store.ts):
 * a fresh seed, viewing as Olivia, a new donation and two new bids, so the live screens show
 * the student alerts. Runs only on /pitch; it never touches /demo's data.
 */
let pending: Promise<void> | null = null;

/** Runs once per page load (React's development double-mount would otherwise donate twice). */
export function preparePitchDemo() {
  pending ??= setUp();
  return pending;
}

async function setUp() {
  resetDB();
  setViewer({ role: "student", studentId: DEMO.studentId, bidderId: null, businessToken: null });
  const auction = await getAuction(DEMO.auctionSlug);
  if (!auction) return;
  await donateItem(auction.id, DEMO.studentId, {
    businessName: "Corte Madera Creamery",
    title: "Ice cream party for 6",
    retailValueCents: 6000,
    uses: 1,
    validDays: 90,
    description: "Six scoops, six toppings, one very happy table.",
    phone: "(415) 555-0150",
  });
  for (const bidder of [DEMO.rivalBidderId, DEMO.bidderId]) {
    const item = await getItem(DEMO.bidItemId);
    if (item) await placeBid(item.id, bidder, minimumNextBid(item, auction));
  }
}
