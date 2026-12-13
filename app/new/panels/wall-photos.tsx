"use client";

// The photos on the wall, changed where they are (owner, 10 Dec 2026): used by
// the Photos screen and the Live part of the On the day page.

import { Icon } from "@/components/icons";
import { useState } from "react";
import { eventType } from "@/lib/catalog";
import { photoUrl } from "@/lib/photos";
import { asked, type HostPhoto } from "../../builder/photos";
import { useB2 } from "../context";
import { PhotoSlots, type SlotAction } from "../photo-slots";
import { Section } from "../ui";

export function WallPhotos() {
  const { d, photos: state, say } = useB2();
  const [busy, setBusy] = useState(false);
  const eventId = d.eventId;
  if (!eventId) return null;
  const all = state.rows ?? [];
  // What needs the host comes first.
  const rank = (p: HostPhoto) => (asked(p) ? 0 : p.status === "waiting" ? 1 : p.status === "shown" ? 2 : 3);
  const rows = [...all].sort((a, b) => rank(a) - rank(b));
  const waiting = rows.filter((p) => p.status === "waiting");
  const ownName = d.scale === "community" ? (d.organiserName.trim() || "The organisers") : eventType(d.eventType)?.sensitive ? "The family" : "The hosts";

  const act = async (ids: string[], status: HostPhoto["status"], done: string) =>
    say((await state.setStatus(ids, status)) ? done : "That didn't work. Please try again.");
  async function upload(files: File[]) {
    setBusy(true);
    const r = await state.addOwn(files, ownName, () => {});
    setBusy(false);
    say([r.added ? `${r.added === 1 ? "Your photo is" : `${r.added} photos are`} on the wall.` : null, r.problem].filter(Boolean).join(" ") || "Nothing was added.");
  }
  async function replace(old: HostPhoto, file: File) {
    setBusy(true);
    const r = await state.addOwn([file], ownName, () => {});
    if (r.added) await state.setStatus([old.id], "hidden");
    setBusy(false);
    say(r.added ? "Replaced. The old one is hidden, not deleted." : r.problem ?? "Nothing was changed.");
  }
  async function remove(p: HostPhoto) {
    if (!window.confirm("Remove this photo for good? It can't be brought back.")) return;
    say((await state.removeForGood([p.id])) ? "Photo removed for good." : "Couldn't remove it. Only the owner and co-hosts can.");
  }
  function actions(i: number): SlotAction[] {
    const p = rows[i];
    if (asked(p)) return [{ label: "Show again", run: () => void act([p.id], "shown", "Shown again. A later request won't hide it.") }];
    if (p.status === "waiting") return [{ label: "Show it", strong: true, run: () => void act([p.id], "shown", "On the wall.") }, { label: "Hide", run: () => void act([p.id], "hidden", "Hidden.") }];
    if (p.status === "hidden") return [{ label: "Show it", run: () => void act([p.id], "shown", "On the wall.") }];
    const hide = { label: "Hide", run: () => void act([p.id], "hidden", "Hidden.") };
    if (p.favourite === undefined) return [hide];
    const on = !p.favourite;
    return [{ label: p.favourite ? "★ Favourite (undo)" : "☆ Favourite", run: () => void state.setFavourite(p.id, on).then((ok) => say(!ok ? "That didn't work. Please try again." : on ? "A favourite: it comes round the wheel more often." : "No longer a favourite.")) }, hide];
  }

  return (
    <Section icon="images" title="Your photos" line={rows.length ? "Tap a photo to see it big, replace it or remove it. ♥ shows guests' loves." : "No photos yet. Upload your own, or share the photo link."}
      action={waiting.length > 1 ? <button type="button" className="b2-chip b2-chip-sm b2-chip-strong" onClick={() => void act(waiting.map((p) => p.id), "shown", `${waiting.length} photos are on the wall.`)}><Icon name="eye" className="" />Show all</button> : undefined}>
      <PhotoSlots busy={busy} disabled={!d.toggles.photo_wall || state.notReady} max={state.wall?.photoLimit ?? null}
        items={rows.map((p) => ({
          id: p.id, src: photoUrl(eventId, p.id, "t"), big: photoUrl(eventId, p.id, "p"),
          badge: asked(p) ? "Remove?" : p.status === "waiting" ? "Waiting" : p.status === "hidden" ? "Hidden" : p.favourite || p.love_count ? `${p.favourite ? "★ " : ""}${p.love_count ? `♥ ${p.love_count}` : ""}` : undefined,
          caption: `${p.added_by ? `Added by ${p.added_by}` : "Added by a guest"}${p.love_count ? ` · ♥ ${p.love_count}` : ""}${asked(p) ? `. Asked to be removed: ${p.removal_note ? `“${p.removal_note}”` : "no reason given"}` : p.status === "waiting" ? ". Waiting for your OK." : ""}`,
        }))}
        onUpload={(f) => void upload(f)} onReplace={(i, f) => void replace(rows[i], f)} onRemove={(i) => void remove(rows[i])} removeLabel="Remove for good" actions={actions} />
    </Section>
  );
}
