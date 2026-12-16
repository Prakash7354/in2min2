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
import type { Lang } from "@/lib/i18n/locales";
import { sharedWords } from "@/lib/i18n/shared";
import { familyName, helpHome, homeAt, homePath, kindName, pagePath } from "@/lib/i18n/site";

const wordsFor = (lang: Lang) => sharedWords(lang).header;

// The same page in another website language (lib/i18n/locales.ts). Only pages
// that have a translation pass these, so the switch shows only where it leads somewhere.
export type LangLink = { lang: string; name: string; href: string; here: boolean };

// This page's languages, in a menu (owner, 16 Dec 2026): English first, then
// Nepali, Hindi and so on (the order of SITE_LANGS), with the current one ticked.
function LangMenu({ langs }: { langs: LangLink[] }) {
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
  const here = langs.find((l) => l.here);
  if (!here || langs.length < 2) return null;
  return (
    <div className="s-langmenu" ref={box}>
      <button type="button" className="s-langsw" aria-expanded={open} aria-haspopup="true" aria-label={`Language: ${here.name}`} onClick={() => setOpen(!open)}>
        <Icon name="globe" className="" /><span lang={here.lang}>{here.name}</span><i aria-hidden="true">▾</i>
      </button>
      {open && (
        <ul className="s-langlist">
          {langs.map((l) => (
            <li key={l.lang}>
              <Link href={l.href} lang={l.lang} hrefLang={l.lang} aria-current={l.here ? "true" : undefined} onClick={() => setOpen(false)}>
                {l.name}{l.here && <Icon name="check" className="" />}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// The gallery on the home page; a kind opens it on that kind (components/site/gallery.tsx reads the hash).
const galleryAt = (lang: Lang, type?: string) => homeAt(lang, type ? `invitations-${type}` : "invitations");

const linksFor = (lang: Lang): { href: string; label: string; icon: IconName }[] => {
  const w = wordsFor(lang);
  return [
    { href: homeAt(lang, "how"), label: w.how, icon: "play" },
    { href: homeAt(lang, "prices"), label: w.prices, icon: "tag" },
    { href: homeAt(lang, "questions"), label: w.questions, icon: "help" },
    { href: helpHome(lang), label: w.help, icon: "info" },
  ];
};

// "Invitations" on a laptop: a list of the kinds of event; each opens the gallery on that kind.
function InvitationsMenu({ lang }: { lang: Lang }) {
  const w = wordsFor(lang);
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
      <button type="button" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen(!open)} onMouseEnter={() => setOpen(true)}>{w.invitations} <span aria-hidden="true">▾</span></button>
      {open && (
        <div className="s-navpanel" role="menu">
          <a href={galleryAt(lang)} role="menuitem" className="s-navall" onClick={() => setOpen(false)}>{w.seeAll}</a>
          <div className="s-navkinds">
            {KIND_PAGES.map((k) => <a key={k.type} role="menuitem" href={galleryAt(lang, k.type)} onClick={() => setOpen(false)}>{kindName(k.type, lang)}</a>)}
          </div>
        </div>
      )}
    </div>
  );
}

// The phone menu. Mounted only while open, so it always starts folded.
function PhoneMenu({ close, lang }: { close: () => void; lang: Lang }) {
  const w = wordsFor(lang);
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
      <nav id="s-menu" className="s-menu" aria-label={w.menu}>
        <button type="button" className="s-menurow" aria-expanded={kinds} aria-controls="s-menusub" onClick={() => setKinds(!kinds)}>
          <Icon name="envelope" className="" />{w.invitations}<Icon name="next" className="s-menuchev" />
        </button>
        {kinds && (
          <div id="s-menusub" className="s-menusub">
            <a href={galleryAt(lang)} className="s-menuall" onClick={close}>{w.seeAll}</a>
            {FAMILIES.map((f) => (
              <div key={f.id} role="group" aria-label={familyName(f.id, lang)}>
                <p>{familyName(f.id, lang)}</p>
                <div className="s-menukinds">
                  {f.kinds.map((type) => <a key={type} href={galleryAt(lang, type)} onClick={close}>{kindPage(type) ? kindName(type, lang) : undefined}</a>)}
                </div>
              </div>
            ))}
          </div>
        )}
        {linksFor(lang).map((l) => <a key={l.href} href={l.href} className="s-menurow" onClick={close}><Icon name={l.icon} className="" />{l.label}</a>)}
        <Link href={pagePath(lang, "contact")} className="s-menurow" onClick={close}><Icon name="message" className="" />{w.contact}</Link>
        <AppLink href="/new?signin=1" className="s-menurow" onClick={close}><Icon name="user" className="" />{w.signin}</AppLink>
      </nav>
    </>
  );
}

export function SiteHeader({ langs = [], lang = "en" }: { langs?: LangLink[]; lang?: Lang }) {
  const w = wordsFor(lang);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <header className="s-header">
        <div className="s-wrap s-headrow">
          <Link href={homePath(lang)} className="s-logo" aria-label={w.home}>
            {/* The new lockup for the navy bar (8 Dec 2026): people rising from the envelope, wordmark and tagline,
                made by scripts/art/in2min2-logo-marks.py. */}
            {/* eslint-disable-next-line @next/next/no-img-element -- the logo, already sized */}
            <img src="/brand/in2min2-logo-lockup-dark.svg" alt="in2min2: Create, Invite, Celebrate" width={1763} height={620} />
          </Link>
          <nav className="s-nav" aria-label={w.main}>
            <InvitationsMenu lang={lang} />
            {linksFor(lang).map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
          </nav>
          <div className="s-headbtns">
            <LangMenu langs={langs} />
            <AppLink href="/new?signin=1" className="s-signin">{w.signin}</AppLink>
            <AppLink href="/new" className="s-btn s-btn-go s-btn-sm">{w.start}</AppLink>
            <button type="button" className="s-menubtn" aria-expanded={open} aria-controls="s-menu" aria-label={open ? w.close : w.open}
              onClick={() => setOpen(!open)}>
              <span aria-hidden="true" /><span aria-hidden="true" /><span aria-hidden="true" />
            </button>
          </div>
        </div>
        {open && <PhoneMenu close={close} lang={lang} />}
      </header>
      <OpeningSoonBar lang={lang} />
    </>
  );
}
