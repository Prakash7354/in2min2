// The website's page for each kind of event (owner, 23 Nov 2026), in English
// (app/[type]/page.tsx) and, for wedding and birthday, in Nepali
// (app/ne/[type]/page.tsx). The words are in lib/kind-pages.ts and
// lib/i18n/kinds.ts; the invitation and the full page are the builder's own
// sample for that kind (lib/site-samples.ts), so visitors see exactly what
// guests get: the card first, then the page with the time, place, directions,
// day plan, menu and the reply. Made once at build time.

import { PhoneChrome } from "@/components/site/phone-chrome";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DISHES, KINDS, designsFor, kindOf } from "@/app/new/kinds";
import EventView from "@/components/event/event-view";
import { SiteFooter } from "@/components/site/footer";
import { GuestDemoButton } from "@/components/site/guest-demo";
import { SiteHeader } from "@/components/site/header";
import { HomeLangNote } from "@/components/site/lang-note";
import { ShareStrip } from "@/components/site/share-strip";
import { WhySection } from "@/components/site/why";
import { TrustBand } from "@/components/site/trust";
import { asksFood } from "@/lib/event-view";
import { EVENT_TYPES } from "@/lib/catalog";
import { kindPage } from "@/lib/kind-pages";
import { jewelWords } from "@/lib/i18n/jewel";
import { sharedWords } from "@/lib/i18n/shared";
import { homeQuestions } from "@/lib/i18n/faq";
import { kindLangs, kindPath, kindText } from "@/lib/i18n/kinds";
import { SITE_LANGS, siteLang, type Lang } from "@/lib/i18n/locales";
import { homePath, kindName } from "@/lib/i18n/site";
import { QUESTIONS, SITE } from "@/lib/site-facts";
import { designSample, pageCard, pageFull } from "@/lib/site-samples";
import { stillsFor } from "@/lib/design-stills";
import { SHARE_IMAGE } from "@/lib/site-share";
import AppLink from "@/components/site/app-link";
import { Icon } from "@/components/icons";
import { iconFor } from "@/lib/icon-for";

export function kindMetadata(lang: Lang, type: string): Metadata {
  const k = kindText(lang, type)?.page;
  if (!k) return {};
  const url = kindPath(lang, k.type);
  const langs = kindLangs(k.type);
  const languages: Record<string, string> = Object.fromEntries(langs.map((l) => [siteLang(l).tag, kindPath(l, k.type)]));
  languages["x-default"] = `/${k.type}`;
  return {
    title: k.title,
    description: k.description,
    alternates: { canonical: url, ...(langs.length > 1 && { languages }) },
    openGraph: { type: "website", siteName: "in2min2", locale: lang === "en" ? "en_GB" : siteLang(lang).tag, url, title: k.h1, description: k.description, images: [SHARE_IMAGE] },
    twitter: { card: "summary_large_image", title: k.h1, description: k.description, images: [SHARE_IMAGE.url] },
  };
}

// The questions every event page shares with the home page, found by their English and shown in the page's language.
const shared = (lang: Lang) => (q: string) => homeQuestions(lang)[QUESTIONS.findIndex((x) => x.q === q)]!;
// When the page was made (at build time), for the samples' dates.
// How tall each jewel card needs to be (the same as the home gallery's stage): corner designs need more room.
const JEWEL_HEIGHT: Record<string, number> = { jw_emerald: 32, jw_himalaya: 32, jw_peacock: 28.5, jw_morganite: 28.5, jw_ruby: 27.4, jw_citrine: 32, jw_snowflake: 32, jw_aqua: 28.5, jw_moonstone: 28.5 };
function madeAt(): number {
  return Date.now();
}

export function KindPageView({ lang, type }: { lang: Lang; type: string }) {
  const text = kindText(lang, type);
  if (!text) notFound();
  const { page: k, words: W } = text;
  const tag = lang === "en" ? undefined : siteLang(lang).tag;
  const sample = lang === "en" ? undefined : "en-GB";   // the invitations shown stay in English, like the app
  const now = madeAt();
  const card = pageCard(k.type);
  const full = pageFull(k.type);
  // The jewel designs made for this kind of day (the design names stay English).
  const jewels = designsFor([k.type]).filter((d) => d.kind === k.type && d.id.includes("-frame-jw_"))
    .map((d) => ({ d, data: designSample(d.id) })).filter((x): x is { d: typeof x.d; data: NonNullable<typeof x.data> } => !!x.data);
  const jw = jewelWords(lang);
  const stills = lang === "en" ? stillsFor(k.type) : [];   // real pictures of the designs, so image search can find them (31 Dec 2026)
  const dayPlan = (KINDS[k.type] ?? kindOf(k.type)).plan;
  const meal = dayPlan.some(([, , m]) => m);
  const planNames = text.plan ?? dayPlan.map(([t]) => t);
  const dishes = text.dishes ?? DISHES[kindOf(k.type).dishes].map(([, dish]) => dish).slice(0, 5);
  const food = asksFood(undefined, EVENT_TYPES.find((t) => t.key === k.type)?.sensitive ?? false);
  const ask = shared(lang);
  const questions = [...k.questions, ...(k.noFree ? [] : [ask("Is it really free?")]), ask("Do my guests need an app or an account?"),
    ask("Can I still use WhatsApp, Viber or text messages?"),
    ...(k.type === "memorial" ? [] : [ask("How long does my page stay online, and can I close it sooner?")])];
  const icons = kindPage(k.type)!.points;   // pictures chosen from the English words, the same in every language
  const related = k.related.map((t) => kindPage(t)).filter((x) => !!x && !(lang !== "en" && x.type === "pasni")).map((x) => x!);
  const title = full.copy.card_headline || full.title;
  const name = kindName(k.type, lang);
  const url = `${SITE}${kindPath(lang, k.type)}`;
  const langs = SITE_LANGS.filter((l) => kindLangs(k.type).includes(l.code)).map((l) => ({ lang: l.code, name: l.name, href: kindPath(l.code, k.type), here: l.code === lang }));
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "in2min2", item: `${SITE}${lang === "en" ? "/" : homePath(lang)}` },
        { "@type": "ListItem", position: 2, name, item: url },
      ] },
      { "@type": "FAQPage", mainEntity: questions.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) },
    ],
  };

  return (
    <div className="s-site" lang={tag}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <SiteHeader lang={lang} langs={langs.length > 1 ? langs : []} />
      <HomeLangNote lang={lang} english={`/${k.type}`} />
      <main>
        {/* ── The top: what it is, and the invitation itself ── */}
        <section className="s-section s-kindtop">
          <div className="s-wrap s-split">
            <div>
              <nav className="s-crumbs" aria-label={W.crumbs}><Link href={homePath(lang)}>in2min2</Link> › <span>{name}</span></nav>
              <p className="s-kicker">{k.kicker}</p>
              <h1 className="s-h1 s-h1-kind">{k.h1}</h1>
              <p className="s-lead">{k.intro}</p>
              <div className="s-btnrow">
                <AppLink href={`/new?type=${k.type}`} className="s-btn s-btn-go"><Icon name="next" className="s-i" />{W.startFree}</AppLink>
                <GuestDemoButton lang={lang} data={full} title={title} className="s-btn s-btn-line">
                  <span className="s-play" aria-hidden="true">▶</span>{W.seeAsGuest}
                </GuestDemoButton>
              </div>
              <ShareStrip compact lang={lang} />
              <p className="s-small">{W.noApp}</p>
            </div>
            <div className="s-wordsart" aria-hidden="true" lang={sample}>
              <div className="s-phone"><div className="s-phonescreen"><EventView data={card} view="card" now={now} thumb /></div><PhoneChrome bg={card.palette.bg} battery={72} /></div>
            </div>
          </div>
        </section>

        {/* ── The whole page guests get (owner, 23 Nov: show the details too) ── */}
        <section className="s-section s-tint">
          <div className="s-wrap s-split s-split-rev">
            <div>
              <p className="s-kicker">{W.whatKicker}</p>
              <h2 className="s-h2">{W.whatH2}</h2>
              <p className="s-lead">{W.whatLead}</p>
              <ul className="s-ticks">
                <li><Icon name="pin" className="s-i" /><b>{W.whenB}</b> {W.whenT}</li>
                <li><Icon name="list" className="s-i" /><b>{W.planB}</b> {W.planT.replace("{plan}", planNames.join(", "))}</li>
                {meal && k.type !== "memorial" && <li><Icon name="bowlfood" className="s-i" /><b>{W.menuB}</b> {W.menuT.replace("{dishes}", dishes.join(", "))}</li>}
                <li><Icon name="check" className="s-i" /><b>{W.replyB}</b> {W.replyT}{food ? W.replyFood : ""}{siteLang(lang).stop}</li>
                <li><Icon name="camera" className="s-i" /><b>{W.afterB}</b> {W.afterT}</li>
              </ul>
            </div>
            <div className="s-fullphone" lang={sample}>
              <div className="s-phone"><div className="s-phonescreen" tabIndex={0} aria-label={W.fullPage.replace("{title}", title)}>
                <EventView data={full} view="page" heading="h2" now={now} />
              </div><PhoneChrome bg={full.palette.bg} battery={90} /></div>
            </div>
          </div>
        </section>

        {jewels.length > 0 && (
          <section className="s-section">
            <div className="s-wrap">
              <p className="s-kicker">{jw.kicker}</p>
              <h2 className="s-h2">{jw.h2}</h2>
              <p className="s-lead">{jw.lead}</p>
              <ul className="s-jewels">
                {jewels.map(({ d, data }) => (
                  <li key={d.id}>
                    <div className="s-gframe" aria-hidden="true" style={{ aspectRatio: `9 / ${JEWEL_HEIGHT[d.id.split("frame-")[1]!] ?? 22}` }}><EventView data={data} view="card" now={now} thumb /></div>
                    <b>{d.name}</b>
                    <AppLink href={`/new?design=${d.id}`} className="s-btn s-btn-line"><Icon name="next" className="s-i" />{sharedWords(lang).gallery.tryIt}</AppLink>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {stills.length > 0 && (
          <section className="s-section">
            <div className="s-wrap">
              <h2 className="s-h2">Designs for {k.name.toLowerCase()}</h2>
              <ul className="s-stills">
                {stills.map((st) => (
                  <li key={st.id}>
                    <AppLink href={`/new?design=${st.id}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={st.small} alt={st.alt} width={540} height={675} loading="lazy" decoding="async" />
                      <b>{st.name}</b>
                    </AppLink>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* ── Made for this kind of day ── */}
        <section className="s-section">
          <div className="s-wrap">
            <p className="s-kicker">{W.madeKicker}</p>
            <h2 className="s-h2">{k.name === "Memorials" ? W.readyFamily : W.readyDay}</h2>
            <ul className="s-kpoints">
              {k.points.map(([t, line], i) => <li key={t}><Icon name={iconFor(icons[i]![0], iconFor(icons[i]![1], "star"))} className="s-i s-kicon" /><b>{t}</b><span>{line}</span></li>)}
            </ul>
          </div>
        </section>

        {k.type !== "memorial" && <WhySection tint lang={lang} />}

        {/* No strings, and your data protected (owner, 23 Nov 2026). */}
        <TrustBand tint={k.type === "memorial"} lang={lang} />

        {/* ── Questions ── */}
        <section className={`s-section${k.type === "memorial" ? "" : " s-tint"}`}>
          <div className="s-wrap s-narrow">
            <p className="s-kicker">{W.questionsKicker}</p>
            <h2 className="s-h2">{W.questionsH2}</h2>
            <div className="s-faq">
              {questions.map((x) => <details key={x.q}><summary>{x.q}</summary><p>{x.a}</p></details>)}
            </div>
          </div>
        </section>

        {/* ── Other kinds, and the last call ── */}
        <section className="s-section s-final">
          <div className="s-wrap s-center-text">
            <h2 className="s-h2">{W.finalH2}</h2>
            <p className="s-lead">{W.finalLead}</p>
            <AppLink href={`/new?type=${k.type}`} className="s-btn s-btn-go s-btn-big"><Icon name="next" className="s-i" />{W.startFree}</AppLink>
            {related.length > 0 && (
              <nav className="s-related" aria-label={W.alsoLabel}>
                <span>{W.also}</span>
                {related.map((r) => <Link key={r.type} href={kindPath(lang, r.type)}>{lang === "en" ? r.name : kindName(r.type, lang)}</Link>)}
              </nav>
            )}
          </div>
        </section>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
