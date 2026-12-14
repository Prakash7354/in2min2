// The words, in one place, for the sign-in screens and the website.

import Link from "next/link";

export function OpeningSoonWords({ link = "" }: { link?: string }) {
  return (
    <span>
      <strong>We’re opening soon.</strong> For any comment or early access, please{" "}
      <Link href="/contact" target="_blank" className={link}>contact us</Link>.
    </span>
  );
}
