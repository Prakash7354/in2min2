"use client";

// The "On the day page" (owner, 10 Dec 2026, docs/PLAN-on-the-day-builder.md):
// one screen with the same four parts guests get as tabs. Each opens in its own
// colour, one at a time, and the preview shows that tab. Programme and Menu are
// built here; Welcome and Live get their own content in steps 2 and 3.

import { useState, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons";
import type { Draft } from "@/lib/draft";
import { EVENT_TYPES } from "@/lib/catalog";
import { asksFood, formatTime, type MenuItem } from "@/lib/event-view";
import { DEFAULT_RUN, MEAL_WORDS, RUN_SUGGESTIONS, nextTime } from "@/lib/running-order";
import { useB2 } from "../context";
import { DAY_PART_NAMES, setDayPart, useDayPart, type DayPart } from "../day-focus";
import { MenuEditor } from "./menu-editor";
import { DISHES, kindOf, planFor } from "../kinds";
import { PanelShell } from "../panels";
import { lookAtPhotos } from "./look";
import { previewAt } from "./preview";
import { AddChips, Field, Note, Row, Toggle } from "../ui";

type Item = Draft["functions"][number];
const MAX = 15;
const MEALS = ["Dinner", "Lunch", "Snacks", "Breakfast"];
const PARTS: DayPart[] = ["welcome", "programme", "menu", "live"];
const emptyMenu = (): MenuItem[] => ["Starter", "Main", "Dessert", "Drinks"].map((course) => ({ course, dish: "" }));
const dishes = (f: Item) => (f.meal ? (f.menu ?? []).filter((m) => m.dish.trim()).length : 0);
const count = (n: number, one: string) => `${n} ${n === 1 ? one : `${one === "dish" ? "dishes" : `${one}s`}`}`;

export function PlanPanel() {
  const { d, update, open } = useB2();
  const shown = useDayPart();
  const [closed, setClosed] = useState(false);
  const at = closed ? null : shown;

  const edit = (id: string, patch: Partial<Item>) => update((x) => ({ ...x, functions: x.functions.map((f) => (f.id === id ? { ...f, ...patch } : f)) }));
  const remove = (id: string) => update((x) => ({ ...x, functions: x.functions.filter((f) => f.id !== id) }));
  const add = (title: string, meal = MEAL_WORDS.test(title)) => update((x) => ({
    ...x, functions: [...x.functions, { id: `${Date.now().toString(36)}${x.functions.length}`, title, date: x.date, time: nextTime(x), place: "", note: "", meal, menu: meal ? emptyMenu() : [] }],
  }));

  const go = (p: DayPart) => { setDayPart(p); setClosed(false); };
  const see = () => { previewAt("live"); open("preview"); };

  const things = d.functions.filter((f) => f.title.trim()).length;
  const meals = d.functions.filter((f) => f.meal);
  const dishCount = meals.reduce((n, f) => n + dishes(f), 0);
  const photos = (d.cover ? 1 : 0) + (d.cover ? d.moreCovers?.length ?? 0 : 0);
  const status: Record<DayPart, string> = {
    welcome: photos ? count(photos, "photo") : "No photos yet",
    programme: !d.toggles.schedule ? "Switched off" : things ? count(things, "thing") : "Nothing yet",
    menu: !d.toggles.menu ? "Switched off" : dishCount ? count(dishCount, "dish") : "No dishes yet",
    live: d.toggles.photo_wall ? "Photos on" : "Switched off",
  };

  const part = (key: DayPart, icon: IconName, children: ReactNode) => {
    const n = PARTS.indexOf(key);
    const isOpen = at === key;
    const next = PARTS[n + 1];
    return (
      <section className="b2-part" data-part={key} data-open={isOpen ? "" : undefined}>
        <button type="button" className="b2-parthead" aria-expanded={isOpen}
          onClick={(e) => {
            if (isOpen) { setClosed(true); return; }
            go(key);
            // The part above closes, so bring this one's heading back into view.
            const head = e.currentTarget;
            window.setTimeout(() => head.scrollIntoView({ block: "start", behavior: "smooth" }), 30);
          }}>
          <span className="b2-partno" aria-hidden="true">{n + 1}</span>
          <span className="b2-grow"><strong>{DAY_PART_NAMES[key]}</strong><small>{status[key]}</small></span>
          <Icon name={icon} className="size-6" />
          <span className="b2-partarrow" aria-hidden="true"><Icon name="next" className="size-5" /></span>
        </button>
        {isOpen && (
          <div className="b2-partbody">
            <p className="b2-here">You are on: <strong>On the day › {DAY_PART_NAMES[key]}</strong></p>
            {children}
            <div className="b2-partfoot">
              <button type="button" className="b2-btn b2-secondary b2-seebtn" onClick={see}><Icon name="eye" className="" />See this page</button>
              {next && <button type="button" className="b2-btn b2-primary" onClick={(e) => {
                const section = e.currentTarget.closest(".b2-part")?.nextElementSibling;
                go(next);
                window.setTimeout(() => section?.scrollIntoView({ block: "start", behavior: "smooth" }), 30);
              }}>Next: {DAY_PART_NAMES[next]}<Icon name="next" className="" /></button>}
            </div>
          </div>
        )}
      </section>
    );
  };

  return (
    <PanelShell peek icon="clock" title="On the day page" line="The same four parts your guests get as tabs. Open one to build it.">
      {part("welcome", "image", (
        <>
          {photos > 0 && (
            <div className="b2-thumbs">
              {[d.cover!, ...(d.moreCovers ?? [])].map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element -- the host's own photos
                <img key={i} className="b2-partpic" src={src} alt={i ? `Photo ${i + 1}` : "Main photo"} />
              ))}
            </div>
          )}
          <Row icon="image" label="Photos" line="Your main photo, and up to four of family or the venue." onClick={() => { lookAtPhotos(); open("look"); }} />
          <Row icon="pen" label="Welcome words" line="For now, your invitation words." onClick={() => open("words")} />
          <Row icon="calendar" label="Date and place" line={[d.date, d.venueName].filter(Boolean).length ? "From When and where." : "Add them in When and where."} onClick={() => open("details")} />
          <p className="b2-small">Coming next: this page’s own words, photos and a note for the day.</p>
        </>
      ))}

      {part("programme", "clock", <Programme edit={edit} remove={remove} add={add} />)}

      {part("menu", "bowlfood", <Menus edit={edit} add={add} />)}

      {part("live", "camera", (
        <>
          <p className="b2-small">Guests add photos from their phones, love them and leave comments. Nothing to fill in.</p>
          <Row icon="camera" label="Photos, rules, TV and table cards" line="How many photos each, checking, the TV address." onClick={() => open("photos")} />
          <Row icon="printer" label="Print the day pages" line={d.publishedPath ? "Welcome, Programme, Menu and Live with its QR code, one page each." : "Publish your page first, then print from here."}
            href={d.publishedPath ? `${d.publishedPath}/programme` : undefined} onClick={d.publishedPath ? undefined : () => open("publish")} />
          <p className="b2-small">Coming next: the QR code and link right here.</p>
        </>
      ))}
    </PanelShell>
  );
}

function Programme({ edit, remove, add }: { edit: (id: string, patch: Partial<Item>) => void; remove: (id: string) => void; add: (title: string) => void }) {
  const { d, update, open } = useB2();
  const [more, setMore] = useState<string | null>(null);
  const suggestions = RUN_SUGGESTIONS[d.eventType ?? ""] ?? DEFAULT_RUN;
  const used = new Set(d.functions.map((f) => f.title.trim().toLowerCase()));
  const full = d.functions.length >= MAX;
  const suggested = planFor(d);
  return (
    <>
      {!d.toggles.schedule && (
        <button type="button" className="b2-note b2-notebtn" data-tone="warn" onClick={() => open("settings")}>
          <span>The programme is switched off, so guests won’t see it. Turn it on in Settings.</span><Icon name="next" className="size-5" />
        </button>
      )}
      {d.functions.length === 0 && (
        <div className="b2-subcard" data-open="">
          <p><strong>{suggested.map((f) => `${formatTime(f.time).replace(":00", "")} ${f.title}`).join(" · ")}</strong></p>
          <button type="button" className="b2-btn b2-primary b2-block" onClick={() => update((x) => ({ ...x, functions: planFor(x) }))}>Use this plan</button>
          <p className="b2-caption">Timed from your start time{d.startTime ? ` (${formatTime(d.startTime)})` : ""}. Change any of it after.</p>
        </div>
      )}
      {d.functions.map((f) => (
        <div key={f.id} className="b2-subcard">
          <div className="b2-progrow">
            <input className="b2-input b2-input-sm" type="time" aria-label="Time" value={f.time} onChange={(e) => edit(f.id, { time: e.target.value })} />
            <input className="b2-input b2-input-sm" aria-label="What happens" value={f.title} maxLength={80} placeholder="What happens" onChange={(e) => edit(f.id, { title: e.target.value })} />
            <button type="button" className="b2-round b2-round-sm" aria-label={`Remove ${f.title || "this line"}`} onClick={() => remove(f.id)}><Icon name="close" className="" /></button>
          </div>
          <button type="button" className="b2-morebtn" aria-expanded={more === f.id} onClick={() => setMore(more === f.id ? null : f.id)}>
            {more === f.id ? "Less" : [f.place, f.note].filter(Boolean).join(" · ") || "+ Place or note"}
          </button>
          {more === f.id && (
            <div style={{ display: "grid", gap: 10 }}>
              <Field label="Where, if somewhere else"><input className="b2-input b2-input-sm" value={f.place} maxLength={120} placeholder="e.g. Main hall" onChange={(e) => edit(f.id, { place: e.target.value })} /></Field>
              {d.scale !== "personal" && (
                <Field label="Date, if a different day"><input className="b2-input b2-input-sm" type="date" value={f.date} onChange={(e) => edit(f.id, { date: e.target.value })} /></Field>
              )}
              <Field label="A short note" aside={`${(f.note ?? "").length}/140`}>
                <input className="b2-input b2-input-sm" value={f.note ?? ""} maxLength={140} placeholder="e.g. Tea and coffee in the foyer" onChange={(e) => edit(f.id, { note: e.target.value })} />
              </Field>
            </div>
          )}
        </div>
      ))}
      {!full && (
        <>
          <AddChips label="Tap to add" items={suggestions.filter((t) => !used.has(t.toLowerCase()))} onAdd={add} />
          <button type="button" className="b2-btn b2-secondary" onClick={() => add("")}><Icon name="plus" className="" />Your own line</button>
        </>
      )}
    </>
  );
}

function Menus({ edit, add }: { edit: (id: string, patch: Partial<Item>) => void; add: (title: string, meal: boolean) => void }) {
  const { d, update, open } = useB2();
  const meals = d.functions.filter((f) => f.meal);
  const used = new Set(meals.map((f) => f.title.trim().toLowerCase()));
  // A step already in the programme under that name gets the menu, not a second line.
  const addMeal = (title: string) => {
    const step = d.functions.find((f) => f.title.trim().toLowerCase() === title.toLowerCase());
    if (step) edit(step.id, { meal: true, menu: step.menu?.length ? step.menu : emptyMenu() });
    else add(title, true);
  };
  return (
    <>
      {!d.toggles.menu && (
        <button type="button" className="b2-note b2-notebtn" data-tone="warn" onClick={() => open("settings")}>
          <span>The food menu is switched off, so guests won’t see it. Turn it on in Settings.</span><Icon name="next" className="size-5" />
        </button>
      )}
      {!meals.length && <Note>Choose a meal to start its menu. It also appears in your programme.</Note>}
      {meals.map((f) => (
        <div key={f.id} className="b2-subcard" data-open="">
          <div className="b2-progrow">
            <input className="b2-input b2-input-sm" type="time" aria-label="Time of the meal" value={f.time} onChange={(e) => edit(f.id, { time: e.target.value })} />
            <input className="b2-input b2-input-sm" aria-label="Name of the meal" value={f.title} maxLength={80} placeholder="e.g. Dinner" onChange={(e) => edit(f.id, { title: e.target.value })} />
            <button type="button" className="b2-round b2-round-sm" aria-label={`Remove the ${f.title || "meal"} menu`} onClick={() => edit(f.id, { meal: false, menu: [] })}><Icon name="close" className="" /></button>
          </div>
          <div className="b2-menu">
            <MenuEditor menu={f.menu?.length ? f.menu : emptyMenu()} onChange={(menu) => edit(f.id, { menu })} suggestions={DISHES[kindOf(d.eventType).dishes]} />
          </div>
        </div>
      ))}
      {d.functions.length < MAX && <AddChips label={meals.length ? "Another meal" : "Which meal?"} items={MEALS.filter((m) => !used.has(m.toLowerCase()))} onAdd={addMeal} />}
      {d.toggles.rsvp && (
        <Toggle icon="bowlfood" label="Ask guests about food needs" line="On the invitation’s reply: vegetarian, vegan, halal, gluten-free, nut allergy or dairy-free."
          checked={asksFood(d.askFood, EVENT_TYPES.find((t) => t.key === d.eventType)?.sensitive ?? false)}
          onChange={(v) => update((y) => ({ ...y, askFood: v }))} />
      )}
    </>
  );
}
