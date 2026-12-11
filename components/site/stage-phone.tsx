"use client";

// The gallery's stage (11 Dec 2026): the invitation in a phone seen at a slight angle, turned
// towards the words, floating in a moving gradient of the design's own colours. All CSS
// (stage-phone.css); the script only follows the mouse (or, where the phone allows it without
// asking, how the handset is held) and pauses the movement while the stage is off screen.

import { useEffect, useRef, type ReactNode } from "react";
import "./stage-phone.css";
import { PhoneChrome } from "@/components/site/phone-chrome";

// where each light sits (% across, % down), its size and when it twinkles; `dot` is a plain point
const LIGHTS: { x: number; y: number; size: number; delay: number; dot?: boolean }[] = [
  { x: 6, y: 12, size: 14, delay: 0 }, { x: 44, y: 7, size: 5, delay: 1.7, dot: true }, { x: 60, y: 14, size: 18, delay: 2.9 },
  { x: 88, y: 9, size: 6, delay: 0.8, dot: true }, { x: 94, y: 34, size: 13, delay: 3.6 }, { x: 47, y: 33, size: 4, delay: 2.2, dot: true },
  { x: 78, y: 62, size: 5, delay: 4.1, dot: true }, { x: 91, y: 82, size: 16, delay: 1.3 }, { x: 58, y: 88, size: 11, delay: 4.6 },
  { x: 41, y: 72, size: 5, delay: 0.4, dot: true }, { x: 8, y: 58, size: 5, delay: 3.1, dot: true }, { x: 12, y: 91, size: 12, delay: 2.4 },
];

export function StageLights() {
  return (
    <div className="s-p3lights" aria-hidden="true">
      {LIGHTS.map((l, i) => <i key={i} data-dot={l.dot || undefined} style={{ left: `${l.x}%`, top: `${l.y}%`, width: l.size, height: l.size, animationDelay: `${l.delay}s` }} />)}
    </div>
  );
}

export function StagePhone({ children, bg }: { children: ReactNode; bg: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const phone = ref.current;
    const stage = phone?.closest<HTMLElement>(".s-stage2");
    if (!phone || !stage) return;

    const seen = new IntersectionObserver(([e]) => { stage.toggleAttribute("data-still", !e!.isIntersecting); });
    seen.observe(stage);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => seen.disconnect();
    const tilt = (x: number, y: number) => {
      const held = (n: number) => Math.max(-0.5, Math.min(0.5, n)).toFixed(3);
      phone.style.setProperty("--mx", held(x));
      phone.style.setProperty("--my", held(y));
    };

    // a mouse: the phone turns to look at it
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const box = stage.getBoundingClientRect();
      tilt((e.clientX - box.left) / box.width - 0.5, (e.clientY - box.top) / box.height - 0.5);
    };
    const leave = () => tilt(0, 0);
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerleave", leave);

    // a handset: it follows how it is held, from however it was first held. iPhones would show a
    // permission box for this, which we never ask for, so there it only floats.
    const Orientation = window.DeviceOrientationEvent as (typeof DeviceOrientationEvent & { requestPermission?: unknown }) | undefined;
    let first: { beta: number; gamma: number } | null = null;
    const held = (e: DeviceOrientationEvent) => {
      if (e.beta === null || e.gamma === null || stage.hasAttribute("data-still")) return;
      first ??= { beta: e.beta, gamma: e.gamma };
      tilt((e.gamma - first.gamma) / 50, (e.beta - first.beta) / 50);
    };
    const handset = !!Orientation && typeof Orientation.requestPermission !== "function" && window.matchMedia("(pointer: coarse)").matches;
    if (handset) window.addEventListener("deviceorientation", held);

    return () => {
      seen.disconnect();
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerleave", leave);
      if (handset) window.removeEventListener("deviceorientation", held);
    };
  }, []);

  return (
    <div className="s-p3" ref={ref}>
      <div className="s-p3float">
        <div className="s-p3body">
          <div className="s-p3screen">
            <div className="s-p3top" aria-hidden="true"><i /></div>
            {children}
            <span className="s-p3glare" aria-hidden="true" />
            <PhoneChrome bg={bg} battery={82} />
          </div>
        </div>
      </div>
    </div>
  );
}
