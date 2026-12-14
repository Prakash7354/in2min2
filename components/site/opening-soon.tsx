"use client";

// A small bar at the foot of the website while new sign-ups are off. It sits
// over the page's foot, so nothing jumps when it appears.

import { Icon } from "@/components/icons";
import { OpeningSoonWords } from "@/components/opening-soon-words";
import { useSignupsClosed } from "@/lib/opening-soon";

export function OpeningSoonBar() {
  if (!useSignupsClosed()) return null;
  return (
    <p className="s-opening" role="status">
      <Icon name="bell" className="s-i" /><OpeningSoonWords />
    </p>
  );
}
