"use client";

import { useSyncExternalStore } from "react";
import { seasonOn, type Season } from "@/lib/season";

const never = () => () => {};

// The page is made at deploy time, so it starts with that day's season
// (`madeAt`) and the visitor's own date takes over once it is running.
export function useSeason(madeAt: number): Season {
  return useSyncExternalStore(never, () => seasonOn(Date.now()), () => seasonOn(madeAt));
}
