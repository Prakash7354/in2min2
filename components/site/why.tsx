// "Why not just a WhatsApp message?" (owner, 23 Nov 2026). Most invitations in
// the community go by WhatsApp, Viber or text, so this says what in2min2 adds,
// feature by feature: culture, language, a personal touch, a page worthy of
// the day, replies counted, privacy, everyone together on the day, a fair
// price. Only what's built. On the home page and the event pages (not the
// memorial page, which keeps its own gentle words).

import { Icon, type IconName } from "@/components/icons";
import { SeeBeforeSend } from "@/components/site/see-before-send";
import { ShareStrip } from "@/components/site/share-strip";
import { pagePreview } from "@/lib/link-preview";
import { designSample } from "@/lib/site-samples";
import type { Lang } from "@/lib/i18n/locales";

const WHY: [IconName, string, string][] = [
  ["people", "Made for every culture", "Weddings with mehndi and sangeet, Pasni, naming ceremonies, Lhosar and regimental days come with the right questions, day plans, dishes and designs. Diwali, Eid or Lunar New Year? Name your party your way."],
  ["globe", "In your languages", "The AI writer drafts your words in English and Nepali, with Hindi, Punjabi, Gujarati, Bengali, Tamil and more in beta, so grandparents and grandchildren read the same invitation."],
  ["envelope", "Personal to every guest", "Each guest can have their own link, with their name on the envelope. They open it with a tap, like a real card, with music."],
  ["sparkle", "Looks as special as your day", "A beautiful invitation and a full event page, not just a line of text lost in a chat. Guests remember it."],
  ["check", "Every reply in one place", "Every card asks guests to reply by a date. Who’s coming, how many people, food needs and places left, numbered in one list. No counting messages in a group."],
  ["shield", "Private and safe", "Guests don’t share their phone numbers with each other. Only you see replies and food needs, kept in the UK and Europe under UK data protection law."],
  ["images", "Together on the day", "Everyone’s photos on one wall and on the big screen, comments and cheers, and a thank-you page to keep."],
  ["tag", "A fair, simple price", "Free to start. Need more people, photos or time? One price for the whole event, from £9. No adverts."],
];

// Nepali, in the same order as WHY (AI first draft, 15 Dec 2026).
const WHY_NE: [string, string][] = [
  ["हरेक संस्कृतिका लागि बनाइएको", "मेहन्दी र सङ्गीतसहितका विवाह, पास्नी, न्वारन, ल्होसार र रेजिमेन्टल दिनका लागि मिल्दा प्रश्न, दिनको कार्यतालिका, परिकार र डिजाइन छन्। दिवाली, इद वा चिनियाँ नयाँ वर्ष? आफ्नो पार्टीलाई आफ्नै तरिकाले नाम दिनुहोस्।"],
  ["तपाईंकै भाषामा", "AI लेखकले तपाईंका शब्द अंग्रेजी र नेपालीमा तयार पार्छ, र हिन्दी, पञ्जाबी, गुजराती, बंगाली, तमिल र अरू परीक्षण चरणमा (beta) छन्, ताकि हजुरबा-हजुरआमा र नाति-नातिनाले एउटै निमन्त्रणा पढ्न सकून्।"],
  ["हरेक पाहुनाका लागि व्यक्तिगत", "हरेक पाहुनाको आफ्नै लिङ्क हुन सक्छ, खाममा उहाँकै नामसहित। साँच्चैको कार्डजस्तै, सङ्गीतसहित, एक पटक थिचेर खोल्नुहुन्छ।"],
  ["तपाईंको दिनजस्तै विशेष", "च्याटमा हराउने एक लाइनको सन्देश होइन, सुन्दर निमन्त्रणा र कार्यक्रमको पूरा पेज। पाहुनाले सम्झिराख्छन्।"],
  ["हरेक जवाफ एकै ठाउँमा", "हरेक कार्डले पाहुनालाई एउटा मितिभित्र जवाफ दिन भन्छ। को आउँदै हुनुहुन्छ, कति जना, खानासम्बन्धी आवश्यकता र बाँकी ठाउँ, एउटै सूचीमा नम्बर लगाएर। समूहमा सन्देश गन्नु पर्दैन।"],
  ["निजी र सुरक्षित", "पाहुनाले एकअर्कालाई आफ्नो फोन नम्बर देखाउनु पर्दैन। जवाफ र खानासम्बन्धी आवश्यकता तपाईंले मात्र देख्नुहुन्छ, बेलायती डेटा सुरक्षा कानुनअन्तर्गत बेलायत र युरोपमा राखिन्छ।"],
  ["कार्यक्रमको दिन सँगै", "सबैका फोटो एउटै वालमा र ठूलो स्क्रिनमा, सन्देश र शुभकामना, र सम्झनामा राख्न धन्यवाद पेज।"],
  ["उचित, सजिलो मूल्य", "सुरु गर्न निःशुल्क। थप मानिस, फोटो वा समय चाहियो? पूरा कार्यक्रमका लागि एउटै मूल्य, £9 देखि। कुनै विज्ञापन छैन।"],
];

const TOP = {
  en: { kicker: "Why in2min2", h2: "Why not just a WhatsApp message?", lead: "Keep using the apps you love. Send your in2min2 link on WhatsApp, Viber, Messenger or Facebook, by text or email, or print its QR code on a card. Then in2min2 does what a chat can’t:", seeH: "See it before you send", seeP: "Check how your message looks and open the envelope, just as your guests will." },
  ne: { kicker: "किन in2min2", h2: "WhatsApp सन्देश मात्र किन नपठाउने?", lead: "आफूलाई मन पर्ने एपहरू चलाइराख्नुहोस्। आफ्नो in2min2 लिङ्क WhatsApp, Viber, Messenger वा Facebook मा, SMS वा इमेलबाट पठाउनुहोस्, वा यसको QR कोड कार्डमा छाप्नुहोस्। त्यसपछि in2min2 ले च्याटले गर्न नसक्ने काम गर्छ:", seeH: "पठाउनुअघि हेर्नुहोस्", seeP: "तपाईंको सन्देश कस्तो देखिन्छ जाँच्नुहोस् र खाम खोलेर हेर्नुहोस्, ठ्याक्कै पाहुनाले देखेजस्तै।" },
};

// The sample behind "See it before you send". Its dates are fixed, to match the
// saved message picture.
const SAMPLE = { ...designSample("birthday-peonies")!, date: "2027-01-09", rsvpBy: "2026-12-26" };
const MESSAGE = pagePreview(SAMPLE, "page", SAMPLE.title, undefined, "2026-12-13");

export function WhySection({ tint = false, lang = "en" }: { tint?: boolean; lang?: Lang }) {
  const w = lang === "ne" ? TOP.ne : TOP.en;
  return (
    <section id="why" className={`s-section${tint ? " s-tint" : ""}`}>
      <div className="s-wrap">
        <p className="s-kicker">{w.kicker}</p>
        <h2 className="s-h2">{w.h2}</h2>
        <p className="s-lead">{w.lead}</p>
        <ShareStrip lang={lang} />
        <div className="s-see">
          <div className="s-seewords">
            <span aria-hidden="true"><Icon name="eye" className="" /></span>
            <h3>{w.seeH}</h3>
            <p>{w.seeP}</p>
          </div>
          <SeeBeforeSend data={SAMPLE} title={MESSAGE.title} line={MESSAGE.description} now={Date.parse("2026-12-13")} lang={lang} />
        </div>
        <ul className="s-whygrid">
          {WHY.map(([icon, title, line], i) => (
            <li key={title}><span aria-hidden="true"><Icon name={icon} className="" /></span><b>{lang === "ne" ? WHY_NE[i]![0] : title}</b><span>{lang === "ne" ? WHY_NE[i]![1] : line}</span></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
