"use client";

// "See it before you send" on one phone (owner, 13 Dec 2026): the message as it
// arrives, then its envelope opening, then the invitation. It plays once when
// it comes on screen; the three steps can be tapped at any time. Phones set to
// reduce motion stay on the message until a step is tapped. The message's
// picture is the real link picture, saved once (public/site/see-before-send.jpg):
// remake it if the sample's name, date, place or colours change.

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import EventView from "@/components/event/event-view";
import { Opening } from "@/components/event/opening";
import { Icon, type IconName } from "@/components/icons";
import { PhoneChrome } from "@/components/site/phone-chrome";
import type { EventViewData } from "@/lib/event-view";

const STEPS: [IconName, string][] = [["message", "The message"], ["envelope", "The envelope"], ["image", "The invitation"]];
const QUERY = "(prefers-reduced-motion: reduce)";
const watch = (cb: () => void) => { const m = window.matchMedia(QUERY); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); };

export function SeeBeforeSend({ data, title, line, now }: { data: EventViewData; title: string; line: string; now: number }) {
  const still = useSyncExternalStore(watch, () => window.matchMedia(QUERY).matches, () => true);
  const spot = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);       // close enough to draw the invitation
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);
  const [round, setRound] = useState(0);         // a fresh envelope each time it is chosen
  const [mine, setMine] = useState(false);       // the visitor has taken over

  useEffect(() => {
    const el = spot.current;
    if (!el) return;
    const soon = new IntersectionObserver(([e]) => { if (e!.isIntersecting) setNear(true); }, { rootMargin: "500px" });
    const seen = new IntersectionObserver(([e]) => setVisible(e!.isIntersecting), { threshold: 0.6 });
    soon.observe(el);
    seen.observe(el);
    return () => { soon.disconnect(); seen.disconnect(); };
  }, []);

  useEffect(() => {
    if (step !== 0 || !visible || mine || still) return;
    const t = window.setTimeout(() => setStep(1), 3200);
    return () => window.clearTimeout(t);
  }, [step, visible, mine, still]);

  const show = (i: number) => { setMine(true); setStep(i); if (i === 1) setRound((r) => r + 1); };
  const opens = !still && (mine || visible);

  return (
    <>
      <ol className="s-seesteps">
        {STEPS.map(([icon, label], i) => (
          <li key={label}>
            <button type="button" aria-pressed={step === i} onClick={() => show(i)}><Icon name={icon} className="" /><span>{i + 1}. {label}</span></button>
          </li>
        ))}
      </ol>
      <div ref={spot} className="s-phone s-seephone">
        <div className="s-phonescreen">
          {step === 0 ? (
            <div className="s-seechat">
              <button type="button" className="s-seebubble" onClick={() => show(1)} aria-label="Open the message">
                {/* eslint-disable-next-line @next/next/no-img-element -- a small saved picture, already sized */}
                <img src="/site/see-before-send.jpg" alt="The invitation’s picture in a message" width={1200} height={630} loading="lazy" />
                <span><b>{title}</b><small>{line}</small><small>in2min2.com</small></span>
                <em>Please tap to open: <u>in2min2.com/birthday/priya</u></em>
              </button>
              <p aria-hidden="true">Tap the message</p>
            </div>
          ) : near && (
            <>
              <div className="s-seecard"><EventView data={data} view="card" heading="h2" now={now} /></div>
              {step === 1 && (
                <Opening key={round} data={{ ...data, envelope: true, envShape: "portrait", envColour: "royal_red", music: null }} title={data.copy.card_headline}
                  to="Sam and family" id={`see-${round}`} embedded autoOpen={opens ? 1500 : undefined} onDone={() => setStep(2)} />
              )}
            </>
          )}
        </div>
        <PhoneChrome bg={step === 0 ? "#efeae2" : step === 1 ? "#2a1022" : data.palette.bg} battery={76} />
      </div>
    </>
  );
}
