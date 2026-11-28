"use client";

// The comments panel (owner, 28 Nov 2026): a "Comments · 12" button opens a
// sheet that slides up over the page and closes again, so comments no longer
// take the photos' space. It holds the whole event's comments, not one
// photo's. It opens from the photo wall and from the large photo view.
//
// The event's page frame traps anything fixed to the screen (it is a size
// container), so the sheet is placed on the page itself, in a copy of the
// event's colours and fonts taken from the page it opens from.

import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";

// A place on the page for the sheet that wears the event's own look.
export function makeSkinHost(from: HTMLElement | null): HTMLElement | null {
  const root = from?.closest<HTMLElement>(".ev-root");
  if (!root) return null;
  const host = document.createElement("div");
  host.className = `${root.closest("main")?.className ?? ""} ev-root ev-sheetHost`;
  host.style.cssText = root.style.cssText;
  const text = root.getAttribute("data-text");
  if (text !== null) host.setAttribute("data-text", text);
  host.setAttribute("data-border", "none");
  host.setAttribute("data-motion", "off");
  document.body.appendChild(host);
  return host;
}

export function CommentsButton({ count, sensitive, onClick, className = "ev-commentsPill" }: { count: number; sensitive: boolean; onClick: () => void; className?: string }) {
  const word = sensitive ? "Messages" : "Comments";
  return (
    <button type="button" className={className} onClick={onClick} aria-haspopup="dialog">
      <svg viewBox="0 0 24 24" width="1.25em" height="1.25em" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" /></svg>
      {count ? `${word} · ${count}` : sensitive ? "Share a message" : "Add a comment"}
    </button>
  );
}

export function CommentsSheet({ host, count, sensitive, onClose, children }: { host: HTMLElement; count: number; sensitive: boolean; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);
  return createPortal(
    <>
      <div className="ev-sheetBack" onClick={onClose} aria-hidden="true" />
      <div className="ev-sheet" role="dialog" aria-modal="true" aria-label={sensitive ? "Messages" : "Comments"}>
        <span className="ev-sheetGrip" aria-hidden="true" />
        <div className="ev-sheetHead">
          <strong>{sensitive ? "Messages" : "Comments"}{count ? ` · ${count}` : ""}</strong>
          <button type="button" className="ev-sheetClose" onClick={onClose} aria-label="Close comments">
            <svg viewBox="0 0 24 24" width="1.5em" height="1.5em" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
          </button>
        </div>
        <div className="ev-sheetBody">{children}</div>
      </div>
    </>,
    host,
  );
}
