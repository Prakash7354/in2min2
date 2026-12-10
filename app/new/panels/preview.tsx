"use client";

// See it as guests will: the real event page (the same code the public page
// uses), at each stage: the invitation, the page, on the day, and after.

import EventView from "@/components/event/event-view";
import { toViewData } from "@/lib/draft";
import { useB2 } from "../context";
import { setStage, useDayPart, useStage, type Stage } from "../day-focus";
import { StageBar } from "../stage-bar";
import { useWallPreview } from "../wall-preview";
import { PanelShell } from "../panels";

// Which stage to open on, when a button asks for one (Share › "Preview the
// thank-you page"); otherwise the stage being built.
export function previewAt(v: Stage) { setStage(v); }

export function PreviewPanel() {
  const { d, now } = useB2();
  const part = useDayPart();
  const stage = useStage();
  const wall = useWallPreview();
  return (
    <PanelShell icon="eye" title="As guests see it" line="Exactly what guests get, at each stage.">
      <div className="b2-tabs">
        <StageBar />
      </div>
      <div className="b2-previewframe">
        <EventView data={toViewData(d)} view={stage} dayTab={part} now={now} wall={wall} builder />
      </div>
    </PanelShell>
  );
}
