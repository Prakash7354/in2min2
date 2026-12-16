// The help pages' own words (headings, buttons, notes) in each website
// language. A language without its own set uses English.

import type { Lang } from "./locales";
import HI from "./hi/help.json";

export type HelpUi = {
  kicker: string; heading: string; lead: string;
  searchLabel: string; searchHint: string;
  found: (n: number) => string; nothing: string; contactUs: string; showAll: (n: number) => string;
  cantFind: string; cantFindText: string; orUse: string; contactForm: string; realPerson: string;
  stillStuck: string; writeTo: string;
  related: string; nextStep: string; read: string;
  opensApp: string; opensTv: string; opensContact: string;
  doItNow: string; doItNowLine: (screen: string) => string;
  updated: string; allHelp: string; startFree: string;
  tip: string; note: string; table: string;
  crumbs: string; help: string;
  aiNote: string; aiNoteLink: string; staleNote: string; englishOnly: string;
  indexTitle: string; indexDescription: string;
  titleEnd: string; stop: string;
};

const en: HelpUi = {
  kicker: "Help library", heading: "How can we help?", lead: "Quick answers, step by step. Search, or pick a group.",
  searchLabel: "Search the help library", searchHint: "Ask, for example “who is coming?”",
  found: (n) => `${n} ${n === 1 ? "answer" : "answers"}. The best is first.`, nothing: "Nothing found. Try another word, or", contactUs: "contact us",
  showAll: (n) => `Show all ${n}`,
  cantFind: "Can’t find it?", cantFindText: "Write to us and a real person will reply:", orUse: "or use the", contactForm: "contact form", realPerson: "A real person will reply.",
  stillStuck: "Still stuck?", writeTo: "Write to",
  related: "Related answers", nextStep: "Next step", read: "Read:",
  opensApp: "Opens in2min2", opensTv: "Opens in2min2.com/tv", opensContact: "Opens the contact form",
  doItNow: "Do it now", doItNowLine: (s) => `Opens ${s} for your event.`,
  updated: "Updated", allHelp: "All help", startFree: "Start free",
  tip: "Tip", note: "Please note", table: "Table",
  crumbs: "You are here", help: "Help",
  aiNote: "", aiNoteLink: "", staleNote: "", englishOnly: "",
  indexTitle: "Help library · in2min2",
  indexDescription: "Quick answers to every how-to: make your invitation, share it, see replies, add photos, plans and privacy.",
  titleEnd: " · in2min2 help", stop: ".",
};

const ne: HelpUi = {
  kicker: "सहायता पुस्तकालय", heading: "हामी कसरी सहयोग गर्न सक्छौँ?", lead: "छिटो र सरल उत्तरहरू, एक-एक चरण गरी। खोज्नुहोस्, वा तलको एउटा विषय छान्नुहोस्।",
  searchLabel: "सहायता पुस्तकालयमा खोज्नुहोस्", searchHint: "सोध्नुहोस्, जस्तै “को-को आउँदै हुनुहुन्छ?”",
  found: (n) => `${n} वटा उत्तर भेटियो। सबैभन्दा मिल्दो पहिले छ।`, nothing: "केही भेटिएन। अर्को शब्द प्रयोग गर्नुहोस्, वा", contactUs: "हामीलाई सम्पर्क गर्नुहोस्",
  showAll: (n) => `सबै ${n} वटा देखाउनुहोस्`,
  cantFind: "भेट्टाउनुभएन?", cantFindText: "हामीलाई लेख्नुहोस्, एक जना मानिसले नै जवाफ दिनेछन्:", orUse: "वा", contactForm: "सम्पर्क फारम प्रयोग गर्नुहोस्", realPerson: "एक जना मानिसले नै जवाफ दिनेछन्।",
  stillStuck: "अझै अलमलमा हुनुहुन्छ?", writeTo: "लेख्नुहोस्:",
  related: "सम्बन्धित उत्तरहरू", nextStep: "अर्को चरण", read: "पढ्नुहोस्:",
  opensApp: "in2min2 खोल्छ (अंग्रेजीमा)", opensTv: "in2min2.com/tv खोल्छ", opensContact: "सम्पर्क फारम खोल्छ (अंग्रेजीमा)",
  doItNow: "अहिले नै गर्नुहोस्", doItNowLine: (s) => `तपाईंको कार्यक्रमको ${s} खोल्छ।`,
  updated: "अद्यावधिक", allHelp: "सबै सहायता", startFree: "निःशुल्क सुरु गर्नुहोस्",
  tip: "सुझाव", note: "ध्यान दिनुहोस्", table: "तालिका",
  crumbs: "तपाईं यहाँ हुनुहुन्छ", help: "सहायता",
  aiNote: "यो पेज AI को सहायताले नेपालीमा अनुवाद गरिएको हो, र नेपाली भाषीले जाँच गर्दै हुनुहुन्छ। in2min2 एप अंग्रेजीमै छ, त्यसैले बटनका नामहरू अंग्रेजीमै राखिएका छन्।",
  aiNoteLink: "अंग्रेजीमा पढ्नुहोस्",
  staleNote: "यो उत्तरको अंग्रेजी संस्करण पछि परिवर्तन भएको छ। नयाँ जानकारीका लागि अंग्रेजी संस्करण हेर्नुहोस्।",
  englishOnly: "यो उत्तर अझै नेपालीमा छैन, त्यसैले अंग्रेजीमा देखाइएको छ।",
  indexTitle: "सहायता पुस्तकालय · in2min2",
  indexDescription: "निमन्त्रणा बनाउने, पठाउने, जवाफ हेर्ने, फोटो थप्ने, प्लान र गोपनीयताबारे छोटो उत्तरहरू, नेपालीमा।",
  titleEnd: " · in2min2 सहायता", stop: "।",
};

// Gemini's words (lib/i18n/hi/help.json), with the numbers and names put in.
const hi: HelpUi = {
  ...HI.ui,
  found: (n) => HI.ui.found.replace("{n}", String(n)),
  showAll: (n) => HI.ui.showAll.replace("{n}", String(n)),
  doItNowLine: (s) => HI.ui.doItNowLine.replace("{screen}", s),
  stop: "।",
};

const SETS: Partial<Record<Lang, HelpUi>> = { en, ne, hi };
export const helpUi = (lang: Lang): HelpUi => SETS[lang] ?? en;
