"use client";

// The look: swipe through complete looks, or fine-tune one part at a time
// (photos, colours, border, letters, and the rest), each shown on the
// host's own card. Suggestions for this kind of event come first.

import { useEffect, useRef, useState, type CSSProperties } from "react";
import EventView from "@/components/event/event-view";
import { useMusic, useStopOnLeave } from "@/components/event/music";
import { Opening } from "@/components/event/opening";
import { Icon, type IconName } from "@/components/icons";
import {
  BACKDROP_GROUPS, BACKDROPS, backdropOf, BORDERS, COVER_FITS, EFFECTS, HERO_MOTIONS, MAX_SHOWCASE, PALETTE_FAMILIES, PALETTES, WASHES, washOf, ENVELOPE_DECOS, envelopeDecoOf, PHOTO_STYLES, isStationery, lightOnly, TEMPLATES, TEXT_STYLES, eventType, language, musicFor, type CoverFit, type EffectKey, type HeroMotion, type PhotoStyle, type Template, type TextStyle, PHOTO_RINGS, photoRingOf, ringFits,
  ENVELOPE_COLOURS,
  ENVELOPE_SEALS, ENVELOPE_SHAPES, envelopeShapeOf,
  envelopeSealOf,
} from "@/lib/catalog";
import { EDGE_PHOTO_STYLES, toViewData } from "@/lib/draft";
import { envelopeFrom, envelopeTo } from "@/lib/event-view";
import { resizePhoto } from "@/lib/image";
import { useB2 } from "../context";
import { applyLook, currentLook, looksFor } from "../kinds";
import { PanelShell } from "../panels";
import { Chips, Note, Row, Section, Toggle } from "../ui";

type Tab = "looks" | "photos" | "colours" | "background" | "border" | "letters" | "envelope" | "more";
const TABS: { key: Tab; label: string; icon: IconName }[] = [
  { key: "looks", label: "Looks", icon: "layout" }, { key: "photos", label: "Photos", icon: "image" }, { key: "colours", label: "Colours", icon: "palette" },
  { key: "background", label: "Background", icon: "frame" }, { key: "border", label: "Border", icon: "frame" }, { key: "letters", label: "Letters", icon: "type" },
  { key: "envelope", label: "Envelope & music", icon: "envelope" }, { key: "more", label: "More", icon: "plus" },
];

// Which part to open on next time (Day plan › Welcome opens "photos").
let startTab: Tab = "looks";
export function lookAtPhotos() { startTab = "photos"; }

export function LookPanel() {
  const { d, now } = useB2();
  const [tab, setTab] = useState<Tab>(() => { const t = startTab; startTab = "looks"; return t; });
  const tabs = useRef<HTMLDivElement>(null);
  useEffect(() => {
    tabs.current?.querySelector('[aria-checked="true"]')?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  }, [tab]);
  return (
    <PanelShell icon="palette" title="The look" line="Swipe a complete look, or change one thing at a time.">
      <div className="b2-tabs" ref={tabs}>
        <Chips label="Which part" small value={tab} options={TABS} onChange={(t) => t && setTab(t)} />
      </div>
      {tab !== "looks" && tab !== "envelope" && (
        <div className="b2-stage" style={{ padding: 0 }}>
          <div className="b2-float b2-mini" style={{ animation: "none" }}><EventView data={toViewData(d)} view="card" now={now} thumb /></div>
        </div>
      )}
      {tab === "looks" && <Looks />}
      {tab === "photos" && <Photos />}
      {tab === "colours" && <><Colours /><Shading /></>}
      {tab === "background" && <Backgrounds />}
      {tab === "border" && <Borders />}
      {tab === "letters" && <Letters />}
      {tab === "envelope" && <Music />}
      {tab === "more" && <More />}
    </PanelShell>
  );
}

function Looks() {
  const { d, update, now, say } = useB2();
  const looks = looksFor(d.eventType);
  const on = currentLook(d);
  const [active, setActive] = useState(() => Math.max(0, looks.findIndex((l) => l.key === on)));
  const deck = useRef<HTMLDivElement>(null);
  const onScroll = () => {
    const el = deck.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el) return;
    const w = card ? card.offsetWidth + 16 : el.clientWidth;
    setActive(Math.max(0, Math.min(looks.length - 1, Math.round(el.scrollLeft / w))));
  };
  const use = (i: number) => { update((x) => applyLook(x, looks[i])); say(`Look: ${looks[i].name}.`); };
  return (
    <>
      <div className="b2-deck" ref={deck} onScroll={onScroll}>
        {looks.map((l, i) => (
          <button key={l.key} type="button" className="b2-look" data-active={i === active ? "" : undefined}
            onClick={() => (i === active ? use(i) : (deck.current?.children[i] as HTMLElement | undefined)?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" }))}
            aria-label={`${l.name}${l.key === on ? " (in use)" : i === active ? ", use this look" : ""}`}>
            <div className="b2-look-card"><EventView data={toViewData(applyLook(d, l))} view="card" now={now} thumb /></div>
            <p>{l.key === on ? "✓ " : ""}{l.name}</p>
          </button>
        ))}
      </div>
      <div className="b2-dots" aria-hidden="true">{looks.map((l, i) => <i key={l.key} data-on={i === active ? "" : undefined} />)}</div>
      <button type="button" className="b2-btn b2-secondary b2-block" disabled={looks[active]?.key === on} onClick={() => use(active)}>
        {looks[active]?.key === on ? "In use" : `Use “${looks[active]?.name}”`}
      </button>
    </>
  );
}

function Photos() {
  const { d, update } = useB2();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const more = d.moreCovers ?? [];
  const room = MAX_SHOWCASE - 1 - more.length;
  async function pickMain(file: File | undefined) {
    if (!file) return;
    setBusy(true); setProblem(null);
    try {
      const r = await resizePhoto(file);
      const fit: CoverFit = r.width / r.height >= 1.25 ? "fill" : "whole";
      update((x) => ({ ...x, cover: r.url, coverFit: fit }));
    } catch (e) {
      setProblem(e instanceof Error ? e.message : "That photo couldn't be used. Try another.");
    } finally { setBusy(false); }
  }
  // Up to four more photos that take turns at the top (0007), a little smaller
  // than the main one so the draft fits in the phone's storage.
  async function addMore(files: FileList | null) {
    const list = Array.from(files ?? []).slice(0, room);
    if (!list.length) return;
    setBusy(true); setProblem(null);
    const urls: string[] = [];
    for (const f of list) {
      try { urls.push((await resizePhoto(f, 1080, 0.75)).url); } catch { setProblem("One photo couldn't be used. Try another."); }
    }
    update((x) => ({ ...x, moreCovers: [...(x.moreCovers ?? []), ...urls].slice(0, MAX_SHOWCASE - 1) }));
    setBusy(false);
  }
  async function swap(i: number, file: File | undefined) {
    if (!file) return;
    setBusy(true); setProblem(null);
    try {
      const url = (await resizePhoto(file, 1080, 0.75)).url;
      update((x) => ({ ...x, moreCovers: (x.moreCovers ?? []).map((p, j) => (j === i ? url : p)) }));
    } catch { setProblem("That photo couldn't be used. Try another."); }
    setBusy(false);
  }
  const makeMain = (i: number) => update((x) => {
    if (!x.cover) return x;
    const rest = [...(x.moreCovers ?? [])];
    const [picked] = rest.splice(i, 1, x.cover);
    return { ...x, cover: picked, moreCovers: rest };
  });
  return (
    <>
      <Section icon="camera" title="Photos at the top" line="Your main photo, and up to four more of family or the venue: they take turns at the top, and on the day they also show under Welcome. Made smaller on your phone, with the hidden location removed.">
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <label className="b2-btn b2-secondary" style={{ cursor: "pointer" }}>
            <Icon name="camera" className="" />{busy ? "Preparing…" : d.cover ? "Change main photo" : "Choose a photo"}
            <input type="file" accept="image/*" hidden onChange={(e) => { void pickMain(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
          {d.cover && (
            <button type="button" className="b2-btn b2-quiet" onClick={() => update((x) => { const [next, ...rest] = x.moreCovers ?? []; return { ...x, cover: next ?? null, moreCovers: rest }; })}>
              Remove
            </button>
          )}
        </div>
        {problem && <Note tone="warn">{problem}</Note>}
        {d.cover && (
          <>
            <p className="b2-label">More photos ({more.length} of {MAX_SHOWCASE - 1})</p>
            <div className="b2-thumbs">
              {more.map((src, i) => (
                <div key={i} className="b2-thumbcell">
                  {/* eslint-disable-next-line @next/next/no-img-element -- a local data: URL */}
                  <img src={src} alt={`Photo ${i + 2}`} />
                  <span style={{ display: "flex", gap: 6 }}>
                    <button type="button" className="b2-chip b2-chip-sm" onClick={() => makeMain(i)}>Main</button>
                    <label className="b2-chip b2-chip-sm" style={{ cursor: "pointer" }}>
                      Replace
                      <input type="file" accept="image/*" hidden onChange={(e) => { void swap(i, e.target.files?.[0]); e.target.value = ""; }} />
                    </label>
                    <button type="button" className="b2-round b2-round-sm" aria-label={`Remove photo ${i + 2}`}
                      onClick={() => update((x) => ({ ...x, moreCovers: (x.moreCovers ?? []).filter((_, j) => j !== i) }))}><Icon name="close" className="" /></button>
                  </span>
                </div>
              ))}
              {room > 0 && (
                <label className="b2-thumbadd">
                  <Icon name="plus" className="" /><span>Add photos</span>
                  <input type="file" accept="image/*" multiple hidden onChange={(e) => { void addMore(e.target.files); e.target.value = ""; }} />
                </label>
              )}
            </div>
            {more.length > 0 && (d.photoStyle === "polaroid" || d.photoStyle === "scatter") && <p className="b2-small">With this photo style, your first three photos show together, still.</p>}
            {more.length > 0 && d.photoStyle !== "polaroid" && d.photoStyle !== "scatter" && (
              <div className="b2-field">
                <span className="b2-label">How they change</span>
                <Chips label="How the photos change" small value={d.heroMotion ?? "zoomin"} options={HERO_MOTIONS.map((m) => ({ key: m.key, label: m.name }))}
                  onChange={(k) => k && update((x) => ({ ...x, heroMotion: k as HeroMotion }))} />
                {!d.motion && <Note tone="warn">Turn on <strong>Gentle movement</strong> (under More) to show them all. Until then, only the main photo shows.</Note>}
              </div>
            )}
            <div className="b2-field">
              <span className="b2-label">How they fit</span>
              <Chips label="How the photo fits" small value={d.coverFit} options={COVER_FITS.map((f) => ({ key: f.key, label: f.name }))}
                onChange={(k) => k && update((x) => ({ ...x, coverFit: k as CoverFit }))} />
            </div>
          </>
        )}
      </Section>
      <Section icon="image" title="Photo style">
        <Chips label="Photo style" small value={d.photoStyle} options={PHOTO_STYLES.filter((p) => !isStationery(d.border) || !EDGE_PHOTO_STYLES.includes(p.key)).map((p) => ({ key: p.key, label: p.name }))}
          onChange={(k) => k && update((x) => ({ ...x, photoStyle: k as PhotoStyle }))} />
        <p className="b2-small">{PHOTO_STYLES.find((p) => p.key === d.photoStyle)?.line}</p>
      </Section>
      <Section icon="sparkle" title="Around the photo" line="A gentle moving touch, in your event's colours.">
        {(() => {
          // A memorial keeps only the quiet ones. A choice that doesn't suit the
          // shape is greyed, never swapped for another shape (1 Dec 2026).
          const memorial = !!eventType(d.eventType)?.sensitive;
          const rings = PHOTO_RINGS.filter((r) => !memorial || r.quiet);
          const cur = photoRingOf(d.photoRing);
          const curInfo = PHOTO_RINGS.find((r) => r.key === cur);
          const shape = PHOTO_STYLES.find((p) => p.key === d.photoStyle)?.name ?? "this";
          const someGrey = rings.some((r) => !ringFits(r.key, d.photoStyle));
          return (
            <>
              <Chips label="Around the photo" small value={cur && rings.some((r) => r.key === cur) ? cur : ""}
                options={[{ key: "", label: "None" }, ...rings.map((r) => ({ key: r.key, label: r.name, disabled: !ringFits(r.key, d.photoStyle) }))]}
                onChange={(k) => update((x) => ({ ...x, photoRing: k ?? "" }))} />
              <p className="b2-small">{curInfo ? curInfo.line : "Nothing moving round the photo."}
                {curInfo && !ringFits(curInfo.key, d.photoStyle) && ` It isn't shown with the ${shape} shape: pick another photo style (${curInfo.shapes.map((k) => PHOTO_STYLES.find((p) => p.key === k)?.name).join(", ")}) or another effect.`}
                {someGrey && ` Greyed ones don't suit the ${shape} shape.`}</p>
            </>
          );
        })()}
      </Section>
    </>
  );
}

function Colours() {
  const { d, update } = useB2();
  const [all, setAll] = useState(false);
  const t = eventType(d.eventType);
  const bd = isStationery(d.border) ? undefined : backdropOf(d.backdrop);
  // Suggested: this kind's own colours, those in its looks, and the popular ones.
  const picks = [...new Set([t?.palette, ...looksFor(d.eventType).map((l) => l.palette), ...PALETTES.filter((p) => p.tag === "popular").map((p) => p.key), ...PALETTES.filter((p) => p.family === "Luxe").slice(0, 4).map((p) => p.key), d.palette])]
    .filter(Boolean).slice(0, 13) as string[];
  const swatch = (key: string) => {
    const p = PALETTES.find((x) => x.key === key);
    if (!p) return null;
    if (bd && !!p.dark !== bd.dark && d.palette !== p.key) return null;
    if (lightOnly(d.border) && p.dark && d.palette !== p.key) return null;   // this border is drawn for light paper   // only colour sets that read on this background
    return (
      <button key={p.key} type="button" role="radio" aria-checked={d.palette === p.key} className="b2-palette" onClick={() => update((x) => ({ ...x, palette: p.key, wash: p.wash ?? x.wash }))}>
        <span className="b2-palette-sw" style={{ background: p.gradient ?? `linear-gradient(135deg, ${p.main} 0 50%, ${p.accent} 50% 75%, ${p.soft} 75%)` }} aria-hidden="true" />
        <span>{p.name}</span>
      </button>
    );
  };
  return (
    <Section icon="palette" title="Colours" line="Every set is checked so the words stay easy to read.">
      {!all ? (
        <div className="b2-palettes" role="radiogroup" aria-label="Suggested colours">{picks.map(swatch)}</div>
      ) : PALETTE_FAMILIES.map((family) => (
        <div key={family} style={{ display: "grid", gap: 8 }}>
          <p className="b2-kicker">{family === "in2min2" ? "in2min2 colours" : family}</p>
          <div className="b2-palettes" role="radiogroup" aria-label={`${family} colours`}>{PALETTES.filter((p) => p.family === family).map((p) => swatch(p.key))}</div>
        </div>
      ))}
      <label className="b2-row" style={{ cursor: "pointer" }}>
        <span className="b2-ico" style={{ background: d.customColor }} aria-hidden="true" />
        <span className="b2-grow"><strong>Your own colour{d.palette === "custom" ? " ✓" : ""}</strong><small>The text colour is picked for you</small></span>
        <input type="color" value={d.customColor} aria-label="Your own colour" className="b2-colour"
          onChange={(e) => update((x) => ({ ...x, customColor: e.target.value, palette: "custom" }))} onClick={() => update((x) => ({ ...x, palette: "custom" }))} />
      </label>
      <button type="button" className="b2-btn b2-quiet" onClick={() => setAll((v) => !v)}>{all ? "Show only the suggestions" : `Show all ${PALETTES.length} colour sets`}</button>
    </Section>
  );
}

// Soft shading of the page background (owner, 27 Nov 2026). Shown on every
// colour set; the luxe sets start shaded, the rest start flat.
function Shading() {
  const { d, update, now } = useB2();
  const data = toViewData(d);
  const current = washOf(d.wash) ?? data.palette.wash ?? "flat";
  return (
    <Section icon="palette" title="Shading" line="Blend the background softly, like a printed card, instead of one flat colour. Words stay easy to read.">
      <div className="b2-cardgrid" role="radiogroup" aria-label="Background shading">
        {WASHES.map((w) => (
          <button key={w.key} type="button" role="radio" aria-checked={current === w.key} className="b2-cardpick" onClick={() => update((x) => ({ ...x, wash: w.key }))}>
            <span className="b2-cardpick-view" aria-hidden="true"><EventView data={{ ...data, wash: w.key }} view="card" now={now} thumb /></span>
            <span>{w.name}</span>
          </button>
        ))}
      </div>
    </Section>
  );
}

// Painted backgrounds (owner, 19 Nov 2026). Picking one also picks letter
// colours that read well on it; the three with a frame painted in drop the
// border so the two don't clash.
function Backgrounds() {
  const { d, update, now, say } = useB2();
  const data = toViewData(d);
  const sensitive = !!eventType(d.eventType)?.sensitive;
  if (isStationery(d.border)) return (
    <Section icon="image" title="Background" line="This design is painted on its own paper, so it keeps its own background. To use a painted background, pick a simpler border first." >
      <Note>Painted designs bring their own background so the words always read well.</Note>
    </Section>
  );
  return (
    <Section icon="image" title="Background" line="A painted background behind your words. The colours change to suit it; you can still change them after.">
      {sensitive && <Note>These are bright and festive. For a memorial, a plain background is usually kinder.</Note>}
      <div className="b2-cardgrid" role="radiogroup" aria-label="Background">
        <button type="button" role="radio" aria-checked={!d.backdrop} className="b2-cardpick" onClick={() => update((x) => ({ ...x, backdrop: undefined }))}>
          <span className="b2-cardpick-view" aria-hidden="true"><EventView data={{ ...data, backdrop: null }} view="card" now={now} thumb /></span>
          <span>None</span>
        </button>
      </div>
      {BACKDROP_GROUPS.map((g) => (
      <div key={g.key} style={{ display: "grid", gap: 10 }}>
      <span className="b2-label">{g.name}</span>
      <div className="b2-cardgrid" role="radiogroup" aria-label={`${g.name} backgrounds`}>
        {BACKDROPS.filter((b) => b.group === g.key).map((b) => (
          <button key={b.key} type="button" role="radio" aria-checked={d.backdrop === b.key} className="b2-cardpick"
            onClick={() => {
              update((x) => ({ ...x, backdrop: b.key, palette: b.palette, border: b.frame ? "none" : x.border }));
              if (b.frame && d.border !== "none") say("This one has its own frame, so the border is off.");
            }}>
            <span className="b2-cardpick-view" aria-hidden="true">
              <EventView data={{ ...data, backdrop: b.key, palette: toViewData({ ...d, palette: b.palette }).palette, border: b.frame ? "none" : data.border }} view="card" now={now} thumb />
            </span>
            <span>{b.name}</span>
          </button>
        ))}
      </div>
      </div>
      ))}
    </Section>
  );
}

function Borders() {
  const { d, update, now } = useB2();
  const [all, setAll] = useState(false);
  const t = eventType(d.eventType);
  const suggested = t?.borders ?? ["none"];
  const shown = all ? BORDERS : BORDERS.filter((b) => suggested.includes(b.key) || b.key === d.border)
    .sort((a, b) => suggested.indexOf(a.key) - suggested.indexOf(b.key));
  const data = toViewData(d);
  return (
    <Section icon="frame" title="Border" line={all ? "Every border takes your colours." : `Suggested for ${t ? t.label.toLowerCase() : "your event"}. Each takes your colours.`}>
      <div className="b2-cardgrid" role="radiogroup" aria-label="Border">
        {shown.map((b) => (
          <button key={b.key} type="button" role="radio" aria-checked={d.border === b.key} className="b2-cardpick" onClick={() => update((x) => ({ ...x, border: b.key }))}>
            <span className="b2-cardpick-view" aria-hidden="true"><EventView data={{ ...data, border: b.key }} view="card" now={now} thumb /></span>
            <span className="b2-cardpick-label">
              {b.name}
              {/* a mark only: nothing is locked until payments start (owner, 3 Dec 2026) */}
              {b.premium && <span className="b2-crown" role="img" aria-label="Premium" title="Premium"><Icon name="crown" className="" /></span>}
            </span>
          </button>
        ))}
      </div>
      <button type="button" className="b2-btn b2-quiet" onClick={() => setAll((v) => !v)}>{all ? "Show only the suggestions" : `Show all ${BORDERS.length} borders`}</button>
    </Section>
  );
}

function Letters() {
  const { d, update } = useB2();
  const t = eventType(d.eventType);
  const script = d.languages.map((c) => language(c)?.sample).find((x) => x && x !== "Aa" && x !== "Ąa");
  return (
    <>
      <Section icon="type" title="Letters" line="Each style has matching letters for Nepali, Hindi, Punjabi, Gujarati, Bengali and Tamil.">
        <div className="b2-cardgrid" role="radiogroup" aria-label="Letters">
          {TEXT_STYLES.map((ts) => (
            <button key={ts.key} type="button" role="radio" aria-checked={d.textStyle === ts.key} className="b2-cardpick b2-fontpick"
              onClick={() => update((x) => ({ ...x, textStyle: ts.key as TextStyle }))}>
              <span style={{ fontFamily: ts.display, fontStyle: ts.key === "elegant" ? "italic" : undefined, textTransform: ts.key === "bold" ? "uppercase" : undefined }} aria-hidden="true">
                {(d.title || t?.label || "Our event").slice(0, 22)}
              </span>
              <span style={{ fontFamily: ts.display, fontSize: 18, opacity: 0.8 }} aria-hidden="true">Aa {script ?? "अ"}</span>
              <span>{ts.name}</span>
            </button>
          ))}
        </div>
      </Section>
      <Section icon="layout" title="Layout">
        <Chips label="Layout" small value={d.template} options={TEMPLATES.map((x) => ({ key: x.key, label: x.name }))}
          onChange={(k) => k && update((x) => ({ ...x, template: k as Template }))} />
        <p className="b2-small">{TEMPLATES.find((x) => x.key === d.template)?.line}</p>
      </Section>
    </>
  );
}

function More() {
  const { d, update } = useB2();
  const sensitive = !!eventType(d.eventType)?.sensitive;
  return (
    <Section icon="sparkle" title="Movement">
      <Toggle label="Gentle movement" line="A slow zoom on the photo and a few small moments. Phones set to reduce motion never see it."
        checked={d.motion} onChange={(v) => update((x) => ({ ...x, motion: v }))} />
      {d.motion && !sensitive && (
        <div className="b2-field">
          <span className="b2-label">Moving effect</span>
          <Chips label="Moving effect" small value={d.effect} options={EFFECTS.map((f) => ({ key: f.key, label: f.name }))}
            onChange={(k) => k && update((x) => ({ ...x, effect: k as EffectKey }))} />
          <span className="b2-small">{EFFECTS.find((f) => f.key === d.effect)?.line}. It falls over the top of the page for about half a minute; see it in the full-screen preview.</span>
        </div>
      )}
    </Section>
  );
}


// Music once a guest opens the invitation, and the envelope they tap to open
// it (owner, 19 Nov 2026). Phones only allow sound after a tap, so the
// envelope is what starts the music; without it, guests get a Play button.
function Music() {
  const { d, update, say, open } = useB2();
  const [seeing, setSeeing] = useState(false);
  useStopOnLeave();
  const sensitive = !!eventType(d.eventType)?.sensitive;
  const tracks = musicFor(d.eventType);
  const data = toViewData(d);
  const choose = (key: string | undefined) => {
    // "" is "no music", chosen (so changing the kind of event leaves it quiet).
    update((x) => ({ ...x, music: key ?? "", envelope: key && !x.envelope ? true : x.envelope }));
    if (key && !d.envelope) say("Music on, with an envelope for guests to tap.");
  };
  return (
    <>
      <Section icon="envelope" title="Envelope">
        <Toggle label="Open with an envelope" checked={!!d.envelope} onChange={(v) => update((x) => ({ ...x, envelope: v }))}
          line="Guests first see an envelope addressed to them, like real post, and tap anywhere to open it. That tap also starts the music." />
        {/* The envelope's colour (owner, 23 Nov 2026: a few rich colours, all VIP). */}
        {d.envelope && (
          <div className="b2-field">
            <span className="b2-label">Envelope colour</span>
            <div className="b2-envcols" role="radiogroup" aria-label="Envelope colour">
              {[...(sensitive ? [{ key: "", label: "Calm (the page’s colours)", paper: data.palette.main, ink: data.palette.onMain }] : []), ...ENVELOPE_COLOURS].map((c) => {
                const on = (d.envColour || (sensitive ? "" : "royal_red")) === c.key;
                return (
                  <button key={c.key || "page"} type="button" role="radio" aria-checked={on} className="b2-envcol" data-metal={"metal" in c && c.metal ? "" : undefined} onClick={() => update((x) => ({ ...x, envColour: c.key }))}>
                    <span style={{ "--p": c.paper, "--i": c.ink } as CSSProperties} aria-hidden="true" />
                    <small>{c.label}</small>
                  </button>
                );
              })}
            </div>
          </div>
        )}
        {/* Its shape (flagship designs, 6 Dec 2026): landscape, or tall with the real card rising out. */}
        {d.envelope && !sensitive && (
          <div className="b2-field">
            <span className="b2-label">Shape</span>
            <div className="b2-chips" role="radiogroup" aria-label="The envelope's shape">
              {ENVELOPE_SHAPES.map((o) => (
                <button key={o.key || "landscape"} type="button" role="radio" aria-checked={(envelopeShapeOf(d.envShape) ?? "") === o.key} className="b2-chip b2-chip-sm"
                  onClick={() => update((x) => ({ ...x, envShape: o.key }))}>{o.label}</button>
              ))}
            </div>
            <p className="b2-small">{ENVELOPE_SHAPES.find((o) => o.key === (envelopeShapeOf(d.envShape) ?? ""))?.line}.</p>
          </div>
        )}
        {/* How it's closed (Heirloom stage 2, 30 Nov 2026); the portrait envelope always has its wax seal and sprig. */}
        {d.envelope && !sensitive && !envelopeShapeOf(d.envShape) && (
          <div className="b2-field">
            <span className="b2-label">How it&apos;s closed</span>
            <div className="b2-chips" role="radiogroup" aria-label="How the envelope is closed">
              {ENVELOPE_SEALS.map((o) => (
                <button key={o.key || "wax"} type="button" role="radio" aria-checked={(envelopeSealOf(d.envSeal) ?? "") === o.key} className="b2-chip b2-chip-sm"
                  onClick={() => update((x) => ({ ...x, envSeal: o.key || undefined }))}>{o.label}</button>
              ))}
            </div>
            <p className="b2-small">{ENVELOPE_SEALS.find((o) => o.key === (envelopeSealOf(d.envSeal) ?? ""))?.line}. Tap “See the envelope” to watch it open.</p>
          </div>
        )}
        {d.envelope && (
          <div className="b2-field">
            <span className="b2-label">Round the envelope</span>
            <div className="b2-chips" role="radiogroup" aria-label="Round the envelope">
              {ENVELOPE_DECOS.map((o) => (
                <button key={o.key || "auto"} type="button" role="radio" aria-checked={(envelopeDecoOf(d.envDeco) ?? "") === o.key} className="b2-chip b2-chip-sm"
                  onClick={() => update((x) => ({ ...x, envDeco: o.key || undefined }))}>{o.label}</button>
              ))}
            </div>
          </div>
        )}
        {d.envelope && (
          <Row icon="pen" label={`From ${envelopeFrom(data) || "(add your names)"}`} line={`To ${envelopeTo(data)}${(d.inviteWay ?? "personal") === "personal" && d.scale !== "community" ? ", or each guest's own name with a personal link" : ""}`}
            onClick={() => open("guests")} />
        )}
        {!d.envelope && d.music && <Note>Without the envelope, guests see a small “Play music” button instead: phones don&apos;t allow music until the guest taps.</Note>}
        <button type="button" className="b2-btn b2-secondary" onClick={() => setSeeing(true)}>
          <Icon name="eye" className="" />See the envelope
        </button>
        {seeing && <Opening data={{ ...data, envelope: true }} title={data.copy.card_headline || data.title || "Your event"} id="preview" preview={() => setSeeing(false)} />}
      </Section>
      <Section icon="music" title="Music" line="Plays softly once a guest opens the invitation, round and round. Guests can turn it off.">
        {sensitive && <Note>For a memorial, quiet is usually kinder.</Note>}
        <div className="b2-tracks" role="radiogroup" aria-label="Music">
          <button type="button" role="radio" aria-checked={!d.music} className="b2-row b2-track" onClick={() => choose(undefined)}>
            <span className="b2-grow"><strong>No music</strong><small>Quiet</small></span>
            {!d.music && <span className="b2-tick" aria-hidden="true">✓</span>}
          </button>
          {tracks.map((t) => <TrackRow key={t.key} track={t} on={d.music === t.key} suggested={t.kinds.includes(d.eventType ?? "")} onChoose={() => choose(t.key)} />)}
        </div>
        <p className="b2-small">Free-to-use music from Pixabay. More tunes are coming; you can&apos;t add your own song yet, because songs need a licence to be played to guests.</p>
      </Section>
    </>
  );
}

function TrackRow({ track, on, suggested, onChoose }: { track: ReturnType<typeof musicFor>[number]; on: boolean; suggested: boolean; onChoose: () => void }) {
  const m = useMusic(track.key);
  const playing = m.state === "on" || m.state === "loading";
  const mins = `${Math.floor(track.seconds / 60)}:${String(track.seconds % 60).padStart(2, "0")}`;
  return (
    <div className="b2-row b2-track" data-on={on ? "" : undefined}>
      <button type="button" role="radio" aria-checked={on} className="b2-grow b2-trackpick" onClick={onChoose}>
        <strong>{track.name}{on ? " ✓" : ""}</strong>
        <small>{track.line} · {mins}{suggested ? " · suggested" : ""}</small>
      </button>
      <button type="button" className="b2-round b2-round-sm" onClick={m.toggle} aria-label={playing ? `Stop ${track.name}` : `Listen to ${track.name}`}>
        <Icon name={playing ? "stop" : "play"} className="" />
      </button>
    </div>
  );
}
