"use client";

// The Welcome tab of the day page (owner, 10 Dec 2026): its own heading, words,
// photos and note, apart from the invitation. Anything left empty shows a
// ready-made line, or the invitation's photos.

import { useState } from "react";
import { Icon } from "@/components/icons";
import { ADJUSTMENTS, type Adjustment } from "@/lib/ai/copy";
import { language } from "@/lib/catalog";
import { DAY_LIMITS, DAY_PHOTOS_MAX, DAY_WORDS, DAY_WORDS_MEMORIAL, dayPhotos, type DayWelcome } from "@/lib/event-view";
import { EVENT_TYPES } from "@/lib/catalog";
import { resizePhoto } from "@/lib/image";
import { useB2 } from "../context";
import { Field, Note } from "../ui";

export function Welcome() {
  const { d, update, open, ai, writeDay } = useB2();
  const writing = ai.busy === "day_welcome";
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const day: DayWelcome = d.day ?? {};
  const set = (patch: Partial<DayWelcome>) => update((x) => ({ ...x, day: { ...x.day, ...patch } }));
  const memorial = EVENT_TYPES.find((t) => t.key === d.eventType)?.sensitive ?? false;
  const own = day.photos ?? [];
  const shown = own.length ? own : dayPhotos(d);
  const second = d.languages.length > 1 ? language(d.languages[1]) : undefined;
  const inviteNote = d.copy.guest_note_box.trim();

  async function add(files: FileList | null) {
    const list = Array.from(files ?? []).slice(0, DAY_PHOTOS_MAX - own.length);
    if (!list.length) return;
    setBusy(true); setProblem(null);
    const urls: string[] = [];
    for (const f of list) {
      try { urls.push((await resizePhoto(f, 1080, 0.75)).url); } catch { setProblem("One photo couldn't be used. Try another."); }
    }
    update((x) => ({ ...x, day: { ...x.day, photos: [...(x.day?.photos ?? []), ...urls].slice(0, DAY_PHOTOS_MAX) } }));
    setBusy(false);
  }
  const makeMain = (i: number) => set({ photos: [own[i], ...own.filter((_, j) => j !== i)] });

  return (
    <>
      <Field label="Heading" aside={`${(day.heading ?? "").length}/${DAY_LIMITS.heading}`}>
        <input className="b2-input" value={day.heading ?? ""} maxLength={DAY_LIMITS.heading} onChange={(e) => set({ heading: e.target.value })}
          placeholder={memorial ? "Thank you for joining us" : `Welcome to ${d.title.trim() || "our day"}`} />
      </Field>
      <Field label="Your welcome words" aside={`${(day.words ?? "").length}/${DAY_LIMITS.words}`}>
        <textarea className="b2-input" rows={4} readOnly={writing} aria-busy={writing} value={day.words ?? ""} maxLength={DAY_LIMITS.words} onChange={(e) => set({ words: e.target.value })}
          placeholder={memorial ? DAY_WORDS_MEMORIAL : DAY_WORDS[0][1]} />
      </Field>
      <div className="b2-chips b2-chips-scroll" role="group" aria-label="Write the welcome words with the AI">
        {(["again", "warmer", "formal", "fun", "shorter"] as Adjustment[]).filter((a) => !(memorial && a === "fun")).map((a) => (
          <button key={a} type="button" className="b2-chip b2-chip-sm b2-chip-ai" disabled={!!ai.busy} onClick={() => void writeDay(a)}>
            {a === "again" ? <><Icon name="sparkle" className="" />{writing ? "Writing…" : "Write with AI"}</> : ADJUSTMENTS[a].label}
          </button>
        ))}
      </div>
      {!writing && ai.error && ai.at === "day_welcome" && <Note tone="warn">{ai.error}</Note>}
      {!memorial && (
        <div className="b2-chips" role="group" aria-label="Ready-made words">
          <span className="b2-small">Ready-made:</span>
          {DAY_WORDS.map(([name, text]) => (
            <button key={name} type="button" className="b2-chip b2-chip-sm" aria-pressed={day.words === text} onClick={() => set({ words: text })}>{name}</button>
          ))}
        </div>
      )}
      {second && (
        <Field label={`Welcome words in ${second.name}`} aside="Optional">
          <textarea className="b2-input" rows={4} lang={second.code} value={day.second ?? ""} maxLength={DAY_LIMITS.words} onChange={(e) => set({ second: e.target.value })} />
        </Field>
      )}

      <div className="b2-subcard">
        <p><strong>Photos</strong></p>
        <p className="b2-small">{own.length ? "Photos for this page only. The first is the big one; tap another to make it first."
          : shown.length ? "Using your invitation’s photos. Add your own to make this page different."
          : "One big photo, and up to four of family or the venue."}</p>
        {shown.length > 0 && (
          <div className="b2-thumbs">
            {shown.map((src, i) => (
              <span key={`${i}-${src.slice(-24)}`} className="b2-daypic" data-main={i === 0 ? "" : undefined} data-borrowed={own.length ? undefined : ""}>
                <button type="button" disabled={!own.length || i === 0} onClick={() => makeMain(i)} aria-label={i === 0 ? "Main photo" : `Make photo ${i + 1} the main one`}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- the host's own photos */}
                  <img src={src} alt="" />
                </button>
                {own.length > 0 && (
                  <button type="button" className="b2-daypic-x" aria-label={`Remove photo ${i + 1}`} onClick={() => set({ photos: own.filter((_, j) => j !== i) })}><Icon name="close" className="" /></button>
                )}
              </span>
            ))}
          </div>
        )}
        {own.length < DAY_PHOTOS_MAX && (
          <label className="b2-btn b2-secondary" style={{ cursor: "pointer" }}>
            <Icon name="image" className="" />{busy ? "Adding…" : own.length ? "Add more photos" : "Add photos for this page"}
            <input type="file" accept="image/*" multiple hidden disabled={busy} onChange={(e) => { void add(e.target.files); e.target.value = ""; }} />
          </label>
        )}
        {problem && <Note tone="warn">{problem}</Note>}
      </div>

      <Field label="A note for the day" aside={`${(day.note ?? "").length}/${DAY_LIMITS.note}`}>
        <textarea className="b2-input" rows={2} value={day.note ?? ""} maxLength={DAY_LIMITS.note} onChange={(e) => set({ note: e.target.value })}
          placeholder="e.g. Please move your car to the back car park by 6pm." />
      </Field>
      {inviteNote && !day.note && (
        <button type="button" className="b2-morebtn" onClick={() => set({ note: inviteNote.slice(0, DAY_LIMITS.note) })}>Use the invitation’s note</button>
      )}
      <button type="button" className="b2-morebtn" onClick={() => open("details")}>Change the date or place</button>
    </>
  );
}
