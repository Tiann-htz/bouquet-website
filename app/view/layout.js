// Everything under /view (the ?d= links and the short /view/<id> links). There is no cover/loader here any more:
// the "Open the gift" card just fades in when the gift is ready.
export default function ViewLayout({ children }) {
  return <>{children}</>;
}