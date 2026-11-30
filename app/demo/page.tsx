import { Suspense } from "react";
import { DemoTour } from "@/components/tour/DemoTour";

export const metadata = { title: "Demo story" };

export default function Page() {
  return (
    <Suspense fallback={<div className="fullpage-root h-dvh bg-surface" />}>
      <DemoTour />
    </Suspense>
  );
}
