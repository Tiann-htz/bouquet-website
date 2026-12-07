import Link from "next/link";
import ClientBouquet from "@/components/ClientBouquet";
import { Background } from "@/components/Backgrounds";

const HERO_FLOWERS = [
  { type: "rose", color: "#e11d48" },
  { type: "rose", color: "#f472b6" },
  { type: "tulip", color: "#facc15" },
  { type: "daisy", color: "#ffffff" },
  { type: "sunflower", color: "#facc15" },
  { type: "tulip", color: "#f43f5e" },
  { type: "rose", color: "#a855f7" },
];

const STEPS = [
  { n: "1", title: "Build", text: "Pick flowers, fillers, a wrapper, a ribbon and a little friend to sit beside your bouquet." },
  { n: "2", title: "Write", text: "Add photos and a letter from the heart, or record a voice message." },
  { n: "3", title: "Wrap", text: "Choose an envelope with a wax seal, a card, a scene and romantic music." },
  { n: "4", title: "Send", text: "Share it by email, QR code or link. They open the gift and the bouquet blooms." },
];

export default function Home() {
  return (
    <>
      <div className="fixed inset-0 z-0" aria-hidden="true">
        <Background id="softpink" uid="home-bg" layout="auto" />
      </div>

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center px-5 pb-12">
        <section className="flex min-h-[100svh] w-full flex-col items-center justify-center gap-6 py-10 text-center md:flex-row md:gap-14 md:text-left">
          <ClientBouquet
            className="w-60 shrink-0 drop-shadow-xl sm:w-72 md:w-80"
            wrapper="kraft"
            flowers={HERO_FLOWERS}
            hearts
            animate
          />
          <div className="flex max-w-md flex-col items-center gap-5 md:items-start">
            <p className="font-script text-3xl text-rose-600">Sometimes the smallest gestures mean everything</p>
            <h1 className="font-serif text-5xl font-bold leading-tight text-rose-900 sm:text-6xl">The Bouquet</h1>
            <p className="text-lg text-rose-950/80">
              Build a bouquet that never wilts, tuck a letter inside, and send it to someone you love.
            </p>
            <Link href="/create" className="btn btn-primary mt-1 text-lg">
              Create a Bouquet
            </Link>
            <p className="text-sm text-rose-900/60">Free to make. No account needed.</p>
          </div>
        </section>

        <section className="w-full pb-8" aria-labelledby="how-title">
          <h2 id="how-title" className="text-center font-serif text-3xl font-bold text-rose-900">
            How it works
          </h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s) => (
              <li key={s.n} className="rounded-2xl bg-white/75 p-5 shadow-sm ring-1 ring-rose-200/70 backdrop-blur">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-600 font-serif text-lg font-bold text-white">
                  {s.n}
                </span>
                <h3 className="mt-3 font-serif text-xl font-bold text-rose-900">{s.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-rose-950/80">{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex justify-center">
            <Link href="/create" className="btn btn-primary text-lg">
              Start your bouquet
            </Link>
          </div>
        </section>

        <footer className="mt-4 text-center text-sm text-rose-900/60">Made with love.</footer>
      </main>
    </>
  );
}
