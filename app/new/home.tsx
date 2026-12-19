"use client";

// The event Home (CONCEPT 7e): the event at the top, floating, with what
// state it's in; then the one next step (Made, Words, Publish, Send; owner,
// 18 Dec 2026), and big tiles with live numbers, each opening one simple
// panel. Once it's sent, one bright button at the bottom: Update or Share.

import type { ReactNode } from "react";
import { motion } from "motion/react";
import EventView from "@/components/event/event-view";
import { Icon, type IconName } from "@/components/icons";
import { eventType, paletteFor, TOGGLES } from "@/lib/catalog";
import { missingForPublish, toViewData, unpublishedChanges } from "@/lib/draft";
import { listCount, listPeople } from "@/lib/guest-list";
import { daysUntil, formatDate, formatTime } from "@/lib/event-view";
import { totals } from "../builder/replies";
import { ANSWER_COLOURS, answerSlices, MiniDonut } from "./charts";
import { useB2 } from "./context";
import { TYPE_ART } from "./kinds";
import type { Panel } from "./nav";
import { YourEventsChip } from "./events";
import { InstallNudge } from "./install";
import { previewAt } from "./panels/preview";
import { wasSent } from "./send-check";
import { setStage } from "./day-focus";
import { TopButtons } from "./sheets";
import { BottomBar, Brand, Hint, markHint, spring, type Tone, toneStyle } from "./ui";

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
  // Once the page is live, replies are what the host comes back for: they sit above the three stages (owner, 14 Dec 2026).
  const repliesOnTop = live && d.toggles.rsvp;
  const onWall = b.photos.rows?.filter((x) => x.status === "shown").length ?? null;
  const plan = [...d.functions].filter((f) => f.title.trim()).sort((a, c) => `${a.date || d.date}${a.time}`.localeCompare(`${c.date || d.date}${c.time}`));
  const on = TOGGLES.filter((x) => !x.hidden && x.scales.includes(d.scale) && d.toggles[x.key]).length;
  // Personal invitations made so far: how many have gone, on the Who's invited tile (19 Dec 2026).
  const personal = (d.inviteWay ?? (d.scale === "community" ? "open" : "personal")) === "personal";
  const invites = live && personal ? [...(b.replies.rows ?? []), ...b.replies.groups].filter((x) => x.source === "host") : [];
  const invitesSent = invites.filter((x) => x.invited_at || x.rsvp_status !== "invited").length;
  const invitesReplied = invites.filter((x) => x.rsvp_status !== "invited").length;   // through their own link
  const people = [d.stars.names, ...d.family.map((f) => f.names)].filter((x) => x.trim()).length;
  // The one next step: the words, then publish, then send. Everything else is optional.
  const wordsDone = live || !!d.wordsSeen || d.wordsBy === "host";
  const sent = live && (wasSent(d) || !!r?.replies);
  const past = toGo !== null && toGo < 0;
  const next: Step | null = !wordsDone ? "words" : !live ? "publish" : !changed && !sent && !past ? "send" : null;

  const primary = changed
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
          <button type="button" className="b2-stage b2-cardbtn" style={{ padding: 0 }} onClick={() => { setStage("page"); b.open("preview"); }} aria-label="See it as guests will, full-screen">
            <span className="b2-float" style={{ width: "100%" }}><EventView data={toViewData(d)} view="card" now={now} thumb /></span>
          </button>
        </motion.section>

        {next && <NextStep step={next} done={{ words: wordsDone, publish: live, send: sent }} />}
        {repliesOnTop && <ReplyCard totals={r} />}
        {!live && listCount(d.guestList) > 0 && <ListCard />}

        {b.pub.note && <p className="b2-note">{b.pub.note}</p>}
        <InstallNudge />
        {/* Three stages, in the order they happen (owner, 10 Dec 2026). */}
        <div className="b2-groups">
          <Stage no={1} tone="plum" title="Invitation" when={live ? "Before the day: invite and collect replies" : "If you like (optional)"}>
            {/* Before publishing, the words are the next step's own button until they've been checked. */}
            {wordsDone && (
              <Tile tone="plum" span icon="pen" label="Title & message" delay={0.04} panel="words"
                line={b.ai.busy === "all" ? "Generating text…" : d.wordsBy === "ai" ? "AI-generated. Tap to review and edit." : d.wordsBy === "host" ? "Written by you. Tap to edit." : "Default text. Generate better wording with AI."}>
                {d.wordsBy !== "ai" && d.wordsBy !== "host" && <span className="b2-tagline"><Icon name="sparkle" className="" />AI assistant</span>}
              </Tile>
            )}
            <Tile tone="plum" span={!live} icon="palette" label="Look" delay={0.06} panel="look">
              <span style={{ display: "flex", gap: 6 }} aria-hidden="true">
                {[p.main, p.accent, p.soft].map((c, i) => <i key={i} className="b2-swatch" style={{ background: c }} />)}
              </span>
            </Tile>
            <Tile tone="plum" span={!live} icon="people" label={d.scale === "community" ? "Organiser" : "People"} delay={0.08} panel="people"
              line={d.scale === "community" ? (d.organiserName || "Who's organising") : people ? `${people} ${people === 1 ? "name" : "names"} on the page` : "Names and family"} />
            <Tile tone="plum" span={!live} icon="calendar" label="When and where" delay={0.1} panel="details"
              line={[when || "Add the date", d.venueName || "Add the place"].join(" · ")} />
            <Tile tone="plum" span={!live} icon="envelope" label="Who's invited" delay={0.12} panel="guests"
              line={invites.length ? `${invitesSent} of ${invites.length} sent${invitesReplied ? ` · ${invitesReplied} replied` : ""}`
                : personal ? "Personal: each guest's name on their envelope"
                : d.inviteWay === "shared" ? "One shared link for family and friends" : "An open invitation for anyone"}>
              {invites.length > 0 && <span className="b2-sendbar" aria-hidden="true"><i style={{ width: `${(invitesSent / invites.length) * 100}%` }} /></span>}
            </Tile>
            {live && !repliesOnTop && <Tile tone="plum" span icon="message" label="Reply dashboard" delay={0.14} panel="replies" line="Switched off" />}
          </Stage>
          {!live && !listCount(d.guestList) && (
            <button type="button" className="b2-link" style={{ justifySelf: "center" }} onClick={() => b.open("list")}>
              <Icon name="peopleplus" className="" />Have a guest list? Add it
            </button>
          )}

          <Stage no={2} tone="pine" title="On the day" when="Welcome, programme, menu and live photos">
            <Tile tone="pine" span icon="clock" label="On the day page" delay={0.18} panel="plan"
              line={plan.length ? `${plan.length} in the programme · first: ${plan[0].title}` : "Build Welcome, Programme, Menu and Live"} />
            <Tile tone="pine" icon="images" label="Photos" delay={0.2} panel="photos"
              big={onWall !== null ? String(onWall) : undefined} tag={b.photos.needsYou ? `${b.photos.needsYou} need you` : undefined}
              line={!d.toggles.photo_wall ? "Switched off" : onWall !== null ? "on the wall" : live ? (b.session ? "Loading…" : "Sign in to see") : "Try the photo wheel now"} />
            <Tile tone="pine" icon="megaphone" label="Announce" delay={0.22} panel="announce"
              line={live ? "Tell guests news: running late, car park full" : "Short updates, once published"} />
          </Stage>

          <Stage no={3} tone="burgundy" title="After the day" when="Thank you, with the best photos">
            <Tile tone="burgundy" span icon="heart" label="After the day page" delay={0.26} panel="after" line="Thank-you message, best 12 photos, signature and comments" />
            <Tile tone="burgundy" span icon="eye" label="See the thank-you page" delay={0.3} panel="preview" onClick={() => previewAt("after")} line="As guests will get it" />
          </Stage>

          <div className="b2-bento">
            <Tile tone="slate" span icon="switches" label="Settings" delay={0.32} panel="settings"
              line={`${on} switched on · ${d.isPrivate ? "private" : "public"}`} />
          </div>
        </div>
      </main>
      {/* While there's a next step, its button is the only bright one. */}
      {!next && (
        <BottomBar>
          <button type="button" className="b2-btn b2-primary b2-block" onClick={primary.run} disabled={b.pub.busy}>
            <Icon name={primary.icon} className="" />{primary.label}
          </button>
        </BottomBar>
      )}
    </>
  );
}

type Step = "words" | "publish" | "send";

// Where the host is, and the one thing to do next (18 Dec 2026). The four dots can be tapped too.
function NextStep({ step, done }: { step: Step; done: Record<Step, boolean> }) {
  const b = useB2();
  const missing = missingForPublish(b.d);
  const live = !!b.d.eventId;
  const words = () => { markHint("home-words"); setStage("page"); b.open("words"); };
  const publish = () => { markHint("home-publish"); if (!live && missing.length) b.goToMissing(); else b.open("publish"); };
  const send = () => (live ? b.openSheet("share") : publish());
  const now = step === "words" ? { title: "Next: check your message", line: "About 1 minute. Then you can publish.", button: "Check my message", icon: "pen" as IconName, run: words }
    : step === "send" ? { title: "Next: send your invitation", line: "Your page is live.", button: "Share", icon: "share" as IconName, run: send }
    : missing.length ? { title: "Next: fill in what’s missing", line: `Still needed to publish: ${missing.map((m) => m.text.toLowerCase()).join(", ")}.`, button: "Add it now", icon: "plus" as IconName, run: publish }
    : { title: "Next: publish your page", line: "Then you get a link to send to your guests.", button: "Publish", icon: "check" as IconName, run: publish };
  const dots = [
    { key: "made", label: "Made", done: true, run: () => { setStage("page"); b.open("preview"); } },
    { key: "words", label: "Message", done: done.words, run: words },
    { key: "publish", label: "Publish", done: done.publish, run: publish },
    { key: "send", label: "Send", done: done.send, run: send },
  ];
  return (
    <motion.section className="b2-card b2-next" aria-label="Your next step" initial={{ y: 22, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={spring}>
      <ol className="b2-way">
        {dots.map((x, i) => (
          <li key={x.key}>
            <button type="button" onClick={x.run} data-done={x.done ? "" : undefined} aria-current={x.key === step ? "step" : undefined}
              aria-label={`${x.label}: ${x.done ? "done" : x.key === step ? "next" : "to do"}`}>
              <i aria-hidden="true">{x.done ? <Icon name="check" className="" /> : i + 1}</i>
              <span>{x.label}</span>
            </button>
          </li>
        ))}
      </ol>
      <h2 className="b2-h2">{now.title}</h2>
      <p className="b2-small">{now.line}</p>
      {/* The card says what to do, so no tapping hand on it (it covered the words). */}
      <button type="button" className="b2-btn b2-primary b2-block" onClick={now.run} disabled={b.pub.busy}>
        <Icon name={now.icon} className="" />{now.button}
      </button>
    </motion.section>
  );
}

// The host's own list, before publishing: shown only if they have one.
function ListCard() {
  const b = useB2();
  const list = b.d.guestList;
  const entries = listCount(list);
  return (
    <motion.button type="button" className="b2-tile b2-replycard" style={toneStyle("plum")} onClick={() => b.open("list")}
      initial={{ y: 22, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={spring} whileTap={{ scale: 0.97 }}>
      <span className="b2-replyhead">
        <span className="b2-ico" style={{ background: "linear-gradient(135deg, var(--tone-plum), color-mix(in srgb, var(--tone-plum) 55%, #000))" }} aria-hidden="true"><Icon name="list" className="" /></span>
        <strong>Guest list</strong>
        <span className="b2-tilego" aria-hidden="true"><Icon name="next" className="" /></span>
      </span>
      <span className="b2-gtotals">
        <span><b>{entries}</b><small>{entries === 1 ? "entry" : "entries"}</small></span>
        <span><b>{listPeople(list)}</b><small>people</small></span>
      </span>
      <span className="b2-small b2-tip"><Icon name="envelope" className="" />Type each name once: it goes on their envelope.</span>
      <span className="b2-small b2-tip"><Icon name={b.listSave.state === "saved" ? "check" : "info"} className="" />
        {b.listSave.state === "saved" ? "Saved to your account" : b.listSave.state === "saving" ? "Saving…" : "Only on this phone so far"}
      </span>
    </motion.button>
  );
}

// The replies at a glance, on top of Home once the page is live. A tap opens the Reply dashboard.
function ReplyCard({ totals: r }: { totals: ReturnType<typeof totals> | null }) {
  const b = useB2();
  const fresh = b.replies.fresh;
  const numbers = r ? [
    { label: "Coming", n: r.coming, colour: ANSWER_COLOURS.coming },
    { label: "Maybe", n: r.maybe, colour: ANSWER_COLOURS.maybe },
    { label: "Can’t come", n: r.cant, colour: ANSWER_COLOURS.cant },
    ...(r.waiting ? [{ label: "Waiting", n: r.waiting, colour: ANSWER_COLOURS.waiting }] : []),
  ] : [];
  const note = !b.session ? "Sign in to see your replies."
    : b.replies.error ? "Replies couldn’t be loaded. Tap to try again."
    : !r ? "Loading replies…"
    : !r.replies ? "No replies yet. Share your link and they show here." : null;
  return (
    <motion.button type="button" className="b2-tile b2-replycard" style={toneStyle("plum")}
      onClick={() => { setStage("page"); if (b.replies.error) b.replies.refresh(); b.open("replies"); }}
      initial={{ y: 22, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={spring} whileTap={{ scale: 0.97 }}>
      <span className="b2-replyhead">
        <span className="b2-ico" style={{ background: "linear-gradient(135deg, var(--tone-plum), color-mix(in srgb, var(--tone-plum) 55%, #000))" }} aria-hidden="true">
          <Icon name="message" className="" />
        </span>
        <strong>Reply dashboard</strong>
        {!!fresh && <span className="b2-replynew">{fresh} new</span>}
        <span className="b2-tilego" aria-hidden="true"><Icon name="next" className="" /></span>
      </span>
      {r && r.replies > 0 && (
        <span className="b2-replynums">
          {numbers.map((x) => (
            <span key={x.label}><b>{x.n}</b><small><i style={{ background: x.colour }} aria-hidden="true" />{x.label}</small></span>
          ))}
          <MiniDonut slices={answerSlices(r)} />
        </span>
      )}
      {note && <span className="b2-small">{note}</span>}
    </motion.button>
  );
}

// One stage of the event: a numbered card in its own colour, with an arrow on
// to the next, so the host always knows where they are.
function Stage({ no, tone, title, when, children }: { no: 1 | 2 | 3; tone: Tone; title: string; when: string; children: ReactNode }) {
  return (
    <>
      <section className="b2-flow" style={toneStyle(tone)} aria-label={`${no}. ${title}`}>
        <header className="b2-flowhead">
          <span className="b2-flowno" aria-hidden="true">{no}</span>
          <span><h2>{title}</h2><p>{when}</p></span>
        </header>
        <div className="b2-bento">{children}</div>
      </section>
      {no < 3 && <span className="b2-flowarrow" aria-hidden="true">↓</span>}
    </>
  );
}

function Tile({ icon, label, big, line, tag, span, panel, delay, children, hint, ring, tone, onClick }: {
  icon: IconName; label: string; big?: string; line?: string; tag?: string; span?: boolean;
  panel: Panel; delay: number; children?: ReactNode; hint?: { id: string; label: string }; ring?: ReactNode; tone: Tone; onClick?: () => void;
}) {
  const b = useB2();
  const colour = `var(--tone-${tone})`;
  return (
    <motion.button type="button" className="b2-tile" data-span={span ? "2" : undefined} onClick={() => {
        if (hint) markHint(hint.id);
        // The preview then shows the stage this tile belongs to.
        if (tone !== "slate") setStage(tone === "pine" ? "live" : tone === "burgundy" ? "after" : "page");
        onClick?.(); b.open(panel);
      }}
      style={toneStyle(tone)}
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
