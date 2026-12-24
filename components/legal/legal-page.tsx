// The frame for in2min2's own documents: the privacy notice, the terms, and
// prices and fair fees (owner's request, 14 Nov 2026: easy to read and use,
// with working links between them). Each starts with "The short version".
//
// DRAFT is true until the owner approves the wording. While it is, every page
// says so at the top, search engines are told not to list it, and nothing in
// the app links to it yet. Approving: set DRAFT to false, fill in the marked
// gaps, and link the pages from sign-in, publishing and the page footers.

import type { ReactNode } from "react";
import Link from "next/link";
import { Icon, type IconName } from "@/components/icons";

export const DRAFT = false;
// Change this whenever the privacy notice, terms or prices page changes (last: 24 December 2026, ICO number).
export const UPDATED = "24 December 2026";
export const CONTACT = "hello@in2min2.com";
// The owner's details, until GoChuchuro is incorporated (owner, 14 Nov 2026).
// The business's virtual address (22 Dec 2026). "Suite RA01" must stay: post is matched by it.
export const OWNER = "Prakash Gurung";
export const ADDRESS = "Suite RA01, 195-197 Wood Street, London E17 3NU";
// The ICO registration number (paid 22 Dec 2026; renews by 21 Dec 2027). Check it at ico.org.uk.
export const ICO_NUMBER = "ZC335801";

// Links to the three documents, for footers and sign-in. Shown only once the
// owner has approved them (DRAFT false), so turning DRAFT off is all it takes.
export function LegalLinks({ className }: { className?: string }) {
  if (DRAFT) return null;
  return (
    <nav aria-label="in2min2 documents" className={className}>
      {PAGES.map((p) => <Link key={p.href} href={p.href} className="underline underline-offset-2">{p.label}</Link>)}
    </nav>
  );
}

export const PAGES = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/pricing", label: "Prices and fair fees" },
] as const;

// A gap the owner still has to fill (an address, a number).
export function Fill({ children }: { children: ReactNode }) {
  return <mark className="rounded bg-marigold/35 px-1 font-semibold text-ink">[{children}]</mark>;
}

// A decision for the owner, shown only while the page is a draft.
export function Ask({ children }: { children: ReactNode }) {
  if (!DRAFT) return null;
  return (
    <div className="my-4 rounded-2xl border-2 border-marigold bg-amber-wash px-4 py-3 text-[15px] leading-snug">
      <strong>Owner’s decision needed: </strong>{children}
    </div>
  );
}

const LINE_ICONS: Record<string, IconName> = { What: "list", Why: "help", "Legal reason": "book", "How long": "clock", Does: "switches", Where: "pin" };

// "What, why, how long" as stacked cards: easier on a phone than a wide table.
export function Items({ items }: { items: { what: string; lines: [string, ReactNode][] }[] }) {
  return (
    <div className="s-legal-items">
      {items.map((it) => (
        <div key={it.what} className="s-pr-card">
          <h3>{it.what}</h3>
          <dl>
            {it.lines.map(([k, v]) => (
              <div key={k}>
                <dt>{LINE_ICONS[k] && <Icon name={LINE_ICONS[k]} className="s-i" />}{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}

export const legalMetadata = (title: string, description: string, path: string) => ({
  title: `${title} · in2min2`,
  description,
  alternates: { canonical: path },
  robots: DRAFT ? { index: false, follow: false } : undefined,
});
