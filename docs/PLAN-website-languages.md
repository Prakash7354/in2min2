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

**The Gemini prompt and the ready-made batches (15 Dec 2026).** The prompt lives in one file, `scripts/i18n/prompts/gemini-check.txt` (placeholders for the language, the readers, the politeness rule and the list of words already decided from `lib/i18n/glossary.ts`). Do not retype it in chat. Run `node scripts/i18n/batch.mjs ne --all` and it writes every batch, prompt plus the real English and translated text, into the folder `i18n-batches/` in the project (git-ignored): `ne-1-home.txt`, `ne-2-pricing.txt`, `ne-3-contact.txt`, `ne-4-help-index.txt`, then `ne-5-help-01.txt` onwards (five articles each). One batch alone: `node scripts/i18n/batch.mjs ne home` (also puts it on the Mac's clipboard); `hi` and `pa` work the same once those pages exist. Paste a whole file into Gemini as one message. **Gemini cannot open in2min2.com itself** (confirmed 15 Dec 2026), so the text always goes in the message.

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

## Decision, 15 Dec 2026 (owner, a native Nepali reader)
Nepali is **checked** (banner off): home, FAQs, prices, contact and the 46 help articles, read by the owner after the Gemini rounds. **Stop there for Nepali: no event-type pages, no more website pages**, so five to eight languages stay manageable; UK residents are expected to manage some English themselves or with family. Terms and privacy stay English. Words confirmed by the owner: फोटो ह्विल, फोटो वाल, नट (बदाम, काजु, ओखर आदि), सशुल्क प्लान, उहाँहरू for guests, डिभाइस / ब्राउजर / इन्स्टल, "तपाईं नेपालीमा पनि लेख्न सक्नुहुन्छ", जायज कारण, the English-is-legally-valid line. Next language's set is the same 50 pages (home, prices, contact, help index and 46 articles). Next: Ask AI answers from the translated help (stage 4).

Built 16 Dec 2026 (stage 4): the help chat, opened on any /ne page, shows its window in Nepali and answers from the Nepali help articles (`helpLibraryText` in `lib/llms-full.ts`, `readLang` and a per-language system text in `lib/ai/help-chat.ts`; links go to /ne/help and /ne/contact). A new language needs its pack in `lib/i18n/help.ts`, `readLang`, and its window words (`WORDS` in `components/site/help-chat.tsx`). Tested: the library text builds (57k letters, 58 Nepali links, no English help links), types, lint, Cloudflare build. NOT tested against the real Haiku, a real phone or the live site.

## New way of translating (16 Dec 2026, owner)
Claude exports the English, Gemini translates, Claude imports the reply word for word and only fixes mechanical slips; wording doubts go back to Gemini. This replaces "no event-type pages" above for **wedding and birthday only**.
**No translated Pasni page, in Nepali or any other language** (owner, 16 Dec 2026): customs differ by caste and community, and a translation goes deeper into them than we can get right. The English Pasni page, invitations and designs stay. Do not suggest it again. Existing short mentions of Pasni on translated pages stay.
1. `node scripts/i18n/export-kinds.mjs ne` writes `i18n-batches/ne-translate-wedding-birthday.txt` (instructions, `docs/i18n/glossary-ne.md`, English).
2. Gemini's reply is saved to a file; `node scripts/check-i18n.mjs ne <sent> <reply>` lists missing pieces, numbers, names and forbidden words.
3. **Built 16 Dec 2026:** the reply is saved word for word as `lib/i18n/ne/kinds.reply.txt`; `node scripts/i18n/import-kinds.mjs ne` writes `kinds.json`; `/ne/wedding` and `/ne/birthday` share `components/site/kind-page.tsx` with the English pages. Pasni is left out of their "Also made for" links. Sample invitations stay English. When the English of these two pages changes, export and import again (no stale check).
