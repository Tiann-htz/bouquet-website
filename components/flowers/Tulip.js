import { shade } from "@/lib/color";

// Tulip head: closed cup of overlapping petals, drawn after the pink pencil tulip in reference.
// Design space = pixel coordinates of the reference head. Petal base (stem attach) = (362, 478).
// Scaled to local units: ~81 wide, ~97 tall, centered near (0,0). Stem attach point is at local (0, 48).
// views: front | left | right | side (each one is its own drawing, not a flipped copy)

const K = 0.3;

function tones(color) {
  return {
    hi: shade(color, 0.62),
    lt: shade(color, 0.46),
    md: shade(color, 0.28),
    dk: shade(color, -0.2),
    line: shade(color, -0.32),
  };
}

export function TulipDefs({ id, color }) {
  const lin = (name, x2, y2, stops) => (
    <linearGradient id={`${id}-${name}`} x1="0" y1="0" x2={x2} y2={y2}>
      {stops.map(([o, a]) => (
        <stop key={o} offset={o} stopColor={shade(color, a)} />
      ))}
    </linearGradient>
  );
  return (
    <>
      {lin("pl", 1, 0.6, [[0, 0.2], [0.45, 0.5], [1, 0.36]])}
      {lin("pr", 1, 0.2, [[0, 0.22], [0.4, 0.48], [1, 0.24]])}
      {lin("pb", 0, 1, [[0, 0.02], [1, 0.26]])}
      {lin("ps", 1, 0, [[0, 0.1], [1, -0.04]])}
      <radialGradient id={`${id}-base`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#fbd5a5" stopOpacity="0.75" />
        <stop offset="1" stopColor="#fbd5a5" stopOpacity="0" />
      </radialGradient>
    </>
  );
}

// One petal: fill, clipped details (veins, highlights, shadows), soft pencil outline.
function Petal({ id, name, d, fill, t, children }) {
  const cid = `${id}-c-${name}`;
  return (
    <g>
      <clipPath id={cid}>
        <path d={d} />
      </clipPath>
      <path d={d} fill={fill} />
      <g clipPath={`url(#${cid})`}>{children}</g>
      <path d={d} fill="none" stroke={t.line} strokeWidth="2.8" strokeOpacity="0.4" strokeLinejoin="round" />
    </g>
  );
}

function Vein({ d, c, o = 0.5, w = 3.4 }) {
  return <path d={d} stroke={c} strokeWidth={w} strokeOpacity={o} fill="none" strokeLinecap="round" />;
}

// The three darker petals that peek over the top of the cup.
function Backs({ id, t, dx = 0, sx = 1 }) {
  const u = `url(#${id}-pb)`;
  return (
    <g transform={`translate(${388 + dx} 0) scale(${sx} 1) translate(-388 0)`}>
      {/* dark interior of the cup, fills the gap between the front petals */}
      <path d="M318 215 C350 190 440 180 482 205 C502 260 502 330 470 380 L400 440 L340 380 C318 330 308 260 318 215Z" fill={`url(#${id}-pb)`} />
      <path d="M350 250 C380 232 450 232 480 250 C484 300 470 350 440 390 C410 410 380 400 360 370 C346 330 344 280 350 250Z" fill={t.dk} opacity="0.18" />
      <Petal id={id} name="bl" t={t} fill={u} d="M308 208 C306 184 322 163 338 158 C352 156 362 166 368 182 C374 198 384 214 396 228 L340 246Z">
        <Vein d="M338 168 C340 190 348 212 364 234" c={t.dk} o={0.3} w={3} />
        <Vein d="M352 168 C358 186 366 204 380 224" c={t.hi} o={0.5} w={3} />
      </Petal>
      <Petal id={id} name="bc" t={t} fill={u} d="M366 188 C372 170 392 159 412 159 C428 161 440 173 444 188 C436 208 420 224 404 238 C388 228 372 208 366 188Z">
        <Vein d="M404 172 C404 194 408 214 412 234" c={t.dk} o={0.28} w={3} />
        <Vein d="M422 170 C430 186 434 204 430 224" c={t.hi} o={0.5} w={3} />
      </Petal>
      <Petal id={id} name="br" t={t} fill={u} d="M440 190 C442 176 452 170 464 173 C474 179 480 191 480 205 C470 217 454 221 440 215Z">
        <Vein d="M462 180 C466 194 464 206 458 214" c={t.dk} o={0.28} w={3} />
      </Petal>
    </g>
  );
}

function Front({ id, t }) {
  const u = (n) => `url(#${id}-${n})`;
  const dL =
    "M290 193 C302 187 314 196 326 210 C350 238 384 270 392 318 C396 352 388 396 372 432 C364 452 358 468 356 480 C330 478 300 462 280 432 C260 400 250 352 254 306 C258 262 272 222 290 193Z";
  return (
    <>
      <Backs id={id} t={t} />
      {/* far right sliver (third petal, behind the right front petal) */}
      <Petal id={id} name="s" t={t} fill={u("ps")} d="M498 214 C518 224 526 250 520 292 C512 350 490 408 452 446 C440 458 428 464 414 468 L380 400 L470 260Z">
        <Vein d="M512 240 C514 290 496 360 450 440" c={t.hi} o={0.45} />
      </Petal>
      {/* right front petal */}
      <Petal id={id} name="r" t={t} fill={u("pr")} d="M436 232 C440 214 458 204 478 203 C494 203 504 214 506 232 C510 270 502 330 480 385 C462 430 432 462 400 476 C384 482 368 482 358 480 L392 330 C398 300 420 262 436 232Z">
        <path d={dL} transform="translate(10 6)" fill={t.line} opacity="0.2" />
        <path d="M452 226 C470 214 490 222 494 250 C496 300 478 360 448 416 C434 440 416 458 396 468 C420 420 436 330 440 270Z" fill={t.hi} opacity="0.32" />
        <Vein d="M470 218 C468 290 450 370 408 450" c={t.hi} o={0.55} />
        <Vein d="M488 224 C494 290 478 356 446 420" c={t.dk} o={0.22} />
        <Vein d="M456 240 C448 310 428 380 396 450" c={t.dk} o={0.2} />
        <Vein d="M500 262 C498 310 484 360 464 400" c={t.hi} o={0.4} />
      </Petal>
      {/* left front petal (overlaps the right one) */}
      <Petal id={id} name="l" t={t} fill={u("pl")} d={dL}>
        <path d="M300 230 C330 270 360 320 366 380 C360 420 346 446 330 450 C300 430 282 390 282 330 C284 290 290 255 300 230Z" fill={t.hi} opacity="0.35" />
        <path d="M254 306 C250 360 262 410 290 442 C264 408 258 350 262 300Z" fill={t.dk} opacity="0.35" />
        <Vein d="M296 214 C282 262 272 330 292 410" c={t.hi} o={0.6} />
        <Vein d="M316 232 C312 290 318 360 336 440" c={t.hi} o={0.5} />
        <Vein d="M344 262 C360 310 366 370 352 440" c={t.dk} o={0.22} />
        <Vein d="M270 290 C268 350 284 410 316 450" c={t.dk} o={0.22} />
        <Vein d="M330 214 C362 246 388 282 391 330" c={t.hi} o={0.7} w={4} />
      </Petal>
      <ellipse cx="364" cy="470" rx="36" ry="14" fill={u("base")} />
    </>
  );
}

// Turned to the left: the right petal is now the big front one, the left petal is a narrow overlap.
function Left({ id, t }) {
  const u = (n) => `url(#${id}-${n})`;
  const dL =
    "M318 204 C330 202 338 214 344 230 C336 270 334 330 342 392 C346 430 358 462 368 480 C340 478 312 462 296 432 C280 396 278 340 288 292 C296 248 304 214 318 204Z";
  return (
    <>
      <Backs id={id} t={t} dx={8} sx={0.95} />
      <Petal id={id} name="s" t={t} fill={u("ps")} d="M436 214 C460 214 490 228 500 256 C510 300 504 360 480 410 C462 444 436 464 410 474 C396 479 380 481 366 481 L420 380 L440 260Z">
        <Vein d="M470 240 C486 290 480 360 440 440" c={t.hi} o={0.45} />
        <Vein d="M488 260 C496 300 488 350 462 410" c={t.dk} o={0.22} />
      </Petal>
      <Petal id={id} name="r" t={t} fill={u("pr")} d="M340 226 C348 208 372 196 392 186 C414 196 436 208 442 226 C454 264 456 330 440 388 C426 436 396 466 366 480 C356 482 346 482 340 480 C322 430 316 380 318 330 C320 290 330 252 340 226Z">
        <path d={dL} transform="translate(8 6)" fill={t.line} opacity="0.2" />
        <path d="M366 224 C386 208 420 214 428 250 C434 310 420 372 392 424 C380 444 366 458 354 466 C372 420 376 330 372 270Z" fill={t.hi} opacity="0.32" />
        <Vein d="M392 206 C384 280 376 370 366 456" c={t.hi} o={0.55} />
        <Vein d="M414 214 C420 290 408 370 382 440" c={t.dk} o={0.22} />
        <Vein d="M436 250 C440 310 426 370 404 416" c={t.hi} o={0.4} />
        <Vein d="M352 250 C346 310 350 380 360 450" c={t.dk} o={0.2} />
      </Petal>
      <Petal id={id} name="l" t={t} fill={u("pl")} d={dL}>
        <path d="M278 340 C276 390 292 430 320 452 C298 420 290 380 292 330Z" fill={t.dk} opacity="0.35" />
        <Vein d="M312 214 C296 262 288 330 304 410" c={t.hi} o={0.6} />
        <Vein d="M334 240 C328 300 330 370 346 450" c={t.hi} o={0.5} />
        <Vein d="M300 300 C298 350 308 410 330 450" c={t.dk} o={0.22} />
      </Petal>
      <ellipse cx="366" cy="470" rx="34" ry="14" fill={u("base")} />
    </>
  );
}

// Turned to the right: the left petal is now the big front one, the right petal is a narrow side.
function Right({ id, t }) {
  const u = (n) => `url(#${id}-${n})`;
  const dL =
    "M336 200 C348 192 362 192 376 198 C398 210 420 236 430 270 C438 310 436 360 424 400 C412 440 388 466 366 480 C336 478 308 456 296 420 C284 384 286 330 298 286 C308 250 320 214 336 200Z";
  return (
    <>
      <Backs id={id} t={t} dx={-6} sx={0.95} />
      <Petal id={id} name="p" t={t} fill={u("ps")} d="M318 232 C296 244 272 274 266 320 C264 372 284 420 316 452 C330 466 346 474 362 481 L330 380 L330 260Z">
        <Vein d="M284 290 C280 340 294 400 322 450" c={t.hi} o={0.45} />
      </Petal>
      <Petal id={id} name="r" t={t} fill={u("pr")} d="M400 232 C440 214 482 232 494 262 C504 304 494 362 468 410 C450 442 430 462 404 472 C392 477 378 481 366 481 L380 400 L388 300Z">
        <path d={dL} transform="translate(8 6)" fill={t.line} opacity="0.2" />
        <Vein d="M470 244 C484 296 474 360 440 430" c={t.hi} o={0.5} />
        <Vein d="M488 270 C490 320 474 370 448 414" c={t.dk} o={0.22} />
      </Petal>
      <Petal id={id} name="l" t={t} fill={u("pl")} d={dL}>
        <path d="M330 226 C360 210 396 240 408 290 C416 340 404 400 380 440 C366 456 352 464 340 466 C322 420 316 340 322 290Z" fill={t.hi} opacity="0.35" />
        <path d="M286 350 C286 400 302 440 332 462 C306 432 296 392 298 340Z" fill={t.dk} opacity="0.35" />
        <Vein d="M338 212 C316 262 304 340 322 420" c={t.hi} o={0.6} />
        <Vein d="M366 214 C354 280 350 360 362 450" c={t.hi} o={0.5} />
        <Vein d="M398 262 C408 320 396 390 372 450" c={t.dk} o={0.22} />
        <Vein d="M300 300 C298 360 310 410 338 456" c={t.dk} o={0.22} />
        <Vein d="M384 206 C410 238 428 276 430 320" c={t.hi} o={0.7} w={4} />
      </Petal>
      <ellipse cx="364" cy="470" rx="34" ry="14" fill={u("base")} />
    </>
  );
}

// Profile: narrow oval, two petals overlapping edge-on, small back petals peeking at the top.
function Side({ id, t }) {
  const u = (n) => `url(#${id}-${n})`;
  const dF =
    "M376 194 C340 204 306 236 296 284 C286 346 304 412 336 450 C350 466 362 476 366 482 C396 470 420 440 428 392 C436 340 428 280 410 240 C402 220 390 204 376 194Z";
  return (
    <>
      <Backs id={id} t={t} dx={0} sx={0.85} />
      <Petal id={id} name="b" t={t} fill={u("pr")} d="M396 192 C436 198 470 226 482 276 C494 340 478 406 440 448 C420 468 392 478 366 482 L404 340Z">
        <path d={dF} transform="translate(8 6)" fill={t.line} opacity="0.2" />
        <Vein d="M430 220 C458 272 462 350 428 440" c={t.hi} o={0.5} />
        <Vein d="M456 252 C468 312 456 380 430 430" c={t.dk} o={0.22} />
      </Petal>
      <Petal id={id} name="f" t={t} fill={u("pl")} d={dF}>
        <path d="M334 244 C318 286 314 346 334 412 C346 438 358 452 366 460 C384 420 384 330 364 270Z" fill={t.hi} opacity="0.35" />
        <path d="M296 300 C290 356 306 412 338 452 C312 416 302 360 306 306Z" fill={t.dk} opacity="0.35" />
        <Vein d="M372 206 C336 236 320 294 334 372" c={t.hi} o={0.6} />
        <Vein d="M404 252 C416 314 410 384 380 450" c={t.dk} o={0.22} />
        <Vein d="M352 230 C344 304 352 384 366 458" c={t.hi} o={0.45} />
      </Petal>
      <ellipse cx="366" cy="472" rx="30" ry="12" fill={u("base")} />
    </>
  );
}

export default function Tulip({ id, color, view = "front" }) {
  const t = tones(color);
  const View = { front: Front, left: Left, right: Right, side: Side }[view] || Front;
  return (
    <g transform={`translate(0 48) scale(${K}) translate(-362 -478)`}>
      <View id={id} t={t} />
    </g>
  );
}
