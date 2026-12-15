// in2min2.com/ne/contact: the contact page in Nepali (stage 2 of docs/PLAN-website-languages.md).

import type { Metadata } from "next";
import { ContactPage, contactMetadata } from "@/components/site/contact-page";
import "../../site.css";

export const metadata: Metadata = contactMetadata("ne");

export default function NepaliContact() {
  return <ContactPage lang="ne" />;
}
