"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

// The event's title, shrunk a little when one word is wider than the page
// (owner, 1 Dec 2026: "anniversa / ry" and "FOOTB / ALL" must never show).
// Without this a long word is cut in two by `overflow-wrap: anywhere`, which
// stays in the CSS only as the last resort. It looks at what really matters,
// whether any word of the title is broken over two lines (measuring "does it
// overflow its box" fails: a grid box just grows to fit the word). The size
// is worked out again whenever the width changes, and the shrink stops at 40%
// of the style's own size (58% until 17 Dec 2026: "Bratabandh / a" still broke in the gallery's small shelf cards). A hyphen is a fair place to break, so "House-warming" may.
const STEP = 0.94;
const FLOOR = 0.4;

// true when some word of the title sits on more than one line
function wordIsBroken(el: HTMLElement): boolean {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let node: Node | null;
  while ((node = walker.nextNode())) {
    const text = node.textContent ?? "";
    for (const m of text.matchAll(/[^\s\-‐-―]+/g)) {
      range.setStart(node, m.index);
      range.setEnd(node, m.index + m[0].length);
      const tops = new Set<number>();
      for (const r of range.getClientRects()) if (r.width > 0) tops.add(Math.round(r.top));
      if (tops.size > 1) return true;
    }
  }
  return false;
}

export default function FitHeadline({ as: Tag, className, children }: { as: "h1" | "h2"; className: string; children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let lastWidth = -1;
    // shrink until no word is broken
    const shrink = () => {
      el.style.fontSize = "";
      const full = parseFloat(getComputedStyle(el).fontSize);
      let size = full;
      for (let i = 0; i < 16 && wordIsBroken(el) && size * STEP >= full * FLOOR; i++) {
        size *= STEP;
        el.style.fontSize = `${size}px`;
      }
    };
    const fit = () => {
      shrink();
      lastWidth = el.clientWidth;
    };
    fit();
    const ro = new ResizeObserver(() => { if (el.clientWidth !== lastWidth) fit(); });
    ro.observe(el);
    // the fonts arriving can change a word's width
    document.fonts?.ready.then(fit).catch(() => {});
    return () => ro.disconnect();
  }, [children]);

  return <Tag ref={ref as never} className={className} data-part="headline">{children}</Tag>;
}
