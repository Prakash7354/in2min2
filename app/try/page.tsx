// in2min2.com/try: the "try it on a TV" demo on a page of its own, so it is
// one address to share (owner, 29 Nov 2026). Same as the home page's
// "On the day" section (components/site/try-tv.tsx).

import type { Metadata } from "next";
import { eventVars } from "@/components/event/event-view";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { TryTv } from "@/components/site/try-tv";
import { heroWedding } from "@/lib/site-samples";
import "../site.css";

export const metadata: Metadata = {
  title: "Try the photo wheel on a TV · in2min2",
  description: "Show your guests' photos on a TV with a short web address and a code. Try it now with sample pictures and your own phone.",
  alternates: { canonical: "https://in2min2.com/try" },
};

export default function TryPage() {
  const wedding = heroWedding();
  return (
    <div className="s-site">
      <SiteHeader />
      <main>
        <section className="s-section s-night">
          <div className="s-wrap">
            <p className="s-kicker">Try it</p>
            <h1 className="s-h2">Put the photo wheel on a TV</h1>
            <p className="s-lead">Go to in2min2.com/tv on any TV or laptop, type a code, and your guests’ photos turn on the big screen. Try it now with sample pictures and your own phone.</p>
            <TryTv vars={eventVars(wedding.palette, wedding.textStyle)} />
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
