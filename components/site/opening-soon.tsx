"use client";

// A small bar at the foot of the website while new sign-ups are off. It sits
// over the page's foot, so nothing jumps when it appears.

import { Icon } from "@/components/icons";
import { OpeningSoonWords } from "@/components/opening-soon-words";
import { useSignupsClosed } from "@/lib/opening-soon";
import Link from "next/link";
import type { Lang } from "@/lib/i18n/locales";

export function OpeningSoonBar({ lang = "en" }: { lang?: Lang }) {
  if (!useSignupsClosed()) return null;
  return (
    <p className="s-opening" role="status">
      <Icon name="bell" className="s-i" />{lang === "ne"
        ? <span><strong>हामी छिट्टै खुल्दैछौँ।</strong> कुनै सुझाव वा चाँडै प्रयोग गर्न, कृपया <Link href="/ne/contact" target="_blank">सम्पर्क गर्नुहोस्</Link>।</span>
        : <OpeningSoonWords />}
    </p>
  );
}
