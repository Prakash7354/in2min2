// in2min2.com/ne: the home page in Nepali (stage 2 of
// docs/PLAN-website-languages.md; words in lib/i18n/home.ts).

import type { Metadata } from "next";
import { HomePage, homeMetadata } from "@/components/site/home-page";
import "../site.css";

export const metadata: Metadata = homeMetadata("ne");

export default function NepaliHome() {
  return <HomePage lang="ne" />;
}
