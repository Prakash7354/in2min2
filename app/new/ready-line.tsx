"use client";

// Can this be sent? One plain line at the top of every share box, with the
// button that fixes what's missing (owner, 13 Dec 2026).

import { Icon } from "@/components/icons";
import { unpublishedChanges } from "@/lib/draft";
import { useB2 } from "./context";
import type { Panel } from "./nav";

export function ReadyLine({ publish, date, later, ready = "Ready to send", check }: {
  publish?: boolean; date?: boolean; later?: string; ready?: string;
  check?: () => void;   // the invitation's folded "Check before you send" (send-check.tsx)
}) {
  const b = useB2();
  const open = async (panel: Panel) => { if (b.nav.sheet) await b.back(); b.open(panel); };
  if (publish) return <Line text="Publish your page first" button="Check and publish" onClick={() => void open("publish")} />;
  if (date) return <Line text="Add the date of your event first" button="Add the date" onClick={() => void open("details")} />;
  if (later) return <p className="b2-ready" data-state="later"><Icon name="clock" className="" /><strong>{later}</strong></p>;
  if (unpublishedChanges(b.d)) {
    return <Line text="Update your page first, so guests see your newest changes" button={b.pub.busy ? "Updating…" : "Update my page"} busy={b.pub.busy}
      error={b.pub.error} onClick={() => void b.publish()} />;
  }
  return <p className="b2-ready" data-state="yes" role="status"><Icon name="check" className="" /><strong>{ready}</strong>
    {check && <button type="button" className="b2-chip b2-chip-sm" onClick={check}><Icon name="list" className="" />Check details</button>}
  </p>;
}

function Line({ text, button, busy, error, onClick }: { text: string; button: string; busy?: boolean; error?: string | null; onClick: () => void }) {
  return (
    <div className="b2-ready" data-state="todo" role="status">
      <strong>{text}</strong>
      <button type="button" className="b2-chip b2-chip-sm b2-chip-strong" disabled={busy} onClick={onClick}>{button}<Icon name="next" className="" /></button>
      {error && <span role="alert">{error}</span>}
    </div>
  );
}
