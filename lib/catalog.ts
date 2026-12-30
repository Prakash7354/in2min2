// What the builder offers, and how prices are worked out.
//
// EVENT_TYPES, PLANS and TOGGLES mirror the seeds and defaults in
// supabase/migrations/0001_init.sql. `npm run test:db` checks they still match
// (supabase/tests/catalog.test.mjs), so change both together.
//
// This file has no imports on purpose: Node runs it directly in that check.

export type Scale = "personal" | "celebration" | "community";
export type Template = "classic" | "modern" | "festive" | "sport";
export type TextStyle = "classic" | "formal" | "executive" | "elegant" | "calligraphy" | "brush_script" | "copperplate" | "garden_script" | "party_script" | "name_script" | "gold_foil" | "heritage" | "contemporary" | "clean" | "bold" | "playful" | "handwritten";
export type PhotoStyle = "hero" | "arch" | "polaroid" | "split" | "heart" | "oval" | "fade" | "curve" | "scatter" | "circle";
export type Parking = "unknown" | "none" | "free" | "paid" | "street";
export type PlanKey = "popup" | "season" | "half_year" | "keepsake" | "community" | "festive" | "memorial";

// A small label on a tile, so the choice feels like browsing a shop.
export type Tag = "popular" | "new" | "soon";
export const TAG_LABELS: Record<Tag, string> = { popular: "Popular", new: "New", soon: "Coming soon" };

export type ToggleKey =
  | "ai_copy" | "rsvp" | "countdown" | "schedule" | "map_directions" | "photo_wall" | "auto_reminders"
  | "gift_registry" | "guestbook"
  | "tickets" | "team_entries" | "stalls" | "parking" | "live_scores" | "sponsors"
  | "menu";

// ─────────────────────────────── Scales ───────────────────────────────

export const SCALES: Record<Scale, { label: string; line: string }> = {
  personal: { label: "Friends and family", line: "A birthday, Pasni or party" },
  celebration: { label: "A big family occasion", line: "Several functions, planned over weeks" },
  community: { label: "A public event", line: "Tickets, teams, stalls and parking" },
};

// ─────────────────────────────── Event types ───────────────────────────────

export type EventType = {
  key: string;
  label: string;
  scale: Scale;
  theme: Template;
  toggles: Partial<Record<ToggleKey, boolean>>;
  repeatsYearly: boolean;
  sensitive: boolean;
  // Builder only (not in the database):
  line: string;          // one line under the tile
  starLabel: string;     // "Who is it for?" label
  palette: string;       // starting colours (PALETTES)
  textStyle: TextStyle;
  borders: BorderKey[];  // suggested borders, best first; the first is the starting one
  tag?: Tag;
  soonNote?: string;     // what is still to come, for "Coming soon" types
  photoStyle: PhotoStyle;
  tone: string;
  effect?: EffectKey;    // a moving effect it starts with (EFFECTS); none if not set
};

// Borders the owner retired (17 Dec 2026, from his 16 Dec review: thin, hand-sketched or not a complete design). They are never
// offered, never a kind's starting border and never in a complete Look, but BORDERS still names them and the drawing code is kept,
// so any page that already wears one looks the same. Bring one back by taking it off this list once it has been redone.
export const RETIRED_BORDERS: string[] = ["woven_dhaka", "carved_window", "gold_line_blooms", "gold_branches", "art_deco", "stars", "floral", "gold_flower_frame"];
export const isRetired = (border: string) => RETIRED_BORDERS.includes(border);

export const EVENT_TYPES: EventType[] = [
  { key: "birthday", tag: "popular", label: "Birthday", scale: "personal", theme: "modern", toggles: {}, repeatsYearly: true, sensitive: false,
    line: "Any age, any size", starLabel: "The birthday person", palette: "birthday_blooms", textStyle: "party_script", borders: ["birthday_blooms", "teddy_party", "gold_flower_frame", "bubbly_blooms", "bubbly_roses", "gold_balloons", "lantern_gifts", "blush_rose", "crimson_dahlia", "blue_garden", "golden_lotus", "watercolour_frame", "balloons", "garden_blooms", "confetti", "bunting", "stars", "floral", "golden_roses", "royal", "watercolour_roses", "golden_leaves", "baby_moon", "baby_elephants", "moon_blossoms", "birthday_cake", "spring_garden", "rose_arch", "rocking_horses", "cloud_teddies", "tropical_orchids", "celestial_night", "disco_lights", "jungle_friends", "under_the_sea", "space_rocket", "gilded_deco", "gilded_scrolls", "dino_jungle", "unicorn_rainbow", "explorer_map"], photoStyle: "arch", tone: "Formal and elegant", effect: "confetti" },
  { key: "pasni", tag: "popular", label: "Pasni (rice feeding)", scale: "personal", theme: "festive", toggles: { gift_registry: true }, repeatsYearly: false, sensitive: false,
    line: "Baby's first rice", starLabel: "The child", palette: "marigold_cascade", textStyle: "brush_script", borders: ["marigold_cascade", "marigold_toran", "dhaka_frame", "gold_filigree", "marigold", "imperial_gold", "royal", "ornate_flowers", "mandala", "floral", "balloons", "baby_moon", "baby_elephants", "moon_blossoms", "rocking_horses", "cloud_teddies", "sayapatri", "newari_arch", "banana_garden"], photoStyle: "arch", tone: "Formal and elegant", effect: "petals" },
  { key: "party", label: "Party", scale: "personal", theme: "modern", toggles: {}, repeatsYearly: false, sensitive: false,
    line: "House-warming, get-together", starLabel: "Who it's for", palette: "citrus", textStyle: "playful", borders: ["birthday_blooms", "eid_lanterns", "diwali_diyas", "eid_jasmine", "bubbly_blooms", "bubbly_roses", "gold_balloons", "lantern_gifts", "confetti", "bunting", "balloons", "stars", "sunburst", "birthday_cake", "spring_garden", "house_toran", "teej_bangles", "sayapatri", "dashain_toran", "phulkari", "plum_lanterns", "laurel_scroll", "rocking_horses", "cloud_teddies", "lemon_tiles", "tropical_orchids", "celestial_night", "disco_lights", "garden_lanterns", "jharokha_arch", "gilded_deco", "dino_jungle", "unicorn_rainbow", "explorer_map", "holi_colours", "hanukkah_lights"], photoStyle: "hero", tone: "Formal and elegant", effect: "confetti" },
  { key: "ceremony", label: "Family ceremony", scale: "personal", theme: "festive", toggles: { gift_registry: true }, repeatsYearly: false, sensitive: false,
    line: "Puja, naming, blessing", starLabel: "Who it's for", palette: "saffron", textStyle: "heritage", borders: ["gold_filigree", "mithila_peacocks", "mithila_band", "tihar_lamps", "eid_lanterns", "diwali_diyas", "peacock_diyas", "eid_mosaic", "eid_jali", "eid_jasmine", "dhaka_weave", "peacock_window", "dhaka_frame", "marigold", "mandala", "imperial_gold", "royal", "dhaka", "ornate", "baby_moon", "baby_elephants", "moon_blossoms", "bougainvillea", "frangipani", "house_toran", "dashain_toran", "lotus_flags", "sayapatri", "teej_bangles", "mithila_pond", "newari_arch", "rocking_horses", "cloud_teddies", "banana_garden", "jharokha_arch", "star_court", "doves_candles"], photoStyle: "arch", tone: "Formal and elegant", effect: "petals" },
  { key: "wedding", tag: "popular", label: "Wedding", scale: "celebration", theme: "classic", toggles: { gift_registry: true, guestbook: true }, repeatsYearly: true, sensitive: false,
    line: "Mehndi, ceremony, reception", starLabel: "The couple", palette: "heirloom_ivory", textStyle: "calligraphy", borders: ["frame_champagne", "imperial_gold", "mithila_peacocks", "mithila_band", "gold_flower_frame", "peacock_window", "eid_jasmine", "blush_rose", "crimson_dahlia", "blue_garden", "golden_lotus", "watercolour_frame", "royal", "golden_roses", "red_roses", "wedding_lines", "gold_crown", "ornate_flowers", "ornate", "watercolour_roses", "floral", "marigold", "golden_leaves", "art_deco", "deco_fans", "deco_arches", "mandala", "fine_line", "bougainvillea", "frangipani", "spring_garden", "lovebirds", "rose_arch", "mithila_pond", "newari_arch", "phulkari", "engagement_rings", "olive_arches", "boho_pampas", "tropical_orchids", "lemon_tiles", "panche_baja", "banana_garden", "jharokha_arch", "star_court", "celtic_knot", "gilded_scrolls", "cranes_peonies", "doves_candles"], photoStyle: "arch", tone: "Formal and elegant", effect: "roses" },
  { key: "engagement", label: "Engagement", scale: "celebration", theme: "classic", toggles: { guestbook: true }, repeatsYearly: false, sensitive: false,
    line: "Tika, ring ceremony", starLabel: "The couple", palette: "heirloom_ivory", textStyle: "gold_foil", borders: ["imperial_gold", "gold_flower_frame", "blush_rose", "crimson_dahlia", "blue_garden", "golden_lotus", "watercolour_frame", "floral", "royal", "red_roses", "watercolour_roses", "golden_leaves", "ornate", "art_deco", "deco_fans", "deco_arches", "stars", "bougainvillea", "frangipani", "spring_garden", "lovebirds", "rose_arch", "engagement_rings", "boho_pampas", "olive_arches", "tropical_orchids", "banana_garden", "jharokha_arch", "celtic_knot", "gilded_scrolls", "cranes_peonies"], photoStyle: "arch", tone: "Formal and elegant", effect: "roses" },
  { key: "anniversary", label: "Wedding anniversary", scale: "celebration", theme: "classic", toggles: { guestbook: true }, repeatsYearly: true, sensitive: false,
    line: "Silver, golden or any year", starLabel: "The couple", palette: "heirloom_ivory", textStyle: "gold_foil", borders: ["imperial_gold", "gold_flower_frame", "blush_rose", "crimson_dahlia", "blue_garden", "golden_lotus", "watercolour_frame", "art_deco", "deco_fans", "deco_arches", "royal", "gold_crown", "red_roses", "golden_leaves", "ornate", "floral", "stars", "fine_line", "frangipani", "bougainvillea", "spring_garden", "lovebirds", "rose_arch", "engagement_rings", "pressed_flowers", "olive_arches", "lemon_tiles", "celtic_knot", "gilded_deco", "gilded_scrolls", "cranes_peonies"], photoStyle: "arch", tone: "Formal and elegant", effect: "roses" },
  { key: "bratabandha", label: "Bratabandha", scale: "celebration", theme: "festive", toggles: { gift_registry: true }, repeatsYearly: false, sensitive: false,
    line: "Sacred thread ceremony", starLabel: "Our son", palette: "saffron", textStyle: "heritage", borders: ["gold_filigree", "mithila_peacocks", "mithila_band", "dhaka_weave", "peacock_window", "dhaka_frame", "imperial_gold", "mandala", "royal", "marigold", "dhaka", "ornate", "newari_arch", "mithila_pond", "panche_baja", "banana_garden"], photoStyle: "arch", tone: "Formal and elegant", effect: "petals" },
  { key: "reunion", tag: "new", label: "Reunion or regimental day", scale: "celebration", theme: "classic", toggles: { guestbook: true }, repeatsYearly: true, sensitive: false,
    line: "Old comrades, classmates, family", starLabel: "Who's coming together", palette: "regimental", textStyle: "formal", borders: ["laurel", "carved_window", "peacock_window", "khukuri", "fine_line", "art_deco", "deco_fans", "bunting", "dhaka", "laurel_scroll", "pressed_flowers", "garden_lanterns", "celtic_knot"], photoStyle: "hero", tone: "Formal and elegant", effect: "sparkle" },
  { key: "corporate", label: "Corporate event", scale: "celebration", theme: "modern", toggles: { sponsors: true }, repeatsYearly: true, sensitive: false,
    line: "Dinner, launch, awards", starLabel: "The organisation", palette: "executive_midnight", textStyle: "executive", borders: ["deco_fans", "executive", "deco_arches", "carved_window", "helping_hands", "fine_line", "imperial_gold", "art_deco", "gold_crown", "golden_leaves", "none", "stars", "laurel_scroll", "olive_arches", "star_court", "gilded_deco", "awards_night"], photoStyle: "hero", tone: "Formal and elegant", effect: "sparkle" },
  { key: "mela", tag: "soon", soonNote: "Ticket and parking sales arrive in February. You can make the page now.", label: "Mela / festival", scale: "community", theme: "festive",
    toggles: { rsvp: false, tickets: true, stalls: true, parking: true, sponsors: true }, repeatsYearly: true, sensitive: false,
    line: "Stalls, food, music, parking", starLabel: "The festival", palette: "marigold_cascade", textStyle: "heritage", borders: ["phulkari", "rainbow", "mithila_peacocks", "mithila_band", "tihar_lamps", "diwali_diyas", "peacock_diyas", "dhaka_weave", "peacock_window", "dhaka_ribbons", "bunting", "sunburst", "dhaka", "confetti", "marigold", "dashain_toran", "sayapatri", "teej_bangles", "lotus_flags", "plum_lanterns", "mithila_pond", "harvest_home", "jharokha_arch"], photoStyle: "arch", tone: "Formal and elegant", effect: "sparkle" },
  { key: "sport", tag: "soon", soonNote: "Teams, the draw and live scores arrive in March. You can make the page now.", label: "Sports tournament", scale: "community", theme: "sport",
    toggles: { rsvp: false, tickets: true, team_entries: true, stalls: true, parking: true, sponsors: true, live_scores: true }, repeatsYearly: true, sensitive: false,
    line: "Teams, draw, fixtures, live scores", starLabel: "The tournament", palette: "royal_navy_foil", textStyle: "executive", borders: ["football_premium", "stadium_lights", "football_ribbons", "stripes", "pitch", "laurel", "bunting", "sunburst", "fun_run", "cricket_green"], photoStyle: "hero", tone: "Formal and elegant", effect: "sparkle" },
  { key: "charity", label: "Charity or fundraiser", scale: "community", theme: "festive", toggles: { tickets: true, sponsors: true }, repeatsYearly: true, sensitive: false,
    line: "Walks, dinners, appeals", starLabel: "The cause", palette: "navy_gold", textStyle: "executive", borders: ["helping_hands", "carved_window", "vines", "rainbow", "sunburst", "floral", "bunting", "laurel_scroll", "fun_run"], photoStyle: "hero", tone: "Formal and elegant", effect: "sparkle" },
  { key: "community", label: "Community event", scale: "community", theme: "festive", toggles: { tickets: true, sponsors: true }, repeatsYearly: true, sensitive: false,
    line: "Dashain, Teej, cultural show", starLabel: "The event", palette: "dhaka", textStyle: "heritage", borders: ["dhaka_weave", "mithila_peacocks", "mithila_band", "tihar_lamps", "diwali_diyas", "peacock_diyas", "eid_lanterns", "eid_mosaic", "eid_jali", "eid_jasmine", "dhaka_ribbons", "peacock_window", "dhaka_frame", "carved_window", "helping_hands", "dhaka", "bunting", "rainbow", "marigold", "sunburst", "khukuri", "dashain_toran", "teej_bangles", "sayapatri", "phulkari", "lotus_flags", "plum_lanterns", "mithila_pond", "newari_arch", "banana_garden", "garden_lanterns", "harvest_home", "jharokha_arch", "star_court", "holi_colours", "hanukkah_lights"], photoStyle: "hero", tone: "Formal and elegant", effect: "sparkle" },
  { key: "memorial", tag: "new", label: "Memorial or funeral", scale: "celebration", theme: "classic", toggles: { guestbook: true, countdown: false }, repeatsYearly: false, sensitive: true,
    line: "Funeral, prayers, remembrance", starLabel: "In memory of", palette: "calm", textStyle: "formal", borders: ["white_lotus", "white_lilies", "lily_arch", "fine_line", "laurel", "golden_leaves", "khukuri", "vines", "none", "misty_hills"], photoStyle: "arch", tone: "Gentle and respectful" },
  // Festive season (owner, 14 Nov 2026: seasonal designs to show off the festive launch; 0004)
  { key: "christmas", tag: "new", label: "Christmas party", scale: "personal", theme: "festive", toggles: {}, repeatsYearly: true, sensitive: false,
    line: "Family, friends or work", starLabel: "Who it's for", palette: "christmas_ivory", textStyle: "calligraphy", borders: ["christmas_bow", "christmas_lights", "winter_watercolour", "christmas_presents", "christmas_candles", "golden_poinsettia", "winter_poinsettia", "christmas_greenery", "gold_branches", "snowflakes", "stars", "floral", "bunting", "snow_village"], photoStyle: "arch", tone: "Formal and elegant", effect: "snow" }, // no snow by default: the Christmas bow is calm, printed-card luxury (6 Dec 2026)
  { key: "new-year", tag: "new", label: "New Year’s Eve party", scale: "personal", theme: "festive", toggles: {}, repeatsYearly: true, sensitive: false,
    line: "Countdown to midnight", starLabel: "Who it's for", palette: "new_year_navy", textStyle: "contemporary", borders: ["night_fireworks", "champagne_fireworks", "colour_fireworks", "skyline_fireworks", "sparklers", "disco_confetti", "lantern_sky", "dhaka_ribbons", "fireworks", "gold_line_blooms", "stars", "art_deco", "deco_fans", "confetti", "celestial_night", "disco_lights", "gilded_deco"], photoStyle: "arch", tone: "Formal and elegant", effect: "fireworks" },
  { key: "lhosar", tag: "new", label: "Lhosar celebration", scale: "community", theme: "festive", toggles: { tickets: true, sponsors: true }, repeatsYearly: true, sensitive: false,
    line: "Tamu, Sonam or Gyalpo Lhosar", starLabel: "The celebration", palette: "himalayan_blooms", textStyle: "copperplate", borders: ["himalayan_blooms", "tamu_lhosar", "gurung_lhosar", "gurung_flags", "tamang_lhosar", "prayer_flags", "lali_gurans", "dhaka", "bunting", "marigold"], photoStyle: "hero", tone: "Formal and elegant", effect: "petals" },
];
// Retired borders are taken out of every kind's list, so the next one in the list becomes its starting border.
for (const t of EVENT_TYPES) { const kept = t.borders.filter((b) => !isRetired(b)); t.borders = kept.length ? kept : ["none"]; }

// Full paper-flower frames (Suites, 28 Dec 2026): one Nano Banana picture each (images/borders/suites/F01-F13), cut at its empty
// middle row into a top piece (garland, bow, vines) and a bottom piece (wreath, bow) by scripts/art/frame-set.mjs, and drawn
// by PaperFrame in components/event/borders.tsx. Every design shares the layout, so a new one is two files and one entry here:
// its name, its edge (the fine line round the card, owner 28 Dec 2026: vary it, safely), the colour of that line, the kinds of
// event it is offered to (added to the END of each kind's list, so no starting design changes), its colours and letters, and the
// kind of event its sample card shows. `cut` is the two pieces' heights when the picture's empty gap sits lower than most (the default is 1362 and 1734, in a 1200-wide piece). `lightOnly` is for pictures whose cut keeps a pale patch that shows on deep colours.
// Jewel frames (29 Dec 2026, id starts "jw_"): gold, pearl and gemstone jewellery on velvet, from the owner's Nano Banana pictures
// J01 and J02 (scripts/art/jewel-set.mjs). They are cut the same way, so they join this registry with a few extra fields: `darkOnly`
// (deep colours only: J02's burgundy velvet stays in the gaps of its gold work; J01's black is made see-through, so the white jewels also sit on light paper), `backdrop` (the satin background the design starts on), `desc` (what the picture shows, for the
// picker), `jewel` ("rails": a beaded gold frame whose rails repeat, with a middle piece of pearl vines, `mid` tall; "corners": two
// jewelled corners) and `edge: "none"` (no fine line round the card: the jewellery is the frame).
export type FrameEdge = "scallop" | "line" | "double" | "wave" | "diamonds" | "beads" | "notch" | "none";
export type FrameSet = { name: string; line: string; edge: FrameEdge; ink: string; kinds: string[]; palette: string; text: string; sample: string; lightOnly?: boolean; cut?: [number, number];
  darkOnly?: boolean; backdrop?: string; desc?: string; jewel?: "rails" | "corners"; mid?: number;
  // "rails" designs: where the repeating rail sits, as a percentage of the card's width from the left edge (`l`), its width (`w`) and
  // how many card-widths down from the top it starts (`t`); the pearl frame's own are the defaults.
  rail?: { l: number; w: number; t: number };
  // Coloured jewels (emerald, sapphire, peacock...) only go with some velvets: the satin and patterned backgrounds listed here, and no other
  // picture-border background. White jewels have no list (every deep colour suits them).
  onBackdrops?: string[] };
const GOLD = "#C9A24A", SILVER = "#A9AEB5", BLUE_SILVER = "#9DB0C6";
export const FRAME_SETS = {
  dahlia: { name: "Dahlia frame", line: "Burgundy paper dahlias and white anemones, a bow at the top and at the foot", edge: "scallop", ink: GOLD, kinds: ["wedding", "engagement", "anniversary", "birthday"], palette: "crimson_dahlia", text: "copperplate", sample: "wedding", lightOnly: true },
  blush: { name: "Blush peony frame", line: "Blush peonies and cream roses with an ivory bow", edge: "wave", ink: GOLD, kinds: ["wedding", "engagement", "anniversary", "birthday", "ceremony"], palette: "blush_rose", text: "brush_script", sample: "wedding", lightOnly: true },
  champagne: { name: "Champagne rose frame", line: "Ivory, champagne and peach roses and ranunculus with a gold organza bow", edge: "notch", ink: GOLD, kinds: ["wedding", "engagement", "anniversary", "new-year", "corporate"], palette: "heirloom_ivory", text: "calligraphy", sample: "wedding", cut: [1539, 1556] },
  marigold: { name: "Marigold and lotus frame", line: "Marigolds, pink lotus and jasmine with a saffron and red bow", edge: "diamonds", ink: GOLD, kinds: ["pasni", "bratabandha", "ceremony", "wedding", "community", "mela"], palette: "marigold_cascade", text: "heritage", sample: "ceremony", cut: [1539, 1556] },
  gurans: { name: "Gurans and magnolia frame", line: "Crimson rhododendron and cream magnolia with a crimson bow", edge: "beads", ink: GOLD, kinds: ["lhosar", "community", "ceremony", "wedding"], palette: "himalayan_blooms", text: "copperplate", sample: "lhosar", cut: [1539, 1556] },
  sunflower: { name: "Sunflower frame", line: "Sunflowers, daisies, cornflowers and poppies with a sunshine bow", edge: "line", ink: GOLD, kinds: ["birthday", "party", "charity", "mela"], palette: "citrus", text: "party_script", sample: "birthday" },
  poinsettia: { name: "Poinsettia and pine frame", line: "Red poinsettias, white hellebores, pine and berries with a red bow", edge: "double", ink: GOLD, kinds: ["christmas"], palette: "christmas_ivory", text: "calligraphy", sample: "christmas" },
  hydrangea: { name: "Hydrangea frame", line: "Dusty-blue hydrangea and delphinium with white roses and a powder-blue bow", edge: "wave", ink: BLUE_SILVER, kinds: ["birthday", "party", "engagement", "wedding", "ceremony"], palette: "blue_garden", text: "garden_script", sample: "wedding" },
  lily: { name: "White lily frame", line: "White lilies and soft greens with a silver-grey ribbon: calm and respectful", edge: "line", ink: SILVER, kinds: ["memorial"], palette: "lily", text: "elegant", sample: "memorial" },
  jasmine: { name: "Jasmine and rose frame", line: "White jasmine and cream roses with an emerald bow", edge: "notch", ink: GOLD, kinds: ["wedding", "engagement", "anniversary", "community", "party", "new-year"], palette: "garden_green", text: "garden_script", sample: "wedding" },
  peachlily: { name: "Peach lily frame", line: "Peach and cream lilies with a peach organza bow", edge: "scallop", ink: GOLD, kinds: ["birthday", "anniversary", "wedding", "pasni"], palette: "sage_terracotta", text: "party_script", sample: "anniversary" },
  blossom: { name: "Magnolia and blossom frame", line: "Cream magnolia and pink cherry blossom with a champagne bow", edge: "beads", ink: GOLD, kinds: ["wedding", "engagement", "birthday", "party", "ceremony"], palette: "blush_rosegold", text: "brush_script", sample: "engagement" },
  peony: { name: "Pink peony frame", line: "Pink and peach peonies with a blush bow", edge: "double", ink: GOLD, kinds: ["wedding", "engagement", "birthday", "anniversary", "party"], palette: "birthday_blooms", text: "party_script", sample: "birthday" },
  // Set 10 (30 Dec 2026): events between February and April 2027 (docs/NANO-BANANA-PROMPTS-10.md). Their side vines run most of the way
  // round, so each picture is cut at its least drawn row and fades out there (scripts/art/frame-set.mjs).
  lunar: { name: "Peonies and plum blossom frame", line: "Red peonies, gold plum blossom and small oranges with a red and gold bow", edge: "double", ink: GOLD, kinds: ["community", "party", "wedding", "engagement", "corporate"], palette: "red_gold", text: "calligraphy", sample: "community", cut: [1053, 1080] },
  valentine: { name: "Red rose and peony frame", line: "Velvet-red roses and rose-pink peonies with a red satin bow", edge: "scallop", ink: GOLD, kinds: ["engagement", "anniversary", "wedding", "party"], palette: "crimson_dahlia", text: "copperplate", sample: "party", cut: [1060, 1073] },
  springbouquet: { name: "Tulip and lilac frame", line: "Pink tulips, lilac, sweet peas and freesia with a lilac bow", edge: "wave", ink: GOLD, kinds: ["birthday", "party", "ceremony", "engagement", "community"], palette: "lilac_gold", text: "garden_script", sample: "party", cut: [963, 1170] },
  daffodil: { name: "Daffodil and blossom frame", line: "Daffodils, narcissus, apple blossom and forget-me-nots with a primrose bow", edge: "beads", ink: GOLD, kinds: ["party", "community", "ceremony", "birthday"], palette: "sage_gold", text: "garden_script", sample: "party", cut: [1129, 1005] },
  vaisakhi: { name: "Harvest wheat and marigold frame", line: "Golden wheat, mustard flowers and marigolds with a magenta and turquoise bow", edge: "diamonds", ink: GOLD, kinds: ["community", "wedding", "mela", "party", "engagement"], palette: "marigold_cascade", text: "heritage", sample: "community", cut: [879, 1254] },
  eid: { name: "Jasmine and olive frame", line: "White jasmine, lilies and olive fronds with a deep emerald bow", edge: "notch", ink: GOLD, kinds: ["community", "party", "wedding", "ceremony", "engagement"], palette: "garden_green", text: "calligraphy", sample: "community", cut: [1075, 1058] },
  nowruz: { name: "Hyacinth and tulip frame", line: "Hyacinths, tulips and almond blossom with a turquoise bow", edge: "line", ink: GOLD, kinds: ["community", "party", "wedding", "engagement"], palette: "lavender_sage", text: "garden_script", sample: "community", cut: [1124, 1009] },
  frangipani: { name: "Frangipani and orchid frame", line: "Frangipani, lotus and orchids with jasmine garlands and a turquoise bow", edge: "wave", ink: GOLD, kinds: ["wedding", "party", "community", "birthday", "engagement"], palette: "ocean", text: "brush_script", sample: "party", cut: [1086, 1047] },
  // Jewels on velvet (29 Dec 2026): deep colours only.
  jw_pearl: { name: "Pearl and crystal frame", line: "A gold beaded frame with a crystal brooch, champagne satin bows and pearl vines", desc: "a crystal brooch and satin bows across the top, pearl vines half way down both sides and a bow with a pearl drop at the foot, joined by a fine beaded gold frame; white jewels, so it suits deep velvets and light paper alike", edge: "none", ink: GOLD, kinds: ["wedding", "engagement", "anniversary", "new-year", "corporate", "birthday"], palette: "onyx_pearl", text: "gold_foil", sample: "wedding", backdrop: "sat_onyx", jewel: "rails", cut: [865, 518], mid: 923 },
  jw_ruby: { name: "Ruby and pearl corners", line: "Gold filigree with rubies, pearls, diamonds and a satin bow", desc: "a jewelled corner in the top left and another in the bottom right, with rubies, pearls, diamonds and a burgundy satin bow; deep colours only", edge: "none", ink: GOLD, kinds: ["wedding", "engagement", "anniversary", "christmas", "birthday", "new-year"], palette: "ruby_foil", text: "gold_foil", sample: "wedding", darkOnly: true, backdrop: "sat_ruby", jewel: "corners", cut: [1490, 1605] },
  // Set 8 (30 Dec 2026, owner's Nano Banana pictures J02-J14 in images/borders/suites/; scripts/art/jewel-set.mjs "s8-J02" ...). The black
  // ones are cut by their own brightness (no Recraft), so they sit on any deep velvet; the coloured jewels keep to the velvets that suit them.
  jw_deco: { name: "Art Deco diamond frame", line: "Fans of baguette diamonds and a pear drop on a beaded platinum frame", desc: "diamond fans in the corners and a pear-shaped drop at the top and foot, deco diamond medallions half way down both sides, joined by a beaded platinum frame; white jewels, so every deep colour suits it", edge: "none", ink: SILVER, kinds: ["new-year", "corporate", "anniversary", "wedding", "engagement", "birthday", "party"], palette: "onyx_pearl", text: "gold_foil", sample: "new-year", darkOnly: true, backdrop: "sat_onyx", jewel: "rails", cut: [538, 441], mid: 538, rail: { l: 9.29, w: 4.01, t: 0.4439 } },
  jw_kundan: { name: "Kundan polki frame", line: "Gold kundan with rubies, emeralds and pearls, and a long pearl strand", desc: "a kundan medallion with ruby and emerald drops at the top, jewelled corners, kundan pendants half way down both sides and a pearl strand all the way round; rubies, emeralds and pearls, so it suits deep colours", edge: "none", ink: GOLD, kinds: ["wedding", "engagement", "anniversary", "pasni", "bratabandha", "ceremony", "community"], palette: "onyx_pearl", text: "gold_foil", sample: "wedding", darkOnly: true, backdrop: "sat_onyx", jewel: "rails", cut: [615, 480], mid: 596, rail: { l: 9.54, w: 3.37, t: 0.508 } },
  jw_diamond: { name: "Diamond line frame", line: "A single line of diamonds with leaf-cut diamond points", desc: "a slim line of round diamonds all the way round, with leaf-cut diamonds at the corners, the middle and a drop at the foot; the quietest of the jewel frames, and white jewels, so every deep colour suits it", edge: "none", ink: SILVER, kinds: ["anniversary", "wedding", "engagement", "corporate", "new-year", "birthday", "party"], palette: "onyx_pearl", text: "gold_foil", sample: "anniversary", darkOnly: true, backdrop: "sat_onyx", jewel: "rails", cut: [452, 441], mid: 212, rail: { l: 9.7, w: 3.04, t: 0.3718 } },
  jw_peacock: { name: "Peacock feather corners", line: "Gold filigree with peacock feathers, diamonds and pearls", desc: "a peacock-feather corner in the top left and another in the bottom right, in gold filigree with teal and blue feathers, diamonds and pearls; it suits black, emerald, teal, sapphire and jade", edge: "none", ink: GOLD, kinds: ["engagement", "wedding", "anniversary", "ceremony", "community", "mela", "birthday", "party"], palette: "peacock_foil", text: "gold_foil", sample: "engagement", darkOnly: true, backdrop: "sat_peacock", jewel: "corners", cut: [1171, 1183], onBackdrops: ["sat_onyx", "sat_peacock", "sat_emerald", "sat_sapphire", "sat_jade", "sat_amethyst", "star_sapphire", "quilt_emerald"] },
  jw_morganite: { name: "Rose-gold morganite corners", line: "Rose gold with pink morganite, diamonds, pearls and a blush satin bow", desc: "a corner in the top left and another in the bottom right, in rose-gold filigree with pink morganite, diamonds, pearls and a blush satin bow; it suits black, plum and black cherry", edge: "none", ink: "#D9A79A", kinds: ["birthday", "engagement", "wedding", "anniversary", "party", "naming", "ceremony"], palette: "rosegold_foil", text: "gold_foil", sample: "birthday", darkOnly: true, backdrop: "sat_onyx", jewel: "corners", cut: [1082, 1060], onBackdrops: ["sat_onyx", "sat_plum", "sat_cherry", "star_plum", "sat_amethyst"] },
  jw_tiara: { name: "Sapphire tiara frame", line: "A diamond tiara with a sapphire, navy satin bows and sapphire clusters on a beaded frame", desc: "a diamond tiara set with a sapphire and a navy satin bow across the top, a smaller tiara at the foot, sapphire clusters half way down both sides and bows in the corners, joined by a beaded diamond frame; sapphires, so it suits navy and black", edge: "none", ink: SILVER, kinds: ["wedding", "engagement", "anniversary", "birthday", "corporate", "new-year", "party"], palette: "royal_navy_foil", text: "gold_foil", sample: "birthday", darkOnly: true, backdrop: "sat_sapphire", jewel: "rails", cut: [577, 509], mid: 702, rail: { l: 9.78, w: 2.96, t: 0.476 }, onBackdrops: ["sat_sapphire", "star_sapphire", "sat_onyx", "sat_amethyst"] },
  jw_emerald: { name: "Emerald and gold corners", line: "Gold filigree with emeralds, pearls and green satin bows in all four corners", desc: "a jewelled corner in each of the four corners, in gold filigree with emeralds, pearls and green satin bows; emeralds, so it suits emerald, jade and black", edge: "none", ink: GOLD, kinds: ["christmas", "wedding", "engagement", "anniversary", "birthday", "new-year", "party", "corporate"], palette: "emerald_foil", text: "gold_foil", sample: "christmas", darkOnly: true, backdrop: "sat_emerald", jewel: "corners", cut: [971, 980], onBackdrops: ["sat_emerald", "quilt_emerald", "sat_jade", "sat_onyx", "sat_peacock"] },
  jw_himalaya: { name: "Himalayan turquoise corners", line: "Turquoise and coral beadwork with gold filigree and tassels in all four corners", desc: "a corner of turquoise and coral stones, red and turquoise beads, gold filigree and little tassels in each of the four corners; it suits navy and black", edge: "none", ink: GOLD, kinds: ["lhosar", "pasni", "bratabandha", "ceremony", "community", "mela", "wedding", "birthday"], palette: "royal_navy_foil", text: "gold_foil", sample: "lhosar", darkOnly: true, backdrop: "sat_sapphire", jewel: "corners", cut: [894, 893], onBackdrops: ["sat_sapphire", "star_sapphire", "sat_onyx", "sat_amethyst"] },
  // Set 9 (30 Dec 2026)
  jw_laurel: { name: "Gold laurel and pearl frame", line: "Gold laurel wreaths and cream pearls on a fine pearl frame", desc: "a gold laurel wreath with a pearl across the top, laurel sprigs and pearls half way down both sides and a smaller wreath with a pearl drop at the foot, joined by a fine pearl line; gold and pearl suit every deep colour", edge: "none", ink: GOLD, kinds: ["corporate", "anniversary", "wedding", "new-year", "birthday", "party"], palette: "royal_navy_foil", text: "gold_foil", sample: "corporate", darkOnly: true, backdrop: "sat_sapphire", jewel: "rails", cut: [544, 518], mid: 538, rail: { l: 9.29, w: 3.53, t: 0.449 } },
  jw_amethyst: { name: "Amethyst lace frame", line: "Platinum lace set with diamonds and violet amethysts", desc: "a fan of platinum lace with an amethyst and a pear drop across the top, a smaller fan at the foot and amethyst vines half way down both sides, joined by a fine diamond line; amethysts, so it suits plum, amethyst and black", edge: "none", ink: SILVER, kinds: ["engagement", "wedding", "anniversary", "birthday", "party"], palette: "plum_foil", text: "gold_foil", sample: "engagement", darkOnly: true, backdrop: "sat_plum", jewel: "rails", cut: [708, 557], mid: 625, rail: { l: 10.74, w: 2.88, t: 0.585 }, onBackdrops: ["sat_plum", "sat_amethyst", "sat_onyx", "star_plum"] },
  jw_citrine: { name: "Citrine and gold corners", line: "Golden citrine, gold sunbursts and pearls in all four corners", desc: "a corner in each of the four corners, in gold filigree with honey-gold citrine, little sunbursts and pearls; citrine, so it suits black cherry, ruby, copper and black", edge: "none", ink: GOLD, kinds: ["party", "anniversary", "wedding", "birthday", "community", "mela", "new-year"], palette: "cherry_foil", text: "gold_foil", sample: "party", darkOnly: true, backdrop: "sat_cherry", jewel: "corners", cut: [913, 893], onBackdrops: ["sat_cherry", "sat_ruby", "sat_copper", "sat_onyx"] },
  jw_aqua: { name: "Aquamarine and pearl corners", line: "Silver filigree with aquamarines, pearls and a pale blue satin bow", desc: "a corner in the top left and another in the bottom right, in silver filigree with sea-blue aquamarines, diamonds, pearls and a pale blue satin bow; aquamarines, so it suits navy, teal, jade and black", edge: "none", ink: SILVER, kinds: ["wedding", "engagement", "anniversary", "birthday", "party", "naming", "ceremony"], palette: "royal_navy_foil", text: "gold_foil", sample: "wedding", darkOnly: true, backdrop: "sat_sapphire", jewel: "corners", cut: [1236, 1202], onBackdrops: ["sat_sapphire", "star_sapphire", "sat_peacock", "sat_jade", "sat_onyx"] },
  jw_moonstone: { name: "Moonstone corners", line: "Silver filigree with moonstones, diamonds, pearls and a silver satin bow", desc: "a corner in the top left and another in the bottom right, in silver filigree with glowing moonstones, diamonds, pearls and a silver satin bow; white jewels, so it suits every deep colour", edge: "none", ink: SILVER, kinds: ["anniversary", "wedding", "engagement", "naming", "birthday", "party", "new-year"], palette: "onyx_pearl", text: "gold_foil", sample: "anniversary", darkOnly: true, backdrop: "sat_onyx", jewel: "corners", cut: [1094, 1081] },
  jw_snowflake: { name: "Snowflake diamond corners", line: "Platinum snowflakes set with diamonds, pearls and white satin bows", desc: "a cluster of diamond snowflakes in each of the four corners, joined by diamond vines with pearls and white satin bows; white jewels, so it suits every deep colour", edge: "none", ink: SILVER, kinds: ["christmas", "new-year", "wedding", "party", "birthday", "anniversary"], palette: "royal_navy_foil", text: "gold_foil", sample: "christmas", darkOnly: true, backdrop: "sat_sapphire", jewel: "corners", cut: [1077, 1076] },
  jw_blossom: { name: "Pink blossom frame", line: "Rose-gold cherry blossoms of pink sapphire on a pearl frame", desc: "a spray of pink-sapphire cherry blossoms with a blush satin bow across the top, a smaller spray with a pearl drop at the foot and blossom twigs half way down both sides, joined by a fine pearl line; it suits plum, black cherry and black", edge: "none", ink: "#D9A79A", kinds: ["birthday", "engagement", "wedding", "anniversary", "party", "naming", "ceremony"], palette: "plum_foil", text: "gold_foil", sample: "birthday", darkOnly: true, backdrop: "sat_plum", jewel: "rails", cut: [592, 518], mid: 500, rail: { l: 9.05, w: 3.29, t: 0.489 }, onBackdrops: ["sat_plum", "sat_cherry", "sat_onyx", "star_plum", "sat_amethyst"] },
} satisfies Record<string, FrameSet>;
export type FrameId = keyof typeof FRAME_SETS;
export const FRAME_IDS = Object.keys(FRAME_SETS) as FrameId[];
export const FRAME_KEYS = FRAME_IDS.map((id) => `frame_${id}`) as BorderKey[];
export const JEWEL_KEYS = FRAME_IDS.filter((id) => (FRAME_SETS[id] as FrameSet).jewel).map((id) => `frame_${id}`) as BorderKey[];
export const FLOWER_FRAME_KEYS = FRAME_KEYS.filter((k) => !JEWEL_KEYS.includes(k));
// offered to each kind at the end of its list (before "none"), so nothing a host already sees as suggested moves
for (const id of FRAME_IDS) for (const kind of FRAME_SETS[id].kinds) {
  const t = EVENT_TYPES.find((e) => e.key === kind);
  if (!t || t.borders.includes(`frame_${id}` as BorderKey)) continue;
  const at = t.borders.indexOf("none" as BorderKey);
  t.borders.splice(at < 0 ? t.borders.length : at, 0, `frame_${id}` as BorderKey);
}


export const REPEAT_AS: Record<string, string> = { wedding: "anniversary" };

export function eventType(key: string | null | undefined): EventType | undefined {
  return EVENT_TYPES.find((t) => t.key === key);
}

// ─────────────────────────────── Plans and prices ───────────────────────────────
// PROVISIONAL launch prices (docs/CONCEPT.md, section 5). Money in whole pence.

export type Plan = {
  key: PlanKey;
  name: string;
  pricePence: number;
  daysAfter: number;
  // True: the days count from the day the page is published (Free), not from the event.
  fromPublish: boolean;
  guestLimit: number | null;
  photoLimit: number | null;
  photosPerGuest: number;
  aiWrites: number;
  fullResDownload: boolean;
  hideBranding: boolean;
  bookingFeeBps: number;
  bookingFeePence: number;
  scales: Scale[];
  packSize: number | null;
  packPence: number | null;
  sortOrder: number;
  // Builder only:
  duration: string;
  bestFor: string;
};

export const PLANS: Plan[] = [
  { key: "popup", name: "Free", pricePence: 0, daysAfter: 14, fromPublish: true, guestLimit: 100, photoLimit: 25, photosPerGuest: 5, aiWrites: 5,
    fullResDownload: false, hideBranding: false, bookingFeeBps: 0, bookingFeePence: 0, scales: ["personal", "celebration"],
    packSize: 100, packPence: 300, sortOrder: 1, duration: "14 days", bestFor: "Small parties" },
  { key: "season", name: "Season", pricePence: 900, daysAfter: 90, fromPublish: false, guestLimit: 300, photoLimit: 300, photosPerGuest: 20, aiWrites: 30,
    fullResDownload: false, hideBranding: false, bookingFeeBps: 0, bookingFeePence: 0, scales: ["personal", "celebration"],
    packSize: 100, packPence: 300, sortOrder: 2, duration: "90 days", bestFor: "Anniversaries, reunions" },
  { key: "half_year", name: "Half-Year", pricePence: 1500, daysAfter: 182, fromPublish: false, guestLimit: 400, photoLimit: 600, photosPerGuest: 20, aiWrites: 50,
    fullResDownload: false, hideBranding: false, bookingFeeBps: 0, bookingFeePence: 0, scales: ["personal", "celebration"],
    packSize: 100, packPence: 300, sortOrder: 3, duration: "6 months", bestFor: "Weddings planned well ahead" },
  { key: "keepsake", name: "Keepsake", pricePence: 2500, daysAfter: 365, fromPublish: false, guestLimit: 500, photoLimit: 1000, photosPerGuest: 30, aiWrites: 100,
    fullResDownload: true, hideBranding: true, bookingFeeBps: 0, bookingFeePence: 0, scales: ["personal", "celebration"],
    packSize: 100, packPence: 300, sortOrder: 4, duration: "12 months", bestFor: "Weddings and milestones to keep" },
  { key: "community", name: "Community", pricePence: 0, daysAfter: 90, fromPublish: false, guestLimit: null, photoLimit: 2000, photosPerGuest: 20, aiWrites: 30,
    fullResDownload: false, hideBranding: false, bookingFeeBps: 400, bookingFeePence: 30, scales: ["community"],
    packSize: null, packPence: null, sortOrder: 5, duration: "90 days", bestFor: "Melas, tournaments, fundraisers" },
  // The festive launch (0013): free with the Season limits until 31 January
  // 2027; never sold, so not on the prices page.
  { key: "festive", name: "Festive launch", pricePence: 0, daysAfter: 90, fromPublish: false, guestLimit: 300, photoLimit: 300, photosPerGuest: 20, aiWrites: 30,
    fullResDownload: false, hideBranding: false, bookingFeeBps: 0, bookingFeePence: 0, scales: ["personal", "celebration"],
    packSize: 100, packPence: 300, sortOrder: 0, duration: "90 days", bestFor: "Every family event until 31 January 2027" },
  // Memorials (0017, Recommended): always free, never sold to.
  { key: "memorial", name: "Memorial", pricePence: 0, daysAfter: 90, fromPublish: false, guestLimit: 300, photoLimit: 300, photosPerGuest: 20, aiWrites: 30,
    fullResDownload: false, hideBranding: false, bookingFeeBps: 0, bookingFeePence: 0, scales: ["personal", "celebration"],
    packSize: 100, packPence: 300, sortOrder: 0, duration: "90 days", bestFor: "A funeral or memorial, free for every family" },
];
// When the festive launch ends (0013 public.festive_until()).
export const FESTIVE_UNTIL = Date.parse("2027-02-01T00:00:00Z");
// The plan a family page is on once published: a paid one as chosen, else
// the festive launch's while it lasts, else Pop-Up.
export function freePlanAt(key: PlanKey, scale: string, now: number, sensitive = false): PlanKey {
  if (scale === "community") return "community";
  if (key !== "popup" && key !== "festive" && key !== "memorial") return key;
  if (sensitive) return "memorial";
  return key === "festive" || now < FESTIVE_UNTIL ? "festive" : "popup";
}

// How long a plan keeps the page online, in words: "online for 14 days from
// publishing" (Free) or "online until 90 days after the event".
export function onlineWords(p: Plan): string {
  return p.fromPublish ? `online for ${p.duration} from the day you publish` : `online until ${p.duration} after the event`;
}

export function plan(key: PlanKey): Plan {
  const p = PLANS.find((x) => x.key === key);
  if (!p) throw new Error(`Unknown plan ${key}`);
  return p;
}

export function plansFor(scale: Scale): Plan[] {
  // sortOrder 0 are the plans nobody buys (festive launch, memorial).
  return PLANS.filter((p) => p.sortOrder > 0 && p.scales.includes(scale));
}

// Discounts (docs/CONCEPT.md 5g and 5h). Recommended numbers, not yet confirmed.
export const SAME_AGAIN_PERCENT = 30;
export const WELCOME_BACK_PERCENT = 20;

export type Quote = {
  plan: PlanKey;
  people: number;
  basePence: number;
  packs: number;
  packsPence: number;
  subtotalPence: number;
  discount: { kind: "fee_level" | "same_again" | "welcome_back"; percentOff: number } | null;
  totalPence: number;
};

// Packs of extra people needed on top of what the plan includes.
export function packsNeeded(p: Plan, people: number): number {
  if (p.guestLimit === null || p.packSize === null) return 0;
  return Math.max(0, Math.ceil((people - p.guestLimit) / p.packSize));
}

// The price of a plan for this many people. Only the single best discount
// applies: the owner's fee level (100, 50 or 0 percent of the normal price),
// same event again, or welcome back. Discounts never stack.
export function quote(
  planKey: PlanKey,
  people: number,
  opts: { chargePercent?: 0 | 50 | 100; sameAgain?: boolean; welcomeBack?: boolean } = {},
): Quote {
  const p = plan(planKey);
  const n = Math.max(0, Math.floor(people || 0));
  const packs = packsNeeded(p, n);
  const packsPence = packs * (p.packPence ?? 0);
  const subtotalPence = p.pricePence + packsPence;
  const options: NonNullable<Quote["discount"]>[] = [];
  const charge = opts.chargePercent ?? 100;
  if (charge < 100) options.push({ kind: "fee_level", percentOff: 100 - charge });
  if (opts.sameAgain) options.push({ kind: "same_again", percentOff: SAME_AGAIN_PERCENT });
  if (opts.welcomeBack) options.push({ kind: "welcome_back", percentOff: WELCOME_BACK_PERCENT });
  const best = options.sort((a, b) => b.percentOff - a.percentOff)[0] ?? null;
  const totalPence = best ? Math.round((subtotalPence * (100 - best.percentOff)) / 100) : subtotalPence;
  return { plan: p.key, people: n, basePence: p.pricePence, packs, packsPence, subtotalPence, discount: subtotalPence ? best : null, totalPence };
}

// in2min2's booking fee on one online order (community events), in pence.
export function bookingFee(orderPence: number, chargePercent: 0 | 50 | 100 = 100, p: Plan = plan("community")): number {
  if (orderPence <= 0) return 0;
  const full = (orderPence * p.bookingFeeBps) / 10000 + p.bookingFeePence;
  return Math.round((full * chargePercent) / 100);
}

export function formatPence(pence: number): string {
  if (pence === 0) return "Free";
  const pounds = pence / 100;
  return "£" + (Number.isInteger(pounds) ? String(pounds) : pounds.toFixed(2));
}

// ─────────────────────────────── Switches ───────────────────────────────
// Column defaults of public.feature_toggles. The type's own defaults go on top.

export const TOGGLE_DEFAULTS: Record<ToggleKey, boolean> = {
  ai_copy: true, rsvp: true, countdown: true, schedule: true, map_directions: true, photo_wall: true, auto_reminders: true,
  gift_registry: false, guestbook: false,
  tickets: false, team_entries: false, stalls: false, parking: false, live_scores: false, sponsors: false,
  menu: true, // 0003
};

// hidden: not built yet, so hosts don't see the switch and guests see nothing
// (owner, 10 Dec 2026). Delete the flag when the feature works.
export const TOGGLES: { key: ToggleKey; label: string; line: string; scales: Scale[]; later?: string; hidden?: boolean }[] = [
  { key: "rsvp", label: "Replies (RSVP)", line: "Guests say yes, no or maybe, and how many are coming", scales: ["personal", "celebration", "community"] },
  { key: "countdown", label: "Countdown", line: "Shows how many days are left", scales: ["personal", "celebration", "community"] },
  { key: "schedule", label: "Running order", line: "What happens when on the day, in time order", scales: ["personal", "celebration", "community"] },
  { key: "menu", label: "Food menu", line: "What's being served, shown with its meal in the running order", scales: ["personal", "celebration", "community"] },
  { key: "map_directions", label: "Map and directions", line: "One tap opens directions on the guest's phone", scales: ["personal", "celebration", "community"] },
  { key: "photo_wall", label: "Photo wall", line: "Guests add photos on the day; a gallery afterwards", scales: ["personal", "celebration", "community"] },
  { key: "auto_reminders", label: "Reminders", line: "A reminder to guests the day before", scales: ["personal", "celebration", "community"], hidden: true },
  { key: "gift_registry", label: "Gifts", line: "A gift list link, or a note about gifts", scales: ["personal", "celebration"], hidden: true },
  { key: "guestbook", label: "Guestbook", line: "Guests leave a message for you", scales: ["personal", "celebration"], hidden: true },
  { key: "tickets", label: "Tickets", line: "Entry tickets, paid or free, with QR passes", scales: ["community"], later: "February" },
  { key: "parking", label: "Car parking", line: "Sell parking passes online, cheaper than on the day", scales: ["community"], later: "February" },
  { key: "stalls", label: "Stalls", line: "Businesses and charities apply for a stall", scales: ["community"], later: "February" },
  { key: "sponsors", label: "Sponsors", line: "Sponsor logos on the page and the big screen", scales: ["community"], later: "February" },
  { key: "team_entries", label: "Team entries", line: "Teams apply and pay; the draw and fixtures follow", scales: ["community"], later: "March" },
  { key: "live_scores", label: "Live scores", line: "Results and tables update as games finish", scales: ["community"], later: "March" },
];

export function isBuilt(key: ToggleKey): boolean {
  return !TOGGLES.find((t) => t.key === key)?.hidden;
}

export function togglesFor(typeKey: string | null): Record<ToggleKey, boolean> {
  return { ...TOGGLE_DEFAULTS, ...(eventType(typeKey)?.toggles ?? {}) };
}

// ─────────────────────────────── The look ───────────────────────────────

export type PaletteFamily = "in2min2" | "Seasonal" | "Formal" | "Nepali and South Asian" | "Modern" | "Festival colours" | "Party" | "Sport" | "Calm" | "Premium" | "Luxe";

// Soft shading of the page background (owner, 27 Nov 2026: the premium look of
// gradients, not flat white or blue). Kept in feature_toggles.settings.wash
// (no database change). "flat" is the plain paper; the others blend the
// palette's background with a second, close colour (`bg2`, or made from the
// palette's main colour) from the top, from a corner, or from a centred glow.
export type WashShape = "flat" | "up" | "diagonal" | "glow";
export const WASHES: { key: WashShape; name: string; line: string }[] = [
  { key: "flat", name: "Flat", line: "One plain colour" },
  { key: "up", name: "Top to bottom", line: "Light at the top, settling down" },
  { key: "diagonal", name: "Diagonal", line: "From one corner to the other" },
  { key: "glow", name: "Soft glow", line: "A gentle light in the middle" },
];
export const washOf = (key: unknown): WashShape | null => WASHES.find((w) => w.key === key)?.key ?? null;

export type Palette = {
  key: string;
  tag?: Tag;
  name: string;
  family: PaletteFamily;
  bg: string; main: string; onMain: string; accent: string; onAccent: string; soft: string; ink: string; muted: string;
  dark?: boolean;      // light text on a dark page
  gradient?: string;   // a colour blend behind the card and in some borders
  bg2?: string;        // the soft second colour of the background (the "tip" of its shading)
  wash?: WashShape;    // how bg and bg2 blend by default; flat when left out
  party?: string[];    // colours for confetti, balloons, bunting and leaves
};

// Every pair used for text passes WCAG AA (4.5:1); checked by npm run test:db.
// Grouped like a high-street shop: formal first, party last.
export const PALETTES: Palette[] = [
  // in2min2's own three (owner's choice, 13 Nov 2026)
  { key: "marigold_indigo", tag: "popular", name: "Marigold & Indigo", family: "in2min2", bg: "#FFF9EF", main: "#2E2A6E", onMain: "#FFFFFF", accent: "#F4A522", onAccent: "#1C1A3A", soft: "#F7E6C4", ink: "#1C1A3A", muted: "#5C5878" },
  { key: "lali_gurans", name: "Lali Gurans", family: "in2min2", bg: "#FFF8F4", main: "#C0163D", onMain: "#FFFFFF", accent: "#F2B134", onAccent: "#15203B", soft: "#F3DCD6", ink: "#15203B", muted: "#5E5A66" },
  { key: "himalayan_dusk", name: "Himalayan Dusk", family: "in2min2", bg: "#F6F7FA", main: "#4A2545", onMain: "#FFFFFF", accent: "#F7A072", onAccent: "#4A2545", soft: "#CFE6E4", ink: "#22172A", muted: "#5D5866" },
  // Luxe (owner, 27 Nov 2026): soft two-colour backgrounds, in the muted, expensive shades of his gradient swatches. Each blends bg and bg2 (WASHES); the text pairs are checked on both ends by npm run test:db.
  { key: "pearl_taupe", tag: "new", name: "Pearl & Taupe", family: "Luxe", bg: "#D8CABD", bg2: "#F1EAE3", wash: "up", main: "#5A4434", onMain: "#FFFFFF", accent: "#9A6A1A", onAccent: "#FFFFFF", soft: "#E6DACE", ink: "#2A1F17", muted: "#5C4D42" },
  { key: "sand_gold", tag: "new", name: "Sand & Gold", family: "Luxe", bg: "#D9C4A1", bg2: "#F1E6CF", wash: "diagonal", main: "#6A4A18", onMain: "#FFFFFF", accent: "#9A6B1C", onAccent: "#FFFFFF", soft: "#E8D8B8", ink: "#2C1F0C", muted: "#5E4B2E" },
  { key: "rose_dust", tag: "new", name: "Rose Dust", family: "Luxe", bg: "#DDBDB6", bg2: "#F4E1DD", wash: "up", main: "#7A2F42", onMain: "#FFFFFF", accent: "#A85C68", onAccent: "#FFFFFF", soft: "#EACBC5", ink: "#2E1419", muted: "#68474B" },
  { key: "mint_mist", tag: "new", name: "Mint Mist", family: "Luxe", bg: "#B4D3C2", bg2: "#E4F1E9", wash: "glow", main: "#22574A", onMain: "#FFFFFF", accent: "#A87A2A", onAccent: "#1D1405", soft: "#CBE2D4", ink: "#13302A", muted: "#3F5A50" },
  { key: "silver_mist", tag: "new", name: "Silver Mist", family: "Luxe", bg: "#CACCCC", bg2: "#EEEEED", wash: "diagonal", main: "#2E3138", onMain: "#FFFFFF", accent: "#6F7682", onAccent: "#FFFFFF", soft: "#DCDDDE", ink: "#1C1E22", muted: "#4A4F58" },
  { key: "plum_velvet", tag: "new", name: "Plum Velvet", family: "Luxe", dark: true, bg: "#4A2A52", bg2: "#6A476F", wash: "up", main: "#EBC66B", onMain: "#25102F", accent: "#F2A7C3", onAccent: "#25102F", soft: "#3A1F42", ink: "#FFF4E6", muted: "#E8D4EE" },
  { key: "mocha_gold", tag: "new", name: "Mocha & Gold", family: "Luxe", dark: true, bg: "#47301D", bg2: "#6E4B2C", wash: "up", main: "#E9CB78", onMain: "#2A1A0C", accent: "#C9955A", onAccent: "#241507", soft: "#382416", ink: "#FFF3E0", muted: "#E6D3B8" },
  { key: "oxblood_gold", tag: "new", name: "Oxblood & Gold", family: "Luxe", dark: true, bg: "#6A1D26", bg2: "#8A3A36", wash: "diagonal", main: "#F1D28A", onMain: "#3E0A12", accent: "#E8B04B", onAccent: "#3D0710", soft: "#551219", ink: "#FFF3E4", muted: "#F0D3C0" },
  { key: "charcoal_silk", tag: "new", name: "Charcoal Silk", family: "Luxe", dark: true, bg: "#37342F", bg2: "#524C46", wash: "glow", main: "#D8C7A0", onMain: "#1E1B17", accent: "#B9A06A", onAccent: "#1A150C", soft: "#2A2723", ink: "#F5F1E8", muted: "#D9D2C4" },
  { key: "slate_night", tag: "new", name: "Slate Night", family: "Luxe", dark: true, bg: "#363B49", bg2: "#4A5266", wash: "diagonal", main: "#E3CB86", onMain: "#1F2230", accent: "#9AA7C4", onAccent: "#161A26", soft: "#2B2F3B", ink: "#F4F2F8", muted: "#D3D6E2" },
  // Seasonal: Christmas, New Year and Lhosar (14 Nov 2026)
  { key: "christmas", tag: "new", name: "Christmas Red & Green", family: "Seasonal", bg: "#FFF8F0", main: "#A3172B", onMain: "#FFFFFF", accent: "#1F6B45", onAccent: "#FFFFFF", soft: "#F3E1D6", ink: "#2A1215", muted: "#6A4F52",
    party: ["#A3172B", "#1F6B45", "#D4AF37", "#C8102E", "#2E8B57", "#E9DCC9"] },
  { key: "winter_night", tag: "new", name: "Winter Night", family: "Seasonal", dark: true, bg: "#0F1B2D", main: "#CFE3F7", onMain: "#0F1B2D", accent: "#E9C46A", onAccent: "#0F1B2D", soft: "#1A2B44", ink: "#F2F6FB", muted: "#A9B8CC",
    gradient: "linear-gradient(170deg, #0F1B2D 0%, #1D3557 60%, #457B9D 100%)", party: ["#CFE3F7", "#E9C46A", "#FFFFFF", "#8FB8DE", "#F4F1DE"] },
  { key: "midnight_gold", tag: "new", name: "Midnight & Gold", family: "Seasonal", dark: true, bg: "#0B0B1A", main: "#F2C14E", onMain: "#0B0B1A", accent: "#C9A0FF", onAccent: "#0B0B1A", soft: "#1B1B33", ink: "#F6F1E4", muted: "#B9B3C9",
    gradient: "linear-gradient(160deg, #0B0B1A 0%, #241A4A 60%, #4A2E7A 100%)", party: ["#F2C14E", "#C9A0FF", "#FF7AB6", "#7FDBFF", "#FFFFFF"] },
  { key: "prayer_flags", tag: "new", name: "Prayer Flags", family: "Seasonal", bg: "#FFFBF2", main: "#1F4E9A", onMain: "#FFFFFF", accent: "#F2C230", onAccent: "#1A1A1A", soft: "#EAF0FA", ink: "#161B29", muted: "#525A6B",
    gradient: "linear-gradient(90deg, #1F5FBF 0 20%, #F4F1E8 20% 40%, #C8102E 40% 60%, #1E8C45 60% 80%, #F2C230 80% 100%)", party: ["#1F5FBF", "#F4F1E8", "#C8102E", "#1E8C45", "#F2C230"] },
  // Premium pages (owner, 25 Nov 2026: plain white looks thin; some deep, some soft, like good letter paper)
  { key: "evergreen_gold", tag: "new", name: "Evergreen & Gold", family: "Premium", dark: true, bg: "#10402D", main: "#E9CB78", onMain: "#0B2A1E", accent: "#C8102E", onAccent: "#FFFFFF", soft: "#0B3123", ink: "#FFF7E4", muted: "#CFE3CF",
    party: ["#E9CB78", "#D9485F", "#FFF7E4", "#58B98A", "#F2A65A", "#C8102E"] },
  { key: "new_year_navy", tag: "new", name: "New Year Navy", family: "Premium", dark: true, bg: "#0D2260", main: "#F3C969", onMain: "#0B1A4F", accent: "#FF8A5B", onAccent: "#1A0F08", soft: "#09184A", ink: "#FFFFFF", muted: "#C7D3F4",
    party: ["#F3C969", "#FF8A5B", "#C9A0FF", "#E5484D", "#7FDBFF", "#FFFFFF"] },
  { key: "plum_gold", tag: "new", name: "Plum & Gold", family: "Premium", dark: true, bg: "#3B1D4A", main: "#EBC66B", onMain: "#25102F", accent: "#F2A7C3", onAccent: "#25102F", soft: "#2D1539", ink: "#FFF4E6", muted: "#E2CDEA",
    party: ["#EBC66B", "#F2A7C3", "#FFF4E6", "#B993F2", "#F28C6B", "#7FD1C2"] },
  { key: "sage_gold", tag: "new", name: "Sage & Gold", family: "Premium", bg: "#DFE7D6", main: "#2F5D46", onMain: "#FFFFFF", accent: "#B8893A", onAccent: "#1D1608", soft: "#CBD8C0", ink: "#1B2B22", muted: "#475A4D",
    party: ["#2F5D46", "#B8893A", "#8FB08C", "#D9C48B", "#6E8F6A", "#E8D9B0"] },
  { key: "champagne_plum", tag: "new", name: "Champagne & Plum", family: "Premium", bg: "#F1E3CB", main: "#59284A", onMain: "#FFFFFF", accent: "#B8893A", onAccent: "#1F1608", soft: "#E4D1B0", ink: "#2A1425", muted: "#66504F",
    party: ["#59284A", "#B8893A", "#C98FA8", "#8A5A74", "#D9B26A", "#F6E9D2"] },
  { key: "blush_rosegold", tag: "new", name: "Blush & Rose Gold", family: "Premium", bg: "#F5DCD8", main: "#8A3446", onMain: "#FFFFFF", accent: "#B76E79", onAccent: "#1F0B10", soft: "#EBC5C2", ink: "#2E1419", muted: "#6B4A4E",
    party: ["#8A3446", "#B76E79", "#E8A5A8", "#D4A373", "#F2C4BF", "#6B2433"] },
  { key: "dusty_blue_gold", tag: "new", name: "Dusty Blue & Gold", family: "Premium", bg: "#D6E2EE", main: "#1F3B63", onMain: "#FFFFFF", accent: "#B8973A", onAccent: "#1A1405", soft: "#BFD0E2", ink: "#131F33", muted: "#44556C",
    party: ["#1F3B63", "#B8973A", "#7FA3C7", "#D9C48B", "#4F7AAE", "#EEF3F9"] },
  // Executive blues (owner, 30 Nov 2026: a deep-blue gradient with white serif titles and fine gold lines, like a business-press feature card). The page shades from deep navy at the top into rich blue; both ends are checked by npm run test:db.
  { key: "executive_blue", tag: "new", name: "Executive Blue", family: "Luxe", dark: true, bg: "#0F5AA8", bg2: "#0A2A72", wash: "up", main: "#FFFFFF", onMain: "#0A2A72", accent: "#E6C876", onAccent: "#0A2A72", soft: "#0A3E86", ink: "#FFFFFF", muted: "#CFE1F7",
    party: ["#E6C876", "#FFFFFF", "#4FB8F0", "#9CC9F5", "#F2DFA6", "#1E90E0"] },
  { key: "executive_midnight", tag: "new", name: "Executive Midnight", family: "Luxe", dark: true, bg: "#0A1F4D", bg2: "#14337A", wash: "glow", main: "#E9CF86", onMain: "#0A1F4D", accent: "#C9A94F", onAccent: "#0A1F4D", soft: "#081840", ink: "#FFFFFF", muted: "#C9D6F0",
    party: ["#E9CF86", "#FFFFFF", "#6C8CFF", "#9CC9F5", "#C9A94F", "#2F5BD6"] },
  // Heirloom collection (owner, 30 Nov 2026): the four premium looks, each on its own colour, all with gold foil lettering and a fine gold frame. Every pair is checked by npm run test:db.
  { key: "heirloom_ivory", tag: "new", name: "Heirloom Ivory", family: "Luxe", bg: "#FAF5EA", bg2: "#EFE2C6", wash: "up", main: "#6E1B35", onMain: "#FFFFFF", accent: "#A87A22", onAccent: "#1D1405", soft: "#F0E4CB", ink: "#3B1A1F", muted: "#6B5547",
    party: ["#6E1B35", "#C8973C", "#E9C56D", "#A85C68", "#F1E7D1", "#4A0F27"] },
  { key: "ruby_foil", tag: "new", name: "Ruby & Gold", family: "Luxe", dark: true, bg: "#5E0A1A", bg2: "#8A1E36", wash: "glow", main: "#F1D28A", onMain: "#3E0A12", accent: "#E8B04B", onAccent: "#3E0A12", soft: "#4A0715", ink: "#FFF6E3", muted: "#EAD3C0",
    party: ["#F1D28A", "#E8B04B", "#FFF6E3", "#C23A56", "#8A1E36", "#FFD9A8"] },
  { key: "emerald_foil", tag: "new", name: "Emerald & Gold", family: "Luxe", dark: true, bg: "#0B4A38", bg2: "#12684F", wash: "glow", main: "#F1D28A", onMain: "#06291F", accent: "#D2A848", onAccent: "#06291F", soft: "#083A2B", ink: "#FFF8E6", muted: "#D6E6DB",
    party: ["#F1D28A", "#D2A848", "#FFF8E6", "#3DBE82", "#12684F", "#F2C4BF"] },
  { key: "royal_navy_foil", tag: "new", name: "Royal Navy & Gold", family: "Luxe", dark: true, bg: "#0E1B4D", bg2: "#22398A", wash: "glow", main: "#EFCF86", onMain: "#0A1544", accent: "#D4AE55", onAccent: "#0A1544", soft: "#0A1544", ink: "#FFFFFF", muted: "#CBD5F0",
    party: ["#EFCF86", "#D4AE55", "#FFFFFF", "#6C8CFF", "#22398A", "#9CC9F5"] },
  // Blush rose (flagship 2, 6 Dec 2026): warm blush ivory, deep burgundy script, soft gold, plum ink, as on printed rose stationery.
  { key: "blush_rose", tag: "new", name: "Blush Rose", family: "Luxe", bg: "#FFF5EF", bg2: "#F8E4DE", wash: "up", main: "#8A1F3F", onMain: "#FFFFFF", accent: "#A87A22", onAccent: "#1D1405", soft: "#F6E1DB", ink: "#4A1D2B", muted: "#7A5560",
    party: ["#8A1F3F", "#C98A94", "#E9B8BE", "#B88A3A", "#7C8F78", "#F6E1DB"] },
  // Crimson dahlia (flagship 3, 6 Dec 2026): warm cream turning golden at the foot, deep crimson script, antique gold, dark wine ink.
  { key: "crimson_dahlia", tag: "new", name: "Crimson Dahlia", family: "Luxe", bg: "#FFF9EF", bg2: "#F5E6C8", wash: "up", main: "#8E1426", onMain: "#FFFFFF", accent: "#A57823", onAccent: "#1D1405", soft: "#F6E7D2", ink: "#3D1218", muted: "#6E4A44",
    party: ["#8E1426", "#C0283F", "#D9B35F", "#A57823", "#5C0A16", "#F6E7D2"] },
  // Blue garden (flagship 4, 6 Dec 2026): cool white turning pale blue at the foot, deep cobalt script, antique gold, navy ink.
  { key: "blue_garden", tag: "new", name: "Blue Garden", family: "Luxe", bg: "#F8FAFD", bg2: "#E1EAF6", wash: "up", main: "#1B3F8F", onMain: "#FFFFFF", accent: "#A57823", onAccent: "#1D1405", soft: "#E4ECF7", ink: "#14213D", muted: "#4D5C7A",
    party: ["#1B3F8F", "#3E6BC4", "#9DB9E3", "#A57823", "#0E2257", "#E4ECF7"] },
  // Birthday blooms (flagship 5, 6 Dec 2026): warm cream, raspberry script, antique gold, deep plum ink; the garden's coral, sunflower and turquoise for party colours.
  { key: "birthday_blooms", tag: "new", name: "Birthday Blooms", family: "Luxe", bg: "#FFFAF1", bg2: "#FBE9DD", wash: "up", main: "#B0185A", onMain: "#FFFFFF", accent: "#A57823", onAccent: "#1D1405", soft: "#FBE7E3", ink: "#3A1230", muted: "#7A4B63",
    party: ["#B0185A", "#F26B4F", "#F2B632", "#2BA5C4", "#A57823", "#FBE7E3"] },
  // Marigold cascade (9 Dec 2026): warm cream turning golden at the foot, deep burnt-red script, marigold gold, dark brown ink; the garland's saffron, leaf green and rosebud red for party colours.
  { key: "marigold_cascade", tag: "new", name: "Marigold Cascade", family: "Luxe", bg: "#FFF8EA", bg2: "#F8E3B8", wash: "up", main: "#8F2A0D", onMain: "#FFFFFF", accent: "#A87A22", onAccent: "#1D1405", soft: "#FBE6C4", ink: "#3A1708", muted: "#7A5030",
    party: ["#E8890C", "#F5A524", "#8F2A0D", "#3F7A2A", "#C0283F", "#FFD15C"] },
  // Himalayan blooms (9 Dec 2026): snow white turning pale blue at the foot, rhododendron-crimson script, antique gold, deep navy ink; the five prayer-flag colours for party colours.
  { key: "himalayan_blooms", tag: "new", name: "Himalayan Blooms", family: "Luxe", bg: "#F8FAFD", bg2: "#E3ECF8", wash: "up", main: "#A3142F", onMain: "#FFFFFF", accent: "#A57823", onAccent: "#1D1405", soft: "#E6EEF8", ink: "#14224A", muted: "#4D5C7A",
    party: ["#1F5FBF", "#C8102E", "#1E8C45", "#F2C230", "#A3142F", "#E6EEF8"] },
  { key: "walnut_gold", tag: "new", name: "Walnut & Gold", family: "Luxe", bg: "#FBF6EC", bg2: "#F0E4CE", wash: "up", main: "#5A3522", onMain: "#FFFFFF", accent: "#A57823", onAccent: "#1D1405", soft: "#EFE3CD", ink: "#2B1A10", muted: "#6B5645",
    party: ["#5A3522", "#A57823", "#8C5A2E", "#C99A3E", "#2B1A10", "#EFE3CD"] },
  // Party colours (8 Dec 2026): four colourways for the bubbly, balloon and lantern borders, so a birthday suits any age: midnight (men, teens, night parties), champagne (any adult), blush (girls and women), sky (boys). Their keys still start "starlight" (the first border they were made for, since replaced).
  { key: "lilac_gold", tag: "new", name: "Lilac & Gold", family: "Luxe", bg: "#FDF9F0", bg2: "#F1EAF7", wash: "up", main: "#5A3E85", onMain: "#FFFFFF", accent: "#96671A", onAccent: "#FFFFFF", soft: "#EFE7F5", ink: "#2A1B40", muted: "#5F5275" },
  { key: "starlight_champagne", tag: "new", name: "Champagne Toast", family: "Luxe", bg: "#FFFAF0", bg2: "#F7E5C0", wash: "up", main: "#8A5A0E", onMain: "#FFFFFF", accent: "#B8892E", onAccent: "#1D1405", soft: "#F7E9CC", ink: "#2B2110", muted: "#6B5836",
    party: ["#B8892E", "#E3C77A", "#8A5A0E", "#F2A65A", "#C9506B", "#F7E9CC"] },
  { key: "starlight_blush", tag: "new", name: "Blush Toast", family: "Luxe", bg: "#FFF5F5", bg2: "#F9D9DD", wash: "up", main: "#A3254F", onMain: "#FFFFFF", accent: "#B07A55", onAccent: "#26120A", soft: "#FBE4E4", ink: "#3A1626", muted: "#7A4B58",
    party: ["#A3254F", "#E88AA0", "#D9A06B", "#F6C6CE", "#B07A55", "#F3E1D4"] },
  { key: "starlight_sky", tag: "new", name: "Sky Toast", family: "Luxe", bg: "#F5F9FF", bg2: "#D6E7FB", wash: "up", main: "#1D4E9E", onMain: "#FFFFFF", accent: "#A57823", onAccent: "#1D1405", soft: "#E1EEFC", ink: "#12264D", muted: "#4A5F85",
    party: ["#1D4E9E", "#4FA3E0", "#F2B632", "#7FD1C7", "#A57823", "#E1EEFC"] },
  { key: "starlight_midnight", tag: "new", name: "Midnight Toast", family: "Luxe", dark: true, bg: "#0B1433", bg2: "#1B2A66", wash: "up", main: "#E7C766", onMain: "#0B1433", accent: "#E7C766", onAccent: "#0B1433", soft: "#17224F", ink: "#F6F0DC", muted: "#B9C0DC",
    party: ["#E7C766", "#7FA2FF", "#FF8FB1", "#7BE0C3", "#FFFFFF", "#F2A65A"] },
  // Satin colours (8 Dec 2026): four more deep jewel colours with gold writing, each the match of a satin background.
  { key: "plum_foil", tag: "new", name: "Plum & Gold", family: "Luxe", dark: true, bg: "#4A1238", bg2: "#7B2860", wash: "glow", main: "#F1D28A", onMain: "#2A0A20", accent: "#E3B65A", onAccent: "#2A0A20", soft: "#36092A", ink: "#FFF6E8", muted: "#E6CFE0",
    party: ["#F1D28A", "#E3B65A", "#FFF6E8", "#E0709A", "#9C3C80", "#FFD9A8"] },
  { key: "jade_foil", tag: "new", name: "Jade & Gold", family: "Luxe", dark: true, bg: "#17594D", bg2: "#1D6455", wash: "glow", main: "#F1D28A", onMain: "#08302A", accent: "#D9B35A", onAccent: "#08302A", soft: "#0F463C", ink: "#FFF8E6", muted: "#D3E8E1",
    party: ["#F1D28A", "#D9B35A", "#FFF8E6", "#7FD1C0", "#E58A6B", "#FFD9A8"] },
  { key: "copper_foil", tag: "new", name: "Copper & Gold", family: "Luxe", dark: true, bg: "#7A4129", bg2: "#84492F", wash: "glow", main: "#F6DDA6", onMain: "#3A1D10", accent: "#EBC27A", onAccent: "#3A1D10", soft: "#5E3120", ink: "#FFF6EA", muted: "#EBD3C2",
    party: ["#F6DDA6", "#EBC27A", "#FFF6EA", "#E58A6B", "#B5532F", "#FFD9A8"] },
  // Peacock and Rose gold (30 Dec 2026): for the set 8 jewel frames.
  { key: "peacock_foil", tag: "new", name: "Peacock & Gold", family: "Luxe", dark: true, bg: "#0B4F52", bg2: "#0E6064", wash: "glow", main: "#F1D28A", onMain: "#062E30", accent: "#D9B35A", onAccent: "#062E30", soft: "#073A3C", ink: "#FFF8E6", muted: "#CBE6E3",
    party: ["#F1D28A", "#D9B35A", "#FFF8E6", "#3FC1B5", "#2E5DB0", "#FFD9A8"] },
  { key: "rosegold_foil", tag: "new", name: "Rose gold & Black", family: "Luxe", dark: true, bg: "#14090C", bg2: "#2A1519", wash: "glow", main: "#F0C9BC", onMain: "#2A1015", accent: "#D9A79A", onAccent: "#2A1015", soft: "#1E0F13", ink: "#FFF3EE", muted: "#E2C3BA",
    party: ["#F0C9BC", "#D9A79A", "#FFF3EE", "#E58AA5", "#8A3A50", "#F7DCCF"] },
  // Onyx & Pearl (29 Dec 2026): black velvet with champagne gold and pearl white, for the jewel frames.
  { key: "onyx_pearl", tag: "new", name: "Onyx & Pearl", family: "Luxe", dark: true, bg: "#0B0B0C", bg2: "#1B1A1A", wash: "glow", main: "#E9D5A6", onMain: "#1A1408", accent: "#D4B97A", onAccent: "#1A1408", soft: "#151414", ink: "#FBF6EA", muted: "#CFC6B2",
    party: ["#E9D5A6", "#D4B97A", "#FBF6EA", "#9A9A9A", "#3A3A3A", "#F1E4C4"] },
  { key: "cherry_foil", tag: "new", name: "Black Cherry & Gold", family: "Luxe", dark: true, bg: "#2B0F0A", bg2: "#5A2216", wash: "glow", main: "#E9C07A", onMain: "#1D0A06", accent: "#D9A85A", onAccent: "#1D0A06", soft: "#3B1710", ink: "#FFF3E2", muted: "#DDBFA9",
    party: ["#E9C07A", "#D9A85A", "#FFF3E2", "#C23A56", "#8A3A1E", "#FFD9A8"] },
  // Formal: regimental days, memorials, corporate, charities, anniversaries
  { key: "navy_gold", tag: "popular", name: "Navy & Gold", family: "Formal", bg: "#FBF8F1", main: "#14213D", onMain: "#FFFFFF", accent: "#C9A23F", onAccent: "#14213D", soft: "#ECE5D3", ink: "#14213D", muted: "#535A6B" },
  { key: "regimental", name: "Regimental Green", family: "Formal", bg: "#F7F5EE", main: "#1F3A2E", onMain: "#FFFFFF", accent: "#B8973A", onAccent: "#13261D", soft: "#E3E6D8", ink: "#13261D", muted: "#4F5B52" },
  { key: "black_gold", name: "Black & Gold", family: "Formal", dark: true, bg: "#141414", main: "#D4AF37", onMain: "#141414", accent: "#D4AF37", onAccent: "#141414", soft: "#24211A", ink: "#F3EBD3", muted: "#BDB291" },
  { key: "burgundy_gold", name: "Burgundy & Gold", family: "Formal", bg: "#FBF6F0", main: "#6B1D2F", onMain: "#FFFFFF", accent: "#C9A23F", onAccent: "#2B0D14", soft: "#EEDFD0", ink: "#2B0D14", muted: "#6A5258" },
  { key: "charcoal_silver", name: "Charcoal & Silver", family: "Formal", bg: "#F6F6F5", main: "#2E3138", onMain: "#FFFFFF", accent: "#9AA1AC", onAccent: "#15171B", soft: "#E3E4E6", ink: "#1C1E22", muted: "#555A63" },
  { key: "black_white", name: "Black & White", family: "Formal", bg: "#FFFFFF", main: "#111111", onMain: "#FFFFFF", accent: "#C9A23F", onAccent: "#111111", soft: "#EFEFEF", ink: "#111111", muted: "#555555" },
  // Nepali and South Asian
  { key: "red_gold", tag: "popular", name: "Red & Gold", family: "Nepali and South Asian", bg: "#FFF7EC", main: "#8E1B1B", onMain: "#FFFFFF", accent: "#C9A23F", onAccent: "#2B1408", soft: "#F3E3C3", ink: "#2B1408", muted: "#6A5446" },
  // A deep red card with gold letters, as on the community's favourite printed
  // wedding cards (owner, 16 Nov 2026). Our own colours, not a copy of any card.
  { key: "sindoor", tag: "new", name: "Sindoor Red & Gold", family: "Nepali and South Asian", dark: true, bg: "#7A1020", main: "#F3C969", onMain: "#4A0A12", accent: "#E8B04B", onAccent: "#3D0710", soft: "#5A0B16", ink: "#FFF3DE", muted: "#F0D3B0",
    party: ["#F3C969", "#E8B04B", "#FFF3DE", "#F28C28", "#D9485F"] },
  // Jewel tones with gold (owner, 19 Nov 2026): the page carries on in the colour of the drawn backgrounds.
  // Christmas ivory (flagship, 6 Dec 2026): warm white card, deep red script, gold, pine-green words, as on printed Christmas stationery.
  { key: "christmas_ivory", tag: "new", name: "Christmas Ivory", family: "Seasonal", bg: "#FFFCF6", main: "#A3182C", onMain: "#FFFFFF", accent: "#B8892E", onAccent: "#21160A", soft: "#F1E7D6", ink: "#1F3328", muted: "#56645A",
    party: ["#A3182C", "#B8892E", "#1F5A3A", "#E9C46A", "#FFFFFF"] },
  { key: "emerald_gold", tag: "new", name: "Emerald & Gold", family: "Nepali and South Asian", dark: true, bg: "#0E4D32", main: "#F3C969", onMain: "#0A2E1E", accent: "#E8B04B", onAccent: "#0A2E1E", soft: "#0A3A26", ink: "#FFF6E0", muted: "#D5E6C8",
    party: ["#F3C969", "#E8B04B", "#FFF6E0", "#3FB27F", "#D9485F"] },
  { key: "royal_blue_gold", tag: "new", name: "Royal Blue & Gold", family: "Nepali and South Asian", dark: true, bg: "#13297A", main: "#F3C969", onMain: "#0B1A4F", accent: "#E8B04B", onAccent: "#0B1A4F", soft: "#0D1F5E", ink: "#FFF6E0", muted: "#CBD5F5",
    party: ["#F3C969", "#E8B04B", "#FFF6E0", "#6C8CFF", "#D9485F"] },
  { key: "rani_gold", tag: "new", name: "Rani Pink & Gold", family: "Nepali and South Asian", dark: true, bg: "#8A0F4F", main: "#F3C969", onMain: "#4A0729", accent: "#E8B04B", onAccent: "#3D0622", soft: "#6B0B3D", ink: "#FFF3E8", muted: "#F5CFE0",
    party: ["#F3C969", "#E8B04B", "#FFF3E8", "#FF7AB6", "#7A5CFF"] },
  { key: "indigo_gold", tag: "new", name: "Indigo & Gold", family: "Nepali and South Asian", dark: true, bg: "#261A6B", main: "#F3C969", onMain: "#170F45", accent: "#E8B04B", onAccent: "#170F45", soft: "#1D1454", ink: "#FFF6E0", muted: "#D4CCF5",
    party: ["#F3C969", "#E8B04B", "#FFF6E0", "#8C7CFF", "#FF7AB6"] },
  { key: "dhaka_slate", tag: "new", name: "Slate & Gold", family: "Nepali and South Asian", dark: true, bg: "#2F3866", bg2: "#434E7C", main: "#F3CB66", onMain: "#1B2250", accent: "#F0A080", onAccent: "#1B2250", soft: "#2B3362", ink: "#FFFFFF", muted: "#E0E4F5",
    party: ["#F3CB66", "#F0A080", "#FFFFFF", "#C23A56", "#3D9AA0", "#8C9AD8"] },
  { key: "dhaka", name: "Dhaka Red", family: "Nepali and South Asian", bg: "#FFF8F0", main: "#A8201A", onMain: "#FFFFFF", accent: "#E39B2D", onAccent: "#1B1B1B", soft: "#F2E3CF", ink: "#1B1B1B", muted: "#5E534A",
    party: ["#A8201A", "#1B1B1B", "#E39B2D", "#F2E3CF", "#7A5C2E"] },
  { key: "saffron", name: "Saffron & Maroon", family: "Nepali and South Asian", bg: "#FFF7EA", main: "#7A1F2B", onMain: "#FFFFFF", accent: "#F08A24", onAccent: "#2A0E12", soft: "#FBE3C1", ink: "#2A0E12", muted: "#6B4F44" },
  { key: "tihar_night", tag: "new", name: "Tihar Night", family: "Nepali and South Asian", dark: true, bg: "#1E1433", main: "#F4A522", onMain: "#1E1433", accent: "#F26B3A", onAccent: "#1E1433", soft: "#2D2149", ink: "#F8EEDC", muted: "#CBBCDD",
    gradient: "linear-gradient(160deg, #1E1433 0%, #3A1F5C 55%, #6B2A4A 100%)", party: ["#F4A522", "#F26B3A", "#FFD36E", "#E8E0F5", "#B993F2"] },
  // Modern
  { key: "sage_terracotta", name: "Sage & Terracotta", family: "Modern", bg: "#F7F3EC", main: "#4E6B53", onMain: "#FFFFFF", accent: "#AD5230", onAccent: "#FFFFFF", soft: "#E3E8DC", ink: "#23302A", muted: "#56615A" },
  { key: "ocean", name: "Ocean & Coral", family: "Modern", bg: "#F3F8F9", main: "#0E5A66", onMain: "#FFFFFF", accent: "#FF8366", onAccent: "#1A1F24", soft: "#D6EBEE", ink: "#10262B", muted: "#4B5F64" },
  { key: "royal_blue", name: "Royal Blue", family: "Modern", bg: "#F5F8FF", main: "#1F3B8C", onMain: "#FFFFFF", accent: "#E0B84A", onAccent: "#111A33", soft: "#DCE5FA", ink: "#111A33", muted: "#4F5A75" },
  { key: "garden_green", name: "Garden Green", family: "Modern", bg: "#F5FAF4", main: "#1F5E3A", onMain: "#FFFFFF", accent: "#E2A93B", onAccent: "#12261A", soft: "#D7ECD9", ink: "#12261A", muted: "#4E6355" },
  { key: "lavender_sage", name: "Lavender & Sage", family: "Modern", bg: "#F7F5FB", main: "#5A4A8A", onMain: "#FFFFFF", accent: "#9DB89A", onAccent: "#1F2A1E", soft: "#E6E1F3", ink: "#221B36", muted: "#5D5870" },
  // Festival colours: blends, like a festival poster
  { key: "festival_rainbow", tag: "new", name: "Festival Rainbow", family: "Festival colours", bg: "#F3ECDF", main: "#111111", onMain: "#F3ECDF", accent: "#F2B134", onAccent: "#111111", soft: "#E6DCCB", ink: "#111111", muted: "#4A443B",
    gradient: "linear-gradient(120deg, #7B3FE4 0%, #E6399B 22%, #F5A524 45%, #8BC34A 66%, #2EB5A0 83%, #4FA8F0 100%)", party: ["#7B3FE4", "#E6399B", "#F5A524", "#8BC34A", "#2EB5A0", "#4FA8F0"] },
  { key: "sunset", name: "Sunset Mela", family: "Festival colours", bg: "#FFF6EC", main: "#5B1E4D", onMain: "#FFFFFF", accent: "#F28C28", onAccent: "#2A0D22", soft: "#FBE2CC", ink: "#2A0D22", muted: "#6A4E5F",
    gradient: "linear-gradient(135deg, #5B1E4D 0%, #B2365B 35%, #F28C28 70%, #F6C445 100%)", party: ["#5B1E4D", "#B2365B", "#F28C28", "#F6C445", "#FFE7B3"] },
  { key: "holi", tag: "new", name: "Holi Colours", family: "Festival colours", bg: "#FFFDF8", main: "#2D2A7A", onMain: "#FFFFFF", accent: "#FFC93C", onAccent: "#1D1B4F", soft: "#EEF0FB", ink: "#1D1B4F", muted: "#55537A",
    gradient: "linear-gradient(120deg, #FF4FA3 0%, #FFC93C 28%, #38C172 52%, #3BA4F5 76%, #8E5CF7 100%)", party: ["#FF4FA3", "#FFC93C", "#38C172", "#3BA4F5", "#8E5CF7"] },
  { key: "aurora", tag: "new", name: "Northern Lights", family: "Festival colours", dark: true, bg: "#0C1424", main: "#6EE7C8", onMain: "#0C1424", accent: "#A78BFA", onAccent: "#0C1424", soft: "#16223A", ink: "#E8F0FA", muted: "#A3B3CA",
    gradient: "linear-gradient(150deg, #0C1424 0%, #0E5A66 45%, #3DB89A 75%, #A78BFA 100%)", party: ["#6EE7C8", "#A78BFA", "#3DB89A", "#7DD3FC", "#F0ABFC"] },
  { key: "confetti_brights", name: "Confetti Brights", family: "Festival colours", bg: "#FFFFFF", main: "#1D4ED8", onMain: "#FFFFFF", accent: "#FACC15", onAccent: "#1A1A1A", soft: "#E8F0FE", ink: "#111827", muted: "#4B5563",
    gradient: "linear-gradient(90deg, #EF4444, #F59E0B, #FACC15, #22C55E, #3B82F6, #8B5CF6)", party: ["#EF4444", "#F59E0B", "#FACC15", "#22C55E", "#3B82F6", "#8B5CF6"] },
  // Party
  { key: "citrus", name: "Citrus Pop", family: "Party", bg: "#FFFBEA", main: "#B93D0B", onMain: "#FFFFFF", accent: "#84CC16", onAccent: "#1A2E05", soft: "#FEF0C3", ink: "#1C1917", muted: "#57534E",
    party: ["#F97316", "#84CC16", "#FACC15", "#14B8A6", "#B93D0B"] },
  { key: "pastel_party", name: "Pastel Party", family: "Party", bg: "#FFF7FB", main: "#A63D74", onMain: "#FFFFFF", accent: "#6EC6CA", onAccent: "#1F2E33", soft: "#FBE0EC", ink: "#2E1A27", muted: "#6B5563",
    party: ["#F9A8D4", "#6EC6CA", "#FDE68A", "#C4B5FD", "#A7F3D0"] },
  // Sport
  { key: "pitch_green", name: "Pitch Green", family: "Sport", bg: "#F3F7F2", main: "#0F3D2B", onMain: "#FFFFFF", accent: "#F2C230", onAccent: "#0B1F16", soft: "#DCEADF", ink: "#0B1F16", muted: "#4B5E53" },
  { key: "team_red", name: "Team Red & Black", family: "Sport", bg: "#F7F7F7", main: "#B91C1C", onMain: "#FFFFFF", accent: "#111111", onAccent: "#FFFFFF", soft: "#E7E7E7", ink: "#111111", muted: "#4B4B4B" },
  { key: "stadium_night", name: "Stadium Night", family: "Sport", dark: true, bg: "#0B132B", main: "#FACC15", onMain: "#0B132B", accent: "#38BDF8", onAccent: "#0B132B", soft: "#1C2541", ink: "#F1F5F9", muted: "#A9B4C8",
    gradient: "linear-gradient(160deg, #0B132B 0%, #1C2541 60%, #3A506B 100%)" },
  // Calm: memorials and quiet occasions
  { key: "calm", name: "Calm Grey", family: "Calm", bg: "#F4F3F1", main: "#4A4E57", onMain: "#FFFFFF", accent: "#A8A39A", onAccent: "#1F2126", soft: "#E4E1DC", ink: "#2A2C31", muted: "#5C5F66" },
  { key: "lily", name: "Lily White & Sage", family: "Calm", bg: "#FFFFFF", main: "#47604F", onMain: "#FFFFFF", accent: "#B9C7B5", onAccent: "#1D2A21", soft: "#EEF2EC", ink: "#1D2A21", muted: "#56645A" },
];

export const PALETTE_FAMILIES: PaletteFamily[] = ["in2min2", "Luxe", "Seasonal", "Formal", "Nepali and South Asian", "Modern", "Festival colours", "Party", "Sport", "Calm", "Premium"];

function luminance(hex: string): number {
  const n = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function mixHex(a: string, b: string, t: number): string {
  const n = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [n(a), n(b)];
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("").toUpperCase();
}

// The second colour of a shaded background. A palette's own `bg2` when it has
// one; otherwise its background nudged towards its main colour, only as far as
// the text still reads (4.5:1) on it, so shading can never spoil readability.
export function washTip(p: Palette): string {
  if (p.bg2) return p.bg2;
  for (let t = 0.14; t > 0.01; t -= 0.02) {
    const tip = mixHex(p.bg, p.main, t);
    if (contrast(p.ink, tip) >= 4.5 && contrast(p.muted, tip) >= 4.5) return tip;
  }
  return p.bg;
}

// The CSS background for a shape, or null for plain paper.
export function washCss(p: Palette, shape: WashShape | null | undefined): string | null {
  const s = shape ?? p.wash ?? "flat";
  if (s === "flat") return null;
  const tip = washTip(p);
  if (s === "up") return `linear-gradient(180deg, ${tip} 0%, ${p.bg} 100%)`;
  if (s === "diagonal") return `linear-gradient(to bottom right, ${tip} 0%, ${p.bg} 100%)`;
  return `radial-gradient(ellipse 110% 75% at 50% 30%, ${tip} 0%, ${p.bg} 100%)`;
}

// Colours for confetti, balloons and bunting: the palette's own, or a set
// made from its main colours.
export function partyColours(p: Palette): string[] {
  return p.party ?? [p.main, p.accent, p.soft === p.bg ? p.muted : p.muted, p.ink === p.main ? p.accent : p.ink, p.accent];
}

// The host's own colour: build a full palette round it, picking white or dark
// text automatically so everything stays readable.
export function paletteFor(key: string, customColor?: string): Palette {
  const found = PALETTES.find((p) => p.key === key);
  if (found) return found;
  const main = customColor && /^#[0-9A-Fa-f]{6}$/.test(customColor) ? customColor : PALETTES[0].main;
  const ink = "#1C1A1F";
  const onMain = contrast("#FFFFFF", main) >= contrast(ink, main) ? "#FFFFFF" : ink;
  return { key: "custom", name: "Your own colour", family: "Modern", bg: "#FFFFFF", main, onMain, accent: main, onAccent: onMain,
    soft: "#F1F0EE", ink, muted: "#5B5962" };
}

export const TEMPLATES: { key: Template; name: string; line: string }[] = [
  { key: "classic", name: "Classic", line: "Centred and traditional" },
  { key: "modern", name: "Modern", line: "Left-aligned, a bold colour band" },
  { key: "festive", name: "Festive", line: "Centred, with a bright label" },
  { key: "sport", name: "Poster", line: "Big capitals, left-aligned" },
];

// Fonts for every script the AI writes in, in each text style. A browser uses
// the first font in the list that has the letter, so Nepali, Hindi, Punjabi,
// Gujarati, Bengali and Tamil each get a matching font, and only the fonts an
// event actually uses are downloaded. Font variables: components/event/fonts.ts.
const SCRIPTS_SANS = "var(--f-noto-sans-deva), var(--f-noto-sans-guru), var(--f-noto-sans-gujr), var(--f-noto-sans-beng), var(--f-noto-sans-taml)";
const SCRIPTS_SERIF = "var(--f-noto-serif-deva), var(--f-noto-serif-guru), var(--f-noto-serif-gujr), var(--f-noto-serif-beng), var(--f-noto-serif-taml)";
const SCRIPTS_TIRO = "var(--f-tiro-deva), var(--f-tiro-guru), var(--f-noto-serif-gujr), var(--f-tiro-beng), var(--f-tiro-taml)";
const SCRIPTS_MUKTA = "var(--f-mukta), var(--f-mukta-guru), var(--f-mukta-gujr), var(--f-hind-beng), var(--f-mukta-taml)";
const SCRIPTS_BALOO = "var(--f-baloo), var(--f-baloo-guru), var(--f-baloo-gujr), var(--f-baloo-beng), var(--f-baloo-taml)";

export type TextStyleDef = { key: TextStyle; name: string; feel: string; display: string; body: string };

export const TEXT_STYLES: TextStyleDef[] = [
  { key: "classic", name: "Classic", feel: "Traditional serif, for anything",
    display: `var(--f-playfair), ${SCRIPTS_TIRO}, Georgia, serif`, body: `var(--f-inter), ${SCRIPTS_SANS}, system-ui, sans-serif` },
  { key: "formal", name: "Formal", feel: "Engraved capitals: regimental, memorial, corporate",
    display: `var(--f-cinzel), ${SCRIPTS_TIRO}, Georgia, serif`, body: `var(--f-lora), ${SCRIPTS_SERIF}, Georgia, serif` },
  // Executive (owner, 30 Nov 2026): a confident bold serif in sentence case, like a business-press feature; corporate events start here.
  { key: "executive", name: "Executive", feel: "Confident bold serif: dinners, awards, launches",
    display: `var(--f-playfair), ${SCRIPTS_TIRO}, Georgia, serif`, body: `var(--f-lora), ${SCRIPTS_SERIF}, Georgia, serif` },
  { key: "elegant", name: "Elegant", feel: "Light italic serif",
    display: `var(--f-cormorant), ${SCRIPTS_SERIF}, Georgia, serif`, body: `var(--f-cormorant), ${SCRIPTS_SERIF}, Georgia, serif` },
  { key: "calligraphy", name: "Calligraphy", feel: "Flowing script for weddings",
    display: `var(--f-great-vibes), var(--f-amita), ${SCRIPTS_SERIF}, cursive`, body: `var(--f-cormorant), ${SCRIPTS_SERIF}, Georgia, serif` },
  // Brush script (flagship Blush rose, 6 Dec 2026): a confident hand-lettered script with more weight than Calligraphy, as on printed rose and floral stationery.
  { key: "brush_script", name: "Brush script", feel: "A confident hand-lettered script: weddings and birthdays",
    display: `var(--f-style-script), var(--f-amita), ${SCRIPTS_SERIF}, cursive`, body: `var(--f-cormorant), ${SCRIPTS_SERIF}, Georgia, serif` },
  // Copperplate (flagship Crimson dahlia, 6 Dec 2026): a formal engraved script with fine hairlines, as on letterpress wedding cards.
  { key: "copperplate", name: "Copperplate", feel: "A formal engraved script: weddings and grand evenings",
    display: `var(--f-pinyon), var(--f-amita), ${SCRIPTS_SERIF}, cursive`, body: `var(--f-cormorant), ${SCRIPTS_SERIF}, Georgia, serif` },
  // Garden script (flagship Blue garden, 6 Dec 2026): a light, flowing, slightly slanted script, as on garden-party wedding stationery.
  { key: "garden_script", name: "Garden script", feel: "A light flowing script: weddings, garden parties and birthdays",
    display: `var(--f-allura), var(--f-amita), ${SCRIPTS_SERIF}, cursive`, body: `var(--f-cormorant), ${SCRIPTS_SERIF}, Georgia, serif` },
  // Party script (flagship Birthday blooms, 6 Dec 2026): a lively, friendly flowing script for birthdays and celebrations.
  { key: "party_script", name: "Party script", feel: "A lively flowing script: birthdays and celebrations",
    display: `var(--f-parisienne), var(--f-amita), ${SCRIPTS_SERIF}, cursive`, body: `var(--f-cormorant), ${SCRIPTS_SERIF}, Georgia, serif` },
  // Name and script (owner, 8 Dec 2026, from a birthday card whose name is in bold serif capitals with "Birthday" in a big gold script): the title is split in two, the name small and in capitals above, the key word in script below. Works for any birthday or party title; other languages stay as typed.
  { key: "name_script", name: "Name & script", feel: "The name in capitals, then a big script word: birthdays and parties",
    display: `var(--f-great-vibes), var(--f-amita), ${SCRIPTS_SERIF}, cursive`, body: `var(--f-cormorant), ${SCRIPTS_SERIF}, Georgia, serif` },
  // Gold foil (owner, 30 Nov 2026): the luxury script in shimmering gold, always gold whatever the page's colours; the Heirloom ivory start look uses it.
  { key: "gold_foil", name: "Gold foil", feel: "Shimmering gold script: the most luxurious",   // Nepali headlines use plain Noto Serif Devanagari: Amita squashed the र् mark into the ि mark in "हार्दिक" (owner, 31 Dec 2026)
    display: `var(--f-great-vibes), ${SCRIPTS_SERIF}, cursive`, body: `var(--f-cormorant), ${SCRIPTS_SERIF}, Georgia, serif` },
  { key: "heritage", name: "Heritage", feel: "Bold, beautiful Nepali and Hindi headlines",
    display: `var(--f-rozha), ${SCRIPTS_TIRO}, Georgia, serif`, body: `${SCRIPTS_MUKTA}, system-ui, sans-serif` },
  { key: "contemporary", name: "Contemporary", feel: "Soft modern serif",
    display: `var(--f-fraunces), ${SCRIPTS_SERIF}, Georgia, serif`, body: `var(--f-inter), ${SCRIPTS_SANS}, system-ui, sans-serif` },
  { key: "clean", name: "Clean", feel: "Plain and modern",
    display: `var(--f-inter), ${SCRIPTS_SANS}, system-ui, sans-serif`, body: `var(--f-inter), ${SCRIPTS_SANS}, system-ui, sans-serif` },
  { key: "bold", name: "Poster", feel: "Tall poster capitals for sport and melas",
    display: `var(--f-bebas), ${SCRIPTS_MUKTA}, Impact, sans-serif`, body: `${SCRIPTS_MUKTA}, system-ui, sans-serif` },
  { key: "playful", name: "Playful", feel: "Round and friendly, for children",
    display: `${SCRIPTS_BALOO}, system-ui, sans-serif`, body: `${SCRIPTS_BALOO}, system-ui, sans-serif` },
  { key: "handwritten", name: "Handwritten", feel: "Like a note from a friend",
    display: `var(--f-caveat), var(--f-kalam), ${SCRIPTS_SANS}, cursive`, body: `${SCRIPTS_MUKTA}, system-ui, sans-serif` },
];

export function textStyle(key: string): TextStyleDef {
  return TEXT_STYLES.find((t) => t.key === key) ?? TEXT_STYLES[0];
}

// How the main photo fits its space (events.cover_fit, 0003).
export type CoverFit = "fill" | "whole";
export const COVER_FITS: { key: CoverFit; name: string; line: string }[] = [
  { key: "fill", name: "Fill the space", line: "Best for photos of people and places. The edges may be trimmed." },
  { key: "whole", name: "Show the whole picture", line: "Best for logos, posters and photos with words on them." },
];

// Up to five photos at the top of the page (0007): how they change from one
// to the next. Gentle, never flashing; still for anyone who turns movement off.
// Owner, 15 Nov 2026: "one zoom in, fade and slide; another zoom out, fade
// and slide; and the slide one as is" (0008 renamed fade → zoomin, zoom → zoomout).
export type HeroMotion = "zoomin" | "zoomout" | "slide";
export const HERO_MOTIONS: { key: HeroMotion; name: string; line: string }[] = [
  { key: "zoomin", name: "Zoom in", line: "Each photo glides in and fades up, then slowly draws closer" },
  { key: "zoomout", name: "Zoom out", line: "Each photo glides in and fades up, then slowly draws back" },
  { key: "slide", name: "Slide", line: "Photos slide across, like a phone's gallery" },
];
// Drafts and pages saved before 0008 used the old names.
export function heroMotionOf(m: string | null | undefined): HeroMotion {
  return m === "zoomout" || m === "zoom" ? "zoomout" : m === "slide" ? "slide" : "zoomin";
}
export const MAX_SHOWCASE = 5; // the main photo plus four more

// The sky behind the photo wheel (owner, 15 Nov 2026; 0009 stores the host's
// choice in settings.photo_wall.sky). "auto" picks one from the colours.
export type Sky = "morning" | "day" | "evening" | "night" | "galaxy" | "aurora";
export const SKIES: { key: Sky | "auto"; name: string; line: string }[] = [
  { key: "auto", name: "Match my colours", line: "Picked for you from your event's colours" },
  { key: "morning", name: "Morning", line: "A fresh dawn sky, with a gentle sun rising in the corner" },
  { key: "day", name: "Day sky", line: "Clear blue sky with soft drifting clouds" },
  { key: "evening", name: "Evening", line: "A soft sunset, from rose to purple" },
  { key: "night", name: "Night", line: "Deep blue night with twinkling stars" },
  { key: "galaxy", name: "Galaxy", line: "The Milky Way in pinks, purples and blues" },
  { key: "aurora", name: "Northern lights", line: "Green and violet lights swaying over the stars" },
];
function hueOf(hex: string): number {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  if (!d) return 0;
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}
// Auto: northern lights for a winter night, a galaxy for colour blends,
// night for dark pages, an evening glow for warm colours, otherwise day.
export function skyFor(p: Palette, chosen?: string | null): Sky {
  if (chosen && chosen !== "auto" && SKIES.some((s) => s.key === chosen)) return chosen as Sky;
  if (p.key === "winter_night") return "aurora";
  if (p.dark) {
    // A warm, coloured dark card (Sindoor red) gets the evening; the others the night or the galaxy.
    const n = parseInt(p.bg.replace("#", ""), 16);
    const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const hb = hueOf(p.bg);
    if (Math.max(r, g, b) - Math.min(r, g, b) > 40 && (hb >= 330 || hb < 40)) return "evening";
    return p.gradient ? "galaxy" : "night";
  }
  if (p.gradient) return "morning";   // the bright party colours: birthdays, mostly
  const h = hueOf(p.main);
  // Warm colours get the morning sky (owner, 16 Nov 2026: "a young morning
  // sky with a tender sun rising in the corner … inspirational for birthdays").
  return h >= 330 || h < 60 ? "morning" : "day";
}

// The heart (0010) needs the database file 0010 before it can be published.
// The arch comes last (owner, 16 Nov 2026: arch "less of a priority").
export const PHOTO_STYLES: { key: PhotoStyle; name: string; line: string }[] = [
  { key: "hero", name: "Hero", line: "A wide photo across the top; inside the frame on a painted design" },
  { key: "polaroid", name: "Polaroid", line: "Tilted like a snapshot, fun for birthdays" },
  { key: "heart", name: "Heart", line: "The photo in a soft heart with a fine outline, for love and birthdays" },
  // Retired (10 Dec 2026, owner: everything on the card is centred). The database still
  // allows it; pages saved with it are drawn with the wide photo, or the arch inside a painted border.
  { key: "split", name: "Split", line: "Photo on one side, words on the other" },
  { key: "arch", name: "Arch", line: "The photo in an arch, for a child or a couple" },
  // Round (0032, 18 Dec 2026): a circle, alone or with a wreath round it (WREATHS below).
  { key: "circle", name: "Round", line: "A round photo in a fine gold ring. With no photo, your initials" },
  // The Heirloom photo shapes (0020, 1 Dec 2026).
  { key: "oval", name: "Oval, gold ring", line: "An oval photo in a double gold ring, like a framed portrait" },
  { key: "fade", name: "Fade", line: "The photo fills the top and melts softly into the page" },
  { key: "curve", name: "Curve", line: "A wide photo with a gently curved edge and a fine gold line" },
  { key: "scatter", name: "Scattered", line: "Your best photo with a few more tossed around it, like prints on a table" },
];
// A painted border also keeps every photo inside its frame (9 Dec 2026). The wide photo is drawn inside it (20 Dec 2026);
// Fade and Curve only work edge to edge, so they become the arch there.
export const EDGE_PHOTO_STYLES: string[] = ["fade", "curve"];
export const centredShape = (k: PhotoStyle, border: string): PhotoStyle =>
  isStationery(border) ? (k === "split" || EDGE_PHOTO_STYLES.includes(k) ? "arch" : k) : k === "split" ? "hero" : k;
export const PHOTO_CHOICES = PHOTO_STYLES.filter((p) => p.key !== "split");

// Borders and decorations, drawn in code (components/event/borders.tsx) so
// in2min2 owns them outright and they take the event's colours.
export type BorderKey =
  | "none" | "fine_line" | "ornate" | "art_deco" | "laurel" | "floral" | "vines" | "marigold" | "dhaka" | "mandala"
  | "balloons" | "confetti" | "bunting" | "stars" | "sunburst" | "rainbow" | "stripes" | "pitch"
  | "snowflakes" | "fireworks" | "prayer_flags" | "royal" | "khukuri"
  | "red_roses" | "watercolour_roses" | "gold_crown" | "golden_leaves"
  | "christmas_greenery" | "golden_roses" | "ornate_flowers" | "wedding_lines" | "imperial_gold"
  | "boho_pampas" | "olive_arches" | "tropical_orchids" | "pressed_flowers" | "lemon_tiles" | "panche_baja" | "banana_garden"
  | "jharokha_arch" | "star_court" | "celtic_knot" | "gilded_deco" | "gilded_scrolls"
  | "celestial_night" | "disco_lights" | "fun_run" | "garden_lanterns" | "harvest_home" | "misty_hills" | "jungle_friends" | "under_the_sea" | "space_rocket"
  | "dino_jungle" | "unicorn_rainbow" | "explorer_map" | "awards_night" | "snow_village" | "holi_colours" | "cranes_peonies" | "cricket_green" | "doves_candles" | "hanukkah_lights" | "skyline_fireworks" | "sparklers" | "disco_confetti" | "lantern_sky"
  | "executive" | "gold_flower_frame" | "watercolour_frame" | "golden_lotus" | "golden_poinsettia" | "christmas_bow" | "gold_filigree" | "blush_rose" | "crimson_dahlia" | "blue_garden" | "birthday_blooms" | "bubbly_blooms" | "bubbly_roses" | "gold_balloons" | "lantern_gifts" | "marigold_cascade" | "marigold_toran" | "himalayan_blooms" | "woven_dhaka" | "dhaka_weave" | "dhaka_frame" | "dhaka_ribbons" | "peacock_window" | "christmas_lights" | "winter_watercolour" | "champagne_fireworks" | "colour_fireworks" | "teddy_party" | "tihar_lamps" | "eid_lanterns" | "mithila_peacocks" | "white_lilies" | "lily_arch" | "white_lotus" | "diwali_diyas" | "peacock_diyas" | "eid_mosaic" | "eid_jali" | "eid_jasmine" | "mithila_band" | "helping_hands" | "deco_fans" | "deco_arches" | "baby_elephants" | "moon_blossoms" | "lovebirds" | "rocking_horses" | "cloud_teddies" | "phulkari" | "lotus_flags" | "dashain_toran" | "rose_arch" | "laurel_scroll" | "football_premium" | "house_toran" | "plum_lanterns" | "mithila_pond" | "newari_arch" | "sayapatri" | "teej_bangles" | "engagement_rings" | "baby_moon" | "birthday_cake" | "spring_garden" | "bougainvillea" | "frangipani" | "tamang_lhosar" | "tamu_lhosar" | "gurung_lhosar" | "gurung_flags" | "carved_window" | "christmas_presents" | "christmas_candles" | "garden_blooms" | "winter_poinsettia" | "lali_gurans" | "gold_line_blooms" | "night_fireworks" | "gold_branches"
  | "football_ribbons" | "stadium_lights"
  | "dahlia_relief" | "dahlia_relief_corners" | "dahlia_relief_crown" | `frame_${FrameId}`;

// Flagship designs (owner, 6 Dec 2026): printed-stationery quality. With one of these
// borders the words take the stationery layout: script title with its last word in spaced
// capitals ("Christmas" / "PARTY"), a small "and" between two names, and the centred date
// block "SATURDAY | 12 | DECEMBER 2026" (components/event/event-view.tsx `stationery`).
export const STATIONERY_BORDERS: BorderKey[] = [...FRAME_KEYS, "dino_jungle", "unicorn_rainbow", "explorer_map", "awards_night", "snow_village", "holi_colours", "cranes_peonies", "cricket_green", "doves_candles", "hanukkah_lights", "skyline_fireworks", "sparklers", "disco_confetti", "lantern_sky", "jharokha_arch", "star_court", "celtic_knot", "gilded_deco", "gilded_scrolls", "celestial_night", "disco_lights", "fun_run", "garden_lanterns", "harvest_home", "misty_hills", "jungle_friends", "under_the_sea", "space_rocket", "panche_baja", "banana_garden", "boho_pampas", "olive_arches", "tropical_orchids", "pressed_flowers", "lemon_tiles", "dhaka_weave", "football_premium", "gold_filigree", "christmas_bow", "blush_rose", "crimson_dahlia", "blue_garden", "birthday_blooms", "bubbly_blooms", "bubbly_roses", "gold_balloons", "lantern_gifts", "marigold_cascade", "marigold_toran", "himalayan_blooms", "woven_dhaka", "carved_window", "dhaka_frame", "dhaka_ribbons", "peacock_window", "christmas_lights", "winter_watercolour", "champagne_fireworks", "colour_fireworks", "teddy_party", "tihar_lamps", "eid_lanterns", "mithila_peacocks", "white_lilies", "baby_moon", "birthday_cake", "spring_garden", "bougainvillea", "frangipani", "tamang_lhosar", "tamu_lhosar", "gurung_lhosar", "gurung_flags", "lily_arch", "white_lotus", "diwali_diyas", "peacock_diyas", "eid_mosaic", "eid_jali", "eid_jasmine", "mithila_band", "helping_hands", "deco_fans", "deco_arches", "baby_elephants", "moon_blossoms", "lovebirds", "rocking_horses", "cloud_teddies", "phulkari", "lotus_flags", "dashain_toran", "rose_arch", "laurel_scroll", "house_toran", "plum_lanterns", "mithila_pond", "newari_arch", "sayapatri", "teej_bangles", "engagement_rings", "dahlia_relief", "dahlia_relief_corners", "dahlia_relief_crown"];
// Painted borders whose art has a pale wash painted into it (it shows as a box on a dark colour), and two retired
// ones: light colour sets and light backgrounds only, so the words always read. All the others go on dark as well
// (every one checked on deep red, emerald and navy, 20 Dec 2026).
export const LIGHT_ONLY_BORDERS: BorderKey[] = [...FRAME_IDS.filter((id) => (FRAME_SETS[id] as FrameSet).lightOnly).map((id) => `frame_${id}` as BorderKey), "dahlia_relief", "dahlia_relief_corners", "dahlia_relief_crown", "birthday_cake", "spring_garden", "teddy_party", "woven_dhaka", "carved_window"];
export const lightOnly = (border: string) => (LIGHT_ONLY_BORDERS as string[]).includes(border);
// Drawn for deep colours (Dhaka ribbons, 16 Dec 2026): only dark colour sets go with it.
export const DARK_ONLY_BORDERS: BorderKey[] = ["football_premium", "dhaka_ribbons", "christmas_lights", "champagne_fireworks", "colour_fireworks", "skyline_fireworks", "sparklers", ...FRAME_IDS.filter((id) => (FRAME_SETS[id] as FrameSet).darkOnly).map((id) => `frame_${id}` as BorderKey)];
export const darkOnly = (border: string) => (DARK_ONLY_BORDERS as string[]).includes(border);
export const isStationery = (border: string) => (STATIONERY_BORDERS as string[]).includes(border);

// What the border pickers list: retired borders only show on a page that is already wearing one.
export const pickableBorders = (current?: string) => BORDERS.filter((b) => !isRetired(b.key) || b.key === current);
export const BORDERS: { key: BorderKey; name: string; line: string; tag?: Tag; premium?: boolean }[] = [
  { key: "none", name: "Plain", line: "No border: let the words speak" },
  { key: "fine_line", name: "Fine lines", line: "A thin double frame: formal and quiet" },
  { key: "ornate", tag: "popular", name: "Ornate scrolls", line: "Curled corners, like an engraved card" },
  { key: "gold_flower_frame", tag: "new", premium: true, name: "Gold flower frame", line: "A double gold frame, gold line-art flowers and a fine damask edge: the most luxurious" },
  { key: "watercolour_frame", tag: "new", premium: true, name: "Watercolour garden frame", line: "Soft painted roses and fine gold lines, in gentle colours: weddings, anniversaries and birthdays; best on light colours" },
  { key: "golden_lotus", tag: "new", premium: true, name: "Golden lotus", line: "Rich gold and red lotus corners with a double gold line: weddings, engagements, anniversaries and big days" },
  { key: "gold_filigree", tag: "new", premium: true, name: "Hibiscus and gold filigree", line: "Red hibiscus, cream jasmine and gold scrollwork in the corners, with a fine gold frame: pujas, naming and family ceremonies, Pasni and Bratabandha; best on cream" },
  // Paper-relief dahlias (24 Dec 2026, Suites): sculpted-paper dahlias and anemones with gold-veined leaves and pearls, one picture laid out three ways.
  { key: "dahlia_relief", tag: "new", premium: true, name: "Dahlia relief", line: "Sculpted-paper burgundy dahlias, white anemones and gold-veined leaves in two opposite corners: weddings, engagements and anniversaries; light colours only" },
  { key: "dahlia_relief_corners", tag: "new", premium: true, name: "Dahlia relief · four corners", line: "The same paper dahlias, mirrored into all four corners for a balanced, symmetrical card; light colours only" },
  { key: "dahlia_relief_crown", tag: "new", premium: true, name: "Dahlia relief · crown", line: "The same paper dahlias as a crown across the top and a small spray at the foot, centred over the words; light colours only" },
  ...FRAME_IDS.map((id) => ({ key: `frame_${id}` as BorderKey, tag: "new" as const, premium: true, name: FRAME_SETS[id].name, line: FRAME_SETS[id].line + ": " + ((FRAME_SETS[id] as FrameSet).desc ?? "a garland across the top, vines down both sides and a wreath at the foot") })),
  { key: "blush_rose", tag: "new", premium: true, name: "Blush rose", line: "Blush and dusty-rose garden roses, a plum dahlia and fine gold line leaves, with a thin gold frame: weddings, engagements, anniversaries and birthdays; best on ivory" },
  { key: "crimson_dahlia", tag: "new", premium: true, name: "Crimson dahlia", line: "Deep crimson dahlias, gilded leaves, gold ferns and red berries in two opposite corners, with a fine gold frame: weddings, engagements, anniversaries and birthdays; best on cream" },
  { key: "blue_garden", tag: "new", premium: true, name: "Blue garden", line: "Deep blue hydrangeas, delphinium, white anemones, eucalyptus and gold leaves in a garland across the top and another along the bottom, with a fine gold frame: weddings, engagements, anniversaries and birthdays; best on cool white" },
  { key: "birthday_blooms", tag: "new", premium: true, name: "Birthday blooms", line: "Sunflowers, zinnias, dahlias and ranunculus in bold colours with gold ribbons, stars and leaves, in two opposite corners, with a fine gold frame: birthdays and parties; best on cream" },
  { key: "tihar_lamps", tag: "new", premium: true, name: "Tihar lamps", line: "Marigold garlands, two peacocks, lotus flowers and fish, a fine leaf vine down each side and a row of lit diyas: Tihar, Diwali, Deusi Bhailo and family ceremonies; on cream or deep colours" },
  { key: "eid_lanterns", tag: "new", premium: true, name: "Eid lanterns", line: "A teal, maroon and gold arch with a crescent moon, hanging lit lanterns and jasmine: Eid and Ramadan gatherings; on cream or deep colours" },
  { key: "mithila_peacocks", tag: "new", premium: true, name: "Mithila peacocks", line: "Folk art in the Mithila style: two peacocks on a carved arch, marigolds, lali gurans and bamboo, a lotus pond and snow peaks: weddings, ceremonies and cultural evenings; shows on light colours" },
  { key: "lily_arch", tag: "new", premium: true, name: "Lily arch", line: "An arch of white lilies and buds over a fine grey frame: memorials and remembrance; shows on light colours" },
  { key: "white_lotus", tag: "new", premium: true, name: "White lotus", line: "White lotus flowers, buds and leaves on a fine vine all round: memorials and remembrance; shows on light colours" },
  // From the owner's Nano Banana pictures (17 Dec 2026): scripts/art/picture-frames.mjs.
  { key: "diwali_diyas", tag: "new", premium: true, name: "Diyas and marigolds", line: "Marigold garlands across the top and down the sides, and a row of lit diyas: Diwali and Tihar; on light or deep colours" },
  { key: "peacock_diyas", tag: "new", premium: true, name: "Peacocks and diyas", line: "Two peacocks among lotus and marigolds above, lit diyas and fish below, open at the sides: Diwali and Tihar; on light or deep colours" },
  { key: "eid_mosaic", tag: "new", premium: true, name: "Eid mosaic", line: "A full arch of teal mosaic and gold lattice with a crescent moon, lit lanterns and jasmine: Eid and Ramadan; on light or deep colours" },
  { key: "eid_jali", tag: "new", premium: true, name: "Eid jali arch", line: "A green arch in a fine gold lattice, with a crescent moon and lit lanterns on chains: Eid and Ramadan; on light or deep colours" },
  { key: "eid_jasmine", tag: "new", premium: true, name: "Jasmine arch", line: "A navy and gold arch wrapped in white jasmine, with hanging lit lanterns: Eid, Nikah and Walima; on light or deep colours" },
  { key: "mithila_band", tag: "new", premium: true, name: "Mithila band", line: "A full Mithila folk-art border: peacocks, fish, lotus and lit diyas in a painted band all round: weddings and ceremonies; on light or deep colours" },
  { key: "helping_hands", tag: "new", premium: true, name: "Helping hands", line: "A handshake engraved in fine lines, with olive branches above and below: charity, appeals and community; shows on light colours" },
  { key: "deco_fans", tag: "new", premium: true, name: "Deco fans", line: "Art Deco gold fans and steps on a fine double frame: dinners, awards and anniversaries; on light or deep colours" },
  { key: "deco_arches", tag: "new", premium: true, name: "Deco arches", line: "Deep green quarter-circles and gold arches on a fine frame: galas, launches and anniversaries; shows on light colours" },
  { key: "baby_elephants", tag: "new", premium: true, name: "Baby elephants", line: "Little watercolour elephants among lotus leaves, birds and flowers: naming ceremonies, Pasni and first birthdays; on light or deep colours" },
  { key: "moon_blossoms", tag: "new", premium: true, name: "Moon and blossoms", line: "A crescent moon and clouds over a trail of soft blossoms and stars: naming ceremonies, Pasni and first birthdays; lovely on a night-blue page too" },
  // Second batch from the owner's pictures (17 Dec 2026, traditional/): scripts/art/picture-frames.mjs.
  { key: "engagement_rings", tag: "new", premium: true, name: "Rings and roses", line: "Two gold rings with a pink ribbon below, garden roses, eucalyptus and little hearts above, in a fine rose-gold frame: engagements, weddings and anniversaries; on light or deep colours" },
  { key: "lovebirds", tag: "new", premium: true, name: "Lovebirds", line: "Two gold lovebirds on an olive branch, little hanging hearts and a fine gold vine all round: anniversaries, weddings and engagements; on light or deep colours" },
  { key: "rose_arch", tag: "new", premium: true, name: "Rose arch", line: "Soft pink and cream roses with trailing eucalyptus over a fine frame: engagements, weddings and birthdays; shows on light colours" },
  { key: "rocking_horses", tag: "new", premium: true, name: "Rocking horses", line: "Pastel clouds, balloons and stars with two wooden rocking horses: baby showers, naming days and first birthdays; shows on light colours" },
  { key: "cloud_teddies", tag: "new", premium: true, name: "Cloud teddies", line: "Pastel clouds, balloons and stars with two teddy bears: baby showers, naming days and first birthdays; shows on light colours" },
  { key: "phulkari", tag: "new", premium: true, name: "Phulkari", line: "Bright Punjabi phulkari embroidery with golden wheat at top and bottom: Vaisakhi, weddings and cultural evenings; on light or deep colours" },
  { key: "lotus_flags", tag: "new", premium: true, name: "Lotus and prayer flags", line: "White and pink lotus on a fine vine, prayer flags across the top and lit butter lamps below: Buddha Jayanti and blessings; on light or deep colours" },
  { key: "dashain_toran", tag: "new", premium: true, name: "Dashain toran", line: "A carved red toran hung with marigolds, jamara and lit brass lamps beneath the hills: Dashain and family blessings; on light or deep colours" },
  { key: "sayapatri", tag: "new", premium: true, name: "Sayapatri garland", line: "Sayapatri (marigolds) and red blooms all round, with snow peaks at the foot: Tihar, Dashain and Nepali celebrations; on light or deep colours" },
  { key: "teej_bangles", tag: "new", premium: true, name: "Teej bangles", line: "Red and green bangles, red flowers, marigold strings and little bells: Teej and women's celebrations; on light or deep colours" },
  // Art set 2 (20 Dec 2026): the owner's Nano Banana pictures, on light or deep colours.
  { key: "boho_pampas", tag: "new", premium: true, name: "Pampas and roses", line: "Pampas grass, dried palm and terracotta roses in an open arch, with two lit lanterns: weddings and engagements; on light or deep colours" },
  { key: "olive_arches", tag: "new", premium: true, name: "Olive arches", line: "Two fine gold arches that cross, with slim olive branches and lots of space: weddings, engagements and work dinners; on light or deep colours" },
  { key: "tropical_orchids", tag: "new", premium: true, name: "Tropical orchids", line: "Deep teal leaves, white orchids and coral hibiscus in the corners, with lit lanterns: weddings and parties; on light or deep colours" },
  { key: "pressed_flowers", tag: "new", premium: true, name: "Pressed flowers", line: "Pressed summer stems held with little strips of gold tape: anniversaries and reunions; on light or deep colours" },
  { key: "panche_baja", tag: "new", premium: true, name: "Panche baja", line: "Nepali wedding band: two narsingha horns, drums and water pots, banana plants, young peepal and banyan up the sides" },
  { key: "banana_garden", tag: "new", premium: true, name: "Banana garden", line: "Banana plants, marigold and jasmine garlands, lotus and lit lamps, with roses over the arch" },
  { key: "lemon_tiles", tag: "new", premium: true, name: "Lemons and tiles", line: "Lemon branches above and painted blue and yellow tiles below, with two lit lanterns: summer parties and weddings; on light or deep colours" },
  { key: "celestial_night", tag: "new", premium: true, name: "Moon and stars", line: "Night clouds edged in gold with moon phases, constellations and two lit lanterns: New Year and evening parties; on light or deep colours" },
  { key: "disco_lights", tag: "new", premium: true, name: "Disco lights", line: "Glitter balls over seventies waves in orange and plum, with two lit candles: 30th to 60th birthdays and dance nights; on light or deep colours" },
  { key: "fun_run", tag: "new", premium: true, name: "Fun run", line: "Bunting, balloons and a path across green hills: charity events, sports days and fun days; on light or deep colours" },
  { key: "garden_lanterns", tag: "new", premium: true, name: "Lantern garden", line: "Paper lanterns in a leafy arbour above pots of herbs and lit candles: get-togethers and summer evenings; on light or deep colours" },
  { key: "harvest_home", tag: "new", premium: true, name: "Harvest", line: "Wheat, apples, pumpkins and autumn leaves with two lit lanterns: harvest suppers, melas and community days; on light or deep colours" },
  { key: "misty_hills", tag: "new", premium: true, name: "Misty hills", line: "Quiet hills, soft clouds, birds and willow in a fine frame with two lit lanterns: memorials and remembrance, without flowers" },
  { key: "jungle_friends", tag: "new", premium: true, name: "Jungle friends", line: "A baby elephant, lion and giraffe among jungle leaves: children's birthdays; on light or deep colours" },
  { key: "under_the_sea", tag: "new", premium: true, name: "Under the sea", line: "A turtle, fish, coral and sea grasses: children's birthdays and pool parties; on light or deep colours" },
  { key: "space_rocket", tag: "new", premium: true, name: "Space rocket", line: "A rocket, planets and stars in a swirl of night sky: children's birthdays; on light or deep colours" },
  { key: "dino_jungle", tag: "new", premium: true, name: "Dinosaur jungle", line: "Friendly dinosaurs under palms and a smoking volcano: children's birthdays; on light or deep colours" },
  { key: "unicorn_rainbow", tag: "new", premium: true, name: "Unicorns and rainbow", line: "A rainbow over two unicorns and bright flowers: children's birthdays; on light or deep colours" },
  { key: "explorer_map", tag: "new", premium: true, name: "Explorer's map", line: "A compass, rolled maps, ropes and a sailing ship: adventure parties, retirements and send-offs; on light or deep colours" },
  { key: "awards_night", tag: "new", premium: true, name: "Awards night", line: "Red velvet curtains, spotlights and gold art deco corners: awards, dinners and shows; on light or deep colours" },
  { key: "snow_village", tag: "new", premium: true, name: "Snowy village", line: "Pine and holly over a snowy village with a lit tree: Christmas parties; on light or deep colours" },
  { key: "holi_colours", tag: "new", premium: true, name: "Holi colours", line: "Bursts of colour, marigold garlands, bells and bowls of powder: Holi; on light or deep colours" },
  { key: "cranes_peonies", tag: "new", premium: true, name: "Cranes and peonies", line: "Two cranes, peonies and red lanterns in a gold lattice: weddings, anniversaries and Lunar New Year; on light or deep colours" },
  { key: "cricket_green", tag: "new", premium: true, name: "Cricket green", line: "Bats, ball and stumps in laurel over a village cricket ground: matches and club days; on light or deep colours" },
  { key: "doves_candles", tag: "new", premium: true, name: "Doves and candles", line: "Two doves with olive branches over lilies and lit candles: blessings, christenings and church ceremonies; on light or deep colours" },
  { key: "hanukkah_lights", tag: "new", premium: true, name: "Hanukkah lights", line: "A lit menorah, olive branches, stars and dreidels: Hanukkah; on light or deep colours" },
  { key: "skyline_fireworks", tag: "new", premium: true, name: "Skyline fireworks", line: "Gold fireworks over a night skyline and a bridge: New Year; for deep colours" },
  { key: "sparklers", tag: "new", premium: true, name: "Sparklers", line: "Crossed sparklers and trails of gold stars in the four corners: New Year and parties; for deep colours" },
  { key: "disco_confetti", tag: "new", premium: true, name: "Disco ball and confetti", line: "A gold mirror ball, streamers, confetti and balloons: New Year, parties and dance nights; on light or deep colours" },
  { key: "lantern_sky", tag: "new", premium: true, name: "Lantern sky", line: "Lit red lanterns under gold fireworks, with plum blossom below: Lunar New Year and celebration dinners; on light or deep colours" },
  { key: "jharokha_arch", tag: "new", premium: true, name: "Jharokha arch", line: "A carved window arch with star lattice above and a row of little niches below, drawn by in2min2 in metallic lines: weddings and ceremonies; on light or deep colours" },
  { key: "star_court", tag: "new", premium: true, name: "Star court", line: "Eight-point star tiles stepping into the corners with a hanging rosette, in the manner of courtyard tilework: ceremonies and formal evenings; on light or deep colours" },
  { key: "celtic_knot", tag: "new", premium: true, name: "Celtic knot", line: "A true interlaced knot, over and under, all the way round: weddings, anniversaries and reunions; on light or deep colours" },
  { key: "gilded_deco", tag: "new", premium: true, name: "Gilded deco", line: "Sunburst fans and stepped lines in the 1920s manner: New Year, awards dinners and big birthdays; on light or deep colours" },
  { key: "gilded_scrolls", tag: "new", premium: true, name: "Gilded scrolls", line: "Engraved scrolls and leaves at all four corners with a running vine between: weddings and anniversaries; on light or deep colours" },
  { key: "house_toran", tag: "new", premium: true, name: "Doorway toran", line: "A carved doorway hung with marigolds, tulsi in clay pots and lit diyas: house-warmings and pujas; on light or deep colours" },
  { key: "mithila_pond", tag: "new", premium: true, name: "Mithila lotus pond", line: "Mithila folk art: two peacocks above, bamboo at the sides and a lotus pond with fish below, in a painted band: weddings and ceremonies; on light or deep colours" },
  { key: "newari_arch", tag: "new", premium: true, name: "Newari arch", line: "A carved Newari arch in deep red and gold, like a temple doorway: weddings, Bratabandha and ceremonies; on light or deep colours" },
  { key: "plum_lanterns", tag: "new", premium: true, name: "Plum blossom and lanterns", line: "Red plum blossom, lit lanterns, clouds and lattice corners: Lunar New Year and family celebrations; on light or deep colours" },
  { key: "laurel_scroll", tag: "new", premium: true, name: "Laurel and scroll", line: "An arch of laurel leaves with a ribbon scroll at the foot: graduations, awards and reunions; on light or deep colours" },
  { key: "football_premium", tag: "new", premium: true, name: "Gold trophy", line: "Gold laurel with a football, pennants and stars, and a trophy on the pitch: tournaments and sports dinners; on deep colours" },
  { key: "white_lilies", tag: "new", premium: true, name: "White lilies", line: "Hand-painted white lilies, white lotus and grey-green leaves with a fine line frame: memorials, funerals and remembrance; shows on light colours" },
  { key: "baby_moon", tag: "new", premium: true, name: "Moon and clouds", line: "A soft crescent moon, little clouds, stars and tiny wildflowers: naming ceremonies, Pasni and first birthdays; shows on light colours" },
  { key: "birthday_cake", tag: "new", premium: true, name: "Birthday cake", line: "Lilac, blue hydrangeas and cream roses with balloons, bunting, presents, a lit lantern and a cake with its candles lit: birthdays of any age; shows on light colours" },
  { key: "spring_garden", tag: "new", premium: true, name: "Spring garden", line: "Cherry blossom above, tulips and bluebells below and a fine gold frame: weddings, birthdays and spring gatherings; shows on light colours" },
  { key: "bougainvillea", tag: "new", premium: true, name: "Bougainvillea", line: "Bright pink bougainvillea and deep red frangipani trailing round a fine gold frame: weddings, engagements and ceremonies; shows on light colours" },
  { key: "frangipani", tag: "new", premium: true, name: "Frangipani and hibiscus", line: "White and red frangipani, camellias, hibiscus and lavender in a gold scroll frame: weddings, anniversaries and ceremonies; shows on light colours" },
  { key: "tamang_lhosar", tag: "new", premium: true, name: "Tamang Lhosar", line: "An arch with prayer flags and marigolds, stupas and snow peaks, and a village with Tamang drummers and dancers: Sonam Lhosar; shows on light colours" },
  { key: "gurung_lhosar", tag: "new", premium: true, name: "Gurung dancers", line: "Gurung drummers and dancers in marigolds, rhododendrons and prayer flags under the snow peaks: Tamu Lhosar; shows on light colours" },
  { key: "gurung_flags", tag: "new", premium: true, name: "Rhododendrons and flags", line: "Snow peaks, prayer flags, marigolds and rhododendrons over woven patterns: Tamu Lhosar; shows on light colours" },
  { key: "tamu_lhosar", tag: "new", premium: true, name: "Tamu Lhosar", line: "A carved wooden gateway under Annapurna and Machhapuchhre, prayer flags, marigolds and lit lamps, and a village with Gurung drummers and dancers: Tamu Lhosar; shows on light colours" },
  { key: "teddy_party", tag: "new", premium: true, name: "Teddy party", line: "Hand-painted lilac flowers, balloons and bunting, with a teddy bear, a candle cake, presents and toys: children’s birthdays; shows on light colours" },
  { key: "bubbly_blooms", tag: "new", premium: true, name: "Peonies and bubbly", line: "Deep red peonies, anemones and lilac blooms with gold balloons and curling ribbons, a toast of champagne flutes and a garland along the edge: grown-up birthdays and celebrations (not for a child's party); shows well on cream and dark navy" },
  { key: "bubbly_roses", tag: "new", premium: true, name: "Roses and bubbly", line: "Cream, yellow and dusty-pink roses with baby's-breath, rose-gold and champagne balloons, a toast of champagne flutes and a garland along the edge: grown-up birthdays and celebrations (not for a child's party); shows well on blush, sky and cream" },
  { key: "gold_balloons", tag: "new", premium: true, name: "Gold balloons and gifts", line: "Glossy champagne, ivory and rose-gold balloons, gift boxes with gold bows, roses and curling ribbons in two opposite corners: birthdays and parties; shows well on cream, blush and dark navy" },
  { key: "lantern_gifts", tag: "new", premium: true, name: "Lanterns and gifts", line: "Gold filigree lanterns glowing on chains, fairy lights, butterflies, white roses and emerald and gold gift boxes: birthdays and celebrations; shows well on emerald, navy and ivory" },
  { key: "marigold_cascade", tag: "new", premium: true, name: "Marigold cascade", line: "Garlands of saffron and golden marigolds across the top and hanging down both sides with gold tassels, with a mound of marigolds at each foot: Pasni, naming days, pujas and family ceremonies; shows well on cream and deep red" },
  { key: "marigold_toran", tag: "new", premium: true, name: "Marigold toran", line: "A festive toran of looping marigold garlands with crimson rhododendron, pink lotus and ferns across the top, tasselled strands down both sides and a bouquet of marigolds round a lotus in each bottom corner: Pasni, naming days, pujas and family ceremonies; shows well on cream and deep red" },
  { key: "himalayan_blooms", tag: "new", premium: true, name: "Himalayan blooms", line: "Prayer flags strung high across the top, sky-blue Himalayan poppies and crimson rhododendron with gold leaves in two opposite corners: Lhosar and Himalayan celebrations; shows well on snow white and deep navy" },
  { key: "dhaka_weave", tag: "new", premium: true, name: "Dhaka weave", line: "Real woven Dhaka cloth as two runners across the top and bottom, with a tassel fringe and fine selvedge lines down the sides: cultural evenings, Dashain and Teej" },
  { key: "woven_dhaka", tag: "new", premium: true, name: "Woven Dhaka", line: "Rows of woven temple triangles with a tassel fringe along the top and bottom, and rich woven corners in red, blue, yellow and green: cultural evenings, melas and community celebrations; shows well on cream" },
  { key: "dhaka_ribbons", tag: "new", premium: true, name: "Dhaka ribbons", line: "Sweeping waves of woven Dhaka cloth edged in gold, with fine curls: New Year, melas and cultural evenings; for deep colours" },
  { key: "dhaka_frame", tag: "new", premium: true, name: "Dhaka frame", line: "Jewelled Dhaka corners and crests with a gold chain down each side: weddings, Pasni, ceremonies and community evenings; on light or deep colours" },
  { key: "carved_window", tag: "new", premium: true, name: "Carved window", line: "A carved walnut and gold window frame in a lighter modern style: a lotus-petal cornice, curling corner scrolls with rosettes and a lozenge base, with a faint carved lattice in the paper: charity days, dinners, reunions and cultural evenings" },
  { key: "peacock_window", tag: "new", premium: true, name: "Peacock window", line: "A Newari window frame with peacocks in the four corners, a lotus-petal beam and fine gold rails, in maroon, navy and gold: ceremonies, weddings and cultural evenings; shows well on cream" },
  { key: "christmas_lights", tag: "new", premium: true, name: "Christmas lights", line: "Pine garlands with golden bells, baubles, warm lights, gifts and two lit lanterns on deep green: Christmas parties" },
  { key: "winter_watercolour", tag: "new", premium: true, name: "Winter watercolour", line: "Hand-painted poinsettias, eucalyptus, bells, a red cardinal, a sledge of presents and skates: Christmas; shows on ivory" },
  { key: "champagne_fireworks", tag: "new", premium: true, name: "Champagne fireworks", line: "Gold fireworks, bright ribbons and clinking glasses: New Year; for deep colours" },
  { key: "colour_fireworks", tag: "new", premium: true, name: "Colour fireworks", line: "Pink, teal and gold fireworks with confetti and glasses in a fine gold frame: New Year; for deep colours" },
  { key: "golden_poinsettia", tag: "new", premium: true, name: "Golden poinsettia", line: "Rich red poinsettias, holly, gold scrolls, a gold bow and baubles: Christmas; best on deep red, deep green or navy" },
  { key: "christmas_bow", tag: "new", premium: true, name: "Christmas bow", line: "A red satin bow, pine garland and hanging baubles above, holly below, gold stars and a fine red frame: Christmas; best on ivory" },
  { key: "christmas_presents", tag: "new", premium: true, name: "Pine and presents", line: "Fir, holly and berries in one corner, a pile of presents in the other, with twinkling lights: Christmas" },
  { key: "christmas_candles", tag: "new", premium: true, name: "Baubles and candles", line: "Hanging baubles, bells and stars above, candles and presents below, with twinkling lights: Christmas" },
  { key: "executive", tag: "new", premium: true, name: "Executive lines", line: "A fine double gold frame with a glinting rule: dinners, awards, launches" },
  { key: "art_deco", name: "Art Deco", line: "Gold fans and steps: galas and anniversaries" },
  { key: "royal", tag: "new", name: "Royal frame", line: "Gold filigree corners and a lotus crest, like a printed wedding card" },
  { key: "khukuri", tag: "new", name: "Crossed khukuris", line: "Crossed khukuris and fine lines: regimental days and reunions" },
  // Picture borders from the owner's own frames (16 Nov 2026; public/art/borders/b01…b04)
  { key: "red_roses", tag: "new", name: "B1 Red roses", line: "Red and pink roses with gold lines, in their own colours" },
  { key: "watercolour_roses", tag: "new", name: "B2 Watercolour roses", line: "Soft painted roses; best on light colours" },
  { key: "gold_crown", tag: "new", name: "B3 Gold crown", line: "Gold scroll corners and a crown line; takes your colours" },
  { key: "golden_leaves", tag: "new", name: "B4 Golden leaves", line: "A fine frame with leafy sprays; takes your colours" },
  // Whole frames traced from the owner's designs (19 Nov 2026; public/art/frames), in the accent colour
  { key: "christmas_greenery", tag: "new", name: "B5 Christmas greenery", line: "Holly, pine and snowflakes all round; takes your colours" },
  { key: "golden_roses", tag: "new", name: "B6 Golden roses", line: "Fine drawn roses in the corners; takes your colours" },
  { key: "ornate_flowers", tag: "new", name: "B7 Ornate flowers", line: "Rich flower corners with a crest; takes your colours" },
  { key: "wedding_lines", tag: "new", name: "B8 Wedding lines", line: "Elegant fine lines and corner sprays; takes your colours" },
  // Real-gold frame from the owner's own art (25 Nov 2026; public/art/gold): not tinted, it keeps its own gold and pearls
  { key: "imperial_gold", tag: "new", premium: true, name: "B9 Imperial gold", line: "Rich raised-gold scrolls and pearls, like a printed palace invitation" },
  // Contemporary flower designs, drawn in code in the event's own colours (25 Nov 2026)
  { key: "garden_blooms", tag: "new", name: "Garden blooms", line: "Painted-looking peonies and leaves in your party colours: birthdays and parties" },
  { key: "winter_poinsettia", tag: "new", name: "Winter poinsettia", line: "Poinsettias, holly, berries and pine: Christmas" },
  { key: "lali_gurans", tag: "new", name: "Lali gurans", line: "Rhododendron blooms, Nepal's flower: Lhosar and Nepali festivals" },
  { key: "night_fireworks", tag: "new", name: "Night fireworks", line: "Big fireworks, stars and balloons on a night sky: New Year" },
  { key: "gold_branches", tag: "new", name: "Gold branches", line: "Fine gold twigs and tiny leaves: weddings and evenings, best on deep green, navy or plum" },
  { key: "gold_line_blooms", tag: "new", name: "Line blooms", line: "Fine drawn flowers and sparkles in your main colour: gold on Midnight, for New Year and evenings" },
  { key: "laurel", name: "Laurel", line: "A laurel wreath: regiments, awards, remembrance" },
  { key: "floral", tag: "popular", name: "Flowers", line: "Flower sprays in the corners" },
  { key: "vines", name: "Leafy vine", line: "A vine of many-coloured leaves" },
  { key: "marigold", tag: "popular", name: "Marigold garland", line: "Swags of marigolds, as at Tihar and weddings" },
  { key: "dhaka", tag: "new", name: "Dhaka pattern", line: "Bands inspired by Nepali dhaka cloth" },
  { key: "mandala", name: "Lotus & mandala", line: "Petal rings for pujas and ceremonies" },
  { key: "balloons", tag: "popular", name: "Balloons", line: "Balloon bunches for birthdays" },
  { key: "confetti", name: "Confetti", line: "A shower of colour for parties" },
  { key: "bunting", name: "Bunting", line: "Flags across the top: fêtes, melas, sport" },
  { key: "stars", name: "Stars", line: "Stars and sparkles" },
  { key: "sunburst", tag: "new", name: "Sunburst", line: "Rays behind the photo, like a festival poster" },
  { key: "rainbow", tag: "new", name: "Festival frame", line: "A bold frame in a colour blend" },
  { key: "stripes", name: "Sport stripes", line: "Diagonal stripes, top and bottom" },
  { key: "pitch", tag: "new", name: "Pitch lines", line: "Football pitch markings" },
  // From the owner's two football drawings (1 Dec 2026), drawn in code
  { key: "football_ribbons", tag: "new", name: "Football ribbons", line: "Bold sweeping ribbons, footballs and confetti in your team colours" },
  { key: "stadium_lights", tag: "new", name: "Floodlight stadium", line: "Night sky, floodlights, stands and a pitch: big matches and finals" },
  { key: "snowflakes", tag: "new", name: "Snowflakes", line: "Falling snowflakes: Christmas and winter" },
  { key: "fireworks", tag: "new", name: "Fireworks", line: "Bursts of colour: New Year and Diwali" },
  { key: "prayer_flags", tag: "new", name: "Prayer flags", line: "Five-colour flags: Lhosar and Buddhist festivals" },
];

// The Border picker's style buttons (owner, 21 Dec 2026). Every border you can pick is in exactly one group
// (supabase/tests/catalog.test.mjs checks), so give a new border a group here.
export const BORDER_GROUPS: { key: string; name: string; icon: "heart" | "crown" | "home" | "sparkle" | "gift" | "user" | "flag" | "info" | "gem"; borders: BorderKey[] }[] = [
  { key: "flowers", name: "Flowers", icon: "heart", borders: [...FLOWER_FRAME_KEYS, "watercolour_frame", "golden_lotus", "mandala", "gold_filigree", "dahlia_relief", "dahlia_relief_corners", "dahlia_relief_crown", "blush_rose", "crimson_dahlia", "blue_garden", "lily_arch", "white_lotus", "eid_jasmine", "rose_arch", "boho_pampas", "olive_arches", "tropical_orchids", "pressed_flowers", "lemon_tiles", "white_lilies", "spring_garden", "bougainvillea", "frangipani", "red_roses", "watercolour_roses", "golden_roses", "ornate_flowers", "garden_blooms", "winter_poinsettia", "cranes_peonies", "laurel", "vines", "banana_garden", "plum_lanterns"] },
  { key: "gold", name: "Gold & classic", icon: "crown", borders: ["ornate", "imperial_gold", "royal", "gold_crown", "golden_leaves", "wedding_lines", "deco_fans", "deco_arches", "gilded_deco", "gilded_scrolls", "jharokha_arch", "star_court", "celtic_knot", "executive", "laurel_scroll", "engagement_rings", "awards_night"] },
  { key: "jewels", name: "Jewels", icon: "gem", borders: [...JEWEL_KEYS] },
  { key: "nepali", name: "Nepali", icon: "home", borders: ["dhaka_weave", "dhaka_ribbons", "dhaka_frame", "dhaka", "marigold_cascade", "marigold_toran", "marigold", "himalayan_blooms", "tamang_lhosar", "tamu_lhosar", "gurung_lhosar", "gurung_flags", "prayer_flags", "lali_gurans", "lotus_flags", "dashain_toran", "sayapatri", "panche_baja", "newari_arch", "peacock_window", "khukuri", "house_toran"] },
  { key: "festivals", name: "Festivals", icon: "sparkle", borders: ["tihar_lamps", "eid_lanterns", "mithila_peacocks", "mithila_band", "diwali_diyas", "peacock_diyas", "eid_mosaic", "eid_jali", "phulkari", "teej_bangles", "mithila_pond", "holi_colours", "hanukkah_lights", "doves_candles", "christmas_lights", "winter_watercolour", "golden_poinsettia", "christmas_bow", "christmas_presents", "christmas_candles", "christmas_greenery", "snowflakes", "snow_village", "champagne_fireworks", "colour_fireworks", "night_fireworks", "fireworks"] },
  { key: "party", name: "Birthday & party", icon: "gift", borders: ["skyline_fireworks", "sparklers", "disco_confetti", "lantern_sky", "birthday_blooms", "birthday_cake", "teddy_party", "bubbly_blooms", "bubbly_roses", "gold_balloons", "lantern_gifts", "balloons", "confetti", "bunting", "sunburst", "rainbow", "disco_lights"] },
  { key: "children", name: "Children", icon: "user", borders: ["baby_elephants", "baby_moon", "moon_blossoms", "rocking_horses", "cloud_teddies", "jungle_friends", "under_the_sea", "space_rocket", "dino_jungle", "unicorn_rainbow", "explorer_map"] },
  { key: "sport", name: "Sport", icon: "flag", borders: ["football_premium", "stadium_lights", "football_ribbons", "stripes", "pitch", "fun_run", "cricket_green"] },
  { key: "calm", name: "Calm & simple", icon: "info", borders: ["none", "fine_line", "lovebirds", "misty_hills", "celestial_night", "harvest_home", "garden_lanterns", "helping_hands"] },
];

// Painted backgrounds behind the words (owner, 19 Nov 2026; public/art/backgrounds).
// Each comes with colours for the letters that read well on it; three have
// their own frame painted in, so they go without a border. Kept in
// feature_toggles.settings.backdrop (no database change). `shade` darkens
// the middle a little where a bright centre makes the words hard to read.
// The owner's are pictures (`file`); ours are drawn in CSS (`css`), so they
// cost nothing to load. The last layer of `css` is sized to cover the card.
export type BackdropGroup = "yours" | "soft" | "vintage" | "formal" | "grand" | "satin" | "patterned" | "glowing" | "traditional" | "modern";
export type Backdrop = { key: string; name: string; group: BackdropGroup; file?: string; css?: string; dark: boolean; palette: string; frame?: boolean; shade?: number };
export const BACKDROP_GROUPS: { key: BackdropGroup; name: string }[] = [
  { key: "vintage", name: "Vintage" }, { key: "formal", name: "Formal" }, { key: "grand", name: "Grand" }, { key: "soft", name: "Soft colours" }, { key: "satin", name: "Satin" }, { key: "patterned", name: "Patterned" }, { key: "modern", name: "Modern" }, { key: "glowing", name: "Glowing" }, { key: "traditional", name: "Traditional" }, { key: "yours", name: "Painted" },
];
const svgUrl = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
// A fine grain, so a glow looks printed rather than flat.
const GRAIN = `${svgUrl("<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .07 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>")} 0 0 / 180px 180px repeat`;
// A jali (trellis) in fine gold lines, as on wedding cards and carved screens.
const JALI = `${svgUrl("<svg xmlns='http://www.w3.org/2000/svg' width='40' height='60' viewBox='0 0 40 60'><path d='M20 0C20 15 0 15 0 30S20 45 20 60M20 0C20 15 40 15 40 30S20 45 20 60' fill='none' stroke='#EBC66B' stroke-opacity='.24' stroke-width='1.1'/><g fill='#EBC66B' fill-opacity='.3'><circle cx='20' cy='30' r='1.8'/><circle cx='0' cy='0' r='1.8'/><circle cx='40' cy='0' r='1.8'/><circle cx='0' cy='60' r='1.8'/><circle cx='40' cy='60' r='1.8'/></g></svg>")} 0 0 / 40px 60px repeat`;
const VIGNETTE = "radial-gradient(ellipse 90% 75% at 50% 45%, transparent 55%, rgb(0 0 0 / 0.42) 100%)";
const glowing = (a: string, b: string, c: string, d: string) =>
  `${GRAIN}, radial-gradient(ellipse 78% 58% at 50% 42%, ${a} 0%, ${b} 42%, ${c} 82%, ${d} 100%)`;
const trellis = (a: string, b: string, c: string) =>
  `${VIGNETTE}, ${JALI}, radial-gradient(ellipse 80% 60% at 50% 42%, ${a} 0%, ${b} 58%, ${c} 100%)`;
const mesh = (base: string, spots: [string, string, string, string]) =>
  `radial-gradient(at 12% 8%, ${spots[0]} 0, transparent 52%), radial-gradient(at 88% 18%, ${spots[1]} 0, transparent 48%), radial-gradient(at 85% 88%, ${spots[2]} 0, transparent 52%), radial-gradient(at 10% 92%, ${spots[3]} 0, transparent 48%), linear-gradient(${base}, ${base})`;

// Satin (owner, 8 Dec 2026, from satin and silk colour swatches): what makes a plain colour look
// expensive is a soft light band across it (darker at the edges, brightest a little left of the
// middle), faint folds, a darker top and foot, and a fine grain. Drawn in code, so it costs no
// download and always sits calmly behind the words (the brightest point of each colour is kept
// dark enough, or light enough, for its palette's letters: checked in the catalogue tests).
const satin = (edge: string, dark: string, base: string, light: string, extra = "", lightPage = false) =>
  `${extra}${GRAIN}, linear-gradient(180deg, rgb(0 0 0 / ${lightPage ? 0.08 : 0.26}) 0%, transparent 16%, transparent 78%, rgb(0 0 0 / ${lightPage ? 0.1 : 0.34}) 100%), linear-gradient(104deg, transparent 8%, rgb(255 255 255 / ${lightPage ? 0.28 : 0.06}) 22%, transparent 34%, transparent 62%, rgb(255 255 255 / ${lightPage ? 0.2 : 0.05}) 74%, transparent 90%), linear-gradient(106deg, ${edge} 0%, ${dark} 14%, ${base} 32%, ${light} 50%, ${base} 68%, ${dark} 86%, ${edge} 100%)`;
// Tiny gold stars and dots, a fine diamond quilt, and a light scatter of party confetti, each a tile.
const STARDUST = `${svgUrl("<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><g fill='#F1D28A'><circle cx='20' cy='28' r='1.3' fill-opacity='.7'/><circle cx='96' cy='16' r='1' fill-opacity='.5'/><circle cx='64' cy='70' r='1.5' fill-opacity='.65'/><circle cx='122' cy='88' r='1.1' fill-opacity='.55'/><circle cx='34' cy='112' r='1' fill-opacity='.5'/><circle cx='104' cy='128' r='1.3' fill-opacity='.6'/><path d='M80 38 l1.4 3.6 3.6 1.4 -3.6 1.4 -1.4 3.6 -1.4 -3.6 -3.6 -1.4 3.6 -1.4z' fill-opacity='.4'/><path d='M14 78 l1.1 2.9 2.9 1.1 -2.9 1.1 -1.1 2.9 -1.1 -2.9 -2.9 -1.1 2.9 -1.1z' fill-opacity='.35'/></g></svg>")} 0 0 / 140px 140px repeat`;
const QUILT = `${svgUrl("<svg xmlns='http://www.w3.org/2000/svg' width='44' height='44'><path d='M22 0 L44 22 L22 44 L0 22Z' fill='none' stroke='#fff' stroke-opacity='.07' stroke-width='1'/><circle cx='22' cy='22' r='1.2' fill='#fff' fill-opacity='.12'/></svg>")} 0 0 / 44px 44px repeat`;
const CONFETTI = `${svgUrl("<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><g fill-opacity='.42'><circle cx='22' cy='30' r='3.4' fill='#F08CA8'/><rect x='74' y='18' width='9' height='4' rx='1.4' fill='#F2B632' transform='rotate(28 78 20)'/><circle cx='140' cy='44' r='2.8' fill='#3FA9D4'/><rect x='200' y='24' width='9' height='4' rx='1.4' fill='#E86A4F' transform='rotate(-24 204 26)'/><circle cx='238' cy='84' r='3.2' fill='#7FD1C0'/><rect x='40' y='96' width='9' height='4' rx='1.4' fill='#3FA9D4' transform='rotate(-30 44 98)'/><circle cx='110' cy='112' r='3' fill='#F2B632'/><rect x='168' y='120' width='9' height='4' rx='1.4' fill='#F08CA8' transform='rotate(40 172 122)'/><circle cx='20' cy='170' r='2.8' fill='#E86A4F'/><rect x='84' y='186' width='9' height='4' rx='1.4' fill='#7FD1C0' transform='rotate(-18 88 188)'/><circle cx='150' cy='214' r='3.4' fill='#3FA9D4'/><rect x='222' y='176' width='9' height='4' rx='1.4' fill='#F2B632' transform='rotate(22 226 178)'/><circle cx='46' cy='240' r='3' fill='#F08CA8'/><circle cx='214' cy='238' r='2.6' fill='#E86A4F'/></g></svg>")} 0 0 / 260px 260px repeat`;
const confetti = (top: string, bottom: string) =>
  `${CONFETTI}, ${GRAIN}, radial-gradient(ellipse 80% 50% at 50% 38%, rgb(255 255 255 / 0.55), transparent 70%), linear-gradient(180deg, ${top}, ${bottom})`;

// Soft colours (owner, 20 Dec 2026: more light backgrounds): a pale glow of one colour, for painted borders too.
// The edge colour is kept light enough for dark letters. The jali ones add a fine gold trellis.
const soft = (light: string, mid: string, edge: string) => `${GRAIN}, radial-gradient(ellipse 100% 75% at 50% 38%, ${light} 0%, ${mid} 58%, ${edge} 100%)`;
const LIGHT_JALI = `${svgUrl("<svg xmlns='http://www.w3.org/2000/svg' width='40' height='60' viewBox='0 0 40 60'><path d='M20 0C20 15 0 15 0 30S20 45 20 60M20 0C20 15 40 15 40 30S20 45 20 60' fill='none' stroke='#A87A22' stroke-opacity='.2' stroke-width='1'/><g fill='#A87A22' fill-opacity='.24'><circle cx='20' cy='30' r='1.6'/><circle cx='0' cy='0' r='1.6'/><circle cx='40' cy='0' r='1.6'/><circle cx='0' cy='60' r='1.6'/><circle cx='40' cy='60' r='1.6'/></g></svg>")} 0 0 / 40px 60px repeat`;
const softJali = (light: string, mid: string, edge: string) => `${LIGHT_JALI}, ${soft(light, mid, edge)}`;

export const BACKDROPS: Backdrop[] = [
  { key: "ivory_frame", group: "yours", name: "Ivory and gold", file: "/art/backgrounds/minimalist-ivory-elegant-bg.webp", dark: false, palette: "navy_gold", frame: true },
  { key: "rose_frame", group: "yours", name: "Rose blush", file: "/art/backgrounds/rose-pink-whimsical-bg.webp", dark: false, palette: "lali_gurans", frame: true },
  { key: "red_gold_frame", group: "yours", name: "Red and gold frame", file: "/art/backgrounds/red-gold-frame-bg.jpg", dark: true, palette: "sindoor", frame: true },
  { key: "luminous_red", group: "yours", name: "Glowing red", file: "/art/backgrounds/luminous-red-gradient-bg.webp", dark: true, palette: "sindoor" },
  { key: "luminous_blue", group: "yours", name: "Glowing blue", file: "/art/backgrounds/luminous-blue-gradient-bg.webp", dark: true, palette: "royal_blue_gold", shade: 0.25 },
  { key: "luminous_green", group: "yours", name: "Glowing green", file: "/art/backgrounds/luminous-green-gradient-bg.webp", dark: true, palette: "emerald_gold" },
  { key: "luminous_teal", group: "yours", name: "Glowing teal", file: "/art/backgrounds/luminous-teal-gradient-bg.webp", dark: true, palette: "black_gold", shade: 0.5 },
  { key: "fireworks_blue", group: "yours", name: "Fireworks", file: "/art/backgrounds/royal-blue-celebration-bg.webp", dark: true, palette: "midnight_gold" },
  { key: "festive_teal", group: "yours", name: "Festive baubles", file: "/art/backgrounds/scarlet-festive-party-bg.webp", dark: true, palette: "black_gold" },
  // Vintage, Formal and Grand (art set 2, 20 Dec 2026): the owner's calm paper, cloth and stone, a light and a deep one of each.
  { key: "vintage_light", group: "vintage", name: "Ivory letter", file: "/art/backgrounds/vintage-light.webp", dark: false, palette: "walnut_gold" },
  { key: "vintage_dark", group: "vintage", name: "Oxblood cloth", file: "/art/backgrounds/vintage-dark.webp", dark: true, palette: "ruby_foil" },
  { key: "formal_light", group: "formal", name: "Cotton paper", file: "/art/backgrounds/formal-light.webp", dark: false, palette: "navy_gold" },
  { key: "formal_dark", group: "formal", name: "Navy pinstripe", file: "/art/backgrounds/formal-dark.webp", dark: true, palette: "royal_navy_foil" },
  { key: "grand_light", group: "grand", name: "White marble", file: "/art/backgrounds/grand-light.webp", dark: false, palette: "sage_gold" },
  { key: "grand_dark", group: "grand", name: "Emerald velvet", file: "/art/backgrounds/grand-dark.webp", dark: true, palette: "emerald_foil" },
  { key: "soft_saffron", group: "soft", name: "Saffron", css: soft("#FFF8E3", "#FFE7AE", "#F6CC74"), dark: false, palette: "heirloom_ivory" },
  { key: "soft_marigold", group: "soft", name: "Apricot", css: soft("#FFF6EA", "#FFDFBA", "#F8BE88"), dark: false, palette: "marigold_cascade" },
  { key: "soft_rose", group: "soft", name: "Rose petal", css: soft("#FFF7F5", "#FBDEDB", "#F0BDBD"), dark: false, palette: "blush_rose" },
  { key: "soft_lilac", group: "soft", name: "Lilac", css: soft("#FCF9FF", "#EBDFF8", "#D2BEEC"), dark: false, palette: "lilac_gold" },
  { key: "soft_sky", group: "soft", name: "Morning sky", css: soft("#F7FBFF", "#DCEBFB", "#B9D4F2"), dark: false, palette: "blue_garden" },
  { key: "soft_sage", group: "soft", name: "Sage", css: soft("#F8FAF3", "#E2EBD5", "#C3D5B0"), dark: false, palette: "sage_gold" },
  { key: "soft_sand", group: "soft", name: "Sandalwood", css: soft("#FDF7EC", "#EFDFC3", "#D9BF95"), dark: false, palette: "walnut_gold" },
  { key: "jali_ivory", group: "soft", name: "Ivory jali", css: softJali("#FFFCF4", "#F8EFDA", "#EBDAB4"), dark: false, palette: "heirloom_ivory" },
  { key: "jali_saffron", group: "soft", name: "Saffron jali", css: softJali("#FFF8E3", "#FFE7AE", "#F6CC74"), dark: false, palette: "crimson_dahlia" },
  { key: "jali_petal", group: "soft", name: "Rose jali", css: softJali("#FFF7F5", "#FBDEDB", "#F0BDBD"), dark: false, palette: "blush_rose" },
  // Satin: deep jewel colours and two light ones, each with a soft light band (8 Dec 2026).
  { key: "sat_emerald", group: "satin", name: "Satin emerald", css: satin("#04120C", "#082B1F", "#0E3B2C", "#1F6B50"), dark: true, palette: "emerald_foil" },
  { key: "sat_ruby", group: "satin", name: "Satin ruby", css: satin("#2A050B", "#5C0C19", "#8E1426", "#B0213A"), dark: true, palette: "ruby_foil" },
  { key: "sat_sapphire", group: "satin", name: "Satin sapphire", css: satin("#03061E", "#0A1248", "#12206B", "#2A44B0"), dark: true, palette: "royal_navy_foil" },
  { key: "sat_plum", group: "satin", name: "Satin plum", css: satin("#16040F", "#340B28", "#4A1238", "#7B2860"), dark: true, palette: "plum_foil" },
  { key: "sat_amethyst", group: "satin", name: "Satin amethyst", css: satin("#0C0724", "#1C1250", "#2C1E78", "#5A44B0"), dark: true, palette: "indigo_gold" },
  { key: "sat_jade", group: "satin", name: "Satin jade", css: satin("#04201B", "#0D3F36", "#17594D", "#247262"), dark: true, palette: "jade_foil" },
  { key: "sat_copper", group: "satin", name: "Satin copper", css: satin("#2A1209", "#512818", "#7A4129", "#8E5236"), dark: true, palette: "copper_foil" },
  { key: "sat_onyx", group: "satin", name: "Satin onyx", css: satin("#000000", "#050505", "#0E0E0E", "#262626"), dark: true, palette: "onyx_pearl" },
  { key: "sat_peacock", group: "satin", name: "Satin peacock", css: satin("#021A1C", "#06383C", "#0B4F52", "#1B8A88"), dark: true, palette: "peacock_foil" },
  { key: "sat_cherry", group: "satin", name: "Satin black cherry", css: satin("#0A0302", "#1A0804", "#2B0F0A", "#5A2216"), dark: true, palette: "cherry_foil" },
  { key: "sat_champagne", group: "satin", name: "Satin champagne", css: satin("#C9A55B", "#E3CB92", "#F1DFB0", "#FFF4D6", "", true), dark: false, palette: "starlight_champagne" },
  { key: "sat_blush", group: "satin", name: "Satin blush pearl", css: satin("#D7AFA6", "#EACBC3", "#F5E1DB", "#FFF6F2", "", true), dark: false, palette: "starlight_blush" },
  // Patterned: the same satin with a little stardust, a diamond quilt, or confetti.
  { key: "star_sapphire", group: "patterned", name: "Starry sapphire", css: satin("#03061E", "#0A1248", "#12206B", "#2A44B0", `${STARDUST}, `), dark: true, palette: "royal_navy_foil" },
  { key: "star_plum", group: "patterned", name: "Starry plum", css: satin("#16040F", "#340B28", "#4A1238", "#7B2860", `${STARDUST}, `), dark: true, palette: "plum_foil" },
  { key: "quilt_emerald", group: "patterned", name: "Quilted emerald", css: satin("#04120C", "#082B1F", "#0E3B2C", "#1F6B50", `${QUILT}, `), dark: true, palette: "emerald_foil" },
  { key: "quilt_ruby", group: "patterned", name: "Quilted ruby", css: satin("#2A050B", "#5C0C19", "#8E1426", "#B0213A", `${QUILT}, `), dark: true, palette: "ruby_foil" },
  { key: "confetti_cream", group: "patterned", name: "Confetti cream", css: confetti("#FFFAF0", "#F7E5C0"), dark: false, palette: "starlight_champagne" },
  { key: "confetti_sky", group: "patterned", name: "Confetti sky", css: confetti("#F5F9FF", "#D6E7FB"), dark: false, palette: "starlight_sky" },
  // Drawn by us (19 Nov 2026): the colours the owner asked for, in three styles.
  { key: "glow_rani", group: "glowing", name: "Glowing pink", css: glowing("#FF6FAE", "#C2185B", "#5E0A31", "#2E0418"), dark: true, palette: "rani_gold", shade: 0.3 },
  { key: "glow_indigo", group: "glowing", name: "Glowing indigo", css: glowing("#8C7CFF", "#3B2BB0", "#160F55", "#0A0628"), dark: true, palette: "indigo_gold", shade: 0.2 },
  { key: "glow_emerald", group: "glowing", name: "Glowing emerald", css: glowing("#3DBE82", "#0F6B43", "#06321F", "#021A10"), dark: true, palette: "emerald_gold", shade: 0.2 },
  { key: "glow_royal", group: "glowing", name: "Glowing royal blue", css: glowing("#5B86FF", "#1A3BB0", "#0A1A55", "#040B2A"), dark: true, palette: "royal_blue_gold", shade: 0.2 },
  // Executive blue (owner, 30 Nov 2026): the deep-blue gradient of the corporate look, for any event.
  { key: "executive_blue", group: "glowing", name: "Executive blue", css: `${GRAIN}, radial-gradient(ellipse 90% 38% at 50% 0%, rgb(120 190 255 / 0.28), transparent 70%), linear-gradient(180deg, #0A2A72 0%, #0D4290 45%, #1380CC 100%)`, dark: true, palette: "executive_blue", shade: 0.1 },
  { key: "jali_emerald", group: "traditional", name: "Emerald jali", css: trellis("#2E9E68", "#0E5A38", "#05281A"), dark: true, palette: "emerald_gold" },
  { key: "jali_royal", group: "traditional", name: "Royal blue jali", css: trellis("#3E6BF0", "#15349A", "#071A4E"), dark: true, palette: "royal_blue_gold" },
  { key: "jali_rani", group: "traditional", name: "Rani pink jali", css: trellis("#E0408A", "#A0125B", "#4A0628"), dark: true, palette: "rani_gold" },
  { key: "jali_indigo", group: "traditional", name: "Indigo jali", css: trellis("#6A5CFF", "#2C1F8A", "#0F0A3A"), dark: true, palette: "indigo_gold" },
  { key: "mesh_blush", group: "modern", name: "Blush", css: mesh("#FFF6F9", ["#FFC2D9", "#FFE0C7", "#F1C8FF", "#FFD3E1"]), dark: false, palette: "lali_gurans" },
  { key: "mesh_mint", group: "modern", name: "Mint", css: mesh("#F4FFF9", ["#BFF0D6", "#D3EBFF", "#FFF1BF", "#CFF5E4"]), dark: false, palette: "garden_green" },
  { key: "mesh_sky", group: "modern", name: "Sky", css: mesh("#F5F8FF", ["#C9DAFF", "#E3D6FF", "#CFF3FF", "#DCE6FF"]), dark: false, palette: "royal_blue" },
  { key: "mesh_night", group: "modern", name: "Night glow", css: mesh("#0B1033", ["#3B5BDB", "#7B2FF7", "#1098AD", "#3A1C8C"]), dark: true, palette: "indigo_gold", shade: 0.15 },
];
export const backdropOf = (key: string | null | undefined) => BACKDROPS.find((b) => b.key === key) ?? null;
// Picture borders and painted backgrounds (owner, 17 Dec 2026: some picture borders should let the background change):
// a picture border takes only the calm backgrounds (Vintage, Formal, Grand, Satin, Patterned, Modern), never one with a
// picture or a frame of its own, and only on its own kind of paper: a light-only design on light ones, a deep-only one on dark.
export const PICTURE_BACKDROP_GROUPS: BackdropGroup[] = ["vintage", "formal", "grand", "soft", "satin", "patterned", "modern", "glowing", "traditional"];
// Does this background go with this border?
const goesWith = (border: string, b: Backdrop): boolean => {
  if (!isStationery(border)) return true;
  if (!PICTURE_BACKDROP_GROUPS.includes(b.group) || b.frame) return false;
  const only = (FRAME_SETS[border.replace(/^frame_/, "") as FrameId] as FrameSet | undefined)?.onBackdrops;   // coloured jewels: only the velvets that suit them
  if (only && !only.includes(b.key)) return false;
  return lightOnly(border) ? !b.dark : darkOnly(border) ? b.dark : true;
};
export const backdropFits = (border: string, b: Backdrop | null | undefined): b is Backdrop => !!b && goesWith(border, b);
/** The background to draw: none when it does not suit the border. */
export const backdropFor = (border: string, key: string | null | undefined) => { const b = backdropOf(key); return backdropFits(border, b) ? b : undefined; };

// A choice that doesn't suit the others is faded, says why, and offers a one-tap fix (owner, 20 Dec 2026):
// never a dead end, and never words that are hard to read. Each returns null when the choice simply fits.
export type Misfit = {
  short: string;                 // under the faded choice
  why: string;                   // in the box that opens when it is tapped
  use: string;                   // the button that fixes it
  keep: string;                  // the button that changes nothing
  next: { border: BorderKey; palette?: string; backdrop: string | undefined };
};
const borderName = (key: string) => BORDERS.find((b) => b.key === key)?.name ?? "Your border";
const paper = (dark: boolean) => (dark ? "dark" : "light");
const suits = (border: string, dark: boolean) => !(dark ? lightOnly(border) : darkOnly(border));

/** A border that works on this paper (and background), from the ones suggested for this kind of event. */
export function partnerBorder(kind: string | null, dark: boolean, b?: Backdrop | null): BorderKey {
  const list = (eventType(kind)?.borders ?? []).filter((k) => !isRetired(k)) as BorderKey[];
  const order: BorderKey[] = [...(list.includes("olive_arches") ? (["olive_arches"] as BorderKey[]) : []), ...list];
  return order.find((k) => k !== "none" && suits(k, dark) && (!b || backdropFits(k, b))) ?? "fine_line";
}

export function backdropMisfit(kind: string | null, border: BorderKey, b: Backdrop): Misfit | null {
  if (goesWith(border, b)) return null;
  const keep = `Keep ${borderName(border)}`;
  if (b.frame || !PICTURE_BACKDROP_GROUPS.includes(b.group)) {
    const next: BorderKey = b.frame ? "none" : "fine_line";
    return { short: "Needs a plain border", why: `${borderName(border)} is a painted design, so this background would clash with it.`,
      use: b.frame ? `Use ${b.name} without the border` : `Use ${b.name} with a plain border`, keep, next: { border: next, palette: b.palette, backdrop: b.key } };
  }
  const partner = partnerBorder(kind, b.dark, b);
  return { short: `Needs a design for ${paper(b.dark)} paper`,
    why: `${borderName(border)} is painted for ${paper(!b.dark)} paper, so your words would be hard to read on this.`,
    use: `Use ${b.name} with ${borderName(partner)}`, keep, next: { border: partner, palette: b.palette, backdrop: b.key } };
}

export function paletteMisfit(kind: string | null, border: BorderKey, backdrop: string | undefined, p: Palette): Misfit | null {
  const dark = !!p.dark;
  const bd = backdropFor(border, backdrop);
  const badBorder = !suits(border, dark);
  const badBg = !!bd && bd.dark !== dark;
  if (!badBorder && !badBg) return null;
  const partner = badBorder ? partnerBorder(kind, dark) : border;
  const nextBg = badBg || (bd && !backdropFits(partner, bd)) ? undefined : backdrop;
  return { short: badBorder ? `Needs a design for ${paper(dark)} paper` : "Hard to read on your background",
    why: badBorder ? `${borderName(border)} is painted for ${paper(!dark)} paper, so these colours would be hard to read on it.`
      : "These colours would be hard to read on your background.",
    use: badBorder ? `Use ${p.name} with ${borderName(partner)}` : `Use ${p.name} without the background`,
    keep: "Keep my colours", next: { border: partner, palette: p.key, backdrop: nextBg } };
}

/** `dark`: whether the card is on dark paper now. */
export function borderMisfit(kind: string | null, border: BorderKey, dark: boolean, backdrop: string | undefined, to: BorderKey): Misfit | null {
  const bd = backdropFor(border, backdrop);
  const badColours = !suits(to, dark);
  const badBg = !!bd && !backdropFits(to, bd);
  if (!badColours && !badBg) return null;
  const toDark = darkOnly(to);
  const own = eventType(kind)?.palette;
  const palette = !badColours ? undefined : toDark ? "dhaka_slate" : own && !PALETTES.find((x) => x.key === own)?.dark ? own : "heirloom_ivory";
  // a background that no longer suits the border or the new colours goes
  const nextBg = badBg || (badColours && bd && bd.dark !== toDark) ? undefined : backdrop;
  return { short: badColours ? `Made for ${paper(toDark)} paper` : "Not with your background",
    why: badColours ? `${borderName(to)} is painted for ${paper(toDark)} paper, so it needs ${paper(toDark)} colours.`
      : `${borderName(to)} brings its own picture, so your background would clash with it.`,
    use: badColours ? `Use it with ${paper(toDark)} colours` : "Use it without the background",
    keep: `Keep ${borderName(border)}`, next: { border: to, palette, backdrop: nextBg } };
}
export const backdropImage = (b: Backdrop) => b.css ?? `url(${b.file})`;

// Music that plays, round and round, once a guest taps to open the invitation
// (owner, 19 Nov 2026: our own licensed library; he chooses the tunes). Kept
// in feature_toggles.settings.music (no database change). Files in
// public/music, made smaller for phones (AAC, 128 kbps); where each came from
// and its licence: docs/reference/music.md. A changed file gets a new name
// (…-2.m4a), because phones keep these for a year. `loop` is where the sound
// starts and fades out, in seconds, so the repeat has no silent gap.
export type Track = { key: string; name: string; line: string; file: string; seconds: number; loop: [number, number]; kinds: string[] };
// The envelope guests tap to open: a few rich colours, each with gold
// writing and a gold seal (owner, 23 Nov 2026: "all look VIP"). Saved in
// feature_toggles.settings.envelope_colour; Royal red unless the host picks
// another. Memorials keep their own calm colours.
// Each colour also has its own screen to sit on (owner, 1 Dec 2026: "match each envelope colour with its own background"):
// `sky` is the colour of the screen, `deco` the colour of the Nepali filigree drawn on it, `dark` says whether the screen is dark (so the
// writing above the envelope turns white), `pattern` which filigree arrangement (a: corners and a lotus crest, b: corners and side vines,
// c: corners and two crests). Plain screens only: painted backgrounds and memorials keep their own.
export type EnvelopeColour = { key: string; label: string; paper: string; ink: string; wax: string; waxText: string; metal?: boolean; sky: string; deco: string; dark: boolean; pattern: "a" | "b" | "c" }; // metal: shiny paper (a sheen is painted over it)
export const ENVELOPE_COLOURS: EnvelopeColour[] = [
  { key: "royal_red", label: "Royal red", paper: "#6B0A1B", ink: "#F1D28A", wax: "#D2A848", waxText: "#5C0716", sky: "#F1E3CB", deco: "#A9772A", dark: false, pattern: "a" },
  { key: "gold", label: "Metallic gold", paper: "#C6A04A", ink: "#3D2A06", wax: "#7A1526", waxText: "#F1D28A", metal: true, sky: "#3A1020", deco: "#E3BE6A", dark: true, pattern: "b" },
  { key: "emerald", label: "Emerald", paper: "#0B4A38", ink: "#F1D28A", wax: "#D2A848", waxText: "#083A2B", sky: "#E4EAD8", deco: "#8D7A2E", dark: false, pattern: "c" },
  { key: "midnight", label: "Midnight blue", paper: "#13235A", ink: "#EFCF86", wax: "#D2A848", waxText: "#0F1C49", sky: "#E7E9F1", deco: "#8A7A4A", dark: false, pattern: "b" },
  { key: "plum", label: "Royal purple", paper: "#4B1748", ink: "#F1D28A", wax: "#D2A848", waxText: "#3A0F37", sky: "#F0E6EE", deco: "#9A6F32", dark: false, pattern: "c" },
  { key: "black", label: "Black and gold", paper: "#17161A", ink: "#E6C774", wax: "#C9A043", waxText: "#17161A", sky: "#EADFC4", deco: "#A47C2A", dark: false, pattern: "a" },
  { key: "ivory", label: "Ivory and gold", paper: "#F3E9D8", ink: "#7A5A1E", wax: "#B8862F", waxText: "#FFF6E3", sky: "#1F2A3F", deco: "#D9B565", dark: true, pattern: "c" },
  { key: "mocha", label: "Mocha and gold", paper: "#4A2F1E", ink: "#F1D28A", wax: "#D2A848", waxText: "#3A2314", sky: "#F2E6DA", deco: "#9C6B3A", dark: false, pattern: "b" },
  { key: "slate", label: "Slate and gold", paper: "#3B4254", ink: "#EFD58E", wax: "#D2A848", waxText: "#262B38", sky: "#EDE3CF", deco: "#8F7A44", dark: false, pattern: "a" },
  { key: "rose_dust", label: "Rose dust", paper: "#E4C3BC", ink: "#6E2C3A", wax: "#9C4D5A", waxText: "#FFF6F2", sky: "#4A1F2E", deco: "#E0B97A", dark: true, pattern: "c" },
];
export const envelopeColourOf = (key: string | null | undefined) => ENVELOPE_COLOURS.find((c) => c.key === key) ?? ENVELOPE_COLOURS[0];

// What surrounds the envelope on the guest's screen (owner, 27 Nov 2026): the
// system's pick (plain backgrounds get a gold lattice and floral corners,
// painted frames keep their own, memorials stay calm), always the lattice and
// frame, or nothing. Kept in feature_toggles.settings.envelope_deco.
export type EnvelopeDeco = "full" | "plain";
export const ENVELOPE_DECOS: { key: "" | EnvelopeDeco; label: string }[] = [
  { key: "", label: "Chosen for you" }, { key: "full", label: "Pattern and frame" }, { key: "plain", label: "Plain" },
];
export const envelopeDecoOf = (key: unknown): EnvelopeDeco | null => (key === "full" || key === "plain" ? key : null);

// How the envelope is closed (owner's stamp designs, 30 Nov 2026, Heirloom
// stage 2): the gold wax seal with the initials (the original, and the
// default), a red ribbon down the envelope with a wax seal and the initials,
// a burgundy satin bow on a ribbon band with a crown seal, or a red wax
// rosette with two gold-edged ribbon tails. The ribbon and
// bow are pictures (public/art/envelope) that untie when a guest taps.
// Kept in feature_toggles.settings.envelope_seal.
export type EnvelopeSeal = "ribbon" | "bow" | "rosette";
export const ENVELOPE_SEALS: { key: "" | EnvelopeSeal; label: string; line: string }[] = [
  { key: "", label: "Gold wax seal", line: "Your initials in gold wax" },
  { key: "ribbon", label: "Ribbon and wax", line: "A red ribbon, untied when opened" },
  { key: "bow", label: "Satin bow", line: "A burgundy bow with a crown seal" },
  { key: "rosette", label: "Wax rosette", line: "A red wax seal with gold-edged ribbon tails" },
];
export const envelopeSealOf = (key: unknown): EnvelopeSeal | null => (key === "ribbon" || key === "bow" || key === "rosette" ? key : null);

// The envelope's shape (flagship designs, owner 6 Dec 2026): the original landscape envelope
// (front with stamp and address, turns over, flap, card), or a tall one that suits a phone's
// screen: seen from the flap side with the event's name in gold, a wax seal with a sprig tucked
// under it, and the real invitation card rising out of it. Kept in settings.envelope_shape;
// empty = landscape, so nothing published before changes.
export type EnvelopeShape = "portrait";
export const ENVELOPE_SHAPES: { key: "" | EnvelopeShape; label: string; line: string }[] = [
  { key: "", label: "Landscape", line: "Like real post: the front with a stamp, then it turns over and opens" },
  { key: "portrait", label: "Portrait", line: "Tall, to fit a phone: a wax seal, and your real card rising out of it" },
];
export const envelopeShapeOf = (key: unknown): EnvelopeShape | null => (key === "portrait" ? key : null);
// Kinds that start on the portrait envelope (the flagships so far).
export const STARTING_ENV_SHAPE: Record<string, EnvelopeShape> = { christmas: "portrait" };

// What the portrait envelope sits on, per kind of event, and what is tucked under its seal
// (Recraft art, scripts/art/envelope-scenes.mjs). Kinds without one keep the envelope colour's screen.
//
// What bursts out of the seal as it breaks away (owner, 6 Dec 2026: "natural", and a few to choose between for each flagship):
//   sparkle  fine gold and white sparks, like New Year sparklers
//   glow     a soft warm light swelling out of the seal, with slow rays and a few drifting lights
//   petals   petals thrown out, then drifting down and turning as they fall
//   confetti little paper pieces thrown up, then fluttering down
// `fx` is the list for a scene (sparkle alone when it has none); `fxColours` colours its petals and confetti (confetti is multicoloured when not given).
// A scene is found by the border first (a flagship design, such as Blush rose), then by the kind of event.
export type EnvelopeEffect = "sparkle" | "glow" | "petals" | "confetti";
export const ENVELOPE_EFFECTS: EnvelopeEffect[] = ["sparkle", "glow", "petals", "confetti"];
export type EnvelopeScene = { file: string; wide?: string; sprig?: string; dark: boolean; fx?: EnvelopeEffect[]; fxColours?: Partial<Record<"petals" | "confetti", string[]>> };
export const ENVELOPE_SCENES: Record<string, EnvelopeScene> = {
  christmas: { file: "/art/scenes/christmas-table.webp", wide: "/art/scenes/christmas-table-wide.webp", sprig: "/art/scenes/christmas-sprig.webp", dark: true, fx: ["sparkle"] },
  blush_rose: { file: "/art/scenes/blush-table.webp", wide: "/art/scenes/blush-table-wide.webp", sprig: "/art/scenes/blush-sprig.webp", dark: true, fx: ["petals", "glow", "sparkle"],
    fxColours: { petals: ["#FFD9DF", "#F4A3B5", "#E0617F", "#C23B5E", "#F8C1CB", "#9E2748"] } },
  birthday_blooms: { file: "/art/scenes/birthday-table.webp", wide: "/art/scenes/birthday-table-wide.webp", sprig: "/art/scenes/birthday-sprig.webp", dark: true, fx: ["confetti", "sparkle", "glow"],
    fxColours: { confetti: ["#B0185A", "#F26B4F", "#F2B632", "#2BA5C4", "#E2487E", "#D9B35F", "#FFFFFF"] } },
  blue_garden: { file: "/art/scenes/bluegarden-table.webp", wide: "/art/scenes/bluegarden-table-wide.webp", sprig: "/art/scenes/bluegarden-sprig.webp", dark: true, fx: ["petals", "glow", "sparkle"],
    fxColours: { petals: ["#1B3F8F", "#3E6BC4", "#9DB9E3", "#F4F7FB", "#2A55B0", "#D9B35F"] } },
  bubbly_blooms: { file: "/art/scenes/peony-table.webp", wide: "/art/scenes/peony-table-wide.webp", sprig: "/art/scenes/peony-sprig.webp", dark: true, fx: ["sparkle", "glow", "confetti"],
    fxColours: { confetti: ["#D9B35F", "#F2D58A", "#8E1426", "#C9A8E0", "#FFFFFF", "#B0185A"] } },
  bubbly_roses: { file: "/art/scenes/rosebub-table.webp", wide: "/art/scenes/rosebub-table-wide.webp", sprig: "/art/scenes/rosebub-sprig.webp", dark: true, fx: ["petals", "sparkle", "glow"],
    fxColours: { petals: ["#FFE9E4", "#F4C6C9", "#E8A3B0", "#F2DDA0", "#F8D9C4", "#D9B35F"] } },
  gold_balloons: { file: "/art/scenes/balloons-table.webp", wide: "/art/scenes/balloons-table-wide.webp", sprig: "/art/scenes/balloons-sprig.webp", dark: true, fx: ["confetti", "sparkle", "glow"],
    fxColours: { confetti: ["#D9B35F", "#F2D58A", "#FFFFFF", "#B8862B", "#1B3F8F", "#E8C468"] } },
  lantern_gifts: { file: "/art/scenes/lanterns-table.webp", wide: "/art/scenes/lanterns-table-wide.webp", sprig: "/art/scenes/lanterns-sprig.webp", dark: true, fx: ["glow", "petals", "sparkle"],
    fxColours: { petals: ["#F28A1E", "#E8650F", "#F7B33C", "#C0283F", "#D9B35F", "#FFD27A"] } },
  himalayan_blooms: { file: "/art/scenes/hmb-table.webp", wide: "/art/scenes/hmb-table-wide.webp", sprig: "/art/scenes/hmb-sprig.webp", dark: true, fx: ["petals", "glow", "sparkle"],
    fxColours: { petals: ["#2F6FC4", "#5C93DB", "#A31F3F", "#7E1230", "#F4F7FB", "#D9B35F"] } },
  marigold_cascade: { file: "/art/scenes/mgcascade-table.webp", wide: "/art/scenes/mgcascade-table-wide.webp", sprig: "/art/scenes/mgcascade-sprig.webp", dark: true, fx: ["petals", "glow", "sparkle"],
    fxColours: { petals: ["#F28A1E", "#E8650F", "#F7B33C", "#C0283F", "#F4A3B5", "#D9B35F"] } },
  marigold_toran: { file: "/art/scenes/mgtoran-table.webp", wide: "/art/scenes/mgtoran-table-wide.webp", sprig: "/art/scenes/mgtoran-sprig.webp", dark: true, fx: ["petals", "glow", "sparkle"],
    fxColours: { petals: ["#F28A1E", "#F7B33C", "#E8650F", "#C0283F", "#F4A3B5", "#D9B35F"] } },
  crimson_dahlia: { file: "/art/scenes/dahlia-table.webp", wide: "/art/scenes/dahlia-table-wide.webp", sprig: "/art/scenes/dahlia-sprig.webp", dark: true, fx: ["petals", "glow", "sparkle"],
    fxColours: { petals: ["#C0283F", "#8E1426", "#E0485A", "#6E0C1C", "#D9B35F", "#A8172E"] } },
};
// Shared tables for designs and kinds that have no scene of their own (17 Dec 2026: before this, their portrait
// envelope stood on a plain cream screen). The dinner table has champagne, so it is never given to the Nepali
// family rites (Bratabandha, ceremonies), community evenings, melas, weddings, birthdays or parties.
const DINNER: EnvelopeScene = { file: "/art/scenes/dinner-table.webp", wide: "/art/scenes/dinner-table-wide.webp", dark: true, fx: ["sparkle", "glow"] };
Object.assign(ENVELOPE_SCENES, {
  corporate: DINNER,
  "new-year": { file: "/art/scenes/newyear-table.webp", wide: "/art/scenes/newyear-table-wide.webp", dark: true, fx: ["sparkle", "confetti", "glow"],
    fxColours: { confetti: ["#D9B35F", "#F2D58A", "#C9CED6", "#FFFFFF", "#B8862B", "#8FA3C7"] } },
  reunion: { file: "/art/scenes/reunion-table.webp", wide: "/art/scenes/reunion-table-wide.webp", dark: false, fx: ["glow", "sparkle"] },
  sport: { file: "/art/scenes/football-table.webp", wide: "/art/scenes/football-table-wide.webp", dark: true, fx: ["confetti", "sparkle"],
    fxColours: { confetti: ["#D9B35F", "#F2D58A", "#1B2A4A", "#FFFFFF", "#B8862B", "#2C3E66"] } },
  // spread round so one table doesn't show everywhere (owner, 17 Dec 2026)
  engagement: ENVELOPE_SCENES.blush_rose, anniversary: ENVELOPE_SCENES.blue_garden,
  ceremony: ENVELOPE_SCENES.marigold_toran, bratabandha: ENVELOPE_SCENES.marigold_toran,
  community: ENVELOPE_SCENES.marigold_cascade, mela: ENVELOPE_SCENES.marigold_cascade,
  charity: ENVELOPE_SCENES.gold_balloons,
  // every other border of these kinds (owner, 17 Dec 2026), tables with no drink on them, so they suit any culture
  wedding: ENVELOPE_SCENES.crimson_dahlia, birthday: ENVELOPE_SCENES.gold_balloons, party: ENVELOPE_SCENES.gold_balloons,
  pasni: ENVELOPE_SCENES.marigold_cascade, lhosar: ENVELOPE_SCENES.himalayan_blooms,
});
// Tables chosen by the colour set, between the border's and the kind's (17 Dec 2026): the Emerald & gold
// wedding shares its Imperial gold frame with Heirloom ivory, so its colours pick the table.
const EMERALD_TABLE: EnvelopeScene = { file: "/art/scenes/emerald-table.webp", wide: "/art/scenes/emerald-table-wide.webp", dark: true, fx: ["petals", "glow", "sparkle"],
  fxColours: { petals: ["#FFFFFF", "#F4F1E6", "#E9E2CC", "#D9B35F", "#F8F4EA", "#CFE3D4"] } };
const PALETTE_SCENES: Record<string, EnvelopeScene> = { emerald_foil: EMERALD_TABLE };
// Heirloom ivory (gold ornament on ivory) sits on a pale linen table with pearls and lit candles (owner, 17 Dec 2026).
const IVORY_LINEN: EnvelopeScene = { file: "/art/scenes/ivory-linen-table.webp", wide: "/art/scenes/ivory-linen-table-wide.webp", dark: false, fx: ["sparkle", "glow"] };
export const envelopeSceneOf = (border: string | null | undefined, typeKey: string | null | undefined, palette?: string | null): EnvelopeScene | undefined =>
  ((border === "imperial_gold" && palette === "heirloom_ivory") || border === "frame_champagne") && IVORY_LINEN || (border && ENVELOPE_SCENES[border]) || (palette && PALETTE_SCENES[palette]) || (typeKey && ENVELOPE_SCENES[typeKey]) || undefined;

export const MUSIC: Track[] = [
  { key: "happy_birthday", name: "Happy Birthday", line: "A cheerful party tune", file: "/music/happy-birthday-1.m4a", seconds: 69, loop: [0, 67.4],
    kinds: ["birthday", "party", "pasni"] },
  { key: "merry_christmas", name: "We Wish You a Merry Christmas", line: "Bright and festive", file: "/music/merry-christmas-1.m4a", seconds: 68, loop: [1.4, 67.6],
    kinds: ["christmas", "new-year"] },
  { key: "wedding_vows", name: "Wedding vows", line: "Soft and romantic, no words", file: "/music/wedding-vows-1.m4a", seconds: 190, loop: [0, 189.3],
    kinds: ["wedding", "engagement", "anniversary", "ceremony", "bratabandha"] },
];
export const musicOf = (key: string | null | undefined) => MUSIC.find((m) => m.key === key) ?? null;
// The tune a new event starts with, only where it plainly fits (a birthday
// gets Happy Birthday; a house-warming or New Year's Eve starts quiet). The
// host can choose any tune, or none, in Look › Envelope & music.
// Moving decorations around the photo (owner, 20 Nov 2026: "a subtle wave
// splashing out or a bubbly ring, for some templates, so their photo feels
// special"). Drawn in CSS in the event's own colours (event-view.css
// .ev-ringFx). In feature_toggles.settings.photo_ring. Still when the phone
// asks for less motion.
// 1 Dec 2026 (owner): Bubbles became Balloons, Hearts and Confetti were added,
// and the effects reach every photo shape that suits them. The halo and
// ripples follow the photo's outline, so they need a shape with one; the
// floating ones (balloons, stars, hearts, confetti) drift over any shape.
// Memorials keep only the quiet ones (`quiet`). An older "bubbles" is read as
// balloons, so nothing already saved needs changing.
export type Wreath = "wreath_rose" | "wreath_marigold" | "wreath_holly" | "wreath_forgetmenot";
export type PhotoRing = "glow" | "ripple" | "balloons" | "sparkle" | "hearts" | "confetti" | Wreath;
const OUTLINE_SHAPES: PhotoStyle[] = ["arch", "heart", "polaroid", "oval", "scatter", "circle"];
const ALL_SHAPES: PhotoStyle[] = ["hero", "polaroid", "heart", "split", "arch", "oval", "fade", "curve", "scatter", "circle"];
// Wreaths (18 Dec 2026, the owner's painted branches, scripts/art/wreath-branches.mjs): still pictures round
// a round photo, stored like the moving decorations. Only on a round photo, and only with a calm border: on a
// painted design they would fight the painting, so they aren't drawn there.
export const WREATHS: { key: Wreath; name: string; art: string; quiet: boolean }[] = [
  { key: "wreath_rose", name: "Roses", art: "/art/wreath/rose.webp", quiet: true },
  { key: "wreath_marigold", name: "Marigold", art: "/art/wreath/marigold.webp", quiet: true },
  { key: "wreath_holly", name: "Holly", art: "/art/wreath/holly.webp", quiet: false },
  { key: "wreath_forgetmenot", name: "Forget-me-not", art: "/art/wreath/forgetmenot.webp", quiet: true },
];
export const wreathOf = (key: unknown) => WREATHS.find((w) => w.key === key) ?? null;
export const PHOTO_RINGS: { key: PhotoRing; name: string; line: string; shapes: PhotoStyle[]; quiet: boolean }[] = [
  { key: "glow", name: "Glow", line: "A soft halo in the event's colours, slowly turning", shapes: OUTLINE_SHAPES, quiet: true },
  { key: "ripple", name: "Ripples", line: "Gentle waves spreading out from the photo", shapes: ["arch", "heart", "polaroid", "oval", "circle"], quiet: false },
  { key: "balloons", name: "Balloons", line: "Little balloons in your colours, floating up", shapes: ALL_SHAPES, quiet: false },
  { key: "sparkle", name: "Shining stars", line: "Tiny stars twinkling over the photo", shapes: ALL_SHAPES, quiet: true },
  { key: "hearts", name: "Hearts", line: "Pink and red hearts floating up", shapes: ALL_SHAPES, quiet: false },
  { key: "confetti", name: "Confetti", line: "Bits of confetti in your colours, drifting down", shapes: ALL_SHAPES, quiet: false },
  ...WREATHS.map((w) => ({ key: w.key, name: `${w.name} wreath`, line: "A painted wreath round your round photo", shapes: ["circle"] as PhotoStyle[], quiet: w.quiet })),
];
export const photoRingOf = (key: unknown): PhotoRing | null => {
  const k = key === "bubbles" ? "balloons" : key;
  return PHOTO_RINGS.find((r) => r.key === k)?.key ?? null;
};
export const ringFits = (ring: PhotoRing | null, style: PhotoStyle) =>
  !!ring && !!PHOTO_RINGS.find((r) => r.key === ring)?.shapes.includes(style);
// Shapes the photo is drawn inside a wrapper for (the rest carry the effect inside the photo).
export const RING_WRAPPED: PhotoStyle[] = OUTLINE_SHAPES;
// May a memorial have this one? (Only the quiet ones.)
export const ringForMemorial = (ring: PhotoRing | null) => !!ring && !!PHOTO_RINGS.find((r) => r.key === ring)?.quiet;
// The decoration a new event starts with, where one suits it. The host can
// change or switch it off in Look › Around the photo.
export const STARTING_RING: Record<string, PhotoRing> = {
  wedding: "glow", engagement: "hearts", anniversary: "hearts", birthday: "balloons", pasni: "sparkle", bratabandha: "sparkle",
};

export const STARTING_MUSIC: Record<string, string> = {
  birthday: "happy_birthday", christmas: "merry_christmas", wedding: "wedding_vows", engagement: "wedding_vows", anniversary: "wedding_vows",
};
// This kind's own tunes first.
export const musicFor = (eventType: string | null | undefined) =>
  [...MUSIC].sort((a, b) => Number(b.kinds.includes(eventType ?? "")) - Number(a.kinds.includes(eventType ?? "")));

// A gentle moving effect over the page (0004 and 0033, events.effect). Only when
// Motion is on, never on the builder's small copies, and never for people who
// have asked their phone for less motion.
export type EffectKey = "none" | "snow" | "fireworks" | "petals" | "roses" | "confetti" | "sparkle";
export const EFFECTS: { key: EffectKey; name: string; line: string }[] = [
  { key: "none", name: "None", line: "Still and calm" },
  { key: "snow", name: "Snow", line: "Soft snow drifting down" },
  { key: "fireworks", name: "Fireworks", line: "Bursts of light, now and then" },
  { key: "petals", name: "Marigold petals", line: "Petals falling, as at Tihar and weddings" },
  { key: "roses", name: "Rose petals", line: "Soft rose petals falling" },
  { key: "confetti", name: "Confetti", line: "A shower of party colours" },
  { key: "sparkle", name: "Gold sparkle", line: "Small gold lights that twinkle" },
];

// ─────────────────────────────── Languages ───────────────────────────────

export const LANGUAGES: { code: string; name: string; native: string; ready: boolean; ai: string; sample: string }[] = [
  { code: "en", name: "English", native: "English", ready: true, ai: "British English", sample: "Aa" },
  { code: "ne", name: "Nepali", native: "नेपाली", ready: true, ai: "Nepali in Devanagari script", sample: "अ" },
  { code: "ne-Latn", name: "Nepali in English letters", native: "Nepali (Roman)", ready: true, ai: "Nepali written in English (Roman) letters", sample: "Aa" },
  { code: "hi", name: "Hindi", native: "हिन्दी", ready: false, ai: "Hindi in Devanagari script", sample: "अ" },
  { code: "hi-Latn", name: "Hindi in English letters", native: "Hindi (Roman)", ready: false, ai: "Hindi written in English (Roman) letters, the way people spell it in messages", sample: "Aa" },
  { code: "pa", name: "Punjabi", native: "ਪੰਜਾਬੀ", ready: false, ai: "Punjabi in Gurmukhi script", sample: "ਅ" },
  { code: "pa-Latn", name: "Punjabi in English letters", native: "Punjabi (Roman)", ready: false, ai: "Punjabi written in English (Roman) letters, the way people spell it in messages", sample: "Aa" },
  { code: "gu", name: "Gujarati", native: "ગુજરાતી", ready: false, ai: "Gujarati", sample: "અ" },
  { code: "bn", name: "Bengali", native: "বাংলা", ready: false, ai: "Bengali", sample: "অ" },
  { code: "ta", name: "Tamil", native: "தமிழ்", ready: false, ai: "Tamil", sample: "அ" },
  { code: "tl", name: "Tagalog (Filipino)", native: "Tagalog", ready: false, ai: "Tagalog (Filipino)", sample: "Aa" },
  { code: "pl", name: "Polish", native: "Polski", ready: false, ai: "Polish", sample: "Ąa" },
  { code: "ro", name: "Romanian", native: "Română", ready: false, ai: "Romanian (with the correct letters ă â î ș ț)", sample: "Șa" },
  { code: "pt", name: "Portuguese", native: "Português", ready: false, ai: "Portuguese (plain wording understood in both Portugal and Brazil)", sample: "Ãa" },
  { code: "es", name: "Spanish", native: "Español", ready: false, ai: "Spanish (plain wording understood in both Spain and Latin America)", sample: "Ñá" },
  { code: "it", name: "Italian", native: "Italiano", ready: false, ai: "Italian", sample: "Àa" },
];

export function language(code: string | undefined) {
  return LANGUAGES.find((l) => l.code === code);
}

export const TONES = ["Warm and welcoming", "Formal and elegant", "Fun and playful", "Festive and joyful", "Sporty and energetic", "Gentle and respectful"];

// ─────────────────────────────── Venue and organiser ───────────────────────────────

export const PARKING_OPTIONS: { key: Parking; label: string; line: string }[] = [
  { key: "free", label: "Free car park", line: "Guests park free on site" },
  { key: "paid", label: "Paid parking", line: "A charge applies" },
  { key: "street", label: "Street parking", line: "Park on nearby roads" },
  { key: "none", label: "No parking", line: "Suggest a bus, train or taxi" },
];

export const ORGANISER_TYPES: { key: string; label: string }[] = [
  { key: "community_group", label: "Community group" },
  { key: "club", label: "Club or society" },
  { key: "charity", label: "Charity" },
  { key: "armed_forces", label: "Armed forces or veterans' association" },
  { key: "faith", label: "Faith group (temple, gurdwara, church, mosque)" },
  { key: "business", label: "Business" },
  { key: "individual", label: "An individual" },
  { key: "family", label: "A family" },
];

// Food needs guests can tick when they reply (owner, 22 Nov 2026; 0014). The
// keys are checked by submit_rsvp in the database too: change both together.
// Some say something about health or beliefs, so the form says only the hosts
// see them, and they're optional (privacy page: explicit consent).
export const FOOD_NEEDS = [
  { key: "vegetarian", label: "Vegetarian", icon: "🌱" },
  { key: "vegan", label: "Vegan", icon: "🥦" },
  { key: "halal", label: "Halal", icon: "🍖" },
  { key: "gluten_free", label: "Gluten-free", icon: "🌾" },
  { key: "nut_allergy", label: "Nut allergy", icon: "🥜" },
  { key: "dairy_free", label: "Dairy-free", icon: "🥛" },
] as const;
export type FoodNeed = (typeof FOOD_NEEDS)[number]["key"];
// Only known keys, each once, in the list's order.
export function foodNeedsOf(x: unknown): FoodNeed[] {
  const got = Array.isArray(x) ? x : [];
  return FOOD_NEEDS.map((f) => f.key).filter((k) => got.includes(k));
}
export const foodLabel = (k: FoodNeed) => FOOD_NEEDS.find((f) => f.key === k)?.label ?? k;
