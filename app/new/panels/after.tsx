"use client";

// The "After the day page" (owner, 10 Dec 2026, docs/mockups/after-builder-1.png):
// one screen with the four parts of the thank-you page, in the order guests see
// them. One opens at a time and the preview goes to it. The last part ends with
// sending the thank-you.

import { useEffect, useState, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons";
import { LANGUAGES, eventType, language } from "@/lib/catalog";
import { toViewData } from "@/lib/draft";
import { SIGN_LIMITS, SIGN_TOPS, SIGN_TOPS_MEMORIAL, signParts, type SignOff } from "@/lib/event-view";
import { useB2 } from "../context";
import { setAfterPart, setStage, useAfterPart, type AfterPart } from "../day-focus";
import { PanelShell } from "../panels";
import { StageShare } from "../share-stage";
import { Field, Note } from "../ui";
import { BestPhotos } from "./best";
import { CheersSection } from "./cheers";
import { previewAt } from "./preview";
import { WordBox } from "./words";

const PARTS: AfterPart[] = ["words", "photos", "sign", "comments"];
const NAMES: Record<AfterPart, string> = { words: "Thank-you message", photos: "Best 12 photos", comments: "Comments", sign: "Signature" };

export function AfterPanel() {
  const b = useB2();
  const { d, open } = b;
  const shown = useAfterPart();
  const [closed, setClosed] = useState(false);
  const at = closed ? null : shown;
  const go = (p: AfterPart) => { setAfterPart(p); setStage("after"); setClosed(false); };
  const see = () => { previewAt("after"); open("preview"); };
  const parts = signParts(toViewData(d));
  const onWall = b.photos.rows?.filter((p) => p.status === "shown").length ?? null;
  const status: Record<AfterPart, string> = {
    words: d.copy.post_event_thank_you.trim() ? "Written. Tap to change" : "Not written yet",
    photos: !d.toggles.photo_wall ? "Switched off" : onWall === null ? "Chosen for you" : `${onWall} on the wall`,
    comments: !d.toggles.photo_wall ? "Switched off" : "What guests write",
    sign: parts.from || "Add who it is from",
  };

  const part = (key: AfterPart, icon: IconName, children: ReactNode) => {
    const n = PARTS.indexOf(key);
    const isOpen = at === key;
    const next = PARTS[n + 1];
    return (
      <section className="b2-part" data-part={key} data-open={isOpen ? "" : undefined}>
        <button type="button" className="b2-parthead" aria-expanded={isOpen}
          onClick={(e) => {
            if (isOpen) { setClosed(true); return; }
            go(key);
            const head = e.currentTarget;
            window.setTimeout(() => head.scrollIntoView({ block: "start", behavior: "smooth" }), 30);
          }}>
          <span className="b2-partno" aria-hidden="true">{n + 1}</span>
          <span className="b2-grow"><strong>{NAMES[key]}</strong><small>{status[key]}</small></span>
          <Icon name={icon} className="size-6" />
          <span className="b2-partarrow" aria-hidden="true"><Icon name="next" className="size-5" /></span>
        </button>
        {isOpen && (
          <div className="b2-partbody">
            <p className="b2-here">You are on: <strong>After the day › {NAMES[key]}</strong></p>
            {children}
            <div className="b2-partfoot">
              <button type="button" className="b2-btn b2-secondary b2-seebtn" onClick={see}><Icon name="eye" className="" />See this page</button>
              {next && <button type="button" className="b2-btn b2-primary" onClick={(e) => {
                const section = e.currentTarget.closest(".b2-part")?.nextElementSibling;
                go(next);
                window.setTimeout(() => section?.scrollIntoView({ block: "start", behavior: "smooth" }), 30);
              }}>Next: {NAMES[next]}<Icon name="next" className="" /></button>}
            </div>
          </div>
        )}
      </section>
    );
  };

  return (
    <PanelShell peek icon="heart" tone="burgundy" title="After the day page" line="Four parts, top to bottom, as guests see them. Open one to build it.">
      {part("words", "pen", <Words />)}
      {part("photos", "images", <Photos />)}
      {part("sign", "people", <Sign />)}
      {part("comments", "message", <><Comments /><StageShare k="thanks" /></>)}
    </PanelShell>
  );
}

function Words() {
  const b = useB2();
  const { d, ai } = b;
  const second = language(d.languages[1]);
  const main = language(d.languages[0]) ?? LANGUAGES[0];
  return (
    <>
      <button type="button" className="b2-btn b2-secondary b2-block" disabled={!!ai.busy} onClick={() => void b.writeOne("post_event_thank_you", "again")}>
        <Icon name="sparkle" className="" />{ai.busy === "post_event_thank_you" ? "Writing…" : !b.session ? "Sign in to write with AI" : "Write the thank-you"}
      </button>
      {(second && !second.ready) || !main.ready ? <p className="b2-small b2-tip"><Icon name="globe" className="" />Beta language: please ask a native speaker to check it.</p> : null}
      <WordBox k="post_event_thank_you" d={d} second={second?.name} secondCode={second?.code} />
    </>
  );
}

function Photos() {
  const b = useB2();
  const { d, photos: state, open } = b;
  const { refresh } = state;
  useEffect(() => { refresh(); }, []); // eslint-disable-line react-hooks/exhaustive-deps -- once, on opening
  if (!d.toggles.photo_wall) {
    return (
      <button type="button" className="b2-note b2-notebtn" data-tone="warn" onClick={() => open("settings")}>
        <span>The photo wall is switched off. Turn it on in Settings.</span><Icon name="next" className="size-5" />
      </button>
    );
  }
  if (!d.eventId) return <Note>Once your page is published and guests add photos, the best 12 are chosen for you here.</Note>;
  if (!b.session) {
    return (
      <>
        <Note>Sign in to see your guests’ photos.</Note>
        <button type="button" className="b2-btn b2-secondary b2-block" onClick={() => b.askSignIn("Sign in to see your guests' photos.")}><Icon name="lock" className="" />Sign in</button>
      </>
    );
  }
  return (
    <BestPhotos shown={(state.rows ?? []).filter((p) => p.status === "shown")} eventId={d.eventId} state={state} say={b.say}
      ownName={d.scale === "community" ? (d.organiserName.trim() || "The organisers") : eventType(d.eventType)?.sensitive ? "The family" : "The hosts"} />
  );
}

function Comments() {
  const b = useB2();
  const { d } = b;
  if (!d.toggles.photo_wall) return <Note>Comments come with the photo wall, which is switched off in Settings.</Note>;
  if (!d.eventId || !b.session) return <Note>Guests write here on your page. Once it is published and you are signed in, you can check, show or hide what they write.</Note>;
  return <CheersSection eventId={d.eventId} checkByDefault={d.scale === "community" || !!eventType(d.eventType)?.sensitive} />;
}

function Sign() {
  const { d, update } = useB2();
  const view = toViewData(d);
  const parts = signParts(view);
  const auto = signParts({ ...view, sign: undefined });
  const set = (patch: SignOff) => update((x) => ({ ...x, sign: { ...x.sign, ...patch } }));
  const tops = view.sensitive ? SIGN_TOPS_MEMORIAL : SIGN_TOPS;
  return (
    <>
      <div className="b2-field">
        <span className="b2-label">Top line</span>
        <div className="b2-chips" role="radiogroup" aria-label="Top line">
          {tops.map((t) => (
            <button key={t} type="button" role="radio" aria-checked={parts.top === t} className="b2-chip b2-chip-sm" onClick={() => set({ top: t })}>{t}</button>
          ))}
        </div>
      </div>
      <Field label="From">
        <input className="b2-input b2-input-sm" value={d.sign?.from ?? auto.from} maxLength={SIGN_LIMITS.from} placeholder="e.g. Hana & Daniel" onChange={(e) => set({ from: e.target.value })} />
      </Field>
      <Field label="Family, one line each">
        <textarea className="b2-input b2-textarea" rows={3} value={d.sign?.family ?? auto.family.join("\n")} maxLength={SIGN_LIMITS.family} placeholder="e.g. Parents: Anna & Marek" onChange={(e) => set({ family: e.target.value })} />
      </Field>
      <Field label="Hosted by (optional)">
        <input className="b2-input b2-input-sm" value={d.sign?.host ?? auto.host?.name ?? ""} maxLength={SIGN_LIMITS.host} placeholder="e.g. The Santos family" onChange={(e) => set({ host: e.target.value })} />
      </Field>
      <p className="b2-small b2-tip"><Icon name="people" className="" />Filled in from People. A change here changes the thank-you page only.</p>
      {!!d.sign && <button type="button" className="b2-btn b2-quiet" style={{ justifySelf: "start" }} onClick={() => update((x) => ({ ...x, sign: undefined }))}><Icon name="people" className="" />Fill from People again</button>}
    </>
  );
}
