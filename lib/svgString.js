// Turns a React element tree into an SVG string WITHOUT react-dom/server (Next.js does not allow that import in server code).
// It runs the plain function components itself (the envelope drawings have no hooks and no state), then writes the SVG tags.
// Used for the share preview image (lib/ogCard.js). It is not a general React renderer.

// SVG attributes that must keep their camelCase spelling. Every other camelCase prop becomes kebab-case (strokeWidth -> stroke-width).
const KEEP_CASE = new Set([
  "viewBox",
  "preserveAspectRatio",
  "patternUnits",
  "patternContentUnits",
  "patternTransform",
  "gradientUnits",
  "gradientTransform",
  "clipPathUnits",
  "maskUnits",
  "markerUnits",
  "spreadMethod",
  "stdDeviation",
]);
const SKIP = new Set(["children", "key", "ref", "dangerouslySetInnerHTML"]);
const FRAGMENT = Symbol.for("react.fragment");
const MEMO = Symbol.for("react.memo");
const FORWARD_REF = Symbol.for("react.forward_ref");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function attrName(k) {
  if (k === "className") return "class";
  if (k === "xlinkHref") return "xlink:href";
  if (KEEP_CASE.has(k)) return k;
  return k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
}

function styleString(style) {
  return Object.entries(style)
    .filter(([, v]) => v != null && v !== false)
    .map(([k, v]) => `${k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}:${v}`)
    .join(";");
}

export function svgString(node) {
  if (node == null || typeof node === "boolean") return "";
  if (Array.isArray(node)) return node.map(svgString).join("");
  if (typeof node === "string" || typeof node === "number") return esc(node);

  const { type, props = {} } = node;
  if (typeof type === "function") return svgString(type(props));
  if (type === FRAGMENT) return svgString(props.children);
  if (type && typeof type === "object") {
    if (type.$$typeof === MEMO) return svgString({ type: type.type, props });
    if (type.$$typeof === FORWARD_REF) return svgString(type.render(props, null));
  }
  if (typeof type !== "string") throw new Error("svgString: unsupported element type");

  let attrs = "";
  for (const [k, v] of Object.entries(props)) {
    if (SKIP.has(k) || v == null || v === false || typeof v === "function") continue;
    const value = k === "style" && typeof v === "object" ? styleString(v) : v === true ? "true" : v;
    attrs += ` ${attrName(k)}="${esc(value)}"`;
  }
  const inner = svgString(props.children);
  return inner ? `<${type}${attrs}>${inner}</${type}>` : `<${type}${attrs}/>`;
}
