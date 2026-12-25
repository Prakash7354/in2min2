// A trailing branch drawn in code to lengthen the Dahlia relief paper flowers (24 Dec 2026): a fine gold stem,
// paper-green leaves with gold veins, a few pearls and gold berries. Fixed colours and ids (never CSS variables),
// so many cards on one page cannot mix them up. Placed by `.ev-drlVine*` in event-view.css.

// [y, side (1 right, -1 left), length, spread in degrees]
const LEAVES: [number, number, number, number][] = [
  [30, -1, 40, 52], [58, 1, 46, 48], [96, -1, 44, 60], [130, 1, 38, 56], [172, -1, 46, 50], [210, 1, 42, 58], [254, -1, 38, 54],
  [296, 1, 44, 50], [338, -1, 40, 58], [384, 1, 36, 52], [430, -1, 38, 56], [478, 1, 34, 60], [526, -1, 32, 54], [574, 1, 30, 58],
  [624, -1, 26, 56], [676, 1, 22, 52],
];
const PEARLS: [number, number][] = [[84, 1], [190, -1], [318, 1], [452, -1], [596, 1]];
const BERRIES: [number, number][] = [[112, -1], [236, 1], [358, -1], [504, 1]];
const vineX = (y: number) => 40 + 9 * Math.sin(y / 85);

export function Vine({ className, sage }: { className: string; sage?: boolean }) {
  const k = sage ? "pw" : "drl";
  const stem = Array.from({ length: 39 }, (_, i) => {
    const y = i * 20;
    return (i ? "L" : "M") + vineX(y).toFixed(1) + " " + y;
  }).join(" ");
  return (
    <svg className={className} viewBox="0 0 90 720" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={k + "Leaf"} x1="0" y1="0" x2="1" y2="1">{sage ? <><stop offset="0" stopColor="#a9bea0" /><stop offset="1" stopColor="#6f8e70" /></> : <><stop offset="0" stopColor="#5c7a60" /><stop offset="1" stopColor="#2f4a3a" /></>}</linearGradient>
        <radialGradient id={k + "Pearl"} cx="0.35" cy="0.3" r="0.75"><stop offset="0" stopColor="#ffffff" /><stop offset="0.6" stopColor="#eee8da" /><stop offset="1" stopColor="#c9bfa8" /></radialGradient>
        <linearGradient id={k + "Gold"} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e2c878" /><stop offset="1" stopColor="#a8822f" /></linearGradient>
      </defs>
      <path d={stem} fill="none" stroke={"url(#" + k + "Gold)"} strokeWidth="1.7" strokeLinecap="round" />
      {LEAVES.map(([y, side, len, spread], i) => {
        const x = vineX(y);
        const a = side > 0 ? -spread : 180 + spread;
        const s = len / 42;
        return (
          <g key={i} transform={"translate(" + x.toFixed(1) + " " + y + ") rotate(" + a + ") scale(" + s.toFixed(2) + ")"}>
            <path d="M0 0 C8 -10 28 -10 42 0 C28 10 8 10 0 0Z" fill={"url(#" + k + "Leaf)"} />
            <path d="M0 0 L38 0 M12 0 L22 -5 M12 0 L22 5 M24 0 L32 -3.4 M24 0 L32 3.4" stroke="#d6b45e" strokeWidth="0.9" fill="none" strokeLinecap="round" />
          </g>
        );
      })}
      {PEARLS.map(([y, side], i) => <circle key={"p" + i} cx={vineX(y) + side * 7} cy={y + 9} r={3.4} fill={"url(#" + k + "Pearl)"} />)}
      {BERRIES.map(([y, side], i) => <circle key={"b" + i} cx={vineX(y) + side * 5} cy={y + 5} r={2.2} fill={"url(#" + k + "Gold)"} />)}
    </svg>
  );
}
