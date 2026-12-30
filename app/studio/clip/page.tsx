// in2min2.com/studio/clip: one card, or the same card in several colours, framed for the social
// clips and stills (30 Dec 2026). Never linked, kept out of search. The scripts in scripts/dev
// (make-swap, make-closeup, make-stills) record it; the words and colours come from the URL.
//   ?design=birthday-frame-jw_blossom&kind=engagement&swaps=sat_plum,sat_cherry,sat_onyx&hook=…&names=1
//   &title=…&body=…&venue=…   &w=540&h=960   (the scripts zoom it with window.__zoom, see stage.tsx)

import type { Metadata } from "next";
import EventView from "@/components/event/event-view";
import { applyLook, designOf } from "@/app/new/kinds";
import { BACKDROPS } from "@/lib/catalog";
import { toViewData, type Draft } from "@/lib/draft";
import { designDraft, designTone, kindDraft } from "@/lib/site-samples";
import { ClipStage, type ClipSlide } from "./stage";

export const metadata: Metadata = { title: "Studio · clips", robots: { index: false, follow: false } };

// a clip may be posted weeks after it is recorded: the date is never nearer than 20 weeks, a Saturday
function farDate(): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + 140);
  d.setUTCDate(d.getUTCDate() + ((6 - d.getUTCDay() + 7) % 7));
  return d.toISOString().slice(0, 10);
}
const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);
const cut = (v: string | undefined, n: number) => v?.slice(0, n);

export default async function Clip({ searchParams }: PageProps<"/studio/clip">) {
  const q = await searchParams;
  const id = one(q.design) ?? "birthday-frame-jw_blossom";
  const dsg = designOf(id);
  const kind = one(q.kind);
  let base: Draft = (kind && dsg ? { ...applyLook(kindDraft(kind), dsg.look) } : designDraft(id)) ?? kindDraft("birthday");
  const title = cut(one(q.title), 60), body = cut(one(q.body), 160), venue = cut(one(q.venue), 60);
  base = { ...base, date: farDate(), ...(title ? { title } : {}), ...(venue ? { venueName: venue } : {}),
    copy: { ...base.copy, ...(title ? { card_headline: title } : {}), ...(body ? { card_invite_body: body } : {}) } };

  const swaps = (one(q.swaps) ?? "").split(",").filter(Boolean).map((k) => BACKDROPS.find((b) => b.key === k)).filter((b) => !!b);
  const variants: { name: string; draft: Draft }[] = swaps.length
    ? swaps.map((b) => ({ name: b!.name.replace(/^Satin /, ""), draft: { ...base, backdrop: b!.key, palette: b!.palette } }))
    : [{ name: "", draft: base }];
  const slides: ClipSlide[] = variants.map((v) => {
    const data = toViewData(v.draft);
    const t = designTone(data);
    return { name: v.name, glow: t.glow, deep: t.deep, accent: t.accent, node: <EventView data={data} view="card" now={Date.UTC(2026, 11, 30, 12)} /> };
  });
  const width = Math.min(Number(one(q.w)) || 540, 1080), height = Math.min(Number(one(q.h)) || 960, 1920);
  return <ClipStage slides={slides} width={width} height={height} hook={cut(one(q.hook), 60)} caption={q.names === "1"} />;
}
