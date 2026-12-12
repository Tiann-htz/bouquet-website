import { SITE_NAME } from "@/lib/site";

// Small credit in the bottom left corner of the gift page: the site's own logo + name, same as in the header.
// It opens the landing page in a new tab, so the person never loses the gift they are looking at.
// A plain light pill (no blur, which is heavy on slow phones) so it can be read on every background.
export default function SiteCredit() {
  return (
    <a
      href="/"
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Made with ${SITE_NAME}`}
      className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-[max(0.75rem,env(safe-area-inset-left))] z-20 flex items-center gap-1.5 rounded-full bg-white/80 py-1 pl-1.5 pr-3 opacity-95 shadow-sm ring-1 ring-rose-200/70 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.png" alt="" width={160} height={160} decoding="async" className="block h-6 w-6 shrink-0" draggable={false} />
      <span className="font-[family-name:var(--font-ui)] text-sm font-semibold leading-none text-rose-900">{SITE_NAME}</span>
    </a>
  );
}
