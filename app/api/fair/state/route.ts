import { connection } from "next/server";
import { stateFor } from "@/lib/fair/api";
import { deviceIdSchema } from "@/lib/fair/logic";

/** Current totals and the practice auction. `?device=` adds that phone's own record. */
export async function GET(request: Request) {
  await connection();
  const device = new URL(request.url).searchParams.get("device");
  const deviceId = device && deviceIdSchema.safeParse(device).success ? device : undefined;
  return Response.json(await stateFor(deviceId), { headers: { "Cache-Control": "no-store" } });
}
