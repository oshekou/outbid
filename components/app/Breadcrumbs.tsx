"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";
import { ChevronRight } from "lucide-react";
import { getAuction, getBusinessByToken, getItem, getPassDetail, getStudent, getTeam, isPitchPreview } from "@/lib/data";
import { useData } from "@/lib/data/hooks";
import { cn } from "@/lib/cn";

type Crumb = { label: string; href: string };

/**
 * "Demo › Auction › Starbucks for a month" at the top of every app screen, so people can step back
 * to where they came from. Built from the route; names (items, businesses, teams) come from
 * the demo data. Hidden on the home page, /demo itself and inside the pitch deck's and tour's phones.
 */
export function Breadcrumbs({ className }: { className?: string }) {
  const pathname = usePathname();
  const crumbs = useData(() => crumbsFor(pathname), [pathname]);
  // Inside the demo tour's phone (an iframe) the tour itself is the way back.
  if (!crumbs || crumbs.length < 2 || isPitchPreview() || window.self !== window.top) return null;

  return (
    <nav aria-label="Breadcrumb" className={cn("-mx-1 mb-3 overflow-x-auto [scrollbar-width:none]", className)}>
      <ol className="flex items-center gap-1 px-1 text-[0.8rem] font-semibold whitespace-nowrap text-white/75">
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1;
          return (
            <Fragment key={c.href}>
              {i > 0 ? <ChevronRight className="size-3.5 shrink-0 text-white/50" aria-hidden="true" /> : null}
              <li className={cn("min-w-0", last ? "max-w-[14rem]" : "max-w-[9rem]")}>
                {last ? (
                  <span aria-current="page" className="block truncate text-white">
                    {c.label}
                  </span>
                ) : (
                  <Link href={c.href} className="block truncate rounded underline-offset-2 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-lime-400">
                    {c.label}
                  </Link>
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}

/** The trail for a route, from /demo down to this page. Unknown routes get no trail. */
async function crumbsFor(pathname: string): Promise<Crumb[]> {
  const parts = pathname.split("/").filter(Boolean);
  const trail: Crumb[] = [{ label: "Demo", href: "/demo" }];
  const add = (label: string, href: string) => trail.push({ label, href });
  const [root, a, b, c, d] = parts;

  switch (root) {
    case "a": {
      if (!a) break;
      const base = `/a/${a}`;
      add("Auction", base);
      if (b === "items" && c) {
        const item = await getItem(c);
        add(item?.title ?? "Item", `${base}/items/${c}`);
        if (d === "outbid") add("Outbid", `${base}/items/${c}/outbid`);
        if (d === "post") add("Make a post", `${base}/items/${c}/post`);
      } else if (b === "join") add("Join", `${base}/join`);
      else if (b === "ask") add("Ask card", `${base}/ask`);
      else if (b === "me") add("Me", `${base}/me`);
      else if (b === "raised") add("Raised", `${base}/raised`);
      else if (b === "leaderboard") {
        add("Leaderboard", `${base}/leaderboard`);
        if (c) add((await getTeam(c))?.name ?? "Team", `${base}/leaderboard/${c}`);
      }
      break;
    }
    case "give": {
      if (!a || !b) break;
      const auction = await getAuction(a);
      const student = auction ? await getStudent(auction.id, b) : null;
      add(student ? `${student.displayName.split(" ")[0]}'s ask` : "Ask", `/give/${a}/${b}`);
      if (c === "item") add("Donate an item", `/give/${a}/${b}/item`);
      break;
    }
    case "b": {
      if (!a) break;
      add((await getBusinessByToken(a))?.name ?? "Business", `/b/${a}`);
      if (b === "redeem") add("Scan & redeem", `/b/${a}/redeem`);
      break;
    }
    case "admin":
      if (a) add("Organizer", `/admin/${a}`);
      break;
    case "pass": {
      if (!a) break;
      const pass = await getPassDetail(a);
      add(pass ? `Prize: ${pass.item.title}` : "Prize pass", `/pass/${a}`);
      break;
    }
    case "setup":
      add("Set up", "/setup");
      if (a === "teams") add("Teams", "/setup/teams");
      if (a === "social") add("Social", "/setup/social");
      break;
  }
  return trail;
}
