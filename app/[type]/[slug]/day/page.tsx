// in2min2.com/{type}/{slug}/day: the page for the day, opened early from the
// invitation's "See more" (owner, 10 Dec 2026). Guests see what the host has
// published so far. From the day on, the main link shows the day itself (and
// later the thank-you), so this address sends them there.

import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import EventView from "@/components/event/event-view";
import { eventFontVariables } from "@/components/event/fonts";
import { PhotoWall } from "@/components/photos/photo-wall";
import { getPublicEvent } from "@/lib/public-event";

export const metadata: Metadata = { title: "The page for the day · in2min2", robots: { index: false, follow: false } };

function serverNow(): number {
  return Date.now();
}

export default async function DayPage({ params, searchParams }: PageProps<"/[type]/[slug]/day">) {
  const { type, slug } = await params;
  const sp = await searchParams;
  const g = typeof sp.g === "string" && /^[A-Za-z0-9]{16,64}$/.test(sp.g) ? sp.g : undefined;
  const page = await getPublicEvent(type, slug, g);
  if (page.kind === "missing") notFound();
  const main = `/${type}/${slug}${g ? `?g=${g}` : ""}`;
  // Private, closed, or the day has come: the main link says what to say.
  // …or the host hasn't switched the link to this page on.
  if (page.kind !== "event" || page.view !== "page" || !page.data.dayLink) redirect(main);

  const d = page.data;
  const p = d.palette;
  // Only if the host opened photos before the day.
  const photos = d.toggles.photo_wall && page.photosEarly ? (
    <PhotoWall type={type} slug={slug} token={page.viaGuestLink ? g ?? null : null} sensitive={d.sensitive} live={false} motion={d.motion} compact />
  ) : undefined;
  return (
    <main className={`${eventFontVariables} min-h-dvh sm:py-8`} style={{ background: p.gradient ? `linear-gradient(${p.soft}e6, ${p.soft}e6), ${p.gradient}` : p.soft }}>
      <div className="mx-auto w-full max-w-2xl overflow-clip sm:rounded-3xl sm:shadow-[0_24px_60px_-28px_rgba(0,0,0,0.45)]">
        <EventView data={d} view="live" now={serverNow()} anchors soon photos={photos}
          printHref={`/${type}/${slug}/programme${g ? `?g=${g}` : ""}`} />
      </div>
      <p className="px-4 py-6 text-center">
        <Link href={main} className="inline-flex min-h-11 items-center font-bold underline underline-offset-4" style={{ color: p.main }}>Back to the invitation</Link>
      </p>
    </main>
  );
}
