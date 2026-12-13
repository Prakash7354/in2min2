"use client";

// Put in2min2 on the home screen (a web app: no app store). Two places, both
// only once the host is signed in, because on an iPhone the installed app
// starts with its own empty storage and the host's events must already be
// in their account:
//   InstallRow    in "You": always there, with the steps for this device.
//   InstallNudge  on Home, once the first event is live: one quiet line,
//                 shown once ("Not now" hides it for good; the row stays).
// Removing it is the phone's own way (press and hold, Remove); we only say so.

import { useState } from "react";
import { QrCode } from "@/components/qr-code";
import { Icon } from "@/components/icons";
import { installNow, useInstall, type Platform } from "@/lib/pwa";
import { useB2 } from "./context";
import { markHint, useHint } from "./ui";

// The address the QR code opens on the other device.
const OPEN_ADDRESS = "https://in2min2.com/new";

function steps(platform: Platform): string[] {
  if (platform === "ios") return [
    "Tap the **Share** button (the square with an arrow) at the bottom of Safari.",
    "Scroll down and tap **Add to Home Screen**.",
    "Tap **Add**. The in2min2 icon now sits with your other apps.",
  ];
  if (platform === "android") return [
    "Tap the **⋮** menu at the top right of your browser.",
    "Tap **Install app** or **Add to Home screen**.",
    "Tap **Install** or **Add**. The in2min2 icon now sits with your other apps.",
  ];
  return [
    "In **Chrome** or **Edge**, click the small install icon at the right end of the address bar.",
    "In **Safari**, choose **File**, then **Add to Dock**.",
    "It then opens in its own window, like any program on your computer.",
  ];
}

function Bold({ text }: { text: string }) {
  return <>{text.split(/(\*\*[^*]+\*\*)/g).map((x, i) => (x.startsWith("**") ? <strong key={i} style={{ color: "var(--b2-text)" }}>{x.slice(2, -2)}</strong> : x))}</>;
}

export function InstallRow() {
  const b = useB2();
  const inst = useInstall();
  const [open, setOpen] = useState(false);
  if (!b.session || !inst || inst.installed) return null;

  const desktop = inst.platform === "desktop";
  async function add() {
    if (inst?.canPrompt) { const r = await installNow(); if (r === "accepted") markHint("install"); }
    else setOpen((o) => !o);
  }
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <button type="button" className="b2-row" onClick={() => void add()} aria-expanded={inst.canPrompt ? undefined : open}>
        <span className="b2-ico b2-ico-soft" aria-hidden="true"><Icon name={desktop ? "layout" : "phone"} className="" /></span>
        <span className="b2-grow">
          <strong>{desktop ? "Add in2min2 to this computer" : "Add in2min2 to your home screen"}</strong>
          <small>Opens like an app, with its own icon. Nothing to download from a shop.</small>
        </span>
        <Icon name={inst.canPrompt ? "plus" : open ? "minus" : "next"} className="size-5" />
      </button>
      {open && !inst.canPrompt && (
        <div className="b2-note" data-tone="info" style={{ display: "grid", gap: 10 }}>
          <ol style={{ margin: 0, paddingLeft: 22, display: "grid", gap: 8, listStyle: "decimal" }}>
            {steps(inst.platform).map((s, i) => <li key={i}><Bold text={s} /></li>)}
          </ol>
          <p className="b2-small b2-tip"><Icon name="phone" className="" />To take it off later, press and hold the icon, then choose <strong style={{ color: "var(--b2-text)" }}>Remove</strong>. Your events stay safe in your account.</p>
        </div>
      )}
      {desktop && (
        <div className="b2-note" style={{ display: "flex", gap: 14, alignItems: "center" }}>
          <QrCode text={OPEN_ADDRESS} label="Scan with your phone to open in2min2" className="size-28 shrink-0 rounded-lg" />
          <p className="b2-small b2-tip" style={{ flex: 1 }}><Icon name="qr" className="" />
            <strong style={{ color: "var(--b2-text)" }}>Use your phone too?</strong> Scan this to open in2min2 there. Sign in with the same email and all your events are waiting.
          </p>
        </div>
      )}
    </div>
  );
}

export function InstallNudge() {
  const b = useB2();
  const inst = useInstall();
  const fresh = useHint("install");
  if (!b.session || !b.d.eventId || !inst || inst.installed || inst.platform === "desktop" || !fresh) return null;
  return (
    <div className="b2-note" data-tone="info" style={{ display: "grid", gap: 10 }}>
      <span><strong>Keep your events one tap away.</strong> Add in2min2 to your home screen. No app store, and you can remove it any time.</span>
      <span style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button type="button" className="b2-chip b2-chip-sm b2-chip-strong"
          onClick={() => { if (inst.canPrompt) void installNow().then(() => markHint("install")); else b.openSheet("account"); }}>
          <Icon name="phone" className="" />{inst.canPrompt ? "Add it" : "Show me how"}
        </button>
        <button type="button" className="b2-chip b2-chip-sm" onClick={() => markHint("install")}>Not now</button>
      </span>
    </div>
  );
}
