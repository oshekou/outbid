import { connection } from "next/server";
import { hostKeyStatus, readBids, readPeople } from "@/lib/fair/api";
import { responses, responsesCsv } from "@/lib/fair/logic";
import { FAIR_ROUND } from "@/content/fair";

/**
 * Everyone's answers, for the organizer. Needs the passcode in the `x-host-key` header
 * (or `?key=` for the CSV download link). `?format=csv` downloads a spreadsheet.
 */
export async function GET(request: Request) {
  await connection();
  const url = new URL(request.url);
  const status = hostKeyStatus(request.headers.get("x-host-key") ?? url.searchParams.get("key"));
  if (status === "not-set") return Response.json({ error: "not-set" }, { status: 503 });
  if (status === "wrong") return Response.json({ error: "wrong-key" }, { status: 401 });
  const rows = responses(await readPeople(), await readBids());
  if (url.searchParams.get("format") === "csv") {
    return new Response(responsesCsv(rows), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="outbid-${FAIR_ROUND}-responses.csv"`,
        "Cache-Control": "no-store",
      },
    });
  }
  return Response.json({ round: FAIR_ROUND, rows }, { headers: { "Cache-Control": "no-store" } });
}
