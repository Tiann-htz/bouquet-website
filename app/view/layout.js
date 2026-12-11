import { GiftLoaderShell } from "@/components/GiftLoader";

// Everything under /view (the ?d= links and the short /view/<id> links) sits behind the "A gift for you" cover
// until the gift is ready. See components/GiftLoader.js.
export default function ViewLayout({ children }) {
  return (
    <>
      {/* Without JavaScript the gift cannot load anyway, but the cover must not hide the page forever. */}
      <noscript>
        <style>{".gl-root{display:none!important}"}</style>
      </noscript>
      <GiftLoaderShell>{children}</GiftLoaderShell>
    </>
  );
}
