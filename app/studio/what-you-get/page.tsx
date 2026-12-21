// in2min2.com/studio/what-you-get: the screen the "what you get" social clip is recorded from
// (scripts/dev/make-what-you-get.mjs). Our own screens, made-up people; never linked.

import type { Metadata } from "next";
import { toViewData } from "@/lib/draft";
import { heroShows, kindDraft } from "@/lib/site-samples";
import { Reel } from "./reel";
import "@/app/site.css";

export const metadata: Metadata = { title: "Studio · what you get", robots: { index: false, follow: false } };

export default function WhatYouGet() {
  const card = toViewData(kindDraft("blush-rose"));
  const wedding = heroShows().find((x) => x.key === "wedding")!;
  const dash = { ...wedding.dash, title: card.title, date: card.date, venue: ["The Walled Garden", "Hartley Park", "United Kingdom"], replyBy: "" };
  return <Reel data={card} dash={dash} />;
}
