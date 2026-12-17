import Link from "next/link";
import Button3D from "@/components/Button3D";
import { SITE_NAME, CONTACT_EMAIL } from "@/lib/site";

const LINKS = [
  { href: "/#how", label: "How it works" },
  { href: "/#faq", label: "FAQ" },
  ...(CONTACT_EMAIL ? [{ href: "/#contact", label: "Contact" }] : []),
];

// Top bar shared by the landing page and the Terms / Privacy pages.
export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 px-3 pt-3 sm:px-5">
      <nav
        className="relative mx-auto flex w-full max-w-6xl items-center justify-between gap-3 rounded-full bg-white/90 py-2 pl-3 pr-2.5 shadow-sm ring-1 ring-rose-200/80"
        aria-label="Main"
      >
        <Link href="/" className="flex min-w-0 items-center gap-2" aria-label={`${SITE_NAME} home`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white ring-1 ring-rose-200 shadow-[0_2px_0_#f9c5d8]">
            <img src="/logo.png" alt="" width={28} height={28} className="h-7 w-7" />
          </span>
          <span className="truncate font-[family-name:var(--font-ui)] text-lg font-semibold text-rose-900">{SITE_NAME}</span>
        </Link>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <div className="hidden items-center sm:flex">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="rounded-full px-3.5 py-2 font-[family-name:var(--font-ui)] text-[0.95rem] font-medium text-rose-900/80 hover:bg-rose-50 hover:text-rose-900"
              >
                {l.label}
              </Link>
            ))}
          </div>

          {/* Phone menu: plain <details>, works without JavaScript. */}
          <details className="group relative sm:hidden">
            <summary
              className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full text-rose-900 hover:bg-rose-50 [&::-webkit-details-marker]:hidden"
              aria-label="Menu"
            >
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </summary>
            <div className="absolute right-0 top-12 w-48 rounded-2xl bg-white p-2 shadow-lg ring-1 ring-rose-200">
              {LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="block rounded-xl px-4 py-3 font-[family-name:var(--font-ui)] text-base font-medium text-rose-900 hover:bg-rose-50"
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </details>

          <Button3D href="/create" size="sm">
            Create
          </Button3D>
        </div>
      </nav>
    </header>
  );
}
