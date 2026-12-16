// The English of the event pages, one [key] per piece of text, for Gemini to
// translate. Bundled and run by scripts/i18n/export-kinds.mjs.
import { KIND_PAGES } from "@/lib/kind-pages";
import { KIND_WORDS } from "@/lib/i18n/kind-page";
import { DISHES, KINDS, kindOf } from "@/app/new/kinds";

// Owner, 16 Dec 2026: no translated Pasni page in any language. Its customs
// differ by caste and community; the English page stays as it is.
const TRANSLATE = ["wedding", "birthday"];

const lang = process.argv[2];
const out: string[] = [];
const page = (route: string) => out.push("", `=== PAGE: ${route} (target: /${lang}${route}) ===`);
const put = (key: string, text: string) => out.push(`[${key}]`, text);

page("/(shared by the event pages)");
for (const [key, text] of Object.entries(KIND_WORDS)) put(key, text);

for (const type of TRANSLATE) {
  const k = KIND_PAGES.find((x) => x.type === type)!;
  page(`/${type}`);
  put("meta.title", k.title);
  put("meta.description", k.description);
  put("kicker", k.kicker);
  put("title", k.h1);
  put("intro", k.intro);
  k.points.forEach(([h, t], i) => { put(`point.${i + 1}.heading`, h); put(`point.${i + 1}.text`, t); });
  k.questions.forEach((q, i) => { put(`question.${i + 1}`, q.q); put(`answer.${i + 1}`, q.a); });
  (KINDS[type] ?? kindOf(type)).plan.forEach(([name], i) => put(`plan.${i + 1}`, name));
  DISHES[kindOf(type).dishes].slice(0, 5).forEach(([, dish], i) => put(`dish.${i + 1}`, dish));
}
console.log(out.join("\n"));
