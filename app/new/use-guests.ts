"use client";

// The host's personal invitations (guest_crm, source "host"), for Who's
// invited and for sending them one at a time.

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { problem as report } from "@/lib/page-crash";
import { useB2 } from "./context";
import { markSent } from "./send-check";

export type Guest = {
  id: string; full_name: string; party_size: number; rsvp_status: string; invite_token: string; invited_at: string | null;
  team_name: string | null; guest_metadata: { group_link?: boolean; note?: string } | null;
};
export type GroupReply = { party_size: number; rsvp_status: string; group_id: string | null };
export const isGroup = (g: Guest) => g.guest_metadata?.group_link === true;
export const toSend = (g: Guest) => !g.invited_at && g.rsvp_status === "invited";   // the Home tile counts the same way

export function useGuests() {
  const b = useB2();
  const { d, say, listMoved } = b;
  const [rows, setRows] = useState<Guest[] | null>(null);
  const [replies, setReplies] = useState<GroupReply[]>([]);
  const [problem, setProblem] = useState<string | null>(null);
  const live = !!d.eventId && !!b.session;

  // A thousand at a time: the most the database hands over in one go.
  const load = useCallback(async () => {
    if (!d.eventId) return;
    const all: Guest[] = [];
    for (let from = 0; from < 10000; from += 1000) {
      const r = await supabase().from("guest_crm").select("id, full_name, party_size, rsvp_status, invite_token, invited_at, team_name, guest_metadata")
        .eq("event_id", d.eventId).eq("source", "host").order("created_at", { ascending: true }).order("id").range(from, from + 999);
      if (r.error) { setProblem(report("Couldn't load your guests. Check your signal and try again.", `${r.error.code ?? ""} ${r.error.message}`)); return; }
      all.push(...(r.data as Guest[]));
      if (r.data.length < 1000) break;
    }
    setProblem(null);
    setRows(all);
    if (all.some(isGroup)) {
      const g = await supabase().from("guest_crm").select("party_size, rsvp_status, group_id:guest_metadata->>group_id")
        .eq("event_id", d.eventId).eq("source", "rsvp_form").not("team_name", "is", null).limit(1000);
      if (!g.error) setReplies(g.data as GroupReply[]);
    }
  }, [d.eventId]);
  useEffect(() => {
    if (!live) return;
    const t = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(t);
  }, [live, load, listMoved]);

  // Noted as sent when the button is tapped (nothing tells us about WhatsApp),
  // so it can be taken back with `false`.
  async function mark(g: Guest, sent: boolean) {
    if (sent) markSent(d);
    if (sent && g.invited_at) return;
    const at = sent ? new Date().toISOString() : null;
    setRows((rs) => rs?.map((x) => (x.id === g.id ? { ...x, invited_at: at } : x)) ?? rs);
    const r = await supabase().from("guest_crm").update({ invited_at: at }).eq("id", g.id);
    if (r.error) say("Couldn't save that. Only the owner and co-hosts can.");
    b.replies.refresh();
  }

  return { rows, replies, problem, setProblem, load, mark };
}
export type Guests = ReturnType<typeof useGuests>;
