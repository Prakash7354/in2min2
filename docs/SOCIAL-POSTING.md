# Social media posting rule

Owner's request, 21 Dec 2026: make and book posts in packs, so the weeks in between are free.
The pack size and days below are **Recommended** until he confirms them.

## The rhythm

- **One pack = 8 posts**, two a week (**Sunday and Tuesday, 7pm UK**), so four weeks.
- **Start the next pack when one week of booked posts is left.**
- One sitting per pack:
  1. Claude shows a table: date, video, where, caption. The owner changes or approves it.
  2. Claude records all the videos into `clips/ready-to-post/`, named `YYYY-MM-DD-Day-what.mp4`.
  3. The owner watches them.
  4. One yes books them all. Nothing is booked without it.
- At the start of each pack, look at which posts were watched longest and make more of those.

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
- bundle.social counts each booked post against a limit of 20 (13 used on 21 Dec 2026; when it
  resets is not known). Check before booking a pack.

## Tools

- `scripts/dev/make-clip.mjs <sample>`: an invitation opening (needs `npx next dev -p 3100`).
- `scripts/dev/make-what-you-get.mjs`: the "what you get" video.
- The hand-and-phone opening (`LEAD=hand`) has been broken since the envelope began turning over.
  Fix it, or use footage the owner films, before planning a "real hands" post.
