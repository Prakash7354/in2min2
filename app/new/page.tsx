// in2min2.com/new: Builder 2.0, the real builder in the new look (CONCEPT 7e).
import type { Metadata } from "next";
import { Builder2 } from "./loader";

export const metadata: Metadata = {
  description: "Make your invitation in two minutes: choose your kind of event, watch it fill in, then publish and share one link. No sign-in needed to start.",
  alternates: { canonical: "/new" },
};

export default function NewPage() {
  return <Builder2 />;
}
