// "Why not just a WhatsApp message?" (owner, 23 Nov 2026). Most invitations in
// the community go by WhatsApp, Viber or text, so this says what in2min2 adds,
// feature by feature: culture, language, a personal touch, a page worthy of
// the day, replies counted, privacy, everyone together on the day, a fair
// price. Only what's built. On the home page and the event pages (not the
// memorial page, which keeps its own gentle words).

import { Icon, type IconName } from "@/components/icons";
import { ShareStrip } from "@/components/site/share-strip";

const WHY: [IconName, string, string][] = [
  ["people", "Made for every culture", "Weddings with mehndi and sangeet, Pasni, naming ceremonies, Lhosar and regimental days come with the right questions, day plans, dishes and designs. Diwali, Eid or Lunar New Year? Name your party your way."],
  ["globe", "In your languages", "The AI writer drafts your words in English and Nepali, with Hindi, Punjabi, Gujarati, Bengali, Tamil and more in beta, so grandparents and grandchildren read the same invitation."],
  ["envelope", "Personal to every guest", "Each guest can have their own link, with their name on the envelope. They open it with a tap, like a real card, with music."],
  ["sparkle", "Looks as special as your day", "A beautiful invitation and a full event page, not just a line of text lost in a chat. Guests remember it."],
  ["check", "Every reply in one place", "Every card asks guests to reply by a date. Who’s coming, how many people, food needs and places left, numbered in one list. No counting messages in a group."],
  ["shield", "Private and safe", "Guests don’t share their phone numbers with each other. Only you see replies and food needs, kept in the UK and Europe under UK data protection law."],
  ["images", "Together on the day", "Everyone’s photos on one wall and on the big screen, comments and cheers, and a thank-you page to keep."],
  ["tag", "A fair, simple price", "Free to start. Need more people, photos or time? One price for the whole event, from £9. No adverts."],
];

export function WhySection({ tint = false }: { tint?: boolean }) {
  return (
    <section id="why" className={`s-section${tint ? " s-tint" : ""}`}>
      <div className="s-wrap">
        <p className="s-kicker">Why in2min2</p>
        <h2 className="s-h2">Why not just a WhatsApp message?</h2>
        <p className="s-lead">Keep using the apps you love. Send your in2min2 link on WhatsApp, Viber, Messenger or Facebook, by text or email, or print its QR code on a card. Then in2min2 does what a chat can’t:</p>
        <ShareStrip />
        <ul className="s-whygrid">
          {WHY.map(([icon, title, line]) => (
            <li key={title}><span aria-hidden="true"><Icon name={icon} className="" /></span><b>{title}</b><span>{line}</span></li>
          ))}
          <li className="s-whysee">
            <span aria-hidden="true"><Icon name="eye" className="" /></span><b>See it before you send</b>
            <span>Check how your message looks and open the envelope, just as your guests will.</span>
            {/* A small picture of the builder's preview: the message, then the envelope. */}
            <span className="s-seemock" aria-hidden="true">
              <span className="s-seebubble"><i /><em>You’re invited</em>Please tap to open:</span>
              <Icon name="next" className="" />
              <span className="s-seeenv"><Icon name="heart" className="" /></span>
            </span>
          </li>
        </ul>
      </div>
    </section>
  );
}
