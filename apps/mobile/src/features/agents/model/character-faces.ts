// Same seven characters, same order and same seed rules as the desktop app, so an agent looks the same on both.
// Each entry is the character's name, its natural hue in degrees, and its picture.
export interface CharacterSprite {
  name: "dani" | "sprout" | "tuft" | "sweep" | "cap" | "shades" | "bow";
  hue: number;
  art: number;
}

export const CHARACTERS: readonly CharacterSprite[] = [
  { name: "dani", hue: 268, art: require("../../../../assets/characters/dani.webp") },
  { name: "sprout", hue: 181, art: require("../../../../assets/characters/sprout.webp") },
  { name: "tuft", hue: 205, art: require("../../../../assets/characters/tuft.webp") },
  { name: "sweep", hue: 150, art: require("../../../../assets/characters/sweep.webp") },
  { name: "cap", hue: 29, art: require("../../../../assets/characters/cap.webp") },
  { name: "shades", hue: 343, art: require("../../../../assets/characters/shades.webp") },
  { name: "bow", hue: 322, art: require("../../../../assets/characters/bow.webp") },
];

function seedIndex(seed: string): number {
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash % CHARACTERS.length;
}

/** One seed per character, in order, so a picker can list each one once. */
export const CHARACTER_SEEDS: readonly string[] = CHARACTERS.map((_, index) => {
  for (let attempt = 0; attempt < 1000; attempt += 1) {
    const seed = `character:${attempt}`;
    if (seedIndex(seed) === index) return seed;
  }
  return "character";
});

/** The purple king is Chief. The other six are the choices for every other agent. */
export const CHIEF_SEED: string = CHARACTER_SEEDS[0] ?? "character";
export const OPTIONAL_CHARACTER_SEEDS: readonly string[] = CHARACTER_SEEDS.slice(1);

export function isChiefSeed(seed: string): boolean {
  return seed === CHIEF_SEED || seed === "chief";
}

// Only Chief wears the crown. Any other seed that would land on the purple king gets one of the other six.
export function characterIndex(seed: string): number {
  if (isChiefSeed(seed)) return 0;
  const index = seedIndex(seed);
  if (index !== 0) return index;
  let hash = 0;
  for (const char of seed) hash = (hash * 17 + char.charCodeAt(0)) >>> 0;
  return 1 + (hash % (CHARACTERS.length - 1));
}

export function characterFor(seed: string): CharacterSprite {
  return CHARACTERS[characterIndex(seed)] ?? (CHARACTERS[1] as CharacterSprite);
}

export function hexHue(color: string): number | null {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(color);
  if (!match) return null;
  const [r = 0, g = 0, b = 0] = [match[1], match[2], match[3]].map((part) => Number.parseInt(part ?? "0", 16) / 255);
  const max = Math.max(r, g, b);
  const delta = max - Math.min(r, g, b);
  if (delta < 0.04) return null;
  let hue = 0;
  if (max === r) hue = ((g - b) / delta) % 6;
  else if (max === g) hue = (b - r) / delta + 2;
  else hue = (r - g) / delta + 4;
  return (hue * 60 + 360) % 360;
}

/** Degrees to turn the character's own colours so it lands on the chosen colour, or null to leave it as drawn. */
export function characterTurn(seed: string, hue: number | null, color: string | null): number | null {
  const target = (color ? hexHue(color) : null) ?? hue;
  if (target === null) return null;
  return Math.round(target - characterFor(seed).hue);
}

/** The 4x5 Skia colour matrix for a CSS-style hue rotation. */
export function hueRotateMatrix(degrees: number): number[] {
  const angle = (degrees * Math.PI) / 180;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [
    0.213 + 0.787 * c - 0.213 * s,
    0.715 - 0.715 * c - 0.715 * s,
    0.072 - 0.072 * c + 0.928 * s,
    0,
    0,
    0.213 - 0.213 * c + 0.143 * s,
    0.715 + 0.285 * c + 0.14 * s,
    0.072 - 0.072 * c - 0.283 * s,
    0,
    0,
    0.213 - 0.213 * c - 0.787 * s,
    0.715 - 0.715 * c + 0.715 * s,
    0.072 + 0.928 * c + 0.072 * s,
    0,
    0,
    0,
    0,
    0,
    1,
    0,
  ];
}
