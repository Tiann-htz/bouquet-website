import "./landing.css";
import { Background } from "@/components/Backgrounds";
import SiteFooter from "@/components/SiteFooter";
import FloatingBits from "@/components/FloatingBits";
import Button3D from "@/components/Button3D";
import Faq from "@/components/Faq";
import ContactForm from "@/components/ContactForm";
import StepsReveal from "@/components/StepsReveal";
import LeaveTransition from "@/components/LeaveTransition";
import { CONTACT_EMAIL } from "@/lib/site";

// The same six steps, in the same order and with the same names, as the tabs on /create (see STEPS in app/create/page.js).
const STEPS = [
  { n: "1", icon: "bouquet", title: "Bouquet", text: "Wrapper, flowers, fillers, ribbon and extras." },
  { n: "2", icon: "letter", title: "Letter", text: "Write your letter. Add photos or a voice message." },
  { n: "3", icon: "names", title: "Names", text: "Who it is for and who it is from." },
  { n: "4", icon: "look", title: "Look", text: "Pick the envelope and the scene." },
  { n: "5", icon: "music", title: "Music", text: "Choose a song, or none." },
  { n: "6", icon: "send", title: "Send", text: "Share it by link, QR code or email." },
];

// Step icons are inline SVG paths (same 24px line style as the contact icons): no extra requests, no icon library, always sharp.
const ICONS = {
  bouquet: (
    <>
      <path d="M7 5c0 5.5 2 8.5 5 8.5s5-3 5-8.5l-2.6 2L12 3.5 9.6 7 7 5z" />
      <path d="M12 13.5V21" />
      <path d="M12 19c-2.2 0-3.8-1-4.8-3" />
      <path d="M12 18c2.2 0 3.8-1 4.8-3" />
    </>
  ),
  letter: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2.5" />
      <path d="M9 8h6M9 12h6M9 16h3" />
    </>
  ),
  names: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20c0-3.6 3-6 7-6s7 2.4 7 6" />
    </>
  ),
  look: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <circle cx="9" cy="10" r="1.6" />
      <path d="m21 16-4.5-4.5L8 20" />
    </>
  ),
  music: (
    <>
      <path d="M9 18V5l11-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="17" cy="16" r="3" />
    </>
  ),
  send: (
    <>
      <path d="m22 2-7 20-4-9-9-4 20-7Z" />
      <path d="M22 2 11 13" />
    </>
  ),
};

// The headline is split into words so each one can bloom on its own (see .hero-word in landing.css).
const HEADLINE = "A bouquet that never wilts".split(" ");

const TITLE = "font-[family-name:var(--font-brush)] text-3xl text-rose-600 sm:text-4xl";

export default function Home() {
  return (
    <>
      <LeaveTransition />
      <div className="fixed inset-0 z-0" aria-hidden="true">
        <Background id="softpink" uid="home-bg" layout="auto" />
      </div>

      <div className="landing-content relative z-10 flex min-h-[100svh] flex-col">
        <main className="mx-auto w-full max-w-6xl flex-1 px-5">
          {/* Hero fills the first screen, so the next section only shows after scrolling. */}
          <section className="relative flex min-h-[100svh] items-center justify-center py-16">
            <FloatingBits />

            <div className="relative flex max-w-2xl flex-col items-center text-center">
              {/* Brand mark */}
              <div className="flex flex-col items-center gap-3">
                {/* The logo pops in once, then floats very gently. Two layers so the two animations never fight over transform. */}
                <span className="hero-pop block">
                  <span className="hero-bob block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <span className="grid h-20 w-20 place-items-center rounded-full bg-white shadow-[0_10px_30px_-8px_rgba(190,24,88,0.35)] ring-1 ring-rose-100 sm:h-24 sm:w-24">
                      <img src="/logo.png" alt="" width={72} height={72} className="h-14 w-14 sm:h-16 sm:w-16" />
                    </span>
                  </span>
                </span>
                <p className="hero-fade flex items-center gap-3 font-[family-name:var(--font-ui)] text-sm font-semibold uppercase tracking-[0.32em] text-rose-700 sm:text-base" style={{ "--d": "0.15s" }}>
                  <span className="hero-line-l h-px w-8 bg-rose-300 sm:w-12" aria-hidden="true" />
                  Bouquet of Love
                  <span className="hero-line-r h-px w-8 bg-rose-300 sm:w-12" aria-hidden="true" />
                </p>
              </div>

              <h1 className="mt-6 font-[family-name:var(--font-brush)] text-5xl leading-[1.2] text-balance text-rose-600 drop-shadow-[0_2px_0_rgba(255,255,255,0.9)] sm:text-6xl lg:text-7xl">
                {HEADLINE.map((w, i) => (
                  <span key={i} className="hero-word" style={{ "--w": i, "--r": i % 2 === 0 ? "-6deg" : "5deg" }}>
                    {w}
                  </span>
                )).flatMap((el, i) => (i ? [" ", el] : [el]))}
              </h1>
              <p className="hero-fade mt-5 max-w-lg text-lg leading-relaxed text-rose-950/80 sm:text-xl" style={{ "--d": "1s" }}>
                Build it flower by flower, tuck a letter inside, and send it to someone you love with a single link.
              </p>
              {/* The animation sits on this wrapper, not on the buttons, so the buttons keep their own press effect. */}
              <div className="hero-inflate mt-8 flex flex-wrap justify-center gap-4" style={{ "--d": "1.2s" }}>
                <Button3D href="/create" size="lg">
                  Create a Bouquet
                </Button3D>
                <Button3D href="/#how" variant="white" size="lg">
                  How it works
                </Button3D>
              </div>
              <p className="hero-fade mt-5 text-sm text-rose-900/60" style={{ "--d": "1.45s" }}>Free to make. No account needed.</p>
            </div>
          </section>

          <section id="how" className="scroll-mt-24 py-16 md:py-20" aria-labelledby="how-title">
            <h2 id="how-title" className={`${TITLE} text-center`}>
              How it works
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-base text-rose-950/75 sm:text-lg">
              Six quick steps, in this order.
            </p>
            <StepsReveal />
            <ol className="mt-12 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {STEPS.map((s, i) => (
                <li key={s.n} data-step className="relative flex flex-col items-center text-center">
                  {/* Dotted line from this number to the next one: 3 per row on lg, all six in one row on xl. */}
                  {i % 3 !== 2 && (
                    <span
                      className="step-string pointer-events-none absolute left-[calc(50%+1.875rem)] top-[1.375rem] hidden w-[calc(100%-2.5rem)] border-t-2 border-dashed border-rose-300 lg:block xl:hidden"
                      aria-hidden="true"
                    />
                  )}
                  {i < STEPS.length - 1 && (
                    <span
                      className="step-string pointer-events-none absolute left-[calc(50%+1.875rem)] top-[1.375rem] hidden w-[calc(100%-2.5rem)] border-t-2 border-dashed border-rose-300 xl:block"
                      aria-hidden="true"
                    />
                  )}
                  {/* The number is a pin: the dotted line is the string through the pins, and each card hangs from its pin. */}
                  <span className="step-pin relative z-10 flex h-11 w-11 items-center justify-center rounded-full bg-rose-500 font-[family-name:var(--font-ui)] text-xl font-bold text-white ring-2 ring-white shadow-[0_4px_0_#b8164f,0_10px_14px_-4px_rgba(190,18,60,0.55)]">
                    {s.n}
                  </span>
                  <div
                    className={`step-card -mt-2 w-full flex-1 origin-top rounded-3xl bg-gradient-to-b from-white to-rose-50 px-4 pb-6 ring-1 ring-rose-200 shadow-[0_5px_0_#f9c5d8,0_20px_30px_-16px_rgba(190,18,60,0.4)] ${i % 2 === 0 ? "-rotate-[1.5deg]" : "rotate-[1.5deg]"}`}
                    style={{ paddingTop: "2.75rem", "--sw": i % 2 === 0 ? "-5deg" : "5deg" }}
                  >
                    <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-rose-50 text-rose-500 shadow-[0_3px_0_#f9c5d8] ring-1 ring-rose-200">
                      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        {ICONS[s.icon]}
                      </svg>
                    </span>
                    <h3 className="mt-3 font-[family-name:var(--font-ui)] text-xl font-semibold text-rose-900">{s.title}</h3>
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
