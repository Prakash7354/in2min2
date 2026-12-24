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
import { fill, sharedWords, type SharedWords } from "@/lib/i18n/shared";

// The words are in lib/i18n/shared.ts (tryTv); the TV and phone pictures show the real demo pages, which are English.
const TV = "in2min2.com/tv";
const PHONE = `in2min2.com/e/${DEMO_CODE}`;

function CopyChip({ text, copy, big, w }: { text: string; copy: string; big?: boolean; w: SharedWords["tryTv"] }) {
  const [done, setDone] = useState(false);
  return (
    <span className={`s-copychip${big ? " s-copychip-big" : ""}`}>
      <code>{text}</code>
      <button type="button" onClick={async () => { if ((await copyLink(copy)) !== "failed") { setDone(true); window.setTimeout(() => setDone(false), 1800); } }}
        aria-label={fill(w.copyLabel, { text })}>{done ? w.copied : w.copy}</button>
    </span>
  );
}

// lazy: the live wheel starts only when the visitor taps Start (the home page keeps its weight low; /try starts at once).
export function TryTv({ vars, lazy = false, lang = "en" }: { vars: React.CSSProperties; lazy?: boolean; lang?: Lang }) {
  const w = sharedWords(lang).tryTv;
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
                    <img key={id} src={`/site/${id}.webp`} alt="" width={160} height={240} loading="lazy" decoding="async" />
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
                <img key={id} src={`/site/${id}.webp`} alt="" width={120} height={120} data-tap={i === 4 ? "" : undefined} />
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
