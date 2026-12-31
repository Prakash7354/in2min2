// Makes the Pinterest pin sheet (31 Dec 2026): docs/pinterest-pins.json (for the script) and docs/PINTEREST-PINS.md (to read).
//   node scripts/social/make-pin-sheet.mjs
// Wording is plain and says only what is built. Cultural wording (Pasni, Lhosar) is for the owner to check.
import { writeFileSync } from "node:fs";

const SITE = "https://in2min2.com";
const BOARDS = {
  wedding: ["Wedding invitation designs", "240942717503992223"],
  birthday: ["Birthday invitation designs", "240942717503992236"],
  engagement: ["Engagement and anniversary invitation designs", ""],
  anniversary: ["Engagement and anniversary invitation designs", ""],
  "new-year": ["Christmas and New Year invitation designs", ""],
  christmas: ["Christmas and New Year invitation designs", ""],
  party: ["Party and business event invitation designs", ""],
  corporate: ["Party and business event invitation designs", ""],
  pasni: ["Nepali celebration invitation designs", ""],
  lhosar: ["Nepali celebration invitation designs", ""],
};
const TAIL = " Make yours in about two minutes, share it by link, and see who is coming in one place. in2min2.com";
// id, kind, design name, the title, the line about the look
const P = [
  ["wedding-champagne", "wedding", "Champagne rose frame", "Champagne rose wedding invitation", "Cream and blush paper roses with a soft bow frame the couple's names."],
  ["wedding-blush-rose", "wedding", "Blush rose", "Blush rose wedding invitation", "Painted blush roses and fine gold lines on warm ivory, with script names."],
  ["wedding-heirloom", "wedding", "Heirloom ivory", "Ivory and gold heirloom wedding invitation", "Ivory paper, gold foil lettering and a traditional ornate gold border."],
  ["wedding-frame-jw_pearl", "wedding", "Pearl and crystal frame", "Pearl and crystal wedding invitation on black velvet", "Pearls, crystal and champagne bows glow against deep black velvet."],
  ["wedding-frame-jw_ruby", "wedding", "Ruby and pearl corners", "Ruby and pearl wedding invitation", "Rubies, pearls and gold filigree in the corners over rich burgundy."],
  ["wedding-frame-jw_kundan", "wedding", "Kundan polki frame", "Kundan polki wedding invitation", "Gold kundan jewellery work frames the card, in the style of traditional bridal jewellery."],
  ["wedding-crimson-dahlia", "wedding", "Crimson dahlia", "Crimson dahlia wedding invitation", "Deep red dahlias and gold leaves on cream, with copperplate script."],
  ["wedding-blue-garden", "wedding", "Blue garden", "Blue garden wedding invitation", "Soft blue flowers and greenery in a garland across the card."],
  ["wedding-emerald", "wedding", "Emerald & gold", "Emerald and gold wedding invitation", "Deep emerald green with gold lettering for a rich, formal look."],
  ["wedding-frame-jw_aqua", "wedding", "Aquamarine and pearl corners", "Aquamarine and pearl wedding invitation", "Cool aquamarine stones and pearls in two corners over deep navy."],
  ["engagement-frame-jw_peacock", "engagement", "Peacock feather corners", "Peacock feather engagement invitation", "Jewel-toned peacock feathers in teal and gold, in the corners."],
  ["engagement-frame-jw_amethyst", "engagement", "Amethyst lace frame", "Amethyst and gold lace engagement invitation", "Purple amethyst and delicate gold lace on a deep plum background."],
  ["engagement-wreath", "engagement", "Marigold wreath", "Marigold wreath engagement invitation", "A warm wreath of marigolds around the photo, for a joyful engagement."],
  ["anniversary-frame-jw_diamond", "anniversary", "Diamond line frame", "Diamond anniversary invitation", "A fine line of diamonds frames the card on deep colour."],
  ["anniversary-frame-jw_moonstone", "anniversary", "Moonstone corners", "Moonstone anniversary invitation", "Pale moonstones and silver in the corners over a deep, quiet background."],
  ["birthday-blooms", "birthday", "Birthday blooms", "Birthday blooms invitation", "Bright flowers with party script lettering, for a birthday that feels like a garden party."],
  ["birthday-peonies", "birthday", "Peonies and bubbly", "Peonies and champagne birthday invitation", "Deep red peonies and a champagne toast, made for a grown-up birthday."],
  ["birthday-roses", "birthday", "Roses and bubbly", "Roses and champagne birthday invitation", "Cream and dusty-pink roses with rose-gold balloons and a champagne toast."],
  ["birthday-balloons", "birthday", "Gold balloons", "Gold balloons birthday invitation", "Gold and pearl balloons with a gift box for a bright, cheerful birthday."],
  ["birthday-lanterns", "birthday", "Emerald lanterns", "Emerald and gold lantern birthday invitation", "Glowing lanterns on deep emerald green, for an evening celebration."],
  ["birthday-frame-jw_tiara", "birthday", "Sapphire tiara frame", "Sapphire tiara birthday invitation", "A sparkling sapphire tiara frame on navy, perfect for an 18th or 21st."],
  ["birthday-frame-jw_blossom", "birthday", "Pink blossom frame", "Pink blossom birthday invitation", "Pink blossom and pearls on deep plum, soft and elegant."],
  ["new-year-champagne-fireworks", "new-year", "Champagne fireworks", "Champagne fireworks New Year's Eve invitation", "Gold fireworks across a midnight sky for a New Year's Eve party."],
  ["new-year-colour-fireworks", "new-year", "Colour fireworks", "Colourful fireworks New Year's Eve invitation", "Bursts of colour over a dark night sky, lively and festive."],
  ["new-year-frame-jw_deco", "new-year", "Art Deco diamond frame", "Art Deco New Year's Eve invitation", "Diamond lines in an Art Deco frame, glamorous for a black-tie countdown."],
  ["christmas-frame-jw_emerald", "christmas", "Emerald and gold corners", "Emerald and gold Christmas invitation", "Emerald and gold corners for an elegant Christmas dinner or party."],
  ["christmas-frame-jw_snowflake", "christmas", "Snowflake diamond corners", "Snowflake Christmas invitation", "Diamond snowflakes in the corners, cool and sparkling for a winter gathering."],
  ["party-frame-jw_citrine", "party", "Citrine and gold corners", "Citrine and gold party invitation", "Warm golden citrine stones for a party with a little glamour."],
  ["corporate-frame-jw_laurel", "corporate", "Gold laurel and pearl frame", "Gold laurel business event invitation", "A gold laurel and pearl frame for dinners, awards and company events."],
  ["pasni-marigold", "pasni", "Marigold cascade", "Marigold Pasni invitation", "Marigolds cascading across the card for a baby's first rice-feeding (Pasni) celebration."],
  ["lhosar-himalayan", "lhosar", "Himalayan blooms", "Himalayan blooms Lhosar invitation", "Himalayan flowers and warm colours for a Lhosar celebration."],
  ["lhosar-frame-jw_himalaya", "lhosar", "Himalayan turquoise corners", "Turquoise and coral Lhosar invitation", "Turquoise and coral jewellery in the corners, inspired by Himalayan style."],
];

const pins = P.map(([id, kind, name, title, line]) => {
  const [board, board_id] = BOARDS[kind];
  const description = `${line}${TAIL}`;
  if (title.length > 100 || description.length > 500) throw new Error("too long: " + id);
  return { id, kind, board, board_id, title, description, link: `${SITE}/${kind}`, image_url: `${SITE}/gallery/${id}.webp`, alt_text: `${name} design: an online ${kind.replace("-", " ")} invitation card made with in2min2`, posted: false };
});
writeFileSync("docs/pinterest-pins.json", JSON.stringify(pins, null, 2) + "\n");
const md = ["# Pinterest pins (31 Dec 2026)", "", "Made by `scripts/social/make-pin-sheet.mjs`; the machine copy is `docs/pinterest-pins.json`. 32 pins, one picture each from `public/gallery/`. Boards with no id still have to be made on Pinterest (public). The Pasni and Lhosar lines are for the owner to check.", "",
  ...[...new Set(pins.map((p) => p.board))].flatMap((b) => [`## ${b}${pins.find((p) => p.board === b).board_id ? "" : "  (board still to be made)"}`, "", ...pins.filter((p) => p.board === b).map((p) => `- **${p.title}**: ${p.description} Link: ${p.link}. Picture: \`${p.id}\``), ""])];
writeFileSync("docs/PINTEREST-PINS.md", md.join("\n"));
console.log(`${pins.length} pins; boards:`, [...new Set(pins.map((p) => p.board))].join(" | "));
