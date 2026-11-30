// Asks the browser to keep this site's saved data (a host's draft, a guest's
// photos waiting to send) instead of clearing it when the phone is short of
// space, or, in Safari, after about a week unused. Chrome and Safari answer
// quietly; Firefox would put a question on the person's screen, so it is left
// out. Callers ask only when there is something worth protecting. Safe to
// call many times.

let asked = false;

export function keepMySavedData(): void {
  if (asked || typeof navigator === "undefined" || !navigator.storage?.persist || /Firefox/.test(navigator.userAgent)) return;
  asked = true;
  void navigator.storage.persist().catch(() => {});
}
