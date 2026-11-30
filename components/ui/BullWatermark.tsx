import { cn } from "@/lib/cn";

/**
 * Faint school-mascot watermark for gradient headers: the Branson bull (public/brand/bull.png,
 * transparent background), shown at low opacity so the header text stays readable.
 */
export function BullWatermark({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/brand/bull.png"
      alt=""
      aria-hidden="true"
      draggable={false}
      className={cn("pointer-events-none absolute h-auto opacity-25 select-none", className)}
    />
  );
}
