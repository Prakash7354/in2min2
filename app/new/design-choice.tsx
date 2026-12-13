"use client";

// "Try it free" (a design) or "Start free" (a kind of event) from the website, when an invitation is already
// started on this phone (11 Dec 2026): ask which, so the card that was tapped is never silently ignored.
// Closing it carries on with theirs. A new one never loses the old: it goes to Your events.

import { Icon } from "@/components/icons";
import { Sheet } from "./ui";

export function DesignChoice({ open, current, fresh, onNew, onKeep }: { open: boolean; current: string; fresh: string; onNew: () => void; onKeep: () => void }) {
  return (
    <Sheet open={open} title="Start a new one?" onClose={onKeep}>
      <p className="b2-lead b2-tip"><Icon name="shield" className="" />You’ve already started “{current}”. It’s safe whichever you choose: you’ll find it in Your events.</p>
      <button type="button" className="b2-btn b2-primary" onClick={onNew}><Icon name="plus" className="" />{fresh}</button>
      <button type="button" className="b2-btn b2-secondary" onClick={onKeep}>Carry on with yours<Icon name="next" className="" /></button>
    </Sheet>
  );
}
