// /new: Design 2.0 (owner's decision, 15 Nov 2026; CONCEPT 7e). Builder 2.0,
// the real builder in the new look, and the style page. Since 20 Nov 2026 it
// is the builder the home page opens (search engines may list it; the style
// page stays hidden). It uses the same draft, sign-in and database as the
// classic /builder, which stays reachable but isn't linked from the site.
//
// It draws real event pages, so it carries every event font (each is
// downloaded only when a letter style uses it); without them, Handwritten,
// Calligraphy and Elegant fell back to the phone's plain letters.
//
// Light (ivory and gold) by default with a dark option (owner, 8 Dec 2026). The choice sits on #b2 as
// data-theme, set by a tiny script before the first paint so there's no
// flash; theme.tsx changes it.

import type { Metadata, Viewport } from "next";
import { eventFontVariables } from "@/components/event/fonts";
import PwaSetup from "@/components/pwa-setup";
import "./new.css";

export const metadata: Metadata = {
  title: "in2min2 · Make your invitation in two minutes",
  description: "Beautiful invitations and event pages in two minutes, free to start: replies, photos and comments on the day, and a thank-you page after.",
  // The host's app on the home screen (no app store). Only /new links the
  // manifest, so guests' pages never offer to install. Icons: public/pwa/.
  manifest: "/app.webmanifest",
  appleWebApp: { title: "in2min2", statusBarStyle: "default" },
  icons: { apple: "/pwa/apple-touch-180-rose.png" },
};

export const viewport: Viewport = { themeColor: "#fbf7ee" };

const setTheme = `try{var t=localStorage.getItem("in2min2.theme");document.currentScript.parentElement.dataset.theme=t==="dark"?"dark":"light"}catch(e){}`;

export default function NewLayout({ children }: LayoutProps<"/new">) {
  return (
    <div id="b2" className={`b2 ${eventFontVariables}`} data-theme="light" suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: setTheme }} />
      {children}
      <PwaSetup />
    </div>
  );
}
