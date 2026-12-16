// in2min2.com/hi/wedding and /hi/birthday: those event pages in Hindi
// (words in lib/i18n/hi/kinds.json). Never Pasni (lib/i18n/kinds.ts).

import type { Metadata } from "next";
import { KindPageView, kindMetadata } from "@/components/site/kind-page";
import { TRANSLATED_KINDS } from "@/lib/i18n/kinds";
import "../../site.css";

export const dynamicParams = false;
export function generateStaticParams() {
  return TRANSLATED_KINDS.map((type) => ({ type }));
}

export async function generateMetadata({ params }: PageProps<"/hi/[type]">): Promise<Metadata> {
  return kindMetadata("hi", (await params).type);
}

export default async function HindiKindPage({ params }: PageProps<"/hi/[type]">) {
  return <KindPageView lang="hi" type={(await params).type} />;
}
