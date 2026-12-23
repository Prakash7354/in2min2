"use client";

// Builder 2.0 (in2min2.com/new; CONCEPT 7e): the real builder in the new
// look. A short Quick start whose screens and quick choices adapt to each
// kind of event, then the event Home, where everything else lives in big
// tiles. Share, the bell (updates and reminders) and the account (sign in
// and out) sit in the top bar, apart from the steps.
//
// It works on the same draft as the classic builder (/builder), so an event
// can be opened in either. Loaded only in the browser (see loader.tsx).

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { COPY_KEYS, type Adjustment, type CopyKey } from "@/lib/ai/copy";
import { eventType } from "@/lib/catalog";
import { boxBy, applyType, clearDraft, fingerprint, loadDraft, markBoxes, missingForPublish, newDraft, saveDraft, unpublishedChanges, type Draft } from "@/lib/draft";
import { saveMedia } from "@/lib/media-upload";
import { keepListWithEvent, listPeople, listsInAccount, newList, pullList, moveListToEvent, moveSomeToEvent, removeEntry, type AccountList } from "@/lib/guest-list";
import { canSeeEvent, cancelEventRow, deleteEventRow, listMyEvents, loadEvent, readShelf, setShelfOwner, shelfKey, shelve, takeFromShelf, worthKeeping, type MyEvent, type Shelved } from "@/lib/my-events";
import { publishDraft } from "@/lib/publish";
import { isStandalone } from "@/lib/pwa";
import { supabase } from "@/lib/supabase/client";
import { useSession } from "../builder/account";
import { usePhotos } from "../builder/photos";
import { useReplies } from "../builder/replies";
import { aiWrite } from "./ai";
import { B2Context, MISSING_PANEL, type AiState, type B2, type PubState } from "./context";
import { Home } from "./home";
import { applyLook, designOf, suggestedSlug, suggestedWords, titleFor, type Look } from "./kinds";
import { useNav, type Nav, type Screen } from "./nav";
import { PanelView } from "./panels";
import { previewAt } from "./panels/preview";
import { setDayPart, useStageFromPanel } from "./day-focus";
import { lookAt } from "./panels/look";
import { asDoKey, doSpot, type DoKey } from "@/lib/do-now";
import { QuickScreen, quickSteps } from "./quick";
import { useGuestListSave } from "./use-list";
import { Sheets } from "./sheets";
import { DesignChoice } from "./design-choice";
import { SidePreview } from "./side";
import { hintDone, spring, useToast } from "./ui";
import { markSignedOut, WELCOMED } from "./welcome";
import { problem } from "@/lib/page-crash";

// Screens slide in from the side you're going towards. The old screen
// leaves quickly, so the next one is there in a moment.
const slide = {
  enter: (d: number) => ({ x: d * 48, opacity: 0 }),
  centre: { x: 0, opacity: 1 },
  exit: (d: number) => ({ x: d * -32, opacity: 0, transition: { duration: 0.14, ease: "easeIn" as const } }),
};

// A link from the website: /new?design=wedding-blush-rose (a gallery card: that kind of event, wearing that
// card's look) or /new?type=christmas (that kind of event).
type Asked = { kind: string; look?: Look };
function askedFor(): Asked | null {
  const q = new URLSearchParams(window.location.search);
  const design = designOf(q.get("design"));
  if (design) return { kind: design.kind, look: design.look };
  const type = q.get("type");
  return type && eventType(type) ? { kind: type } : null;
}

function started(d: Draft, a: Asked): Draft {
  const next = a.look ? { ...applyLook(applyType(d, a.kind), a.look), backdrop: undefined } : applyType(d, a.kind);
  return { ...next, quickAt: "who" };
}

// What the builder opens with. An event with something in it is never replaced here: the host is asked (`choice`).
// `signin`: the website's Sign in link, /new?signin=1. `todo`: a help article's Do it now, /new?do=look.
function firstOpen(): { draft: Draft; choice: Asked | null; signin: boolean; todo?: DoKey | null } {
  const d = loadDraft();
  const asked = askedFor();
  const signin = new URLSearchParams(window.location.search).has("signin");
  const todo = asDoKey(new URLSearchParams(window.location.search).get("do"));
  if (todo) return { draft: d, choice: null, signin: false, todo };
  if (!asked) return { draft: d, choice: null, signin };
  if (!d.eventType) return { draft: started(d, asked), choice: null, signin };
  const empty = !d.eventId && !worthKeeping(d) && !d.cover;
  return empty ? { draft: started(newDraft(), asked), choice: null, signin } : { draft: d, choice: asked, signin };
}

// The true reason a change to an event was refused.
function refused(r: { why: "not-yours" | "signal" | "other"; message: string }, done: "deleted" | "cancelled"): string {
  if (r.why === "not-yours") return `This event belongs to a different account, so it can't be ${done} from here. Sign out, then sign in with the email you made it with.`;
  if (r.why === "signal") return `It couldn't be ${done}: in2min2 couldn't be reached. Check your connection and try again.`;
  return problem(`Something went wrong, so it wasn't ${done}. Please try again in a minute.`, r.message);
}

function startPlace(d: Draft): Omit<Nav, "n"> {
  const base = { panel: null, sheet: null };
  if (d.quickDone || d.eventId || (d.eventType && d.title.trim() && d.date)) return { ...base, screen: "home" };
  // Nothing started: the welcome page, every time (owner, 23 Dec 2026: a clear front door).
  if (!d.eventType) return { ...base, screen: "welcome" };
  const at = d.quickAt as Screen | undefined;
  return { ...base, screen: at && (quickSteps(d).includes(at) || at === "ready") ? at : "who" };
}

// Things that follow other things until the host takes over: the event's
// name follows the names, and ready-made words follow the facts.
function derive(prev: Draft, next: Draft): Draft {
  let d = next;
  if (d.stars.names !== prev.stars.names || d.milestone !== prev.milestone || d.eventType !== prev.eventType) {
    if (!prev.title.trim() || prev.title === titleFor(prev)) d = { ...d, title: titleFor(d) };
  }
  if (d.wordsBy === "suggested") {
    const w = suggestedWords(d);
    if (COPY_KEYS.some((k) => w[k] !== d.copy[k])) d = { ...d, copy: w };
  }
  // The number of guests follows the list, unless the host typed their own.
  // Not when the list goes altogether (moved into Who's invited): the number stays.
  if (d.guestList && d.guestList.entries !== prev.guestList?.entries) {
    const before = listPeople(prev.guestList);
    const now = listPeople(d.guestList);
    if (d.expectedGuests === null || (before > 0 && d.expectedGuests === before)) d = { ...d, expectedGuests: now || null };
  }
  return d;
}

export default function Builder2() {
  const [first] = useState(firstOpen);
  const [draft, setDraft] = useState<Draft>(first.draft);
  const [choice, setChoice] = useState(first.choice);
  // The website's ?design=, ?type= or ?signin= is used once: a reload mustn't start or ask again.
  useEffect(() => {
    const u = new URL(window.location.href);
    if (!["design", "type", "signin", "do"].some((k) => u.searchParams.has(k))) return;
    u.searchParams.delete("design");
    u.searchParams.delete("type");
    u.searchParams.delete("signin");
    u.searchParams.delete("do");
    window.history.replaceState(window.history.state, "", u.pathname + u.search);
  }, []);
  const [now] = useState(() => Date.now());
  const [saved, setSaved] = useState(true);
  const [toast, say] = useToast();
  const { session, ready: authReady } = useSession();
  const sensitive = !!eventType(draft.eventType)?.sensitive;
  const replies = useReplies(draft.eventId, session);
  const photos = usePhotos(draft.eventId, session, draft.scale, sensitive);
  const { nav, dir, go, back: navBack, replace } = useNav(() => startPlace(draft));
  useStageFromPanel(nav.panel);

  const update = useCallback((fn: (d: Draft) => Draft) => setDraft((d) => derive(d, fn(d))), []);

  // Save shortly after each change, and at once if the page is closed,
  // reloaded or put in the background, so the last letters typed are kept.
  const latest = useRef(draft);
  const me = useRef<string | null>(null);   // who is signed in, for show()
  useEffect(() => {
    latest.current = draft;
    const timer = window.setTimeout(() => setSaved(saveDraft(draft)), 250);
    return () => window.clearTimeout(timer);
  }, [draft]);
  useEffect(() => {
    const flush = () => { saveDraft(latest.current); };
    const onHide = () => { if (document.visibilityState === "hidden") flush(); };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      flush();
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, []);

  // Opened from the home-screen icon by a signed-in host with nothing started
  // on this device: go straight to Your events, not the welcome screen.
  const landed = useRef(false);
  useEffect(() => {
    if (landed.current || !session || nav.sheet || !isStandalone()) return;
    landed.current = true;
    if (!latest.current.eventType) go({ sheet: "events" });
  }, [session, nav.sheet, go]);

  // Back: close the sheet, then the panel, then the previous Quick start screen.
  const back = useCallback(() => navBack((cur) => {
    if (cur.sheet) return { sheet: null };
    if (cur.panel) return { panel: null };
    const steps = quickSteps(latest.current);
    if (cur.screen === "ready") return { screen: steps[steps.length - 1] };
    const i = steps.indexOf(cur.screen);
    return i > 0 ? { screen: steps[i - 1] } : {};
  }), [navBack]);

  // Escape closes an open panel (sheets close themselves).
  useEffect(() => {
    if (!nav.panel || nav.sheet) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") void back(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [nav.panel, nav.sheet, back]);

  // Coming back to the Home tiles puts the page where it was.
  const homeY = useRef(0);
  const open = useCallback((panel: NonNullable<Nav["panel"]>) => {
    if (!latest.current.eventType && panel !== "settings" && panel !== "list") return;
    if (!nav.panel) homeY.current = window.scrollY;
    go({ panel, sheet: null, direct: !nav.panel && nav.screen === "home" });
  }, [go, nav.panel, nav.screen]);
  const openSheet = useCallback((sheet: NonNullable<Nav["sheet"]>) => go({ sheet }), [go]);
  const placeKey = nav.panel ? `p:${nav.panel}` : `s:${nav.screen}`;
  // Laptops: the live preview beside the builder, once there's an event to
  // show (not on the welcome or the first question, nor beside the full
  // preview, nor on Replies, which uses the width for its own two columns). #b2 carries it, so the bottom bar (portalled there) can line up.
  const side = !!draft.eventType && !["welcome", "what"].includes(nav.screen) && nav.panel !== "preview" && nav.panel !== "replies";
  useEffect(() => {
    const root = document.getElementById("b2");
    if (!root) return;
    if (side) root.dataset.side = placeKey === "s:home" ? "home" : "panel"; else delete root.dataset.side;
  }, [side, placeKey]);
  const scrollTo = useRef(0);
  useEffect(() => { scrollTo.current = placeKey === "s:home" && dir < 0 ? homeY.current : 0; }, [placeKey, dir]);

  // ── Sign-in, in a sheet, then carry on with what was asked ──
  const [signIn, setSignIn] = useState<{ why: string; then?: () => void }>({ why: "" });
  const askSignIn = useCallback((why: string, then?: () => void) => {
    setSignIn({ why, then });
    go({ sheet: "signin" });
  }, [go]);
  const signedIn = useCallback(async () => {
    const then = signIn.then;
    await back();
    say("You're signed in.");
    then?.();
  }, [signIn, back, say]);

  // ── The AI writer ──
  const [ai, setAi] = useState<AiState>({ busy: null, error: null, trimmed: false, done: false });
  // One AI write at a time (each one counts towards the host's 20 a day), and
  // the background write happens once per visit.
  const aiBusy = useRef(false);
  const autoWrote = useRef(false);
  const writeAllRef = useRef<() => Promise<void>>(async () => {});
  // The words go into the boxes as they're written, so the host sees them
  // appear. If the writing then fails, the words from before come back.
  const live = useCallback((keys: CopyKey[]) => {
    const { copy, translation, wordsBy, copyBy } = latest.current;
    let touched = false;
    const filled = (b?: Partial<Record<CopyKey, string>>) => Object.fromEntries(Object.entries(b ?? {}).filter(([, v]) => v)) as Partial<Record<CopyKey, string>>;
    const onPartial = (c: Partial<Record<CopyKey, string>>, tr?: Partial<Record<CopyKey, string>>) => {
      const got = keys.filter((k) => c[k]);
      if (!got.length) return;
      touched = true;
      update((x) => ({
        ...x, wordsBy: "ai", copy: { ...x.copy, ...filled(c) }, copyBy: markBoxes(x, got, "ai"),
        translation: tr ? { ...x.translation, ...filled(tr) } : x.translation,
      }));
    };
    const undo = () => { if (touched) update((x) => ({ ...x, copy, translation, wordsBy, copyBy })); };
    return { onPartial, undo };
  }, [update]);

  const writeAll = useCallback(async () => {
    if (aiBusy.current) return;
    aiBusy.current = true;
    autoWrote.current = true;
    setAi({ busy: "all", error: null, trimmed: false, done: false });
    // A thank-you the host wrote themselves is left alone: it's on another screen.
    const theirs = boxBy(latest.current, "post_event_thank_you") === "host";
    const keys = COPY_KEYS.filter((k) => !theirs || k !== "post_event_thank_you");
    const only = <T extends Partial<Record<string, string>>>(c: T): T => (theirs ? { ...c, post_event_thank_you: undefined } : c);
    const w = live(keys);
    const r = await aiWrite(latest.current, undefined, (c, tr) => w.onPartial(only(c), tr && only(tr)));
    aiBusy.current = false;
    if (!r.ok) {
      w.undo();
      setAi({ busy: null, error: r.signIn ? null : r.message, at: "all", trimmed: false, done: false });
      if (r.signIn) askSignIn("Sign in (free) and the AI writes your words straight away, in up to two languages.", () => void writeAllRef.current());
      return;
    }
    const got = Object.fromEntries(keys.filter((k) => r.copy[k] !== undefined).map((k) => [k, r.copy[k]!]));
    const gotSecond = Object.fromEntries(keys.filter((k) => r.translation?.[k] !== undefined).map((k) => [k, r.translation![k]!]));
    update((x) => ({
      ...x, wordsBy: "ai", copy: { ...x.copy, ...got }, copyBy: markBoxes(x, keys.filter((k) => r.copy[k]), "ai"),
      translation: r.translation ? { ...x.translation, ...gotSecond } : x.translation,
    }));
    setAi({ busy: null, error: null, trimmed: r.trimmed, done: true });
  }, [askSignIn, update, live]);
  useEffect(() => { writeAllRef.current = writeAll; }, [writeAll]);

  const writeOne = useCallback(async (key: CopyKey, adjust: Adjustment) => {
    if (aiBusy.current) return;
    aiBusy.current = true;
    setAi((a) => ({ ...a, busy: key, error: null }));
    const w = live([key]);
    const r = await aiWrite(latest.current, { key, adjust }, w.onPartial);
    aiBusy.current = false;
    if (!r.ok) {
      w.undo();
      setAi((a) => ({ ...a, busy: null, error: r.signIn ? null : r.message, at: key }));
      if (r.signIn) askSignIn("Sign in (free) to let the AI change your words.");
      return;
    }
    const text = r.copy[key];
    const tr = r.translation?.[key];
    update((x) => ({
      ...x, wordsBy: "ai", copy: text ? { ...x.copy, [key]: text } : x.copy, copyBy: text ? markBoxes(x, [key], "ai") : x.copyBy,
      translation: tr ? { ...x.translation, [key]: tr } : x.translation,
    }));
    setAi((a) => ({ ...a, busy: null, trimmed: r.trimmed }));
  }, [askSignIn, update, live]);

  // The Welcome words on the day, written or changed one at a time.
  const writeDay = useCallback(async (adjust: Adjustment) => {
    if (aiBusy.current) return;
    aiBusy.current = true;
    setAi((a) => ({ ...a, busy: "day_welcome", error: null }));
    const before = latest.current.day;
    const put = (words?: string, second?: string) => {
      if (words) update((x) => ({ ...x, day: { ...x.day, words, ...(second ? { second } : {}) } }));
    };
    const r = await aiWrite(latest.current, { key: "day_welcome", adjust }, (c, tr) => put(c.day_welcome, tr?.day_welcome));
    aiBusy.current = false;
    if (!r.ok) {
      update((x) => ({ ...x, day: before }));
      setAi((a) => ({ ...a, busy: null, error: r.signIn ? null : r.message, at: "day_welcome" }));
      if (r.signIn) askSignIn("Sign in (free) to let the AI write your words.");
      return;
    }
    put(r.copy.day_welcome, r.translation?.day_welcome);
    setAi((a) => ({ ...a, busy: null, trimmed: r.trimmed }));
  }, [askSignIn, update]);

  // Once the facts are in and the host is signed in, the AI writes the words
  // in the background while they choose a look and a photo (once per visit).
  useEffect(() => {
    if (autoWrote.current || !session || !["look", "photo", "ready"].includes(nav.screen)) return;
    const d = latest.current;
    const blank = COPY_KEYS.every((k) => !d.copy[k].trim());
    if (d.wordsBy !== "suggested" && !(blank && !d.wordsBy)) return;
    const t = window.setTimeout(() => void writeAll(), 0);
    return () => window.clearTimeout(t);
  }, [session, nav.screen, writeAll]);

  // ── The guest list (lib/guest-list.ts) ──
  const listSave = useGuestListSave(draft, update, session);
  const saveList = listSave.save;
  const refreshReplies = replies.refresh;
  const [listMoved, setListMoved] = useState(0);
  // Into Who's invited: everything saved first, then moved in one go.
  const moveList = useCallback(async (eventId: string): Promise<string | null> => {
    if (!latest.current.guestList) return null;
    if (!(await saveList())) return "Your guest list couldn't be saved to your account yet. It is still on this phone.";
    const l = latest.current.guestList;
    if (!l) return null;
    // Only the ticked names go; the rest stay on the list for later.
    const skip = new Set(latest.current.listSkip);
    const chosen = l.entries.filter((e) => !skip.has(e.id));
    if (!chosen.length) { await keepListWithEvent(supabase(), l.id, eventId); return null; }
    const all = chosen.length === l.entries.length;
    const r = all ? await moveListToEvent(supabase(), l, eventId) : await moveSomeToEvent(supabase(), chosen, eventId);
    if (!r.ok) return problem("Your guest list couldn't be added to Who's invited yet. It is still saved.", r.message);
    if (all) update((x) => ({ ...x, guestList: undefined, listSkip: undefined }));
    else {
      await keepListWithEvent(supabase(), l.id, eventId);
      update((x) => (x.guestList?.id === l.id ? { ...x, guestList: chosen.reduce((g, e) => removeEntry(g, e.id), x.guestList) } : x));
    }
    setListMoved(r.added);
    refreshReplies();
    return null;
  }, [saveList, update, refreshReplies]);
  const moveMyList = useCallback(async () => {
    const eventId = latest.current.eventId;
    if (!eventId) return;
    const problem = await moveList(eventId);
    say(problem ?? "Added to Who's invited. Nothing is sent until you send it.");
  }, [moveList, say]);

  // ── Publishing ──
  const [pub, setPub] = useState<PubState>({ busy: false, error: null, note: null, done: false });
  const publishRef = useRef<() => Promise<void>>(async () => {});
  const publish = useCallback(async () => {
    const { data: auth } = await supabase().auth.getSession();
    if (!auth.session) {
      askSignIn("Sign in to publish. It's free, and it keeps your event safe in your account.", () => void publishRef.current());
      return;
    }
    const d0 = latest.current;
    const d = { ...d0, slug: d0.slug || suggestedSlug(d0) };
    setPub({ busy: true, error: null, note: null, done: false });
    const r = await publishDraft(supabase(), d);
    if (!r.ok) {
      setPub({ busy: false, error: r.message, note: null, done: false });
      return;
    }
    // The main photo and the picture WhatsApp shows (0005). If this fails the
    // page is still published; it just shows initials and no picture.
    const m = await saveMedia(supabase(), { ...d, eventId: r.eventId }, r.eventId).catch((e: unknown) => ({ ok: false as const, message: String(e) }));
    update((x) => {
      // Keep the web address, so changing the name later never breaks links already shared.
      const next = {
        ...x, slug: x.slug || r.path.split("/")[2] || d.slug, eventId: r.eventId, publishedPath: r.path, shortPath: r.shortPath,
        offerClaimed: x.offerClaimed || !!r.offer?.ok, quickDone: true,
        ...(m.ok ? { coverKey: m.coverKey, shareKey: m.shareKey, mediaHash: m.mediaHash, heroKeys: m.heroKeys, heroHash: m.heroHash, dayKeys: m.dayKeys, dayHash: m.dayHash } : {}),
      };
      return { ...next, publishedHash: fingerprint(next) };
    });
    // The guest list: personal invitations from it on the first publish;
    // with a shared or open link it waits, and can be used later.
    let listNote: string | null = null;
    const list = latest.current.guestList;
    if (list?.entries.length) {
      const way = d.inviteWay ?? (d.scale === "community" ? "open" : "personal");
      if (way === "personal" && !d0.eventId) listNote = await moveList(r.eventId);
      else if (await saveList()) await keepListWithEvent(supabase(), list.id, r.eventId);
    }
    const photoNote = !m.ok
      ? problem('Your page is published, but the photo and the WhatsApp picture couldn\'t be saved yet. Press "Update my page" to try again.', m.message)
      : m.heroNote || m.dayNote ? problem('Your page is published, but some of the extra photos couldn\'t be saved yet. Press "Update my page" to try again.', m.heroNote ?? m.dayNote ?? "") : null;
    setPub({ busy: false, error: null, note: [r.offer?.message, photoNote, listNote].filter(Boolean).join(" ") || null, done: true, first: !d0.eventId });
    say(d0.eventId ? "Your page is updated." : "Published! Now share it.");
    // The first time: close this panel, land on the event Home, and open Share.
    if (!d0.eventId) {
      await back();
      replace({ screen: "home", panel: null, sheet: null });
      go({ sheet: "share" });
    }
  }, [askSignIn, update, say, back, go, replace, moveList, saveList]);
  useEffect(() => { publishRef.current = publish; }, [publish]);

  // ── Something missing before publishing: show where, in red ──
  const [flagMissing, setFlagMissing] = useState(false);
  const goToMissing = useCallback((step?: number, words?: boolean) => {
    setFlagMissing(true);
    const first = step === undefined ? missingForPublish(latest.current)[0] : undefined;
    const at = step ?? first?.step;
    if (at === undefined) return;
    const panel = words ?? first?.words ? "words" : MISSING_PANEL[at] ?? "publish";
    if (nav.panel === "publish" && panel !== "publish") { homeY.current = window.scrollY; go({ panel, sheet: null, fix: true }); return; }
    open(panel);
  }, [open, go, nav.panel]);

  // ── Your events: switch between events, on any device ──
  const [mine, setMine] = useState<{ list: MyEvent[] | null; error: string | null }>({ list: null, error: null });
  const [shelf, setShelf] = useState<Shelved[]>(() => readShelf());
  const [opening, setOpening] = useState<string | null>(null);
  const [lists, setLists] = useState<AccountList[]>([]);
  const userId = session?.user.id ?? null;
  const refreshMine = useCallback(async () => {
    setShelf(readShelf());
    if (!userId) { setMine({ list: null, error: null }); setLists([]); return; }
    setLists(await listsInAccount(supabase()));
    const r = await listMyEvents(supabase(), userId);
    setMine(r.ok ? { list: r.events, error: null } : { list: null, error: problem("Your events couldn’t be fetched.", r.message) });
  }, [userId]);
  useEffect(() => { const t = window.setTimeout(() => void refreshMine(), 0); return () => window.clearTimeout(t); }, [refreshMine]);
  // After publishing, the list shows the new or changed event.
  useEffect(() => {
    if (!pub.done) return;
    const t = window.setTimeout(() => void refreshMine(), 0);
    return () => window.clearTimeout(t);
  }, [pub.done, refreshMine]);

  // Puts a draft on screen, fresh: its own Home (or where its Quick start got to).
  const show = useCallback((d0: Draft) => {
    const d = d0.owner || !me.current ? d0 : { ...d0, owner: me.current };
    saveDraft(d);
    setDraft(d);
    autoWrote.current = !!d.eventId;
    setAi({ busy: null, error: null, trimmed: false, done: false });
    setPub({ busy: false, error: null, note: null, done: false });
    replace({ ...startPlace(d), panel: null, sheet: null });
  }, [replace]);

  // The event open now is kept on this phone's shelf if it has work that
  // isn't in the account yet, so switching never loses anything. Returns
  // false (and says why) if the phone's storage is too full to keep it.
  const keepCurrent = useCallback((): boolean => {
    const cur = latest.current;
    if (!worthKeeping(cur)) return true;
    const kept = shelve(cur);
    if (kept === false) {
      say(`This phone's storage is full, so “${cur.title || "this event"}” couldn't be kept. Publish it first, then try again.`);
      return false;
    }
    if (kept === "no-photos") say(`“${cur.title || "Your event"}” is kept on this phone, but without its new photos: the phone's storage is full.`);
    return true;
  }, [say]);

  const openEvent = useCallback(async (key: string, fromAccount: boolean, to?: "after") => {
    if (shelfKey(latest.current) === key) {
      if (to) { previewAt("after"); go({ sheet: null, panel: "preview" }); } else await back();
      return;
    }
    // A copy on this phone with changes not yet live wins over the account's.
    let next = readShelf().find((x) => x.key === key)?.draft ?? null;
    if (!next && fromAccount) {
      setOpening(key);
      const r = await loadEvent(supabase(), key);
      setOpening(null);
      if (!r.ok) { say(problem("That event couldn't be opened. Check your signal and try again.", r.message)); return; }
      next = r.draft;
    }
    if (!next || !keepCurrent()) return;
    takeFromShelf(key);
    setShelf(readShelf());
    show(next);
    say(next.eventId && unpublishedChanges(next) ? `Opened “${next.title}”, with your changes that aren't live yet.` : `Opened “${next.title || "your event"}”.`);
    if (to) { previewAt("after"); window.setTimeout(() => go({ panel: "preview" }), 0); }
  }, [back, go, keepCurrent, say, show]);

  // A guest list with no event yet: from this phone, or from the account.
  const openList = useCallback(async (id: string) => {
    const show_ = () => window.setTimeout(() => go({ panel: "list", sheet: null }), 120);
    if (latest.current.guestList?.id === id) { go({ panel: "list", sheet: null }); return; }
    const kept = readShelf().find((x) => x.draft.guestList?.id === id);
    if (kept) { await openEvent(kept.key, false); show_(); return; }
    const found = (await listsInAccount(supabase())).find((x) => x.id === id);
    const r = await pullList(supabase(), id);
    if (!r.ok || !r.entries) { say("That guest list couldn't be opened. Check your signal and try again."); return; }
    if (!keepCurrent()) return;
    const base = { ...newDraft(), title: found?.title ?? "", guestList: { ...newList(), id, entries: r.entries, inAccount: true }, expectedGuests: r.entries.reduce((n, e) => n + e.size, 0) };
    setShelf(readShelf());
    show(found?.eventType && eventType(found.eventType) ? { ...applyType(base, found.eventType), title: base.title, quickAt: "who" } : base);
    show_();
  }, [go, openEvent, say, keepCurrent, show]);

  // The website's Sign in: ask for sign-in, then go to the host's event, or to
  // Your events when there is more than one (or work on this phone to keep).
  // True when that one event is the one now open.
  const arrive = useCallback(async (): Promise<boolean> => {
    const { data } = await supabase().auth.getSession();
    if (!data.session) return false;
    say("Opening your events…");
    const r = await listMyEvents(supabase(), data.session.user.id);
    if (!r.ok) { go({ sheet: "events" }); return false; }
    if (!r.events.length) {
      // Only a guest list so far: open that.
      const [list] = await listsInAccount(supabase());
      if (list) await openList(list.id);
      else say("No published events in this account yet.");
      return false;
    }
    const cur = latest.current;
    const only = r.events.length === 1 ? r.events[0] : null;
    if (only && shelfKey(cur) === only.id) return true;
    if (only && !worthKeeping(cur) && !readShelf().length) { await openEvent(only.id, true); return true; }
    go({ sheet: "events" });
    return false;
  }, [say, go, openEvent, openList]);

  // A help article's "Do it now": open that screen over the host's event. With
  // no event on this phone, find it in their account; a new visitor is told to
  // make the invitation first.
  const did = useRef(false);
  useEffect(() => {
    const key = first.todo;
    if (!key || did.current) return;
    did.current = true;
    const spot = doSpot(key);
    const openSpot = () => {
      if (spot.tab) lookAt(spot.tab);
      if (spot.part) setDayPart(spot.part);
      go(spot.sheet ? { sheet: spot.sheet, panel: null } : { panel: spot.panel, sheet: null });
    };
    const later = () => window.setTimeout(openSpot, 120);   // after the event is on screen
    const makeFirst = `First make your invitation. Then you’ll find ${spot.label} from Home.`;
    // The guest list needs no event: it can be the very first thing.
    if (spot.panel === "list" || startPlace(latest.current).screen === "home") { later(); return; }
    void supabase().auth.getSession().then(async ({ data }) => {
      // Half-way through the questions: finish them first.
      if (latest.current.eventType) { say(makeFirst); return; }
      if (data.session) { if (await arrive()) later(); }
      else if (spot.account) askSignIn(`Sign in to open ${spot.label} for your event.`, () => void arrive().then((ok) => { if (ok) later(); }));
      else say(makeFirst);
    });
  }, [first.todo, arrive, askSignIn, go, say]);
  const arrived = useRef(false);
  useEffect(() => {
    if (!first.signin || arrived.current) return;
    arrived.current = true;
    void supabase().auth.getSession().then(({ data }) => {
      if (data.session) void arrive();
      else askSignIn("Sign in to open your events and see your replies.", () => void arrive());
    });
  }, [first.signin, arrive, askSignIn]);

  // Leaves the screen if the event removed is the one open now; keeps the events list open.
  const dropOpen = useCallback((key: string) => {
    takeFromShelf(key);
    setShelf(readShelf());
    if (shelfKey(latest.current) === key) {
      clearDraft();
      show(newDraft());
      replace({ sheet: "events" });
    }
  }, [show, replace]);

  const cancelEvent = useCallback(async (key: string) => {
    const r = await cancelEventRow(supabase(), key);
    if (!r.ok) { say(refused(r, "cancelled")); return false; }
    say("Cancelled. Guests who open the link will see the page has closed.");
    await refreshMine();
    return true;
  }, [say, refreshMine]);

  const deleteEvent = useCallback(async (key: string, fromAccount: boolean) => {
    if (fromAccount) {
      const r = await deleteEventRow(supabase(), key);
      if (!r.ok) { say(refused(r, "deleted")); return false; }
    }
    dropOpen(key);
    say("Deleted.");
    await refreshMine();
    return true;
  }, [say, dropOpen, refreshMine]);

  const startAgain = useCallback(() => {
    if (!keepCurrent()) return;
    setShelf(readShelf());
    clearDraft();
    show(newDraft());
    replace({ screen: hintDone(WELCOMED) ? "what" : "welcome", panel: null, sheet: null });
  }, [keepCurrent, show, replace]);

  // ── One phone, several accounts (owner, 23 Dec 2026) ──
  // Work on screen belongs to the account it was made in. Signing out, or signing in as
  // someone else, puts it away on this phone (only its own account sees it again) and
  // leaves a clean screen: the welcome page after signing out, your own events after
  // signing in. Work made before signing in becomes the account's that signs in.
  const signedInAs = session?.user.id ?? null;
  const wasSignedInAs = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    if (!authReady) return;
    const before = wasSignedInAs.current;
    if (before === signedInAs) return;
    wasSignedInAs.current = signedInAs;
    me.current = signedInAs;
    setShelfOwner(signedInAs);
    setShelf(readShelf());
    const putAway = () => {
      const cur = latest.current;
      if (worthKeeping(cur)) shelve(cur);
      clearDraft();
      show(newDraft());
      setShelf(readShelf());
      if (!signedInAs) {
        replace({ screen: "welcome", panel: null, sheet: null });
        if (before) { markSignedOut(); say("You're signed out."); }
      } else if (before !== undefined) void arrive();
    };
    const cur = latest.current;
    if (cur.owner) { if (cur.owner !== signedInAs) putAway(); else if (before === null) void arrive(); return; }
    if (!signedInAs) return;
    // Not yet anyone's. Made before this change? Then it may be another account's published event.
    if (!cur.eventId) { update((d) => ({ ...d, owner: signedInAs })); if (before === null && !cur.eventType) void arrive(); return; }
    void canSeeEvent(supabase(), cur.eventId).then((yes) => {
      if (yes === null || latest.current.eventId !== cur.eventId) return;
      if (yes) update((d) => ({ ...d, owner: signedInAs }));
      else { const d = latest.current; if (worthKeeping(d)) shelve({ ...d, owner: "another-account" }); clearDraft(); show(newDraft()); setShelf(readShelf()); void arrive(); }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, signedInAs]);

  const startChosen = () => {
    if (!choice || !keepCurrent()) return;
    setShelf(readShelf());
    clearDraft();
    show(started(newDraft(), choice));
    setChoice(null);
  };

  const ctx = useMemo<B2>(() => ({
    d: draft, update, now, saved, session, say, nav, go, back, open, openSheet, askSignIn,
    ai, writeAll, writeOne, writeDay, pub, publish, replies, photos, startAgain,
    mine: { ...mine, lists, shelf, opening, refresh: refreshMine }, openEvent, cancelEvent, deleteEvent, flagMissing, goToMissing,
    listSave, listMoved, moveMyList, openList,
  }), [draft, update, now, saved, session, say, nav, go, back, open, openSheet, askSignIn, ai, writeAll, writeOne, writeDay, pub, publish, replies, photos, startAgain,
    mine, lists, shelf, opening, refreshMine, openEvent, cancelEvent, deleteEvent, flagMissing, goToMissing,
    listSave, listMoved, moveMyList, openList]);

  return (
    <B2Context.Provider value={ctx}>
      <MotionConfig reducedMotion="user">
        <div className="b2-desk">
          <div className="b2-shell" data-wide={placeKey === "s:home" ? "" : undefined} data-dash={placeKey === "p:replies" ? "" : undefined}>
            <AnimatePresence mode="wait" custom={dir} initial={false} onExitComplete={() => window.scrollTo(0, scrollTo.current)}>
              <motion.div key={placeKey} custom={dir} variants={slide} initial="enter" animate="centre" exit="exit" transition={spring}>
                {nav.panel ? <PanelView panel={nav.panel} /> : nav.screen === "home" ? <Home /> : <QuickScreen screen={nav.screen} />}
              </motion.div>
            </AnimatePresence>
            <Sheets signInWhy={signIn.why} onSignedIn={() => void signedIn()} />
            <DesignChoice open={!!choice} onNew={startChosen} onKeep={() => setChoice(null)}
              current={draft.title.trim() || eventType(draft.eventType)?.label || "your invitation"}
              fresh={choice?.look ? "Start a new one with this design" : `Start a new one: ${eventType(choice?.kind ?? null)?.label ?? ""}`} />
            {toast}
          </div>
          {side && <SidePreview />}
        </div>
      </MotionConfig>
    </B2Context.Provider>
  );
}
