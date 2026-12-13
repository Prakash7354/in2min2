"use client";

// The thank-you page's 12 best photos (owner, 10 Dec 2026). Chosen for the host
// (favourites, then most loved) until they replace, remove or add one; then it
// is their own list, until "Choose for me again". Saved straight to the live
// page, no need to publish.

import { Icon } from "@/components/icons";
import { useState } from "react";
import { BEST_MAX, bestPhotos, photoUrl } from "@/lib/photos";
import type { HostPhoto, PhotosState } from "../../builder/photos";
import { PhotoSlots } from "../photo-slots";
import { Section } from "../ui";

export function BestPhotos({ shown, eventId, state, say, ownName = "The hosts" }: { shown: HostPhoto[]; eventId: string; state: PhotosState; say: (m: string) => void; ownName?: string }) {
  const chosen = state.wall?.best ?? null;
  const best = bestPhotos(shown.map((p) => ({ id: p.id, fav: !!p.favourite, loves: p.love_count ?? 0, at: p.ready_at ?? p.created_at })), chosen);
  const ids = best.map((p) => p.id);
  const [picking, setPicking] = useState<number | "add" | null>(null);
  const [busy, setBusy] = useState(false);
  const others = shown.filter((p) => !ids.includes(p.id));
  if (!state.wall) return null;

  async function save(next: string[] | null, done: string) {
    setPicking(null);
    say((await state.saveBest(next)) ? done : "Couldn't save. Please try again.");
  }
  // A photo uploaded here goes on the wall too, then into its place.
  async function upload(files: File[], at: number | null) {
    setBusy(true);
    const r = await state.addOwn(files, ownName, () => {});
    setBusy(false);
    if (!r.added) { say(r.problem ?? "Nothing was added."); return; }
    if (at !== null) return save(ids.map((id, j) => (j === at ? r.ids[0] ?? id : id)), "Replaced.");
    // Chosen for them already takes new photos in; their own list needs telling.
    if (chosen) return save([...ids, ...r.ids].slice(0, BEST_MAX), "Added to the thank-you page.");
    say(r.added === 1 ? "Your photo is added." : `${r.added} photos are added.`);
  }

  return (
    <div id="b2-best" style={{ scrollMarginTop: 70 }}>
    <Section icon="star" title={`Thank-you page: best ${BEST_MAX} photos`}
      line={`${chosen ? "Your own choice." : "Chosen for you: your favourites, then the most loved."} Tap a photo to see it big, replace it or remove it.`}>
      <PhotoSlots busy={busy} max={BEST_MAX}
        items={ids.map((id, i) => ({ id, src: photoUrl(eventId, id, "t"), big: photoUrl(eventId, id, "p"), badge: i + 1 }))}
        onUpload={(f) => void upload(f, null)} onReplace={(i, f) => void upload([f], i)}
        onRemove={(i) => void save(ids.filter((_, j) => j !== i), "Taken off the thank-you page. It stays on your wall.")}
        actions={(i) => (others.length ? [{ label: "Swap for one on the wall", run: () => setPicking(i) }] : [])} />
      {ids.length < BEST_MAX && others.length > 0 && picking === null && <button type="button" className="b2-chip b2-chip-sm" style={{ justifySelf: "start" }} onClick={() => setPicking("add")}>Add one from the wall</button>}
      {picking !== null && (
        <>
          <p className="b2-label">{picking === "add" ? "Tap the one to add" : `Tap the one to put in place ${picking + 1}`}</p>
          <div className="b2-grid3">
            {others.map((p) => (
              <button key={p.id} type="button" aria-label={`Photo${p.added_by ? ` by ${p.added_by}` : ""}`}
                onClick={() => void save(picking === "add" ? [...ids, p.id] : ids.map((id, j) => (j === picking ? p.id : id)), picking === "add" ? "Added to the thank-you page." : "Replaced.")}>
                {/* eslint-disable-next-line @next/next/no-img-element -- R2 thumbnail */}
                <img src={photoUrl(eventId, p.id, "t")} alt="" loading="lazy" />
                {!!p.love_count && <span>♥ {p.love_count}</span>}
              </button>
            ))}
          </div>
          <button type="button" className="b2-chip b2-chip-sm" style={{ justifySelf: "start" }} onClick={() => setPicking(null)}>Cancel</button>
        </>
      )}
      {chosen && <button type="button" className="b2-btn b2-quiet" style={{ justifySelf: "start" }} onClick={() => void save(null, "Chosen for you again.")}><Icon name="sparkle" className="" />Choose for me again</button>}
    </Section>
    </div>
  );
}
