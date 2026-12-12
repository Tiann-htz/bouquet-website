import { SITE_NAME } from "@/lib/site";

// Credit at the very bottom-left of the gift page: "<logo> Made with Bouquet of Love".
// It is plain text, not a button: only the logo sits on a small white circle.
// It is `absolute`, not `fixed`: BouquetView puts it inside a wrapper as tall as the page, so it sits at the bottom of the page itself
// and scrolls with it (on a phone it never floats next to the "Music on" button). On desktop the page is one screen tall, so it is at the bottom of the screen.
// The text changes with the background the sender chose, so it can be read on every one of them:
//  - "light" tone (white text, dark halo): dark backgrounds, like Night sky
//  - "dark" tone (deep rose text, white halo): bright or mid backgrounds, like Soft pink, Plain cream and Garden
// It opens the landing page in a new tab, so the person never loses the gift they are looking at.

// Relative luminance (0 = black, 1 = white) of a #rrggbb color. Unknown formats count as bright.
function luminance(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(typeof hex === "string" ? hex.trim() : "");
  if (!m) return 1;
  const n = parseInt(m[1], 16);
  const lin = (v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
}

// Backgrounds whose bottom-left corner is always dark, whatever color the sender picked.
const ALWAYS_DARK = new Set(["night"]);

const TONES = {
  light: "text-white/90 [text-shadow:0_1px_3px_rgba(10,5,30,0.75),0_0_10px_rgba(10,5,30,0.55)] hover:text-white",
  dark: "text-rose-950/80 [text-shadow:0_0_6px_rgba(255,255,255,0.95),0_0_2px_rgba(255,255,255,0.95)] hover:text-rose-700",
};

export default function SiteCredit({ background, color }) {
  const tone = ALWAYS_DARK.has(background) || luminance(color) < 0.2 ? "light" : "dark";
  return (
    <div className="absolute bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-[max(0.75rem,env(safe-area-inset-left))] z-20 sm:bottom-[max(1rem,env(safe-area-inset-bottom))] sm:left-[max(1rem,env(safe-area-inset-left))]">
      <a
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Made with ${SITE_NAME}`}
        className={`group inline-flex items-center gap-1.5 text-xs leading-none transition-colors sm:gap-2 sm:text-[0.8125rem] md:text-sm ${TONES[tone]}`}
      >
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white shadow-[0_1px_4px_rgba(10,5,30,0.35)] ring-1 ring-black/5 sm:h-7 sm:w-7 md:h-8 md:w-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="" width={160} height={160} decoding="async" className="block h-4 w-4 sm:h-5 sm:w-5 md:h-[1.4rem] md:w-[1.4rem]" draggable={false} />
        </span>
        <span>
          <span className="max-[380px]:hidden">Made with </span>
          <span className="font-semibold underline-offset-2 group-hover:underline">{SITE_NAME}</span>
        </span>
      </a>
    </div>
  );
}
