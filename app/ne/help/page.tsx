// in2min2.com/ne/help: the help library in Nepali (15 Dec 2026, plan
// docs/PLAN-website-languages.md). Same page as /help, in lib/i18n/ne/help.ts's words.

import type { Metadata } from "next";
import { HelpIndex, helpIndexMetadata } from "@/components/site/help-pages";
import "../../site.css";

export const metadata: Metadata = helpIndexMetadata("ne");

export default function NepaliHelpPage() {
  return <HelpIndex lang="ne" />;
}
