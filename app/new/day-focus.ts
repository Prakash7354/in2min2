"use client";

// Which part of the "On the day page" the host has open, so the preview beside
// it (side.tsx, panels/preview.tsx) shows the same tab (owner, 10 Dec 2026:
// "the host knows easily where am I now").

import { useEffect, useRef, useSyncExternalStore, type RefObject } from "react";
import type { DayTab } from "@/components/event/day-tabs";

export type DayPart = DayTab["id"];
let part: DayPart = "welcome";
const listeners = new Set<() => void>();

export function setDayPart(next: DayPart) {
  if (next === part) return;
  part = next;
  listeners.forEach((f) => f());
}
export function useDayPart(): DayPart {
  return useSyncExternalStore((f) => { listeners.add(f); return () => { listeners.delete(f); }; }, () => part, () => "welcome");
}
export const DAY_PART_NAMES: Record<DayPart, string> = { welcome: "Welcome", programme: "Programme", menu: "Menu", live: "Live" };

// The same for the "After the day page": the preview scrolls to the open part.
export type AfterPart = "words" | "photos" | "sign" | "comments";
let afterPart: AfterPart = "words";
export function setAfterPart(next: AfterPart) {
  if (next === afterPart) return;
  afterPart = next;
  listeners.forEach((f) => f());
}
export function useAfterPart(): AfterPart {
  return useSyncExternalStore((f) => { listeners.add(f); return () => { listeners.delete(f); }; }, () => afterPart, () => "words");
}

// The box the host is typing in, so the preview goes there and outlines it
// (19 Dec 2026: "it gets lost on the long invitation"). The names match
// data-part in event-view.tsx.
export type EditPart = "headline" | "message" | "story" | "note" | "thanks" | "names" | "parents" | "family" | "credit";
let editPart: EditPart | null = null;
export function setEditPart(next: EditPart | null) {
  if (next === editPart) return;
  editPart = next;
  listeners.forEach((f) => f());
}
export function useEditPart(): EditPart | null {
  return useSyncExternalStore((f) => { listeners.add(f); return () => { listeners.delete(f); }; }, () => editPart, () => null);
}

// Inside a preview `box` that scrolls: outline the part being typed in, and
// bring it to the middle when it changes (not on every letter).
export function useShowPart(box: RefObject<HTMLElement | null>, on: boolean) {
  const part = useEditPart();
  const shown = useRef<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    const root = box.current;
    if (!root) return;
    const at = on && part ? root.querySelector<HTMLElement>(`[data-part="${part}"]`) : null;
    root.querySelectorAll("[data-editing]").forEach((el) => { if (el !== at) el.removeAttribute("data-editing"); });
    if (!at) { shown.current = null; return; }
    at.setAttribute("data-editing", "");
    if (shown.current === part) return;
    // Move only the nearest thing that scrolls (the side preview or the sheet), never the form beside it.
    const go = () => {
      let sc: HTMLElement | null = at.parentElement;
      while (sc && !(sc.scrollHeight > sc.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
      const a = at.getBoundingClientRect();
      const page = !sc || sc === document.body || sc === document.documentElement;
      const b = page ? { top: 0, height: window.innerHeight } : sc!.getBoundingClientRect();
      (page ? window : sc!).scrollBy({ top: a.top - b.top - Math.max(24, (b.height - a.height) / 2), behavior: "smooth" });
    };
    // Not cleared when the screen redraws, or a redraw would cancel the move.
    window.clearTimeout(timer.current);
    // Remembered only once it has moved: a preview that has just opened may be redrawn first.
    timer.current = window.setTimeout(() => { shown.current = part; go(); }, 300);
  });
}

// The stage being built (1 Invitation, 2 On the day, 3 After), under the same
// names as the three cards on Home, so every preview shows what's being worked
// on (owner, 10 Dec 2026).
export type Stage = "page" | "live" | "after";
export const STAGES: { key: Stage; label: string; tone: "plum" | "pine" | "burgundy" }[] = [
  { key: "page", label: "1 · Invitation", tone: "plum" },
  { key: "live", label: "2 · On the day", tone: "pine" },
  { key: "after", label: "3 · After", tone: "burgundy" },
];
let stage: Stage = "page";
export function setStage(next: Stage) {
  if (next === stage) return;
  stage = next;
  listeners.forEach((f) => f());
}
export function useStage(): Stage {
  return useSyncExternalStore((f) => { listeners.add(f); return () => { listeners.delete(f); }; }, () => stage, () => "page");
}
// Opening one of these screens says which stage is being built. Words and
// Photos serve two stages, so the tile that opened them decides.
export function useStageFromPanel(panel: string | null) {
  useEffect(() => {
    if (panel !== "preview") setEditPart(null);
    if (panel === "plan" || panel === "announce") setStage("live");
    else if (panel === "after") setStage("after");
    else if (panel === "look" || panel === "people" || panel === "details" || panel === "guests" || panel === "replies") setStage("page");
  }, [panel]);
}
