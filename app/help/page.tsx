// in2min2.com/help: the help library (owner, 27 Nov 2026). Short answers to
// every "how do I…", grouped, with a search box. Made once at build time.
// The page is components/site/help-pages.tsx; articles are in lib/help.ts.

import type { Metadata } from "next";
import { HelpIndex, helpIndexMetadata } from "@/components/site/help-pages";
import "../site.css";

export const metadata: Metadata = helpIndexMetadata("en");

export default function HelpPage() {
  return <HelpIndex lang="en" />;
}
