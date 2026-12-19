"use client";

// Adding (or changing) someone on a guest list: a family, or a group with one
// link for everyone in it. The same boxes before publishing (Guest list) and
// after (Who's invited).

import { useState } from "react";
import { Icon } from "@/components/icons";
import { LIST_MAX, parseLines, tidy, type NewEntry } from "@/lib/guest-list";
import { sameGuest, splitTitle, TITLES, withTitle, type Title } from "@/lib/titles";

function Stepper({ n, set }: { n: number; set: (n: number) => void }) {
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <button type="button" className="b2-round b2-round-sm" aria-label="One fewer" disabled={n <= 1} onClick={() => set(Math.max(1, n - 1))}><Icon name="minus" className="" /></button>
      <strong style={{ minWidth: 24, textAlign: "center", fontVariantNumeric: "tabular-nums" }}>{n}</strong>
      <button type="button" className="b2-round b2-round-sm" aria-label="One more" disabled={n >= 500} onClick={() => set(Math.min(500, n + 1))}><Icon name="plus" className="" /></button>
    </span>
  );
}

type Props = {
  names: string[];                    // already on the list, to ask before adding the same name twice
  busy?: boolean;
  edit?: NewEntry;                    // changing one entry, not adding
  onDone: (entries: NewEntry[]) => Promise<boolean> | boolean;   // false: it didn't go, keep what was typed
  onCancel?: () => void;
  onTyping?: (name: string, group: string) => void;
};

export function GuestForm({ names, busy, edit, onDone, onCancel, onTyping }: Props) {
  // Individual first (the common case), then family, then group (owner, 14 Dec 2026). An
  // existing entry's kind isn't stored; it's worked out from its data: a group has a group
  // name, and a size over 1 (with no group) is a family, unless it's a "Mr & Mrs" of two.
  const was = splitTitle(edit?.name ?? "");
  const couple = was.title === "Mr & Mrs" && edit?.size === 2;
  const [kind, setKind] = useState<"person" | "family" | "group">(edit?.group ? "group" : edit && edit.size > 1 && !couple ? "family" : "person");
  // A title belongs to one person (or a couple); a family or a group contact is typed as they like.
  const [title, setTitle] = useState<Title | "">(edit && !edit.group && (edit.size === 1 || couple) ? was.title : "");
  const [name, setNameRaw] = useState(title ? was.rest : edit?.name ?? "");
  const [group, setGroupRaw] = useState(edit?.group ?? "");
  const [size, setSize] = useState(couple ? 1 : edit?.size ?? 1);
  const [about, setAbout] = useState(edit?.group ? String(edit.size) : "");
  const [note, setNote] = useState<string | null>(edit?.note ?? null);
  const [many, setMany] = useState<string | null>(null);
  const [twice, setTwice] = useState(false);
  const isGroup = kind === "group";
  const titled = kind === "person" ? title : "";
  const full = withTitle(titled, name);                       // the name as it goes on the envelope
  const setName = (v: string) => { setNameRaw(v); setTwice(false); onTyping?.(withTitle(titled, v), isGroup ? group : ""); };
  const setGroup = (v: string) => { setGroupRaw(v); onTyping?.(name, v); };
  const pickTitle = (t: Title) => { const next = title === t ? "" : t; setTitle(next); setTwice(false); onTyping?.(withTitle(next, name), ""); };
  const ready = !!name.trim() && (!isGroup || !!group.trim());

  async function send(entries: NewEntry[]) {
    if (!(await onDone(entries))) return;
    if (edit) return;
    setNameRaw(""); setTitle(""); setGroupRaw(""); setSize(1); setAbout(""); setNote(null); setMany(null); setTwice(false);
    onTyping?.("", "");
  }
  const submit = () => {
    if (!ready) return;
    if (!edit && !twice && names.some((n) => sameGuest(n, full))) { setTwice(true); return; }
    const two = kind === "person" && splitTitle(full).title === "Mr & Mrs";
    void send([tidy({ name: full, size: isGroup ? Number(about) || 1 : two ? 2 : size, group: isGroup ? group : undefined, note: note ?? undefined })]);
  };

  const pasted = many === null ? [] : parseLines(many);
  const room = LIST_MAX - names.length;
  const already = pasted.filter((p) => names.some((n) => sameGuest(n, p.name))).length;

  if (many !== null) {
    return (
      <div style={{ display: "grid", gap: 8 }}>
        <textarea className="b2-input" rows={6} value={many} aria-label="Several names, one per line" autoFocus
          placeholder={"One per line, with how many people:\nPriya & family, 4\nUncle Tenzin, 2\nAisha"} onChange={(e) => setMany(e.target.value)} />
        {already > 0 && <p className="b2-small b2-tip"><Icon name="alert" className="" />{already} of these {already === 1 ? "names is" : "names are"} already on your list.</p>}
        {pasted.length > room && <p className="b2-small b2-tip"><Icon name="alert" className="" />A list holds {LIST_MAX}. Only the first {Math.max(0, room)} of these will be added.</p>}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button type="button" className="b2-btn b2-primary" disabled={busy || !pasted.length || room <= 0} onClick={() => void send(pasted.slice(0, room))}>
            <Icon name="plus" className="" />Add {pasted.length || ""} {pasted.length === 1 ? "name" : "names"}
          </button>
          <button type="button" className="b2-btn b2-quiet" onClick={() => setMany(null)}><Icon name="close" className="" />Cancel</button>
        </div>
      </div>
    );
  }

  return (
    <form style={{ display: "grid", gap: 10 }} onSubmit={(e) => { e.preventDefault(); submit(); }}>
      <div className="b2-gkind" role="radiogroup" aria-label="One person, a family, or a group">
        {([["person", "Individual", "user"], ["family", "Family", "home"], ["group", "Group", "people"]] as const).map(([k, label, icon]) => (
          <button key={k} type="button" role="radio" aria-checked={kind === k} className="b2-chip" onClick={() => {
            setKind(k); setTwice(false); onTyping?.(k === "person" ? withTitle(title, name) : name, k === "group" ? group : "");
            if (k === "person") setSize(1); else if (k === "family" && size < 2) setSize(2);
          }}>
            <Icon name={icon} className="" />{label}
          </button>
        ))}
      </div>
      {isGroup ? (
        <>
          <p className="b2-small b2-tip"><Icon name="share" className="" />One link for the whole group. Your contact shares it, and each family replies for itself.</p>
          <label className="b2-field"><span className="b2-label">Who will share it?</span>
            <input className="b2-input b2-input-sm" value={name} maxLength={120} placeholder="e.g. Tomasz Kowalski" onChange={(e) => setName(e.target.value)} /></label>
          <label className="b2-field"><span className="b2-label">Name of the group</span>
            <input className="b2-input b2-input-sm" value={group} maxLength={80} placeholder="e.g. Kabayan Club, or Reading Samaj" onChange={(e) => setGroup(e.target.value)} /></label>
          <label className="b2-field"><span className="b2-label">About how many people?</span>
            <input className="b2-input b2-input-sm" value={about} inputMode="numeric" maxLength={3} placeholder="e.g. 45" onChange={(e) => setAbout(e.target.value.replace(/\D/g, ""))} /></label>
        </>
      ) : (
        <>
          {kind === "person" && (
            <div style={{ display: "grid", gap: 6 }}>
              <span className="b2-label">Title (optional)</span>
              <div className="b2-chips" role="group" aria-label="Title">
                {TITLES.map((t) => <button key={t} type="button" className="b2-chip b2-chip-sm" aria-pressed={title === t} onClick={() => pickTitle(t)}>{t}</button>)}
              </div>
            </div>
          )}
          <input className="b2-input" value={name} maxLength={110} aria-label="Name, as it goes on the envelope"
            placeholder={kind === "family" ? "e.g. The Reyes family, or the Singh family" : title ? "e.g. Maria Santos, or just Santos" : "e.g. Maria Santos"}
            onChange={(e) => setName(e.target.value)} />
          {full && <p className="b2-small b2-tip"><Icon name="envelope" className="" /><span>On the envelope: <strong>{full}</strong></span></p>}
          {kind === "family" && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
              <span className="b2-label">How many people</span>
              <Stepper n={size} set={setSize} />
            </div>
          )}
        </>
      )}
      {note !== null && (
        <label className="b2-field"><span className="b2-label">Note (only you see this)</span>
          <textarea className="b2-input b2-input-sm" rows={2} value={note} maxLength={300} placeholder="e.g. Group leader. Call first." onChange={(e) => setNote(e.target.value)} /></label>
      )}
      {twice && <p className="b2-note b2-tip" data-tone="warn" role="alert"><Icon name="alert" className="" />“{full}” is already on your list. Press Add again if this is someone else.</p>}
      <button type="submit" className="b2-btn b2-primary b2-block" disabled={busy || !ready}>
        <Icon name={edit ? "check" : "plus"} className="" />{edit ? "Save this entry" : "Add"}
      </button>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
        {note === null ? <button type="button" className="b2-link" onClick={() => setNote("")}><Icon name="pen" className="" />Add a note</button> : <span />}
        {edit ? <button type="button" className="b2-link" onClick={onCancel}><Icon name="close" className="" />Close</button>
          : <button type="button" className="b2-link" onClick={() => setMany("")}><Icon name="list" className="" />Paste several</button>}
      </div>
    </form>
  );
}
