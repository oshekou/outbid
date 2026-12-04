import { bad, body, stateFor } from "@/lib/fair/api";
import { applyVote, emptyPeople, voteInput, type PeopleDoc } from "@/lib/fair/logic";
import { fairPath, updateDoc } from "@/lib/fair/store";

/** Save (or change) this person's business picks (typed names or tapped ideas). */
export async function POST(request: Request) {
  const parsed = voteInput.safeParse(await body(request));
  if (!parsed.success) return bad(parsed.error.issues[0]?.message ?? "Invalid vote");
  const result = await updateDoc<PeopleDoc>(fairPath("people"), emptyPeople, (doc) => applyVote(doc, parsed.data));
  if ("error" in result) return bad(result.error, 409);
  return Response.json(await stateFor(parsed.data.deviceId, result.doc));
}
