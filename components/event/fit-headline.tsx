"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

// The event's title, shrunk a little when one word is wider than the page
// (owner, 1 Dec 2026: "anniversa / ry" and "FOOTB / ALL" must never show).
// Without this a long word is cut in two by `overflow-wrap: anywhere`, which
// stays in the CSS only as the last resort. It looks at what really matters,
// whether any word of the title is broken over two lines (measuring "does it
// overflow its box" fails: a grid box just grows to fit the word). The size
// is worked out again whenever the width changes, and the shrink stops at 58%
// of the style's own size. In the side-by-side hero (`data-split`) a word that
// still won't fit makes the photo stack above the words, which gives the title
// the whole width. A hyphen is a fair place to break, so "House-warming" may.
const STEP = 0.94;
const FLOOR = 0.58;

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
    // shrink until no word is broken; true when that worked
    const shrink = () => {
      el.style.fontSize = "";
      const full = parseFloat(getComputedStyle(el).fontSize);
      let size = full;
      for (let i = 0; i < 14 && wordIsBroken(el) && size * STEP >= full * FLOOR; i++) {
        size *= STEP;
        el.style.fontSize = `${size}px`;
      }
      return !wordIsBroken(el);
    };
    const fit = () => {
      const grid = el.closest<HTMLElement>("[data-split]");
      grid?.removeAttribute("data-stack");
      if (!shrink() && grid) {
        grid.setAttribute("data-stack", "");
        shrink();
      }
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
