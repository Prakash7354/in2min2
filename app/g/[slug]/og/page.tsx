// The preview picture's drawing board (1200 x 630): a teaser of the greeting card on the left and the occasion's name in large
// lettering on the right, on a glow in the card's own colours. Everything sits inside the middle 70 % (x 180 to 1020, y 94 to 536) so
// no app crops it. scripts/dev/make-greeting-og.mjs photographs it into public/greetings/{slug}-og.jpg. Never listed.

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import EventView from "@/components/event/event-view";
import { eventFontVariables } from "@/components/event/fonts";
import { TEXT_STYLES } from "@/lib/catalog";
import { greetingDraft, greetingLang, greetingOf, greetingWords } from "@/lib/greetings";
import { toViewData } from "@/lib/draft";
import { designTone } from "@/lib/site-samples";

export const metadata: Metadata = { title: "Greeting picture", robots: { index: false, follow: false } };

export default async function GreetingOg({ params, searchParams }: PageProps<"/g/[slug]/og">) {
  const { slug } = await params;
  const g = greetingOf(slug);
  if (!g) notFound();
  const q = await searchParams;
  const ql = typeof q.lang === "string" ? q.lang : undefined, lang = greetingLang(ql), dual = ql === "both";
  const words = greetingWords(g, lang);
  const draft = greetingDraft(g, { from: "", to: "", lang, dual });
  const data = { ...toViewData(draft), greeting: words };
  const t = designTone(data);
  const display = TEXT_STYLES.find((s) => s.key === draft.textStyle)?.display;
  // Fireworks greetings get a wide banner (made for Facebook's link card, 31 Dec 2026): the night sky with the gold fireworks and
  // ribbons across the whole width, the wish in large gold lettering in the middle, and a line that says to open it.
  if (g.fireworks) {
    const gold = { backgroundImage: "linear-gradient(180deg, #FFF1C2 0%, #E8C26A 55%, #C99A3A 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" } as const;
    const fadeDown = "linear-gradient(180deg, #000 55%, transparent 100%)";
    const fadeUp = "linear-gradient(0deg, #000 55%, transparent 100%)";
    return (
      <div className={eventFontVariables} lang={lang} style={{ width: 1200, height: 630, overflow: "hidden", position: "relative", background: "radial-gradient(ellipse at 50% 48%, #1b2f8f 0%, #0d1850 55%, #050a24 100%)" }}>
        <div style={{ position: "absolute", inset: "0 0 auto 0", height: 360, backgroundImage: "url(/art/frames/ny-champagne-top.webp)", backgroundSize: "1200px auto", backgroundPosition: "top center", backgroundRepeat: "no-repeat", WebkitMaskImage: fadeDown, maskImage: fadeDown }} />
        <div style={{ position: "absolute", inset: "auto 0 0 0", height: 300, backgroundImage: "url(/art/frames/ny-champagne-bottom.webp)", backgroundSize: "1200px auto", backgroundPosition: "bottom center", backgroundRepeat: "no-repeat", WebkitMaskImage: fadeUp, maskImage: fadeUp }} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 46% 40% at 50% 50%, rgba(5,10,36,.82) 0%, rgba(5,10,36,.55) 60%, transparent 100%)" }} />
        <div style={{ position: "absolute", left: 120, right: 120, top: 110, bottom: 110, display: "grid", alignContent: "center", justifyItems: "center", textAlign: "center", gap: 6 }}>
          <div style={{ fontFamily: "Georgia, serif", fontSize: 18, letterSpacing: lang === "ne" ? 0 : ".3em", textTransform: lang === "ne" ? "none" : "uppercase", color: "#F1D28A" }}>{dual ? "A greeting for you" : words.kicker}</div>
          <div style={{ fontFamily: display, fontSize: lang === "ne" ? 84 : 112, lineHeight: 1.2, fontWeight: 400, whiteSpace: "nowrap", paddingBlock: 8, ...gold }}>{g.title[lang]}</div>
          {dual && <div style={{ fontFamily: "var(--f-noto-serif-deva), serif", fontSize: 44, lineHeight: 1.5, color: "#F4D98F", textShadow: "0 2px 14px rgba(0,0,0,.6)" }} lang="ne">{g.title.ne}</div>}
          <div style={{ marginTop: 10, fontFamily: "Georgia, serif", fontSize: 23, color: "#f6ecd2", textShadow: "0 2px 10px rgba(0,0,0,.7)" }}>{lang === "ne" ? "खाम खोल्न थिच्नुहोस् ✨" : dual ? "Tap to open your envelope ✨ खाम खोल्न थिच्नुहोस्" : "Tap to open your envelope ✨"}</div>
        </div>
      </div>
    );
  }
  // An occasion with the owner's own photo (Tamu Lhosar's dancing girl): the photo fills the right side and melts into the card's deep
  // colour on the left, where the wish sits in gold script. Text stays inside x 120 to 640 (the apps crop the edges).
  if (g.photo) {
    const fade = "linear-gradient(90deg, transparent 0%, #000 34%)";
    return (
      <div className={eventFontVariables} lang={lang} style={{ width: 1200, height: 630, overflow: "hidden", position: "relative", background: t.deep }}>
        <div style={{ position: "absolute", left: 300, top: 0, width: 1120, height: 630, backgroundImage: `url(${g.photo})`, backgroundSize: "cover", backgroundPosition: "center", WebkitMaskImage: fade, maskImage: fade }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(90deg, ${t.deep} 0%, ${t.deep} 24%, transparent 58%), linear-gradient(0deg, rgba(0,0,0,.35) 0%, transparent 30%)` }} />
        <div style={{ position: "absolute", inset: "14px", border: `2px solid ${t.accent}`, opacity: 0.55, borderRadius: 6 }} />
        <div style={{ position: "absolute", left: 110, top: 90, bottom: 90, width: 540, display: "grid", alignContent: "center", gap: 12, color: "#fdf6e3" }}>
          <div style={{ fontFamily: "Georgia, serif", fontSize: 19, letterSpacing: lang === "ne" ? 0 : ".26em", textTransform: lang === "ne" ? "none" : "uppercase", color: t.accent }}>{dual ? "A greeting for you" : words.kicker}</div>
          <div style={{ fontFamily: display, fontSize: lang === "ne" ? 64 : 88, lineHeight: 1.12, fontWeight: 400, color: "#fff3d6", textShadow: "0 2px 18px rgba(0,0,0,.5)" }}>{g.title[lang]}</div>
          {dual && <div style={{ fontFamily: "var(--f-noto-serif-deva), serif", fontSize: 40, lineHeight: 1.4, color: "#F4D98F", textShadow: "0 2px 14px rgba(0,0,0,.6)" }} lang="ne">{g.title.ne}</div>}
          <div style={{ marginTop: 8, fontFamily: "Georgia, serif", fontSize: 22, color: "#f6ecd2" }}>{lang === "ne" ? "खाम खोल्न थिच्नुहोस् ✨" : dual ? "Tap to open your envelope ✨ खाम खोल्न थिच्नुहोस्" : "Tap to open your envelope ✨"}</div>
        </div>
      </div>
    );
  }
  return (
    <div className={eventFontVariables} lang={lang} style={{ width: 1200, height: 630, overflow: "hidden", position: "relative", background: `radial-gradient(circle at 30% 50%, ${t.glow}, ${t.deep} 80%)` }}>
      <div style={{ position: "absolute", left: 170, top: 71, width: 340, height: 488, overflow: "hidden", borderRadius: 12, boxShadow: "0 18px 50px rgba(0,0,0,.55)" }}>
        <EventView data={data} view="card" now={Date.UTC(2026, 11, 30, 12)} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 100, width: 480, height: 430, display: "grid", alignContent: "center", gap: 18, color: "#fdf6e3" }}>
        <div style={{ fontFamily: "Georgia, serif", fontSize: 20, letterSpacing: lang === "ne" ? 0 : ".22em", textTransform: lang === "ne" ? "none" : "uppercase", color: "#e8c774" }}>{words.kicker}</div>
        <div style={{ fontFamily: display, fontSize: lang === "ne" ? 62 : 76, lineHeight: 1.08, fontWeight: 400, textShadow: "0 2px 18px rgba(0,0,0,.45)" }}>{g.title[lang]}{dual && <div style={{ fontFamily: "var(--f-noto-serif-deva), serif", fontSize: 40, lineHeight: 1.3, marginTop: 6, color: "#f0e6cf" }} lang="ne">{g.title.ne}</div>}</div>
        <div style={{ fontFamily: "Georgia, serif", fontSize: 24, lineHeight: 1.35, color: "#f0e6cf" }}>{lang === "ne" ? "खाम खोल्न थिच्नुहोस्" : "Tap to open the envelope"}</div>
      </div>
    </div>
  );
}
