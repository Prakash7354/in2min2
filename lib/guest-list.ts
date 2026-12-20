// The guest list, from the start of planning (0029; docs/PLAN-guest-list.md).
// It is part of the draft, so it works signed out (on this phone only). Signed
// in, each change is saved to the account: `unsaved` and `removed` hold what
// hasn't gone yet, so a second phone's additions are never written over.
// Publishing with Personal invitations moves it into Who's invited.

import type { SupabaseClient } from "@supabase/supabase-js";
import { splitTitle } from "./titles";

export type ListEntry = {
  id: string;
  name: string;        // a family, or for a group the person who will share the link
  size: number;        // how many people; for a group, about how many
  group?: string;      // the group's name: set for a group only
  note?: string;       // only the host sees it
  at: number;          // the order they were added
};
export type GuestList = { id: string; entries: ListEntry[]; unsaved: string[]; removed: string[]; inAccount?: boolean };
export type NewEntry = Omit<ListEntry, "id" | "at">;

export const LIST_MAX = 2000;

export const newList = (): GuestList => ({ id: crypto.randomUUID(), entries: [], unsaved: [], removed: [] });
export const listCount = (l: GuestList | undefined) => l?.entries.length ?? 0;
export const listPeople = (l: GuestList | undefined) => (l?.entries ?? []).reduce((n, e) => n + e.size, 0);
export const listWords = (entries: number, people: number) => `${entries} ${entries === 1 ? "entry" : "entries"} · ${people} ${people === 1 ? "person" : "people"}`;

const clamp = (n: number) => Math.min(Math.max(Math.round(n) || 1, 1), 500);
export function tidy(e: NewEntry): NewEntry {
  const group = e.group?.trim().slice(0, 80);
  const note = e.note?.trim().slice(0, 300);
  return { name: e.name.trim().slice(0, 120), size: clamp(e.size), ...(group ? { group } : {}), ...(note ? { note } : {}) };
}

// Pasted names, one per line; a number at the end is how many people: "Maya & family, 4".
export function parseLines(text: string): NewEntry[] {
  return text.split(/\n+/).map((l) => l.trim()).filter(Boolean).map((l) => {
    const m = /^(.*?)[,\s]+(\d{1,3})$/.exec(l);
    const name = m ? m[1] : l;
    return tidy({ name, size: m ? Number(m[2]) : splitTitle(name).title === "Mr & Mrs" ? 2 : 1 });
  }).filter((e) => e.name);
}

export function addEntries(list: GuestList | undefined, more: NewEntry[]): GuestList {
  const l = list ?? newList();
  const room = Math.max(0, LIST_MAX - l.entries.length);
  const made = more.slice(0, room).map((e, i) => ({ ...tidy(e), id: crypto.randomUUID(), at: Date.now() + i }));
  return { ...l, entries: [...l.entries, ...made], unsaved: [...l.unsaved, ...made.map((e) => e.id)] };
}
export function changeEntry(l: GuestList, id: string, to: NewEntry): GuestList {
  return { ...l, entries: l.entries.map((e) => (e.id === id ? { ...tidy(to), id, at: e.at } : e)), unsaved: [...l.unsaved.filter((x) => x !== id), id] };
}
export function removeEntry(l: GuestList, id: string): GuestList {
  return { ...l, entries: l.entries.filter((e) => e.id !== id), unsaved: l.unsaved.filter((x) => x !== id), removed: [...l.removed, id] };
}

// ───────── The account ─────────

type Row = { id: string; name: string; party_size: number; group_name: string | null; note: string | null; position: number };
const fromRow = (r: Row): ListEntry => ({ id: r.id, name: r.name, size: r.party_size, ...(r.group_name ? { group: r.group_name } : {}), ...(r.note ? { note: r.note } : {}), at: r.position });

export type Fail = { ok: false; message: string };
const failed = (e: { code?: string; message: string }): Fail => ({ ok: false, message: `${e.code ?? ""} ${e.message}`.trim() });

const chunks = <T,>(all: T[], n: number) => Array.from({ length: Math.ceil(all.length / n) }, (_, i) => all.slice(i * n, (i + 1) * n));

// Sends what hasn't been saved. Says which entries went, so the caller only
// forgets those (the host may have typed more meanwhile).
export async function pushList(sb: SupabaseClient, l: GuestList, about: { eventType: string | null; title: string }):
  Promise<{ ok: true; sent: ListEntry[]; removed: string[] } | Fail> {
  const head = await sb.from("guest_lists").upsert({ id: l.id, event_type: about.eventType, title: about.title.trim().slice(0, 120) || null });
  if (head.error) return failed(head.error);
  const waiting = new Set(l.unsaved);
  const sent = l.entries.filter((e) => waiting.has(e.id));
  for (const part of chunks(sent, 500)) {
    const r = await sb.from("guest_list_entries").upsert(part.map((e) => ({
      id: e.id, list_id: l.id, name: e.name, party_size: e.size, group_name: e.group ?? null, note: e.note ?? null, position: e.at,
    })));
    if (r.error) return failed(r.error);
  }
  for (const part of chunks(l.removed, 100)) {
    const r = await sb.from("guest_list_entries").delete().in("id", part);
    if (r.error) return failed(r.error);
  }
  return { ok: true, sent, removed: l.removed };
}

// After a push: forget what went (unless it has been changed again since).
export function afterPush(l: GuestList, sent: ListEntry[], removed: string[]): GuestList {
  const went = new Set(sent.map((e) => e));
  const gone = new Set(removed);
  return { ...l, inAccount: true, removed: l.removed.filter((id) => !gone.has(id)),
    unsaved: l.unsaved.filter((id) => { const now = l.entries.find((e) => e.id === id); return !!now && !went.has(now); }) };
}

// The account's copy; null if there is no such list (used, or deleted elsewhere).
export async function pullList(sb: SupabaseClient, id: string): Promise<{ ok: true; entries: ListEntry[] | null } | Fail> {
  const head = await sb.from("guest_lists").select("id").eq("id", id);
  if (head.error) return failed(head.error);
  if (!head.data.length) return { ok: true, entries: null };
  const rows: Row[] = [];
  for (let from = 0; from < LIST_MAX; from += 1000) {
    const r = await sb.from("guest_list_entries").select("id, name, party_size, group_name, note, position")
      .eq("list_id", id).order("position").order("id").range(from, from + 999);
    if (r.error) return failed(r.error);
    rows.push(...(r.data as Row[]));
    if (r.data.length < 1000) break;
  }
  return { ok: true, entries: rows.map(fromRow) };
}

// The account's copy with this phone's unsaved changes on top.
export function merge(l: GuestList, server: ListEntry[]): GuestList {
  const gone = new Set(l.removed);
  const mine = new Map(l.entries.filter((e) => l.unsaved.includes(e.id)).map((e) => [e.id, e]));
  const out = server.filter((e) => !gone.has(e.id)).map((e) => mine.get(e.id) ?? e);
  const known = new Set(out.map((e) => e.id));
  return { ...l, inAccount: true, entries: [...out, ...[...mine.values()].filter((e) => !known.has(e.id))] };
}

export type AccountList = { id: string; eventType: string | null; title: string; entries: number; people: number };

// Lists not yet part of an event (Your events, and opening on another phone).
export async function listsInAccount(sb: SupabaseClient): Promise<AccountList[]> {
  const r = await sb.from("guest_lists").select("id, event_type, title").is("event_id", null).order("updated_at", { ascending: false });
  if (r.error || !r.data.length) return [];   // none, 0029 not run yet, or no signal: there is simply nothing to add
  const lists = r.data as { id: string; event_type: string | null; title: string | null }[];
  const sizes: { list_id: string; party_size: number }[] = [];
  for (let from = 0; from < 40_000; from += 1000) {
    const e = await sb.from("guest_list_entries").select("list_id, party_size").in("list_id", lists.map((l) => l.id)).order("id").range(from, from + 999);
    if (e.error) return [];
    sizes.push(...(e.data as typeof sizes));
    if (e.data.length < 1000) break;
  }
  return lists.map((x) => {
    const mine = sizes.filter((e) => e.list_id === x.id);
    return { id: x.id, eventType: x.event_type, title: x.title ?? "", entries: mine.length, people: mine.reduce((n, e) => n + e.party_size, 0) };
  }).filter((x) => x.entries > 0);
}

// A published event's waiting list (shared or open link), if it has one.
export async function listForEvent(sb: SupabaseClient, eventId: string): Promise<GuestList | null> {
  const r = await sb.from("guest_lists").select("id").eq("event_id", eventId).limit(1);
  if (r.error || !r.data.length) return null;
  const id = (r.data[0] as { id: string }).id;
  const p = await pullList(sb, id);
  return p.ok && p.entries?.length ? { id, entries: p.entries, unsaved: [], removed: [], inAccount: true } : null;
}

// The list's life after publishing: into Who's invited, or kept with the event.
export async function moveListToEvent(sb: SupabaseClient, l: GuestList, eventId: string): Promise<{ ok: true; added: number } | Fail> {
  const r = await sb.rpc("use_guest_list", { p_list: l.id, p_event: eventId });
  return r.error ? failed(r.error) : { ok: true, added: Number(r.data) || 0 };
}
// Only some names: they go up as a short list of their own, which moves the
// same all-or-nothing way (so their order, notes and group links are kept).
// The caller then takes them off the host's list.
export async function moveSomeToEvent(sb: SupabaseClient, chosen: ListEntry[], eventId: string): Promise<{ ok: true; added: number } | Fail> {
  const some = addEntries(newList(), chosen);
  const up = await pushList(sb, some, { eventType: null, title: "" });
  const r = up.ok ? await moveListToEvent(sb, some, eventId) : up;
  if (!r.ok) await deleteList(sb, some.id);
  return r;
}
export async function keepListWithEvent(sb: SupabaseClient, id: string, eventId: string): Promise<void> {
  await sb.from("guest_lists").update({ event_id: eventId }).eq("id", id);
}
export async function deleteList(sb: SupabaseClient, id: string): Promise<boolean> {
  const r = await sb.from("guest_lists").delete().eq("id", id);
  return !r.error;
}
