// Small line icons for help-article steps (lib/help.ts `steps` blocks), in
// the familiar "how to install" style: browser, share, menu, download, tick.
// Drawn in code, no library, so they match the site's stroke weight exactly.

export type StepIconKey = "browser" | "share" | "menu" | "download" | "check" | "install";

const PATHS: Record<StepIconKey, string> = {
  browser: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 0c2.2 2.4 3.4 5.4 3.4 9s-1.2 6.6-3.4 9m0-18c-2.2 2.4-3.4 5.4-3.4 9s1.2 6.6 3.4 9M3.6 9h16.8M3.6 15h16.8",
  share: "M12 3v12M8 7l4-4 4 4M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6",
  menu: "M12 6h.01M12 12h.01M12 18h.01",
  download: "M12 3v12M8 11l4 4 4-4M5 17v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2",
  check: "M5 13l4 4L19 7",
  install: "M12 4v9M8.5 10l3.5 3.5L15.5 10M6 18h12",
};

export function StepIcon({ icon, size = 20 }: { icon: StepIconKey; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={PATHS[icon]} stroke="currentColor" strokeWidth={icon === "menu" ? 2.6 : 1.8} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
