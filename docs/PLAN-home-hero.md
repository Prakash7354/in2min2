# Plan: home-page hero (9 Dec 2026, owner's brief)

Mock-up: [hero-1.png](mockups/hero-1.png) (source `hero-1.html`; the dashboard and card are real screenshots, the wheel is drawn from the site's own photos).

## Update after review (9 Dec 2026)
Owner: the TV looked smaller than the tablet and phone (less real), and the wheel should travel on an **oval seen from slightly above** (front cards low and big, back cards high, small and dim). New mock-up [hero-2.png](mockups/hero-2.png): the TV is the biggest thing, at the back; the tablet and phone stand in front of it. The wheel change is a small tilt in `components/photos/photo-wheel.tsx` (back cards up, front cards down), as an option so the real TV and guests' pages stay as they are. Hero wheel as a short looping video (about 400 KB per event type, recorded from the real wheel), the live wheel stays in "On the day" behind a Start button.

## Update 2 (9 Dec 2026): the wheel as a ring, a shorter card
Mock-up [hero-3.png](mockups/hero-3.png). **Wheel:** a ring seen from slightly above, like a globe. The front three face the viewer; each card further round turns more side-on until only its edge shows, then it slips behind the front cards. Nothing at the back is drawn and no photo shows its back (`backface-visibility: hidden`; in the real wheel, cards beyond about 90 degrees are not drawn). Right-hand cards grow out of a sliver the same way. A faint gold oval on the stage shows the path. The even-gap and glide logic in `photo-wheel.tsx` stays. **Card:** the hero's invitation is a shorter card so it fits the phone whole at full size: no long message, one language, date and time on one line, no reply-by line (full card still shown to guests and on the kind pages). Measured: the full birthday card is 3.2 times taller than wide, the trimmed one about 2.5; phones are 2.2, so the hero phone is drawn a little taller and the card shrinks at most a few per cent.

## Update 3 (9 Dec 2026): level wheel, cards keep facing us
Mock-up [hero-4.png](mockups/hero-4.png). Owner: hero-3 still curved like a "C facing up". Now the view is **level** (no tilt, no looking from above): the front photo is seen head-on and the ring turns sideways only. **Option A (recommended):** every card keeps facing us as it travels (no turning), smaller and dimmer farther round, sliding behind the front cards; the back half is never drawn. **Option B:** the cards turn side-on like a globe, also level (shown small under the main picture). Because nothing is tilted the cards can be taller and the wheel wider, and the TV has room top and bottom. In the build the wheel's centre moves left a little so the phone does not cover the right-hand cards, and the gaps come from the existing even-gap code.

## What changes
- **Left:** short words (pill, headline, one line, two buttons, share icons), then the **TV photo wheel** under them, big, mostly pictures. Real component (`PhotoWheel` size "tv"), no overlay panels.
- **Right:** the **host dashboard** (tablet) and the **invitation** (phone), larger than now, overlapped a little so both stay readable. Both **scroll up slowly by themselves** (the invitation like a guest's phone; the dashboard through its replies) and stop when touched.
- **One row of event types** (Birthday, Pasni, Wedding, Lhosar, Anniversary, Reunion) changes the card, the dashboard and the wheel's pictures together every few seconds. Today only the card and dashboard change.
- **Removed:** the turning party photos behind the hero (`s-heroshow`), and the live TV wheel in "On the day" (it is the same wheel; running two is the heavy part). "On the day" keeps its words, the four steps and the QR, with a still picture of the TV and a **Start the demo** button that starts the live demo only when tapped. `/try` keeps the full demo.
- **Phone width:** words first, then the TV, then the two devices together, then the row of types.

## Why the invitation on the phone looks small today
`Fit` in `components/site/hero-devices.tsx` shrinks the whole card to fit the phone's height. The newer cards (borders, date block) are taller, so they shrink more. Fix: show the card at full phone width and let it scroll, as a guest's phone does.

## The wheel, "like on a TV"
- Upright photos lead; wide ones are mixed in. The same small gap between every pair (already built, `arrange()`), the middle card biggest.
- Each card sits a little higher or lower than its neighbour and drifts gently up and down (`--top` per card), so it feels alive but calm. Comments and a few emojis float up.
- Wheel pictures per event type: first the existing photos (`public/site`, `DEMO_PICS`); later the vector scenes (below).

## Weight (the home page once hit Error 1102)
- Home stays a pre-built page (no new server work).
- One wheel on the page, not two. Pictures for each event type load only when that type is showing.
- Wheel, phone and tablet scroll only while the hero is on screen, and not at all with Reduce Motion.
- The party photo background goes, so the hero is plain navy with soft glows.

## Pictures for the wheel (later, after the layout is approved)
- Illustrated scenes in the floral borders' vector style (Recraft API): halls with lanterns, tables of food, balloons, glasses raised, crowds from behind, and a few faceless couples and families. Watercolour or fine line; **not** 3D cake-topper dolls (they look cheap beside the luxury borders).
- About 12 pictures for two event types first (about 400 units), check, then the rest (36 in all, about 1,300 of the ~5,000 units left). Small WebP, about 30 KB each. Own real photos stay where we have them.

## Build order
1. Layout: left words and TV, right tablet and phone, remove background photos, wheel moved up, "On the day" made light. (Existing photos.)
2. Self-scrolling card and dashboard, shared event-type row, wheel pictures per type.
3. Wheel feel (up and down, gaps), check by eye at 1920, 1280, 768 and 390 px.
4. Vector scenes (first batch), then the rest.
Tested only in Chrome and with the stand-in until a real phone is used.

## Open choices for the owner
- TV **under the words** on the left (mock-up) or the TV as a wide stage across the top with the words above it.
- "On the day" with a **tap-to-start** demo (recommended) or no demo there at all.
