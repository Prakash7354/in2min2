// in2min2.com/g/{occasion}?from=Name&to=Name&lang=ne: a seasonal greeting (lib/greetings.ts). The envelope, then a card with a short
// wish. No database, no sign-in, nothing to reply to. The sender's name is only in the link they made; it is never stored.
// Never listed by search engines: the link carries a person's name.

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import EventView from "@/components/event/event-view";
import { eventFontVariables } from "@/components/event/fonts";
import { Opening } from "@/components/event/opening";
import { openedKey } from "@/lib/event-view";
import { cleanName, greetingDraft, greetingLang, greetingOf, greetingPreview, greetingWords } from "@/lib/greetings";
import { toViewData } from "@/lib/draft";

const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);
const FOOTER = {
  en: { words: "Made with in2min2 · Make a free greeting or invitation in 2 minutes →" },
  ne: { words: "in2min2 बाट बनाइएको · 2 मिनेटमै निःशुल्क शुभकामना कार्ड वा निमन्त्रणा बनाउनुहोस् →" },
};

function serverNow(): number {
  return Date.now();
}

export async function generateMetadata({ params, searchParams }: PageProps<"/g/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const g = greetingOf(slug);
  if (!g) return { title: "in2min2", robots: { index: false, follow: false } };
  const q = await searchParams;
  const from = cleanName(one(q.from)), to = cleanName(one(q.to)), lang = greetingLang(one(q.lang));
  const words = greetingPreview(g, from, lang, to);
  const link = new URLSearchParams({ ...(from ? { from } : {}), ...(to ? { to } : {}), ...(lang === "ne" ? { lang } : {}) }).toString();
  const url = `https://in2min2.com/g/${slug}${link ? `?${link}` : ""}`;
  const image = { url: `https://in2min2.com/greetings/${slug}${lang === "ne" ? "-ne" : ""}-og.jpg`, width: 1200, height: 630, alt: `${g.title[lang]}: a greeting card on a closed envelope` };
  return {
    title: { absolute: words.title },
    description: words.description,
    robots: { index: false, follow: false },
    openGraph: { type: "website", url, siteName: "in2min2", title: words.title, description: words.description, images: [image] },
    twitter: { card: "summary_large_image", title: words.title, description: words.description, images: [image.url] },
  };
}

export default async function Greeting({ params, searchParams }: PageProps<"/g/[slug]">) {
  const { slug } = await params;
  const g = greetingOf(slug);
  if (!g) notFound();
  const q = await searchParams;
  const from = cleanName(one(q.from)), to = cleanName(one(q.to)), lang = greetingLang(one(q.lang));
  const data = { ...toViewData(greetingDraft(g, { from, to, lang })), greeting: greetingWords(g, lang), hideBranding: true };
  const p = data.palette;
  const id = `g/${slug}`;
  return (
    <main className={`${eventFontVariables} min-h-dvh sm:py-8`} lang={lang} style={{ background: p.gradient ? `linear-gradient(${p.soft}e6, ${p.soft}e6), ${p.gradient}` : p.soft }}>
      <script dangerouslySetInnerHTML={{ __html: `try{if(sessionStorage.getItem(${JSON.stringify(openedKey(id))})){var s=document.createElement("style");s.textContent=${JSON.stringify(`[data-op="${id}"]{display:none}`)};document.head.append(s)}}catch(e){}` }} />
      <noscript><style>{"[data-op]{display:none}"}</style></noscript>
      <Opening data={data} title={g.title[lang]} to={to || null} id={id} stage="page" />
      <div className="mx-auto w-full max-w-2xl overflow-clip sm:rounded-3xl sm:shadow-[0_24px_60px_-28px_rgba(0,0,0,0.45)]">
        <EventView data={data} view="page" now={serverNow()} anchors />
      </div>
      {/* The only mention of in2min2 on the page, and a quiet one (owner's brief, 30 Dec 2026). */}
      <p className="px-4 py-8 text-center text-sm">
        <Link href="/?ref=greeting#invitations" className="underline-offset-4 hover:underline" style={{ color: p.muted }}>{FOOTER[lang].words}</Link>
      </p>
    </main>
  );
}
