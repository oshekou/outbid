/**
 * Shared storage for the fair app (server only).
 *
 * Two small JSON files in the private Vercel Blob store "outbid-fair":
 *   <round>/votes.json and <round>/bids.json
 * Updates are read-modify-write with the file's ETag (`ifMatch`), retried on conflict,
 * so two phones voting or bidding at the same moment never overwrite each other.
 * Reads are cached for a few seconds per server instance, so many phones polling at
 * once cost only one storage read every few seconds.
 *
 * Without BLOB_READ_WRITE_TOKEN (local development) it keeps the files in memory.
 */

import { BlobError, BlobPreconditionFailedError, get, put } from "@vercel/blob";
import { FAIR_ROUND } from "@/content/fair";

const READ_CACHE_MS = 3000;
const MAX_TRIES = 8;

const blobEnabled = () => !!process.env.BLOB_READ_WRITE_TOKEN;
const memory = new Map<string, { text: string; etag: string }>();
const cache = new Map<string, { data: unknown; etag: string | null; at: number }>();

export const fairPath = (name: "people" | "bids") => `${FAIR_ROUND}/${name}.json`;

/** Fresh read straight from storage. Returns null etag when the file doesn't exist yet. */
async function readFresh<T>(path: string, empty: () => T, ifNoneMatch?: string | null): Promise<{ data: T | null; etag: string | null; notModified?: boolean }> {
  if (!blobEnabled()) {
    const hit = memory.get(path);
    return hit ? { data: JSON.parse(hit.text) as T, etag: hit.etag } : { data: empty(), etag: null };
  }
  const res = await get(path, { access: "private", useCache: false, ...(ifNoneMatch ? { ifNoneMatch } : {}) });
  if (!res) return { data: empty(), etag: null };
  if (res.statusCode === 304) return { data: null, etag: res.blob.etag, notModified: true };
  const text = await new Response(res.stream).text();
  return { data: JSON.parse(text) as T, etag: res.blob.etag };
}

async function write(path: string, data: unknown, etag: string | null): Promise<string> {
  const text = JSON.stringify(data);
  if (!blobEnabled()) {
    const cur = memory.get(path);
    if ((cur?.etag ?? null) !== etag) throw new BlobPreconditionFailedError();
    const next = `"m${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}"`;
    memory.set(path, { text, etag: next });
    return next;
  }
  const res = await put(path, text, {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
    ...(etag ? { ifMatch: etag } : { allowOverwrite: false }),
  });
  return res.etag;
}

/** Read a file, reusing a copy fetched in the last few seconds. */
export async function readDoc<T>(path: string, empty: () => T): Promise<T> {
  const hit = cache.get(path);
  if (hit && Date.now() - hit.at < READ_CACHE_MS) return hit.data as T;
  const fresh = await readFresh(path, empty, hit?.etag);
  if (fresh.notModified && hit) {
    hit.at = Date.now();
    return hit.data as T;
  }
  const data = (fresh.data ?? empty()) as T;
  cache.set(path, { data, etag: fresh.etag, at: Date.now() });
  return data;
}

/**
 * Apply a change. `change` returns the new document, or `{ error }` to refuse it
 * (for example a bid that's now too low). Retries when someone else wrote first.
 */
export async function updateDoc<T extends object>(
  path: string,
  empty: () => T,
  change: (doc: T) => T | { error: string },
): Promise<{ doc: T } | { error: string }> {
  for (let attempt = 0; attempt < MAX_TRIES; attempt++) {
    const { data, etag } = await readFresh(path, empty);
    const next = change((data ?? empty()) as T);
    if ("error" in next) return { error: next.error as string };
    try {
      const newEtag = await write(path, next, etag);
      cache.set(path, { data: next, etag: newEtag, at: Date.now() });
      return { doc: next };
    } catch (e) {
      // Someone else wrote (or created the file) between our read and write: try again.
      const conflict = e instanceof BlobPreconditionFailedError || (e instanceof BlobError && /exist/i.test(e.message));
      if (!conflict) throw e;
      await new Promise((r) => setTimeout(r, 40 + Math.random() * 120 * (attempt + 1)));
    }
  }
  return { error: "Lots of people are bidding right now. Try again in a moment." };
}
