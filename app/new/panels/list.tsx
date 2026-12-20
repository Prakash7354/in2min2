"use client";

// The guest list, at any time before the invitations are made (owner, 14 Dec
// 2026; docs/PLAN-guest-list.md). Nothing is sent from here. It is never
// required: a host with no list never needs to open it.

import { useEffect, useState } from "react";
import { Icon } from "@/components/icons";
import { addEntries, changeEntry, listPeople, removeEntry, type ListEntry } from "@/lib/guest-list";
import { useB2 } from "../context";
import { GuestForm } from "../guest-form";
import { PanelShell } from "../panels";
import { Note } from "../ui";

const PAGE = 50;

// Opened from Who's invited ("Choose from guest list"): each name has a tick.
let choosing = false;
export const chooseFromList = () => { choosing = true; };

export function ListPanel() {
  const b = useB2();
  const { d, update } = b;
  const list = d.guestList;
  const entries = list?.entries ?? [];
  const [editing, setEditing] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [find, setFind] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const [said, setSaid] = useState(false);
  const [choose] = useState(() => choosing);
  useEffect(() => () => { choosing = false; }, []);
  const [adding, setAdding] = useState(false);
  const skip = new Set(d.listSkip);
  const ticked = entries.filter((e) => !skip.has(e.id));
  const tick = (ids: string[], on: boolean) => update((x) => {
    const next = new Set(x.listSkip);
    for (const id of ids) if (on) next.delete(id); else next.add(id);
    return { ...x, listSkip: [...next] };
  });
  const published = !!d.eventId;
  async function addTicked() {
    setAdding(true);
    await b.moveMyList();
    setAdding(false);
    void b.back();
  }
  const wanted = find.trim().toLowerCase();
  const shown = entries.map((e, i) => ({ e, no: i + 1 })).filter(({ e }) => !wanted || `${e.name} ${e.group ?? ""}`.toLowerCase().includes(wanted));
  const names = entries.map((e) => e.name);

  const signIn = () => b.askSignIn("Sign in (free) to keep your guest list safe and open it on any phone or computer.");
  async function save() {
    const ok = await b.listSave.save();
    setSaid(true);
    window.setTimeout(() => setSaid(false), 2500);
    if (!b.session) b.say("Saved on this phone.");
    else if (!ok) b.say("Saved on this phone, but not to your account yet.");
  }

  // Signed out, the note above the list already says it's on this phone only.
  const making = !d.eventType && entries.length > 0;
  const footer = choose ? (
    <div className="b2-savebar">
      {published && !b.session ? (
        <button type="button" className="b2-btn b2-primary b2-block" onClick={() => b.askSignIn("Sign in to add your guests and send their links.")}><Icon name="lock" className="" />Sign in to add them</button>
      ) : published && ticked.length ? (
        <button type="button" className="b2-btn b2-primary b2-block" disabled={adding} onClick={() => void addTicked()}>
          <Icon name="check" className="" />{adding ? "Adding…" : `Add ${ticked.length} to Who's invited`}
        </button>
      ) : (
        <button type="button" className="b2-btn b2-primary b2-block" onClick={() => { void b.listSave.save(); void b.back(); }}>
          <Icon name="check" className="" />Save and go back
        </button>
      )}
    </div>
  ) : (
    <div className="b2-savebar">
      {b.listSave.state !== "phone" && (
        <p role="status"><Icon name={b.listSave.state === "saved" ? "check" : "info"} className="" />
          {b.listSave.state === "saved" ? "Saved to your account." : b.listSave.state === "saving" ? "Saving to your account…" : "On this phone. Not in your account yet."}
        </p>
      )}
      <div style={{ display: "flex", gap: 10 }}>
        <button type="button" className={`b2-btn ${making ? "b2-secondary" : "b2-primary b2-block"}`} style={making ? { paddingInline: 16, flex: "none" } : undefined} onClick={() => void save()}><Icon name="check" className="" />{said ? "Saved ✓" : "Save"}</button>
        {making && (
          <button type="button" className="b2-btn b2-primary" style={{ flex: 1 }} onClick={() => { void b.listSave.save(); b.go({ panel: null, screen: "what" }); }}>
            Make the invitation<Icon name="next" className="" />
          </button>
        )}
      </div>
    </div>
  );

  const change = (id: string, to: Parameters<typeof changeEntry>[2]) => update((x) => (x.guestList ? { ...x, guestList: changeEntry(x.guestList, id, to) } : x));
  const remove = (e: ListEntry) => {
    update((x) => (x.guestList ? { ...x, guestList: removeEntry(x.guestList, e.id) } : x));
    setConfirm(null); setEditing(null);
    b.say(`${e.name} removed.`);
  };

  return (
    <PanelShell icon="list" tone="plum" title={choose ? "Choose who to invite" : "Guest list"} footer={footer}
      line={choose ? "Tick the names for this invitation. The others stay on your list." : "Type each name once: it goes on that guest's envelope. Nothing is sent yet."}>
      {entries.length > 0 && (
        <div className="b2-subcard b2-gstats">
          <span className="b2-gstat"><span className="b2-sicon"><Icon name="list" className="" /></span><span><b>{entries.length}</b><small>{entries.length === 1 ? "entry" : "entries"}</small></span></span>
          <span className="b2-gstat"><span className="b2-sicon"><Icon name="people" className="" /></span><span><b>{listPeople(list)}</b><small>{listPeople(list) === 1 ? "person" : "people"}</small></span></span>
        </div>
      )}
      <div className="b2-card b2-gform">
        <GuestForm names={names} onDone={(more) => {
          update((x) => ({ ...x, guestList: addEntries(x.guestList, more) }));
          b.say(more.length === 1 ? `${more[0].name} added.` : `${more.length} names added.`);
          return true;
        }} />
      </div>
      {!b.session && (
        <Note tone="warn"><span><strong>Only on this phone.</strong> <button type="button" className="b2-link" onClick={signIn}><Icon name="lock" className="" />Sign in to keep your list safe</button></span></Note>
      )}
      {b.listSave.state === "error" && <Note tone="warn">Your list couldn’t be saved to your account. It is still on this phone.</Note>}
      {entries.length === 0 ? (
        <p className="b2-small b2-tip"><Icon name="plus" className="" />No names yet. Add the first one above.</p>
      ) : (
        <>
          {entries.length >= 10 && (
            <label className="b2-find"><Icon name="search" className="" />
              <input className="b2-input b2-input-sm" type="search" value={find} placeholder="Find a name" aria-label="Find a name" autoComplete="off" onChange={(e) => setFind(e.target.value)} />
            </label>
          )}
          {choose && (
            <div className="b2-chips" role="group" aria-label="Tick names">
              <span className="b2-small b2-tip" style={{ flex: 1 }}><Icon name="check" className="" />{ticked.length} of {entries.length} ticked</span>
              <button type="button" className="b2-chip b2-chip-sm" onClick={() => tick(entries.map((e) => e.id), true)}><Icon name="check" className="" />Tick all</button>
              <button type="button" className="b2-chip b2-chip-sm" onClick={() => tick(entries.map((e) => e.id), false)}><Icon name="close" className="" />Untick all</button>
            </div>
          )}
          <ul className="b2-guests">
            {shown.slice(0, limit).map(({ e, no }) => (
              <li key={e.id} className="b2-row b2-guest" style={editing === e.id ? { display: "grid", gap: 10 } : undefined}>
                {editing === e.id ? (
                  <>
                    <GuestForm names={names.filter((n) => n !== e.name)} edit={e} onCancel={() => setEditing(null)}
                      onDone={([to]) => { change(e.id, to); setEditing(null); b.say("Saved."); return true; }} />
                    {confirm === e.id ? (
                      <span className="b2-chips">
                        <button type="button" className="b2-chip b2-chip-sm b2-chip-danger-solid" onClick={() => remove(e)}><Icon name="trash" className="" />Yes, remove</button>
                        <button type="button" className="b2-chip b2-chip-sm" onClick={() => setConfirm(null)}>Keep</button>
                      </span>
                    ) : (
                      <button type="button" className="b2-chip b2-chip-sm b2-chip-danger" style={{ justifySelf: "start" }} onClick={() => setConfirm(e.id)}><Icon name="trash" className="" />Remove from the list</button>
                    )}
                  </>
                ) : (
                  <>
                    <label className="b2-grow b2-pick">
                      {choose && <input type="checkbox" checked={!skip.has(e.id)} onChange={(x) => tick([e.id], x.target.checked)} />}
                      <span>
                        <strong><span className="b2-gno">{no}.</span> {e.name}</strong>
                        <small>{e.group ? `${e.group} · about ${e.size}` : `${e.size} ${e.size === 1 ? "person" : "people"}`}</small>
                        {e.note && <small>Note: {e.note}</small>}
                      </span>
                    </label>
                    <button type="button" className="b2-round b2-round-sm" aria-label={`Change ${e.name}`} onClick={() => { setEditing(e.id); setConfirm(null); }}><Icon name="pen" className="" /></button>
                  </>
                )}
              </li>
            ))}
          </ul>
          {shown.length > limit && (
            <button type="button" className="b2-more" onClick={() => setLimit(limit + PAGE)}><Icon name="plus" className="" />Show {Math.min(PAGE, shown.length - limit)} more ({shown.length - limit} left)</button>
          )}
          {wanted && shown.length === 0 && <Note>No name like that on your list.</Note>}
        </>
      )}
    </PanelShell>
  );
}
