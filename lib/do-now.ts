// "Do it now" on a help article opens that screen in the builder: /new?do=look.
// Used by the help pages and by app/new/app.tsx. `label` is the name the host
// sees in the builder.

import type { IconName } from "@/components/icons";

type Spot = {
  label: string;
  icon: IconName;
  panel?: "words" | "details" | "people" | "plan" | "look" | "settings" | "publish" | "preview" | "replies" | "photos" | "announce" | "guests" | "list";
  sheet?: "share" | "events";
  tab?: "photos" | "envelope";   // a part of Look
  part?: "programme";            // a part of the On the day page
  account?: true;                // only useful with an event already made
};

export const DO_SPOTS = {
  words: { label: "Invitation words", icon: "pen", panel: "words" },
  list: { label: "Guest list", icon: "peopleplus", panel: "list" },
  people: { label: "Who it’s for", icon: "people", panel: "people" },
  details: { label: "When and where", icon: "calendar", panel: "details" },
  look: { label: "Look", icon: "palette", panel: "look" },
  "look-photos": { label: "Photos in Look", icon: "camera", panel: "look", tab: "photos" },
  "look-envelope": { label: "Envelope & music", icon: "envelope", panel: "look", tab: "envelope" },
  preview: { label: "the preview", icon: "eye", panel: "preview" },
  plan: { label: "On the day page", icon: "list", panel: "plan" },
  programme: { label: "Programme", icon: "list", panel: "plan", part: "programme" },
  settings: { label: "Settings", icon: "switches", panel: "settings" },
  publish: { label: "Publish", icon: "link", panel: "publish" },
  guests: { label: "Who’s invited", icon: "envelope", panel: "guests" },
  share: { label: "Share", icon: "share", sheet: "share", account: true },
  replies: { label: "Reply dashboard", icon: "people", panel: "replies", account: true },
  photos: { label: "Photos", icon: "images", panel: "photos", account: true },
  announce: { label: "Announce", icon: "megaphone", panel: "announce", account: true },
  events: { label: "Your events", icon: "list", sheet: "events", account: true },
} satisfies Record<string, Spot>;

export type DoKey = keyof typeof DO_SPOTS;
export const doSpot = (key: DoKey): Spot => DO_SPOTS[key];
export const asDoKey = (v: string | null): DoKey | null => (v && Object.hasOwn(DO_SPOTS, v) ? (v as DoKey) : null);
