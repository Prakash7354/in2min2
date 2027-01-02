// in2min2.com/studio/screen: one gallery design's card at the shape of a phone screen, for fitting onto stock photos
// of people holding a phone (2 Jan 2027). Never linked, kept out of search.
//   ?design=wedding-blush-rose&a=2.15&nophoto=1     a = screen height divided by width
import type { Metadata } from "next";
import "@/app/site.css";
import "@/components/site/stage-phone.css";
import EventView from "@/components/event/event-view";
import { designSample } from "@/lib/site-samples";

export const metadata: Metadata = { title: "Studio · screen", robots: { index: false, follow: false } };
const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

export default async function Screen({ searchParams }: PageProps<"/studio/screen">) {
  const q = await searchParams;
  const sample = designSample(one(q.design) ?? "wedding-blush-rose");
  // nophoto=1: a painted or jewel card then leaves the photo out, which gives the words more room on a short screen
  const bare = sample && one(q.nophoto) === "1" ? { ...sample, cover: null, moreCovers: [] } : sample;
  const venue = one(q.venue)?.slice(0, 40);   // a shorter place name for a short screen
  const data = bare && venue ? { ...bare, venueName: venue } : bare;
  const a = Math.min(Math.max(Number(one(q.a)) || 2.15, 1.6), 3);
  if (!data) return <p>No such design</p>;
  return (
    <div className="s-p3screen" style={{ width: 300, margin: 0 }}>
      <div id="shot" className="s-gframe" style={{ aspectRatio: `1 / ${a}`, width: 300 }}>
        <EventView data={data} view="card" now={Date.UTC(2026, 11, 30, 12)} thumb />
      </div>
    </div>
  );
}
