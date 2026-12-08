# Art & image SOP (flexible, not rigid)

This is a working guide, not a contract. Change any part of it the moment it stops fitting — update this file when you do, so it stays the actual habit rather than a wish list.

## 1. Folder map (`images/`, kept out of git — see `.gitignore`)

```
images/
  brand/              logos, favicons, social cover images
  borders/
    gold/             the house style — ornamental gold borders, dividers, frames
    watercolour/       soft floral watercolour frames (Heirloom tier)
    football/          sport-category borders
    festive/            Christmas, memorial candle, etc.
  backgrounds/         gradient / texture page backgrounds
  photos/             stock event photography (samples, website demos)
  stamps/             envelope seal art
  recraft-drafts/     every Recraft test output, good or bad — not yet chosen
  source/
    legacy-mockups/    old oversized full-invite SVGs (reference only, don't rebuild from these)
    raster-exports/   flattened jpg/png copies of the gold SVG borders + the script that made them
```

Finished, in-use art lives in `public/art/`, `public/brand/`, `public/site/` (served to the app) — `images/` is the workshop, never read by code. When a piece from `images/` is ready, process it (crop/cut background/convert) into the right `public/...` folder and wire it into `lib/catalog.ts` as usual.

**Naming convention going forward:** `{category}-{subject}-{variant}.{ext}`, lowercase, hyphens, no dates in the filename (git/Finder already date-stamps it), no "copy" / "alt" unless genuinely a kept alternative. Existing odd names weren't renamed in this pass if there was any risk of losing track of which file is which — tidy filenames as you touch each file, not in one sweep.

## 2. The two-tier art system

- **Signature tier (free/default):** the coded borders already in `components/event/borders.tsx` (`Bloom`, `Branch`, `FootballRibbons`, etc.) — drawn in code, recolour instantly from the event's palette, cost nothing per event, no asset weight. This is the backbone; it should always work even if no AI art is ever added again.
- **Heirloom tier (paid plans / premium looks):** real generated/painted art — gold foil, watercolour frames, filigree, wax seals. Richer, fixed-colour-ish, used to make paid plans visibly worth more. Not every event type needs one; add it where it earns its keep (weddings, birthdays, anniversaries so far).

Don't blur the two: a border is either cheap-and-infinite (coded) or rich-and-crafted (generated art), not a half-way raster recolour hack.

## 3. One house motif, deliberate exceptions

The house ornamental language is **gold floral/filigree** — that's the thread that should make a stranger recognise an in2min2 card at a glance. Watercolour florals sit under it as a softer Heirloom variant of the same floral family.

Categories that deliberately break from it (and why) — keep the list short and update it when a new one is added:
- **Sport** → stadium/ribbon imagery, bold saturated colours, no gold florals (floral would look wrong on a football invite).
- **Festive season** → seasonal motifs (holly, poinsettia, lanterns) layered on the same gold-line technique where it fits.
- **Memorials** → muted, no gold foil/florals by default; families can lift this, never forced.

If a new category wants to break from the house style, name the reason here — it stops the system drifting into 50 unrelated looks by accident.

## 4. Colour rule

Bold, deep, saturated colours — never pastel washes. (Decided 1 Dec 2026, applied first to the football borders.) This applies to new art the same as to coded borders.

## 5. Generating new art with Recraft

**Billing — check before every batch**, per Recraft's written answer ([[recraft-licensing-confirmed]] in memory):
- Generating through **MCP** (what Claude Code uses by default) only gives commercial rights if the Recraft account is on a **paid Studio plan** at the time. On Free plan, MCP output is personal-use only — never ship it.
- Generating through the **REST API with prepaid units** is always commercial, no subscription needed, and is usually the cheaper route for routine production once a style is settled. Building a small local script for this is a reasonable next step — ask before building it, since it's a new mechanism (API key handling, a new script) even though Recraft itself is already an approved tool.
- Either way: never commit or ship a Free-plan-generated asset. If in doubt which plan was active, regenerate before shipping rather than guess.

**The script:** [scripts/art/generate-border.mjs](scripts/art/generate-border.mjs) talks to Recraft's REST API directly (never the MCP connection), paid from prepaid API units, so output is always commercial regardless of Recraft's Studio plan. Needs `RECRAFT_API_TOKEN` in `.env.local` (never committed — see `.env.example`), from Recraft's dashboard › API tokens, with units added at Recraft's dashboard › Billing (set up and tested 3 Dec 2026).

```
# one style per house motif, reused every time — do this once per family, not per border
node scripts/art/generate-border.mjs create-style --name heirloom-gold --images images/brand/ref1.png images/brand/ref2.png

# cheap draft(s) to check composition
node scripts/art/generate-border.mjs generate --style heirloom-gold --prompt "gold line-art floral corner frame, inner 70% left solid white, no text" --out gold/new-corner --n 2

# finalise the winner on a stronger model once happy
node scripts/art/generate-border.mjs generate --style heirloom-gold --model recraftv4_1_pro --prompt "..." --out gold/new-corner --n 1

# if a result has a background to clear
node scripts/art/generate-border.mjs remove-bg --file images/recraft-drafts/gold/new-corner-...-1.webp
```

Everything lands in `images/recraft-drafts/` as `<name>-<timestamp>-N.webp` plus a sidecar `.json` recording the prompt, model and units spent, so a good one can be found and regenerated later. Created styles are saved by name in `images/recraft-drafts/styles.json` for reuse.

**Measured 3 Dec 2026:** creating a style cost 5 units; each draft with `recraftv4_styles` cost 35 units. That model refuses `--size 1024x1536`; use `--size 2:3`. First style: `heirloom-gold`, from the two gold PNG sheets in `images/borders/gold/` (the owner confirmed they are his to use).

**For consistency, not one-off prompts:**
1. Pick 2–3 real reference images in the house style (gold foil stationery, watercolour florals, stadium framing — whatever category you're doing) and create one Recraft `style_id` from them with `create-style`. Reuse that same style for every border in that family, rather than prompting blind each time — this is the actual fix for art looking "a bit basic": one consistent designer-style beats one-off generations.
2. Ask explicitly for a blank/safe centre (e.g. "inner ~70% left solid white/transparent, no text") so text never fights the artwork — corners and edge frames, not full illustrated scenes, is the working pattern.
3. Draft cheap, finalise once: a couple of fast draft variations (default model) to check composition and symmetry, then one higher-quality final render of the winner (`--model recraftv4_1_pro` or a vector model). Check Recraft's current pricing page before budgeting a batch — don't rely on remembered numbers, they change.
4. Keep every output (good or rejected) in `images/recraft-drafts/` — the script does this automatically, with its prompt alongside it.
5. Background removal (the script's `remove-bg`) + convert to WebP happens before anything goes into `public/art/...` — never ship a white-background image as a border.
6. Never use someone else's copyrighted art as a style/image reference — own art, licensed stock, or Recraft's own output only.

**First finished piece:** "Golden lotus" border (draft A2, 3 Dec 2026). Art `public/art/frames/gold-lotus-frame-{top,bottom}.webp`, made by `scripts/art/gold-lotus-frame.mjs`; copy of the source in `images/borders/gold/gold-lotus-frame-a2.webp`. Season colour versions: not made yet.

**Nepali borders (9 Dec 2026):** "Himalayan blooms" and "Marigold cascade", words only, no style (`recraftv4_1`, 35 units a picture), then crisp upscale (4) and background removal (10), cut by `scripts/art/nepali-frames.mjs`. Lesson: **Recraft's background removal can drop a whole cluster** (it kept only the bottom-right one of two): look at the cut-out on a dark colour before building on it; if one is missing, crop the picture, remove the background of the crop, and merge (the script does this for Marigold cascade). Also: ask for prayer flags "plain, no writing, no symbols" (garbled mantras would be disrespectful) and keep them high; a straight horizontal garland across the top looked old-fashioned to the owner, curved corner garlands mixing flowers with ferns and leaves looked modern. **Marigold toran (9 Dec 2026):** the owner then asked for a second, toran-like Marigold border (kept beside the cascade) and, after seeing it, a bunch of flowers in the top middle "to break the total traditional toran with a modern style": the top and bottom come from one 2:3 picture (`toran-t1-…-1`, cut at 64 % height across the empty middle; `keepSpecks: true` because the fine leaf strings are made of small pieces and the despeckle step erased them), and the middle bunch is its own square draft (`toran-mid-…-2`, 70 units for two, then crisp and cut-out) shown as a separate piece over the place the garlands meet. A separate piece lets the bunch be moved or resized with CSS. About 170 units for the toran in all.

**Christmas (3 Dec 2026):** "Golden poinsettia" from `images/recraft-drafts/festive/xmas-frame-*` (heirloom-gold style: its greens come out olive). "Pine and presents" and "Baubles and candles" from `xmas2-*`, made **without** a style (`recraftv4_1`, 35 units each), which gave true deep greens; scripts `gold-poinsettia-frame.mjs` and `christmas-scene-frames.mjs`. Pieces from one draft can be combined with another's for free. A colour version made in code (green and gold) looked flat and was dropped.

## 6. Adding a finished piece to the app

1. Process the chosen file (crop, remove background, export WebP/SVG) into `public/art/<category>/`.
2. Add it to the right list in `lib/catalog.ts` (e.g. `BORDERS`, `ENVELOPE_COLOURS`, `PHOTO_RINGS` — whichever applies) and wire the CSS in `components/event/borders.tsx` / `event-view.css` as the existing borders do.
3. Check it by eye at phone width (`scripts/dev/shoot.mjs` where it applies) on at least one light and one dark palette before calling it done.
4. Note what changed in the relevant CLAUDE.md bullet when it's a feature-level change, same as every other art addition so far.

## 7. Terms page note (not yet done)

Add a line to `/terms` (or wherever AI-generated content is covered) saying this art may not be used to train AI models — this restriction on us passes through to anyone using the invitations. Flag to Prakash next time that page is touched.

---
*Last reorganised 3 Dec 2026. Update this file whenever the folder map, house style, or generation workflow actually changes — don't let it go stale.*
