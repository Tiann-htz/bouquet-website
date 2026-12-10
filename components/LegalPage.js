import { Background } from "@/components/Backgrounds";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { CONTACT_EMAIL } from "@/lib/site";

// Shared page for Terms and Privacy: same header and footer as the landing page, one readable column.
export default function LegalPage({ title, updated, intro, children }) {
  return (
    <>
      <div className="fixed inset-0 z-0" aria-hidden="true">
        <Background id="softpink" uid="legal-bg" layout="auto" />
      </div>
      <div className="relative z-10 flex min-h-[100svh] flex-col">
        <SiteHeader />
        <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-8 md:py-12">
          <article className="rounded-3xl bg-white/80 p-6 shadow-sm ring-1 ring-rose-200/70 backdrop-blur sm:p-10">
            <h1 className="font-serif text-4xl font-bold text-rose-900 sm:text-5xl">{title}</h1>
            <p className="mt-2 text-sm text-rose-900/60">Last updated: {updated}</p>
            <p className="mt-6 text-base leading-relaxed text-rose-950/85">{intro}</p>
            {children}
          </article>
        </main>
        <SiteFooter />
      </div>
    </>
  );
}

export function Section({ title, children }) {
  return (
    <section className="mt-8">
      <h2 className="font-serif text-2xl font-bold text-rose-900">{title}</h2>
      <div className="mt-3 space-y-3 text-base leading-relaxed text-rose-950/85">{children}</div>
    </section>
  );
}

export function List({ items }) {
  return (
    <ul className="list-disc space-y-2 pl-5 marker:text-rose-400">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

// Only shown once CONTACT_EMAIL is filled in lib/site.js.
export function ContactSection() {
  if (!CONTACT_EMAIL) return null;
  return (
    <Section title="Contact">
      <p>
        Questions, removal requests or reports:{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-rose-600 underline">
          {CONTACT_EMAIL}
        </a>
        . If you want a bouquet removed, include its link.
      </p>
    </Section>
  );
}
