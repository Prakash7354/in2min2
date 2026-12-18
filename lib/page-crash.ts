// When a page breaks in someone's browser (11 Dec 2026, owner's iPhone: "Try it free" gave "This page couldn't
// load"). After an update the old files are gone, so a page that was already open asks for one and fails
// (ChunkLoadError). Loading the page again fetches the new version.

export const isOldPage = (e: unknown) =>
  /ChunkLoadError|Failed to load chunk|Loading (CSS )?chunk|Importing a module script failed|dynamically imported module/i
    .test(e instanceof Error ? `${e.name} ${e.message}` : String(e));

const KEY = "in2min2.reloaded";
/** Loads the page again, at most once a minute so a real fault can't loop. */
export function reloadOnce(): boolean {
  try {
    if (Date.now() - Number(sessionStorage.getItem(KEY) ?? 0) < 60_000) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}

/** A short note for the owner's hourly alert email (app/api/report-error). */
export function sendReport(message: string) {
  const body = JSON.stringify({ where: location.pathname, message: message.slice(0, 600) });
  if (!navigator.sendBeacon?.("/api/report-error", new Blob([body], { type: "application/json" }))) {
    void fetch("/api/report-error", { method: "POST", body, keepalive: true }).catch(() => {});
  }
}

let reported = 0;
/** Plain words for the person; the technical detail goes to the owner's daily email, never the screen. */
export function problem(plain: string, detail: string): string {
  // A lost signal isn't a fault of ours, so it isn't reported.
  if (typeof window !== "undefined" && !/failed to fetch|load failed|networkerror/i.test(detail) && reported < 3) {
    reported++;
    sendReport(`${plain} | ${detail}`);
  }
  return plain;
}
