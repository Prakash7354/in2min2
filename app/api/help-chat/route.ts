// /api/help-chat (15 Dec 2026): the help chat on /help.
//   GET   {on: boolean}: is the chat switched on (the Worker setting HELP_CHAT
//         is "on" and the Anthropic key is set)? The chat button shows only then.
//   POST  {messages: [{role, content}], lang?: "ne"}: the last few turns; answers with plain
//         text streamed as it is written. Counted per visitor first
//         (0031_help_chat_limit.sql). Nothing said is stored by us.

import { askHelper, helpChatOn, readLang, readTurns, takeQuestion } from "@/lib/ai/help-chat";

const reply = (error: string, status: number) => Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
const CONTACT = "Please use Talk to a person to write to us.";

export async function GET() {
  return Response.json({ on: helpChatOn() }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  if (!helpChatOn()) return reply(`The helper isn't switched on yet. ${CONTACT}`, 503);
  const body = await request.json().catch(() => null);
  const turns = readTurns(body);
  if (typeof turns === "string") return reply(turns, 400);

  const allowed = await takeQuestion(request);
  if (allowed === "slow") return reply(`You've asked a lot just now. Please wait a few minutes, or use Talk to a person to write to us.`, 429);
  if (allowed === "busy") return reply(`The helper is very busy today. ${CONTACT}`, 429);
  if (allowed === "error") return reply(`The helper isn't available just now. ${CONTACT}`, 503);

  try {
    return new Response(await askHelper(turns, readLang(body)), { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
  } catch {
    return reply(`The helper is busy. Please try again in a minute. ${CONTACT}`, 502);
  }
}

