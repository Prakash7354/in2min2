// YouTube from the command line (1 Jan 2027): no library, no third party. Reads YOUTUBE_CLIENT_ID,
// YOUTUBE_CLIENT_SECRET and YOUTUBE_REFRESH_TOKEN from .env.local (git-ignored; never printed).
//   node scripts/social/youtube.mjs login      (sign in through Google's own screen; saves the refresh token)
//   node scripts/social/youtube.mjs channel    (shows which channel is connected)
//   node scripts/social/youtube.mjs upload <file.mp4> "<title>" "<description>" [private|unlisted|public] [publishAt]
//   node scripts/social/youtube.mjs status <videoId>   (what YouTube says the video's privacy is)
// publishAt is an ISO time such as 2027-01-10T18:00:00Z; YouTube then keeps the video private until that time.
import { readFileSync, writeFileSync, statSync, createReadStream } from "node:fs";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";

const env = Object.fromEntries(readFileSync(".env.local", "utf8").split("\n").map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^["']|["']$/g, "")]));
const PORT = 3301;
const REDIRECT = `http://localhost:${PORT}/callback`;
const SCOPES = "https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly";

function setEnv(name, value) {
  const lines = readFileSync(".env.local", "utf8").split("\n");
  const i = lines.findIndex((l) => l.startsWith(name + "="));
  if (i >= 0) lines[i] = `${name}=${value}`; else lines.push(`${name}=${value}`);
  writeFileSync(".env.local", lines.join("\n"));
}
async function tokenCall(form) {
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: env.YOUTUBE_CLIENT_ID, client_secret: env.YOUTUBE_CLIENT_SECRET, ...form }) });
  const out = await r.json().catch(() => ({}));
  if (!r.ok) { console.error(`Google said ${r.status}:`, JSON.stringify(out).slice(0, 300)); process.exit(1); }
  return out;
}
async function accessToken() {
  if (!env.YOUTUBE_REFRESH_TOKEN) { console.error("No refresh token saved: run login first."); process.exit(1); }
  return (await tokenCall({ grant_type: "refresh_token", refresh_token: env.YOUTUBE_REFRESH_TOKEN })).access_token;
}

const [cmd, ...a] = process.argv.slice(2);
if (cmd === "login") {
  if (!env.YOUTUBE_CLIENT_ID || !env.YOUTUBE_CLIENT_SECRET) { console.error("YOUTUBE_CLIENT_ID and YOUTUBE_CLIENT_SECRET are missing from .env.local"); process.exit(1); }
  const state = randomBytes(12).toString("hex");
  const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(env.YOUTUBE_CLIENT_ID)}&redirect_uri=${encodeURIComponent(REDIRECT)}&response_type=code&scope=${encodeURIComponent(SCOPES)}&access_type=offline&prompt=consent&state=${state}`;
  const server = createServer(async (req, res) => {
    const u = new URL(req.url, `http://localhost:${PORT}`);
    if (u.pathname !== "/callback") { res.writeHead(404).end(); return; }
    if (u.searchParams.get("state") !== state || !u.searchParams.get("code")) { res.writeHead(400).end("Something went wrong. Close this tab and run the login again."); console.error("Login was refused or the state did not match."); server.close(); process.exit(1); }
    res.writeHead(200, { "Content-Type": "text/html" }).end("<h2>in2min2 is connected to YouTube. You can close this tab.</h2>");
    const out = await tokenCall({ grant_type: "authorization_code", code: u.searchParams.get("code"), redirect_uri: REDIRECT });
    if (!out.refresh_token) { console.error("Google gave no refresh token. Remove in2min2 under myaccount.google.com/permissions and run login again."); process.exit(1); }
    setEnv("YOUTUBE_REFRESH_TOKEN", out.refresh_token);
    console.log("Saved in .env.local. Permissions:", out.scope);
    server.close(); process.exit(0);
  });
  server.listen(PORT, () => { console.log("Opening Google's sign-in screen. Choose the channel's account, then Continue."); spawn("open", [url], { stdio: "ignore" }).on("error", () => console.log(url)); });
} else {
  const token = await accessToken();
  const auth = { Authorization: `Bearer ${token}` };
  const get = async (url) => {
    const r = await fetch(url, { headers: auth });
    const body = await r.json().catch(() => ({}));
    if (!r.ok) { console.error(`YouTube said ${r.status}:`, JSON.stringify(body).slice(0, 400)); process.exit(1); }
    return body;
  };
  if (cmd === "channel") {
    const out = await get("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true");
    for (const c of out.items ?? []) console.log(`${c.id}\t${c.snippet.title}\t${c.snippet.customUrl ?? ""}`);
    if (!out.items?.length) console.log("(no channel found for this account)");
  } else if (cmd === "status") {
    const out = await get(`https://www.googleapis.com/youtube/v3/videos?part=status&id=${encodeURIComponent(a[0] ?? "")}`);
    const s = out.items?.[0]?.status;
    console.log(s ? JSON.stringify({ privacyStatus: s.privacyStatus, uploadStatus: s.uploadStatus, publishAt: s.publishAt, madeForKids: s.madeForKids }) : "(not found)");
  } else if (cmd === "upload") {
    const [file, title, description = "", privacy = "private", publishAt] = a;
    if (!file || !title) { console.error('Usage: upload <file.mp4> "<title>" "<description>" [private|unlisted|public] [publishAt]'); process.exit(1); }
    const size = statSync(file).size;
    const status = { privacyStatus: publishAt ? "private" : privacy, selfDeclaredMadeForKids: false };
    if (publishAt) status.publishAt = publishAt;
    const start = await fetch("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status", {
      method: "POST",
      headers: { ...auth, "Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Type": "video/mp4", "X-Upload-Content-Length": String(size) },
      body: JSON.stringify({ snippet: { title, description, categoryId: "22" }, status }),
    });
    if (!start.ok) { console.error(`YouTube said ${start.status}:`, (await start.text()).slice(0, 400)); process.exit(1); }
    const where = start.headers.get("location");
    const put = await fetch(where, { method: "PUT", headers: { "Content-Type": "video/mp4", "Content-Length": String(size) }, body: createReadStream(file), duplex: "half" });
    const out = await put.json().catch(() => ({}));
    if (!put.ok) { console.error(`YouTube said ${put.status}:`, JSON.stringify(out).slice(0, 400)); process.exit(1); }
    console.log(`Uploaded: https://youtu.be/${out.id}  (asked for: ${status.privacyStatus}${publishAt ? ` until ${publishAt}` : ""})`);
    console.log(`Check what YouTube did with it: node scripts/social/youtube.mjs status ${out.id}`);
  } else {
    console.error("Commands: login | channel | upload | status");
    process.exit(1);
  }
}
