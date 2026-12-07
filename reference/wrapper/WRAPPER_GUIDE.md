# Bouquet Wrapper Assembly Guide

For any AI that resumes this work. Read this first, then look at the reference images in this folder
(`reference/wrapper/`). Build the SVG wrappers and ribbons from these references, not from imagination.

## 0. Goal
Make paper wrappers and ribbons for the bouquet that look like the references: real wrapped paper
(sheets, folds, overlaps, a gathered neck, a tail), NOT a vase and NOT a mermaid tail. Colors do not
have to match the references (colors come from `WRAPPERS` and `RIBBONS` in `lib/data.js`). Shapes, folds,
overlaps, and dark fold shading must match.

## 1. Reference files (save them in this folder with these names)
| File | What it is |
|---|---|
| `cream-sheet.png` | Design sheet for the cream/kraft style (from the sunflower bouquet): empty wrapper left, 6 parts top right, ribbon bottom right |
| `violet-sheet.png` | Same layout, lavender outside + pale pink lining, wavy top edges, big satin bow |
| `peach-sheet.png` | Same layout, peach-pink outside + cream-pink lining, wavy top edges, flared pleated tail, big satin bow |
| `cream-bouquet.png`, `violet-bouquet.png`, `peach-bouquet.png` | The original photos/illustrations with flowers (to see how flowers sit in the wrapper) |
| `fan-sheet-parts.png`, `fan-sheet-views.png`, `fan-sheet-full.png` | First sheets (fan of tall back sheets, white lining, crossing front flaps, pleated tail, front/side/back/tail views) |

If a file is missing, ask the user to put it here. Do not guess a shape that has no reference.

## 2. What each style looks like (read the image first, this is only a summary)

### 2.1 Fan style (DONE) -> `components/LayeredWrapper.js`, style id `layered`, label "Layered folds"
- Back: 5 tall rounded sheets fanned behind the flowers, centre one tallest, folded peak on the right.
- White lining pieces folded over the rim, two big front flaps crossing down to a narrow neck.
- Tail: short, 7 pleated panels, pointed staggered tips.
- Status: traced and checked. Needs polish only (smoother flap curves, bottom edge of the tail, fold corner on the right flap).

### 2.2 Cream style (TODO) -> `cream-sheet.png`
- Back sheets: one BIG tilted square sheet (top edge rises to the right), a second sheet peeking behind it at the bottom/left.
- Inner sheets: tall narrow WHITE sheets inside, left and right, leaning outward (right one bigger with a pointed top corner).
- Outer right sheet: tan sheet with a pointed corner sticking out at the right.
- Front flaps: left and right flaps wrap into a cone, each with a folded-over triangle corner.
- Front fold over the neck: wide boat/V shape with two upward points, a white sliver of the inner sheet above it.
- Neck: narrow and gathered.
- Tail: LONG and twisted (about 40 to 45 percent of the full height). 2 to 3 big hanging sheets, uneven pointed ends at different heights.
- Ribbon: thin flat ribbon (not a fat bow): small knot, two thin loops going out left and right, two long tails hanging down (one longer), slight twists.

### 2.3 Violet style (TODO) -> `violet-sheet.png`
- Two-tone paper: outside lavender, lining pale pink.
- Back: 3 lavender sheets fanned, with a WAVY (scalloped) top edge.
- Inner sheet: one big pale pink trapezoid, wavy top, in the middle.
- Front flaps (left, right): lavender outside, the pale pink lining shows as a curve on the inner side, forming a cone with pointed tips.
- Bow sits at the neck. Tail: narrow pleated bundle, lavender panels with pale pink showing in the middle, pointed ends.
- Ribbon: large satin bow, 2 wide loops with highlight, round knot, 2 wide tails with V-cut ends.
- Note: in `violet-sheet.png` piece 5 ("Front Cuff") is drawn as a small bow. Treat it as the bow, and build the cuff from the empty wrapper picture.

### 2.4 Peach style (TODO) -> `peach-sheet.png`
- Two-tone paper: outside peach-pink, lining cream-pink.
- Back: wide fan of peach sheets with wavy top edges.
- Inner sheet: cream-pink trapezoid, wavy top.
- Front cuff: cream-pink crown/zigzag fold (about 5 points) over the neck. Peach outer flaps swoop in from both sides down to the neck point.
- Neck: gathered at one point, bow loops peek out behind it.
- Tail: wide flared pleated skirt, all pleats converge at the neck, pointed tips with a wavy bottom.
- Ribbon: large satin bow, 2 loops, knot, 2 long tails with V-cut ends.

## 3. Project rules to follow (from this project)
- Canvas is 300x400. Stems end near (150,305). The bow/neck centre is (150,318). Do not move these.
- Wrapper is split in two so the flowers sit between them:
  - `WrapperBack`: sheets behind the flowers + body fill so no gaps show at the sides.
  - `WrapperFront`: drawn after the flowers, with the opening LOWERED so the flower heads stay visible.
- `components/Wrapper.js` routes each style: `WRAPPER_STYLES` list + `WrapperBack` / `WrapperFront`. Each new style goes in its own file (like `LayeredWrapper.js`) and `Wrapper.js` only delegates to it. Do not change the other styles.
- Draw shapes in the reference picture's own pixel space and scale them with ONE transform:
  `const T = "translate(150 318) scale(S) translate(-NECKX -NECKY)"` where (NECKX, NECKY) is the neck centre in the reference picture. Pick S so the whole wrapper fits x 25..275 and y 105..399.
- Corners must be softly rounded (no sharp ones): use the `Paper` helper (round-joined strokes) from `LayeredWrapper.js`.
- Colors: always from `shade(color, amount)`. Two-tone styles need a second (lining) color. Add a `lining` field to the matching entries in `WRAPPERS` (`lib/data.js`) instead of hard-coding colors. Approved palettes (kraft, pink, white, lavender) must stay.
- Ribbons: the ribbon options use `RIBBONS` colors. Keep `Bow` working. New ribbon designs are new variants (thin ribbon, big satin bow), selected in the lab.
- No sharp "ears" sticking out, no white gaps on the sides, tail must not look like a mermaid tail.

## 4. How to work (one style at a time)
1. Open the sheet image for the style. Write down the outline of each part (back, inner, flaps, cuff, neck, tail) as coordinates in the picture.
2. Build the style in its own file. Back first, then front, then neck and tail.
3. Open `http://localhost:3001/lab`, pick Rose, tick "Inside wrapper", pick the style, screenshot with Playwright. Also check the plain "Wrapper" asset.
4. Compare with the reference and fix differences: silhouette first, then overlaps, then fold shading.
5. Show the user the link, then STOP and wait for approval (see PLAN.md rules). Only then move to the next style.
6. Check the box in PLAN.md after approval.

## 5. Status
- [x] Fan style (Layered folds): built, needs polish
- [ ] Cream style
- [ ] Violet style
- [ ] Peach style
- [ ] Ribbon variants: thin cream ribbon, big satin bow (violet), big satin bow (peach)
- [ ] Polish Fan style (smoother flaps, curved tail bottom, right flap fold)
- [ ] Update `WRAPPER_STYLES` labels and add the lining colors in `lib/data.js`
- [ ] Delete leftover temp files in the project root: `layered-front.tmp`, `splice.tmp.js`
