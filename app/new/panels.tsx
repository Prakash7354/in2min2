"use client";

// Each Home tile opens one panel: a full screen with Back at the top, a big
// heading, the choices, and one button at the bottom. Every change is saved
// as it's made, so "Save" just goes back.

import { useEffect, type ReactNode } from "react";
import type { IconName } from "@/components/icons";
import { useB2 } from "./context";
import type { Panel } from "./nav";
import { AnnouncePanel } from "./panels/announce";
import { DetailsPanel } from "./panels/details";
import { GuestsPanel } from "./panels/guests";
import { LookPanel } from "./panels/look";
import { PeoplePanel } from "./panels/people";
import { PhotosPanel } from "./panels/photos";
import { PlanPanel } from "./panels/plan";
import { PreviewPanel } from "./panels/preview";
import { PublishPanel } from "./panels/publish";
import { RepliesPanel } from "./panels/replies";
import { SettingsPanel } from "./panels/settings";
import { WordsPanel } from "./panels/words";
import { Peek } from "./peek";
import { BottomBar, PANEL_TONE, PanelHead, TONE_GROUP, toneStyle, TopBar, type Tone } from "./ui";
import { missingForPublish, unpublishedChanges } from "@/lib/draft";

export function PanelView({ panel }: { panel: Panel }) {
  switch (panel) {
    case "words": return <WordsPanel />;
    case "details": return <DetailsPanel />;
    case "people": return <PeoplePanel />;
    case "plan": return <PlanPanel />;
    case "look": return <LookPanel />;
    case "settings": return <SettingsPanel />;
    case "publish": return <PublishPanel />;
    case "preview": return <PreviewPanel />;
    case "replies": return <RepliesPanel />;
    case "photos": return <PhotosPanel />;
    case "announce": return <AnnouncePanel />;
    case "guests": return <GuestsPanel />;
  }
}

// Screens whose changes are kept in the draft until the page is published.
const IN_DRAFT: Panel[] = ["words", "details", "people", "plan", "look", "settings", "guests"];

// `peek`: the live little card beside Save, for panels that change what guests see.
export function PanelShell({ icon, title, line, children, footer, wide, peek, tone: toneAsked }: {
  icon: IconName; title: string; line?: ReactNode; children: ReactNode; footer?: ReactNode; wide?: boolean; peek?: boolean; tone?: Tone;
}) {
  const b = useB2();
  const panel = b.nav.panel;
  const tone = toneAsked ?? (panel ? PANEL_TONE[panel] : undefined);   // the area's colour, group name and band
  // Opened to fix something missing: bring the first red box into view.
  useEffect(() => {
    if (!b.flagMissing) return;
    const t = window.setTimeout(() => {
      const el = document.querySelector<HTMLElement>("[data-missing]");
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) el.focus({ preventScroll: true });
    }, 450);
    return () => window.clearTimeout(t);
  }, [b.flagMissing]);
  return (
    <>
      <TopBar title={b.d.title || undefined} onBack={() => void b.back()} right={<span />} />
      <main className="b2-screen" data-save={panel && IN_DRAFT.includes(panel) ? "" : undefined} data-wide={wide ? "" : undefined} data-tone={tone} style={tone ? toneStyle(tone) : undefined}>
        <PanelHead icon={icon} title={title} line={line} group={tone ? TONE_GROUP[tone] : undefined} />
        {children}
      </main>
      <BottomBar aside={peek ? <Peek /> : undefined}>
        {footer ?? (panel && IN_DRAFT.includes(panel) ? <SaveBar />
          // "Save" where something was chosen or typed (owner, 10 Dec 2026); "Done" where there was only reading.
          : <button type="button" className="b2-btn b2-primary b2-block" onClick={() => void b.back()}>{panel === "photos" ? "Save" : "Done"}</button>)}
      </BottomBar>
    </>
  );
}

// Under every editing screen: changes are kept on this phone as they're typed,
// but guests (and printing) only get them once the page is updated.
function SaveBar() {
  const b = useB2();
  const changed = unpublishedChanges(b.d);
  const published = !!b.d.eventId;
  const save = (kind: string) => <button type="button" className={`b2-btn ${kind} b2-block`} onClick={() => void b.back()}>Save</button>;
  return (
    <div className="b2-savebar">
      <p role="status">{!published ? "Saved on this phone. Guests see it once you publish."
        : changed ? "Saved here. Guests and printing still show your old page." : "Saved. This is on your page now."}</p>
      {published && changed ? (
        <div className="b2-saverow">
          {save("b2-secondary")}
          <button type="button" className="b2-btn b2-primary b2-block" disabled={b.pub.busy}
            onClick={() => (missingForPublish(b.d).length || !b.d.checked ? b.open("publish") : void b.publish())}>
            {b.pub.busy ? "Updating…" : "Update my page"}
          </button>
        </div>
      ) : save("b2-primary")}
      {b.pub.error && <p role="alert">{b.pub.error}</p>}
    </div>
  );
}
