"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Music, Sparkle, Star, Trophy, UsersRound, Volleyball } from "lucide-react";
import { BottomSheet } from "@/components/app/BottomSheet";
import { NotFound, ScreenSkeleton } from "@/components/app/States";
import { useToast } from "@/components/app/Toast";
import {
  Callout,
  GradientHeader,
  Headline,
  HeaderSubtitle,
  IconTile,
  ListCard,
  ListRow,
  PageBody,
  PrimaryButton,
  SecondaryButton,
  SectionLabel,
  TextField,
  type TileTone,
} from "@/components/ui";
import { cn } from "@/lib/cn";
import { createSquad, DataError, joinAuction, joinInput, listSquads, listTeams, MAX_SQUAD_SIZE } from "@/lib/data";
import { useData } from "@/lib/data/hooks";
import { setViewer } from "@/lib/session";
import type { SquadIcon } from "@/lib/types";
import { Screen, useAuction, useRouteParams } from "./shared";

export const SQUAD_ICONS: Record<SquadIcon, { icon: typeof Star; tone: TileTone }> = {
  ball: { icon: Volleyball, tone: "lime" },
  sparkle: { icon: Sparkle, tone: "mint" },
  star: { icon: Star, tone: "sky" },
  music: { icon: Music, tone: "sky" },
  trophy: { icon: Trophy, tone: "lime" },
  users: { icon: UsersRound, tone: "mint" },
};

/**
 * Screen 03: a student signs up in two short steps.
 * 1. Name + class: your grade is your class team.
 * 2. Team up: join a friend's squad (up to 5 people: you + 4 friends), start one, or go solo.
 * Demo tour shortcuts: `?name=` fills the name, `?class=seniors` picks the senior class,
 * `?step=team` opens step 2 with demo details filled in, and `?squad=` picks a squad there.
 */
export function Join() {
  const { auction: slug } = useRouteParams<"auction">();
  const params = useSearchParams();
  const demoTeamStep = params.get("step") === "team";
  const demoSeniors = demoTeamStep || params.get("class") === "seniors";
  const auction = useAuction(slug);
  const teams = useData(async () => (auction ? listTeams(auction.id) : []), [auction?.id]);
  const router = useRouter();
  const toast = useToast();

  const [name, setName] = useState(params.get("name") ?? (demoTeamStep ? "Olivia S." : ""));
  const [teamId, setTeamId] = useState<string | null>(null);
  const [stage, setStage] = useState<"you" | "team">(demoTeamStep ? "team" : "you");
  const [squadId, setSquadId] = useState<string | null>(params.get("squad"));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [creating, setCreating] = useState(false);
  const [squadName, setSquadName] = useState("");

  // The demo shortcut lands on step 2 in the senior class.
  const seniors = teams?.find((t) => t.kind === "grade");
  const effectiveTeamId = teamId ?? (demoSeniors ? (seniors?.id ?? null) : null);

  const squads = useData(async () => (effectiveTeamId ? listSquads(effectiveTeamId) : []), [effectiveTeamId]);

  if (auction === undefined || teams === undefined) return <ScreenSkeleton />;
  if (auction === null) return <NotFound what="auction" />;

  const grades = teams.filter((t) => t.kind === "grade");
  const faculty = teams.find((t) => t.kind === "faculty");
  const team = teams.find((t) => t.id === effectiveTeamId);
  const squad = squads?.find((s) => s.id === squadId);

  function validate(): boolean {
    const r = joinInput.safeParse({ displayName: name, teamId: effectiveTeamId ?? "", squadId: null });
    if (!r.success) {
      setErrors(Object.fromEntries(r.error.issues.map((i) => [String(i.path[0]), i.message])));
      return false;
    }
    setErrors({});
    return true;
  }

  function next() {
    if (!validate()) return;
    // Teachers don't form squads; they join Faculty & Staff straight away.
    if (team?.kind === "faculty") return join(null);
    setStage("team");
  }

  async function join(chosenSquadId: string | null) {
    if (!validate()) return setStage("you");
    try {
      const s = await joinAuction(auction!.id, { displayName: name, teamId: effectiveTeamId!, squadId: chosenSquadId });
      setViewer({ role: "student", studentId: s.id });
      toast(chosenSquadId ? `You're in, ${s.displayName}. Welcome to ${squad?.name ?? "the squad"}!` : `You're in, ${s.displayName}`);
      router.push(`/a/${slug}/ask`);
    } catch (e) {
      toast(e instanceof DataError ? e.message : "Something went wrong", "error");
    }
  }

  async function addSquad() {
    if (!effectiveTeamId || squadName.trim().length < 2) return;
    const sq = await createSquad(effectiveTeamId, squadName, "users", null);
    setSquadId(sq.id);
    setSquadName("");
    setCreating(false);
    toast(`${sq.name} created. Invite up to ${MAX_SQUAD_SIZE - 1} friends.`);
  }

  if (stage === "team" && team) {
    return (
      <Screen>
        <GradientHeader eyebrow="Step 2 of 2" watermark>
          <Headline highlight="up.">Team</Headline>
          <HeaderSubtitle>
            You&apos;re on the {team.name} team. Form a squad with up to {MAX_SQUAD_SIZE - 1} friends, or go solo and still count for your class.
          </HeaderSubtitle>
        </GradientHeader>
        <PageBody>
          <section className="animate-fade-in">
            <SectionLabel aside={`up to ${MAX_SQUAD_SIZE} each`}>Squads in {team.name}</SectionLabel>
            {squads && squads.length > 0 ? (
              <ListCard role="radiogroup" aria-label="Squad">
                {squads.map((sq) => {
                  const I = SQUAD_ICONS[sq.icon] ?? SQUAD_ICONS.users;
                  const full = sq.memberCount >= MAX_SQUAD_SIZE;
                  return (
                    <ListRow
                      key={sq.id}
                      role={full ? undefined : "radio"}
                      selected={sq.id === squadId}
                      onClick={full ? undefined : () => setSquadId(sq.id === squadId ? null : sq.id)}
                      leading={
                        <IconTile tone={I.tone}>
                          <I.icon />
                        </IconTile>
                      }
                      title={sq.name}
                      meta={full ? "Full" : `${sq.memberCount} of ${MAX_SQUAD_SIZE}`}
                    />
                  );
                })}
              </ListCard>
            ) : (
              <p className="rounded-card border border-dashed border-border px-4 py-5 text-center text-ink-500">
                No squads in {team.name} yet. Start one!
              </p>
            )}
          </section>

          <div className="grid grid-cols-2 gap-3">
            {auction.allowCustomSquads ? <SecondaryButton onClick={() => setCreating(true)}>+ Start a squad</SecondaryButton> : <span />}
            <SecondaryButton variant="navy" arrow onClick={() => join(squadId)}>
              {squadId ? "Join squad" : "Go solo"}
            </SecondaryButton>
          </div>

          <Callout>Ask businesses together: going with friends makes it easier, and every point counts for your squad and your class.</Callout>

          <button
            type="button"
            onClick={() => setStage("you")}
            className="w-full py-2 text-center font-display font-bold text-ink-500 hover:text-navy-900"
          >
            Back
          </button>
        </PageBody>

        <BottomSheet open={creating} onClose={() => setCreating(false)} title="Name your squad">
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              addSquad();
            }}
          >
            <p className="text-ink-500">
              You and up to {MAX_SQUAD_SIZE - 1} friends from {team.name}. Squad points roll up to your class.
            </p>
            <TextField label="Squad name" placeholder="The Fundraisers" value={squadName} onChange={(e) => setSquadName(e.target.value)} maxLength={30} />
            <PrimaryButton type="submit" variant="gradient">
              Start squad
            </PrimaryButton>
          </form>
        </BottomSheet>
      </Screen>
    );
  }

  return (
    <Screen>
      <GradientHeader eyebrow="Step 1 of 2" watermark>
        <Headline highlight="up.">Sign</Headline>
        <HeaderSubtitle>{auction.name} · Your class is your team. Next, you can team up with friends.</HeaderSubtitle>
      </GradientHeader>
      <PageBody>
        <TextField
          label="Your name"
          icon={<UsersRound />}
          placeholder="Olivia S."
          autoComplete="off"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.displayName}
          hint="First name and last initial only."
        />

        <section>
          <SectionLabel>Join your class</SectionLabel>
          <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Class">
            {[...grades, ...(faculty ? [faculty] : [])].map((t) => {
              const on = t.id === effectiveTeamId;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => {
                    setTeamId(t.id);
                    setSquadId(null);
                  }}
                  className={cn(
                    "rounded-card border-[1.5px] px-3 py-3.5 text-center transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-600",
                    t.kind === "faculty" && "col-span-2",
                    on ? "border-lime-400 bg-lime-400 text-navy-900" : "border-border bg-card text-navy-900 hover:border-teal-500",
                  )}
                >
                  <div className="font-display text-lg font-bold tracking-[-0.02em]">{t.name}</div>
                  <div className={cn("text-sm", on ? "text-navy-800" : "text-ink-500")}>
                    {t.kind === "faculty" ? "Teachers compete too" : t.label}
                  </div>
                </button>
              );
            })}
          </div>
          {errors.teamId ? <p className="mt-1.5 text-sm font-medium text-red-700">{errors.teamId}</p> : null}
        </section>

        <PrimaryButton onClick={next} variant="gradient">
          {team?.kind === "faculty" ? "Join Faculty & Staff" : "Next: team up"}
        </PrimaryButton>

        <Callout>Your class&apos;s score is points per person, so every grade has a fair shot.</Callout>
      </PageBody>
    </Screen>
  );
}
