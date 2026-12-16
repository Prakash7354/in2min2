// The contact page's words (app/contact, components/site/contact-page.tsx) in each
// website language (plan: docs/PLAN-website-languages.md, stage 2). Nepali is an AI
// first draft (15 Dec 2026), to be read by a native speaker.

import type { Lang } from "./locales";
import HI from "./hi/contact.json";

export type ContactWords = {
  meta: { title: string; description: string };
  kicker: string; h1: string; lead: string;
  preferEmail: string; seePrivacy: string; privacyLink: string; seePrivacyEnd: string;
  name: string; email: string; emailHint: string; phone: string; message: string;
  trap: string; send: string; sending: string; thanks: string; thanksPre: string; thanksPost: string;
  failed: string; failedGeneric: string;
  reasons: Record<string, string>;
};

const en: ContactWords = {
  meta: { title: "Contact us · in2min2", description: "Send in2min2 a question or a message. We read every one." },
  kicker: "Contact us", h1: "Ask us anything",
  lead: "A question about a page, a price, or something that isn’t working? Send us a message and we’ll reply by email.",
  preferEmail: "Prefer email? Write to", seePrivacy: "See how we look after what you send in our", privacyLink: "privacy notice", seePrivacyEnd: ".",
  name: "Your name", email: "Your email", emailHint: "So we can reply. We never share it.", phone: "Phone (if you’d like a call)", message: "Your message",
  trap: "Leave this empty", send: "Send message", sending: "Sending…",
  thanks: "Thank you, message sent", thanksPre: "We’ll reply to", thanksPost: ". Please check your junk folder if you don’t see us in a day or two.",
  failed: "Sorry, that didn’t send. Please check your signal and try again, or email us.", failedGeneric: "Sorry, that didn’t send. Please try again.",
  reasons: {
    name: "Please type your name.",
    email: "Please check your email address.",
    phone: "That phone number is too long.",
    message: "Please write a message of at least 5 letters (up to 2,000).",
    too_many: "We’ve had a lot of messages from you just now. Please try again in an hour, or email us.",
  },
};

const ne: ContactWords = {
  meta: { title: "सम्पर्क गर्नुहोस् · in2min2", description: "in2min2 लाई प्रश्न वा सन्देश पठाउनुहोस्। हामी हरेक सन्देश पढ्छौँ।" },
  kicker: "सम्पर्क गर्नुहोस्", h1: "जे पनि सोध्नुहोस्",
  lead: "कुनै पेज, मूल्य, वा ठीकसँग नचलेको कुराबारे प्रश्न छ? हामीलाई सन्देश पठाउनुहोस्, हामी इमेलमार्फत जवाफ दिन्छौँ। तपाईं नेपालीमा पनि लेख्न सक्नुहुन्छ।",
  preferEmail: "सिधै इमेल गर्न चाहनुहुन्छ? यस ठेगानामा पठाउनुहोस्:", seePrivacy: "तपाईंले पठाउनुभएको विवरण हामी कसरी सुरक्षित राख्छौँ भनी जान्न हाम्रो", privacyLink: "गोपनीयता सूचना (अंग्रेजीमा)", seePrivacyEnd: " हेर्नुहोस्।",
  name: "तपाईंको नाम", email: "तपाईंको इमेल", emailHint: "जवाफ दिन सकियोस् भनेर। हामी यसलाई कहिल्यै सेयर गर्दैनौँ।", phone: "फोन नम्बर (फोनमा कुरा गर्न चाहनुहुन्छ भने)", message: "तपाईंको सन्देश",
  trap: "यो खाली छोड्नुहोस्", send: "सन्देश पठाउनुहोस्", sending: "पठाउँदै…",
  thanks: "धन्यवाद, सन्देश पठाइयो", thanksPre: "हामी", thanksPost: " मा जवाफ दिनेछौँ। 1–2 दिनमा हाम्रो इमेल नदेखिए, कृपया जङ्क फोल्डर हेर्नुहोस्।",
  failed: "माफ गर्नुहोस्, यो पठाइएन। कृपया आफ्नो सिग्नल जाँचेर फेरि प्रयास गर्नुहोस्, वा हामीलाई इमेल गर्नुहोस्।", failedGeneric: "माफ गर्नुहोस्, यो पठाइएन। कृपया फेरि प्रयास गर्नुहोस्।",
  reasons: {
    name: "कृपया आफ्नो नाम लेख्नुहोस्।",
    email: "कृपया आफ्नो इमेल ठेगाना जाँच्नुहोस्।",
    phone: "तपाईंले राख्नुभएको फोन नम्बर धेरै लामो भयो।",
    message: "कृपया कम्तीमा 5 अक्षरको सन्देश लेख्नुहोस् (बढीमा 2,000)।",
    too_many: "भर्खरै तपाईंबाट धेरै सन्देश प्राप्त भएका छन्। कृपया 1 घण्टापछि फेरि प्रयास गर्नुहोस्, वा हामीलाई इमेल गर्नुहोस्।",
  },
};

const SETS: Partial<Record<Lang, ContactWords>> = { en, ne, hi: HI };
export const contactWords = (lang: Lang): ContactWords => SETS[lang] ?? en;
