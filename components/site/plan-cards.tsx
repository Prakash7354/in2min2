// The four price cards, on the home page and the prices page (one place, so they never differ; 9 Dec 2026).
// Numbers come from PLANS in lib/catalog.ts. While the festive launch lasts, Season shows its offer.

import { FESTIVE_UNTIL, PLANS, formatPence, type Plan } from "@/lib/catalog";
import { Icon } from "@/components/icons";
import type { Lang } from "@/lib/i18n/locales";

// What each price card ticks (every one is built; the numbers are PLANS').
function planTicks(p: Plan): string[] {
  const online = p.fromPublish ? `${p.duration} online from publishing` : `Online until ${p.duration} after the event`;
  const last = p.key === "keepsake" ? "Full-quality download, no in2min2 badge"
    : p.key === "popup" ? "Every design, envelope and music" : p.key === "season" ? "Everything in Free" : "Everything in Season";
  return [online, `${p.guestLimit} people`, `${p.photoLimit?.toLocaleString("en-GB")} photos`, `${p.aiWrites} AI writes`, last];
}

// The same in Nepali (AI first draft, 15 Dec 2026). Plan names stay English, like the app.
const DUR_NE: Record<string, string> = { "14 days": "14 दिन", "90 days": "90 दिन", "6 months": "6 महिना", "12 months": "12 महिना" };
const BEST_NE: Record<string, string> = { popup: "साना पार्टी", season: "वार्षिकोत्सव, पुनर्मिलन", half_year: "धेरै अगाडिदेखि तयारी गरिएका विवाह", keepsake: "सम्झनामा राख्ने विवाह र विशेष अवसर" };
function planTicksNe(p: Plan): string[] {
  const d = DUR_NE[p.duration] ?? p.duration;
  const online = p.fromPublish ? `Publish गरेदेखि ${d} अनलाइन` : `कार्यक्रमको ${d} पछिसम्म अनलाइन`;
  const last = p.key === "keepsake" ? "पूरा गुणस्तरमा डाउनलोड, in2min2 ब्याज बिना"
    : p.key === "popup" ? "हरेक डिजाइन, खाम र सङ्गीत" : p.key === "season" ? "Free मा भएका सबै" : "Season मा भएका सबै";
  return [online, `${p.guestLimit} जना`, `${p.photoLimit?.toLocaleString("en-GB")} फोटो`, `${p.aiWrites} पटक AI लेखन`, last];
}

// In the order of planTicks: time online, people, photos, AI writes, the rest.
const TICKS = ["clock", "people", "images", "sparkle", "check"] as const;

export function PlanCards({ now, lang = "en" }: { now: number; lang?: Lang }) {
  const ne = lang === "ne";
  const family = PLANS.filter((p) => ["popup", "season", "half_year", "keepsake"].includes(p.key));
  return (
    <div className="s-plans">
      {family.map((p) => {
        const offer = p.key === "season" && now < FESTIVE_UNTIL; // the festive offer gives exactly Season's allowance
        return (
          <div key={p.key} className="s-plan" data-best={p.key === "season" ? "" : undefined}>
            {p.key === "season" && <span className="s-plan-best">{ne ? "हाम्रो छनोट" : "Our pick"}</span>}
            <p className="s-plan-name">{p.name}</p>
            {offer ? (
              <>
                <p className="s-plan-price"><s>{formatPence(p.pricePence)}</s></p>
                <p className="s-plan-offer">{ne ? "31 जनवरीसम्म निःशुल्क" : "Free until 31 January"}</p>
                <p className="s-plan-from">{ne ? `त्यसपछि ${formatPence(p.pricePence)}` : `then ${formatPence(p.pricePence)}`}</p>
              </>
            ) : (
              <>
                <p className="s-plan-price">{p.pricePence ? formatPence(p.pricePence) : "£0"}</p>
                <p className="s-plan-from">{ne ? (p.pricePence ? "1 फेब्रुअरीदेखि" : "सधैँ") : (p.pricePence ? "from 1 February" : "always")}</p>
              </>
            )}
            <ul className="s-plan-ticks">
              {(ne ? planTicksNe(p) : planTicks(p)).map((t, i) => <li key={t}><Icon name={TICKS[i]} className="s-i" />{t}</li>)}
            </ul>
            <p className="s-plan-for">{ne ? `उपयुक्त: ${BEST_NE[p.key] ?? p.bestFor}` : `Best for: ${p.bestFor}`}</p>
          </div>
        );
      })}
    </div>
  );
}
