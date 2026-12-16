"use client";

// The guest list that writes itself on the home page (16 Dec 2026): each name is
// typed, then dropped into the list, once, when it comes on screen. Drawn in
// code, no video. Still (the full list) without motion or JavaScript. The names
// are examples; the screen is in English, as the app is.

import { useEffect, useRef, useState } from "react";
import { PhoneChrome } from "@/components/site/phone-chrome";
import { Icon, type IconName } from "@/components/icons";

const ROWS: { name: string; kind: string; size: number; icon: IconName }[] = [
  { name: "Maya & family", kind: "Family", size: 4, icon: "home" },
  { name: "Reyes family", kind: "Family", size: 5, icon: "home" },
  { name: "Amira Khan", kind: "Individual", size: 1, icon: "user" },
  { name: "Reading Samaj", kind: "Group", size: 40, icon: "people" },
  { name: "Daniel & Mei", kind: "Family", size: 2, icon: "home" },
];
const typed = (i: number) => (ROWS[i].size > 1 ? `${ROWS[i].name}, ${ROWS[i].size}` : ROWS[i].name);

export function JourneyList() {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState({ rows: ROWS.length, text: "" });

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: ReturnType<typeof setTimeout>;
    const write = (row: number, letters: number) => {
      if (row >= ROWS.length) { setStep({ rows: row, text: "" }); return; }
      const line = typed(row);
      setStep({ rows: row, text: line.slice(0, letters) });
      if (letters < line.length) timer = setTimeout(() => write(row, letters + 1), 55);
      else timer = setTimeout(() => write(row + 1, 0), 500);
    };
    const seen = new IntersectionObserver((e) => {
      if (!e[0].isIntersecting) return;
      seen.disconnect();
      write(0, 0);
    }, { threshold: 0.45 });
    seen.observe(el);
    return () => { seen.disconnect(); clearTimeout(timer); };
  }, []);

  const shown = ROWS.slice(0, step.rows);
  return (
    <div ref={ref} className="s-phone s-jphone" aria-hidden="true" lang="en-GB">
      <div className="s-phonescreen s-jscreen">
        <p className="s-jband"><Icon name="list" className="s-i" />Your guest list</p>
        <div className="s-jstats">
          <p><b>{shown.length}</b>{shown.length === 1 ? "entry" : "entries"}</p>
          <p><b>{shown.reduce((n, r) => n + r.size, 0)}</b>people</p>
        </div>
        <div className="s-jtype"><span>{step.text || <i>Name, family or group</i>}</span><b>Add</b></div>
        <ul>
          {shown.map((r) => (
            <li key={r.name}><Icon name={r.icon} className="s-i" /><span><b>{r.name}</b><small>{r.kind}</small></span><em>{r.size}</em></li>
          ))}
        </ul>
      </div>
      <PhoneChrome bg="#FBF7EE" />
    </div>
  );
}
