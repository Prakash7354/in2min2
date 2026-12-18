"use client";

// One way to change photos, wherever they are (owner, 10 Dec 2026): tap a photo
// and it opens big in its own place, with the buttons under it. A "+ Upload"
// tile while there's room, and "full" when there isn't.

import { useCallback, useState, type ReactNode } from "react";
import { Icon } from "@/components/icons";

export type Slot = { id: string; src: string; big?: string; badge?: ReactNode; caption?: ReactNode };
export type SlotAction = { label: string; run: () => void; strong?: boolean };

export function PhotoSlots({ items, max, busy, disabled, onUpload, onReplace, onRemove, removeLabel = "Remove", actions }: {
  items: Slot[]; max: number | null; busy?: boolean; disabled?: boolean; removeLabel?: string;
  onUpload?: (files: File[]) => void; onReplace?: (i: number, file: File) => void; onRemove?: (i: number) => void;
  actions?: (i: number) => SlotAction[];
}) {
  const [open, setOpen] = useState<string | null>(null);
  const show = useCallback((el: HTMLDivElement | null) => { el?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, []);
  const off = busy || disabled;
  const room = max === null ? Infinity : max - items.length;
  const done = (run: () => void) => { setOpen(null); run(); };
  return (
    <>
      <div className="b2-slots">
        {items.map((p, i) => (open === p.id ? (
          <div key={p.id} className="b2-slotbig" ref={show}>
            <button type="button" className="b2-slotimg" aria-label="Close" onClick={() => setOpen(null)}>
              {/* eslint-disable-next-line @next/next/no-img-element -- the host's own photos */}
              <img src={p.big ?? p.src} alt="" />
              <span aria-hidden="true"><Icon name="close" className="" /></span>
            </button>
            {p.caption && <p className="b2-small">{p.caption}</p>}
            <div className="b2-chips b2-slotacts">
              {onReplace && (
                <label className="b2-chip b2-chip-sm b2-chip-strong" style={{ cursor: "pointer" }}>
                  <Icon name="image" className="" />Replace
                  <input type="file" accept="image/*" hidden disabled={off} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) done(() => onReplace(i, f)); }} />
                </label>
              )}
              {onRemove && <button type="button" className="b2-chip b2-chip-sm" disabled={off} onClick={() => done(() => onRemove(i))}><Icon name="trash" className="" />{removeLabel}</button>}
              {actions?.(i).map((a) => <button key={a.label} type="button" className={`b2-chip b2-chip-sm${a.strong ? " b2-chip-strong" : ""}`} disabled={off} onClick={() => done(a.run)}><Icon name={/^show/i.test(a.label) ? "eye" : /hide/i.test(a.label) ? "close" : /swap/i.test(a.label) ? "images" : "star"} className="" />{a.label}</button>)}
            </div>
          </div>
        ) : (
          <button key={p.id} type="button" className="b2-slot" aria-label={`Photo ${i + 1}: see it big, replace or remove`} onClick={() => setOpen(p.id)}>
            {/* eslint-disable-next-line @next/next/no-img-element -- the host's own photos */}
            <img src={p.src} alt="" loading="lazy" />
            {p.badge && <span>{p.badge}</span>}
          </button>
        )))}
        {onUpload && room > 0 && (
          <label className="b2-slot b2-slotadd" data-off={off ? "" : undefined}>
            <Icon name="plus" className="" />{busy ? "Adding…" : "Upload"}
            <input type="file" accept="image/*" multiple hidden disabled={off} onChange={(e) => { const f = Array.from(e.target.files ?? []).slice(0, Math.min(room, 50)); e.target.value = ""; if (f.length) done(() => onUpload(f)); }} />
          </label>
        )}
      </div>
      {max !== null && <p className="b2-small">{items.length} of {max} {max === 1 ? "photo" : "photos"}{room <= 0 ? ": full." : "."}</p>}
    </>
  );
}
