"use client";

// Back to where they came from (owner, 10 Dec 2026): the builder, or the day
// page, never the envelope opening again.

import { useRouter } from "next/navigation";
import { openedKey } from "@/lib/event-view";

export function BackButton({ id, href, builder }: { id: string; href: string; builder: boolean }) {
  const router = useRouter();
  function back() {
    if (window.history.length > 1) { window.history.back(); return; }
    try { for (const stage of ["", ":live", ":after"]) sessionStorage.setItem(openedKey(id + stage), "1"); } catch { /* fine */ }
    router.push(builder ? "/new" : href);
  }
  return (
    <button type="button" onClick={back} className="pp-back">
      ‹ {builder ? "Back to the builder" : "Back"}
    </button>
  );
}
