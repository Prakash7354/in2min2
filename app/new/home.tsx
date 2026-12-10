"use client";

// The event Home (CONCEPT 7e): the event at the top, floating, with what
// state it's in; then big tiles with live numbers, each opening one simple
// panel. One bright button at the bottom: Publish, Update or Share.

import type { ReactNode } from "react";
import { motion } from "motion/react";
import EventView from "@/components/event/event-view";
import { Icon, type IconName } from "@/components/icons";
import { eventType, paletteFor, TOGGLES } from "@/lib/catalog";
import { missingForPublish, toViewData, unpublishedChanges } from "@/lib/draft";
import { daysUntil, formatDate, formatTime } from "@/lib/event-view";
import { totals } from "../builder/replies";
import { answerSlices, MiniDonut } from "./charts";
import { useB2 } from "./context";
import { TYPE_ART } from "./kinds";
import type { Panel } from "./nav";
import { YourEventsChip } from "./events";
import { InstallNudge } from "./install";
import { TopButtons } from "./sheets";
import { BottomBar, Brand, Hint, markHint, PANEL_HUE, PANEL_TONE, spring, TONE_GROUP, type Tone, toneStyle, useHint } from "./ui";

export function Home() {
  const b = useB2();
  const { d, now } = b;
  const t = eventType(d.eventType);
  const art = TYPE_ART[d.eventType ?? ""];
  const p = paletteFor(d.palette, d.customColor);
  const live = !!d.eventId;
  const changed = unpublishedChanges(d);
  const missing = missingForPublish(d);
  const toGo = d.date ? daysUntil(d.date, d.timezone, now) : null;
  const when = [d.date && formatDate(d.date, false), d.startTime && formatTime(d.startTime)].filter(Boolean).join(" · ");
  const r = b.replies.rows ? totals(b.replies.rows) : null;
  const onWall = b.photos.rows?.filter((x) => x.status === "shown").length ?? null;
  const plan = [...d.functions].filter((f) => f.title.trim()).sort((a, c) => `${a.date || d.date}${a.time}`.localeCompare(`${c.date || d.date}${c.time}`));
  const on = TOGGLES.filter((x) => !x.hidden && x.scales.includes(d.scale) && d.toggles[x.key]).length;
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
        <Brand />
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
            {toGo !== null && toGo >= 0 && (
              <p className="b2-countdown"><b>{toGo === 0 ? "Today" : toGo}</b> {toGo === 0 ? "is the day" : toGo === 1 ? "day to go" : "days to go"}</p>
            )}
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

        <div className="b2-groups">
          <Group tone="plum">
            <Tile span icon="pen" label="Invitation words" delay={0.04} panel="words" hint={!live ? { id: "home-words", label: "Check your words" } : undefined}
              line={b.ai.busy === "all" ? "Generating text…" : d.wordsBy === "ai" ? "AI-generated. Tap to review and edit." : d.wordsBy === "host" ? "Written by you. Tap to edit." : "Default text. Generate better wording with AI."}>
              {d.wordsBy !== "ai" && d.wordsBy !== "host" && <span className="b2-tagline"><Icon name="sparkle" className="" />AI assistant</span>}
            </Tile>
            <Tile icon="palette" label="Look" delay={0.08} panel="look">
              <span style={{ display: "flex", gap: 6 }} aria-hidden="true">
                {[p.main, p.accent, p.soft].map((c, i) => <i key={i} className="b2-swatch" style={{ background: c }} />)}
              </span>
            </Tile>
            <Tile icon="people" label={d.scale === "community" ? "Organiser" : "People"} delay={0.12} panel="people"
              line={d.scale === "community" ? (d.organiserName || "Who's organising") : people ? `${people} ${people === 1 ? "name" : "names"} on the page` : "Names and family"} />
          </Group>

          <Group tone="teal">
            <Tile icon="message" label="Reply dashboard" delay={0.1} panel="replies"
              big={r ? String(r.coming) : undefined} tag={b.replies.fresh ? `+${b.replies.fresh} new` : undefined}
              ring={r && r.replies > 0 ? <MiniDonut slices={answerSlices(r)} /> : undefined}
              line={!d.toggles.rsvp ? "Switched off" : r ? `coming · ${r.maybe} maybe` : live ? (b.session ? "Loading…" : "Sign in to see") : "Open once published"} />
            <Tile icon="envelope" label="Who's invited" delay={0.14} panel="guests"
              line={(d.inviteWay ?? (d.scale === "community" ? "open" : "personal")) === "personal" ? "Personal: each guest's name on their envelope"
                : d.inviteWay === "shared" ? "One shared link for family and friends" : "An open invitation for anyone"} />
            <Tile span icon="megaphone" label="Announce" delay={0.18} panel="announce"
              line={live ? "Tell guests news: running late, car park full, a weather plan" : "Short updates for guests, once your page is published"} />
          </Group>

          <Group tone="pine">
            <Tile icon="calendar" label="When and where" delay={0.2} panel="details"
              line={[when || "Add the date", d.venueName || "Add the place"].join(" · ")} />
            <Tile icon="clock" label={d.scale === "community" ? "Programme" : "Day plan"} delay={0.24} panel="plan"
              big={plan.length ? String(plan.length) : undefined}
              line={plan.length ? `first: ${plan[0].title}` : "Add what happens when"} />
          </Group>

          <Group tone="burgundy">
            <Tile span icon="images" label="Photos" delay={0.28} panel="photos"
              big={onWall !== null ? String(onWall) : undefined} tag={b.photos.needsYou ? `${b.photos.needsYou} need you` : undefined}
              line={!d.toggles.photo_wall ? "Switched off" : onWall !== null ? "on the wall" : live ? (b.session ? "Loading…" : "Sign in to see") : "Try the photo wheel now"} />
          </Group>

          <Group tone="slate">
            <Tile span icon="switches" label="Settings" delay={0.32} panel="settings"
              line={`${on} switched on · ${d.isPrivate ? "private" : "public"}`} />
          </Group>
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

// A group of tiles under a small heading in the group's colour (Your invitation, Your guests, The day…).
function Group({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <section className="b2-group" style={toneStyle(tone)} aria-label={TONE_GROUP[tone]}>
      <h2 className="b2-grp">{TONE_GROUP[tone]}</h2>
      <div className="b2-bento">{children}</div>
    </section>
  );
}

function Tile({ icon, label, big, line, tag, span, panel, delay, children, hint, ring }: {
  icon: IconName; label: string; big?: string; line?: string; tag?: string; span?: boolean;
  panel: Panel; delay: number; children?: ReactNode; hint?: { id: string; label: string }; ring?: ReactNode;
}) {
  const b = useB2();
  const colour = PANEL_HUE[panel];
  return (
    <motion.button type="button" className="b2-tile" data-span={span ? "2" : undefined} onClick={() => { if (hint) markHint(hint.id); b.open(panel); }}
      style={toneStyle(PANEL_TONE[panel])}
      initial={{ y: 22, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ ...spring, delay }} whileTap={{ scale: 0.97 }}>
      {tag && <span className="b2-tag">{tag}</span>}
      {hint && <Hint id={hint.id} label={hint.label} style={{ right: 16, top: 12 }} />}
      <span className="b2-ico" style={{ background: `linear-gradient(135deg, ${colour}, color-mix(in srgb, ${colour} 55%, #000))` }} aria-hidden="true">
        <Icon name={icon} className="" />
      </span>
      <span style={{ display: "grid", gap: 4 }}>
        <strong style={{ fontSize: 18 }}>{label}</strong>
        {big && !span && <span className="b2-tilerow"><span className="b2-big">{big}</span>{ring}</span>}
        {line && <span className="b2-small">{line}</span>}
        {children}
      </span>
      {span && (big ? <span className="b2-big">{big}</span> : <span className="b2-tilego" aria-hidden="true"><Icon name="next" className="" /></span>)}
    </motion.button>
  );
}
