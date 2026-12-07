"use client";
import { useEffect, useState } from "react";
import Bouquet from "@/components/Bouquet";

// The bouquet SVG uses trig, and server vs browser round the last decimals differently (hydration mismatch).
// So it is drawn in the browser only. The placeholder keeps the same size, so nothing jumps.
export default function ClientBouquet({ className = "", ...props }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready) return <div className={className} style={{ aspectRatio: "300 / 400" }} aria-hidden="true" />;
  return <Bouquet className={className} {...props} />;
}
