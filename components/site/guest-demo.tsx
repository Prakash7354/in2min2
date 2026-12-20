"use client";

// "See what your guests get" on the website: the real envelope with a guest's
// name, then the real invitation page, with music, exactly as a guest gets it
// from the link. Closing it stops the music.

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import EventView from "@/components/event/event-view";
import { stopMusic } from "@/components/event/music";
import { Opening } from "@/components/event/opening";
import type { EventViewData } from "@/lib/event-view";
import { lockScroll } from "@/lib/scroll-lock";
import AppLink from "@/components/site/app-link";
import { Icon } from "@/components/icons";
import type { Lang } from "@/lib/i18n/locales";
import { sharedWords } from "@/lib/i18n/shared";

export function GuestDemoButton({ data, title, className, label, lang = "en", children }: { data: EventViewData; title: string; className?: string; label?: string; lang?: Lang; children: React.ReactNode }) {
  const w = sharedWords(lang).demo;
  const [step, setStep] = useState<"closed" | "envelope" | "page">("closed");
  const [now] = useState(() => Date.now());
  useEffect(() => {
    if (step === "closed") return;
    const unlock = lockScroll();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { stopMusic(); setStep("closed"); } };
    window.addEventListener("keydown", key);
    return () => { unlock(); window.removeEventListener("keydown", key); };
  }, [step]);
  const close = () => { stopMusic(); setStep("closed"); };
  return (
    <>
      <button type="button" className={className} aria-label={label} onClick={() => setStep("envelope")}>{children}</button>
      {/* Drawn at the top of the website, not where the button is: the home page's top section keeps its own layers, so the
          header and the foot bar sat over the demo and hid Close. ".s-site" keeps the website's button styles. */}
      {step !== "closed" && createPortal(
        <div className="s-demo" role="dialog" aria-modal="true" aria-label={w.title}>
          <div className="s-demo-page"><EventView data={data} view="page" heading="h2" now={now} /></div>
          {step === "page" && (
            <div className="s-demo-bar">
              <button type="button" className="s-btn s-btn-ghost-light" onClick={close}><Icon name="close" className="s-i" />{w.close}</button>
              <AppLink className="s-btn s-btn-go" href="/new" onClick={() => stopMusic()}><Icon name="pen" className="s-i" />{w.make}</AppLink>
            </div>
          )}
          {step === "envelope" && (
            // the tall envelope on the design's own table, as in the gallery (owner, 17 Dec 2026: the landscape one sat on a
            // plain cream screen in the hero's "See what your guests get"); memorials keep their calm envelope
            <Opening data={{ ...data, envelope: true, envShape: data.envShape || "portrait" }} title={title} to="Maya & family" id="site-demo" preview={() => setStep("page")} />
          )}
        </div>,
        document.querySelector(".s-site") ?? document.body,
      )}
    </>
  );
}
