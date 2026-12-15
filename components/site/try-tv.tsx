"use client";

// "Try it on a TV" (owner, 29 Nov 2026): the wheel on a TV and a phone side by
// side, with the addresses to copy. It is the real thing: anyone can open
// in2min2.com/tv on a TV or laptop, type `demo`, then open in2min2.com/e/demo
// on a phone and tap a sample picture (lib/tv-demo.ts, 0019). The TV and phone
// pictures here are drawings of that, so the page stays light.

import Link from "next/link";
import { useState } from "react";
import { QrCode } from "@/components/qr-code";
import { PhoneChrome } from "@/components/site/phone-chrome";
import { WheelDemo } from "@/components/site/wheel-demo";
import { copyLink } from "@/lib/share";
import { DEMO_CODE, DEMO_PICS } from "@/lib/tv-demo";
import { Icon } from "@/components/icons";
import type { Lang } from "@/lib/i18n/locales";

// The visitor's words (the TV and phone pictures show the real demo pages, which are English).
const EN = { copy: "Copy", copied: "Copied ✓", copyLabel: (t: string) => `Copy ${t}`, start: "Start the live demo",
  s1: "On a TV, open its Internet or Browser app and type", s2a: "Type the code", s2b: "and press", or: "or", s2end: ".",
  s3a: "On your phone, go to", s3b: "or scan this code.", s4: "Tap a picture. It turns up on the TV in a few seconds.", s4b: "That is how it works on the day.",
  scan: "Scan to open the phone demo", tv: "Open the TV demo", phone: "Open the phone demo",
  wifi: "The TV and your phone do not need the same wifi. Each only needs internet.",
  sample: "Sample pictures only. Nothing you tap is kept for long, and nobody can add their own words or photos to the demo." };
const NE: typeof EN = { copy: "कपी", copied: "कपी भयो ✓", copyLabel: (t) => `${t} कपी गर्नुहोस्`, start: "लाइभ डेमो सुरु गर्नुहोस्",
  s1: "TV मा, त्यसको Internet वा Browser एप खोलेर यो टाइप गर्नुहोस्:", s2a: "कोड", s2b: "टाइप गर्नुहोस् र", or: "वा", s2end: " थिच्नुहोस्।",
  s3a: "आफ्नो फोनमा", s3b: "खोल्नुहोस् वा यो कोड स्क्यान गर्नुहोस्।", s4: "कुनै तस्बिरमा थिच्नुहोस्। केही सेकेन्डमै TV मा देखिन्छ।", s4b: "कार्यक्रमको दिन पनि यसरी नै काम गर्छ।",
  scan: "फोन डेमो खोल्न स्क्यान गर्नुहोस्", tv: "TV डेमो खोल्नुहोस्", phone: "फोन डेमो खोल्नुहोस्",
  wifi: "TV र तपाईंको फोन एउटै wifi मा हुनु पर्दैन। दुवैलाई इन्टरनेट मात्र चाहिन्छ।",
  sample: "नमुना तस्बिर मात्र। तपाईंले थिचेको कुरा धेरै समय राखिँदैन, र डेमोमा कसैले आफ्नै शब्द वा फोटो थप्न सक्दैन।" };

const TV = "in2min2.com/tv";
const PHONE = `in2min2.com/e/${DEMO_CODE}`;

function CopyChip({ text, copy, big, w = EN }: { text: string; copy: string; big?: boolean; w?: typeof EN }) {
  const [done, setDone] = useState(false);
  return (
    <span className={`s-copychip${big ? " s-copychip-big" : ""}`}>
      <code>{text}</code>
      <button type="button" onClick={async () => { if ((await copyLink(copy)) !== "failed") { setDone(true); window.setTimeout(() => setDone(false), 1800); } }}
        aria-label={w.copyLabel(text)}>{done ? w.copied : w.copy}</button>
    </span>
  );
}

// lazy: the live wheel starts only when the visitor taps Start (the home page keeps its weight low; /try starts at once).
export function TryTv({ vars, lazy = false, lang = "en" }: { vars: React.CSSProperties; lazy?: boolean; lang?: Lang }) {
  const w = lang === "ne" ? NE : EN;
  const [on, setOn] = useState(!lazy);
  return (
    <div className="s-try">
      <div className="s-trystage">
        <div className="s-tv">
          <div className="s-tvscreen">
            {on ? <WheelDemo vars={vars} tv /> : (
              <div className="s-tvposter">
                <div className="s-tvposter-pics" aria-hidden="true">
                  {["w-mist-s", "harisita-s", "w-cake-s"].map((id) => (
                    // eslint-disable-next-line @next/next/no-img-element -- small fixed sample pictures
                    <img key={id} src={`/site/${id}.jpg`} alt="" width={160} height={240} loading="lazy" decoding="async" />
                  ))}
                </div>
                <button type="button" className="s-btn s-btn-go s-tvstart" onClick={() => setOn(true)}><span aria-hidden="true">▶</span> {w.start}</button>
              </div>
            )}
            <span className="s-tvurl" aria-hidden="true">{TV} <b>{DEMO_CODE}</b></span>
            <div className="s-tvqr" aria-hidden="true">
              <QrCode text={`https://${PHONE}`} className="block w-full" />
              <span>Send a picture</span>
            </div>
          </div>
          <div className="s-tvstand" aria-hidden="true" />
        </div>
        <div className="s-phone s-tryphone" aria-hidden="true">
          <div className="s-phonescreen s-tryscreen">
            <p className="s-tryph1">Send a picture to the TV</p>
            <div className="s-trygrid">
              {DEMO_PICS.slice(0, 9).map(([id], i) => (
                // eslint-disable-next-line @next/next/no-img-element -- small fixed sample pictures
                <img key={id} src={`/site/${id}.jpg`} alt="" width={120} height={120} data-tap={i === 4 ? "" : undefined} />
              ))}
            </div>
            <p className="s-trysent">Sent! Look at the TV.</p>
            <PhoneChrome bg="#fff9ef" battery={72} />
          </div>
        </div>
      </div>

      <div className="s-trybox">
        <ol className="s-trysteps">
          <li><span>1</span><div><Icon name="tv" className="s-i" /> {w.s1} <CopyChip text={TV} copy={`https://${TV}`} big w={w} /></div></li>
          <li><span>2</span><div><Icon name="pen" className="s-i" /> {w.s2a} <CopyChip text={DEMO_CODE} copy={DEMO_CODE} big w={w} /> {w.s2b} <b>Photo wheel</b> {w.or} <b>Slideshow</b>{w.s2end}</div></li>
          <li><span>3</span><div><Icon name="phone" className="s-i" /> {w.s3a} <CopyChip text={PHONE} copy={`https://${PHONE}`} big w={w} /> {w.s3b}</div></li>
          <li><span>4</span><div><Icon name="image" className="s-i" /> {w.s4} <b>{w.s4b}</b></div></li>
        </ol>
        <div className="s-tryqr">
          <QrCode text={`https://${PHONE}`} className="block w-full" label={w.scan} />
        </div>
      </div>
      <div className="s-btnrow">
        <Link href={`/tv/${DEMO_CODE}`} target="_blank" className="s-btn s-btn-go"><Icon name="tv" className="s-i" />{w.tv}</Link>
        <Link href={`/e/${DEMO_CODE}`} target="_blank" className="s-btn s-btn-line"><Icon name="phone" className="s-i" />{w.phone}</Link>
      </div>
      <p className="s-small">{w.wifi}</p>
      <p className="s-small">{w.sample}</p>
    </div>
  );
}
