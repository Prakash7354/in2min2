"use client";

// The website's top bar, in navy: the logo, the menu and Start free. On a
// phone the menu folds into a button; on a laptop the links sit in a row.

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { KIND_PAGES } from "@/lib/kind-pages";
import AppLink from "@/components/site/app-link";

// The gallery on the home page; a kind opens it on that kind (components/site/gallery.tsx reads the hash).
const galleryAt = (type?: string) => (type ? `/#invitations-${type}` : "/#invitations");

const LINKS = [
  { href: "/#how", label: "How it works" },
  { href: "/#prices", label: "Prices" },
  { href: "/#questions", label: "Questions" },
  { href: "/help", label: "Help" },
];

// "Invitations" on a laptop: a list of the kinds of event; each opens the gallery on that kind.
function InvitationsMenu() {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", away);
    window.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); window.removeEventListener("keydown", esc); };
  }, [open]);
  return (
    <div className="s-navdrop" ref={box} onMouseLeave={() => setOpen(false)}>
      <button type="button" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen(!open)} onMouseEnter={() => setOpen(true)}>Invitations <span aria-hidden="true">▾</span></button>
      {open && (
        <div className="s-navpanel" role="menu">
          <a href={galleryAt()} role="menuitem" className="s-navall" onClick={() => setOpen(false)}>See all invitations</a>
          <div className="s-navkinds">
            {KIND_PAGES.map((k) => <a key={k.type} role="menuitem" href={galleryAt(k.type)} onClick={() => setOpen(false)}>{k.name}</a>)}
          </div>
        </div>
      )}
    </div>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);
  return (
    <header className="s-header">
      <div className="s-wrap s-headrow">
        <Link href="/" className="s-logo" aria-label="in2min2 home">
          {/* The new lockup for the navy bar (8 Dec 2026): people rising from the envelope, wordmark and tagline,
              made by scripts/art/in2min2-logo-marks.py. */}
          {/* eslint-disable-next-line @next/next/no-img-element -- the logo, already sized */}
          <img src="/brand/in2min2-logo-lockup-dark.svg" alt="in2min2: Create, Invite, Celebrate" width={1763} height={620} />
        </Link>
        <nav className="s-nav" aria-label="Main">
          <InvitationsMenu />
          {LINKS.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
        </nav>
        <div className="s-headbtns">
          <AppLink href="/new?signin=1" className="s-signin">Sign in</AppLink>
          <AppLink href="/new" className="s-btn s-btn-go s-btn-sm">Start free</AppLink>
          <button type="button" className="s-menubtn" aria-expanded={open} aria-controls="s-menu" aria-label={open ? "Close the menu" : "Open the menu"}
            onClick={() => setOpen(!open)}>
            <span aria-hidden="true" /><span aria-hidden="true" /><span aria-hidden="true" />
          </button>
        </div>
      </div>
      <nav id="s-menu" className="s-menu" data-open={open ? "" : undefined} aria-label="Menu">
        <a href={galleryAt()} onClick={() => setOpen(false)}>All invitations</a>
        <div className="s-menukinds" aria-label="Invitations by event">
          {KIND_PAGES.map((k) => <a key={k.type} href={galleryAt(k.type)} onClick={() => setOpen(false)}>{k.name}</a>)}
        </div>
        {LINKS.map((l) => <a key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.label}</a>)}
        <AppLink href="/new?signin=1" onClick={() => setOpen(false)}>Sign in</AppLink>
      </nav>
    </header>
  );
}
