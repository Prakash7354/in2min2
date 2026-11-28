// Serves drawn sample photos at /m/... and passes everything else to the dev
// server, so the photos page, the wheel and the TV can be looked at on this
// Mac without Cloudflare's storage (28 Nov 2026).
//
//   node scripts/dev/photo-proxy.mjs            (listens on :3200, app on :3100)
import http from "node:http";
import net from "node:net";
import { SHAPES } from "./sample-shapes.mjs";

const COLS = [["#F7D9B5", "#D98B5F"], ["#BFD9EE", "#6E8FB8"], ["#F3C4CF", "#B8607A"], ["#D7E8C4", "#7FA36A"], ["#E9D6F2", "#9A72B5"], ["#FBE7A8", "#C99A3A"], ["#C9E6E0", "#5C9A90"]];
function scene(i, thumb) {
  const [w, h] = SHAPES[i % SHAPES.length];
  const [a, b] = COLS[i % COLS.length];
  const k = thumb ? 0.5 : 1;
  const people = 1 + (i % 3);
  let art = "";
  for (let n = 0; n < people; n++) {
    const cx = (w * (n + 1)) / (people + 1), r = Math.min(w, h) * (people > 2 ? 0.07 : 0.1);
    art += `<circle cx="${cx}" cy="${h * 0.34}" r="${r}" fill="#8A5A3C"/><path d="M${cx - r * 1.9} ${h} Q${cx} ${h * 0.4} ${cx + r * 1.9} ${h}Z" fill="#2B1E38" opacity=".85"/>`;
  }
  // a thin frame so the edges of each photo can be seen
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * k}" height="${h * k}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/>${art}<rect x="3" y="3" width="${w - 6}" height="${h - 6}" fill="none" stroke="#fff" stroke-width="6" opacity=".7"/></svg>`;
}

const server = http.createServer((req, res) => {
  const m = req.url.match(/^\/m\/[^/]+\/(p|t)\/a0000000-0000-4000-8000-(\d{12})\.jpg/);
  if (m) {
    res.writeHead(200, { "content-type": "image/svg+xml", "cache-control": "no-store" });
    return res.end(scene(Number(m[2]), m[1] === "t"));
  }
  const up = http.request({ host: "127.0.0.1", port: 3100, path: req.url, method: req.method, headers: { ...req.headers, host: "localhost:3100", origin: "http://localhost:3100", referer: "http://localhost:3100/" } }, (r) => {
    res.writeHead(r.statusCode ?? 502, r.headers);
    r.pipe(res);
  });
  up.on("error", () => { res.writeHead(502); res.end("app not running on :3100"); });
  req.pipe(up);
});
// The dev server's live-reload socket has to pass through too, or its pages never start.
server.on("upgrade", (req, socket, head) => {
  const up = net.connect(3100, "127.0.0.1", () => {
    up.write(`${req.method} ${req.url} HTTP/1.1\r\n` + Object.entries({ ...req.headers, host: "localhost:3100", origin: "http://localhost:3100" }).map(([k, v]) => `${k}: ${v}`).join("\r\n") + "\r\n\r\n");
    up.write(head);
    socket.pipe(up).pipe(socket);
  });
  up.on("error", () => socket.destroy());
  socket.on("error", () => up.destroy());
});
server.listen(3200, () => console.log("photo proxy on :3200 → app on :3100"));
