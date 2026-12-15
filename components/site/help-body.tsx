// Shows a help article's blocks (lib/help.ts): paragraphs, steps, lists,
// tips, warnings, tables and QR codes. Words may hold **bold** and [label](/link).

import type { ReactNode } from "react";
import Link from "next/link";
import { QrCode } from "@/components/qr-code";
import { StepIcon } from "@/components/site/step-icon";
import type { Block } from "@/lib/help";
import { Icon } from "@/components/icons";
import { iconFor } from "@/lib/icon-for";
import type { Lang } from "@/lib/i18n/locales";
import { helpUi } from "@/lib/i18n/ui";

const MARK = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;

export function Inline({ text }: { text: string }) {
  const out: ReactNode[] = text.split(MARK).map((part, i) => {
    if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (!m) return part;
    return m[2].startsWith("/") ? <Link key={i} href={m[2]}>{m[1]}</Link> : <a key={i} href={m[2]}>{m[1]}</a>;
  });
  return <>{out}</>;
}

export function HelpBody({ blocks, lang = "en" }: { blocks: Block[]; lang?: Lang }) {
  const ui = helpUi(lang);
  return (
    <div className="s-hbody">
      {blocks.map((b, i) => {
        if ("p" in b) return <p key={i}><Inline text={b.p} /></p>;
        if ("h" in b) return <h2 key={i}><Inline text={b.h} /></h2>;
        if ("steps" in b) return (
          <ol key={i} className="s-hsteps">
            {b.steps.map((x, j) => (
              <li key={j}>
                <span className="s-hstepicon">{b.icons?.[j] ? <StepIcon icon={b.icons[j]} /> : <Icon name={iconFor(x)} />}</span>
                <span><Inline text={x} /></span>
              </li>
            ))}
          </ol>
        );
        if ("list" in b) return <ul key={i} className="s-hlist">{b.list.map((x, j) => <li key={j}><Icon name={iconFor(x)} className="s-i" /><span><Inline text={x} /></span></li>)}</ul>;
        if ("tip" in b) return <p key={i} className="s-hnote s-htip"><b><Icon name="info" className="s-i" /> {ui.tip}</b><span><Inline text={b.tip} /></span></p>;
        if ("warn" in b) return <p key={i} className="s-hnote s-hwarn"><b><Icon name="alert" className="s-i" /> {ui.note}</b><span><Inline text={b.warn} /></span></p>;
        if ("qr" in b) return (
          <figure key={i} className="s-hqr">
            <QrCode text={b.qr} label={b.caption} className="s-hqrcode" />
            <figcaption>{b.caption}</figcaption>
          </figure>
        );
        return (
          <div key={i} className={b.wrap ? "s-htable s-htable-wrap" : "s-htable"} role="region" tabIndex={0} aria-label={ui.table}>
            <table>
              <thead><tr>{b.table[0].map((c) => <th key={c} scope="col"><Inline text={c} /></th>)}</tr></thead>
              <tbody>{b.table.slice(1).map((r, j) => <tr key={j}>{r.map((c, k) => <td key={k}><Inline text={c} /></td>)}</tr>)}</tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}
