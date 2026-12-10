"use client";

// Back to where they came from (owner, 10 Dec 2026): the builder, or the day
// page, never the envelope opening again.

import { useRouter } from "next/navigation";
import { openedKey } from "@/lib/event-view";

export function BackButton({ id, href, builder }: { id: string; href: string; builder: boolean }) {
  const router = useRouter();
  function back() {
    if (window.history.length > 1) { window.history.back(); return; }
    try { sessionStorage.setItem(openedKey(id), "1"); } catch { /* fine */ }
    router.push(builder ? "/new" : href);
  }
  return (
    <button type="button" onClick={back} className="inline-flex min-h-11 items-center rounded-full bg-card px-5 font-bold ring-1 ring-line">
      {builder ? "Back to the builder" : "Back"}
    </button>
  );
}
