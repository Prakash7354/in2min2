"use client";

// What a visitor sees if a page breaks (app/error.tsx, app/global-error.tsx). A page left open across an update
// just loads again by itself. Styles are inline: global-error gets none of the site's CSS.

import { useEffect } from "react";
import { isOldPage, reloadOnce, sendReport } from "@/lib/page-crash";

export default function CrashScreen({ error }: { error: unknown }) {
  useEffect(() => {
    if (isOldPage(error) && reloadOnce()) return;
    console.error(error);
    sendReport(error instanceof Error ? `${error.name}: ${error.message}` : String(error));
  }, [error]);

  return (
    <main style={{ minHeight: "100dvh", display: "grid", placeContent: "center", justifyItems: "center", gap: 14, padding: 24, textAlign: "center", background: "#FBF7EE", color: "#1b1a2e", fontFamily: "system-ui, sans-serif" }}>
      <h1 style={{ margin: 0, fontSize: 24 }}>One moment</h1>
      <p style={{ margin: 0, maxWidth: "32ch", lineHeight: 1.5 }}>This page didn’t load properly. Tap the button to load it again.</p>
      <button type="button" onClick={() => window.location.reload()} style={{ minHeight: 52, padding: "0 30px", border: 0, borderRadius: 18, background: "#c9a24b", color: "#1b1a2e", font: "700 17px system-ui, sans-serif", cursor: "pointer" }}>
        Load again
      </button>
    </main>
  );
}
