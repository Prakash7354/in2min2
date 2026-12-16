// "Send it on": the apps people already use, shown as their own icons (owner,
// 23 Nov 2026), so visitors see at a glance that in2min2 works with WhatsApp,
// Viber, Messenger, Facebook, texts, email and printed QR codes. Pictures
// only (the website doesn't send anything); the builder's Share screen has
// the working buttons (app/new/share-apps.tsx).

import { AppIcon, APPS, type AppKey } from "@/components/app-icons";
import type { Lang } from "@/lib/i18n/locales";
import { sharedWords } from "@/lib/i18n/shared";

const SHOWN: AppKey[] = ["whatsapp", "viber", "messenger", "facebook", "sms", "email", "qr"];

export function ShareStrip({ compact = false, lang = "en", label }: { compact?: boolean; label?: string; lang?: Lang }) {
  const w = sharedWords(lang).share;
  const said = label ?? w.label;
  // The apps' names that are words are translated; the brand names stay as they are.
  const name = (a: AppKey) => (a === "sms" || a === "email" || a === "qr" ? w[a] : APPS[a].label);
  const names = SHOWN.map(name).join(", ");
  if (compact) {
    return (
      <div className="s-sharestrip s-sharestrip-compact">
        <span>{said}</span>
        <span className="s-shareicons" role="img" aria-label={`${said}: ${names}`}>
          {SHOWN.map((a) => <AppIcon key={a} app={a} size={32} />)}
        </span>
      </div>
    );
  }
  return (
    <ul className="s-sharestrip" aria-label={`${said}: ${names}`}>
      {SHOWN.map((a) => <li key={a}><AppIcon app={a} size={50} /><span>{name(a)}</span></li>)}
    </ul>
  );
}
