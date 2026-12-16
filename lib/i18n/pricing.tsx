// The prices page's own words (components/site/pricing-page.tsx) in each website
// language (plan: docs/PLAN-website-languages.md, stage 2). A language without
// its own set uses English. Nepali is an AI first draft (15 Dec 2026), to be read
// by a native speaker. The numbers come from lib/catalog.ts and arrive in `c`.
// A `.tsx` file only because some lines hold a link or bold words.

import { Fragment, isValidElement, type ReactNode } from "react";
import type { Lang } from "./locales";
import HI from "./hi/pricing.json";

export type PricingCtx = {
  mail: ReactNode; address: string; pack: string; bookingFee: string;
  halfSeason: string; halfFeePct: string; halfFeePence: string; sameAgain: number; welcomeBack: number;
};

export type PricingWords = {
  meta: { title: string; description: string };
  kicker: string; h1: string; lead: string; updated: string;
  shortH: string; short: (c: PricingCtx) => ReactNode[];
  s1: { kicker: string; h2: string; lead: string; offerTag: string; offerH: string; offerText: string; start: string; fromH3: string; notes: (c: PricingCtx) => ReactNode[];
        publicH3: string; publicTicks: (c: PricingCtx) => ReactNode[] };
  s2: { kicker: string; h2: string; cards: { icon: string; h: string; t: string }[] };
  s3: { kicker: string; h2: string; lead: string; levels: { Free: string; Half: string; Full: string };
        rules: { level: "Free" | "Half" | "Full"; who: string; how: string }[]; notes: (c: PricingCtx) => ReactNode[] };
  s4: { kicker: string; h2: string; ticks: string[]; askH: string; askPre: (c: PricingCtx) => ReactNode; askSteps: string[]; askPost: string;
        laterH: string; later: (c: PricingCtx) => ReactNode[]; seeTerms: (link: ReactNode) => ReactNode };
};

const en: PricingWords = {
  meta: { title: "Prices and fair fees", description: "in2min2’s prices, launch offers, and the rules for reduced fees." },
  kicker: "Prices", h1: "Prices and fair fees",
  lead: "What in2min2 costs, the launch offers, and the written rules we follow when someone asks for a reduced fee.",
  updated: "Last updated",
  shortH: "The short version",
  short: (c) => [
    <>Everyone pays the same published prices, and the same rules apply to everyone.</>,
    <><strong>Festive launch: in2min2 is free until 31 January 2027.</strong></>,
    <>Memorials and funerals are free, with no need to ask. Charities and armed forces welfare events can ask for half price.</>,
    <>Public events are free to set up. Online ticket sales are coming soon (February 2027); the small fee applies only to them, and nothing on cash or free tickets.</>,
    <>Ask about a reduced fee at {c.mail}.</>,
  ],
  s1: {
    kicker: "1. Prices", h2: "Family events and celebrations",
    lead: "You pay once per event. Your page is live from the moment you publish. The Free plan keeps it online for 14 days from publishing; paid plans keep it online until 90 days, 6 months or 12 months after the event. You can close it sooner at any time, in Settings.",
    offerTag: "Festive offer", offerH: "Completely free until 31 January 2027",
    offerText: "Every family event, for up to 300 people and 300 photos, online for 90 days after the day. No card needed.",
    start: "Start free", fromH3: "From 1 February 2027",
    notes: (c) => [
      <>More people on any plan: {c.pack} for each extra 100. Need more photos or more time? Move up a plan and pay only the difference.</>,
      <>Every switch works on every plan. You pay for time and size, never for features.</>,
      <>No subscription, nothing to cancel. We’re not registered for VAT, so no VAT is added.</>,
      <>Paying opens in February 2027.</>,
    ],
    publicH3: "Public events: melas, tournaments, fundraisers",
    publicTicks: (c) => [
      <>Free to set up, with every organiser tool.</>,
      <><strong>Online ticket sales are coming soon (February 2027).</strong> When they open: {c.bookingFee} per online order, not per ticket. It’s shown before paying, and added to the buyer’s total unless the organiser chooses to pay it.</>,
      <>Nothing on cash or card sales on the day, and nothing at all on free events.</>,
      <>Stripe’s own card cost is included in the fee.</>,
      <>Online payments go through Stripe: about 1.5% + 20p on standard UK cards, more on premium and overseas cards. Card details go straight to Stripe; in2min2 never sees them.</>,
    ],
  },
  s2: {
    kicker: "2. Launch offers", h2: "For everyone, no need to ask",
    cards: [
      { icon: "tree", h: "Festive launch: free until 31 January 2027", t: "Every event page made until then is free, with every switch. It stays online until 90 days after the event; after that you can keep it longer at the normal price." },
      { icon: "gift", h: "LAUNCH50 (code opens soon)", t: "The first 50 families get a free Keepsake (12 months). One per account; not for public events. Type the code when you publish." },
      { icon: "briefcase", h: "Organisers", t: "No in2min2 fee on your first event’s online sales, if you sign up by 31 March 2027. Stripe’s card cost (about 1.5% + 20p) still applies." },
    ],
  },
  s3: {
    kicker: "3. Reduced fees", h2: "Our rules",
    lead: "The system never decides who pays less. These written rules do, and they’re the same for everyone.",
    levels: { Free: "Free", Half: "Half", Full: "Full" },
    rules: [
      { level: "Free", who: "Memorials and funerals", how: "Automatic: choose “Memorial or funeral” and the page is free, online until 90 days after the day, like every free page. A grieving family never has to ask, and can close the page sooner at any time. Using it for any other event breaks our terms: we move the event to the normal price, or take the page down." },
      { level: "Half", who: "Fundraising events run by a registered charity", how: "Ask by email or letter with your charity number. We check it on the Charity Commission, OSCR (Scotland) or Northern Ireland register." },
      { level: "Half", who: "Small charities that don’t have to register (income under £5,000), and armed forces welfare or benevolent events", how: "Ask by email or letter, with evidence of who you are: for example, a bank statement in the group’s name, or a letter from the association." },
      { level: "Free", who: "Showcase events", how: "A few events each season that show a kind of event we don’t have an example of yet, chosen only with the organiser’s permission to show them. We list every showcase event on our website." },
      { level: "Full", who: "Everyone else", how: "The normal prices and launch offers." },
    ],
    notes: (c) => [
      <><strong>Half</strong> means half of in2min2’s price or fee: for example, Season {c.halfSeason}, or {c.halfFeePct}% + {c.halfFeePence}p per online order.</>,
      <>On Half and Free, Stripe’s card cost (about 1.5% + 20p) still applies to online sales. It’s Stripe’s charge, not ours, and we can’t waive it.</>,
    ],
  },
  s4: {
    kicker: "4. Fair, and how to ask", h2: "How we keep it fair",
    ticks: [
      "The same rules for everyone. A decision never depends on religion, race, nationality, sex, age, disability, or who you know.",
      "We record every decision and the reason for it.",
      "If we say no, we tell you why. You can ask again with more information.",
      "Discounts don’t stack: the single best one applies.",
    ],
    askH: "5. How to ask",
    askPre: (c) => <>Email {c.mail}, or write to us at {c.address}, with:</>,
    askSteps: ["the organiser’s or family’s name;", "the event, and its date;", "which rule above applies, and your evidence: a charity number, or a letter or statement showing who you are."],
    askPost: "We reply within 5 working days. From February 2027 there’ll also be an “Ask about a reduced fee” form.",
    laterH: "6. Coming later: automatic discounts",
    later: (c) => [
      <><strong>Same event next year:</strong> {c.sameAgain}% off, with last year’s guest list and details ready.</>,
      <><strong>Welcome back:</strong> {c.welcomeBack}% off a different event within 12 months of a paid one.</>,
      <>Both apply by themselves, with no code to type. Memorials are never sent offers.</>,
    ],
    seeTerms: (link) => <>See also our {link} on paying and refunds.</>,
  },
};

const ne: PricingWords = {
  meta: { title: "मूल्य र निष्पक्ष शुल्क", description: "in2min2 को मूल्य, सुरुवाती अफरहरू, र शुल्क घटाउने नियमहरू।" },
  kicker: "मूल्य", h1: "मूल्य र निष्पक्ष शुल्क",
  lead: "in2min2 को मूल्य कति हो, सुरुवाती अफरहरू, र कसैले शुल्क घटाउन अनुरोध गर्दा हामीले पालना गर्ने लिखित नियमहरू।",
  updated: "अन्तिम अद्यावधिक",
  shortH: "छोटकरीमा",
  short: (c) => [
    <>सबैले प्रकाशित गरिएको एउटै मूल्य तिर्छन्, र सबैलाई एउटै नियम लाग्छ।</>,
    <><strong>चाडपर्वको सुरुवाती अफर: 31 जनवरी 2027 सम्म in2min2 निःशुल्क छ।</strong></>,
    <>श्रद्धाञ्जली र अन्त्येष्टि कार्यक्रम निःशुल्क छन्, सोध्नै पर्दैन। परोपकारी संस्था र सैनिक (सशस्त्र बल) कल्याणकारी कार्यक्रमहरूले आधा मूल्यका लागि अनुरोध गर्न सक्छन्।</>,
    <>सार्वजनिक कार्यक्रम बनाउन निःशुल्क छ। अनलाइन टिकट बिक्री छिट्टै आउँदैछ (फेब्रुअरी 2027); सानो शुल्क त्यसमा मात्र लाग्छ, नगद वा निःशुल्क टिकटमा केही लाग्दैन।</>,
    <>शुल्क घटाउने बारेमा {c.mail} मा सोध्नुहोस्।</>,
  ],
  s1: {
    kicker: "1. मूल्य", h2: "पारिवारिक कार्यक्रम र उत्सव",
    lead: "तपाईंले हरेक कार्यक्रमका लागि एक पटक मात्र तिर्नुपर्छ। प्रकाशित गर्नेबित्तिकै तपाईंको पेज अनलाइन हुन्छ। Free प्लानमा प्रकाशित गरेदेखि 14 दिन अनलाइन रहन्छ; सशुल्क प्लानमा कार्यक्रमपछि 90 दिन, 6 महिना वा 12 महिनासम्म अनलाइन रहन्छ। तपाईं जुनसुकै बेला Settings मा गएर पेज चाँडै बन्द गर्न सक्नुहुन्छ।",
    offerTag: "चाडपर्वको अफर", offerH: "31 जनवरी 2027 सम्म पूरै निःशुल्क",
    offerText: "हरेक पारिवारिक कार्यक्रम, 300 जनासम्म र 300 फोटोसम्म, कार्यक्रमको 90 दिनपछिसम्म अनलाइन। कार्ड चाहिँदैन।",
    start: "निःशुल्क सुरु गर्नुहोस्", fromH3: "1 फेब्रुअरी 2027 देखि",
    notes: (c) => [
      <>जुनसुकै प्लानमा थप मानिस: हरेक थप 100 जनाको {c.pack}। थप फोटो वा थप समय चाहिन्छ? माथिल्लो प्लानमा जानुहोस् र फरक रकम मात्र तिर्नुहोस्।</>,
      <>हरेक विकल्प र सुविधा हरेक प्लानमा चल्छ। तपाईं समय र क्षमता (पाहुना र फोटोको सङ्ख्या) का लागि मात्र तिर्नुहुन्छ, सुविधाका लागि कहिल्यै होइन।</>,
      <>कुनै सब्सक्रिप्सन छैन, रद्द गर्नुपर्ने केही छैन। हामी VAT मा दर्ता भएका छैनौँ, त्यसैले VAT थपिँदैन।</>,
      <>सशुल्क प्लानहरू फेब्रुअरी 2027 देखि सुरु हुन्छन्।</>,
    ],
    publicH3: "सार्वजनिक कार्यक्रम: मेला, प्रतियोगिता, कोष सङ्कलन",
    publicTicks: (c) => [
      <>आयोजकका सबै सुविधासहित, सेटअप गर्न निःशुल्क।</>,
      <><strong>अनलाइन टिकट बिक्री छिट्टै आउँदैछ (फेब्रुअरी 2027)।</strong> खुलेपछि: प्रति अनलाइन अर्डर {c.bookingFee}, प्रति टिकट होइन। यो शुल्क भुक्तानी गर्नुअघि नै देखाइन्छ, र आयोजकले आफैँ तिर्ने विकल्प नछानेसम्म टिकट किन्ने व्यक्तिको जम्मा रकममा थपिन्छ।</>,
      <>कार्यक्रमको दिन नगद वा कार्डबाट भएको बिक्रीमा केही लाग्दैन, र निःशुल्क कार्यक्रममा पटक्कै केही लाग्दैन।</>,
      <>Stripe को आफ्नै कार्ड शुल्क यो शुल्कमै समावेश छ।</>,
      <>अनलाइन भुक्तानी Stripe मार्फत हुन्छ: सामान्य बेलायती कार्डमा करिब 1.5% + 20p, प्रिमियम र विदेशी कार्डमा बढी। कार्डको विवरण सिधै Stripe मा जान्छ; in2min2 ले कहिल्यै देख्दैन।</>,
    ],
  },
  s2: {
    kicker: "2. सुरुवाती अफरहरू", h2: "सबैका लागि, सोध्नै पर्दैन",
    cards: [
      { icon: "tree", h: "चाडपर्वको सुरुवाती अफर: 31 जनवरी 2027 सम्म निःशुल्क", t: "त्यतिबेलासम्म बनाइएको हरेक कार्यक्रम पेज सबै सुविधासहित निःशुल्क हुन्छ। कार्यक्रमको 90 दिनपछिसम्म अनलाइन रहन्छ; त्यसपछि सामान्य मूल्यमा लामो समय राख्न सकिन्छ।" },
      { icon: "gift", h: "LAUNCH50 (कोड छिट्टै सक्रिय हुन्छ)", t: "पहिलो 50 परिवारले Keepsake (12 महिना) निःशुल्क पाउँछन्। एउटा खातामा एउटा; सार्वजनिक कार्यक्रमका लागि होइन। प्रकाशित गर्दा कोड टाइप गर्नुहोस्।" },
      { icon: "briefcase", h: "आयोजकहरू", t: "तपाईंले 31 मार्च 2027 सम्म साइन अप गर्नुभयो भने, पहिलो कार्यक्रमको अनलाइन बिक्रीमा in2min2 को कुनै शुल्क लाग्दैन। Stripe को कार्ड शुल्क (करिब 1.5% + 20p) भने लाग्छ।" },
    ],
  },
  s3: {
    kicker: "3. घटाइएको शुल्क", h2: "हाम्रा नियमहरू",
    lead: "कसले कम तिर्ने भन्ने निर्णय कुनै स्वचालित प्रणालीले गर्दैन; यो निर्णय यी लिखित नियमअनुसार हुन्छ, र यी नियम सबैका लागि एउटै छन्।",
    levels: { Free: "निःशुल्क", Half: "आधा", Full: "पूरा" },
    rules: [
      { level: "Free", who: "श्रद्धाञ्जली र अन्त्येष्टि कार्यक्रम", how: "स्वतः निःशुल्क: “Memorial or funeral” छान्नुहोस्, पेज आफैँ निःशुल्क हुन्छ र अरू निःशुल्क पेजजस्तै कार्यक्रमको 90 दिनपछिसम्म अनलाइन रहन्छ। शोकसन्तप्त परिवारले कहिल्यै अनुरोध गरिरहनु पर्दैन, र चाहेमा जुनसुकै बेला पेज चाँडै बन्द गर्न सक्नुहुन्छ। अर्को कुनै कार्यक्रमका लागि यसको प्रयोग गर्नु हाम्रो सर्तविरुद्ध हो: हामी त्यो कार्यक्रमलाई सामान्य मूल्यमा सार्छौँ, वा पेज हटाउँछौँ।" },
      { level: "Half", who: "दर्ता भएको परोपकारी संस्थाले आयोजना गरेको कोष सङ्कलन कार्यक्रम", how: "इमेल वा चिठीमार्फत आफ्नो परोपकारी संस्थाको नम्बरसहित अनुरोध गर्नुहोस्। हामी त्यसलाई Charity Commission, OSCR (स्कटल्यान्ड) वा उत्तरी आयरल्यान्डको दर्ता सूची (रजिस्टर) मा जाँच्छौँ।" },
      { level: "Half", who: "दर्ता गर्नु नपर्ने साना परोपकारी संस्था (आम्दानी £5,000 भन्दा कम), र सैनिक (सशस्त्र बल) कल्याणकारी वा परोपकारी कार्यक्रम", how: "इमेल वा चिठीमार्फत आफ्नो संस्था वा समूहको पहिचान खुल्ने प्रमाणसहित अनुरोध गर्नुहोस्: उदाहरणका लागि समूहको नाममा रहेको बैंक स्टेटमेन्ट, वा संस्थाको पत्र।" },
      { level: "Free", who: "नमुना कार्यक्रम", how: "हामीसँग अहिलेसम्म उदाहरण नभएको नयाँ प्रकारका कार्यक्रम देखाउन हरेक सिजनमा केही कार्यक्रम छानिन्छन्, त्यो पनि वेबसाइटमा देखाउन आयोजकको अनुमति भएमा मात्र। हामी हरेक नमुना कार्यक्रम हाम्रो वेबसाइटमा सूचीबद्ध गर्छौँ।" },
      { level: "Full", who: "अरू सबै", how: "सामान्य मूल्य र सुरुवाती अफरहरू।" },
    ],
    notes: (c) => [
      <><strong>आधा</strong> भनेको in2min2 को मूल्य वा शुल्कको आधा हो: उदाहरणका लागि Season {c.halfSeason}, वा प्रति अनलाइन अर्डर {c.halfFeePct}% + {c.halfFeePence}p।</>,
      <>आधा र निःशुल्कमा पनि, अनलाइन बिक्रीमा Stripe को कार्ड शुल्क (करिब 1.5% + 20p) लाग्छ। यो Stripe को शुल्क हो, हाम्रो होइन, र हामी यसलाई मिनाहा गर्न (हटाउन) सक्दैनौँ।</>,
    ],
  },
  s4: {
    kicker: "4. निष्पक्षता, र कसरी अनुरोध गर्ने", h2: "हामी यसलाई कसरी निष्पक्ष राख्छौँ",
    ticks: [
      "सबैका लागि एउटै नियम। निर्णय कहिल्यै धर्म, जाति, राष्ट्रियता, लिङ्ग, उमेर, अपाङ्गता, वा तपाईंले कसलाई चिन्नुहुन्छ भन्ने कुरामा भर पर्दैन।",
      "हामी हरेक निर्णय र त्यसको कारणको रेकर्ड राख्छौँ।",
      "हामीले अनुरोध स्वीकार गर्न सकेनौँ भने, त्यसको कारण बताउँछौँ। तपाईं थप जानकारीसहित फेरि अनुरोध गर्न सक्नुहुन्छ।",
      "एकभन्दा बढी छुट एकैसाथ जोडिँदैनन्: तपाईंलाई सबैभन्दा बढी फाइदा हुने एउटा छुट मात्र लागू हुन्छ।",
    ],
    askH: "5. कसरी अनुरोध गर्ने",
    askPre: (c) => <>{c.mail} मा इमेल गर्नुहोस्, वा {c.address} मा हामीलाई चिठी पठाउनुहोस्, जसमा यी विवरण समावेश गर्नुहोला:</>,
    askSteps: ["आयोजक वा परिवारको नाम;", "कार्यक्रम, र त्यसको मिति;", "माथिको कुन नियम लागू हुन्छ, र तपाईंको प्रमाण: परोपकारी संस्थाको नम्बर, वा आफ्नो संस्था वा समूहको पहिचान खुल्ने पत्र वा स्टेटमेन्ट।"],
    askPost: "हामी 5 कार्यदिनभित्र जवाफ दिन्छौँ। फेब्रुअरी 2027 देखि “शुल्क घटाउन अनुरोध गर्नुहोस्” फारम पनि हुनेछ।",
    laterH: "6. पछि आउँदैछ: आफैँ लागू हुने छुट",
    later: (c) => [
      <><strong>अर्को वर्ष उही कार्यक्रम:</strong> {c.sameAgain}% छुट, जसमा गत वर्षको पाहुनाको सूची र विवरण पहिल्यै तयार रहन्छन्।</>,
      <><strong>फेरि स्वागत छ:</strong> सशुल्क कार्यक्रमको 12 महिनाभित्र अर्को कार्यक्रममा {c.welcomeBack}% छुट।</>,
      <>दुवै आफैँ लागू हुन्छन्, कोड टाइप गर्नु पर्दैन। श्रद्धाञ्जली कार्यक्रमका आयोजक वा परिवारलाई कहिल्यै अफर पठाइँदैन।</>,
    ],
    seeTerms: (link) => <>भुक्तानी र रकम फिर्तासम्बन्धी हाम्रा {link} पनि हेर्नुहोस्।</>,
  },
};


// The same words as plain text, for translating (scripts/i18n): each holds
// {mail}, {pack} and so on where the page fills something in, and **bold**.
type Lines = string[];
export type PricingPlain = {
  meta: PricingWords["meta"]; kicker: string; h1: string; lead: string; updated: string; shortH: string; short: Lines;
  s1: Omit<PricingWords["s1"], "notes" | "publicTicks"> & { notes: Lines; publicTicks: Lines };
  s2: { kicker: string; h2: string; cards: { h: string; t: string }[] };
  s3: Omit<PricingWords["s3"], "rules" | "notes"> & { rules: { who: string; how: string }[]; notes: Lines };
  s4: Omit<PricingWords["s4"], "askPre" | "later" | "seeTerms"> & { askPre: string; later: Lines; seeTerms: string };
};

const slot = (name: keyof PricingCtx) => `{${name}}`;
const SLOTS = {
  mail: slot("mail"), address: slot("address"), pack: slot("pack"), bookingFee: slot("bookingFee"), halfSeason: slot("halfSeason"),
  halfFeePct: slot("halfFeePct"), halfFeePence: slot("halfFeePence"), sameAgain: slot("sameAgain"), welcomeBack: slot("welcomeBack"),
} as unknown as PricingCtx;

function text(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(text).join("");
  if (!isValidElement<{ children?: ReactNode }>(node)) return "";
  const inside = text(node.props.children);
  return node.type === "strong" ? `**${inside}**` : inside;
}

export function plainPricing(): PricingPlain {
  const { short, s1, s2, s3, s4, ...top } = en;
  return {
    ...top, short: short(SLOTS).map(text),
    s1: { ...s1, notes: s1.notes(SLOTS).map(text), publicTicks: s1.publicTicks(SLOTS).map(text) },
    s2: { ...s2, cards: s2.cards.map(({ h, t }) => ({ h, t })) },
    s3: { ...s3, rules: s3.rules.map(({ who, how }) => ({ who, how })), notes: s3.notes(SLOTS).map(text) },
    s4: { ...s4, askPre: text(s4.askPre(SLOTS)), later: s4.later(SLOTS).map(text), seeTerms: text(s4.seeTerms("{link}")) },
  };
}

function fill(line: string, values: Record<string, ReactNode>): ReactNode {
  return line.split(/(\*\*[^*]+\*\*|\{\w+\})/).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{fill(part.slice(2, -2), values)}</strong>;
    const name = /^\{(\w+)\}$/.exec(part)?.[1];
    return <Fragment key={i}>{name && name in values ? values[name] : part}</Fragment>;
  });
}

// A translated plain set back into what the page reads (icons and levels stay the English ones).
export function fromPlain(p: PricingPlain): PricingWords {
  const lines = (list: Lines) => (c: PricingCtx) => list.map((l, i) => <Fragment key={i}>{fill(l, c)}</Fragment>);
  return {
    ...p, short: lines(p.short),
    s1: { ...p.s1, notes: lines(p.s1.notes), publicTicks: lines(p.s1.publicTicks) },
    s2: { ...p.s2, cards: p.s2.cards.map((card, i) => ({ icon: en.s2.cards[i]!.icon, ...card })) },
    s3: { ...p.s3, rules: p.s3.rules.map((rule, i) => ({ level: en.s3.rules[i]!.level, ...rule })), notes: lines(p.s3.notes) },
    s4: { ...p.s4, askPre: (c) => fill(p.s4.askPre, c), later: lines(p.s4.later), seeTerms: (link) => fill(p.s4.seeTerms, { link }) },
  };
}

// Last, because fromPlain() needs the English set above.
const SETS: Partial<Record<Lang, PricingWords>> = { en, ne, hi: fromPlain(HI) };
export const pricingWords = (lang: Lang): PricingWords => SETS[lang] ?? en;
