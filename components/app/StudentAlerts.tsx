"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useToast } from "@/components/app/Toast";
import { isPitchPreview, listStudentAlerts } from "@/lib/data";
import { useData } from "@/lib/data/hooks";
import { money } from "@/lib/format";
import { useViewer } from "@/lib/session";

/**
 * Pops up "Gott's Roadside donated!" for the student on this device when a business
 * they asked donates (or the item goes live). Testing feedback: the student who asked
 * wants to know the store actually followed through.
 * Only fires inside the student/bidder app (/a/...), not on business or admin screens.
 */
export function StudentAlerts() {
  const { studentId: id, role } = useViewer();
  // Only the student sees these: a bidder on the same device shouldn't get "+1 pt for you".
  const studentId = role === "student" ? id : null;
  const pathname = usePathname();
  const toast = useToast();
  const shown = useRef(new Set<string>());
  const alerts = useData(async () => (studentId ? listStudentAlerts(studentId) : []), [studentId]);

  useEffect(() => {
    // No pop-ups inside the pitch deck's phones: the Me screen shows the alerts instead.
    if (!alerts || !pathname.startsWith("/a/") || pathname.endsWith("/me") || isPitchPreview()) return;
    for (const a of alerts.filter((x) => !x.read && !shown.current.has(x.id)).reverse()) {
      shown.current.add(a.id);
      toast(
        a.kind === "student_donation"
          ? `${a.businessName} donated ${a.itemTitle.toLowerCase()} because you asked! 10 pts once it's approved.`
          : a.kind === "student_bid"
            ? `New bid: ${money(a.amountCents)} on ${a.itemTitle.toLowerCase()}. +1 pt for you!`
            : `${a.itemTitle} is approved: +10 pts, and every bid earns you 1 more.`,
      );
    }
  }, [alerts, pathname, toast]);

  return null;
}

/** Unread alert count for the Me tab badge. */
export function useUnreadAlerts() {
  const { studentId } = useViewer();
  const alerts = useData(async () => (studentId ? listStudentAlerts(studentId) : []), [studentId]);
  return alerts?.filter((a) => !a.read).length ?? 0;
}
