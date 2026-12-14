// in2min2.com/tv: type an event's code on any TV or laptop to open its photo
// wheel or slideshow (lib/tv-code.ts). Plain GET form, so it works on old
// smart-TV browsers; /tv?code=…&show=… does the lookup.

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { TvCodeForm } from "@/components/tv/code-form";
import { asShow, tidyCode, tvTarget, TV_CLOSED, TV_PRIVATE, TV_SLOW } from "@/lib/tv-code";
import { DEMO_CODE } from "@/lib/tv-demo";

export const metadata: Metadata = {
  title: "Show photos on a TV · in2min2",
  description: "Type your event’s code to show your guests’ photos on a TV or big screen.",
  robots: { index: false, follow: false },
};

export default async function TvEntry({ searchParams }: PageProps<"/tv">) {
  const sp = await searchParams;
  const raw = typeof sp.code === "string" ? sp.code : "";
  if (!raw.trim()) return <TvCodeForm />;
  const t = await tvTarget(raw, asShow(sp.show));
  if (t.kind === "demo") redirect(asShow(sp.show) === "phone" ? `/e/${DEMO_CODE}` : `/tv/${DEMO_CODE}?show=${asShow(sp.show)}`);
  if (t.kind === "event") redirect(t.path);
  if (t.kind === "private" || t.kind === "closed") return <TvCodeForm code={t.code} error={t.kind === "private" ? TV_PRIVATE : TV_CLOSED} />;
  if (t.kind === "slow") return <TvCodeForm code={tidyCode(raw)} error={TV_SLOW} />;
  return <TvCodeForm code={tidyCode(raw)} error="We can’t find that code. Please check it and try again." />;
}
