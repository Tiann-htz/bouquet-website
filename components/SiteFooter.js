import Link from "next/link";
import { SITE_NAME, COPYRIGHT_YEAR } from "@/lib/site";

const COLS = [
  {
    title: "Support",
    links: [
      { href: "/#faq", label: "FAQ" },
      { href: "/#contact", label: "Contact Developer" },
      { href: "/#feedback", label: "Leave Feedback" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/terms", label: "Terms of Use" },
      { href: "/privacy", label: "Privacy Policy" },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className="relative z-10 mt-10 border-t border-rose-200/70 bg-white/60 px-5 pb-6 pt-10 backdrop-blur-sm">
      <div className="mx-auto grid w-full max-w-6xl gap-8 sm:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-xs">
          <Link href="/" className="flex items-center gap-2" aria-label={`${SITE_NAME} home`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white ring-1 ring-rose-200 shadow-[0_2px_0_#f9c5d8]">
              <img src="/logo.png" alt="" width={28} height={28} className="h-7 w-7" />
            </span>
            <span className="font-[family-name:var(--font-ui)] text-lg font-semibold text-rose-900">{SITE_NAME}</span>
          </Link>
          <p className="mt-3 text-sm leading-relaxed text-rose-950/70">
            A bouquet that never wilts, with a letter inside, sent with a link.
          </p>
        </div>
        {COLS.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="font-[family-name:var(--font-ui)] text-base font-semibold text-rose-900">{c.title}</h2>
            <ul className="mt-3 flex flex-col gap-2 text-sm text-rose-950/75">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-rose-900 hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <p className="mx-auto mt-8 w-full max-w-6xl border-t border-rose-200/60 pt-4 text-center text-xs text-rose-900/60 sm:text-left">
        © {COPYRIGHT_YEAR} {SITE_NAME}. All rights reserved.
      </p>
    </footer>
  );
}
