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

const NO_STRINGS: [IconName, string, string][] = [
  ["phone", "Nothing to download", "Works in any phone’s web browser, for you and for every guest."],
  ["coins", "No subscription, no contract", "Free to start. Pay once, only if you want more."],
  ["logout", "Stop whenever you like", "Close your page at any time, without asking anyone."],
];

const DATA: [IconName, string][] = [
  ["check", "We collect only what your event needs."],
  ["globe", "Kept in the UK and Europe, protected by UK data protection law (UK GDPR)."],
  ["eye", "Only your event’s hosts see replies, messages and food needs."],
  ["shield", "Never sold. No adverts. No tracking cookies."],
  ["trash", "Guests’ details and photos are deleted 30 days after your page closes."],
  ["envelope", "See, correct or delete your data at any time: just email hello@in2min2.com."],
];

// Nepali, in the same order (AI first draft, 15 Dec 2026).
const NE = {
  kicker: "कुनै बन्धन छैन", h2: "चाहिँदा प्रयोग गर्नुहोस्। मन लाग्दा रोक्नुहोस्।", gdprH: "तपाईंको डेटा सुरक्षित",
  privacy: "हाम्रो गोपनीयता सूचना पढ्नुहोस्", ico: "ICO मा दर्ता:",
  noStrings: [
    ["डाउनलोड गर्नु पर्दैन", "तपाईं र हरेक पाहुनाका लागि, जुनसुकै फोनको वेब ब्राउजरमा चल्छ।"],
    ["न सब्सक्रिप्सन, न सम्झौता", "सुरु गर्न निःशुल्क। थप चाहिए मात्र, एक पटक तिर्नुहोस्।"],
    ["जहिले मन लाग्छ रोक्नुहोस्", "कसैलाई नसोधी जुनसुकै बेला आफ्नो पेज बन्द गर्नुहोस्।"],
  ],
  data: [
    "हामी तपाईंको कार्यक्रमलाई चाहिने कुरा मात्र सङ्कलन गर्छौँ।",
    "बेलायत र युरोपमा राखिन्छ, बेलायती डेटा सुरक्षा कानुन (UK GDPR) अन्तर्गत सुरक्षित।",
    "जवाफ, सन्देश र खानासम्बन्धी आवश्यकता तपाईंको कार्यक्रमका आयोजकले मात्र देख्छन्।",
    "कहिल्यै बेचिँदैन। विज्ञापन छैन। ट्र्याकिङ कुकी छैन।",
    "तपाईंको पेज बन्द भएको 30 दिनपछि पाहुनाका विवरण र फोटो मेटाइन्छन्।",
    "आफ्नो डेटा जुनसुकै बेला हेर्न, सच्याउन वा मेटाउन hello@in2min2.com मा इमेल गर्नुहोस्।",
  ],
};

export function TrustBand({ tint = false, lang = "en" }: { tint?: boolean; lang?: Lang }) {
  const ne = lang === "ne";
  return (
    <section id="trust" className={`s-section${tint ? " s-tint" : ""}`}>
      <div className="s-wrap">
        <p className="s-kicker">{ne ? NE.kicker : "No strings"}</p>
        <h2 className="s-h2">{ne ? NE.h2 : "Use it when you need it. Stop when you like."}</h2>
        <ul className="s-nostrings">
          {NO_STRINGS.map(([icon, title, line], i) => <li key={title}><span aria-hidden="true"><Icon name={icon} className="" /></span><b>{ne ? NE.noStrings[i]![0] : title}</b><span>{ne ? NE.noStrings[i]![1] : line}</span></li>)}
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
              <h3 className="s-gdpr-h">{ne ? NE.gdprH : "Your data, protected"}</h3>
            </div>
          </div>
          <ul className="s-gdpr-list">
            {DATA.map(([icon, x], i) => <li key={x}><Icon name={icon} className="s-i" />{ne ? NE.data[i] : x}</li>)}
          </ul>
          {(!DRAFT || ICO_NUMBER) && (
            <p className="s-gdpr-foot">
              {!DRAFT && <Link href="/privacy">{ne ? NE.privacy : "Read our privacy notice"}</Link>}
              {ICO_NUMBER && <span>{ne ? NE.ico : "Registered with the ICO:"} {ICO_NUMBER}</span>}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
