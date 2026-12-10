# Plan: building the "On the day" page

10 December 2026. **Not built yet; waiting for your yes.** Picture: `docs/mockups/day-builder-1.png`.

## The problem
The guest's page has four tabs, but the builder has no matching place. Its rows only
send the host to older screens (words, look, day plan, photos). The day page borrows the
invitation's words and photos, so nothing is really *made* for the day.

## The idea
One link, three pages: **Invitation** (reply), **On the day** (enjoy), **After** (thank you).
The builder gets one screen for the day page, with the **same four tabs** as the guest.
What you type on a tab is what guests see on that tab. The preview follows the tab you are on.
Each tab starts already filled from what you have entered, so you only change it.

## What each tab holds

| Tab | You build | Starts with |
|---|---|---|
| **Welcome** | Heading, your welcome words, main photo, up to 4 family or venue photos, a note for the day | "Welcome to [title]", ready-made words, your invitation photo |
| **Programme** | Time and what, one line each; tap to add or remove | A suggested plan for your kind of event |
| **Menu** | Meals, then Starter, Main, Side, Dessert, Drinks; tap a dish or type your own; (V) (VG) (GF) marks | Dish ideas for your kind of event |
| **Live** | QR code and link, TV address, photos per guest, comments, checking, print | Already working; nothing to fill |

Date and place come from **When and where**. A meal you add on **Menu** shows in the
**Programme** at its time, so you never type it twice.

## Where it lives
Home › **The day** › **On the day page**. It replaces the **Day plan** tile.
Welcome words and photos are then separate from the invitation's.

## Build order (check each one before the next)
1. The new screen with four tabs and a preview that follows; Programme and Menu built there.
2. Welcome: its own words, note and photos.
3. Live: code, link, TV and rules on the tab.
4. The printed pages use the new Welcome content.

No database file is needed. Not in this plan: AI writing the welcome words (later, if wanted),
and the same style of screen for the After page.

## Progress

- **Step 1 built, 10 Dec 2026:** the On the day page with four coloured parts, the preview following the open part, Programme and Menu; the builder's home in three numbered stages (owner's request). Not pushed yet. Not tested on a real phone.
- **Step 2 built, 10 Dec 2026:** Welcome's own heading, words, photos (main + 4) and note, saved with the event (no database file); the printed Welcome page uses them. The preview's three buttons now match the Home stages and follow what is being built. Not tested: publishing these to the real database, a real phone. Next: step 3, Live.
- **Step 3 built, 10 Dec 2026:** the Live part has the QR code and photo link, TV links, photo rules, comments and printing (the same pieces the Photos screen uses). Same day, from the owner's test: welcome photos can be replaced, removed or made the big one; one **Save and update my page** button; the preview's wheel and thank-you page show the host's real photos; the best 12 have their own screen under After. No database file. Not tested on a real phone, with real photos, or against the real database. Later that day: photos are edited where they are (tap to see big, Replace/Remove, + Upload while there is room); the printed pages follow the paper the printer picks (A5 button removed) and have a Back button.
