// in2min2's own social pages, shown in the footer in each brand's real
// colours (owner, 1 Dec 2026). Facebook: the f logo shape from Simple Icons
// (CC0) in Facebook blue. Instagram: the camera mark drawn here, in
// Instagram's sunset gradient. Change the addresses here only.

export const SOCIAL = {
  facebook: "https://www.facebook.com/in2min2events",
  instagram: "https://www.instagram.com/in2min2events/",
};

const FB_PATH =
  "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z";

export function SocialLinks() {
  return (
    <div className="s-social">
      <p className="s-foothead">Follow us</p>
      <div className="s-socialrow">
        <a href={SOCIAL.facebook} target="_blank" rel="noopener noreferrer" aria-label="in2min2 on Facebook">
          <svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true">
            <path d={FB_PATH} fill="#0866FF" />
          </svg>
        </a>
        <a href={SOCIAL.instagram} target="_blank" rel="noopener noreferrer" aria-label="in2min2 on Instagram">
          <svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true">
            <defs>
              <radialGradient id="ig-grad" cx="0.3" cy="1.05" r="1.25">
                <stop offset="0" stopColor="#FFD600" />
                <stop offset="0.28" stopColor="#FF7A00" />
                <stop offset="0.55" stopColor="#FF0069" />
                <stop offset="0.8" stopColor="#D300C5" />
                <stop offset="1" stopColor="#7638FA" />
              </radialGradient>
            </defs>
            <rect x="0.5" y="0.5" width="23" height="23" rx="6.5" fill="url(#ig-grad)" />
            <rect x="5" y="5" width="14" height="14" rx="4.2" fill="none" stroke="#fff" strokeWidth="1.8" />
            <circle cx="12" cy="12" r="3.3" fill="none" stroke="#fff" strokeWidth="1.8" />
            <circle cx="16.4" cy="7.6" r="1.1" fill="#fff" />
          </svg>
        </a>
      </div>
    </div>
  );
}
