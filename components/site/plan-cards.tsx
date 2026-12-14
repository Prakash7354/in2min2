// The four price cards, on the home page and the prices page (one place, so they never differ; 9 Dec 2026).
// Numbers come from PLANS in lib/catalog.ts. While the festive launch lasts, Season shows its offer.

import { FESTIVE_UNTIL, PLANS, formatPence, type Plan } from "@/lib/catalog";
import { Icon } from "@/components/icons";

// What each price card ticks (every one is built; the numbers are PLANS').
function planTicks(p: Plan): string[] {
  const online = p.fromPublish ? `${p.duration} online from publishing` : `Online until ${p.duration} after the event`;
  const last = p.key === "keepsake" ? "Full-quality download, no in2min2 badge"
    : p.key === "popup" ? "Every design, envelope and music" : p.key === "season" ? "Everything in Free" : "Everything in Season";
  return [online, `${p.guestLimit} people`, `${p.photoLimit?.toLocaleString("en-GB")} photos`, `${p.aiWrites} AI writes`, last];
}

// In the order of planTicks: time online, people, photos, AI writes, the rest.
const TICKS = ["clock", "people", "images", "sparkle", "check"] as const;

export function PlanCards({ now }: { now: number }) {
  const family = PLANS.filter((p) => ["popup", "season", "half_year", "keepsake"].includes(p.key));
  return (
    <div className="s-plans">
      {family.map((p) => {
        const offer = p.key === "season" && now < FESTIVE_UNTIL; // the festive offer gives exactly Season's allowance
        return (
          <div key={p.key} className="s-plan" data-best={p.key === "season" ? "" : undefined}>
            {p.key === "season" && <span className="s-plan-best">Our pick</span>}
            <p className="s-plan-name">{p.name}</p>
            {offer ? (
              <>
                <p className="s-plan-price"><s>{formatPence(p.pricePence)}</s></p>
                <p className="s-plan-offer">Free until 31 January</p>
                <p className="s-plan-from">then {formatPence(p.pricePence)}</p>
              </>
            ) : (
              <>
                <p className="s-plan-price">{p.pricePence ? formatPence(p.pricePence) : "£0"}</p>
                <p className="s-plan-from">{p.pricePence ? "from 1 February" : "always"}</p>
              </>
            )}
            <ul className="s-plan-ticks">
              {planTicks(p).map((t, i) => <li key={t}><Icon name={TICKS[i]} className="s-i" />{t}</li>)}
            </ul>
            <p className="s-plan-for">Best for: {p.bestFor}</p>
          </div>
        );
      })}
    </div>
  );
}
