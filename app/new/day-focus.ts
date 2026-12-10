"use client";

// Which part of the "On the day page" the host has open, so the preview beside
// it (side.tsx, panels/preview.tsx) shows the same tab (owner, 10 Dec 2026:
// "the host knows easily where am I now").

import { useSyncExternalStore } from "react";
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
