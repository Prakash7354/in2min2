"use client";

// The day page's four tabs: Welcome, Programme, Menu and Live (owner, 10 Dec
// 2026). One part shows at a time; Live is red. Used by the guest's page and
// by the builder's preview, so both look the same. A link ending #menu,
// #photos, #running-order or #where opens the right tab.

import { useEffect, useRef, useState, type ReactNode } from "react";

export type DayTab = { id: "welcome" | "programme" | "menu" | "live"; label: string; panel: ReactNode };

const HASH: Record<string, DayTab["id"]> = { welcome: "welcome", where: "welcome", "running-order": "programme", menu: "menu", photos: "live" };

// show: the builder's preview follows the part the host is building.
export function DayTabs({ tabs, links, show: wanted }: { tabs: DayTab[]; links: boolean; show?: DayTab["id"] }) {
  const [at, setAt] = useState<DayTab["id"]>(wanted ?? "welcome");
  // A part is drawn when first opened and then kept, so the photo wheel isn't
  // drawn while hidden, or started again each time.
  const [seen, setSeen] = useState<DayTab["id"][]>([wanted ?? "welcome"]);
  const top = useRef<HTMLDivElement>(null);
  const show = (id: DayTab["id"]) => { setAt(id); setSeen((x) => (x.includes(id) ? x : [...x, id])); };
  const [asked, setAsked] = useState(wanted);
  if (wanted !== asked) { setAsked(wanted); if (wanted) show(wanted); }

  useEffect(() => {
    if (!links) return;
    const read = () => {
      const id = HASH[window.location.hash.slice(1)];
      if (id && tabs.some((t) => t.id === id)) { setAt(id); setSeen((x) => (x.includes(id) ? x : [...x, id])); }
    };
    const first = window.setTimeout(read, 0);
    window.addEventListener("hashchange", read);
    return () => { window.clearTimeout(first); window.removeEventListener("hashchange", read); };
  }, [links]); // eslint-disable-line react-hooks/exhaustive-deps -- the tabs don't change while the page is open

  const current = tabs.some((t) => t.id === at) ? at : tabs[0].id;
  return (
    <>
      <div ref={top} />
      <div className="ev-dayTabs" role="tablist" aria-label="On the day">
        {tabs.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={current === t.id} data-live={t.id === "live" ? "" : undefined}
            onClick={() => {
              show(t.id);
              // Start the new part at its top, if the reader was further down.
              if ((top.current?.getBoundingClientRect().top ?? 0) < 0) top.current?.scrollIntoView();
            }}>
            {t.id === "live" && <span className="ev-liveDot" aria-hidden="true" />}
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <div key={t.id} role="tabpanel" aria-label={t.label} hidden={current !== t.id}>
          {seen.includes(t.id) || current === t.id ? t.panel : null}
        </div>
      ))}
    </>
  );
}
