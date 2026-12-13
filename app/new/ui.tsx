"use client";

// Shared pieces of Design 2.0 (/new): the light/dark switch, the top bars,
// the bottom sheet, quick-choice chips, switches, fields and short messages.
// Motion (motion.dev, MIT; approved by the owner 15 Nov 2026) gives the
// springy movement; it follows the phone's "reduce motion" setting.

import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useDragControls } from "motion/react";
import { Icon, type IconName } from "@/components/icons";
import { TapHand } from "@/components/tap-hand";
import type { Panel } from "./nav";
import { lockScroll } from "@/lib/scroll-lock";

export const spring = { type: "spring", stiffness: 420, damping: 38, mass: 0.9 } as const;

// Each area has its own colour (owner, 19 Nov 2026: more colour, and easier
// to tell which is which). Since 8 Dec 2026 the colours come in six groups of
// jobs, so people know which part of the builder they are in (owner: premium,
// structured by section): plum is your invitation, teal your guests, pine the
// day, burgundy memories, slate behind the scenes, gold going live. The colours
// themselves are the --tone-* tokens in new.css (deep in the light look,
// brighter in the dark one), so one place changes them for both.
export type Tone = "plum" | "teal" | "pine" | "burgundy" | "slate" | "gold";
export const PANEL_TONE: Record<Panel, Tone> = {
  // The three stages: 1 the invitation, 2 on the day, 3 after (owner, 10 Dec 2026).
  words: "plum", after: "burgundy", look: "plum", people: "plum", details: "plum", guests: "plum", replies: "plum",
  plan: "pine", photos: "pine", announce: "pine",
  settings: "slate",
  publish: "gold", preview: "gold",
};
export const TONE_GROUP: Record<Tone, string> = {
  plum: "1 · Invitation", teal: "Your guests", pine: "2 · On the day", burgundy: "3 · After the day", slate: "Behind the scenes", gold: "Go live",
};
// The style that gives an area's colour (and the right colour for words on it) to everything inside.
export function toneStyle(tone: Tone): CSSProperties {
  return { "--b2-hue": `var(--tone-${tone})`, "--b2-on-hue": tone === "gold" ? "#1b1a2e" : "#fff", "--b2-eyebrow": tone === "gold" ? "#1b1a2e" : "#f7e8b8" } as CSSProperties;
}

// ── Hints: a hand showing where to tap or swipe, until it's been done once ──
export const HAND = "#FFC94A";   // the builder's hand: gold, so it isn't mistaken for words
// Kept on this phone (localStorage), so each hint shows only to newcomers.
const HINTS_KEY = "in2min2.hints";
const HINTS_EVENT = "b2-hints";
function hintsDone(): string {
  try { return window.localStorage.getItem(HINTS_KEY) ?? ""; } catch { return ""; }
}
export function hintDone(id: string): boolean {
  return hintsDone().split(",").includes(id);
}
export function markHint(id: string) {
  const done = hintsDone().split(",").filter(Boolean);
  if (done.includes(id)) return;
  try { window.localStorage.setItem(HINTS_KEY, [...done, id].join(",")); } catch { /* private mode: it shows again next time */ }
  window.dispatchEvent(new Event(HINTS_EVENT));
}
export function useHint(id: string): boolean {
  const done = useSyncExternalStore(
    (fn) => { window.addEventListener(HINTS_EVENT, fn); return () => window.removeEventListener(HINTS_EVENT, fn); },
    hintsDone, () => id,   // the server never shows hints
  );
  return !done.split(",").includes(id);
}
// Put it inside the thing to tap (which needs position: relative), and call
// markHint(id) when it's tapped. `kind="swipe"` moves side to side.
export function Hint({ id, label, kind = "tap", style }: { id: string; label: string; kind?: "tap" | "swipe"; style?: CSSProperties }) {
  const show = useHint(id);
  if (!show) return null;
  return (
    <span className="b2-hint" data-kind={kind} style={style} aria-hidden="true">
      <span className="b2-hint-label">{label}</span>
      <span className="b2-hint-hand"><span className="b2-hint-ripple" /><TapHand fill={HAND} /></span>
    </span>
  );
}

// The in2min2 logo in the app bar: the light look shows the lockup made for light paper, the dark look its twin.
export function Brand() {
  return (
    <span className="b2-brand">
      {/* eslint-disable @next/next/no-img-element -- the logo, already sized; each look shows its own */}
      <img className="b2-logo-light" src="/brand/in2min2-logo-lockup.svg" alt="in2min2" width={1763} height={620} />
      <img className="b2-logo-dark" src="/brand/in2min2-logo-lockup-dark.svg" alt="" width={1763} height={620} aria-hidden="true" />
      {/* eslint-enable @next/next/no-img-element */}
    </span>
  );
}

// ── Light or dark ──
type Theme = "dark" | "light";
const EVENT = "b2-theme";
function readTheme(): Theme {
  const el = document.getElementById("b2");
  return el?.dataset.theme === "dark" ? "dark" : "light";   // light unless someone chose dark (8 Dec 2026)
}
function subscribe(fn: () => void) {
  window.addEventListener(EVENT, fn);
  return () => window.removeEventListener(EVENT, fn);
}
export function useTheme(): [Theme, () => void] {
  const theme = useSyncExternalStore(subscribe, readTheme, () => "light" as Theme);
  const toggle = useCallback(() => {
    const next: Theme = readTheme() === "dark" ? "light" : "dark";
    const el = document.getElementById("b2");
    if (el) el.dataset.theme = next;
    try { window.localStorage.setItem("in2min2.theme", next); } catch { /* fine */ }
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return [theme, toggle];
}

export function ThemeButton() {
  const [theme, toggle] = useTheme();
  return (
    <button type="button" className="b2-round" onClick={toggle} aria-label={theme === "dark" ? "Switch to the light look" : "Switch to the dark look"}>
      <Icon name={theme === "dark" ? "sun" : "moon"} className="" />
    </button>
  );
}

// ── Top bar: back, progress ("Step 3 of 6") or a title, and one button on the right ──
export function TopBar({ step, of, title, onBack, right }: {
  step?: number; of?: number; title?: string; onBack?: () => void; right?: ReactNode;
}) {
  return (
    <header className="b2-top">
      {onBack ? (
        <button type="button" className="b2-round" onClick={onBack} aria-label="Back"><Icon name="back" className="" /></button>
      ) : <span />}
      {step && of ? (
        <div className="b2-progress" role="progressbar" aria-valuemin={1} aria-valuemax={of} aria-valuenow={step} aria-label={`Step ${step} of ${of}`}>
          <small>Step {step} of {of}</small>
          <div className="b2-bar"><i style={{ width: `${(step / of) * 100}%` }} /></div>
        </div>
      ) : title ? <p className="b2-toptitle">{title}</p> : <span />}
      {right ?? <ThemeButton />}
    </header>
  );
}

// A round button with an optional number on it (the bell).
export function RoundButton({ icon, label, badge, onClick, children }: {
  icon?: IconName; label: string; badge?: number; onClick: () => void; children?: ReactNode;
}) {
  return (
    <button type="button" className="b2-round" onClick={onClick} aria-label={badge ? `${label} (${badge})` : label}>
      {children ?? (icon && <Icon name={icon} className="" />)}
      {!!badge && <span className="b2-badge" aria-hidden="true">{badge > 9 ? "9+" : badge}</span>}
    </button>
  );
}

// ── Bottom sheet: slides up; drag down, tap outside or press Escape to close ──
export function Sheet({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const id = useId();
  const drag = useDragControls();
  const heading = useRef<HTMLHeadingElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; }, [onClose]);
  useEffect(() => {
    if (!open) return;
    const back = document.activeElement as HTMLElement | null;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") closeRef.current(); };
    window.addEventListener("keydown", key);
    const unlock = lockScroll();
    const t = window.setTimeout(() => heading.current?.focus(), 50);
    return () => {
      window.removeEventListener("keydown", key);
      unlock();
      window.clearTimeout(t);
      back?.focus?.();
    };
  }, [open]);
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div key="overlay" className="b2-overlay" onClick={onClose}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.div key="sheet" className="b2-sheet" role="dialog" aria-modal="true" aria-labelledby={id}
            initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={spring}
            drag="y" dragControls={drag} dragListener={false} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => { if (info.offset.y > 110 || info.velocity.y > 600) onClose(); }}>
            {/* Drag the top of the sheet down to close it; the rest scrolls as normal. */}
            <div className="b2-sheethead" onPointerDown={(e) => drag.start(e)}>
              <span className="b2-handle" aria-hidden="true" />
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                <h2 id={id} ref={heading} tabIndex={-1} className="b2-h2" style={{ outline: "none" }}>{title}</h2>
                <button type="button" className="b2-round" onClick={onClose} onPointerDown={(e) => e.stopPropagation()} aria-label="Close"><Icon name="close" className="" /></button>
              </div>
            </div>
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ── A short message at the bottom ──
export function useToast(): [ReactNode, (m: string) => void] {
  const [msg, setMsg] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const say = useCallback((m: string) => {
    setMsg(m);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMsg(null), Math.min(7000, 2600 + m.length * 25));
  }, []);
  const node = (
    <AnimatePresence>
      {msg && (
        <motion.p key={msg} className="b2-toast" role="status"
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} transition={spring}>
          {msg}
        </motion.p>
      )}
    </AnimatePresence>
  );
  return [node, say];
}

// A small confetti burst in brand colours.
export function Pop() {
  const colours = ["#ffb627", "#a99dff", "#ff6b9a", "#4fe3a6", "#ffffff", "#6fb6ff"];
  return (
    <div className="b2-pop" aria-hidden="true">
      {Array.from({ length: 28 }, (_, i) => {
        const a = (i / 28) * Math.PI * 2;
        const r = 110 + ((i * 53) % 90);
        return (
          <i key={i} style={{
            background: colours[i % colours.length],
            ["--dx" as string]: `${Math.round(Math.cos(a) * r)}px`,
            ["--dy" as string]: `${Math.round(Math.sin(a) * r * 0.9 + 60)}px`,
            ["--r" as string]: `${(i * 67) % 360}deg`,
          }} />
        );
      })}
    </div>
  );
}

// ── Building blocks for the screens and panels ──

// Rendered straight into #b2 (not inside the sliding screen), so it stays
// fixed to the bottom of the phone while screens slide. `aside` sits to the
// left of the buttons (the live little card, see peek.tsx).
export function BottomBar({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  const bar = (
    <div className="b2-bottom">
      {aside ? <div data-aside="">{aside}<div className="b2-bottom-btns">{children}</div></div> : <div>{children}</div>}
    </div>
  );
  const root = typeof document !== "undefined" ? document.getElementById("b2") : null;
  return root ? createPortal(bar, root) : bar;
}

// A heading with its icon, then what's inside.
export function Section({ icon, title, line, children, action }: { icon?: IconName; title: string; line?: ReactNode; children?: ReactNode; action?: ReactNode }) {
  return (
    <section className="b2-section">
      <div className="b2-sectionhead">
        {icon && <span className="b2-sicon" aria-hidden="true"><Icon name={icon} className="" /></span>}
        <div style={{ display: "grid", gap: 2, flex: 1, minWidth: 0 }}>
          <h2 className="b2-title">{title}</h2>
          {line && <p className="b2-small">{line}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Field({ label, hint, aside, children }: { label: ReactNode; hint?: ReactNode; aside?: ReactNode; children: ReactNode }) {
  return (
    <label className="b2-field">
      <span className="b2-label" style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
        <span>{label}</span>
        {aside && <span style={{ fontVariantNumeric: "tabular-nums", fontWeight: 600 }}>{aside}</span>}
      </span>
      {children}
      {hint && <span className="b2-small">{hint}</span>}
    </label>
  );
}

// Quick choices: tap one (or tap it again to clear, when `clear` is set).
// A chip can carry an icon, and a short second line ("21 Nov" under "This Saturday").
export type ChipOption<K extends string> = { key: K; label: ReactNode; icon?: IconName; line?: ReactNode; disabled?: boolean };
export function Chips<K extends string>({ label, options, value, onChange, clear = false, small = false }: {
  label: string; options: ChipOption<K>[]; value: K | null | undefined; onChange: (k: K | null) => void; clear?: boolean; small?: boolean;
}) {
  return (
    <div className="b2-chips" role="radiogroup" aria-label={label}>
      {options.map((o) => {
        const on = value === o.key;
        return (
          <button key={o.key} type="button" role="radio" aria-checked={on} disabled={o.disabled} className={`b2-chip${small ? " b2-chip-sm" : ""}${o.line ? " b2-chip-two" : ""}`}
            onClick={() => onChange(on && clear ? null : o.key)}>
            {o.icon && <Icon name={o.icon} className="" />}
            {o.line ? <span className="b2-chiptext"><span>{o.label}</span><small>{o.line}</small></span> : o.label}
          </button>
        );
      })}
    </div>
  );
}

// Chips that add something each time (quick add); no "chosen" state.
export function AddChips({ label, items, onAdd }: { label: string; items: string[]; onAdd: (s: string) => void }) {
  if (!items.length) return null;
  return (
    <div className="b2-chips" role="group" aria-label={label}>
      {items.map((s) => (
        <button key={s} type="button" className="b2-chip b2-chip-sm" onClick={() => onAdd(s)}>
          <Icon name="plus" className="" />{s}
        </button>
      ))}
    </div>
  );
}

export function Toggle({ label, line, checked, onChange, icon, badge, missing, hint, disabled }: {
  label: string; line?: ReactNode; checked: boolean; onChange: (v: boolean) => void; icon?: IconName; badge?: ReactNode; missing?: boolean; hint?: ReactNode; disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className="b2-row b2-switchrow" data-missing={missing ? "" : undefined} style={hint ? { position: "relative" } : undefined}>
      {hint}
      {icon && <span className="b2-ico b2-ico-soft" aria-hidden="true"><Icon name={icon} className="" /></span>}
      <span className="b2-grow">
        <label htmlFor={id} style={{ cursor: "pointer" }}><strong>{label}</strong>{badge}</label>
        {line && <small>{line}</small>}
      </span>
      <button id={id} type="button" role="switch" aria-checked={checked} className="b2-switch" disabled={disabled} onClick={() => onChange(!checked)}>
        <span aria-hidden="true" />
      </button>
    </div>
  );
}

// After a try at publishing with things missing (B2 flagMissing): props that
// make an empty, needed box glow red, and the words under it.
export function useNeed(flag: boolean) {
  return (empty: boolean) => (flag && empty ? { "data-missing": "" } : {});
}
export function Needed({ show }: { show: boolean }) {
  return show ? <p className="b2-needed" role="alert"><Icon name="close" className="" />Needed to publish</p> : null;
}

export function Note({ tone = "info", children }: { tone?: "info" | "warn" | "ok"; children: ReactNode }) {
  return <p className="b2-note b2-tip" data-tone={tone} role={tone === "warn" ? "alert" : undefined}><Icon name={tone === "warn" ? "alert" : tone === "ok" ? "check" : "info"} className="" />{children}</p>;
}

// A tappable row with an icon, a label and a line, leading somewhere.
export function Row({ icon, label, line, onClick, href, here, tone, ink, end }: {
  icon: IconName; label: ReactNode; line?: ReactNode; onClick?: () => void; href?: string; here?: boolean; tone?: string; ink?: string; end?: ReactNode;
}) {
  const inner = (
    <>
      <span className="b2-ico" style={{ background: tone ?? "var(--b2-s3)", color: ink ?? (tone ? "#fff" : "var(--b2-text)") }} aria-hidden="true"><Icon name={icon} className="" /></span>
      <span className="b2-grow"><strong>{label}</strong>{line && <small>{line}</small>}</span>
      {end ?? <Icon name="next" className="size-5" />}
    </>
  );
  return href
    ? <a className="b2-row" href={href} target={here ? undefined : "_blank"} rel="noreferrer">{inner}</a>
    : <button type="button" className="b2-row" onClick={onClick}>{inner}</button>;
}

// The heading row of an AI card (violet icon, title, one line of help).
export function AiHead({ title, line }: { title: string; line?: ReactNode }) {
  return (
    <div className="b2-sectionhead">
      <span className="b2-sicon" aria-hidden="true"><Icon name="sparkle" className="" /></span>
      <div style={{ display: "grid", gap: 2, flex: 1, minWidth: 0 }}>
        <h2 className="b2-title">{title}</h2>
        {line && <p className="b2-small">{line}</p>}
      </div>
    </div>
  );
}

// A full-screen panel's heading line, under its top bar.
// The top of every area: a band in the area's own colour with its group name ("Your guests"),
// the icon, the title and a line of help, over a thin gold line.
export function PanelHead({ icon, title, line, group }: { icon: IconName; title: string; line?: ReactNode; group?: string }) {
  return (
    <header className="b2-band">
      <div className="b2-eyebrow">
        <span className="b2-sicon b2-sicon-lg" aria-hidden="true"><Icon name={icon} className="" /></span>
        {group && <span>{group}</span>}
      </div>
      <h1 className="b2-h1">{title}</h1>
      {line && <p className="b2-lead">{line}</p>}
    </header>
  );
}

// The little envelope on the "See what your guests get" buttons, sealed with the logo's heart.
export function HeartEnvelope() {
  return (
    <span className="b2-watch-env" aria-hidden="true">
      <svg viewBox="-150 -135 300 230">
        <path d="M0,95 C-40,60 -150,5 -150,-55 C-150,-105 -115,-135 -72,-135 C-40,-135 -12,-118 0,-90 C12,-118 40,-135 72,-135 C115,-135 150,-105 150,-55 C150,5 40,60 0,95Z" fill="currentColor" />
      </svg>
    </span>
  );
}
