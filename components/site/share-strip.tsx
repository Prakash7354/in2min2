// "Send it on": the apps people already use, shown as their own icons (owner,
// 23 Nov 2026), so visitors see at a glance that in2min2 works with WhatsApp,
// Viber, Messenger, Facebook, texts, email and printed QR codes. Pictures
// only (the website doesn't send anything); the builder's Share screen has
// the working buttons (app/new/share-apps.tsx).

import { AppIcon, APPS, type AppKey } from "@/components/app-icons";
import type { Lang } from "@/lib/i18n/locales";

// The apps' names that are words, in Nepali (the brand names stay as they are).
const NE_NAMES: Partial<Record<AppKey, string>> = { sms: "SMS", email: "इमेल", qr: "QR कोड" };

const SHOWN: AppKey[] = ["whatsapp", "viber", "messenger", "facebook", "sms", "email", "qr"];

export function ShareStrip({ compact = false, lang = "en", label = lang === "ne" ? "यसमा पठाउनुहोस्" : "Send it on" }: { compact?: boolean; label?: string; lang?: Lang }) {
  const name = (a: AppKey) => (lang === "ne" && NE_NAMES[a]) || APPS[a].label;
  const names = SHOWN.map(name).join(", ");
  if (compact) {
    return (
      <div className="s-sharestrip s-sharestrip-compact">
        <span>{label}</span>
        <span className="s-shareicons" role="img" aria-label={`${label}: ${names}`}>
          {SHOWN.map((a) => <AppIcon key={a} app={a} size={32} />)}
        </span>
      </div>
    );
  }
  return (
    <ul className="s-sharestrip" aria-label={`${label}: ${names}`}>
      {SHOWN.map((a) => <li key={a}><AppIcon app={a} size={50} /><span>{name(a)}</span></li>)}
    </ul>
  );
}
