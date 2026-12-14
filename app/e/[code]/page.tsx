// in2min2.com/e/{code}: the short link (easy to read aloud) → the full address.

import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { DemoPhone } from "@/components/tv/demo-phone";
import { DEMO_CODE } from "@/lib/tv-demo";
import { resolveShortCode } from "@/lib/short-code";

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
  if (target === "slow") {
    return (
      <main className="grid min-h-dvh place-items-center bg-[#0b1530] px-6 py-10 text-center text-white">
        <div className="grid max-w-md gap-4">
          <h1 className="m-0 text-3xl font-extrabold">Please wait a little</h1>
          <p className="m-0 text-lg text-[#c8d6ea]">Too many wrong links were tried from your internet connection. Wait a while, then open your link again.</p>
        </div>
      </main>
    );
  }
  const g = (await searchParams).g;
  redirect(`/${target.type}/${target.slug}${typeof g === "string" ? `?g=${encodeURIComponent(g)}` : ""}`);
}
