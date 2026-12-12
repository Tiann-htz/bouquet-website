// Small "made by" credit in the bottom left corner of the gift page: the BinDev icon + the BinDev text logo.
// Both are light-theme PNGs (green + gray), exported at about 3x their display size so they stay sharp on phones.
export default function BinDevCredit() {
  return (
    <a
      href="https://bindev.vercel.app"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Made by BinDev"
      className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-[max(0.75rem,env(safe-area-inset-left))] z-20 flex items-center gap-1.5 opacity-90 transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose-400"
    >
      <img src="/brand/bindev-mark.png" alt="" width={127} height={96} decoding="async" className="block h-6 w-auto" draggable={false} />
      <img src="/brand/bindev-wordmark.png" alt="" width={364} height={56} decoding="async" className="block h-4 w-auto" draggable={false} />
    </a>
  );
}
