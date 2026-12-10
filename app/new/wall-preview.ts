"use client";

// The photos on the host's own wall, for the preview (shown ones only).

import type { WallPreview } from "@/components/photos/preview-wheel";
import { bestPhotos, photoUrl } from "@/lib/photos";
import { useB2 } from "./context";

export function useWallPreview(): WallPreview | undefined {
  const { d, photos } = useB2();
  const eventId = d.eventId;
  if (!eventId || !photos.rows) return undefined;
  const shown = photos.rows.filter((p) => p.status === "shown")
    .map((p) => ({ id: p.id, fav: !!p.favourite, loves: p.love_count ?? 0, at: p.ready_at ?? p.created_at, url: photoUrl(eventId, p.id, "t"), w: p.width, h: p.height }));
  return { all: shown.slice(0, 24), best: bestPhotos(shown, photos.wall?.best ?? null) };
}
