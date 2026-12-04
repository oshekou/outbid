/** Shared helpers for the /api/fair routes (server only). */

import { timingSafeEqual } from "node:crypto";
import { emptyBids, emptyPeople, summarize, type BidsDoc, type PeopleDoc } from "./logic";
import { fairPath, readDoc } from "./store";

export const readPeople = () => readDoc<PeopleDoc>(fairPath("people"), emptyPeople);
export const readBids = () => readDoc<BidsDoc>(fairPath("bids"), emptyBids);

export async function stateFor(deviceId?: string, people?: PeopleDoc, bids?: BidsDoc) {
  const [p, b] = await Promise.all([people ?? readPeople(), bids ?? readBids()]);
  return summarize(p, b, deviceId);
}

export const bad = (error: string, status = 400) => Response.json({ error }, { status });

export async function body(request: Request): Promise<unknown> {
  return request.json().catch(() => null);
}

/** The organizer's passcode for /fair/responses, set as FAIR_HOST_KEY in Vercel. */
export function hostKeyStatus(given: string | null): "ok" | "wrong" | "not-set" {
  const key = process.env.FAIR_HOST_KEY;
  if (!key) return "not-set";
  if (!given) return "wrong";
  const a = Buffer.from(given);
  const b = Buffer.from(key);
  return a.length === b.length && timingSafeEqual(a, b) ? "ok" : "wrong";
}
