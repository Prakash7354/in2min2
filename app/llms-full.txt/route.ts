// /llms-full.txt (9 Dec 2026): the whole help library in one plain file for AI assistants (see lib/llms-full.ts).
// Made at each deploy, like /llms.txt.

import { llmsFullText } from "@/lib/llms-full";

export const dynamic = "force-static";

export function GET() {
  return new Response(llmsFullText(Date.now()), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
