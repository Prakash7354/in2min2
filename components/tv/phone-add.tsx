// A TV page opened on a phone (owner, 14 Dec 2026): the QR code on it can't be
// scanned by the phone that is showing it, so phones get a button instead
// (event-view.css shows it and hides the codes on small touch screens only).

import { Icon } from "@/components/icons";

// `href` of a photos page gets #add, which scrolls to its upload button.
export function PhoneAdd({ href, label = "Add your photos" }: { href: string; label?: string }) {
  return <a className="ev-tvPhoneAdd" href={href}><Icon name="camera" />{label}</a>;
}
