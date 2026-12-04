"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, Lock, RefreshCw, Search, Star } from "lucide-react";
import { Card, GradientHeader, Headline, HeaderSubtitle, PageBody, PageShell, PrimaryButton, SecondaryButton, TextField } from "@/components/ui";
import { FAIR_BUSINESSES } from "@/content/fair";
import type { Response } from "@/lib/fair/logic";
import { timeAgo } from "@/lib/format";

const KEY = "outbid:fair-host-key";
const bizName = (id: string) => FAIR_BUSINESSES.find((b) => b.id === id)?.name ?? id;
const dollars = (c: number) => `$${(c / 100).toLocaleString("en-US")}`;

type Load = { status: "idle" | "loading" | "ok" | "wrong-key" | "not-set" | "error"; rows: Response[]; round?: string };

/** Organizer-only list of everyone's answers, searchable by name, with a CSV download. */
export function FairResponses() {
  const [key, setKey] = useState("");
  const [load, setLoad] = useState<Load>({ status: "idle", rows: [] });
  const [q, setQ] = useState("");

  async function fetchRows(k: string) {
    setLoad((l) => ({ ...l, status: "loading" }));
    try {
      const res = await fetch("/api/fair/responses", { headers: { "x-host-key": k }, cache: "no-store" });
      const body = await res.json();
      if (res.ok) {
        try {
          sessionStorage.setItem(KEY, k);
        } catch {
          /* ignore */
        }
        setLoad({ status: "ok", rows: body.rows, round: body.round });
      } else setLoad({ status: body.error === "not-set" ? "not-set" : body.error === "wrong-key" ? "wrong-key" : "error", rows: [] });
    } catch {
      setLoad({ status: "error", rows: [] });
    }
  }

  // Reopen without retyping the passcode in the same tab.
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = sessionStorage.getItem(KEY);
    } catch {
      /* ignore */
    }
    if (!saved) return;
    const t = setTimeout(() => {
      setKey(saved!);
      fetchRows(saved!);
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return term ? load.rows.filter((r) => r.name.toLowerCase().includes(term)) : load.rows;
  }, [q, load.rows]);

  const students = load.rows.filter((r) => r.role === "student").length;
  const withFeedback = load.rows.filter((r) => r.feedback).length;

  return (
    <PageShell>
      <GradientHeader eyebrow="Organizer · Fair responses">
        <Headline highlight="said.">What people</Headline>
        <HeaderSubtitle>Everyone who scanned the code: their picks, practice bids and feedback, by name.</HeaderSubtitle>
      </GradientHeader>
      <PageBody>
        {load.status !== "ok" ? (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (key) fetchRows(key);
            }}
          >
            <TextField
              label="Organizer passcode"
              icon={<Lock />}
              type="password"
              autoComplete="current-password"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              error={load.status === "wrong-key" ? "That passcode isn't right" : load.status === "error" ? "Couldn't load. Try again." : undefined}
            />
            {load.status === "not-set" ? (
              <p className="rounded-card bg-[#FFF3D6] px-4 py-3 text-[#6B4700]">
                No passcode is set up yet. Add an environment variable called <strong>FAIR_HOST_KEY</strong> in the Outbid project&apos;s
                settings on Vercel, then redeploy.
              </p>
            ) : null}
            <PrimaryButton type="submit" disabled={!key || load.status === "loading"}>
              Show responses
            </PrimaryButton>
          </form>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-2.5">
              <Card className="px-3 py-3">
                <p className="font-display text-2xl font-extrabold text-blue-600">{load.rows.length}</p>
                <p className="text-sm text-ink-500">people</p>
              </Card>
              <Card className="px-3 py-3">
                <p className="font-display text-2xl font-extrabold text-blue-600">{students}</p>
                <p className="text-sm text-ink-500">students</p>
              </Card>
              <Card className="px-3 py-3">
                <p className="font-display text-2xl font-extrabold text-blue-600">{withFeedback}</p>
                <p className="text-sm text-ink-500">gave feedback</p>
              </Card>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <SecondaryButton
                aria-label="Download everything as a CSV spreadsheet"
                icon={<Download />}
                href={`/api/fair/responses?format=csv&key=${encodeURIComponent(key)}`}
              >
                CSV
              </SecondaryButton>
              <SecondaryButton icon={<RefreshCw />} onClick={() => fetchRows(key)}>
                Refresh
              </SecondaryButton>
            </div>
            <TextField label="Find by name" icon={<Search />} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a name" />
            {rows.length === 0 ? (
              <p className="rounded-card border border-dashed border-border px-4 py-8 text-center text-ink-500">
                {load.rows.length ? "Nobody by that name." : "No responses yet."}
              </p>
            ) : (
              <ul className="space-y-3">
                {rows.map((r) => (
                  <li key={r.joinedAt + r.name}>
                    <Card className="space-y-2 px-4 py-3">
                      <div className="flex items-baseline justify-between gap-3">
                        <p className="min-w-0 truncate font-display text-lg font-extrabold text-navy-900">{r.name}</p>
                        <p className="shrink-0 text-xs text-ink-500">
                          {r.role} · {timeAgo(r.joinedAt)}
                        </p>
                      </div>
                      <p className="text-sm text-navy-900">
                        <strong>Picks:</strong> {r.picks.length ? r.picks.map(bizName).join(", ") : "none"}
                        {r.suggestion ? (
                          <>
                            {" "}
                            · <strong>Suggested:</strong> {r.suggestion}
                          </>
                        ) : null}
                      </p>
                      <p className="text-sm text-navy-900">
                        <strong>Practice bids:</strong> {r.bids ? `${r.bids}, highest ${dollars(r.topBidCents!)}` : "none"}
                      </p>
                      {r.feedback ? (
                        <div className="rounded-xl bg-surface px-3 py-2 text-sm text-navy-900">
                          <p className="flex items-center gap-1">
                            {Array.from({ length: 5 }, (_, i) => (
                              <Star
                                key={i}
                                className={i < r.feedback!.rating ? "size-4 fill-lime-400 text-green-700" : "size-4 text-border"}
                                aria-hidden="true"
                              />
                            ))}
                            <span className="sr-only">{r.feedback.rating} of 5</span>
                            <span className="ml-2">
                              Would use it: <strong>{r.feedback.wouldUse}</strong>
                            </span>
                          </p>
                          {r.feedback.comment ? <p className="mt-1">&ldquo;{r.feedback.comment}&rdquo;</p> : null}
                        </div>
                      ) : (
                        <p className="text-sm text-ink-500">No feedback yet</p>
                      )}
                    </Card>
                  </li>
                ))}
              </ul>
            )}
            <p className="text-center text-xs text-ink-500">Round: {load.round}</p>
          </>
        )}
      </PageBody>
    </PageShell>
  );
}
