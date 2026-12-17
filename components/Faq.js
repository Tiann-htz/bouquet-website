"use client";

import { useState } from "react";
import Button3D from "@/components/Button3D";

const FAQS = [
  { q: "Is it free?", a: "Yes. Making a bouquet and sharing it is free." },
  { q: "Do I need an account?", a: "No. Build your bouquet, then send it with a link, a QR code or an email." },
  { q: "How does the person get it?", a: "They open your link, tap the wax seal, and the bouquet blooms with your letter, photos and music." },
  { q: "Can I add photos or a voice message?", a: "Yes. Add photos, write a letter, or record a short voice message to go with the bouquet." },
  { q: "Does it work on a phone?", a: "Yes. Both making and opening a bouquet are made for phones first, and they work on a computer too." },
  { q: "Can I pick the music?", a: "Yes. Choose from a set of soft romantic songs. It starts after they tap to open the gift." },
  { q: "Can I get a bouquet removed?", a: "Yes. Send us the bouquet link through the contact form and we will delete it." },
];

const FIRST = 4;

function FaqItem({ q, a }) {
  return (
    <details className="faq-item group rounded-2xl bg-white/80 ring-1 ring-rose-200/70 open:bg-white open:ring-rose-300">
      <summary className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl px-5 py-4 font-[family-name:var(--font-ui)] text-base font-semibold text-rose-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500">
        {q}
        <svg
          className="faq-plus h-5 w-5 shrink-0 text-rose-500 transition-transform duration-200"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
      </summary>
      <p className="px-5 pb-5 text-[0.95rem] leading-relaxed text-rose-950/80">{a}</p>
    </details>
  );
}

export default function Faq() {
  const [all, setAll] = useState(false);

  return (
    <div className="mx-auto w-full max-w-2xl">
      <div className="flex flex-col gap-3">
        {FAQS.slice(0, FIRST).map((f) => (
          <FaqItem key={f.q} {...f} />
        ))}
        {/* The other questions are always in the page but folded shut, and open smoothly (see .faq-more in landing.css).
            `inert` keeps them out of the tab order and away from screen readers until they are shown. */}
        <div className="faq-more" data-open={all} inert={!all}>
          {/* The small padding keeps the rings of the cards from being clipped by overflow-hidden. */}
          <div className="-mx-1 -mb-1 -mt-1 flex min-h-0 flex-col gap-3 overflow-hidden px-1 pb-1 pt-1">
            {FAQS.slice(FIRST).map((f) => (
              <FaqItem key={f.q} {...f} />
            ))}
          </div>
        </div>
      </div>
      <div className="mt-6 flex justify-center">
        <Button3D variant="white" onClick={() => setAll((v) => !v)} aria-expanded={all}>
          {all ? "Show fewer questions" : `View all ${FAQS.length} questions`}
        </Button3D>
      </div>
    </div>
  );
}
