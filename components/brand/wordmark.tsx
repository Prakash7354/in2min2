// The in2min2 logo (new lockup, 8 Dec 2026): the people rising from the envelope, the wordmark
// and "Create · Invite · Celebrate". Used on light colours (the not-found and ended pages, the
// photos page, the legal pages, the classic builder). Its height follows the font size where it
// sits, so `text-2xl` gives a 2xl-sized logo. The file is public/brand/in2min2-horizontal-light.svg,
// made by scripts/art/in2min2-logo-marks.py.

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-block align-middle ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- the logo, already sized */}
      <img src="/brand/in2min2-horizontal-light.svg" alt="in2min2" width={814} height={247} style={{ display: "block", height: "2.4em", width: "auto" }} />
    </span>
  );
}
