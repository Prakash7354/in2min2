# Plan: website pages in Nepali, Hindi and Punjabi (15 Dec 2026)

Owner's decisions: Nepali first, then Hindi and Punjabi. NOT the builder app itself. Legal pages (privacy, terms) stay English, with a short translated summary and a note that the English is the one that counts.
First drafts are written in a Claude Code session (his plan's usage, no API cost), saved as files, committed. Later updates: see "Keeping them fresh".

## Stage 1: groundwork
- Addresses `/ne/...`, `/hi/...`, `/pa/...` (English stays at `/`). Language switcher in the top bar and footer. `hreflang` links and a sitemap entry per language. `<html lang>` and the right font per script.
- Glossary (`lib/i18n/glossary.ts`): fixed words (invitation, RSVP, Reply dashboard, Pasni, Bratabandha, Lhosar…) so every page uses the same one.
- Saved translations in `lib/i18n/{ne,hi,pa}/…` as plain data, each string keyed, with a hash of its English source so a changed English line is found as "stale".
- Banner on each translated page until a native reader has checked it: "Translated with AI; being checked by a native speaker".
- Home page text is typed into the code: move it into a text file first (the biggest part), carefully, so the layout does not change.

### Built 15 Dec 2026
- `lib/i18n/locales.ts` (languages; Nepali live, Hindi and Punjabi listed but off; `checked` turns the AI note off), `glossary.ts` (fixed words and house rules), `hash.ts` (fingerprint), `ui.ts` (the help pages' own words), `help.ts` (picks the translation, keeps help links in the same language, marks out-of-date ones).
- `/ne` goes to `/ne/help` until the home page is translated. `lang="ne"` sits on the page wrapper, not `<html>` (the root layout would have to become dynamic); search engines get `hreflang` from the metadata and the sitemap.
- Switcher: laptop top bar, the phone menu, "नेपालीमा पढ्नुहोस्" near the top of each English help page, a footer link. Only on pages that have a translation.
- Not done from Stage 1: moving the home page's words into a file (do it with Stage 2, when the home page is translated).

## Stage 2: help library (46 articles, `lib/help.ts`), home, pricing, contact
- **Help library in Nepali: built 15 Dec 2026** (`lib/i18n/ne/help-1..4.ts`, all 46, at `/ne/help`). Button names stay English in bold, because the app is English.
- **Home page words moved into a file: 15 Dec 2026** (`lib/i18n/home.ts`, `homeWords(lang)`; English only so far). The page's HTML was compared before and after: identical. Still typed inside components: hero devices, gallery, WhySection, WhyReplies, PrintedSection, TryTv, PlanCards, TrustBand, season strip, header, footer, the FAQ (`QUESTIONS` in `lib/site-facts.ts`). The "How it works" phone shows the builder, so it stays English.
- **Nepali home page `/ne`: built 15 Dec 2026** (AI first draft). One page for both (`components/site/home-page.tsx`, `HomePage lang`); words in `lib/i18n/home.ts`, FAQ in `lib/i18n/faq.ts` (follows `QUESTIONS` one for one; out of step = English), kinds and families by name in `lib/i18n/site.ts`. The sections it uses take `lang` and keep their own Nepali beside the English (header, footer, gallery, why cards, replies points, printed programme, TV demo, price cards, trust band, season strip, share strip, guest demo, opening-soon bar). Language switch in the top bar on both, hreflang and sitemap. Spaced small headings are set close for Nepali (`[lang="ne"]` rule at the end of `app/site.css`; this also fixed the Nepali help pages).
- Left English on purpose: sample invitations, the builder and dashboard mock-ups, design names, plan names, legal links, the help chat. Not yet: the three words under each design (`lib/design-lines.ts`), "Follow us", the kind pages (stage 3, so "See the whole page" says "in English"). When an English line on the home page changes, change its Nepali (no stale check for these yet).
- **Pricing and contact in Nepali: built 15 Dec 2026** (AI first draft). `/pricing` and `/ne/pricing` share `components/site/pricing-page.tsx` (words in `lib/i18n/pricing.tsx`: functions returning JSX, numbers from `lib/catalog.ts`); `/contact` and `/ne/contact` share `components/site/contact-page.tsx` and the form (words in `lib/i18n/contact.ts`). Language switch in the top bar, hreflang and sitemap, header and footer contact links follow the language, `pagePath`/`pageLangLinks` in `lib/i18n/site.ts`. Terms and privacy stay English and say so. English changes to pricing rules or the contact form need the Nepali changed beside them (no stale check). Checked in Chrome at 390 px (English and Nepali).
- Next: stage 3, the 18 event-type pages.
## Stage 3: the 18 event-type pages (`lib/kind-pages.ts`)
## Stage 4: Ask AI already answers in the visitor's language; give it the translated help.

## Not in scope
The builder app's buttons and labels; guests' invitation pages (hosts write those in any language already); privacy and terms in full.

## Checking a translation (the rule, owner 15 Dec 2026)
**A language's `checked` flag (`lib/i18n/locales.ts`) may only turn `true`, and its "translated with AI, being checked" note only come off, once every one of its pages has had a second pair of eyes: the owner reading it himself where he can, and/or a Gemini pass with the prompt below, with any corrections applied.** This applies to every translated page, not just the help library — home, pricing, contact, and whatever Stage 3 and later add. The rule travels with the language, so it applies the same way to Hindi and Punjabi.

Checkers so far (owner, 15 Dec 2026): he reads Hindi himself; Nepali he can read too; Punjabi relies on Gemini as the second opinion, since he doesn't read it. Any language can get the Gemini pass as well, as a double-check.

**Before a review pass, see how much there is to read:** `node scripts/i18n/count.mjs ne` (or `hi`, `pa`) lists the pages built so far and a rough line count, by file, so a reviewer (him or Gemini) knows the size of the job and nothing is skipped. Re-run it as more pages are built.

**The full list of pages to check, as English/translated address pairs:** `node scripts/i18n/urls.mjs ne` (or `hi`, `pa`) prints every pair, straight from the live list of help articles and which of home/pricing/contact are built — so it never drifts from what the owner is actually asked to send me corrections on. 15 Dec 2026, 50 pairs for Nepali (home, the help index, all 46 help articles, pricing, contact).

**Gemini can't open live addresses, so give it the actual words instead (15 Dec 2026):** `node scripts/i18n/export.mjs ne <page>` prints a page's real English and Nepali text side by side, plain, ready to paste — taken from the same word objects the live pages render (`scripts/i18n/export-entry.ts`, bundled by `scripts/i18n/export.mjs` with esbuild so the `@/...` imports resolve; reused unchanged for Hindi and Punjabi). `<page>` is `home`, `pricing`, `contact`, `help-index`, or `help <slug> <slug>…` (several articles in one go). Gemini's own recommended order: Home, Prices, Contact, Help index, then the 46 help articles in batches of 4–5 (so sentence-level detail and cross-page term consistency both stay visible). A batch this size fits one Gemini turn.

**The Gemini prompt** (copy it, then paste in the English and the language's own text or page address where it says to). It covers any kind of page — a help article, the home page, pricing, or contact — not only help:

> You are checking a [LANGUAGE] translation of a page on in2min2, a UK website that helps people create and share online invitations for events (weddings, birthdays, Nepali ceremonies such as Pasni and Bratabandha, Lhosar, memorials, and more). The readers are [LANGUAGE]-speaking families living in the UK and in [COUNTRY/REGION], of all ages, including people whose first language is [LANGUAGE] and who may find English difficult.
>
> I will give you a page in English, and the same page in [LANGUAGE] (as a web address, or as pasted text). Compare them sentence by sentence and list every real problem you find. Look for:
> - Mistranslation: meaning added, dropped, or changed from the English.
> - Unnatural or overly formal [LANGUAGE] that a native speaker would not actually say or write.
> - The wrong word for a cultural, family or religious term (warmth and accuracy matter more than a literal dictionary translation).
> - Spelling, grammar, punctuation and spacing mistakes.
> - The same English word or phrase translated two different ways in different places (it should be consistent throughout).
> - Politeness level: "you" should always be the respectful/polite form, never an impolite or overly casual one.
> - Numbers, dates, prices and times: these must stay as ordinary digits (0, 1, 2…), never spelled out in words or written in another numeral system.
> - The brand name "in2min2" must stay lower-case and unchanged, in Latin letters.
> - Anything that would read as odd, confusing, overly literal, or culturally insensitive or wrong for this audience.
>
> Do NOT flag as a mistake:
> - App or button names kept in English and shown in **bold** (for example **Settings**, **Publish**, **Reply dashboard**) — these are deliberate, because the in2min2 app itself is in English.
> - Design, plan or product names kept in English (for example Heirloom, Season, Keepsake).
>
> For every real problem, give me, in this order: (1) the exact [LANGUAGE] sentence or phrase, quoted; (2) what is wrong with it, in plain English; (3) a better [LANGUAGE] version.
>
> If a whole paragraph or section reads naturally and matches the English, say nothing about it — only list genuine problems. At the end, give: a naturalness score out of 10 (would a native speaker enjoy reading this?), an accuracy score out of 10 (does it say the same thing as the English?), and a one-line summary of how many problems you found and how serious the worst of them is.
>
> English page: [PASTE URL OR TEXT]
> [LANGUAGE] page: [PASTE URL OR TEXT]

For Nepali, paste it with `[LANGUAGE]` → Nepali, `[COUNTRY/REGION]` → Nepal. **Gemini cannot open in2min2.com itself** (tried and confirmed 15 Dec 2026), so always give it the text from `scripts/i18n/export.mjs`, never a bare address — paste the "ENGLISH" block as the English page and the "NE" block as the Nepali page.

Send his corrections back in a Claude Code session; when a help article is fixed, run `node scripts/i18n/stale.mjs --accept ne <article>`; for the other pages (home, pricing, contact), just edit the word file directly — they have no staleness tracking yet. When every page of a language has been read this way, set `checked: true` for it in `lib/i18n/locales.ts` and the AI note goes away everywhere at once.

### First pass, 15 Dec 2026: 3 real problems found and fixed
Gemini (asked without the export tool, from search snippets it had already seen) found three genuine problems on live sample text, all fixed the same day:
- Home page's "Sagar's 23rd" sample (`lib/site-samples.ts`, and the matching short line in `components/site/home-page.tsx`): Devanagari numeral `२३` with a stray space before `औँ` → ordinary digit, no space (`23औँ`); `न्यानो निमन्त्रणा` ("warm invitation", too literal) → `हार्दिक निमन्त्रणा`; a comma-spliced sentence split in two; spelling `खुशी` → the standard `खुसी`.
- Pasni sample "Jeena's Pasni" (`lib/site-samples.ts`, and the same text duplicated in `app/studio/page.tsx`): rewritten from `आज हाम्रो छोरी जीनाको पास्नी हो। यस खुशीको अवसरमा तपाईंलाई हार्दिक निमन्त्रणा छ।` to `हाम्री छोरी जीनाको पास्नीको खुसीको अवसरमा तपाईंलाई हार्दिक निमन्त्रणा छ। कृपया उपस्थित भई आशीर्वाद दिनुहोला।` (feminine `हाम्री छोरी`, drops the odd "today is" framing on an invitation sent ahead of the day, adds back the blessing the English mentions, standard spelling).
- A footer reading "Made with In2Min2": checked every real footer (`components/event/event-view.tsx`, `app/[type]/[slug]/photos/page.tsx`, `app/photographer/[key]/page.tsx`, the printed programme, `lib/media-upload.ts`, `lib/pdf/programme-pdf.ts`) — all already correctly lower-case. The capitalised form only exists as an `alternateName` in the home page's JSON-LD (`lib/site-facts.ts`), a deliberate alternate spelling for search engines, never shown to a reader — **not a bug**, left as is.

A repo-wide check after the fix: `खुशी` and Devanagari digits (०-९) no longer appear anywhere in the Nepali content.

## Keeping them fresh
Each translated article records the fingerprint of its English in `lib/i18n/{lang}/help.sources.json`. `node scripts/i18n/stale.mjs` lists the out-of-date and missing ones (exit 1 when any are out of date); an out-of-date page shows a note pointing to the English until it is redone. Refresh them by asking a Claude Code session (uses his plan, no API cost; best quality, manual), or later by a script using an Anthropic key kept only in the Worker or his own Mac, never committed (a few pence a time; automatic). Start with the first.

## Open questions for the owner
Order of Hindi and Punjabi after Nepali (who checks each is answered above).
