import { bad, body, stateFor } from "@/lib/fair/api";
import { applyFeedback, emptyPeople, feedbackInput, type PeopleDoc } from "@/lib/fair/logic";
import { fairPath, updateDoc } from "@/lib/fair/store";

/** Save this person's rating, "would you use it" and comment. */
export async function POST(request: Request) {
  const parsed = feedbackInput.safeParse(await body(request));
  if (!parsed.success) return bad(parsed.error.issues[0]?.message ?? "Invalid feedback");
  const result = await updateDoc<PeopleDoc>(fairPath("people"), emptyPeople, (doc) => applyFeedback(doc, parsed.data));
  if ("error" in result) return bad(result.error, 409);
  return Response.json(await stateFor(parsed.data.deviceId, result.doc));
}
