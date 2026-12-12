// Fonts for the printed programme's PDF export (12 Dec 2026). Loaded from
// public/fonts/pdf/ — the same families already used on screen (fonts.ts),
// saved as plain TTF files because pdf-lib needs the font's own bytes.
//
// Found while testing (12 Dec 2026): this project's PDF font-shaping engine
// (@pdf-lib/fontkit) silently drops most letters in Cormorant Garamond, EB
// Garamond and Great Vibes — all three fail the same way, likely their
// ligature tables. Playfair Display, Cinzel, Lora, Alex Brush, Noto Serif
// Devanagari, Style Script, Parisienne, Pinyon Script and Allura were each
// tested with real English (and, for Devanagari, Nepali) sample text and
// shape correctly, conjuncts included. Keep to this set for anything drawn
// in a PDF; test a new font the same way (a short script in scripts/dev/,
// not by eye alone) before trusting it here.

import "regenerator-runtime/runtime.js";
import type { PDFDocument, PDFFont } from "pdf-lib";

const FILES = {
  playfair: "PlayfairDisplay-Regular.ttf",
  playfairSemi: "PlayfairDisplay-SemiBold.ttf",
  cinzel: "Cinzel-SemiBold.ttf",
  lora: "Lora-Regular.ttf",
  loraSemi: "Lora-SemiBold.ttf",
  alexBrush: "AlexBrush-Regular.ttf",
  styleScript: "StyleScript-Regular.ttf",
  parisienne: "Parisienne-Regular.ttf",
  pinyon: "PinyonScript-Regular.ttf",
  allura: "Allura-Regular.ttf",
  deva: "NotoSerifDevanagari-Regular.ttf",
  devaSemi: "NotoSerifDevanagari-SemiBold.ttf",
} as const;

export type PdfFonts = Record<keyof typeof FILES, PDFFont>;

// Devanagari (Nepali, Hindi): U+0900–U+097F.
const DEVANAGARI = /[ऀ-ॿ]/;
export const hasDevanagari = (s: string) => DEVANAGARI.test(s);

async function fetchBytes(file: string): Promise<ArrayBuffer> {
  const res = await fetch(`/fonts/pdf/${file}`);
  if (!res.ok) throw new Error(`Could not load font ${file} (${res.status})`);
  return res.arrayBuffer();
}

// Loads every font once and embeds it in this one PDF document (pdf-lib embeds
// per-document, so fonts can't be shared across documents).
export async function embedPdfFonts(doc: PDFDocument): Promise<PdfFonts> {
  const fontkit = (await import("@pdf-lib/fontkit")).default;
  doc.registerFontkit(fontkit);
  const entries = await Promise.all(
    (Object.entries(FILES) as [keyof typeof FILES, string][]).map(async ([key, file]) => {
      const bytes = await fetchBytes(file);
      const font = await doc.embedFont(bytes, { subset: true });
      return [key, font] as const;
    }),
  );
  return Object.fromEntries(entries) as PdfFonts;
}

type LatinKey = "playfair" | "playfairSemi" | "cinzel" | "lora" | "loraSemi" | "alexBrush" | "styleScript" | "parisienne" | "pinyon" | "allura";

// Picks the right font for a string: the Devanagari face falls back onto for
// Nepali/Hindi text, the Latin face otherwise. Mixed-script strings use
// whichever script the string has more of (rare, and not exact — a name
// typed in two scripts at once is not something the builder currently asks
// for).
export function pickFont(fonts: PdfFonts, text: string, latin: LatinKey): PDFFont {
  if (!hasDevanagari(text)) return fonts[latin];
  return latin === "playfairSemi" || latin === "loraSemi" || latin === "cinzel" ? fonts.devaSemi : fonts.deva;
}

// Which safe PDF font stands in for each of the event's own text styles
// (TEXT_STYLES in lib/catalog.ts) — the host's real choice, not a separate
// "Calligraphy or Classic" picker. Where the real on-screen font (Great
// Vibes, Cormorant) fails in a PDF, the closest tested-safe face stands in
// instead — the card itself keeps the real one; only the PDF substitutes.
// Marked PLACEHOLDER are styles not yet tested one by one (Fraunces, Inter,
// Bebas Neue, Baloo, Caveat): each falls back to a safe serif until tested
// the same rigorous way as the others, not assumed safe.
const STYLE_FONT: Record<string, LatinKey> = {
  classic: "playfairSemi",
  formal: "cinzel",
  executive: "playfairSemi",
  elegant: "playfairSemi", // substitute: Cormorant fails
  calligraphy: "alexBrush", // substitute: Great Vibes fails
  brush_script: "styleScript", // real match, tested
  copperplate: "pinyon", // real match, tested
  garden_script: "allura", // real match, tested
  party_script: "parisienne", // real match, tested
  name_script: "alexBrush", // substitute: Great Vibes fails
  gold_foil: "alexBrush", // substitute: Great Vibes fails
  heritage: "cinzel", // Latin fallback; Devanagari text already picks the Noto face above
  contemporary: "playfairSemi", // PLACEHOLDER — Fraunces untested
  clean: "loraSemi", // PLACEHOLDER — Inter untested
  bold: "cinzel", // PLACEHOLDER — Bebas Neue untested
  playful: "loraSemi", // PLACEHOLDER — Baloo 2 untested
  handwritten: "loraSemi", // PLACEHOLDER — Caveat untested
};

export function fontKeyForTextStyle(styleKey: string): LatinKey {
  return STYLE_FONT[styleKey] ?? "playfairSemi";
}
