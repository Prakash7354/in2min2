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
import FireworksShow from "@/components/event/fireworks-show";
import { greetingDraft, greetingLink, greetingOf, greetingPreview, greetingWords, readGreeting } from "@/lib/greetings";
import { toViewData } from "@/lib/draft";

const FOOTER = {
  en: { made: "Made with in2min2", cta: "Make your own free invitation or card →" },
  ne: { made: "in2min2 बाट बनाइएको", cta: "आफ्नै निःशुल्क निमन्त्रणा वा कार्ड बनाउनुहोस् →" },
};

function serverNow(): number {
  return Date.now();
}

export async function generateMetadata({ params, searchParams }: PageProps<"/g/[slug]/[[...who]]">): Promise<Metadata> {
  const { slug, who } = await params;
  const g = greetingOf(slug);
  if (!g) return { title: "in2min2", robots: { index: false, follow: false } };
  const { from, to, lang, dual } = readGreeting(slug, who, await searchParams);
  const words = greetingPreview(g, from, lang, to, dual);
  const url = greetingLink(g, { from, to, lang, dual });
  const image = { url: `https://in2min2.com/greetings/${g.slug}${dual ? "-both" : lang === "ne" ? "-ne" : ""}-og.jpg`, width: 1200, height: 630, alt: `${g.title[lang]}: a greeting card on a closed envelope` };
  return {
    title: { absolute: words.title },
    description: words.description,
    robots: { index: false, follow: false },
    openGraph: { type: "website", url, siteName: "in2min2", title: words.title, description: words.description, images: [image] },
    twitter: { card: "summary_large_image", title: words.title, description: words.description, images: [image.url] },
  };
}

export default async function Greeting({ params, searchParams }: PageProps<"/g/[slug]/[[...who]]">) {
  const { slug, who } = await params;
  const g = greetingOf(slug);
  if (!g) notFound();
  const { from, to, lang, dual } = readGreeting(slug, who, await searchParams);
  const data = { ...toViewData(greetingDraft(g, { from, to, lang, dual })), greeting: greetingWords(g, lang), hideBranding: true };
  const p = data.palette;
  const id = `g/${g.slug}`;
  return (
    <main className={`${eventFontVariables} min-h-dvh sm:py-8`} lang={lang} style={{ background: p.gradient ? `linear-gradient(${p.soft}e6, ${p.soft}e6), ${p.gradient}` : p.soft }}>
      <script dangerouslySetInnerHTML={{ __html: `try{if(sessionStorage.getItem(${JSON.stringify(openedKey(id))})){var s=document.createElement("style");s.textContent=${JSON.stringify(`[data-op="${id}"]{display:none}`)};document.head.append(s)}}catch(e){}` }} />
      <noscript><style>{"[data-op]{display:none}"}</style></noscript>
      <Opening data={data} title={g.title[lang]} to={to || null} id={id} stage="page" />
      <div className="mx-auto w-full max-w-2xl overflow-clip sm:rounded-3xl sm:shadow-[0_24px_60px_-28px_rgba(0,0,0,0.45)]">
        <EventView data={data} view="page" now={serverNow()} anchors />
      </div>
      {g.fireworks && <FireworksShow label={lang === "ne" ? "आतिशबाजी फेरि हेर्नुहोस्" : undefined} />}
      {/* The only mention of in2min2 on the page, and a quiet one (owner's brief, 30 Dec 2026). */}
      <p className="m-0 grid justify-items-center gap-1 px-4 py-8 text-center text-sm" style={{ color: p.muted }}>
        <span className="opacity-80">{FOOTER[lang].made}</span>
        <Link href="/?ref=greeting#invitations" className="font-semibold underline underline-offset-4" style={{ color: p.accent }}>{FOOTER[lang].cta}</Link>
      </p>
    </main>
  );
}
