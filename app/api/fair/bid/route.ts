import { applyBid, bidInput, emptyBids, emptyVotes, summarize, type BidsDoc, type VotesDoc } from "@/lib/fair/logic";
import { fairPath, readDoc, updateDoc } from "@/lib/fair/store";

/** Place a practice bid on the shared fair item. No money is involved. */
export async function POST(request: Request) {
  const parsed = bidInput.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid bid" }, { status: 400 });
  const result = await updateDoc<BidsDoc>(fairPath("bids"), emptyBids, (doc) => applyBid(doc, parsed.data));
  const votes = await readDoc<VotesDoc>(fairPath("votes"), emptyVotes);
  if ("error" in result) {
    const bids = await readDoc<BidsDoc>(fairPath("bids"), emptyBids);
    return Response.json({ error: result.error, state: summarize(votes, bids, parsed.data.deviceId) }, { status: 409 });
  }
  return Response.json(summarize(votes, result.doc, parsed.data.deviceId));
}
