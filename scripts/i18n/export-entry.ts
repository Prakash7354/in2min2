// Bundled and run by scripts/i18n/export.mjs — never run this file directly
// (it needs the "@/..." path alias resolved, which only esbuild does for us).
// Turns the real word objects (the same ones the live pages render from) into
// plain text, English and the target language side by side, ready to paste
// into the Gemini check (the prompt and workflow are in
// docs/PLAN-website-languages.md). Reused unchanged for Hindi and Punjabi.

import { ARTICLES, type Block } from "@/lib/help";
import { localArticle, localGroups, type LocalArticle } from "@/lib/i18n/help";
import { helpUi } from "@/lib/i18n/ui";
import { homeWords } from "@/lib/i18n/home";
import { homeQuestions } from "@/lib/i18n/faq";
import { pricingWords, type PricingCtx } from "@/lib/i18n/pricing";
import { contactWords } from "@/lib/i18n/contact";
import { PLANS, SAME_AGAIN_PERCENT, WELCOME_BACK_PERCENT, formatPence, plan } from "@/lib/catalog";
import { ADDRESS, CONTACT } from "@/components/legal/legal-page";
import { SITE_LANGS, type Lang } from "@/lib/i18n/locales";

const LANGS = SITE_LANGS.map((l) => l.code);

function asLang(s: string): Lang {
  if ((LANGS as string[]).includes(s)) return s as Lang;
  console.error(`Unknown language "${s}". Known: ${LANGS.join(", ")}`);
  process.exit(1);
}

// ---- help articles ----

function blockText(b: Block, lang: Lang): string {
  const ui = helpUi(lang);
  if ("p" in b) return b.p;
  if ("h" in b) return `\n### ${b.h}`;
  if ("steps" in b) return b.steps.map((s, i) => `${i + 1}. ${s}`).join("\n");
  if ("list" in b) return b.list.map((s) => `- ${s}`).join("\n");
  if ("tip" in b) return `${ui.tip}: ${b.tip}`;
  if ("warn" in b) return `${ui.note}: ${b.warn}`;
  if ("qr" in b) return `[QR code → ${b.qr}] ${b.caption}`;
  return b.table.map((row) => row.join(" | ")).join("\n");
}

function articleText(a: LocalArticle, lang: Lang): string {
  const body = typeof a.body === "function" ? a.body(Date.now()) : a.body;
  return [`# ${a.title}`, a.summary, "", ...body.map((b) => blockText(b, lang))].join("\n\n");
}

function helpArticle(lang: Lang, slug: string): { path: string; en: string; tr: string } | null {
  const en = localArticle("en", slug);
  const tr = localArticle(lang, slug);
  if (!en || !tr) return null;
  return { path: `/help/${slug}`, en: articleText(en, "en"), tr: articleText(tr, lang) };
}

function helpIndex(lang: Lang): { path: string; en: string; tr: string } {
  const uiEn = helpUi("en");
  const uiTr = helpUi(lang);
  const groupText = (l: Lang) => localGroups(l).map((g) => `- ${g.title}: ${g.line}`).join("\n");
  const text = (ui: typeof uiEn, l: Lang) => [`# ${ui.heading}`, ui.lead, "", "## Help topics (the ten groups on the help home page)", groupText(l)].join("\n\n");
  return { path: "/help", en: text(uiEn, "en"), tr: text(uiTr, lang) };
}

// ---- home page ----

const bold = (x: { b: string; t: string }) => `${x.b}${x.t}`;

function homeText(lang: Lang): string {
  const t = homeWords(lang);
  const lines: string[] = [];
  lines.push(`# ${t.meta.title}`, t.meta.description, "");
  lines.push("## Hero", t.hero.pill, `${t.hero.h1}${t.hero.h1Accent}`, bold(t.hero.lead), t.hero.start, t.hero.seeGuests, t.hero.noApp,
    `${t.hero.listPre}${t.hero.listBold} — ${t.hero.listSub}`, "");
  lines.push("## What you get", t.strip.label, ...t.strip.items.map(bold), "");
  lines.push("## How it works", t.how.h2, t.how.lead, ...t.how.steps.flatMap((s) => [s.title, s.line]), t.how.tryIt, "");
  lines.push("## Invitations", t.invitations.h2, t.invitations.lead, ...t.invitations.values.map(bold),
    ...Object.entries(t.invitations.lines).map(([k, v]) => `${k}: ${v}`), "");
  lines.push("## Your words", t.words.h2, t.words.lead, ...t.words.ticks.map(bold), "");
  lines.push("## The big days", t.bigDays.h2, t.bigDays.lead, ...t.bigDays.ticks.map(bold), t.bigDays.label, t.bigDays.wedding, t.bigDays.engagement, t.bigDays.anniversary, "");
  lines.push("## On the day", t.onTheDay.h2, t.onTheDay.lead, ...t.onTheDay.ticks.map(bold), t.onTheDay.tryH3, t.onTheDay.tryLead, "");
  lines.push("## After the day", t.after.h2, t.after.lead, ...t.after.ticks.map(bold), "");
  lines.push("## Bigger events", t.bigger.h2, t.bigger.lead, ...t.bigger.soon, `${t.bigger.soonPre}${t.bigger.soonPost}`, "");
  lines.push("## Prices", t.prices.h2, t.prices.lead, t.prices.offerH, t.prices.offerText, t.prices.fromH3,
    t.prices.more.replace("{pack}", formatPence(PLANS[0].packPence ?? 0)), t.prices.payH, t.prices.paySub, `${t.prices.stripePre}Stripe${t.prices.stripePost}`, ...t.prices.payTicks, "");
  lines.push("## Why we made in2min2", t.why.h2, ...t.why.leads, t.why.logoH3, ...t.why.meanings.map(bold), "");
  lines.push("## Questions", t.questions.h2, ...homeQuestions(lang).flatMap((q) => [q.q, q.a]), "");
  lines.push("## Final", t.final.h2, t.final.lead, t.final.start);
  return lines.join("\n");
}

// ---- pricing page (its words return small React fragments, so walk them as plain nodes) ----

function textOf(node: unknown): string {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (typeof node === "object" && "props" in (node as Record<string, unknown>)) {
    const el = node as { type: unknown; props: { children?: unknown } };
    const inner = textOf(el.props?.children);
    if (el.type === "strong" || el.type === "b") return `**${inner}**`;
    if (el.type === "s") return `~~${inner}~~`;
    return inner;
  }
  return "";
}

function pricingText(lang: Lang): string {
  const t = pricingWords(lang);
  const community = plan("community");
  const c: PricingCtx = {
    mail: CONTACT, address: ADDRESS, pack: formatPence(PLANS[0].packPence ?? 0),
    bookingFee: `${community.bookingFeeBps / 100}% + ${community.bookingFeePence}p`,
    halfSeason: formatPence(plan("season").pricePence / 2),
    halfFeePct: String(community.bookingFeeBps / 200), halfFeePence: String(community.bookingFeePence / 2),
    sameAgain: SAME_AGAIN_PERCENT, welcomeBack: WELCOME_BACK_PERCENT,
  };
  const lines: string[] = [];
  lines.push(`# ${t.h1}`, t.lead, "");
  lines.push(`## ${t.shortH}`, ...t.short(c).map(textOf), "");
  lines.push(`## ${t.s1.h2}`, t.s1.lead, t.s1.offerH, t.s1.offerText, t.s1.start, t.s1.fromH3, ...t.s1.notes(c).map(textOf), t.s1.publicH3, ...t.s1.publicTicks(c).map(textOf), "");
  lines.push(`## ${t.s2.h2}`, ...t.s2.cards.flatMap((x) => [x.h, x.t]), "");
  lines.push(`## ${t.s3.h2}`, t.s3.lead, ...t.s3.rules.flatMap((r) => [`${t.s3.levels[r.level]}: ${r.who}`, r.how]), ...t.s3.notes(c).map(textOf), "");
  lines.push(`## ${t.s4.h2}`, ...t.s4.ticks, t.s4.askH, textOf(t.s4.askPre(c)), ...t.s4.askSteps, t.s4.askPost, t.s4.laterH, ...t.s4.later(c).map(textOf), textOf(t.s4.seeTerms(lang === "ne" ? "सर्तहरू (अंग्रेजीमा)" : "terms")));
  return lines.join("\n");
}

// ---- contact page ----

function contactText(lang: Lang): string {
  const t = contactWords(lang);
  return [`# ${t.h1}`, t.lead, "", t.name, t.email, t.emailHint, t.phone, t.message, t.trap, t.send, t.sending, t.thanks,
    `${t.thanksPre} [the guest's email]${t.thanksPost}`, t.preferEmail, `${t.seePrivacy} ${t.privacyLink}${t.seePrivacyEnd}`, ...Object.values(t.reasons)].join("\n");
}

// ---- CLI ----

const [, , langArg, ...rest] = process.argv;
if (!langArg || rest.length === 0) {
  console.error("Usage: node scripts/i18n/export.mjs <lang> home|pricing|contact|help-index|help <slug...>");
  process.exit(1);
}
const lang = asLang(langArg);

function printPage(path: string, en: string, tr: string) {
  console.log(`=== PAGE: ${path} ===`);
  console.log("\n--- ENGLISH ---\n");
  console.log(en);
  console.log("\n--- " + lang.toUpperCase() + " ---\n");
  console.log(tr);
  console.log("\n");
}

const [kind, ...slugs] = rest;
if (kind === "home") printPage(`/ (and /${lang})`, homeText("en"), homeText(lang));
else if (kind === "pricing") printPage(`/pricing (and /${lang}/pricing)`, pricingText("en"), pricingText(lang));
else if (kind === "contact") printPage(`/contact (and /${lang}/contact)`, contactText("en"), contactText(lang));
else if (kind === "help-index") { const p = helpIndex(lang); printPage(p.path, p.en, p.tr); }
else if (kind === "help") {
  const want = slugs.length ? slugs : ARTICLES.map((a) => a.slug);
  for (const slug of want) {
    const found = helpArticle(lang, slug);
    if (!found) { console.error(`No such article: ${slug}`); continue; }
    printPage(found.path, found.en, found.tr);
  }
} else {
  console.error(`Unknown page kind "${kind}". Use: home, pricing, contact, help-index, help <slug...>`);
  process.exit(1);
}
