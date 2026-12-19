"use client";

// Who it's for: the stars of the day and the family to honour; or, for a
// public event, who's organising it. Quick chips for the usual words ("The
// couple", "Grandparents"…), and boxes for anything else. The event's short
// name is on the Words screen, beside the card headline (19 Dec 2026).

import { useState } from "react";
import { charCount } from "@/lib/ai/copy";
import { Icon } from "@/components/icons";
import { eventType, ORGANISER_TYPES } from "@/lib/catalog";
import { CREDIT_LABELS, creditFor, defaultCredit, HEADING_CHOICES, headingAbove } from "@/lib/event-view";
import { useB2 } from "../context";
import { setEditPart, setStage } from "../day-focus";
import { kindOf, MEMORIAL_KINDS, PARENT_LABELS } from "../kinds";
import { PanelShell } from "../panels";
import { MilestonePicker } from "../pickers";
import { ORGANISER_ICON } from "../quick";
import { AddChips, Chips, Field, Needed, Section, Toggle, useNeed } from "../ui";

const FAMILY = ["Parents", "Grandparents", "Mother", "Father", "Brothers and sisters", "Uncles and aunts", "The family"];
const PARENT_WORDS = ["Parents", "Mother", "Father"];
// The name here is the host's own, not the star of the day, and family names are rarely wanted.
const HOSTS = ["party", "christmas", "new-year", "ceremony", "corporate"];
const FOLD_FAMILY = ["party", "christmas", "new-year", "corporate", "reunion"];

export function PeoplePanel() {
  const { d, update } = useB2();
  const t = eventType(d.eventType);
  const k = kindOf(d.eventType);
  const community = d.scale === "community";
  const hosting = HOSTS.includes(d.eventType ?? "");
  // Asked once: with the parents' names on (weddings), family offers everyone but the parents.
  const parentsAbove = !!k.parents && !t?.sensitive && (d.parents ? d.parents.length > 0 : !!k.parents.on);
  const usedFamily = new Set(d.family.map((f) => f.relation.trim().toLowerCase()));
  const family = FAMILY.filter((r) => !usedFamily.has(r.toLowerCase()) && !(parentsAbove && PARENT_WORDS.includes(r)));
  const [familyOpen, setFamilyOpen] = useState(() => d.family.length > 0 || !FOLD_FAMILY.includes(d.eventType ?? ""));
  const editFamily = (i: number, key: "relation" | "names", value: string) =>
    update((x) => ({ ...x, family: x.family.map((f, j) => (j === i ? { ...f, [key]: value } : f)) }));

  return (
    <PanelShell peek icon="people" title={community ? "Who's organising" : hosting ? "Who's inviting" : "Who it's for"}
      line={community ? "Shown on the page so people know who they're dealing with." : hosting ? "Your name, so guests know who it's from." : "The stars of the day."}>
      {!community && (
        <div data-edit="names">
          <Section icon="heart" title="Names">
            <HeadingAbove key={d.eventType ?? ""} />
            <Field label={hosting ? "2. Who is hosting?" : "2. The names"} aside={`${charCount(d.stars.names)}/120`}>
              <input className="b2-input b2-input-sm" value={d.stars.names} maxLength={120} placeholder={k.couple ? "e.g. Hana & Daniel" : hosting ? "e.g. The Kim family" : `e.g. ${k.example}`}
                onChange={(e) => update((x) => ({ ...x, stars: { ...x.stars, names: e.target.value } }))} />
            </Field>
            <OnInvitation />
            {k.milestone && <MilestonePicker m={k.milestone} small />}
            {k.memorialKinds && (
              <div className="b2-field">
                <span className="b2-label">What is it?</span>
                <Chips label="What is it?" small value={d.milestone ?? "Remembrance"} options={MEMORIAL_KINDS.map((m) => ({ key: m.key, label: m.key }))}
                  onChange={(c) => update((x) => ({ ...x, milestone: c ?? undefined }))} />
              </div>
            )}
          </Section>
        </div>
      )}

      {!community && !t?.sensitive && k.parents && <div data-edit="parents"><ParentsSection /></div>}

      {!community && !familyOpen && (
        <button type="button" className="b2-btn b2-secondary b2-block" onClick={() => setFamilyOpen(true)}>
          <Icon name="plus" className="" />Add family names (optional)
        </button>
      )}
      {!community && familyOpen && (
        <div data-edit="family">
          <Section icon="heart" title="Family to honour"
            line={t?.sensitive ? "Shown as “With love from”. If you like."
              : parentsAbove ? "Grandparents and close family, shown as “With blessings from”. Parents are under Families above."
                : "Parents, grandparents and close family, shown with pride as “With blessings from”. If you like."}>
            {d.family.map((f, i) => (
              <div key={i} className="b2-subcard">
                <input className="b2-input b2-input-sm" list="b2-family" value={f.relation} maxLength={40} aria-label={`Who (${i + 1})`} placeholder="Who, e.g. Grandparents"
                  onChange={(e) => editFamily(i, "relation", e.target.value)} />
                <textarea className="b2-input b2-input-sm" rows={2} value={f.names} maxLength={120} aria-label={`Their names (${i + 1})`}
                  placeholder={"One name on each line\ne.g. Mr Ken Tanaka\nMrs Aiko Tanaka"} onChange={(e) => editFamily(i, "names", e.target.value)} />
                <button type="button" className="b2-btn b2-quiet" style={{ justifySelf: "start" }}
                  onClick={() => update((x) => ({ ...x, family: x.family.filter((_, j) => j !== i) }))}>
                  <Icon name="trash" className="" />Remove
                </button>
              </div>
            ))}
            <datalist id="b2-family">{FAMILY.map((r) => <option key={r} value={r} />)}</datalist>
            {d.family.length < 6 && (
              <AddChips label="Add family" items={family.slice(0, 5)}
                onAdd={(r) => update((x) => ({ ...x, family: [...x.family, { relation: r, names: "" }] }))} />
            )}
          </Section>
        </div>
      )}

      {community && <OrganiserSection />}
      <div data-edit="credit"><CreditSection /></div>
    </PanelShell>
  );
}

// Where the names show: the real preview, at the names, rather than a sample
// box (owner, 19 Dec 2026: hosts wondered where and what).
function OnInvitation() {
  const b = useB2();
  return (
    <div className="b2-onpage">
      <button type="button" className="b2-btn b2-secondary b2-block" onClick={() => { setStage("page"); setEditPart("names"); b.openSheet("preview"); }}>
        <Icon name="eye" className="" />See it on your invitation
      </button>
      <p className="b2-small b2-tip"><Icon name="info" className="" />{b.d.toggles.rsvp ? "Shows under Reply, not on the card." : "Shows lower down, not on the card."}</p>
    </div>
  );
}

// The small heading above the names on the page (18 Dec 2026): ready choices, your own words or none,
// with a little picture of where it shows. Kinds with no words of their own get "With love from" and so on.
function HeadingAbove() {
  const { d, update } = useB2();
  const k = kindOf(d.eventType);
  const t = eventType(d.eventType);
  const starting = headingAbove(t?.starLabel ?? "");
  const choices = [...new Set(k.relations?.length ? [...k.relations, starting] : [...HEADING_CHOICES, starting])].filter(Boolean);
  const heading = headingAbove(d.stars.relation);
  const set = (relation: string) => update((x) => ({ ...x, stars: { ...x.stars, relation } }));
  // The box holds only the host's own words, never a ready choice (which would vanish as they typed past it).
  const [own, setOwn] = useState(() => (choices.includes(heading) ? "" : heading));
  return (
    <div className="b2-field">
      <span className="b2-label">1. Small heading above the names <span className="b2-optional">(optional)</span></span>
      <Chips label="Small heading above the names" small value={own ? null : heading || "none"}
        options={[...choices.map((r) => ({ key: r, label: r })), { key: "none", label: "No heading" }]}
        onChange={(v) => { if (v) { setOwn(""); set(v === "none" ? "" : v); } }} />
      <input className="b2-input b2-input-sm" value={own} maxLength={40} aria-label="Your own heading above the names" placeholder="Or type your own"
        onChange={(e) => { setOwn(e.target.value); set(e.target.value); }} />
    </div>
  );
}

// "Daughter of / Son of" under the names, as on printed wedding cards (owner, 8 Dec 2026).
// Only kinds that have `parents` in app/new/kinds.ts show it; weddings and engagements start
// with it on (and empty, so nothing shows until names are typed).
function ParentsSection() {
  const { d, update } = useB2();
  const k = kindOf(d.eventType);
  const spec = k.parents!;
  const starting = spec.on ? spec.sides.map((label) => ({ label, names: "" })) : [];
  const sides = d.parents ?? starting;
  const on = sides.length > 0;
  const edit = (i: number, key: "label" | "names", value: string) =>
    update((x) => ({ ...x, parents: (x.parents ?? starting).map((p, j) => (j === i ? { ...p, [key]: value } : p)) }));
  return (
    <Section icon="people" title="Families" line="Shows “Daughter of … / Son of …” under the names, as on printed cards.">
      <Toggle label="Add the parents' names" checked={on}
        onChange={(v) => update((x) => ({ ...x, parents: v ? spec.sides.map((label) => ({ label, names: "" })) : [] }))} />
      {on && sides.map((p, i) => (
        <div key={i} className="b2-subcard">
          <input className="b2-input b2-input-sm" list="b2-parent-labels" value={p.label} maxLength={30} aria-label={`Label (${i + 1})`}
            placeholder="e.g. Daughter of" onChange={(e) => edit(i, "label", e.target.value)} />
          <textarea className="b2-input b2-input-sm" rows={2} value={p.names} maxLength={160} aria-label={`Parents' names (${i + 1})`}
            placeholder={"One parent on each line\ne.g. Mr Jan Kowalski\nMrs Maria Kowalska"} onChange={(e) => edit(i, "names", e.target.value)} />
        </div>
      ))}
      <datalist id="b2-parent-labels">{PARENT_LABELS.map((r) => <option key={r} value={r} />)}</datalist>
      {on && <p className="b2-small b2-tip"><Icon name="info" className="" />Each line gets an “&” after it, except the last. Leave a side empty to hide it.</p>}
    </Section>
  );
}

function OrganiserSection() {
  const { d, update, flagMissing } = useB2();
  const need = useNeed(flagMissing);
  return (
        <Section icon="flag" title="The organiser" line="Needed before a public event can be published.">
          <Field label="Organiser's name" aside={`${charCount(d.organiserName)}/120`}>
            <input className="b2-input b2-input-sm" value={d.organiserName} maxLength={120} placeholder="e.g. Riverside Community Association"
              {...need(!d.organiserName.trim())} onChange={(e) => update((x) => ({ ...x, organiserName: e.target.value }))} />
          </Field>
          <Needed show={flagMissing && !d.organiserName.trim()} />
          <div className="b2-field">
            <span className="b2-label">What kind of organiser?</span>
            <Chips label="What kind of organiser?" small value={d.organiserType || null} options={ORGANISER_TYPES.map((o) => ({ key: o.key, label: o.label, icon: ORGANISER_ICON[o.key] }))}
              onChange={(v) => update((x) => ({ ...x, organiserType: v ?? "" }))} />
            <Needed show={flagMissing && !d.organiserType} />
          </div>
          <div className="b2-field">
            <span className="b2-label">Is anyone making a profit from this event?</span>
            <Chips label="Is anyone making a profit?" small value={d.forProfit === null ? null : d.forProfit ? "yes" : "no"}
              options={[{ key: "no", label: "No: it covers costs or a cause" }, { key: "yes", label: "Yes: a business or person profits" }]}
              onChange={(v) => update((x) => ({ ...x, forProfit: v === null ? null : v === "yes" }))} />
            <Needed show={flagMissing && d.forProfit === null} />
          </div>
          {d.organiserType === "charity" && (
            <Field label="Charity number (if registered)" hint="Small charities don't have to register; leave it empty if you haven't one.">
              <input className="b2-input b2-input-sm" value={d.charityNumber} maxLength={12} placeholder="1234567"
                onChange={(e) => update((x) => ({ ...x, charityNumber: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "") }))} />
            </Field>
          )}
          <Field label="Contact to show (phone or email)" hint="People trust a page with a real contact.">
            <input className="b2-input b2-input-sm" value={d.organiserContact} maxLength={120} placeholder="07700 900456"
              onChange={(e) => update((x) => ({ ...x, organiserContact: e.target.value }))} />
          </Field>
        </Section>
  );
}

// The line at the bottom left of the page (owner, 16 Nov 2026: "give
// credibility to the organiser … organised by, hosted by, in memory of …
// default option or edit option"). Made from what's filled in until changed.
function CreditSection() {
  const { d, update } = useB2();
  const t = eventType(d.eventType);
  const made = defaultCredit({ scale: d.scale, sensitive: !!t?.sensitive, organiserName: d.organiserName, family: d.family });
  const shown = creditFor(d.credit, made);
  const label = d.credit?.label ?? made?.label ?? (d.scale === "community" ? "Organised by" : t?.sensitive ? "With love from" : "Hosted by");
  const name = d.credit ? d.credit.name : made?.name ?? "";
  return (
    <Section icon="star" title="At the bottom of the page" line="Who's behind the event, so guests can trust it. “Made with in2min2” sits small on the right.">
      <Chips label="What it says" small value={d.credit === null ? "none" : label}
        options={[...CREDIT_LABELS.map((l) => ({ key: l as string, label: l })), { key: "none", label: "Don’t show" }]}
        onChange={(v) => update((x) => ({ ...x, credit: !v || v === "none" ? null : { label: v, name } }))} />
      {d.credit !== null && (
        <input className="b2-input b2-input-sm" value={name} maxLength={80} aria-label="Who" placeholder={d.scale === "community" ? "e.g. Riverside Community Association" : "e.g. The Kim family"}
          onChange={(e) => update((x) => ({ ...x, credit: { label, name: e.target.value } }))} />
      )}
      <p className="b2-small b2-tip"><Icon name="eye" className="" />
        {shown ? <>Guests see: <strong style={{ color: "var(--b2-text)" }}>{shown.label} {shown.name}</strong></> : "Nothing shows on the left."}
        {d.credit !== undefined && made && <> · <button type="button" className="b2-link" onClick={() => update((x) => ({ ...x, credit: undefined }))}><Icon name="check" className="" />Use “{made.label} {made.name}”</button></>}
      </p>
    </Section>
  );
}
