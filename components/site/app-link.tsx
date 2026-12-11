// A link from the website into the builder (/new). A plain link on purpose: it loads the newest version of the
// builder, even from a page left open since before an update (Next's <Link> would reuse the old page's files).

import type { AnchorHTMLAttributes } from "react";

export default function AppLink(props: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return <a {...props} />;
}
