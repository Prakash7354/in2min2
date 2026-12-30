# Social pack 3: plan, 7 February to 2 March 2027 (30 Dec 2026)

Follows [SOCIAL-POSTING.md](SOCIAL-POSTING.md): 8 posts, Sundays and Tuesdays at 7pm UK, one yes books them all. **Nothing is recorded or booked yet.** Pack 2 (10 Jan to 2 Feb, [social-pack-2027-01.md](social-pack-2027-01.md)) is recorded and waits to be booked on or after 1 January.

**Why a plan first:** packs 1 and 2 are mostly one look (the envelope opens, a card appears). Pack 3 keeps the product-first rule but varies *how* each post looks, so the feed does not feel like one clip repeated, and so we learn which look people watch.

## The eight looks (series)

Every post belongs to one series. Each series has its own opening frame, closing card colour and caption style, so a viewer can tell them apart in a second. No series twice in a row.

| Series | What it looks like | Length | Closing card | Caption style | Built? |
|---|---|---|---|---|---|
| **Opens** | The envelope opens onto a card, then the page scrolls (`make-clip.mjs`) | 8-10 s | navy | a wish ("Getting married this year?") | yes |
| **In hand** | A hand holds a phone, taps, the envelope opens (`LEAD=hand`) | 12 s | navy | "One tap, and it opens." | yes (owner's Mac only) |
| **Which one** | Eight real cards in quick cuts (`make-showcase.mjs`); this time a theme (jewel frames; Christmas to spring) | 12 s | gold | a question: "Which one is yours?" | yes, needs a new card list |
| **Colour swap** | One design, four colours, a soft swap every 2 s | 8 s | cream | "Same card. Four moods." | **to build** (small script: studio page + palette changes) |
| **Close-up** | A slow zoom on the gems, ribbon and gold of one design, one word on screen ("Sparkle") | 8 s | dark, no logo until the end | one line, no question | **to build** (zoom on the studio card, same recorder) |
| **Tip** | One feature in plain words: the replies ring, food needs, the guest list, the TV wheel (`make-what-you-get.mjs` style, short) | 10-12 s | teal | "Did you know?" | partly (the screens exist) |
| **Stills** | A carousel of 5 pictures (cards on a table scene), swipe to see the colours | 5 pictures | none | "Swipe for the colours" | **to build** (screenshots with `shoot.mjs`; picture posts skip TikTok but still count once) |
| **Say it** | Big words on a plain colour: a question or a plain comparison, no card at all | 6 s | cream | "WhatsApp or an invitation page?" | **to build** (one text-slide script; claims only what is built) |

## The pack

| Date | Series | What | Caption (draft) |
|---|---|---|---|
| Sun 7 Feb | Colour swap | Pearl and crystal frame: black, ruby, emerald, navy | Same card. Four moods. ✨ Come and explore: in2min2.com #in2min2 #weddinginvitation #digitalinvitation #engaged |
| Tue 9 Feb | Close-up | Sapphire tiara frame, slow zoom on the sapphire and bow | Every detail, drawn with care. 💎 Come and explore: in2min2.com #in2min2 #invitationdesign #18thbirthday #onlineinvitation |
| Sun 14 Feb | Opens | Amethyst lace or Rose-gold morganite (engagement or Valentine's); the studio envelope page needs a scene for it, or use the plain sparkle envelope | Popping the question? Tell everyone beautifully. 💕 Come and explore: in2min2.com #in2min2 #valentinesday #engagementparty #shesaidyes |
| Tue 16 Feb | Tip | The Reply dashboard: the ring, food needs, "Plan for about N" | Who is coming, and who needs a vegetarian meal? See it at a glance. Come and explore: in2min2.com #in2min2 #rsvp #partyplanning #eventplanner |
| Sun 21 Feb | Which one | Eight jewel frames (Pearl, Ruby, Kundan, Deco, Tiara, Emerald, Aqua, Blossom) | Which one is yours? ✨ Come and explore: in2min2.com #in2min2 #invitationdesign #weddinginvitation #onlineinvitation |
| Tue 23 Feb | In hand | A hand opens an invitation (Blush rose or Moonstone) | One tap, and it opens. 💌 Come and explore: in2min2.com #in2min2 #digitalinvitation #weddinginvitation #rsvp |
| Sun 28 Feb | Stills | Five pictures: the Champagne rose card in five colours | Pick your colour. Swipe → Come and explore: in2min2.com #in2min2 #weddingdecor #invitations #colourpalette |
| Tue 2 Mar | Say it | "Your invitation. One link. Every reply in one place." (only what is built) | Still chasing replies in a group chat? There is a calmer way. Come and explore: in2min2.com #in2min2 #rsvp #partyplanning #eventplanner |

Why this order: the first two posts are the new designs shown in two different ways, then a seasonal opener, then a useful tip (not every post is a pretty card), then the big "which one", then the hand, a swipe picture, and a word-only post to end. Dark and light cards alternate, and no two posts in a row share a length or an end colour.

## What to build before recording

1. **Colour swap** and **Close-up**: new studio views and a recorder run. About half a day each.
2. **Which one** with a theme: change the card list in `make-showcase.mjs`.
3. **Say it** and **Stills**: a text slide (`clip-slide.mjs` already draws the closing card), and screenshots.
4. **Envelope scenes for the jewel designs:** they have none, so an "Opens" clip of a jewel card uses the plain sparkle envelope. Better: choose Blush rose, Crimson dahlia or the Christmas bow for the "Opens" and "In hand" posts and keep the jewels for the swap, close-up and which-one posts.

## Rules (from SOCIAL-POSTING.md, repeated because they catch us)

- Sample dates at least eight weeks ahead; a reply-by date must not have passed on the posting day.
- Only what is built: no Gifts, Guestbook, menus or printable itineraries; say nothing about prices or the free plan's end date.
- Lamps and candles lit; no realistic AI people as guests; made-up names and numbers.
- Cultural wording (kundan, Himalayan, peacock) is checked by the owner first.
- Free plan: 20 posts a month; one post to three apps counts as one; it counts in the month you book it. Pack 2 is booked in January (8), pack 3 in February (8): check `get_usage` first.

## How we learn which look works

After pack 2 and again after pack 3, list each post's watch time, shares and saves by series. Make more of the top two series and one fewer of the bottom one. Keep one new series in every pack so something is always being tested.

## Decisions for the owner

1. Is the series list right (eight looks), or should one go?
2. Is Valentine's (14 Feb) the right seasonal post, or Lunar New Year, Ramadan or Lhosar instead? Their dates need checking before we promise anything.
3. Is "Say it" (words only) wanted, or should every post show a card?
