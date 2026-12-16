"use client";

// A small bar at the foot of the website while new sign-ups are off. It sits
// over the page's foot, so nothing jumps when it appears.

import { Icon } from "@/components/icons";
import { OpeningSoonWords } from "@/components/opening-soon-words";
import { useSignupsClosed } from "@/lib/opening-soon";
import Link from "next/link";
import type { Lang } from "@/lib/i18n/locales";
import { pagePath } from "@/lib/i18n/site";
import { sharedWords } from "@/lib/i18n/shared";

export function OpeningSoonBar({ lang = "en" }: { lang?: Lang }) {
  const closed = useSignupsClosed();
  if (!closed) return null;
  const w = sharedWords(lang).opening;
  return (
    <p className="s-opening" role="status">
      <Icon name="bell" className="s-i" />{lang === "en"
        ? <OpeningSoonWords />
        : <span><strong>{w.strong}</strong> {w.pre} <Link href={pagePath(lang, "contact")} target="_blank">{w.link}</Link>{w.post}</span>}
    </p>
  );
}
