// The home page's own words (app/page.tsx), in each website language
// (plan: docs/PLAN-website-languages.md, stage 2). A language without its own
// set uses English. Plain data: `b` is the bold start of a line, `t` the rest.
//
// Not here: words inside the components the home page uses (hero devices,
// gallery, WhySection, PlanCards, TrustBand, footer, FAQ in lib/site-facts.ts),
// and the "How it works" phone, which shows the builder app (always English).

import type { Lang } from "./locales";
import { META_DESCRIPTION } from "@/lib/site-facts";
import HI from "./hi/home.json";   // Gemini's Hindi (16 Dec 2026), see scripts/i18n/import-site.mjs

export type Bold = { b: string; t: string };

export type HomeWords = {
  meta: { title: string; description: string };
  hero: { pill: string; h1: string; h1Accent: string; lead: Bold; start: string; seeGuests: string; noApp: string; listPre: string; listBold: string; listSub: string };
  strip: { label: string; items: Bold[] };
  how: { kicker: string; h2: string; lead: string; steps: { title: string; line: string }[]; tryIt: string };
  invitations: { kicker: string; h2: string; lead: string; values: Bold[]; lines: Record<string, string> };
  words: { kicker: string; h2: string; lead: string; ticks: Bold[] };
  bigDays: { kicker: string; h2: string; lead: string; ticks: Bold[]; label: string; wedding: string; engagement: string; anniversary: string };
  onTheDay: { kicker: string; h2: string; lead: string; ticks: Bold[]; tryH3: string; tryLead: string };
  after: { kicker: string; h2: string; lead: string; ticks: Bold[] };
  bigger: { kicker: string; h2: string; lead: string; soon: string[]; soonPre: string; soonPost: string; photoAlt: string };
  prices: {
    kicker: string; h2: string; lead: string; offerTag: string; offerH: string; offerText: string; start: string; fromH3: string;
    more: string;   // {pack} is the price of the extra pack
    payH: string; paySub: string; payLabel: string; stripePre: string; stripePost: string; payTicks: string[];
  };
  why: { kicker: string; h2: string; leads: string[]; logoAlt: string; logoH3: string; meanings: Bold[] };
  questions: { kicker: string; h2: string };
  final: { h2: string; lead: string; start: string };
};

const en: HomeWords = {
  meta: { title: "in2min2 · Online invitation cards with RSVP and photos", description: META_DESCRIPTION },
  hero: {
    pill: "Free until 31 January 2027",
    h1: "Create. Invite. ", h1Accent: "Celebrate.",
    lead: { b: "Your event online in two minutes.", t: " One link on WhatsApp, Viber or Facebook. Replies, photos and messages all come back to one place." },
    start: "Start free",
    seeGuests: "See what your guests get",
    noApp: "No app to download. Works on any phone.",
    listPre: "Planning an event? ", listBold: "Start your guest list", listSub: "Free. No sign-in needed.",
  },
  strip: {
    label: "What you get",
    items: [
      { b: "Your languages", t: " English, Nepali, Hindi, Punjabi and more" },
      { b: "AI writer", t: " Your first draft in seconds" },
      { b: "On the day", t: " Photos, comments and the TV wheel" },
      { b: "Fair price", t: " Free to start, from £9 to keep longer" },
    ],
  },
  how: {
    kicker: "How it works", h2: "Four simple steps",
    lead: "You don’t need to be good with computers. The builder asks one thing at a time, and most answers are a tap.",
    steps: [
      { title: "Choose your event", line: "Birthday, wedding, mehndi, Pasni, a Diwali or Eid party, Lhosar or a tournament. Each one comes with the right questions." },
      { title: "Answer a few questions", line: "Mostly taps: names, the date and the place. Then pick a look you like." },
      { title: "Let the AI write it", line: "In English, your language or both, warm, fun or formal. You check every word." },
      { title: "Share and celebrate", line: "Send one link. Guests open an envelope with their name on it, reply, and add photos on the day." },
    ],
    tryIt: "Try it now, it’s free",
  },
  invitations: {
    kicker: "The invitations", h2: "Invitations that look made for you",
    lead: "This is what your guests get on their phone: a card they open like an envelope, with the date, the place and a reply button. Pick one you love and try it free. Nothing is sent until you press Publish.",
    values: [
      { b: "Looks designed", t: "Rich colours, borders and lettering, ready in two minutes." },
      { b: "Fun to open", t: "An envelope, a seal and music, then your page." },
      { b: "Easy for everyone", t: "One link on WhatsApp. Guests reply in one tap, and you see every answer." },
    ],
    // The one line under each kind's invitation: what the host gets (owner, 9 Dec 2026). The gallery's order is GALLERY in app/page.tsx.
    lines: {
      wedding: "Every ceremony on one link, in the languages your guests read, for hundreds of people.",
      birthday: "Looks like a party before it starts. Music, cake and everyone’s photos.",
      pasni: "The day plan, the menu and Nepali beside English, on one page.",
      anniversary: "Twenty-five years or fifty: a card worth keeping.",
      christmas: "A warm card that opens like a real envelope.",
      engagement: "Announce it beautifully, then watch the replies come in.",
      "new-year": "Count down together, wherever everyone is.",
      party: "House-warming, graduation, or just because.",
      bratabandha: "A sacred day, shown with the care it deserves.",
      ceremony: "Pujas and naming days, simple to send to every relative.",
      lhosar: "Tamu, Sonam and Gyalpo Lhosar, for the whole community.",
      reunion: "Old friends, one link, a day to remember.",
      corporate: "A smart invitation, and a head count for the venue.",
      mela: "The programme, the stalls and the music in one place.",
      sport: "Teams, fixtures and supporters, with photos on the day.",
      charity: "Show the cause, count the guests, thank your helpers.",
      community: "Meetings and gatherings with a clear count of who is coming.",
      memorial: "Gentle and respectful, and always free.",
    },
  },
  words: {
    kicker: "Your words, your way", h2: "Written for you, in your languages",
    lead: "The AI writes your invitation in seconds. Then you make it yours.",
    ticks: [
      { b: "Two languages on one card,", t: " for example English with Nepali, Hindi or Punjabi underneath, so grandparents and grandchildren can both read it." },
      { b: "Choose the tone:", t: " warm, formal, fun or festive." },
      { b: "Ready to send:", t: " messages for WhatsApp, Facebook and text, with the right link, for each step from the invitation to the thank-you." },
      { b: "You’re in charge.", t: " The AI only suggests. Nothing goes live until you check it and press Publish." },
    ],
  },
  bigDays: {
    kicker: "The big days", h2: "Made for big celebrations",
    lead: "Weddings, receptions, engagements and milestone anniversaries bring hundreds of guests and more than one event. in2min2 keeps it all on one link, and looks the part.",
    ticks: [
      { b: "Every event, one link:", t: " mehndi, sangeet, haldi, the ceremony and the reception, each with its own day, time and place." },
      { b: "Every guest by name:", t: " personal invitations with their name on the envelope, and replies counted in people, with food needs for the caterer." },
      { b: "Both families, both languages:", t: " English with Nepali, Hindi or Punjabi on the same invitation." },
      { b: "On the day:", t: " everyone’s photos on the big screen at the reception, your photographer’s work with their name, and a thank-you page to keep." },
      { b: "Room for everyone:", t: " plans for 300, 400 or 500 guests, more at £3 for each 100, and your page and photos kept for up to 12 months." },
    ],
    label: "A wedding invitation opening, then the whole page, as guests see it",
    wedding: "See wedding pages", engagement: "Engagements", anniversary: "Anniversaries",
  },
  onTheDay: {
    kicker: "On the day", h2: "Everyone joins in",
    lead: "Guests add photos from their own phones. No app, no sign-up.",
    ticks: [
      { b: "The photo wheel:", t: " everyone’s photos turn on a wheel. Tap the heart to love one." },
      { b: "Comments and cheers", t: " float up live, like on a video." },
      { b: "On the big screen:", t: " go to in2min2.com/tv on the venue’s TV or a laptop and type your code. No cables, no app, and a QR code so more guests join in." },
      { b: "Updates:", t: " “Food is served”, “Car park full”: guests see it straight away." },
    ],
    tryH3: "Try it on a TV, right now",
    tryLead: "This is the real thing, with sample pictures. You can run it on any TV or laptop and your own phone.",
  },
  after: {
    kicker: "Afterwards", h2: "A memory to keep",
    lead: "The day after, your page turns into a thank-you page by itself, with your message and everyone’s photos in one gallery. Most events just go quiet the next day; this one doesn’t have to.",
    ticks: [
      { b: "Thank each guest by name,", t: " with your words and everyone’s photos, sent from the Reply dashboard, one tap each." },
      { b: "Save any photo", t: " to your phone, free." },
      { b: "Guests’ messages", t: " stay with the photos, to read again later." },
      { b: "Online until 90 days after the day,", t: " free. Longer plans from February." },
    ],
  },
  bigger: {
    kicker: "Bigger events", h2: "For societies, clubs and organisers",
    lead: "Melas, tournaments, charity days and cultural shows can already have their own page, programme, updates and photo wall.",
    soon: ["Online tickets", "Business stalls", "Sponsors", "Team entries and fixtures"],
    soonPre: "These are coming soon. Running a big event in 2027? Email ", soonPost: " and we’ll help you set it up.",
    photoAlt: "A football tournament with teams, tents and supporters",
  },
  prices: {
    kicker: "Prices", h2: "Prices", lead: "Pay once per event. No subscription.",
    offerTag: "Festive offer", offerH: "Completely free until 31 January 2027",
    offerText: "Every family event, for up to 300 people and 300 photos, online for 90 days after the day. No card needed.",
    start: "Start free", fromH3: "From 1 February 2027",
    more: "Run out on the day? Add 100 people for {pack}, or move up a plan and pay only the difference. Memorials are always free. Community events: a free page, and a small fee only on online ticket sales (coming soon).",
    payH: "Safe, simple payments", paySub: "Paid plans open in February 2027", payLabel: "Ways to pay",
    stripePre: "Secure checkout by ", stripePost: ". Your card details go straight to Stripe: we never see them.",
    payTicks: ["Pay once per event, no subscription", "No card needed to start", "Cancel within 14 days, as UK law allows", "If we let you down, you may get your money back"],
  },
  why: {
    kicker: "Why we made in2min2", h2: "Your special day shouldn’t be hard work",
    leads: [
      "We love a good celebration. But planning one can be expensive and complicated. in2min2 helps you make the invitation, set the mood on the day, and keep the memories, without the cost and without the stress.",
      "We keep it simple, creative and fun, and we add new features all the time.",
    ],
    logoAlt: "The in2min2 logo: two people celebrating as they rise from an open envelope, with a heart on it and a swoosh around them",
    logoH3: "What our logo means",
    meanings: [
      { b: "The envelope:", t: " your invitation, shared with one link." },
      { b: "The two people:", t: " you and your guests, celebrating together." },
      { b: "The swoosh:", t: " quick. Your invitation is ready in about two minutes." },
      { b: "The heart:", t: " made with care, for the people you love." },
    ],
  },
  questions: { kicker: "Questions", h2: "Good to know" },
  final: { h2: "Ready when you are", lead: "Your first invitation takes about two minutes. It’s free.", start: "Start free" },
};


// Nepali (AI first draft, 15 Dec 2026; to be read by a native speaker). House
// rules in lib/i18n/glossary.ts: button and screen names stay English.
const ne: HomeWords = {
  meta: {
    title: "in2min2 · RSVP र फोटोसहितको अनलाइन निमन्त्रणा कार्ड",
    description: "2 मिनेटमै फोनमा सुन्दर निमन्त्रणा बनाउनुहोस्। डिजाइनको सिप चाहिँदैन: थिच्नुहोस्, हेर्नुहोस् र पठाउनुहोस्। जवाफ र फोटो एकै ठाउँमा। निःशुल्क सुरु गर्नुहोस्।",
  },
  hero: {
    pill: "31 जनवरी 2027 सम्म निःशुल्क",
    h1: "बनाउनुहोस्। निम्त्याउनुहोस्। ", h1Accent: "मनाउनुहोस्।",
    lead: { b: "2 मिनेटमै तपाईंको कार्यक्रम अनलाइन।", t: " WhatsApp, Viber वा Facebook मा एउटै लिङ्क। जवाफ, फोटो र सन्देश सबै एकै ठाउँमा आइपुग्छन्।" },
    start: "निःशुल्क सुरु गर्नुहोस्",
    seeGuests: "पाहुनाले के पाउँछन्, हेर्नुहोस्",
    noApp: "कुनै एप डाउनलोड गर्नु पर्दैन। जुनसुकै फोनमा चल्छ।",
    listPre: "कार्यक्रमको तयारी गर्दै हुनुहुन्छ? ", listBold: "पाहुनाको सूची सुरु गर्नुहोस्", listSub: "निःशुल्क। साइन इन गर्नु पर्दैन।",
  },
  strip: {
    label: "तपाईंले के पाउनुहुन्छ",
    items: [
      { b: "तपाईंका भाषाहरू", t: " अंग्रेजी, नेपाली, हिन्दी, पञ्जाबी र अरू पनि" },
      { b: "AI लेखक", t: " केही सेकेन्डमै तपाईंको पहिलो मस्यौदा" },
      { b: "कार्यक्रमको दिन", t: " फोटो, सन्देश र TV फोटो ह्विल" },
      { b: "उचित मूल्य", t: " सुरु गर्न निःशुल्क, लामो समय राख्न £9 देखि" },
    ],
  },
  how: {
    kicker: "यसले कसरी काम गर्छ", h2: "4 सजिला चरण",
    lead: "कम्प्युटरमा सिपालु हुनु पर्दैन। यसले एक पटकमा एउटा मात्र कुरा सोध्छ, र धेरैजसो जवाफ एक पटक थिचेरै दिन सकिन्छ।",
    steps: [
      { title: "आफ्नो कार्यक्रम छान्नुहोस्", line: "जन्मदिन, विवाह, मेहन्दी, पास्नी, दिवाली वा इदको पार्टी, ल्होसार वा खेलकुद प्रतियोगिता। हरेकसँग त्यसैमा मिल्ने प्रश्नहरू आउँछन्।" },
      { title: "केही प्रश्नको जवाफ दिनुहोस्", line: "प्रायः थिच्ने मात्र: नाम, मिति र ठाउँ। त्यसपछि मन परेको डिजाइन छान्नुहोस्।" },
      { title: "AI लाई लेख्न दिनुहोस्", line: "अंग्रेजी, तपाईंको भाषा वा दुवैमा, आत्मीय, रमाइलो वा औपचारिक। हरेक शब्द तपाईं आफैँ जाँच्नुहुन्छ।" },
      { title: "पठाउनुहोस् र मनाउनुहोस्", line: "एउटा लिङ्क पठाउनुहोस्। पाहुनाले आफ्नो नाम लेखिएको खाम खोल्छन्, जवाफ दिन्छन्, र कार्यक्रमको दिन फोटो थप्छन्।" },
    ],
    tryIt: "अहिले नै चलाएर हेर्नुहोस्, निःशुल्क छ",
  },
  invitations: {
    kicker: "निमन्त्रणाहरू", h2: "तपाईंकै लागि बनाइएजस्ता निमन्त्रणा",
    lead: "तपाईंका पाहुनाले फोनमा यही पाउँछन्: खामजस्तै खोलिने कार्ड, जसमा मिति, ठाउँ र जवाफ दिने बटन हुन्छ। मन परेको एउटा छान्नुहोस् र निःशुल्क चलाएर हेर्नुहोस्। तपाईंले Publish नथिचेसम्म केही पनि पठाइँदैन।",
    values: [
      { b: "सुन्दर डिजाइन", t: "आकर्षक रङ, बोर्डर र अक्षर, 2 मिनेटमै तयार।" },
      { b: "खोल्न रमाइलो", t: "खाम, सिल र सङ्गीत, अनि तपाईंको पेज।" },
      { b: "सबैलाई सजिलो", t: "WhatsApp मा एउटै लिङ्क। पाहुनाले एक पटक थिचेरै जवाफ दिन्छन्, र तपाईं हरेक जवाफ देख्नुहुन्छ।" },
    ],
    lines: {
      wedding: "हरेक विधि एउटै लिङ्कमा, पाहुनाले पढ्ने भाषामा, सयौँ जनाका लागि।",
      birthday: "पार्टी सुरु हुनुअघि नै पार्टीजस्तो। सङ्गीत, केक र सबैका फोटो।",
      pasni: "दिनको कार्यतालिका, मेनु र अंग्रेजीसँगै नेपाली, एउटै पेजमा।",
      anniversary: "25 वर्ष होस् वा 50: साँचेर राख्नलायक कार्ड।",
      christmas: "साँच्चैको खामजस्तै खुल्ने आत्मीय कार्ड।",
      engagement: "सुन्दर ढङ्गले खबर दिनुहोस्, अनि जवाफहरू आएको हेर्नुहोस्।",
      "new-year": "सबै जहाँ भए पनि, सँगै काउन्टडाउन गरौँ।",
      party: "गृहप्रवेश, दीक्षान्त, वा त्यसै रमाइलोका लागि।",
      bratabandha: "पवित्र दिन, यसको गरिमाअनुसारको सम्मानका साथ।",
      ceremony: "पूजा र न्वारन, हरेक नातेदारलाई पठाउन सजिलो।",
      lhosar: "तमु, सोनम र ग्याल्पो ल्होसार, सिङ्गो समुदायका लागि।",
      reunion: "पुराना साथी, एउटै लिङ्क, सम्झनलायक दिन।",
      corporate: "स्तरीय निमन्त्रणा, र कार्यक्रम स्थलका लागि सहभागीको स्पष्ट सङ्ख्या।",
      mela: "कार्यतालिका, स्टल र सङ्गीत एकै ठाउँमा।",
      sport: "टिम, खेल तालिका र समर्थक, खेलको दिनका फोटोसहित।",
      charity: "उद्देश्य देखाउनुहोस्, पाहुना गन्नुहोस्, सहयोगीलाई धन्यवाद दिनुहोस्।",
      community: "बैठक र भेटघाट, को-को आउँदैछन् भन्ने स्पष्ट सङ्ख्यासहित।",
      memorial: "शान्त र सम्मानजनक, र सधैँ निःशुल्क।",
    },
  },
  words: {
    kicker: "तपाईंका शब्द, तपाईंकै तरिका", h2: "तपाईंका लागि, तपाईंकै भाषामा लेखिएको",
    lead: "AI ले केही सेकेन्डमै तपाईंको निमन्त्रणा लेख्छ। त्यसपछि तपाईं त्यसलाई आफ्नै बनाउनुहुन्छ।",
    ticks: [
      { b: "एउटै कार्डमा दुई भाषा,", t: " जस्तै अंग्रेजीको तल नेपाली, हिन्दी वा पञ्जाबी, ताकि हजुरबा-हजुरआमा र नाति-नातिना दुवैले पढ्न सकून्।" },
      { b: "शैली छान्नुहोस्:", t: " आत्मीय, औपचारिक, रमाइलो वा उत्सवमय।" },
      { b: "पठाउन तयार:", t: " निमन्त्रणादेखि धन्यवादसम्म हरेक चरणका लागि सही लिङ्कसहित WhatsApp, Facebook र SMS का सन्देश।" },
      { b: "निर्णय तपाईंकै हातमा।", t: " AI ले सुझाव मात्र दिन्छ। तपाईंले जाँचेर Publish नथिचेसम्म केही पनि अनलाइन जाँदैन।" },
    ],
  },
  bigDays: {
    kicker: "ठूला दिनहरू", h2: "ठूला उत्सवका लागि बनाइएको",
    lead: "विवाह, रिसेप्सन, इन्गेजमेन्ट र विशेष वार्षिकोत्सवमा सयौँ पाहुना र एकभन्दा बढी कार्यक्रम हुन्छन्। in2min2 ले सबै एउटै लिङ्कमा राख्छ, र देख्दा पनि सुहाउँदो हुन्छ।",
    ticks: [
      { b: "हरेक कार्यक्रम, एउटै लिङ्क:", t: " मेहन्दी, सङ्गीत, हल्दी, विवाह विधि र रिसेप्सन, हरेकको आफ्नै दिन, समय र ठाउँ।" },
      { b: "हरेक पाहुना नामसहित:", t: " खाममा नाम लेखिएका व्यक्तिगत निमन्त्रणा, मानिसको सङ्ख्यामा गनिएका जवाफ, र क्याटररका लागि खानासम्बन्धी आवश्यकता।" },
      { b: "दुवै परिवार, दुवै भाषा:", t: " एउटै निमन्त्रणामा अंग्रेजीसँगै नेपाली, हिन्दी वा पञ्जाबी।" },
      { b: "कार्यक्रमको दिन:", t: " रिसेप्सनको ठूलो स्क्रिनमा सबैका फोटो, फोटोग्राफरका फोटो उहाँकै नामसहित, र सम्झनामा राख्न धन्यवाद पेज।" },
      { b: "सबैका लागि ठाउँ:", t: " 300, 400 वा 500 पाहुनाका प्लान, थप हरेक 100 जनाका लागि £3, र तपाईंको पेज र फोटो 12 महिनासम्म सुरक्षित रहन्छन्।" },
    ],
    label: "विवाहको निमन्त्रणा खुल्दै, त्यसपछि पूरा पेज, पाहुनाले देखेजस्तै",
    wedding: "विवाहका पेजहरू हेर्नुहोस्", engagement: "इन्गेजमेन्ट", anniversary: "वार्षिकोत्सव",
  },
  onTheDay: {
    kicker: "कार्यक्रमको दिन", h2: "सबै जना सहभागी हुन्छन्",
    lead: "पाहुनाले आफ्नै फोनबाट फोटो थप्छन्। न एप, न साइन अप।",
    ticks: [
      { b: "फोटो ह्विल:", t: " सबैका फोटो एउटै घेरामा घुम्छन्। मन परेको फोटोमा मुटुको चिह्न थिच्नुहोस्।" },
      { b: "सन्देश र शुभकामना", t: " भिडियोमा जस्तै लाइभ माथितिर बग्दै देखिन्छन्।" },
      { b: "ठूलो स्क्रिनमा:", t: " कार्यक्रम स्थलको TV वा ल्यापटपमा in2min2.com/tv खोलेर आफ्नो कोड टाइप गर्नुहोस्। न तार, न एप, र थप पाहुना जोडिन एउटा QR कोड।" },
      { b: "सूचनाहरू:", t: " “खाना तयार भयो”, “कार पार्क भरियो”: पाहुनाले तुरुन्तै देख्छन्।" },
    ],
    tryH3: "अहिले नै TV मा चलाएर हेर्नुहोस्",
    tryLead: "यो साँच्चैकै हो, नमुना तस्बिरहरूसहित। तपाईं यसलाई जुनसुकै TV वा ल्यापटप र आफ्नै फोनमा चलाउन सक्नुहुन्छ।",
  },
  after: {
    kicker: "त्यसपछि", h2: "सम्झनामा राख्ने कुरा",
    lead: "कार्यक्रमको भोलिपल्ट तपाईंको पेज आफैँ धन्यवाद पेजमा बदलिन्छ, जसमा तपाईंको सन्देश र सबैका फोटो एउटै ग्यालरीमा हुन्छन्। धेरैजसो कार्यक्रम भोलिपल्टै चुपचाप सकिन्छन्; यो त्यसरी सकिनु पर्दैन।",
    ticks: [
      { b: "हरेक पाहुनालाई नामसहित धन्यवाद,", t: " तपाईंका शब्द र सबैका फोटोसहित, Reply dashboard बाट, एक-एक पटक थिचेर पठाइन्छ।" },
      { b: "जुनसुकै फोटो आफ्नै फोनमा", t: " निःशुल्क सेभ गर्नुहोस्।" },
      { b: "पाहुनाका सन्देश", t: " फोटोसँगै रहन्छन्, पछि फेरि पढ्न।" },
      { b: "कार्यक्रमको 90 दिनपछिसम्म अनलाइन,", t: " निःशुल्क। फेब्रुअरीदेखि लामो समयका प्लानहरू।" },
    ],
  },
  bigger: {
    kicker: "ठूला कार्यक्रम", h2: "समाज, क्लब र आयोजकहरूका लागि",
    lead: "मेला, खेलकुद प्रतियोगिता, परोपकार कार्यक्रम र सांस्कृतिक कार्यक्रमको अहिले नै आफ्नै पेज, कार्यतालिका, सूचना र फोटो वाल हुन सक्छ।",
    soon: ["अनलाइन टिकट", "व्यापारिक स्टल", "प्रायोजक", "टिम दर्ता र खेल तालिका"],
    soonPre: "यी छिट्टै आउँदैछन्। 2027 मा ठूलो कार्यक्रम गर्दै हुनुहुन्छ? ", soonPost: " मा इमेल गर्नुहोस्, सेटअप गर्न हामी सहयोग गर्छौँ।",
    photoAlt: "टिम, टेन्ट र समर्थकहरूसहितको फुटबल प्रतियोगिता",
  },
  prices: {
    kicker: "मूल्य", h2: "मूल्य", lead: "हरेक कार्यक्रमका लागि एक पटक तिर्नुहोस्। कुनै मासिक वा नियमित सब्सक्रिप्सन छैन।",
    offerTag: "चाडपर्वको अफर", offerH: "31 जनवरी 2027 सम्म पूरै निःशुल्क",
    offerText: "हरेक पारिवारिक कार्यक्रम, 300 जनासम्म र 300 फोटोसम्म, कार्यक्रमको 90 दिनपछिसम्म अनलाइन। कार्ड चाहिँदैन।",
    start: "निःशुल्क सुरु गर्नुहोस्", fromH3: "1 फेब्रुअरी 2027 देखि",
    more: "कार्यक्रमकै दिन ठाउँ पुगेन? {pack} मा 100 जना थप्नुहोस्, वा माथिल्लो प्लानमा जानुहोस् र फरक रकम मात्र तिर्नुहोस्। श्रद्धाञ्जली कार्यक्रम सधैँ निःशुल्क छन्। सामुदायिक कार्यक्रम: निःशुल्क पेज, र अनलाइन टिकट बिक्रीमा मात्र सानो शुल्क (छिट्टै आउँदैछ)।",
    payH: "सुरक्षित, सजिलो भुक्तानी", paySub: "सशुल्क प्लानहरू फेब्रुअरी 2027 मा खुल्छन्", payLabel: "भुक्तानीका तरिका",
    stripePre: "", stripePost: " मार्फत सुरक्षित भुक्तानी। तपाईंको कार्डको विवरण सिधै Stripe मा जान्छ: हामी कहिल्यै देख्दैनौँ।",
    payTicks: ["हरेक कार्यक्रमका लागि एक पटक तिर्नुहोस्, कुनै सब्सक्रिप्सन छैन", "सुरु गर्न कार्ड चाहिँदैन", "बेलायती कानुनअनुसार 14 दिनभित्र रद्द गर्न सकिन्छ", "हामीबाट कमी भयो भने, तपाईंले पैसा फिर्ता पाउन सक्नुहुन्छ"],
  },
  why: {
    kicker: "हामीले in2min2 किन बनायौँ", h2: "तपाईंको विशेष दिन झन्झटिलो हुनु हुँदैन",
    leads: [
      "हामीलाई राम्रो उत्सव मन पर्छ। तर त्यसको तयारी महँगो र जटिल हुन सक्छ। in2min2 ले तपाईंलाई निमन्त्रणा बनाउन, कार्यक्रमको दिन रमाइलो माहोल बनाउन, र सम्झनाहरू साँच्न सहयोग गर्छ, धेरै खर्च र तनावबिना।",
      "हामी यसलाई सरल, सिर्जनात्मक र रमाइलो राख्छौँ, र नयाँ सुविधाहरू थपिरहन्छौँ।",
    ],
    logoAlt: "in2min2 को लोगो: खुला खामबाट उत्सव मनाउँदै निस्किएका दुई जना, खाममा मुटु र वरिपरि एउटा घुमाउरो रेखा",
    logoH3: "हाम्रो लोगोको अर्थ",
    meanings: [
      { b: "खाम:", t: " तपाईंको निमन्त्रणा, एउटै लिङ्कमा पठाइएको।" },
      { b: "दुई जना:", t: " तपाईं र तपाईंका पाहुना, सँगै उत्सव मनाउँदै।" },
      { b: "घुमाउरो रेखा:", t: " छिटो। तपाईंको निमन्त्रणा करिब 2 मिनेटमै तयार।" },
      { b: "मुटु:", t: " तपाईंले माया गर्ने मानिसहरूका लागि, मायाले बनाइएको।" },
    ],
  },
  questions: { kicker: "प्रश्नहरू", h2: "जान्न उपयोगी कुरा" },
  final: { h2: "तपाईं तयार हुँदा, हामी तयार छौँ", lead: "तपाईंको पहिलो निमन्त्रणा बनाउन करिब 2 मिनेट लाग्छ। निःशुल्क छ।", start: "निःशुल्क सुरु गर्नुहोस्" },
};

const SETS: Partial<Record<Lang, HomeWords>> = { en, ne, hi: HI };

export const homeWords = (lang: Lang): HomeWords => SETS[lang] ?? en;
