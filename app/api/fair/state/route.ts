import { connection } from "next/server";
import { deviceIdSchema, emptyBids, emptyVotes, summarize, type BidsDoc, type VotesDoc } from "@/lib/fair/logic";
import { fairPath, readDoc } from "@/lib/fair/store";

/** Current totals and the practice auction. `?device=` adds that phone's own status. */
export async function GET(request: Request) {
  await connection();
  const device = new URL(request.url).searchParams.get("device");
  const deviceId = device && deviceIdSchema.safeParse(device).success ? device : undefined;
  const [votes, bids] = await Promise.all([
    readDoc<VotesDoc>(fairPath("votes"), emptyVotes),
    readDoc<BidsDoc>(fairPath("bids"), emptyBids),
  ]);
  return Response.json(summarize(votes, bids, deviceId), { headers: { "Cache-Control": "no-store" } });
}
