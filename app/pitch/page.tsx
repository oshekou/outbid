import type { Metadata } from "next";
import { Suspense } from "react";
import { PitchDeck } from "@/components/pitch/PitchDeck";

export const metadata: Metadata = {
  title: "The pitch",
  description: "Outbid: silent auctions run by students. A Catalyst Scholars Project by Olivia Shekou.",
};

export default function Page() {
  return (
    <Suspense fallback={null}>
      <PitchDeck />
    </Suspense>
  );
}
