"use client";

import { useCallback, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, CircleCheck, CircleX, HeartHandshake, PencilLine } from "lucide-react";
import { Logo, QRCode } from "@/components/ui";
import { cn } from "@/lib/cn";
import { fairJoinUrl } from "@/content/fair";
import {
  chapter1,
  chapter2,
  chapter3,
  chapter4,
  learned,
  learnedTitle,
  STORY_SLIDES,
  storyTitle,
  type Text,
} from "@/content/story";

const noop = () => () => {};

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

function useWide() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia("(min-width: 1024px) and (min-height: 600px)");
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia("(min-width: 1024px) and (min-height: 600px)").matches,
    () => false,
  );
}

/**
 * The storyboard: the story of the project in four chapters, ending with a QR code
 * for feedback. Slides with arrow keys on a big screen; one scrolling page on a phone.
 */
export function StoryDeck() {
  const hash = useHash();
  const wide = useWide();
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const found = STORY_SLIDES.findIndex((s) => s.id === hash);
  const index = found < 0 ? 0 : found;

  const go = useCallback((i: number) => {
    const n = Math.max(0, Math.min(STORY_SLIDES.length - 1, i));
    window.location.hash = STORY_SLIDES[n]!.id;
  }, []);

  useEffect(() => {
    if (!wide) return;
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (["ArrowRight", "PageDown", " "].includes(e.key)) {
        e.preventDefault();
        go(index + 1);
      } else if (["ArrowLeft", "PageUp"].includes(e.key)) {
        e.preventDefault();
        go(index - 1);
      } else if (e.key === "Home") go(0);
      else if (e.key === "End") go(STORY_SLIDES.length - 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [wide, index, go]);

  const slides = [<TitleSlide key="t" />, <WhySlide key="w" />, <BeganSlide key="b" />, <WorkedSlide key="k" />, <LearnedSlide key="l" />, <FeedbackSlide key="f" />];

  if (!hydrated) return <div className="fullpage-root h-dvh bg-surface" />;

  if (!wide) {
    return (
      <div className="fullpage-root bg-surface">
        {slides.map((s, i) => (
          <section key={STORY_SLIDES[i]!.id} id={STORY_SLIDES[i]!.id} aria-label={STORY_SLIDES[i]!.title} className="border-b border-border">
            {s}
          </section>
        ))}
      </div>
    );
  }

  return (
    <div className="fullpage-root flex h-dvh flex-col bg-surface">
      <header className="flex items-center justify-between border-b border-border bg-card px-8 py-3">
        <Logo variant="color" width={120} />
        <nav aria-label="Chapters" className="flex gap-1.5">
          {STORY_SLIDES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => go(i)}
              aria-current={i === index ? "step" : undefined}
              className={cn(
                "rounded-full px-3.5 py-1.5 font-display text-sm font-bold transition",
                i === index ? "bg-navy-900 text-white" : "bg-chip text-navy-800 hover:bg-border",
              )}
            >
              {s.title}
            </button>
          ))}
        </nav>
        <span className="font-display text-sm font-bold text-ink-500">
          {index + 1} / {STORY_SLIDES.length}
        </span>
      </header>
      <main className="relative min-h-0 flex-1 overflow-y-auto" aria-live="polite">
        <section key={index} className="animate-fade-in min-h-full" aria-label={`Slide ${index + 1}: ${STORY_SLIDES[index]!.title}`}>
          {slides[index]}
        </section>
      </main>
      <footer className="flex items-center justify-between border-t border-border bg-card px-8 py-3">
        <span className="text-sm text-ink-500">← → to move</span>
        <div className="flex gap-2">
          <NavButton label="Previous slide" onClick={() => go(index - 1)} disabled={index === 0}>
            <ChevronLeft className="size-5" aria-hidden="true" />
          </NavButton>
          <NavButton label="Next slide" onClick={() => go(index + 1)} disabled={index === STORY_SLIDES.length - 1}>
            <ChevronRight className="size-5" aria-hidden="true" />
          </NavButton>
        </div>
      </footer>
    </div>
  );
}

function NavButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="grid size-11 place-items-center rounded-full border border-border bg-card text-navy-900 hover:bg-chip disabled:opacity-30"
    >
      {children}
    </button>
  );
}

// ── Building blocks ─────────────────────────────────────────────────────

function Frame({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto flex min-h-full w-full max-w-[1200px] flex-col justify-center px-5 py-10 lg:px-10", className)}>{children}</div>;
}

function Heading({ eyebrow, title, highlight }: { eyebrow: string; title: string; highlight: string }) {
  return (
    <div>
      <p className="font-display text-sm font-bold tracking-[0.14em] text-teal-500 uppercase">{eyebrow}</p>
      <h2 className="mt-1 font-display text-[clamp(2.1rem,4vw,3.6rem)] leading-[1.02] font-extrabold tracking-[-0.04em] text-navy-900 italic">
        {title} <span className="text-teal-500">{highlight}</span>
      </h2>
    </div>
  );
}

/** Real text, or a clearly marked space for Olivia's own words. */
function Say({ t, className }: { t: Text; className?: string }) {
  if ("text" in t) return <p className={cn("leading-snug text-navy-900", className)}>{t.text}</p>;
  return (
    <p className={cn("flex items-start gap-2 rounded-2xl border-2 border-dashed border-[#E0A800] bg-[#FFF8E1] px-4 py-3 text-[#6B4700]", className)}>
      <PencilLine className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <span>
        <strong>Olivia to add:</strong> {t.todo}
      </span>
    </p>
  );
}

// ── Slides ──────────────────────────────────────────────────────────────

function TitleSlide() {
  return (
    <div className="bg-header-gradient flex min-h-full items-center text-white">
      <Frame>
        <Logo width={200} />
        <p className="mt-10 font-display text-lg font-bold text-lime-400">{storyTitle.eyebrow}</p>
        <h1 className="mt-2 font-display text-[clamp(3rem,7vw,6rem)] leading-[0.95] font-extrabold tracking-[-0.05em] italic">
          {storyTitle.title} <span className="text-lime-400">{storyTitle.highlight}</span>
        </h1>
        <p className="mt-5 max-w-[42ch] text-xl text-white/90">{storyTitle.sub}</p>
      </Frame>
    </div>
  );
}

function WhySlide() {
  return (
    <Frame className="gap-7">
      <Heading eyebrow={chapter1.eyebrow} title={chapter1.title} highlight={chapter1.highlight} />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-[24px] bg-navy-900 px-6 py-6 text-white">
          <p className="flex items-center gap-2 font-display text-sm font-bold tracking-[0.14em] text-lime-400 uppercase">
            <HeartHandshake className="size-5" aria-hidden="true" /> St. Jude
          </p>
          <p className="text-xl leading-snug">{chapter1.stJude}</p>
          <div className="rounded-2xl bg-white p-1 [&_p]:m-0">
            <Say t={chapter1.myReason} className="text-lg" />
          </div>
        </div>
        <div className="space-y-3 rounded-[24px] border border-border bg-card px-6 py-6">
          <p className="font-display text-sm font-bold tracking-[0.14em] text-teal-500 uppercase">About me</p>
          {chapter1.background.map((t, i) => (
            <Say key={i} t={t} className="text-lg" />
          ))}
        </div>
      </div>
    </Frame>
  );
}

function BeganSlide() {
  return (
    <Frame className="gap-7">
      <Heading eyebrow={chapter2.eyebrow} title={chapter2.title} highlight={chapter2.highlight} />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-4">
          <p className="rounded-[24px] bg-lime-400 px-6 py-5 font-display text-[clamp(1.15rem,1.7vw,1.5rem)] leading-snug font-bold text-navy-900">
            {chapter2.spark}
          </p>
          <Say t={chapter2.sparkMoment} className="text-lg" />
        </div>
        <ol className="relative space-y-3 border-l-4 border-teal-500/30 pl-6">
          {chapter2.timeline.map((s) => (
            <li key={s.when} className="relative">
              <span className="absolute top-1.5 -left-[34px] size-4 rounded-full border-4 border-surface bg-teal-500" aria-hidden="true" />
              <p className="font-display text-sm font-bold tracking-[0.12em] text-teal-500 uppercase">{s.when}</p>
              <p className="text-lg leading-snug text-navy-900">{s.what}</p>
            </li>
          ))}
        </ol>
      </div>
    </Frame>
  );
}

function WorkedSlide() {
  return (
    <Frame className="gap-7">
      <Heading eyebrow={chapter3.eyebrow} title={chapter3.title} highlight={chapter3.highlight} />
      <div className="grid gap-6 lg:grid-cols-2">
        <List title="What worked" items={chapter3.worked} good />
        <List title="What didn't (and what I changed)" items={chapter3.didnt} />
      </div>
      <Say t={chapter3.personal} className="text-lg" />
    </Frame>
  );
}

function List({ title, items, good }: { title: string; items: string[]; good?: boolean }) {
  return (
    <div className={cn("rounded-[24px] px-6 py-6", good ? "bg-lime-50" : "border border-border bg-card")}>
      <p className={cn("font-display text-sm font-bold tracking-[0.14em] uppercase", good ? "text-green-700" : "text-navy-800")}>{title}</p>
      <ul className="mt-3 space-y-3">
        {items.map((t) => (
          <li key={t} className="flex gap-3 text-lg leading-snug text-navy-900">
            {good ? (
              <CircleCheck className="mt-1 size-5 shrink-0 text-green-500" aria-hidden="true" />
            ) : (
              <CircleX className="mt-1 size-5 shrink-0 text-ink-500" aria-hidden="true" />
            )}
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function LearnedSlide() {
  return (
    <Frame className="gap-7">
      <Heading eyebrow={learnedTitle.eyebrow} title={learnedTitle.title} highlight={learnedTitle.highlight} />
      <div className="grid gap-5 lg:grid-cols-3">
        {learned.map((i, n) => (
          <article key={i.kind} className={cn("rounded-[24px] px-6 py-6", n === 0 ? "bg-navy-900 text-white" : "border border-border bg-card text-navy-900")}>
            <p className={cn("font-display text-sm font-bold tracking-[0.14em] uppercase", n === 0 ? "text-lime-400" : "text-teal-500")}>{i.kind}</p>
            <h3 className="mt-2 font-display text-[clamp(1.2rem,1.6vw,1.5rem)] leading-tight font-extrabold italic">{i.headline}</h3>
            <p className={cn("mt-3 leading-snug", n === 0 ? "text-white/85" : "text-ink-500")}>
              <strong>I used to think</strong> {i.usedToThink} <strong>I learned</strong> {i.learned}
            </p>
            {i.quote ? <p className="mt-3 font-display font-bold italic">&ldquo;{i.quote}&rdquo;</p> : null}
          </article>
        ))}
      </div>
    </Frame>
  );
}

function FeedbackSlide() {
  const origin = useSyncExternalStore(noop, () => window.location.origin, () => "");
  const url = fairJoinUrl(origin);
  return (
    <Frame>
      <div className="grid items-center gap-10 lg:grid-cols-[1fr_auto]">
        <div>
          <Heading eyebrow={chapter4.eyebrow} title={chapter4.title} highlight={chapter4.highlight} />
          <p className="mt-4 max-w-[44ch] text-xl leading-snug text-ink-500">{chapter4.body}</p>
          <ol className="mt-6 space-y-2 font-display text-lg font-bold text-navy-900">
            {chapter4.steps.map((s, i) => (
              <li key={s}>
                <span className="text-teal-500">{i + 1}.</span> {s}
              </li>
            ))}
          </ol>
        </div>
        <div className="flex flex-col items-center rounded-[28px] border border-border bg-card px-8 py-7 shadow-xl">
          {url ? <QRCode value={url} size={280} label="QR code to give feedback on Outbid" /> : <div className="size-[280px]" />}
          <p className="mt-3 font-display text-lg font-extrabold text-navy-900">{url.replace(/^https?:\/\//, "")}</p>
          <p className="text-sm text-ink-500">Point your phone camera here</p>
        </div>
      </div>
    </Frame>
  );
}
