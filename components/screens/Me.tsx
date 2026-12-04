"use client";

import Link from "next/link";
import { useEffect } from "react";
import { BellRing, Crown, Eye, Gavel, GraduationCap, HandCoins, QrCode, Ticket, TrendingDown } from "lucide-react";
import { NotFound, ScreenSkeleton } from "@/components/app/States";
import { ItemArt } from "@/components/app/ItemArt";
import {
  Avatar,
  Card,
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
  StatRow,
  StatTile,
  TabBar,
  TabBarSpacer,
} from "@/components/ui";
import { isPitchPreview, getBidder, getItem, getStudentSummary, listBidderActivity, listStudentAlerts, listStudentAsks, markStudentAlertsRead } from "@/lib/data";
import { useData } from "@/lib/data/hooks";
import { money, plural, timeAgo } from "@/lib/format";
import { clearViewer, useViewer } from "@/lib/session";
import type { Item } from "@/lib/types";
import { Screen, useAuction, useRouteParams } from "./shared";

const STATUS: Record<Item["status"], string> = {
  pending: "In review",
  live: "Live",
  closed: "Closed",
  paid: "Won & paid",
  redeemed: "Redeemed",
};

/** The "Me" tab: a student's points and items, and/or a bidder's bids and wins. */
export function Me() {
  const { auction: slug } = useRouteParams<"auction">();
  const auction = useAuction(slug);
  const viewer = useViewer();
  const summary = useData(async () => (viewer.studentId ? getStudentSummary(viewer.studentId) : null), [viewer.studentId]);
  const bidder = useData(async () => (viewer.bidderId ? getBidder(viewer.bidderId) : null), [viewer.bidderId]);
  const activity = useData(async () => (viewer.bidderId ? listBidderActivity(viewer.bidderId) : null), [viewer.bidderId]);
  const wonItems = useData(
    async () => (activity ? Promise.all(activity.wins.map(async (w) => ({ win: w, item: await getItem(w.itemId) }))) : []),
    [activity],
  );

  const alerts = useData(async () => (viewer.studentId ? listStudentAlerts(viewer.studentId) : []), [viewer.studentId]);
  const asks = useData(async () => (viewer.studentId ? listStudentAsks(viewer.studentId) : []), [viewer.studentId]);
  const unread = alerts?.filter((a) => !a.read) ?? [];
  // Several new bids on one item show as one line: "3 new bids on Starbucks for a month, now $90".
  const bidCounts = new Map<string, number>();
  for (const a of unread) if (a.kind === "student_bid") bidCounts.set(a.itemId, (bidCounts.get(a.itemId) ?? 0) + 1);
  const shownAlerts = unread.filter(
    (a) => a.kind !== "student_bid" || unread.find((x) => x.kind === "student_bid" && x.itemId === a.itemId) === a,
  );

  // Show "New" for a moment, then mark the alerts as seen.
  useEffect(() => {
    // The pitch deck keeps alerts showing so judges can see them.
    if (!viewer.studentId || unread.length === 0 || isPitchPreview()) return;
    const t = setTimeout(() => markStudentAlertsRead(viewer.studentId!), 4000);
    return () => clearTimeout(t);
  }, [viewer.studentId, unread.length]);

  if ([auction, summary, bidder, activity, wonItems, alerts, asks].some((x) => x === undefined)) return <ScreenSkeleton />;
  if (!auction) return <NotFound what="auction" />;

  const name = summary?.student.displayName ?? bidder?.displayName;

  return (
    <Screen>
      <GradientHeader eyebrow={auction.name}>
        {name ? (
          <div className="flex items-center gap-4">
            <Avatar name={name} tone="gradient" size="lg" />
            <div className="min-w-0">
              <Headline className="truncate text-[2rem]">{name}</Headline>
              <HeaderSubtitle className="text-base">
                {summary ? `${summary.team.name}${summary.squad ? ` · ${summary.squad.name}` : " · Solo"}` : `Bidder · ${bidder?.town}`}
              </HeaderSubtitle>
            </div>
          </div>
        ) : (
          <>
            <Headline highlight="here?">What brings you</Headline>
            <HeaderSubtitle>Students raise items and climb the leaderboard. Everyone else bids.</HeaderSubtitle>
          </>
        )}
      </GradientHeader>
      <PageBody>
        {!summary && !bidder ? (
          <div className="space-y-3">
            <PrimaryButton href={`/a/${slug}/join`} variant="gradient" icon={<GraduationCap />}>
              I&apos;m a student
            </PrimaryButton>
            <SecondaryButton href={`/a/${slug}`} variant="navy" icon={<Gavel />}>
              I want to bid
            </SecondaryButton>
          </div>
        ) : null}

        {summary ? (
          <section className="space-y-4">
            <StatRow>
              <StatTile value={summary.points} label="Points" />
              <StatTile value={summary.itemsSecured} label="Items" />
              <StatTile value={`#${summary.rankInTeam}`} label={`in ${summary.team.kind === "grade" ? `${summary.team.classYear}` : "staff"}`} />
            </StatRow>
            <div className="grid grid-cols-2 gap-3" aria-label="Your impact">
              <div className="rounded-card bg-lime-50 px-4 py-3 ring-1 ring-lime-400">
                <HandCoins className="size-5 text-green-700" aria-hidden="true" />
                <p className="mt-1 font-display text-2xl font-extrabold text-navy-900">{money(summary.raisedCents)}</p>
                <p className="text-sm leading-snug text-ink-500">raised by items you secured</p>
              </div>
              <div className="rounded-card bg-card px-4 py-3 ring-1 ring-border">
                <Eye className="size-5 text-teal-500" aria-hidden="true" />
                <p className="mt-1 font-display text-2xl font-extrabold text-navy-900">{summary.views.toLocaleString("en-US")}</p>
                <p className="text-sm leading-snug text-ink-500">people viewed your items</p>
              </div>
            </div>
            <Link
              href={`/a/${slug}/ask`}
              className="flex items-center gap-4 rounded-card bg-navy-900 px-5 py-4 text-white transition active:scale-[0.99] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <span className="grid size-12 place-items-center rounded-2xl bg-lime-400 text-navy-900">
                <QrCode className="size-6" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-lg font-bold">My ask card</span>
                <span className="block text-sm text-white/75">Show your QR to a business</span>
              </span>
            </Link>
            {unread.length > 0 ? (
              <ul className="space-y-2" aria-label="New">
                {shownAlerts.map((a) => (
                  <li key={a.id} className="animate-fade-in flex items-start gap-3 rounded-card border-[1.5px] border-lime-400 bg-lime-50 px-4 py-3">
                    <BellRing className="mt-0.5 size-5 shrink-0 text-green-700" aria-hidden="true" />
                    <p className="text-[0.95rem] leading-snug text-navy-900">
                      {a.kind === "student_donation" ? (
                        <>
                          <strong>{a.businessName}</strong> donated {a.itemTitle.toLowerCase()} because you asked. You get <strong>10 pts</strong> once the organizer approves it.
                        </>
                      ) : a.kind === "student_bid" ? (
                        <>
                          {bidCounts.get(a.itemId)! > 1 ? `${bidCounts.get(a.itemId)} new bids` : "A new bid"} on <strong>{a.itemTitle}</strong>, now{" "}
                          <strong>{money(a.amountCents)}</strong>. That&apos;s <strong>+{bidCounts.get(a.itemId)} pt{bidCounts.get(a.itemId)! > 1 ? "s" : ""}</strong> for you. It&apos;s working!
                        </>
                      ) : (
                        <>
                          <strong>{a.itemTitle}</strong> is approved and live: <strong>+10 pts</strong>, plus 1 for every bid.
                        </>
                      )}
                    </p>
                  </li>
                ))}
              </ul>
            ) : null}
            <div>
              <SectionLabel aside={asks!.length ? `${plural(asks!.filter((x) => x.items.length).length, "donation")}` : undefined}>
                My asks
              </SectionLabel>
              {asks!.length === 0 ? (
                <Card className="px-5 py-6 text-center text-ink-500">
                  Nobody yet. Show your ask card to a business. You&apos;ll see it here the moment they donate: 10 points, plus 1 per bid.
                </Card>
              ) : (
                <ListCard>
                  {asks!.flatMap(({ business, items }) =>
                    items.map((it) => {
                      const isNew = unread.some((a) => a.itemId === it.id);
                      return (
                        <ListRow
                          key={it.id}
                          href={`/a/${slug}/items/${it.id}`}
                          leading={<ItemArt art={it.artIcon} photo={it.photoPath} className="size-12 rounded-xl" iconClassName="size-10 -right-1 -bottom-1" />}
                          title={
                            <span className="flex items-center gap-2">
                              <span className="truncate">{business.name}</span>
                              {isNew ? (
                                <span className="shrink-0 rounded-full bg-lime-400 px-2 py-0.5 font-sans text-[0.65rem] font-extrabold tracking-wider text-navy-900 uppercase">
                                  New
                                </span>
                              ) : null}
                            </span>
                          }
                          subtitle={`Donated ${it.title.toLowerCase()} · ${timeAgo(it.createdAt)} · ${STATUS[it.status]}${it.status === "pending" ? "" : `, ${plural(it.bidCount, "bid")}`}`}
                          trailing={<span className="font-display font-extrabold text-blue-600">{money(it.currentBidCents ?? it.startingBidCents)}</span>}
                        />
                      );
                    }),
                  )}
                </ListCard>
              )}
            </div>
          </section>
        ) : null}

        {bidder && activity ? (
          <section className="space-y-4">
            {wonItems && wonItems.length > 0 ? (
              <div>
                <SectionLabel>Prizes I won</SectionLabel>
                <ListCard>
                  {wonItems.map(({ win, item }) => (
                    <ListRow
                      key={win.id}
                      href={`/pass/${win.passToken}`}
                      leading={<IconTile tone="lime"><Ticket /></IconTile>}
                      title={item?.title ?? "Prize"}
                      subtitle={win.paymentStatus === "paid" ? "Paid · tap for your pass" : "Tap to pay and get your pass"}
                      trailing={<span className="font-display font-extrabold text-navy-900">{money(win.amountCents)}</span>}
                    />
                  ))}
                </ListCard>
              </div>
            ) : null}
            <BidList title="I'm leading" icon={<Crown />} items={activity.leading} slug={slug} empty="You're not leading any items right now." />
            <BidList title="I've been outbid" icon={<TrendingDown />} items={activity.outbid} slug={slug} outbid empty="Nobody has outbid you. Nice." />
          </section>
        ) : null}

        {summary || bidder ? (
          <button type="button" onClick={clearViewer} className="w-full py-3 text-sm font-bold text-ink-500 hover:text-navy-900">
            Sign out on this device
          </button>
        ) : null}
        <TabBarSpacer />
      </PageBody>
      <TabBar auctionSlug={slug} active="me" />
    </Screen>
  );
}

function BidList({
  title,
  icon,
  items,
  slug,
  outbid,
  empty,
}: {
  title: string;
  icon: React.ReactNode;
  items: Item[];
  slug: string;
  outbid?: boolean;
  empty: string;
}) {
  return (
    <div>
      <SectionLabel>{title}</SectionLabel>
      {items.length === 0 ? (
        <Card className="px-5 py-5 text-center text-ink-500">{empty}</Card>
      ) : (
        <ListCard>
          {items.map((it) => (
            <ListRow
              key={it.id}
              href={outbid ? `/a/${slug}/items/${it.id}/outbid` : `/a/${slug}/items/${it.id}`}
              leading={<IconTile tone={outbid ? "sky" : "lime"}>{icon}</IconTile>}
              title={it.title}
              subtitle={outbid ? "Tap to take it back" : `${it.bidCount} bids`}
              trailing={<span className="font-display font-extrabold text-navy-900">{money(it.currentBidCents)}</span>}
            />
          ))}
        </ListCard>
      )}
    </div>
  );
}
