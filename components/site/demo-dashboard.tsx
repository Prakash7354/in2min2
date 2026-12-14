"use client";

// The website's picture of the Reply dashboard. It is the builder's own screen
// (same pieces, same styles: app/new/dashboard.tsx and new.css) filled with a
// made-up list, drawn at a phone's width and shrunk into the tablet, so the
// website can never show a dashboard hosts don't get (owner, 14 Dec 2026).
// A still picture: `inert`, so nothing in it can be tabbed to or pressed.

import { useLayoutEffect, useRef, useState } from "react";
import { ActionChips, DashHero, FilterChips, ReplyGroups, type ReplyItem } from "@/app/new/dashboard";
import { answerSlices } from "@/app/new/charts";
import { PanelHead, TONE_GROUP, toneStyle } from "@/app/new/panel-head";
import { foodLabel } from "@/lib/catalog";
import { isAllergy, type Reply } from "@/lib/replies";
import type { Dash } from "@/lib/site-samples";
import "@/app/new/new.css";

const WIDTH = 390;   // the phone width it is drawn at
const STATUS = { yes: "attending", maybe: "maybe", no: "declined" } as const;
const nothing = () => {};
const keep = async () => false;

export function DemoDashboard({ d, days }: { d: Dash; days: number | null }) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<{ scale: number; height: number } | null>(null);
  useLayoutEffect(() => {
    const b = box.current, el = inner.current;
    if (!b || !el) return;
    const measure = () => {
      const scale = b.clientWidth / WIDTH;
      setFit({ scale, height: el.offsetHeight * scale });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(b); ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // The list is long (the numbers say so); the picture draws its newest few.
  const waiting = d.fourth[0] === "Waiting list" ? d.fourth[1] : 0;
  const notYet = d.fourth[0] === "Not replied" ? d.fourth[1] : 0;
  const coming = Math.round(d.coming / 2.4), maybe = Math.round(d.maybe / 2.4), queued = Math.ceil(waiting / 2.4);
  const all = coming + maybe + d.cant + queued;
  const gift = d.gift ?? 0;
  const items: ReplyItem[] = d.replies.map((x, i) => ({
    no: all - i,
    r: {
      id: String(i), full_name: x.name, party_size: x.size ?? 1, rsvp_status: STATUS[x.status], rsvp_note: x.note || null,
      rsvp_at: x.ago, created_at: x.ago, invite_token: "", guest_metadata: { food: x.food ?? [], gift: !!x.gift },
    } satisfies Reply,
  }));
  const food = d.food.map(([key, n]) => ({ key, label: foodLabel(key), n }));
  const withFood = Math.min(all, food.reduce((a, f) => a + f.n, 0));
  const message = items.filter((x) => x.r.rsvp_note).length;
  const replyByDays = days === null ? null : days - 14;

  return (
    <div ref={box} className="s-demob2" inert aria-hidden="true" style={{ height: fit?.height, visibility: fit ? undefined : "hidden" }}>
      <div ref={inner} className="b2" data-theme="light" style={{ width: WIDTH, transform: `scale(${fit?.scale ?? 1})` }}>
        <div className="b2-screen" data-tone="plum" style={toneStyle("plum")}>
          <PanelHead as="p" icon="message" title="Reply dashboard" group={TONE_GROUP.plum} />
          <DashHero kind={d.kind} title={d.title} date={d.date} venueName={d.venue[0]} venueAddress={d.venue.slice(1).join(", ")}
            days={days} showBadge slices={answerSlices({ coming: d.coming, maybe: d.maybe, cant: d.cant, waiting, gift })}
            centre={{ n: d.coming, label: "coming" }} charts gift={gift} nums={{ coming: d.coming, maybe: d.maybe, cant: d.cant, waiting }}
            left={waiting ? { left: 0, capacity: d.coming } : null} daily={null}
            food={[...food].sort((a, b) => Number(isAllergy(b.key)) - Number(isAllergy(a.key)))} active="all" onPickFood={nothing}
            replyBy={d.replyBy && replyByDays !== null && replyByDays >= 0 ? { by: d.replyBy, daysLeft: replyByDays, toReply: notYet, replies: all } : null}
            onShareCaterer={nothing} />
          <ActionChips remind maybe={d.maybe} notReplied={notYet} groups={0} open={null} canCopy onRemind={nothing} onCopy={nothing} onRefresh={nothing} />
          <FilterChips active="all" onPick={nothing}
            counts={{ all, attending: coming, maybe, declined: d.cant, waitlist: queued, gift, comment: Math.max(message, Math.round(all / 2)), food: withFood }} />
          <ReplyGroups items={items} ago={(label) => label ?? ""} twice={new Set()} ended={false} link={null}
            thankYouLink={() => null} thankYouMessage={() => ""} onRemove={keep} say={nothing}
            sums={{ attending: { replies: coming, people: d.coming }, maybe: { replies: maybe, people: d.maybe }, declined: { replies: d.cant, people: d.cant } }} />
        </div>
      </div>
    </div>
  );
}
