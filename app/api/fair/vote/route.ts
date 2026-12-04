import { applyVote, emptyBids, emptyVotes, summarize, voteInput, type BidsDoc, type VotesDoc } from "@/lib/fair/logic";
import { fairPath, readDoc, updateDoc } from "@/lib/fair/store";

/** Save (or change) this phone's ballot. */
export async function POST(request: Request) {
  const parsed = voteInput.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid vote" }, { status: 400 });
  const result = await updateDoc<VotesDoc>(fairPath("votes"), emptyVotes, (doc) => applyVote(doc, parsed.data));
  if ("error" in result) return Response.json({ error: result.error }, { status: 409 });
  const bids = await readDoc<BidsDoc>(fairPath("bids"), emptyBids);
  return Response.json(summarize(result.doc, bids, parsed.data.deviceId));
}
