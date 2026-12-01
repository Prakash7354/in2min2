"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

// The event's title, shrunk a little when one word is wider than the page
// (owner, 1 Dec 2026: "anniversa / ry" must never show). Without this a long
// word is cut in two by `overflow-wrap: anywhere`, which stays in the CSS only
// as the last resort. The size is worked out again whenever the width changes,
// and the shrink stops at 58% of the style's own size.
const STEP = 0.94;
const FLOOR = 0.58;

export default function FitHeadline({ as: Tag, className, children }: { as: "h1" | "h2"; className: string; children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let lastWidth = -1;
    const fit = () => {
      el.style.fontSize = "";
      el.style.overflowWrap = "normal"; // so a too-long word overflows (and can be measured) instead of breaking
      const cs = getComputedStyle(el);
      const full = parseFloat(cs.fontSize);
      // text that spills past the content box lands in the right padding, which scrollWidth does not count
      const limit = () => el.clientWidth - parseFloat(cs.paddingRight) * 0.4 + 1;
      let size = full;
      for (let i = 0; i < 14 && el.scrollWidth > limit() && size * STEP >= full * FLOOR; i++) {
        size *= STEP;
        el.style.fontSize = `${size}px`;
      }
      el.style.overflowWrap = "";
      lastWidth = el.clientWidth;
    };
    fit();
    const ro = new ResizeObserver(() => { if (el.clientWidth !== lastWidth) fit(); });
    ro.observe(el);
    // the fonts arriving can change a word's width
    document.fonts?.ready.then(fit).catch(() => {});
    return () => ro.disconnect();
  }, [children]);

  return <Tag ref={ref as never} className={className}>{children}</Tag>;
}
