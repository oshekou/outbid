"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  BellRing,
  Check,
  Crown,
  Gavel,
  GraduationCap,
  HeartHandshake,
  Lightbulb,
  Plus,
  School,
  ShieldCheck,
  Star,
  Store,
  User,
  Users,
  X,
} from "lucide-react";
import { BusinessLogo, ItemArt } from "@/components/app/ItemArt";
import { useToast } from "@/components/app/Toast";
import {
  Card,
  ChipGroup,
  GradientHeader,
  Headline,
  HeaderSubtitle,
  PageBody,
  PageShell,
  PrimaryButton,
  ProgressSteps,
  SecondaryButton,
  SectionLabel,
  TextArea,
  TextField,
} from "@/components/ui";
import { cn } from "@/lib/cn";
import { CHARITY, FAIR_IDEAS, MAX_PICKS, PRACTICE_ITEM } from "@/content/fair";
import { businessKey, type FairRole, type FairState, type Person, type WouldUse } from "@/lib/fair/logic";
import { plural, timeAgo } from "@/lib/format";

type Step = "welcome" | "vote" | "voted" | "bid" | "feedback" | "done";

const DEVICE_KEY = "outbid:fair-device";
const dollars = (c: number) => `$${(c / 100).toLocaleString("en-US")}`;

// ── This phone's random id (localStorage, read without effects) ──────────

let deviceCache: string | null = null;
function getDevice(): string {
  if (deviceCache) return deviceCache;
  try {
    deviceCache = localStorage.getItem(DEVICE_KEY);
    if (!deviceCache) {
      deviceCache = crypto.randomUUID();
      localStorage.setItem(DEVICE_KEY, deviceCache);
    }
  } catch {
    deviceCache ??= crypto.randomUUID();
  }
  return deviceCache;
}
const noop = () => () => {};
function useDevice() {
  return useSyncExternalStore(noop, getDevice, () => "");
}

type PostResult = { ok: true; state: FairState } | { ok: false; error: string; state?: FairState };

async function post(path: string, payload: unknown): Promise<PostResult> {
  try {
    const res = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const body = await res.json();
    return res.ok ? { ok: true, state: body as FairState } : { ok: false, error: body.error ?? "Something went wrong. Try again.", state: body.state };
  } catch {
    return { ok: false, error: "No connection. Try again in a moment." };
  }
}

/** The fair app: learn about Outbid, add a name, vote on businesses, try bidding, leave feedback. */
export function FairApp() {
  const device = useDevice();
  const toast = useToast();
  const [step, setStep] = useState<Step>("welcome");
  const [state, setState] = useState<FairState | null>(null);

  const refresh = useCallback(async () => {
    if (!device) return;
    try {
      const res = await fetch(`/api/fair/state?device=${device}`, { cache: "no-store" });
      if (res.ok) setState(await res.json());
    } catch {
      /* offline for a moment: keep the last state */
    }
  }, [device]);

  // Load once, then keep live while the vote results or the auction are on screen.
  useEffect(() => {
    const first = setTimeout(refresh, 0);
    if (step !== "voted" && step !== "bid") return () => clearTimeout(first);
    const t = setInterval(() => document.visibilityState === "visible" && refresh(), 3000);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, [refresh, step]);

  const go = (s: Step) => {
    setStep(s);
    document.querySelector<HTMLElement>("[data-app-scroll]")?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
  };

  const person = state?.me?.person ?? null;
  const progress = { welcome: 1, vote: 2, voted: 2, bid: 3, feedback: 4, done: 4 }[step];
  const common: Common = { device, progress, onError: (m: string) => toast(m, "error") };

  return (
    <PageShell className="animate-screen-in">
      {step === "welcome" ? (
        <Welcome
          {...common}
          person={person}
          onJoined={(s) => {
            setState(s);
            go(s.me?.person?.votedAt ? "voted" : "vote");
          }}
        />
      ) : null}
      {step === "vote" ? (
        <Vote
          {...common}
          person={person}
          onBack={() => go("welcome")}
          onVoted={(s) => {
            setState(s);
            go("voted");
          }}
        />
      ) : null}
      {step === "voted" ? <Voted state={state} progress={progress} onChange={() => go("vote")} onNext={() => go("bid")} /> : null}
      {step === "bid" ? <Bid {...common} state={state} setState={setState} onBack={() => go("voted")} onNext={() => go("feedback")} /> : null}
      {step === "feedback" ? (
        <FeedbackStep
          {...common}
          person={person}
          onBack={() => go("bid")}
          onSent={(s) => {
            setState(s);
            go("done");
          }}
        />
      ) : null}
      {step === "done" ? <Done state={state} onBid={() => go("bid")} onVotes={() => go("vote")} /> : null}
    </PageShell>
  );
}

type Common = { device: string; progress: number; onError: (m: string) => void };

function Header({ progress, onBack, children }: { progress: number; onBack?: () => void; children: React.ReactNode }) {
  return (
    <GradientHeader eyebrow={`Outbid × ${CHARITY.short}`} watermark>
      <div className="flex items-center gap-3">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="shrink-0 rounded-full bg-white/10 px-3 py-1 text-sm font-bold hover:bg-white/20 focus-visible:outline-3 focus-visible:outline-lime-400"
          >
            ← Back
          </button>
        ) : null}
        <ProgressSteps total={4} current={progress} className="flex-1" />
      </div>
      {children}
    </GradientHeader>
  );
}

// ── 1. Welcome, name and role ───────────────────────────────────────────

function Welcome({ device, progress, person, onJoined, onError }: Common & { person: Person | null; onJoined: (s: FairState) => void }) {
  const [name, setName] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const value = name ?? person?.name ?? "";

  const how = [
    { icon: <Store />, text: "Students ask local businesses to donate one item each." },
    { icon: <Gavel />, text: "Families and the community bid from their phones." },
    { icon: <ShieldCheck />, text: `Winners pay ${CHARITY.short} directly through Every.org. Nobody at school ever handles the money.` },
  ];

  async function start(role: FairRole) {
    if (!value.trim()) {
      setNameError("Type a name, initials or a nickname first");
      return;
    }
    setBusy(true);
    const r = await post("/api/fair/join", { deviceId: device, name: value, role });
    setBusy(false);
    if (!r.ok) {
      setNameError(r.error);
      onError(r.error);
    } else onJoined(r.state);
  }

  return (
    <>
      <Header progress={progress}>
        <Headline highlight="students.">Silent auctions run by</Headline>
        <HeaderSubtitle>Outbid is a silent auction app. Everything we raise goes to {CHARITY.name}.</HeaderSubtitle>
      </Header>
      <PageBody>
        <ol className="space-y-2.5">
          {how.map((h, i) => (
            <li key={h.text} className="flex items-start gap-3 rounded-card border border-border bg-card px-4 py-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-lime-400/30 text-green-700 [&>svg]:size-5" aria-hidden="true">
                {h.icon}
              </span>
              <p className="pt-1.5 leading-snug text-navy-900">
                <span className="font-display font-extrabold text-teal-500">{i + 1}. </span>
                {h.text}
              </p>
            </li>
          ))}
        </ol>
        <div className="flex gap-3 rounded-card bg-navy-900 px-5 py-4 text-white">
          <HeartHandshake className="mt-0.5 size-6 shrink-0 text-lime-400" aria-hidden="true" />
          <p className="leading-snug">
            <strong className="font-display">Why {CHARITY.short}?</strong> {CHARITY.about}
          </p>
        </div>
        <section className="space-y-4">
          <TextField
            label="Your name"
            icon={<User />}
            placeholder="Name, initials or a nickname"
            autoComplete="off"
            maxLength={30}
            value={value}
            onChange={(e) => {
              setName(e.target.value);
              setNameError(null);
            }}
            error={nameError}
            hint="Anything you like. Want to stay anonymous? Make one up. It's how we keep track of your feedback."
          />
          <div>
            <SectionLabel>I&apos;m a…</SectionLabel>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  ["student", "Student", <GraduationCap key="s" />],
                  ["teacher", "Teacher", <School key="t" />],
                ] as const
              ).map(([r, label, icon]) => (
                <button
                  key={r}
                  type="button"
                  disabled={busy}
                  onClick={() => start(r)}
                  className={cn(
                    "flex flex-col items-center gap-2 rounded-card border-[1.5px] px-3 py-5 font-display text-lg font-extrabold text-navy-900 transition active:scale-[0.98]",
                    "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-60 [&>svg]:size-8 [&>svg]:text-teal-500",
                    person?.role === r ? "border-lime-400 bg-lime-50" : "border-border bg-card hover:border-teal-500",
                  )}
                >
                  {icon}
                  {label}
                </button>
              ))}
            </div>
          </div>
        </section>
      </PageBody>
    </>
  );
}

// ── 2. Vote: type any business, or tap a popular Marin idea ─────────────

function Vote({ device, progress, person, onBack, onVoted, onError }: Common & { person: Person | null; onBack: () => void; onVoted: (s: FairState) => void }) {
  const [picks, setPicks] = useState<string[]>(person?.picks ?? []);
  const [draft, setDraft] = useState("");
  const [draftError, setDraftError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const full = picks.length >= MAX_PICKS;
  const has = (name: string) => picks.some((p) => businessKey(p) === businessKey(name));

  function add(raw: string) {
    const name = raw.trim().replace(/\s+/g, " ");
    if (businessKey(name).length < 2) return setDraftError("Type a business name");
    if (has(name)) return setDraftError("You already added that one");
    if (full) return setDraftError(`You can pick up to ${MAX_PICKS}. Remove one first.`);
    setPicks((p) => [...p, name.slice(0, 40)]);
    setDraft("");
    setDraftError(null);
  }

  function remove(name: string) {
    setPicks((p) => p.filter((x) => businessKey(x) !== businessKey(name)));
  }

  async function submit() {
    if (picks.length === 0) return onError("Add at least one business");
    setBusy(true);
    const r = await post("/api/fair/vote", { deviceId: device, picks });
    setBusy(false);
    if (r.ok) onVoted(r.state);
    else onError(r.error);
  }

  return (
    <>
      <Header progress={progress} onBack={onBack}>
        <Headline highlight="ask?">Who should we</Headline>
        <HeaderSubtitle>
          {person?.name ? `${person.name}, what` : "What"} would you love to bid on? Name a local business we should ask to donate for {CHARITY.short}. Up to {MAX_PICKS}.
        </HeaderSubtitle>
      </Header>
      <PageBody>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            add(draft);
          }}
          className="flex items-end gap-2.5"
        >
          <TextField
            className="min-w-0 flex-1"
            label="Your idea"
            icon={<Lightbulb />}
            placeholder="Shop, class, adventure…"
            autoComplete="off"
            enterKeyHint="done"
            maxLength={40}
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              setDraftError(null);
            }}
            error={draftError}
            disabled={full}
          />
          <SecondaryButton type="submit" variant="navy" className="w-auto shrink-0 px-5" icon={<Plus />} disabled={full || !draft.trim()}>
            Add
          </SecondaryButton>
        </form>
        <p className="-mt-3 text-sm text-ink-500">Your own ideas are the best ones: a favorite shop, restaurant, class or adventure.</p>

        <section aria-label="Your picks">
          <SectionLabel aside={`${picks.length} of ${MAX_PICKS}`}>Your picks</SectionLabel>
          {picks.length === 0 ? (
            <p className="rounded-card border border-dashed border-border px-4 py-5 text-center text-ink-500">
              Type your own idea above, or tap one below.
            </p>
          ) : (
            <ol className="space-y-2.5">
              {picks.map((name, i) => {
                const idea = FAIR_IDEAS.find((x) => businessKey(x.name) === businessKey(name));
                return (
                  <li key={businessKey(name)} className="animate-fade-in flex items-center gap-3 rounded-card border-[1.5px] border-lime-400 bg-lime-50 px-4 py-2.5">
                    <span className="w-5 font-display text-lg font-extrabold text-green-700">{i + 1}</span>
                    <BusinessLogo name={idea?.name ?? name} logo={idea?.logo ?? null} size="sm" className="border border-border" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display font-extrabold text-navy-900">{idea?.name ?? name}</span>
                      {idea ? <span className="block truncate text-xs text-ink-500">{idea.kind}</span> : null}
                    </span>
                    <button
                      type="button"
                      onClick={() => remove(name)}
                      aria-label={`Remove ${name}`}
                      className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-navy-900 hover:bg-chip focus-visible:outline-3 focus-visible:outline-blue-600"
                    >
                      <X className="size-4" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        <section>
          <SectionLabel>Need inspiration? Tap one</SectionLabel>
          <div className="grid grid-cols-2 gap-2.5" role="group" aria-label="Business ideas, tap to add">
            {FAIR_IDEAS.map((idea) => {
              const on = has(idea.name);
              return (
                <button
                  key={idea.name}
                  type="button"
                  aria-pressed={on}
                  disabled={!on && full}
                  onClick={() => (on ? remove(idea.name) : add(idea.name))}
                  className={cn(
                    "relative flex min-h-[4.75rem] flex-col items-start justify-center rounded-2xl px-3 py-2.5 text-left transition active:scale-[0.98]",
                    "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-40",
                    on ? "bg-navy-900 text-white" : "bg-chip text-navy-900 hover:bg-border",
                  )}
                >
                  <span className="pr-5 font-display text-[0.95rem] leading-tight font-extrabold">{idea.name}</span>
                  <span className={cn("mt-0.5 text-xs leading-snug", on ? "text-white/80" : "text-ink-500")}>{idea.kind}</span>
                  <span className={cn("absolute top-2 right-2", on ? "text-lime-400" : "text-teal-500")} aria-hidden="true">
                    {on ? <Check className="size-4" strokeWidth={3} /> : <Plus className="size-4" />}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <PrimaryButton onClick={submit} disabled={busy || picks.length === 0}>
          {person?.votedAt ? "Update my votes" : "Send my votes"}
        </PrimaryButton>
      </PageBody>
    </>
  );
}

// ── 2b. Vote results ────────────────────────────────────────────────────

function Voted({ state, progress, onChange, onNext }: { state: FairState | null; progress: number; onChange: () => void; onNext: () => void }) {
  const total = state?.voters.total ?? 0;
  const max = Math.max(1, ...(state?.businesses.map((b) => b.votes) ?? [1]));
  const mine = new Set((state?.me?.person?.picks ?? []).map(businessKey));
  const shown = (state?.businesses ?? []).filter((b) => b.votes > 0).slice(0, 8);
  return (
    <>
      <Header progress={progress}>
        <Headline highlight="voted!">You</Headline>
        <HeaderSubtitle>
          {total <= 1 ? "You're the first voter." : `You're one of ${total} people who've voted so far.`} Here&apos;s how it&apos;s looking, live.
        </HeaderSubtitle>
      </Header>
      <PageBody>
        <ul className="space-y-3">
          {shown.map((b, i) => (
            <li key={b.key} className="rounded-card border border-border bg-card px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="w-5 font-display text-lg font-extrabold text-blue-600">{i + 1}</span>
                <BusinessLogo name={b.name} logo={b.logo} size="sm" className="border border-border" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display font-extrabold text-navy-900">{b.name}</span>
                  <span className="block text-xs text-ink-500">
                    {mine.has(b.key) ? <strong className="text-green-700">Your pick · </strong> : null}
                    {b.students} student{b.students === 1 ? "" : "s"} · {b.teachers} teacher{b.teachers === 1 ? "" : "s"}
                  </span>
                </span>
                <span className="font-display text-xl font-extrabold text-navy-900">{b.votes}</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-chip" aria-hidden="true">
                <div className="bg-bar-gradient h-full rounded-full transition-all duration-700" style={{ width: `${(b.votes / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
        <PrimaryButton onClick={onNext} variant="gradient">
          Next: try bidding
        </PrimaryButton>
        <button type="button" onClick={onChange} className="w-full py-1 text-sm font-bold text-blue-600">
          Change my votes
        </button>
      </PageBody>
    </>
  );
}

// ── 3. Practice bid (shared by everyone at the fair) ─────────────────────

function Bid({
  device,
  progress,
  state,
  setState,
  onBack,
  onNext,
  onError,
}: Common & { state: FairState | null; setState: (s: FairState) => void; onBack: () => void; onNext: () => void }) {
  const toast = useToast();
  const [choice, setChoice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const wasLeading = useRef<boolean | null>(null);

  const a = state?.auction;
  const me = state?.me;
  const min = a?.minimumCents ?? PRACTICE_ITEM.startCents;
  const options = [min, min + PRACTICE_ITEM.incrementCents, min + PRACTICE_ITEM.incrementCents * 3];
  const selected = Number(choice && options.includes(Number(choice)) ? choice : options[0]);
  const outbid = !!me?.myTopCents && !me.leading;

  // Someone at the fair just outbid this phone: tell them, like the real app's text.
  useEffect(() => {
    if (!me) return;
    if (wasLeading.current === true && !me.leading && a?.top) toast(`${a.top.name} outbid you with ${dollars(a.top.amountCents)}!`, "error");
    wasLeading.current = me.leading;
  }, [me, a?.top, toast]);

  async function bid() {
    setBusy(true);
    const r = await post("/api/fair/bid", { deviceId: device, amountCents: selected });
    setBusy(false);
    if (!r.ok) {
      onError(r.error);
      if (r.state) setState(r.state);
    } else {
      wasLeading.current = true;
      setState(r.state);
      setChoice(null);
      toast(`You're winning at ${dollars(selected)}!`);
    }
  }

  return (
    <>
      <Header progress={progress} onBack={onBack}>
        <Headline highlight="bidding feels like.">See what</Headline>
        <HeaderSubtitle>Practice round: everyone at the fair bids on this one item. No real money, just bragging rights.</HeaderSubtitle>
      </Header>
      <PageBody className="space-y-5">
        <ItemArt art={PRACTICE_ITEM.art} photo={null} className="h-36">
          <BusinessLogo name={PRACTICE_ITEM.businessName} logo={PRACTICE_ITEM.logo} size="lg" className="absolute top-3 left-3" />
          <span className="absolute right-3 bottom-3 rounded-full bg-navy-900/80 px-3 py-1 text-xs font-extrabold tracking-[0.16em] text-white uppercase">
            Practice
          </span>
        </ItemArt>
        <div>
          <h2 className="font-display text-2xl leading-tight font-extrabold tracking-[-0.03em] text-navy-900">
            {PRACTICE_ITEM.title}
          </h2>
          <p className="text-ink-500">
            From {PRACTICE_ITEM.businessName}. In the real auction, this money would go to {CHARITY.short}.
          </p>
        </div>

        <Card className="flex items-center justify-between px-5 py-4">
          <div className="min-w-0">
            <p className="section-label text-ink-500">{a?.top ? "Top bid" : "Starting bid"}</p>
            <p key={a?.top?.amountCents ?? 0} className="animate-bump font-display text-4xl font-extrabold tracking-[-0.03em] text-blue-600">
              {dollars(a?.top?.amountCents ?? PRACTICE_ITEM.startCents)}
            </p>
            <p className="truncate text-sm text-ink-500">{a?.top ? `by ${a.top.name} (${a.top.role})` : "No bids yet. Be first!"}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className="font-display text-2xl font-extrabold text-navy-900">{a?.bidCount ?? 0}</p>
            <p className="text-sm text-ink-500">
              {(a?.bidCount ?? 0) === 1 ? "bid" : "bids"} from {plural(a?.bidders ?? 0, "person", "people")}
            </p>
          </div>
        </Card>

        {me?.leading ? (
          <div className="flex items-center gap-3 rounded-card border-[1.5px] border-lime-400 bg-lime-50 px-4 py-3 text-navy-900" role="status">
            <Crown className="size-6 shrink-0 text-green-700" aria-hidden="true" />
            <p>
              <strong>You&apos;re winning, {me.person?.name}!</strong> We&apos;d text you if someone outbids you.
            </p>
          </div>
        ) : outbid ? (
          <div className="flex items-center gap-3 rounded-card bg-navy-900 px-4 py-3 text-white" role="status">
            <BellRing className="size-6 shrink-0 text-[#FFC93C]" aria-hidden="true" />
            <p>
              <strong>You&apos;ve been outbid!</strong> Your best was {dollars(me!.myTopCents!)}. Take it back?
            </p>
          </div>
        ) : null}

        <ChipGroup
          label="Bid amount"
          layout="fill"
          value={String(selected)}
          onChange={setChoice}
          options={options.map((o) => ({ value: String(o), label: dollars(o) }))}
        />
        <PrimaryButton onClick={bid} disabled={busy || !state}>
          Bid {dollars(selected)}
        </PrimaryButton>
        <p className="-mt-2 text-center text-sm text-ink-500">
          You bid as <strong className="text-navy-900">{me?.person?.name ?? "…"}</strong>. Nothing is charged.
        </p>

        {a && a.recent.length > 0 ? (
          <section>
            <SectionLabel>Latest bids</SectionLabel>
            <ul className="divide-y divide-border rounded-card border border-border bg-card">
              {a.recent.map((r) => (
                <li key={r.at + r.name} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <span className="min-w-0">
                    <span className="block truncate font-display font-bold text-navy-900">{r.name}</span>
                    <span className="block text-xs text-ink-500">
                      {r.role} · {timeAgo(r.at)}
                    </span>
                  </span>
                  <span className="font-display text-lg font-extrabold text-navy-900">{dollars(r.amountCents)}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <SecondaryButton onClick={onNext} variant="navy" arrow>
          Next: quick feedback
        </SecondaryButton>
      </PageBody>
    </>
  );
}

// ── 4. Feedback ─────────────────────────────────────────────────────────

const RATINGS = ["Not for me", "Meh", "It's OK", "Pretty cool", "Love it"];

function FeedbackStep({ device, progress, person, onBack, onSent, onError }: Common & { person: Person | null; onBack: () => void; onSent: (s: FairState) => void }) {
  const [rating, setRating] = useState(person?.feedback?.rating ?? 0);
  const [wouldUse, setWouldUse] = useState<WouldUse | null>(person?.feedback?.wouldUse ?? null);
  const [comment, setComment] = useState(person?.feedback?.comment ?? "");
  const [busy, setBusy] = useState(false);
  const teacher = person?.role === "teacher";
  const question = teacher ? "Would your class take part?" : "Would you ask a local business (with a friend)?";

  async function send() {
    if (!rating) return onError("Tap a star rating first");
    if (!wouldUse) return onError(`Answer: ${question}`);
    setBusy(true);
    const r = await post("/api/fair/feedback", { deviceId: device, rating, wouldUse, comment: comment.trim() || null });
    setBusy(false);
    if (r.ok) onSent(r.state);
    else onError(r.error);
  }

  return (
    <>
      <Header progress={progress} onBack={onBack}>
        <Headline highlight="think?">What did you</Headline>
        <HeaderSubtitle>Three quick questions. Your answers shape what I build next.</HeaderSubtitle>
      </Header>
      <PageBody>
        <section>
          <SectionLabel>How do you feel about Outbid?</SectionLabel>
          <div className="flex justify-between gap-1" role="radiogroup" aria-label="Rating from 1 to 5">
            {RATINGS.map((label, i) => {
              const n = i + 1;
              return (
                <button
                  key={label}
                  type="button"
                  role="radio"
                  aria-checked={rating === n}
                  aria-label={`${n} of 5: ${label}`}
                  onClick={() => setRating(n)}
                  className="grid size-14 place-items-center rounded-2xl transition hover:bg-chip focus-visible:outline-3 focus-visible:outline-blue-600"
                >
                  <Star className={cn("size-10", n <= rating ? "fill-lime-400 text-green-700" : "text-border")} strokeWidth={1.75} aria-hidden="true" />
                </button>
              );
            })}
          </div>
          <p className="mt-1 h-5 text-center font-display font-bold text-navy-900" aria-live="polite">
            {rating ? RATINGS[rating - 1] : ""}
          </p>
        </section>
        <section>
          <SectionLabel>{question}</SectionLabel>
          <ChipGroup
            label={question}
            layout="fill"
            value={wouldUse}
            onChange={setWouldUse}
            options={[
              { value: "yes", label: "Yes!" },
              { value: "maybe", label: "Maybe" },
              { value: "no", label: "Not really" },
            ]}
          />
        </section>
        <TextArea
          label="What would make it better?"
          aside="optional"
          rows={4}
          maxLength={500}
          placeholder="Ideas, worries, businesses to ask, anything…"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
        <PrimaryButton onClick={send} disabled={busy}>
          {person?.feedback ? "Update my feedback" : "Send feedback"}
        </PrimaryButton>
      </PageBody>
    </>
  );
}

// ── 5. Thank you ────────────────────────────────────────────────────────

function Done({ state, onBid, onVotes }: { state: FairState | null; onBid: () => void; onVotes: () => void }) {
  const top = state?.businesses[0];
  const person = state?.me?.person;
  return (
    <>
      <GradientHeader eyebrow={`Outbid × ${CHARITY.short}`} watermark>
        <Headline highlight={`${person?.name ?? "you"}!`}>Thank you,</Headline>
        <HeaderSubtitle>
          In the real auction, the winner pays {CHARITY.short} directly and gets a prize pass to redeem at the business.
        </HeaderSubtitle>
      </GradientHeader>
      <PageBody>
        <div className="grid grid-cols-2 gap-3">
          <Card className="px-4 py-4">
            <Users className="size-6 text-teal-500" aria-hidden="true" />
            <p className="mt-2 font-display text-3xl font-extrabold text-blue-600">{state?.voters.total ?? 0}</p>
            <p className="text-sm text-ink-500">people have voted</p>
          </Card>
          <Card className="px-4 py-4">
            <Gavel className="size-6 text-teal-500" aria-hidden="true" />
            <p className="mt-2 font-display text-3xl font-extrabold text-blue-600">{state?.auction.bidCount ?? 0}</p>
            <p className="text-sm text-ink-500">practice bids</p>
          </Card>
        </div>
        {top && top.votes > 0 ? (
          <p className="rounded-card bg-lime-50 px-4 py-3 text-navy-900">
            Leading so far: <strong>{top.name}</strong> with {top.votes} vote{top.votes === 1 ? "" : "s"}.
          </p>
        ) : null}
        <div className="rounded-card bg-navy-900 px-5 py-5 text-white">
          <p className="font-display text-xl font-extrabold italic">
            {person?.role === "teacher" ? "Want your class in the competition?" : "Want to help ask a business?"}
          </p>
          <p className="mt-1 text-white/85">
            {person?.role === "teacher"
              ? "Grades compete on points per person, and teachers have their own team. Come talk to me at the table."
              : "You'd get a personal QR card, a cheat sheet and points for your grade. Come talk to me at the table."}
          </p>
        </div>
        <PrimaryButton href="/demo" variant="gradient">
          See the whole app
        </PrimaryButton>
        <div className="grid grid-cols-2 gap-3">
          <SecondaryButton onClick={onBid}>Back to bidding</SecondaryButton>
          <SecondaryButton onClick={onVotes}>Edit my votes</SecondaryButton>
        </div>
      </PageBody>
    </>
  );
}
