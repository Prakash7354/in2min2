"use client";

// Safari ignores the page's own paper request ("A4 landscape") and placed the
// cards too high or cut them off in the owner's previews (11 Dec 2026), whatever
// we tried; Chrome prints them right. Shown to Safari users only.

import { useSyncExternalStore } from "react";

const isSafari = () => {
  const ua = navigator.userAgent;
  return /safari/i.test(ua) && !/chrome|chromium|crios|fxios|edg|android/i.test(ua);
};
const never = () => () => {};

export function SafariNote() {
  const safari = useSyncExternalStore(never, isSafari, () => false);
  if (!safari) return null;
  return <p className="pp-how"><b>Tip:</b> Safari can move or cut the page when it prints. For the best result, open this page in <b>Chrome</b> and print from there.</p>;
}
