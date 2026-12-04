"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Crown, Eye, EyeOff, Gavel, GraduationCap, School, Users } from "lucide-react";
import { BusinessLogo } from "@/components/app/ItemArt";
import { Logo, QRCode } from "@/components/ui";
import { CHARITY, PRACTICE_ITEM } from "@/content/fair";
import type { FairState } from "@/lib/fair/logic";

const dollars = (c: number) => `$${(c / 100).toLocaleString("en-US")}`;
const noop = () => () => {};

/** Big screen for the fair table: QR to join, live votes, live practice auction. */
export function FairLive() {
  const [state, setState] = useState<FairState | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const origin = useSyncExternalStore(noop, () => window.location.origin, () => "");

  useEffect(() => {
    let live = true;
    async function load() {
      try {
        const res = await fetch("/api/fair/state", { cache: "no-store" });
        if (res.ok && live) setState(await res.json());
      } catch {
        /* keep showing the last numbers */
      }
    }
    load();
    const t = setInterval(load, 3000);
    return () => {
      live = false;
      clearInterval(t);
    };
  }, []);

  const max = Math.max(1, ...(state?.businesses.map((b) => b.votes) ?? [1]));
  const joinUrl = origin ? `${origin}/fair` : "";

  return (
    <div className="fullpage-root bg-header-gradient flex min-h-dvh flex-col text-white">
      <header className="flex items-center justify-between gap-6 px-10 pt-8">
        <Logo width={190} />
        <p className="font-display text-xl font-bold">
          Every dollar goes to <span className="text-lime-400">{CHARITY.name}</span>
        </p>
      </header>

      <main className="grid flex-1 gap-8 px-10 py-8 xl:grid-cols-[320px_1fr_380px]">
        {/* Join */}
        <section className="flex flex-col items-center rounded-[28px] bg-white px-6 py-7 text-center text-navy-900 shadow-2xl">
          <p className="font-display text-3xl leading-tight font-extrabold tracking-[-0.03em] italic">
            Scan to <span className="text-teal-500">vote &amp; bid</span>
          </p>
          <div className="mt-5 rounded-2xl border border-border p-3">
            {joinUrl ? <QRCode value={joinUrl} size={230} label="QR code to open the Outbid fair app" /> : <div className="size-[230px]" />}
          </div>
          <p className="mt-3 text-sm break-all text-ink-500">{joinUrl.replace(/^https?:\/\//, "")}</p>
          <div className="mt-6 grid w-full grid-cols-3 gap-2">
            <Stat icon={<Users />} value={state?.voters.total ?? 0} label="voters" />
            <Stat icon={<GraduationCap />} value={state?.voters.students ?? 0} label="students" />
            <Stat icon={<School />} value={state?.voters.teachers ?? 0} label="teachers" />
          </div>
        </section>

        {/* Votes */}
        <section className="min-w-0">
          <h1 className="font-display text-[clamp(2rem,3.2vw,3.2rem)] leading-none font-extrabold tracking-[-0.04em] italic">
            Who should we <span className="text-lime-400">ask?</span>
          </h1>
          <p className="mt-2 text-lg text-white/85">Live votes: which local businesses should donate to our silent auction</p>
          <ol className="mt-6 space-y-3">
            {(state?.businesses ?? []).map((b, i) => (
              <li key={b.id} className="flex items-center gap-4 rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm">
                <span className="w-7 font-display text-3xl font-extrabold text-lime-400 italic">{i + 1}</span>
                <BusinessLogo name={b.name} logo={b.logo} size="sm" className="size-14" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="truncate font-display text-2xl font-extrabold">{b.name}</p>
                    <p className="shrink-0 font-display text-3xl font-extrabold">{b.votes}</p>
                  </div>
                  <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/15">
                    <div className="bg-bar-gradient h-full rounded-full transition-all duration-700" style={{ width: `${(b.votes / max) * 100}%` }} />
                  </div>
                  <p className="mt-1 text-sm text-white/75">
                    {b.students} student{b.students === 1 ? "" : "s"} · {b.teachers} teacher{b.teachers === 1 ? "" : "s"}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-5 rounded-2xl bg-navy-900/40 px-4 py-3">
            <div className="flex items-center justify-between">
              <p className="font-display font-bold">Suggested by the crowd ({state?.suggestions.length ?? 0})</p>
              <button
                type="button"
                onClick={() => setShowSuggestions((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-sm font-bold hover:bg-white/20"
                aria-pressed={showSuggestions}
              >
                {showSuggestions ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
                {showSuggestions ? "Hide" : "Show"}
              </button>
            </div>
            {showSuggestions ? (
              <p className="mt-2 leading-relaxed text-white/90">
                {state?.suggestions.length
                  ? state.suggestions.map((s) => `${s.text}${s.count > 1 ? ` (${s.count})` : ""}`).join(" · ")
                  : "No suggestions yet."}
              </p>
            ) : null}
          </div>
        </section>

        {/* Practice auction */}
        <section className="flex flex-col rounded-[28px] bg-white px-6 py-6 text-navy-900 shadow-2xl">
          <p className="inline-flex items-center gap-2 font-display text-sm font-extrabold tracking-[0.16em] text-teal-500 uppercase">
            <Gavel className="size-4" aria-hidden="true" /> Practice auction
          </p>
          <div className="mt-3 flex items-center gap-3">
            <BusinessLogo name={PRACTICE_ITEM.businessName} logo={PRACTICE_ITEM.logo} size="sm" className="size-14 border border-border" />
            <p className="font-display text-xl leading-tight font-extrabold">
              {PRACTICE_ITEM.title}
              <span className="block text-base font-bold text-ink-500">{PRACTICE_ITEM.businessName}</span>
            </p>
          </div>
          <p className="mt-5 text-sm font-bold tracking-wide text-ink-500 uppercase">{state?.auction.top ? "Top bid" : "Starting bid"}</p>
          <p key={state?.auction.top?.amountCents ?? 0} className="animate-bump font-display text-7xl font-extrabold tracking-[-0.04em] text-blue-600">
            {dollars(state?.auction.top?.amountCents ?? PRACTICE_ITEM.startCents)}
          </p>
          {state?.auction.top ? (
            <p className="mt-1 inline-flex items-center gap-1.5 font-display text-lg font-bold">
              <Crown className="size-5 text-green-500" aria-hidden="true" /> {state.auction.top.nickname}
              <span className="font-sans text-sm font-normal text-ink-500">({state.auction.top.role})</span>
            </p>
          ) : (
            <p className="mt-1 text-ink-500">Scan the code and be the first bid!</p>
          )}
          <p className="mt-1 text-sm text-ink-500">
            {state?.auction.bidCount ?? 0} bids from {state?.auction.bidders ?? 0} people · no real money
          </p>
          <ul className="mt-4 flex-1 space-y-1.5 overflow-hidden">
            {(state?.auction.recent ?? []).slice(0, 6).map((r) => (
              <li key={r.at + r.nickname} className="flex justify-between rounded-xl bg-surface px-3 py-1.5">
                <span className="font-bold">{r.nickname}</span>
                <span className="font-display font-extrabold">{dollars(r.amountCents)}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: number; label: string }) {
  return (
    <div className="rounded-2xl bg-surface px-2 py-3">
      <span className="mx-auto block w-fit text-teal-500 [&>svg]:size-5" aria-hidden="true">
        {icon}
      </span>
      <p className="font-display text-2xl font-extrabold">{value}</p>
      <p className="text-xs text-ink-500">{label}</p>
    </div>
  );
}
