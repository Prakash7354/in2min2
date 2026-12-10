"use client";

// On a laptop or big screen (1100px and wider): the event as guests see it,
// beside the builder, changing as the host types (owner's list, 19 Nov 2026:
// "a wider layout for laptops"). Phones keep the little card by the buttons.

import { useEffect, useRef, useState } from "react";
import EventView from "@/components/event/event-view";
import { toViewData } from "@/lib/draft";
import { previewDraft } from "./kinds";
import type { EventStageView } from "@/lib/event-view";
import { useB2 } from "./context";
import { DAY_PART_NAMES, useDayPart } from "./day-focus";
import { Chips } from "./ui";

const VIEWS: { key: EventStageView; label: string }[] = [{ key: "page", label: "What guests see" }, { key: "card", label: "Card only" }, { key: "live", label: "On the day" }, { key: "after", label: "After" }];

export function SidePreview() {
  const { d, now, nav } = useB2();
  const [view, setView] = useState<EventStageView>("page");
  // While building the day page, the preview shows the part that's open.
  const part = useDayPart();
  const onDay = nav.panel === "plan";
  const phone = useRef<HTMLDivElement>(null);
  useEffect(() => { if (onDay) phone.current?.scrollTo({ top: 0 }); }, [onDay, part]);
  return (
    <aside className="b2-side" aria-label="Live preview">
      <div className="b2-sidehead">
        <p className="b2-kicker">Live preview</p>
        {onDay ? <p className="b2-here">Showing: <strong>On the day › {DAY_PART_NAMES[part]}</strong></p> : (
          <div className="b2-sideviews">
            <Chips label="Which part" small value={view} options={VIEWS} onChange={(v) => v && setView(v)} />
          </div>
        )}
      </div>
      <div className="b2-sidephone" ref={phone}>
        <EventView data={toViewData(previewDraft(d))} view={onDay ? "live" : view} dayTab={onDay ? part : undefined} now={now} builder />
      </div>
    </aside>
  );
}
