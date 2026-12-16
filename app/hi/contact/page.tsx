// in2min2.com/hi/contact: the contact page in Hindi (stage 2 of docs/PLAN-website-languages.md).

import type { Metadata } from "next";
import { ContactPage, contactMetadata } from "@/components/site/contact-page";
import "../../site.css";

export const metadata: Metadata = contactMetadata("hi");

export default function HindiContact() {
  return <ContactPage lang="hi" />;
}
