// The two AI writers behind /api/generate-copy: Anthropic (Haiku) and Google
// (Gemini). Both are asked for the same five boxes (COPY_FIELDS) and both hand
// back JSON text, so the route and the builder don't care which one wrote it.
// Which one is live is the Worker setting AI_PROVIDER ("anthropic" or "gemini",
// Gemini if unset). The Anthropic one is plain fetch: no library.

import { ApiError, GoogleGenAI, ThinkingLevel, Type, type GenerateContentConfig, type Schema } from "@google/genai/web";
import { AI_FIELDS, ANTHROPIC_MODEL, COPY_KEYS, DEFAULT_MODEL, type AiKey } from "@/lib/ai/copy";

export type Provider = "anthropic" | "gemini";

export class AiError extends Error {
  constructor(message: string, readonly status?: number) { super(message); }
}

export const providerNow = (): Provider => (process.env.AI_PROVIDER === "anthropic" ? "anthropic" : "gemini");
export const modelFor = (p: Provider) => (p === "anthropic" ? process.env.ANTHROPIC_MODEL || ANTHROPIC_MODEL : process.env.GEMINI_MODEL || DEFAULT_MODEL);
export const keyFor = (p: Provider) => (p === "anthropic" ? process.env.ANTHROPIC_API_KEY : process.env.GEMINI_API_KEY);

export type WriteJob = { system: string; prompt: string; secondLanguage?: string; only?: AiKey; model?: string };

const keysOf = (only?: AiKey) => (only ? [only] : [...COPY_KEYS]);

// ---- Anthropic -------------------------------------------------------------

function anthropicSchema(secondLanguage: string | undefined, only?: AiKey) {
  const boxes = (lang: string) => ({
    type: "object",
    properties: Object.fromEntries(keysOf(only).map((k) => [k, { type: "string", description: `${lang}${AI_FIELDS[k].hint} At most ${AI_FIELDS[k].max} characters.` }])),
    required: keysOf(only),
  });
  const main = boxes("");
  if (!secondLanguage) return main;
  return { ...main, properties: { ...main.properties, translation: boxes(`In ${secondLanguage}. `) }, required: [...keysOf(only), "translation"] };
}

function anthropicRequest(job: WriteJob, stream: boolean, forced = true) {
  const base = (process.env.NODE_ENV === "development" && process.env.ANTHROPIC_BASE_URL) || "https://api.anthropic.com";
  const body = {
    model: job.model ?? modelFor("anthropic"),
    max_tokens: job.secondLanguage ? 8192 : 4096,
    stream,
    system: forced ? job.system : `${job.system}\nAlways answer by calling the write_boxes tool, and say nothing else.`,
    messages: [{ role: "user", content: job.prompt }],
    tools: [{ name: "write_boxes", description: "Return the text boxes for this event.", input_schema: anthropicSchema(job.secondLanguage, job.only) }],
    tool_choice: forced ? { type: "tool", name: "write_boxes" } : { type: "auto" },
  };
  return fetch(`${base}/v1/messages`, {
    method: "POST",
    headers: { "x-api-key": process.env.ANTHROPIC_API_KEY ?? "", "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(45_000),
  });
}

// Some models (Sonnet 5.5) refuse a forced tool; then ask them to use it by themselves.
async function anthropicCall(job: WriteJob, stream: boolean) {
  const res = await anthropicRequest(job, stream);
  if (res.status !== 400) return res;
  const text = await res.clone().text().catch(() => "");
  return text.includes("tool_choice") ? anthropicRequest(job, stream, false) : res;
}

async function anthropicFail(res: Response): Promise<never> {
  const j = (await res.json().catch(() => ({}))) as { error?: { type?: string; message?: string } };
  throw new AiError(`${j.error?.type ?? res.status}: ${j.error?.message ?? ""}`.trim(), res.status);
}

async function* anthropicStream(job: WriteJob): AsyncGenerator<string> {
  const res = await anthropicCall(job, true);
  if (!res.ok || !res.body) return anthropicFail(res);
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    let at: number;
    while ((at = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, at).trim();
      buf = buf.slice(at + 1);
      if (!line.startsWith("data:")) continue;
      let ev: { type?: string; delta?: { type?: string; partial_json?: string }; error?: { type?: string; message?: string } };
      try { ev = JSON.parse(line.slice(5)); } catch { continue; }
      if (ev.type === "error") throw new AiError(`${ev.error?.type ?? "error"}: ${ev.error?.message ?? ""}`, ev.error?.type === "overloaded_error" ? 529 : undefined);
      if (ev.type === "content_block_delta" && ev.delta?.type === "input_json_delta" && ev.delta.partial_json) yield ev.delta.partial_json;
    }
  }
}

async function anthropicText(job: WriteJob): Promise<string> {
  const res = await anthropicCall(job, false);
  if (!res.ok) return anthropicFail(res);
  const j = (await res.json()) as { content?: { type: string; input?: unknown }[] };
  const use = j.content?.find((c) => c.type === "tool_use");
  if (!use?.input) throw new AiError("no boxes in the reply");
  return JSON.stringify(use.input);
}

// ---- Gemini ----------------------------------------------------------------

const geminiBoxes = (lang = "", only?: AiKey): Schema => ({
  type: Type.OBJECT,
  properties: Object.fromEntries(keysOf(only).map((key) => [key, {
    type: Type.STRING,
    description: `${lang}${AI_FIELDS[key].hint} At most ${AI_FIELDS[key].max} characters.`,
    maxLength: String(AI_FIELDS[key].max),
  }])),
  required: keysOf(only),
  propertyOrdering: keysOf(only),
});

function geminiSchema(secondLanguage: string | undefined, only?: AiKey): Schema {
  const main = geminiBoxes("", only);
  if (!secondLanguage) return main;
  return {
    ...main,
    properties: { ...main.properties, translation: geminiBoxes(`In ${secondLanguage}. `, only) },
    required: [...keysOf(only), "translation"],
    propertyOrdering: [...keysOf(only), "translation"],
  };
}

function geminiSetup(job: WriteJob) {
  const testUrl = process.env.NODE_ENV === "development" ? process.env.GEMINI_BASE_URL : undefined;
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY, httpOptions: { timeout: 30_000, ...(testUrl ? { baseUrl: testUrl } : {}) } });
  const model = modelFor("gemini");
  const plain: GenerateContentConfig = {
    systemInstruction: job.system,
    responseMimeType: "application/json",
    responseSchema: geminiSchema(job.secondLanguage, job.only),
    temperature: 0.8,
    maxOutputTokens: job.secondLanguage ? 8192 : 4096,
  };
  const quick: GenerateContentConfig = { ...plain, thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL } };
  // Minimal thinking first; if this model doesn't take that setting, ask again without it.
  async function ask<T>(run: (config: GenerateContentConfig) => Promise<T>): Promise<T> {
    try { return await run(quick); } catch (err) {
      if (err instanceof ApiError && err.status === 400) return run(plain);
      throw err;
    }
  }
  return { ai, model, ask };
}

const asAiError = (err: unknown) => (err instanceof AiError ? err : new AiError((err as Error)?.message ?? String(err), err instanceof ApiError ? err.status : undefined));

async function* geminiStream(job: WriteJob): AsyncGenerator<string> {
  const { ai, model, ask } = geminiSetup(job);
  try {
    const stream = await ask((config) => ai.models.generateContentStream({ model, contents: job.prompt, config }));
    for await (const chunk of stream) if (chunk.text) yield chunk.text;
  } catch (err) { throw asAiError(err); }
}

async function geminiText(job: WriteJob): Promise<string> {
  const { ai, model, ask } = geminiSetup(job);
  try { return (await ask((config) => ai.models.generateContent({ model, contents: job.prompt, config }))).text ?? ""; } catch (err) { throw asAiError(err); }
}

// ---- What the route uses ----------------------------------------------------

export const writeStream = (p: Provider, job: WriteJob): AsyncGenerator<string> => (p === "anthropic" ? anthropicStream(job) : geminiStream(job));
export const writeText = (p: Provider, job: WriteJob): Promise<string> => (p === "anthropic" ? anthropicText(job) : geminiText(job));

// ---- With a back-up (15 Dec 2026) -------------------------------------------
// The live writer first; if it fails (busy, timed out, key trouble) the other
// writer, when its key is set, answers instead. `note` hears about each
// failure so the daily email can say how often the back-up was needed. A
// stream that breaks after words have gone out is not retried.

const other = (p: Provider): Provider => (p === "anthropic" ? "gemini" : "anthropic");
// `skip` goes last: used when one writer's answer was unusable, so the other tries first.
const order = (skip?: Provider): Provider[] => [providerNow(), other(providerNow())].filter((p) => !!keyFor(p)).sort((a, b) => Number(a === skip) - Number(b === skip));
export const anyWriterReady = () => order().length > 0;
type Note = (provider: Provider, err: AiError, backupNext: boolean) => void | Promise<void>;

export async function startStream(job: WriteJob, note: Note): Promise<{ stream: AsyncGenerator<string>; provider: Provider }> {
  const tries = order();
  let last = new AiError("no writer is set up");
  for (const [i, p] of tries.entries()) {
    const it = writeStream(p, job);
    try {
      const first = await it.next();
      return { stream: (async function* () { if (!first.done) yield first.value; yield* it; })(), provider: p };
    } catch (e) {
      last = asAiError(e);
      await note(p, last, i < tries.length - 1);
    }
  }
  throw last;
}

export async function writeTextBackup(job: WriteJob, note: Note, skip?: Provider): Promise<{ text: string; provider: Provider }> {
  const tries = order(skip);
  let last = new AiError("no writer is set up");
  for (const [i, p] of tries.entries()) {
    try {
      return { text: await writeText(p, job), provider: p };
    } catch (e) {
      last = asAiError(e);
      await note(p, last, i < tries.length - 1);
    }
  }
  throw last;
}
