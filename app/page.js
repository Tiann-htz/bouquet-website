import "./landing.css";
import { Background } from "@/components/Backgrounds";
import SiteFooter from "@/components/SiteFooter";
import FloatingBits from "@/components/FloatingBits";
import Button3D from "@/components/Button3D";
import Faq from "@/components/Faq";
import ContactForm from "@/components/ContactForm";
import { CONTACT_EMAIL } from "@/lib/site";

const STEPS = [
  { n: "1", title: "Build", text: "Pick flowers, fillers, a wrapper, a ribbon and a little friend to sit beside your bouquet." },
  { n: "2", title: "Write", text: "Add photos and a letter from the heart, or record a voice message." },
  { n: "3", title: "Wrap", text: "Choose an envelope with a wax seal, a card, a scene and romantic music." },
  { n: "4", title: "Send", text: "Share it by email, QR code or link. They open the gift and the bouquet blooms." },
];

const TITLE = "font-[family-name:var(--font-brush)] text-3xl text-rose-600 sm:text-4xl";

export default function Home() {
  return (
    <>
      <div className="fixed inset-0 z-0" aria-hidden="true">
        <Background id="softpink" uid="home-bg" layout="auto" />
      </div>

      <div className="relative z-10 flex min-h-[100svh] flex-col">
        <main className="mx-auto w-full max-w-6xl flex-1 px-5">
          {/* Hero fills the first screen, so the next section only shows after scrolling. */}
          <section className="relative flex min-h-[100svh] items-center justify-center py-16">
            <FloatingBits />

            <div className="relative flex max-w-2xl flex-col items-center text-center">
              {/* Brand mark */}
              <div className="flex flex-col items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo.png" alt="" width={72} height={72} className="h-16 w-16 drop-shadow-md sm:h-[4.5rem] sm:w-[4.5rem]" />
                <p className="flex items-center gap-3 font-[family-name:var(--font-ui)] text-sm font-semibold uppercase tracking-[0.32em] text-rose-700 sm:text-base">
                  <span className="h-px w-8 bg-rose-300 sm:w-12" aria-hidden="true" />
                  Bouquet of Love
                  <span className="h-px w-8 bg-rose-300 sm:w-12" aria-hidden="true" />
                </p>
              </div>

              <h1 className="mt-6 font-[family-name:var(--font-brush)] text-5xl leading-[1.2] text-balance text-rose-600 drop-shadow-[0_2px_0_rgba(255,255,255,0.9)] sm:text-6xl lg:text-7xl">
                A bouquet that never wilts
              </h1>
              <p className="mt-5 max-w-lg text-lg leading-relaxed text-rose-950/80 sm:text-xl">
                Build it flower by flower, tuck a letter inside, and send it to someone you love with a single link.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <Button3D href="/create" size="lg">
                  Create a Bouquet
                </Button3D>
                <Button3D href="/#how" variant="white" size="lg">
                  How it works
                </Button3D>
              </div>
              <p className="mt-5 text-sm text-rose-900/60">Free to make. No account needed.</p>
            </div>
          </section>

          <section id="how" className="scroll-mt-24 py-16 md:py-20" aria-labelledby="how-title">
            <h2 id="how-title" className={`${TITLE} text-center`}>
              How it works
            </h2>
            <ol className="mt-12 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((s, i) => (
                <li key={s.n} className="relative flex flex-col items-center text-center">
                  {/* Dotted line from this number to the next one (wide screens only). */}
                  {i < STEPS.length - 1 && (
                    <span
                      className="pointer-events-none absolute left-[calc(50%+1.875rem)] top-[1.375rem] hidden w-[calc(100%-2.5rem)] border-t-2 border-dashed border-rose-300 lg:block"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full bg-rose-500 font-[family-name:var(--font-ui)] text-xl font-bold text-white shadow-[0_4px_0_#b8164f]">
                    {s.n}
                  </span>
                  <div className="mt-4 w-full flex-1 rounded-3xl bg-white/80 px-5 pb-6 pt-5 ring-1 ring-rose-200/70">
                    <h3 className="font-[family-name:var(--font-ui)] text-xl font-semibold text-rose-900">{s.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-rose-950/80">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-10 flex justify-center">
              <Button3D href="/create" size="lg">
                Start your bouquet
              </Button3D>
            </div>
          </section>

          <section id="faq" className="scroll-mt-24 py-16 md:py-20" aria-labelledby="faq-title">
            <h2 id="faq-title" className={`${TITLE} mb-8 text-center`}>
              Questions people ask
            </h2>
            <Faq />
          </section>

          <section id="contact" className="scroll-mt-24 py-16 md:py-20" aria-labelledby="contact-title">
            <div className="text-center">
              <h2 id="contact-title" className={TITLE}>
                Get in Touch
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-base text-rose-950/75 sm:text-lg">
                Have a question, feedback, or a feature request? We&apos;d love to hear from you!
              </p>
            </div>

            <div className="mx-auto mt-10 grid w-full max-w-5xl items-start gap-10 md:grid-cols-[1fr_1.05fr]">
              <div className="flex flex-col gap-8">
                <div id="feedback" className="flex scroll-mt-24 gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-500 shadow-[0_3px_0_#f9c5d8] ring-1 ring-rose-200">
                    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />
                    </svg>
                  </span>
                  <div>
                    <h3 className="font-[family-name:var(--font-ui)] text-xl font-semibold text-rose-950">We Value Your Feedback</h3>
                    <p className="mt-2 leading-relaxed text-rose-950/75">
                      Bouquet of Love is constantly evolving. If you have any suggestions on how we can improve the experience or add new features, please let us know!
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-500 shadow-[0_3px_0_#f9c5d8] ring-1 ring-rose-200">
                    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="3" y="5" width="18" height="14" rx="2.5" />
                      <path d="m4 7 8 6 8-6" />
                    </svg>
                  </span>
                  <div>
                    <h3 className="font-[family-name:var(--font-ui)] text-xl font-semibold text-rose-950">Contact Support</h3>
                    <p className="mt-2 leading-relaxed text-rose-950/75">
                      You can also email us directly
                      {CONTACT_EMAIL && (
                        <>
                          {" "}at{" "}
                          <a className="font-semibold text-rose-600 hover:underline" href={`mailto:${CONTACT_EMAIL}`}>
                            {CONTACT_EMAIL}
                          </a>
                        </>
                      )}
                      .
                    </p>
                  </div>
                </div>
              </div>

              <ContactForm email={CONTACT_EMAIL} />
            </div>
          </section>
        </main>

        <SiteFooter />
      </div>
    </>
  );
}
