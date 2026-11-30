"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, Copy, Share } from "lucide-react";
import { ScreenSkeleton, NotFound } from "@/components/app/States";
import { useToast } from "@/components/app/Toast";
import {
  Card,
  GradientHeader,
  Headline,
  HeaderSubtitle,
  Logo,
  PageBody,
  QRCard,
  SecondaryButton,
  TabBar,
  TabBarSpacer,
} from "@/components/ui";
import { getStudentById, getTeam } from "@/lib/data";
import { useData } from "@/lib/data/hooks";
import { compact } from "@/lib/format";
import { useViewer } from "@/lib/session";
import { Screen, useAuction, useRouteParams } from "./shared";

/** The public short link a business opens. outbid.app once the domain is set up. */
export function giveUrl(auctionSlug: string, studentSlug: string) {
  const base = typeof window !== "undefined" ? window.location.origin : "https://outbid.app";
  return `${base}/give/${auctionSlug}/${studentSlug}`;
}

/** Screen 04: the student's personal QR card to show a business. */
export function AskCard() {
  // `?tips=open` opens "Tips for walking in" (the pitch deck links straight to it).
  const tipsOpen = useSearchParams().get("tips") === "open";
  const { auction: slug } = useRouteParams<"auction">();
  const auction = useAuction(slug);
  const viewer = useViewer();
  const router = useRouter();
  const toast = useToast();
  const student = useData(async () => (viewer.studentId ? getStudentById(viewer.studentId) : null), [viewer.studentId]);
  const team = useData(async () => (student ? getTeam(student.teamId) : null), [student?.teamId]);

  // No student on this device yet: send them to join first.
  useEffect(() => {
    if (student === null) router.replace(`/a/${slug}/join`);
  }, [student, router, slug]);

  if (auction === undefined || student === undefined || team === undefined || student === null) return <ScreenSkeleton />;
  if (auction === null) return <NotFound what="auction" />;

  const url = giveUrl(slug, student.slug);
  const display = url.replace(/^https?:\/\//, "");
  const firstName = student.displayName.split(" ")[0];

  async function share() {
    const data = { title: `Donate to the ${auction!.name}`, text: `${firstName} from ${auction!.schoolName} is asking local businesses to donate an item.`, url };
    if (navigator.share) {
      try {
        await navigator.share(data);
      } catch {
        /* cancelled */
      }
    } else {
      await copy();
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      toast("Link copied");
    } catch {
      toast("Couldn't copy. Long-press the link instead.", "error");
    }
  }

  return (
    <Screen>
      <GradientHeader eyebrow={auction.name}>
        <Headline highlight="business">Show this to a</Headline>
        <HeaderSubtitle>Your personal QR card makes donating easy.</HeaderSubtitle>
      </GradientHeader>
      <PageBody className="space-y-5">
        <Card className="flex flex-col items-center px-5 pt-6 pb-6 text-center">
          <Logo variant="color" width={150} />
          <h2 className="mt-3 font-display text-2xl leading-tight font-extrabold tracking-[-0.03em] text-navy-900">
            Donate to the {auction.name}
          </h2>
          <p className="mt-2 max-w-[34ch] text-ink-500">
            Scan, add an item in two minutes, and our students post about your business all month.
          </p>
          <QRCard
            className="mt-4"
            value={`${url}?src=qr`}
            displayUrl={display}
            badge={`${student.displayName} · ${team?.name ?? ""}`}
          />
        </Card>

        <div className="rounded-card bg-navy-900 px-5 py-5 text-white">
          <p className="section-label text-lime-400">Say this</p>
          <p className="mt-2 text-[1.05rem] leading-relaxed">
            &ldquo;We&apos;re running a silent auction for the {auction.nonprofitName}. If you donate something, our class
            posts about you to the whole school. Here&apos;s the link.&rdquo;
          </p>
        </div>

        {/* Testing feedback: asking in a busy shop is intimidating and it's easy to forget
            what to say. The cheat sheet keeps the three points in front of you. */}
        <section aria-labelledby="cheat-sheet" className="rounded-card border border-border bg-card px-5 py-5">
          <h2 id="cheat-sheet" className="section-label text-navy-900">
            Your cheat sheet
          </h2>
          <p className="mt-1 text-sm text-ink-500">Forget the script? Hit these three points, then let them scan.</p>
          <ol className="mt-4 space-y-3">
            {[
              ["It's for a good cause.", `Every dollar goes straight to the ${auction.nonprofitName}. The school never touches the money.`],
              [
                "Your business gets seen.",
                `Students post your item with your logo${auction.reachFollowers ? ` to ${compact(auction.reachFollowers)} followers` : ""}, you get a dashboard of views and bids, and the winner walks in as a new customer.`,
              ],
              ["It takes two minutes.", "Scan the code, fill in one short form. No account, no cost."],
            ].map(([head, body], i) => (
              <li key={head} className="flex gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-lime-400 font-display font-extrabold text-navy-900">
                  {i + 1}
                </span>
                <p className="pt-1 leading-snug text-navy-900">
                  <strong>{head}</strong> <span className="text-ink-500">{body}</span>
                </p>
              </li>
            ))}
          </ol>
          <details className="group mt-4 rounded-2xl bg-surface px-4 py-3" open={tipsOpen}>
            <summary className="flex cursor-pointer list-none items-center justify-between font-display font-bold text-navy-900 [&::-webkit-details-marker]:hidden">
              Tips for walking in
              <ChevronDown className="size-5 transition group-open:rotate-180" aria-hidden="true" />
            </summary>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[0.95rem] leading-snug text-ink-500">
              <li>Bring a friend. Two of you feels easier, and one can hold the phone.</li>
              <li>Go at a quiet time, not the lunch or dinner rush.</li>
              <li>Ask for the owner or manager. They can say yes on the spot.</li>
              <li>Don&apos;t memorize anything. Hand them your phone: the page they land on explains it all.</li>
              <li>A &ldquo;no&rdquo; or &ldquo;not now&rdquo; is fine. Thank them and try the next place.</li>
              <li>You&apos;ll get a notification here the moment they donate.</li>
            </ul>
          </details>
        </section>

        <div className="grid grid-cols-2 gap-3">
          <SecondaryButton variant="lime" icon={<Share />} onClick={share}>
            Share card
          </SecondaryButton>
          <SecondaryButton icon={<Copy />} onClick={copy}>
            Copy link
          </SecondaryButton>
        </div>
        <TabBarSpacer />
      </PageBody>
      <TabBar auctionSlug={slug} active="me" />
    </Screen>
  );
}
