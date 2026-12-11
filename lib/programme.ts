// The printed programme (owner, 11 Dec 2026; mock-ups docs/mockups/programme-1
// to 5): a card of four pages, three templates, two kinds of lettering, filled
// from what the host already typed.
// The choice is kept in feature_toggles.settings.paper.

import type { EventViewData } from "@/lib/event-view";

export const PRINT_LOOKS = [
  { key: "black", label: "Black tie", line: "Black and white. The cheapest to print." },
  { key: "gold", label: "Gold line", line: "A fine gold border with your colour." },
  { key: "flowers", label: "Matching flowers", line: "The flowers from your invitation." },
] as const;
export type PrintLook = (typeof PRINT_LOOKS)[number]["key"];

export const PRINT_INKS = [
  { key: "burgundy", label: "Burgundy", colour: "#6E1230" },
  { key: "emerald", label: "Emerald", colour: "#12432F" },
  { key: "navy", label: "Navy", colour: "#14295C" },
] as const;
export type PrintInk = (typeof PRINT_INKS)[number]["key"];

export const PRINT_LETTERS = [
  { key: "script", label: "Calligraphy" },
  { key: "classic", label: "Classic" },
] as const;
export type PrintLetters = (typeof PRINT_LETTERS)[number]["key"];

// photos: one photo in an oval frame on the back, or none.
export type PaperChoice = { look?: PrintLook; ink?: PrintInk; lettering?: PrintLetters; photos?: boolean };

// Invitation designs whose flowers can go on paper: the picture's file name in
// public/art/frames and the colour of the names.
export const PRINT_FLOWERS: Record<string, { art: string; colour: string }> = {
  blush_rose: { art: "blush-rose", colour: "#8A1F3F" },
  crimson_dahlia: { art: "crimson-dahlia", colour: "#8E1426" },
  blue_garden: { art: "blue-garden", colour: "#1B3F8F" },
};

export function paperOf(raw: unknown): PaperChoice {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const out: PaperChoice = {};
  if (PRINT_LOOKS.some((l) => l.key === o.look)) out.look = o.look as PrintLook;
  if (PRINT_INKS.some((i) => i.key === o.ink)) out.ink = o.ink as PrintInk;
  if (PRINT_LETTERS.some((l) => l.key === o.lettering)) out.lettering = o.lettering as PrintLetters;
  if (o.photos === true) out.photos = true;
  return out;
}

export const looksForBorder = (border: string) => PRINT_LOOKS.filter((l) => l.key !== "flowers" || !!PRINT_FLOWERS[border]);

// What is really drawn: matching flowers when the invitation has them, else
// Black tie, unless the host chose another.
export function printStyle(choice: PaperChoice | undefined, border: string) {
  const flowers = PRINT_FLOWERS[border];
  const picked = choice?.look && looksForBorder(border).some((l) => l.key === choice.look) ? choice.look : undefined;
  const look: PrintLook = picked ?? (flowers ? "flowers" : "black");
  const ink = PRINT_INKS.find((i) => i.key === choice?.ink) ?? PRINT_INKS[0];
  const black = "#161616";
  const gold = "#9A7A32";
  return {
    look,
    ink: ink.key,
    lettering: (choice?.lettering === "classic" ? "classic" : "script") as PrintLetters,
    art: look === "flowers" ? flowers?.art : undefined,
    main: look === "black" ? black : look === "flowers" ? flowers.colour : ink.colour,
    line: look === "black" ? black : gold,
  };
}

const COUPLES = ["wedding", "engagement", "anniversary"];
const OF: Record<string, string> = { wedding: "wedding", engagement: "engagement", anniversary: "anniversary", birthday: "birthday", pasni: "Pasni", bratabandha: "Bratabandha" };

// The front: the small line, and one name or a couple's two.
export function frontOf(d: Pick<EventViewData, "typeKey" | "sensitive" | "stars" | "title">): { kick: string; names: string[] } {
  const star = d.stars?.names.trim() ?? "";
  if (d.sensitive) return { kick: d.stars?.relation.trim() || "In loving memory of", names: [star || d.title.trim()] };
  const what = OF[d.typeKey];
  if (!what || !star) return { kick: "Welcome to", names: [d.title.trim()] };
  // "Sita's 21st birthday" and "25th anniversary" keep their number.
  const milestone = d.typeKey === "birthday" || d.typeKey === "anniversary" ? /\b\d{1,3}(?:st|nd|rd|th)\b/i.exec(d.title)?.[0] : undefined;
  const two = COUPLES.includes(d.typeKey) ? star.split(/\s*(?:&|\+|\band\b)\s*/i).filter(Boolean) : [];
  return { kick: `Welcome to the ${milestone ? `${milestone} ` : ""}${what} of`, names: two.length === 2 ? two : [star] };
}

export const programmeHeading = (d: Pick<EventViewData, "typeKey" | "sensitive">) =>
  d.sensitive ? "Order of Service" : d.typeKey === "wedding" ? "Order of the Day" : "Programme";
