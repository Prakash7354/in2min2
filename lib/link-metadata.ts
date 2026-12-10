// The preview for the photos and TV pages: their own words, with the event's
// picture. A private event gets the words only (its pictures aren't shown to
// someone without a guest's link), never the in2min2 advert.

import type { Metadata } from "next";
import type { Preview } from "@/lib/link-preview";
import { getPublicEvent } from "@/lib/public-event";

export async function linkMetadata(type: string, slug: string, words: Preview): Promise<Metadata> {
  const page = await getPublicEvent(type, slug);
  const picture = page.kind === "event" ? (words.card && page.cards[words.card]) || page.shareImage : null;
  const images = picture ? [{ url: picture, width: 1200, height: 630, alt: words.title }] : [];
  return {
    title: `${words.title} · in2min2`,
    description: words.description,
    robots: { index: false, follow: false },
    openGraph: { type: "website", siteName: "in2min2", title: words.title, description: words.description, images },
    twitter: { card: picture ? "summary_large_image" : "summary", title: words.title, description: words.description, images: images.map((i) => i.url) },
  };
}
