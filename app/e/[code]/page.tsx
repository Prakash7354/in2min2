// in2min2.com/e/{code}: the short link (easy to read aloud) → the full address.

import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { DemoPhone } from "@/components/tv/demo-phone";
import { DEMO_CODE } from "@/lib/tv-demo";
import { resolveShortCode } from "@/lib/public-event";

export async function generateMetadata({ params }: PageProps<"/e/[code]">): Promise<Metadata> {
  const { code } = await params;
  return code.toLowerCase() === DEMO_CODE ? { title: "Send a picture to the TV · in2min2", robots: { index: false, follow: false } } : {};
}

export default async function ShortLink({ params, searchParams }: PageProps<"/e/[code]">) {
  const { code } = await params;
  // The demo (owner, 29 Nov 2026): in2min2.com/e/demo is the phone side of the TV demo.
  if (code.toLowerCase() === DEMO_CODE) return <DemoPhone />;
  const target = await resolveShortCode(code);
  if (!target) notFound();
  const g = (await searchParams).g;
  redirect(`/${target.type}/${target.slug}${typeof g === "string" ? `?g=${encodeURIComponent(g)}` : ""}`);
}
