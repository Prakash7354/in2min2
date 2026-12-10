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

  // What you see is what you edit: changing a borrowed photo starts this page's own list.
  const [picked, setPicked] = useState<number | null>(null);
  const keep = (photos: string[]) => { setPicked(null); set({ photos }); };

  async function replace(i: number, file: File | undefined) {
    if (!file) return;
    setBusy(true); setProblem(null);
    try {
      const url = (await resizePhoto(file, 1080, 0.75)).url;
      keep(shown.map((x, j) => (j === i ? url : x)));
    } catch { setProblem("That photo couldn't be used. Try another."); }
    setBusy(false);
  }

  async function add(files: FileList | null) {
    const list = Array.from(files ?? []).slice(0, DAY_PHOTOS_MAX - shown.length);
    if (!list.length) return;
    setBusy(true); setProblem(null);
    const urls: string[] = [];
    for (const f of list) {
      try { urls.push((await resizePhoto(f, 1080, 0.75)).url); } catch { setProblem("One photo couldn't be used. Try another."); }
    }
    keep([...shown, ...urls].slice(0, DAY_PHOTOS_MAX));
    setBusy(false);
  }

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
        <p className="b2-small">{shown.length === 0 ? "One big photo, and up to four of family or the venue."
          : `Tap a photo to replace or remove it. The first is the big one.${own.length ? "" : " These are your invitation’s; changing one here leaves the invitation as it is."}`}</p>
        {shown.length > 0 && (
          <div className="b2-thumbs">
            {shown.map((src, i) => (
              <button key={`${i}-${src.slice(-24)}`} type="button" className="b2-daypic" data-main={i === 0 ? "" : undefined} aria-pressed={picked === i}
                aria-label={`Photo ${i + 1}: replace or remove`} onClick={() => setPicked(picked === i ? null : i)}>
                {/* eslint-disable-next-line @next/next/no-img-element -- the host's own photos */}
                <img src={src} alt="" />
              </button>
            ))}
          </div>
        )}
        {picked !== null && shown[picked] && (
          <div className="b2-chips" role="group" aria-label={`Photo ${picked + 1}`}>
            <label className="b2-chip b2-chip-sm b2-chip-strong" style={{ cursor: "pointer" }}>
              Replace
              <input type="file" accept="image/*" hidden onChange={(e) => { void replace(picked, e.target.files?.[0]); e.target.value = ""; }} />
            </label>
            <button type="button" className="b2-chip b2-chip-sm" onClick={() => keep(shown.filter((_, j) => j !== picked))}>Remove</button>
            {picked > 0 && <button type="button" className="b2-chip b2-chip-sm" onClick={() => keep([shown[picked], ...shown.filter((_, j) => j !== picked)])}>Make it the big one</button>}
          </div>
        )}
        {shown.length < DAY_PHOTOS_MAX && (
          <label className="b2-btn b2-secondary" style={{ cursor: "pointer" }}>
            <Icon name="image" className="" />{busy ? "Adding…" : "Add photos"}
            <input type="file" accept="image/*" multiple hidden disabled={busy} onChange={(e) => { void add(e.target.files); e.target.value = ""; }} />
          </label>
        )}
        {own.length > 0 && !!d.cover && <button type="button" className="b2-morebtn" onClick={() => keep([])}>Use the invitation’s photos again</button>}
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
