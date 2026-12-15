// in2min2.com/ne/help/{article}: one help article in Nepali (15 Dec 2026).
// An article not yet translated shows in English with a note.

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HelpArticle, helpArticleMetadata } from "@/components/site/help-pages";
import { ARTICLES, articleOf } from "@/lib/help";
import "../../../site.css";

export const dynamicParams = false;
export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/ne/help/[slug]">): Promise<Metadata> {
  return helpArticleMetadata("ne", (await params).slug);
}

export default async function NepaliHelpArticlePage({ params }: PageProps<"/ne/help/[slug]">) {
  const { slug } = await params;
  if (!articleOf(slug)) notFound();
  return <HelpArticle lang="ne" slug={slug} />;
}
