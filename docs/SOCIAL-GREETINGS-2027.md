# Greeting posts for the occasions of 2027 (owner agreed 31 Dec 2026)

One greeting card per occasion, posted on Facebook, Instagram and TikTok through bundle.social. Valentine's Day is in. Dates were
searched on 31 Dec 2026; a date marked "confirm" is checked again a few days before (the moon decides Ramadan and Eid).

## How a post is built

1. **Caption (English only)**, short and warm, "Come and explore: in2min2.com", four to six hashtags.
2. **Picture (jpg, 1200 x 630):** `public/greetings/{slug}[-ne|-both]-og.jpg`, made by `node scripts/dev/make-greeting-og.mjs {slug}`. It is the link
   preview on Facebook and WhatsApp.
3. **Animated card:** the real greeting page opening (closed envelope, tap, card, wish): `node scripts/dev/make-greeting-clip.mjs {slug}` into
   `clips/greetings/` (needs `npx next dev -p 3100`). The words on the card may be English + Nepali (`{short}-both`); Lunar New Year and
   Valentine's are English only.
4. **Nepali words:** check with Gemini before any post: `node scripts/i18n/greeting-batch.mjs` writes `i18n-batches/ne-greetings.txt` (and puts it on the clipboard).
5. **Booking:** the clip goes to all three apps as one post (one credit). Facebook may also get a link post to `in2min2.com/g/{short}-both/in2min2`
   (a second credit); the link only works once the site has been deployed with the banner.

Free plan: 20 posts a month, counted in the month booked (31 Dec: 19 of 20 used).

## Calendar

| Date | Occasion | Slug / short | Greeting card | Notes |
|---|---|---|---|---|
| Wed 30 Dec | Tamu Lhosar | tamu-lhosar / tamu | built, posted 31 Dec 7pm (a day late) | dancing-girl photo on the card and banner |
| Fri 15 Jan | Maghe Sankranti | maghe-sankranti / maghe | built | Magh 1, 2083 (officeholidays); post 9am |
| Sat 6 Feb | Lunar New Year | lunar-new-year / lny | built, English only | Peonies and plum blossom |
| Sun 7 Feb | Sonam Lhosar | sonam-lhosar / sonam | built | Home Ministry list 24 Magh 2083; Tamang art |
| about Mon 8 Feb | Ramadan begins | to build | confirm the day | short, respectful; the owner checks the wording |
| Sun 14 Feb | Valentine's Day | valentines-day / vday | built, English only | Red rose and peony |
| Sun 7 Mar | Mothering Sunday (UK) | to build | | 3 weeks before Easter |
| about 9-10 Mar | Eid al-Fitr | to build | confirm | follows the moon |
| Mon 22 Mar | Holi | to build | confirm (22 or 23) | |
| Sun 28 Mar | Easter | to build | | |
| 14 Apr | Vaisakhi, Nepali New Year 2084 (about), Songkran (13-15 Apr, confirm) | to build | confirm | one week, three communities |

Later: Eid al-Adha (about 16 May), Gyalpo Lhosar (Tue 9 Mar; not made), Nowruz (20-21 Mar; optional).

## Captions (English, for the platforms)

- **Tamu Lhosar (posted):** Happy Tamu Lhosar! 🌼 Wishing every Gurung family a year of good health, peace and joy. 🙏 This little greeting opens with a tap, and it was made with in2min2. Come and explore: in2min2.com #TamuLhosar #LhuLho #UKNepali #GurungCommunity #NepaliInUK #in2min2
- **Maghe Sankranti:** Happy Maghe Sankranti! 🪔 Wishing you and your family good health, togetherness and sweet moments this Magh. Tap to open your greeting. Come and explore: in2min2.com #MagheSankranti #Magh #NepaliCulture #UKNepali #in2min2
- **Lunar New Year:** Happy Lunar New Year! 🧧 Wishing you and your family good health, happiness and good fortune in the year ahead. Come and explore: in2min2.com #LunarNewYear #HappyLunarNewYear #FamilyReunion #in2min2
- **Sonam Lhosar:** Happy Sonam Lhosar! 🌼 Wishing every Tamang family a happy and peaceful new year. Tap to open your greeting. Come and explore: in2min2.com #SonamLhosar #TamangLhosar #UKNepali #NepaliCulture #in2min2
- **Valentine's Day:** Happy Valentine's Day! 💕 For partners, friends and family: a little love, delivered with one tap. Come and explore: in2min2.com #ValentinesDay #HappyValentinesDay #LoveAndFriendship #in2min2

Pack 3 (7 Feb to 2 Mar) in [social-pack-2027-02-plan.md](social-pack-2027-02-plan.md): its 7 Feb "Lhosar and Lunar New Year" post is now these two greetings (6 and 7 Feb); the 14 Feb colour-swap post stays and the Valentine's greeting goes out that morning.
