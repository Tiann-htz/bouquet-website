import ClientBouquet from "@/components/ClientBouquet";
import { SAMPLE_BOUQUET } from "@/lib/sampleBouquet";

export const metadata = {
  title: "Sample bouquet",
  robots: { index: false, follow: false },
};

// Plain white page with only the sample bouquet. Used to take the screenshots for the favicon (see favicon-source/).
export default function SamplePage() {
  return (
    <main className="fixed inset-0 z-50 flex items-center justify-center bg-white p-8">
      <div id="shot" className="w-[min(560px,90vw)]">
        <ClientBouquet {...SAMPLE_BOUQUET} className="block h-auto w-full" />
      </div>
    </main>
  );
}
