// in2min2.com/help/{article}: one help article (owner, 27 Nov 2026). Made at
// build time; the page is components/site/help-pages.tsx.

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HelpArticle, helpArticleMetadata } from "@/components/site/help-pages";
import { ARTICLES, articleOf } from "@/lib/help";
import "../../site.css";

export const dynamicParams = false;
export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/help/[slug]">): Promise<Metadata> {
  return helpArticleMetadata("en", (await params).slug);
}

export default async function HelpArticlePage({ params }: PageProps<"/help/[slug]">) {
  const { slug } = await params;
  if (!articleOf(slug)) notFound();
  return <HelpArticle lang="en" slug={slug} />;
}
