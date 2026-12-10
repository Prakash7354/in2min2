// On the day, a bar that stays at the top of the guest page and jumps to
// Welcome, Programme, Menu and Photos (owner, 10 Dec 2026). Plain links on one
// page, so it works on slow phones. A part that isn't there has no button.

import type { EventViewData } from "@/lib/event-view";

export function DayBar({ d, photos }: { d: EventViewData; photos: boolean }) {
  const plan = d.toggles.schedule && d.functions.length > 0;
  const menu = plan && d.toggles.menu && d.functions.some((f) => f.meal && (f.menu ?? []).some((m) => m.dish.trim()));
  const parts = [
    ["welcome", "Welcome", true],
    ["running-order", "Programme", plan],
    ["menu", "Menu", menu],
    ["photos", "Photos", d.toggles.photo_wall && photos],
  ].filter((x) => x[2]) as [string, string, boolean][];
  if (parts.length < 2) return null;
  const p = d.palette;
  return (
    <nav aria-label="On the day" className="sticky top-0 z-30 mx-auto flex w-full max-w-2xl gap-1 px-2 py-2 shadow-md" style={{ background: p.main, color: p.onMain }}>
      {parts.map(([id, label]) => (
        <a key={id} href={`#${id}`} className="flex min-h-11 flex-1 items-center justify-center rounded-full text-[15px] font-bold" style={{ border: `1px solid color-mix(in srgb, ${p.onMain} 40%, transparent)` }}>
          {label}
        </a>
      ))}
    </nav>
  );
}
