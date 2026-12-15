"use client";

// "See it before you send" in a real photo of a phone in two hands (owner,
// 13 Dec 2026): the message as it
// arrives, then its envelope opening, then the invitation. It plays once when
// it comes on screen; the three steps can be tapped at any time. Phones set to
// reduce motion stay on the message until a step is tapped.
//
// Two saved pictures, both to remake if the sample's name, date, place or colours
// change: see-before-send.jpg (the link's picture) and see-before-send-photo.jpg
// (the photo with the message already on the phone's screen). The photo is from
// Canva Pro: its licence allows it on the website only as part of our design and
// under 480,000 pixels, so never serve the bare photo (docs/reference/site-images.md).

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import EventView from "@/components/event/event-view";
import { Opening } from "@/components/event/opening";
import { Icon, type IconName } from "@/components/icons";
import { PhoneChrome } from "@/components/site/phone-chrome";
import type { EventViewData } from "@/lib/event-view";

// The phone's screen in the 600 x 628 photo: top left, top right, bottom right,
// bottom left. Our 240 x 508 screen is bent to fit those four points.
const CORNERS: [number, number][] = [[260, 24], [480, 39], [375.7, 529.7], [148.7, 472]];
const W = 240, H = 508;

function fit([p0, p1, p2, p3]: [number, number][]): string {
  const dx1 = p1![0] - p2![0], dx2 = p3![0] - p2![0], dx3 = p0![0] - p1![0] + p2![0] - p3![0];
  const dy1 = p1![1] - p2![1], dy2 = p3![1] - p2![1], dy3 = p0![1] - p1![1] + p2![1] - p3![1];
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / det, h = (dx1 * dy3 - dx3 * dy1) / det;
  const a = p1![0] - p0![0] + g * p1![0], b = p3![0] - p0![0] + h * p3![0];
  const d = p1![1] - p0![1] + g * p1![1], e = p3![1] - p0![1] + h * p3![1];
  return `matrix3d(${a / W},${d / W},0,${g / W},${b / H},${e / H},0,${h / H},0,0,1,0,${p0![0]},${p0![1]},0,1)`;
}
const BEND = fit(CORNERS);

const STEPS: [IconName, string][] = [["message", "The message"], ["envelope", "The envelope"], ["image", "The invitation"]];
const STEPS_NE = ["सन्देश", "खाम", "निमन्त्रणा"];
const QUERY = "(prefers-reduced-motion: reduce)";
const watch = (cb: () => void) => { const m = window.matchMedia(QUERY); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); };

export function SeeBeforeSend({ data, title, line, now, lang = "en" }: { data: EventViewData; title: string; line: string; now: number; lang?: "en" | "ne" | "hi" | "pa" }) {
  const ne = lang === "ne";
  const still = useSyncExternalStore(watch, () => window.matchMedia(QUERY).matches, () => true);
  const spot = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);        // the sheet's width over the photo's 600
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
    const size = new ResizeObserver(([e]) => setScale(e!.contentRect.width / 600));
    if (sheet.current) size.observe(sheet.current);
    return () => { soon.disconnect(); seen.disconnect(); size.disconnect(); };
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
            <button type="button" aria-pressed={step === i} onClick={() => show(i)}><Icon name={icon} className="" /><span>{i + 1}. {ne ? STEPS_NE[i] : label}</span></button>
          </li>
        ))}
      </ol>
      <div ref={spot} className="s-seephoto">
        <div ref={sheet} className="s-seesheet">
          {/* eslint-disable-next-line @next/next/no-img-element -- a small saved picture, already sized */}
          <img src="/site/see-before-send-photo.jpg" alt={ne ? "दुवै हातमा समातिएको फोनमा आइपुगेको in2min2 निमन्त्रणा" : "An in2min2 invitation arriving on a phone held in two hands"} width={600} height={628} loading="lazy" />
          {scale > 0 && (
            <div className="s-seestage" style={{ transform: `scale(${scale})` }}>
              <div className="s-photoscreen" style={{ transform: BEND }}>
                {step === 0 ? (
                  <div className="s-seechat">
                    <button type="button" className="s-seebubble" onClick={() => show(1)} aria-label="Open the message">
                      {/* eslint-disable-next-line @next/next/no-img-element -- a small saved picture, already sized */}
                      <img src="/site/see-before-send.jpg" alt="The invitation’s picture in a message" width={1200} height={630} loading="lazy" />
                      <span><b>{title}</b><small>{line}</small><small>in2min2.com</small></span>
                      <em>Please tap to open: <u>in2min2.com/birthday/priya</u></em>
                    </button>
                    <p aria-hidden="true">{ne ? "सन्देशमा थिच्नुहोस्" : "Tap the message"}</p>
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
                <PhoneChrome bg={step === 0 ? "#efeae2" : step === 1 ? "#2a1022" : data.palette.bg} battery={76} />
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
