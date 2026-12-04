import { Suspense } from "react";
import { ScreenSkeleton } from "@/components/app/States";
import { FairApp } from "@/components/fair/FairApp";

export const metadata = {
  title: "Vote & bid for St. Jude",
  description: "Outbid at the fair: pick the local businesses we should ask, then try a practice bid. Everything we raise goes to St. Jude.",
};

export default function Page() {
  return (
    <Suspense fallback={<ScreenSkeleton />}>
      <FairApp />
    </Suspense>
  );
}
