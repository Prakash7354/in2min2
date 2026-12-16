// "Why not just a WhatsApp message?" (owner, 23 Nov 2026). Most invitations in
// the community go by WhatsApp, Viber or text, so this says what in2min2 adds,
// feature by feature: culture, language, a personal touch, a page worthy of
// the day, replies counted, privacy, everyone together on the day, a fair
// price. Only what's built. On the home page and the event pages (not the
// memorial page, which keeps its own gentle words).

import { Icon, type IconName } from "@/components/icons";
import { SeeBeforeSend } from "@/components/site/see-before-send";
import { ShareStrip } from "@/components/site/share-strip";
import { pagePreview } from "@/lib/link-preview";
import { designSample } from "@/lib/site-samples";
import type { Lang } from "@/lib/i18n/locales";
import { sharedWords } from "@/lib/i18n/shared";

// The icons, in the order of the cards (lib/i18n/shared.ts, why.cards).
const ICONS: IconName[] = ["people", "globe", "envelope", "sparkle", "check", "shield", "images", "tag"];

// The sample behind "See it before you send". Its dates are fixed, to match the
// saved message picture.
const SAMPLE = { ...designSample("birthday-peonies")!, date: "2027-01-09", rsvpBy: "2026-12-26" };
const MESSAGE = pagePreview(SAMPLE, "page", SAMPLE.title, undefined, "2026-12-13");

export function WhySection({ tint = false, lang = "en" }: { tint?: boolean; lang?: Lang }) {
  const w = sharedWords(lang).why;
  return (
    <section id="why" className={`s-section${tint ? " s-tint" : ""}`}>
      <div className="s-wrap">
        <p className="s-kicker">{w.kicker}</p>
        <h2 className="s-h2">{w.h2}</h2>
        <p className="s-lead">{w.lead}</p>
        <ShareStrip lang={lang} />
        <div className="s-see">
          <div className="s-seewords">
            <span aria-hidden="true"><Icon name="eye" className="" /></span>
            <h3>{w.seeH}</h3>
            <p>{w.seeP}</p>
          </div>
          <SeeBeforeSend data={SAMPLE} title={MESSAGE.title} line={MESSAGE.description} now={Date.parse("2026-12-13")} lang={lang} />
        </div>
        <ul className="s-whygrid">
          {w.cards.map(({ title, line }, i) => (
            <li key={title}><span aria-hidden="true"><Icon name={ICONS[i]!} className="" /></span><b>{title}</b><span>{line}</span></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
