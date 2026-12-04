"use client";

import { useCallback, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  GraduationCap,
  HandHeart,
  Heart,
  Maximize2,
  Store,
  X,
} from "lucide-react";
import { Logo, QRCode } from "@/components/ui";
import { CHARITY } from "@/content/fair";
import { cn } from "@/lib/cn";
import { preparePitchDemo } from "@/lib/pitch-demo";
import {
  asking,
  bidding,
  challenge,
  hero,
  insights,
  next,
  RUBRIC_NAV,
  SLIDES,
  testing,
  type Change,
  type Insight,
  type LiveScreen,
} from "@/content/pitch";

// ── Small browser hooks (no setState-in-effect, no hydration mismatch) ──────

function useHash() {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener("hashchange", cb);
      return () => window.removeEventListener("hashchange", cb);
    },
    () => window.location.hash.slice(1),
    () => "",
  );
}

function useMedia(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

function useViewportHeight() {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener("resize", cb);
      return () => window.removeEventListener("resize", cb);
    },
    () => window.innerHeight,
    () => 900,
  );
}

type Mode = "deck" | "stack";

/**
 * The pitch: 7 slides for rubric items 1–4. On a laptop it's a slide deck (arrow keys, one slide
 * at a time) with live app screens in small phones; click a phone to use that screen. On a phone
 * or tablet the slides stack and scroll, and each screen opens with a button.
 */
export function PitchDeck() {
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState<LiveScreen | null>(null);
  const hash = useHash();
  const deck = useMedia("(min-width: 1024px) and (min-height: 600px)");
  // Until the browser has measured the screen, show an empty page instead of the wrong layout.
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const mode: Mode = deck ? "deck" : "stack";
  const found = SLIDES.findIndex((s) => s.id === hash);
  const index = found < 0 ? 0 : found;

  useEffect(() => {
    preparePitchDemo().then(() => setReady(true));
  }, []);

  const go = useCallback((i: number) => {
    const n = Math.max(0, Math.min(SLIDES.length - 1, i));
    window.location.hash = SLIDES[n]!.id;
  }, []);

  useEffect(() => {
    if (mode !== "deck") return;
    function onKey(e: KeyboardEvent) {
      if (open || e.metaKey || e.ctrlKey || e.altKey) return;
      if (["ArrowRight", "PageDown", " ", "j"].includes(e.key)) {
        e.preventDefault();
        go(index + 1);
      } else if (["ArrowLeft", "PageUp", "k"].includes(e.key)) {
        e.preventDefault();
        go(index - 1);
      } else if (e.key === "Home") go(0);
      else if (e.key === "End") go(SLIDES.length - 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, index, open, go]);

  const ctx: SlideCtx = { mode, ready, onOpen: setOpen, go };
  const slides = [
    <TitleSlide key="title" ctx={ctx} />,
    <ChallengeSlide key="challenge" />,
    <DesignSlide key="bidding" ctx={ctx} part={bidding} showPanel />,
    <DesignSlide key="asking" ctx={ctx} part={asking} />,
    <InsightLeadSlide key="insight-lead" ctx={ctx} />,
    <InsightsMoreSlide key="insights-more" ctx={ctx} />,
    <NextSlide key="next" />,
    <ScanSlide key="scan" />,
  ];

  if (!hydrated) return <div className="pitch-root fullpage-root h-dvh bg-surface" />;

  if (mode === "stack") {
    return (
      <div className="pitch-root fullpage-root h-dvh overflow-y-auto bg-surface">
        <TopBar mode={mode} index={-1} go={(i) => document.getElementById(`s-${SLIDES[i]!.id}`)?.scrollIntoView({ behavior: "smooth" })} />
        {slides.map((s, i) => (
          <section key={SLIDES[i]!.id} id={`s-${SLIDES[i]!.id}`} aria-label={SLIDES[i]!.title} className="scroll-mt-16 border-b border-border">
            {s}
          </section>
        ))}
        <LiveModal screen={open} onClose={() => setOpen(null)} />
      </div>
    );
  }

  return (
    <div className="pitch-root fullpage-root flex h-dvh flex-col bg-surface">
      <TopBar mode={mode} index={index} go={go} />
      <main className="relative min-h-0 flex-1" aria-live="polite">
        <section key={index} aria-label={`Slide ${index + 1} of ${SLIDES.length}: ${SLIDES[index]!.title}`} className="animate-fade-in h-full">
          {slides[index]}
        </section>
      </main>
      <BottomBar index={index} go={go} />
      <LiveModal screen={open} onClose={() => setOpen(null)} />
    </div>
  );
}

type SlideCtx = { mode: Mode; ready: boolean; onOpen: (s: LiveScreen) => void; go: (i: number) => void };

// ── Chrome ───────────────────────────────────────────────────────────────

function TopBar({ mode, index, go }: { mode: Mode; index: number; go: (i: number) => void }) {
  const part = index >= 0 ? SLIDES[index]!.part : null;
  return (
    <header className={cn("z-10 flex items-center gap-4 border-b border-border bg-card/95 px-4 py-2.5 backdrop-blur lg:px-8", mode === "stack" && "sticky top-0")}>
      <button type="button" onClick={() => go(0)} className="hidden shrink-0 rounded-lg focus-visible:outline-3 focus-visible:outline-blue-600 sm:block" aria-label="First slide">
        <Logo variant="color" width={104} />
      </button>
      <nav aria-label="Pitch sections" className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto sm:justify-center">
        {RUBRIC_NAV.map((r) => {
          const first = SLIDES.findIndex((s) => s.part === r.part);
          const on = part === r.part;
          return (
            <button
              key={r.part}
              type="button"
              onClick={() => go(first)}
              aria-current={on ? "step" : undefined}
              className={cn(
                "shrink-0 rounded-full px-3 py-1.5 font-display text-[0.8rem] font-bold whitespace-nowrap sm:px-3.5 sm:text-sm transition focus-visible:outline-3 focus-visible:outline-blue-600",
                on ? "bg-navy-900 text-white" : "bg-chip text-navy-900 hover:bg-border",
              )}
            >
              {r.label}
            </button>
          );
        })}
      </nav>
      {mode === "deck" ? (
        <span className="w-[104px] shrink-0 text-right font-display text-sm font-bold text-ink-500 tabular-nums">
          {index + 1} / {SLIDES.length}
        </span>
      ) : null}
    </header>
  );
}

function BottomBar({ index, go }: { index: number; go: (i: number) => void }) {
  const btn =
    "grid size-11 place-items-center rounded-full border-[1.5px] border-border bg-card text-navy-900 transition hover:border-teal-500 disabled:opacity-30 focus-visible:outline-3 focus-visible:outline-blue-600";
  return (
    <footer className="flex items-center justify-between gap-4 border-t border-border bg-card px-8 py-2.5">
      <p className="w-48 text-sm text-ink-500">
        <kbd className="rounded bg-chip px-1.5 font-sans">←</kbd> <kbd className="rounded bg-chip px-1.5 font-sans">→</kbd> to move
      </p>
      <div className="flex items-center gap-2" role="group" aria-label="Slides">
        {SLIDES.map((s, i) => (
          <button
            key={s.id}
            type="button"
            onClick={() => go(i)}
            aria-label={`Slide ${i + 1}: ${s.title}`}
            aria-current={i === index ? "true" : undefined}
            className={cn("h-2.5 rounded-full transition-all", i === index ? "w-8 bg-navy-900" : "w-2.5 bg-border hover:bg-teal-500")}
          />
        ))}
      </div>
      <div className="flex w-48 justify-end gap-2">
        <button type="button" className={btn} onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous slide">
          <ChevronLeft className="size-5" aria-hidden="true" />
        </button>
        <button type="button" className={btn} onClick={() => go(index + 1)} disabled={index === SLIDES.length - 1} aria-label="Next slide">
          <ChevronRight className="size-5" aria-hidden="true" />
        </button>
      </div>
    </footer>
  );
}

// ── Building blocks ──────────────────────────────────────────────────────

function Frame({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto flex h-full w-full max-w-[1240px] flex-col px-5 py-8 lg:px-10 lg:py-6", className)}>{children}</div>;
}

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="font-display text-sm font-bold tracking-[0.14em] text-teal-500 uppercase">{children}</p>;
}

function Title({ children, highlight }: { children: ReactNode; highlight: string }) {
  return (
    <h2 className="mt-1 font-display text-[clamp(2rem,3.6vw,3.3rem)] leading-[1.02] font-extrabold tracking-[-0.04em] text-navy-900 italic">
      {children} <span className="text-teal-500">{highlight}</span>
    </h2>
  );
}

/** A live app screen in a small phone. Click it (or the button on small screens) to use it. */
function Phone({ screen, ctx, height }: { screen: LiveScreen; ctx: SlideCtx; height: number }) {
  if (ctx.mode === "stack") {
    return (
      <button
        type="button"
        onClick={() => ctx.onOpen(screen)}
        className="flex w-full items-center gap-3 rounded-card border-[1.5px] border-border bg-card px-4 py-3 text-left transition hover:border-teal-500 focus-visible:outline-3 focus-visible:outline-blue-600"
      >
        <Maximize2 className="size-5 shrink-0 text-teal-500" aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className="block font-display font-bold text-navy-900">Open the live screen</span>
          <span className="block text-sm text-ink-500">{screen.label}</span>
        </span>
        <ChevronRight className="size-5 text-ink-500" aria-hidden="true" />
      </button>
    );
  }
  const scale = height / 844;
  return (
    <figure className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={() => ctx.onOpen(screen)}
        aria-label={`Open the live screen: ${screen.label}`}
        className="group relative rounded-[28px] bg-navy-900 p-[6px] shadow-[0_24px_48px_-24px_rgb(6_28_67/0.55)] transition hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
      >
        <span className="relative block overflow-hidden rounded-[22px] bg-surface" style={{ width: 390 * scale, height }}>
          {ctx.ready ? (
            <iframe
              src={screen.src}
              title={`Live Outbid screen: ${screen.label}`}
              tabIndex={-1}
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 origin-top-left border-0"
              style={{ width: 390, height: 844, transform: `scale(${scale})` }}
            />
          ) : null}
        </span>
        <span className="absolute right-3 bottom-3 flex items-center gap-1 rounded-full bg-navy-900/90 px-2.5 py-1 text-xs font-bold text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
          <Maximize2 className="size-3.5" aria-hidden="true" /> Try it
        </span>
      </button>
      <figcaption className="text-center text-sm font-semibold text-ink-500">{screen.label}</figcaption>
    </figure>
  );
}

function LiveModal({ screen, onClose }: { screen: LiveScreen | null; onClose: () => void }) {
  const vh = useViewportHeight();
  useEffect(() => {
    if (!screen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [screen, onClose]);
  if (!screen) return null;
  const scale = Math.min(1, (vh - 120) / 844);
  return (
    <div role="dialog" aria-modal="true" aria-label={`Live screen: ${screen.label}`} className="fixed inset-0 z-50 grid place-items-center bg-navy-900/70 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="flex flex-col items-center gap-3" onClick={(e) => e.stopPropagation()}>
        <div className="flex w-full items-center justify-between gap-4 text-white">
          <p className="font-display font-bold">{screen.label} · live, tap around</p>
          <button type="button" onClick={onClose} autoFocus className="grid size-10 place-items-center rounded-full bg-white/15 hover:bg-white/25 focus-visible:outline-3 focus-visible:outline-lime-400" aria-label="Close">
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <div className="overflow-hidden rounded-[30px] border-[6px] border-navy-900 bg-surface" style={{ width: 390 * scale, height: 844 * scale }}>
          <iframe
            src={screen.src}
            title={`Live Outbid screen: ${screen.label}`}
            className="origin-top-left border-0"
            style={{ width: 390, height: 844, transform: `scale(${scale})` }}
          />
        </div>
      </div>
    </div>
  );
}

function ChangeCallout({ change, compact }: { change: Change; compact?: boolean }) {
  const text = compact ? "text-[0.95rem]" : "text-[1.05rem]";
  return (
    <div className={cn("rounded-card border-[1.5px] border-lime-400 bg-lime-50", compact ? "px-4 py-3" : "px-5 py-4")}>
      <p className="font-display text-xs font-bold tracking-[0.12em] text-ink-500 uppercase">Feedback from: {change.who}</p>
      <p className={cn("mt-1.5 leading-snug text-navy-900", text)}>
        <span className="font-display font-extrabold text-green-700">I heard:</span> {change.heard}
      </p>
      <p className={cn("mt-2 leading-snug text-navy-900", text)}>
        <span className="font-display font-extrabold text-teal-500">So I changed:</span> {change.changed}
      </p>
    </div>
  );
}

// ── Slides ───────────────────────────────────────────────────────────────

function TitleSlide({ ctx }: { ctx: SlideCtx }) {
  return (
    <div className={cn("bg-header-gradient relative flex h-full flex-col items-center justify-center overflow-hidden px-6 text-center text-white", ctx.mode === "stack" && "min-h-[80dvh] py-16")}>
      <Logo variant="white" width={ctx.mode === "deck" ? 240 : 180} priority />
      <p className="mt-10 font-display text-base font-bold tracking-[0.14em] text-white/80 uppercase">{hero.credit}</p>
      <h1 className="mt-4 max-w-[14ch] font-display text-[clamp(2.8rem,7vw,6.2rem)] leading-[0.98] font-extrabold tracking-[-0.045em] italic">
        {hero.headline} <span className="text-lime-400">{hero.highlight}</span>
      </h1>
      <p className="mt-6 max-w-[36ch] text-[clamp(1.1rem,1.8vw,1.5rem)] leading-snug text-white/90">{hero.sub}</p>
      {ctx.mode === "deck" ? (
        <button
          type="button"
          onClick={() => ctx.go(1)}
          className="mt-10 inline-flex items-center gap-2 rounded-full bg-lime-400 px-7 py-3.5 font-display text-lg font-extrabold text-navy-900 transition hover:brightness-105 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          Start <ArrowRight className="size-5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

const AFFECT_ICONS = [GraduationCap, Store, HandHeart, Heart];

function ChallengeSlide() {
  return (
    <Frame className="justify-center gap-6">
      <div>
        <Eyebrow>1 · Challenge and context</Eyebrow>
        <Title highlight={challenge.highlight}>{challenge.title}</Title>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="space-y-5">
          <p className="text-[clamp(1.15rem,1.6vw,1.45rem)] leading-snug text-navy-900">{challenge.statement}</p>
          <div className="rounded-card bg-navy-900 px-6 py-5 text-white">
            <p className="font-display text-sm font-bold tracking-[0.14em] text-lime-400 uppercase">How might we</p>
            <p className="mt-1.5 text-[clamp(1.05rem,1.4vw,1.3rem)] leading-snug">{challenge.howMightWe}</p>
          </div>
        </div>
        <div className="space-y-4">
          <p className="font-display text-sm font-bold tracking-[0.14em] text-ink-500 uppercase">Who it affects</p>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {challenge.affects.map((a, i) => {
              const I = AFFECT_ICONS[i]!;
              return (
                <li key={a.who} className="rounded-card border border-border bg-card px-4 py-3.5">
                  <I className="size-6 text-teal-500" aria-hidden="true" />
                  <p className="mt-1.5 font-display font-bold text-navy-900">{a.who}</p>
                  <p className="text-[0.95rem] leading-snug text-ink-500">{a.what}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <p className="rounded-card bg-lime-50 px-6 py-4 text-[clamp(1.05rem,1.4vw,1.3rem)] leading-snug text-navy-900">
        <span className="font-display font-extrabold">Why it matters at Branson:</span>{" "}
        <strong className="font-display text-teal-500">{challenge.why.students} students</strong> and{" "}
        <strong className="font-display text-teal-500">{challenge.why.followers} followers</strong> on the school&apos;s Instagram: {challenge.why.line}
      </p>
    </Frame>
  );
}

function DesignSlide({ ctx, part, showPanel }: { ctx: SlideCtx; part: typeof bidding | typeof asking; showPanel?: boolean }) {
  const vh = useViewportHeight();
  const three = part.changes.length > 2;
  const phoneH = Math.round(Math.max(260, Math.min(three ? 460 : 520, vh * (showPanel ? 0.5 : three ? 0.38 : 0.55))));
  return (
    <Frame className="gap-5">
      <div>
        <Eyebrow>2 · Using design thinking</Eyebrow>
        <Title highlight={part.highlight}>{part.title}</Title>
      </div>
      {showPanel ? (
        <div className="rounded-card border border-border bg-card px-5 py-3.5">
          <p className="leading-snug text-navy-900">{testing.intro}</p>
        </div>
      ) : null}
      <div className={cn("grid min-h-0 flex-1 items-start gap-6", three ? "lg:grid-cols-3" : "lg:grid-cols-2")}>
        {part.changes.map((c) =>
          three || ctx.mode === "stack" ? (
            <div key={c.screen.src} className="flex flex-col gap-4">
              <Phone screen={c.screen} ctx={ctx} height={phoneH} />
              <ChangeCallout change={c} compact={three} />
            </div>
          ) : (
            <div key={c.screen.src} className="flex items-center gap-5">
              <Phone screen={c.screen} ctx={ctx} height={phoneH} />
              <ChangeCallout change={c} />
            </div>
          ),
        )}
      </div>
    </Frame>
  );
}

function InsightRows({ insight, big }: { insight: Insight; big?: boolean }) {
  const rows: [string, string][] = [
    ["I used to think", insight.usedToThink],
    ["I learned", insight.learned],
    ["So I changed", insight.changed],
  ];
  return (
    <dl className={cn("grid gap-4", big && "lg:grid-cols-3 lg:gap-6")}>
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt className="font-display text-sm font-bold tracking-[0.12em] text-teal-500 uppercase">{k}</dt>
          <dd className={cn("mt-1 leading-snug text-navy-900", big ? "text-[clamp(1.05rem,1.4vw,1.3rem)]" : "text-[1.02rem]")}>
            {v}
            {k === "I learned" && insight.quote ? <q className="mt-1.5 block font-semibold text-navy-800 italic">{insight.quote}</q> : null}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function SeeIt({ insight, ctx }: { insight: Insight; ctx: SlideCtx }) {
  if (insight.seeSlide == null || ctx.mode === "stack") return null;
  return (
    <button type="button" onClick={() => ctx.go(insight.seeSlide!)} className="inline-flex items-center gap-1.5 font-display font-bold text-blue-600 hover:underline">
      See it in the app: slide {insight.seeSlide + 1} <ArrowRight className="size-4" aria-hidden="true" />
    </button>
  );
}

function InsightLeadSlide({ ctx }: { ctx: SlideCtx }) {
  const vh = useViewportHeight();
  const lead = insights[0]!;
  return (
    <Frame className="justify-center gap-6">
      <div>
        <Eyebrow>3 · Key insights and learning</Eyebrow>
        <Title highlight="learned.">What I</Title>
      </div>
      <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
        <article className="rounded-[28px] bg-navy-900 px-7 py-7 text-white lg:px-10 lg:py-9">
          <p className="inline-block rounded-full bg-lime-400 px-3 py-1 font-display text-sm font-extrabold text-navy-900">Insight 1 · {lead.kind}</p>
          <h3 className="mt-4 font-display text-[clamp(1.8rem,3.2vw,3rem)] leading-[1.05] font-extrabold tracking-[-0.035em] italic">{lead.headline}</h3>
          <div className="mt-6 rounded-card bg-white px-5 py-5">
            <InsightRows insight={lead} big />
          </div>
          <div className="mt-4 [&_button]:text-lime-400">
            <SeeIt insight={lead} ctx={ctx} />
          </div>
        </article>
        {ctx.mode === "deck" ? <Phone screen={bidding.changes[0]!.screen} ctx={ctx} height={Math.round(Math.min(520, vh * 0.5))} /> : null}
      </div>
    </Frame>
  );
}

function InsightsMoreSlide({ ctx }: { ctx: SlideCtx }) {
  return (
    <Frame className="justify-center gap-6">
      <div>
        <Eyebrow>3 · Key insights and learning</Eyebrow>
        <Title highlight="learned.">What else I</Title>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        {insights.slice(1).map((ins, i) => (
          <article key={ins.kind} className="flex flex-col gap-4 rounded-[24px] border border-border bg-card px-6 py-6">
            <p className="w-fit rounded-full bg-chip px-3 py-1 font-display text-sm font-extrabold text-navy-900">
              Insight {i + 2} · {ins.kind}
            </p>
            <h3 className="font-display text-[clamp(1.4rem,2.2vw,2rem)] leading-[1.08] font-extrabold tracking-[-0.03em] text-navy-900 italic">{ins.headline}</h3>
            <InsightRows insight={ins} />
            <div className="mt-auto">
              <SeeIt insight={ins} ctx={ctx} />
            </div>
          </article>
        ))}
      </div>
    </Frame>
  );
}

function NextSlide() {
  return (
    <Frame className="justify-center gap-6">
      <div>
        <Eyebrow>4 · Impact and what comes next</Eyebrow>
        <Title highlight={next.highlight}>{next.title}</Title>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-[24px] bg-lime-400 px-6 py-6 text-navy-900">
          <p className="font-display text-sm font-bold tracking-[0.14em] uppercase">Already happening</p>
          <p className="mt-3 font-display text-[clamp(1.4rem,2.2vw,2rem)] leading-[1.1] font-extrabold tracking-[-0.03em] italic">{next.already}</p>
        </div>
        <div className="rounded-[24px] border border-border bg-card px-6 py-6">
          <p className="font-display text-sm font-bold tracking-[0.14em] text-teal-500 uppercase">Next steps</p>
          <ol className="mt-3 space-y-4">
            {next.steps.map((s, i) => (
              <li key={s.head} className="flex gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-navy-900 font-display font-extrabold text-white">{i + 1}</span>
                <div>
                  <p className="font-display text-lg font-bold text-navy-900">{s.head}</p>
                  {"when" in s ? <p className="text-sm font-semibold text-teal-500">{s.when}</p> : null}
                  <p className="mt-0.5 leading-snug text-ink-500">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-[24px] border border-border bg-card px-6 py-6">
          <p className="font-display text-sm font-bold tracking-[0.14em] text-teal-500 uppercase">Open questions</p>
          <ul className="mt-3 space-y-3">
            {next.questions.map((q) => (
              <li key={q} className="flex gap-2.5 leading-snug text-navy-900">
                <span className="font-display font-extrabold text-teal-500" aria-hidden="true">?</span>
                {q}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-card bg-navy-900 px-6 py-4 text-white">
        <p className="font-display text-lg font-bold">Thank you. Try the whole journey yourself:</p>
        <a
          href={next.demoHref}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-lime-400 px-5 py-2.5 font-display font-extrabold text-navy-900 hover:brightness-105 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Open the full demo <ExternalLink className="size-4" aria-hidden="true" />
        </a>
      </div>
    </Frame>
  );
}

/** Last slide at the fair: everyone scans, votes on businesses to ask, and tries a practice bid. */
function ScanSlide() {
  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "",
  );
  const url = origin ? `${origin}/fair` : "";
  return (
    <Frame className="justify-center">
      <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
        <div>
          <Eyebrow>Your turn</Eyebrow>
          <Title highlight="ask?">Which businesses should we</Title>
          <p className="mt-4 max-w-[40ch] text-xl leading-snug text-ink-500">
            Scan the code to vote on the local businesses we should ask to donate, then try a practice bid against everyone
            here. Everything we raise goes to <strong className="text-navy-900">{CHARITY.name}</strong>.
          </p>
          <ol className="mt-6 space-y-2 font-display text-lg font-bold text-navy-900">
            <li>
              <span className="text-teal-500">1.</span> Learn what Outbid is (20 seconds)
            </li>
            <li>
              <span className="text-teal-500">2.</span> Vote: who should we ask?
            </li>
            <li>
              <span className="text-teal-500">3.</span> Bid on a practice item. No real money
            </li>
          </ol>
        </div>
        <div className="flex flex-col items-center rounded-[28px] border border-border bg-card px-8 py-7 shadow-xl">
          {url ? <QRCode value={url} size={260} label="QR code to open the Outbid fair app" /> : <div className="size-[260px]" />}
          <p className="mt-3 font-display text-lg font-extrabold text-navy-900">{url.replace(/^https?:\/\//, "")}</p>
          <p className="text-sm text-ink-500">Point your phone camera here</p>
        </div>
      </div>
    </Frame>
  );
}
