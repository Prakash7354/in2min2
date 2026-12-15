# Plan: website pages in Nepali, Hindi and Punjabi (15 Dec 2026)

Owner's decisions: Nepali first, then Hindi and Punjabi. NOT the builder app itself. Legal pages (privacy, terms) stay English, with a short translated summary and a note that the English is the one that counts.
First drafts are written in a Claude Code session (his plan's usage, no API cost), saved as files, committed. Later updates: see "Keeping them fresh".

## Stage 1: groundwork
- Addresses `/ne/...`, `/hi/...`, `/pa/...` (English stays at `/`). Language switcher in the top bar and footer. `hreflang` links and a sitemap entry per language. `<html lang>` and the right font per script.
- Glossary (`lib/i18n/glossary.ts`): fixed words (invitation, RSVP, Reply dashboard, Pasni, Bratabandha, Lhosar…) so every page uses the same one.
- Saved translations in `lib/i18n/{ne,hi,pa}/…` as plain data, each string keyed, with a hash of its English source so a changed English line is found as "stale".
- Banner on each translated page until a native reader has checked it: "Translated with AI; being checked by a native speaker".
- Home page text is typed into the code: move it into a text file first (the biggest part), carefully, so the layout does not change.

## Stage 2: help library (41 articles, `lib/help.ts`), home, pricing, contact
## Stage 3: the 18 event-type pages (`lib/kind-pages.ts`)
## Stage 4: Ask AI already answers in the visitor's language; give it the translated help.

## Not in scope
The builder app's buttons and labels; guests' invitation pages (hosts write those in any language already); privacy and terms in full.

## Keeping them fresh
Each saved string stores the hash of its English. A script lists the stale ones. Refresh them by asking a Claude Code session (uses his plan, no API cost; best quality, manual), or later by a script using an Anthropic key kept only in the Worker or his own Mac, never committed (a few pence a time; automatic). Start with the first.

## Open questions for the owner
Who reads Nepali, Hindi and Punjabi to check? Order of Hindi and Punjabi after Nepali.
