"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, Gavel, GraduationCap, RotateCcw, School, Store } from "lucide-react";
import { useToast } from "@/components/app/Toast";
import { GradientHeader, Headline, HeaderSubtitle, PageBody, SectionLabel } from "@/components/ui";
import { cn } from "@/lib/cn";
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
import { useData } from "@/lib/data/hooks";
import { DEMO } from "@/lib/mock/seed";
import { clearViewer, setViewer, useViewer, type Role } from "@/lib/session";
import { Screen } from "./shared";

const A = DEMO.auctionSlug;
const AS_OLIVIA = { role: "student" as const, studentId: DEMO.studentId };
const AS_JAMIE = { role: "bidder" as const, bidderId: DEMO.bidderId };

const ROLES: { role: Role; label: string; who: string; icon: typeof School; href: string; patch: Parameters<typeof setViewer>[0] }[] = [
  { role: "organizer", label: "Organizer", who: "Chris Mazzola", icon: School, href: `/admin/${A}`, patch: { role: "organizer" } },
  { role: "student", label: "Student", who: "Olivia S., Class of 2027", icon: GraduationCap, href: `/a/${A}/me`, patch: { role: "student", studentId: DEMO.studentId } },
  { role: "business", label: "Business", who: "Brad Gilbert Tennis Nation", icon: Store, href: `/b/${DEMO.businessToken}`, patch: { role: "business", businessToken: DEMO.businessToken } },
  { role: "bidder", label: "Bidder", who: "Jamie T., Ross", icon: Gavel, href: `/a/${A}`, patch: { role: "bidder", bidderId: DEMO.bidderId } },
];

/** Story hub: pick who you are, then jump to any step of the demo. */
export function Demo() {
  const router = useRouter();
  const toast = useToast();
  const viewer = useViewer();
  const auction = useData(() => getAuction(A), []);
  const open = auction ? isAuctionOpen(auction) : true;

  function go(patch: Parameters<typeof setViewer>[0], href: string) {
    setViewer(patch);
    router.push(href);
  }

  /** Bidding must be open for the bid steps. */
  async function openAuction() {
    const a = await getAuction(A);
    if (!a || !isAuctionOpen(a)) {
      toast("Bidding is closed. Reset the demo first.", "error");
      return null;
    }
    return a;
  }

  async function rivalBid() {
    const a = await openAuction();
    const item = await getItem(DEMO.bidItemId);
    if (!a || !item) return;
    setViewer(AS_JAMIE);
    // Make sure Jamie has a bid in, then someone else tops it.
    if (item.leadingBidderId !== DEMO.bidderId) await placeBid(item.id, DEMO.bidderId, minimumNextBid(item, a));
    const fresh = (await getItem(item.id))!;
    await placeBid(item.id, DEMO.rivalBidderId, minimumNextBid(fresh, a));
    toast("Coach Daniels just outbid Jamie. Text sent!");
    router.push(`/a/${A}/items/${item.id}/outbid`);
  }

  /** Step 6: show Olivia's "they donated" alert. If nobody donated in step 5, a business donates now. */
  async function donationAlert() {
    const a = await getAuction(A);
    if (!a) return;
    const alerts = await listStudentAlerts(DEMO.studentId);
    if (!alerts.some((x) => x.kind === "student_donation" && !x.read)) {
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
    go(AS_OLIVIA, `/a/${A}/me`);
  }

  /** Step 9: show Olivia the bids coming in on the Gott's certificate she secured. */
  async function bidAlerts() {
    const a = await openAuction();
    if (!a) return;
    const alerts = await listStudentAlerts(DEMO.studentId);
    if (!alerts.some((x) => x.kind === "student_bid" && !x.read)) {
      for (const bidder of [DEMO.rivalBidderId, DEMO.bidderId]) {
        const item = (await getItem(DEMO.bidItemId))!;
        await placeBid(item.id, bidder, minimumNextBid(item, a));
      }
    }
    go(AS_OLIVIA, `/a/${A}/me`);
  }

  /** Close bidding with Jamie leading the Gott's certificate, and return Jamie's win for it. */
  async function ensureWin() {
    const a = await getAuction(A);
    if (!a) return null;
    if (isAuctionOpen(a)) {
      const item = await getItem(DEMO.bidItemId);
      if (item && item.leadingBidderId !== DEMO.bidderId) await placeBid(item.id, DEMO.bidderId, minimumNextBid(item, a));
      await closeAuction(a.id);
    }
    const win = (await listWins(a.id)).find((w) => w.item.id === DEMO.bidItemId && w.win.bidderId === DEMO.bidderId);
    if (!win) toast("Someone else won the gift certificate. Reset the demo first.", "error");
    return win?.win ?? null;
  }

  async function winBid() {
    if (!(await ensureWin())) return;
    toast("Bidding closed. Jamie won the $50 Gott's gift certificate!");
    go(AS_JAMIE, `/a/${A}/me`);
  }

  async function payAndPass() {
    const win = await ensureWin();
    if (win) go(AS_JAMIE, `/pass/${win.passToken}`);
  }

  async function redeemAtBusiness() {
    const win = await ensureWin();
    if (!win) return;
    if (win.paymentStatus !== "paid") {
      await markWinPaid(win.id);
      toast("Jamie paid the charity on Every.org (demo).");
    }
    go({ role: "business", businessToken: DEMO.redeemBusinessToken }, `/b/${DEMO.redeemBusinessToken}/redeem?code=${passCode(win.passToken)}`);
  }

  const acts: { title: string; steps: Step[] }[] = [
    {
      title: "1 · The student",
      steps: [
        { who: "Student", title: "Sign up and join your class team", href: `/a/${A}/join` },
        { who: "Student", title: "Team up with up to 4 friends", href: `/a/${A}/join?step=team` },
        { who: "Student", title: "Pitch a local business with your ask card", action: () => go(AS_OLIVIA, `/a/${A}/ask`) },
      ],
    },
    {
      title: "2 · The local business",
      steps: [
        { who: "Business", title: "Scan the QR: why it matters, how it works", href: `/give/${A}/${DEMO.studentSlug}` },
        { who: "Business", title: "Sign up and donate an item", href: `/give/${A}/${DEMO.studentSlug}/item` },
        { who: "Student", title: "Get the alert: they donated!", action: donationAlert },
      ],
    },
    {
      title: "3 · The bidder",
      steps: [
        { who: "Bidder", title: "Sign up to bid (tap a bid amount)", action: () => go({ role: "bidder", bidderId: null }, `/a/${A}/items/${DEMO.bidItemId}`) },
        { who: "Bidder", title: "Bid on a $50 Gott's Roadside gift certificate", action: () => go(AS_JAMIE, `/a/${A}/items/${DEMO.bidItemId}`) },
        { who: "Student", title: "Watch the bids come in", action: bidAlerts },
        { who: "Bidder", title: "Win the bid", action: winBid },
        { who: "Bidder", title: "Pay the charity, get the prize pass", action: payAndPass },
        { who: "Business", title: "Redeem the prize at Gott's Roadside", action: redeemAtBusiness },
      ],
    },
  ];

  const extras: Step[] = [
    { who: "Organizer", title: "Set up an auction", href: "/setup" },
    { who: "Organizer", title: "Approve posts and items", action: () => go(ROLES[0]!.patch, `/admin/${A}`) },
    { who: "Student", title: "Make a post for the business", action: () => go(AS_OLIVIA, `/a/${A}/items/${DEMO.postItemId}/post`) },
    { who: "Business", title: "Watch the impact dashboard", action: () => go(ROLES[2]!.patch, `/b/${DEMO.businessToken}`) },
    { who: "Bidder", title: "Get outbid (simulate a rival)", action: rivalBid },
    { who: "Everyone", title: "Check the leaderboard", href: `/a/${A}/leaderboard` },
  ];

  let n = 0;
  return (
    <Screen>
      <GradientHeader eyebrow="Branson Fall Auction" watermark back="/demo">
        <Headline highlight="screen.">Jump to any</Headline>
        <HeaderSubtitle>Follow one prize from a student&apos;s ask to a winner redeeming it, or pick who you are. Everything here is made-up data.</HeaderSubtitle>
      </GradientHeader>
      <PageBody>
        <section>
          <SectionLabel>View as</SectionLabel>
          <div className="grid grid-cols-2 gap-3">
            {ROLES.map((r) => {
              const on = viewer.role === r.role;
              return (
                <button
                  key={r.role}
                  type="button"
                  onClick={() => go(r.patch, r.href)}
                  className={cn(
                    "rounded-card border-[1.5px] p-4 text-left transition active:scale-[0.98] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-600",
                    on ? "border-lime-400 bg-lime-50" : "border-border bg-card hover:border-teal-500",
                  )}
                >
                  <r.icon className="size-7 text-teal-500" aria-hidden="true" />
                  <p className="mt-2 font-display text-lg font-extrabold text-navy-900">{r.label}</p>
                  <p className="text-sm leading-snug text-ink-500">{r.who}</p>
                </button>
              );
            })}
          </div>
        </section>

        {acts.map((act, i) => (
          <section key={act.title}>
            <SectionLabel aside={i === 0 ? (open ? "Auction is live" : "Bidding closed") : undefined}>{act.title}</SectionLabel>
            <StepList steps={act.steps.map((s) => ({ ...s, n: ++n }))} />
          </section>
        ))}

        <section>
          <SectionLabel>More screens</SectionLabel>
          <StepList steps={extras} />
        </section>

        <button
          type="button"
          onClick={() => {
            resetDB();
            clearViewer();
            try {
              sessionStorage.removeItem("outbid:setup-draft");
            } catch {
              /* ignore */
            }
            toast("Demo reset");
          }}
          className="flex w-full items-center justify-center gap-2 rounded-full py-3 font-display font-bold text-ink-500 hover:text-navy-900"
        >
          <RotateCcw className="size-4" aria-hidden="true" /> Reset the demo
        </button>
      </PageBody>
    </Screen>
  );
}

type Step = { n?: number; who: string; title: string; href?: string; action?: () => void };

function StepList({ steps }: { steps: Step[] }) {
  const cls =
    "flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-surface focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-blue-600";
  return (
    <ol className="divide-y divide-border overflow-hidden rounded-card border border-border bg-card">
      {steps.map((s) => {
        const body = (
          <>
            <span
              className={cn(
                "grid size-9 shrink-0 place-items-center rounded-full font-display text-sm font-extrabold",
                s.n ? "bg-navy-900 text-white" : "bg-chip text-navy-900",
              )}
            >
              {s.n ?? "+"}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-bold tracking-wider text-teal-500 uppercase">{s.who}</span>
              <span className="block font-display font-bold text-navy-900">{s.title}</span>
            </span>
            <ChevronRight className="size-5 shrink-0 text-ink-500" aria-hidden="true" />
          </>
        );
        return (
          <li key={s.title}>
            {s.href ? (
              <Link href={s.href} className={cls}>
                {body}
              </Link>
            ) : (
              <button type="button" onClick={s.action} className={cls}>
                {body}
              </button>
            )}
          </li>
        );
      })}
    </ol>
  );
}
