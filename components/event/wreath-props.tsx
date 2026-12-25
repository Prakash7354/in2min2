// Props for the bottom-heavy "Peony wreath" Suites border (25 Dec 2026), all drawn in code: an organza bow with a pearl and two
// crossed gold stems, two interlocked wedding rings, and little gold tendrils. Fixed colours and ids (never CSS variables),
// so many cards on one page cannot mix them up. Placed by `.ev-pw*` in event-view.css.

const GOLD = (
  <linearGradient id="pwGold" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stopColor="#f0d98e" /><stop offset="0.5" stopColor="#c9a24a" /><stop offset="1" stopColor="#9a7424" />
  </linearGradient>
);

export function WreathBow({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 440 270" aria-hidden="true" focusable="false">
      <defs>
        {GOLD}
        <linearGradient id="pwOrg" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stopColor="#fde6dc" /><stop offset="0.55" stopColor="#f8c9ba" /><stop offset="1" stopColor="#efab99" /></linearGradient>
        <linearGradient id="pwOrgIn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f3b9a8" /><stop offset="1" stopColor="#fbd8cb" /></linearGradient>
        <linearGradient id="pwOrgTail" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f6c8b8" /><stop offset="1" stopColor="#ecA595" /></linearGradient>
        <radialGradient id="pwPearl" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#ffffff" /><stop offset="0.55" stopColor="#f3ece1" /><stop offset="1" stopColor="#c8bba6" /></radialGradient>
      </defs>
      {/* crossed gold stems under the knot */}
      <path d="M140 258 C182 206 228 178 258 130" fill="none" stroke="url(#pwGold)" strokeWidth="3" strokeLinecap="round" />
      <path d="M300 258 C258 206 212 178 182 130" fill="none" stroke="url(#pwGold)" strokeWidth="3" strokeLinecap="round" />
      {/* long soft tails with a V-cut, drifting out and down */}
      <path d="M212 124 C176 166 112 206 18 228 L58 206 L30 186 C104 184 170 156 222 128 Z" fill="url(#pwOrgTail)" opacity="0.82" />
      <path d="M228 124 C264 166 328 206 422 228 L382 206 L410 186 C336 184 270 156 218 128 Z" fill="url(#pwOrgTail)" opacity="0.82" />
      <path d="M70 210 C122 192 178 160 214 130 M370 210 C318 192 262 160 226 130" fill="none" stroke="#fff1e8" strokeWidth="1.4" opacity="0.65" />
      {/* lower wings */}
      <path d="M214 118 C168 120 104 138 56 170 C98 196 168 170 216 130 Z" fill="url(#pwOrgIn)" opacity="0.8" stroke="#eba593" strokeWidth="0.8" />
      <path d="M226 118 C272 120 336 138 384 170 C342 196 272 170 224 130 Z" fill="url(#pwOrgIn)" opacity="0.8" stroke="#eba593" strokeWidth="0.8" />
      {/* upper loops, each with a second, smaller loop inside so the organza has depth */}
      <path d="M216 112 C202 36 112 8 64 46 C32 74 70 134 158 130 C198 126 214 120 218 114 Z" fill="url(#pwOrg)" opacity="0.9" stroke="#eca896" strokeWidth="1" />
      <path d="M224 112 C238 36 328 8 376 46 C408 74 370 134 282 130 C242 126 226 120 222 114 Z" fill="url(#pwOrg)" opacity="0.9" stroke="#eca896" strokeWidth="1" />
      <path d="M210 110 C196 64 132 42 100 64 C84 78 108 112 160 116 C190 118 206 114 212 110 Z" fill="url(#pwOrgIn)" opacity="0.75" />
      <path d="M230 110 C244 64 308 42 340 64 C356 78 332 112 280 116 C250 118 234 114 228 110 Z" fill="url(#pwOrgIn)" opacity="0.75" />
      <path d="M204 100 C184 56 130 34 92 52 M236 100 C256 56 310 34 348 52" fill="none" stroke="#fff4ec" strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />
      <path d="M196 116 C150 122 104 112 80 96 M244 116 C290 122 336 112 360 96" fill="none" stroke="#e79f8c" strokeWidth="1" opacity="0.6" />
      {/* knot */}
      <path d="M200 100 C206 92 234 92 240 100 C247 110 247 126 240 134 C234 141 206 141 200 134 C193 126 193 110 200 100 Z" fill="url(#pwOrgTail)" stroke="#e79f8c" strokeWidth="1" />
      <path d="M204 108 C214 104 226 104 236 108" fill="none" stroke="#fff4ec" strokeWidth="1.2" opacity="0.7" />
      <circle cx="220" cy="118" r="11" fill="url(#pwPearl)" />
      <circle cx="216.4" cy="114.4" r="3.6" fill="#fff" opacity="0.85" />
    </svg>
  );
}

export function WeddingRings({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 120 74" aria-hidden="true" focusable="false">
      <defs>
        {GOLD}
        <clipPath id="pwRingClip"><rect x="60" y="38" width="40" height="40" /></clipPath>
      </defs>
      <g fill="none" strokeLinecap="round">
        <circle cx="45" cy="40" r="25" stroke="url(#pwGold)" strokeWidth="6" />
        <circle cx="45" cy="40" r="25" stroke="#fff7d6" strokeWidth="1.2" opacity="0.7" transform="translate(-0.6 -0.8)" />
        <circle cx="75" cy="34" r="25" stroke="url(#pwGold)" strokeWidth="6" />
        <circle cx="75" cy="34" r="25" stroke="#fff7d6" strokeWidth="1.2" opacity="0.7" transform="translate(-0.6 -0.8)" />
        {/* the left ring passes over the right one at the lower crossing */}
        <g clipPath="url(#pwRingClip)">
          <circle cx="45" cy="40" r="25" stroke="url(#pwGold)" strokeWidth="6" />
          <circle cx="45" cy="40" r="25" stroke="#fff7d6" strokeWidth="1.2" opacity="0.7" transform="translate(-0.6 -0.8)" />
        </g>
      </g>
    </svg>
  );
}

// a small gold curl, for the spaces beside the flowers
export function Tendril({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 60 60" aria-hidden="true" focusable="false">
      <defs>{GOLD}</defs>
      <path d="M2 54 C20 54 34 44 36 28 C38 14 26 8 19 15 C13 21 18 30 26 27 C30 25 30 20 27 19" fill="none" stroke="url(#pwGold)" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}
