"use client";

// The look: swipe through complete looks, or fine-tune one part at a time
// (photos, colours, border, letters, and the rest), each shown on the
// host's own card. Suggestions for this kind of event come first.

import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import EventView from "@/components/event/event-view";
import { useMusic, useStopOnLeave } from "@/components/event/music";
import { Opening } from "@/components/event/opening";
import { Icon, type IconName } from "@/components/icons";
import {
  BACKDROP_GROUPS, BACKDROPS, EDGE_PHOTO_STYLES, backdropFor, backdropImage, backdropMisfit, borderMisfit, paletteFor, paletteMisfit, type BorderKey, type Misfit, BORDER_GROUPS, pickableBorders, COVER_FITS, EFFECTS, HERO_MOTIONS, MAX_SHOWCASE, PALETTE_FAMILIES, PALETTES, WASHES, washOf, ENVELOPE_DECOS, envelopeDecoOf, PHOTO_STYLES, centredShape, isStationery, TEMPLATES, TEXT_STYLES, eventType, language, musicFor, type CoverFit, type EffectKey, type HeroMotion, type PhotoStyle, type Template, type TextStyle, PHOTO_RINGS, photoRingOf, ringFits, WREATHS, wreathOf, type PhotoRing,
  ENVELOPE_COLOURS,
  ENVELOPE_SEALS, ENVELOPE_SHAPES, envelopeShapeOf,
  envelopeSealOf,
} from "@/lib/catalog";
import { toViewData, type Draft } from "@/lib/draft";
import { envelopeFrom, envelopeTo, monogram } from "@/lib/event-view";
import { resizePhoto } from "@/lib/image";
import { useB2 } from "../context";
import { PhotoSlots } from "../photo-slots";
import { applyLook, currentLook, looksFor, looksFromWorn, recommendedFor, type Look } from "../kinds";
import { PanelShell } from "../panels";
import { Chips, Note, Row, Section, Sheet, Toggle } from "../ui";

type Tab = "looks" | "photos" | "colours" | "background" | "border" | "letters" | "envelope" | "more";
const TABS: { key: Tab; label: string; icon: IconName }[] = [
  { key: "looks", label: "Looks", icon: "layout" }, { key: "photos", label: "Photos", icon: "image" }, { key: "colours", label: "Colours", icon: "palette" },
  { key: "background", label: "Background", icon: "images" }, { key: "border", label: "Border", icon: "frame" }, { key: "letters", label: "Letters", icon: "type" },
  { key: "envelope", label: "Envelope & music", icon: "envelope" }, { key: "more", label: "Animation", icon: "sparkle" },
];

// Which part to open on next time (Day plan › Welcome opens "photos").
let startTab: Tab = "looks";
export function lookAtPhotos() { startTab = "photos"; }
export function lookAt(tab: "photos" | "envelope") { startTab = tab; }

// ── Never a dead end (owner, 20 Dec 2026) ──
// A choice that doesn't suit is faded with a reason; tapping it offers a one-tap fix. Whenever one tap changes
// more than the thing tapped, a bar says what changed, with Undo.
type Ask = { title: string; why: string; use: string; keep: string; run: () => void };
type Changes = { apply: (patch: Partial<Draft>, asked: string) => void; ask: (a: Ask) => void };
const ChangeContext = createContext<Changes>({ apply: () => {}, ask: () => {} });
const PARTS: [keyof Draft, string][] = [["backdrop", "background"], ["border", "border"], ["palette", "colours"], ["textStyle", "lettering"],
  ["template", "layout"], ["photoStyle", "photo shape"], ["photoRing", "photo effect"], ["envShape", "envelope"], ["envColour", "envelope"]];
const inWords = (list: string[]) => (list.length < 2 ? list.join("") : `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}`);
// The look's own fields, so choosing a complete card never touches the host's words or photos.
const lookPatch = (d: Draft, l: Look): Partial<Draft> => {
  const next = applyLook(d, l);
  return { palette: next.palette, border: next.border, textStyle: next.textStyle, template: next.template, photoStyle: next.photoStyle,
    photoRing: next.photoRing, envShape: next.envShape, envColour: next.envColour, backdrop: next.backdrop };
};
// Is the card wearing this design? (colours, border and background: what a guest would notice)
const wearing = (d: Draft, l: Look) => l.palette === d.palette && l.border === d.border && l.backdrop === backdropFor(d.border, d.backdrop)?.key;
const misfitAsk = (title: string, m: Misfit, run: () => void): Ask => ({ title, why: m.why, use: m.use, keep: m.keep, run });
// which recommended card was chosen last, for "Back to recommended"
let lastPick = 0;
const rememberPick = (i: number) => { lastPick = i; };

// The phone's own Back closes the box, instead of leaving the screen.
function useBackCloses(open: boolean, close: () => void) {
  const closeRef = useRef(close);
  useEffect(() => { closeRef.current = close; }, [close]);
  useEffect(() => {
    if (!open) return;
    window.history.pushState({ ...(window.history.state ?? {}), ask: true }, "");
    const pop = () => closeRef.current();
    window.addEventListener("popstate", pop);
    return () => {
      window.removeEventListener("popstate", pop);
      if ((window.history.state as { ask?: boolean } | null)?.ask) window.history.back();
    };
  }, [open]);
}

export function LookPanel() {
  const { d, update } = useB2();
  const [tab, setTab] = useState<Tab>(() => { const t = startTab; startTab = "looks"; return t; });
  const [changed, setChanged] = useState<{ words: string; before: Partial<Draft> } | null>(null);
  const [asking, setAsking] = useState<Ask | null>(null);
  useBackCloses(!!asking, () => setAsking(null));
  const apply = (patch: Partial<Draft>, asked: string) => {
    const keys = (Object.keys(patch) as (keyof Draft)[]).filter((k) => (patch[k] || "") !== (d[k] || ""));
    const parts = [...new Set(PARTS.filter(([k]) => keys.includes(k)).map(([, word]) => word))];
    update((x) => ({ ...x, ...patch }));
    setChanged(parts.some((p) => p !== asked)
      ? { words: asked === "design" ? "the whole design" : inWords(parts), before: Object.fromEntries(keys.map((k) => [k, d[k]])) as Partial<Draft> }
      : null);
  };
  const undo = () => { if (changed) update((x) => ({ ...x, ...changed.before })); setChanged(null); };
  const picks = recommendedFor(d.eventType);
  const pinned = tab !== "looks" && tab !== "envelope";
  const offBack = (tab === "colours" || tab === "background" || tab === "border") && !picks.some((p) => wearing(d, p.look));
  const bar = changed && (
    <div className="b2-changed" role="status">
      <span>Changed: <strong>{changed.words}</strong></span>
      <button type="button" onClick={undo}><Icon name="undo" className="" />Undo</button>
    </div>
  );
  const root = typeof document === "undefined" ? null : document.getElementById("b2");
  return (
    <ChangeContext.Provider value={{ apply, ask: setAsking }}>
      <PanelShell icon="palette" title="The look" bare>
        {/* Every part in view; then a small card that stays at the top and changes as you tap (18 Dec 2026). */}
        <div className="b2-tabs">
          <Chips label="Which part" small value={tab} options={TABS} onChange={(t) => { if (t) { setTab(t); setChanged(null); } }} />
        </div>
        {pinned && <div className="b2-lookpin">{bar}<Pinned photo={tab === "photos"} /></div>}
        {!pinned && bar}
        {offBack && (
          <button type="button" className="b2-btn b2-quiet" onClick={() => apply(lookPatch(d, picks[lastPick].look), "design")}>
            <Icon name="undo" className="" />Back to recommended
          </button>
        )}
        {tab === "looks" && <Looks />}
        {tab === "photos" && <Photos />}
        {tab === "colours" && <><Colours /><Shading /></>}
        {tab === "background" && <Backgrounds />}
        {tab === "border" && <Borders />}
        {tab === "letters" && <Letters />}
        {tab === "envelope" && <Music />}
        {tab === "more" && <Animation />}
      </PanelShell>
      {root && createPortal(
        <Sheet open={!!asking} title={asking?.title ?? ""} onClose={() => setAsking(null)}>
          {asking && (
            <>
              <p>{asking.why}</p>
              <button type="button" className="b2-btn b2-primary b2-block" onClick={() => { asking.run(); setAsking(null); }}><Icon name="check" className="" />{asking.use}</button>
              <button type="button" className="b2-btn b2-secondary b2-block" onClick={() => setAsking(null)}>{asking.keep}</button>
              <p className="b2-small b2-tip"><Icon name="info" className="" />Your photos, words and date stay as they are.</p>
            </>
          )}
        </Sheet>, root)}
    </ChangeContext.Provider>
  );
}

// The host's card in a small window. On Photos it looks at the photo; elsewhere at the top of the card.
function Pinned({ photo }: { photo: boolean }) {
  const { d, now, openSheet } = useB2();
  const view = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLSpanElement>(null);
  const [shift, setShift] = useState(0);
  useEffect(() => {
    const t = window.setTimeout(() => {
      const box = card.current, frame = view.current;
      const at = photo ? box?.querySelector<HTMLElement>(".ev-ring, .ev-circleWrap, .ev-arch, .ev-heartWrap, .ev-ovalWrap, .ev-polaroids, .ev-scatter, .ev-photo") : null;
      if (!box || !frame) return;
      const top = at ? at.getBoundingClientRect().top - box.getBoundingClientRect().top - 14 : 0;
      setShift(Math.max(0, Math.min(top, box.offsetHeight - frame.clientHeight)));
    }, 60);
    return () => window.clearTimeout(t);
  }, [d, photo]);
  return (
    <button type="button" ref={view} className="b2-pinview" data-photo={photo ? "" : undefined} onClick={() => openSheet("preview")} aria-label="See the whole invitation">
      <span ref={card} className="b2-pincard" style={{ translate: `0 ${-shift}px` }} aria-hidden="true"><EventView data={toViewData(d)} view="card" now={now} thumb /></span>
    </button>
  );
}

// ── Photo shape, as pictures (18 Dec 2026) ──
type Shape = PhotoStyle | "wreath";
const SHAPE_TILES: { key: Shape; name: string }[] = [
  { key: "arch", name: "Arch" }, { key: "circle", name: "Round" }, { key: "wreath", name: "Wreath" },
  { key: "oval", name: "Oval" }, { key: "heart", name: "Heart" }, { key: "polaroid", name: "Polaroid" },
  { key: "hero", name: "Wide" }, { key: "fade", name: "Fade" }, { key: "curve", name: "Curve" }, { key: "scatter", name: "Scattered" },
];

// One shape, filled with the host's photo, or their initials until there is one.
function ShapePicture({ shape, cover, initials, wreath }: { shape: Shape; cover: string | null; initials: string; wreath?: string }) {
  return (
    <span className="b2-shape" data-shape={shape} aria-hidden="true">
      <i style={cover ? { backgroundImage: `url("${cover}")` } : undefined}>{cover ? null : initials}</i>
      {/* eslint-disable-next-line @next/next/no-img-element -- our own art, already sized */}
      {wreath && <img src={wreath} alt="" loading="lazy" />}
    </span>
  );
}

function PhotoShapes() {
  const { d, update } = useB2();
  const { apply, ask } = useContext(ChangeContext);
  const memorial = !!eventType(d.eventType)?.sensitive;
  const painted = isStationery(d.border);
  const flowers = WREATHS.filter((w) => !memorial || w.quiet);
  const worn = wreathOf(d.photoRing);
  const style = centredShape(d.photoStyle, d.border);
  const current: Shape = style === "circle" && worn ? "wreath" : style;
  const initials = monogram((d.scale === "community" ? d.title : d.stars.names) || d.title || "Your event").replace("·", " ");
  const pick = (k: Shape, ring?: PhotoRing) => update((x) => (k === "wreath"
    ? { ...x, photoStyle: "circle", photoRing: ring ?? wreathOf(x.photoRing)?.key ?? "wreath_rose" }
    // A wreath only goes with its own shape, so another shape takes it off.
    : { ...x, photoStyle: k, photoRing: wreathOf(x.photoRing) ? "" : x.photoRing }));
  // A painted border has its art at the edges: photos that run edge to edge are faded, with a one-tap way there.
  const blocked = (k: Shape) => painted && EDGE_PHOTO_STYLES.includes(k);
  const tap = (k: Shape, name: string) => (blocked(k)
    ? ask({ title: `${name} needs a plain border`, why: "Your painted border has its own art round the edges, so there’s no room for this shape.",
        use: `Use ${name} with a plain border`, keep: "Keep my painted border",
        run: () => apply({ border: "fine_line", photoStyle: k as PhotoStyle, photoRing: wreathOf(d.photoRing) ? "" : d.photoRing }, "photo shape") })
    : pick(k));
  return (
    <Section icon="image" title="Photo shape">
      <div className="b2-shapes" role="radiogroup" aria-label="Photo shape">
        {SHAPE_TILES.map((t) => (
          <button key={t.key} type="button" role="radio" aria-checked={current === t.key} className="b2-shapepick"
            data-dim={blocked(t.key) ? "" : undefined} onClick={() => tap(t.key, t.name)}>
            <ShapePicture shape={t.key} cover={d.cover} initials={initials} wreath={t.key === "wreath" ? (worn ?? flowers[0]).art : undefined} />
            <span>{t.name}</span>
          </button>
        ))}
      </div>
      {painted && <p className="b2-small b2-tip"><Icon name="info" className="" />Faded shapes need a plain border. Tap one to see.</p>}
      {current === "wreath" && (
        <div className="b2-field">
          <span className="b2-label">Which flowers</span>
          <div className="b2-shapes" data-four="" role="radiogroup" aria-label="Which flowers">
            {flowers.map((w) => (
              <button key={w.key} type="button" role="radio" aria-checked={worn?.key === w.key} className="b2-shapepick" onClick={() => pick("wreath", w.key)}>
                <ShapePicture shape="wreath" cover={d.cover} initials={initials} wreath={w.art} />
                <span>{w.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <p className="b2-small">{current === "wreath" ? "A painted wreath round your round photo. With no photo, your initials." : PHOTO_STYLES.find((p) => p.key === style)?.line}</p>
    </Section>
  );
}

const RING_ICON: Record<string, IconName> = { glow: "sun", ripple: "ripple", balloons: "balloon", sparkle: "star", hearts: "heart", confetti: "sparkle" };

// A whole card shrunk to fit its box, so the two sit side by side whatever the words.
function FitCard({ children }: { children: ReactNode }) {
  const box = useRef<HTMLSpanElement>(null);
  const card = useRef<HTMLSpanElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const fit = () => { if (box.current && card.current?.offsetHeight) setScale(Math.min(1, box.current.clientHeight / card.current.offsetHeight)); };
    const ro = new ResizeObserver(fit);
    if (box.current) ro.observe(box.current);
    if (card.current) ro.observe(card.current);
    return () => ro.disconnect();
  }, []);
  return <span ref={box} className="b2-design-view" aria-hidden="true"><span ref={card} style={{ scale: String(scale) }}>{children}</span></span>;
}

const KIND_WORD: Record<string, string> = { christmas: "Christmas", "new-year": "New Year", pasni: "Pasni", lhosar: "Lhosar", bratabandha: "Bratabandha" };

function Looks() {
  const { d, now } = useB2();
  const { apply } = useContext(ChangeContext);
  const [more, setMore] = useState(false);
  const t = eventType(d.eventType);
  const picks = recommendedFor(d.eventType);
  const on = picks.findIndex((p) => wearing(d, p.look));
  const use = (i: number) => { rememberPick(i); if (on !== i) apply(lookPatch(d, picks[i].look), "design"); };
  return (
    <>
      <h2 className="b2-title b2-picktitle">{t?.sensitive ? "Two we’d suggest" : t ? `Two we’d pick for your ${KIND_WORD[t.key] ?? t.label.toLowerCase()}` : "Two we’d pick for you"}</h2>
      <div className="b2-two" role="radiogroup" aria-label="Two we’d pick">
        {picks.map((p, i) => (
          <button key={p.look.key} type="button" role="radio" aria-checked={on === i} className="b2-design" onClick={() => use(i)}>
            <FitCard><EventView data={toViewData(applyLook(d, p.look))} view="card" now={now} thumb /></FitCard>
            <strong>{p.look.name}</strong>
            <small>{p.note}</small>
          </button>
        ))}
      </div>
      {on < 0 && <p className="b2-small b2-tip"><Icon name="info" className="" />You’re using your own mix. Tap a card to change it.</p>}
      <button type="button" className="b2-btn b2-secondary b2-block" aria-expanded={more} onClick={() => setMore((v) => !v)}>
        <Icon name="layout" className="" />{more ? "Hide the other designs" : "See more designs"}
      </button>
      {more && <Deck />}
      <p className="b2-small b2-tip"><Icon name="info" className="" />Or change one part with the buttons above.</p>
    </>
  );
}

// Every complete look, to swipe through.
function Deck() {
  const { d, now, say } = useB2();
  const { apply } = useContext(ChangeContext);
  const [looks] = useState(() => looksFromWorn(d));   // fixed while choosing, so no card jumps
  const on = currentLook(d) ?? (looks[0].key === "yours" && looks[0].palette === d.palette && looks[0].border === d.border ? "yours" : null);
  const [active, setActive] = useState(0);
  const deck = useRef<HTMLDivElement>(null);
  const onScroll = () => {
    const el = deck.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el) return;
    const w = card ? card.offsetWidth + 16 : el.clientWidth;
    setActive(Math.max(0, Math.min(looks.length - 1, Math.round(el.scrollLeft / w))));
  };
  const use = (i: number) => { apply(lookPatch(d, looks[i]), "design"); say(`Look: ${looks[i].name}.`); };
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
      <button type="button" className="b2-btn b2-secondary b2-block" disabled={looks[active]?.key === on} onClick={() => use(active)}><Icon name="check" className="" />
        {looks[active]?.key === on ? "In use" : `Use “${looks[active]?.name}”`}
      </button>
    </>
  );
}

function Photos() {
  const { d, update } = useB2();
  const { apply, ask } = useContext(ChangeContext);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const more = d.moreCovers ?? [];
  const all = d.cover ? [d.cover, ...more] : [];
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
  async function addMore(list: File[]) {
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
  // With no main photo yet, the first one uploaded becomes it.
  async function upload(files: File[]) {
    if (d.cover) return addMore(files);
    await pickMain(files[0]);
    await addMore(files.slice(1));
  }
  const removeAt = (i: number) => update((x) => {
    if (i > 0) return { ...x, moreCovers: (x.moreCovers ?? []).filter((_, j) => j !== i - 1) };
    const [next, ...rest] = x.moreCovers ?? [];
    return { ...x, cover: next ?? null, moreCovers: rest };
  });
  const makeMain = (i: number) => update((x) => {
    if (!x.cover) return x;
    const rest = [...(x.moreCovers ?? [])];
    const [picked] = rest.splice(i, 1, x.cover);
    return { ...x, cover: picked, moreCovers: rest };
  });
  return (
    <>
      <PhotoShapes />
      <Section icon="camera" title="Your photos" line="Up to 5, taking turns at the top. Made smaller on your phone, with the hidden location removed.">
        <p className="b2-small b2-tip"><Icon name="image" className="" />{d.cover ? "Tap a photo to replace or remove it." : "Upload your main photo first."}</p>
        <PhotoSlots busy={busy} max={MAX_SHOWCASE}
          items={all.map((src, i) => ({ id: `${i}-${src.slice(-24)}`, src, badge: i === 0 ? "Main" : undefined }))}
          onUpload={(f) => void upload(f)} onReplace={(i, f) => void (i === 0 ? pickMain(f) : swap(i - 1, f))} onRemove={removeAt}
          actions={(i) => (i > 0 ? [{ label: "Make it the main one", run: () => makeMain(i - 1) }] : [])} />
        {problem && <Note tone="warn">{problem}</Note>}
        {d.cover && (
          <>
            {more.length > 0 && (d.photoStyle === "polaroid" || d.photoStyle === "scatter") && <p className="b2-small b2-tip"><Icon name="images" className="" />With this photo style, your first three photos show together, still.</p>}
            {more.length > 0 && d.photoStyle !== "polaroid" && d.photoStyle !== "scatter" && (
              <div className="b2-field">
                <span className="b2-label">How they change</span>
                <Chips label="How the photos change" small value={d.heroMotion ?? "zoomin"} options={HERO_MOTIONS.map((m) => ({ key: m.key, label: m.name }))}
                  onChange={(k) => k && update((x) => ({ ...x, heroMotion: k as HeroMotion }))} />
                {!d.motion && <Note tone="warn">Turn on <strong>Animation</strong> (the Animation button above) to show them all. Until then, only the main photo shows.</Note>}
              </div>
            )}
            {/* A round photo is always filled, so there's nothing to choose. */}
            {centredShape(d.photoStyle, d.border) !== "circle" && (
              <div className="b2-field">
                <span className="b2-label">How they fit</span>
                <Chips label="How the photo fits" small value={d.coverFit} options={COVER_FITS.map((f) => ({ key: f.key, label: f.name, icon: (f.key === "fill" ? "image" : "frame") as IconName }))}
                  onChange={(k) => k && update((x) => ({ ...x, coverFit: k as CoverFit }))} />
              </div>
            )}
          </>
        )}
      </Section>
      {!(wreathOf(d.photoRing) && centredShape(d.photoStyle, d.border) === "circle") && <Section icon="sparkle" title="Around the photo" line="A gentle moving touch, in your event's colours.">
        {(() => {
          // A memorial keeps only the quiet ones. A choice that doesn't suit the
          // shape is greyed, never swapped for another shape (1 Dec 2026).
          const memorial = !!eventType(d.eventType)?.sensitive;
          const rings = PHOTO_RINGS.filter((r) => !wreathOf(r.key) && (!memorial || r.quiet));
          const cur = wreathOf(d.photoRing) ? null : photoRingOf(d.photoRing);
          const curInfo = PHOTO_RINGS.find((r) => r.key === cur);
          const shape = PHOTO_STYLES.find((p) => p.key === centredShape(d.photoStyle, d.border))?.name ?? "this";
          const someGrey = rings.some((r) => !ringFits(r.key, centredShape(d.photoStyle, d.border)));
          return (
            <>
              <Chips label="Around the photo" small value={cur && rings.some((r) => r.key === cur) ? cur : ""}
                options={[{ key: "", label: "None", icon: "close" as IconName }, ...rings.map((r) => ({ key: r.key, label: r.name, icon: RING_ICON[r.key], dim: !ringFits(r.key, centredShape(d.photoStyle, d.border)) }))]}
                onChange={(k) => {
                  const info = PHOTO_RINGS.find((r) => r.key === k);
                  if (!info || ringFits(info.key, centredShape(d.photoStyle, d.border))) return update((x) => ({ ...x, photoRing: k ?? "" }));
                  const to = info.shapes.find((s) => !isStationery(d.border) || !EDGE_PHOTO_STYLES.includes(s)) ?? "arch";
                  const toName = PHOTO_STYLES.find((p) => p.key === to)?.name ?? "Arch";
                  ask({ title: `${info.name} needs another photo shape`, why: `It isn’t shown round the ${shape} shape.`, use: `Use it with the ${toName} shape`,
                    keep: `Keep the ${shape} shape`, run: () => apply({ photoStyle: to, photoRing: info.key }, "photo effect") });
                }} />
              <p className="b2-small">{curInfo ? curInfo.line : "Nothing moving round the photo."}
                {curInfo && !ringFits(curInfo.key, centredShape(d.photoStyle, d.border)) && ` It isn't shown with the ${shape} shape: pick another photo style (${curInfo.shapes.map((k) => PHOTO_STYLES.find((p) => p.key === k)?.name).join(", ")}) or another effect.`}
                {someGrey && ` Faded ones need another photo shape. Tap one to see.`}</p>
            </>
          );
        })()}
      </Section>}
    </>
  );
}

function Colours() {
  const { d, update } = useB2();
  const { apply, ask } = useContext(ChangeContext);
  const [all, setAll] = useState(false);
  const t = eventType(d.eventType);
  const border = d.border as BorderKey;
  const misfit = (p: (typeof PALETTES)[number]) => (d.palette === p.key ? null : paletteMisfit(d.eventType, border, d.backdrop, p));
  // Suggested: this kind's own colours, those in its looks, and the popular ones. Those that suit come first.
  const picks = ([...new Set([t?.palette, ...looksFor(d.eventType).map((l) => l.palette), ...PALETTES.filter((p) => p.tag === "popular").map((p) => p.key), ...PALETTES.filter((p) => p.family === "Luxe").slice(0, 4).map((p) => p.key), d.palette])]
    .map((key) => PALETTES.find((p) => p.key === key)).filter(Boolean) as (typeof PALETTES)[number][]);
  // twelve that suit (the chosen one always among them), then up to three faded ones, so they can be seen
  const fitting = picks.filter((p) => !misfit(p));
  const first = fitting.slice(0, 12);
  const worn = fitting.find((p) => p.key === d.palette);
  if (worn && !first.includes(worn)) first[first.length - 1] = worn;
  const suggested = [...first, ...picks.filter((p) => misfit(p)).slice(0, 3)];
  const swatch = (p: (typeof PALETTES)[number]) => {
    const m = misfit(p);
    return (
      <button key={p.key} type="button" role="radio" aria-checked={d.palette === p.key} className="b2-palette" data-dim={m ? "" : undefined}
        onClick={() => {
          if (!m) return apply({ palette: p.key, wash: p.wash ?? d.wash }, "colours");
          ask(misfitAsk(`${p.name} needs one more change`, m, () => apply({ ...m.next, wash: p.wash ?? d.wash }, "colours")));
        }}>
        <span className="b2-palette-sw" style={{ background: p.gradient ?? `linear-gradient(135deg, ${p.main} 0 50%, ${p.accent} 50% 75%, ${p.soft} 75%)` }} aria-hidden="true" />
        <span>{p.name}</span>
      </button>
    );
  };
  // Your own colour is light paper with your colour on it: whatever can't take that goes, with Undo.
  const own = (color: string) => {
    const m = paletteMisfit(d.eventType, border, d.backdrop, paletteFor("custom", color));
    if (m) apply({ ...m.next, palette: "custom", customColor: color }, "colours");
    else update((x) => ({ ...x, customColor: color, palette: "custom" }));
  };
  return (
    <Section icon="palette" title="Colours" line="Every set is checked so the words stay easy to read.">
      {(all ? PALETTES : suggested).some(misfit) && <p className="b2-small b2-tip"><Icon name="info" className="" />Faded colours don’t suit your design. Tap one to see the fix.</p>}
      {!all ? (
        <div className="b2-palettes" role="radiogroup" aria-label="Suggested colours">{suggested.map(swatch)}</div>
      ) : PALETTE_FAMILIES.map((family) => (
        <div key={family} style={{ display: "grid", gap: 8 }}>
          <p className="b2-kicker">{family === "in2min2" ? "in2min2 colours" : family}</p>
          <div className="b2-palettes" role="radiogroup" aria-label={`${family} colours`}>{PALETTES.filter((p) => p.family === family).map(swatch)}</div>
        </div>
      ))}
      <label className="b2-row" style={{ cursor: "pointer" }}>
        <span className="b2-ico" style={{ background: d.customColor }} aria-hidden="true" />
        <span className="b2-grow"><strong>Your own colour{d.palette === "custom" ? " ✓" : ""}</strong><small>The text colour is picked for you</small></span>
        <input type="color" value={d.customColor} aria-label="Your own colour" className="b2-colour"
          onChange={(e) => own(e.target.value)} onClick={() => { if (d.palette !== "custom") own(d.customColor); }} />
      </label>
      <button type="button" className="b2-btn b2-quiet" onClick={() => setAll((v) => !v)}><Icon name="palette" className="" />{all ? "Show only the suggestions" : `Show all ${PALETTES.length} colour sets`}</button>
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

// Backgrounds (owner, 19 Nov 2026; as swatches under the little card, 20 Dec 2026). Picking one also picks
// letter colours that read well on it; the three with a frame painted in drop the border so the two don't clash.
function Backgrounds() {
  const { d } = useB2();
  const { apply, ask } = useContext(ChangeContext);
  const sensitive = !!eventType(d.eventType)?.sensitive;
  const border = d.border as BorderKey;
  const current = backdropFor(d.border, d.backdrop)?.key;
  const faded = BACKDROPS.some((b) => backdropMisfit(d.eventType, border, b));
  return (
    <Section icon="image" title="Background" line="Behind your words. The colours change to suit it; you can still change them after.">
      {sensitive && <Note>Some of these are bright and festive. For a memorial, a plain background is usually kinder.</Note>}
      {faded && <p className="b2-small b2-tip"><Icon name="info" className="" />Faded ones don’t suit your border. Tap one to see the fix.</p>}
      <div className="b2-bgtiles" role="radiogroup" aria-label="No background">
        <button type="button" role="radio" aria-checked={!current} className="b2-bgtile" onClick={() => apply({ backdrop: undefined }, "background")}>
          <i aria-hidden="true" />
          <span>None</span>
        </button>
      </div>
      {BACKDROP_GROUPS.map((g) => (
        <div key={g.key} style={{ display: "grid", gap: 10 }}>
          <span className="b2-label">{g.name}</span>
          <div className="b2-bgtiles" role="radiogroup" aria-label={`${g.name} backgrounds`}>
            {BACKDROPS.filter((b) => b.group === g.key).map((b) => {
              const m = backdropMisfit(d.eventType, border, b);
              return (
                <button key={b.key} type="button" role="radio" aria-checked={current === b.key} className="b2-bgtile" data-dim={m ? "" : undefined}
                  onClick={() => (m
                    ? ask(misfitAsk(`${b.name} needs one more change`, m, () => apply(m.next, "background")))
                    : apply({ backdrop: b.key, palette: b.palette, border: b.frame ? "none" : d.border }, "background"))}>
                  <i aria-hidden="true" style={{ background: b.css ? backdropImage(b) : `${backdropImage(b)} center / cover` }} />
                  <span>{b.name}</span>
                  {m && <small>{m.short}</small>}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </Section>
  );
}

const FIRST_BORDERS = 8;   // suggestions shown before "See all"

function Borders() {
  const { d, now } = useB2();
  const { apply, ask } = useContext(ChangeContext);
  // One group at a time (owner, 21 Dec 2026): first the kind's suggestions, then a button for each style.
  const [group, setGroup] = useState("");
  const [all, setAll] = useState(false);
  const t = eventType(d.eventType);
  const suggested: string[] = t?.borders ?? ["none"];
  const pickable = pickableBorders(d.border);
  const rank = (key: string) => (suggested.indexOf(key) + 1) || suggested.length + 1;
  const inOrder = (keys: string[]) => pickable.filter((b) => keys.includes(b.key)).sort((a, b) => rank(a.key) - rank(b.key));
  const mine = inOrder(suggested);
  const style = BORDER_GROUPS.find((g) => g.key === group);
  const list = style ? inOrder(style.borders) : all ? mine : mine.slice(0, FIRST_BORDERS);
  // The border you're wearing is always in view, so you don't lose it.
  const worn = list.some((b) => b.key === d.border) ? undefined : pickable.find((b) => b.key === d.border);
  const shown = worn ? [worn, ...list] : list;
  const data = toViewData(d);
  const dark = !!data.palette.dark;
  const misfit = (key: BorderKey) => (d.border === key ? null : borderMisfit(d.eventType, d.border as BorderKey, dark, d.backdrop, key));
  return (
    <Section icon="frame" title="Border" line="Pick a style, then tap a border. Each takes your colours.">
      <div className="b2-chips" role="radiogroup" aria-label="Border style">
        {[{ key: "", name: "Suggested", icon: "star" as const, count: Math.min(mine.length, FIRST_BORDERS) }, ...BORDER_GROUPS.map((g) => ({ ...g, count: inOrder(g.borders).length }))].map((g) => (
          <button key={g.key} type="button" role="radio" aria-checked={group === g.key} className="b2-chip b2-chip-sm" onClick={() => setGroup(g.key)}>
            <Icon name={g.icon} className="" />{g.name}<small>{g.count}</small>
          </button>
        ))}
      </div>
      {shown.some((b) => misfit(b.key)) && <p className="b2-small b2-tip"><Icon name="info" className="" />Faded borders don’t suit your colours or background. Tap one to see the fix.</p>}
      <div className="b2-cardgrid" role="radiogroup" aria-label="Border">
        {shown.map((b) => {
          const m = misfit(b.key);
          // a faded one is pictured as it would be after the fix, so the border itself can be seen
          const view = m ? toViewData({ ...d, border: m.next.border, palette: m.next.palette ?? d.palette, backdrop: m.next.backdrop }) : { ...data, border: b.key };
          return (
            <button key={b.key} type="button" role="radio" aria-checked={d.border === b.key} className="b2-cardpick" data-dim={m ? "" : undefined}
              onClick={() => (m
                ? ask(misfitAsk(`${b.name} needs one more change`, m, () => apply({ border: m.next.border, backdrop: m.next.backdrop, ...(m.next.palette ? { palette: m.next.palette } : {}) }, "border")))
                : apply({ border: b.key }, "border"))}>
              <span className="b2-cardpick-view" aria-hidden="true"><EventView data={view} view="card" now={now} thumb /></span>
              <span className="b2-cardpick-label">
                {b.name}
                {/* a mark only: nothing is locked until payments start (owner, 3 Dec 2026) */}
                {b.premium && <span className="b2-crown" role="img" aria-label="Premium" title="Premium"><Icon name="crown" className="" /></span>}
              </span>
              {m && <small>{m.short}</small>}
            </button>
          );
        })}
      </div>
      {!style && mine.length > FIRST_BORDERS && (
        <button type="button" className="b2-btn b2-quiet" onClick={() => setAll((v) => !v)}><Icon name="frame" className="" />{all ? "Show fewer" : `See all ${mine.length} suggestions${t ? ` for ${t.label.toLowerCase()}` : ""}`}</button>
      )}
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

function Animation() {
  const { d, update } = useB2();
  const sensitive = !!eventType(d.eventType)?.sensitive;
  return (
    <Section icon="sparkle" title="Animation" line="Your invitation comes gently to life. Phones set to reduce motion never see it.">
      <Toggle label="Animation on" line="A slow zoom on the photo and a few small moments"
        checked={d.motion} onChange={(v) => update((x) => ({ ...x, motion: v }))} />
      {d.motion && !sensitive && (
        <div className="b2-field">
          <span className="b2-label">Falling over the page</span>
          <Chips label="Falling over the page" small value={d.effect} options={EFFECTS.map((f) => ({ key: f.key, label: f.name }))}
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
                  onClick={() => update((x) => ({ ...x, envShape: o.key }))}><i className="b2-envshape" data-tall={o.key ? "" : undefined} aria-hidden="true" />{o.label}</button>
              ))}
            </div>
            <p className="b2-small b2-tip"><Icon name="envelope" className="" />{ENVELOPE_SHAPES.find((o) => o.key === (envelopeShapeOf(d.envShape) ?? ""))?.line}.</p>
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
            <p className="b2-small b2-tip"><Icon name="envelope" className="" />{ENVELOPE_SEALS.find((o) => o.key === (envelopeSealOf(d.envSeal) ?? ""))?.line}. Tap “See the envelope” to watch it open.</p>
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
        <p className="b2-small b2-tip"><Icon name="music" className="" />Free-to-use music from Pixabay. More tunes are coming; you can&apos;t add your own song yet, because songs need a licence to be played to guests.</p>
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
