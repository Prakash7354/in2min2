// in2min2.com/contact (and /ne/contact in Nepali): see components/site/contact-page.tsx.

import type { Metadata } from "next";
import { ContactPage, contactMetadata } from "@/components/site/contact-page";
import "../site.css";

export const metadata: Metadata = contactMetadata("en");

export default function Contact() {
  return <ContactPage lang="en" />;
}
