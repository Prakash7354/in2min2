// Makes a zip with lib/zip.ts and has the Mac's own unzip test it: node scripts/dev/zip-check.mjs
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { makeZip } from "../../lib/zip.ts";

const a = new Uint8Array(100_000).map((_, i) => (i * 7) & 255), b = new TextEncoder().encode("hello");
const blob = makeZip([{ name: "photo-001.jpg", data: a }, { name: "photo-002.jpg", data: b }]);
const dir = mkdtempSync(join(tmpdir(), "zip-"));
writeFileSync(join(dir, "t.zip"), Buffer.from(await blob.arrayBuffer()));
console.log(execFileSync("unzip", ["-t", join(dir, "t.zip")]).toString());
execFileSync("unzip", ["-o", "-d", dir, join(dir, "t.zip")]);
if (!readFileSync(join(dir, "photo-001.jpg")).equals(Buffer.from(a)) || readFileSync(join(dir, "photo-002.jpg")).toString() !== "hello") throw new Error("contents differ");
console.log("zip: contents match");
