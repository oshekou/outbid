"use client";

import { ChartNoAxesColumn, HeartHandshake, QrCode, ShieldCheck } from "lucide-react";
import { NotFound, ScreenSkeleton } from "@/components/app/States";
import {
  GradientHeader,
  Headline,
  HeaderSubtitle,
  IconTile,
  InstagramIcon,
  PageBody,
  PrimaryButton,
  SectionLabel,
  StatRow,
  StatTile,
} from "@/components/ui";
import { getStudent, getTeam } from "@/lib/data";
import { useData } from "@/lib/data/hooks";
import { compact } from "@/lib/format";
import { Screen, useAuction, useRouteParams } from "./shared";

const IDEAS = ["A party for 10", "A month of coffee", "A lesson", "A gift card", "Dinner for two", "Your product, signed"];

/** Screen 05: what a business sees after scanning a student's QR. No account needed. */
export function GiveLanding() {
  const { auction: slug, student: studentSlug } = useRouteParams<"auction" | "student">();
  const auction = useAuction(slug);
  const student = useData(async () => (auction ? getStudent(auction.id, studentSlug) : null), [auction?.id, studentSlug]);
  const team = useData(async () => (student ? getTeam(student.teamId) : null), [student?.teamId]);

  if (auction === undefined || student === undefined || team === undefined) return <ScreenSkeleton />;
  if (!auction || !student) return <NotFound what="donation link" />;

  const first = student.displayName.split(" ")[0];
  const perks = [
    { icon: <InstagramIcon />, title: "Student posts with your logo", body: `On the school Instagram, reshared by students` },
    { icon: <ChartNoAxesColumn />, title: "A dashboard of views and bids", body: "See exactly who saw your item" },
    { icon: <QrCode />, title: "One scan to redeem", body: "Winner shows a prize pass. You tap once." },
  ];

  return (
    <Screen>
      <GradientHeader eyebrow={`${first} from ${auction.schoolName} asked you`} divider>
        <Headline highlight="Get seen." breakBeforeHighlight>
          Donate one thing.
        </Headline>
        <HeaderSubtitle className="max-w-none">
          The {auction.name} benefits the {auction.nonprofitName}. 100% of proceeds go to the cause.
        </HeaderSubtitle>
      </GradientHeader>
      <PageBody>
        <StatRow>
          <StatTile value={auction.reachStudents || "—"} label={`${auction.schoolName} students`} />
          <StatTile value={auction.reachFollowers ? compact(auction.reachFollowers) : "—"} label="School followers" />
          <StatTile value="$0" label="Cost to you" />
        </StatRow>

        {/* Testing feedback: owners need a reason beyond "doing good", and the student
            shouldn't have to explain it all out loud. This page does the explaining. */}
        <section aria-labelledby="why">
          <SectionLabel>
            <span id="why">Why it matters</span>
          </SectionLabel>
          <div className="space-y-3 rounded-card border border-border bg-card px-5 py-5">
            <div className="flex items-start gap-3">
              <IconTile tone="lime">
                <HeartHandshake />
              </IconTile>
              <p className="leading-snug text-navy-900">
                <strong>{student.displayName}</strong>
                {team ? `, ${team.kind === "grade" ? team.name : "Faculty & Staff"},` : ""} chose to ask{" "}
                <strong>you</strong>. Students are competing to bring in the best local gifts, and every bid on yours earns{" "}
                {first} points.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <IconTile tone="mint">
                <ShieldCheck />
              </IconTile>
              <p className="leading-snug text-navy-900">
                The winner pays the <strong>{auction.nonprofitName}</strong> directly on Every.org. Neither the school nor Outbid
                ever touches the money, so all of it reaches the cause.
              </p>
            </div>
          </div>
        </section>

        <section aria-labelledby="how">
          <SectionLabel>
            <span id="how">How it works</span>
          </SectionLabel>
          <ol className="space-y-2.5">
            {[
              ["You donate one item", "Two minutes on your phone. No account, no cost."],
              ["Students make you famous", `Posts with your logo on ${auction.socialHandle ?? "the school's Instagram"}, reshared by students and families.`],
              ["The winner walks in", "They pay the charity, then bring their prize pass to you. One scan and they're a new customer."],
            ].map(([head, body], i) => (
              <li key={head} className="flex gap-3 rounded-card bg-lime-50 px-4 py-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-navy-900 font-display font-extrabold text-white">
                  {i + 1}
                </span>
                <p className="leading-snug text-navy-900">
                  <strong>{head}.</strong> <span className="text-ink-500">{body}</span>
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <SectionLabel>What you get</SectionLabel>
          <ul className="space-y-3">
            {perks.map((p) => (
              <li key={p.title} className="flex items-center gap-4 rounded-card border border-border bg-card px-4 py-4">
                <IconTile tone="lime" className="size-14">
                  {p.icon}
                </IconTile>
                <div className="min-w-0">
                  <p className="font-display text-[1.05rem] leading-tight font-bold text-navy-900">{p.title}</p>
                  <p className="mt-0.5 text-[0.95rem] text-ink-500">{p.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <div className="rounded-card bg-lime-50 px-5 py-4">
          <p className="font-display text-lg font-bold text-navy-900">Ideas that work</p>
          <p className="mt-1 leading-relaxed text-navy-900">
            {IDEAS.map((idea, i) => (
              <span key={idea}>
                {idea}
                {i < IDEAS.length - 1 ? <span className="mx-1.5 text-green-500" aria-hidden="true">•</span> : null}
              </span>
            ))}
          </p>
        </div>

        <div className="space-y-2.5 pt-2">
          <PrimaryButton href={`/give/${slug}/${studentSlug}/item`} variant="gradient">
            Donate an Item
          </PrimaryButton>
          <p className="text-center text-ink-500">No account needed. Two minutes.</p>
        </div>
      </PageBody>
    </Screen>
  );
}
