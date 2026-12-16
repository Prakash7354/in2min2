// in2min2.com/wedding, /pasni and the rest: the page for each kind of event,
// above the guests' own pages at /{type}/{slug}. The page itself is
// components/site/kind-page.tsx.

import type { Metadata } from "next";
import { KindPageView, kindMetadata } from "@/components/site/kind-page";
import { KIND_PAGES } from "@/lib/kind-pages";
import "../site.css";

export const dynamicParams = false;
export function generateStaticParams() {
  return KIND_PAGES.map((k) => ({ type: k.type }));
}

export async function generateMetadata({ params }: PageProps<"/[type]">): Promise<Metadata> {
  return kindMetadata("en", (await params).type);
}

export default async function KindPage({ params }: PageProps<"/[type]">) {
  return <KindPageView lang="en" type={(await params).type} />;
}
