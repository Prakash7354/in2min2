// "No strings" and "Your data, protected" (owner, 23 Nov 2026: reduce the
// fear of a long tie, and give UK GDPR big emphasis). On the home page and
// every event page. Only what's true now: nothing to download, no
// subscription, close any time (0015), data in the UK and Europe, hosts only,
// never sold, deletion 30 days after a page closes (the privacy notice's
// promise; the Worker's clean-up still has to be switched on).

import Link from "next/link";
import { DRAFT, ICO_NUMBER } from "@/components/legal/legal-page";
import { Icon, type IconName } from "@/components/icons";
import type { Lang } from "@/lib/i18n/locales";
import { sharedWords } from "@/lib/i18n/shared";

// The icons, in the order of the words (lib/i18n/shared.ts, trust).
const NO_STRINGS: IconName[] = ["phone", "coins", "logout"];
const DATA: IconName[] = ["check", "globe", "eye", "shield", "trash", "envelope"];

export function TrustBand({ tint = false, lang = "en" }: { tint?: boolean; lang?: Lang }) {
  const w = sharedWords(lang).trust;
  return (
    <section id="trust" className={`s-section${tint ? " s-tint" : ""}`}>
      <div className="s-wrap">
        <p className="s-kicker">{w.kicker}</p>
        <h2 className="s-h2">{w.h2}</h2>
        <ul className="s-nostrings">
          {w.noStrings.map(({ title, line }, i) => <li key={title}><span aria-hidden="true"><Icon name={NO_STRINGS[i]!} className="" /></span><b>{title}</b><span>{line}</span></li>)}
        </ul>
        <div className="s-gdpr">
          <div className="s-gdpr-head">
            <span className="s-gdpr-shield" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3z" /><path d="M8.5 12.2l2.4 2.4 4.6-4.8" />
              </svg>
            </span>
            <div>
              <p className="s-kicker">UK GDPR</p>
              <h3 className="s-gdpr-h">{w.gdprH}</h3>
            </div>
          </div>
          <ul className="s-gdpr-list">
            {w.data.map((x, i) => <li key={x}><Icon name={DATA[i]!} className="s-i" />{x}</li>)}
          </ul>
          {(!DRAFT || ICO_NUMBER) && (
            <p className="s-gdpr-foot">
              {!DRAFT && <Link href="/privacy">{w.privacy}</Link>}
              {ICO_NUMBER && <span>{w.ico} {ICO_NUMBER}</span>}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
