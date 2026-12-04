import { Logo, QRCode } from "@/components/ui";
import { CHARITY, FAIR_PUBLIC_URL, SCAN_CALL } from "@/content/fair";
import { storyTitle } from "@/content/story";

export const metadata = { title: "Scan to give feedback (poster)", robots: { index: false, follow: false } };

/**
 * One-page, letter-size poster of the pitch deck's last slide: big QR code to the fair app.
 * Print it from the browser (backgrounds on), or use the saved PDF in public/.
 */
export default function Poster() {
  const display = FAIR_PUBLIC_URL.replace(/^https?:\/\//, "");
  return (
    <div className="fullpage-root poster-page mx-auto flex flex-col overflow-hidden bg-white text-navy-900">
      <header className="bg-header-gradient px-[0.6in] pt-[0.45in] pb-[0.35in] text-white">
        <Logo width={190} priority />
        <p className="mt-[0.22in] font-display text-[14pt] font-bold tracking-[0.14em] text-lime-400 uppercase">{SCAN_CALL.eyebrow}</p>
        <h1 className="mt-1 font-display text-[40pt] leading-[1] font-extrabold tracking-[-0.04em] italic">
          {SCAN_CALL.title} <span className="text-lime-400">{SCAN_CALL.highlight}</span>
        </h1>
      </header>

      <main className="flex flex-1 flex-col items-center px-[0.6in] pt-[0.28in]">
        <p className="max-w-[6.8in] text-center text-[13.5pt] leading-snug text-ink-500">
          {SCAN_CALL.bodyBefore} <strong className="text-navy-900">{CHARITY.name}</strong>.
        </p>

        <div className="mt-[0.25in] flex flex-col items-center rounded-[28px] border-[3px] border-navy-900 px-[0.3in] pt-[0.25in] pb-[0.15in]">
          <QRCode value={FAIR_PUBLIC_URL} size={300} label={`QR code for ${display}`} />
          <p className="mt-3 font-display text-[18pt] font-extrabold">{display}</p>
          <p className="text-[12pt] text-ink-500">Point your phone camera here</p>
        </div>

        <ol className="mt-[0.25in] grid w-full max-w-[7.3in] grid-cols-3 gap-x-[0.22in]">
          {SCAN_CALL.steps.map((s, i) => (
            <li key={s} className="flex items-center gap-3 font-display text-[12.5pt] leading-tight font-bold">
              <span className="grid size-[0.38in] shrink-0 place-items-center rounded-full bg-lime-400 text-[14pt] font-extrabold text-navy-900">{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
      </main>

      <footer className="mt-auto shrink-0 border-t-[3px] border-lime-400 px-[0.6in] py-[0.2in] text-center text-[11pt]">
        <p>
          Every dollar goes to <strong>{CHARITY.name}</strong>
        </p>
        <p className="mt-0.5 text-ink-500">{storyTitle.eyebrow}</p>
      </footer>
    </div>
  );
}
