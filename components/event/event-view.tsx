// One event, drawn as guests see it: the invitation card, the event page, the
// page on the day, or the thank-you page afterwards. Used by the builder's
// live preview now, and by the public page in phase 2, so what the host sees
// is exactly what guests get.
//
// Pure: no state, no clock reads (the caller passes `now`), no hooks.

import type { CSSProperties, ReactNode } from "react";
import { COPY_KEYS, type EventCopy } from "@/lib/ai/copy";
import { centredShape, isStationery, partyColours, photoRingOf, ringFits, RING_WRAPPED, wreathOf, type PhotoRing, skyFor, textStyle, type HeroMotion, type Palette, backdropImage, backdropOf, washCss, washOf, isBuilt } from "@/lib/catalog";
import {
  daysUntil, directionsUrl, formatDate, formatTime, headingAbove, monogram, runningOrder, signParts,
  type EventStageView, type EventViewData, type MenuItem, dayPhotos, DAY_WORDS, DAY_WORDS_MEMORIAL } from "@/lib/event-view";
import { courseGroups } from "@/lib/running-order";
import { Icon, type IconName } from "@/components/icons";
import { CheerPreview } from "@/components/live/cheers";
import { PreviewWheel, type WallPreview } from "@/components/photos/preview-wheel";
import { replyByLine } from "@/lib/reply-by";
import { utcToZoned } from "@/lib/time";
import BorderArt from "./borders";
import { DayTabs, type DayTab } from "./day-tabs";
import Effect from "./effects";
import FitHeadline from "./fit-headline";
// Styles: components/event/event-view.css, loaded once in app/layout.tsx.
// Class names: s.card → "ev-card" (see event-view.css).
const s = new Proxy({} as Record<string, string>, { get: (_, key) => `ev-${String(key)}` });

// thumb: a small copy in the builder (a tile or the little preview). Full-size
// pages get minimum text sizes; thumbnails shrink everything evenly.
// anchors: the public page only. Sections get ids (#running-order, #where,
// #reply) so a shared link can jump straight to them; the builder shows several
// copies at once, so it leaves them out.
// reply: the public page's working reply form (app/[type]/[slug]/rsvp.tsx).
// Without it, the reply buttons are drawn as a preview.
// photos: the public page's working photo wall (components/photos). Shown on
// the day and afterwards; before the day only if the host opened it early.
// notice: the public page's live announcements (app/[type]/[slug]/live-notices.tsx), at the very top.
// heading: the invitation's title is the page's main heading (h1) by default. A sample shown inside another page
// (the website's phones) passes "h2", so that page keeps one h1 of its own.
// dayHref: the invitation's "See more" link to the day page. soon: that day
// page, opened before the day (app/[type]/[slug]/day), so nothing is "On now"
// and photos aren't open.
// builder: the builder's preview, where an empty tab says how to fill it.
// tvHref: the day page's "Show on a TV" link (public events only).
type Props = { wall?: WallPreview; dayTab?: DayTab["id"]; printHref?: string; builder?: boolean; tvHref?: string; dayHref?: string; soon?: boolean; data: EventViewData; view: EventStageView; now: number; thumb?: boolean; anchors?: boolean; reply?: ReactNode; photos?: ReactNode; notice?: ReactNode; heading?: "h1" | "h2" };

// The event's colours and fonts as CSS variables. Also used by the photos
// page, the TV slideshow and the table cards, which wear the event's design.
export function eventVars(p: Palette, textStyleKey: string, wash?: string | null): CSSProperties {
  const ts = textStyle(textStyleKey);
  const shade = washCss(p, washOf(wash));
  const party = partyColours(p);
  return {
    "--ev-bg": p.bg, "--ev-main": p.main, "--ev-on-main": p.onMain, "--ev-accent": p.accent, "--ev-on-accent": p.onAccent,
    "--ev-soft": p.soft, "--ev-ink": p.ink, "--ev-muted": p.muted, "--ev-display": ts.display, "--ev-body": ts.body,
    ...(p.gradient ? { "--ev-gradient": p.gradient } : {}),
    ...(shade ? { "--ev-wash": shade } : {}),
    ...Object.fromEntries(Array.from({ length: 6 }, (_, i) => [`--ev-c${i + 1}`, party[i % party.length]])),
  } as CSSProperties;
}

export default function EventView({ data: given, view, now, thumb = false, anchors = false, reply, photos, notice, heading, dayHref, soon = false, builder = false, tvHref, printHref, dayTab, wall }: Props) {
  // Everything sits in the middle, and inside a painted border: pages already published with another shape follow too.
  const shape = centredShape(given.photoStyle, given.border);
  const data = shape === given.photoStyle ? given : { ...given, photoStyle: shape };
  const p = data.palette;
  const bd = backdropOf(data.backdrop);
  const base = eventVars(p, data.textStyle, data.wash);
  const vars = bd ? { ...base, ["--ev-backdrop" as string]: backdropImage(bd), ["--ev-shade" as string]: String(bd.shade ?? 0) } : base;

  return (
    <div className={s.frame}>
      <div
        className={s.root}
        style={vars}
        lang={data.languages[0] ?? "en"}
        data-template={data.template}
        data-text={data.textStyle}
        data-motion={data.motion ? "on" : "off"}
        data-border={data.border}
        data-stationery={isStationery(data.border) ? "" : undefined}
        data-gradient={p.gradient ? "on" : "off"}
        data-dark={p.dark ? "" : undefined}
        data-thumb={thumb ? "" : undefined}
        data-backdrop={bd ? (bd.dark ? "dark" : "light") : undefined}
      >
        {data.demo && <span className={s.demo}>Demo</span>}
        {!thumb && view !== "card" && data.motion && !data.sensitive && <Effect kind={data.effect} />}
        {view !== "card" && notice}
        {view === "card" && <Card d={data} now={now} />}
        {view === "page" && <Page d={data} now={now} a={anchors} reply={reply} photos={photos} h={heading} dayHref={dayHref} builder={builder} />}
        {view === "live" && <Live d={data} now={now} a={anchors} photos={photos} thumb={thumb} h={heading} soon={soon} builder={builder} tvHref={tvHref} printHref={printHref} dayTab={dayTab} wall={wall} />}
        {view === "after" && <After d={data} a={anchors} photos={photos} thumb={thumb} h={heading} builder={builder} wall={wall} />}
      </div>
    </div>
  );
}

// ─────────────── words, with the second language underneath ───────────────

function words(d: EventViewData) {
  const second = d.languages.length > 1 && d.translation ? d.translation : null;
  const starNames = d.stars?.names.trim() ?? "";
  const fallback: EventCopy = {
    card_headline: d.title.trim() || starNames || d.typeLabel,
    card_invite_body: d.sensitive
      ? `Family and friends are welcome to join us${starNames ? ` to remember ${starNames}` : ""}.`
      : d.scale === "community"
        ? "Everyone is welcome."
        : `Please join us${starNames ? ` to celebrate ${starNames}` : ""}.`,
    landing_page_story: "",
    guest_note_box: "",
    post_event_thank_you: d.sensitive
      ? "Thank you for being with us and for your kind words."
      : `Thank you for being part of ${d.title.trim() || "our day"}.`,
  };
  const main = Object.fromEntries(COPY_KEYS.map((k) => [k, d.copy[k]?.trim() || fallback[k]])) as EventCopy;
  return { main, second, secondLang: d.languages[1] };
}

function Second({ text, lang }: { text?: string; lang?: string }) {
  if (!text?.trim()) return null;
  return <span className={s.second} lang={lang}>{text}</span>;
}

function Kicker({ children }: { children: ReactNode }) {
  return <span className={s.kicker}>{children}</span>;
}

// The stationery layout's title (flagship designs, 6 Dec 2026): two names get a small
// "and" between them, on its own line; a last word such as "party" or "lunch" goes
// underneath in spaced capitals, as on printed cards ("Christmas" / "PARTY").
const CAPS_WORD = /^(party|lunch|dinner|brunch|celebration|ball|gala|night|eve|social|drinks|feast|festival|fair|reunion|picnic|disco|dance)$/i;
function stationeryTitle(text: string): ReactNode {
  const t = text.trim();
  const names = /^(\S+(?:\s\S+)?)\s+(?:&|and)\s+(\S+(?:\s\S+)?)$/i.exec(t);
  if (names) return <>{names[1]}<span className={s.titleAnd}>and</span>{names[2]}</>;
  const parts = t.split(/\s+/);
  if (parts.length >= 2 && CAPS_WORD.test(parts[parts.length - 1])) {
    return <>{parts.slice(0, -1).join(" ")}<span className={s.titleCaps}>{parts[parts.length - 1]}</span></>;
  }
  return t;
}

// "Name & script" (8 Dec 2026): the name small in capitals, the key word big in script ("ARJUN'S" /
// "Birthday"); anything after the key word ("party") goes under in spaced capitals. A title with no
// Latin letters or only one word is left as typed.
const SCRIPT_WORDS = ["birthday", "anniversary", "celebration", "party", "bash"];
function nameScriptTitle(text: string): ReactNode {
  const t = text.trim();
  const parts = t.split(/\s+/);
  if (parts.length < 2 || !/[A-Za-z]/.test(t)) return t;
  let at = -1;
  for (const w of SCRIPT_WORDS) { at = parts.findIndex((p) => p.toLowerCase().replace(/[^a-z]/g, "") === w); if (at >= 0) break; }
  if (at < 0) at = parts.length - 1;
  const before = parts.slice(0, at).join(" "), after = parts.slice(at + 1).join(" ");
  return <>{before && <span className={s.nsName}>{before}</span>}<span className={s.nsScript}>{parts[at].charAt(0).toUpperCase() + parts[at].slice(1)}</span>{after && <span className={s.titleCaps}>{after}</span>}</>;
}

// A hyphen in a long name ("Alexandra-Louise") stays with the word before it when the line breaks: never a line that starts with "-".
const keepHyphen = (t: string) => t.replace(/(\p{L})-(?=\p{L})/gu, "$1\u2060-\u200B");

function Headline({ d, as = "h2" }: { d: EventViewData; as?: "h1" | "h2" }) {
  const { main: m0, second, secondLang } = words(d);
  const main = { ...m0, card_headline: keepHyphen(m0.card_headline) };
  const title = (
    <FitHeadline as={as} className={s.headline}>
      {d.textStyle === "name_script" ? nameScriptTitle(main.card_headline) : isStationery(d.border) ? stationeryTitle(main.card_headline) : main.card_headline}
      {second?.card_headline?.trim() && (
        <span className={s.headlineSecond} lang={secondLang}>{second.card_headline}</span>
      )}
    </FitHeadline>
  );
  if (!["golden_lotus", "golden_poinsettia", "christmas_bow", "blush_rose", "crimson_dahlia", "blue_garden", "birthday_blooms", "bubbly_blooms", "bubbly_roses", "gold_balloons", "lantern_gifts", "marigold_cascade", "marigold_toran", "himalayan_blooms", "woven_dhaka", "carved_window", "christmas_presents", "christmas_candles"].includes(d.border)) return title;
  return <>{title}<span className="ev-glUnder" aria-hidden="true" /></>;
}

function whenLine(d: EventViewData): string {
  if (!d.date) return d.greeting ? "" : "Date to follow";   // a greeting for a moon-dependent day (Ramadan, Eid, Holi) shows no date
  const time = formatTime(d.startTime);
  const end = formatTime(d.endTime);
  return [formatDate(d.date), time && (end ? `${time} to ${end}` : time)].filter(Boolean).join(" · ");
}

// The stationery layout's date (flagship designs, 6 Dec 2026): the day of the week and the
// month either side of a big date number, fine lines between, the time underneath:
//   SATURDAY | 12 | DECEMBER 2026
//            7:00 PM
function clockTime(time: string): string {
  const m = /^(\d{1,2}):(\d{2})$/.exec(time);
  if (!m) return "";
  const h = +m[1];
  return `${h % 12 === 0 ? 12 : h % 12}:${m[2]} ${h >= 12 ? "PM" : "AM"}`;
}
function DateBlock({ d }: { d: EventViewData }) {
  const [dow, day, month, year] = d.date ? formatDate(d.date).split(" ") : [];
  if (!day) return d.greeting ? null : <p className={s.when}>Date to follow</p>;
  const time = clockTime(d.startTime), end = clockTime(d.endTime);
  return (
    <div className={s.dateBlock}>
      <span className={s.dateSide}>{dow}</span>
      <span className={s.dateDay}>{day}</span>
      <span className={s.dateSide}>{month}<small>{year}</small></span>
      {time && <span className={s.dateTime}>{end ? `${time} to ${end}` : time}</span>}
    </div>
  );
}

// "Daughter of … / Son of …" (owner, 8 Dec 2026): two sides with a fine rule between,
// one side alone when there is only one; the parents' names one to a line with "&" between.
function Parents({ d }: { d: EventViewData }) {
  const sides = d.parents ?? [];
  if (!sides.length) return null;
  return (
    <div className={s.parents} data-sides={sides.length} data-part="parents">
      {sides.map((x, i) => (
        <div key={i} className={s.parentSide}>
          {x.label && <span className={s.parentLabel}>{x.label}</span>}
          {x.names.split("\n").map((n, j, all) => (
            <span key={j} className={s.parentName}>{n}{j < all.length - 1 && <i> &amp;</i>}</span>
          ))}
        </div>
      ))}
    </div>
  );
}

// The big date for designs that are not stationery (owner, 8 Dec 2026): the month above, the day
// large between fine lines with the weekday on one side and the time on the other, the year below,
// so a date planned a year ahead can't be mixed up. Every event but memorials; the one-line
// date stays for memorials, community events and when there is no date yet.
function DateStack({ d }: { d: EventViewData }) {
  const [dow, day, month, year] = formatDate(d.date).split(" ");
  const time = clockTime(d.startTime);
  return (
    <div className={s.dateStack} data-notime={time ? undefined : ""}>
      <span className={s.stackMonth}>{month}</span>
      <div className={s.stackRow}>
        <span className={s.stackSide}>{dow}</span>
        <span className={s.stackDay}>{day}</span>
        {time && <span className={s.stackSide}>at {time}</span>}
      </div>
      <span className={s.stackYear}>{year}</span>
    </div>
  );
}
function When({ d }: { d: EventViewData }) {
  if (isStationery(d.border) && !d.sensitive) return <DateBlock d={d} />;
  if (d.date && !d.sensitive) return <DateStack d={d} />;
  const line = whenLine(d);
  return line ? <p className={s.when}>{line}</p> : null;
}

// "Name & script" shows the details as picture 2 of the owner's birthday cards does (8 Dec 2026):
// a gold circle with a small icon for the date, the time and the place, each with its label.
// Everything else keeps the date and the place line.
function DetailIcon({ kind }: { kind: "date" | "time" | "place" }) {
  const paths = {
    date: <><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></>,
    time: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
    place: <><path d="M12 21s6.5-5.6 6.5-11a6.5 6.5 0 0 0-13 0c0 5.4 6.5 11 6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>,
  }[kind];
  return <span className={s.iconDot} aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths}</svg></span>;
}
function IconRows({ d }: { d: EventViewData }) {
  const time = clockTime(d.startTime), end = clockTime(d.endTime);
  const rows: { kind: "date" | "time" | "place"; label: string; value: string }[] = [
    { kind: "date", label: "Date", value: d.date ? formatDate(d.date) : "Date to follow" },
    ...(time ? [{ kind: "time" as const, label: "Time", value: end ? `${time} to ${end}` : time }] : []),
    ...(d.venueName ? [{ kind: "place" as const, label: "Venue", value: d.venueName }] : []),
  ];
  return (
    <div className={s.iconRows}>
      {rows.map((r) => (
        <div key={r.kind} className={s.iconRow}>
          <DetailIcon kind={r.kind} />
          <span><span className={s.iconLabel}>{r.label}</span><span className={s.iconValue}>{r.value}</span></span>
        </div>
      ))}
    </div>
  );
}
function Details({ d }: { d: EventViewData }) {
  if (d.textStyle === "name_script" && !d.sensitive) return <IconRows d={d} />;
  return <><When d={d} />{d.venueName && <p className={s.where}>{d.venueName}</p>}</>;
}

// Family to honour (19 Dec 2026, was one long comma line): one block in the
// middle, two side by side, three or more in two columns with fine rules; one
// name to a line. Long names stack in one column instead.
function Family({ d, className }: { d: EventViewData; className: string }) {
  const fam = d.family.map((f) => ({ relation: f.relation.trim(), lines: f.names.split("\n").map((x) => x.trim()).filter(Boolean) }))
    .filter((f) => f.lines.length);
  if (!fam.length) return null;
  const long = fam.some((f) => f.lines.some((x) => x.length > 24));
  return (
    <div className={`${s.fam} ${className}`} data-part="family">
      <span className={s.famHead}>{d.sensitive ? "With love from" : "With blessings from"}</span>
      <div className={s.famCols} data-cols={fam.length > 1 && !long ? 2 : 1}>
        {fam.map((f, i) => (
          <div key={i} className={s.famCell}>
            {f.relation && <span className={s.famRel}>{f.relation}</span>}
            {f.lines.map((x, j) => <span key={j} className={s.famName}>{x}</span>)}
          </div>
        ))}
      </div>
    </div>
  );
}

// The builder's still preview of the photo wheel (components/photos/
// photo-wheel.tsx): five cards on a ring, the middle one a little larger,
// using the host's own photos when there are some.
const FAN = [-2, -1, 0, 1, 2];
function Fan({ d }: { d: EventViewData }) {
  const pics = d.cover ? [d.cover, ...d.moreCovers] : [];
  const R = 50; // in --u (1% of the page width), as the real wheel; thumbnails stay exact small copies
  return (
    <div className={`${s.fan} ${s.sky}`} data-sky={skyFor(d.palette)} aria-hidden="true">
      {FAN.map((k, i) => {
        const th = (k * Math.PI) / 5;
        const c = Math.cos(th);
        const style = {
          transform: `translate3d(calc(var(--u) * ${(Math.sin(th) * R).toFixed(2)}), calc(var(--u) * ${(-(1 - c) * R * 0.14).toFixed(2)}), calc(var(--u) * ${((c - 1) * R).toFixed(2)})) rotateY(${k * 36}deg) scale(${k === 0 ? 1.14 : 1})`,
          zIndex: 10 - Math.abs(k),
          background: pics.length ? undefined : `var(--ev-c${i + 1})`,
          filter: k === 0 ? undefined : `brightness(${(0.65 + 0.35 * c).toFixed(2)})`,
        } as CSSProperties;
        const src = pics.length ? pics[[3, 1, 0, 2, 4][i] % pics.length] : null; // the main photo in the middle
        return (
          // eslint-disable-next-line @next/next/no-img-element -- the host's own photo
          <span key={k} style={style}>{src && <img src={src} alt="" />}</span>
        );
      })}
    </div>
  );
}

// A section heading with its little picture (components/icons.tsx).
function Title({ icon, children }: { icon: IconName; children: ReactNode }) {
  return (
    <h2 className={s.sectionTitle}>
      <span className={s.titleIcon} aria-hidden="true"><Icon name={icon} className="" /></span>
      {children}
    </h2>
  );
}

// ─────────────── photos ───────────────

// "whole": the whole picture, never cropped, on a soft blurred copy of itself
// (for logos, posters, and photos with words on them). "fill": cropped to fill.
//
// Showcase (0007): with more photos, the main one sits still underneath and
// each further photo arrives in turn as a layer on top; the last layer is the
// main photo again, so the loop restarts without a jump. All CSS (the
// ev-zoomin-, ev-zoomout- and ev-slide- keyframes in event-view.css, one set per
// number of photos), so this stays pure and the builder's thumbnails stay still.
// zoomin and zoomout: each photo glides in from the right as it fades up, then
// slowly zooms closer (or draws back) while it's on top. slide: as before.
const SHOW_SECONDS: Record<HeroMotion, number> = { zoomin: 6, zoomout: 6, slide: 5 };

function PhotoBox({ d, className, fx }: { d: EventViewData; className: string; fx?: PhotoRing | null }) {
  // A circle is always filled: a whole tall photo would sit small inside it.
  const fit = className === s.photoCircle ? "fill" : d.coverFit;
  const whole = fit === "whole";
  const all = d.cover ? [d.cover, ...d.moreCovers].slice(0, 5) : [];
  const n = all.length;
  const layer = (src: string) => (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- a local data: URL while drafting; stored photos when published */}
      {whole && <img src={src} alt="" aria-hidden="true" className={s.photoBlur} loading="lazy" decoding="async" />}
      {/* eslint-disable-next-line @next/next/no-img-element -- as above */}
      <img src={src} alt="" className={s.photoImg} loading="lazy" decoding="async" />
    </>
  );
  const vars = { "--cycle": `${n * SHOW_SECONDS[d.heroMotion]}s`, "--base": `ev-${d.heroMotion}base-${n}` } as CSSProperties;
  return (
    <div className={`${s.photo} ${className}`} data-fit={d.cover ? fit : undefined} data-empty={d.cover ? undefined : ""}
      data-show={n > 1 ? d.heroMotion : undefined} style={n > 1 ? vars : undefined}>
      {d.cover ? (
        <>
          {layer(all[0])}
          {n > 1 && [...all.slice(1), all[0]].map((src, i) => (
            <div key={i} className={s.slide} aria-hidden="true" style={{ "--slide": `ev-${d.heroMotion}-${n}-${i + 1}` } as CSSProperties}>
              {layer(src)}
            </div>
          ))}
        </>
      ) : (
        // In a round frame the initials stand side by side, as on a printed card ("S O").
        <span className={s.mono} aria-hidden="true">{monogram((d.scale === "community" ? d.title : d.stars?.names) || d.title || d.typeLabel).replace("·", className === s.photoCircle ? " " : "·")}</span>
      )}
      {fx && <RingFx ring={fx} inside />}
    </div>
  );
}

// A still photo in one of the back polaroids.
function Still({ src }: { src?: string }) {
  return (
    <div className={s.photo}>
      {/* eslint-disable-next-line @next/next/no-img-element -- as above */}
      {src && <img src={src} alt="" className={s.photoImg} loading="lazy" decoding="async" />}
    </div>
  );
}

// A moving decoration for the photo (catalog PHOTO_RINGS). Shapes with an
// outline (arch, heart, polaroid, oval, scattered) get a wrapper, so the halo,
// ripples and floating things can sit round them; the full-width shapes carry
// the floating things inside the photo itself (PhotoBox `fx`). A choice that
// doesn't suit the shape shows nothing: the shape is never changed for it.
const RING_COUNT: Record<PhotoRing, number> = { glow: 0, ripple: 3, balloons: 9, sparkle: 10, hearts: 10, confetti: 20, wreath_rose: 0, wreath_marigold: 0, wreath_holly: 0, wreath_forgetmenot: 0 };
const HEART_COLOURS = ["#ff4d6d", "#ff8fa3", "#e5383b", "#ffb3c1", "#d90429", "#ff758f"];
function RingFx({ ring, inside }: { ring: PhotoRing; inside?: boolean }) {
  const n = RING_COUNT[ring];
  return (
    <span className={s.ringFx} data-ring={ring} data-in={inside ? "" : undefined} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => {
        const style = {
          "--i": i,
          "--x": (i * 47) % 84 + 8,           // across, 8 to 91
          "--y": (i * 29) % 70 + 12,          // down, for the still version
          "--s": 0.8 + ((i * 13) % 7) / 10,   // size, 0.8 to 1.4
          "--t": (i * 0.83) % 6,              // how far into its loop it starts
          "--dur": 7 + (i % 4) * 1.6,
          "--c": ring === "hearts" ? HEART_COLOURS[i % HEART_COLOURS.length] : `var(--ev-c${(i % 6) + 1})`,
        } as CSSProperties;
        return <i key={i} style={style}>{ring === "sparkle" ? "✦" : null}</i>;
      })}
    </span>
  );
}

function activeRing(d: EventViewData): PhotoRing | null {
  const ring = photoRingOf(d.photoRing);
  return ring && ringFits(ring, d.photoStyle) ? ring : null;   // wreaths fit every border (all 71 painted ones checked)
}

function Ring({ d, children }: { d: EventViewData; children: ReactNode }) {
  const ring = activeRing(d);
  if (!ring || !RING_WRAPPED.includes(d.photoStyle)) return <>{children}</>;
  const wreath = wreathOf(ring);
  return (
    <div className={s.ring} data-ring={wreath ? "wreath" : ring} data-shape={d.photoStyle}>
      {!wreath && <RingFx ring={ring} />}
      {children}
      {/* eslint-disable-next-line @next/next/no-img-element -- our own art, already sized */}
      {wreath && <img src={wreath.art} alt="" className={s.wreath} loading="lazy" decoding="async" />}
    </div>
  );
}

function Photo({ d }: { d: EventViewData }) {
  return <Ring d={d}><PhotoShape d={d} /></Ring>;
}

function PhotoShape({ d }: { d: EventViewData }) {
  switch (d.photoStyle) {
    case "arch":
      return <PhotoBox d={d} className={s.photoArch} />;
    case "polaroid":
      // A still stack: the main photo on top, the next two behind it.
      return (
        <div className={s.polaroids}>
          <div className={s.polaroid}><Still src={d.moreCovers[1]} /></div>
          <div className={s.polaroid}><Still src={d.moreCovers[0]} /></div>
          <div className={s.polaroid}><PhotoBox d={{ ...d, moreCovers: [] }} className="" /></div>
        </div>
      );
    case "circle":
      // Round, in a fine double gold ring (0032).
      return <div className={s.circleWrap}><PhotoBox d={d} className={s.photoCircle} /></div>;
    case "oval":
      // An oval in a double gold ring (0020).
      return <div className={s.ovalWrap}><PhotoBox d={d} className={s.photoOval} /></div>;
    case "fade":
      return <PhotoBox d={d} className={s.photoFade} fx={activeRing(d)} />;
    case "curve":
      return <PhotoBox d={d} className={s.photoCurve} fx={activeRing(d)} />;
    case "scatter":
      // The main photo with up to two more tossed beside it, as still prints.
      return (
        <div className={s.scatter}>
          {d.moreCovers[1] && <div className={s.scatterPrint}><Still src={d.moreCovers[1]} /></div>}
          {d.moreCovers[0] && <div className={s.scatterPrint}><Still src={d.moreCovers[0]} /></div>}
          <div className={`${s.scatterPrint} ${s.scatterMain}`}><PhotoBox d={{ ...d, moreCovers: [] }} className="" /></div>
        </div>
      );
    case "heart":
      // A soft heart with a fine outline in the event's accent colour (0010).
      return <div className={s.heartWrap}><PhotoBox d={d} className={s.photoHeart} /></div>;
    default:
      return <PhotoBox d={d} className={s.photoHero} fx={activeRing(d)} />;
  }
}

// "Please reply by Sat 12 Dec", while that date is still ahead (reply-by, 1 Dec 2026).
function replyBy(d: EventViewData, now: number): { text: string; note: string | null } | null {
  return replyByLine(d.rsvpBy, utcToZoned(new Date(now).toISOString(), d.timezone).date, d.sensitive);
}

function ReplyByNote({ by }: { by: { text: string; note: string | null } | null }) {
  return by ? <p className={s.replyBy}>{by.text}{by.note && <span className={s.replyLate}>{by.note}</span>}</p> : null;
}

// The blessing at the very top. Marked as Nepali only when it is in that script.
function TopLine({ text }: { text: string }) {
  if (!text) return null;
  // Short lines (॥ ॐ ॥) are set larger so they don't look lost, long ones stay small and wrap evenly (owner, 20 Dec 2026).
  const n = Array.from(text.trim()).length;
  const size = n <= 6 ? "xs" : n <= 12 ? "s" : n <= 16 ? "m" : n <= 20 ? "l" : "xl";
  return <p className={s.topLine} data-size={size} lang={/[\u0900-\u097F]/.test(text) ? "ne" : undefined}>{text}</p>;
}

function Card({ d, now }: { d: EventViewData; now: number }) {
  const { main, second, secondLang } = words(d);
  const by = d.toggles.rsvp ? replyBy(d, now) : null;
  const stationery = isStationery(d.border);
  return (
    <div className={s.cardWrap}>
      <article className={s.card}>
        <BorderArt kind={d.border} />
        <div className={s.cardInner}>
        <TopLine text={d.topLine} />
        {(d.cover || !stationery || d.photoStyle === "circle") && <Photo d={d} />}
        <Kicker>{d.greeting?.kicker ?? (d.sensitive ? "In loving memory" : d.scale === "community" ? d.typeLabel : "You’re invited")}</Kicker>
        <Headline d={d} />
        <p className={s.body} data-part="message">
          {main.card_invite_body}
          <Second text={second?.card_invite_body} lang={secondLang} />
        </p>
        <Parents d={d} />
        <Details d={d} />
        <Family d={d} className={s.blessing} />
        <ReplyByNote by={by} />
        {d.toggles.rsvp && <span className={s.btn}>{d.sensitive ? "Let the family know" : "Reply"}</span>}
        </div>
      </article>
    </div>
  );
}

// The top of the page. A "hero" photo runs edge to edge ABOVE the border, so
// the border frames the words and never sits under the picture.
function Hero({ d, children, h = "h1", over }: { d: EventViewData; children?: ReactNode; h?: "h1" | "h2"; over?: string }) {
  const kicker = over ? over : d.greeting ? d.greeting.kicker : d.sensitive ? "In loving memory" : isStationery(d.border) && d.scale !== "community" ? "You’re invited" : d.typeLabel;
  // edge to edge above the border, except in a painted border, where the wide photo sits inside the frame
  const top = (d.photoStyle === "hero" || d.photoStyle === "fade" || d.photoStyle === "curve") && !isStationery(d.border);
  if (!d.cover && isStationery(d.border) && d.photoStyle !== "circle") {
    return (
      <header className={s.hero} data-photo="none">
        <div className={`${s.heroBody} ${s.heroBand}`}>
          <BorderArt kind={d.border} className={s.heroArt} />
          <TopLine text={d.topLine} />
          <Kicker>{kicker}</Kicker>
          <Headline d={d} as={h} />
          {children}
        </div>
      </header>
    );
  }
  return (
    <header className={s.hero} data-photo={d.photoStyle}>
      {top && <Photo d={d} />}
      <div className={`${s.heroBody} ${s.heroBand}`}>
        <BorderArt kind={d.border} className={s.heroArt} />
        <TopLine text={d.topLine} />
        {!top && <Photo d={d} />}
        <Kicker>{kicker}</Kicker>
        <Headline d={d} as={h} />
        {children}
      </div>
    </header>
  );
}

function Countdown({ d, now }: { d: EventViewData; now: number }) {
  const days = d.toggles.countdown && d.date ? daysUntil(d.date, d.timezone, now) : null;
  if (days === null || days < 0) return null;
  return (
    <span className={s.count}>
      {days === 0 ? <b>Today</b> : days === 1 ? <b>Tomorrow</b> : <><b>{days}</b> days to go</>}
    </span>
  );
}

function Page({ d, now, a, reply, photos, h, dayHref, builder }: { builder: boolean; d: EventViewData; now: number; a: boolean; reply?: ReactNode; photos?: ReactNode; h?: "h1" | "h2"; dayHref?: string }) {
  const { main, second, secondLang } = words(d);
  const story = main.landing_page_story.split(/\n\s*\n/).filter((x) => x.trim());
  return (
    <>
      <Hero d={d} h={h}>
        <Parents d={d} />
        <Details d={d} />
        <Countdown d={d} now={now} />
      </Hero>

      {/* Reply first: it is the invitation's main job (owner, 10 Dec 2026). */}
      {d.toggles.rsvp && (
        <section className={`${s.section} ${s.rsvp}`} id={a ? "reply" : undefined}>
          <Title icon="envelope">{d.sensitive ? "Will you attend?" : "Can you come?"}</Title>
          <ReplyByNote by={replyBy(d, now)} />
          {reply ?? (
            <div className={s.rsvpRow}>
              <span className={s.btn}>{d.sensitive ? "I’ll be there" : "Yes, we’ll come"}</span>
              <span className={`${s.btn} ${s.btnGhost}`}>Maybe</span>
              <span className={`${s.btn} ${s.btnGhost}`}>{d.sensitive ? "I can’t attend" : "Sorry, can’t come"}</span>
            </div>
          )}
        </section>
      )}

      {/* The host's special instructions come before the running order (owner, 24 Nov 2026). */}
      {main.guest_note_box && (
        <section className={`${s.section} ${s.sectionJoin}`} data-part="note">
          <p className={s.note}>
            <span className={s.noteIcon} aria-hidden="true">i</span>
            <span>
              {main.guest_note_box}
              <Second text={second?.guest_note_box} lang={secondLang} />
            </span>
          </p>
        </section>
      )}

      {(story.length > 0 || main.card_invite_body) && (
        <section className={`${s.section} ${s.story}`} data-part={story.length ? "story" : "message"}>
          {story.length ? story.map((para, i) => <p key={i}>{para}</p>) : <p>{main.card_invite_body}</p>}
          {second?.landing_page_story?.trim() && (
            <div className={s.storySecond} lang={secondLang}>
              {second.landing_page_story.split(/\n\s*\n/).filter((x) => x.trim()).map((para, i) => <p key={i}>{para}</p>)}
            </div>
          )}
        </section>
      )}

      <People d={d} />
      {d.toggles.schedule && d.functions.length > 0 && <RunningOrder d={d} now={now} a={a} noMenu={!!d.dayLink} />}
      {d.toggles.schedule && d.functions.length === 0 && <ComingSoon>The plan for the day will be published here soon. Please keep this link and check back.</ComingSoon>}
      {/* Only when the host switches it on (owner, 10 Dec 2026); the menu then lives on that page alone. */}
      {d.dayLink && (dayHref || builder) && (
        <section className={`${s.section} ${s.sectionJoin}`}>
          <p className={s.muted}>{dayHref ? <a className={s.seeMore} href={dayHref}>{dayLinkWords(d)}</a> : <span className={s.seeMore}>{dayLinkWords(d)}</span>}</p>
        </section>
      )}
      <WhenWhere d={d} a={a} />

      {d.toggles.photo_wall && photos && (
        <section className={s.section} id={a ? "photos" : undefined}>
          <Title icon="camera">{d.sensitive ? "Photos and memories" : "Photos"}</Title>
          {photos}
        </section>
      )}

      {/* Hidden until built (lib/catalog.ts, TOGGLES). */}
      {((d.toggles.gift_registry && isBuilt("gift_registry")) || (d.toggles.guestbook && isBuilt("guestbook"))) && (
        <section className={s.section}>
          <div className={s.extras}>
            {d.toggles.gift_registry && isBuilt("gift_registry") && !d.sensitive && (
              <div className={s.extra}><span className={s.icon} aria-hidden="true"><GiftIcon /></span>
                <span><span className={s.factMain}>Gifts</span><span className={s.factSub}>Details from the family will appear here.</span></span></div>
            )}
            {d.toggles.guestbook && isBuilt("guestbook") && (
              <div className={s.extra}><span className={s.icon} aria-hidden="true"><PenIcon /></span>
                <span>
                  <span className={s.factMain}>{d.sensitive ? "Book of condolence" : "Guestbook"}</span>
                  <span className={s.factSub}>{d.sensitive ? "Share a memory or a message for the family." : `Leave a message for ${d.stars?.names || "the family"}.`}</span>
                </span></div>
            )}
          </div>
        </section>
      )}

      <Footer d={d} />
    </>
  );
}

function People({ d }: { d: EventViewData }) {
  const fam = d.family.filter((f) => f.names.trim());
  if (!d.stars?.names.trim() && !fam.length) return null;
  const heading = headingAbove(d.stars?.relation ?? "");
  return (
    <section className={s.section}>
      <div className={s.people}>
        {d.stars?.names.trim() && (
          <div className={s.person} data-part="names">
            {heading && <span className={s.relation}>{heading}</span>}
            <span className={s.names}>{d.stars.names}</span>
          </div>
        )}
        <Family d={d} className="" />
      </div>
    </section>
  );
}

const PARKING_TEXT: Record<string, string> = {
  free: "Free car park", paid: "Paid parking", street: "Street parking nearby", none: "No parking at the venue",
};

function WhenWhere({ d, a = false }: { d: EventViewData; a?: boolean }) {
  if (d.greeting) return null;   // a greeting has no place to go to: the date is already on the card
  const url = d.toggles.map_directions ? directionsUrl(d) : null;
  return (
    <section className={s.section} id={a ? "where" : undefined}>
      <Title icon="pin">When and where</Title>
      <div className={`${s.facts} ${s.panel}`}>
        <div className={s.fact}>
          <span className={s.icon}><CalendarIcon /></span>
          <div>
            <div className={s.factMain}>{d.date ? formatDate(d.date) : "Date to follow"}</div>
            {d.startTime && <div className={s.factSub}>{[formatTime(d.startTime), formatTime(d.endTime)].filter(Boolean).join(" to ")}</div>}
          </div>
        </div>
        {(d.venueName || d.venueAddress) && (
          <div className={s.fact}>
            <span className={s.icon}><PinIcon /></span>
            <div>
              {d.venueName && <div className={s.factMain}>{d.venueName}</div>}
              {d.venueAddress && <div className={s.factSub}>{d.venueAddress}</div>}
            </div>
          </div>
        )}
        {d.parking !== "unknown" && (
          <div className={s.fact}>
            <span className={s.icon} aria-hidden="true">P</span>
            <div>
              <div className={s.factMain}>{PARKING_TEXT[d.parking]}</div>
              {d.parkingNote && <div className={s.factSub}>{d.parkingNote}</div>}
            </div>
          </div>
        )}
      </div>
      {url && (
        <div>
          <a className={`${s.btn} ${s.btnAccent}`} href={url} target="_blank" rel="noreferrer"><PinIcon /> Directions</a>
        </div>
      )}
    </section>
  );
}

// What happens when. A meal shows its menu underneath. On the day, the item
// on now and the one coming next are marked.
function dayLinkWords(d: EventViewData): string {
  const plan = d.toggles.schedule && d.functions.length > 0;
  const menu = plan && d.toggles.menu && d.functions.some((f) => f.meal && (f.menu ?? []).some((m) => m.dish.trim()));
  return menu ? "See the full programme and menu" : plan ? "See the full programme" : "See the page for the day";
}

function RunningOrder({ d, now, live = false, soon = false, a = false, noMenu = false }: { d: EventViewData; now: number; live?: boolean; soon?: boolean; a?: boolean; noMenu?: boolean }) {
  const ro = runningOrder(d.functions, d.date, now, d.timezone);
  const meals = d.toggles.menu ? ro.items.filter((f) => f.meal && (f.menu ?? []).some((m) => m.dish.trim())) : [];
  return (
    <section className={s.section} id={a ? "running-order" : undefined}>
      <Title icon="clock">{live || d.scale === "community" ? "Programme" : "Running order"}</Title>
      <ol className={s.timeline}>
        {ro.items.map((f, i) => {
          const state = live && !soon ? (i === ro.current ? "now" : i === ro.next ? "next" : i < ro.current ? "done" : undefined) : undefined;
          return (
            <li key={i} className={s.tItem} data-state={state} data-meal={f.meal ? "" : undefined}>
              <span className={s.tTime}>
                {formatTime(f.time) || "Time to follow"}
                {ro.multiDay && f.date && <span className={s.tDay}>{shortDate(f.date)}</span>}
              </span>
              <span className={s.tDot} aria-hidden="true">{f.meal && <ForkIcon />}</span>
              <span className={s.tBody}>
                {state === "now" && <span className={s.tTag}>On now</span>}
                {state === "next" && <span className={`${s.tTag} ${s.tTagNext}`}>Next</span>}
                <span className={s.tTitle}>{f.title || "To follow"}</span>
                {f.place && <span className={s.factSub}>{f.place}</span>}
                {live && f.note && <span className={s.tNote}>{f.note}</span>}
              </span>
            </li>
          );
        })}
      </ol>
      {!live && !noMenu && meals.length > 0 && (
        <details className={s.menuFold} id={a ? "menu" : undefined}>
          <summary><Icon name="bowlfood" className="" />See the menu</summary>
          {meals.map((f, i) => (
            <div key={i} className={s.menuFoldMeal}>
              {meals.length > 1 && <span className={s.factMain}>{f.title}</span>}
              <MenuCard items={f.menu ?? []} />
            </div>
          ))}
        </details>
      )}
    </section>
  );
}

// A menu card, like a printed one. Dishes under the same course are grouped.
function MenuCard({ items, id }: { items: MenuItem[]; id?: string }) {
  const dishes = items.filter((m) => m.dish.trim());
  const groups = courseGroups(dishes).map((g) => ({ course: g.course, dishes: g.at.map((i) => dishes[i].dish.trim()) }));
  return (
    <span className={s.menu} id={id}>
      <span className={s.menuHead}><Icon name="bowlfood" className="" />Menu</span>
      {groups.map((g, i) => (
        <span key={i} className={s.menuGroup}>
          {g.course && <span className={s.menuCourse}>{g.course}</span>}
          {g.dishes.map((dish, j) => <span key={j} className={s.menuDish}>{dish}</span>)}
        </span>
      ))}
    </span>
  );
}

// "Sat 13 Mar"
export function shortDate(date: string): string {
  const [dow, day, month] = formatDate(date, false).split(" ");
  return `${dow.slice(0, 3)} ${day} ${month.slice(0, 3)}`;
}

// On the day: four tabs, one part at a time (owner, 10 Dec 2026): Welcome
// (a small heading, not the whole invitation again), Programme, Menu and Live
// (the photo wheel, loves and comments). No replies. Guests see only the tabs
// with something in them; the builder's preview shows all, saying what to add.
function Live({ d, now, a, photos, thumb, h, soon, builder, tvHref, printHref, dayTab, wall }: { wall?: WallPreview; dayTab?: DayTab["id"]; d: EventViewData; now: number; a: boolean; photos?: ReactNode; thumb: boolean; h?: "h1" | "h2"; soon: boolean; builder: boolean; tvHref?: string; printHref?: string }) {
  const { secondLang } = words(d);
  const photos5 = dayPhotos(d);
  const own = !!d.day?.photos?.length;
  const heading = d.day?.heading?.trim();
  const hello = (d.day?.words?.trim() || (d.sensitive ? DAY_WORDS_MEMORIAL : DAY_WORDS[0][1])).split(/\n+/).filter((x) => x.trim());
  const note = d.day?.note?.trim();
  const H = h ?? "h1";
  const order = d.toggles.schedule && d.functions.length > 0;
  const meals = d.toggles.menu && order ? d.functions.filter((f) => f.meal && (f.menu ?? []).some((m) => m.dish.trim())) : [];

  const welcome = (
    <>
      {soon && <ComingSoon>This page is still being prepared, so please check back. It goes live on the day.</ComingSoon>}
      <section className={`${s.section} ${s.story}`}>
        {/* The main photo alone here: the others have their own places below. */}
        <div className={s.dayHead}><Photo d={{ ...d, cover: photos5[0] ?? null, coverFit: own ? "fill" : d.coverFit, moreCovers: [], photoStyle: d.photoStyle === "polaroid" || d.photoStyle === "scatter" ? "arch" : d.photoStyle }} /></div>
        <H className={s.welcome}>
          {heading || (d.sensitive ? "Thank you for joining us" : <><small>Welcome to</small>{d.title.trim() || "our day"}</>)}
        </H>
        {hello.map((para, i) => <p key={i}>{para}</p>)}
        {secondLang && d.day?.second?.trim() && (
          <div className={s.storySecond} lang={secondLang}>
            {d.day.second.split(/\n+/).filter((x) => x.trim()).map((para, i) => <p key={i}>{para}</p>)}
          </div>
        )}
        {photos5.length > 1 ? (
          <div className={s.family}>{photos5.slice(1).map((src, i) => <Still key={i} src={src} />)}</div>
        ) : builder && <p className={s.muted}>Family and venue photos go here. Add up to four under Welcome.</p>}
      </section>
      {note && (
        <section className={s.section}>
          <p className={s.note}>
            <span className={s.noteIcon} aria-hidden="true">i</span>
            <span>{note}</span>
          </p>
        </section>
      )}
      <People d={d} />
      <WhenWhere d={d} a={a} />
    </>
  );

  // The programme and menu on paper (the builder shows where the link will be).
  const print = printHref
    ? <p className={s.printLine}><a className={s.seeMore} href={printHref}>Print or save as PDF</a></p>
    : builder ? <p className={s.printLine}><span className={s.seeMore}>Print or save as PDF</span></p> : null;

  const tabs: DayTab[] = [{ id: "welcome", label: "Welcome", panel: welcome }];
  if (d.toggles.schedule) tabs.push({ id: "programme", label: "Programme", panel: order
    ? <><RunningOrder d={d} now={now} live soon={soon} a={a} />{print}</>
    : <ComingSoon>{builder ? "Add what happens when under Programme." : "Today’s plan will appear here shortly. Please check back."}</ComingSoon> });
  if (d.toggles.schedule && d.toggles.menu && (meals.length > 0 || builder)) tabs.push({ id: "menu", label: "Menu", panel: meals.length ? (
    <section className={s.section} id={a ? "menu" : undefined}>
      {meals.map((f, i) => (
        <div key={i} className={s.menuFoldMeal}>
          {meals.length > 1 && <span className={s.factMain}>{f.title}</span>}
          <MenuCard items={f.menu ?? []} />
        </div>
      ))}
      {print}
    </section>
  ) : <ComingSoon>No dishes yet. Choose a meal under Menu.</ComingSoon> });
  if (d.toggles.photo_wall) tabs.push({ id: "live", label: "Live", panel: (
    <section className={s.section} id={a ? "photos" : undefined}>
      <Title icon="camera">{d.sensitive ? "Photos and memories" : "Photos from today"}</Title>
      {photos ?? (soon ? <p className={s.muted}>Photos open here on the day.</p> : (
        <>
          {thumb ? <Fan d={d} /> : <PreviewWheel d={d} wall={wall} />}
          <span className={`${s.btn} ${s.btnAccent} ${s.btnBig}`}>{d.sensitive ? "Share a photo or memory" : "Add your photos"}</span>
          <p className={s.muted}>Preview: guests’ photos turn on this wheel, with their loves and comments.{(wall?.all.length ?? 0) < 4 ? " Drawn pictures stand in until there are a few real ones." : ""}</p>
        </>
      ))}
      {tvHref && !soon && <p className={s.muted}><a className={s.seeMore} href={tvHref} target="_blank" rel="noreferrer">Show on a TV</a></p>}
    </section>
  ) });

  return (
    <>
      <div className={s.banner} id={a ? "welcome" : undefined}>{soon ? "The page for the day" : d.sensitive ? "Today" : "Happening today"}</div>
      <DayTabs tabs={tabs} links={a} show={dayTab} />
      <Footer d={d} />
    </>
  );
}

// Afterwards (owner, 10 Dec 2026): the host's photo and thank-you, signed;
// then the 12 best photos and the comments. No TV, nothing to print.
function After({ d, a, photos, thumb, h, builder, wall }: { d: EventViewData; a: boolean; photos?: ReactNode; thumb: boolean; h?: "h1" | "h2"; builder: boolean; wall?: WallPreview }) {
  const { main, second, secondLang } = words(d);
  const heading = d.sensitive ? "Photos and memories" : "Our best moments";
  return (
    <>
      <Hero d={d} h={h} over="With thanks">
        <p data-part="thanks" className={s.body}>
          {main.post_event_thank_you}
          <Second text={second?.post_event_thank_you} lang={secondLang} />
        </p>
        <p className={s.where}>{[d.date && formatDate(d.date), d.venueName].filter(Boolean).join(" · ")}</p>
      </Hero>
      {/* Words, photos, signature, comments: the order the host builds them in. */}
      {d.toggles.photo_wall ? (
        <section className={s.section} id={a ? "photos" : undefined} data-after="photos">
          <Title icon="images">{heading}</Title>
          {photos ?? (thumb ? <><Fan d={d} /><Signature d={d} /></> : (
            <>
              <div className={s.bestGrid} aria-hidden="true">
                {wall?.best.length ? wall.best.map((p, i) => (
                  <span key={i} className={s.bestSample}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- the host's own wall */}
                    <img src={p.url} alt="" />
                    <span>♡{p.loves ? ` ${p.loves}` : ""}</span>
                  </span>
                )) : Array.from({ length: 12 }, (_, i) => <span key={i} className={s.bestBlank}>{builder && <span>♡</span>}</span>)}
              </div>
              <p className={s.muted}>The 12 best photos from the day go here: the most loved, or the ones you choose. Guests tap ♡ to love one.</p>
              <Signature d={d} />
              {builder && <div data-after="comments"><CheerPreview sensitive={d.sensitive} /></div>}
            </>
          ))}
        </section>
      ) : <section className={s.section}><Signature d={d} /></section>}
      {d.toggles.guestbook && isBuilt("guestbook") && (
        <section className={s.section}>
          <p className={s.muted}>{d.sensitive ? "Messages for the family" : "Messages from guests"} will appear here.</p>
        </section>
      )}
      {/* The signature box already says who it is from. */}
      <Footer d={{ ...d, credit: null }} />
    </>
  );
}

// "With love and thanks": the names, the family, and who hosted it, or the
// host's own words (After the day page). A memorial is signed by the family,
// never with the name of the person remembered.
export function Signature({ d }: { d: EventViewData }) {
  const { top, from, family, host } = signParts(d);
  if (!from && !family.length && !host) return null;
  return (
    <div data-after="sign">
      <div className={s.sign}>
        <span className={s.relation}>{top}</span>
        {from && <strong className={s.signName}>{from}</strong>}
        {family.map((f, i) => <span key={i} className={s.names}>{f}</span>)}
        {host && <span className={s.signBy}>{host.label} {host.name}</span>}
      </div>
    </div>
  );
}
// Shown where a part of the page isn't ready yet, so guests know to come back to the same link.
function ComingSoon({ children }: { children: ReactNode }) {
  return (
    <section className={`${s.section} ${s.sectionJoin}`}>
      <p className={s.muted}>{children}</p>
    </section>
  );
}

function Footer({ d }: { d: EventViewData }) {
  const o = d.organiser;
  const details = o ? [o.typeLabel, o.charityNumber && `Charity ${o.charityNumber}`,
    o.forProfit === null ? "" : o.forProfit ? "Run for profit" : "Not for profit", o.contact].filter(Boolean).join(" · ") : "";
  return (
    <footer className={s.footer}>
      <span className={s.credit}>
        {d.credit && <span data-part="credit">{d.credit.label} <strong>{d.credit.name}</strong></span>}
        {details && <span className={s.creditMore}>{d.credit?.name === o?.name ? details : `${o?.name} · ${details}`}</span>}
      </span>
      {!d.hideBranding && <span className={s.made}>Made with in<b>2</b>min<b>2</b></span>}
    </footer>
  );
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15" rx="2.5" fill="none" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </svg>
  );
}

function ForkIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 3v8M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 11v10M17 21V3c-2.2 1.2-3.5 3.8-3.5 7.5V13H17" />
    </svg>
  );
}

function GiftIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.5" y="8.5" width="17" height="4" rx="1" /><path d="M5 12.5V20h14v-7.5M12 8.5V20M12 8.5S10.5 4 8 4.5 7 8.5 12 8.5zM12 8.5s1.5-4.5 4-4 1 4-4 4z" />
    </svg>
  );
}

function PenIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4zM13.5 6.5l4 4" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" fill="none" />
      <circle cx="12" cy="9.5" r="2.5" fill="none" />
    </svg>
  );
}
