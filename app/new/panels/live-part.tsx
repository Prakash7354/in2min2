"use client";

// The Live part of the day page (owner, 10 Dec 2026): the QR code and link
// guests use, the TV, the photo rules and printing, all in one place. The rules
// and TV links are the same ones the Photos screen shows.

import { QrCode } from "@/components/qr-code";
import { Icon } from "@/components/icons";
import { unpublishedChanges } from "@/lib/draft";
import { PER_PHONE_CHOICES, wallPath } from "@/lib/photos";
import { copyLink, whatsappUrl } from "@/lib/share";
import { eventType } from "@/lib/catalog";
import { asked } from "../../builder/photos";
import { useB2 } from "../context";
import { Chips, Note, Row, Section, Toggle } from "../ui";
import { CheersSection } from "./cheers";

function useWallLinks() {
  const { d, photos } = useB2();
  const [, type, slug] = (d.publishedPath ?? "").split("/");
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const key = photos.wall?.isPrivate ? photos.wall.wallKey : null;
  const linkTo = (page?: "tv" | "print", style?: "wheel") => (type && slug ? `${origin}${wallPath(type, slug, key, page, style)}` : null);
  return { origin, linkTo };
}

export function PhotoRules() {
  const b = useB2();
  const w = b.photos.wall;
  if (!w) return null;
  return (
    <Section icon="switches" title="Photo rules" line="These save and work straight away.">
      <p className="b2-small">Photos from each phone</p>
      <Chips label="Photos from each phone" small value={String(w.perGuest)}
        options={PER_PHONE_CHOICES.filter((n) => n <= (w.planPerGuest ?? Infinity)).map((n) => ({ key: String(n), label: String(n) }))}
        onChange={async (k) => k && b.say((await b.photos.saveRules({ per_guest: Number(k) })) ? `Each phone can add ${k} ${k === "1" ? "photo" : "photos"}.` : "Couldn't save. Please try again.")} />
      <Toggle label="Check each photo before it shows" line="On: new photos wait for your OK, and the bell shows how many. Off: they go on the wall straight away." checked={w.approveFirst}
        onChange={async (v) => b.say((await b.photos.saveRules({ approve_first: v })) ? (v ? "New photos will wait for your OK." : "New photos will show straight away.") : "Couldn't save. Please try again.")} />
      <Toggle label="Let guests add photos before the day" line="For photos through the years, or to try it out. Otherwise photos open at midnight on the day." checked={w.early}
        onChange={async (v) => b.say((await b.photos.saveRules({ early: v })) ? (v ? "Guests can add photos now." : "Photos will open on the day.") : "Couldn't save. Please try again.")} />
    </Section>
  );
}

export function TvLinks() {
  const b = useB2();
  const { d, photos } = b;
  const { origin, linkTo } = useWallLinks();
  const link = linkTo();
  const isPrivate = !!photos.wall?.isPrivate;
  // The short way onto a TV (29 Nov 2026): in2min2.com/tv, then the event's code. Not for private events yet.
  const tvCode = d.shortPath?.split("/").pop() ?? null;
  const tvHost = origin.replace(/^https?:\/\//, "");
  const tvLine = tvCode && !isPrivate ? `On the TV, open its Internet or Browser app, type ${tvHost}/tv and then the code ${tvCode}` : null;
  const wine = "linear-gradient(135deg, var(--tone-burgundy), color-mix(in srgb, var(--tone-burgundy) 55%, #000))";
  if (!link) return null;
  return (
    <Section icon="tv" title="TV and table cards" line={`${tvLine ? "On a smart TV, use the short address below. " : ""}Or run the TV on a laptop plugged into the venue's TV, then press Full screen. The TV and phones only need internet, not the same wifi.${isPrivate ? " These links carry your event's photo key: share them only at the venue." : ""}`}>
      {tvLine && tvCode && (
        <Row icon="tv" tone={wine} label="Short TV address" line={`${tvHost}/tv, then the code ${tvCode.toUpperCase()}. Tap to copy.`}
          onClick={async () => b.say((await copyLink(`${tvLine}. Press Photo wheel.`)) === "copied" ? "Copied. You can send it to whoever runs the TV." : "Couldn't copy here.")} end={<span />} />
      )}
      <Row icon="tv" tone={wine} label="TV wheel" line="Photos turning in the sky" href={linkTo("tv", "wheel") ?? undefined} />
      <Row icon="tv" label="TV slideshow" line="One photo at a time, full screen" href={linkTo("tv") ?? undefined} />
      <Row icon="printer" label="Print table cards" line="Four to a page, with a QR code to add photos" href={linkTo("print") ?? undefined} />
    </Section>
  );
}

export function LivePart() {
  const b = useB2();
  const { d, session, photos, open } = b;
  const { linkTo } = useWallLinks();
  const link = linkTo();
  const title = d.title.trim() || "our event";
  const stale = unpublishedChanges(d);
  const rows = photos.rows ?? [];
  const waiting = rows.filter((p) => p.status === "waiting" || asked(p)).length;
  const onWall = rows.filter((p) => p.status === "shown").length;

  if (!d.eventId) return (
    <>
      <Note>Publish your page and your QR code, link and TV address appear here.</Note>
      <button type="button" className="b2-btn b2-secondary b2-block" onClick={() => open("publish")}>Check and publish</button>
      <Row icon="camera" label="Try the photo wheel" line="With a few of your own photos, only on this phone." onClick={() => open("photos")} />
    </>
  );
  if (!session) return (
    <>
      <Note>Sign in to get your QR code, TV address and photo rules.</Note>
      <button type="button" className="b2-btn b2-secondary b2-block" onClick={() => b.askSignIn("Sign in to see your guests' photos.")}>Sign in</button>
    </>
  );
  return (
    <>
      {!d.toggles.photo_wall && (
        <button type="button" className="b2-note b2-notebtn" data-tone="warn" onClick={() => open("settings")}>
          <span>The photo wall is switched off. Turn it on in Settings.</span><Icon name="next" className="size-5" />
        </button>
      )}
      {waiting > 0 && (
        <button type="button" className="b2-note b2-notebtn" data-tone="warn" onClick={() => open("photos")}>
          <span><strong>{waiting} {waiting === 1 ? "photo is" : "photos are"} waiting for your OK.</strong> Tap to see {waiting === 1 ? "it" : "them"}.</span><Icon name="next" className="size-5" />
        </button>
      )}
      {link && (
        <div className="b2-subcard">
          <p><strong>Guests scan this to add photos</strong></p>
          <QrCode text={link} label="QR code for your photo page" className="b2-qr" />
          <div className="b2-chips">
            <button type="button" className="b2-chip b2-chip-sm b2-chip-strong" onClick={async () => b.say((await copyLink(link)) === "copied" ? "Photo link copied." : "Couldn't copy here.")}><Icon name="copy" className="" />Copy link</button>
            <a className="b2-chip b2-chip-sm" href={whatsappUrl(link, `Add your photos from ${title} here. No app needed:`)} target="_blank" rel="noreferrer">WhatsApp</a>
          </div>
        </div>
      )}
      <Row icon="images" label="Add or manage photos" line={onWall ? `${onWall} on the wall.` : "No photos on the wall yet."} onClick={() => open("photos")} />
      <TvLinks />
      <PhotoRules />
      <CheersSection eventId={d.eventId} checkByDefault={d.scale === "community" || !!eventType(d.eventType)?.sensitive} />
      <Row icon="printer" label="Print the day pages"
        line={stale ? "First tap Save and update my page below: printing uses your published page." : "Welcome, Programme, Menu and Live with its QR code, one page each."}
        href={d.publishedPath && !stale ? `${d.publishedPath}/programme` : undefined} onClick={stale ? () => b.say("Tap Save and update my page first, then print.") : undefined} />
    </>
  );
}
