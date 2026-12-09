# Text rules for the gallery designs (9 Dec 2026)

Checked on `/studio/stress` (never linked, noindex): each of the eight designs with five cases: the sample, the longest
words the builder allows, one short name, English with Nepali at full length, and no photo.

## What goes where, and the limits (the builder's own boxes)
| Text | Where it shows | Limit | If it is longer |
|---|---|---|---|
| Names (each side of "&") | the big script title | 58 characters each | the title shrinks and wraps to more lines; the card grows taller |
| Event name | the title when no names | 120 | same |
| Card headline (AI or typed) | the title | 45 (`COPY_FIELDS`) | the box stops at 45 |
| Invitation text | under the title | 180 | the box stops at 180; shown whole |
| Second language | under the title and under the invitation text | same limits as the English | shown whole, in its own script |
| Date | SATURDAY / 23 / JANUARY 2027 (stationery designs), one fixed format; the time under it, "1:30 PM to 11:45 PM" when it ends | n/a | n/a |
| Venue name | spaced capitals under the time | 120 | wraps to up to four lines |
| Address | only on the full page and the maps link | 300 | n/a |
| "Parents" lines | two columns above the date | the host's own words | wrap inside their column |

## What the stress page showed (no design broke)
- Long names make the card taller; the border art stays at the corners and nothing overlaps the photo, the date or Reply.
- A hyphenated name wider than the card ("Christopher-James" in a big script) can break just before its hyphen. Rare; not changed.
- No photo: the arch shows the couple's initials on the design's colour. Every design held up.
- English with Nepali at full length: both blocks show whole; the card is longer but nothing is cut.

## Rule for new designs
Run `/studio/stress` with the design added to `IDS` before it goes in the gallery. Check: longest names, one short name,
English plus Nepali, no photo.
