"use client";

// The thank-you page's 12 best photos (owner, 10 Dec 2026). Chosen for the host
// (favourites, then most loved) until they replace, remove or add one; then it
// is their own list, until "Choose for me again". Saved straight to the live
// page, no need to publish.

import { useState } from "react";
import { Icon } from "@/components/icons";
import { BEST_MAX, bestPhotos, photoUrl } from "@/lib/photos";
import type { HostPhoto, PhotosState } from "../../builder/photos";
import { Section } from "../ui";

export function BestPhotos({ shown, eventId, state, say }: { shown: HostPhoto[]; eventId: string; state: PhotosState; say: (m: string) => void }) {
  const chosen = state.wall?.best ?? null;
  const best = bestPhotos(shown.map((p) => ({ id: p.id, fav: !!p.favourite, loves: p.love_count ?? 0, at: p.ready_at ?? p.created_at })), chosen);
  const ids = best.map((p) => p.id);
  const [at, setAt] = useState<number | null>(null);        // the tile tapped
  const [picking, setPicking] = useState<number | "add" | null>(null);
  const others = shown.filter((p) => !ids.includes(p.id));
  if (!state.wall || !shown.length) return null;

  async function save(next: string[] | null, done: string) {
    setAt(null);
    setPicking(null);
    say((await state.saveBest(next)) ? done : "Couldn't save. Please try again.");
  }
  const img = (id: string) => (
    // eslint-disable-next-line @next/next/no-img-element -- R2 thumbnail
    <img src={photoUrl(eventId, id, "t")} alt="" loading="lazy" />
  );

  return (
    <div id="b2-best" style={{ scrollMarginTop: 70 }}>
    <Section icon="star" title={`Thank-you page: best ${BEST_MAX} photos`}
      line={chosen ? "Your own choice. Tap a photo to replace or remove it." : "Chosen for you: your favourites, then the most loved. Tap a photo to replace or remove it."}>
      <div className="b2-grid3">
        {ids.map((id, i) => (
          <button key={id} type="button" aria-label={`Photo ${i + 1}`} aria-pressed={at === i} data-picked={at === i ? "" : undefined} onClick={() => setAt(at === i ? null : i)}>
            {img(id)}
            <span>{i + 1}</span>
          </button>
        ))}
        {ids.length < BEST_MAX && others.length > 0 && (
          <button type="button" className="b2-bestadd" onClick={() => setPicking("add")}><Icon name="plus" className="size-6" />Add</button>
        )}
      </div>
      {at !== null && ids[at] && (
        <div className="b2-chips">
          <span className="b2-label" style={{ alignSelf: "center" }}>Photo {at + 1}:</span>
          {others.length > 0 && <button type="button" className="b2-chip b2-chip-sm b2-chip-strong" onClick={() => setPicking(at)}>Replace</button>}
          <button type="button" className="b2-chip b2-chip-sm" onClick={() => void save(ids.filter((_, j) => j !== at), "Taken off the thank-you page. It stays on your wall.")}>Remove</button>
        </div>
      )}
      {chosen && <button type="button" className="b2-btn b2-quiet" style={{ justifySelf: "start" }} onClick={() => void save(null, "Chosen for you again.")}>Choose for me again</button>}

      {picking !== null && (
        <div className="b2-picker" role="dialog" aria-modal="true" aria-label="Choose a photo">
          <div className="b2-pickerbar">
            <strong>{picking === "add" ? "Add which photo?" : "Replace it with which photo?"}</strong>
            <button type="button" className="b2-chip b2-chip-sm" onClick={() => setPicking(null)}>Close</button>
          </div>
          <div className="b2-grid3">
            {others.map((p) => (
              <button key={p.id} type="button" aria-label={`Photo${p.added_by ? ` by ${p.added_by}` : ""}`}
                onClick={() => void save(picking === "add" ? [...ids, p.id] : ids.map((id, j) => (j === picking ? p.id : id)), picking === "add" ? "Added to the thank-you page." : "Replaced.")}>
                {img(p.id)}
                {!!p.love_count && <span>♥ {p.love_count}</span>}
              </button>
            ))}
          </div>
        </div>
      )}
    </Section>
    </div>
  );
}
