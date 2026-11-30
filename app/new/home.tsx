"use client";

// The event Home (CONCEPT 7e): the event at the top, floating, with what
// state it's in; then big tiles with live numbers, each opening one simple
// panel. One bright button at the bottom: Publish, Update or Share.

import type { CSSProperties, ReactNode } from "react";
import { motion } from "motion/react";
import EventView from "@/components/event/event-view";
import { Icon, type IconName } from "@/components/icons";
import { eventType, paletteFor, TOGGLES } from "@/lib/catalog";
import { missingForPublish, toViewData, unpublishedChanges } from "@/lib/draft";
import { formatDate, formatTime } from "@/lib/event-view";
import { totals } from "../builder/replies";
import { useB2 } from "./context";
import { TYPE_ART } from "./kinds";
import type { Panel } from "./nav";
import { YourEventsChip } from "./events";
import { InstallNudge } from "./install";
import { TopButtons } from "./sheets";
import { BottomBar, Hint, markHint, PANEL_HUE, spring, useHint } from "./ui";

export function Home() {
  const b = useB2();
  const { d, now } = b;
  const t = eventType(d.eventType);
  const art = TYPE_ART[d.eventType ?? ""];
  const p = paletteFor(d.palette, d.customColor);
  const live = !!d.eventId;
  const changed = unpublishedChanges(d);
  const missing = missingForPublish(d);
  const when = [d.date && formatDate(d.date, false), d.startTime && formatTime(d.startTime)].filter(Boolean).join(" · ");
  const r = b.replies.rows ? totals(b.replies.rows) : null;
  const onWall = b.photos.rows?.filter((x) => x.status === "shown").length ?? null;
  const plan = [...d.functions].filter((f) => f.title.trim()).sort((a, c) => `${a.date || d.date}${a.time}`.localeCompare(`${c.date || d.date}${c.time}`));
  const on = TOGGLES.filter((x) => x.scales.includes(d.scale) && d.toggles[x.key]).length;
  const people = [d.stars.names, ...d.family.map((f) => f.names)].filter((x) => x.trim()).length;
  // One hand at a time: the words first, then Publish.
  const wordsSeen = !useHint("home-words");

  const primary = !live
    ? { label: "Publish", icon: "check" as IconName, run: () => b.open("publish") }
    : changed
      ? { label: b.pub.busy ? "Updating…" : "Update my page", icon: "check" as IconName, run: () => (missing.length || !d.checked ? b.open("publish") : void b.publish()) }
      : { label: "Share", icon: "share" as IconName, run: () => b.openSheet("share") };

  return (
    <>
      <header className="b2-top b2-appbar">
        <span className="b2-brand">in2min2</span>
        <TopButtons />
      </header>
      <main className="b2-screen" style={{ gap: 18 }}>
        <YourEventsChip />
        <motion.section className="b2-card b2-hero" initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={spring}>
          <div style={{ display: "grid", gap: 10, alignContent: "start", minWidth: 0 }}>
            <span className="b2-status" data-state={!live ? "draft" : changed ? "changed" : "live"}>
              <i aria-hidden="true" />{!live ? "Not published yet" : changed ? "Changes not live" : "Live"}
            </span>
            <h1 className="b2-h2" style={{ overflowWrap: "anywhere" }}>{d.title || t?.label || "Your event"}</h1>
            <p className="b2-small">{[when || "Date to be set", d.venueName].filter(Boolean).join(" · ")}</p>
            {art && t && (
              <span className="b2-small" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <span className="b2-dot" style={{ background: `linear-gradient(135deg, ${art.from}, ${art.to})` }} aria-hidden="true"><Icon name={art.icon} className="" /></span>
                {t.label}
              </span>
            )}
          </div>
          <button type="button" className="b2-stage b2-cardbtn" style={{ padding: 0 }} onClick={() => b.open("preview")} aria-label="See it as guests will, full-screen">
            <span className="b2-float" style={{ width: "100%" }}><EventView data={toViewData(d)} view="card" now={now} thumb /></span>
          </button>
        </motion.section>

        {b.pub.note && <p className="b2-note">{b.pub.note}</p>}
        <InstallNudge />
        {!live && missing.length > 0 && (
          <button type="button" className="b2-note b2-notebtn" data-tone="warn" onClick={() => b.goToMissing()}>
            <span><strong>Still needed to publish:</strong> {missing.map((m) => m.text.toLowerCase()).join(", ")}.</span>
            <Icon name="next" className="size-5" />
          </button>
        )}

        <div className="b2-bento">
          <Tile span icon="pen" label="Invitation words" delay={0.04} panel="words" hint={!live ? { id: "home-words", label: "Check your words" } : undefined}
            line={b.ai.busy === "all" ? "Generating text…" : d.wordsBy === "ai" ? "AI-generated. Tap to review and edit." : d.wordsBy === "host" ? "Written by you. Tap to edit." : "Default text. Generate better wording with AI."}>
            {d.wordsBy !== "ai" && d.wordsBy !== "host" && <span className="b2-tagline"><Icon name="sparkle" className="" />AI assistant</span>}
          </Tile>
          <Tile icon="message" label="Replies" delay={0.08} panel="replies"
            big={r ? String(r.coming) : undefined} tag={b.replies.fresh ? `+${b.replies.fresh} new` : undefined}
            line={!d.toggles.rsvp ? "Switched off" : r ? `coming · ${r.maybe} maybe` : live ? (b.session ? "Loading…" : "Sign in to see") : "Open once published"} />
          <Tile icon="images" label="Photos" delay={0.12} panel="photos"
            big={onWall !== null ? String(onWall) : undefined} tag={b.photos.needsYou ? `${b.photos.needsYou} need you` : undefined}
            line={!d.toggles.photo_wall ? "Switched off" : onWall !== null ? "on the wall" : live ? (b.session ? "Loading…" : "Sign in to see") : "Try the photo wheel now"} />
          <Tile span icon="envelope" label="Who's invited" delay={0.1} panel="guests"
            line={(d.inviteWay ?? (d.scale === "community" ? "open" : "personal")) === "personal" ? "Personal invitations: each guest's name on their envelope"
              : d.inviteWay === "shared" ? "One shared link for family and friends" : "An open invitation for anyone"} />
          <Tile span icon="calendar" label="When and where" delay={0.16} panel="details"
            line={[when || "Add the date", d.venueName || "Add the place"].join(" · ")} />
          <Tile span icon="megaphone" label="Announce" delay={0.18} panel="announce"
            line={live ? "Tell guests news: running late, car park full, a weather plan" : "Short updates for guests, once your page is published"} />
          <Tile icon="clock" label={d.scale === "community" ? "Programme" : "Day plan"} delay={0.2} panel="plan"
            big={plan.length ? String(plan.length) : undefined}
            line={plan.length ? `first: ${plan[0].title}` : "Add what happens when"} />
          <Tile icon="palette" label="Look" delay={0.24} panel="look">
            <span style={{ display: "flex", gap: 6 }} aria-hidden="true">
              {[p.main, p.accent, p.soft].map((c, i) => <i key={i} className="b2-swatch" style={{ background: c }} />)}
            </span>
          </Tile>
          <Tile icon="people" label={d.scale === "community" ? "Organiser" : "People"} delay={0.28} panel="people"
            line={d.scale === "community" ? (d.organiserName || "Who's organising") : people ? `${people} ${people === 1 ? "name" : "names"} on the page` : "Names and family"} />
          <Tile icon="switches" label="Settings" delay={0.32} panel="settings"
            line={`${on} switched on · ${d.isPrivate ? "private" : "public"}`} />
        </div>
      </main>
      <BottomBar>
        <button type="button" className="b2-btn b2-primary b2-block" onClick={() => { markHint("home-publish"); primary.run(); }} disabled={b.pub.busy}
          style={{ position: "relative" }}>
          <Icon name={primary.icon} className="" />{primary.label}
          {!live && wordsSeen && <Hint id="home-publish" label="When you’re happy" style={{ right: 18, bottom: 6 }} />}
        </button>
      </BottomBar>
    </>
  );
}

function Tile({ icon, label, big, line, tag, span, panel, delay, children, hint }: {
  icon: IconName; label: string; big?: string; line?: string; tag?: string; span?: boolean;
  panel: Panel; delay: number; children?: ReactNode; hint?: { id: string; label: string };
}) {
  const b = useB2();
  const colour = PANEL_HUE[panel];
  return (
    <motion.button type="button" className="b2-tile" data-span={span ? "2" : undefined} onClick={() => { if (hint) markHint(hint.id); b.open(panel); }}
      style={{ "--b2-hue": colour } as CSSProperties}
      initial={{ y: 22, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ ...spring, delay }} whileTap={{ scale: 0.97 }}>
      {tag && <span className="b2-tag">{tag}</span>}
      {hint && <Hint id={hint.id} label={hint.label} style={{ right: 16, top: 12 }} />}
      <span className="b2-ico" style={{ background: `linear-gradient(135deg, ${colour}, color-mix(in srgb, ${colour} 55%, #000))` }} aria-hidden="true">
        <Icon name={icon} className="" />
      </span>
      <span style={{ display: "grid", gap: 4 }}>
        {big && <span className="b2-big">{big}</span>}
        <strong style={{ fontSize: 19 }}>{label}</strong>
        {line && <span className="b2-small">{line}</span>}
        {children}
      </span>
    </motion.button>
  );
}
