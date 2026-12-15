// POST /api/admin/compare-writers  { language, kind }
//
// The owner's side-by-side (15 Dec 2026): the same invitation facts written by
// Anthropic's Haiku and by Gemini, in the language chosen, so someone who
// reads that language can say which is better before the live writer is
// switched. Admin only (the database's is_admin() with the caller's own
// token). It uses no host's daily allowance and writes nothing down.

import { NextResponse } from "next/server";
import { COPY_KEYS, type CopyRequest } from "@/lib/ai/copy";
import { SYSTEM_INSTRUCTION, buildPrompt, finish, lacksTranslation, looksGarbled } from "@/lib/ai/prompt";
import { keyFor, modelFor, writeText, type Provider } from "@/lib/ai/writer";
import { LANGUAGES } from "@/lib/catalog";
import { rpc } from "@/lib/supabase/rest";

const KINDS: Record<string, Omit<CopyRequest, "secondLanguage" | "languageMix" | "tone">> = {
  birthday: { eventType: "Birthday", hostNames: "Mei's 50th birthday — Mei", dateAndVenue: "Saturday 20 February 2027, 2:00 pm, Riverside Community Hall", details: "Milestone: 50th. Running order: 2:00 pm Guests arrive; 3:00 pm Lunch; 4:30 pm Cake and dancing" },
  wedding: { eventType: "Wedding", hostNames: "Hana & Daniel", dateAndVenue: "Sunday 6 June 2027, 11:00 am, The Orchard Barn", details: "Running order: 11:00 am Ceremony; 1:00 pm Lunch; 6:00 pm Evening party" },
  memorial: { eventType: "Memorial service (a funeral or memorial)", hostNames: "In memory of Margaret Ellis", dateAndVenue: "Friday 12 March 2027, 1:00 pm, St Mary's Hall", details: "With love from Her family" },
};

async function run(p: Provider, input: CopyRequest, model?: string) {
  const started = Date.now();
  if (!keyFor(p)) return { model: model ?? modelFor(p), error: "No key set for this writer." };
  try {
    const text = await writeText(p, { system: SYSTEM_INSTRUCTION, prompt: buildPrompt(input), secondLanguage: input.secondLanguage, model });
    const done = finish(text, input);
    if (typeof done === "string") return { model: model ?? modelFor(p), error: done, ms: Date.now() - started };
    // What the live writer's own checks would say: a flagged reply goes to the other writer.
    const flag = lacksTranslation(done.copy, input) ? "Left out the second language." : looksGarbled(done.copy, input) ? "Garbled text or the wrong script." : undefined;
    return { model: model ?? modelFor(p), copy: done.copy, ms: Date.now() - started, flag };
  } catch (e) {
    return { model: model ?? modelFor(p), error: (e as Error).message, ms: Date.now() - started };
  }
}

export async function POST(req: Request) {
  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token) return NextResponse.json({ error: "sign_in" }, { status: 401 });
  const admin = await rpc<boolean>("is_admin", {}, token);
  if (!admin.ok || admin.data !== true) return NextResponse.json({ error: "not_allowed" }, { status: 403 });

  const body = (await req.json().catch(() => null)) as { language?: unknown; kind?: unknown } | null;
  const lang = LANGUAGES.find((l) => l.code === body?.language);
  const kind = typeof body?.kind === "string" ? KINDS[body.kind] : undefined;
  if (!lang || !kind) return NextResponse.json({ error: "bad_request" }, { status: 400 });

  const input: CopyRequest = { ...kind, languageMix: "British English", tone: "Formal and elegant", secondLanguage: lang.ai };
  const [anthropic, gemini] = await Promise.all([run("anthropic", input), run("gemini", input)]);
  return NextResponse.json({ keys: COPY_KEYS, anthropic, gemini }, { headers: { "Cache-Control": "no-store" } });
}
