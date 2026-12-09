// Food-need icons for the host's dashboard (9 Dec 2026): flat, two-tone and drawn
// here, so they look the same on every phone (emoji do not). Each need has its
// own colour; a darker one for light pages and a lighter one for the dark data
// panel. The name and the number always sit beside the icon, so colour is never
// the only clue. Keys are the FOOD_NEEDS keys in lib/catalog.ts.

import type { CSSProperties, ReactNode } from "react";

export const FOOD_COLOURS: Record<string, { light: string; dark: string }> = {
  vegetarian: { light: "#2f8f4e", dark: "#5fd08a" },
  vegan: { light: "#6a9a12", dark: "#b4e04d" },
  halal: { light: "#b8731a", dark: "#f0b45a" },
  gluten_free: { light: "#a8801f", dark: "#e8cb78" },
  nut_allergy: { light: "#c0283f", dark: "#ff8a9b" },
  dairy_free: { light: "#2f78b8", dark: "#7fc0f5" },
};
export const foodColour = (key: string, dark = false) => (FOOD_COLOURS[key] ?? FOOD_COLOURS.vegetarian)[dark ? "dark" : "light"];

const SHAPES: Record<string, ReactNode> = {
  // a young shoot: two leaves on a stem
  vegetarian: <>
    <path d="M12 21v-8.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M12 14C7.4 14.2 4.6 11.6 4.4 7c4.6-.2 7.4 2.4 7.6 7z" fill="currentColor" />
    <path d="M12 11.8c-.2-4.6 2.4-7.4 7.6-7.6.2 5-2.6 7.8-7.6 7.6z" fill="currentColor" opacity=".5" />
  </>,
  // a whole leaf with its vein
  vegan: <>
    <path d="M4.5 19.5C3.6 10.6 9 4.4 19.6 4.4c.4 10.4-5.4 16-15.1 15.1z" fill="currentColor" />
    <path d="M5.5 18.5C9 14 12.5 10.6 17 7.6" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" opacity=".85" />
  </>,
  // the crescent and star
  halal: <>
    <path d="M18.6 14.8A8 8 0 0 1 9.2 4.4a8 8 0 1 0 9.4 10.4z" fill="currentColor" />
    <path d="M17.2 4.2l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" fill="currentColor" opacity=".55" />
  </>,
  // an ear of wheat with a slash through it
  "gluten_free": <>
    <path d="M12 21V9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <g fill="currentColor">
      <ellipse cx="12" cy="6.2" rx="1.9" ry="3" />
      <ellipse cx="8.6" cy="9.6" rx="1.7" ry="2.8" transform="rotate(-35 8.6 9.6)" />
      <ellipse cx="15.4" cy="9.6" rx="1.7" ry="2.8" transform="rotate(35 15.4 9.6)" />
      <ellipse cx="8.8" cy="14.2" rx="1.6" ry="2.6" transform="rotate(-35 8.8 14.2)" opacity=".6" />
      <ellipse cx="15.2" cy="14.2" rx="1.6" ry="2.6" transform="rotate(35 15.2 14.2)" opacity=".6" />
    </g>
    <path d="M4.5 4.5l15 15" fill="none" stroke="var(--halo,#fff)" strokeWidth="3.6" strokeLinecap="round" />
    <path d="M4.5 4.5l15 15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </>,
  // a peanut with a warning mark
  "nut_allergy": <>
    <g transform="rotate(-35 11 13)">
      <path d="M11 3.2c-3 0-4.9 1.8-4.9 4.2 0 1.4.7 2.3 1.4 3-.6.7-1.4 1.7-1.4 3.2 0 2.6 2 4.4 4.9 4.4s4.9-1.8 4.9-4.4c0-1.5-.8-2.5-1.4-3.2.7-.7 1.4-1.6 1.4-3 0-2.4-1.9-4.2-4.9-4.2z" fill="currentColor" />
      <g fill="#fff" opacity=".6"><circle cx="9.6" cy="6.6" r=".7" /><circle cx="12.4" cy="7.6" r=".7" /><circle cx="9.4" cy="15.2" r=".7" /><circle cx="12.6" cy="16.2" r=".7" /></g>
    </g>
    <circle cx="18" cy="6" r="4" fill="var(--halo,#fff)" />
    <circle cx="18" cy="6" r="3.2" fill="currentColor" />
    <path d="M18 4.2v2.2" fill="none" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" />
    <circle cx="18" cy="7.9" r=".8" fill="#fff" />
  </>,
  // a glass of milk with a slash through it
  "dairy_free": <>
    <path d="M6.6 4.5h10.8l-1.3 15a1.5 1.5 0 0 1-1.5 1.4H9.4a1.5 1.5 0 0 1-1.5-1.4z" fill="currentColor" opacity=".45" />
    <path d="M7.2 10.5h9.6l-.7 8.6a1.5 1.5 0 0 1-1.5 1.4H9.4a1.5 1.5 0 0 1-1.5-1.4z" fill="currentColor" />
    <path d="M4.5 4.5l15 15" fill="none" stroke="var(--halo,#fff)" strokeWidth="3.6" strokeLinecap="round" />
    <path d="M4.5 4.5l15 15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </>,
};

export function FoodIcon({ k, size = 18, dark = false }: { k: string; size?: number; dark?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" style={{ color: foodColour(k, dark), "--halo": dark ? "#14263d" : "#fff", flex: "none", display: "block" } as CSSProperties}>
      {SHAPES[k] ?? SHAPES.vegetarian}
    </svg>
  );
}
