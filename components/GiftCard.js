"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Download, LoaderCircle, Printer } from "lucide-react";
import Bouquet from "@/components/Bouquet";
import Button3D from "@/components/Button3D";
import { SITE_NAME } from "@/lib/site";
import { CARD_THEMES, makeGiftCard } from "@/lib/giftCard";

const PRINT_CSS = `
.print-card { display: none; }
@media print {
  @page { size: landscape; margin: 0; }
  html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; min-height: 0 !important; }
  body > *:not(.print-card) { display: none !important; }
  .print-card { display: block; width: 100vw; height: 99vh; object-fit: contain; }
}
`;

export default function GiftCard({ bouquet, fillers, qrMarkup, onSaveQr }) {
  const [theme, setTheme] = useState("ivory");
  const [card, setCard] = useState(null); // { theme, blob, url, printUrl }
  const [failed, setFailed] = useState(false);
  const source = useRef(null); // hidden copy of the bouquet that gets drawn into the card
  const key = JSON.stringify([bouquet, fillers, qrMarkup, theme]);

  // The pictures are made ahead of time, so Save and Print react to the tap right away (phones require that for sharing).
  useEffect(() => {
    let alive = true;
    const urls = [];
    setCard(null);
    setFailed(false);
    if (!qrMarkup) return;
    const svgEl = source.current?.querySelector("svg");
    const common = { theme, svgEl, qrMarkup, to: (bouquet.to || "").trim(), from: (bouquet.from || "").trim(), siteName: SITE_NAME };
    Promise.all([makeGiftCard(common), makeGiftCard({ ...common, folded: true })])
      .then(([blob, folded]) => {
        if (!alive) return;
        urls.push(URL.createObjectURL(blob), URL.createObjectURL(folded));
        setCard({ theme, blob, url: urls[0], printUrl: urls[1] });
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  async function saveImage() {
    const slug = (bouquet.to || "").trim().replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 20);
    const name = slug ? `gift-card-${slug}.png` : "gift-card.png";
    const file = new File([card.blob], name, { type: "image/png" });
    // phones: the share sheet has "Save image" (to the gallery) and Messenger etc.
    if (window.matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        return;
      } catch (err) {
        if (err?.name === "AbortError") return;
      }
    }
    const a = document.createElement("a");
    a.href = card.url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  return (
    <div className="grid justify-items-center gap-4 border-t border-rose-200/70 pt-5 md:grid-cols-2 md:items-center md:gap-5">
      {/* desktop: card on the left, choices and buttons on the right */}

      <div className="flex aspect-[2/3] w-full max-w-xs items-center justify-center overflow-hidden rounded-xl shadow-lg">
        {card ? (
          <img src={card.url} alt="Gift card preview" className="h-full w-full" />
        ) : failed ? (
          <p className="p-4 text-center text-sm text-rose-900/70">The card could not be made. Reload the page and try again.</p>
        ) : (
          <LoaderCircle className="animate-spin text-rose-500" aria-label="Making your card" />
        )}
      </div>

      <div className="flex w-full flex-col items-center gap-4">
      <h3 className="font-[family-name:var(--font-ui)] text-xl font-semibold text-rose-900">Your gift card</h3>
      <div className="flex gap-3" role="group" aria-label="Card color">
        {Object.entries(CARD_THEMES).map(([id, t]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTheme(id)}
            aria-pressed={theme === id}
            className="flex flex-col items-center gap-1 text-xs font-semibold text-rose-900"
          >
            <span
              className={`h-9 w-9 rounded-full border-4 ${theme === id ? "ring-2 ring-rose-500 ring-offset-2" : ""}`}
              style={{ background: t.paper, borderColor: t.gold }}
            />
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex w-full max-w-xs flex-col gap-3">
        <Button3D onClick={saveImage} disabled={!card}>
          <span className="inline-flex items-center justify-center gap-2">
            <Download size={18} aria-hidden="true" /> Save card as image
          </span>
        </Button3D>
        <Button3D size="sm" variant="white" onClick={() => window.print()} disabled={!card}>
          <span className="inline-flex items-center justify-center gap-2">
            <Printer size={16} aria-hidden="true" /> Print folded card
          </span>
        </Button3D>
        <button type="button" onClick={onSaveQr} disabled={!qrMarkup} className="text-sm text-rose-700 underline underline-offset-4">
          Save the QR code only
        </button>
      </div>
      </div>

      <div ref={source} className="hidden" aria-hidden="true">
        {qrMarkup && (
          <Bouquet
            flowers={bouquet.flowers}
            fillers={fillers}
            wrapper={bouquet.wrapper}
            wrapperStyle={bouquet.wrapperStyle}
            ribbon={bouquet.ribbon}
            ribbonStyle={bouquet.ribbonStyle}
            extra={bouquet.extra}
            hearts={bouquet.hearts}
          />
        )}
      </div>

      {card &&
        createPortal(
          <>
            <style>{PRINT_CSS}</style>
            <img className="print-card" src={card.printUrl} alt="" />
          </>,
          document.body,
        )}
    </div>
  );
}
