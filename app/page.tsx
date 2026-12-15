// in2min2.com: the home page in English (components/site/home-page.tsx).

import type { Metadata } from "next";
import { HomePage, homeMetadata } from "@/components/site/home-page";
import "./site.css";

export const metadata: Metadata = homeMetadata("en");

export default function Home() {
  return <HomePage lang="en" />;
}
