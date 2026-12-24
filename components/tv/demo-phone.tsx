"use client";

// The phone side of the demo (in2min2.com/e/demo, lib/tv-demo.ts): tap a
// sample picture and it appears on the demo TV (in2min2.com/tv, code demo).
// Nothing is typed or uploaded here, so there is nothing to flood or abuse.

import Link from "next/link";
import { useState } from "react";
import { Wordmark } from "@/components/brand/wordmark";
import { deviceId } from "@/lib/photos";
import { DEMO_MESSAGES, DEMO_PICS, DEMO_START, sendDemoPick } from "@/lib/tv-demo";
import AppLink from "@/components/site/app-link";

// The pictures the TV isn't already showing come first, so a tap always brings something new.
const ORDER = [...DEMO_PICS.slice(DEMO_START.length), ...DEMO_START];

export function DemoPhone() {
  const [busy, setBusy] = useState<string | null>(null);
  const [sent, setSent] = useState<string[]>([]);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  async function send(scene: string) {
    if (busy) return;
    setBusy(scene);
    const r = await sendDemoPick(scene, deviceId());
    setBusy(null);
    if (r.ok) {
      setSent((s) => [...s, scene]);
      setNote({ ok: true, text: "Sent! Look at the TV. It arrives in a few seconds." });
    } else {
      setNote({ ok: false, text: DEMO_MESSAGES[r.reason ?? "off"] ?? DEMO_MESSAGES.off });
    }
  }

  return (
    <main className="min-h-dvh bg-cream px-4 pb-10 pt-6">
      <div className="mx-auto grid max-w-md gap-5">
        <p className="m-0 text-center text-2xl"><Wordmark /></p>
        <div className="grid gap-2 text-center">
          <h1 className="m-0 font-display text-3xl font-extrabold leading-tight">Send a picture to the TV</h1>
          <p className="m-0 text-muted">This is the demo. At a real event, guests add their own photos like this: no app, no sign-up. Tap a picture below.</p>
        </div>
        <div role="status" aria-live="polite" className={`min-h-12 rounded-2xl px-4 py-3 text-center text-sm font-semibold ${note ? (note.ok ? "bg-[#e3f6ec] text-[#14643a]" : "bg-[#fdecec] text-[#8a1f1f]") : "bg-card text-muted"}`}>
          {note ? note.text : "Is the TV showing the demo? Go to in2min2.com/tv on it and type demo."}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {ORDER.map(([id, w, h]) => (
            <button key={id} type="button" onClick={() => void send(id)} disabled={!!busy}
              className="relative aspect-square overflow-hidden rounded-xl bg-card shadow-sm outline-offset-2 active:scale-95 disabled:opacity-60"
              aria-label="Send this picture to the TV">
              {/* eslint-disable-next-line @next/next/no-img-element -- small fixed sample pictures */}
              <img src={`/site/${id}.webp`} alt="" width={w} height={h} className="h-full w-full object-cover" />
              {sent.includes(id) && <span className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-[#14643a] text-xs font-bold text-white" aria-hidden="true">✓</span>}
            </button>
          ))}
        </div>
        <div className="grid gap-3 text-center">
          <AppLink href="/new" className="rounded-2xl bg-brand px-5 py-3 font-bold text-white">Make your own event page</AppLink>
          <Link href="/" className="text-sm font-semibold text-brand underline underline-offset-4">Back to in2min2.com</Link>
        </div>
      </div>
    </main>
  );
}
