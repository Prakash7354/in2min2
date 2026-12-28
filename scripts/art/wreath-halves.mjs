// Dahlia wreath "slim" (25 Dec 2026): the wreath without its bow (wreath-dahlia-nobow.webp, made by wreath-frame.mjs) is cut down
// the middle into a left and a right half. The two columns of flowers never cross the middle (checked: the left reaches at most
// 44 % of the width, the right starts at 64 % or later), so the halves can be set apart and the open middle gets wider.
import sharp from "sharp";
import { fileURLToPath } from "node:url";
const dir = fileURLToPath(new URL("../../public/art/frames/", import.meta.url));
const src = dir + "wreath-dahlia-nobow.webp";
const { width, height } = await sharp(src).metadata();
const half = Math.floor(width / 2);
await sharp(src).extract({ left: 0, top: 0, width: half, height }).webp({ quality: 90, effort: 5 }).toFile(dir + "wreath-dahlia-half-l.webp");
await sharp(src).extract({ left: half, top: 0, width: width - half, height }).webp({ quality: 90, effort: 5 }).toFile(dir + "wreath-dahlia-half-r.webp");
console.log("halves", half, width - half, height);
