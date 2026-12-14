// in2min2.com/tv/{code}: the same as typing the code at in2min2.com/tv, for
// anyone who wants one address to type. `demo` is the website's demo TV.

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { TvDemo } from "@/components/tv/tv-demo";
import { TvCodeForm } from "@/components/tv/code-form";
import { siteOrigin } from "@/lib/public-wall";
import { asShow, tvTarget, TV_CLOSED, TV_PRIVATE, TV_SLOW } from "@/lib/tv-code";
import { DEMO_CODE } from "@/lib/tv-demo";

export const metadata: Metadata = { title: "Photos on a TV · in2min2", robots: { index: false, follow: false } };

export default async function TvByCode({ params, searchParams }: PageProps<"/tv/[code]">) {
  const { code } = await params;
  const t = await tvTarget(decodeURIComponent(code), asShow((await searchParams).show));
  if (t.kind === "event") redirect(t.path);
  if (t.kind === "private" || t.kind === "closed") return <TvCodeForm code={t.code} error={t.kind === "private" ? TV_PRIVATE : TV_CLOSED} />;
  if (t.kind === "slow") return <TvCodeForm code={t.code} error={TV_SLOW} />;
  if (t.kind === "none") return <TvCodeForm code={t.code} error="We can't find that code. Please check it and try again." />;
  if (asShow((await searchParams).show) === "phone") redirect(`/e/${DEMO_CODE}`);
  return <TvDemo origin={await siteOrigin()} show={asShow((await searchParams).show)} />;
}
