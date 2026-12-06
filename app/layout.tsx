import type { Metadata, Viewport } from "next";
import ErrorReporter from "@/components/error-reporter";
import { fontVariables } from "./fonts";
import { eventFontVariables } from "@/components/event/fonts";
import "./globals.css";
import "@/components/event/event-view.css";
import { DEFAULT_OPEN_GRAPH } from "@/lib/site-share";

export const metadata: Metadata = {
  metadataBase: new URL("https://in2min2.com"),
  title: "in2min2",
  description: "in2min2 makes organising your event simple: a beautiful invitation in two minutes, replies counted for you, and everyone’s photos on one link. Free to start.",
  // The sharing picture for pages that don't set their own (lib/site-share.ts).
  openGraph: DEFAULT_OPEN_GRAPH,
  // Proves to Bing Webmaster Tools that in2min2.com is the owner's (22 Nov
  // 2026). Bing checks it again from time to time: never remove it. A public
  // code, not a secret. (Google is proved by a DNS record in Cloudflare.)
  verification: { other: { "msvalidate.01": "C754E3FA87842FE699B9A6F6ABEC38FD" } },
};

export const viewport: Viewport = {
  themeColor: "#FFF9EF",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The invitation fonts too (6 Dec 2026): the website's sample invitations showed their
    // script and serif titles in a fallback font without them. None is preloaded, so a page
    // downloads only the fonts it actually shows.
    <html lang="en-GB" className={`${fontVariables} ${eventFontVariables} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}<ErrorReporter /></body>
    </html>
  );
}
