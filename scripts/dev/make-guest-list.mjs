// The "start your guest list" social clip: the real guest list screen, typed into by script.
// Nothing is saved anywhere but the throwaway browser.   node scripts/dev/make-guest-list.mjs [outDir]
import { join } from "node:path";
import { browser, joinFrames, sleep } from "./clip-kit.mjs";
import { endSlide } from "./clip-slide.mjs";

const outDir = process.argv[2] ?? "clips";
const b = await browser(432, 768);
await b.open("/new?do=list", 9000);
await b.run(`(() => { const d = document.createElement("div"); d.textContent = "Start with your guest list";
  d.style.cssText = "position:fixed;inset:0 0 auto 0;z-index:9999;height:70px;display:grid;place-items:center;background:#171d3a;color:#f6e2ae;font:700 25px Georgia,serif";
  document.body.append(d); })()`);

const tap = (text) => b.run(`(() => { const x = [...document.querySelectorAll("button")].find((e) => e.textContent.trim() === ${JSON.stringify(text)}); if (!x) return false; x.scrollIntoView({ block: "center", behavior: "smooth" }); setTimeout(() => x.click(), 350); return true; })()`);
const must = async (text, wait = 1000) => { if (!(await tap(text))) throw new Error(`no button: ${text}`); await sleep(wait); };
async function type(name) {
  const ok = await b.run(`(() => { const i = [...document.querySelectorAll("input")].find((e) => /^e\\.g\\. (Maria|The Reyes)/.test(e.placeholder)); if (!i) return false; i.scrollIntoView({ block: "center", behavior: "smooth" }); i.focus({ preventScroll: true }); return true; })()`);
  if (!ok) throw new Error("no name box");
  await sleep(450);
  for (const c of name) { await b.send("Input.insertText", { text: c }); await sleep(65); }
  await sleep(350);
}

await b.record();
await sleep(1600);
await type("Maria Santos"); await must("Add", 1300);
await must("Family"); await type("The Gurung family"); await must("Add", 1300);
await must("Individual"); await must("Mr & Mrs", 700); await type("Patel"); await must("Add", 1300);
await must("Family"); await type("The Okafor family"); await must("Add", 900);
await b.run(`document.querySelector(".b2-gstats")?.scrollIntoView({ block: "start", behavior: "smooth" }); setTimeout(() => window.scrollBy(0, 0), 0)`);
await b.run(`(() => { const s = document.querySelector(".b2-gstats"); if (!s) return; let p = s.parentElement; while (p && p.scrollHeight <= p.clientHeight) p = p.parentElement; (p ?? document.scrollingElement).scrollBy({ top: -90, behavior: "smooth" }); })()`);
await sleep(2600);
await endSlide(b, ["Start your guest list", "Free. No sign-in needed."]);
await sleep(2400);
await b.stop();
b.close();
joinFrames(b.frames, join(outDir, "guest-list.mp4"), join(outDir, ".guest-list-frames"));
console.log("Made guest-list.mp4");
