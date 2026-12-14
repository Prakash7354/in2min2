// The frame of the privacy notice and the terms (components/legal/legal-page.tsx holds their words' helpers).
// Remade 9 Dec 2026 in the website's own look: the site header and footer, a title block, a short-version card,
// then the text in readable site styles (`.s-legal` in app/site.css). The prices page has its own page now.

import type { ReactNode } from "react";
import Link from "next/link";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { DRAFT, PAGES, UPDATED } from "@/components/legal/legal-page";
import "@/app/site.css";
import { Icon } from "@/components/icons";

export function LegalPage({ current, title, intro, short, children }: {
  current: (typeof PAGES)[number]["href"]; title: string; intro: ReactNode; short: ReactNode[]; children: ReactNode;
}) {
  return (
    <div className="s-site">
      <SiteHeader />
      <main>
        <section className="s-section s-pr-top">
          <div className="s-wrap s-narrow">
            {DRAFT && (
              <p className="s-legal-draft"><strong>Draft for approval, {UPDATED}.</strong> Not in force yet. Questions for the owner are in yellow boxes.</p>
            )}
            <nav aria-label="in2min2 documents" className="s-legalnav">
              {PAGES.map((p) => (
                <Link key={p.href} href={p.href} aria-current={p.href === current ? "page" : undefined}><Icon name={p.href === "/privacy" ? "shield" : p.href === "/terms" ? "book" : "coins"} className="s-i" />{p.label}</Link>
              ))}
            </nav>
            <h1 className="s-h1">{title}</h1>
            <div className="s-lead s-legal-intro">{intro}</div>
            <p className="s-small">Last updated {UPDATED}</p>
            <div className="s-pr-short">
              <h2 className="s-h3"><Icon name="list" className="s-i" />The short version</h2>
              <ul className="s-pr-ticks">{short.map((line, i) => <li key={i}>{line}</li>)}</ul>
            </div>
          </div>
        </section>
        <section className="s-section s-legal-body">
          <div className="s-wrap s-narrow">
            <div className="s-legal">{children}</div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
