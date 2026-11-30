import { Suspense } from "react";
import { ScreenSkeleton } from "@/components/app/States";
import { Raised } from "@/components/screens/Raised";

export const metadata = { title: "Raised for the cause" };

export default function Page() {
  return (
    <Suspense fallback={<ScreenSkeleton />}>
      <Raised />
    </Suspense>
  );
}
