// The top of every area of the builder, and the colour each group of areas
// takes. On its own (not in ui.tsx) so the website's picture of the Reply
// dashboard can draw the very same heading without the builder's sheets.

import type { CSSProperties, ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons";

export type Tone = "plum" | "teal" | "pine" | "burgundy" | "slate" | "gold";
export const TONE_GROUP: Record<Tone, string> = {
  plum: "1 · Invitation", teal: "Your guests", pine: "2 · On the day", burgundy: "3 · After the day", slate: "Behind the scenes", gold: "Go live",
};
// The style that gives an area's colour (and the right colour for words on it) to everything inside.
export function toneStyle(tone: Tone): CSSProperties {
  return { "--b2-hue": `var(--tone-${tone})`, "--b2-on-hue": tone === "gold" ? "#1b1a2e" : "#fff", "--b2-eyebrow": tone === "gold" ? "#1b1a2e" : "#f7e8b8" } as CSSProperties;
}

// A full-screen panel's heading line, under its top bar.
// The top of every area: a band in the area's own colour with its group name ("Your guests"),
// the icon, the title and a line of help, over a thin gold line.
export function PanelHead({ icon, title, line, group, as: Title = "h1" }: { icon: IconName; title: string; line?: ReactNode; group?: string; as?: "h1" | "p" }) {
  return (
    <header className="b2-band">
      <div className="b2-eyebrow">
        <span className="b2-sicon b2-sicon-lg" aria-hidden="true"><Icon name={icon} className="" /></span>
        {group && <span>{group}</span>}
      </div>
      <Title className="b2-h1">{title}</Title>
      {line && <p className="b2-lead">{line}</p>}
    </header>
  );
}
