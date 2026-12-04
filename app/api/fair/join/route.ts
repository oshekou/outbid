import { bad, body, stateFor } from "@/lib/fair/api";
import { applyJoin, emptyPeople, joinInput, type PeopleDoc } from "@/lib/fair/logic";
import { fairPath, updateDoc } from "@/lib/fair/store";

/** Save the name (anything they like) and student/teacher for this phone. */
export async function POST(request: Request) {
  const parsed = joinInput.safeParse(await body(request));
  if (!parsed.success) return bad(parsed.error.issues[0]?.message ?? "Check your name");
  const result = await updateDoc<PeopleDoc>(fairPath("people"), emptyPeople, (doc) => applyJoin(doc, parsed.data));
  if ("error" in result) return bad(result.error, 409);
  return Response.json(await stateFor(parsed.data.deviceId, result.doc));
}
