"use client";

// in2min2 as an app on the home screen (a "web app": no app store). Used by
// the host's builder at /new only; guests' pages never offer to install.
//
// - startPwa(): once per page load. Registers the tiny service worker (shows
//   a calm offline page, nothing more) and catches the browser's own "install"
//   offer (Android, Chrome and Edge on laptops) so our button can use it. On
//   iPhone there is no such offer, so we show the Share-menu steps instead.
// - useInstall(): what the screens need to decide what to show.

import { useSyncExternalStore } from "react";
import { keepMySavedData } from "@/lib/persist-storage";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
export type Platform = "ios" | "android" | "desktop";

let offer: InstallEvent | null = null;
let installedNow = false;
let started = false;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((f) => f());

export function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

function platformNow(): Platform {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) return "ios";
  if (/Android/.test(ua)) return "android";
  return "desktop";
}

export function startPwa(): void {
  if (started || typeof window === "undefined") return;
  started = true;
  window.addEventListener("beforeinstallprompt", (e) => {
    if (platformNow() === "ios") return;   // iPhones have no install offer; show the Share-menu steps
    e.preventDefault();          // we show our own button, once the host is signed in
    offer = e as InstallEvent;
    tell();
  });
  window.addEventListener("appinstalled", () => { offer = null; installedNow = true; tell(); });
  // Installed: the browser can keep the saved data quietly.
  if (isStandalone()) keepMySavedData();
  if ("serviceWorker" in navigator) {
    const register = () => { navigator.serviceWorker.register("/sw.js", { scope: "/new" }).catch(() => {}); };
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }
}

export async function installNow(): Promise<"accepted" | "dismissed" | "unavailable"> {
  if (!offer) return "unavailable";
  const o = offer;
  offer = null;
  tell();
  await o.prompt();
  const { outcome } = await o.userChoice;
  return outcome;
}

export type InstallState = {
  platform: Platform;
  installed: boolean;     // already running as an app, or just installed
  canPrompt: boolean;     // the browser has an install button for us
};

function snapshot(): string {
  return `${platformNow()}|${isStandalone() || installedNow ? 1 : 0}|${offer ? 1 : 0}`;
}

export function useInstall(): InstallState | null {
  const s = useSyncExternalStore(
    (fn) => { listeners.add(fn); return () => { listeners.delete(fn); }; },
    snapshot,
    () => "",
  );
  if (!s) return null;                 // on the server, and before the page is ready
  const [platform, installed, can] = s.split("|");
  return { platform: platform as Platform, installed: installed === "1", canPrompt: can === "1" };
}
