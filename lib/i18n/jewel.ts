// The words over the jewel designs row on each event page (30 Dec 2026). Written by Claude (not
// Gemini's reviewed pages), so they are NOT yet read by a native speaker: put them through the
// Gemini check in docs/PLAN-website-languages.md before the language is marked checked.
// Design names stay in English, like the builder's.
import type { Lang } from "./locales";

type Words = { kicker: string; h2: string; lead: string };
const WORDS: Partial<Record<Lang, Words>> & { en: Words } = {
  en: { kicker: "Jewel designs", h2: "Dressed in gold and gems", lead: "Rich frames with pearls, crystals and jewels. Choose one, then change the colours, words and photo to suit you." },
  ne: { kicker: "रत्न डिजाइन", h2: "सुन र रत्नले सजिएको", lead: "मोती, क्रिस्टल र रत्नले सजिएका भव्य फ्रेम। एउटा रोज्नुहोस्, अनि रङ, शब्द र फोटो आफ्नो अनुसार बदल्नुहोस्।" },
  hi: { kicker: "रत्न डिज़ाइन", h2: "सोने और रत्नों से सजा", lead: "मोतियों, क्रिस्टल और रत्नों से सजे भव्य फ़्रेम। एक चुनिए, फिर रंग, शब्द और फ़ोटो अपने हिसाब से बदलिए।" },
};
export const jewelWords = (lang: Lang): Words => WORDS[lang] ?? WORDS.en;
