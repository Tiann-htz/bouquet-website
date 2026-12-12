import { SITE_NAME } from "@/lib/site";

// Credit in the bottom left corner of the gift page: "<logo> Made with Bouquet of Love".
// It is plain text, not a button: only the logo sits on a small white circle, so it stays visible on any background.
// The text has a soft white halo so it can be read on the pink and dark backgrounds alike.
// It opens the landing page in a new tab, so the person never loses the gift they are looking at.
export default function SiteCredit() {
  return (
    <div className="fixed bottom-[max(0.9rem,env(safe-area-inset-bottom))] left-[max(0.9rem,env(safe-area-inset-left))] z-20">
      <a
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Made with ${SITE_NAME}`}
        className="group inline-flex items-center gap-2 text-[0.8125rem] leading-none text-rose-900/70 [text-shadow:0_0_6px_rgba(255,255,255,0.95),0_0_2px_rgba(255,255,255,0.95)] transition-colors hover:text-rose-700"
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white shadow-[0_1px_4px_rgba(60,15,35,0.25)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="" width={160} height={160} decoding="async" className="block h-5 w-5" draggable={false} />
        </span>
        <span>
          <span className="max-[380px]:hidden">Made with </span>
          <span className="font-semibold underline-offset-2 group-hover:underline">{SITE_NAME}</span>
        </span>
      </a>
    </div>
  );
}
