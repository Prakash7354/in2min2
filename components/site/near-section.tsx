"use client";

// A block whose heavy background picture is fetched only when the block is about to be seen (30 Dec 2026):
// it sets data-near once it is within 600 px of the screen, and the CSS paints the picture from then on.
import { useEffect, useRef, useState, type ReactNode } from "react";

export function NearSection({ className, children, ...rest }: { className?: string; children: ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    if (typeof IntersectionObserver === "undefined") { const t = window.setTimeout(() => setNear(true), 0); return () => window.clearTimeout(t); }
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { setNear(true); io.disconnect(); } }, { rootMargin: "600px" });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);
  return <div ref={ref} className={className} data-near={near ? "" : undefined} {...rest}>{children}</div>;
}
