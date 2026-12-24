// in2min2.com/terms: the terms for hosts, organisers and guests, including the
// data agreement for guests' details (section 5). Draft until the owner
// approves it (components/legal/legal-page.tsx). Not legal advice: a
// solicitor's one-off check is planned before the first paid community event.

import type { Metadata } from "next";
import Link from "next/link";
import { ADDRESS, CONTACT, OWNER, legalMetadata } from "@/components/legal/legal-page";
import { LegalPage } from "@/components/legal/legal-frame";
import { Icon } from "@/components/icons";

export const metadata: Metadata = legalMetadata("Terms", "The rules for using in2min2: accounts, event pages, payments, refunds and public events.", "/terms");

const mail = <a href={`mailto:${CONTACT}`}>{CONTACT}</a>;

export default function Terms() {
  return (
    <LegalPage
      current="/terms"
      title="Terms"
      intro={<p>The agreement between you and in2min2. Guests only need section 6, the rules for everyone.</p>}
      short={[
        <><Icon name="envelope" className="s-i" />in2min2 makes event pages: the invitation, the day itself and the memory book, on one link.</>,
        <><Icon name="user" className="s-i" />You need to be 18 or over to make an account. Guests don’t need one.</>,
        <><Icon name="images" className="s-i" />Your words and photos stay yours. You’re responsible for what you publish, and for having permission for photos of other people, especially children.</>,
        <><Icon name="sparkle" className="s-i" />The AI writes suggestions. Check every word before you publish.</>,
        <><Icon name="coins" className="s-i" />The free plan stays free. Paid plans are one-off payments, never subscriptions. <Link href="/pricing">See prices and fair fees</Link>.</>,
        <><Icon name="tag" className="s-i" />Organisers of public events sell their own tickets and are responsible for their event, its safety and its refunds.</>,
        <><Icon name="heart" className="s-i" />Be kind and stay within the law. We can take down a page that breaks these rules.</>,
      ]}
    >
      <h2 id="us"><Icon name="user" className="s-i" />1. Who we are</h2>
      <p>
        in2min2 (in2min2.com) is a service of GoChuchuro, run by {OWNER}, trading as GoChuchuro, a UK sole trader.
        Business address: GoChuchuro, {ADDRESS}, United Kingdom. Email: {mail}.
      </p>
      <p>
        By making an account or publishing a page you agree to these terms. Our <Link href="/privacy">privacy notice</Link> explains how we
        handle personal data.
      </p>

      <h2 id="account"><Icon name="lock" className="s-i" />2. Your account</h2>
      <ul>
        <li>You must be 18 or over.</li>
        <li>You sign in with a code we email you. Keep your email account secure, and tell us straight away if you think someone else has got in.</li>
        <li>One person per account. You can add helpers to an event when that arrives; don’t share your sign-in.</li>
      </ul>

      <h2 id="content"><Icon name="images" className="s-i" />3. Your event page and what you put on it</h2>
      <ul>
        <li>Your words, photos and details stay yours.</li>
        <li>
          You allow us to store, copy, resize and show them to the people you share your page with, and to make the preview picture that
          appears when the link is shared. We use them only to run your event. This ends when you delete them, apart from backups, which
          clear within 30 days.
        </li>
        <li>We never use your page in our own advertising unless you’ve said yes.</li>
        <li>You confirm you have the right to publish what you add, and permission from the people in your photos. For children, that means their parent or guardian.</li>
      </ul>

      <h2 id="ai"><Icon name="sparkle" className="s-i" />4. Words written by AI</h2>
      <ul>
        <li>The AI writer suggests words. They can be wrong, especially names, dates, places and languages other than English.</li>
        <li>You check and approve every word before publishing. Nothing goes live until you press Publish.</li>
        <li>Please don’t type private information into it that the page doesn’t need.</li>
        <li>There’s a daily limit, to keep it fair and affordable.</li>
      </ul>

      <h2 id="guests"><Icon name="people" className="s-i" />5. Guests’ details: our data agreement with you</h2>
      <p>
        When your page collects replies, guest details, photos or messages, you decide what’s collected and why. We handle them for you.
        In data protection law you’re the &ldquo;controller&rdquo; and we’re your &ldquo;processor&rdquo;. This section is our agreement
        for that.
      </p>
      <h3><Icon name="check" className="s-i" />We will</h3>
      <ul>
        <li>use guests’ details only to run your event, as you set it up, and never for anything of our own;</li>
        <li>keep them confidential, and make sure anyone working on in2min2 does too;</li>
        <li>keep them secure, as our <Link href="/privacy#safety">privacy notice</Link> describes;</li>
        <li>use only the companies listed in our <Link href="/privacy#helpers">privacy notice</Link>, and tell you before adding a new one, so you can object;</li>
        <li>help you answer guests who ask to see, correct or delete their details;</li>
        <li>tell you without delay if something goes wrong that affects your guests’ details;</li>
        <li>delete them 30 days after your page closes, or promptly when you delete the event, and let you save what you need first (we email you when your page goes live and again before it ends);</li>
        <li>give you the information you need to show you’ve looked after your guests’ details properly.</li>
      </ul>
      <h3><Icon name="user" className="s-i" />You will</h3>
      <ul>
        <li>invite people and ask them only for what your event needs;</li>
        <li>have a good reason for any guest details you add yourself (for example, a guest list you type in);</li>
        <li>have permission for the photos you add.</li>
      </ul>

      <h2 id="rules"><Icon name="flag" className="s-i" />6. Rules for everyone</h2>
      <p>Hosts, organisers and guests must not use in2min2 to:</p>
      <ul>
        <li>break the law, or help anyone else to;</li>
        <li>post anything hateful, threatening, harassing or sexual, or anything that puts a child at risk;</li>
        <li>run a scam, a fake event or a fake fundraiser, or sell tickets for an event that won’t go ahead as described;</li>
        <li>pretend to be someone else;</li>
        <li>claim a free or reduced fee you aren’t entitled to, for example by calling an event a memorial when it isn’t;</li>
        <li>post other people’s photos, music or writing without permission;</li>
        <li>send spam, or try to break, overload or get round the security of in2min2.</li>
      </ul>
      <p>
        If you see a page that breaks these rules, tell us at {mail}. We can remove anything that breaks them, charge the normal price where
        a fee was avoided, and report crimes where the law requires it.
      </p>

      <h2 id="prices"><Icon name="coins" className="s-i" />7. Prices and paying</h2>
      <ul>
        <li>The Free plan stays free.</li>
        <li>Paid plans and &ldquo;+100 people&rdquo; packs are one-off payments for one event. Your page stays online for the time you bought. There’s nothing to renew or cancel.</li>
        <li>You see the price before you pay. We’re not registered for VAT, so no VAT is added.</li>
        <li>Payments are taken by Stripe. Paying opens in February 2027; until then, every page is free.</li>
        <li>We may change prices for new purchases. What you’ve already bought never changes.</li>
        <li>Launch offers and reduced fees: see <Link href="/pricing">prices and fair fees</Link>.</li>
      </ul>

      <h2 id="refunds"><Icon name="calendar" className="s-i" />8. Cancelling and refunds</h2>
      <ul>
        <li>
          <strong>Your 14 days.</strong> If you buy a paid plan, you can cancel within 14 days of paying, without giving a reason. This is your
          right under UK consumer law. It is not the same as the Free plan’s 14 days, which is only how long a Free page stays online.
        </li>
        <li>
          <strong>Your page starts at once.</strong> Your page goes live when you publish. When you pay, we ask you to tick a box to say you want us
          to start straight away. If you then cancel within 14 days, we may keep a fair amount for the time your page has been live, and refund
          the rest. If we have already provided the whole service in that time, you agree that you can no longer cancel under this right.
        </li>
        <li>
          <strong>Genuine cases.</strong> After the 14 days, or if something has gone wrong, you may be given a full or part refund in genuine
          cases. For example, if your page didn’t work on the day, or you were charged twice by mistake. Write to <a href={`mailto:${CONTACT}`}>{CONTACT}</a> with
          what happened and any paperwork that helps, such as a screenshot or your receipt. We look at every request and tell you our decision in writing.
        </li>
        <li>None of this affects your legal rights as a consumer.</li>
      </ul>

      <h2 id="public-events"><Icon name="tag" className="s-i" />9. Public events, tickets and sales (from February 2027)</h2>
      <ul>
        <li>
          <strong>The organiser is the seller.</strong> A ticket, parking pass, stall or team entry is an agreement between the buyer and the
          organiser named on the page. The organiser’s own Stripe account receives the money, after Stripe checks who they are.
        </li>
        <li>
          <strong>Our booking fee</strong> (online ticket sales are coming soon, February 2027) will be 4% + 30p per online order, shown before paying. It’s added to the buyer’s total unless the
          organiser chooses to pay it. There’s no fee on cash sales or free tickets.
        </li>
        <li><strong>Refunds to buyers</strong> follow the organiser’s refund policy, shown on the page.</li>
        <li><strong>If the organiser cancels the event,</strong> buyers must get all their money back, including our booking fee, which we return.</li>
        <li>
          <strong>Safety is the organiser’s responsibility,</strong> with the venue: licences, insurance, safe numbers, food hygiene, first aid
          and permissions. in2min2 keeps accurate records and checklists, but it doesn’t certify that any event is safe.
        </li>
        <li>
          <strong>Honest details.</strong> The organiser’s name, kind, profit answer and contact are shown on the page. A false answer breaks
          these terms: we can change the event’s fee level or take the page down.
        </li>
      </ul>

      <h2 id="service"><Icon name="tv" className="s-i" />10. Our service</h2>
      <ul>
        <li>We work hard to keep in2min2 running and your data safe, but we can’t promise it will never be interrupted.</li>
        <li>We improve in2min2 all the time. We’ll tell you before we take away anything you’ve paid for.</li>
        <li>If we ever close in2min2, we’ll give at least 60 days’ notice, time to download your photos, and a refund for paid time not used.</li>
      </ul>

      <h2 id="liability"><Icon name="alert" className="s-i" />11. If something goes wrong</h2>
      <ul>
        <li>
          <strong>If you use in2min2 for yourself or your family:</strong> we’re responsible for loss you suffer that was foreseeable and
          caused by us breaking these terms or not taking reasonable care. We’re not responsible for business losses.
        </li>
        <li>
          <strong>If you use in2min2 for a business, club, charity or other organisation:</strong> our total responsibility is limited to the
          fees you paid us in the 12 months before the problem, or £100, whichever is more. We’re not responsible for lost profits or
          indirect losses.
        </li>
        <li>Nothing here limits our responsibility for death or injury caused by our negligence, for fraud, or for anything else the law doesn’t allow us to limit.</li>
      </ul>

      <h2 id="ending"><Icon name="logout" className="s-i" />12. Ending</h2>
      <ul>
        <li>You can delete your event, or your account, at any time.</li>
        <li>
          We can suspend or remove a page or account that breaks these terms. For serious cases we act straight away; otherwise we’ll warn
          you first and give you a chance to put it right.
        </li>
      </ul>

      <h2 id="changes"><Icon name="pen" className="s-i" />13. Changes to these terms</h2>
      <p>We’ll email account holders at least 14 days before an important change. The latest version is always on this page.</p>

      <h2 id="law"><Icon name="book" className="s-i" />14. The law</h2>
      <p>
        These terms are under the law of England and Wales. If you live in Scotland or Northern Ireland, you can also bring a claim in your local
        courts. Questions or complaints: {mail}.
      </p>
    </LegalPage>
  );
}
