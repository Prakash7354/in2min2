// The four price cards, on the home page and the prices page (one place, so they never differ; 9 Dec 2026).
// Numbers come from PLANS in lib/catalog.ts. While the festive launch lasts, Season shows its offer.

import { FESTIVE_UNTIL, PLANS, formatPence, type Plan } from "@/lib/catalog";
import { Icon } from "@/components/icons";
import type { Lang } from "@/lib/i18n/locales";
import { fill, sharedWords, type SharedWords } from "@/lib/i18n/shared";

// What each price card ticks (every one is built; the numbers are PLANS'). Words: lib/i18n/shared.ts, plans.
const DURATIONS: Record<string, keyof SharedWords["plans"]["durations"]> = { "14 days": "d14", "90 days": "d90", "6 months": "m6", "12 months": "m12" };

function planTicks(p: Plan, w: SharedWords["plans"]): string[] {
  const time = w.durations[DURATIONS[p.duration]!] ?? p.duration;
  const online = fill(p.fromPublish ? w.onlineFromPublish : w.onlineAfter, { time });
  const last = p.key === "keepsake" ? w.lastKeepsake : p.key === "popup" ? w.lastPopup : p.key === "season" ? w.lastSeason : w.lastOther;
  return [online, fill(w.people, { n: String(p.guestLimit) }), fill(w.photos, { n: String(p.photoLimit?.toLocaleString("en-GB")) }), fill(w.aiWrites, { n: String(p.aiWrites) }), last];
}

// In the order of planTicks: time online, people, photos, AI writes, the rest.
const TICKS = ["clock", "people", "images", "sparkle", "check"] as const;

export function PlanCards({ now, lang = "en" }: { now: number; lang?: Lang }) {
  const w = sharedWords(lang).plans;
  const family = PLANS.filter((p) => ["popup", "season", "half_year", "keepsake"].includes(p.key));
  return (
    <div className="s-plans">
      {family.map((p) => {
        const offer = p.key === "season" && now < FESTIVE_UNTIL; // the festive offer gives exactly Season's allowance
        return (
          <div key={p.key} className="s-plan" data-best={p.key === "season" ? "" : undefined}>
            {p.key === "season" && <span className="s-plan-best">{w.pick}</span>}
            <p className="s-plan-name">{p.name}</p>
            {offer ? (
              <>
                <p className="s-plan-price"><s>{formatPence(p.pricePence)}</s></p>
                <p className="s-plan-offer">{w.freeUntil}</p>
                <p className="s-plan-from">{fill(w.then, { price: formatPence(p.pricePence) })}</p>
              </>
            ) : (
              <>
                <p className="s-plan-price">{p.pricePence ? formatPence(p.pricePence) : "£0"}</p>
                <p className="s-plan-from">{p.pricePence ? w.fromFeb : w.always}</p>
              </>
            )}
            <ul className="s-plan-ticks">
              {planTicks(p, w).map((t, i) => <li key={t}><Icon name={TICKS[i]} className="s-i" />{t}</li>)}
            </ul>
            <p className="s-plan-for">{fill(w.bestFor, { who: w.best[p.key as keyof typeof w.best] ?? p.bestFor })}</p>
          </div>
        );
      })}
    </div>
  );
}
