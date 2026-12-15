"use client";

// Guests' photos (0006–0009), for the host: add your own, check new ones,
// favourites, the sky behind the wheel, your photographer's private link,
// and the TV slideshow, TV wheel and printed table cards for the day.
// The same data and rules as the classic builder (app/builder/photos.tsx).

import { useEffect, useState } from "react";
import { Icon } from "@/components/icons";
import { SKIES, eventType, paletteFor, skyFor } from "@/lib/catalog";
import { photoUrl, wallPath } from "@/lib/photos";
import { copyLink, whatsappUrl } from "@/lib/share";
import { makeZip, type ZipFile } from "@/lib/zip";
import { SKY_SWATCH, asked, type HostPhoto, type Photographer, type PhotosState } from "../../builder/photos";
import { useB2 } from "../context";
import { PanelShell } from "../panels";
import { Field, Note, Section } from "../ui";
import { BestPhotos } from "./best";
import { CheersSection } from "./cheers";
import { PhotoRules, TvLinks } from "./live-part";
import { PhotoSend } from "../photo-send";
import { WallPhotos } from "./wall-photos";
import { WheelTry } from "./wheel";
import { setStage, useStage } from "../day-focus";

export function PhotosPanel() {
  const b = useB2();
  const { d, photos: state } = b;
  const { refresh } = state;
  const stage = useStage();
  const [best, setBest] = useState(() => stage === "after");
  useEffect(() => { refresh(); }, []); // eslint-disable-line react-hooks/exhaustive-deps -- once, on opening

  if (!d.eventId) {
    return (
      <PanelShell icon="images" title="Photos" line="Guests add photos from their phones, with no app, and they turn on this wheel: on your page, and on a TV at the venue.">
        <WheelTry tryOwn />
        <Note>Once your page is published, guests can add theirs. They open at midnight on the day, or before, if you like.</Note>
        <button type="button" className="b2-btn b2-secondary b2-block" onClick={() => b.open("publish")}><Icon name="check" className="" />Check and publish</button>
      </PanelShell>
    );
  }
  if (!b.session) {
    return (
      <PanelShell icon="images" title="Photos">
        <Note>Sign in to see your guests’ photos.</Note>
        <button type="button" className="b2-btn b2-secondary b2-block" onClick={() => b.askSignIn("Sign in to see your guests' photos.")}><Icon name="lock" className="" />Sign in</button>
      </PanelShell>
    );
  }

  const eventId = d.eventId;
  const rows = state.rows ?? [];
  const w = state.wall;
  const waiting = rows.filter((p) => p.status === "waiting");
  const askedRows = rows.filter(asked);
  const shown = rows.filter((p) => p.status === "shown");
  const hidden = rows.filter((p) => p.status === "hidden" && !asked(p));
  const [, type, slug] = (d.publishedPath ?? "").split("/");
  const origin = window.location.origin;
  const key = w?.isPrivate ? w.wallKey : null;
  const linkTo = (page?: "tv" | "print", style?: "wheel") => (type && slug ? `${origin}${wallPath(type, slug, key, page, style)}` : null);
  const photosLink = linkTo();
  const title = d.title.trim() || "Our event";
  const wallOff = !d.toggles.photo_wall;
  const autoSky = skyFor(paletteFor(d.palette, d.customColor));

  if (best) return (
    <PanelShell icon="star" tone="burgundy" title="Best 12 photos" line="The ones your thank-you page shows after the day.">
      <BestPhotos shown={shown} eventId={eventId} state={state} say={b.say}
        ownName={d.scale === "community" ? (d.organiserName.trim() || "The organisers") : eventType(d.eventType)?.sensitive ? "The family" : "The hosts"} />
      <button type="button" className="b2-btn b2-secondary b2-block" onClick={() => { setStage("live"); setBest(false); }}><Icon name="images" className="" />See all the photos</button>
    </PanelShell>
  );

  return (
    <PanelShell icon="images" title="Photos" line="Guests add photos from their phones, with no app.">
      {state.notReady && <Note tone="warn">Photos switch on once the database file 0006 has been run.</Note>}
      {state.error && <Note tone="warn">{state.error}</Note>}
      {wallOff && (
        <button type="button" className="b2-note b2-notebtn" data-tone="warn" onClick={() => b.open("settings")}>
          <span>The photo wall is switched off. Turn on <strong>Photo wall</strong> in Settings, then update your page.</span><Icon name="next" className="size-5" />
        </button>
      )}

      <WallPhotos />

      <WheelTry real={shown} sky={w?.sky} tryOwn={false} />
      {w && !w.early && shown.length < 4 && <p className="b2-small b2-tip" style={{ marginTop: -8 }}><Icon name="camera" className="" />Want guests to try it before the day too? Turn on <strong>Let guests add photos before the day</strong> under Rules.</p>}

      <div className="b2-stats" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
        {([["On the wall", shown.length], ["Waiting", waiting.length], ["Hidden", hidden.length + askedRows.length]] as const).map(([k, n]) => (
          <div key={k} className="b2-stat"><span className="b2-small">{k}</span><strong>{n}</strong></div>
        ))}
      </div>
      {w && <p className="b2-small b2-tip"><Icon name="images" className="" />{w.photoLimit !== null ? `${rows.length} of ${w.photoLimit} photos on your plan` : `${rows.length} photos`}, up to {w.perGuest} from each phone.</p>}

      <SaveAll photos={shown} eventId={eventId} name={slug || "event"} say={b.say} />

      <PhotoRules />

      <CheersSection eventId={eventId} checkByDefault={d.scale === "community" || !!eventType(d.eventType)?.sensitive} />

      <TvLinks />
      {photosLink && (
        <Section icon="message" title="Share the photo link">
          <PhotoSend url={photosLink} />
        </Section>
      )}

      {w && (
        <Section icon="star" title="Sky behind the photo wheel" line={`${SKIES.find((k) => k.key === (w.sky || "auto"))?.line}${(w.sky || "auto") === "auto" ? ` (now: ${SKIES.find((k) => k.key === autoSky)?.name})` : ""}`}>
          <div className="b2-palettes" role="radiogroup" aria-label="Sky behind the photo wheel">
            {SKIES.map((k) => (
              <button key={k.key} type="button" role="radio" aria-checked={(w.sky || "auto") === k.key} className="b2-palette"
                onClick={async () => b.say((await state.saveRules({ sky: k.key })) ? `Sky: ${k.name}.` : "Couldn't save. Please try again.")}>
                <span className="b2-palette-sw" style={{ background: SKY_SWATCH[k.key === "auto" ? autoSky : k.key] }} aria-hidden="true" />
                <span>{k.name}</span>
              </button>
            ))}
          </div>
        </Section>
      )}

      {state.photographers && <Photographers list={state.photographers} rows={rows} state={state} title={title} origin={origin} />}
    </PanelShell>
  );
}

// "Save all photos": the ones on the wall, as zip files made in this browser
// (the same 1600 px pictures guests see). Several files if there are many, so a
// phone's memory isn't filled.
const PART_BYTES = 60 * 1024 * 1024;
function SaveAll({ photos, eventId, name, say }: { photos: HostPhoto[]; eventId: string; name: string; say: (m: string) => void }) {
  const [at, setAt] = useState<{ done: number; total: number } | null>(null);
  if (!photos.length) return null;
  async function run() {
    const list = [...photos].reverse();   // oldest first, so photo-001 is the first one added
    setAt({ done: 0, total: list.length });
    const parts: ZipFile[][] = [[]];
    let bytes = 0, done = 0;
    try {
      for (const p of list) {
        const r = await fetch(photoUrl(eventId, p.id, "p"));
        if (!r.ok) continue;
        const data = new Uint8Array(await r.arrayBuffer());
        if (bytes + data.length > PART_BYTES && parts[parts.length - 1].length) { parts.push([]); bytes = 0; }
        bytes += data.length;
        const last = parts[parts.length - 1];
        last.push({ name: `photo-${String(++done).padStart(3, "0")}${p.added_by ? ` ${p.added_by.replace(/[^\p{L}\p{N} ]/gu, "").trim()}` : ""}.jpg`, data });
        setAt({ done, total: list.length });
      }
      if (!done) { say("Couldn't fetch the photos. Check your signal and try again."); return; }
      for (let i = 0; i < parts.length; i++) {
        const url = URL.createObjectURL(makeZip(parts[i]));
        const a = document.createElement("a");
        a.href = url;
        a.download = `${name}-photos${parts.length > 1 ? `-${i + 1}-of-${parts.length}` : ""}.zip`;
        document.body.appendChild(a); a.click(); a.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
        if (i < parts.length - 1) await new Promise((r) => window.setTimeout(r, 600));
      }
      say(done === list.length ? `Saved ${done} photo${done === 1 ? "" : "s"}. Look in your Downloads.` : `Saved ${done} of ${list.length} photos; some couldn't be fetched.`);
    } catch {
      say("That didn't finish. Check your signal and try again.");
    } finally {
      setAt(null);
    }
  }
  return (
    <>
      <button type="button" className="b2-btn b2-secondary b2-block" disabled={!!at} onClick={() => void run()}>
        <Icon name="image" className="" />{at ? `Saving ${at.done} of ${at.total}…` : `Save all photos (${photos.length})`}
      </button>
      <p className="b2-small b2-tip" style={{ marginTop: -12 }}><Icon name="shield" className="" />The photos on your wall, as a zip file. Keep them somewhere safe: they leave in2min2 30 days after your page closes.</p>
    </>
  );
}

// The event's photographers (0009): add one, send them their private link,
// switch it off, or remove them. Up to three.
function Photographers({ list, rows, state, title, origin }: { list: Photographer[]; rows: HostPhoto[]; state: PhotosState; title: string; origin: string }) {
  const b = useB2();
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: "", business: "", link: "" });
  const [busy, setBusy] = useState(false);
  async function add() {
    if (!form.name.trim()) { b.say("Please type the photographer's name."); return; }
    setBusy(true);
    const k = await state.addPhotographer(form);
    setBusy(false);
    if (!k) { b.say("Couldn't add them. Only the owner and co-hosts can, up to three."); return; }
    setForm({ name: "", business: "", link: "" });
    setAdding(false);
    b.say("Added. Now send them their link.");
  }
  const [copied, setCopied] = useState<string | null>(null);   // whose link was just copied, to offer a look at their page
  return (
    <Section icon="camera" title="Your photographer" line="A private link: they add photos with no account, each with their name. Guests see a “Book them” card.">
      {list.map((g) => {
        const link = `${origin}/photographer/${g.upload_key}`;
        const count = rows.filter((p) => p.photographer_id === g.id && p.status !== "hidden").length;
        return (
          <div key={g.id} className="b2-subcard">
            <p style={{ margin: 0 }}><strong>{g.business || g.name}</strong>{g.business ? <span className="b2-small"> · {g.name}</span> : null}</p>
            <p className="b2-small">{count} {count === 1 ? "photo" : "photos"} on the wall{g.active ? "" : " · link switched off"}</p>
            <div className="b2-chips">
              {g.active && (
                <>
                  <a className="b2-chip b2-chip-sm b2-wa" href={whatsappUrl(link, `Here's your link to add your photos of ${title}. No account needed:`)} target="_blank" rel="noreferrer">
                    <Icon name="message" className="" />Send their link
                  </a>
                  <button type="button" className="b2-chip b2-chip-sm" onClick={async () => { const ok = (await copyLink(link)) === "copied"; if (ok) setCopied(g.id); b.say(ok ? "Photographer link copied." : "Couldn't copy here."); }}>
                    <Icon name={copied === g.id ? "check" : "copy"} className="" />{copied === g.id ? "Link copied ✓" : "Copy link"}
                  </button>
                </>
              )}
              <button type="button" className="b2-chip b2-chip-sm" onClick={async () => b.say((await state.changePhotographer(g.id, { active: !g.active })) ? (g.active ? "Link switched off." : "Link switched on.") : "That didn't work.")}>
                {g.active ? "Switch link off" : "Switch link on"}
              </button>
              <button type="button" className="b2-chip b2-chip-sm" onClick={async () => b.say((await state.removePhotographer(g.id)) ? "Removed. Their photos stay, without their name." : "That didn't work.")}>Remove</button>
            </div>
            {copied === g.id && g.active && (
              <a className="b2-chip b2-chip-sm" style={{ justifySelf: "start" }} href={link} target="_blank" rel="noreferrer">
                <Icon name="eye" className="" />See the page they will get
              </a>
            )}
          </div>
        );
      })}
      {adding ? (
        <div style={{ display: "grid", gap: 10 }}>
          <Field label="Their name"><input className="b2-input b2-input-sm" placeholder="e.g. Ana Silva" value={form.name} maxLength={60} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Business name (if any)"><input className="b2-input b2-input-sm" placeholder="e.g. Silva Studio" value={form.business} maxLength={80} onChange={(e) => setForm({ ...form, business: e.target.value })} /></Field>
          <Field label="Website, @instagram or phone" hint="For their “Book them” card."><input className="b2-input b2-input-sm" value={form.link} maxLength={200} onChange={(e) => setForm({ ...form, link: e.target.value })} /></Field>
          <div className="b2-chips">
            <button type="button" className="b2-chip b2-chip-strong" disabled={busy} onClick={() => void add()}><Icon name="plus" className="" />{busy ? "Adding…" : "Add photographer"}</button>
            <button type="button" className="b2-chip" onClick={() => setAdding(false)}>Cancel</button>
          </div>
        </div>
      ) : list.length < 3 && (
        <button type="button" className="b2-btn b2-secondary" onClick={() => setAdding(true)}><Icon name="plus" className="" />{list.length ? "Add another photographer" : "Add your photographer"}</button>
      )}
    </Section>
  );
}
