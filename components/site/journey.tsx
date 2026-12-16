// "More than an invitation card" on the home page (owner, 16 Dec 2026; plan
// docs/PLAN-messaging.md): before, on the day, after; the guest list writing
// itself; a card on its own against in2min2. Words in lib/i18n/journey.json.
// A language shows the section only once its words are there (from Gemini).

import AppLink from "@/components/site/app-link";
import { Icon, type IconName } from "@/components/icons";
import { JourneyList } from "@/components/site/journey-list";
import WORDS from "@/lib/i18n/journey.json";
import type { Lang } from "@/lib/i18n/locales";

export const hasJourney = (lang: Lang) => lang in WORDS;

const STAGES: { key: string; icon: IconName; lines: IconName[] }[] = [
  { key: "before", icon: "envelope", lines: ["peopleplus", "sparkle", "check", "bell"] },
  { key: "day", icon: "calendar", lines: ["pin", "megaphone", "tv", "printer"] },
  { key: "after", icon: "heart", lines: ["images", "message", "gift"] },
];
const ROW_ICONS: IconName[] = ["people", "bowl", "bell", "pin", "camera"];

export function Journey({ lang }: { lang: Lang }) {
  const w = (WORDS as Record<string, Record<string, string>>)[lang];
  if (!w) return null;
  return (
    <section id="how" className="s-section">
      <div className="s-wrap">
        <h2 className="s-h2 s-center-text">{w.title}</h2>
        <p className="s-lead s-center-text">{w.lead}</p>

        <div className="s-jgrid">
          {STAGES.map((s) => (
            <article key={s.key} className={`s-jcard s-j-${s.key}`}>
              <span className="s-jicon"><Icon name={s.icon} /></span>
              <p className="s-jkicker">{w[`${s.key}.kicker`]}</p>
              <h3>{w[`${s.key}.title`]}</h3>
              <p>{w[`${s.key}.lead`]}</p>
              <ul>{s.lines.map((icon, i) => <li key={icon}><Icon name={icon} className="s-i" />{w[`${s.key}.${i + 1}`]}</li>)}</ul>
            </article>
          ))}
        </div>

        <div className="s-jdemo">
          <div>
            <span className="s-jicon"><Icon name="peopleplus" /></span>
            <h3>{w["list.title"]}</h3>
            <p>{w["list.lead"]}</p>
            <AppLink href="/new?do=list" className="s-btn s-btn-go"><Icon name="peopleplus" className="s-i" />{w["list.button"]}</AppLink>
            <p className="s-small">{w["list.free"]}</p>
          </div>
          <JourneyList />
        </div>

        <h2 className="s-h2 s-center-text s-jcmph">{w["cmp.title"]}</h2>
        <p className="s-lead s-center-text">{w["cmp.lead"]}</p>
        <ul className="s-jcmp">
          {ROW_ICONS.map((icon, i) => (
            <li key={icon}>
              <h3><Icon name={icon} className="s-i" />{w[`cmp.${i + 1}.q`]}</h3>
              <p className="s-jno"><Icon name="close" className="s-i" /><span className="sr-only">{w["cmp.alone"]}: </span>{w[`cmp.${i + 1}.no`]}</p>
              <p className="s-jyes"><Icon name="check" className="s-i" /><span className="sr-only">in2min2: </span>{w[`cmp.${i + 1}.yes`]}</p>
            </li>
          ))}
        </ul>
        <p className="s-jtrust"><Icon name="shield" className="s-i" />{w.trust}</p>
      </div>
    </section>
  );
}
