// Pinterest from the command line (31 Dec 2026): no library, no third party. Reads PINTEREST_ACCESS_TOKEN from .env.local
// (git-ignored; never printed). Live API https://api.pinterest.com/v5.
//   node scripts/social/pinterest.mjs login      (sign in through Pinterest's own screen; saves the tokens in .env.local, never printed)
//   node scripts/social/pinterest.mjs refresh    (renew the access token with the saved refresh token)
//   node scripts/social/pinterest.mjs boards
//   node scripts/social/pinterest.mjs pin <board_id> <image_url> "<title>" "<description>" <link> "<alt text>"
import { readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";

const env = Object.fromEntries(readFileSync(".env.local", "utf8").split("\n").map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^["']|["']$/g, "")]));
const TOKEN = env.PINTEREST_ACCESS_TOKEN;
const API = "https://api.pinterest.com/v5";
const REDIRECT = "http://localhost:3300/callback";   // must be listed under Redirect URIs on the app's page
const SCOPES = "boards:read,boards:write,pins:read,pins:write,user_accounts:read";

// Change or add one NAME=value line in .env.local without printing it.
function setEnv(name, value) {
  const lines = readFileSync(".env.local", "utf8").split("\n");
  const i = lines.findIndex((l) => l.startsWith(name + "="));
  if (i >= 0) lines[i] = `${name}=${value}`; else lines.push(`${name}=${value}`);
  writeFileSync(".env.local", lines.join("\n"));
}
async function tokenCall(form) {
  const basic = Buffer.from(`${env.PINTEREST_APP_ID}:${env.PINTEREST_APP_SECRET}`).toString("base64");
  const r = await fetch(`${API}/oauth/token`, { method: "POST", headers: { Authorization: `Basic ${basic}`, "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(form) });
  const out = await r.json().catch(() => ({}));
  if (!r.ok) { console.error(`Pinterest said ${r.status}:`, JSON.stringify(out).slice(0, 300)); process.exit(1); }
  const day = (n) => new Date(Date.now() + n * 1000).toISOString().slice(0, 10);
  setEnv("PINTEREST_ACCESS_TOKEN", out.access_token);
  if (out.refresh_token) setEnv("PINTEREST_REFRESH_TOKEN", out.refresh_token);
  setEnv("PINTEREST_TOKEN_EXPIRES", day(out.expires_in ?? 0));
  console.log(`Saved in .env.local. Permissions: ${out.scope}. Access token runs out on ${day(out.expires_in ?? 0)}.`);
}

const [cmd, ...a] = process.argv.slice(2);
if (cmd === "login") {
  const state = randomBytes(12).toString("hex");
  const url = `https://www.pinterest.com/oauth/?client_id=${env.PINTEREST_APP_ID}&redirect_uri=${encodeURIComponent(REDIRECT)}&response_type=code&scope=${encodeURIComponent(SCOPES)}&state=${state}`;
  const server = createServer(async (req, res) => {
    const u = new URL(req.url, "http://localhost:3300");
    if (u.pathname !== "/callback") { res.writeHead(404).end(); return; }
    if (u.searchParams.get("state") !== state || !u.searchParams.get("code")) { res.writeHead(400).end("Something went wrong. Close this tab and run the login again."); console.error("Login was refused or the state did not match."); server.close(); process.exit(1); }
    res.writeHead(200, { "Content-Type": "text/html" }).end("<h2>in2min2 is connected to Pinterest. You can close this tab.</h2>");
    await tokenCall({ grant_type: "authorization_code", code: u.searchParams.get("code"), redirect_uri: REDIRECT, continuous_refresh: "true" });
    server.close(); process.exit(0);
  });
  server.listen(3300, () => { console.log("Opening Pinterest's sign-in screen. Click Give access."); spawn("open", [url], { stdio: "ignore" }).on("error", () => console.log(url)); });
} else if (cmd === "refresh") {
  if (!env.PINTEREST_REFRESH_TOKEN) { console.error("No refresh token saved: run login first."); process.exit(1); }
  await tokenCall({ grant_type: "refresh_token", refresh_token: env.PINTEREST_REFRESH_TOKEN });
} else {
if (!TOKEN) { console.error("PINTEREST_ACCESS_TOKEN is missing from .env.local"); process.exit(1); }
const call = async (path, init = {}) => {
  const r = await fetch(API + path, { ...init, headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" } });
  const text = await r.text();
  let body; try { body = JSON.parse(text); } catch { body = text; }
  if (!r.ok) { console.error(`Pinterest said ${r.status}:`, typeof body === "string" ? body.slice(0, 300) : JSON.stringify(body).slice(0, 400)); process.exit(1); }
  return body;
};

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
  console.error("Commands: login | refresh | boards | pin");
  process.exit(1);
}
}
