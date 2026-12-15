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

## Checking a translation (owner, 15 Dec 2026)
He reads Hindi himself; Nepali and Hindi can be checked by him; Punjabi and the rest rely on AI, with Gemini as a second opinion. Paste a page address (or its text) into Gemini with:

> You are checking a Nepali translation of a help page for in2min2, a UK website for event invitations. Readers are Nepali families in the UK and Nepal. Compare it with the English version at the same address without "/ne". List only real problems: wrong meaning, unnatural or overly formal Nepali, wrong word for a cultural term, spelling, anything a native speaker would find odd. Button names in English in bold are on purpose (the app is in English). For each problem give the Nepali sentence, the problem, and a better sentence.

Send his corrections back in a Claude Code session; when a page is fixed, run `node scripts/i18n/stale.mjs --accept ne <article>`. When every page has been read, set `checked: true` for Nepali in `lib/i18n/locales.ts` and the AI note goes away.

## Keeping them fresh
Each translated article records the fingerprint of its English in `lib/i18n/{lang}/help.sources.json`. `node scripts/i18n/stale.mjs` lists the out-of-date and missing ones (exit 1 when any are out of date); an out-of-date page shows a note pointing to the English until it is redone. Refresh them by asking a Claude Code session (uses his plan, no API cost; best quality, manual), or later by a script using an Anthropic key kept only in the Worker or his own Mac, never committed (a few pence a time; automatic). Start with the first.

## Open questions for the owner
Who reads Nepali, Hindi and Punjabi to check? Order of Hindi and Punjabi after Nepali.
