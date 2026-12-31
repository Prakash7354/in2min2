"use client";

// The form on /g: occasion, language, your name (and, for one person, theirs) make the link; the captions are written from it.
import { useMemo, useState } from "react";
import { Icon } from "@/components/icons";
import { caption, captionBoth, greetingLink, greetingOf, type CaptionKind, type GreetingLang } from "@/lib/greetings";
import { viberUrl, whatsappUrl } from "@/lib/share";

type Item = { slug: string; name: Record<GreetingLang, string>; date: string };
const day = (iso: string) => !iso ? "date varies (moon or region)" : new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function GreetingMaker({ greetings }: { greetings: Item[] }) {
  const [slug, setSlug] = useState(greetings[0]!.slug);
  const [picked, setMode] = useState<"en" | "ne" | "both">("en");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [founder, setFounder] = useState(false);
  const [copied, setCopied] = useState("");
  const g = greetingOf(slug)!;
  const mode = g.onlyEnglish ? "en" : picked;   // Lunar New Year and Valentine's have no Nepali card
  const lang: GreetingLang = mode === "ne" ? "ne" : "en", dual = mode === "both";

  const link = useMemo(() => greetingLink(g, { from, to, lang, dual }), [g, lang, dual, from, to]);
  // the personal caption names the person; the group's link has no "to" so the envelope says "You and your family"
  const groupLink = useMemo(() => greetingLink(g, { from, to: "", lang, dual }), [g, lang, dual, from]);

  const copy = async (key: string, text: string) => {
    try { await navigator.clipboard.writeText(text); setCopied(key); setTimeout(() => setCopied(""), 1800); } catch { setCopied("failed"); }
  };
  const boxes: { key: CaptionKind; title: string; hint: string; text: string; send: boolean }[] = [
    { key: "personal", title: "One person", hint: "WhatsApp, Viber or a text, with their name on the envelope", text: dual ? captionBoth(g, "personal", { link, guest: to, founder }) : caption(g, "personal", lang, { link, guest: to, founder }), send: true },
    { key: "group", title: "A family or community group", hint: "One link for everyone: the envelope says “You and your family”", text: dual ? captionBoth(g, "group", { link: groupLink, founder }) : caption(g, "group", lang, { link: groupLink, founder }), send: true },
    { key: "social", title: "A post on Instagram, Facebook or TikTok", hint: "A warm note and a few tags; paste it with the link", text: dual ? captionBoth(g, "social", { link: groupLink }) : caption(g, "social", lang, { link: groupLink }), send: false },
  ];

  return (
    <main className="min-h-dvh bg-[#fbf7ee] px-4 py-8 text-[#12183a]">
      <div className="mx-auto grid w-full max-w-xl gap-6">
        <header className="grid gap-2">
          <p className="m-0 text-sm font-bold uppercase tracking-widest text-[#8a6414]">in2min2 greetings</p>
          <h1 className="m-0 font-display text-3xl font-extrabold leading-tight">Send a greeting</h1>
          <p className="m-0 text-base text-[#4a4f66]">Pick the occasion, add your name, and send the link. They tap it, open the envelope and read your wish. No app and no sign-in for them, and nothing is saved on our side.</p>
        </header>

        <section className="grid gap-3" aria-label="Occasion">
          <h2 className="m-0 text-lg font-bold">1. Which occasion?</h2>
          <div className="grid gap-2">
            {greetings.map((i) => (
              <label key={i.slug} className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 ${slug === i.slug ? "border-[#c9a24a] bg-white" : "border-[#e3d9c2] bg-[#fffdf8]"}`}>
                <span className="flex items-center gap-3"><input type="radio" name="occasion" checked={slug === i.slug} onChange={() => setSlug(i.slug)} className="size-5 accent-[#12183a]" /><span className="font-bold">{i.name.en}</span></span>
                <span className="text-sm text-[#4a4f66]">{day(i.date)}</span>
              </label>
            ))}
          </div>
        </section>

        {!g.onlyEnglish && <section className="grid gap-3" aria-label="Language">
          <h2 className="m-0 text-lg font-bold">2. Which language?</h2>
          <div className="flex gap-2">
            {([["en", "English"], ["ne", "नेपाली"], ["both", "English + नेपाली"]] as const).map(([k, label]) => (
              <button key={k} type="button" onClick={() => setMode(k)} aria-pressed={mode === k}
                className={`min-h-12 flex-1 rounded-2xl border-2 px-4 font-bold ${mode === k ? "border-[#c9a24a] bg-white" : "border-[#e3d9c2] bg-[#fffdf8]"}`}>{label}</button>
            ))}
          </div>
        </section>}

        <section className="grid gap-3" aria-label="Names">
          <h2 className="m-0 text-lg font-bold">3. Who is it from?</h2>
          <label className="grid gap-1 text-sm font-semibold">Your name
            <input value={from} onChange={(e) => setFrom(e.target.value)} maxLength={40} autoComplete="given-name" placeholder="For example, Prakash"
              className="min-h-12 rounded-2xl border-2 border-[#e3d9c2] bg-white px-4 text-base font-normal outline-none focus:border-[#c9a24a]" />
          </label>
          <label className="grid gap-1 text-sm font-semibold">Who is it for? <span className="font-normal text-[#4a4f66]">(optional: leave empty for a group)</span>
            <input value={to} onChange={(e) => setTo(e.target.value)} maxLength={40} placeholder="For example, Anita"
              className="min-h-12 rounded-2xl border-2 border-[#e3d9c2] bg-white px-4 text-base font-normal outline-none focus:border-[#c9a24a]" />
          </label>
        </section>

        <section className="grid gap-3 rounded-3xl bg-[#12183a] p-5 text-white" aria-label="Your link">
          <h2 className="m-0 text-lg font-bold">Your link</h2>
          <input readOnly value={link} onFocus={(e) => e.currentTarget.select()} aria-label="Greeting link"
            className="min-h-12 w-full rounded-2xl border-0 bg-white/10 px-4 font-mono text-sm text-white" />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => copy("link", link)} className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-[#e8c774] px-5 font-bold text-[#12183a]">
              <Icon name="copy" className="size-5" />{copied === "link" ? "Copied" : "Copy link"}
            </button>
            <a href={link} target="_blank" rel="noopener" className="inline-flex min-h-12 items-center gap-2 rounded-2xl border-2 border-white/50 px-5 font-bold text-white">
              <Icon name="eye" className="size-5" />See it as they will
            </a>
          </div>
          {!from.trim() && <p className="m-0 text-sm text-[#e8c774]"><Icon name="info" className="mr-2 inline-block size-4 align-[-0.15em]" />Add your name above so the envelope says who it is from.</p>}
        </section>

        <section className="grid gap-4" aria-label="Captions">
          <h2 className="m-0 text-lg font-bold">Ready-made words to send with it</h2>
          <label className="flex items-center gap-3 text-sm font-semibold"><input type="checkbox" checked={founder} onChange={(e) => setFounder(e.target.checked)} className="size-5 accent-[#12183a]" />
            Add one line that I built this small website (for friends, not for family groups)</label>
          {boxes.map((b) => (
            <div key={b.key} className="grid gap-2 rounded-2xl border-2 border-[#e3d9c2] bg-white p-4">
              <h3 className="m-0 text-base font-bold">{b.title}</h3>
              <p className="m-0 text-sm text-[#4a4f66]">{b.hint}</p>
              <p className="m-0 whitespace-pre-wrap rounded-xl bg-[#fbf7ee] p-3 text-[15px] leading-relaxed">{b.text}</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => copy(b.key, b.text)} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#12183a] px-4 text-sm font-bold text-white"><Icon name="copy" className="size-4" />{copied === b.key ? "Copied" : "Copy words"}</button>
                {b.send && <a href={whatsappUrl("", b.text)} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center rounded-xl border-2 border-[#12183a] px-4 text-sm font-bold">WhatsApp</a>}
                {b.send && <a href={viberUrl("", b.text)} className="inline-flex min-h-11 items-center rounded-xl border-2 border-[#12183a] px-4 text-sm font-bold">Viber</a>}
              </div>
            </div>
          ))}
          {copied === "failed" && <p role="alert" className="m-0 text-sm font-semibold text-[#8e1b1b]">This browser would not copy. Press and hold the words, then choose Copy.</p>}
        </section>
      </div>
    </main>
  );
}

