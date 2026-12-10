# PLAN: Bouquet Website

## Rules for the AI (read first)
- Work top to bottom. Resume at the FIRST unchecked `[ ]` step. Check it `[x]` right after it is applied.
- No logs. Only update the checkboxes here.
- Dev server port is **3001** only (`npm run dev -- -p 3001`). Never use 3000 (the VS Code MCP tool uses it).
- **Design work: ONE asset at a time.** Build it, show the user the link, then STOP and wait for the user to say it is approved. Only then check `[x]` and go to the next asset. Never batch several assets.
- Do not redo an approved asset unless the user asks.
- Use Playwright only to check visuals of important design work, on http://localhost:3001 (not 3000). Always show the user the link when done.
- UI text is English only. Pure JavaScript (no TypeScript). Next.js App Router + Tailwind v4.
- Colors of the current version are APPROVED by the user (keep the same palettes in `lib/data.js`).
- Every new asset is added to `/lab` (list in `app/lab/page.js`, colors in `lib/data.js`) so the user can check it alone, zoomed in and out, before it is used in the bouquet.

### Where the reference images live (look at them BEFORE designing; never draw from imagination)
| Folder (project root) | What is inside |
|---|---|
| `reference/` | Any single reference image from the user. `reference/wrapper/WRAPPER_GUIDE.md` = wrapper guide |
| `fillerforsvg/` | Parts sheets of the filler flowers (done) |
| `ribbonsforsvg/` | Parts diagrams of the ribbons / bows |
| `envelopeforsvg/` | Detailed PNG parts sheets of the letter envelope + letter card |
| `animalsforsvg/` | Detailed PNG parts sheets of the teddy bear and other animals |

If a folder is empty, ask the user for the PNG. Do not guess a shape that has no reference.

### Rules for tracing a PNG into SVG (envelope, teddy bear, animals, and any later asset)
- Same method as the wrappers, ribbons and fillers: the user generates a detailed PNG parts sheet, the AI traces it as SVG, part by part (assembled view first, then the separate parts).
- The SVG must MATCH the look of the assets already approved (rose, tulip, wrapper, ribbon, fillers): same coloring style, not a new style. Study `components/flowers/Lavender.js` and `components/flowers/PinkLily.js` first.
  - A base fill, a lighter SHINE/highlight shape, a darker SHADE shape (use opacity layers), small detail lines, and a thin outline in a darker tone of the same color (not pure black).
  - Same shine and shading direction as the other assets (light from the upper left, shade at the lower right).
  - Derive the light, pale and deep tones from ONE main `color` with `mix()` (see `palette()` in the filler files). Do not hard-code many random colors.
  - Flat fills, no `<defs>` gradients unless the asset family already uses them (wrappers use `WrapperDefs`).
- Keep the colors of the PNG as the default `color`, but the user can pick other colors in `/lab` (add a palette in `FLOWER_COLORS` in `lib/data.js`).
- One self-contained export per asset: `<Asset color seed flip />`, base at (0,0) or a documented origin, deterministic (`seed` only nudges small things).
- Build part by part so they can be moved or animated later (animals: head, ears, face, body, arms, legs, tail, accessory; envelope: back, flap, front pocket, inner pattern, letter card, seal).
- Use original designs only. Do not trace or imitate a known cartoon character, mascot or brand. The user generates generic/original characters.
- Compare with the PNG after each build (Playwright screenshot at `/lab`): silhouette first, then overlaps, then shine and shading.
- The PNG is only a guide, NOT the final truth. The PNGs can have wrong or off details (misaligned parts, odd faces, uneven shapes). Fix them in the actual SVG so the result looks clean and right, not off. The SVG is what the user judges.
- Every new asset gets a sample preview in `/lab` so the user can check it before it is used.

### Envelope rules
- ONE variation only per envelope pattern (seed fixed at 1, no Variation slider). Keep the SVG light so the site does not lag.
- Copy only the PATTERN (the flower/leaf decoration) from the envelope PNG. No cartoons, characters, animals or other illustrations on the envelope.
- The default envelope(not png referenced) is locked with a WAX SEAL only (no ribbon, tape or sticker lock).
- If the wax seal, flap, pocket or pattern is misaligned, fix it directly in the SVG (seal centered on the flap tip, flap edges lined up with the pocket, pattern not cut off).
- `/lab` has an envelope preview: closed with the wax seal, open with the flap up, and the letter sliding out.
- Visitors who do not like the styled (pattern) envelope can pick a PLAIN envelope instead, with a color picker (3 to 5 default colors in `lib/data.js`, for example lavender, pink, cream, sage, sky blue). The wax seal stays on every version.

### Animal rules
- The animal PNGs have wrong details. Trace the parts, then correct the errors in the SVG (face, eyes, ears, limbs, proportions) so it does not look off.
- `/lab` has a preview of each animal (front view, plus a simple wave/bounce check) so the user can see it.

## Flow (what the site does)
Creator (`/create`):
1. Make the bouquet: flowers, fillers, wrapper, ribbon, optional extras (teddy bear or other animal, hearts)
2. Add photos (shown in the card / bouquet page)
3. Write a letter, or record a voice message
4. Recipient name, sender name, optional email
5. Pick the envelope (styled pattern, or a plain color with the color picker), the card design and a background
6. Pick romantic background music
7. Send: email, QR code download, or copy link

Recipient (`/view`):
1. Opens the link: envelope closed with a wax seal on a background, music starts after the first tap ("Open the gift")
2. Envelope opens (animation) and the bouquet blooms
3. Letter / voice message and photos are shown
4. Reply or "make your own bouquet" button

## Phase 1: Setup and flow (done)
- [x] Create Next.js (JS) project + Tailwind
- [x] Install framer-motion, qrcode.react
- [x] Landing page (`/`)
- [x] Creator flow (`/create`): flowers, letter, details, card + music, send
- [x] Recipient page (`/view`): open gift, music, bouquet animation, letter
- [x] Link encodes data (no database yet)

## Phase 2: Design Lab
- [x] Page `/lab`: asset picker, zoom, facing buttons, color picker, background toggle, "Inside wrapper" mode, Bouquet preview
- [x] User approves the Design Lab

## Phase 3: Flowers, leaves, stems (one by one, each ends with user approval)
Every flower has views: `front`, `left`, `right`, `side` (prop `view`), drawn as real 3D-looking shapes, not just flipped.

### Stem rules (from the user's reference photos: two tulip stems, a stem with two leaves at its base, a stem with one leaf at a node; keep copies in `reference/stems/`, ask the user for them if the folder is empty)
- Stems must look REAL, not generated: long, thin, with a natural curve (a graceful C or a soft S). Never a straight line and never a perfectly symmetric bezier.
- Every flower gets its OWN curve. The stem bends toward its flower head, and the direction, amount of curve and length differ from flower to flower (picked by `seed`). Two neighbor stems never share the same curve.
- The position of each flower in the bunch still varies (spread, tilt, height), but the FLOW stays the same: every stem converges to one gathering point inside the wrapper, under the bow, and the heads fan out from it.
- Stem look: even thin width with a very slight taper toward the base, a rounded or slanted cut end, flat green fill with a lighter shine line on the upper-left side, a darker shade on the lower-right side, and a thin outline in a darker green (same style as the leaves).
- Nodes: 1 to 2 small nodes per stem. Leaves attach at the nodes, or two leaves leave together from the base. Leaves are long and pointed, they arch away from the stem, alternate sides, and have a different angle per flower (never exact mirrored copies). Narrow where they join the stem, widest near the middle, tip curling a little, with a visible center vein and darker green at the base fading to lighter at the tip.
- Variants (the `seed` picks one): gentle curve, S-curve, lean left, lean right.
- A flower's head, stem and leaves are one group, so they move and tilt together.
- Keep it light for phones: one path per stem, no filters.
- [x] 3.1 Rose (follow the rose reference: layered curled petals, highlights, inner swirl) + 4 views
- [x] 3.2 Tulip (closed cup with overlapping petals) + 4 views
- [x] 3.3 Sunflower + 4 views
- [x] 3.4 Daisy + 4 views with perspective
- [x] 3.5 Leaf designs (rose leaf, long tulip leaf, round sunflower leaf), each with a stem attach point
- [x] 3.6 Stem (curved with nodes; leaves attach at nodes; variants: gentle curve, S-curve). The look is fixed by the "Stem rules" below; the real stems are built in Phase 7 ("Flower = head + stem + leaves")

## Phase 4: Fillers (done, from `fillerforsvg/`)
- [x] 4.1 Baby's Breath
- [x] 4.2 Carnation
- [x] 4.3 Eucalyptus
- [x] 4.4 Lavender
- [x] 4.5 Pink Lily
- [x] 4.6 All 5 fillers together in the Bouquet preview (`PREVIEW_FILLERS` in `app/lab/page.js`)

## Phase 5: Wrapper and ribbon
- [x] 5.1 Wrapper styles: kraft, pink, white, lavender. FOLLOW `reference/wrapper/WRAPPER_GUIDE.md` (references + status checklist live there)
- [x] 5.2 Ribbon bow variants (references in `ribbonsforsvg/` and the wrapper guide)

## Phase 6: Missing design assets (each from a PNG parts sheet, follow the tracing rules above)
- [x] 6.1 Letter envelope SVG (from `envelopeforsvg/`): pattern only, wax seal lock only, fix any misaligned wax/flap/pattern in the SVG Check this ONLY when the pattern of EVERY PNG sheet below is traced to SVG and approved (one sheet at a time, each with its own pattern in `/lab`)
  - [x] Lavender sheet pattern (envelope body, flap, pocket, letter card, wax seal approved)
  - [x] Pastel Magnolia sheet pattern
  - [x] Pastel Rose sheet pattern
  - [x] Pastel Snoopy Floral sheet: copy ONLY the flower/leaf pattern, no Snoopy or any character
  - [x] Valentine sheet pattern
- [x] 6.1b Envelope preview in `/lab`: closed + wax seal, open with flap up, letter card sliding out
- [x] 6.1c Plain envelope colors + color picker (default choice for visitors who do not like the styled envelope)
- [x] 6.2 Teddy bear (from `animalsforsvg/`): separate parts so it can wave or bounce, can sit beside the bouquet or hold a heart. Fix the wrong PNG details in the SVG. Preview in `/lab`
- [x] 6.3 Other animals (same method, one at a time): cat, bear, otter. Fix the wrong PNG details in the SVG. Preview in `/lab`
- [x] 6.4 Hearts: floating hearts for backgrounds + a small heart sticker for the bouquet (3 sizes, 3 colors). No PNG needed unless the user gives one
- [x] 6.5 Backgrounds (4 designed ones, `components/Backgrounds.js`): soft, low-contrast, easy on the eyes next to the bouquet, light SVG (no heavy loops). Each one has a few DEFAULT colors with a color picker (default shown first, so users who do not care can skip it). Used behind the bouquet in `/create` and `/view`. Preview in `/lab` ("Backgrounds": the 4 side by side + the chosen one behind the test bouquet). Check each one:
  - [x] Soft pink (gradient, soft glows, faint floating hearts)
  - [x] Night sky with stars (soft indigo, not pitch black; twinkling stars, crescent moon)
  - [x] Garden (soft sky, sun glow, layered hills, tiny flowers)
  - [x] Plain cream (almost flat, soft vignette)
  - [x] Default colors + color picker work on all 4
  - [x] Mobile (3:5) and Desktop (16:9) version of all 4: `<Background layout="mobile" | "desktop" | "auto">` (`auto` follows the screen orientation). Use `auto` in `/create` and `/view`. Check both in `/lab` ("Screen" toggle)
  - [x] Bouquet stays readable on every background and every default color (no clash with the wrapper or ribbon)
  - [x] User approves the backgrounds

## Phase 7: Assemble
- [x] Flower = head + its own stem + its own leaves (attached at stem nodes). Stems and leaves MUST follow the "Stem rules" in Phase 3 (natural curves like the reference photos, different per flower, never plain straight/symmetric beziers like the current `stemPts` test in `/lab`)
- [x] Bouquet arrangement inside the wrapper (slots, tilt, facing) with fillers on, checked at zoom in/out
- [x] Extras slot: teddy bear / animal / hearts placed with the bouquet
- [x] Use the new assets in `/create` and `/view`, remove old draft files
- [x] Clean the project root: `layered-front.tmp`, `splice.tmp.js`, `dev.log`, and the stray file whose name starts with `,app.js,components.js`
- [x] User approves the full bouquet

## Phase 8: Pages final (layout and polish)
- [x] `/` landing page
- [x] `/create` every step in the Flow above (stepper, back/next, live preview of the bouquet)
- [x] `/view` recipient page (envelope -> bouquet -> letter + photos)
- [x] Mobile-first check on every page (phone width first, then desktop)

## Phase 9: Animations and transitions
- [x] Page transitions between the steps (framer-motion)
- [x] Envelope opening, bouquet blooming, letter reveal
- [x] Floating hearts (CSS-only, Soft pink background), small button/hover effects
- [x] Photo reveal: moved to Phase 11 (needs the photos first)
- [x] Keep it light for phones (no heavy loops, respect reduced motion)

## Phase 10: Songs
- [x] Add 3 to 5 mp3 files in `public/music/` (romantic) (9 mp3 added, grouped in `piano/`, `acoustic/`, `love-strings/`)
- [x] Music picker in `/create` with preview, and a player on `/view`
- [x] Music starts only after the recipient's first tap (browser autoplay rule)

## Phase 11: Storage (Vercel Blob, no database)
Why: Supabase free pauses after about 7 days of low activity; Vercel Blob Hobby is free with a hard cap (1 GB storage, 10 GB transfer per month; past the cap it blocks for 30 days, it never charges). Hobby is for personal, non-commercial use.
- [x] Create the Blob store in the Vercel project (public, sin1), connect it, link the folder (`vercel link`) and pull env (`vercel env pull`). Note: `BLOB_READ_WRITE_TOKEN` is Sensitive (cannot be read or pulled), so uploads go through our own server route and local dev uses OIDC (`BLOB_STORE_ID` + `VERCEL_OIDC_TOKEN` in `.env.local`, re-run `vercel env pull .env.local --environment=preview` when it expires); never commit or paste tokens
- [x] Save the bouquet as a small JSON blob with a short random id, short link `/view/[id]` (keep the old encoded link working)
- [ ] (built, still has issues the user will list: fix AFTER Phase 12) Photo upload (client upload to Vercel Blob): limit count and size, compress before upload, server-side check of type and size, show on card/bouquet page
- [x] Photo reveal animation on `/view` (moved from Phase 9; light, respect reduced motion)
- [x] (built + API tested; mic recording tested by the user in a real browser) Record / upload voice message (low bitrate, max length, size limit)

## Phase 12: Sending and finish
- [x] Email sending (Resend)
- [x] QR download as image
- [x] Deploy to Vercel

## Phase 13: UI polish and final test
- [ ] UI polish: clean up and organize the layout of `/create` and `/view`
- [ ] Smoother animations and page/step transitions (light for phones, respect reduced motion)
- [ ] Cute 3D-style buttons
- [ ] Proper, nicer text font for the letter
- [ ] Button sounds (short, soft, with a way to mute)
- [ ] Loader button while working (saving, sending email) that morphs into a success state when done
- [ ] Final test of the whole flow on phone and desktop
