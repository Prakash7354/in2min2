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
import type { Lang } from "@/lib/i18n/locales";
import { sharedWords } from "@/lib/i18n/shared";

// The icons, in the order of the points (lib/i18n/shared.ts, replies.points).
const ICONS: IconName[] = ["link", "check", "calendar", "bell", "bowlfood", "people", "message", "star"];

export function WhyRepliesSection({ show, now, lang = "en" }: { show: HeroShow; now: number; lang?: Lang }) {
  const w = sharedWords(lang).replies;
  const days = show.card.date ? daysUntil(show.card.date, show.card.timezone, now) : null;
  return (
    <section className="s-section s-tint" id="why-replies" aria-labelledby="why-replies-h">
      <div className="s-wrap s-split">
        <div>
          <p className="s-kicker">{w.kicker}</p>
          <h2 className="s-h2" id="why-replies-h">{w.h2}</h2>
          <ul className="s-whyreplies">
            {w.points.map((p, i) => <li key={p}><Icon name={ICONS[i]!} className="s-i" />{p}</li>)}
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
