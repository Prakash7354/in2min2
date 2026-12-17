# Envelope table pictures: where the files are

The pictures the envelope sits on ("tables"). Made by the owner in Nano Banana from prompts; turned into the website's files by `scripts/art/extra-scenes.mjs` (tall = 1080 wide, wide = 1920 wide, webp). `images/` is git-ignored: these sources are on the owner's Mac only, so keep them.

## Where files are saved
- `images/photos/painted/` is the home of the finished pictures (`{name}-table-001.jpeg` tall, `{name}-table-wide-00N.jpeg` wide; the highest number is the latest).
- Nano Banana sometimes saves into `images/photos/painted/table-references/` instead (or `~/Downloads`). **Look in all three.** Every picture in `table-references/` that has the same name in `painted/` is an identical copy (checked by checksum, 17 Dec 2026).
- `table-references/` also holds the tall reference pictures used to ask for each wide version.
- Names can arrive with a space, "=" or a trailing "  .jpeg": rename to `{name}-table-wide-00N.jpeg` before use.

## Which picture feeds which scene (`ENVELOPE_SCENES`, `lib/catalog.ts`)
| Scene | Tall file | Wide source |
|---|---|---|
| Heirloom ivory (Imperial gold + `heirloom_ivory`) | `ivory-linen-table-002` | `ivory-linen-table-wide-001` |
| Birthday blooms | made earlier by `envelope-scenes.mjs` | `birthday-table-wide-003` |
| Lanterns and gifts | made earlier by `envelope-scenes.mjs` | `lanterns-table-wide-004` |
| New Year | `newyear-table-001` | `newyear-table-wide-002` (also saved as `newyear-table-002`) |
| Gold balloons / charity | made earlier | `balloons-table-wide-002` |
| Peonies and bubbly | made earlier | `peony-table-wide-001` |
| Roses and bubbly | made earlier | `rosebub-table-wide-002` |
| Blush rose | made earlier | `blush-table-wide-002` |
| Crimson dahlia (weddings) | made earlier | `dahlia-table-wide-002` |
| Blue garden | made earlier | `bluegarden-table-wide-002` |
| Marigold cascade | made earlier | `mgcascade-table-wide-002` |
| Marigold toran | `pasni-toran-table-to-edit` (mala removed) | `mgtoran-table-wide-002` |
| Himalayan blooms | made earlier | `hmb-table-wide-002` |
| Christmas | made earlier | `christmas-table-wide-002` |
| Dinner (Work parties) | `top-down-stationary-001` | `dinner-table-wide-002` |
| Emerald velvet | `emerald-velvet-table-001` | `emerald-table-wide-002` |
| Football | `football-table-001` | `football-table-wide-002` |
| Reunion | `reunion-table-001` | `reunion-table-wide-002` |

Older versions to ignore: `lanterns-table-wide-002/003` (lanterns leaning, then plum velvet), `ivory-linen-table-001`, `dahlia-table-wide-001`, `mgcascade-table-wide-001`, `birthday-table-wide-002` (unlit candle).

## Rules for every table
- Every candle, lamp, lantern, diya and sparkler must be **lit**.
- Keep the middle half empty: the card sits there.
- One Nano Banana chat per table (a long chat carries the last surface over).
