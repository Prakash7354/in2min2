// in2min2.com/g: make a seasonal greeting link (lib/greetings.ts). Pick the occasion, type your name, copy the link and a ready caption.
// Nothing is stored and no account is needed. Not listed by search engines or in the menus yet (owner, 30 Dec 2026).

import type { Metadata } from "next";
import { GreetingMaker } from "./maker";
import { GREETINGS } from "@/lib/greetings";

export const metadata: Metadata = { title: "Send a greeting · in2min2", robots: { index: false, follow: false } };

export default function GreetingsPage() {
  const list = GREETINGS.map((g) => ({ slug: g.slug, name: g.menu ? { en: g.menu, ne: g.menu } : g.name, date: g.date }));
  return <GreetingMaker greetings={list} />;
}
