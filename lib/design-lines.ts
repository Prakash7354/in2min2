// The short line under each design's big name in the home gallery (owner, 11 Dec 2026): three
// words in the spirit of the logo's "Create · Invite · Celebrate", so a visitor can picture the
// day. Keyed by design id (`designsFor`, app/new/kinds.ts).

const LINES: Record<string, [string, string, string]> = {
  "wedding-champagne": ["Gather", "Toast", "Remember"],
  "wedding-frame-dahlia": ["Adore", "Pledge", "Celebrate"],
  "wedding-frame-jw_pearl": ["Shimmer", "Toast", "Treasure"],
  "wedding-frame-jw_ruby": ["Glow", "Vow", "Rejoice"],
  "wedding-frame-jw_kundan": ["Adorn", "Bless", "Rejoice"],
  "engagement-frame-jw_peacock": ["Say yes", "Sparkle", "Celebrate"],
  "new-year-frame-jw_deco": ["Dress up", "Toast", "Countdown"],
  "anniversary-frame-jw_diamond": ["Treasure", "Toast", "Together"],
  "birthday-frame-jw_morganite": ["Glow", "Toast", "Cake"],
  "birthday-frame-jw_tiara": ["Crown", "Dance", "Toast"],
  "christmas-frame-jw_emerald": ["Gather", "Feast", "Sparkle"],
  "lhosar-frame-jw_himalaya": ["Greet", "Dance", "Feast"],
  "wedding-frame-blush": ["Blush", "Vow", "Dance"],
  "wedding-frame-hydrangea": ["Stroll", "Toast", "Dance"],
  "wedding-frame-jasmine": ["Gather", "Bless", "Rejoice"],
  "engagement-frame-blossom": ["Ask", "Say yes", "Blossom"],
  "anniversary-frame-peachlily": ["Remember", "Raise a glass", "Together"],
  "birthday-frame-peony": ["Wish", "Play", "Cake"],
  "birthday-frame-sunflower": ["Sunshine", "Games", "Cake"],
  "ceremony-frame-marigold": ["Bless", "Feed", "Celebrate"],
  "lhosar-frame-gurans": ["Greet", "Dance", "Feast"],
  "christmas-frame-poinsettia": ["Gather", "Feast", "Glow"],
  "memorial-frame-lily": ["Remember", "Honour", "Gather"],
  "wedding-heirloom": ["Promise", "Cherish", "Forever"],
  "wedding-blush-rose": ["Bloom", "Embrace", "Belong"],
  "wedding-crimson-dahlia": ["Adore", "Vow", "Rejoice"],
  "wedding-blue-garden": ["Stroll", "Toast", "Dance"],
  "wedding-emerald": ["Shine", "Gather", "Treasure"],
  "engagement-own": ["Ask", "Say yes", "Celebrate"],
  "engagement-wreath": ["Ring", "Flowers", "Promise"],
  "anniversary-own": ["Remember", "Toast", "Still dancing"],
  "birthday-blooms": ["Smile", "Sparkle", "Celebrate"],
  "birthday-peonies": ["Pop", "Pour", "Cheers"],
  "birthday-roses": ["Gather", "Toast", "Remember"],
  "birthday-balloons": ["Giggle", "Play", "Cake"],
  "birthday-lanterns": ["Light", "Wish", "Together"],
  "birthday-oval": ["Look back", "Raise a glass", "Enjoy"],
  "party-own": ["Come in", "Laugh", "Stay late"],
  "new-year-own": ["Count down", "Cheers", "Begin"],
  "reunion-own": ["Meet", "Remember", "Reconnect"],
  "pasni-marigold": ["First rice", "Blessings", "Joy"],
  "bratabandha-own": ["Thread", "Blessing", "Becoming"],
  "ceremony-own": ["Gather", "Bless", "Belong"],
  "lhosar-himalayan": ["Welcome", "Dance", "Feast"],
  "mela-own": ["Music", "Stalls", "Sunshine"],
  "christmas-own": ["Gather", "Feast", "Be merry"],
  "community-own": ["Meet", "Share", "Shine"],
  "charity-own": ["Give", "Join in", "Make a difference"],
  "corporate-own": ["Thank", "Toast", "Together"],
  "sport-own": ["Play", "Cheer", "Lift the cup"],
  "memorial-own": ["Remember", "Honour", "Cherish"],
};

export const designLine = (id: string): readonly string[] | null => LINES[id] ?? null;

// The little ribbon on a design's plate in the shelf (owner, 11 Dec 2026). Only on some, so it
// stands out. Never "Popular" or "Best seller" until there are figures to show it. Take "New"
// off after a few weeks.
export type DesignTag = "New" | "Our pick" | "Traditional";

const TAGS: Record<string, DesignTag> = {
  "wedding-champagne": "New",
  "wedding-frame-jw_pearl": "New",
  "wedding-frame-jw_ruby": "New",
  "wedding-frame-jw_kundan": "New",
  "engagement-frame-jw_peacock": "New",
  "new-year-frame-jw_deco": "New",
  "anniversary-frame-jw_diamond": "New",
  "birthday-frame-jw_morganite": "New",
  "birthday-frame-jw_tiara": "New",
  "christmas-frame-jw_emerald": "New",
  "lhosar-frame-jw_himalaya": "New",
  "wedding-heirloom": "Traditional",
  "wedding-blush-rose": "Our pick",
  "birthday-blooms": "Our pick",
  "engagement-wreath": "New",
  "birthday-peonies": "New",
  "birthday-lanterns": "New",
  "pasni-marigold": "Traditional",
  "bratabandha-own": "Traditional",
  "ceremony-own": "Traditional",
  "lhosar-himalayan": "Traditional",
  "christmas-own": "Our pick",
  "community-own": "New",
  "charity-own": "New",
};

export const designTag = (id: string): DesignTag | null => TAGS[id] ?? null;
