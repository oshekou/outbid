import { bad, body, readPeople, stateFor } from "@/lib/fair/api";
import { applyBid, bidInput, emptyBids, type BidsDoc } from "@/lib/fair/logic";
import { fairPath, readDoc, updateDoc } from "@/lib/fair/store";

/** Place a practice bid on the shared fair item. No money is involved. */
export async function POST(request: Request) {
  const parsed = bidInput.safeParse(await body(request));
  if (!parsed.success) return bad("Invalid bid");
  const people = await readPeople();
  const person = people.people[parsed.data.deviceId];
  const result = await updateDoc<BidsDoc>(fairPath("bids"), emptyBids, (doc) => applyBid(doc, parsed.data, person));
  if ("error" in result) {
    const bids = await readDoc<BidsDoc>(fairPath("bids"), emptyBids);
    return Response.json({ error: result.error, state: await stateFor(parsed.data.deviceId, people, bids) }, { status: 409 });
  }
  return Response.json(await stateFor(parsed.data.deviceId, people, result.doc));
}
