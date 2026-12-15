// in2min2.com/pricing (and /ne/pricing in Nepali): see components/site/pricing-page.tsx.

import type { Metadata } from "next";
import { PricingPage, pricingMetadata } from "@/components/site/pricing-page";
import "../site.css";

export const metadata: Metadata = pricingMetadata("en");

export default function Fees() {
  return <PricingPage lang="en" />;
}
