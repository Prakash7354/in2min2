// Pinterest from the command line (31 Dec 2026): no library, no third party. Reads PINTEREST_ACCESS_TOKEN from .env.local
// (git-ignored; never printed). Live API https://api.pinterest.com/v5.
//   node scripts/social/pinterest.mjs boards
//   node scripts/social/pinterest.mjs pin <board_id> <image_url> "<title>" "<description>" <link> "<alt text>"
import { readFileSync } from "node:fs";

const env = Object.fromEntries(readFileSync(".env.local", "utf8").split("\n").map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^["']|["']$/g, "")]));
const TOKEN = env.PINTEREST_ACCESS_TOKEN;
if (!TOKEN) { console.error("PINTEREST_ACCESS_TOKEN is missing from .env.local"); process.exit(1); }
const API = "https://api.pinterest.com/v5";
const call = async (path, init = {}) => {
  const r = await fetch(API + path, { ...init, headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" } });
  const text = await r.text();
  let body; try { body = JSON.parse(text); } catch { body = text; }
  if (!r.ok) { console.error(`Pinterest said ${r.status}:`, typeof body === "string" ? body.slice(0, 300) : JSON.stringify(body).slice(0, 400)); process.exit(1); }
  return body;
};

const [cmd, ...a] = process.argv.slice(2);
if (cmd === "boards") {
  const out = await call("/boards?page_size=100");
  for (const b of out.items ?? []) console.log(`${b.id}\t${b.privacy}\t${b.name}`);
  if (!out.items?.length) console.log("(no boards yet)");
} else if (cmd === "pin") {
  const [board_id, image_url, title, description, link, alt_text] = a;
  if (!board_id || !image_url) { console.error('Usage: pin <board_id> <image_url> "<title>" "<description>" <link> "<alt text>"'); process.exit(1); }
  const out = await call("/pins", { method: "POST", body: JSON.stringify({ board_id, title, description, link, alt_text, media_source: { source_type: "image_url", url: image_url } }) });
  console.log("Pin created:", out.id, out.link ?? "");
} else {
  console.error("Commands: boards | pin");
  process.exit(1);
}
