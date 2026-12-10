"use client";

// On a laptop or big screen (1100px and wider): the event as guests see it,
// beside the builder, changing as the host types (owner's list, 19 Nov 2026:
// "a wider layout for laptops"). Phones keep the little card by the buttons.
// It follows the stage being built (day-focus.ts).

import { useEffect, useRef } from "react";
import EventView from "@/components/event/event-view";
import { toViewData } from "@/lib/draft";
import { previewDraft } from "./kinds";
import { useB2 } from "./context";
import { useDayPart, useStage } from "./day-focus";
import { StageBar } from "./stage-bar";
import { useWallPreview } from "./wall-preview";

export function SidePreview() {
  const { d, now } = useB2();
  const stage = useStage();
  const part = useDayPart();
  const wall = useWallPreview();
  const phone = useRef<HTMLDivElement>(null);
  useEffect(() => { phone.current?.scrollTo({ top: 0 }); }, [stage, part]);
  return (
    <aside className="b2-side" aria-label="Live preview: what guests see">
      <StageBar />
      <div className="b2-sidephone" ref={phone}>
        <EventView data={toViewData(previewDraft(d))} view={stage} dayTab={part} now={now} wall={wall} builder />
      </div>
    </aside>
  );
}
