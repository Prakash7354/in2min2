// Small charts for the host's Replies screen and Home tile (8 Dec 2026, owner's
// "visually attentive" dashboard). Drawn by hand as SVG and CSS: no chart
// library. Numbers come first and are always written beside their colour, so a
// colour is never the only way to read a chart. Colours mean the answer:
// Coming green, Maybe gold, Can't come rose, Waiting slate (the same in the
// light and dark looks, each chosen to pass 3:1 against its page).

import { useId, type CSSProperties, type ReactNode } from "react";

export type Slice = { key: string; label: string; n: number; colour: string; unit?: string; striped?: boolean };

// The answers, in the order they are drawn and listed.
// Each reads a CSS variable first so the dark data panel on Replies (9 Dec 2026) can use lighter ones.
export const ANSWER_COLOURS = {
  coming: "var(--a-coming, #1e7a55)", maybe: "var(--a-maybe, #b8862b)", cant: "var(--a-cant, #a33a4b)", waiting: "var(--a-waiting, #34476f)",
  gift: "var(--a-gift, #e2a0b3)",
} as const;

// "Can't come" is counted in replies, not people (as the numbers above always were). Replies that say a
// gift is coming (0022) are cut out of it as their own striped slice: the same rose, so it still reads as "can't come".
export function answerSlices(t: { coming: number; maybe: number; cant: number; waiting: number; gift?: number }): Slice[] {
  const gift = Math.min(t.gift ?? 0, t.cant);
  const plain = t.cant - gift;
  return [
    { key: "coming", label: "Coming", n: t.coming, colour: ANSWER_COLOURS.coming },
    { key: "maybe", label: "Maybe", n: t.maybe, colour: ANSWER_COLOURS.maybe },
    ...(plain > 0 || gift === 0 ? [{ key: "cant", label: "Can't come", n: plain, colour: ANSWER_COLOURS.cant, unit: plain === 1 ? "reply" : "replies" }] : []),
    ...(gift > 0 ? [{ key: "gift", label: "Gift sent", n: gift, colour: ANSWER_COLOURS.gift, striped: true, unit: gift === 1 ? "reply" : "replies" }] : []),
    { key: "waiting", label: "Waiting list", n: t.waiting, colour: ANSWER_COLOURS.waiting },
  ];
}

// A ring cut into slices. `size` is the drawing's own box; CSS sets how big it shows.
function Ring({ slices, size, r, w, gap, className }: { slices: Slice[]; size: number; r: number; w: number; gap: number; className?: string }) {
  const total = slices.reduce((a, s) => a + s.n, 0);
  const C = 2 * Math.PI * r;
  let off = 0;
  const stripe = `stripe${useId().replace(/[^a-z0-9]/gi, "")}`;
  return (
    <svg className={className} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      <defs>
        <pattern id={stripe} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" fill="var(--a-gift, #e2a0b3)" /><rect width="3" height="6" fill="var(--a-cant, #a33a4b)" />
        </pattern>
      </defs>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--ring-track, var(--b2-s3))" strokeWidth={w} />
      {total > 0 && slices.filter((s) => s.n > 0).map((s) => {
        const len = (s.n / total) * C;
        const el = (
          <circle key={s.key} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={s.striped ? `url(#${stripe})` : s.colour} strokeWidth={w}
            strokeDasharray={`${Math.max(len - (slices.filter((x) => x.n > 0).length > 1 ? gap : 0), 1)} ${C}`} strokeDashoffset={-off} />
        );
        off += len;
        return el;
      })}
    </svg>
  );
}

// Home's Replies tile: a tiny ring beside the number coming.
export function MiniDonut({ slices }: { slices: Slice[] }) {
  if (!slices.some((s) => s.n > 0)) return null;
  return <Ring slices={slices} size={44} r={16} w={8} gap={1.5} className="b2-mini-donut" />;
}

// "Who is coming": the ring with the number coming in the middle, and a list of every answer.
export function AnswerDonut({ slices, centre }: { slices: Slice[]; centre: { n: number; label: string } }) {
  return (
    <div className="b2-donutrow">
      <div className="b2-donut" role="img" aria-label={slices.map((s) => `${s.n} ${s.unit ?? "people"} ${s.label.toLowerCase()}`).join(", ")}>
        <Ring slices={slices} size={138} r={54} w={19} gap={3} />
        <span><strong>{centre.n}</strong><small>{centre.label}</small></span>
      </div>
      <ul className="b2-legend">
        {slices.map((s) => (
          <li key={s.key} style={{ "--c": s.colour } as CSSProperties}><i aria-hidden="true" data-striped={s.striped ? "" : undefined} />{s.label}<b>{s.n}{s.unit && <small> {s.unit}</small>}</b></li>
        ))}
      </ul>
    </div>
  );
}

// A bar showing how much of something is used (places taken of the venue's).
export function Meter({ part, of }: { part: number; of: number }) {
  const pct = of > 0 ? Math.min(100, Math.round((part / of) * 100)) : 0;
  return <div className="b2-meter" role="img" aria-label={`${part} of ${of}`}><i style={{ width: `${pct}%` }} /></div>;
}

// Replies each day, for the last `days` days (the newest on the right, in gold).
export function dailyCounts(iso: (string | null)[], now: number, days = 14): number[] {
  const out = Array<number>(days).fill(0);
  const day = 86_400_000;
  const today = Math.floor(now / day);
  for (const t of iso) {
    if (!t) continue;
    const back = today - Math.floor(Date.parse(t) / day);
    if (back >= 0 && back < days) out[days - 1 - back] += 1;
  }
  return out;
}
export function Spark({ values, caption }: { values: number[]; caption: [string, string] }) {
  const max = Math.max(...values, 1);
  return (
    <div style={{ display: "grid", gap: 6 }}>
      <div className="b2-spark" role="img" aria-label={`Replies each day: ${values.join(", ")}`}>
        {values.map((n, i) => <i key={i} data-hi={i === values.length - 1 ? "" : undefined} style={{ height: `${Math.max((n / max) * 100, 7)}%` }} />)}
      </div>
      <div className="b2-sparkcap"><span>{caption[0]}</span><span>{caption[1]}</span></div>
    </div>
  );
}

// Horizontal bars with the number at the end (food needs). Each bar is a button: tap one to
// show only those replies (tap again for all).
export function HBars({ rows, active, onPick }: {
  rows: { key: string; label: string; icon?: ReactNode; colour?: string; n: number; alert?: boolean }[]; active?: string; onPick?: (key: string) => void;
}) {
  const max = Math.max(...rows.map((r) => r.n), 1);
  return (
    <div className="b2-hbars">
      {rows.map((r) => (
        <button key={r.key} type="button" className="b2-hbar" data-alert={r.alert ? "" : undefined} aria-pressed={active === r.key} onClick={() => onPick?.(r.key)}
          style={r.colour ? ({ "--bar": r.colour } as CSSProperties) : undefined}>
          <span>{r.icon && <span aria-hidden="true" className="b2-hbar-ic">{r.icon}</span>}{r.label}</span>
          <span><i style={{ width: `${(r.n / max) * 100}%` }} /></span>
          <b>{r.n}</b>
        </button>
      ))}
    </div>
  );
}
