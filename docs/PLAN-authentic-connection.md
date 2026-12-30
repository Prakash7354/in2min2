# Plan (idea only, not built): "Authentic Connection" greetings, share captions and social previews

**Owner's idea, 30 Dec 2026 (Tamu Lhosar day):** make a seasonal greeting link (Tamu Lhosar, New Year, Sonam and Gyalpo Lhosar, Christmas and so on) that people send to close friends and family to wish them and stay connected, and that quietly shows them in2min2 exists, with a way into the gallery of invitation cards for when they need one for their own celebration. Use it strategically in marketing and social media around each occasion. Nothing here is decided or built; the owner pasted the prompt below as the starting brief and wants it kept for when we plan the marketing and social strategy.

**Notes from me before anyone builds it (checks to make first):**
- Look at what exists first: the current Open Graph and link-preview generation, the Share screen's messages (`lib/share.ts`, `app/new/share-apps.tsx`), and whether a "greeting" kind (replies switched off) already exists or needs making.
- The brief says to follow `docs/i18n/glossary-ne.md`; the real Nepali glossary is `lib/i18n/glossary.ts`.
- House rules to keep: never promise what is not built; brand always "in2min2"; no pricing or sales pitch in the default message; memorials carry no promotion; a private event never leaks names or tokens; the owner reads cultural wording and the Nepali before it goes live.
- Related: `docs/social-pack-2027-02-plan.md`, `docs/SOCIAL-POSTING.md`, and the memory note `social-seo-strategy` (evergreen pages and still pictures).
- Timing: it should be ready before the next seasonal date (Sonam Lhosar Sun 7 Feb 2027, Lunar New Year Sat 6 Feb).

## The owner's pasted brief (word for word)

Please implement an "Authentic Connection" social preview and share-caption strategy for in2min2 so that shared invitations and seasonal greeting cards (like Tamu Lhosar and New Year 2027) look trustworthy on WhatsApp, Viber, Facebook, Instagram, and iMessage, and convert curious guests organically without sounding like an advert or spam.

### 1. Server-Rendered Open Graph & Social Meta Tags (Every Public/Shared Card Page)
Ensure the following meta tags are rendered in the server HTML (never client-side JS only) on every event and greeting card page:
- `og:type`: `"website"`
- `og:url`: canonical absolute HTTPS URL of the card
- `og:image`: absolute HTTPS URL to a crisp `1200x630` PNG or JPEG (never SVG, avoid WebP for OG compatibility), compressed under 400KB, with the card visual/text kept strictly inside the centre 70% safe zone. Include `og:image:width="1200"`, `og:image:height="630"`, and descriptive `og:image:alt`.
- `twitter:card`: `"summary_large_image"`
- `og:site_name`: `"in2min2"` (lower-case, unchanged)

**Trust-first `og:title` and `og:description` rules (NO promotional suffix in `og:title`):**
- For **Greeting / Wishes cards** (when RSVP is switched off, or event kind is Lhosar / New Year / Christmas greeting):
  - `og:title` (EN): `"{Event Title} — from {Host Name}"` (keep under 70 chars; no "| Free invitations" suffix)
  - `og:description` (EN): `"Tap to open your envelope and read a {Event Title} message from {Host Name}. Opens in your browser — no app or sign-in needed."`
  - `og:title` (NE): `"{Event Title} — {Host Name} बाट"`
  - `og:description` (NE): `"{Host Name} बाट पठाइएको {Event Title} को शुभकामना खाम खोल्न थिच्नुहोस्। ब्राउजरमै खुल्छ — कुनै एप वा साइन इन चाहिँदैन।"`
- For **Private Events**: never leak guest names or personal link tokens into public OG tags; use a neutral personal card title like `"A personal card for you — from {Host Name}"` and ensure `robots` is `noindex, nofollow`.

### 2. Ready-Made Authentic Share Captions (In the Share Screen)
Add a "Greeting / Wishes" caption preset set (both English and Nepali) alongside the normal invitation messages so hosts sending festive cards get natural, human captions instead of RSVP wording. Never include pricing or sales pitches in the default WhatsApp message.

**English caption templates:**
- **1-to-1 Personal (WhatsApp / Viber / Text):**
  `"Wishing you and your family a very happy {Event Title}, {Guest Name}! I made a little interactive card for you — just tap the link and open the envelope (no app or sign-in needed): {Link}"`
- **Family or Community Group (WhatsApp / Viber / Facebook):**
  `"Wishing everyone a joyful and peaceful {Event Title}! I made a little interactive greeting card for the group — tap the link to open the envelope (no app or login needed), and feel free to leave a wish on the page too: {Link}"`
- **Optional "Founder / Soft Showcase" toggle** (adds one honest, low-pressure line for friends/acquaintances):
  `"I've been building this small UK site (in2min2.com) for family invitations and greetings — hope this card brings a smile!"`

**Nepali caption templates (follow docs/i18n/glossary-ne.md strictly: polite तपाईं, digits 0-9, खुसी, सन्देश, in2min2 lower-case):**
- **1-to-1 Personal:**
  `"{Event Title} को हार्दिक शुभकामना {Guest Name} जी! तपाईं र परिवार सबैमा सुस्वास्थ्य र खुसीको कामना। तपाईंका लागि सानो अनलाइन कार्ड बनाएको छु — कुनै एप वा साइन इन चाहिँदैन, लिङ्क थिचेर खाम खोल्नुहोला है: {Link}"`
- **Family or Community Group:**
  `"समूहका सबै जनामा {Event Title} को हार्दिक मङ्गलमय शुभकामना! सबैका लागि सानो अनलाइन शुभकामना कार्ड बनाएको छु — कुनै एप वा साइन इन चाहिँदैन, लिङ्क थिचेर खाम खोल्नुहोस् र तल आफ्नो सन्देश पनि छोड्नुहोला: {Link}"`

### 3. Organic Social Media Post & Tagging Templates (For Instagram / Facebook / TikTok)
Create a reusable config or helper (e.g., `docs/marketing/social-captions.md` or Share-screen "Social Post" copy option) that pairs authentic story-first captions with clean, non-spammy community tags (max 5–6 targeted hashtags per post, never hashtag stuffing):
- **Story-first structure:** 1) Warm cultural greeting, 2) 1-sentence human note on why we built it (bringing grandparents and grandchildren together across the UK and Nepal on one link), 3) Soft invitation to try or comment—no hard sell.
- **Tag sets by occasion (rotate, max 5–6 per post):**
  - *Tamu Lhosar:* `#TamuLhosar2083 #LhuLho #UKNepali #GurungCommunity #NepaliInUK #in2min2`
  - *New Year / Family Greetings:* `#HappyNewYear2027 #UKFamilies #FamilyCelebrations #DigitalInvitation #in2min2`
  - *Upcoming Sonam / Gyalpo Lhosar:* `#SonamLhosar2083 #GyalpoLhosar2083 #UKNepali #NepaliCulture #in2min2`
  - *Bilingual / Event Showcase:* `#Pasni #NepaliWeddingUK #BilingualInvitation #WhatsAppInvite #in2min2`

### 4. Subtle, Tasteful Conversion Footer on Greeting Cards
Keep the inside of the card 100% free of adverts. At the very bottom of the guest card page (and right after a guest posts a wish/comment), show one understated, high-trust line with a `?ref=greeting` tracking parameter:
- EN: `"Made with in2min2 · Make a free greeting or invitation in 2 minutes →"`
- NE: `"in2min2 बाट बनाइएको · 2 मिनेटमै निःशुल्क शुभकामना कार्ड वा निमन्त्रणा बनाउनुहोस् →"`
- Never show this CTA on Memorial pages (keep memorials strictly attribution-free or minimal respectful credit only).

Please inspect our current OG metadata generation and Share screen message templates, show me what needs updating, and implement these changes cleanly.
