// in2min2's own social pages, shown in the footer in each brand's real
// colours (owner, 1 Dec 2026). Facebook: the f logo shape from Simple Icons
// (CC0) in Facebook blue. Instagram: the camera mark drawn here, in
// Instagram's sunset gradient. TikTok: the note shape from Simple Icons
// (CC0) in white on black with TikTok's cyan and red edges. YouTube: the
// red rounded button with a white play triangle, drawn here (1 Jan 2027). Change the
// addresses here only.

export const SOCIAL = {
  facebook: "https://www.facebook.com/in2min2events",
  instagram: "https://www.instagram.com/in2min2events/",
  tiktok: "https://www.tiktok.com/@in2min2events",
  youtube: "https://www.youtube.com/@in2min2events",
};

const FB_PATH =
  "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z";

const TT_PATH =
  "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z";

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
        <a href={SOCIAL.tiktok} target="_blank" rel="noopener noreferrer" aria-label="in2min2 on TikTok">
          <svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true">
            <rect x="0.5" y="0.5" width="23" height="23" rx="6.5" fill="#000" stroke="#fff" strokeOpacity="0.25" />
            <g transform="translate(5 5) scale(0.5833)">
              <path d={TT_PATH} transform="translate(-1.1 -0.7)" fill="#25F4EE" />
              <path d={TT_PATH} transform="translate(1.1 0.7)" fill="#FE2C55" />
              <path d={TT_PATH} fill="#fff" />
            </g>
          </svg>
        </a>
        <a href={SOCIAL.youtube} target="_blank" rel="noopener noreferrer" aria-label="in2min2 on YouTube">
          <svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true">
            <rect x="0.5" y="4" width="23" height="16" rx="5" fill="#FF0000" />
            <path d="M9.8 8.4 15.6 12l-5.8 3.6z" fill="#fff" />
          </svg>
        </a>
      </div>
    </div>
  );
}
