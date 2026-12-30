// Builder 2.0 (/new): what each kind of event asks, and the quick choices it
// offers. Few, popular, commonly used options; anything else can be typed.
// Owner, 15 Nov 2026: "not too many choices but adjustable, with a few very
// popular and commonly used options in each".
//
// Also here: the bold event-type tiles, complete ready-made looks to swipe
// through, a timed day plan for each kind, popular dishes, and ready-made
// words that are there instantly (the AI writes better ones once signed in).

import type { IconName } from "@/components/icons";
import { clampText, COPY_FIELDS, COPY_KEYS, type EventCopy } from "@/lib/ai/copy";
import { BORDERS, EVENT_TYPES, FRAME_IDS, FRAME_SETS, backdropFor, eventType, isRetired, type BorderKey, type FrameId, type FrameSet, type PhotoStyle, type Template, type TextStyle, isStationery, type PhotoRing } from "@/lib/catalog";
import { slugify, type Draft } from "@/lib/draft";

// ─────────────── The event-type tiles ───────────────

// Each kind of event gets a picture and two colours, so the first screen is bold.
export const TYPE_ART: Record<string, { icon: IconName; from: string; to: string }> = {
  birthday: { icon: "cake", from: "#ff8a3d", to: "#ff3d7f" },
  pasni: { icon: "bowl", from: "#ffc53d", to: "#ff7a1a" },
  party: { icon: "balloon", from: "#b14dff", to: "#ff4fa3" },
  ceremony: { icon: "sparkle", from: "#6a5cff", to: "#b38cff" },
  wedding: { icon: "rings", from: "#e8336a", to: "#9b1d4a" },
  engagement: { icon: "heart", from: "#ff5c8a", to: "#c2185b" },
  anniversary: { icon: "heart", from: "#d63384", to: "#7b2cbf" },
  bratabandha: { icon: "star", from: "#f59e0b", to: "#b45309" },
  reunion: { icon: "people", from: "#22a6b3", to: "#1e6fd9" },
  corporate: { icon: "briefcase", from: "#3d5afe", to: "#1a237e" },
  mela: { icon: "flag", from: "#ff9800", to: "#e91e63" },
  sport: { icon: "trophy", from: "#2ecc71", to: "#0b8a5f" },
  charity: { icon: "heart", from: "#26c6da", to: "#00838f" },
  community: { icon: "people", from: "#29b6f6", to: "#5e35b1" },
  memorial: { icon: "flower", from: "#8d8ab5", to: "#4a4870" },
  christmas: { icon: "tree", from: "#2e9d5b", to: "#c62828" },
  "new-year": { icon: "sparkle", from: "#ffca28", to: "#5e35b1" },
  lhosar: { icon: "flag", from: "#1f5fbf", to: "#c8102e" },
};
export const FIRST_TYPES = ["birthday", "wedding", "pasni", "christmas", "new-year", "lhosar", "party", "memorial"];
export const MORE_TYPES = EVENT_TYPES.map((t) => t.key).filter((k) => !FIRST_TYPES.includes(k));

// ─────────────── Complete looks ───────────────
// Colours, border, letters, layout and photo shape chosen together, so the
// host chooses once instead of six times.

// `envelope`: a flagship look also brings its own envelope (the tall one, in its own colour) and, through its border, its own scene and opening effects.
export type Look = { key: string; name: string; palette: string; border: BorderKey; textStyle: TextStyle; template: Template; photoStyle: PhotoStyle; envelope?: { shape: string; colour: string }; ring?: PhotoRing; backdrop?: string };
// Royal red & gold and Regimental (owner, 16 Nov 2026): in the style of the
// community's favourite printed cards, and for regimental days.
const ROYAL: Look = { key: "sindoor", name: "Royal red & gold", palette: "sindoor", border: "royal", textStyle: "heritage", template: "classic", photoStyle: "heart" };
const REGIMENT: Look = { key: "regiment", name: "Regimental", palette: "regimental", border: "khukuri", textStyle: "formal", template: "classic", photoStyle: "hero" };
// Executive blue (owner, 30 Nov 2026): deep-blue gradient, white bold serif and fine gold lines; the corporate look, there for every event.
const EXECUTIVE: Look = { key: "executive", name: "Executive blue", palette: "executive_blue", border: "executive", textStyle: "executive", template: "classic", photoStyle: "hero" };
// The Heirloom collection (owner, 30 Nov 2026): four premium looks with gold foil lettering and a fine gold frame. Heirloom ivory is the one every new celebration starts on (2-minute promise); the others are one tap away.
export const HEIRLOOM: Look = { key: "heirloom", name: "Heirloom ivory", palette: "heirloom_ivory", border: "imperial_gold", textStyle: "gold_foil", template: "classic", photoStyle: "arch" };
const RUBY: Look = { key: "ruby", name: "Ruby & gold", palette: "ruby_foil", border: "imperial_gold", textStyle: "gold_foil", template: "classic", photoStyle: "arch" };
const EMERALD: Look = { key: "emerald", name: "Emerald & gold", palette: "emerald_foil", border: "imperial_gold", textStyle: "gold_foil", template: "classic", photoStyle: "arch" };
const ROYAL_NAVY: Look = { key: "royal_navy", name: "Royal navy & gold", palette: "royal_navy_foil", border: "imperial_gold", textStyle: "gold_foil", template: "classic", photoStyle: "arch" };
// Blush rose (flagship 2, owner, 6 Dec 2026): blush and dusty-rose roses, burgundy brush script, fine gold frame; its tall envelope is Rose dust on a wine-velvet table.
export const BLUSH_ROSE: Look = { key: "blush_rose", name: "Blush rose", palette: "blush_rose", border: "blush_rose", textStyle: "brush_script", template: "classic", photoStyle: "arch",
  envelope: { shape: "portrait", colour: "rose_dust" } };
// Crimson dahlia (flagship 3, owner, 6 Dec 2026): deep crimson dahlias and gilded leaves on warm cream, crimson copperplate script; its tall envelope is Ivory and gold on a walnut table.
export const CRIMSON_DAHLIA: Look = { key: "crimson_dahlia", name: "Crimson dahlia", palette: "crimson_dahlia", border: "crimson_dahlia", textStyle: "copperplate", template: "classic", photoStyle: "arch",
  envelope: { shape: "portrait", colour: "ivory" } };
// Blue garden (flagship 4, owner, 6 Dec 2026): deep blue hydrangeas and delphinium with white anemones and gold leaves on cool white, cobalt garden script; its tall envelope is Ivory and gold on a midnight-blue velvet table.
export const BLUE_GARDEN: Look = { key: "blue_garden", name: "Blue garden", palette: "blue_garden", border: "blue_garden", textStyle: "garden_script", template: "classic", photoStyle: "arch",
  envelope: { shape: "portrait", colour: "ivory" } };
// Birthday blooms (flagship 5, owner, 6 Dec 2026): sunflowers, zinnias and dahlias in bold colours with gold ribbons on warm cream, raspberry party script; its tall envelope is Ivory and gold on a plum velvet table with confetti.
export const BIRTHDAY_BLOOMS: Look = { key: "birthday_blooms", name: "Birthday blooms", palette: "birthday_blooms", border: "birthday_blooms", textStyle: "party_script", template: "classic", photoStyle: "arch",
  envelope: { shape: "portrait", colour: "ivory" } };
// Marigold cascade (Pasni) and Himalayan blooms (Lhosar), owner, 9 Dec 2026: premium borders made for those two kinds, so they are offered
// to those kinds only (`KIND_LOOKS`), each in a light and a deep colourway. Their tall envelopes are Royal red (Pasni) and Midnight blue (Lhosar).
export const MARIGOLD_CASCADE: Look = { key: "marigold_cascade", name: "Marigold cascade", palette: "marigold_cascade", border: "marigold_cascade", textStyle: "brush_script", template: "classic", photoStyle: "arch",
  envelope: { shape: "portrait", colour: "royal_red" } };
export const MARIGOLD_RUBY: Look = { key: "marigold_ruby", name: "Marigold on ruby", palette: "ruby_foil", border: "marigold_cascade", textStyle: "gold_foil", template: "classic", photoStyle: "arch",
  envelope: { shape: "portrait", colour: "royal_red" } };
export const MARIGOLD_TORAN: Look = { key: "marigold_toran", name: "Marigold toran", palette: "marigold_cascade", border: "marigold_toran", textStyle: "brush_script", template: "classic", photoStyle: "arch",
  envelope: { shape: "portrait", colour: "royal_red" } };
export const TORAN_RUBY: Look = { key: "toran_ruby", name: "Toran on ruby", palette: "ruby_foil", border: "marigold_toran", textStyle: "gold_foil", template: "classic", photoStyle: "arch",
  envelope: { shape: "portrait", colour: "royal_red" } };
export const HIMALAYAN_BLOOMS: Look = { key: "himalayan_blooms", name: "Himalayan blooms", palette: "himalayan_blooms", border: "himalayan_blooms", textStyle: "copperplate", template: "classic", photoStyle: "arch",
  envelope: { shape: "portrait", colour: "midnight" } };
export const HIMALAYAN_NIGHT: Look = { key: "himalayan_night", name: "Himalayan night", palette: "royal_navy_foil", border: "himalayan_blooms", textStyle: "gold_foil", template: "classic", photoStyle: "arch",
  envelope: { shape: "portrait", colour: "midnight" } };
export const WOVEN_DHAKA: Look = { key: "woven_dhaka", name: "Woven Dhaka", palette: "dhaka", border: "woven_dhaka", textStyle: "heritage", template: "classic", photoStyle: "arch",
  envelope: { shape: "portrait", colour: "royal_red" } };
export const CARVED_WINDOW: Look = { key: "carved_window", name: "Carved window", palette: "walnut_gold", border: "carved_window", textStyle: "heritage", template: "classic", photoStyle: "arch",
  envelope: { shape: "portrait", colour: "royal_red" } };
export const DHAKA_RIBBONS: Look = { key: "dhaka_ribbons", name: "Dhaka ribbons", palette: "dhaka_slate", border: "dhaka_ribbons", textStyle: "heritage", template: "classic", photoStyle: "arch",
  envelope: { shape: "portrait", colour: "royal_red" } };
export const DHAKA_FRAME: Look = { key: "dhaka_frame", name: "Dhaka frame", palette: "royal_navy_foil", border: "dhaka_frame", textStyle: "heritage", template: "classic", photoStyle: "arch",
  envelope: { shape: "portrait", colour: "royal_red" } };
export const PEACOCK_WINDOW: Look = { key: "peacock_window", name: "Peacock window", palette: "walnut_gold", border: "peacock_window", textStyle: "heritage", template: "classic", photoStyle: "arch",
  envelope: { shape: "portrait", colour: "royal_red" } };
export const MITHILA_PEACOCKS: Look = { key: "mithila_peacocks", name: "Mithila peacocks", palette: "heirloom_ivory", border: "mithila_peacocks", textStyle: "heritage", template: "classic", photoStyle: "arch",
  envelope: { shape: "portrait", colour: "royal_red" } };
export const LILY_ARCH: Look = { key: "lily_arch", name: "Lily arch", palette: "calm", border: "lily_arch", textStyle: "formal", template: "classic", photoStyle: "arch" };
export const WHITE_LOTUS: Look = { key: "white_lotus", name: "White lotus", palette: "calm", border: "white_lotus", textStyle: "formal", template: "classic", photoStyle: "arch" };
export const WHITE_LILIES: Look = { key: "white_lilies", name: "White lilies", palette: "calm", border: "white_lilies", textStyle: "formal", template: "classic", photoStyle: "arch" };
export const BABY_MOON: Look = { key: "baby_moon", name: "Moon and clouds", palette: "lilac_gold", border: "baby_moon", textStyle: "party_script", template: "classic", photoStyle: "arch" };
// Teddy party (16 Dec 2026): the owner’s picture, for children’s birthdays; Birthday blooms stays the default.
export const TEDDY_PARTY: Look = { key: "teddy_party", name: "Teddy party", palette: "lilac_gold", border: "teddy_party", textStyle: "party_script", template: "classic", photoStyle: "arch" };
// Tihar lamps (16 Dec 2026): the owner’s picture, on cream or on the Tihar night colours.
const TIHAR = (key: string, name: string, palette: string): Look => ({ key, name, palette, border: "tihar_lamps", textStyle: "brush_script", template: "classic", photoStyle: "arch",
  envelope: { shape: "portrait", colour: "royal_red" } });
export const TIHAR_LAMPS = TIHAR("tihar_lamps", "Tihar lamps", "marigold_cascade");
export const TIHAR_LAMPS_NIGHT = TIHAR("tihar_night_lamps", "Tihar night", "tihar_night");
// Eid lanterns (16 Dec 2026): the owner’s picture, on cream or on deep emerald.
const EID = (key: string, name: string, palette: string): Look => ({ key, name, palette, border: "eid_lanterns", textStyle: "copperplate", template: "classic", photoStyle: "arch",
  envelope: { shape: "portrait", colour: "emerald" } });
export const EID_LANTERNS = EID("eid_lanterns", "Eid lanterns", "heirloom_ivory");
export const EID_LANTERNS_NIGHT = EID("eid_night_lanterns", "Eid night", "emerald_foil");
// Christmas: the bow stays first (the default); the two from the owner's pictures follow it.
const XMAS = (key: string, name: string, palette: string, border: BorderKey): Look => ({ key, name, palette, border, textStyle: "calligraphy", template: "festive", photoStyle: "arch" });
const CHRISTMAS_LOOKS = [XMAS("own", "Christmas bow", "christmas_ivory", "christmas_bow"), XMAS("christmas_lights", "Christmas lights", "emerald_gold", "christmas_lights"), XMAS("winter_watercolour", "Winter watercolour", "christmas_ivory", "winter_watercolour")];
// New Year: the kind's own look stays first; the owner's two pictures follow it.
const NY = (key: string, name: string, border: BorderKey): Look => ({ key, name, palette: "new_year_navy", border, textStyle: "contemporary", template: "festive", photoStyle: "arch" });
export const NYP = (key: string, name: string, border: BorderKey, palette: string, textStyle: Look["textStyle"] = "contemporary"): Look => ({ key, name, palette, border, textStyle, template: "festive", photoStyle: "arch" });
// The greeting card's gala look (31 Dec 2026): starry sapphire velvet, gold foil letters, the champagne fireworks border and a midnight-blue envelope.
export const NEW_YEAR_GALA: Look = { key: "new_year_gala", name: "New Year gala", palette: "royal_navy_foil", border: "champagne_fireworks", textStyle: "gold_foil", template: "festive", photoStyle: "arch", backdrop: "star_sapphire", envelope: { shape: "portrait", colour: "midnight" } };
export const NEW_YEAR_LOOKS = [NY("own", "New Year night", "night_fireworks"), NY("champagne_fireworks", "Champagne fireworks", "champagne_fireworks"), NY("colour_fireworks", "Colour fireworks", "colour_fireworks"),
  NYP("skyline_fireworks", "Skyline fireworks", "skyline_fireworks", "plum_foil"), NYP("sparklers", "Sparklers", "sparklers", "new_year_navy", "gold_foil"),
  NYP("disco_confetti", "Disco ball and confetti", "disco_confetti", "citrus", "playful"), NYP("lantern_sky", "Lantern sky", "lantern_sky", "ruby_foil", "copperplate")];
// Four painted on cream (16 Dec 2026), from the owner's pictures; no default changed.
const CREAM = (key: BorderKey, name: string, palette: string, textStyle: Look["textStyle"]): Look => ({ key, name, palette, border: key, textStyle, template: "classic", photoStyle: "arch" });
export const BIRTHDAY_CAKE = CREAM("birthday_cake", "Birthday cake", "lilac_gold", "party_script");
export const SPRING_GARDEN = CREAM("spring_garden", "Spring garden", "blush_rose", "brush_script");
export const BOUGAINVILLEA = CREAM("bougainvillea", "Bougainvillea", "heirloom_ivory", "copperplate");
export const FRANGIPANI = CREAM("frangipani", "Frangipani and hibiscus", "heirloom_ivory", "gold_foil");
// The two Lhosar pictures (16 Dec 2026). Tamu (Gurung) and Tamang art is never mixed.
export const TAMU_LHOSAR = CREAM("tamu_lhosar", "Tamu Lhosar", "heirloom_ivory", "copperplate");
export const GURUNG_LHOSAR = CREAM("gurung_lhosar", "Gurung dancers", "heirloom_ivory", "copperplate");
export const GURUNG_FLAGS = CREAM("gurung_flags", "Rhododendrons and flags", "himalayan_blooms", "copperplate");
export const TAMANG_LHOSAR = CREAM("tamang_lhosar", "Tamang Lhosar", "himalayan_blooms", "copperplate");
// From the owner's pictures (17 Dec 2026); no default changed.
export const DIWALI_DIYAS = CREAM("diwali_diyas", "Diyas and marigolds", "marigold_cascade", "brush_script");
export const DIWALI_NIGHT: Look = { ...CREAM("diwali_diyas", "Diwali night", "tihar_night", "brush_script"), key: "diwali_night" };
export const PEACOCK_DIYAS = CREAM("peacock_diyas", "Peacocks and diyas", "heirloom_ivory", "heritage");
export const EID_MOSAIC = CREAM("eid_mosaic", "Eid mosaic", "heirloom_ivory", "copperplate");
export const EID_JALI = CREAM("eid_jali", "Eid jali arch", "heirloom_ivory", "copperplate");
export const EID_JASMINE = CREAM("eid_jasmine", "Jasmine arch", "heirloom_ivory", "copperplate");
export const EID_JASMINE_NIGHT: Look = { ...CREAM("eid_jasmine", "Jasmine night", "royal_navy_foil", "copperplate"), key: "eid_jasmine_night" };
export const DHAKA_WEAVE = CREAM("dhaka_weave", "Dhaka weave", "dhaka", "heritage");
export const MITHILA_BAND = CREAM("mithila_band", "Mithila band", "heirloom_ivory", "heritage");
export const HELPING_HANDS = CREAM("helping_hands", "Helping hands", "navy_gold", "executive");
export const DECO_FANS = CREAM("deco_fans", "Deco fans", "heirloom_ivory", "executive");
export const DECO_FANS_NIGHT: Look = { ...CREAM("deco_fans", "Deco night", "executive_midnight", "executive"), key: "deco_fans_night" };
export const DECO_ARCHES = CREAM("deco_arches", "Deco arches", "heirloom_ivory", "executive");
export const BABY_ELEPHANTS = CREAM("baby_elephants", "Baby elephants", "lilac_gold", "party_script");
// Dahlia relief (Suites, 24 Dec 2026): not yet in any kind's own list; seen in /studio first.
export const DAHLIA_RELIEF = CREAM("dahlia_relief", "Dahlia relief", "crimson_dahlia", "copperplate");
export const DAHLIA_RELIEF_CORNERS = CREAM("dahlia_relief_corners", "Dahlia relief · four corners", "crimson_dahlia", "copperplate");
export const DAHLIA_RELIEF_CROWN = CREAM("dahlia_relief_crown", "Dahlia relief · crown", "crimson_dahlia", "copperplate");
// Full paper-flower frames (28 Dec 2026): one look per design, made from the registry in lib/catalog.ts (FRAME_SETS).
export const frameLook = (id: FrameId): Look => { const f: FrameSet = FRAME_SETS[id]; return { ...CREAM(`frame_${id}` as BorderKey, f.name, f.palette, f.text as Look["textStyle"]), ...(f.backdrop ? { backdrop: f.backdrop } : {}) }; };   // a jewel frame also starts on its velvet (29 Dec 2026)
export const MOON_BLOSSOMS = CREAM("moon_blossoms", "Moon and blossoms", "lilac_gold", "party_script");
export const MOON_BLOSSOMS_NIGHT: Look = { ...CREAM("moon_blossoms", "Moon and blossoms at night", "starlight_midnight", "party_script"), key: "moon_blossoms_night" };
// Second batch from the owner's pictures (17 Dec 2026, traditional/); no default changed.
export const ENGAGEMENT_RINGS = CREAM("engagement_rings", "Rings and roses", "blush_rose", "brush_script");
export const ENGAGEMENT_RINGS_NIGHT: Look = { ...CREAM("engagement_rings", "Rings and roses at night", "royal_navy_foil", "gold_foil"), key: "engagement_rings_night" };
export const LOVEBIRDS = CREAM("lovebirds", "Lovebirds", "heirloom_ivory", "gold_foil");
export const LOVEBIRDS_NIGHT: Look = { ...CREAM("lovebirds", "Lovebirds at night", "royal_navy_foil", "gold_foil"), key: "lovebirds_night" };
export const ROSE_ARCH = CREAM("rose_arch", "Rose arch", "blush_rose", "brush_script");
export const ROCKING_HORSES = CREAM("rocking_horses", "Rocking horses", "starlight_blush", "party_script");
export const CLOUD_TEDDIES = CREAM("cloud_teddies", "Cloud teddies", "lilac_gold", "party_script");
export const PHULKARI = CREAM("phulkari", "Phulkari", "marigold_cascade", "heritage");
export const PHULKARI_NIGHT: Look = { ...CREAM("phulkari", "Phulkari at night", "royal_navy_foil", "heritage"), key: "phulkari_night" };
export const LOTUS_FLAGS = CREAM("lotus_flags", "Lotus and prayer flags", "heirloom_ivory", "copperplate");
export const DASHAIN_TORAN = CREAM("dashain_toran", "Dashain toran", "marigold_cascade", "brush_script");
export const SAYAPATRI = CREAM("sayapatri", "Sayapatri garland", "marigold_cascade", "brush_script");
export const SAYAPATRI_NIGHT: Look = { ...CREAM("sayapatri", "Sayapatri at night", "tihar_night", "brush_script"), key: "sayapatri_night" };
export const TEEJ_BANGLES = CREAM("teej_bangles", "Teej bangles", "heirloom_ivory", "brush_script");
export const HOUSE_TORAN = CREAM("house_toran", "Doorway toran", "marigold_cascade", "heritage");
export const MITHILA_POND = CREAM("mithila_pond", "Mithila lotus pond", "heirloom_ivory", "heritage");
export const MITHILA_POND_NIGHT: Look = { ...CREAM("mithila_pond", "Mithila pond at night", "royal_navy_foil", "heritage"), key: "mithila_pond_night" };
export const NEWARI_ARCH = CREAM("newari_arch", "Newari arch", "walnut_gold", "heritage");
export const PLUM_LANTERNS = CREAM("plum_lanterns", "Plum blossom and lanterns", "heirloom_ivory", "copperplate");
// Art set 2 (20 Dec 2026): complete cards, each with its own background.
export const OLIVE_ARCHES: Look = { ...CREAM("olive_arches", "Olive arches", "sage_gold", "copperplate"), backdrop: "grand_light" };
export const BOHO_PAMPAS: Look = { ...CREAM("boho_pampas", "Pampas and roses", "marigold_cascade", "brush_script"), backdrop: "vintage_light" };
export const TROPICAL_ORCHIDS: Look = { ...CREAM("tropical_orchids", "Tropical orchids", "ocean", "copperplate"), backdrop: "formal_light" };
export const PRESSED_FLOWERS: Look = { ...CREAM("pressed_flowers", "Pressed flowers", "walnut_gold", "copperplate"), backdrop: "vintage_light" };
export const LEMON_TILES: Look = { ...CREAM("lemon_tiles", "Lemons and tiles", "royal_blue", "brush_script"), backdrop: "formal_light" };
export const PANCHE_BAJA = CREAM("panche_baja", "Panche baja", "heirloom_ivory", "copperplate");
export const BANANA_GARDEN = CREAM("banana_garden", "Banana garden", "heirloom_ivory", "copperplate");
export const FOOTBALL_TROPHY = CREAM("football_premium", "Gold trophy", "royal_navy_foil", "executive");
export const LAUREL_SCROLL = CREAM("laurel_scroll", "Laurel and scroll", "heirloom_ivory", "executive");
export const LAUREL_SCROLL_NIGHT: Look = { ...CREAM("laurel_scroll", "Laurel at night", "executive_midnight", "executive"), key: "laurel_scroll_night" };
const KIND_LOOKS: Record<string, Look[]> = { memorial: [WHITE_LOTUS, WHITE_LILIES, LILY_ARCH] /* White lotus first (owner, 17 Dec 2026) */, corporate: [DECO_FANS_NIGHT] /* Deco night first (owner, 17 Dec 2026) */, sport: [FOOTBALL_TROPHY] /* Gold trophy first (17 Dec 2026) */, party: [EID_LANTERNS, EID_LANTERNS_NIGHT, DIWALI_DIYAS, EID_JASMINE, BIRTHDAY_CAKE, SPRING_GARDEN, HOUSE_TORAN, TEEJ_BANGLES, SAYAPATRI, DASHAIN_TORAN, PHULKARI, PLUM_LANTERNS, LAUREL_SCROLL, ROCKING_HORSES, CLOUD_TEDDIES], birthday: [TEDDY_PARTY, BABY_MOON, BABY_ELEPHANTS, MOON_BLOSSOMS, BIRTHDAY_CAKE, SPRING_GARDEN, ROSE_ARCH, ROCKING_HORSES, CLOUD_TEDDIES], charity: [HELPING_HANDS, CARVED_WINDOW, LAUREL_SCROLL]   /* Helping hands first (owner, 17 Dec 2026): the Carved window's top and bottom looked hung, not joined */, community: [DHAKA_WEAVE, MITHILA_PEACOCKS, MITHILA_BAND, TIHAR_LAMPS, TIHAR_LAMPS_NIGHT, DIWALI_DIYAS, DIWALI_NIGHT, PEACOCK_DIYAS, EID_LANTERNS, EID_LANTERNS_NIGHT, EID_MOSAIC, EID_JALI, EID_JASMINE, EID_JASMINE_NIGHT, DHAKA_RIBBONS, DHAKA_FRAME, PEACOCK_WINDOW, DASHAIN_TORAN, TEEJ_BANGLES, SAYAPATRI, SAYAPATRI_NIGHT, PHULKARI, PHULKARI_NIGHT, LOTUS_FLAGS, PLUM_LANTERNS, MITHILA_POND, MITHILA_POND_NIGHT, NEWARI_ARCH], mela: [PHULKARI /* first (owner, 17 Dec 2026): Mithila peacocks was also the ceremony card beside it, and the plain sample left gaps */, MITHILA_PEACOCKS, MITHILA_BAND, TIHAR_LAMPS, TIHAR_LAMPS_NIGHT, DIWALI_DIYAS, DIWALI_NIGHT, PEACOCK_DIYAS, DHAKA_RIBBONS, PEACOCK_WINDOW, DASHAIN_TORAN, SAYAPATRI, TEEJ_BANGLES, PHULKARI_NIGHT, LOTUS_FLAGS, PLUM_LANTERNS, MITHILA_POND], ceremony: [MITHILA_PEACOCKS, MITHILA_BAND, TIHAR_LAMPS, TIHAR_LAMPS_NIGHT, DIWALI_DIYAS, PEACOCK_DIYAS, EID_LANTERNS, EID_LANTERNS_NIGHT, EID_MOSAIC, EID_JALI, EID_JASMINE, DHAKA_FRAME, PEACOCK_WINDOW, BABY_MOON, BABY_ELEPHANTS, MOON_BLOSSOMS, MOON_BLOSSOMS_NIGHT, BOUGAINVILLEA, FRANGIPANI, HOUSE_TORAN, DASHAIN_TORAN, LOTUS_FLAGS, SAYAPATRI, TEEJ_BANGLES, MITHILA_POND, NEWARI_ARCH, ROCKING_HORSES, CLOUD_TEDDIES], bratabandha: [MITHILA_PEACOCKS, MITHILA_BAND, DHAKA_WEAVE, DHAKA_FRAME, PEACOCK_WINDOW, NEWARI_ARCH, MITHILA_POND], pasni: [MARIGOLD_CASCADE, MARIGOLD_RUBY, MARIGOLD_TORAN, TORAN_RUBY, DHAKA_FRAME, BABY_MOON, BABY_ELEPHANTS, MOON_BLOSSOMS, MOON_BLOSSOMS_NIGHT, ROCKING_HORSES, CLOUD_TEDDIES, SAYAPATRI, NEWARI_ARCH], lhosar: [HIMALAYAN_BLOOMS, HIMALAYAN_NIGHT, TAMU_LHOSAR, GURUNG_LHOSAR, GURUNG_FLAGS, TAMANG_LHOSAR], christmas: CHRISTMAS_LOOKS, "new-year": [...NEW_YEAR_LOOKS, DHAKA_RIBBONS], wedding: [MITHILA_PEACOCKS, MITHILA_BAND, PEACOCK_WINDOW, BOUGAINVILLEA, FRANGIPANI, SPRING_GARDEN, EID_JASMINE, DECO_ARCHES, LOVEBIRDS, LOVEBIRDS_NIGHT, ROSE_ARCH, ENGAGEMENT_RINGS, MITHILA_POND, MITHILA_POND_NIGHT, NEWARI_ARCH, PHULKARI], reunion: [PEACOCK_WINDOW, DECO_FANS, LAUREL_SCROLL, LAUREL_SCROLL_NIGHT], engagement: [BOUGAINVILLEA, FRANGIPANI, SPRING_GARDEN, DECO_ARCHES, ENGAGEMENT_RINGS, ENGAGEMENT_RINGS_NIGHT, LOVEBIRDS, LOVEBIRDS_NIGHT, ROSE_ARCH], anniversary: [FRANGIPANI, BOUGAINVILLEA, SPRING_GARDEN, DECO_FANS, DECO_ARCHES, LOVEBIRDS, LOVEBIRDS_NIGHT, ROSE_ARCH, ENGAGEMENT_RINGS] };
// Looks offered after a kind's own starting look (so the default stays the same).
// A round photo in a painted wreath (18 Dec 2026), on the website and in the engagement pickers; plain border, as a wreath never goes on a painted one.
const WREATH: Look = { key: "marigold_wreath", name: "Marigold wreath", palette: "emerald_foil", border: "fine_line", textStyle: "gold_foil", template: "classic", photoStyle: "circle", ring: "wreath_marigold" };
// Art set 2, batches 3 and 4 (21 Dec 2026), from the owner's pictures; no default changed.
export const CELESTIAL_NIGHT = CREAM("celestial_night", "Moon and stars", "royal_navy_foil", "gold_foil");
export const DISCO_LIGHTS = CREAM("disco_lights", "Disco lights", "citrus", "playful");
export const FUN_RUN = CREAM("fun_run", "Fun run", "citrus", "playful");
export const GARDEN_LANTERNS = CREAM("garden_lanterns", "Lantern garden", "sage_gold", "brush_script");
export const HARVEST_HOME = CREAM("harvest_home", "Harvest", "walnut_gold", "copperplate");
export const MISTY_HILLS = CREAM("misty_hills", "Misty hills", "calm", "formal");
export const JUNGLE_FRIENDS = CREAM("jungle_friends", "Jungle friends", "sage_gold", "party_script");
export const UNDER_THE_SEA = CREAM("under_the_sea", "Under the sea", "blue_garden", "party_script");
export const SPACE_ROCKET = CREAM("space_rocket", "Space rocket", "royal_navy_foil", "playful");
// in2min2's own ornate frames (21 Dec 2026); no default changed.
export const JHAROKHA_ARCH = CREAM("jharokha_arch", "Jharokha arch", "heirloom_ivory", "gold_foil");
export const STAR_COURT = CREAM("star_court", "Star court", "emerald_foil", "gold_foil");
export const CELTIC_KNOT = CREAM("celtic_knot", "Celtic knot", "emerald_foil", "gold_foil");
export const GILDED_DECO = CREAM("gilded_deco", "Gilded deco", "royal_navy_foil", "executive");
export const GILDED_SCROLLS = CREAM("gilded_scrolls", "Gilded scrolls", "ruby_foil", "gold_foil");
// Art set 2, batches 5 and 6 (21 Dec 2026), from the owner's pictures; no default changed.
export const DINO_JUNGLE = CREAM("dino_jungle", "Dinosaur jungle", "sage_gold", "playful");
export const UNICORN_RAINBOW = CREAM("unicorn_rainbow", "Unicorns and rainbow", "lilac_gold", "party_script");
export const EXPLORER_MAP = CREAM("explorer_map", "Explorer's map", "walnut_gold", "copperplate");
export const AWARDS_NIGHT = CREAM("awards_night", "Awards night", "heirloom_ivory", "executive");
export const SNOW_VILLAGE = CREAM("snow_village", "Snowy village", "christmas_ivory", "calligraphy");
export const HOLI_COLOURS = CREAM("holi_colours", "Holi colours", "marigold_cascade", "brush_script");
export const CRANES_PEONIES = CREAM("cranes_peonies", "Cranes and peonies", "ruby_foil", "gold_foil");
export const CRICKET_GREEN = CREAM("cricket_green", "Cricket green", "sage_gold", "executive");
export const DOVES_CANDLES = CREAM("doves_candles", "Doves and candles", "sage_gold", "copperplate");
export const HANUKKAH_LIGHTS = CREAM("hanukkah_lights", "Hanukkah lights", "royal_navy_foil", "gold_foil");
const KIND_LOOKS_AFTER: Record<string, Look[]> = { corporate: [OLIVE_ARCHES, DECO_FANS, DECO_ARCHES, HELPING_HANDS, LAUREL_SCROLL, LAUREL_SCROLL_NIGHT, STAR_COURT, GILDED_DECO, AWARDS_NIGHT], engagement: [WREATH, BOHO_PAMPAS, OLIVE_ARCHES, BANANA_GARDEN, JHAROKHA_ARCH, CELTIC_KNOT, GILDED_SCROLLS, CRANES_PEONIES],
  pasni: [BANANA_GARDEN], bratabandha: [PANCHE_BAJA, BANANA_GARDEN], ceremony: [BANANA_GARDEN, JHAROKHA_ARCH, STAR_COURT, DOVES_CANDLES], community: [BANANA_GARDEN, GARDEN_LANTERNS, HARVEST_HOME, JHAROKHA_ARCH, STAR_COURT, HOLI_COLOURS, HANUKKAH_LIGHTS],
  wedding: [OLIVE_ARCHES, BOHO_PAMPAS, TROPICAL_ORCHIDS, LEMON_TILES, PANCHE_BAJA, BANANA_GARDEN, JHAROKHA_ARCH, STAR_COURT, CELTIC_KNOT, GILDED_SCROLLS, CRANES_PEONIES, DOVES_CANDLES], anniversary: [PRESSED_FLOWERS, CELTIC_KNOT, GILDED_DECO, GILDED_SCROLLS, CRANES_PEONIES], reunion: [PRESSED_FLOWERS, GARDEN_LANTERNS, CELTIC_KNOT], party: [LEMON_TILES, TROPICAL_ORCHIDS, CELESTIAL_NIGHT, DISCO_LIGHTS, GARDEN_LANTERNS, JHAROKHA_ARCH, GILDED_DECO, DINO_JUNGLE, UNICORN_RAINBOW, EXPLORER_MAP, HOLI_COLOURS, HANUKKAH_LIGHTS], birthday: [TROPICAL_ORCHIDS, CELESTIAL_NIGHT, DISCO_LIGHTS, JUNGLE_FRIENDS, UNDER_THE_SEA, SPACE_ROCKET, GILDED_DECO, GILDED_SCROLLS, DINO_JUNGLE, UNICORN_RAINBOW, EXPLORER_MAP], "new-year": [CELESTIAL_NIGHT, DISCO_LIGHTS, GILDED_DECO], charity: [FUN_RUN], sport: [FUN_RUN, CRICKET_GREEN], mela: [HARVEST_HOME, JHAROKHA_ARCH], memorial: [MISTY_HILLS], christmas: [SNOW_VILLAGE] };
// Peonies and bubbly, Roses and bubbly, Gold balloons and gifts, Lanterns and gifts (owner, 8-9 Dec 2026): painted art with gold, champagne and ivory that sits well on different page colours.
const GIFT = (key: string, name: string, palette: string, border: "gold_balloons" | "lantern_gifts" | "bubbly_blooms" | "bubbly_roses", envelope: string): Look => ({ key, name, palette, border, textStyle: "name_script", template: "classic", photoStyle: "arch", envelope: { shape: "portrait", colour: envelope } });
export const BUBBLY_PEONIES_CHAMPAGNE = GIFT("bubbly_peonies_champagne", "Peonies and bubbly", "starlight_champagne", "bubbly_blooms", "ivory");
export const BUBBLY_PEONIES_MIDNIGHT = GIFT("bubbly_peonies_midnight", "Midnight peonies", "starlight_midnight", "bubbly_blooms", "black");
export const BUBBLY_ROSES_BLUSH = GIFT("bubbly_roses_blush", "Roses and bubbly", "starlight_blush", "bubbly_roses", "rose_dust");
export const BUBBLY_ROSES_SKY = GIFT("bubbly_roses_sky", "Sky roses", "starlight_sky", "bubbly_roses", "midnight");
export const BALLOONS_CHAMPAGNE = GIFT("balloons_champagne", "Gold balloons", "starlight_champagne", "gold_balloons", "ivory");
export const BALLOONS_BLUSH = GIFT("balloons_blush", "Rose balloons", "starlight_blush", "gold_balloons", "rose_dust");
export const BALLOONS_MIDNIGHT = GIFT("balloons_midnight", "Midnight balloons", "starlight_midnight", "gold_balloons", "midnight");
export const LANTERNS_EMERALD = GIFT("lanterns_emerald", "Emerald lanterns", "emerald_foil", "lantern_gifts", "emerald");
export const LANTERNS_MIDNIGHT = GIFT("lanterns_midnight", "Midnight lanterns", "starlight_midnight", "lantern_gifts", "black");
export const LANTERNS_IVORY = GIFT("lanterns_ivory", "Ivory lanterns", "starlight_champagne", "lantern_gifts", "ivory");
const GENERAL: Look[] = [
  HEIRLOOM,
  BLUSH_ROSE,
  CRIMSON_DAHLIA,
  BLUE_GARDEN,
  BIRTHDAY_BLOOMS,
  BUBBLY_PEONIES_CHAMPAGNE,
  BUBBLY_ROSES_BLUSH,
  BUBBLY_PEONIES_MIDNIGHT,
  BUBBLY_ROSES_SKY,
  BALLOONS_CHAMPAGNE,
  LANTERNS_EMERALD,
  BALLOONS_BLUSH,
  BALLOONS_MIDNIGHT,
  LANTERNS_MIDNIGHT,
  LANTERNS_IVORY,
  RUBY,
  EMERALD,
  ROYAL_NAVY,
  { key: "indigo", name: "Marigold & indigo", palette: "marigold_indigo", border: "fine_line", textStyle: "classic", template: "classic", photoStyle: "hero" },
  ROYAL,
  { key: "rose", name: "Rose and gold", palette: "lali_gurans", border: "floral", textStyle: "elegant", template: "classic", photoStyle: "arch" },
  EXECUTIVE,
  { key: "midnight", name: "Midnight gold", palette: "midnight_gold", border: "stars", textStyle: "formal", template: "modern", photoStyle: "hero" },
  { key: "party", name: "Party brights", palette: "confetti_brights", border: "confetti", textStyle: "playful", template: "festive", photoStyle: "polaroid" },
  { key: "sunset", name: "Sunset", palette: "sunset", border: "none", textStyle: "contemporary", template: "modern", photoStyle: "hero" },
  { key: "garden", name: "Garden", palette: "garden_green", border: "vines", textStyle: "heritage", template: "classic", photoStyle: "arch" },
  { key: "pastel", name: "Pastel", palette: "pastel_party", border: "balloons", textStyle: "handwritten", template: "festive", photoStyle: "polaroid" },
  REGIMENT,
];
const CALM: Look[] = [
  { key: "calm", name: "Calm", palette: "calm", border: "fine_line", textStyle: "classic", template: "classic", photoStyle: "arch" },
  { key: "lily", name: "Lily", palette: "lily", border: "laurel", textStyle: "elegant", template: "classic", photoStyle: "arch" },
  { key: "charcoal", name: "Charcoal and silver", palette: "charcoal_silver", border: "fine_line", textStyle: "formal", template: "classic", photoStyle: "hero" },
  REGIMENT,
];
const COMMUNITY_LOOKS: Look[] = [
  { key: "festival", name: "Festival", palette: "festival_rainbow", border: "bunting", textStyle: "bold", template: "festive", photoStyle: "hero" },
  { key: "saffron", name: "Saffron", palette: "saffron", border: "mandala", textStyle: "heritage", template: "festive", photoStyle: "hero" },
  { key: "royal", name: "Royal blue", palette: "royal_blue", border: "art_deco", textStyle: "formal", template: "modern", photoStyle: "hero" },
  REGIMENT,
];

// The type's own look first, then others that suit it.
export function looksFor(typeKey: string | null): Look[] {
  const t = eventType(typeKey);
  const own: Look | null = t ? {
    key: "own", name: `Made for ${t.label.toLowerCase()}`, palette: t.palette, border: (t.borders?.[0] ?? "none") as BorderKey,
    textStyle: t.textStyle, template: (isStationery(t.borders?.[0] ?? "none") ? "classic" : t.theme) as Template,
    photoStyle: isStationery(t.borders?.[0] ?? "none") && t.photoStyle === "hero" ? "arch" : t.photoStyle,
  } : null;
  const pool = t?.sensitive ? CALM : t?.scale === "community" ? [...COMMUNITY_LOOKS, HEIRLOOM, RUBY, EMERALD] : GENERAL;
  // a kind's own premium looks come first, and stand in for the plain "Made for" look when they start the same way
  const mine = (typeKey && KIND_LOOKS[typeKey]) || [];
  const ownIsMine = own && mine[0] && own.palette === mine[0].palette && own.border === mine[0].border;
  const after = (typeKey && KIND_LOOKS_AFTER[typeKey]) || [];
  return [...mine, ...(own && !ownIsMine ? [own] : []), ...after, ...pool.filter((l) => l.palette !== own?.palette && !mine.some((m) => m.key === l.key))]
    .filter((l) => !isRetired(l.border));   // retired borders are not offered, not even inside a complete Look
}

export function applyLook(d: Draft, l: Look): Draft {
  return { ...d, palette: l.palette, border: l.border, textStyle: l.textStyle, template: l.template, photoStyle: l.photoStyle,
    ...(l.envelope ? { envShape: l.envelope.shape, envColour: l.envelope.colour } : {}),
    ...(l.ring ? { photoRing: l.ring } : {}), backdrop: l.backdrop };   // a complete look is the whole card, background too
}

// Which look a draft is wearing, if it's one of the complete looks.
export function currentLook(d: Draft): string | null {
  return looksFor(d.eventType).find((l) => l.palette === d.palette && l.border === d.border && l.textStyle === d.textStyle
    && l.template === d.template && l.photoStyle === d.photoStyle && l.backdrop === backdropFor(d.border, d.backdrop)?.key)?.key ?? null;
}

// The pickers open on what the host is wearing (18 Dec 2026): that look goes
// first, and a design that is none of the complete looks is offered as "Your
// design", so the big button never changes a page by surprise.
export function looksFromWorn(d: Draft): Look[] {
  const all = looksFor(d.eventType);
  const on = currentLook(d);
  const i = all.findIndex((l) => l.key === on);
  if (i >= 0) return [all[i], ...all.slice(0, i), ...all.slice(i + 1)];
  return [{ key: "yours", name: "Your design", palette: d.palette, border: d.border as BorderKey, textStyle: d.textStyle, template: d.template, photoStyle: d.photoStyle, backdrop: d.backdrop }, ...all];
}

// ── Two we'd pick (owner, 20 Dec 2026) ──
// Look opens on two complete cards side by side: the one this kind of event starts with, and one that is
// something new. Kinds without a new design show their first two different ones.
const NEW_PICK: Record<string, Look> = { wedding: OLIVE_ARCHES, engagement: BOHO_PAMPAS, anniversary: PRESSED_FLOWERS, reunion: PRESSED_FLOWERS, party: LEMON_TILES, birthday: TROPICAL_ORCHIDS, corporate: OLIVE_ARCHES, pasni: BANANA_GARDEN, bratabandha: PANCHE_BAJA };
export type Pick2 = { look: Look; note: string };
export function recommendedFor(typeKey: string | null): [Pick2, Pick2] {
  const all = looksFor(typeKey);
  const t = eventType(typeKey);
  const start = t?.borders?.[0];
  // the design a new event starts on, under its own name
  const same = (l: Look) => !!t && l.border === start && l.palette === t.palette && !l.backdrop;
  const first = all.find((l) => same(l) && l.key !== "own") ?? (start === HEIRLOOM.border && t?.palette === HEIRLOOM.palette ? HEIRLOOM : all.find(same)) ?? all[0];
  const classic = first.key === "own" ? { ...first, name: BORDERS.find((b) => b.key === first.border)?.name ?? first.name } : first;
  const fresh = (typeKey && NEW_PICK[typeKey]) || null;
  const second = fresh ?? all.find((l) => l.border !== classic.border && l.key !== "own") ?? all.find((l) => l !== first) ?? first;
  return [{ look: classic, note: "A classic" }, { look: second, note: fresh ? "Something new" : "Also lovely" }];
}

// ─────────────── What each kind asks ───────────────

export type Kind = {
  // Whose day: the question, and how the name is asked
  who: string;                 // "Whose birthday is it?"
  label: string;               // label over the box
  example: string;             // placeholder
  couple?: boolean;            // two names, joined with " & "
  titleFirst?: boolean;        // the event's name is asked instead of a person's (parties, community)
  titleChips?: string[];       // quick names for the event
  relations?: string[];        // shown above the names on the card
  milestone?: { label: string; chips: string[]; max: number; other: string };   // "Which birthday?" 50th… or any other number
  memorialKinds?: boolean;     // "What is it?" funeral, prayers…
  // "Daughter of / Son of" lines under the names (owner, 8 Dec 2026): the starting label of each side,
  // whether it starts switched on, and the labels offered. Kinds without it never show the switch.
  parents?: { sides: string[]; on?: boolean };
  // When
  times: string[];             // popular start times, "HH:MM"
  hours: number[];             // how long it usually lasts, for end-time chips
  // Where
  venues: string[];
  // Day plan: [what, minutes after the start, a meal?]
  plan: [string, number, boolean?][];
  dishes: "nepali" | "christmas" | "general";
};

const NEPALI_VENUES = ["At home", "Community hall", "Temple", "Function hall"];

export const KINDS: Record<string, Kind> = {
  birthday: {
  parents: { sides: ["Son of"] },
    who: "Whose birthday is it?", label: "Their name", example: "Mei",
    relations: ["The birthday girl", "The birthday boy", "The birthday star"],
    milestone: { label: "Which birthday? (if you like)", chips: ["1st", "16th", "18th", "21st", "30th", "40th", "50th", "60th"], max: 120, other: "Another age" },
    times: ["11:00", "14:00", "16:00", "19:00"], hours: [2, 3, 4],
    venues: ["At home", "Community hall", "Restaurant", "Soft play", "Garden"],
    plan: [["Guests arrive", 0], ["Games", 30], ["Food", 90, true], ["Cake", 120], ["Party ends", 180]], dishes: "general",
  },
  pasni: {
  parents: { sides: ["Son of"] },
    who: "Whose Pasni is it?", label: "The baby's name", example: "Aarav",
    relations: ["Our son", "Our daughter", "Our little one"],
    times: ["10:00", "11:00", "12:00"], hours: [3, 4, 5],
    venues: [...NEPALI_VENUES, "Restaurant"],
    plan: [["Guests arrive", 0], ["Puja", 30], ["Rice feeding", 90], ["Lunch", 120, true], ["Tika and blessings", 180]], dishes: "nepali",
  },
  party: {
    who: "What's the party?", label: "The party's name", example: "Our house-warming", titleFirst: true,
    titleChips: ["Our house-warming", "Get-together", "Farewell party", "Baby shower", "Graduation party", "Retirement party"],
    times: ["13:00", "18:00", "19:00", "20:00"], hours: [3, 4, 5],
    venues: ["At home", "Garden", "Restaurant", "Pub", "Community hall"],
    plan: [["Guests arrive", 0], ["Food", 60, true], ["Music and dancing", 120], ["Party ends", 240]], dishes: "general",
  },
  ceremony: {
    who: "What's the ceremony?", label: "The ceremony", example: "Satyanarayan Puja", titleFirst: true,
    titleChips: ["Puja", "Naming ceremony", "House blessing", "Satyanarayan Puja", "Blessing ceremony"],
    times: ["09:00", "10:00", "11:00"], hours: [3, 4],
    venues: NEPALI_VENUES,
    plan: [["Guests arrive", 0], ["Puja", 30], ["Lunch", 120, true], ["Tika and blessings", 180]], dishes: "nepali",
  },
  wedding: {
  parents: { sides: ["Daughter of", "Son of"], on: true },
    who: "Who's getting married?", label: "Their names", example: "Meenu", couple: true,
    relations: ["The couple", "The bride and groom"],
    times: ["10:00", "11:00", "13:00", "18:00"], hours: [5, 6, 8],
    venues: ["Function hall", "Hotel", "Temple", "Church", "Garden venue"],
    plan: [["Guests arrive", 0], ["Ceremony", 60], ["Photos", 150], ["Reception", 210], ["Dinner", 270, true], ["First dance", 360]], dishes: "nepali",
  },
  engagement: {
  parents: { sides: ["Daughter of", "Son of"], on: true },
    who: "Who's getting engaged?", label: "Their names", example: "Priya", couple: true,
    relations: ["The couple", "The happy couple"],
    times: ["11:00", "13:00", "18:00"], hours: [3, 4, 5],
    venues: ["At home", "Function hall", "Restaurant", "Hotel", "Temple"],
    plan: [["Guests arrive", 0], ["Tika", 30], ["Ring ceremony", 60], ["Dinner", 120, true]], dishes: "nepali",
  },
  anniversary: {
    who: "Whose anniversary is it?", label: "Their names", example: "Anna", couple: true,
    relations: ["The couple", "Mum and Dad", "Grandma and Grandpa"],
    milestone: { label: "How many years? (if you like)", chips: ["1st", "10th", "25th", "30th", "40th", "50th", "60th"], max: 90, other: "Another year" },
    times: ["13:00", "18:00", "19:00"], hours: [3, 4, 5],
    venues: ["At home", "Restaurant", "Function hall", "Hotel"],
    plan: [["Guests arrive", 0], ["Welcome", 30], ["Cake", 90], ["Dinner", 120, true], ["Dancing", 180]], dishes: "general",
  },
  bratabandha: {
  parents: { sides: ["Son of"] },
    who: "Whose Bratabandha is it?", label: "His name", example: "Kiran",
    relations: ["Our son", "Our sons"],
    times: ["08:00", "09:00", "10:00"], hours: [5, 6],
    venues: NEPALI_VENUES,
    plan: [["Puja", 0], ["Bratabandha ceremony", 60], ["Lunch", 240, true], ["Tika and blessings", 300]], dishes: "nepali",
  },
  reunion: {
    who: "What's the reunion?", label: "The reunion's name", example: "2nd Battalion reunion 2027", titleFirst: true,
    titleChips: ["Regimental reunion", "School reunion", "Family reunion", "Old friends' reunion"],
    times: ["11:00", "12:00", "18:00", "19:00"], hours: [4, 5, 6],
    venues: ["Function hall", "Hotel", "Community centre", "Restaurant", "Pub"],
    plan: [["Guests arrive", 0], ["Welcome speech", 30], ["Lunch", 60, true], ["Cultural programme", 150], ["Raffle", 210], ["Close", 270]], dishes: "nepali",
  },
  corporate: {
    who: "What's the event?", label: "The event's name", example: "Annual dinner 2027", titleFirst: true,
    titleChips: ["Annual dinner", "Gala dinner", "Awards night", "Product launch", "Christmas party", "Client evening"],
    times: ["09:00", "18:00", "18:30", "19:00"], hours: [3, 4, 5],
    venues: ["Hotel", "Restaurant", "Office", "Conference centre", "Function hall"],
    plan: [["Arrival drinks", 0], ["Welcome", 30], ["Dinner", 60, true], ["Awards", 150], ["Close", 240]], dishes: "general",
  },
  mela: {
    who: "What's the festival called?", label: "The festival's name", example: "Riverside Mela 2027", titleFirst: true,
    titleChips: ["Summer Mela", "Dashain Mela", "Tihar Mela", "Teej festival", "Food festival"],
    times: ["10:00", "11:00", "12:00"], hours: [6, 8],
    venues: ["Park", "Recreation ground", "Community centre", "Leisure centre", "School field"],
    plan: [["Opening", 0], ["Food stalls open", 30, true], ["Cultural show", 90], ["Raffle draw", 300], ["Close", 420]], dishes: "nepali",
  },
  sport: {
    who: "What's the tournament called?", label: "The tournament's name", example: "Riverside Cup 2027", titleFirst: true,
    titleChips: ["Football tournament", "Volleyball tournament", "Futsal tournament", "Cricket tournament", "Badminton tournament"],
    times: ["08:00", "09:00", "10:00"], hours: [8, 10],
    venues: ["Sports ground", "Leisure centre", "Recreation ground", "School field", "Sports hall"],
    plan: [["Opening ceremony", 0], ["Group games", 30], ["Lunch", 240, true], ["Semi-finals", 360], ["Final", 450], ["Prize-giving", 510]], dishes: "general",
  },
  charity: {
    who: "What's the fundraiser called?", label: "The fundraiser's name", example: "Walk for Nepal 2027", titleFirst: true,
    titleChips: ["Charity walk", "Fundraising dinner", "Sponsored run", "Quiz night", "Coffee morning"],
    times: ["09:00", "10:00", "18:00", "19:00"], hours: [3, 4, 6],
    venues: ["Community centre", "Park", "Function hall", "Church hall", "School hall"],
    plan: [["Registration", 0], ["Start", 30], ["Lunch", 180, true], ["Prize-giving", 240]], dishes: "general",
  },
  community: {
    who: "What's the event called?", label: "The event's name", example: "Dashain gathering 2027", titleFirst: true,
    titleChips: ["Dashain gathering", "Tihar celebration", "Teej celebration", "Cultural show", "Community meeting"],
    times: ["11:00", "12:00", "17:00", "18:00"], hours: [4, 5, 6],
    venues: ["Community centre", "Function hall", "School hall", "Park", "Temple"],
    plan: [["Welcome", 0], ["Programme", 30], ["Food", 120, true], ["Close", 240]], dishes: "nepali",
  },
  memorial: {
    who: "Who are we remembering?", label: "Their name", example: "Margaret Ellis", memorialKinds: true,
    relations: ["In loving memory of", "In memory of", "Remembering", "Celebrating the life of"],
    times: ["10:00", "11:00", "13:00", "14:00"], hours: [2, 3, 4],
    venues: ["Crematorium", "Church", "Temple", "Community hall", "At home"],
    plan: [["Service", 0], ["Prayers", 45], ["Refreshments", 90, true]], dishes: "general",
  },
  christmas: {
    who: "What's the party?", label: "The party's name", example: "The Kim family Christmas", titleFirst: true,
    titleChips: ["Family Christmas", "Christmas party", "Christmas dinner", "Christmas lunch", "Office Christmas party"],
    times: ["12:00", "13:00", "18:00", "19:00"], hours: [4, 5, 6],
    venues: ["At home", "Restaurant", "Pub", "Function hall", "Office"],
    plan: [["Guests arrive", 0], ["Christmas dinner", 60, true], ["Secret Santa", 150], ["Games", 180], ["Carols", 210]], dishes: "christmas",
  },
  "new-year": {
    who: "What's the party?", label: "The party's name", example: "New Year's Eve 2026", titleFirst: true,
    titleChips: ["New Year's Eve party", "Countdown party", "New Year's Eve dinner"],
    times: ["19:00", "20:00", "21:00"], hours: [5, 6],
    venues: ["At home", "Restaurant", "Pub", "Function hall"],
    plan: [["Guests arrive", 0], ["Dinner", 60, true], ["Dancing", 150]], dishes: "general",
  },
  lhosar: {
    who: "Which Lhosar?", label: "The event's name", example: "Riverside Tamu Lhosar 2026", titleFirst: true,
    titleChips: ["Tamu Lhosar", "Sonam Lhosar", "Gyalpo Lhosar", "Lhosar celebration"],
    times: ["10:00", "11:00", "12:00"], hours: [5, 6, 8],
    venues: ["Community centre", "Function hall", "School hall", "Leisure centre", "Park"],
    plan: [["Welcome", 0], ["Prayers and blessings", 30], ["Cultural programme", 90], ["Cultural dances", 150], ["Lunch", 210, true], ["Tika and close", 300]], dishes: "nepali",
  },
};

const FALLBACK: Kind = {
  who: "What's the event?", label: "The event's name", example: "Our celebration", titleFirst: true,
  times: ["11:00", "14:00", "18:00"], hours: [3, 4], venues: ["At home", "Community hall", "Restaurant"],
  plan: [["Guests arrive", 0], ["Welcome", 30], ["Food", 90, true]], dishes: "general",
};
export function kindOf(typeKey: string | null | undefined): Kind {
  return KINDS[typeKey ?? ""] ?? FALLBACK;
}

// A memorial's title, from what it is.
export const MEMORIAL_KINDS: { key: string; title: (n: string) => string }[] = [
  { key: "Funeral", title: (n) => `Funeral of ${n}` },
  { key: "Prayers", title: (n) => `Prayers for ${n}` },
  { key: "Memorial service", title: (n) => `Memorial service for ${n}` },
  { key: "Remembrance", title: (n) => `Remembering ${n}` },
  { key: "One year on", title: (n) => `${n}: one year on` },
];

// 1st, 2nd, 3rd, 4th… 11th, 12th, 13th… 21st, 101st.
export function ordinal(n: number): string {
  const teen = n % 100 >= 11 && n % 100 <= 13;
  const end = teen ? "th" : ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[n % 10] ?? "th";
  return `${n}${end}`;
}

// The event's name made from the names and the milestone, until the host
// types their own.
// While the host is still typing, the live preview shows an example in the blanks (names, a date three weeks off, a
// venue) so the card already looks like a finished invitation. Preview only: nothing here is saved or published.
export function previewDraft(d: Draft): Draft {
  const k = d.eventType ? KINDS[d.eventType] : null;
  if (!k) return d;
  let x = d;
  if (!x.title.trim() && !x.stars.names.trim()) {
    if (k.titleFirst) x = { ...x, title: k.example };
    else { const names = k.couple ? "Meenu & Jose" : k.example; x = { ...x, stars: { ...x.stars, names } }; x = { ...x, title: titleFor(x) }; }
  }
  if (!x.date) {
    const t = new Date(); t.setDate(t.getDate() + 21 + ((6 - t.getDay() + 7) % 7));
    x = { ...x, date: `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}` };
  }
  if (!x.venueName.trim() && !x.venueAddress.trim()) x = { ...x, venueName: "Your venue" };
  return x;
}

// What a stage will look like before the host has written it (owner, 13 Dec
// 2026: show "what they have so far, or an example", for confidence). Preview
// only: nothing here is saved or published. `sample` says something was made up.
export function exampleDraft(d: Draft, stage: "page" | "live" | "after"): { draft: Draft; sample: boolean } {
  let x = previewDraft(d);
  let sample = x !== d;
  if (stage === "live" && x.toggles.schedule && !x.functions.some((f) => f.title.trim())) {
    const dishes = DISHES[kindOf(x.eventType).dishes];
    const menu = ["Starter", "Main", "Dessert", "Drinks"].flatMap((course) => dishes.filter(([c]) => c === course).slice(0, 1).map(([, dish]) => ({ course, dish })));
    let served = false;
    x = { ...x, functions: planFor(x).map((f) => {
      if (!f.meal || served) return f;
      served = true;
      return { ...f, menu };
    }) };
    sample = true;
  }
  if (stage === "after" && !x.copy.post_event_thank_you.trim()) {
    x = { ...x, copy: { ...x.copy, post_event_thank_you: suggestedWords(x).post_event_thank_you } };
    sample = true;
  }
  return { draft: x, sample };
}

export function titleFor(d: Draft): string {
  const names = d.stars.names.trim();
  if (!names) return d.title;
  const m = d.milestone ?? "";
  switch (d.eventType) {
    case "birthday": return `${names}’s ${m ? `${m} ` : ""}birthday`;
    case "pasni": return `${names}’s Pasni`;
    case "bratabandha": return `${names}’s Bratabandha`;
    case "wedding": return names;
    case "engagement": return `${names}’s engagement`;
    case "anniversary": return m ? `${names}: ${m.replace(/\D/g, "")} years` : `${names}’s anniversary`;
    case "memorial": return (MEMORIAL_KINDS.find((k) => k.key === m) ?? MEMORIAL_KINDS[3]).title(names);
    default: return d.title || names;
  }
}

// A tidy web address: "Sita’s 50th birthday" → sitas-50th-birthday.
export function suggestedSlug(d: Draft): string {
  return slugify((d.title || d.stars.names).replace(/['’]/g, ""));
}

// ─────────────── Dates and times ───────────────

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// The Saturday `weeksAhead` weeks after the coming one.
export function saturday(weeksAhead: number, from = new Date()): string {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const add = (6 - d.getDay() + 7) % 7 || 7;
  d.setDate(d.getDate() + add + weeksAhead * 7);
  return iso(d);
}

// Quick dates: the coming Saturdays, and the fixed days of the festive season.
export function dateChips(typeKey: string | null, from = new Date()): { label: string; date: string }[] {
  const today = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const next = (month: number, day: number) => {
    let d = new Date(today.getFullYear(), month, day);
    if (d < today) d = new Date(today.getFullYear() + 1, month, day);
    return iso(d);
  };
  if (typeKey === "christmas") {
    return [
      { label: "Sat before Christmas", date: (() => { const c = new Date(next(11, 25) + "T12:00"); c.setDate(c.getDate() - ((c.getDay() + 1) % 7 || 7)); return iso(c); })() },
      { label: "Christmas Eve", date: next(11, 24) },
      { label: "Christmas Day", date: next(11, 25) },
      { label: "Boxing Day", date: next(11, 26) },
    ];
  }
  if (typeKey === "new-year") return [{ label: "New Year's Eve", date: next(11, 31) }, { label: "New Year's Day", date: next(0, 1) }];
  return [
    { label: "This Saturday", date: saturday(0, from) },
    { label: "Next Saturday", date: saturday(1, from) },
    { label: "In 2 weeks", date: saturday(2, from) },
    { label: "In a month", date: saturday(4, from) },
  ];
}

// The date under a quick-date chip: "21 Nov" under "This Saturday", "Thu 25 Dec" under "Christmas Day".
const DAY3 = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH3 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function dateLine(label: string, date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  if (!y || !m || !d) return "";
  const dm = `${d} ${MONTH3[m - 1]}`;
  return /sat/i.test(label) ? dm : `${DAY3[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]} ${dm}`;
}

export function addMinutes(time: string, minutes: number): { time: string; days: number } {
  const [h, m] = time.split(":").map(Number);
  const total = h * 60 + m + minutes;
  const days = Math.floor(total / 1440);
  const t = ((total % 1440) + 1440) % 1440;
  return { time: `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`, days };
}

function addDaysIso(date: string, days: number): string {
  if (!days || !date) return date;
  const d = new Date(`${date}T12:00:00`);
  d.setDate(d.getDate() + days);
  return iso(d);
}

// A timed day plan for this kind of event, from its start time.
export function planFor(d: Draft): Draft["functions"] {
  const k = kindOf(d.eventType);
  const start = d.startTime || k.times[0];
  const items = k.plan.map(([title, mins, meal], i) => {
    const at = addMinutes(start, mins);
    return {
      id: `${Date.now().toString(36)}p${i}`, title, time: at.time, date: at.days ? addDaysIso(d.date, at.days) : d.date,
      place: "", note: "", meal: !!meal, menu: meal ? [{ course: "Main", dish: "" }] : [],
    };
  });
  if (d.eventType === "new-year" && d.date) {
    items.push({ id: `${Date.now().toString(36)}c`, title: "Countdown to midnight", time: "23:55", date: d.date, place: "", note: "", meal: false, menu: [] });
    items.push({ id: `${Date.now().toString(36)}f`, title: "Fireworks", time: "00:00", date: addDaysIso(d.date, 1), place: "", note: "", meal: false, menu: [] });
  }
  return items;
}

// ─────────────── Popular dishes, for the menu ───────────────

export const DISHES: Record<Kind["dishes"], [string, string][]> = {
  nepali: [["Starter", "Momo"], ["Starter", "Chatpate"], ["Main", "Dal bhat"], ["Main", "Goat curry"], ["Main", "Chicken curry"], ["Side", "Aloo achar"],
    ["Side", "Sel roti"], ["Dessert", "Kheer"], ["Dessert", "Jeri"], ["Drinks", "Masala chiya"]],
  christmas: [["Starter", "Soup"], ["Main", "Roast turkey"], ["Side", "Pigs in blankets"], ["Side", "Roast potatoes"], ["Side", "Brussels sprouts"],
    ["Dessert", "Christmas pudding"], ["Dessert", "Mince pies"], ["Drinks", "Mulled wine"]],
  general: [["Starter", "Samosas"], ["Starter", "Soup"], ["Main", "Curry and rice"], ["Main", "Buffet"], ["Main", "Pizza"], ["Side", "Salad"],
    ["Dessert", "Cake"], ["Dessert", "Ice cream"], ["Drinks", "Soft drinks"]],
};

// ─────────────── Ready-made words ───────────────
// There the moment the Quick start finishes, with no sign-in. Simple and
// warm; the AI writes richer ones (in two languages if wanted) once the host
// signs in. Date, time and place are left out: the page shows them anyway.

// The words when no names have been typed yet, so they never read "Wedding invite you".
const UNNAMED: Record<string, [string, string]> = {
  party: ["Party", "our party"], ceremony: ["Family ceremony", "our family ceremony"], christmas: ["Christmas party", "our Christmas party"],
  reunion: ["Reunion", "our reunion"], corporate: ["Our event", "our event"], sport: ["Sports tournament", "the tournament"],
  charity: ["Charity event", "our charity event"], community: ["Community event", "our community event"], mela: ["Mela", "our Mela"],
  lhosar: ["Lhosar celebration", "Lhosar"],
};
function namelessWords(type: string | null | undefined, m: string): EventCopy | null {
  const nth = m ? `${m} ` : "";
  switch (type) {
    case "wedding": return {
      card_headline: "Our wedding",
      card_invite_body: "Together with our families, we invite you to celebrate our wedding. Your love and blessings would mean the world to us.",
      landing_page_story: "We are getting married, and we would love you to be part of our special day.\n\nPlease join us for the ceremony and the celebrations afterwards, and let us know if you can come.",
      guest_note_box: "Please let us know if you can come, so we can plan the seating and the food.",
      post_event_thank_you: "Thank you for celebrating with us! Your love and blessings made the day unforgettable.",
    };
    case "engagement": return {
      card_headline: "Our engagement",
      card_invite_body: "We are engaged! Please join us to celebrate this happy news together.",
      landing_page_story: "We’re delighted to share that we are engaged.\n\nPlease join us to celebrate, and to share your blessings for the years ahead.",
      guest_note_box: "Please let us know if you can come.",
      post_event_thank_you: "Thank you for celebrating our engagement with us!",
    };
    case "anniversary": return {
      card_headline: "Our anniversary",
      card_invite_body: `Please join us to celebrate our ${nth}wedding anniversary. Years of love deserve a celebration!`,
      landing_page_story: `We are celebrating our ${nth}wedding anniversary, and we’d love you to celebrate with us.\n\nCome and share the memories, the food and a toast to many more happy years.`,
      guest_note_box: "Please let us know if you can come.",
      post_event_thank_you: "Thank you for celebrating our anniversary with us!",
    };
    case "birthday": return {
      card_headline: "Birthday party",
      card_invite_body: `Come and celebrate a special ${nth}birthday with us. There’ll be food, fun and cake, and we’d love you to be there.`,
      landing_page_story: `We’re celebrating a special ${nth}birthday, and it wouldn’t be the same without you.\n\nCome hungry and ready for fun. Please let us know if you can make it, so we can plan the food.`,
      guest_note_box: "Please let us know if you can come, so we can plan the food.",
      post_event_thank_you: "Thank you for coming to the birthday party! It meant so much to have you there.",
    };
    case "pasni": return {
      card_headline: "Our little one’s Pasni",
      card_invite_body: "With joy and blessings, we invite you to our little one’s Pasni, the rice-feeding ceremony. Please join us and share your blessings.",
      landing_page_story: "Our family warmly invites you to our little one’s Pasni, as we celebrate the first taste of rice.\n\nPlease come and share your blessings, then stay for lunch with us.",
      guest_note_box: "Please let us know if you can come, so we can plan the lunch.",
      post_event_thank_you: "Thank you for coming to our little one’s Pasni and for your blessings. It meant so much to our family.",
    };
    case "bratabandha": return {
      card_headline: "Our son’s Bratabandha",
      card_invite_body: "We warmly invite you to our son’s Bratabandha, the sacred thread ceremony. Your presence and blessings would mean a great deal to our family.",
      landing_page_story: "Our family is proud to invite you to our son’s Bratabandha.\n\nPlease join us for the ceremony and for lunch afterwards, and share your blessings.",
      guest_note_box: "Please let us know if you can come, so we can plan the lunch.",
      post_event_thank_you: "Thank you for joining us for our son’s Bratabandha and for your blessings.",
    };
    case "memorial": return {
      card_headline: "In loving memory",
      card_invite_body: "With love and gratitude, we invite family and friends to join us to remember someone very dear to us.",
      landing_page_story: "We are gathering to remember someone very dear to us, and to give thanks for a life that meant so much to so many.\n\nFamily and friends are welcome to join us, to share memories and to support one another.",
      guest_note_box: "",
      post_event_thank_you: "Thank you for being with us, and for your kind words and support.",
    };
    default: return null;
  }
}

export function suggestedWords(d: Draft): EventCopy {
  const names = d.stars.names.trim();
  // Nothing typed yet: sentences say "our party", never "join us for Party".
  const [heading, ours] = UNNAMED[d.eventType ?? ""] ?? (d.scale === "community" ? ["Community day", "our community day"] : ["Our event", "our event"]);
  const typed = d.title.trim() || names;
  const title = typed || heading;
  const it = typed || ours;
  const It = it.charAt(0).toUpperCase() + it.slice(1);
  const who = names || title;
  const m = d.milestone ?? "";
  const year = d.date ? Number(d.date.slice(0, 4)) + (d.date.slice(5, 7) === "12" ? 1 : 0) : new Date().getFullYear() + 1;
  const c: EventCopy = (() => {
    const unnamed = names ? null : namelessWords(d.eventType, m);
    if (unnamed) return unnamed;
    switch (d.eventType) {
      case "birthday": return {
        card_headline: m ? `${who} is ${m.replace(/\D/g, "")}!` : `${who}’s birthday!`,
        card_invite_body: `Come and celebrate ${who}’s ${m ? `${m} ` : ""}birthday with us. There’ll be food, fun and cake, and we’d love you to be there.`,
        landing_page_story: `We’re celebrating ${who}’s ${m ? `${m} ` : ""}birthday, and it wouldn’t be the same without you.\n\nCome hungry and ready for fun. Please let us know if you can make it, so we can plan the food.`,
        guest_note_box: "Please let us know if you can come, so we can plan the food.",
        post_event_thank_you: `Thank you for coming to ${who}’s birthday! It meant so much to have you there.`,
      };
      case "pasni": return {
        card_headline: `${who}’s Pasni`,
        card_invite_body: `With joy and blessings, we invite you to ${who}’s Pasni, the rice-feeding ceremony. Please join us to bless our little one.`,
        landing_page_story: `Our family warmly invites you to ${who}’s Pasni, as we celebrate the first taste of rice.\n\nPlease come and share your blessings, then stay for lunch with us.`,
        guest_note_box: "Please let us know if you can come, so we can plan the lunch.",
        post_event_thank_you: `Thank you for coming to ${who}’s Pasni and for your blessings. It meant so much to our family.`,
      };
      case "bratabandha": return {
        card_headline: `${who}’s Bratabandha`,
        card_invite_body: `We warmly invite you to ${who}’s Bratabandha, the sacred thread ceremony. Your presence and blessings would mean a great deal to our family.`,
        landing_page_story: `Our family is proud to invite you to ${who}’s Bratabandha.\n\nPlease join us for the ceremony and for lunch afterwards, and share your blessings.`,
        guest_note_box: "Please let us know if you can come, so we can plan the lunch.",
        post_event_thank_you: `Thank you for joining us for ${who}’s Bratabandha and for your blessings.`,
      };
      case "ceremony": return {
        card_headline: title,
        card_invite_body: `You’re warmly invited to join us for ${it}. Please come and share the blessings with our family.`,
        landing_page_story: `We would be honoured to have you with us for ${it}.\n\nPlease join us for the ceremony and stay for food afterwards.`,
        guest_note_box: "Please let us know if you can come, so we can plan the food.",
        post_event_thank_you: `Thank you for joining us for ${it} and for your blessings.`,
      };
      case "wedding": return {
        card_headline: who,
        card_invite_body: `Together with their families, ${who} invite you to celebrate their wedding. Your love and blessings would mean the world to them.`,
        landing_page_story: `${who} are getting married, and they would love you to be part of their special day.\n\nPlease join them for the ceremony and the celebrations afterwards, and let them know if you can come.`,
        guest_note_box: "Please let us know if you can come, so we can plan the seating and the food.",
        post_event_thank_you: `Thank you for celebrating with ${who}! Your love and blessings made the day unforgettable.`,
      };
      case "engagement": return {
        card_headline: who,
        card_invite_body: `${who} are engaged! Please join us to celebrate this happy news together.`,
        landing_page_story: `We’re delighted to share that ${who} are engaged.\n\nPlease join us to celebrate with them, and to share your blessings for the years ahead.`,
        guest_note_box: "Please let us know if you can come.",
        post_event_thank_you: `Thank you for celebrating ${who}’s engagement with us!`,
      };
      case "anniversary": return {
        card_headline: m ? `${m.replace(/\D/g, "")} years of ${who}` : `Happy anniversary, ${who}`,
        card_invite_body: `Please join us to celebrate ${who}’s ${m ? `${m} ` : ""}wedding anniversary. Years of love deserve a celebration!`,
        landing_page_story: `${who} are celebrating their ${m ? `${m} ` : ""}wedding anniversary, and we’d love you to celebrate with them.\n\nCome and share the memories, the food and a toast to many more happy years.`,
        guest_note_box: "Please let us know if you can come.",
        post_event_thank_you: `Thank you for celebrating ${who}’s anniversary with us!`,
      };
      case "memorial": return {
        card_headline: title,
        card_invite_body: `With love and gratitude, we invite family and friends to join us to remember ${who}.`,
        landing_page_story: `We are gathering to remember ${who}, and to give thanks for a life that meant so much to so many.\n\nFamily and friends are welcome to join us, to share memories and to support one another.`,
        guest_note_box: "",
        post_event_thank_you: `Thank you for being with us to remember ${who}, and for your kind words and support.`,
      };
      case "christmas": return {
        card_headline: title,
        card_invite_body: `Join us for ${it}! Good food, good company and plenty of festive cheer.`,
        landing_page_story: `Christmas is better together, so we’d love you to join us for ${it}.\n\nCome for the food and stay for the fun. Please let us know if you can make it.`,
        guest_note_box: "Please let us know if you can come, so we can plan the food.",
        post_event_thank_you: `Thank you for celebrating Christmas with us! Wishing you a very happy New Year.`,
      };
      case "new-year": return {
        card_headline: `Hello ${year}!`,
        card_invite_body: "Ring in the New Year with us! Join us for food, music and the countdown to midnight.",
        landing_page_story: `Let’s say goodbye to ${year - 1} and welcome ${year} together.\n\nJoin us for food, music and dancing, and be there for the countdown to midnight.`,
        guest_note_box: "Please let us know if you can come.",
        post_event_thank_you: `Thank you for seeing in the New Year with us! Wishing you a happy, healthy ${year}.`,
      };
      case "reunion": return {
        card_headline: title,
        card_invite_body: `It’s time to get together again! Join us for ${it}: old friends, good food and plenty of stories.`,
        landing_page_story: `We’re bringing everyone together again for ${it}.\n\nCome and catch up with old friends, share the memories and make some new ones. Please let us know if you can come.`,
        guest_note_box: "Please let us know if you can come, so we can plan the food.",
        post_event_thank_you: `Thank you for coming to ${it}! It was wonderful to see everyone together again.`,
      };
      case "corporate": return {
        card_headline: title,
        card_invite_body: `You are warmly invited to ${it}. An evening to celebrate our achievements, thank our people and look ahead together.`,
        landing_page_story: `We would be delighted if you could join us for ${it}.\n\nIt is a chance to come together, celebrate the year and recognise the people who made it. Please let us know if you can attend, and tell us about any food needs.`,
        guest_note_box: "Please let us know if you can attend, and any food needs.",
        post_event_thank_you: `Thank you for joining us for ${it}. It was a pleasure to celebrate with you.`,
      };
      case "sport": return {
        card_headline: title,
        card_invite_body: `${It} is coming! Teams, fans and families are all welcome. Come and cheer them on.`,
        landing_page_story: `${It} brings teams and supporters together for a day of great sport.\n\nCome and cheer on the teams, and enjoy the food and the atmosphere. Everyone is welcome.`,
        guest_note_box: "",
        post_event_thank_you: `Thank you to every team, supporter and helper who made ${it} such a great day!`,
      };
      case "charity": return {
        card_headline: title,
        card_invite_body: `Join us for ${it} and help us raise money for a good cause. Everyone is welcome.`,
        landing_page_story: `${It} is our chance to come together and make a difference.\n\nEveryone who joins in helps. Bring your friends and family, and help us make it a success.`,
        guest_note_box: "",
        post_event_thank_you: `Thank you to everyone who joined ${it}. Together we made a real difference.`,
      };
      case "lhosar": return {
        card_headline: title,
        card_invite_body: `Join us to celebrate ${it} with prayers, blessings, cultural dances and food. Everyone is welcome.`,
        landing_page_story: `${It} brings our community together to welcome the new year.\n\nJoin us for prayers and blessings, cultural programmes, dances and food. Everyone is welcome.`,
        guest_note_box: "",
        post_event_thank_you: "Thank you for celebrating Lhosar with us! Wishing you and your family a happy and healthy new year.",
      };
      default: return d.scale === "community" ? {
        card_headline: title,
        card_invite_body: `Everyone is welcome at ${it}! Music, food, culture and fun for all the family.`,
        landing_page_story: `${It} brings people together for a day to remember.\n\nEveryone is welcome, so bring your family and friends.`,
        guest_note_box: "",
        post_event_thank_you: `Thank you to everyone who came to ${it} and made it so special!`,
      } : {
        card_headline: title,
        card_invite_body: `You’re invited! Come and join us for ${it}: good food, good company and plenty of fun.`,
        landing_page_story: `We’re having ${it}, and it wouldn’t be the same without you.\n\nCome along, and please let us know if you can make it.`,
        guest_note_box: "Please let us know if you can come.",
        post_event_thank_you: `Thank you for coming to ${it}! It was lovely to have you with us.`,
      };
    }
  })();
  return Object.fromEntries(COPY_KEYS.map((k) => [k, clampText(c[k], COPY_FIELDS[k].max)])) as EventCopy;
}

// The labels offered for a "Daughter of / Son of" line.
export const PARENT_LABELS = ["Daughter of", "Son of", "Granddaughter of", "Grandson of", "Eldest son of", "Eldest daughter of", "Younger son of", "Younger daughter of"];


// ─────────────── Designs (owner, 9 Dec 2026) ───────────────
// A design is what a gallery card on the website shows and what "Try it free" starts the builder with
// (/new?design={id}): a kind of event and one of its complete looks, so the card a visitor likes is the invitation
// they begin with. The first eight are the best looks; every other kind keeps its own starting look.
export type Design = { id: string; kind: string; name: string; look: Look };
const D = (id: string, kind: string, look: Look, name = look.name): Design => ({ id, kind, name, look });
const FIRST_DESIGNS: Design[] = [
  D("wedding-champagne", "wedding", frameLook("champagne")),   // the wedding default since 28 Dec 2026 (owner)
  D("wedding-blush-rose", "wedding", BLUSH_ROSE),
  D("wedding-heirloom", "wedding", HEIRLOOM),
  // The two jewel frames (29 Dec 2026) sit near the front of the weddings shelf: luxury is what they show (owner).
  D("wedding-frame-jw_pearl", "wedding", frameLook("jw_pearl"), FRAME_SETS.jw_pearl.name),
  D("wedding-frame-jw_ruby", "wedding", frameLook("jw_ruby"), FRAME_SETS.jw_ruby.name),
  // Set 8 (30 Dec 2026): each shown on the kind of event it suits best (`sample` in FRAME_SETS), the kundan frame first.
  D("wedding-frame-jw_kundan", "wedding", frameLook("jw_kundan"), FRAME_SETS.jw_kundan.name),
  D("engagement-frame-jw_peacock", "engagement", frameLook("jw_peacock"), FRAME_SETS.jw_peacock.name),
  // New Year is fireworks first (owner, 30 Dec 2026: more atmosphere, less jewellery): the night sky (its own look) then these two, then the Art Deco jewels.
  D("new-year-champagne-fireworks", "new-year", NEW_YEAR_LOOKS[1]),
  D("new-year-colour-fireworks", "new-year", NEW_YEAR_LOOKS[2]),
  D("new-year-skyline-fireworks", "new-year", NEW_YEAR_LOOKS[3]),
  D("new-year-sparklers", "new-year", NEW_YEAR_LOOKS[4]),
  D("new-year-disco-confetti", "new-year", NEW_YEAR_LOOKS[5]),
  D("new-year-lantern-sky", "new-year", NEW_YEAR_LOOKS[6]),
  D("new-year-frame-jw_deco", "new-year", frameLook("jw_deco"), FRAME_SETS.jw_deco.name),
  D("anniversary-frame-jw_diamond", "anniversary", frameLook("jw_diamond"), FRAME_SETS.jw_diamond.name),
  D("birthday-frame-jw_tiara", "birthday", frameLook("jw_tiara"), FRAME_SETS.jw_tiara.name),
  D("christmas-frame-jw_emerald", "christmas", frameLook("jw_emerald"), FRAME_SETS.jw_emerald.name),
  D("lhosar-frame-jw_himalaya", "lhosar", frameLook("jw_himalaya"), FRAME_SETS.jw_himalaya.name),
  D("birthday-frame-jw_morganite", "birthday", frameLook("jw_morganite"), FRAME_SETS.jw_morganite.name),
  D("wedding-frame-jw_aqua", "wedding", frameLook("jw_aqua"), FRAME_SETS.jw_aqua.name),
  D("engagement-frame-jw_amethyst", "engagement", frameLook("jw_amethyst"), FRAME_SETS.jw_amethyst.name),
  D("anniversary-frame-jw_moonstone", "anniversary", frameLook("jw_moonstone"), FRAME_SETS.jw_moonstone.name),
  D("corporate-frame-jw_laurel", "corporate", frameLook("jw_laurel"), FRAME_SETS.jw_laurel.name),
  D("party-frame-jw_citrine", "party", frameLook("jw_citrine"), FRAME_SETS.jw_citrine.name),
  D("christmas-frame-jw_snowflake", "christmas", frameLook("jw_snowflake"), FRAME_SETS.jw_snowflake.name),
  D("birthday-frame-jw_blossom", "birthday", frameLook("jw_blossom"), FRAME_SETS.jw_blossom.name),
  D("wedding-crimson-dahlia", "wedding", CRIMSON_DAHLIA),
  D("wedding-blue-garden", "wedding", BLUE_GARDEN),
  D("wedding-emerald", "wedding", EMERALD),
  D("birthday-blooms", "birthday", BIRTHDAY_BLOOMS),
  D("birthday-peonies", "birthday", BUBBLY_PEONIES_CHAMPAGNE),
  // More birthdays, each with its own people and age in the gallery (owner, 9 Dec 2026; words and photos in `BIRTHDAY_CARDS`, lib/site-samples.ts).
  D("birthday-roses", "birthday", BUBBLY_ROSES_BLUSH),
  D("birthday-balloons", "birthday", BALLOONS_CHAMPAGNE),
  D("birthday-lanterns", "birthday", LANTERNS_EMERALD),
  D("birthday-oval", "birthday", HEIRLOOM, "Heirloom portrait"),
  D("engagement-wreath", "engagement", WREATH),
  D("pasni-marigold", "pasni", MARIGOLD_CASCADE),
  D("lhosar-himalayan", "lhosar", HIMALAYAN_BLOOMS),
];
// The website's cards for these kinds are hand-made samples (lib/site-samples.ts),
// so "Try it free" opens the design the card shows: change the two together.
const card = (name: string, palette: string, border: BorderKey, textStyle: Look["textStyle"], photoStyle: Look["photoStyle"]): Look =>
  ({ key: "card", name, palette, border, textStyle, template: "classic", photoStyle });
const CARD_LOOKS: Record<string, Look> = {
  party: card("Birthday blooms", "citrus", "birthday_blooms", "playful", "arch"),
  engagement: card("Imperial gold", "heirloom_ivory", "imperial_gold", "gold_foil", "heart"),
  anniversary: card("Golden lotus", "royal_navy_foil", "golden_lotus", "gold_foil", "heart"),
  reunion: card("Khukuri", "royal_blue_gold", "khukuri", "formal", "hero"),
};
const ownLook = (kind: string): Look | undefined => CARD_LOOKS[kind] ?? looksFor(kind)[0];

// The other full paper-flower frames (28 Dec 2026, owner: show them in the gallery too): one card each, on the kind of event the
// frame is mainly offered to (`FRAME_SETS[id].sample`), after that kind's other designs. The words and photo of each are in
// BIRTHDAY_CARDS (lib/site-samples.ts) under the same id. Champagne rose is already first in FIRST_DESIGNS.
const FRAME_DESIGNS: Design[] = FRAME_IDS.filter((id) => id !== "champagne" && !(FRAME_SETS[id] as FrameSet).jewel).map((id) => D(`${FRAME_SETS[id].sample}-frame-${id}`, FRAME_SETS[id].sample, frameLook(id), FRAME_SETS[id].name));
export function designsFor(kinds: string[]): Design[] {
  // a kind keeps its own starting card unless a hand-made design already stands for it; the jewel frames are extra (30 Dec 2026: they had hidden the New Year, anniversary, corporate and party cards)
  const own = kinds.filter((k) => !FIRST_DESIGNS.some((d) => d.kind === k && !d.id.includes("-frame-jw_")) || k === "christmas" || k === "engagement" || k === "new-year").map((k) => D(`${k}-own`, k, ownLook(k)!, ownLook(k)?.name));
  return [...FIRST_DESIGNS, ...own, ...FRAME_DESIGNS.filter((d) => kinds.includes(d.kind))];
}
export function designOf(id: string | null | undefined): Design | null {
  if (!id) return null;
  const first = FIRST_DESIGNS.find((d) => d.id === id) ?? FRAME_DESIGNS.find((d) => d.id === id);
  if (first) return first;
  const m = /^(.+)-own$/.exec(id);
  const look = m ? ownLook(m[1]) : null;
  return m && look && eventType(m[1]) ? D(id, m[1], look) : null;
}
