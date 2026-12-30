"use client";

// The envelope guests tap to open the invitation (owner, 19 Nov 2026).
//
// First they see its FRONT, like real post (both shapes, 13 Dec 2026): who
// it's from (top left, like a return address), a stamp and postmark with the
// date, what it is ("Wedding invitation", "… · With thanks"), and who it's to: the
// guest's own name from their personal link, or the host's line for a shared
// or open invitation ("Our family and friends", "Teams, stalls and sponsors").
// The event's title sits above it, so it's plain who and what it's about.
// A hand shows where to tap, but a tap anywhere opens it (people act before
// they read). Then it turns over, the wax seal with the initials breaks, the
// flap lifts, the card slides out, and the music (if any) fades in: phones
// only allow sound after a tap, so this tap is also what starts the music.
//
// Shown once per visit: if the guest comes back in the same tab, the page
// opens straight away (page.tsx hides the envelope before it appears) and the
// music waits for the music button. Phones set to reduce motion get a simple
// fade. Without JavaScript the page shows as normal.

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Icon, type IconName } from "@/components/icons";
import { TapHand } from "@/components/tap-hand";
import { backdropImage, backdropOf, envelopeSceneOf, type EnvelopeEffect, envelopeColourOf, envelopeDecoOf, envelopeSealOf, envelopeShapeOf, washCss, washOf } from "@/lib/catalog";
import { envelopeFrom, envelopeLabel, envelopeTo, formatDate, openedKey, type EnvelopeStage, type EventViewData } from "@/lib/event-view";
import EventView, { eventVars } from "./event-view";
import { eventFontVariables } from "./fonts";
import { useMusic } from "./music";
import "./opening.css";
import { lockScroll } from "@/lib/scroll-lock";

// Read once per page, so marking it opened mid-animation doesn't cut it short.
const seenCache = new Map<string, boolean>();
function seen(id: string): boolean {
  if (!seenCache.has(id)) {
    let v = false;
    try { v = !!sessionStorage.getItem(openedKey(id)); } catch { /* private mode */ }
    seenCache.set(id, v);
  }
  return seenCache.get(id)!;
}
const noop = () => () => {};

// "Meenu & Jose" → "M & J"; "Sita" → "S"; otherwise the title's first letter.
export function initials(d: EventViewData, title: string): string {
  const names = (d.stars?.names || d.organiser?.name || "").split(/\s*(?:&|\band\b|,|\+)\s*/i).map((s) => s.trim()).filter(Boolean);
  const first = (s: string) => Array.from(s.replace(/^[^\p{L}\p{N}]+/u, ""))[0]?.toUpperCase() ?? "";
  if (names.length >= 2) return `${first(names[0])} & ${first(names[1])}`;
  return first(names[0] ?? "") || first(title) || "♥";
}

// The picture on the stamp.
const STAMP: Record<string, IconName> = {
  birthday: "cake", wedding: "rings", engagement: "rings", anniversary: "rings", christmas: "tree", "new-year": "star",
  memorial: "flower", pasni: "bowl", lhosar: "sun", party: "balloon", ceremony: "flower", bratabandha: "flower",
  reunion: "flag", corporate: "briefcase", sport: "trophy",
};
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

type Props = {
  data: EventViewData;
  title: string;
  to?: string | null;        // the guest's name, from their personal link
  id: string;                // "type/slug": remembers it was opened this visit
  preview?: () => void;      // the builder's "See the envelope": always shows, then calls this
  // The website (owner, 23 Nov 2026): plays inside a phone picture. Opens by
  // itself after autoOpen ms, with no music, no page lock, nothing remembered,
  // then calls onDone.
  embedded?: boolean;
  autoOpen?: number;
  onDone?: () => void;
  fx?: EnvelopeEffect[];     // the studio: try other effects than the scene's own
  stage?: EnvelopeStage;     // which of the three it is: invitation, on the day, thank you
};

// What bursts out of the seal as it breaks away (catalog ENVELOPE_EFFECTS). All of it is worked out
// from the piece's number, never at random, so the page the server draws is the page the phone draws.
const rnd = (i: number, k: number) => ((i * 9301 + k * 49297 + 12345) % 233280) / 233280;
const px = (n: number) => `${n.toFixed(1)}cqw`;

// Gold and white sparks, thrown out in every direction (angle, distance, size, delay).
const SPARKS = Array.from({ length: 44 }, (_, i) => {
  const a = (i / 44) * Math.PI * 2 + (i % 3) * 0.19;
  const r = 20 + ((i * 37) % 44);
  return { "--sx": px(Math.cos(a) * r), "--sy": px(Math.sin(a) * r * 1.1), "--ss": `${(3 + (i * 5) % 6) / 4}`, "--sd": `${((i * 29) % 12) / 100}s` } as React.CSSProperties;
});
// A few lights that drift up from the glow.
const MOTES = Array.from({ length: 16 }, (_, i) => {
  const a = rnd(i, 1) * Math.PI * 2, r = 12 + rnd(i, 2) * 40;
  return { "--mx": px(Math.cos(a) * r), "--my": px(Math.sin(a) * r * 0.9 - 6 - rnd(i, 3) * 16), "--md": `${(0.1 + rnd(i, 4) * 0.7).toFixed(2)}s`, "--ms": `${(0.5 + rnd(i, 5) * 0.9).toFixed(2)}` } as React.CSSProperties;
});
const RAYS = Array.from({ length: 14 }, (_, i) => ({ "--rr": `${(i * 360) / 14 + (i % 2) * 5}deg`, "--rl": `${(46 + rnd(i, 7) * 34).toFixed(0)}cqw` } as React.CSSProperties));
// Petals and confetti: thrown up and out in a loose fan (bx, by), then falling and turning (dx, dy).
function pieces(n: number, kind: "petals" | "confetti", colours: string[]) {
  return Array.from({ length: n }, (_, i) => {
    // spread by the golden angle with a little wobble, so it never looks arranged
    const a = -Math.PI / 2 + (((i * 0.61803398875) % 1) - 0.5) * Math.PI * 1.45 + (rnd(i, 1) - 0.5) * 0.5;
    const R = (kind === "petals" ? 18 : 14) + rnd(i, 2) * (kind === "petals" ? 44 : 34);
    const bx = Math.cos(a) * R, by = Math.sin(a) * R * (0.7 + rnd(i, 8) * 0.5) - 4;
    const dx = bx * (1.05 + rnd(i, 3) * 0.45) + (rnd(i, 4) - 0.5) * 22, dy = Math.abs(by) * 0.2 + 46 + rnd(i, 5) * 70;
    return {
      "--bx": px(bx), "--by": px(by), "--dx": px(dx), "--dy": px(dy),
      "--ps": `${(kind === "petals" ? 4.6 + rnd(i, 6) * 3.4 : 1.5 + rnd(i, 6) * 1.1).toFixed(2)}cqw`,
      "--pr": `${Math.round(240 + rnd(i, 9) * 420) * (i % 2 ? 1 : -1)}deg`, "--pd": `${(2.0 + rnd(i, 10) * 0.45).toFixed(2)}s`, "--pl": `${(rnd(i, 11) * 0.22).toFixed(2)}s`,
      "--sw": `${(2.5 + rnd(i, 12) * 4.5).toFixed(1)}cqw`, "--pc": colours[Math.floor(rnd(i, 13) * colours.length)],
    } as React.CSSProperties;
  });
}
const PETAL_COLOURS = ["#FFD9DF", "#F4A3B5", "#E0617F", "#C23B5E", "#F8C1CB", "#9E2748"];
const CONFETTI_COLOURS = ["#F3C969", "#E8607A", "#FFFFFF", "#5BB4E5", "#7ACB8A", "#B58AE0"];

function Burst({ fx, colours }: { fx: EnvelopeEffect[]; colours?: { petals?: string[]; confetti?: string[] } }) {
  const petals = fx.includes("petals") ? pieces(30, "petals", colours?.petals?.length ? colours.petals : PETAL_COLOURS) : [];
  const confetti = fx.includes("confetti") ? pieces(36, "confetti", colours?.confetti?.length ? colours.confetti : CONFETTI_COLOURS) : [];
  return (
    <>
      {fx.includes("glow") && (
        <span className="op-glow">
          <span className="op-rays">{RAYS.map((k, i) => <i key={i} style={k} />)}</span>
          <span className="op-motes">{MOTES.map((k, i) => <i key={i} style={k} />)}</span>
        </span>
      )}
      {petals.length > 0 && <span className="op-petals">{petals.map((k, i) => <i key={i} style={k}><u><b /></u></i>)}</span>}
      {confetti.length > 0 && <span className="op-confetti">{confetti.map((k, i) => <i key={i} style={k} data-round={i % 3 === 0 ? "" : undefined}><u><b /></u></i>)}</span>}
      {fx.includes("sparkle") && <span className="op-sparks">{SPARKS.map((k, i) => <i key={i} style={k} />)}</span>}
    </>
  );
}

// The envelope's colours: a rich colour with gold writing, a gold seal and a gold
// lining (catalog ENVELOPE_COLOURS; Royal red unless the host chose another),
// whatever the page's colours (owner, 23 Nov 2026). Memorials keep their own
// calm colours unless the family picks one.
function envelopeColours(data: EventViewData) {
  const p = data.palette;
  const env = envelopeColourOf(data.envColour);
  const calm = data.sensitive && !data.envColour;
  return {
    env,
    metal: !!env.metal && !calm,
    vars: {
      "--op-env": calm ? p.main : env.paper,
      "--op-env-ink": calm ? p.onMain : env.ink,
      "--op-wax": calm ? (p.dark ? p.bg : p.accent) : env.wax,
      "--op-wax-text": calm ? (p.dark ? p.main : p.onAccent) : env.waxText,
    },
  };
}

const isPortrait = (data: EventViewData) => !data.sensitive && envelopeShapeOf(data.envShape) === "portrait";

// The front, as it arrives.
function Front({ data, title, guest, stage }: { data: EventViewData; title: string; guest: string | null; stage: EnvelopeStage }) {
  const toLine = envelopeTo(data, guest);
  const fromLine = envelopeFrom(data);
  const seal = initials(data, title);
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(data.date);
  const postmark = m ? [`${Number(m[3])} ${MONTHS[Number(m[2]) - 1]}`, m[1]] : null;
  // Whose it is, unless the From line has already said so.
  const names = data.stars?.names.trim() || title;
  const named = names.toLowerCase() !== fromLine.toLowerCase();
  return (
    <span className="op-front" data-named={named ? "" : undefined}>
      {fromLine && <span className="op-from"><small>From</small><span>{fromLine}</span></span>}
      {/* The stamp: the initials (owner, 23 Nov 2026: "S&V in the middle"), or a picture for a memorial. */}
      <span className="op-stamp"><span className="op-stamp-art">
        {data.sensitive || seal === "♥" ? <Icon name={STAMP[data.typeKey] ?? "heart"} className="" /> : <span className="op-stamp-ini" data-one={seal.length === 1 ? "" : undefined}>{seal.replace(/\s+/g, "")}</span>}
      </span></span>
      <span className="op-corner op-corner-l" />
      <span className="op-corner op-corner-r" />
      {postmark && <span className="op-postmark"><span>{postmark[0]}</span><span>{postmark[1]}</span></span>}
      <span className="op-waves" />
      <span className="op-label">
        <span className="op-label-kind" data-long={envelopeLabel(data, stage).length > 22 ? "" : undefined}>{envelopeLabel(data, stage)}</span>
        {named && <span className="op-label-names">{names}</span>}
      </span>
      <span className="op-address" data-long={Array.from(toLine).length > 24 ? "" : undefined}>
        <small>To</small>
        <span>{toLine}</span>
      </span>
    </span>
  );
}

// A small picture of the closed envelope, exactly as it arrives, for the builder's Share screens.
export function EnvelopeThumb({ data, title, stage = "page", to = null, big }: { data: EventViewData; title: string; stage?: EnvelopeStage; to?: string | null; big?: boolean }) {
  const portrait = isPortrait(data);
  const { vars, metal } = envelopeColours(data);
  const full = portrait ? 300 : 340;          // drawn at about a phone's size, then shrunk
  const width = big ? (portrait ? 200 : 282) : portrait ? 78 : 112;
  const ratio = portrait ? 5 / 7 : 1.42;
  return (
    <span className={`op op-thumb ${eventFontVariables}`} aria-hidden="true" data-shape={portrait ? "portrait" : undefined} data-metal={metal ? "" : undefined}
      style={{ ...eventVars(data.palette, data.textStyle, data.wash), ...vars, width, height: width / ratio } as CSSProperties}>
      <span style={{ display: "block", width: full, transform: `scale(${width / full})`, transformOrigin: "0 0" }}>
        <span className={`op-env${portrait ? " op-penv" : ""}`}><Front data={data} title={title} guest={to} stage={stage} /></span>
      </span>
    </span>
  );
}

export function Opening({ data, title, to, id, preview, embedded = false, autoOpen, onDone, fx: fxChoice, stage = "page" }: Props) {
  const already = useSyncExternalStore(noop, () => !preview && !embedded && seen(id), () => false);
  // How it's closed: the gold wax seal, or a ribbon or bow that untie (Heirloom stage 2). Not for memorials.
  // Its shape: the tall portrait envelope (flagship designs, 6 Dec 2026) always has the wax
  // seal with a sprig, and the real card rises out of it. Not for memorials.
  const portrait = isPortrait(data);
  const scene = portrait ? envelopeSceneOf(data.border, data.typeKey, data.palette.key) : undefined;
  const fx: EnvelopeEffect[] = fxChoice ?? scene?.fx ?? ["sparkle"];
  const tie = data.sensitive || portrait ? null : envelopeSealOf(data.envSeal);
  const [now] = useState(() => Date.now());
  const [phase, setPhase] = useState<"closed" | "opening" | "gone">("closed");
  const music = useMusic(data.music);
  const showEnvelope = (data.envelope || !!preview) && !already && phase !== "gone";
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!showEnvelope || embedded) return;
    const unlock = lockScroll();
    button.current?.focus({ preventScroll: true });
    return unlock;
  }, [showEnvelope, embedded]);

  function open() {
    if (phase !== "closed") return;
    if (data.music && !embedded) music.start(); // inside the tap, so phones allow it
    setPhase("opening");
    const quick = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // A ribbon or bow takes half a second longer: it has to be untied first.
    window.setTimeout(() => {
      if (embedded) { setPhase("gone"); onDone?.(); return; }
      if (!preview) { try { sessionStorage.setItem(openedKey(id), "1"); } catch { /* fine */ } }
      setPhase(preview ? "closed" : "gone");
      preview?.();
    }, quick ? 450 : portrait ? 3250 : tie ? 3300 : 2800);
  }

  // The website's phone opens by itself (embedded).
  const openRef = useRef(open);
  useEffect(() => { openRef.current = open; });
  useEffect(() => {
    if (!embedded || autoOpen === undefined) return;
    const t = window.setTimeout(() => openRef.current(), autoOpen);
    return () => window.clearTimeout(t);
  }, [embedded, autoOpen]);

  const p = data.palette;
  const bd = backdropOf(data.backdrop);
  const { env, metal, vars: colours } = envelopeColours(data);
  const decoChoice = envelopeDecoOf(data.envDeco);
  // Painted backgrounds that already have a frame or a trellis keep it; plain glows get ours.
  const ownArt = !!bd && (!!bd.frame || bd.group === "traditional" || bd.group === "yours" && !!bd.file && /frame/.test(bd.key));
  const deco = scene ? undefined : decoChoice === "plain" ? undefined : decoChoice === "full" ? "on" : ownArt ? undefined : data.sensitive ? "calm" : "on";
  // Plain screens take the envelope colour's own screen and filigree; painted backgrounds and memorials keep theirs.
  const own = deco === "on" && !(data.sensitive && !data.envColour);
  const vars = {
    ...eventVars(p, data.textStyle, data.wash),
    ...(own ? { "--op-deco": env.deco } : {}),
    "--op-sky": own ? `radial-gradient(ellipse 85% 55% at 50% 48%, color-mix(in srgb, ${env.sky} 72%, white), ${env.sky} 62%, color-mix(in srgb, ${env.sky} 84%, black))` : bd ? backdropImage(bd) : washCss(p, washOf(data.wash)) ?? (p.gradient ? `radial-gradient(ellipse 90% 70% at 50% 42%, ${p.soft}d9, ${p.bg}f2), ${p.gradient}` : `radial-gradient(ellipse 90% 70% at 50% 42%, ${p.soft}, ${p.bg})`),
    ...(scene ? { "--op-scene": `url(${scene.file})`, "--op-scene-wide": `url(${scene.wide ?? scene.file})` } : {}),
    "--op-text": scene ? (scene.dark ? "#FFFFFF" : "#2A1A12") : own ? (env.dark ? "#FFFFFF" : "#2A1A12") : bd ? (bd.dark ? "#FFFFFF" : p.ink) : p.ink,
    ...colours,
  } as CSSProperties;
  const guest = to?.trim() || null;
  const fromLine = envelopeFrom(data);
  const seal = initials(data, title);
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(data.date);
  const kicker = stage === "live" ? "Order of the day" : stage === "after" ? "With thanks" : null;
  const what = envelopeLabel(data, stage);
  // Afterwards "… are getting married" would read oddly, so the later two say just the names.
  const heading = kicker ? data.stars?.names.trim() || title : title;

  const envelope = showEnvelope ? (
    <div className={`op ${eventFontVariables}`} data-op={preview ? "preview" : id} data-phase={phase} data-seal={tie ?? undefined} data-shape={portrait ? "portrait" : undefined} data-scene={scene ? "" : undefined} data-metal={metal ? "" : undefined} data-embedded={embedded ? "" : undefined} style={vars}
      role={embedded ? undefined : "dialog"} aria-modal={embedded ? undefined : true} aria-label={embedded ? undefined : what}>
      <div className="op-sky" aria-hidden="true" data-deco={deco} data-pat={own ? env.pattern : "a"}>
        {!data.sensitive && <span className="op-glints" />}
        {deco && <span className="op-frame"><i /><i /><i /><i /><b /><b /><em /><em /></span>}
      </div>
      {/* The whole screen is the button: a tap anywhere opens it. */}
      <button ref={button} type="button" className="op-tap" onClick={open}
        aria-label={`Open the ${what.toLowerCase()}${guest ? ` for ${guest}` : ""}${fromLine ? ` from ${fromLine}` : ""}${data.music ? ", with music" : ""}`}>
        <span className="op-head" aria-hidden="true">
          <span className="op-kicker">{kicker ?? data.greeting?.kicker ?? (data.sensitive ? "Please open" : "You’re invited")}</span>
          <span className="op-title" data-long={Array.from(heading).length > 34 ? "" : undefined}>{heading}</span>
        </span>
        {portrait ? (
        <span className="op-env op-penv" aria-hidden="true">
          {/* The front is seen first; it turns over to the flap and seal. */}
          <Front data={data} title={title} guest={guest} stage={stage} />
          <span className="op-pstage">
            {/* The card, tucked in the pocket until it rises out: the real invitation, or a plain one for the later two */}
            <span className="op-pslot"><span className="op-pcard">
              {kicker ? (
                <span className="op-pplain">
                  <span className="op-card-kicker">{kicker}</span>
                  <span className="op-card-title">{heading}</span>
                  {m && <span className="op-card-date">{formatDate(data.date)}</span>}
                </span>
              ) : <EventView data={{ ...data, motion: false }} view="card" now={now} />}
            </span></span>
            <span className="op-pbody" />
            <span className="op-flap op-pflap">
              <span className="op-flap-out op-pflap-out">
                <span className="op-pwords">
                  <span className="op-ptitle" data-long={Array.from(heading).length > 26 ? "" : undefined}>{heading}</span>
                  {m && <span className="op-pdate">{formatDate(data.date)}</span>}
                </span>
              </span>
              <span className="op-flap-in" />
            </span>
            {/* What makes it precious before it opens (owner, 6 Dec 2026): a gilt double frame with
                corner flourishes, a satin ribbon round it with tails under the seal, a slow sheen. */}
            <span className="op-pgild"><i /><i /><i /><i /></span>
            <span className="op-pribbon"><span className="op-pband" /><span className="op-ptail" /><span className="op-ptail" data-r="" /></span>
            <span className="op-psheen" />
            {scene?.sprig && <span className="op-psprig" style={{ backgroundImage: `url(${scene.sprig})` }} />}
            {/* A surprise as the seal breaks away (owner, 6 Dec 2026): sparks, a glow, petals or confetti, whichever the design has */}
            <Burst fx={fx} colours={scene?.fxColours} />
            <span className="op-seal op-pseal"><span data-two={seal.length > 2 ? "" : undefined}>{seal}</span></span>
          </span>
          <span className="op-hand">
            <span className="op-ripple" />
            <TapHand />
          </span>
        </span>
        ) : (
        <span className="op-env" aria-hidden="true">
          {/* The back: what opens */}
          <span className="op-backside">
            <span className="op-back" />
            <span className="op-card">
              <span className="op-card-kicker">{kicker ?? data.greeting?.kicker ?? (data.sensitive ? "Please join us" : "You’re invited")}</span>
              <span className="op-card-title">{heading}</span>
              {data.date && <span className="op-card-date">{formatDate(data.date)}</span>}
            </span>
            <span className="op-pocket op-pocket-l" />
            <span className="op-pocket op-pocket-r" />
            <span className="op-pocket op-pocket-b" />
            <span className="op-flap"><span className="op-flap-out" /><span className="op-flap-in" /></span>
            {tie ? (
              // Over the flap, drawn from the owner's stamp designs: the band, then the picture
              // (and the initials pressed into the ribbon's wax seal; the bow's crown needs none).
              <span className={`op-tie op-tie-${tie}`}>
                <span className="op-band" />
                <span className="op-art">
                  {(tie === "ribbon" || tie === "rosette") && seal !== "♥" && <span className="op-tie-ini" data-two={seal.length > 2 ? "" : undefined}>{seal}</span>}
                </span>
              </span>
            ) : (
              <span className="op-seal"><span data-two={seal.length > 2 ? "" : undefined}>{seal}</span></span>
            )}
          </span>
          {/* The front: what's seen first */}
          <Front data={data} title={title} guest={guest} stage={stage} />
          <span className="op-hand">
            <span className="op-ripple" />
            <TapHand />
          </span>
        </span>
        )}
        <span className="op-hint" aria-hidden="true">
          {data.greeting?.tap ?? "Tap anywhere to open"}{data.music ? <span className="op-hint-music"> · with music ♪</span> : null}
        </span>
      </button>
    </div>
  ) : null;

  return (
    <>
      {preview ? (envelope && typeof document !== "undefined" ? createPortal(envelope, document.body) : null) : envelope}
      {!preview && !embedded && data.music && !showEnvelope && (
        <MusicButton state={music.state} onTap={music.toggle} colour={p.main} textColour={p.onMain} />
      )}
    </>
  );
}

// Bottom left: on/off. Before the first tap it says "Play music" in words.
function MusicButton({ state, onTap, colour, textColour }: { state: ReturnType<typeof useMusic>["state"]; onTap: () => void; colour: string; textColour: string }) {
  const playing = state === "on" || state === "loading";
  const wide = state === "off" || state === "failed";
  return (
    <button type="button" className="op-music" data-wide={wide ? "" : undefined} data-state={state} onClick={onTap}
      style={{ background: colour, color: textColour }}
      aria-label={playing ? "Turn the music off" : state === "failed" ? "The music couldn't play. Try again" : "Play the music"} aria-pressed={playing}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 17.5V6l10-2v11.5" /><circle cx="6.5" cy="17.5" r="2.5" /><circle cx="16.5" cy="15.5" r="2.5" />
        {!playing && <path d="M3.5 3.5l17 17" />}
      </svg>
      {wide && <span>{state === "failed" ? "Music didn't load" : "Play music"}</span>}
    </button>
  );
}
