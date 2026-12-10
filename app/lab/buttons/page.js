import Button3D from "@/components/Button3D";

// Preview of the 3D button set and fonts. Not linked from the site.

const Heart = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 21s-7.5-4.6-9.5-9.2C1.2 8.7 3 5.5 6.2 5.5c1.9 0 3.3 1 3.8 2.2.5-1.2 1.9-2.2 3.8-2.2 3.2 0 5 3.2 3.7 6.3C19.5 16.4 12 21 12 21z" />
  </svg>
);
const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
const Speaker = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4 4 0 0 0-2-3.5v7a4 4 0 0 0 2-3.5z" />
  </svg>
);

function Row({ title, note, children }) {
  return (
    <section className="rounded-3xl bg-white/60 p-6 ring-1 ring-rose-200/70 sm:p-8">
      <h2 className="font-[family-name:var(--font-ui)] text-lg font-semibold text-rose-900">{title}</h2>
      {note && <p className="mt-1 text-sm text-rose-900/65">{note}</p>}
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-8">{children}</div>
    </section>
  );
}

export default function ButtonPreview() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-5 py-10">
      <header>
        <p className="font-[family-name:var(--font-brush)] text-3xl text-rose-600 sm:text-4xl">3D buttons</p>
        <p className="mt-3 max-w-xl text-rose-950/80">
          Hover to lift, press to squash, Tab to see the focus ring. Fonts: Fredoka for buttons and labels, Pacifico for section titles.
        </p>
      </header>

      <Row title="Main action and secondary" note="Pink for the one thing you want them to do. White for everything else.">
        <Button3D href="/create" size="lg">
          Create a Bouquet
          <Arrow />
        </Button3D>
        <Button3D href="#how" variant="white" size="lg">
          How it works
        </Button3D>
      </Row>

      <Row title="Sizes">
        <Button3D size="sm">Small</Button3D>
        <Button3D>Medium</Button3D>
        <Button3D size="lg">Large</Button3D>
        <Button3D size="sm" variant="white">Small</Button3D>
        <Button3D variant="white">Medium</Button3D>
        <Button3D size="lg" variant="white">Large</Button3D>
      </Row>

      <Row title="With an icon">
        <Button3D>
          <Heart />
          Send with love
        </Button3D>
        <Button3D variant="white">
          Copy link
        </Button3D>
        <Button3D icon aria-label="Mute sound">
          <Speaker />
        </Button3D>
        <Button3D icon variant="white" aria-label="Favorite">
          <Heart />
        </Button3D>
      </Row>

      <Row title="Disabled">
        <Button3D disabled>Next</Button3D>
        <Button3D variant="white" disabled>Back</Button3D>
      </Row>

      <Row title="In a nav bar" note="How it sits in the header.">
        <div className="flex w-full items-center justify-between gap-3 rounded-full bg-white/85 py-2 pl-5 pr-3 ring-1 ring-rose-200/80">
          <span className="font-[family-name:var(--font-ui)] text-lg font-semibold text-rose-900">Bouquet of Love</span>
          <div className="flex items-center gap-4">
            <span className="hidden text-sm font-medium text-rose-900/75 sm:block">How it works</span>
            <Button3D href="/create" size="sm">Create</Button3D>
          </div>
        </div>
      </Row>

      <Row title="Type" note="Buttons and short labels in Fredoka. Section titles in Pacifico. Body stays Geist.">
        <div className="flex w-full flex-col gap-3">
          <p className="font-[family-name:var(--font-brush)] text-4xl text-rose-600">How it works</p>
          <p className="font-[family-name:var(--font-ui)] text-3xl font-bold text-rose-900">Design a bouquet. Send it today.</p>
          <p className="max-w-md text-rose-950/80">
            Pick your flowers, tuck in a letter, and share a link. They open the gift and the bouquet blooms.
          </p>
        </div>
      </Row>
    </main>
  );
}
