export const FLOWER_TYPES = [
  { id: "rose", label: "Rose" },
  { id: "tulip", label: "Tulip" },
  { id: "sunflower", label: "Sunflower" },
  { id: "daisy", label: "Daisy" },
];

export const FLOWER_COLORS = {
  rose: ["#e11d48", "#f472b6", "#fb923c", "#f8fafc", "#a855f7"],
  tulip: ["#f43f5e", "#facc15", "#f472b6", "#fb923c", "#c084fc"],
  sunflower: ["#facc15", "#f59e0b"],
  daisy: ["#ffffff", "#fde68a", "#fbcfe8", "#bfdbfe"],
  // filler: baby's breath (same palette for its parts in /lab)
  babysbreath: ["#ffffff", "#fde4ee", "#ece3fb"],
  carnation: ["#f7a0b6", "#ffd0da", "#e07d94"],
  // filler: lavender (main purple of the sprig; light and deep tones are derived from it)
  lavender: ["#7c62cc", "#a58be0", "#c58fd8"],
  // filler: pink lily (main pink of the flower; light and deep tones are derived from it)
  pinklily: ["#f29ab0", "#f9c6d3", "#e06b8b"],
  // letter envelope (main color; pale, light, deep, rim tones and the pattern accent are derived from it)
  envelope: ["#b9a2e0", "#f6c1cc", "#f29ab0", "#f6b79a"],
  teddy: ["#f6c590", "#e8b98a", "#f4b6c2", "#f3e6d8", "#c9a27e"],
  cat: ["#fbb36b", "#f09a4a", "#b9b4bd", "#f3dcb8", "#b98562"],
  bear: ["#dba58a", "#c28a6a", "#f0c9a8", "#e8b4b8", "#a77a5e"],
  otter: ["#b98a72", "#9c6f58", "#c9a287", "#a8867e", "#7e5a4a"],
  // hearts: sticker + floating background hearts (3 colors; light, deep and rim tones are derived)
  hearts: ["#e11d48", "#f472b6", "#c4a1f0"],
  bbpetals: ["#ffffff", "#fde4ee", "#ece3fb"],
  bbcluster: ["#ffffff", "#fde4ee", "#ece3fb"],
  bbfull: ["#ffffff", "#fde4ee", "#ece3fb"],
};

export const ENVELOPE_PLAIN_COLORS = ["#c9b6ee", "#f6c1cc", "#fbf1dc", "#b9d1a8", "#a9cbe8"];

// Styled (pattern) envelopes keep their default color. Only "plain" has a color picker.
export const ENVELOPES = [
  { id: "lavender", label: "Lavender", color: "#b9a2e0" },
  { id: "magnolia", label: "Magnolia", color: "#f6c1cc" },
  { id: "rose", label: "Rose", color: "#f9c6d3" },
  { id: "floral", label: "Floral", color: "#fdf3dc" },
  { id: "valentine", label: "Valentine", color: "#fff3f4" },
  { id: "plain", label: "Plain", color: ENVELOPE_PLAIN_COLORS[0] },
];

export const MAX_FLOWERS = 7;

export const WRAPPERS = [
  { id: "kraft", label: "Kraft", color: "#c8a47e", edge: "#a8845e" },
  { id: "pink", label: "Pink", color: "#f9a8d4", edge: "#ec7fb8" },
  { id: "white", label: "White", color: "#f5f5f4", edge: "#d6d3d1" },
  { id: "lavender", label: "Lavender", color: "#c4b5fd", edge: "#a78bfa" },
];

export const RIBBONS = ["#be123c", "#ffffff", "#facc15", "#1e3a8a", "#16a34a"];

export const CARDS = [
  { id: "classic", label: "Classic", cls: "bg-[#fdf6e3] text-stone-800 border-[#e7d9b0]" },
  { id: "rose", label: "Rose", cls: "bg-rose-100 text-rose-950 border-rose-300" },
  { id: "midnight", label: "Midnight", cls: "bg-slate-900 text-slate-100 border-slate-600" },
  { id: "garden", label: "Garden", cls: "bg-emerald-50 text-emerald-950 border-emerald-300" },
];

// mp3 files live in /public/music/<group>/<id>.mp3 (the id is the file name without .mp3)
export const MUSIC_GROUPS = [
  { id: "piano", label: "Piano" },
  { id: "acoustic", label: "Acoustic" },
  { id: "strings", label: "Strings" },
];

const track = (group, folder, id, label) => ({ id, label, group, src: `/music/${folder}/${id}.mp3` });

export const MUSIC = [
  { id: "none", label: "No music", src: "" },
  track("piano", "piano", "love-letter-lullaby", "Love Letter Lullaby"),
  track("piano", "piano", "morning-dewlight", "Morning Dewlight"),
  track("piano", "piano", "tender-horizons", "Tender Horizons"),
  track("acoustic", "acoustic", "golden-hour-strings", "Golden Hour Strings"),
  track("acoustic", "acoustic", "sunlight-in-strings", "Sunlight in Strings"),
  track("acoustic", "acoustic", "tender-embers", "Tender Embers"),
  track("strings", "love-strings", "harbor-of-quiet-love", "Harbor of Quiet Love"),
  track("strings", "love-strings", "tender-ceremony", "Tender Ceremony"),
  track("strings", "love-strings", "waltz-of-tender-yearning", "Waltz of Tender Yearning"),
];

export const DEFAULT_BOUQUET = {
  flowers: [
    { type: "rose", color: "#e11d48" },
    { type: "rose", color: "#f472b6" },
    { type: "tulip", color: "#facc15" },
  ],
  wrapper: "kraft",
  wrapperStyle: "layered",
  ribbon: "#be123c",
  ribbonStyle: "satin",
  extra: "none",
  hearts: false,
  letter: "",
  to: "",
  from: "",
  email: "",
  card: "classic",
  music: "none",
  background: "softpink",
  bgColor: "",
  envelope: "lavender",
  envColor: "",
  fillers: ["babysbreath", "eucalyptus", "lavender", "carnation", "pinklily"],
};
