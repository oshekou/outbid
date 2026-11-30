"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Crown, Heart, X } from "lucide-react";
import { BusinessLogo, ItemArt } from "@/components/app/ItemArt";
import { MessageScreen, NotFound, ScreenSkeleton } from "@/components/app/States";
import {
  Avatar,
  ChipGroup,
  GradientHeader,
  Headline,
  HeaderSubtitle,
  PageBody,
  Pill,
  TabBar,
  TabBarSpacer,
} from "@/components/ui";
import { getLeaderboard, isAuctionOpen, listItemDetails, type ItemDetail } from "@/lib/data";
import { useData } from "@/lib/data/hooks";
import { money, plural, timeLeft } from "@/lib/format";
import { useViewer } from "@/lib/session";
import type { Team } from "@/lib/types";
import { Screen, useAuction, useRouteParams } from "./shared";

type View = "popular" | "low" | "value" | "students";

export const teamLabel = (t: Team | null) => (!t ? "" : t.kind === "grade" ? t.name : "Faculty & Staff");

/**
 * The "Items" tab. Bidders can browse by item, or by the student behind each item
 * (feedback from testing: some people bid to support a particular student).
 * `?student=olivia` narrows the list to one student's items.
 */
export function ItemsList() {
  const { auction: slug } = useRouteParams<"auction">();
  const params = useSearchParams();
  const studentSlug = params.get("student");
  const auction = useAuction(slug);
  const viewer = useViewer();
  // `?view=students` opens "By student" (the pitch deck links straight to it).
  const [view, setView] = useState<View>(params.get("view") === "students" ? "students" : "popular");
  const items = useData(async () => (auction ? listItemDetails(auction.id) : []), [auction?.id]);
  const board = useData(async () => (auction ? getLeaderboard(auction.id) : null), [auction?.id]);

  if (auction === undefined || items === undefined || board === undefined) return <ScreenSkeleton />;
  if (auction === null) return <NotFound what="auction" />;
  if (auction.status === "draft")
    return <MessageScreen kind="waiting" title="Almost" highlight="ready." body="This auction hasn't opened yet. Check back soon." />;

  const open = isAuctionOpen(auction);
  const points = new Map(board?.students.map((s) => [s.studentId, s.points]));
  // Show what's biddable; once bidding closes, show the closed items too.
  let visible = items.filter((d) => d.item.status === "live" || d.item.status === "closed");
  const focus = studentSlug ? visible.find((d) => d.student?.slug === studentSlug) : undefined;
  if (studentSlug) visible = visible.filter((d) => d.student?.slug === studentSlug);

  const sorted = [...visible].sort((a, b) =>
    view === "low"
      ? (a.item.currentBidCents ?? a.item.startingBidCents) - (b.item.currentBidCents ?? b.item.startingBidCents)
      : view === "value"
        ? b.item.retailValueCents - a.item.retailValueCents
        : b.item.bidCount - a.item.bidCount,
  );

  // "By student": one group per student, the students with the most points first.
  const groups = new Map<string, ItemDetail[]>();
  for (const d of sorted) {
    const key = d.student?.id ?? "none";
    groups.set(key, [...(groups.get(key) ?? []), d]);
  }
  const grouped = [...groups.values()].sort(
    (a, b) => (points.get(b[0]!.student?.id ?? "") ?? 0) - (points.get(a[0]!.student?.id ?? "") ?? 0),
  );

  return (
    <Screen>
      <GradientHeader eyebrow={auction.name} watermark>
        <Headline highlight="good.">Bid on something</Headline>
        <HeaderSubtitle>
          Every dollar goes to the {auction.nonprofitName}. Every bid earns points for the student who brought the item in.
        </HeaderSubtitle>
      </GradientHeader>
      <PageBody className="space-y-5">
        {focus?.student ? (
          <div className="flex items-center gap-3 rounded-card border-[1.5px] border-lime-400 bg-lime-50 px-4 py-3">
            <Avatar name={focus.student.displayName} tone="gradient" />
            <div className="min-w-0 flex-1">
              <p className="font-display font-extrabold text-navy-900">Supporting {focus.student.displayName}</p>
              <p className="text-sm text-ink-500">
                {teamLabel(focus.team)} · {plural(visible.length, "item")} · {points.get(focus.student.id) ?? 0} pts
              </p>
            </div>
            <Link
              href={`/a/${slug}`}
              aria-label="Show all items"
              className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-navy-900 hover:bg-chip"
            >
              <X className="size-5" aria-hidden="true" />
            </Link>
          </div>
        ) : null}

        <ChipGroup
          label="Sort items"
          value={view}
          onChange={setView}
          options={[
            { value: "popular", label: "Most bids" },
            ...(studentSlug ? [] : [{ value: "students" as const, label: "By student" }]),
            { value: "low", label: "Lowest bid" },
            { value: "value", label: "Top value" },
          ]}
          trailing={<Pill tone={open ? "accent" : "navy"}>{open ? timeLeft(auction.closesAt) : "Closed"}</Pill>}
        />

        {sorted.length === 0 ? (
          <div className="rounded-card border border-dashed border-border px-6 py-12 text-center text-ink-500">
            <Heart className="mx-auto mb-3 size-8 text-teal-500" aria-hidden="true" />
            {studentSlug ? "No live items from this student yet." : "No items yet. Students are out asking local businesses right now."}
          </div>
        ) : view === "students" && !studentSlug ? (
          <div className="space-y-6">
            {grouped.map((group) => {
              const s = group[0]!.student;
              const team = group[0]!.team;
              return (
                <section key={s?.id ?? "none"} aria-label={s ? `Items secured by ${s.displayName}` : "Other items"}>
                  {s ? (
                    <Link
                      href={`/a/${slug}?student=${s.slug}`}
                      className="mb-3 flex items-center gap-3 rounded-2xl px-1 py-1 transition hover:bg-chip focus-visible:outline-3 focus-visible:outline-blue-600"
                    >
                      <Avatar name={s.displayName} tone="gradient" />
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-lg leading-tight font-extrabold text-navy-900">{s.displayName}</span>
                        <span className="block text-sm text-ink-500">
                          {teamLabel(team)} · {plural(group.length, "item")} · {points.get(s.id) ?? 0} pts
                        </span>
                      </span>
                      <span className="shrink-0 text-sm font-bold text-blue-600">Support</span>
                    </Link>
                  ) : null}
                  <ul className="space-y-3">
                    {group.map((d) => (
                      <li key={d.item.id}>
                        <ItemCard detail={d} slug={slug} leading={!!viewer.bidderId && d.item.leadingBidderId === viewer.bidderId} showStudent={false} />
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        ) : (
          <ul className="space-y-4">
            {sorted.map((d) => (
              <li key={d.item.id}>
                <ItemCard detail={d} slug={slug} leading={!!viewer.bidderId && d.item.leadingBidderId === viewer.bidderId} showStudent={!studentSlug} />
              </li>
            ))}
          </ul>
        )}
        <TabBarSpacer />
      </PageBody>
      <TabBar auctionSlug={slug} />
    </Screen>
  );
}

function ItemCard({
  detail: { item, business, student, team },
  slug,
  leading,
  showStudent,
}: {
  detail: ItemDetail;
  slug: string;
  leading: boolean;
  showStudent: boolean;
}) {
  return (
    <Link
      href={`/a/${slug}/items/${item.id}`}
      className="group block overflow-hidden rounded-card border border-border bg-card transition hover:shadow-md focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-600 active:scale-[0.99]"
    >
      <ItemArt art={item.artIcon} photo={item.photoPath} className="h-36 rounded-none">
        <BusinessLogo name={business.name} logo={business.logoPath} size="md" className="absolute top-3 left-3" />
        {leading ? (
          <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-lime-400 px-3 py-1 text-xs font-extrabold tracking-wider text-navy-900 uppercase">
            <Crown className="size-3.5" aria-hidden="true" /> You lead
          </span>
        ) : null}
      </ItemArt>
      <div className="flex items-end justify-between gap-3 px-4 pt-3.5 pb-3">
        <div className="min-w-0">
          <h2 className="truncate font-display text-lg leading-tight font-extrabold tracking-[-0.02em] text-navy-900">{item.title}</h2>
          <p className="truncate text-sm text-ink-500">{business.name}</p>
        </div>
        <div className="shrink-0 text-right">
          <div className="font-display text-xl font-extrabold tracking-[-0.03em] text-blue-600">
            {money(item.currentBidCents ?? item.startingBidCents)}
          </div>
          <div className="text-xs text-ink-500">{item.bidCount ? plural(item.bidCount, "bid") : "Starting bid"}</div>
        </div>
      </div>
      {showStudent && student ? (
        <div className="flex items-center gap-2.5 border-t border-border px-4 py-2.5">
          <Avatar name={student.displayName} tone="gradient" size="sm" className="size-7 text-[0.65rem]" />
          <p className="min-w-0 truncate text-sm text-ink-500">
            Secured by <span className="font-bold text-navy-900">{student.displayName}</span> · {teamLabel(team)}
          </p>
        </div>
      ) : null}
    </Link>
  );
}
