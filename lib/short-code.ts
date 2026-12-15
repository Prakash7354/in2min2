// Short code → event address, for /e/{code} and /tv (server only). Wrong codes
// are limited per connection (0026_short_code_limit.sql, find_short_code), so
// codes can't be guessed until one opens somebody's page.
//
// The database never gets the visitor's internet address: it gets an HMAC of
// it, made with the server's secret key.

import { headers } from "next/headers";
import { cache } from "react";
import { recordError } from "@/lib/ops";
import { getPublicEvent } from "@/lib/public-event";
import { SUPABASE_URL } from "@/lib/supabase/config";
import { rpc } from "@/lib/supabase/rest";

export type ShortCodeHit = { type: string; slug: string };
export type ShortCodeAnswer = ShortCodeHit | "slow" | null;

// An IPv6 line has a whole block of addresses to itself (the first four
// groups), so the block is counted, not the single address.
export function connectionOf(ip: string): string {
  if (!ip.includes(":") || ip.includes(".")) return ip;
  const [head, tail] = ip.toLowerCase().split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const groups = tail === undefined ? left : [...left, ...Array<string>(Math.max(0, 8 - left.length - right.length)).fill("0"), ...right];
  return groups.slice(0, 4).map((g) => parseInt(g, 16).toString(16)).join(":");
}

export async function scrambled(value: string, key: string): Promise<string> {
  const enc = new TextEncoder();
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", k, enc.encode(value));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

export const resolveShortCode = cache(async (code: string): Promise<ShortCodeAnswer> => {
  if (!/^[a-z0-9]{3,12}$/i.test(code)) return null;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (key) {
    // Cloudflare sets this itself; a visitor can't fake it. Not there on a laptop.
    const ip = (await headers()).get("cf-connecting-ip") ?? "local";
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/find_short_code`, {
      method: "POST",
      // New secret keys (sb_secret_…) go in "apikey" only; an older service_role key also as a Bearer token.
      headers: { apikey: key, "content-type": "application/json", ...(key.startsWith("eyJ") ? { authorization: `Bearer ${key}` } : {}) },
      body: JSON.stringify({ p_code: code, p_visitor: await scrambled(connectionOf(ip), key) }),
      cache: "no-store",
    }).catch(() => null);
    if (res?.ok) {
      const data = (await res.json()) as ShortCodeHit | { slow: true } | null;
      return data && "slow" in data ? "slow" : data;
    }
    // 404 is "0026 hasn't been run yet". Anything else is worth an alert.
    if (res?.status !== 404) await recordError("short code", `find_short_code failed (${res?.status ?? "no answer"})`);
  } else if (process.env.NODE_ENV === "production") {
    await recordError("short code", "SUPABASE_SECRET_KEY is not set, so short codes are not limited");
  }
  // The older lookup, which only works until 0026 has been run.
  const r = await rpc<ShortCodeHit | null>("resolve_short_code", { p_code: code });
  return r.ok ? r.data : null;
});

// A code must never give away a private event's address, which holds names
// (owner, 14 Dec 2026): only a guest's own link (?g=) gets through. A closed
// page goes no further either, as we can no longer tell whether it was private.
// If the event can't be read, the answer is "missing": shut, not open.
export async function shortCodeDoor(hit: ShortCodeHit, token?: string): Promise<"open" | "private" | "closed" | "missing"> {
  const page = await getPublicEvent(hit.type, hit.slug, token);
  if (page.kind === "event") return "open";
  return page.kind === "ended" ? "closed" : page.kind;
}
