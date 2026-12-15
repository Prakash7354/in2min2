// Fixed words for translated pages (plan: docs/PLAN-website-languages.md), so
// every page says the same thing the same way. Add a word here before using a
// new one, and give the reviewer the reason in `note`.
//
// House rules for every language:
// - The builder app stays in English, so a button or screen name stays in
//   English inside the translation, in **bold**: **Invitation words**, **Share**.
// - Names of kinds of event that are already words in the language (Pasni,
//   Bratabandha, Lhosar) are written in its script.
// - in2min2 is always in2min2, in small Latin letters.
// - Numbers, times, prices and dates in ordinary digits (0-9), as the app shows them.
// - Polite "you" (Nepali तपाईं, Hindi आप, Punjabi ਤੁਸੀਂ).

export type Term = { en: string; ne: string; hi?: string; pa?: string; note?: string };

export const GLOSSARY: Term[] = [
  { en: "invitation", ne: "निमन्त्रणा", note: "निम्तो is more everyday; निमन्त्रणा matches printed cards" },
  { en: "event", ne: "कार्यक्रम" },
  { en: "guest", ne: "पाहुना" },
  { en: "host", ne: "आयोजक" },
  { en: "reply (RSVP)", ne: "जवाफ" },
  { en: "Reply dashboard", ne: "Reply dashboard", note: "screen name: stays English; describe it as जवाफको ड्यासबोर्ड" },
  { en: "guest list", ne: "पाहुनाको सूची" },
  { en: "page", ne: "पेज" },
  { en: "link", ne: "लिङ्क" },
  { en: "publish", ne: "प्रकाशित गर्नु" },
  { en: "share / send", ne: "सेयर गर्नु / पठाउनु" },
  { en: "tap", ne: "थिच्नुहोस्" },
  { en: "photo", ne: "फोटो" },
  { en: "envelope", ne: "खाम" },
  { en: "music", ne: "सङ्गीत", note: "one spelling everywhere (not संगीत)" },
  { en: "sign in", ne: "साइन इन" },
  { en: "account", ne: "खाता" },
  { en: "free", ne: "निःशुल्क" },
  { en: "plan (price plan)", ne: "प्लान" },
  { en: "private", ne: "निजी" },
  { en: "venue", ne: "कार्यक्रम स्थल" },
  { en: "running order / programme", ne: "कार्यतालिका" },
  { en: "menu", ne: "मेनु" },
  { en: "food needs", ne: "खानासम्बन्धी आवश्यकता" },
  { en: "thank-you page", ne: "धन्यवाद पेज" },
  { en: "comments", ne: "सन्देश", note: "टिप्पणी reads like criticism; सन्देश is friendlier" },
  { en: "photo wheel", ne: "फोटो ह्विल", note: "चक्का means a tyre or tablet" },
  { en: "engagement", ne: "इन्गेजमेन्ट", note: "the older word सगाई sounds Hindi-leaning to UK and Nepali families" },
  { en: "subscription", ne: "सब्सक्रिप्सन", note: "सदस्यता means club membership" },
  { en: "reminder", ne: "रिमाइन्डर", note: "सम्झना means memory" },
  { en: "help topic (a group of help answers)", ne: "विषय", note: "समूह means a group of people" },
  { en: "guests, as people (polite)", ne: "उहाँहरू / आउँदै हुनुहुन्छ", note: "never उनीहरू or आउँदैछन् for guests: elders and relatives read this" },
  { en: "feature / tool", ne: "सुविधा", note: "औजार means a hammer or spanner; स्विच means an electric switch" },
  { en: "capacity (people, photos)", ne: "क्षमता", note: "आकार means physical size" },
  { en: "waive a fee", ne: "मिनाहा गर्नु", note: "माफ गर्नु means to forgive" },
  { en: "season (of the year)", ne: "सिजन", note: "मौसम means weather" },
  { en: "beta", ne: "परीक्षण चरणमा (beta)", note: "बेटा means son" },
  { en: "wedding", ne: "विवाह" },
  { en: "birthday", ne: "जन्मदिन" },
  { en: "Pasni", ne: "पास्नी" },
  { en: "Bratabandha", ne: "व्रतबन्ध" },
  { en: "Lhosar", ne: "ल्होसार" },
  { en: "memorial", ne: "श्रद्धाञ्जली कार्यक्रम", note: "for a funeral or memorial gathering" },
  { en: "help library", ne: "सहायता पुस्तकालय" },
];
