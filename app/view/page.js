"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import BouquetView from "@/components/BouquetView";
import { LoaderScreen } from "@/components/GiftLoader";
import { decodeBouquet } from "@/lib/encode";
import { installViewDiag } from "@/lib/viewDiag";

installViewDiag();

// Old links keep working: the whole bouquet is encoded inside ?d=
function EncodedView() {
  const params = useSearchParams();
  const [data, setData] = useState(undefined);

  useEffect(() => {
    const d = params.get("d");
    setData(d ? decodeBouquet(d) : null);
  }, [params]);

  return <BouquetView data={data} />;
}

export default function ViewPage() {
  return (
    <Suspense fallback={<LoaderScreen />}>
      <EncodedView />
    </Suspense>
  );
}