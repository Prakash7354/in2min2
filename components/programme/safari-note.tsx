"use client";

// Safari ignores a page's own paper request ("A4 landscape"), so the folded card
// prints sideways only if the person ticks Landscape in Safari's print window
// (owner's Safari preview, 11 Dec 2026). Shown to Safari users only.

import { useSyncExternalStore } from "react";

const isSafari = () => {
  const ua = navigator.userAgent;
  return /safari/i.test(ua) && !/chrome|chromium|crios|fxios|edg|android/i.test(ua);
};
const never = () => () => {};

export function SafariNote({ folded }: { folded: boolean }) {
  const safari = useSyncExternalStore(never, isSafari, () => false);
  if (!safari) return null;
  return folded
    ? <p className="pp-how"><b>In Safari:</b> in the print window, choose <b>Landscape</b> before you print.</p>
    : <p className="pp-how"><b>In Safari:</b> in the print window, choose <b>Portrait</b> before you print.</p>;
}
