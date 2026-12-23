"use client";

// Welcome, the first time someone opens the builder (owner, 19 Nov 2026):
// what in2min2 does in one line, a button that plays what guests get (the
// envelope with their name, then the invitation, with music), and the three
// steps, each lit up in turn with a hand tapping it. Shown until they start.

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { Icon, type IconName } from "@/components/icons";
import { TapHand } from "@/components/tap-hand";
import { toViewData } from "@/lib/draft";
import { useB2 } from "./context";
import { GuestDemo, sampleWedding } from "./demo";
import { YourEventsRow } from "./events";
import { AccountButton } from "./sheets";
import { BottomBar, Brand, HAND, HeartEnvelope, Hint, markHint, ThemeButton } from "./ui";

export const WELCOMED = "welcome";

// "You're signed out" on the welcome page, until they start or sign in (23 Dec 2026).
const SIGNED_OUT = "in2min2.signedout";
export function markSignedOut() { try { sessionStorage.setItem(SIGNED_OUT, "1"); } catch { /* private mode */ } }
function wasSignedOut() { try { return sessionStorage.getItem(SIGNED_OUT) === "1"; } catch { return false; } }
function clearSignedOut() { try { sessionStorage.removeItem(SIGNED_OUT); } catch { /* fine */ } }

const STEPS: { icon: IconName; from: string; to: string; title: string; line: string }[] = [
  { icon: "cake", from: "#7a3a96", to: "#5b2a74", title: "Tap what you’re celebrating", line: "Birthday, wedding, Pasni, Lhosar, a party and more." },
  { icon: "message", from: "#2a8f99", to: "#1c6b73", title: "Answer a few quick questions", line: "Mostly taps, hardly any typing. The AI can write the words." },
  { icon: "share", from: "#2f8a62", to: "#1e5b43", title: "Share one link", line: "On WhatsApp or as a QR code. Replies and photos come back to you." },
];

export function Welcome() {
  const b = useB2();
  const [watching, setWatching] = useState(false);
  const [sample] = useState(() => toViewData(sampleWedding()));
  const start = () => { clearSignedOut(); markHint(WELCOMED); b.go({ screen: "what" }); };
  const signIn = () => { clearSignedOut(); b.askSignIn("Sign in to open your events and see your replies."); };
  const out = !b.session && wasSignedOut();
  return (
    <>
      <header className="b2-top b2-appbar">
        <Brand />
        <span style={{ display: "flex", gap: 8 }}><ThemeButton /><AccountButton /></span>
      </header>
      <section className="b2-screen b2-welcome">
        {out ? (
          <p className="b2-signedout" role="status"><Icon name="check" className="" />You’re signed out. Your events are safe in your account.</p>
        ) : <p className="b2-kicker">Welcome</p>}
        <h1 className="b2-h1">Invitations people love to open</h1>
        <p className="b2-lead">Make yours in about two minutes, on your phone. Free to start.</p>
        <YourEventsRow />

        <button type="button" className="b2-watch" onClick={() => { markHint("welcome-watch"); setWatching(true); }}>
          <HeartEnvelope />
          <span>
            <strong>See what your guests get</strong>
            <small>An envelope with their name on it, then your invitation, with music</small>
          </span>
          <span className="b2-watch-play" aria-hidden="true"><Icon name="play" className="" /></span>
          <Hint id="welcome-watch" label="Watch" />
        </button>

        <ol className="b2-wsteps" aria-label="How it works">
          {STEPS.map((s, i) => (
            <li key={s.title} className="b2-wstep" style={{ "--i": i } as CSSProperties}>
              <span className="b2-art" style={{ background: `linear-gradient(135deg, ${s.from}, ${s.to})` }} aria-hidden="true"><Icon name={s.icon} className="" /></span>
              <span><strong>{i + 1}. {s.title}</strong><small>{s.line}</small></span>
              <span className="b2-hint" data-kind="tap" aria-hidden="true"><span className="b2-hint-hand"><span className="b2-hint-ripple" /><TapHand fill={HAND} /></span></span>
            </li>
          ))}
        </ol>
      </section>
      <BottomBar>
        {b.session ? (
          <>
            <button type="button" className="b2-btn b2-primary b2-block" onClick={start}>Start a new event<Icon name="next" className="" /></button>
            <Link className="b2-btn b2-quiet" href="/new/guide">More about how it works</Link>
          </>
        ) : (
          <>
            <button type="button" className="b2-btn b2-primary b2-block" onClick={start}>Make a free invitation<Icon name="next" className="" /></button>
            <button type="button" className="b2-btn b2-quiet b2-block" onClick={signIn}><Icon name="user" className="" />Sign in to my events</button>
          </>
        )}
      </BottomBar>
      {watching && (
        <GuestDemo data={sample} title={sample.copy.card_headline || sample.title} to="Maya & family" now={b.now}
          onClose={() => setWatching(false)} action={{ label: "Make mine", run: () => { setWatching(false); start(); } }} />
      )}
    </>
  );
}
