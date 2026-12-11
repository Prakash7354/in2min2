// The short line under each design's big name in the home gallery (owner, 11 Dec 2026): three
// words in the spirit of the logo's "Create · Invite · Celebrate", so a visitor can picture the
// day. Keyed by design id (`designsFor`, app/new/kinds.ts).

const LINES: Record<string, [string, string, string]> = {
  "wedding-heirloom": ["Promise", "Cherish", "Forever"],
  "wedding-blush-rose": ["Bloom", "Embrace", "Belong"],
  "wedding-crimson-dahlia": ["Adore", "Vow", "Rejoice"],
  "wedding-blue-garden": ["Stroll", "Toast", "Dance"],
  "wedding-emerald": ["Shine", "Gather", "Treasure"],
  "engagement-own": ["Ask", "Say yes", "Celebrate"],
  "anniversary-own": ["Remember", "Toast", "Still dancing"],
  "birthday-blooms": ["Smile", "Sparkle", "Celebrate"],
  "birthday-peonies": ["Pop", "Pour", "Cheers"],
  "birthday-roses": ["Gather", "Toast", "Treasure"],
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
