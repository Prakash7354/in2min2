# Social media posting rule

Owner's request, 21 Dec 2026: make and book posts in packs, so the weeks in between are free.
He confirmed 8 posts on Sundays and Tuesdays (21 Dec 2026).

## The rhythm

- **One pack = 8 posts**, two a week (**Sunday and Tuesday, 7pm UK**), so four weeks.
- **Start the next pack when one week of booked posts is left.**
- One sitting per pack:
  1. Claude shows a table: date, video, where, caption. The owner changes or approves it.
  2. Claude records all the videos into `clips/ready-to-post/`, named `YYYY-MM-DD-Day-what.mp4`.
  3. The owner watches them.
  4. One yes books them all. Nothing is booked without it.
- At the start of each pack, look at which posts were watched longest and make more of those.

## Two kinds of post (owner, 31 Dec 2026)

1. **Invitation posts (the core).** The product shown as the invitation card: mostly **animated** (the envelope opens, the page scrolls) and some **still pictures** (a PNG or JPG of the card in its full beauty, no screen furniture), so the pictures can be found in image search and
   shared as they are. In a pack of 8: about 5 animated invitations, 2 stills (single picture or a swipe carousel, `make-stills.mjs`), 1 feature or tip.
2. **Greeting posts (the connection).** Only for the specific occasions in [SOCIAL-GREETINGS-2027.md](SOCIAL-GREETINGS-2027.md): the greeting card opening, the sharing banner on Facebook. Nothing else gets a greeting.

Credit budget: a month's 20 posts = one pack (8) + the month's greetings (1 to 4) + a few spare. One post to three apps is one credit.

## What goes in a pack

| How many | Kind |
|---|---|
| 4 | Invitation opening, a different occasion each time |
| 1 | Cards showcase, ending "Which one is yours?" |
| 1 | What you get, or one feature (guest list, replies, TV, thank-you page) |
| 1 | Real hands using an invitation |
| 1 | Seasonal (the next occasion on the calendar) |

Product first: the picture or video has to work without the caption.

## Captions

Short. "Come and explore: in2min2.com". Four or five hashtags. "in2min2" in small letters.

## Check every video before showing it

- Look at frames from the whole video.
- "Days to go" and "Please reply by" are counted from the **recording** day. Give samples dates at
  least eight weeks ahead; a reply-by date must not have passed on the posting day.
- Only what is built (no Gifts or Guestbook lines).
- Lamps and candles lit. Neutral imagery in shared photo mixes.
- Made-up names and numbers only. No realistic AI people shown as guests.
- Invitation cards are never shown on the TV: the TV shows guests' photos.

## Booking

- bundle.social, accounts `in2min2events`: Facebook (Reel), Instagram (Reel, also in the feed),
  TikTok (public, marked as promoting own business). Picture posts skip TikTok.

## The free plan's limit: 20 posts a month

- One post to three apps counts as **one**.
- It counts in the month you **book** it, not the month it appears.
- The count seems to follow the calendar month (on 21 Dec it showed 13, which is exactly what was booked in
  December; bundle.social's pricing page does not say). **Check the count on 1 January 2027.**
- So: a pack is 8, at most one pack booked in most months (two in one month is 16, still under 20).
  Check `get_usage` before booking.
- Next pack: prepare and record from 29 Dec, **book on or after 1 January** (only 7 are left for December,
  and the last booked post is 5 January).

## Tools

- `scripts/dev/make-clip.mjs <sample>`: an invitation opening (needs `npx next dev -p 3100`).
- `scripts/dev/make-what-you-get.mjs`: the "what you get" video.
- `LEAD=hand node scripts/dev/make-clip.mjs <sample>`: the same, starting on a hand holding the phone
  (the "real hands" post; fixed 21 Dec 2026). Works only on the owner's Mac (the hand picture is not in git).
- `scripts/dev/make-guest-list.mjs` and `scripts/dev/make-showcase.mjs`: the guest list and "Which one is yours?" videos.
- Sample dates are moved at least ten weeks ahead by the studio page, whatever the sample says.
- The next pack, ready and waiting to be booked: [social-pack-2027-01.md](social-pack-2027-01.md).
- Pack 3 (7 Feb to 2 Mar 2027) is planned, with eight different looks: [social-pack-2027-02-plan.md](social-pack-2027-02-plan.md). Nothing recorded or booked.
