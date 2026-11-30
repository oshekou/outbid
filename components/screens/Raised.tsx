"use client";

import { Eye, Gavel, GraduationCap, HandHeart, Heart, Store, Trophy } from "lucide-react";
import { NotFound, ScreenSkeleton } from "@/components/app/States";
import { Card, GradientHeader, Headline, HeaderSubtitle, PageBody, ProgressBar, SectionLabel, StatRow, StatTile } from "@/components/ui";
import { getRaisedSummary } from "@/lib/data";
import { useData } from "@/lib/data/hooks";
import { money, plural } from "@/lib/format";
import { Screen, useRouteParams } from "./shared";

/**
 * What the auction raised for the cause: the total, how much has reached the charity, who took
 * part, and each class's share. While bidding is open the total counts the current top bids.
 */
export function Raised() {
  const { auction: slug } = useRouteParams<"auction">();
  const r = useData(() => getRaisedSummary(slug), [slug]);

  if (r === undefined) return <ScreenSkeleton />;
  if (!r) return <NotFound what="auction" />;

  const best = Math.max(1, ...r.byTeam.map((t) => t.cents));
  const people: { icon: typeof Gavel; value: string; label: string }[] = [
    { icon: GraduationCap, value: String(r.students), label: "students asked" },
    { icon: Store, value: String(r.businesses), label: "businesses gave" },
    { icon: Gavel, value: String(r.bidders), label: "families bid" },
  ];

  return (
    <Screen>
      <GradientHeader eyebrow={r.auction.name} watermark>
        <p className="text-sm font-bold tracking-wider text-white/75 uppercase">{r.open ? "Raised so far" : "Together we raised"}</p>
        <Headline className="text-[3.25rem] leading-none">{money(r.totalCents)}</Headline>
        <HeaderSubtitle className="mt-2 flex items-center gap-2">
          <Heart className="size-4 shrink-0 fill-lime-400 text-lime-400" aria-hidden="true" />
          for {r.auction.nonprofitName}
        </HeaderSubtitle>
        {!r.open ? (
          <div className="mt-4 space-y-1.5">
            <ProgressBar value={r.totalCents ? r.paidCents / r.totalCents : 0} label="Paid to the charity" className="[&>div]:bg-none [&>div]:bg-lime-400" />
            <p className="text-sm text-white/80">
              {money(r.paidCents)} already paid on Every.org · {money(r.totalCents - r.paidCents)} on its way
            </p>
          </div>
        ) : null}
      </GradientHeader>
      <PageBody className="space-y-5">
        <StatRow>
          {people.map((p) => (
            <StatTile
              key={p.label}
              value={
                <span className="flex items-center justify-center gap-1.5">
                  <p.icon className="size-5 text-teal-500" aria-hidden="true" />
                  {p.value}
                </span>
              }
              label={p.label}
            />
          ))}
        </StatRow>

        <Card className="flex items-center gap-4 px-5 py-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-lime-400 text-navy-900">
            <Eye className="size-5" aria-hidden="true" />
          </span>
          <p className="text-[0.95rem] leading-snug text-ink-500">
            <strong className="text-navy-900">{r.views.toLocaleString("en-US")} views</strong> of local businesses&apos; items, and{" "}
            <strong className="text-navy-900">{plural(r.bids, "bid")}</strong> on {plural(r.items, "item")}.
          </p>
        </Card>

        <section>
          <SectionLabel>Raised by each class</SectionLabel>
          <ol className="space-y-3">
            {r.byTeam.map((t) => (
              <li key={t.id} className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-display font-bold text-navy-900">
                    {t.label}{" "}
                    {t.name !== t.label ? <span className="font-sans text-sm font-normal text-ink-500">{t.name}</span> : null}
                  </span>
                  <span className="font-display font-extrabold text-blue-600">{money(t.cents)}</span>
                </div>
                <ProgressBar value={t.cents / best} label={`${t.label}: ${money(t.cents)}`} className="bg-chip [&>div]:bg-none [&>div]:bg-teal-500" />
              </li>
            ))}
          </ol>
        </section>

        {r.top ? (
          <Card className="flex items-center gap-4 px-5 py-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-navy-900 text-lime-400">
              <Trophy className="size-5" aria-hidden="true" />
            </span>
            <p className="text-[0.95rem] leading-snug text-ink-500">
              Top prize: <strong className="text-navy-900">{r.top.title}</strong> from {r.top.business}, {r.open ? "now at" : "won for"}{" "}
              <strong className="text-navy-900">{money(r.top.cents)}</strong>.
            </p>
          </Card>
        ) : null}

        <p className="flex items-start gap-2 pb-6 text-sm leading-snug text-ink-500">
          <HandHeart className="mt-0.5 size-4 shrink-0 text-teal-500" aria-hidden="true" />
          Every dollar goes from the winner straight to the charity through Every.org. The school never handles the money.
        </p>
      </PageBody>
    </Screen>
  );
}
