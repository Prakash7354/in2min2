// Keeps the page still behind a full-screen window (the website's guest demo,
// the envelope, the photo viewer, the builder's sheets).
//
// Why it's one shared helper (28 Nov 2026): each window used to save the page's
// scroll setting, lock it, and put the saved setting back. When two windows
// were open together (the demo and its envelope) the second one saved the
// first one's "locked" and put that back, so the page stayed frozen after
// closing, on iPhone Safari until it was refreshed. Now the windows are
// counted, and the page is freed only when the last one closes.

let locks = 0;

export function lockScroll(): () => void {
  const html = document.documentElement;
  if (locks++ === 0) html.style.overflow = "hidden";
  let released = false;
  return () => {
    if (released) return;
    released = true;
    if (--locks <= 0) {
      locks = 0;
      html.style.removeProperty("overflow");
    }
  };
}

// A page brought back from the browser's back-forward memory, with nothing open
// on it, must never come back frozen.
if (typeof window !== "undefined") {
  window.addEventListener("pageshow", () => {
    if (locks === 0) document.documentElement.style.removeProperty("overflow");
  });
}
