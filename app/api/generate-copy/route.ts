// POST /api/generate-copy
//
// The host gives a few facts; the AI writer writes the five text boxes of the
// event. The reply is a flat JSON object whose keys match COPY_FIELDS, so the
// builder can drop each value straight into its React state.
//
// Which writer: Anthropic's Haiku or Google's Gemini, by the Worker setting
// AI_PROVIDER (lib/ai/writer.ts; Gemini if unset). If it fails, the other
// writer answers instead (when its key is set). Secrets ANTHROPIC_API_KEY
// and GEMINI_API_KEY are never in the code: locally they live in .env.local
// (git-ignored), on Cloudflare they are Worker secrets.
//
// Only a signed-in host may call it, and each person gets 20 AI writes a day:
// the route asks the database's take_ai_write() (migration 0002) with the
// host's own sign-in token before calling the AI.
//
// With "Accept: application/x-ndjson" (Builder 2.0) the words are sent on as
// they're written, one JSON line per piece ({"t": text}), then
// {"done": boxes, "trimmed": [...]} or {"error": message}, so the host sees
// them appear at once. Without it (the classic builder) the reply is one JSON
// object. Gemini is told to think minimally (it only adds waiting here).

import { ADJUSTMENTS, AI_FIELDS, type AiKey, type CopyRequest } from "@/lib/ai/copy";
import { SYSTEM_INSTRUCTION, buildPrompt, finish, lacksTranslation, looksGarbled } from "@/lib/ai/prompt";
import { AiError, anyWriterReady, modelFor, startStream, writeTextBackup, type Provider } from "@/lib/ai/writer";
import { rpc } from "@/lib/supabase/rest";
import { recordError } from "@/lib/ops";

// Longest value accepted for each input. Keeps prompts small and cheap, and
// limits what can be smuggled into the prompt.
const INPUT_LIMITS: Record<keyof CopyRequest, number> = {
  eventType: 60,
  hostNames: 120,
  dateAndVenue: 200,
  languageMix: 80,
  tone: 60,
  secondLanguage: 80,
  details: 400,
  only: 30,
  current: 450,
  adjust: 20,
};
const REQUIRED: (keyof CopyRequest)[] = ["eventType", "hostNames", "dateAndVenue"];
const OPTIONAL: (keyof CopyRequest)[] = ["secondLanguage", "details", "only", "current", "adjust"];
const DEFAULTS: Partial<CopyRequest> = { languageMix: "English", tone: "Formal and elegant" };

function badRequest(error: string) {
  return Response.json({ error }, { status: 400 });
}

// Read and check the request body. Returns the cleaned input or an error message.
function readInput(body: unknown): CopyRequest | string {
  if (!body || typeof body !== "object") return "Send a JSON object.";
  const raw = body as Record<string, unknown>;
  const out = {} as CopyRequest;
  for (const key of Object.keys(INPUT_LIMITS) as (keyof CopyRequest)[]) {
    const value = raw[key];
    if (value !== undefined && value !== null && typeof value !== "string") return `${key} must be text.`;
    const text = (value ?? "").toString().replace(/\s+/g, " ").trim();
    if (!text && REQUIRED.includes(key)) return `${key} is required.`;
    if (text.length > INPUT_LIMITS[key]) return `${key} must be ${INPUT_LIMITS[key]} characters or fewer.`;
    if (OPTIONAL.includes(key)) {
      if (text) out[key] = text;
    } else {
      out[key] = text || DEFAULTS[key] || "";
    }
  }
  if (out.only && !Object.prototype.hasOwnProperty.call(AI_FIELDS, out.only)) return "only must name one of the five boxes.";
  if (out.adjust && !Object.prototype.hasOwnProperty.call(ADJUSTMENTS, out.adjust)) return "adjust must be one of: " + Object.keys(ADJUSTMENTS).join(", ") + ".";
  if ((out.current || out.adjust) && !out.only) return "current and adjust need only.";
  return out;
}

export async function POST(request: Request) {
  if (!anyWriterReady()) {
    return Response.json(
      { error: "AI writing is not switched on yet: no AI key has been set." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return badRequest("Send a JSON body.");
  }
  const input = readInput(body);
  if (typeof input === "string") return badRequest(input);

  // Signed in, and within today's allowance?
  const token = request.headers.get("authorization")?.match(/^Bearer\s+(.+)$/i)?.[1]?.trim();
  if (!token) {
    return Response.json({ error: "Please sign in to use the AI writer." }, { status: 401 });
  }
  const allowance = await rpc<boolean>("take_ai_write", {}, token);
  if (!allowance.ok) {
    if (allowance.status === 401 || allowance.status === 403) {
      return Response.json({ error: "Please sign in again to use the AI writer." }, { status: 401 });
    }
    console.error("generate-copy: allowance check failed", { status: allowance.status, message: allowance.message });
    await recordError("AI writer: allowance check", `${allowance.status} ${allowance.message ?? ""}`);
    return Response.json({ error: "The AI writer is busy. Please try again in a minute." }, { status: 503 });
  }
  if (allowance.data !== true) {
    return Response.json({ error: "You've used today's 20 AI writes. They come back tomorrow; you can still type or edit the words yourself." }, { status: 429 });
  }

  const job = { system: SYSTEM_INSTRUCTION, prompt: buildPrompt(input), secondLanguage: input.secondLanguage, only: input.only as AiKey | undefined };
  // Each failed try is noted, so the daily email shows how often the back-up writer was needed.
  const note = async (p: Provider, err: AiError, backupNext: boolean) => {
    console.error("generate-copy: AI call failed", { provider: p, model: modelFor(p), status: err.status, message: err.message, backupNext });
    await recordError(`AI writer: ${p}${backupNext ? " (the other writer was used instead)" : ""}`, `${err.status ?? ""} ${err.message}`, { model: modelFor(p) });
  };
  const failed = (err: unknown) => {
    const status = err instanceof AiError ? err.status : undefined;
    return status === 429 || status === 529
      ? Response.json({ error: "The AI is busy. Please try again in a minute." }, { status: 429 })
      : Response.json({ error: "The AI could not write the text this time. Please try again." }, { status: 502 });
  };

  // Builder 2.0: send the words on as they come.
  if (request.headers.get("accept")?.includes("application/x-ndjson")) {
    let started;
    try { started = await startStream(job, note); } catch (err) { return failed(err); }
    const { stream, provider } = started;
    const model = modelFor(provider);
    const encoder = new TextEncoder();
    // If the phone goes away part-way (closed, or lost signal), stop quietly.
    let open = true;
    const body = new ReadableStream<Uint8Array>({
      async start(controller) {
        const send = (o: unknown) => {
          if (!open) return;
          try { controller.enqueue(encoder.encode(JSON.stringify(o) + "\n")); } catch { open = false; }
        };
        let all = "";
        try {
          for await (const chunk of stream) {
            if (!open) break;
            all += chunk; send({ t: chunk });
          }
          if (!open) return;
          let result = finish(all, input);
          // Second language missing from the translation boxes: ask the other writer, quietly.
          if (typeof result !== "string" && (lacksTranslation(result.copy, input) || looksGarbled(result.copy, input))) {
            const why = typeof result !== "string" && looksGarbled(result.copy, input) ? "a garbled character or the wrong script" : "left out the second language";
            await recordError(`AI writer: ${provider} ${why}`, input.secondLanguage ?? "", { model });
            const again = await writeTextBackup(job, note, provider).then((r) => finish(r.text, input), () => null);
            if (again && typeof again !== "string" && !lacksTranslation(again.copy, input) && !looksGarbled(again.copy, input)) result = again;
          }
          if (typeof result === "string") {
            console.error("generate-copy: reply was not JSON", { provider, model, text: all.slice(0, 200) });
            send({ error: result });
          } else {
            send({ done: result.copy, trimmed: result.trimmed });
          }
        } catch (err) {
          if (!open) return;
          console.error("generate-copy: stream broke", { model, message: (err as Error)?.message });
          await recordError(`AI writer: ${provider} stream`, String((err as Error)?.message ?? err), { model });
          send({ error: "The AI stopped part-way. Please try again." });
        }
        try { controller.close(); } catch { /* already closed */ }
      },
      cancel() { open = false; },
    });
    return new Response(body, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" } });
  }

  let text: string | undefined;
  let provider: Provider;
  try {
    ({ text, provider } = await writeTextBackup(job, note));
  } catch (err) {
    return failed(err);
  }
  const model = modelFor(provider);
  let result = finish(text ?? "", input);
  if (typeof result !== "string" && (lacksTranslation(result.copy, input) || looksGarbled(result.copy, input))) {
    const why = typeof result !== "string" && looksGarbled(result.copy, input) ? "a garbled character or the wrong script" : "left out the second language";
    await recordError(`AI writer: ${provider} ${why}`, input.secondLanguage ?? "", { model });
    const again = await writeTextBackup(job, note, provider).then((r) => finish(r.text, input), () => null);
    if (again && typeof again !== "string" && !lacksTranslation(again.copy, input) && !looksGarbled(again.copy, input)) result = again;
  }
  if (typeof result === "string") {
    console.error("generate-copy: reply was not JSON", { provider, model, text: text?.slice(0, 200) });
    return Response.json({ error: result }, { status: 502 });
  }

  // The body is the five fields (plus "translation" when asked for). Anything
  // shortened is listed in a header, so the body stays a clean map onto React state.
  const headers = new Headers({ "Cache-Control": "no-store" });
  if (result.trimmed.length) headers.set("X-Copy-Trimmed", result.trimmed.join(","));
  return Response.json(result.copy, { headers });
}
