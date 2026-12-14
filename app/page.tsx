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
import { QUESTIONS, siteJsonLd, META_DESCRIPTION } from "@/lib/site-facts";
import { SHARE_DESCRIPTION, SHARE_IMAGE, SHARE_TITLE } from "@/lib/site-share";
import { PhoneChrome } from "@/components/site/phone-chrome";
import AppLink from "@/components/site/app-link";
import "./site.css";
import { Icon } from "@/components/icons";

// in2min2.com: the website (owner, 21 Nov 2026). What in2min2 does, shown
// with real examples: the photos are the owner's free stock photos
// (public/site, docs/reference/site-images.md), and the invitations and the
// photo wheel are the same code guests see. Simple British English, written
// for readers whose first language may not be English. Mobile first.

export const metadata: Metadata = {
  title: "in2min2 · Easy online invitations with RSVP and photos",
  description: META_DESCRIPTION,
  alternates: { canonical: "/" },
  // What WhatsApp, Viber and Facebook show (lib/site-share.ts).
  openGraph: { type: "website", siteName: "in2min2", locale: "en_GB", url: "/", title: SHARE_TITLE, description: SHARE_DESCRIPTION, images: [SHARE_IMAGE] },
  twitter: { card: "summary_large_image", title: SHARE_TITLE, description: SHARE_DESCRIPTION, images: [SHARE_IMAGE.url] },
};

// The gallery's order and the one line under each invitation: what the host gets (owner, 9 Dec 2026).
const GALLERY: [string, string][] = [
  ["wedding", "Every ceremony on one link, in the languages your guests read, for hundreds of people."],
  ["birthday", "Looks like a party before it starts. Music, cake and everyone’s photos."],
  ["pasni", "The day plan, the menu and Nepali beside English, on one page."],
  ["anniversary", "Twenty-five years or fifty: a card worth keeping."],
  ["christmas", "A warm card that opens like a real envelope."],
  ["engagement", "Announce it beautifully, then watch the replies come in."],
  ["new-year", "Count down together, wherever everyone is."],
  ["party", "House-warming, graduation, or just because."],
  ["bratabandha", "A sacred day, shown with the care it deserves."],
  ["ceremony", "Pujas and naming days, simple to send to every relative."],
  ["lhosar", "Tamu, Sonam and Gyalpo Lhosar, for the whole community."],
  ["reunion", "Old friends, one link, a day to remember."],
  ["corporate", "A smart invitation, and a head count for the venue."],
  ["mela", "The programme, the stalls and the music in one place."],
  ["sport", "Teams, fixtures and supporters, with photos on the day."],
  ["charity", "Show the cause, count the guests, thank your helpers."],
  ["community", "Meetings and gatherings with a clear count of who is coming."],
  ["memorial", "Gentle and respectful, and always free."],
];

const STEPS = [
  { icon: "star" as const, title: "Choose your event", line: "Birthday, wedding, mehndi, Pasni, a Diwali or Eid party, Lhosar or a tournament. Each one comes with the right questions." },
  { icon: "list" as const, title: "Answer a few questions", line: "Mostly taps: names, the date and the place. Then pick a look you like." },
  { icon: "sparkle" as const, title: "Let the AI write it", line: "In English, your language or both, warm, fun or formal. You check every word." },
  { icon: "share" as const, title: "Share and celebrate", line: "Send one link. Guests open an envelope with their name on it, reply, and add photos on the day." },
];


function Photo({ name, alt, wide = false }: { name: string; alt: string; wide?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element -- pre-sized copies; Cloudflare has no image resizer here
  return <img src={`/site/${name}-s.jpg`} srcSet={`/site/${name}-s.jpg 600w, /site/${name}.jpg 1200w`} sizes={wide ? "(min-width: 900px) 50vw, 100vw" : "(min-width: 900px) 25vw, 50vw"} alt={alt} loading="lazy" decoding="async" />;
}

// The time this page was made (a function, so it isn't read during render).
function madeAt(): number {
  return Date.now();
}

export default function Home() {
  const now = madeAt();
  const hero = heroSample();
  const words = wordsSample();
  const shows = heroShows();
  const bigDay = bigDaySample();
  const wedding = heroWedding();
  // The first example's border art (Peonies and bubbly), asked for in the page's head so the invitation in the hero
  // phone is whole at its first paint, not filled in several seconds later (9 Dec 2026). Keep in step with the first `show()` in heroShows().
  return (
    <div className="s-site">
      {/* What in2min2 is, for Google, Bing and AI assistants (lib/site-facts.ts). */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd(now)).replace(/</g, "\\u003c") }} />
      {/* The first hero example's border art (Peonies and bubbly), so the hero phone's invitation is whole at first paint, not filled in seconds later (9 Dec 2026). Keep in step with the first show() in heroShows(). */}
      <link rel="preload" as="image" href="/art/frames/bubbly-blooms-top.webp" fetchPriority="high" />
      <link rel="preload" as="image" href="/art/frames/bubbly-blooms-bottom.webp" fetchPriority="high" />
      <SiteHeader />
      <SeasonStrip madeAt={now} />

      <main>
        {/* ── Hero (remade 9 Dec 2026, docs/PLAN-home-hero.md): short words on the left, and on the
             right the TV photo wheel at the back with the tablet and phone in front, changing
             together through six events. Plain navy; no photos behind. ── */}
        <section className="s-hero">
          <HeroDevices shows={shows} now={now} tvVars={eventVars(wedding.palette, wedding.textStyle)}>
            <p className="s-pill">Free until 31 January 2027</p>
            <h1 className="s-h1">Create. Invite. <span>Celebrate.</span></h1>
            <p className="s-lead"><strong>Your event online in two minutes.</strong> One link on WhatsApp, Viber or Facebook. Replies, photos and messages all come back to one place.</p>
            <div className="s-btnrow">
              <AppLink href="/new" className="s-btn s-btn-go"><Icon name="next" className="s-i" />Start free</AppLink>
              <GuestDemoButton data={hero} title={hero.copy.card_headline || hero.title} className="s-btn s-btn-ghost-light">
                <span className="s-play" aria-hidden="true">▶</span>See what your guests get
              </GuestDemoButton>
            </div>
            <ShareStrip compact />
            <p className="s-small">No app to download. Works on any phone.</p>
            <div className="s-herolist">
              <AppLink href="/new?do=list" className="s-herolist-pill">
                <Icon name="peopleplus" className="s-i" />Planning an event? <b>Start your guest list</b>
              </AppLink>
              <p className="s-herolist-sub">Free. No sign-in needed.</p>
            </div>
          </HeroDevices>
        </section>

        {/* ── What you get ── */}
        <section className="s-strip" aria-label="What you get">
          <ul className="s-wrap s-striplist">
            <li><b><Icon name="globe" className="s-i" />Your languages</b> English, Nepali, Hindi, Punjabi and more</li>
            <li><b><Icon name="sparkle" className="s-i" />AI writer</b> Your first draft in seconds</li>
            <li><b><Icon name="camera" className="s-i" />On the day</b> Photos, comments and the TV wheel</li>
            <li><b><Icon name="coins" className="s-i" />Fair price</b> Free to start, from £9 to keep longer</li>
          </ul>
        </section>

        <WhyRepliesSection show={shows[0]} now={now} />

        {/* ── How it works ── */}
        <section id="how" className="s-section">
          <div className="s-wrap">
            <p className="s-kicker">How it works</p>
            <h2 className="s-h2">Four simple steps</h2>
            <p className="s-lead s-narrow">You don’t need to be good with computers. The builder asks one thing at a time, and most answers are a tap.</p>
            <div className="s-howgrid">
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
                    <p className="s-mini-line s-l2" lang="ne">सागरको २३ औँ जन्मदिनमा तपाईंलाई हार्दिक निमन्त्रणा छ।</p>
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
                {STEPS.map((s, i) => (
                  <li key={s.title} className="s-step" style={{ ["--i" as string]: i }}>
                    <span className="s-stepnum">{i + 1}</span>
                    <span><b><Icon name={s.icon} className="s-i" />{s.title}</b><span>{s.line}</span></span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="s-center"><AppLink href="/new" className="s-btn s-btn-go"><Icon name="next" className="s-i" />Try it now, it’s free</AppLink></div>
          </div>
        </section>

        {/* ── The invitations (owner, 9 Dec 2026): the product is the card, so the cards come first; the kinds of
             event are a row of pills here and a list in the top menu (/#invitations-{type}). ── */}
        <section id="invitations" className="s-section s-tint">
          <span id="events" aria-hidden="true" />
          <div className="s-wrap">
            <p className="s-kicker">The invitations</p>
            <h2 className="s-h2">Invitations that look made for you</h2>
            <p className="s-lead s-narrow">This is what your guests get on their phone: a card they open like an envelope, with the date, the place and a reply button. Pick one you love and try it free. Nothing is sent until you press Publish.</p>
            <ul className="s-galvalue">
              <li><Icon name="palette" className="s-i" /><b>Looks designed</b><span>Rich colours, borders and lettering, ready in two minutes.</span></li>
              <li><Icon name="envelope" className="s-i" /><b>Fun to open</b><span>An envelope, a seal and music, then your page.</span></li>
              <li><Icon name="share" className="s-i" /><b>Easy for everyone</b><span>One link on WhatsApp. Guests reply in one tap, and you see every answer.</span></li>
            </ul>
            <Gallery madeAt={now} items={designsFor(GALLERY.map(([t]) => t)).flatMap((dsg) => {
              const k = kindPage(dsg.kind);
              const data = designSample(dsg.id) ?? kindSample(dsg.kind);
              const line = GALLERY.find(([t]) => t === dsg.kind)?.[1] ?? "";
              return k ? [{ id: dsg.id, type: dsg.kind, name: dsg.id.endsWith("-own") ? k.name : `${k.name} · ${dsg.name}`, pill: k.name, line, tone: designTone(data), data, node: <EventView data={data} view="card" now={now} thumb /> }] : [];
            }).sort((a, b) => GALLERY.findIndex(([t]) => t === a.type) - GALLERY.findIndex(([t]) => t === b.type))} />
          </div>
        </section>

        <WhySection />

        {/* ── Words ── */}
        <section className="s-section">
          <div className="s-wrap s-split">
            <div>
              <p className="s-kicker">Your words, your way</p>
              <h2 className="s-h2">Written for you, in your languages</h2>
              <p className="s-lead">The AI writes your invitation in seconds. Then you make it yours.</p>
              <ul className="s-ticks">
                <li><Icon name="globe" className="s-i" /><b>Two languages on one card,</b> for example English with Nepali, Hindi or Punjabi underneath, so grandparents and grandchildren can both read it.</li>
                <li><Icon name="sparkle" className="s-i" /><b>Choose the tone:</b> warm, formal, fun or festive.</li>
                <li><Icon name="message" className="s-i" /><b>Ready to send:</b> messages for WhatsApp, Facebook and text, with the right link, for each step from the invitation to the thank-you.</li>
                <li><Icon name="check" className="s-i" /><b>You’re in charge.</b> The AI only suggests. Nothing goes live until you check it and press Publish.</li>
              </ul>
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
              <AutoPlayPhone data={bigDay} title={bigDay.copy.card_headline || bigDay.title} now={now} label="A wedding invitation opening, then the whole page, as guests see it" />
            </div>
            <div>
              <p className="s-kicker">The big days</p>
              <h2 className="s-h2">Made for big celebrations</h2>
              <p className="s-lead">Weddings, receptions, engagements and milestone anniversaries bring hundreds of guests and more than one event. in2min2 keeps it all on one link, and looks the part.</p>
              <ul className="s-ticks">
                <li><Icon name="link" className="s-i" /><b>Every event, one link:</b> mehndi, sangeet, haldi, the ceremony and the reception, each with its own day, time and place.</li>
                <li><Icon name="people" className="s-i" /><b>Every guest by name:</b> personal invitations with their name on the envelope, and replies counted in people, with food needs for the caterer.</li>
                <li><Icon name="globe" className="s-i" /><b>Both families, both languages:</b> English with Nepali, Hindi or Punjabi on the same invitation.</li>
                <li><Icon name="camera" className="s-i" /><b>On the day:</b> everyone’s photos on the big screen at the reception, your photographer’s work with their name, and a thank-you page to keep.</li>
                <li><Icon name="coins" className="s-i" /><b>Room for everyone:</b> plans for 300, 400 or 500 guests, more at £3 for each 100, and your page and photos kept for up to 12 months.</li>
              </ul>
              <div className="s-btnrow">
                <Link href="/wedding" className="s-btn s-btn-go"><Icon name="rings" className="s-i" />See wedding pages</Link>
                <Link href="/engagement" className="s-btn s-btn-line"><Icon name="heart" className="s-i" />Engagements</Link>
                <Link href="/anniversary" className="s-btn s-btn-line"><Icon name="star" className="s-i" />Anniversaries</Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── On paper (11 Dec 2026): the printed programme ── */}
        <PrintedSection />

        {/* ── On the day ── */}
        <section className="s-section s-night" id="try-tv">
          <div className="s-wrap">
            <p className="s-kicker">On the day</p>
            <h2 className="s-h2">Everyone joins in</h2>
            <p className="s-lead">Guests add photos from their own phones. No app, no sign-up.</p>
            <ul className="s-ticks">
              <li><Icon name="images" className="s-i" /><b>The photo wheel:</b> everyone’s photos turn on a wheel. Tap the heart to love one.</li>
              <li><Icon name="message" className="s-i" /><b>Comments and cheers</b> float up live, like on a video.</li>
              <li><Icon name="tv" className="s-i" /><b>On the big screen:</b> go to in2min2.com/tv on the venue’s TV or a laptop and type your code. No cables, no app, and a QR code so more guests join in.</li>
              <li><Icon name="megaphone" className="s-i" /><b>Updates:</b> “Food is served”, “Car park full”: guests see it straight away.</li>
            </ul>
            <h3 className="s-h3">Try it on a TV, right now</h3>
            <p className="s-lead">This is the real thing, with sample pictures. You can run it on any TV or laptop and your own phone.</p>
            <TryTv vars={eventVars(wedding.palette, wedding.textStyle)} lazy />
          </div>
        </section>

        {/* ── Afterwards ── */}
        <section className="s-section">
          <div className="s-wrap s-split">
            <div className="s-mosaic" aria-hidden="true">
              <Photo name="marquee" alt="" /><Photo name="christmas" alt="" /><Photo name="wedding" alt="" /><Photo name="newyear" alt="" />
            </div>
            <div>
              <p className="s-kicker">Afterwards</p>
              <h2 className="s-h2">A memory to keep</h2>
              <p className="s-lead">The day after, your page turns into a thank-you page by itself, with your message and everyone’s photos in one gallery. Most events just go quiet the next day; this one doesn’t have to.</p>
              <ul className="s-ticks">
                <li><Icon name="heart" className="s-i" /><b>Thank each guest by name,</b> with your words and everyone’s photos, sent from the Reply dashboard, one tap each.</li>
                <li><Icon name="image" className="s-i" /><b>Save any photo</b> to your phone, free.</li>
                <li><Icon name="message" className="s-i" /><b>Guests’ messages</b> stay with the photos, to read again later.</li>
                <li><Icon name="clock" className="s-i" /><b>Online until 90 days after the day,</b> free. Longer plans from February.</li>
              </ul>
            </div>
          </div>
        </section>

        {/* ── Bigger events ── */}
        <section className="s-section s-tint">
          <div className="s-wrap s-split s-split-rev">
            <div>
              <p className="s-kicker">Bigger events</p>
              <h2 className="s-h2">For societies, clubs and organisers</h2>
              <p className="s-lead">Melas, tournaments, charity days and cultural shows can already have their own page, programme, updates and photo wall.</p>
              <div className="s-soon">
                <span>Online tickets</span><span>Business stalls</span><span>Sponsors</span><span>Team entries and fixtures</span>
              </div>
              <p className="s-small">These are coming soon. Running a big event in 2027? Email <a href="mailto:hello@in2min2.com">hello@in2min2.com</a> and we’ll help you set it up.</p>
            </div>
            <div className="s-bigpic"><Photo name="sport" alt="A football tournament with teams, tents and supporters" wide /></div>
          </div>
        </section>

        {/* ── Prices ── */}
        <section id="prices" className="s-section">
          <div className="s-wrap">
            <p className="s-kicker">Prices</p>
            <h2 className="s-h2">Prices</h2>
            <p className="s-lead">Pay once per event. No subscription.</p>
            <div className="s-offer">
              <span className="s-offer-tag">Festive offer</span>
              <p className="s-offer-h">Completely free until 31 January 2027</p>
              <p>Every family event, for up to 300 people and 300 photos, online for 90 days after the day. No card needed.</p>
              <AppLink href="/new" className="s-btn s-btn-go"><Icon name="next" className="s-i" />Start free</AppLink>
            </div>
            <h3 className="s-h3">From 1 February 2027</h3>
            <PlanCards now={now} />
            <p className="s-small s-center-text">Run out on the day? Add 100 people for {formatPence(PLANS[0].packPence ?? 300)}, or move up a plan and pay only the difference. Memorials are always free. Community events: a free page, and a small fee only on online ticket sales (coming soon).</p>
            {/* Paying, with the same trust as sharing (owner, 23 Nov 2026). Payments open in February. */}
            <div className="s-paytrust">
              <div className="s-payhead">
                <span className="s-paylock" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></svg>
                </span>
                <div>
                  <p className="s-payh">Safe, simple payments</p>
                  <p className="s-paysub">Paid plans open in February 2027</p>
                </div>
              </div>
              <div className="s-paycards" role="list" aria-label="Ways to pay">
                {PAY_ORDER.map((k) => <span key={k} role="listitem"><PayCard pay={k} /></span>)}
              </div>
              <p className="s-paystripe">Secure checkout by <StripeLogo height={20} />. Your card details go straight to Stripe: we never see them.</p>
              <ul className="s-payticks">
                <li><Icon name="coins" className="s-i" />Pay once per event, no subscription</li>
                <li><Icon name="check" className="s-i" />No card needed to start</li>
                <li><Icon name="calendar" className="s-i" />Cancel within 14 days, as UK law allows</li>
                <li><Icon name="shield" className="s-i" />If we let you down, you may get your money back</li>
              </ul>
            </div>
          </div>
        </section>

        <TrustBand tint />

        {/* ── Why ── */}
        <section className="s-section s-why">
          <div className="s-wrap s-narrow s-center-text">
            <p className="s-kicker">Why we made in2min2</p>
            <h2 className="s-h2">Your special day shouldn’t be hard work</h2>
            <p className="s-lead">We love a good celebration. But planning one can be expensive and complicated. in2min2 helps you make the invitation, set the mood on the day, and keep the memories, without the cost and without the stress.</p>
            <p className="s-lead">We keep it simple, creative and fun, and we add new features all the time.</p>
            {/* The new logo (8 Dec 2026), with what it means (words for the owner to check). */}
            <div className="s-logomean">
              {/* eslint-disable-next-line @next/next/no-img-element -- the logo, already sized */}
              <img src="/brand/in2min2-mark.svg" alt="The in2min2 logo: two people celebrating as they rise from an open envelope, with a heart on it and a swoosh around them" width={512} height={512} loading="lazy" />
              <h3 className="s-h3">What our logo means</h3>
              <ul className="s-meanlist">
                <li><i aria-hidden="true">✉️</i><span><b>The envelope:</b> your invitation, shared with one link.</span></li>
                <li><i aria-hidden="true">🙌</i><span><b>The two people:</b> you and your guests, celebrating together.</span></li>
                <li><i aria-hidden="true">⏱️</i><span><b>The swoosh:</b> quick. Your invitation is ready in about two minutes.</span></li>
                <li><i aria-hidden="true">💛</i><span><b>The heart:</b> made with care, for the people you love.</span></li>
              </ul>
            </div>
          </div>
        </section>

        {/* ── Questions ── */}
        <section id="questions" className="s-section s-tint">
          <div className="s-wrap s-narrow">
            <p className="s-kicker">Questions</p>
            <h2 className="s-h2">Good to know</h2>
            <div className="s-faq">
              {QUESTIONS.map((x) => (
                <details key={x.q}><summary>{x.q}</summary><p>{x.a}</p></details>
              ))}
            </div>
          </div>
        </section>

        {/* ── Last call ── */}
        <section className="s-section s-final">
          <div className="s-wrap s-center-text">
            <h2 className="s-h2">Ready when you are</h2>
            <p className="s-lead">Your first invitation takes about two minutes. It’s free.</p>
            <AppLink href="/new" className="s-btn s-btn-go s-btn-big"><Icon name="next" className="s-i" />Start free</AppLink>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

