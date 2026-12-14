// in2min2.com/pricing: prices, launch offers, and the written rules for reduced
// fees (owner's request, 14 Nov 2026: "fair and consistent"; docs/CONCEPT.md
// 5e and 5h). Prices come from lib/catalog.ts, so they always match the builder.
// Remade 9 Dec 2026 in the website's own look (header, price cards, footer) instead of the plain legal-page frame;
// the words and rules are the same as before.

import type { Metadata } from "next";
import Link from "next/link";
import { ADDRESS, CONTACT, UPDATED, legalMetadata } from "@/components/legal/legal-page";
import { PlanCards } from "@/components/site/plan-cards";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { SAME_AGAIN_PERCENT, WELCOME_BACK_PERCENT, PLANS, formatPence, plan } from "@/lib/catalog";
import { pricingJsonLd } from "@/lib/site-facts";
import AppLink from "@/components/site/app-link";
import "../site.css";
import { Icon } from "@/components/icons";

export const metadata: Metadata = legalMetadata("Prices and fair fees", "in2min2’s prices, launch offers, and the rules for reduced fees.", "/pricing");

const mail = <a href={`mailto:${CONTACT}`}>{CONTACT}</a>;

// The time this page was made (a function, so it isn't read during render). The festive offer is checked against it.
function madeAt(): number {
  return Date.now();
}

export default function Fees() {
  const now = madeAt();
  const community = plan("community");
  const pack = formatPence(PLANS[0].packPence ?? 0);
  const bookingFee = `${community.bookingFeeBps / 100}% + ${community.bookingFeePence}p`;
  const short = [
    <><Icon name="people" className="s-i" />Everyone pays the same published prices, and the same rules apply to everyone.</>,
    <><Icon name="tree" className="s-i" /><strong>Festive launch: in2min2 is free until 31 January 2027.</strong></>,
    <><Icon name="heart" className="s-i" />Memorials and funerals are free, with no need to ask. Charities and armed forces welfare events can ask for half price.</>,
    <><Icon name="tag" className="s-i" />Public events are free to set up. Online ticket sales are coming soon (February 2027); the small fee applies only to them, and nothing on cash or free tickets.</>,
    <><Icon name="envelope" className="s-i" />Ask about a reduced fee at {mail}.</>,
  ];
  return (
    <div className="s-site">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingJsonLd(now)).replace(/</g, "\\u003c") }} />
      <SiteHeader />
      <main>
        <section className="s-section s-pr-top">
          <div className="s-wrap s-narrow">
            <p className="s-kicker">Prices</p>
            <h1 className="s-h1">Prices and fair fees</h1>
            <p className="s-lead">What in2min2 costs, the launch offers, and the written rules we follow when someone asks for a reduced fee.</p>
            <p className="s-small">Last updated {UPDATED}</p>
            <div className="s-pr-short">
              <h2 className="s-h3"><Icon name="list" className="s-i" />The short version</h2>
              <ul className="s-pr-ticks">{short.map((line, i) => <li key={i}>{line}</li>)}</ul>
            </div>
          </div>
        </section>

        <section id="prices" className="s-section s-tint">
          <div className="s-wrap">
            <p className="s-kicker">1. Prices</p>
            <h2 className="s-h2"><Icon name="coins" className="s-i" />Family events and celebrations</h2>
            <p className="s-lead">You pay once per event. Your page is live from the moment you publish. The Free plan keeps it online for 14 days from publishing; paid plans keep it online until 90 days, 6 months or 12 months after the event. You can close it sooner at any time, in Settings.</p>
            <div className="s-offer">
              <span className="s-offer-tag">Festive offer</span>
              <p className="s-offer-h">Completely free until 31 January 2027</p>
              <p>Every family event, for up to 300 people and 300 photos, online for 90 days after the day. No card needed.</p>
              <AppLink href="/new" className="s-btn s-btn-go"><Icon name="next" className="s-i" />Start free</AppLink>
            </div>
            <h3 className="s-h3"><Icon name="calendar" className="s-i" />From 1 February 2027</h3>
            <PlanCards now={now} />
            <ul className="s-pr-ticks s-pr-notes">
              <li><Icon name="people" className="s-i" />More people on any plan: {pack} for each extra 100. Need more photos or more time? Move up a plan and pay only the difference.</li>
              <li><Icon name="switches" className="s-i" />Every switch works on every plan. You pay for time and size, never for features.</li>
              <li><Icon name="check" className="s-i" />No subscription, nothing to cancel. We’re not registered for VAT, so no VAT is added.</li>
              <li><Icon name="calendar" className="s-i" />Paying opens in February 2027.</li>
            </ul>

            <h3 className="s-h3"><Icon name="trophy" className="s-i" />Public events: melas, tournaments, fundraisers</h3>
            <div className="s-pr-card">
              <ul className="s-pr-ticks">
                <li><Icon name="check" className="s-i" />Free to set up, with every organiser tool.</li>
                <li><Icon name="hourglass" className="s-i" /><strong>Online ticket sales are coming soon (February 2027).</strong> When they open: {bookingFee} per online order, not per ticket. It’s shown before paying, and added to the buyer’s total unless the organiser chooses to pay it.</li>
                <li><Icon name="coins" className="s-i" />Nothing on cash or card sales on the day, and nothing at all on free events.</li>
                <li><Icon name="tag" className="s-i" />Stripe’s own card cost is included in the fee.</li>
                <li><Icon name="lock" className="s-i" />Online payments go through Stripe: about 1.5% + 20p on standard UK cards, more on premium and overseas cards. Card details go straight to Stripe; in2min2 never sees them.</li>
              </ul>
            </div>
          </div>
        </section>

        <section id="offers" className="s-section">
          <div className="s-wrap s-narrow">
            <p className="s-kicker">2. Launch offers</p>
            <h2 className="s-h2"><Icon name="gift" className="s-i" />For everyone, no need to ask</h2>
            <div className="s-pr-cards">
              <div className="s-pr-card">
                <p className="s-pr-h"><Icon name="tree" className="s-i" />Festive launch: free until 31 January 2027</p>
                <p>Every event page made until then is free, with every switch. It stays online until 90 days after the event; after that you can keep it longer at the normal price.</p>
              </div>
              <div className="s-pr-card">
                <p className="s-pr-h"><Icon name="gift" className="s-i" />LAUNCH50 (code opens soon)</p>
                <p>The first 50 families get a free Keepsake (12 months). One per account; not for public events. Type the code when you publish.</p>
              </div>
              <div className="s-pr-card">
                <p className="s-pr-h"><Icon name="briefcase" className="s-i" />Organisers</p>
                <p>No in2min2 fee on your first event’s online sales, if you sign up by 31 March 2027. Stripe’s card cost (about 1.5% + 20p) still applies.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="reduced" className="s-section s-tint">
          <div className="s-wrap s-narrow">
            <p className="s-kicker">3. Reduced fees</p>
            <h2 className="s-h2"><Icon name="book" className="s-i" />Our rules</h2>
            <p className="s-lead">The system never decides who pays less. These written rules do, and they’re the same for everyone.</p>
            <div className="s-pr-rules">
              <Rule level="Free" who="Memorials and funerals"
                how="Automatic: choose “Memorial or funeral” and the page is free, online until 90 days after the day, like every free page. A grieving family never has to ask, and can close the page sooner at any time. Using it for any other event breaks our terms: we move the event to the normal price, or take the page down." />
              <Rule level="Half" who="Fundraising events run by a registered charity"
                how="Ask by email or letter with your charity number. We check it on the Charity Commission, OSCR (Scotland) or Northern Ireland register." />
              <Rule level="Half" who="Small charities that don’t have to register (income under £5,000), and armed forces welfare or benevolent events"
                how="Ask by email or letter, with evidence of who you are: for example, a bank statement in the group’s name, or a letter from the association." />
              <Rule level="Free" who="Showcase events"
                how="A few events each season that show a kind of event we don’t have an example of yet, chosen only with the organiser’s permission to show them. We list every showcase event on our website." />
              <Rule level="Full" who="Everyone else" how="The normal prices and launch offers." />
            </div>
            <ul className="s-pr-ticks s-pr-notes">
              <li><Icon name="info" className="s-i" /><strong>Half</strong> means half of in2min2’s price or fee: for example, Season {formatPence(plan("season").pricePence / 2)}, or {community.bookingFeeBps / 200}% + {community.bookingFeePence / 2}p per online order.</li>
              <li><Icon name="info" className="s-i" />On Half and Free, Stripe’s card cost (about 1.5% + 20p) still applies to online sales. It’s Stripe’s charge, not ours, and we can’t waive it.</li>
            </ul>
          </div>
        </section>

        <section id="fair" className="s-section">
          <div className="s-wrap s-narrow">
            <p className="s-kicker">4. Fair, and how to ask</p>
            <h2 className="s-h2"><Icon name="shield" className="s-i" />How we keep it fair</h2>
            <ul className="s-pr-ticks">
              <li><Icon name="people" className="s-i" />The same rules for everyone. A decision never depends on religion, race, nationality, sex, age, disability, or who you know.</li>
              <li><Icon name="pen" className="s-i" />We record every decision and the reason for it.</li>
              <li><Icon name="message" className="s-i" />If we say no, we tell you why. You can ask again with more information.</li>
              <li><Icon name="tag" className="s-i" />Discounts don’t stack: the single best one applies.</li>
            </ul>

            <h2 id="ask" className="s-h3"><Icon name="help" className="s-i" />5. How to ask</h2>
            <p className="s-pr-p">Email {mail}, or write to us at {ADDRESS}, with:</p>
            <ol className="s-pr-steps">
              <li><Icon name="user" className="s-i" />the organiser’s or family’s name;</li>
              <li><Icon name="calendar" className="s-i" />the event, and its date;</li>
              <li><Icon name="tag" className="s-i" />which rule above applies, and your evidence: a charity number, or a letter or statement showing who you are.</li>
            </ol>
            <p className="s-pr-p">We reply within 5 working days. From February 2027 there’ll also be an “Ask about a reduced fee” form.</p>

            <h2 id="later" className="s-h3"><Icon name="hourglass" className="s-i" />6. Coming later: automatic discounts</h2>
            <ul className="s-pr-ticks">
              <li><Icon name="calendar" className="s-i" /><strong>Same event next year:</strong> {SAME_AGAIN_PERCENT}% off, with last year’s guest list and details ready.</li>
              <li><Icon name="gift" className="s-i" /><strong>Welcome back:</strong> {WELCOME_BACK_PERCENT}% off a different event within 12 months of a paid one.</li>
              <li><Icon name="check" className="s-i" />Both apply by themselves, with no code to type. Memorials are never sent offers.</li>
            </ul>
            <p className="s-pr-p">See also our <Link href="/terms#prices">terms</Link> on paying and refunds.</p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

function Rule({ level, who, how }: { level: "Free" | "Half" | "Full"; who: string; how: string }) {
  return (
    <div className="s-pr-rule">
      <span className="s-pr-level" data-level={level}>{level}</span>
      <div>
        <p className="s-pr-h">{who}</p>
        <p className="s-pr-how">{how}</p>
      </div>
    </div>
  );
}
