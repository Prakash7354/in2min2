// in2min2.com/ne/pricing: the prices page in Nepali (stage 2 of docs/PLAN-website-languages.md).

import type { Metadata } from "next";
import { PricingPage, pricingMetadata } from "@/components/site/pricing-page";
import "../../site.css";

export const metadata: Metadata = pricingMetadata("ne");

export default function NepaliPricing() {
  return <PricingPage lang="ne" />;
}
