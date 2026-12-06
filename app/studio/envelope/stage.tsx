"use client";

// The guest's first moment, full screen: the envelope over the real guest page (studio only).
// A fresh id each load, so it always starts closed.

import { useEffect, useState } from "react";
import EventView from "@/components/event/event-view";
import { Opening } from "@/components/event/opening";
import type { EnvelopeEffect } from "@/lib/catalog";
import type { EventViewData } from "@/lib/event-view";
import { LeadIn, type LeadPicture } from "./lead-in";

export function Stage({ data, title, fx, lead, backdrop, hook }: { data: EventViewData; title: string; fx?: EnvelopeEffect[]; lead?: LeadPicture; backdrop?: string; hook?: string }) {
  // made in the browser only, so the server's copy never differs from it
  const [ready, setReady] = useState<{ id: string; now: number } | null>(null);
  useEffect(() => { setReady({ id: `studio/${Math.random().toString(36).slice(2)}`, now: Date.now() }); }, []); // eslint-disable-line react-hooks/set-state-in-effect -- once, after mounting
  if (!ready) return null;
  const { id, now } = ready;
  const scene = (
    <>
      <EventView data={data} view="page" now={now} />
      <Opening data={data} title={title} id={id} fx={fx} />
    </>
  );
  return lead ? <LeadIn pic={lead} backdrop={backdrop} hook={hook} title={title}>{scene}</LeadIn> : scene;
}
