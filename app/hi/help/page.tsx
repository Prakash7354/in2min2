// in2min2.com/hi/help: the help library in Hindi (16 Dec 2026, plan
// docs/PLAN-website-languages.md). Same page as /help, in lib/i18n/hi/help.ts's words.

import type { Metadata } from "next";
import { HelpIndex, helpIndexMetadata } from "@/components/site/help-pages";
import "../../site.css";

export const metadata: Metadata = helpIndexMetadata("hi");

export default function HindiHelpPage() {
  return <HelpIndex lang="hi" />;
}
