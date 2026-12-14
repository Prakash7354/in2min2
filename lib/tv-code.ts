// in2min2.com/tv (owner, 29 Nov 2026): the short way onto a TV. On any TV or
// laptop browser, go to in2min2.com/tv, type the event's code (the same five
// letters and numbers as in2min2.com/e/{code}) and the photo wheel opens;
// "Slideshow" opens one photo at a time. The word `demo` opens the demo
// (lib/tv-demo.ts). Private events are left for later: their TV link still
// comes from the builder, because it carries the photo key.

import { DEMO_CODE } from "@/lib/tv-demo";
import { resolveShortCode } from "@/lib/short-code";
import { wallPath } from "@/lib/photos";

// "phone" is a guest on their own phone (owner, 14 Dec 2026): the photos page, to watch and add.
export type TvShow = "wheel" | "slideshow" | "phone";
export type TvTarget = { kind: "demo" } | { kind: "event"; path: string } | { kind: "none"; code: string } | { kind: "slow"; code: string };

export const TV_SLOW = "Too many wrong codes. Please wait a little while, then try again.";

// What was typed, made tidy: spaces gone, small letters, and if a whole
// address was typed (in2min2.com/e/ab3k9) only the code at the end.
export function tidyCode(raw: string): string {
  return (raw.trim().toLowerCase().replace(/\s+/g, "").split(/[/?#]/).filter(Boolean).pop() ?? "").slice(0, 24);
}

export const asShow = (v: string | string[] | undefined): TvShow => (v === "slideshow" || v === "phone" ? v : "wheel");

export async function tvTarget(raw: string, show: TvShow): Promise<TvTarget> {
  const code = tidyCode(raw);
  if (code === DEMO_CODE) return { kind: "demo" };
  const hit = code ? await resolveShortCode(code) : null;
  if (hit === "slow") return { kind: "slow", code };
  if (!hit) return { kind: "none", code };
  if (show === "phone") return { kind: "event", path: wallPath(hit.type, hit.slug) };
  return { kind: "event", path: wallPath(hit.type, hit.slug, null, "tv", show === "wheel" ? "wheel" : undefined) };
}
