// A template (unlike a layout) is created fresh on every visit, so /create always fades in
// when you arrive from another page. Opacity only, so nothing inside it is affected.
export default function CreateTemplate({ children }) {
  return <div className="page-in">{children}</div>;
}
