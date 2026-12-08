// Generates border/frame art for in2min2 through Recraft's REST API, paid with prepaid
// API units (never the MCP connection, which only gives commercial rights on a paid Studio
// plan — see docs/ART-SOP.md section 5). Needs RECRAFT_API_TOKEN in .env.local, from
// https://www.recraft.ai/app/api/api-keys (the account needs units: https://www.recraft.ai/app/api/billing).
//
// Usage:
//   node scripts/art/generate-border.mjs create-style --name heirloom-gold --images images/brand/ref1.png images/brand/ref2.png
//   node scripts/art/generate-border.mjs generate --style heirloom-gold --prompt "gold line-art floral corner frame, inner 70% solid white" --out gold/new-corner --n 2
//   node scripts/art/generate-border.mjs generate --style-id <uuid> --prompt "..." --out gold/new-corner --draft
//   node scripts/art/generate-border.mjs remove-bg --file images/recraft-drafts/gold/new-corner-1.webp
//   node scripts/art/generate-border.mjs crisp-upscale --file images/recraft-drafts/gold/new-corner-1.webp
//
// Drafts always land in images/recraft-drafts/<out>-N.webp plus a sidecar .json noting the
// prompt, model and credits spent, so a good result can be found and regenerated later.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const DRAFTS = path.join(ROOT, "images/recraft-drafts");
const STYLES_FILE = path.join(DRAFTS, "styles.json");
const BASE = "https://external.api.recraft.ai/v1";

function loadEnvLocal() {
  const p = path.join(ROOT, ".env.local");
  if (!existsSync(p)) return;
  for (const line of readFileSync(p, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
loadEnvLocal();

const TOKEN = process.env.RECRAFT_API_TOKEN;
if (!TOKEN) {
  console.error("Missing RECRAFT_API_TOKEN. Add it to .env.local (never commit it).");
  console.error("Get one at https://www.recraft.ai/app/api/api-keys — the account needs units: https://www.recraft.ai/app/api/billing");
  process.exit(1);
}

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      const vals = [];
      while (argv[i + 1] && !argv[i + 1].startsWith("--")) vals.push(argv[++i]);
      out[key] = vals.length === 0 ? true : vals.length === 1 ? vals[0] : vals;
    } else out._.push(a);
  }
  return out;
}

function loadStyles() {
  if (!existsSync(STYLES_FILE)) return {};
  return JSON.parse(readFileSync(STYLES_FILE, "utf8"));
}
function saveStyle(name, id) {
  mkdirSync(DRAFTS, { recursive: true });
  const styles = loadStyles();
  styles[name] = id;
  writeFileSync(STYLES_FILE, JSON.stringify(styles, null, 2));
}

async function api(endpoint, { json, form } = {}) {
  const headers = { Authorization: `Bearer ${TOKEN}` };
  let body;
  if (form) {
    body = form;
  } else {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(json);
  }
  const res = await fetch(`${BASE}${endpoint}`, { method: "POST", headers, body });
  const data = await res.json();
  if (!res.ok) throw new Error(`Recraft API ${endpoint} failed: ${res.status} ${JSON.stringify(data)}`);
  return data;
}

async function saveUrl(url, destPath) {
  const res = await fetch(url);
  const buf = Buffer.from(await res.arrayBuffer());
  mkdirSync(path.dirname(destPath), { recursive: true });
  writeFileSync(destPath, buf);
}

async function cmdCreateStyle(args) {
  const name = args.name;
  const images = Array.isArray(args.images) ? args.images : [args.images];
  if (!name || !images[0]) throw new Error("Need --name <label> --images <file1> <file2> ...");
  const form = new FormData();
  form.append("model", args.model || "recraftv4_styles");
  images.forEach((f, i) => form.append(`file${i + 1}`, new Blob([readFileSync(f)]), path.basename(f)));
  const data = await api("/styles", { form });
  saveStyle(name, data.id);
  console.log(`Style "${name}" created: ${data.id} (cost ${data.credits ?? "?"} units). Saved to images/recraft-drafts/styles.json.`);
  console.log(`Use it with: --style ${name}`);
}

async function cmdGenerate(args) {
  const prompt = args.prompt;
  if (!prompt) throw new Error("Need --prompt \"...\"");
  const out = args.out || "untitled";
  const n = Number(args.n || 1);
  let styleId = args["style-id"];
  if (!styleId && args.style) {
    const styles = loadStyles();
    styleId = styles[args.style];
    if (!styleId) throw new Error(`Unknown style "${args.style}". Known: ${Object.keys(styles).join(", ") || "(none yet)"}`);
  }
  const model = args.model || (styleId ? "recraftv4_styles" : "recraftv4_1");
  const isVector = /vector/.test(model); // vector models give SVG files and refuse webp (8 Dec 2026)
  const body = { prompt, model, n };
  if (!isVector) body.image_format = "webp";
  if (styleId) body.style_id = styleId;
  if (args.size) body.size = args.size;

  console.log(`Generating ${n} image(s) with model ${model}${styleId ? ` + style ${styleId}` : ""}${args.draft ? " [draft]" : ""}...`);
  const data = await api("/images/generations", { json: body });
  const stamp = Date.now();
  for (let i = 0; i < data.data.length; i++) {
    const destBase = path.join(DRAFTS, `${out}-${stamp}-${i + 1}`);
    await saveUrl(data.data[i].url, `${destBase}.${isVector ? "svg" : "webp"}`);
    writeFileSync(`${destBase}.json`, JSON.stringify({ prompt, model, style_id: styleId || null, size: args.size || null, credits: data.credits, generated: new Date().toISOString() }, null, 2));
    console.log(`Saved images/recraft-drafts/${out}-${stamp}-${i + 1}.${isVector ? "svg" : "webp"}`);
  }
  console.log(`Total cost: ${data.credits ?? "?"} units.`);
}

async function cmdRemoveBg(args) {
  const file = args.file;
  if (!file) throw new Error("Need --file <path>");
  const form = new FormData();
  form.append("file", new Blob([readFileSync(file)]), path.basename(file));
  const data = await api("/images/removeBackground", { form });
  const dest = file.replace(/\.(webp|png|jpg|jpeg)$/i, "") + "-no-bg.webp";
  await saveUrl(data.image.url, dest);
  console.log(`Saved ${dest} (cost ${data.credits ?? "?"} units).`);
}

// twice the size, sharper (6 Dec 2026: drafts are 832 px wide, soft on a phone's sharp screen)
async function cmdCrispUpscale(args) {
  const file = args.file;
  if (!file) throw new Error("Need --file <path>");
  const form = new FormData();
  form.append("file", new Blob([readFileSync(file)]), path.basename(file));
  const data = await api("/images/crispUpscale", { form });
  const dest = file.replace(/\.(webp|png|jpg|jpeg)$/i, "") + "-crisp.webp";
  await saveUrl(data.image.url, dest);
  console.log(`Saved ${dest} (cost ${data.credits ?? "?"} units).`);
}

const args = parseArgs(process.argv.slice(2));
const cmd = args._[0];
try {
  if (cmd === "create-style") await cmdCreateStyle(args);
  else if (cmd === "generate") await cmdGenerate(args);
  else if (cmd === "remove-bg") await cmdRemoveBg(args);
  else if (cmd === "crisp-upscale") await cmdCrispUpscale(args);
  else {
    console.log("Usage: node scripts/art/generate-border.mjs <create-style|generate|remove-bg|crisp-upscale> --...");
    console.log("See the top of this file for examples.");
  }
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
