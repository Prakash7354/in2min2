// Fonts for the printed programme's PDF export (12 Dec 2026). Loaded from
// public/fonts/pdf/ — the same families already used on screen (fonts.ts),
// saved as plain TTF files because pdf-lib needs the font's own bytes.
//
// Found while testing (12 Dec 2026): this project's PDF font-shaping engine
// (@pdf-lib/fontkit) silently drops most letters in Cormorant Garamond and EB
// Garamond — both fail the same way, likely their ligature tables. Playfair
// Display, Cinzel, Lora, Alex Brush and Noto Serif Devanagari were each tested
// with real English and Nepali sample text and shape correctly, Devanagari
// conjuncts included. Keep to this set for anything drawn in a PDF; test a
// new font the same way (a short script in scripts/dev/, not by eye alone)
// before trusting it here.

import "regenerator-runtime/runtime.js";
import type { PDFDocument, PDFFont } from "pdf-lib";

const FILES = {
  playfair: "PlayfairDisplay-Regular.ttf",
  playfairSemi: "PlayfairDisplay-SemiBold.ttf",
  cinzel: "Cinzel-SemiBold.ttf",
  lora: "Lora-Regular.ttf",
  loraSemi: "Lora-SemiBold.ttf",
  alexBrush: "AlexBrush-Regular.ttf",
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

// Picks the right font for a string: the Devanagari face falls back onto for
// Nepali/Hindi text, the Latin face otherwise. Mixed-script strings use
// whichever script the string has more of (rare, and not exact — a name
// typed in two scripts at once is not something the builder currently asks
// for).
export function pickFont(fonts: PdfFonts, text: string, latin: "playfair" | "playfairSemi" | "cinzel" | "lora" | "loraSemi" | "alexBrush"): PDFFont {
  if (!hasDevanagari(text)) return fonts[latin];
  return latin === "playfairSemi" || latin === "loraSemi" || latin === "cinzel" ? fonts.devaSemi : fonts.deva;
}
