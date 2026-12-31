// Still pictures of the invitation designs (owner, 31 Dec 2026): the cards on the website are drawn live in code, so search engines see no
// pictures of them. Each design in this list has two real image files, made by `node scripts/dev/make-design-stills.mjs` (needs
// `npx next dev -p 3100`): public/gallery/{id}.webp (1080 x 1350, the card on a glow in its own colours) and {id}-s.webp (540 x 675).
// They appear on the event pages with alt text and in the sitemap's image list. To add a design: add its id here and run the script.
import { designOf } from "@/app/new/kinds";
import { eventType } from "@/lib/catalog";

export const STILL_IDS = [
  "wedding-champagne", "wedding-blush-rose", "wedding-heirloom", "wedding-frame-jw_pearl", "wedding-frame-jw_ruby", "wedding-frame-jw_kundan",
  "wedding-crimson-dahlia", "wedding-blue-garden", "wedding-emerald", "wedding-frame-jw_aqua",
  "engagement-frame-jw_peacock", "engagement-frame-jw_amethyst", "engagement-wreath",
  "anniversary-frame-jw_diamond", "anniversary-frame-jw_moonstone",
  "birthday-blooms", "birthday-peonies", "birthday-roses", "birthday-balloons", "birthday-lanterns", "birthday-frame-jw_tiara", "birthday-frame-jw_blossom",
  "new-year-champagne-fireworks", "new-year-colour-fireworks", "new-year-frame-jw_deco",
  "christmas-frame-jw_emerald", "christmas-frame-jw_snowflake",
  "party-frame-jw_citrine", "corporate-frame-jw_laurel",
  "pasni-marigold", "lhosar-himalayan", "lhosar-frame-jw_himalaya",
] as const;

export type Still = { id: string; kind: string; name: string; src: string; small: string; alt: string };

/** The stills for one kind of event, with the words a screen reader and a search engine get. */
export function stillsFor(kind: string): Still[] {
  return STILL_IDS.flatMap((id) => {
    const d = designOf(id);
    if (!d || d.kind !== kind) return [];
    const label = eventType(kind)?.label ?? kind;
    return [{ id, kind, name: d.name, src: `/gallery/${id}.webp`, small: `/gallery/${id}-s.webp`,
      alt: `${d.name} design: an online ${label.toLowerCase()} invitation card in in2min2` }];
  });
}
export const allStills = (kinds: string[]): Still[] => kinds.flatMap(stillsFor);
