"use client";

// Your events (owner, 19 Nov 2026: "the same event on my phone and my
// laptop"): every event in the host's account, coming up first, and any kept
// only on this phone. Tapping one opens it; the one open now is kept safe.
// Opened from Home ("Your events"), the You sheet, and the welcome screens.

import { useState } from "react";
import { Icon } from "@/components/icons";
import { deleteList, listCount, listWords } from "@/lib/guest-list";
import { supabase } from "@/lib/supabase/client";
import { eventType } from "@/lib/catalog";
import { formatDate, formatTime } from "@/lib/event-view";
import { sortEvents, shelfKey, type MyEvent } from "@/lib/my-events";
import { unpublishedChanges, type Draft } from "@/lib/draft";
import { useB2 } from "./context";
import { TYPE_ART } from "./kinds";

const todayIso = () => {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
};

type Item = {
  key: string; fromAccount: boolean; title: string; type: string | null; date: string; time: string;
  colour: string | null; cover: string | null; tag: string; tone: "live" | "draft" | "past" | "local"; owner: boolean;
  phase: "live" | "off" | "past" | "cancelled" | "local"; guests: number;
  deletesOn?: string | null;
};

const peopleWords = (n: number) => (n === 1 ? "1 person said yes" : `${n} people said yes`);

export function useEventItems(): { items: Item[]; current: string } {
  const { d, mine } = useB2();
  const today = todayIso();
  const current = shelfKey(d) || "current";
  const onPhone = new Map(mine.shelf.map((s) => [s.key, s.draft]));
  const fromDraft = (x: Draft, key: string): Item => ({
    key, fromAccount: !!x.eventId, title: x.title || eventType(x.eventType)?.label || (listCount(x.guestList) ? "My guest list" : "Your event"), type: x.eventType,
    date: x.date, time: x.startTime, colour: null, cover: x.cover && !x.cover.startsWith("data:") ? x.cover : null,
    tag: x.eventId ? (unpublishedChanges(x) ? "Live · changes not live yet" : "Live") : "Not live · only on this phone",
    tone: x.eventId ? (unpublishedChanges(x) ? "draft" : "live") : "local", owner: true,
    phase: x.eventId ? "live" : "local", guests: 0,
  });
  const fromAccount = (e: MyEvent): Item => {
    const phase: Item["phase"] = e.status === "cancelled" ? "cancelled" : e.status !== "published" ? "off" : e.date < today ? "past" : "live";
    const tag = phase === "cancelled" ? "Cancelled" : phase === "off" ? "Not live" : phase === "past" ? `Past · ${peopleWords(e.yes)}` : "Live";
    const tone: Item["tone"] = phase === "live" ? "live" : phase === "past" || phase === "cancelled" ? "past" : "draft";
    // The one open now shows as it is on screen; one kept on this phone, as kept.
    const local = e.id === d.eventId ? d : onPhone.get(e.id);
    const changed = !!local && phase === "live" && unpublishedChanges(local);
    return {
      key: e.id, fromAccount: true, title: local?.title || e.title, type: local?.eventType ?? e.type, date: local?.date ?? e.date, time: local?.startTime ?? e.time,
      colour: e.colour, cover: local?.cover && !local.cover.startsWith("data:") ? local.cover : e.cover, owner: e.owner, deletesOn: e.deletesOn,
      tag: changed ? "Live · changes not live yet" : tag, tone: changed ? "draft" : tone, phase, guests: e.yes,
    };
  };
  const items: Item[] = [
    ...(mine.list ?? []).map(fromAccount),
    ...mine.shelf.filter((s) => !s.draft.eventId || !(mine.list ?? []).some((e) => e.id === s.key)).map((s) => fromDraft(s.draft, s.key)),
  ];
  // The one open now, if it isn't in the account yet.
  if ((d.eventType || listCount(d.guestList)) && !items.some((i) => i.key === current)) items.unshift(fromDraft(d, current));
  return { items: sortEvents(items, today), current };
}

export function EventsBody() {
  const b = useB2();
  const { items, current } = useEventItems();
  const today = todayIso();
  const signedIn = !!b.session;
  const [ask, setAsk] = useState<{ key: string; kind: "cancel" | "delete" } | null>(null);
  const [sure, setSure] = useState(false);
  const [working, setWorking] = useState(false);
  const close = () => { setAsk(null); setSure(false); };
  const [dropList, setDropList] = useState("");
  // Lists in the account with no event yet, unless already shown above as work on this phone.
  const held = new Set([b.d.guestList?.id, ...b.mine.shelf.map((s) => s.draft.guestList?.id)]);
  const lists = b.mine.lists.filter((l) => !held.has(l.id));
  async function removeList(id: string) {
    const ok = await deleteList(supabase(), id);
    setDropList("");
    b.say(ok ? "Guest list deleted." : "It couldn't be deleted. Please try again.");
    await b.mine.refresh();
  }
  const run = async (it: Item) => {
    setWorking(true);
    const ok = ask?.kind === "cancel" ? await b.cancelEvent(it.key) : await b.deleteEvent(it.key, it.fromAccount);
    setWorking(false);
    if (ok) close();
  };
  return (
    <div style={{ display: "grid", gap: 10 }}>
      {!signedIn && (
        <div className="b2-note" data-tone="info" style={{ display: "grid", gap: 10 }}>
          <span>Sign in to see the events you’ve made on your other phones and computers.</span>
          <button type="button" className="b2-chip b2-chip-sm b2-chip-strong" style={{ justifySelf: "start" }}
            onClick={() => void b.back().then(() => b.askSignIn("Sign in to see all your events, on any phone or computer.", () => b.openSheet("events")))}>
            <Icon name="lock" className="" />Sign in
          </button>
        </div>
      )}
      {signedIn && b.mine.list === null && !b.mine.error && <p className="b2-small" role="status">Fetching your events…</p>}
      {b.mine.error && <p className="b2-note" data-tone="warn">Your events couldn’t be fetched. Check your signal, then close this and open it again. (Details for Claude Code: {b.mine.error})</p>}

      {items.length > 0 && (
        <ul className="b2-events" aria-label="Your events">
          {items.map((it) => {
            const art = TYPE_ART[it.type ?? ""];
            const open = it.key === current;
            const busy = b.mine.opening === it.key;
            return (
              <li key={it.key} className="b2-eventitem">
                <button type="button" className="b2-row b2-eventrow" data-open={open ? "" : undefined} data-tone={it.tone}
                  disabled={!!b.mine.opening} onClick={() => void b.openEvent(it.key, it.fromAccount)}>
                  <span className="b2-eventpic" style={{ background: it.colour ?? (art ? `linear-gradient(135deg, ${art.from}, ${art.to})` : "var(--b2-s3)") }} aria-hidden="true">
                    {it.cover
                      // eslint-disable-next-line @next/next/no-img-element -- the event's own stored photo, small
                      ? <img src={it.cover} alt="" />
                      : <Icon name={art?.icon ?? "calendar"} className="" />}
                  </span>
                  <span className="b2-grow">
                    <strong>{it.title}</strong>
                    <small>{[it.date ? formatDate(it.date, false) : "Date to be set", it.time && formatTime(it.time)].filter(Boolean).join(" · ")}</small>
                    {it.deletesOn && <small className="b2-tip"><Icon name="trash" className="" />{it.deletesOn > today ? `Will be deleted on ${formatDate(it.deletesOn, false)}` : "Will be deleted soon"}</small>}
                    <span className="b2-eventtags">
                      <span className="b2-eventtag" data-tone={it.tone}>{busy ? "Opening…" : it.tag}</span>
                      {open && <span className="b2-eventtag" data-tone="open">Open now</span>}
                      {!it.owner && <span className="b2-eventtag">Co-host</span>}
                    </span>
                  </span>
                  {!open && <Icon name="next" className="size-5" />}
                </button>
                {ask?.key !== it.key && (
                  <div className="b2-eventacts">
                    {(it.phase === "live" || it.phase === "off" || it.phase === "local") && (
                      <button type="button" className="b2-chip b2-chip-sm b2-chip-strong" disabled={!!b.mine.opening} onClick={() => void b.openEvent(it.key, it.fromAccount)}>
                        <Icon name="pen" className="" />Edit &amp; publish
                      </button>
                    )}
                    {it.phase === "past" && (
                      <button type="button" className="b2-chip b2-chip-sm b2-chip-strong" disabled={!!b.mine.opening} onClick={() => void b.openEvent(it.key, it.fromAccount, "after")}>
                        <Icon name="eye" className="" />After the day
                      </button>
                    )}
                    {it.phase === "live" && it.fromAccount && it.owner && (
                      <button type="button" className="b2-chip b2-chip-sm" onClick={() => { setAsk({ key: it.key, kind: "cancel" }); setSure(false); }}>
                        <Icon name="close" className="" />Cancel event
                      </button>
                    )}
                    {(it.owner || !it.fromAccount) && (
                      <button type="button" className="b2-chip b2-chip-sm b2-chip-danger" onClick={() => { setAsk({ key: it.key, kind: "delete" }); setSure(false); }}>
                        <Icon name="trash" className="" />Delete
                      </button>
                    )}
                  </div>
                )}
                {ask?.key === it.key && (
                  <div className="b2-note b2-eventask" data-tone="warn" role="alertdialog" aria-label={ask.kind === "cancel" ? "Cancel this event?" : "Delete this event?"}>
                    {ask.kind === "cancel" ? (
                      <>
                        <strong>Cancel “{it.title}”?</strong>
                        <span>Guests who open the link will see that the page has closed. It stays here, marked Cancelled, for 30 days. Then it is deleted for good, with its replies and photos.</span>
                      </>
                    ) : (
                      <>
                        <strong>Delete “{it.title}” for good?</strong>
                        <span>
                          {it.fromAccount
                            ? "This removes the page, the guest list, every reply and comment. Anyone with the link will find nothing. It can’t be undone. If the event is only off, choose Cancel event instead."
                            : "This removes the copy kept on this phone. It can’t be undone."}
                        </span>
                        <label className="b2-eventsure">
                          <input type="checkbox" checked={sure} onChange={(e) => setSure(e.target.checked)} />
                          <span>I understand this can’t be undone.</span>
                        </label>
                      </>
                    )}
                    <span className="b2-eventacts">
                      <button type="button" className="b2-chip b2-chip-sm" disabled={working} onClick={close}>Keep it</button>
                      <button type="button" className={`b2-chip b2-chip-sm ${ask.kind === "delete" ? "b2-chip-danger-solid" : "b2-chip-strong"}`}
                        disabled={working || (ask.kind === "delete" && !sure)} onClick={() => void run(it)}><Icon name={ask.kind === "cancel" ? "close" : "trash"} className="" />
                        {working ? "One moment…" : ask.kind === "cancel" ? "Yes, cancel it" : "Delete for good"}
                      </button>
                    </span>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {lists.length > 0 && (
        <ul className="b2-events" aria-label="Guest lists">
          {lists.map((l) => (
            <li key={l.id} className="b2-eventitem">
              <button type="button" className="b2-row b2-eventrow" disabled={!!b.mine.opening} onClick={() => void b.back().then(() => b.openList(l.id))}>
                <span className="b2-eventpic" style={{ background: "var(--b2-s3)" }} aria-hidden="true"><Icon name="list" className="" /></span>
                <span className="b2-grow"><strong>{l.title || "My guest list"}</strong><small>Guest list · {listWords(l.entries, l.people)}</small></span>
                <Icon name="next" className="size-5" />
              </button>
              <div className="b2-eventacts">
                {dropList === l.id ? (
                  <>
                    <button type="button" className="b2-chip b2-chip-sm" onClick={() => setDropList("")}>Keep it</button>
                    <button type="button" className="b2-chip b2-chip-sm b2-chip-danger-solid" onClick={() => void removeList(l.id)}><Icon name="trash" className="" />Delete {l.entries} names for good</button>
                  </>
                ) : (
                  <button type="button" className="b2-chip b2-chip-sm b2-chip-danger" onClick={() => setDropList(l.id)}><Icon name="trash" className="" />Delete</button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      {signedIn && b.mine.list !== null && items.length === 0 && lists.length === 0 && <p className="b2-small b2-tip"><Icon name="plus" className="" />No events yet. Your first one will show here once you start it.</p>}

      <button type="button" className="b2-btn b2-secondary b2-block" onClick={() => void b.back().then(b.startAgain)}>
        <Icon name="plus" className="" />Start a new event
      </button>
      <p className="b2-small b2-tip"><Icon name="phone" className="" />Events you’ve published are kept in your account, so they open on any phone or computer once you sign in. One you haven’t published stays on the phone you made it on.</p>
    </div>
  );
}

// On the welcome and "What are you celebrating?" screens: a way back to the
// events already made (signed in), or to sign in and see them.
export function YourEventsRow() {
  const b = useB2();
  const { items } = useEventItems();
  if (!b.session) {
    return (
      <button type="button" className="b2-link" style={{ justifySelf: "start" }}
        onClick={() => b.askSignIn("Sign in to see all your events, on any phone or computer.", () => b.openSheet("events"))}><Icon name="lock" className="" />
        Made one already? Sign in to open it
      </button>
    );
  }
  if (!items.length && !b.mine.lists.length) return null;
  return (
    <button type="button" className="b2-row" onClick={() => b.openSheet("events")}>
      <span className="b2-ico" style={{ background: "linear-gradient(135deg, #34476f, #14213d)", color: "#fff" }} aria-hidden="true"><Icon name="list" className="" /></span>
      <span className="b2-grow"><strong>Your events{items.length ? ` · ${items.length}` : ""}</strong><small>Carry on with one you’ve made</small></span>
      <Icon name="next" className="size-5" />
    </button>
  );
}

// On Home: back to the list, to open another or start a new one.
export function YourEventsChip() {
  const b = useB2();
  const { items } = useEventItems();
  return (
    <button type="button" className="b2-chip b2-chip-sm" style={{ justifySelf: "start" }} onClick={() => b.openSheet("events")}>
      <Icon name="list" className="" />Your events{items.length > 1 ? ` · ${items.length}` : ""}
    </button>
  );
}
