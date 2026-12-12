// The printed programme as a real, downloadable PDF (12 Dec 2026) — built in
// the browser with pdf-lib, no server round trip, nothing stored (see
// todo-12dec-four-items memory: the owner cancelled chasing the browser's own
// Print dialog across Chrome/Safari; this draws the PDF directly instead, so
// it can't inherit that problem).
//
// v1 scope: one page per part (front, programme, menu, back), not yet the
// folded A4 card the website prints today — that dynamic layout (flowers art,
// the ROOM-fit spacing, dividers) is the next step once this plumbing is
// approved. Every font used here is tested working (see pdf-fonts.ts).

import "regenerator-runtime/runtime.js";
import { PDFDocument, rgb, type PDFFont, type PDFPage, type RGB } from "pdf-lib";
import { embedPdfFonts, pickFont, type PdfFonts } from "./pdf-fonts";
import { formatDate, formatTime, runningOrder, type EventViewData } from "@/lib/event-view";
import { frontOf, programmeHeading } from "@/lib/programme";
import { courseGroups } from "@/lib/running-order";
import { venueLines } from "@/lib/venue-lines";
import { makeQr } from "@/lib/qr";

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 56;

export type PrintStyle = { look: string; ink: string; lettering: "script" | "classic"; main: string; line: string };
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

function header(page: PDFPage, accent: RGB) {
  page.drawLine({ start: { x: MARGIN, y: PAGE_H - 44 }, end: { x: PAGE_W - MARGIN, y: PAGE_H - 44 }, thickness: 1, color: accent });
}

function footer(page: PDFPage, fonts: PdfFonts, text: string) {
  centred(page, text, fonts.lora, 8, 30, rgb(0.55, 0.55, 0.55));
}

export async function buildProgrammePdf(d: EventViewData, title: string, style: PrintStyle, code: ProgrammeCode): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const fonts = await embedPdfFonts(doc);
  const accent = hexToRgb(style.main);
  const ink = rgb(0.12, 0.1, 0.08);
  const lettering: "classic" | "script" = style.lettering === "classic" ? "classic" : "script";
  const nameFont = (text: string) => pickFont(fonts, text, lettering === "classic" ? "cinzel" : "playfairSemi");
  const bodyFont = (text: string) => pickFont(fonts, text, "lora");
  const headFont = (text: string) => pickFont(fonts, text, "playfairSemi");

  // ── Front ──
  const front = frontOf({ ...d, title });
  const page1 = doc.addPage([PAGE_W, PAGE_H]);
  header(page1, accent);
  let y = PAGE_H - 120;
  centred(page1, front.kick.toUpperCase(), fonts.cinzel, 11, y, accent);
  y -= 46;
  const names = front.names.join(lettering === "classic" ? "  &  " : "  &  ");
  const nameSize = names.length > 22 ? 28 : 36;
  centred(page1, names, nameFont(names), nameSize, y, ink);
  y -= nameSize + 28;
  if (d.date) {
    const [dow, day, month, yr] = formatDate(d.date).split(" ");
    centred(page1, `${dow} ${day} ${month} ${yr}`.replace(",", ""), fonts.lora, 13, y, ink);
    y -= 20;
    if (d.startTime) { centred(page1, formatTime(d.startTime), fonts.lora, 11, y, rgb(0.4, 0.4, 0.4)); y -= 18; }
  }
  const venue = venueLines(d.venueName, d.venueAddress);
  if (venue.length) {
    y -= 10;
    for (const line of venue) { centred(page1, line, bodyFont(line), 11, y, rgb(0.3, 0.3, 0.3)); y -= 16; }
  }
  footer(page1, fonts, "in2min2.com");

  // ── Programme ──
  const items = d.toggles.schedule && d.functions.length ? runningOrder(d.functions, d.date, 0, d.timezone) : null;
  const meals = items && d.toggles.menu ? items.items.filter((f) => f.meal && (f.menu ?? []).some((m) => m.dish.trim())) : [];
  if (items && items.items.length) {
    const page2 = doc.addPage([PAGE_W, PAGE_H]);
    header(page2, accent);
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
        for (const line of exLines) { page2.drawText(line, { x: MARGIN, y: py, size: 10, font: bodyFont(line), color: rgb(0.45, 0.45, 0.45) }); py -= 14; }
      }
      py -= 8;
      if (py < 80) break; // v1: overflow onto a second page is a later refinement
    }
    footer(page2, fonts, "in2min2.com");
  }

  // ── Menu ──
  if (meals.length) {
    const page3 = doc.addPage([PAGE_W, PAGE_H]);
    header(page3, accent);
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
    footer(page3, fonts, "in2min2.com");
  }

  // ── Back: welcome words, signature, the code for photos ──
  const page4 = doc.addPage([PAGE_W, PAGE_H]);
  header(page4, accent);
  const backHeading = d.sensitive ? "Thank you" : "Welcome";
  centred(page4, backHeading, headFont(backHeading), 20, PAGE_H - 100, accent);
  let by = PAGE_H - 150;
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
    const qy = 90;
    page4.drawRectangle({ x: qx - 6, y: qy - 6, width: qrSize + 12, height: qrSize + 12, color: rgb(1, 1, 1) });
    for (let yy = 0; yy < qr.size; yy++) for (let xx = 0; xx < qr.size; xx++)
      if (qr.dark(xx, yy)) page4.drawRectangle({ x: qx + xx * cell, y: qy + qrSize - (yy + 1) * cell, width: cell, height: cell, color: rgb(0.08, 0.08, 0.08) });
    centred(page4, "Scan to share your photos", fonts.lora, 9, qy - 20, rgb(0.4, 0.4, 0.4));
  }
  footer(page4, fonts, "Made with in2min2");

  return doc.save();
}
