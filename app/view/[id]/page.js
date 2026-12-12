"use client";
import { Suspense, use, useEffect, useState } from "react";
import BouquetView from "@/components/BouquetView";
import { LoaderScreen } from "@/components/GiftLoader";

// Reading `params` must happen inside <Suspense> (cacheComponents is on), same as /view does for ?d=
function ShortView({ params }) {
  const { id } = use(params);
  const [data, setData] = useState(undefined);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/bouquet/${encodeURIComponent(id)}`)
      .then((res) => (res.ok ? res.json() : null))
      .catch(() => null)
      .then((json) => {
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

