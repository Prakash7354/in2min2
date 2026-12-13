"use client";
// A real PDF, built in this browser (12 Dec 2026) — see lib/pdf/programme-pdf.ts.
// Nothing is sent to or stored on the server; the file goes straight to the
// person's own device, the same way "Save all photos" already works.

import { useState } from "react";
import type { EventViewData } from "@/lib/event-view";
import type { ProgrammeCode } from "@/lib/pdf/programme-pdf";

export function ExportPdfButton({ data, title, code, name, className = "" }: {
  data: EventViewData; title: string; code: ProgrammeCode; name: string; className?: string;
}) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");

  const run = async () => {
    setState("busy");
    try {
      const { buildProgrammePdf } = await import("@/lib/pdf/programme-pdf");
      const bytes = await buildProgrammePdf(data, title, code);
      const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
      const file = new File([blob], `${name}-programme.pdf`, { type: "application/pdf" });
      // Sharing can be refused (some browsers, once building has taken a few
      // seconds) or closed by the person. Neither means the PDF failed.
      let shared = false;
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: `${name} programme` });
          shared = true;
        } catch (err) {
          if ((err as Error).name === "AbortError") { setState("idle"); return; }
        }
      }
      if (!shared) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url; a.download = file.name; a.click();
        setTimeout(() => URL.revokeObjectURL(url), 10_000);
      }
      setState("done");
      setTimeout(() => setState("idle"), 2500);
    } catch (err) {
      console.error("PDF export failed", err);
      setState("error");
    }
  };

  return (
    <button type="button" onClick={run} disabled={state === "busy"}
      className={`no-print inline-flex min-h-11 items-center justify-center gap-2 rounded-full border-2 border-current px-5 font-bold ${className}`}>
      {state === "busy" ? "Making your PDF…" : state === "done" ? "Saved ✓" : state === "error" ? "Could not make the PDF — try again" : "Export as PDF (beta)"}
    </button>
  );
}
