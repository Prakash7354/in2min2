"use client";

// The website's top bar, in navy: the logo, the menu and Start free. On a
// phone the menu folds into a button; on a laptop the links sit in a row.
// The phone menu (owner, 14 Dec 2026): the event kinds stay folded under
// "Invitations", in the gallery's four families, so every other line is in
// sight; the menu scrolls if the screen is short, and the page behind waits.

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { KIND_PAGES, kindPage } from "@/lib/kind-pages";
import { FAMILIES } from "@/lib/families";
import { lockScroll } from "@/lib/scroll-lock";
import { Icon, type IconName } from "@/components/icons";
import AppLink from "@/components/site/app-link";
import { OpeningSoonBar } from "@/components/site/opening-soon";

// The same page in another website language (lib/i18n/locales.ts). Only pages
// that have a translation pass these, so the switch shows only where it leads somewhere.
export type LangLink = { lang: string; name: string; href: string; here: boolean };

// The other languages of this page, as small links.
function LangSwitch({ langs, className, onClick }: { langs: LangLink[]; className: string; onClick?: () => void }) {
  return langs.filter((l) => !l.here).map((l) => (
    <Link key={l.lang} href={l.href} lang={l.lang} hrefLang={l.lang} className={className} onClick={onClick}><Icon name="globe" className="" />{l.name}</Link>
  ));
}

// The gallery on the home page; a kind opens it on that kind (components/site/gallery.tsx reads the hash).
const galleryAt = (type?: string) => (type ? `/#invitations-${type}` : "/#invitations");

const LINKS: { href: string; label: string; icon: IconName }[] = [
  { href: "/#how", label: "How it works", icon: "play" },
  { href: "/#prices", label: "Prices", icon: "tag" },
  { href: "/#questions", label: "Questions", icon: "help" },
  { href: "/help", label: "Help", icon: "info" },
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

// The phone menu. Mounted only while open, so it always starts folded.
function PhoneMenu({ close, langs }: { close: () => void; langs: LangLink[] }) {
  const [kinds, setKinds] = useState(false);
  useEffect(() => {
    const unlock = lockScroll();
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    const wide = window.matchMedia("(min-width: 900px)");   // turned sideways into the laptop layout: no menu there
    const turned = () => { if (wide.matches) close(); };
    window.addEventListener("keydown", esc);
    wide.addEventListener("change", turned);
    return () => { unlock(); window.removeEventListener("keydown", esc); wide.removeEventListener("change", turned); };
  }, [close]);
  return (
    <>
      <div className="s-menuveil" aria-hidden="true" onClick={close} />
      <nav id="s-menu" className="s-menu" aria-label="Menu">
        <button type="button" className="s-menurow" aria-expanded={kinds} aria-controls="s-menusub" onClick={() => setKinds(!kinds)}>
          <Icon name="envelope" className="" />Invitations<Icon name="next" className="s-menuchev" />
        </button>
        {kinds && (
          <div id="s-menusub" className="s-menusub">
            <a href={galleryAt()} className="s-menuall" onClick={close}>See all invitations</a>
            {FAMILIES.map((f) => (
              <div key={f.id} role="group" aria-label={f.name}>
                <p>{f.name}</p>
                <div className="s-menukinds">
                  {f.kinds.map((type) => <a key={type} href={galleryAt(type)} onClick={close}>{kindPage(type)?.name}</a>)}
                </div>
              </div>
            ))}
          </div>
        )}
        {LINKS.map((l) => <a key={l.href} href={l.href} className="s-menurow" onClick={close}><Icon name={l.icon} className="" />{l.label}</a>)}
        <Link href="/contact" className="s-menurow" onClick={close}><Icon name="message" className="" />Contact us</Link>
        <AppLink href="/new?signin=1" className="s-menurow" onClick={close}><Icon name="user" className="" />Sign in</AppLink>
        <LangSwitch langs={langs} className="s-menurow" onClick={close} />
      </nav>
    </>
  );
}

export function SiteHeader({ langs = [] }: { langs?: LangLink[] }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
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
            <LangSwitch langs={langs} className="s-langsw" />
            <AppLink href="/new?signin=1" className="s-signin">Sign in</AppLink>
            <AppLink href="/new" className="s-btn s-btn-go s-btn-sm">Start free</AppLink>
            <button type="button" className="s-menubtn" aria-expanded={open} aria-controls="s-menu" aria-label={open ? "Close the menu" : "Open the menu"}
              onClick={() => setOpen(!open)}>
              <span aria-hidden="true" /><span aria-hidden="true" /><span aria-hidden="true" />
            </button>
          </div>
        </div>
        {open && <PhoneMenu close={close} langs={langs} />}
      </header>
      <OpeningSoonBar />
    </>
  );
}
