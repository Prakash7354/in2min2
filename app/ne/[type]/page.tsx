// in2min2.com/ne/wedding and /ne/birthday: those event pages in Nepali
// (words in lib/i18n/ne/kinds.json). Never Pasni (lib/i18n/kinds.ts).

import type { Metadata } from "next";
import { KindPageView, kindMetadata } from "@/components/site/kind-page";
import { TRANSLATED_KINDS } from "@/lib/i18n/kinds";
import "../../site.css";

export const dynamicParams = false;
export function generateStaticParams() {
  return TRANSLATED_KINDS.map((type) => ({ type }));
}

export async function generateMetadata({ params }: PageProps<"/ne/[type]">): Promise<Metadata> {
  return kindMetadata("ne", (await params).type);
}

export default async function NepaliKindPage({ params }: PageProps<"/ne/[type]">) {
  return <KindPageView lang="ne" type={(await params).type} />;
}
