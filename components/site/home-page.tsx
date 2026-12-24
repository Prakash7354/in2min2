import type { Metadata } from "next";
import Link from "next/link";
import EventView, { eventVars } from "@/components/event/event-view";
import { GuestDemoButton } from "@/components/site/guest-demo";
import { HeroDevices } from "@/components/site/hero-devices";
import { SiteFooter } from "@/components/site/footer";
import { PlanCards } from "@/components/site/plan-cards";
import { SiteHeader } from "@/components/site/header";
import { SeasonStrip } from "@/components/site/season-strip";
import { ShareStrip } from "@/components/site/share-strip";
import { AutoPlayPhone } from "@/components/site/autoplay-phone";
import { PrintedSection } from "@/components/site/printed-section";
import { TrustBand } from "@/components/site/trust";
import { PAY_ORDER, PayCard, StripeLogo } from "@/components/pay-icons";
import { TryTv } from "@/components/site/try-tv";
import { WhySection } from "@/components/site/why";
import { WhyRepliesSection } from "@/components/site/why-replies";
import { kindPage } from "@/lib/kind-pages";
import { Gallery } from "@/components/site/gallery";
import { TapHand } from "@/components/tap-hand";
import { formatPence, PLANS } from "@/lib/catalog";
import { designsFor } from "@/app/new/kinds";
import { bigDaySample, designSample, designTone, heroSample, heroShows, heroWedding, kindSample, wordsSample } from "@/lib/site-samples";
import { siteJsonLd } from "@/lib/site-facts";
import { SHARE_DESCRIPTION, SHARE_IMAGE, SHARE_TITLE } from "@/lib/site-share";
import { PhoneChrome } from "@/components/site/phone-chrome";
import AppLink from "@/components/site/app-link";
import { Icon, type IconName } from "@/components/icons";
import { homeWords, type Bold } from "@/lib/i18n/home";
import { liveLangs, siteLang, type Lang } from "@/lib/i18n/locales";
import { homeLangLinks, homePath, kindName } from "@/lib/i18n/site";
import { homeQuestions } from "@/lib/i18n/faq";
import { HomeLangNote } from "@/components/site/lang-note";
import { Journey, hasJourney } from "@/components/site/journey";

// in2min2.com and in2min2.com/ne: the home page in each website language
// (app/page.tsx, app/ne/page.tsx). Words in lib/i18n/home.ts.
//
// in2min2.com: the website (owner, 21 Nov 2026). What in2min2 does, shown
// with real examples: the photos are the owner's free stock photos
// (public/site, docs/reference/site-images.md), and the invitations and the
// photo wheel are the same code guests see. Simple British English, written
// for readers whose first language may not be English. Mobile first.

// The page's title, description and language links (English at "/", others at "/ne"...).
export function homeMetadata(lang: Lang): Metadata {
  const t = homeWords(lang);
  const languages: Record<string, string> = Object.fromEntries(liveLangs().map((l) => [l.tag, homePath(l.code)]));
  languages["x-default"] = "/";
  const url = homePath(lang);
  if (lang === "en") {
    return {
      title: t.meta.title,
      description: t.meta.description,
      alternates: { canonical: "/", languages },
      // What WhatsApp, Viber and Facebook show (lib/site-share.ts).
      openGraph: { type: "website", siteName: "in2min2", locale: "en_GB", url: "/", title: SHARE_TITLE, description: SHARE_DESCRIPTION, images: [SHARE_IMAGE] },
      twitter: { card: "summary_large_image", title: SHARE_TITLE, description: SHARE_DESCRIPTION, images: [SHARE_IMAGE.url] },
    };
  }
  return {
    title: t.meta.title,
    description: t.meta.description,
    alternates: { canonical: url, languages },
    openGraph: { type: "website", siteName: "in2min2", locale: siteLang(lang).tag, url, title: t.meta.title, description: t.meta.description, images: [SHARE_IMAGE] },
    twitter: { card: "summary_large_image", title: t.meta.title, description: t.meta.description, images: [SHARE_IMAGE.url] },
  };
}

// The gallery's order (owner, 9 Dec 2026); the line under each kind is in lib/i18n/home.ts.
const GALLERY = [
  "wedding", "birthday", "pasni", "anniversary", "christmas", "engagement", "new-year", "party", "bratabandha",
  "ceremony", "lhosar", "reunion", "corporate", "mela", "sport", "charity", "community", "memorial",
];

// The icons beside each list, in the same order as the words in lib/i18n/home.ts.
const STEP_ICONS: IconName[] = ["star", "list", "sparkle", "share"];
const STRIP_ICONS: IconName[] = ["globe", "sparkle", "camera", "coins"];
const VALUE_ICONS: IconName[] = ["palette", "envelope", "share"];
const WORDS_ICONS: IconName[] = ["globe", "sparkle", "message", "check"];
const BIG_ICONS: IconName[] = ["link", "people", "globe", "camera", "coins"];
const DAY_ICONS: IconName[] = ["images", "message", "tv", "megaphone"];
const AFTER_ICONS: IconName[] = ["heart", "image", "message", "clock"];
const PAY_ICONS: IconName[] = ["coins", "check", "calendar", "shield"];
const MEAN_ICONS = ["✉️", "🙌", "⏱️", "💛"];

// A list of ticks: an icon, the bold start, then the rest.
function Ticks({ items, icons }: { items: Bold[]; icons: IconName[] }) {
  return (
    <ul className="s-ticks">
      {items.map((x, i) => <li key={x.b}><Icon name={icons[i]} className="s-i" /><b>{x.b}</b>{x.t}</li>)}
    </ul>
  );
}


function Photo({ name, alt, wide = false }: { name: string; alt: string; wide?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element -- pre-sized copies; Cloudflare has no image resizer here
  return <img src={`/site/${name}-s.webp`} srcSet={`/site/${name}-s.webp 600w, /site/${name}.webp 1200w`} sizes={wide ? "(min-width: 900px) 50vw, 100vw" : "(min-width: 900px) 25vw, 50vw"} alt={alt} loading="lazy" decoding="async" />;
}

// The time this page was made (a function, so it isn't read during render).
function madeAt(): number {
  return Date.now();
}

export function HomePage({ lang }: { lang: Lang }) {
  const now = madeAt();
  const hero = heroSample();
  const words = wordsSample();
  const shows = heroShows();
  const bigDay = bigDaySample();
  const wedding = heroWedding();
  const t = homeWords(lang);
  // The first example's border art (Peonies and bubbly), asked for in the page's head so the invitation in the hero
  // phone is whole at its first paint, not filled in several seconds later (9 Dec 2026). Keep in step with the first `show()` in heroShows().
  return (
    <div className="s-site" lang={lang === "en" ? undefined : siteLang(lang).tag}>
      {/* What in2min2 is, for Google, Bing and AI assistants (lib/site-facts.ts). English only. */}
      {lang === "en" && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd(now)).replace(/</g, "\\u003c") }} />}
      {/* The first hero example's border art (Peonies and bubbly), so the hero phone's invitation is whole at first paint, not filled in seconds later (9 Dec 2026). Keep in step with the first show() in heroShows(). */}
      <link rel="preload" as="image" href="/art/frames/bubbly-blooms-top.webp" fetchPriority="high" />
      <link rel="preload" as="image" href="/art/frames/bubbly-blooms-bottom.webp" fetchPriority="high" />
      <SiteHeader lang={lang} langs={homeLangLinks(lang)} />
      <SeasonStrip madeAt={now} lang={lang} />
      <HomeLangNote lang={lang} />

      <main>
        {/* ── Hero (remade 9 Dec 2026, docs/PLAN-home-hero.md): short words on the left, and on the
             right the TV photo wheel at the back with the tablet and phone in front, changing
             together through six events. Plain navy; no photos behind. ── */}
        <section className="s-hero">
          <HeroDevices shows={shows} now={now} lang={lang} tvVars={eventVars(wedding.palette, wedding.textStyle)}>
            <p className="s-pill">{t.hero.pill}</p>
            <h1 className="s-h1">{t.hero.h1}<span>{t.hero.h1Accent}</span></h1>
            <p className="s-lead"><strong>{t.hero.lead.b}</strong>{t.hero.lead.t}</p>
            <div className="s-btnrow">
              <AppLink href="/new" className="s-btn s-btn-go"><Icon name="next" className="s-i" />{t.hero.start}</AppLink>
              <GuestDemoButton data={hero} title={hero.copy.card_headline || hero.title} className="s-btn s-btn-ghost-light" lang={lang}>
                <span className="s-play" aria-hidden="true">▶</span>{t.hero.seeGuests}
              </GuestDemoButton>
            </div>
            <ShareStrip compact lang={lang} />
            <p className="s-small">{t.hero.noApp}</p>
            <div className="s-herolist">
              <AppLink href="/new?do=list" className="s-herolist-pill">
                <Icon name="peopleplus" className="s-i" />{t.hero.listPre}<b>{t.hero.listBold}</b>
              </AppLink>
              <p className="s-herolist-sub">{t.hero.listSub}</p>
            </div>
          </HeroDevices>
        </section>

        {/* "More than an invitation card" stands in for "What you get" and "How it works" in a language that has its words. */}
        {hasJourney(lang) ? <Journey lang={lang} /> : (
        <section className="s-strip" aria-label={t.strip.label}>
          <ul className="s-wrap s-striplist">
            {t.strip.items.map((x, i) => <li key={x.b}><b><Icon name={STRIP_ICONS[i]} className="s-i" />{x.b}</b>{x.t}</li>)}
          </ul>
        </section>
        )}

        <WhyRepliesSection show={shows[0]} now={now} lang={lang} />

        {/* ── How it works ── */}
        {!hasJourney(lang) && (
        <section id="how" className="s-section">
          <div className="s-wrap">
            <p className="s-kicker">{t.how.kicker}</p>
            <h2 className="s-h2">{t.how.h2}</h2>
            <p className="s-lead s-narrow">{t.how.lead}</p>
            <div className="s-howgrid">
              {/* The builder app as it looks: always English (the app is never translated). */}
              <div className="s-phone s-howphone" aria-hidden="true">
                <div className="s-phonescreen s-howscreen">
                                    <div className="s-scene s-scene1">
                    <p className="s-mini-step">Step 1 of 4</p>
                    <p className="s-mini-h">What are you celebrating?</p>
                    <div className="s-mini-tiles">
                      <span className="s-mt s-mt-on s-c1"><i>🎂</i>Birthday</span><span className="s-mt s-c2"><i>💍</i>Wedding</span>
                      <span className="s-mt s-c3"><i>🍚</i>Pasni</span><span className="s-mt s-c4"><i>🎄</i>Christmas</span>
                    </div>
                    <span className="s-minihand"><TapHand fill="#FFC94A" /></span>
                  </div>
                  <div className="s-scene s-scene2">
                    <p className="s-mini-step">Step 2 of 4</p>
                    <p className="s-mini-h">Whose birthday is it?</p>
                    <span className="s-mini-input"><span className="s-typed">Sagar</span></span>
                    <p className="s-mini-lab">Age</p>
                    <div className="s-mini-chips"><span>21st</span><span className="s-on">23rd</span><span>30th</span></div>
                    <p className="s-mini-lab">When</p>
                    <div className="s-mini-chips"><span className="s-on">Sat 12 Dec</span><span>7pm</span></div>
                  </div>
                  <div className="s-scene s-scene3">
                    <p className="s-mini-step">Step 3 of 4</p>
                    <p className="s-mini-ai">✨ The AI is writing…</p>
                    <p className="s-mini-line s-l1">Join us for Sagar’s 23rd birthday! Food, music and lots of dancing.</p>
                    <p className="s-mini-line s-l2" lang="ne">सागरको 23औँ जन्मदिनमा तपाईंलाई हार्दिक निमन्त्रणा छ।</p>
                    <div className="s-mini-chips"><span>Warm</span><span className="s-on">Fun</span><span>Formal</span></div>
                  </div>
                  <div className="s-scene s-scene4">
                    <p className="s-mini-step">You’re live! 🎉</p>
                    <div className="s-wa">
                      <div className="s-wa-card"><span className="s-wa-pic" /><span><b>Sagar’s 23rd birthday</b><small>in2min2.com</small></span></div>
                      <p>You’re invited! Please reply here 👇</p>
                    </div>
                    <p className="s-mini-ok">✓ Asha: Yes, 3 of us</p>
                    <p className="s-mini-ok">✓ Hari: Yes, 2 of us</p>
                    <p className="s-mini-ok s-maybe">? Gita: Maybe</p>
                  </div>
                </div>
                <PhoneChrome dark={false} />
              </div>
              <ol className="s-steps">
                {t.how.steps.map((s, i) => (
                  <li key={s.title} className="s-step" style={{ ["--i" as string]: i }}>
                    <span className="s-stepnum">{i + 1}</span>
                    <span><b><Icon name={STEP_ICONS[i]} className="s-i" />{s.title}</b><span>{s.line}</span></span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="s-center"><AppLink href="/new" className="s-btn s-btn-go"><Icon name="next" className="s-i" />{t.how.tryIt}</AppLink></div>
          </div>
        </section>
        )}

        {/* ── The invitations (owner, 9 Dec 2026): the product is the card, so the cards come first; the kinds of
             event are a row of pills here and a list in the top menu (/#invitations-{type}). ── */}
        <section id="invitations" className="s-section s-tint">
          <span id="events" aria-hidden="true" />
          <div className="s-wrap">
            <p className="s-kicker">{t.invitations.kicker}</p>
            <h2 className="s-h2">{t.invitations.h2}</h2>
            <p className="s-lead s-narrow">{t.invitations.lead}</p>
            <ul className="s-galvalue">
              {t.invitations.values.map((x, i) => <li key={x.b}><Icon name={VALUE_ICONS[i]} className="s-i" /><b>{x.b}</b><span>{x.t}</span></li>)}
            </ul>
            <Gallery madeAt={now} lang={lang} items={designsFor(GALLERY).flatMap((dsg) => {
              const k = kindPage(dsg.kind);
              const kind = kindName(dsg.kind, lang);
              const data = designSample(dsg.id) ?? kindSample(dsg.kind);
              const line = t.invitations.lines[dsg.kind] ?? "";
              return k ? [{ id: dsg.id, type: dsg.kind, name: dsg.id.endsWith("-own") ? kind : `${kind} · ${dsg.name}`, pill: kind, line, tone: designTone(data), data, node: <EventView data={data} view="card" now={now} thumb /> }] : [];
            }).sort((a, b) => GALLERY.indexOf(a.type) - GALLERY.indexOf(b.type))} />
          </div>
        </section>

        <WhySection lang={lang} />

        {/* ── Words ── */}
        <section className="s-section">
          <div className="s-wrap s-split">
            <div>
              <p className="s-kicker">{t.words.kicker}</p>
              <h2 className="s-h2">{t.words.h2}</h2>
              <p className="s-lead">{t.words.lead}</p>
              <Ticks items={t.words.ticks} icons={WORDS_ICONS} />
            </div>
            <div className="s-wordsart" aria-hidden="true">
              <div className="s-phone"><div className="s-phonescreen"><EventView data={words} view="card" now={now} thumb /></div><PhoneChrome bg={words.palette.bg} battery={64} /></div>
            </div>
          </div>
        </section>

        {/* ── The big days (owner, 23 Nov 2026): weddings and other big
             celebrations, where the season brings hundreds of guests, shown as
             "big celebrations" rather than weddings alone. ── */}
        <section className="s-section s-tint">
          <div className="s-wrap s-split">
            <div className="s-fullphone">
              <AutoPlayPhone data={bigDay} title={bigDay.copy.card_headline || bigDay.title} now={now} label={t.bigDays.label} />
            </div>
            <div>
              <p className="s-kicker">{t.bigDays.kicker}</p>
              <h2 className="s-h2">{t.bigDays.h2}</h2>
              <p className="s-lead">{t.bigDays.lead}</p>
              <Ticks items={t.bigDays.ticks} icons={BIG_ICONS} />
              <div className="s-btnrow">
                <Link href="/wedding" className="s-btn s-btn-go"><Icon name="rings" className="s-i" />{t.bigDays.wedding}</Link>
                <Link href="/engagement" className="s-btn s-btn-line"><Icon name="heart" className="s-i" />{t.bigDays.engagement}</Link>
                <Link href="/anniversary" className="s-btn s-btn-line"><Icon name="star" className="s-i" />{t.bigDays.anniversary}</Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── On paper (11 Dec 2026): the printed programme ── */}
        <PrintedSection lang={lang} />

        {/* ── On the day ── */}
        <section className="s-section s-night" id="try-tv">
          <div className="s-wrap">
            <p className="s-kicker">{t.onTheDay.kicker}</p>
            <h2 className="s-h2">{t.onTheDay.h2}</h2>
            <p className="s-lead">{t.onTheDay.lead}</p>
            <Ticks items={t.onTheDay.ticks} icons={DAY_ICONS} />
            <h3 className="s-h3">{t.onTheDay.tryH3}</h3>
            <p className="s-lead">{t.onTheDay.tryLead}</p>
            <TryTv vars={eventVars(wedding.palette, wedding.textStyle)} lazy lang={lang} />
          </div>
        </section>

        {/* ── Afterwards ── */}
        <section className="s-section">
          <div className="s-wrap s-split">
            <div className="s-mosaic" aria-hidden="true">
              <Photo name="marquee" alt="" /><Photo name="christmas" alt="" /><Photo name="wedding" alt="" /><Photo name="newyear" alt="" />
            </div>
            <div>
              <p className="s-kicker">{t.after.kicker}</p>
              <h2 className="s-h2">{t.after.h2}</h2>
              <p className="s-lead">{t.after.lead}</p>
              <Ticks items={t.after.ticks} icons={AFTER_ICONS} />
            </div>
          </div>
        </section>

        {/* ── Bigger events ── */}
        <section className="s-section s-tint">
          <div className="s-wrap s-split s-split-rev">
            <div>
              <p className="s-kicker">{t.bigger.kicker}</p>
              <h2 className="s-h2">{t.bigger.h2}</h2>
              <p className="s-lead">{t.bigger.lead}</p>
              <div className="s-soon">
                {t.bigger.soon.map((x) => <span key={x}>{x}</span>)}
              </div>
              <p className="s-small">{t.bigger.soonPre}<a href="mailto:hello@in2min2.com">hello@in2min2.com</a>{t.bigger.soonPost}</p>
            </div>
            <div className="s-bigpic"><Photo name="sport" alt={t.bigger.photoAlt} wide /></div>
          </div>
        </section>

        {/* ── Prices ── */}
        <section id="prices" className="s-section">
          <div className="s-wrap">
            <p className="s-kicker">{t.prices.kicker}</p>
            <h2 className="s-h2">{t.prices.h2}</h2>
            <p className="s-lead">{t.prices.lead}</p>
            <div className="s-offer">
              <span className="s-offer-tag">{t.prices.offerTag}</span>
              <p className="s-offer-h">{t.prices.offerH}</p>
              <p>{t.prices.offerText}</p>
              <AppLink href="/new" className="s-btn s-btn-go"><Icon name="next" className="s-i" />{t.prices.start}</AppLink>
            </div>
            <h3 className="s-h3">{t.prices.fromH3}</h3>
            <PlanCards now={now} lang={lang} />
            <p className="s-small s-center-text">{t.prices.more.replace("{pack}", formatPence(PLANS[0].packPence ?? 300))}</p>
            {/* Paying, with the same trust as sharing (owner, 23 Nov 2026). Payments open in February. */}
            <div className="s-paytrust">
              <div className="s-payhead">
                <span className="s-paylock" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></svg>
                </span>
                <div>
                  <p className="s-payh">{t.prices.payH}</p>
                  <p className="s-paysub">{t.prices.paySub}</p>
                </div>
              </div>
              <div className="s-paycards" role="list" aria-label={t.prices.payLabel}>
                {PAY_ORDER.map((k) => <span key={k} role="listitem"><PayCard pay={k} /></span>)}
              </div>
              <p className="s-paystripe">{t.prices.stripePre}<StripeLogo height={20} />{t.prices.stripePost}</p>
              <ul className="s-payticks">
                {t.prices.payTicks.map((x, i) => <li key={x}><Icon name={PAY_ICONS[i]} className="s-i" />{x}</li>)}
              </ul>
            </div>
          </div>
        </section>

        <TrustBand tint lang={lang} />

        {/* ── Why ── */}
        <section className="s-section s-why">
          <div className="s-wrap s-narrow s-center-text">
            <p className="s-kicker">{t.why.kicker}</p>
            <h2 className="s-h2">{t.why.h2}</h2>
            {t.why.leads.map((x) => <p key={x} className="s-lead">{x}</p>)}
            {/* The new logo (8 Dec 2026), with what it means (words for the owner to check). */}
            <div className="s-logomean">
              {/* eslint-disable-next-line @next/next/no-img-element -- the logo, already sized */}
              <img src="/brand/in2min2-mark.svg" alt={t.why.logoAlt} width={512} height={512} loading="lazy" />
              <h3 className="s-h3">{t.why.logoH3}</h3>
              <ul className="s-meanlist">
                {t.why.meanings.map((x, i) => <li key={x.b}><i aria-hidden="true">{MEAN_ICONS[i]}</i><span><b>{x.b}</b>{x.t}</span></li>)}
              </ul>
            </div>
          </div>
        </section>

        {/* ── Questions ── */}
        <section id="questions" className="s-section s-tint">
          <div className="s-wrap s-narrow">
            <p className="s-kicker">{t.questions.kicker}</p>
            <h2 className="s-h2">{t.questions.h2}</h2>
            <div className="s-faq">
              {homeQuestions(lang).map((x) => (
                <details key={x.q}><summary>{x.q}</summary><p>{x.a}</p></details>
              ))}
            </div>
          </div>
        </section>

        {/* ── Last call ── */}
        <section className="s-section s-final">
          <div className="s-wrap s-center-text">
            <h2 className="s-h2">{t.final.h2}</h2>
            <p className="s-lead">{t.final.lead}</p>
            <AppLink href="/new" className="s-btn s-btn-go s-btn-big"><Icon name="next" className="s-i" />{t.final.start}</AppLink>
          </div>
        </section>
      </main>

      <SiteFooter lang={lang} />
    </div>
  );
}

