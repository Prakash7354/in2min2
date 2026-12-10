"use client";

// Which part of the "On the day page" the host has open, so the preview beside
// it (side.tsx, panels/preview.tsx) shows the same tab (owner, 10 Dec 2026:
// "the host knows easily where am I now").

import { useEffect, useSyncExternalStore } from "react";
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
    if (panel === "plan" || panel === "announce") setStage("live");
    else if (panel === "after") setStage("after");
    else if (panel === "look" || panel === "people" || panel === "details" || panel === "guests" || panel === "replies") setStage("page");
  }, [panel]);
}
