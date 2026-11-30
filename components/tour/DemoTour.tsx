"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowRight, Check, ExternalLink, Hand, LayoutGrid, RotateCcw, RotateCw, Smartphone, UserRound } from "lucide-react";
import { Logo } from "@/components/ui";
import { cn } from "@/lib/cn";
import { CHAPTERS, TOUR, type TourEntry } from "@/content/tour";
import {
  closeAuction,
  donateItem,
  getAuction,
  getItem,
  isAuctionOpen,
  listStudentAlerts,
  listWins,
  markWinPaid,
  minimumNextBid,
  passCode,
  placeBid,
  resetDB,
} from "@/lib/data";
import { DEMO } from "@/lib/mock/seed";
import { clearViewer, setViewer } from "@/lib/session";

// ── Browser hooks (no setState-in-effect, no hydration mismatch) ─────────

const STEP_KEY = "outbid:tour-step";

/** The step in the URL hash, else the last one seen this session (coming back from a screen on a phone). */
function useStepId() {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener("hashchange", cb);
      return () => window.removeEventListener("hashchange", cb);
    },
    () => {
      const hash = window.location.hash.slice(1);
      if (hash) return hash;
      try {
        return sessionStorage.getItem(STEP_KEY) ?? "";
      } catch {
        return "";
      }
    },
    () => "",
  );
}

function useWindowSize() {
  const w = useSyncExternalStore(subscribeResize, () => window.innerWidth, () => 1280);
  const h = useSyncExternalStore(subscribeResize, () => window.innerHeight, () => 900);
  return { w, h };
}
function subscribeResize(cb: () => void) {
  window.addEventListener("resize", cb);
  return () => window.removeEventListener("resize", cb);
}

const useHydrated = () =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

// ── Getting the demo data ready for a step ──────────────────────────────

/** A business Olivia asked donates (the "they donated" alert). */
async function donate() {
  const a = await getAuction(DEMO.auctionSlug);
  if (!a) return;
  await donateItem(a.id, DEMO.studentId, {
    businessName: "Corte Madera Creamery",
    title: "Ice cream party for 6",
    retailValueCents: 6000,
    uses: 1,
    validDays: 90,
    description: "Six scoops, six toppings, one very happy table.",
    phone: "(415) 555-0150",
  });
}

/** Close bidding with Jamie leading the Gott's certificate; return Jamie's win for it. */
async function ensureWin(retry = true): Promise<Awaited<ReturnType<typeof listWins>>[number]["win"] | null> {
  const a = await getAuction(DEMO.auctionSlug);
  if (!a) return null;
  if (isAuctionOpen(a)) {
    const item = await getItem(DEMO.bidItemId);
    if (item && item.leadingBidderId !== DEMO.bidderId) await placeBid(item.id, DEMO.bidderId, minimumNextBid(item, a));
    await closeAuction(a.id);
  }
  const win = (await listWins(a.id)).find((w) => w.item.id === DEMO.bidItemId && w.win.bidderId === DEMO.bidderId)?.win;
  if (win || !retry) return win ?? null;
  // Someone else won it while you were trying things: start over so Jamie wins.
  resetDB();
  return ensureWin(false);
}

/** Runs before a step's screen loads. Returns the screen to show. */
async function prepare(step: TourEntry): Promise<{ src: string; note?: string }> {
  let note: string | undefined;
  const a = await getAuction(DEMO.auctionSlug);
  if (step.phase === "open" && a && !isAuctionOpen(a)) {
    resetDB();
    note = "Bidding is open again: the demo was reset for this step.";
  }
  if (step.phase === "closed") await ensureWin();
  setViewer({ role: null, studentId: null, bidderId: null, businessToken: null, ...step.viewer });

  switch (step.setup) {
    case "donation": {
      const alerts = await listStudentAlerts(DEMO.studentId);
      if (!alerts.some((x) => x.kind === "student_donation" && !x.read)) await donate();
      break;
    }
    case "win": {
      const win = await ensureWin();
      if (win) return { src: `/pass/${win.passToken}`, note };
      break;
    }
    case "redeem": {
      const win = await ensureWin();
      if (win) {
        if (win.paymentStatus !== "paid") await markWinPaid(win.id);
        return { src: `${step.src}?code=${passCode(win.passToken)}`, note };
      }
      break;
    }
  }
  return { src: step.src, note };
}

// ── The tour ─────────────────────────────────────────────────────────────

type Loaded = { id: string; src: string; note?: string; n: number };

/**
 * The demo story: what each screen does and where it sits in the journey on the left, the live,
 * usable screen in a phone on the right. Arrow keys move between steps. On a phone, each step
 * opens its screen full size instead.
 */
export function DemoTour() {
  const hydrated = useHydrated();
  const { w, h } = useWindowSize();
  const wide = w >= 960 && h >= 560;
  const stepId = useStepId();
  const found = TOUR.findIndex((s) => s.id === stepId);
  const index = found < 0 ? 0 : found;
  const step = TOUR[index]!;

  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [reloads, setReloads] = useState(0);
  const run = useRef(0);

  const go = useCallback((i: number) => {
    const n = Math.max(0, Math.min(TOUR.length - 1, i));
    window.location.hash = TOUR[n]!.id;
  }, []);

  // Remember the step, so coming back from a screen (on a phone) lands here again.
  useEffect(() => {
    try {
      sessionStorage.setItem(STEP_KEY, step.id);
    } catch {
      /* ignore */
    }
  }, [step.id]);

  // Set up the demo data for this step, then load its screen. Only on a laptop: on a phone it
  // happens when you tap "Open this screen".
  useEffect(() => {
    if (!hydrated || !wide) return;
    const mine = ++run.current;
    prepare(step).then((r) => {
      if (mine === run.current) setLoaded({ id: step.id, ...r, n: mine });
    });
  }, [hydrated, wide, step, reloads]);

  // The "they donated" pop-up for the notifications step: a moment after the screen loads.
  const onFrameLoad = useCallback(() => {
    if (step.setup !== "donation-live") return;
    const mine = run.current;
    setTimeout(() => {
      if (mine === run.current) donate();
    }, 1200);
  }, [step.setup]);

  useEffect(() => {
    if (!wide) return;
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName))) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") {
        e.preventDefault();
        go(index + 1);
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        go(index - 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [wide, index, go]);

  function reset() {
    resetDB();
    clearViewer();
    setReloads((n) => n + 1);
  }

  async function openOnPhone() {
    const r = await prepare(step);
    window.location.href = r.src;
  }

  if (!hydrated) return <div className="fullpage-root h-dvh bg-surface" />;

  const ready = loaded?.id === step.id ? loaded : null;
  // Room for the phone: the viewport minus the top bar, padding and the links under the phone.
  const phoneH = Math.min(844, h - 64 - 40 - 52);
  const scale = phoneH / 844;

  return (
    <div className={cn("fullpage-root flex flex-col bg-surface", wide ? "h-dvh" : "min-h-dvh")}>
      <TopBar index={index} go={go} wide={wide} />

      <main className={cn("mx-auto flex w-full max-w-[1240px] min-h-0 flex-1 gap-10 px-5 lg:px-10", wide ? "flex-row items-stretch py-5" : "flex-col py-6")}>
        <article key={step.id} className="animate-fade-in flex min-h-0 min-w-0 flex-1 flex-col" aria-live="polite">
          <div className={cn("min-h-0 flex-1", wide && "overflow-y-auto pr-2")}>
            <p className="font-display text-sm font-bold tracking-[0.14em] text-teal-500 uppercase">
              Chapter {step.chapterIndex + 1} · {step.chapter.title}
            </p>
            <h1 className="mt-2 font-display text-[clamp(2rem,3.4vw,3rem)] leading-[1.04] font-extrabold tracking-[-0.04em] text-navy-900 italic">
              {step.title}
            </h1>
            <div className="mt-4 max-w-[34rem] space-y-3 text-[1.1rem] leading-relaxed text-ink-500">
              {step.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>

            <div className="mt-5 flex max-w-[34rem] flex-wrap gap-2 text-sm">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-chip px-3 py-1.5 font-semibold text-navy-900">
                <UserRound className="size-4 text-teal-500" aria-hidden="true" /> Viewing as {step.as}
              </span>
            </div>

            {step.tryIt ? (
              <p className="mt-4 flex max-w-[34rem] items-start gap-3 rounded-card border-[1.5px] border-lime-400 bg-lime-50 px-4 py-3 text-navy-900">
                <Hand className="mt-0.5 size-5 shrink-0 text-green-700" aria-hidden="true" />
                <span>
                  <strong>Try it{wide ? " on the phone" : ""}:</strong> {step.tryIt}
                </span>
              </p>
            ) : null}

            {ready?.note && wide ? <p className="mt-3 text-sm text-ink-500">{ready.note}</p> : null}

            {!wide ? (
              <button
                type="button"
                onClick={openOnPhone}
                className="mt-5 flex w-full items-center gap-3 rounded-card bg-navy-900 px-5 py-4 text-left text-white transition active:scale-[0.99] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <Smartphone className="size-6 shrink-0 text-lime-400" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-lg font-bold">Open this screen</span>
                  <span className="block text-sm text-white/75">Use your back button to return to the story.</span>
                </span>
                <ArrowRight className="size-5" aria-hidden="true" />
              </button>
            ) : null}

            <ChapterSteps index={index} go={go} />
          </div>

          <StepNav index={index} go={go} onReset={reset} />
        </article>

        {wide ? (
          <aside className="flex shrink-0 flex-col items-center gap-3" aria-label="Live app screen">
            <div className="rounded-[34px] bg-navy-900 p-[7px] shadow-[0_28px_56px_-28px_rgb(6_28_67/0.6)]">
              <div className="relative overflow-hidden rounded-[27px] bg-surface" style={{ width: 390 * scale, height: phoneH }}>
                {ready ? (
                  <iframe
                    key={`${ready.src}-${ready.n}`}
                    src={ready.src}
                    title={`Live Outbid screen: ${step.title}`}
                    onLoad={onFrameLoad}
                    className="absolute top-0 left-0 origin-top-left border-0"
                    style={{ width: 390, height: 844, transform: `scale(${scale})` }}
                  />
                ) : (
                  <div className="grid h-full place-items-center text-sm font-semibold text-ink-500">Loading the screen…</div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-4 text-sm font-semibold">
              <button type="button" onClick={() => setReloads((n) => n + 1)} className="inline-flex items-center gap-1.5 text-ink-500 hover:text-navy-900">
                <RotateCw className="size-4" aria-hidden="true" /> Start this screen over
              </button>
              {ready ? (
                <a href={ready.src} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-ink-500 hover:text-navy-900">
                  <ExternalLink className="size-4" aria-hidden="true" /> Open full size
                </a>
              ) : null}
            </div>
          </aside>
        ) : null}
      </main>
    </div>
  );
}

// ── Chrome ───────────────────────────────────────────────────────────────

function TopBar({ index, go, wide }: { index: number; go: (i: number) => void; wide: boolean }) {
  const chapter = TOUR[index]!.chapterIndex;
  return (
    <header className={cn("z-10 flex items-center gap-4 border-b border-border bg-card/95 px-4 py-2.5 backdrop-blur lg:px-8", !wide && "sticky top-0")}>
      <Link href="/" className="hidden shrink-0 rounded-lg focus-visible:outline-3 focus-visible:outline-blue-600 sm:block" aria-label="Outbid home">
        <Logo variant="color" width={104} />
      </Link>
      <nav aria-label="Chapters" className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto [scrollbar-width:none] lg:justify-center">
        {CHAPTERS.map((c, i) => {
          const first = TOUR.findIndex((s) => s.chapterIndex === i);
          const on = i === chapter;
          const done = i < chapter;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => go(first)}
              aria-current={on ? "step" : undefined}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 font-display text-[0.8rem] font-bold whitespace-nowrap transition focus-visible:outline-3 focus-visible:outline-blue-600 xl:text-sm",
                on ? "bg-navy-900 text-white" : done ? "bg-lime-50 text-navy-900 hover:bg-lime-400" : "bg-chip text-navy-900 hover:bg-border",
              )}
            >
              <span className={cn("tabular-nums", on ? "text-lime-400" : "text-teal-500")}>{i + 1}</span> {c.short}
            </button>
          );
        })}
      </nav>
      <Link
        href="/demo/screens"
        className="hidden shrink-0 items-center gap-1.5 rounded-full px-2 py-1.5 text-sm font-bold text-ink-500 hover:text-navy-900 md:inline-flex"
        aria-label="All screens"
        title="All screens"
      >
        <LayoutGrid className="size-4" aria-hidden="true" /> <span className="hidden xl:inline">All screens</span>
      </Link>
    </header>
  );
}

/** The steps of the current chapter, so you can see where you are in it and jump around. */
function ChapterSteps({ index, go }: { index: number; go: (i: number) => void }) {
  const current = TOUR[index]!;
  const steps = TOUR.filter((s) => s.chapterIndex === current.chapterIndex);
  if (steps.length < 2) return null;
  return (
    <ol className="mt-6 max-w-[34rem] space-y-1" aria-label={`${current.chapter.title}: steps`}>
      {steps.map((s) => {
        const i = TOUR.indexOf(s);
        const on = i === index;
        const done = i < index;
        return (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => go(i)}
              aria-current={on ? "step" : undefined}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition focus-visible:outline-3 focus-visible:outline-blue-600",
                on ? "bg-card ring-1 ring-border" : "hover:bg-card",
              )}
            >
              <span
                className={cn(
                  "grid size-7 shrink-0 place-items-center rounded-full font-display text-xs font-extrabold",
                  on ? "bg-navy-900 text-white" : done ? "bg-lime-400 text-navy-900" : "bg-chip text-navy-900",
                )}
              >
                {done ? <Check className="size-3.5" aria-hidden="true" /> : s.stepIndex + 1}
              </span>
              <span className={cn("font-display font-bold", on ? "text-navy-900" : "text-ink-500")}>{s.title}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function StepNav({ index, go, onReset }: { index: number; go: (i: number) => void; onReset: () => void }) {
  const prev = TOUR[index - 1];
  const next = TOUR[index + 1];
  return (
    <nav aria-label="Story steps" className="mt-5 shrink-0 border-t border-border pt-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => go(index - 1)}
          disabled={!prev}
          aria-label={prev ? `Back: ${prev.title}` : "Back"}
          className="grid size-12 shrink-0 place-items-center rounded-full border-[1.5px] border-border bg-card text-navy-900 transition hover:border-teal-500 disabled:opacity-30 focus-visible:outline-3 focus-visible:outline-blue-600"
        >
          <ArrowLeft className="size-5" aria-hidden="true" />
        </button>
        {next ? (
          <button
            type="button"
            onClick={() => go(index + 1)}
            className="flex min-w-0 flex-1 items-center gap-3 rounded-full bg-lime-400 py-3 pr-4 pl-5 text-left text-navy-900 transition hover:brightness-105 active:scale-[0.99] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-bold tracking-wider uppercase opacity-70">
                Next{next.chapterIndex !== TOUR[index]!.chapterIndex ? `: chapter ${next.chapterIndex + 1}` : ""}
              </span>
              <span className="block truncate font-display font-extrabold">{next.title}</span>
            </span>
            <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => go(0)}
            className="flex min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-navy-900 py-3.5 font-display font-extrabold text-white transition hover:bg-navy-800 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <RotateCcw className="size-4" aria-hidden="true" /> Start the story again
          </button>
        )}
      </div>
      <div className="mt-3 flex items-center justify-between gap-4 text-sm text-ink-500">
        <span className="tabular-nums">
          Step {index + 1} of {TOUR.length}
          <span className="hidden lg:inline"> · ← → to move</span>
        </span>
        <button type="button" onClick={onReset} className="inline-flex items-center gap-1.5 font-semibold hover:text-navy-900">
          <RotateCcw className="size-3.5" aria-hidden="true" /> Reset the demo data
        </button>
      </div>
    </nav>
  );
}
