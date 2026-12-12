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
// v1 scope still stands otherwise: one page per part (front, programme,
// menu, back), not yet the folded A4 card the website prints today — that
// dynamic layout (the ROOM-fit spacing, dividers, a photo on the back) is
// the next step once this is approved. Every font used here is tested
// working (see pdf-fonts.ts).

import "regenerator-runtime/runtime.js";
import { PDFDocument, rgb, type PDFFont, type PDFPage, type RGB } from "pdf-lib";
import { embedPdfFonts, fontKeyForTextStyle, pickFont, type PdfFonts } from "./pdf-fonts";
import { loadBorderArt } from "./border-art";
import { formatDate, formatTime, runningOrder, type EventViewData } from "@/lib/event-view";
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
// so the page's own text knows where it is safe to start and end.
function decoratePage(page: PDFPage, embedded: Embedded, accent: RGB, outer: boolean): { top: number; bottom: number } {
  if (outer && embedded) {
    const band = (ratio: number) => Math.min(PAGE_W / ratio, MAX_BAND_H);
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

  // The border's own art, once for the whole document (reused on both outer
  // pages — embedding twice would double the weight for nothing).
  const art = await loadBorderArt(d.border, d.palette.bg);
  let embedded: Embedded = null;
  if (art) {
    const [top, bottom] = await Promise.all([doc.embedJpg(art.top.bytes), doc.embedJpg(art.bottom.bytes)]);
    embedded = { top, bottom, topRatio: art.top.ratio, bottomRatio: art.bottom.ratio };
  }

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
  const nameSize = names.length > 22 ? 28 : 36;
  centred(page1, names, nameFont(names), nameSize, y, ink);
  y -= nameSize + 28;
  if (d.date) {
    const [dow, day, month, yr] = formatDate(d.date).split(" ");
    centred(page1, `${dow} ${day} ${month} ${yr}`.replace(",", ""), fonts.lora, 13, y, ink);
    y -= 20;
    if (d.startTime) { centred(page1, formatTime(d.startTime), fonts.lora, 11, y, mutedInk); y -= 18; }
  }
  const venue = venueLines(d.venueName, d.venueAddress);
  if (venue.length) {
    y -= 10;
    for (const line of venue) { centred(page1, line, bodyFont(line), 11, y, mutedInk); y -= 16; }
  }
  if (!embedded) footer(page1, fonts, "in2min2.com", mutedInk);

  // ── Programme ──
  const items = d.toggles.schedule && d.functions.length ? runningOrder(d.functions, d.date, 0, d.timezone) : null;
  const meals = items && d.toggles.menu ? items.items.filter((f) => f.meal && (f.menu ?? []).some((m) => m.dish.trim())) : [];
  if (items && items.items.length) {
    const page2 = doc.addPage([PAGE_W, PAGE_H]);
    paper(page2);
    decoratePage(page2, embedded, accent, false);
    const heading = programmeHeading(d);
    centred(page2, heading, headFont(heading), 20, PAGE_H - 100, accent);
    let py = PAGE_H - 150;
    for (const f of items.items) {
      const title2 = [f.time && formatTime(f.time), f.title || "To follow"].filter(Boolean).join(" · ");
      const extras = [f.place, f.note ?? ""].filter(Boolean).join(" · ");
      const lines = wrapText(bodyFont(title2), title2, 13, PAGE_W - MARGIN * 2);
      for (const line of lines) { page2.drawText(line, { x: MARGIN, y: py, size: 13, font: bodyFont(line), color: ink }); py -= 18; }
      if (extras) {
        const exLines = wrapText(bodyFont(extras), extras, 10, PAGE_W - MARGIN * 2);
        for (const line of exLines) { page2.drawText(line, { x: MARGIN, y: py, size: 10, font: bodyFont(line), color: mutedInk }); py -= 14; }
      }
      py -= 8;
      if (py < 80) break; // v1: overflow onto a second page is a later refinement
    }
    footer(page2, fonts, "in2min2.com", mutedInk);
  }

  // ── Menu ──
  if (meals.length) {
    const page3 = doc.addPage([PAGE_W, PAGE_H]);
    paper(page3);
    decoratePage(page3, embedded, accent, false);
    let my = PAGE_H - 100;
    centred(page3, meals.length > 1 ? "Menus" : "Menu", headFont("Menu"), 20, my, accent);
    my -= 50;
    for (const f of meals) {
      const dishes = (f.menu ?? []).filter((m) => m.dish.trim());
      const groups = courseGroups(dishes);
      if (meals.length > 1) { page3.drawText(f.title || "Meal", { x: MARGIN, y: my, size: 14, font: headFont(f.title || "Meal"), color: ink }); my -= 22; }
      for (const g of groups) {
        if (g.course) { page3.drawText(g.course, { x: MARGIN, y: my, size: 11, font: fonts.cinzel, color: accent }); my -= 16; }
        for (const k of g.at) {
          const dish = dishes[k].dish.trim();
          const lines = wrapText(bodyFont(dish), dish, 12, PAGE_W - MARGIN * 2 - 10);
          for (const line of lines) { page3.drawText(line, { x: MARGIN + 10, y: my, size: 12, font: bodyFont(line), color: ink }); my -= 16; }
        }
        my -= 6;
      }
      my -= 10;
      if (my < 80) break;
    }
    footer(page3, fonts, "in2min2.com", mutedInk);
  }

  // ── Back: welcome words, signature, the code for photos ──
  const page4 = doc.addPage([PAGE_W, PAGE_H]);
  paper(page4);
  const backInset = decoratePage(page4, embedded, accent, true);
  const backHeading = d.sensitive ? "Thank you" : "Welcome";
  centred(page4, backHeading, headFont(backHeading), 20, PAGE_H - backInset.top, accent);
  let by = PAGE_H - backInset.top - 50;
  const story = (d.day?.words?.trim() || "").split(/\n+/).filter((x) => x.trim());
  for (const para of story) {
    const lines = wrapText(bodyFont(para), para, 12, PAGE_W - MARGIN * 2);
    for (const line of lines) { page4.drawText(line, { x: MARGIN, y: by, size: 12, font: bodyFont(line), color: ink }); by -= 18; }
    by -= 8;
  }
  if (d.credit?.name) { by -= 10; centred(page4, d.credit.name, bodyFont(d.credit.name), 13, by, ink); by -= 18; }

  if (code.live) {
    const qr = makeQr(code.live);
    const qrSize = 110;
    const cell = qrSize / qr.size;
    const qx = (PAGE_W - qrSize) / 2;
    const qy = Math.max(backInset.bottom + 34, 90);
    page4.drawRectangle({ x: qx - 6, y: qy - 6, width: qrSize + 12, height: qrSize + 12, color: rgb(1, 1, 1) });
    for (let yy = 0; yy < qr.size; yy++) for (let xx = 0; xx < qr.size; xx++)
      if (qr.dark(xx, yy)) page4.drawRectangle({ x: qx + xx * cell, y: qy + qrSize - (yy + 1) * cell, width: cell, height: cell, color: rgb(0.08, 0.08, 0.08) });
    centred(page4, "Scan to share your photos", fonts.lora, 9, qy - 20, mutedInk);
  }
  if (!embedded) footer(page4, fonts, "Made with in2min2", mutedInk);

  return doc.save();
}
