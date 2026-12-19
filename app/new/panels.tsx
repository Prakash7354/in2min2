"use client";

// Each Home tile opens one panel: a full screen with Back at the top, a big
// heading, the choices, and one button at the bottom. Every change is saved
// as it's made. "Save" stays where you are and says "Saved" (owner, 10 Dec
// 2026: it never moves you); the arrow at the top goes back. "Done" closes a
// screen that is only for reading.

import { Icon } from "@/components/icons";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { IconName } from "@/components/icons";
import { useB2 } from "./context";
import { useStage, setEditPart, type EditPart } from "./day-focus";
import type { Panel } from "./nav";
import { AfterPanel } from "./panels/after";
import { AnnouncePanel } from "./panels/announce";
import { DetailsPanel } from "./panels/details";
import { GuestsPanel } from "./panels/guests";
import { ListPanel } from "./panels/list";
import { LookPanel } from "./panels/look";
import { PeoplePanel } from "./panels/people";
import { PhotosPanel } from "./panels/photos";
import { PlanPanel } from "./panels/plan";
import { PreviewPanel } from "./panels/preview";
import { PublishPanel } from "./panels/publish";
import { RepliesPanel } from "./panels/replies";
import { SendPanel } from "./panels/send";
import { SettingsPanel } from "./panels/settings";
import { WordsPanel } from "./panels/words";
import { Peek } from "./peek";
import { BottomBar, PANEL_TONE, PanelHead, TONE_GROUP, toneStyle, type Tone } from "./ui";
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
    case "after": return <AfterPanel />;
    case "list": return <ListPanel />;
    case "send": return <SendPanel />;
  }
}

// The short name at the top of each screen, between Home and Preview.
const SHORT: Record<Panel, string> = {
  words: "Title & message", details: "When and where", people: "People", plan: "On the day", look: "Look", settings: "Settings",
  publish: "Publish", preview: "Preview", replies: "Replies", photos: "Photos", announce: "Announce",
  guests: "Invited", after: "After", list: "Guest list", send: "Send",
};
// Nothing to preview from these: they aren't about what the page looks like.
const NO_PREVIEW: Panel[] = ["preview", "replies", "list"];

// Home and Preview in words, not only an arrow (18 Dec 2026).
function PanelTop({ title }: { title?: string }) {
  const b = useB2();
  const panel = b.nav.panel;
  const home = b.nav.screen === "home";   // during the first questions there is no Home yet
  const toHome = home && panel !== "send";   // sending is a step inside Who's invited: back to the list
  return (
    <header className="b2-top b2-top-panel">
      <button type="button" className="b2-topbtn" onClick={() => (!toHome || b.nav.direct ? void b.back() : b.go({ screen: "home", panel: null, sheet: null }))}>
        <Icon name={toHome ? "home" : "back"} className="" />{toHome ? "Home" : "Back"}
      </button>
      <p className="b2-toptitle">{title ?? (panel ? SHORT[panel] : "")}</p>
      {panel && !NO_PREVIEW.includes(panel)
        ? <button type="button" className="b2-topbtn" onClick={() => b.openSheet("preview")}><Icon name="eye" className="" />Preview</button>
        : <span />}
    </header>
  );
}

// Screens whose changes are kept in the draft until the page is published.
const IN_DRAFT: Panel[] = ["words", "details", "people", "plan", "look", "settings", "guests", "after"];

// Which box the host is in (`data-edit`), so the preview can go there.
function noteEdit(e: { target: EventTarget }) {
  const part = (e.target as Element).closest?.("[data-edit]")?.getAttribute("data-edit");
  if (part) setEditPart(part as EditPart);
}

// `peek`: the live little card beside Save, for panels that change what guests see.
export function PanelShell({ icon, title, line, children, footer, wide, peek, tone: toneAsked, bare, topTitle }: {
  topTitle?: string;   // instead of the screen's short name, e.g. "4 of 8"
  icon: IconName; title: string; line?: ReactNode; children: ReactNode; footer?: ReactNode; wide?: boolean; peek?: boolean; tone?: Tone; bare?: boolean;   // bare: no coloured band (the top bar names it)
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
      <PanelTop title={topTitle} />
      <main className="b2-screen" onFocusCapture={noteEdit} onClickCapture={noteEdit} data-save={panel && (IN_DRAFT.includes(panel) || panel === "photos") ? "" : undefined} data-wide={wide ? "" : undefined} data-tone={tone} style={tone ? toneStyle(tone) : undefined}>
        {!bare && <PanelHead icon={icon} title={title} line={line} group={tone ? TONE_GROUP[tone] : undefined} />}
        {children}
      </main>
      <BottomBar aside={peek ? <Peek /> : undefined}>
        {footer ?? (panel && IN_DRAFT.includes(panel) ? <SaveBar />
          : panel === "photos" ? <SaveBar saved />
          : <button type="button" className="b2-btn b2-primary b2-block" onClick={() => void b.back()}><Icon name="check" className="" />Done</button>)}
      </BottomBar>
    </>
  );
}

// Under every editing screen: changes are kept on this phone as they're typed,
// but guests (and printing) only get them once the page is updated. `saved`:
// the screen's changes go live by themselves (photos), so there's no updating.
function SaveBar({ saved = false }: { saved?: boolean }) {
  const b = useB2();
  const stage = useStage();
  const published = !!b.d.eventId;
  const stale = !saved && published && unpublishedChanges(b.d);
  // The button answers for a moment ("Saved ✓"), then goes back to its name.
  const [said, setSaid] = useState<"Saved" | "Updated" | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  function answer(word: "Saved" | "Updated") {
    setSaid(word);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setSaid(null), 2500);
  }
  // Sent here from Check and publish to fill something in: save and go back there.
  const fixing = !!b.nav.fix && !stale;
  // Before publishing, the screens on the way to the invitation lead on to the next one.
  const wordsDone = !!b.d.wordsSeen || b.d.wordsBy === "host";
  const last = wordsDone ? { panel: "publish" as const, name: "Publish" } : { panel: "words" as const, name: "Title & message" };
  const panel = b.nav.panel;
  const next = published || saved || fixing || b.nav.screen !== "home" ? null
    : panel === "people" ? { panel: "look" as const, name: "Look" }
    : panel === "words" ? (stage === "after" ? null : { panel: "publish" as const, name: "Publish" })
    : panel === "look" || panel === "details" || panel === "guests" ? last
    : null;
  // Once an update has gone through, offer the way back.
  const [updated, setUpdated] = useState(false);
  async function press() {
    if (fixing) { b.say("Saved."); void b.back(); return; }
    if (next) { b.say("Saved."); b.open(next.panel); return; }
    if (!stale) { answer("Saved"); return; }
    // Something missing: it's still saved here. Say what, and leave them where
    // they are; "Add it now" underneath is theirs to tap.
    if (missing.length) { b.say(`Saved on this phone. To update your page, add ${missing[0].text.toLowerCase()}.`); return; }
    if (!b.d.checked) { b.say("Saved on this phone. To update your page, turn on “I've checked it” under Check and publish."); return; }
    await b.publish();
    answer("Updated");
    setUpdated(true);
  }
  const missing = stale ? missingForPublish(b.d) : [];
  // "Updated" only if it really went: after a failure or a sign-in, the page is still stale.
  const done = said && !stale && !b.pub.error ? `${said} ✓` : null;
  return (
    <div className="b2-savebar">
      <p role="status"><Icon name={!saved && (stale || !published) ? "info" : "check"} className="" />{saved ? "Photos and their rules save as you change them."
        : !published ? "Saved on this phone. Guests see it once you publish."
        : missing.length ? <>Saved here. Your page needs {missing[0].text.toLowerCase()} first. <button type="button" className="b2-link" onClick={() => b.goToMissing(missing[0].step, missing[0].words)}><Icon name="plus" className="" />Add it now</button></>
        : stale ? "Not on your page yet: guests and printing show the old one." : updated && !b.pub.error ? "Updated ✓ Guests can see it now." : "Saved. This is on your page now."}</p>
      <button type="button" className="b2-btn b2-primary b2-block" disabled={b.pub.busy} onClick={() => void press()}><Icon name="check" className="" />
        {b.pub.busy ? "Saving…" : done ?? (stale ? "Save and update my page" : fixing ? "Save and continue" : next ? `Save and next: ${next.name}` : "Save")}
      </button>
      {updated && !stale && !b.pub.error && b.nav.screen === "home" && (
        <button type="button" className="b2-btn b2-secondary b2-block" onClick={() => (b.nav.direct ? void b.back() : b.go({ screen: "home", panel: null, sheet: null }))}>
          <Icon name="home" className="" />Back to Home
        </button>
      )}
      {b.pub.error && !saved && <p role="alert">{b.pub.error}</p>}
    </div>
  );
}
