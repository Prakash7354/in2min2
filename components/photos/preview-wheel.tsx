"use client";

// The builder's preview of the photo wheel, turning as it will on the day
// (owner, 16 Nov 2026: in the preview "those wheel photos are not moving").
// The host's own photos first, then drawn sample pictures until guests add
// theirs. Thumbnails keep the still fan (event-view.tsx, Fan).

import type { EventViewData } from "@/lib/event-view";
import { skyFor } from "@/lib/catalog";
import type { WallPhoto } from "@/lib/photos";
import { PhotoWheel } from "./photo-wheel";
import { SAMPLE_PHOTOS, sampleSrc } from "./samples";

const NONE = { ids: [] as string[], n: 0 };

// The host's real wall, for the builder's preview (owner, 10 Dec 2026: photos
// they added didn't show on the preview's wheel).
export type PreviewPic = { url: string; w: number; h: number; loves: number };
export type WallPreview = { all: PreviewPic[]; best: PreviewPic[] };

export function PreviewWheel({ d, wall }: { d: EventViewData; wall?: WallPreview }) {
  const real = wall?.all ?? [];
  const own = real.length ? real.map((p) => p.url) : d.cover ? [d.cover, ...d.moreCovers] : [];
  const mine = own.map((_, i) => ({ id: `own-${i}`, w: real[i]?.w ?? 1200, h: real[i]?.h ?? 1600, by: "You", at: "", loves: real[i]?.loves }));
  // Drawn pictures fill in only while there are fewer than four real ones.
  const photos: WallPhoto[] = real.length >= 4 ? mine : [...mine, ...SAMPLE_PHOTOS];
  const srcOf = (p: WallPhoto) => (p.id.startsWith("own-") ? own[Number(p.id.slice(4))] ?? "" : sampleSrc(p.id));
  return (
    <PhotoWheel key={own.join("|").length} eventId="preview" photos={photos} stars={[]} arrivals={NONE} motion={d.motion} celebrate={false}
      sky={skyFor(d.palette)} srcOf={srcOf} />
  );
}
