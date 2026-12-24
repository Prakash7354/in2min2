// The "try it on a TV" demo (owner, 29 Nov 2026): a TV (or laptop) opens
// in2min2.com/tv and types the code `demo`; a phone opens in2min2.com/e/demo
// (or scans the QR code) and taps a sample picture; it appears on the TV.
// That is exactly how a real event works on the day, with no real photos.
//
// Only these twelve pictures can be sent (public/site/{id}.webp, the same
// ones as the website's wheel). The phone never types anything or uploads
// anything, so nobody can put their own words or pictures on someone's TV.
// The same twelve ids are the check in 0023_tv_demo_pictures.sql (first made in 0019_tv_demo.sql): change both together.

import { publicRpc } from "@/lib/photos";
import type { WallPhoto } from "@/lib/photos";

export const DEMO_CODE = "demo";

// id, width, height, who "sent" it (the first names are made up).
export const DEMO_PICS: [string, number, number, string][] = [
  ["wd-forehead-kiss-s", 675, 900, "Emma"], ["bd-friends-hats-s", 748, 900, "Tom"], ["bd-sparkler-s", 900, 600, "Gita"], ["w-mist-s", 480, 640, "Sam"],
  ["bd-gran65-s", 675, 900, "Asha"], ["wd-confetti-walk-s", 900, 600, "Maya"], ["bd-family-baby-s", 675, 900, "Ben"], ["wd-field-asian-s", 675, 900, "Priya"],
  ["bd-girl-garden-s", 675, 900, "Grace"], ["w-heart-s", 480, 640, "Liam"], ["at-pink-room-s", 900, 600, "Anita"], ["bd-grandad-s", 675, 900, "Sarita"],
];

// The wheel's starting photos (the first five); everything else arrives from phones.
export const DEMO_START = DEMO_PICS.slice(0, 5);

export function demoPhoto([id, w, h, by]: (typeof DEMO_PICS)[number], i = 0): WallPhoto {
  return { id, w, h, by, at: "", loves: [24, 9, 15, 31, 6, 12, 8, 19, 4, 11, 7, 14][i % 12] };
}

// A sent photo's id on the wheel is "scene~pickId", so the same picture can
// arrive more than once; this gives back the picture's own file name.
export const demoScene = (photoId: string) => photoId.split("~")[0];
export const demoSrc = (p: { id: string }) => `/site/${demoScene(p.id)}.webp`;

export type DemoPick = { id: string; scene: string; at: string };

export const DEMO_MESSAGES: Record<string, string> = {
  slow_down: "That was quick! Wait a moment, then send another.",
  your_share: "You've sent plenty for now. Thank you for trying it!",
  busy: "Lots of people are trying it right now. Please try again in a minute.",
  bad_scene: "That picture can't be sent. Please try another.",
  off: "The demo isn't switched on yet. Please try again later.",
};

// The phone: send one sample picture to the demo TV.
export async function sendDemoPick(scene: string, device: string): Promise<{ ok: boolean; reason?: string }> {
  const r = await publicRpc<{ ok: boolean; reason?: string }>("tv_demo_send", { p_scene: scene, p_device: device }).catch(() => null);
  return r ?? { ok: false, reason: "off" };
}

// The TV: the pictures sent in the last half hour, oldest first. null = can't reach the database.
export async function listDemoPicks(): Promise<DemoPick[] | null> {
  const r = await publicRpc<DemoPick[]>("tv_demo_list", {}).catch(() => null);
  return Array.isArray(r) ? r : null;
}
