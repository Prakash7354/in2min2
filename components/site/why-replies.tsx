// "Why counted replies matter" (owner, 30 Nov 2026): straight under the hero,
// so it explains the Replies dashboard guests just saw there. Bullet points,
// not paragraphs — the contrast is with counting "yes"es by hand in a
// WhatsApp or Viber group, which is slow, easy to miscount, and puts the
// writing-up burden on the host. The same Reply dashboard as the hero and the
// builder (components/site/demo-dashboard.tsx), so the picture matches what it's
// explaining.

import { PhoneChrome } from "@/components/site/phone-chrome";
import { DemoDashboard } from "@/components/site/demo-dashboard";
import { daysUntil } from "@/lib/event-view";
import type { HeroShow } from "@/lib/site-samples";
import { Icon, type IconName } from "@/components/icons";

const POINTS: [IconName, string][] = [
  ["link", "One link, one accurate number — no scrolling a WhatsApp or Viber group counting “yes” replies by hand."],
  ["check", "Nothing missed, nothing double-counted, nothing lost halfway down a chat."],
  ["calendar", "Every card says “Please reply by” a date, set for you (2 weeks before, say), so answers arrive in time to plan."],
  ["bell", "See who hasn’t replied yet, and send a reminder in one tap — not from memory."],
  ["bowlfood", "Real numbers for the caterer, the venue and the seating plan, not a guess."],
  ["people", "One figure everyone helping you can trust: you, your co-host, whoever’s cooking."],
  ["message", "Guests can still greet you or leave a kind message — you just also get a number you can work with."],
  ["star", "Your event deserves the same care as a professionally run one, whatever its size."],
];

export function WhyRepliesSection({ show, now }: { show: HeroShow; now: number }) {
  const days = show.card.date ? daysUntil(show.card.date, show.card.timezone, now) : null;
  return (
    <section className="s-section s-tint" id="why-replies" aria-labelledby="why-replies-h">
      <div className="s-wrap s-split">
        <div>
          <p className="s-kicker">Replies</p>
          <h2 className="s-h2" id="why-replies-h">Why counted replies matter</h2>
          <ul className="s-whyreplies">
            {POINTS.map(([icon, p]) => <li key={p}><Icon name={icon} className="s-i" />{p}</li>)}
          </ul>
        </div>
        <div className="s-tablet s-whytablet" aria-hidden="true">
          <div className="s-tabscreen"><DemoDashboard d={show.dash} days={days} /></div>
          <PhoneChrome tablet dark={false} time="9:41" battery={100} />
        </div>
      </div>
    </section>
  );
}
