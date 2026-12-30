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
  return (
    <div className={eventFontVariables} lang={lang} style={{ width: 1200, height: 630, overflow: "hidden", position: "relative", background: `radial-gradient(circle at 30% 50%, ${t.glow}, ${t.deep} 80%)` }}>
      <div style={{ position: "absolute", left: 190, top: 100, width: 300, height: 430, overflow: "hidden", borderRadius: 12, boxShadow: "0 18px 50px rgba(0,0,0,.55)" }}>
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
