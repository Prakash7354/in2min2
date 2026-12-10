"use client";

// A meal's menu in the day plan, one box per course (owner, 10 Dec 2026): the
// course is chosen from a list, its suggested dishes sit inside it, and picking
// a dish never adds a course. Stored as before: a flat list of {course, dish}.

import { Icon } from "@/components/icons";
import type { MenuItem } from "@/lib/event-view";
import { COURSES, courseGroups } from "@/lib/running-order";
import { AddChips } from "../ui";

const MAX_DISHES = 20;
const OTHER = "Other";
// Diet marks, kept as part of the dish's name, e.g. "Momo (V)".
const MARKS = ["V", "VG", "GF"];
const marked = (dish: string, mark: string) => dish.includes(`(${mark})`);
const toggleMark = (dish: string, mark: string) => (marked(dish, mark) ? dish.replace(`(${mark})`, "").replace(/\s+/g, " ").trim() : `${dish.trim()} (${mark})`);

export function MenuEditor({ menu, onChange, suggestions }: {
  menu: MenuItem[]; onChange: (next: MenuItem[]) => void; suggestions: [string, string][];
}) {
  const groups = courseGroups(menu);
  const used = new Set(menu.map((m) => m.dish.trim().toLowerCase()));
  const full = menu.length >= MAX_DISHES;
  const unused = [...COURSES, OTHER].filter((c) => !groups.some((g) => g.course === c));
  // Change the course of every dish in one box.
  const rename = (at: number[], course: string) => onChange(menu.map((m, i) => (at.includes(i) ? { ...m, course } : m)));

  return (
    <>
      {groups.map((g, n) => {
        const standard = COURSES.includes(g.course);
        const ideas = suggestions.filter(([course, dish]) => course === g.course && !used.has(dish.toLowerCase())).map(([, dish]) => dish);
        return (
          <fieldset key={n} className="b2-course">
            <legend className="sr-only">{g.course || OTHER}</legend>
            <select className="b2-input b2-input-sm" aria-label="Course" value={standard ? g.course : OTHER} onChange={(e) => rename(g.at, e.target.value)}>
              {[...COURSES, OTHER].map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            {!standard && (
              <input className="b2-input b2-input-sm" value={g.course === OTHER ? "" : g.course} maxLength={40} aria-label="Name of this course" placeholder="Name it, e.g. Snacks"
                onChange={(e) => rename(g.at, e.target.value || OTHER)} />
            )}
            {g.at.map((i) => (
              <div key={i} style={{ display: "grid", gap: 6 }}>
                <div className="b2-dish">
                  <input className="b2-input b2-input-sm" value={menu[i].dish} maxLength={160} aria-label={`${g.course} dish`} placeholder="Type a dish"
                    onChange={(e) => onChange(menu.map((x, k) => (k === i ? { ...x, dish: e.target.value } : x)))} />
                  <button type="button" className="b2-round b2-round-sm" aria-label={`Remove ${menu[i].dish || "this dish"}`} onClick={() => onChange(menu.filter((_, k) => k !== i))}>
                    <Icon name="close" className="" />
                  </button>
                </div>
                {menu[i].dish.trim() && (
                  <div className="b2-marks" role="group" aria-label={`Marks for ${menu[i].dish}`}>
                    {MARKS.map((m) => (
                      <button key={m} type="button" aria-pressed={marked(menu[i].dish, m)} onClick={() => onChange(menu.map((x, k) => (k === i ? { ...x, dish: toggleMark(x.dish, m) } : x)))}>{m}</button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {!full && ideas.length > 0 && (
              <AddChips label={`${g.course} ideas`} items={ideas} onAdd={(dish) => {
                const empty = g.at.find((i) => !menu[i].dish.trim());
                onChange(empty === undefined ? [...menu, { course: g.course, dish }] : menu.map((m, i) => (i === empty ? { ...m, dish } : m)));
              }} />
            )}
            {!full && (
              <button type="button" className="b2-btn b2-quiet" style={{ justifySelf: "start" }} onClick={() => onChange([...menu, { course: g.course, dish: "" }])}>
                <Icon name="plus" className="" />Add a dish
              </button>
            )}
          </fieldset>
        );
      })}
      {!full && unused.length > 0 && (
        <select className="b2-input b2-input-sm" aria-label="Add a course" value="" onChange={(e) => e.target.value && onChange([...menu, { course: e.target.value, dish: "" }])}>
          <option value="">+ Add a course…</option>
          {unused.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      )}
    </>
  );
}
