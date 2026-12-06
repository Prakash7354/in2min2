// in2min2.com/studio/envelope?kind=christmas: the envelope and the guest page, full screen, as a
// guest sees them (owner, 6 Dec 2026). Our workbench and the stage the social clips are
// recorded from; never linked, kept out of search.

import type { Metadata } from "next";
import { kindDraft } from "@/lib/site-samples";
import { toViewData } from "@/lib/draft";
import { Stage } from "./stage";

export const metadata: Metadata = { title: "Studio · envelope", robots: { index: false, follow: false } };

export default async function EnvelopeStudio({ searchParams }: PageProps<"/studio/envelope">) {
  const q = await searchParams;
  const kind = typeof q.kind === "string" ? q.kind : "christmas";
  const shape = q.shape === "landscape" ? "" : "portrait";
  const draft = kindDraft(kind);
  const data = toViewData({ ...draft, envelope: true, envShape: shape });
  return <main style={{ minHeight: "100dvh" }}><Stage data={data} title={data.copy.card_headline?.trim() || data.title} /></main>;
}
