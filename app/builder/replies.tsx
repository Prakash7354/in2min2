"use client";

// Guests' replies, for the host (0004). The numbers first (coming, maybe,
// can't come, waiting list, in people, as the caterer needs them), then every
// reply with its message. New replies show on the bell.
//
// Row Level Security decides who sees them: the event's own hosts only
// (supabase/tests/schema.test.mjs, "Replies").

import { useCallback, useEffect, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { foodLabel } from "@/lib/catalog";
import type { Draft } from "@/lib/draft";
import { formatDate } from "@/lib/event-view";
import { copyLink, whatsappUrl } from "@/lib/share";
import { supabase } from "@/lib/supabase/client";
import { lockScroll } from "@/lib/scroll-lock";
import { copyText, foodOf, foodTotals, isGroupLink, replyName, replyNo, totals, type Reply, type Usage } from "@/lib/replies";
import { problem } from "@/lib/page-crash";

export * from "@/lib/replies";

export type RepliesState = {
  rows: Reply[] | null;
  usage: Usage | null;
  listed: number;              // people on the host's own invitations, group links included
  groups: Reply[];             // the group links themselves (never counted as replies)
  contacted: (id: string, first: boolean) => Promise<boolean>;   // a send or a reminder, noted on the guest
  error: string | null;
  fresh: number;               // replies since the host last looked
  refresh: () => void;
  markSeen: () => void;
  remove: (id: string) => Promise<boolean>;
};

const seenKey = (id: string) => `in2min2.repliesSeen.${id}`;
const readSeen = (id: string | undefined) => {
  try { return id ? window.localStorage.getItem(seenKey(id)) ?? "" : ""; } catch { return ""; }
};

export function useReplies(eventId: string | undefined, session: Session | null): RepliesState {
  // Everything is kept with its event's id, so switching events never shows the last one's numbers.
  const [data, setData] = useState<{ id: string; rows: Reply[] | null; groups?: Reply[]; listed: number; usage: Usage | null; error: string | null } | null>(null);
  const [marked, setMarked] = useState<{ id: string; at: string } | null>(null);
  const current = useRef(eventId);
  useEffect(() => { current.current = eventId; }, [eventId]);
  const mine = data && data.id === eventId ? data : null;
  const rows = mine?.rows ?? null;
  const usage = mine?.usage ?? null;
  const error = mine?.error ?? null;
  const seen = marked && marked.id === eventId ? marked.at : readSeen(eventId);
  const live = !!eventId && !!session;

  const load = useCallback(async () => {
    if (!eventId || !session) return;
    const sb = supabase();
    // A thousand at a time: the most the database hands over in one go.
    const all = async () => {
      const rows: Reply[] = [];
      for (let from = 0; ; from += 1000) {
        const r = await sb.from("guest_crm").select("id, full_name, party_size, rsvp_status, rsvp_at, rsvp_note, created_at, guest_metadata, invite_token, team_name, source, invited_at, last_contacted_at")
          .eq("event_id", eventId).order("created_at", { ascending: false }).order("id").range(from, from + 999);
        if (r.error) return { data: null, groups: [], listed: 0, error: r.error };
        rows.push(...(r.data as Reply[]));
        if (r.data.length < 1000 || from >= 9000) return { data: rows.filter((x) => !isGroupLink(x)), groups: rows.filter(isGroupLink), listed: rows.filter((x) => x.source === "host").reduce((n, x) => n + x.party_size, 0), error: null };
      }
    };
    const [r, u] = await Promise.all([all(), sb.rpc("event_usage", { p_event: eventId })]);
    if (current.current !== eventId) return;   // the host has moved to another event meanwhile
    setData((old) => {
      const kept = old?.id === eventId ? old : { id: eventId, rows: null, listed: 0, usage: null, error: null };
      if (r.error) return { ...kept, error: problem("Couldn't load replies. Check your signal and try again.", `${r.error.code ?? ""} ${r.error.message}`) };
      return { id: eventId, rows: r.data, groups: r.groups, listed: r.listed, usage: u.error ? kept.usage : (u.data as Usage), error: null };
    });
  }, [eventId, session]);

  // Load now, then every minute while the builder is on screen.
  useEffect(() => {
    if (!live) return;
    const first = window.setTimeout(() => void load(), 0);
    const timer = window.setInterval(() => { if (document.visibilityState === "visible") void load(); }, 60_000);
    return () => { window.clearTimeout(first); window.clearInterval(timer); };
  }, [live, eventId, load]);

  const markSeen = useCallback(() => {
    if (!eventId) return;
    const now = new Date().toISOString();
    setMarked({ id: eventId, at: now });
    try { window.localStorage.setItem(seenKey(eventId), now); } catch { /* fine */ }
  }, [eventId]);

  const remove = useCallback(async (id: string) => {
    const r = await supabase().from("guest_crm").delete().eq("id", id);
    if (r.error) return false;
    await load();
    return true;
  }, [load]);

  // Only the owner and co-hosts may write; for anyone else nothing changes.
  const contacted = useCallback(async (id: string, first: boolean) => {
    const at = new Date().toISOString();
    const change = first ? { invited_at: at } : { last_contacted_at: at };
    const r = await supabase().from("guest_crm").update(change).eq("id", id);
    if (r.error) return false;
    const mark = (x: Reply) => (x.id === id ? { ...x, ...change } : x);
    setData((old) => (old ? { ...old, rows: old.rows?.map(mark) ?? null, groups: old.groups?.map(mark) } : old));
    return true;
  }, []);

  const fresh = (rows ?? []).filter((x) => x.rsvp_status !== "invited" && (x.rsvp_at ?? x.created_at) > seen).length;
  return { rows: live ? rows : null, usage: live ? usage : null, listed: live ? mine?.listed ?? 0 : 0, groups: live ? mine?.groups ?? [] : [], contacted, error, fresh: live ? fresh : 0, refresh: () => void load(), markSeen, remove };
}

const LABEL: Record<Reply["rsvp_status"], string> = { attending: "Coming", maybe: "Maybe", declined: "Can't come", waitlist: "Waiting list", invited: "Not replied" };
const TONE: Record<Reply["rsvp_status"], string> = {
  attending: "bg-brand text-white", maybe: "bg-marigold text-ink", declined: "bg-wash text-muted", waitlist: "bg-amber-wash text-ink ring-1 ring-marigold", invited: "bg-wash text-muted",
};

function ago(iso: string | null): string {
  if (!iso) return "";
  const mins = Math.round((Date.now() - Date.parse(iso)) / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs > 1 ? "s" : ""} ago`;
  const days = Math.round(hrs / 24);
  return days < 7 ? `${days} day${days > 1 ? "s" : ""} ago` : new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function RepliesDialog({ d, state, link, onClose, say }: { d: Draft; state: RepliesState; link: string | null; onClose: () => void; say: (m: string) => void }) {
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; }, [onClose]);
  const [confirm, setConfirm] = useState<string | null>(null);
  const { markSeen, refresh } = state;
  useEffect(() => {
    markSeen();
    refresh();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeRef.current(); };
    window.addEventListener("keydown", onKey);
    const unlock = lockScroll();
    return () => { window.removeEventListener("keydown", onKey); unlock(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when the window opens
  }, []);

  const rows = (state.rows ?? []).filter((r) => r.rsvp_status !== "invited");
  const t = totals(rows);
  const names = rows.map((r) => replyName(r).trim().toLowerCase());
  const twice = new Set(names.filter((n, i) => names.indexOf(n) !== i));
  const title = d.title.trim() || "Our event";
  const u = state.usage;

  const food = foodTotals(rows);
  const reminder = `Reminder: ${title}${d.date ? ` is on ${formatDate(d.date)}` : ""}. If you haven't replied yet, please tap the link and let us know:`;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/70 sm:items-center sm:p-6" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby="replies-title" onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-card shadow-[0_-10px_40px_-10px_rgba(28,26,58,0.6)] sm:rounded-3xl"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>
        <div className="relative grid gap-1 bg-brand px-5 pb-5 pt-6 text-white">
          <h2 id="replies-title" className="font-display text-2xl font-extrabold leading-tight">Guests&apos; replies</h2>
          <p className="text-[15px] text-white/85">{title}</p>
          <button type="button" onClick={onClose} aria-label="Close"
            className="absolute right-3 top-3 grid size-11 place-items-center rounded-full text-white/80 hover:bg-white/10 hover:text-white">
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>

        <div className="grid gap-4 overflow-y-auto p-5">
          {state.error && <p className="rounded-2xl bg-amber-wash px-4 py-3 text-[15px]">{state.error}</p>}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {([["Coming", t.coming, "people"], ["Maybe", t.maybe, "people"], ["Can't come", t.cant, t.cant === 1 ? "reply" : "replies"], ["Waiting list", t.waiting, "people"]] as const).map(([k, n, unit]) => (
              <div key={k} className="grid rounded-2xl bg-wash p-3">
                <span className="text-sm font-semibold text-muted">{k}</span>
                <span className="font-display text-3xl font-extrabold text-brand tabular-nums">{n}</span>
                <span className="text-sm text-muted">{unit}</span>
              </div>
            ))}
          </div>
          {u && (
            <p className="text-[15px] text-muted">
              {u.guest_limit !== null && <>{u.people} of {u.guest_limit} coming or maybe on your plan{u.level === "near" ? " (nearly full)" : u.level === "full" || u.level === "over" ? " (full)" : ""}. </>}
              {u.venue_capacity !== null && <>{u.attending} of {u.venue_capacity} places at the venue.</>}
            </p>
          )}

          {food.length > 0 && (
            <p className="text-[15px]"><span className="font-semibold">Food needs:</span> {food.map((f) => `${f.icon} ${f.label} ${f.n}`).join(" · ")}</p>
          )}

          <div className="flex flex-wrap gap-2">
            {link && (
              <a href={whatsappUrl(link, reminder)} target="_blank" rel="noreferrer"
                className="inline-flex min-h-10 items-center rounded-full bg-[#25D366] px-4 text-sm font-bold text-[#073B1C]">Send a reminder on WhatsApp</a>
            )}
            <button type="button" className="inline-flex min-h-10 items-center rounded-full bg-wash px-4 text-sm font-bold hover:bg-line"
              onClick={async () => { const r = await copyLink(copyText(title, rows, u)); say(r === "copied" ? "List copied. Paste it for the caterer or venue." : "Couldn't copy here."); }}
              disabled={!rows.length}>Copy the list</button>
            <button type="button" className="inline-flex min-h-10 items-center rounded-full bg-wash px-4 text-sm font-bold hover:bg-line" onClick={refresh}>Refresh</button>
          </div>

          {state.rows === null && !state.error && <p className="text-muted">Loading…</p>}
          {state.rows !== null && rows.length === 0 && (
            <p className="rounded-2xl bg-wash px-4 py-3 text-[15px]">No replies yet. Share your link, and each reply will appear here and on the bell.</p>
          )}
          <ul className="grid gap-2">
            {rows.map((r, i) => (
              <li key={r.id} className="grid gap-1.5 rounded-2xl border border-line p-3">
                <p className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold"><span className="mr-1.5 text-muted tabular-nums">{replyNo(rows, i)}.</span>{replyName(r)}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${TONE[r.rsvp_status]}`}>
                    {LABEL[r.rsvp_status]}{r.rsvp_status !== "declined" ? ` · ${r.party_size}` : ""}
                  </span>
                </p>
                {foodOf(r).length > 0 && <p className="text-sm text-muted">{foodOf(r).map(foodLabel).join(" · ")}</p>}
                {r.rsvp_note && <p className="text-[15px] leading-snug">&ldquo;{r.rsvp_note}&rdquo;</p>}
                <p className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
                  <span>{ago(r.rsvp_at ?? r.created_at)}{twice.has(replyName(r).trim().toLowerCase()) ? " · Same name as another reply" : ""}</span>
                  {confirm === r.id ? (
                    <span className="flex gap-2">
                      <button type="button" className="font-bold text-brand underline"
                        onClick={async () => { setConfirm(null); say((await state.remove(r.id)) ? "Reply removed." : "Couldn't remove it. Only the owner and co-hosts can."); }}>Yes, remove</button>
                      <button type="button" className="font-bold" onClick={() => setConfirm(null)}>Keep</button>
                    </span>
                  ) : (
                    <button type="button" className="font-semibold underline underline-offset-2" onClick={() => setConfirm(r.id)}>Remove</button>
                  )}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
