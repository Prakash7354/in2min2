# Greeting posts for the occasions of 2027 (owner agreed 31 Dec 2026)

One greeting card per occasion, posted on Facebook, Instagram and TikTok through bundle.social. Valentine's Day is in. Dates were
searched on 31 Dec 2026; a date marked "confirm" is checked again a few days before (the moon decides Ramadan and Eid).

**Language rule (owner, 31 Dec 2026): English + Nepali only on Nepali-specific occasions (Tamu Lhosar, Sonam Lhosar, Maghe Sankranti, Nepali New Year); every other greeting is English only** (`onlyEnglish: true` in `lib/greetings.ts`: the maker offers no Nepali, no Nepali picture is made). Older New Year links with `-both` or `-ne` still work.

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

## Calendar (dates searched 31 Dec 2026; the owner asked to use them rather than guesses)

| Date | Occasion | Slug / short | Greeting card | Notes |
|---|---|---|---|---|
| Wed 30 Dec | Tamu Lhosar | tamu-lhosar / tamu | built, posted Thu 31 Dec 12 noon (a day late) | dancing-girl photo on the card and banner |
| Fri 15 Jan | Maghe Sankranti | maghe-sankranti / maghe | built, Nepali checked with Gemini 31 Dec, **booked Fri 15 Jan 9am** | Magh 1, 2083 (officeholidays) |
| Sat 6 Feb | Lunar New Year | lunar-new-year / lny | built, English only | Peonies and plum blossom |
| Sun 7 Feb | Sonam Lhosar | sonam-lhosar / sonam | built | Home Ministry list 24 Magh 2083; Tamang art |
| about Mon 8 Feb | Ramadan begins | ramadan / ramadan | built, English only, no date on the card | moon: sources say 8 or 9 Feb; post when confirmed |
| Sun 14 Feb | Valentine's Day | valentines-day / vday | built, English only | Red rose and peony |
| Sun 7 Mar | Mother's Day (UK Mothering Sunday) | mothers-day / mum | built, English only | 3 weeks before Easter |
| Tue 9 or Wed 10 Mar | Eid al-Fitr | eid-al-fitr / eid | built, English only, no date on the card | UK moon sighting; post on the morning it is confirmed |
| Sun 21 / Mon 22 / Tue 23 Mar | Holi | holi / holi | built, English only, no date on the card | Nepal hills Sun 21, Terai and the national holiday Mon 22, India's colour day Tue 23; post Mon 22 morning |
| Sun 28 Mar | Easter | easter / easter | built, English only | Orthodox Easter is 2 May |
| Wed 14 Apr | Vaisakhi | vaisakhi / vaisakhi | built, English only | officeholidays |
| Wed 14 Apr | Nepali New Year (1 Baisakh 2084) | nepali-new-year / nny | built, English + Nepali (a Nepali-specific occasion) | Hamro Patro and Vedic Marga agree; one travel site said 13 Apr |
| 13-15 Apr | Songkran | not built | date not confirmed for 2027 (officeholidays: 14 Apr) | needs a Thai-friendly card; later |

Later: Eid al-Adha (about 16 May, the owner's inference from one source), Gyalpo Lhosar (Tue 9 Mar; not made), Nowruz (20-21 Mar; optional).

## Captions (English, for the platforms)

- **Tamu Lhosar (posted):** Happy Tamu Lhosar! 🌼 Wishing every Gurung family a year of good health, peace and joy. 🙏 This little greeting opens with a tap, and it was made with in2min2. Come and explore: in2min2.com #TamuLhosar #LhuLho #UKNepali #GurungCommunity #NepaliInUK #in2min2
- **Maghe Sankranti:** Happy Maghe Sankranti! 🪔 Wishing you and your family good health, togetherness and sweet moments this Magh. Tap to open your greeting. Come and explore: in2min2.com #MagheSankranti #Magh #NepaliCulture #UKNepali #in2min2
- **Lunar New Year:** Happy Lunar New Year! 🧧 Wishing you and your family good health, happiness and good fortune in the year ahead. Come and explore: in2min2.com #LunarNewYear #HappyLunarNewYear #FamilyReunion #in2min2
- **Sonam Lhosar:** Happy Sonam Lhosar! 🌼 Wishing every Tamang family a happy and peaceful new year. Tap to open your greeting. Come and explore: in2min2.com #SonamLhosar #TamangLhosar #UKNepali #NepaliCulture #in2min2
- **Valentine's Day:** Happy Valentine's Day! 💕 For partners, friends and family: a little love, delivered with one tap. Come and explore: in2min2.com #ValentinesDay #HappyValentinesDay #LoveAndFriendship #in2min2

Pack 3 (7 Feb to 2 Mar) in [social-pack-2027-02-plan.md](social-pack-2027-02-plan.md): its 7 Feb "Lhosar and Lunar New Year" post is now these two greetings (6 and 7 Feb); the 14 Feb colour-swap post stays and the Valentine's greeting goes out that morning.

Batch 2 captions (English, for the platforms):

- **Ramadan:** Ramadan Mubarak! 🌙 Wishing you and your family a blessed and peaceful month. Come and explore: in2min2.com #RamadanMubarak #Ramadan #Iftar #in2min2
- **Mother's Day:** Happy Mother's Day! 💐 Thank you for all the love, patience and care. Come and explore: in2min2.com #MothersDay #MotheringSunday #ThankYouMum #in2min2
- **Eid:** Eid Mubarak! 🌙 Wishing you and your family a blessed and joyful Eid. Come and explore: in2min2.com #EidMubarak #EidAlFitr #Eid2027 #in2min2
- **Holi:** Happy Holi! 🎨 Wishing you and your family a Holi full of colour, laughter and love. Come and explore: in2min2.com #HappyHoli #Holi #FestivalOfColours #UKNepali #in2min2
- **Easter:** Happy Easter! 🐣 Wishing you and your family a peaceful and joyful Easter. Come and explore: in2min2.com #HappyEaster #Easter #SpringTime #in2min2
- **Vaisakhi:** Happy Vaisakhi! 🌾 Wishing you and your family good health, a good harvest and happiness. Come and explore: in2min2.com #Vaisakhi #HappyVaisakhi #Baisakhi #in2min2
- **Nepali New Year:** Happy Nepali New Year 2084! 🌸 Wishing you and your family good health, peace and prosperity. Come and explore: in2min2.com #NepaliNewYear #NavaBarsa #2084 #UKNepali #in2min2

A card for a moon-dependent day has no date printed (`date: ""` in `lib/greetings.ts`).
