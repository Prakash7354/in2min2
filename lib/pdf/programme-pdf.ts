// The printed programme as a real, downloadable PDF (12 Dec 2026, reworked
// to read the host's own design 12 Dec 2026) — built in the browser with
// pdf-lib, no server round trip, nothing stored (see todo-12dec-four-items
// memory: the owner cancelled chasing the browser's own Print dialog across
// Chrome/Safari; this draws the PDF directly instead, so it can't inherit
// that problem).
//
// No separate paper "Look" or "Ink" choice: the colours are the event's own
// palette (d.palette), the lettering is the event's own text style
// (d.textStyle, through pdf-fonts.ts's safe-font table), and the border is
// the event's own border art when the library has a reusable piece for it
// (border-art.ts), composited onto the page the lightweight way proven on
// 12 Dec (JPEG over the real paper colour, not a raw PNG — 63–90% of the
// art's own WebP size, not 4.7–6.9× it). A border with no reusable art
// (most of the code-drawn ones) gets a plain double rule in the event's own
// colour instead — never left bare.
//
// Step 4 (12 Dec 2026): the programme and menu now pick the airiest line
// spacing that fits one page, the same idea as the printed card's own
// spacing() in lib/programme.ts, but by really measuring each candidate
// (pdf-lib can tell us an exact wrapped line count; the card has to guess
// at a CSS layout it can't measure first). A day too full even at the
// tightest spacing now continues onto further pages instead of ever being
// cut off — a fixed PDF page has no equivalent of the card's own zoom-to-
// fit. A small divider (line–diamond–line, the card's own ornament) sits
// between entries and between menu courses. The back page can now carry
// the host's own photo in an oval, cover-cropped to the card's own 4:5
// (pdf-fonts.ts's safe-font table lists what else is tested).

import "regenerator-runtime/runtime.js";
import { PDFDocument, rgb, degrees, pushGraphicsState, popGraphicsState, moveTo, appendBezierCurve, closePath, clip, endPath, type PDFFont, type PDFPage, type RGB } from "pdf-lib";
import { embedPdfFonts, fontKeyForTextStyle, pickFont, type PdfFonts } from "./pdf-fonts";
import { loadBorderArt } from "./border-art";
import { loadCoverPhoto } from "./photo";
import { formatDate, formatTime, runningOrder, dayPhotos, DAY_WORDS, DAY_WORDS_MEMORIAL, type EventViewData } from "@/lib/event-view";
import { frontOf, programmeHeading } from "@/lib/programme";
import { courseGroups } from "@/lib/running-order";
import { venueLines } from "@/lib/venue-lines";
import { makeQr } from "@/lib/qr";

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 56;

export type ProgrammeCode = { live: string | null; tv: string | null };

function hexToRgb(hex: string): RGB {
  const n = parseInt(hex.replace("#", ""), 16);
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

function wrapText(font: PDFFont, text: string, size: number, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (font.widthOfTextAtSize(next, size) > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines.length ? lines : [""];
}

function centred(page: PDFPage, text: string, font: PDFFont, size: number, y: number, color: RGB) {
  const w = font.widthOfTextAtSize(text, size);
  page.drawText(text, { x: (PAGE_W - w) / 2, y, size, font, color });
}

function footer(page: PDFPage, fonts: PdfFonts, text: string, ink: RGB) {
  centred(page, text, fonts.lora, 8, 30, ink);
}

// The card's own line–diamond–line (programme.css .pp-div), shrinking to a
// bare diamond at the tightest spacing just as the card's "full" level does.
function drawDivider(page: PDFPage, y: number, accent: RGB, bare: boolean) {
  const cx = PAGE_W / 2;
  const dot = bare ? 3.4 : 4.6;
  if (!bare) {
    page.drawLine({ start: { x: cx - 26, y }, end: { x: cx - 8, y }, thickness: 0.8, color: accent });
    page.drawLine({ start: { x: cx + 8, y }, end: { x: cx + 26, y }, thickness: 0.8, color: accent });
  }
  page.drawRectangle({ x: cx - dot / 2, y: y - dot / 2, width: dot, height: dot, rotate: degrees(45), color: accent });
}

type Embedded = { top: Awaited<ReturnType<PDFDocument["embedJpg"]>>; bottom: Awaited<ReturnType<PDFDocument["embedJpg"]>>; topRatio: number; bottomRatio: number } | null;

// A band taller than this would crowd out the words on an A4 page (some of
// the art, like Crimson dahlia, is nearly square); capping the height and
// centring it keeps every design to a tasteful, consistent ornamental strip
// rather than stretching to the page's full width regardless of shape.
const MAX_BAND_H = 210;

// Outer pages (front, back): the border's own art, top and bottom, its
// natural shape kept but capped to a sensible height and centred; a plain
// double rule when there is none. Inner pages (programme, menu) always keep
// the plain rule — art stays on the keepsake pages, as the product's own
// printed card already does (only its front cover carries the flowers).
// Returns how much clear space the decoration leaves at the top and bottom,
// so the page's own text knows where it is safe to start and end. maxBand
// lets the back page ask for a shorter band than the front: the front only
// carries a few short lines, but the back can also carry a photo and the
// code for photos, which need the room back (a near-square design, like
// Crimson dahlia's, would otherwise hit the same cap on both and leave the
// back almost nothing to work with).
function decoratePage(page: PDFPage, embedded: Embedded, accent: RGB, outer: boolean, maxBand = MAX_BAND_H): { top: number; bottom: number } {
  if (outer && embedded) {
    const band = (ratio: number) => Math.min(PAGE_W / ratio, maxBand);
    const topH = band(embedded.topRatio);
    const bottomH = band(embedded.bottomRatio);
    const topW = topH * embedded.topRatio;
    const bottomW = bottomH * embedded.bottomRatio;
    page.drawImage(embedded.top, { x: (PAGE_W - topW) / 2, y: PAGE_H - topH, width: topW, height: topH });
    page.drawImage(embedded.bottom, { x: (PAGE_W - bottomW) / 2, y: 0, width: bottomW, height: bottomH });
    return { top: topH + 36, bottom: bottomH + 36 };
  }
  const y = PAGE_H - 44;
  page.drawLine({ start: { x: MARGIN, y }, end: { x: PAGE_W - MARGIN, y }, thickness: 1.4, color: accent });
  page.drawLine({ start: { x: MARGIN, y: y - 4 }, end: { x: PAGE_W - MARGIN, y: y - 4 }, thickness: 0.5, color: accent });
  return { top: 86, bottom: 50 };
}

// A bezier approximation of an ellipse, close enough at any size used here.
const K = 0.5522847498;
function ellipsePath(cx: number, cy: number, rx: number, ry: number) {
  const ox = rx * K, oy = ry * K;
  return [
    moveTo(cx + rx, cy),
    appendBezierCurve(cx + rx, cy + oy, cx + ox, cy + ry, cx, cy + ry),
    appendBezierCurve(cx - ox, cy + ry, cx - rx, cy + oy, cx - rx, cy),
    appendBezierCurve(cx - rx, cy - oy, cx - ox, cy - ry, cx, cy - ry),
    appendBezierCurve(cx + ox, cy - ry, cx + rx, cy - oy, cx + rx, cy),
    closePath(),
  ];
}

// The back page's oval photo (the card's own pp-oval): a thin outer ring, a
// gap, then the photo clipped to the oval with a thicker inner ring over its
// edge — the same double-border look, just drawn in PDF operators since
// pdf-lib has no "clip to an ellipse" of its own.
function drawOvalPhoto(page: PDFPage, img: Awaited<ReturnType<PDFDocument["embedJpg"]>>, cx: number, cy: number, rx: number, ry: number, accent: RGB) {
  page.drawEllipse({ x: cx, y: cy, xScale: rx + 7, yScale: ry + 7, borderColor: accent, borderWidth: 1 });
  page.pushOperators(pushGraphicsState(), ...ellipsePath(cx, cy, rx, ry), clip(), endPath());
  page.drawImage(img, { x: cx - rx, y: cy - ry, width: rx * 2, height: ry * 2 });
  page.pushOperators(popGraphicsState());
  page.drawEllipse({ x: cx, y: cy, xScale: rx, yScale: ry, borderColor: accent, borderWidth: 2.2 });
}

// One visual unit of the programme or menu list: some lines of text (already
// wrapped and sized for the density tier in use), or a divider ornament in
// place of lines. keepWithNext stops a heading (a course or meal title)
// being left alone at the foot of a page with nothing under it.
type Line = { text: string; size: number; font: PDFFont; color: RGB; lineH: number };
type Block = { lines: Line[]; gap: number; divider?: boolean; bare?: boolean; keepWithNext?: boolean };
const blockHeight = (b: Block) => (b.divider ? 14 : b.lines.reduce((h, l) => h + l.lineH, 0)) + b.gap;

function drawBlock(page: PDFPage, b: Block, accent: RGB, y: number): number {
  if (b.divider) { drawDivider(page, y + b.gap, accent, !!b.bare); return y - blockHeight(b); }
  let yy = y;
  for (const l of b.lines) { centred(page, l.text, l.font, l.size, yy, l.color); yy -= l.lineH; }
  return yy - b.gap;
}

// Lays blocks out from the top of a fresh page, starting more pages at the
// same density whenever one runs out of room — nothing is ever cut off, it
// just spreads further than the keepsake norm of one page.
function paginate(doc: PDFDocument, embedded: Embedded, accent: RGB, bg: RGB, fonts: PdfFonts, mutedInk: RGB, headFont: (t: string) => PDFFont, heading: string, headSize: number, blocks: Block[]): PDFPage {
  const newPage = () => { const p = doc.addPage([PAGE_W, PAGE_H]); p.drawRectangle({ x: 0, y: 0, width: PAGE_W, height: PAGE_H, color: bg }); return p; };
  let page = newPage();
  let inset = decoratePage(page, embedded, accent, false);
  centred(page, heading, headFont(heading), headSize, PAGE_H - inset.top, accent);
  let y = PAGE_H - inset.top - headSize - 30;
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    let need = blockHeight(b);
    if (b.keepWithNext && i + 1 < blocks.length) need += blockHeight(blocks[i + 1]);
    if (y - need < inset.bottom) {
      footer(page, fonts, "in2min2.com", mutedInk);
      page = newPage();
      inset = decoratePage(page, embedded, accent, false);
      const contd = `${heading} (continued)`;
      centred(page, contd, headFont(contd), 14, PAGE_H - inset.top, accent);
      y = PAGE_H - inset.top - 14 - 24;
    }
    y = drawBlock(page, b, accent, y);
  }
  footer(page, fonts, "in2min2.com", mutedInk);
  return page;
}

export async function buildProgrammePdf(d: EventViewData, title: string, code: ProgrammeCode): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const fonts = await embedPdfFonts(doc);
  const bg = hexToRgb(d.palette.bg);
  const accent = hexToRgb(d.palette.main);
  const ink = hexToRgb(d.palette.ink);
  const mutedInk = hexToRgb(d.palette.muted);
  const latin = fontKeyForTextStyle(d.textStyle);
  const nameFont = (text: string) => pickFont(fonts, text, latin);
  const bodyFont = (text: string) => pickFont(fonts, text, "lora");
  const headFont = (text: string) => pickFont(fonts, text, "playfairSemi");
  const contentW = PAGE_W - MARGIN * 2;

  // The border's own art, once for the whole document (reused on both outer
  // pages — embedding twice would double the weight for nothing).
  const art = await loadBorderArt(d.border, d.palette.bg);
  let embedded: Embedded = null;
  if (art) {
    const [top, bottom] = await Promise.all([doc.embedJpg(art.top.bytes), doc.embedJpg(art.bottom.bytes)]);
    embedded = { top, bottom, topRatio: art.top.ratio, bottomRatio: art.bottom.ratio };
  }

  // The back page's own photo (d.paper?.photos), same oval crop as the card.
  const coverUrl = d.paper?.photos ? dayPhotos(d)[0] : undefined;
  const coverBytes = coverUrl ? await loadCoverPhoto(coverUrl) : null;
  const cover = coverBytes ? await doc.embedJpg(coverBytes) : null;

  const paper = (page: PDFPage) => page.drawRectangle({ x: 0, y: 0, width: PAGE_W, height: PAGE_H, color: bg });

  // ── Front ──
  const front = frontOf({ ...d, title });
  const page1 = doc.addPage([PAGE_W, PAGE_H]);
  paper(page1);
  const frontInset = decoratePage(page1, embedded, accent, true);
  let y = PAGE_H - frontInset.top;
  centred(page1, front.kick.toUpperCase(), fonts.cinzel, 11, y, accent);
  y -= 46;
  const names = front.names.join("  &  ");
  const nameWidth = nameFont(names).widthOfTextAtSize(names, 1);
  const nameSize = Math.min(names.length > 22 ? 28 : 36, contentW / nameWidth);
  centred(page1, names, nameFont(names), nameSize, y, ink);
  y -= nameSize;
  for (const [i, side] of (d.parents ?? []).entries()) {
    // Two names take one side of parents each, so the name says whose they are.
    const whose = front.names.length === 2 ? `${front.names[i]}: ` : "";
    const text = `${whose}${side.label} ${side.names.split("\n").join(" and ")}`.trim();
    for (const line of wrapText(bodyFont(text), text, 10.5, contentW)) { centred(page1, line, bodyFont(line), 10.5, y, mutedInk); y -= 15; }
  }
  y -= 28;
  if (d.date) {
    const [dow, day, month, yr] = formatDate(d.date).split(" ");
    centred(page1, `${dow} ${day} ${month} ${yr}`.replace(",", ""), fonts.lora, 13, y, ink);
    y -= 20;
    if (d.startTime) { centred(page1, formatTime(d.startTime), fonts.lora, 11, y, mutedInk); y -= 18; }
  }
  const venue = venueLines(d.venueName, d.venueAddress);
  if (venue.length) {
    y -= 10;
    for (const line of venue.flatMap((v) => wrapText(bodyFont(v), v, 11, contentW - 60))) { centred(page1, line, bodyFont(line), 11, y, mutedInk); y -= 16; }
  }
  if (!embedded) footer(page1, fonts, "in2min2.com", mutedInk);

  // ── Programme: the airiest of four spacings that fits one page, measured
  // for real against this event's own entries rather than guessed at like
  // the card has to; a day too full even at the tightest spacing continues
  // onto further pages instead of ever losing an entry. ──
  const items = d.toggles.schedule && d.functions.length ? runningOrder(d.functions, d.date, 0, d.timezone) : null;
  const meals = items && d.toggles.menu ? items.items.filter((f) => f.meal && (f.menu ?? []).some((m) => m.dish.trim())) : [];

  type Density = { title: number; lineH: number; extra: number; extraH: number; gap: number };
  const PROGRAMME_DENSITY: Density[] = [
    { title: 13.5, lineH: 19, extra: 10, extraH: 14, gap: 16 },
    { title: 12.5, lineH: 17, extra: 9.5, extraH: 13, gap: 12 },
    { title: 11.5, lineH: 15, extra: 9, extraH: 12, gap: 8 },
    { title: 10.5, lineH: 13.5, extra: 8.5, extraH: 11, gap: 4 },
  ];
  function programmeBlocks(den: Density): Block[] {
    const blocks: Block[] = [];
    items!.items.forEach((f, i) => {
      if (i > 0) blocks.push({ lines: [], gap: den.gap / 2, divider: true, bare: den === PROGRAMME_DENSITY[PROGRAMME_DENSITY.length - 1], keepWithNext: true });
      const title2 = [f.time && formatTime(f.time), f.title || "To follow"].filter(Boolean).join(" · ");
      const extras = [f.place, f.note ?? ""].filter(Boolean).join(" · ");
      const lines: Line[] = [];
      for (const line of wrapText(bodyFont(title2), title2, den.title, contentW)) lines.push({ text: line, size: den.title, font: bodyFont(line), color: ink, lineH: den.lineH });
      if (extras) for (const line of wrapText(bodyFont(extras), extras, den.extra, contentW)) lines.push({ text: line, size: den.extra, font: bodyFont(line), color: mutedInk, lineH: den.extraH });
      blocks.push({ lines, gap: den.gap });
    });
    return blocks;
  }

  if (items && items.items.length) {
    const heading = programmeHeading(d);
    const headSize = 20;
    const firstRoom = PAGE_H - 86 - headSize - 30 - 50; // the plain-rule inset these inner pages always use
    let blocks = programmeBlocks(PROGRAMME_DENSITY[PROGRAMME_DENSITY.length - 1]);
    for (const cand of PROGRAMME_DENSITY) {
      const cBlocks = programmeBlocks(cand);
      if (cBlocks.reduce((h, b) => h + blockHeight(b), 0) <= firstRoom) { blocks = cBlocks; break; }
    }
    paginate(doc, embedded, accent, bg, fonts, mutedInk, headFont, heading, headSize, blocks);
  }

  // ── Menu: the same measured, spreads-rather-than-cuts approach, one block
  // per meal title, course heading and dish (a dish can itself wrap). ──
  type MenuDensity = { meal: number; course: number; dish: number; dishLineH: number; dishGap: number; courseGap: number; mealGap: number };
  const MENU_DENSITY: MenuDensity[] = [
    { meal: 16, course: 11.5, dish: 13, dishLineH: 17, dishGap: 4, courseGap: 10, mealGap: 18 },
    { meal: 15, course: 11, dish: 12, dishLineH: 15.5, dishGap: 3, courseGap: 8, mealGap: 14 },
    { meal: 14, course: 10.5, dish: 11.5, dishLineH: 14, dishGap: 2.5, courseGap: 6, mealGap: 10 },
    { meal: 13, course: 10, dish: 11, dishLineH: 12.5, dishGap: 1.5, courseGap: 4, mealGap: 6 },
  ];
  function menuBlocks(den: MenuDensity): Block[] {
    const blocks: Block[] = [];
    meals.forEach((f, mi) => {
      const dishes = (f.menu ?? []).filter((m) => m.dish.trim());
      const groups = courseGroups(dishes);
      if (meals.length > 1) blocks.push({ lines: [{ text: f.title || "Meal", size: den.meal, font: headFont(f.title || "Meal"), color: ink, lineH: den.meal + 8 }], gap: 4, keepWithNext: true });
      groups.forEach((g, gi) => {
        if (gi > 0) blocks.push({ lines: [], gap: den.courseGap / 2, divider: true, bare: den === MENU_DENSITY[MENU_DENSITY.length - 1], keepWithNext: true });
        if (g.course) blocks.push({ lines: [{ text: g.course, size: den.course, font: fonts.cinzel, color: accent, lineH: den.course + 6 }], gap: 2, keepWithNext: true });
        g.at.forEach((k) => {
          const dish = dishes[k].dish.trim();
          const lines = wrapText(bodyFont(dish), dish, den.dish, contentW - 10);
          blocks.push({ lines: lines.map((line) => ({ text: line, size: den.dish, font: bodyFont(line), color: ink, lineH: den.dishLineH })), gap: den.dishGap });
        });
      });
      // A little extra air before the next meal, added to its last block's own
      // gap rather than a separate spacer block (there is nothing to keep
      // with it, so a spacer could be stranded alone at the top of a page).
      if (mi < meals.length - 1 && blocks.length) blocks[blocks.length - 1].gap += den.mealGap;
    });
    return blocks;
  }

  if (meals.length) {
    const headingWord = meals.length > 1 ? "Menus" : "Menu";
    const headSize = 20;
    const firstRoom = PAGE_H - 86 - headSize - 30 - 50;
    let blocks = menuBlocks(MENU_DENSITY[MENU_DENSITY.length - 1]);
    for (const cand of MENU_DENSITY) {
      const cBlocks = menuBlocks(cand);
      if (cBlocks.reduce((h, b) => h + blockHeight(b), 0) <= firstRoom) { blocks = cBlocks; break; }
    }
    paginate(doc, embedded, accent, bg, fonts, mutedInk, headFont, headingWord, headSize, blocks);
  }

  // ── Back: the host's photo (if on), welcome words, signature, the code
  // for photos ──
  const page4 = doc.addPage([PAGE_W, PAGE_H]);
  paper(page4);
  const backInset = decoratePage(page4, embedded, accent, true, 110);
  // The code for photos claims its own room near the foot first, so the
  // photo above it can be sized to what's actually left over rather than a
  // fixed size that might run into it — seen on a border with tall top and
  // bottom bands (Crimson dahlia's art is nearly square), where there's
  // much less room between them than on most designs.
  const qrSize = 110;
  const qy = Math.max(backInset.bottom + 34, 90);
  const qrCeiling = code.live ? qy + qrSize + 28 : backInset.bottom;
  let by = PAGE_H - backInset.top;
  if (cover) {
    const headingRoom = 98; // the heading and its own gap below
    const avail = by - qrCeiling - headingRoom;
    if (avail >= 100) {
      const ry = Math.min(97.5, avail / 2);
      const rx = ry * 0.8; // the card's own oval: 4:5, width:height
      const cy = by - ry - 2;
      drawOvalPhoto(page4, cover, PAGE_W / 2, cy, rx, ry, accent);
      by = cy - ry - 38;
    } // too little room even at the smallest size: leave the photo out rather than crowd the words
  }
  const backHeading = d.day?.heading || (d.sensitive ? "Thank you" : "Welcome");
  centred(page4, backHeading, headFont(backHeading), 20, by, accent);
  by -= 50;
  const story = (d.day?.words?.trim() || (d.sensitive ? DAY_WORDS_MEMORIAL : DAY_WORDS[0][1])).split(/\n+/).filter((x) => x.trim());
  for (const para of story) {
    const lines = wrapText(bodyFont(para), para, 12, PAGE_W - MARGIN * 2);
    for (const line of lines) { centred(page4, line, bodyFont(line), 12, by, ink); by -= 18; }
    by -= 8;
  }
  if (d.day?.note) for (const line of wrapText(bodyFont(d.day.note), d.day.note, 10.5, contentW)) { centred(page4, line, bodyFont(line), 10.5, by, mutedInk); by -= 15; }
  if (d.credit?.name) { by -= 10; centred(page4, d.credit.name, bodyFont(d.credit.name), 13, by, ink); by -= 18; }

  if (code.live) {
    const qr = makeQr(code.live);
    const cell = qrSize / qr.size;
    const qx = (PAGE_W - qrSize) / 2;
    page4.drawRectangle({ x: qx - 6, y: qy - 6, width: qrSize + 12, height: qrSize + 12, color: rgb(1, 1, 1) });
    for (let yy = 0; yy < qr.size; yy++) for (let xx = 0; xx < qr.size; xx++)
      if (qr.dark(xx, yy)) page4.drawRectangle({ x: qx + xx * cell, y: qy + qrSize - (yy + 1) * cell, width: cell, height: cell, color: rgb(0.08, 0.08, 0.08) });
    centred(page4, "Scan to share your photos", fonts.lora, 9, qy - 20, mutedInk);
  }
  if (!embedded) footer(page4, fonts, "Made with in2min2", mutedInk);

  return doc.save();
}
