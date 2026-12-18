"use client";

// Keeps the draft's guest list and the account's copy the same (lib/guest-list.ts):
// each change goes up a moment after it is made, and the account's copy comes
// down once when a list is opened, so it can be carried on with on another phone.

import { useCallback, useEffect, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import type { Draft } from "@/lib/draft";
import { afterPush, merge, pullList, pushList } from "@/lib/guest-list";
import { supabase } from "@/lib/supabase/client";
import { problem } from "@/lib/page-crash";

export type ListSave = { state: "phone" | "saving" | "saved" | "error"; error: string | null; save: () => Promise<boolean> };

export function useGuestListSave(d: Draft, update: (fn: (d: Draft) => Draft) => void, session: Session | null): ListSave {
  const list = d.guestList;
  const latest = useRef(d);
  useEffect(() => { latest.current = d; }, [d]);
  const [status, setStatus] = useState<{ busy: boolean; error: string | null }>({ busy: false, error: null });
  const running = useRef<Promise<boolean> | null>(null);
  const userId = session?.user.id ?? null;
  const waiting = !!list && (list.unsaved.length > 0 || list.removed.length > 0 || (!list.inAccount && list.entries.length > 0));

  const save = useCallback(async (): Promise<boolean> => {
    if (running.current) await running.current;
    const x = latest.current;
    const l = x.guestList;
    // Asked afresh: publishing may call this straight after a sign-in.
    const signedIn = !!(await supabase().auth.getSession()).data.session;
    if (!signedIn || !l || (!l.unsaved.length && !l.removed.length && (l.inAccount || !l.entries.length))) return signedIn;
    const job = (async () => {
      setStatus({ busy: true, error: null });
      const r = await pushList(supabase(), l, { eventType: x.eventType, title: x.title });
      setStatus({ busy: false, error: r.ok ? null : problem("Your list couldn’t be saved to your account.", r.message) });
      if (r.ok) update((now) => (now.guestList?.id === l.id ? { ...now, guestList: afterPush(now.guestList, r.sent, r.removed) } : now));
      return r.ok;
    })();
    running.current = job;
    try { return await job; } finally { running.current = null; }
  }, [update]);

  useEffect(() => {
    if (!userId || !waiting) return;
    const t = window.setTimeout(() => void save(), 800);
    return () => window.clearTimeout(t);
  }, [userId, waiting, list, save]);

  const pulled = useRef("");
  const id = list?.id;
  const inAccount = !!list?.inAccount;
  useEffect(() => {
    if (!userId || !id || !inAccount || pulled.current === id) return;
    pulled.current = id;
    void pullList(supabase(), id).then((r) => {
      if (!r.ok) return;
      update((x) => {
        const l = x.guestList;
        if (!l || l.id !== id) return x;
        if (r.entries) return { ...x, guestList: merge(l, r.entries) };
        // Used or deleted on another phone.
        return { ...x, guestList: l.unsaved.length ? { ...l, inAccount: false } : undefined };
      });
    });
  }, [userId, id, inAccount, update]);

  const state: ListSave["state"] = !userId ? "phone" : status.error ? "error" : status.busy || waiting ? "saving" : "saved";
  return { state, error: status.error, save };
}
