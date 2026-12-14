"use client";
import { Suspense, use, useEffect, useState } from "react";
import BouquetView from "@/components/BouquetView";
import { LoaderScreen } from "@/components/GiftLoader";
import { diagAlert, diagStage, installViewDiag } from "@/lib/viewDiag";

installViewDiag(); // starts as soon as this page's script runs, so even a crash right after the loader is reported

// Loads the saved bouquet. A slow or sleeping server no longer leaves the loader waiting forever: each try gives up after 12 s, 3 tries.
// 404 = really not found (null). Anything else that fails is reported on screen (see lib/viewDiag.js) and also ends as null.
async function loadBouquet(id) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12000);
    const t0 = performance.now();
    try {
      const res = await fetch(`/api/bouquet/${encodeURIComponent(id)}`, { signal: ctrl.signal });
      clearTimeout(timer);
      if (res.status === 404) {
        diagStage("api-404");
        return null;
      }
      if (res.ok) {
        const json = await res.json();
        diagStage(`api-ok ${Math.round(performance.now() - t0)}ms`);
        return json;
      }
      diagAlert(`api answered ${res.status} (try ${attempt}/3)`);
    } catch (e) {
      clearTimeout(timer);
      diagAlert(`api ${e?.name === "AbortError" ? "timed out after 12s" : "failed: " + (e?.message || e)} (try ${attempt}/3)`);
    }
    await new Promise((r) => setTimeout(r, 700 * attempt));
  }
  diagAlert("could not load the bouquet after 3 tries (network or server)");
  return null;
}

// Reading `params` must happen inside <Suspense> (cacheComponents is on), same as /view does for ?d=
function ShortView({ params }) {
  const { id } = use(params);
  const [data, setData] = useState(undefined);

  useEffect(() => {
    let cancelled = false;
    diagStage("api-fetch");
    loadBouquet(id).then((json) => {
      if (!cancelled) setData(json);
    });
    return () => {
      cancelled = true;
    };
  }, [id]);

  return <BouquetView data={data} />;
}

// Short link: the bouquet is saved online and loaded by its id.
export default function ShortViewPage({ params }) {
  return (
    <Suspense fallback={<LoaderScreen />}>
      <ShortView params={params} />
    </Suspense>
  );
}