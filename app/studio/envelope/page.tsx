// in2min2.com/studio/envelope?kind=christmas: the envelope and the guest page, full screen, as a
// guest sees them (owner, 6 Dec 2026). Our workbench and the stage the social clips are
// recorded from; never linked, kept out of search.

import type { Metadata } from "next";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ENVELOPE_EFFECTS, envelopeSceneOf, type EnvelopeEffect } from "@/lib/catalog";
import { kindDraft } from "@/lib/site-samples";
import { toViewData, type Draft } from "@/lib/draft";
import { Stage } from "./stage";
import type { LeadPicture } from "./lead-in";

// &lead=hand: the hand-and-phone lead-in. The picture (Canva Pro) is made by
// scripts/art/hand-phone.mjs into the git-ignored public/_studio/, so it exists only on our Mac.
function leadPicture(name: string): LeadPicture | undefined {
  const dir = join(process.cwd(), "public/_studio");
  const box = join(dir, `${name}.json`);
  if (!existsSync(box) || !existsSync(join(dir, `${name}.webp`))) return undefined;
  return { src: `/_studio/${name}.webp`, ...JSON.parse(readFileSync(box, "utf8")) };
}

// A clip may be posted weeks after it is recorded, so its date is never nearer than about ten
// weeks: the countdown and "Please reply by" must still be ahead on the posting day.
function farEnough(d: Draft): Draft {
  const day = new Date();
  day.setUTCDate(day.getUTCDate() + 70);
  if (d.date >= day.toISOString().slice(0, 10)) return d;
  day.setUTCDate(day.getUTCDate() + ((6 - day.getUTCDay() + 7) % 7));
  return { ...d, date: day.toISOString().slice(0, 10) };
}

export const metadata: Metadata = { title: "Studio · envelope", robots: { index: false, follow: false } };

export default async function EnvelopeStudio({ searchParams }: PageProps<"/studio/envelope">) {
  const q = await searchParams;
  const kind = typeof q.kind === "string" ? q.kind : "christmas";
  const shape = q.shape === "landscape" ? "" : "portrait";
  const draft = farEnough(kindDraft(kind));
  // &fx=petals,glow tries other opening effects than the design's own
  const fx = typeof q.fx === "string" ? q.fx.split(",").filter((x): x is EnvelopeEffect => (ENVELOPE_EFFECTS as string[]).includes(x)) : undefined;
  const data = toViewData({ ...draft, envelope: true, envShape: shape });
  const lead = q.lead === "hand" ? leadPicture(typeof q.pic === "string" ? q.pic : "phone-on-hand-002") : undefined;
  // &hook=… the line over the first second ("" for none); the envelope's names go on the phone's notification
  const hook = typeof q.hook === "string" ? q.hook : "Your invitation just arrived 💌";
  const backdrop = envelopeSceneOf(data.border, data.typeKey, data.palette.key)?.file;
  return <main style={{ minHeight: "100dvh" }}><Stage data={data} title={data.copy.card_headline?.trim() || data.title} fx={fx?.length ? fx : undefined} lead={lead} backdrop={backdrop} hook={hook} /></main>;
}
