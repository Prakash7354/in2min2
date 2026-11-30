"use client";

// The "Full screen" button on every TV page (owner, 30 Nov 2026). A TV's
// cursor is easy to miss, so the button is never hidden: it starts big in the
// top right corner, shrinks to a small reminder after 12 seconds, and blips
// back to full size for 4 seconds every 40 seconds until it's pressed. Moving
// the cursor makes it full size at once. Once the screen is full it goes.

import { useEffect, useState } from "react";

export function FullScreenButton({ full, awake }: { full: boolean; awake: boolean }) {
  const [phase, setPhase] = useState<"big" | "small" | "blip">("big");
  useEffect(() => {
    if (full) return;
    let t = window.setTimeout(() => setPhase("small"), 12_000);
    const blip = window.setInterval(() => {
      setPhase("blip");
      t = window.setTimeout(() => setPhase("small"), 4_000);
    }, 40_000);
    return () => { window.clearTimeout(t); window.clearInterval(blip); };
  }, [full]);
  if (full) return null;
  return (
    <button type="button" onClick={() => void document.documentElement.requestFullscreen?.().catch(() => {})}
      className="ev-tvFull" data-phase={awake ? "big" : phase}>
      Full screen
    </button>
  );
}
