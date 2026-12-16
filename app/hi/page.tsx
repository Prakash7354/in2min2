// in2min2.com/hi: the home page in Hindi (16 Dec 2026; words from Gemini in
// lib/i18n/hi/).

import type { Metadata } from "next";
import { HomePage, homeMetadata } from "@/components/site/home-page";
import "../site.css";

export const metadata: Metadata = homeMetadata("hi");

export default function HindiHome() {
  return <HomePage lang="hi" />;
}
