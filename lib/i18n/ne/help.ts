// The help library in Nepali (in2min2.com/ne/help). First drafts by AI,
// 15 Dec 2026, waiting for a native reader (SITE_LANGS `checked`). The
// English it was made from is recorded in help.sources.json.

import type { HelpPack } from "@/lib/i18n/help";
import { PART_1 } from "./help-1";
import { PART_2 } from "./help-2";
import { PART_3 } from "./help-3";
import { PART_4 } from "./help-4";

export const HELP_NE: HelpPack = {
  groups: {
    start: { title: "सुरुवात", line: "2 मिनेटमै तपाईंको पहिलो निमन्त्रणा" },
    words: { title: "शब्द र AI", line: "लेख्नुहोस्, बदल्नुहोस्, आफ्नै भाषामा" },
    look: { title: "डिजाइन, खाम र सङ्गीत", line: "आफ्नैजस्तो बनाउनुहोस्" },
    day: { title: "कार्यक्रमको दिन र विवरण", line: "कहिले, कहाँ र के हुन्छ" },
    share: { title: "सेयर गर्ने", line: "प्रकाशित गर्ने, पठाउने र निजी राख्ने" },
    guests: { title: "जवाफ र पाहुना", line: "को-को आउँदै हुनुहुन्छ, र उहाँहरूलाई के चाहिन्छ" },
    photos: { title: "कार्यक्रमको दिन र त्यसपछिका फोटो", line: "पाहुनाका फोटो, टिभी र फोटो सुरक्षित राख्ने तरिका" },
    app: { title: "एपको रूपमा in2min2", line: "होम स्क्रिनमा, फोन र कम्प्युटरमा" },
    plans: { title: "प्लान, भुक्तानी र तपाईंको पेज", line: "के निःशुल्क छ, कति समय अनलाइन रहन्छ, र पेज कसरी बन्द गर्ने" },
    privacy: { title: "गोपनीयता र सम्पर्क", line: "तपाईंको जानकारी, र हामीसँग कसरी सम्पर्क गर्ने" },
  },
  articles: { ...PART_1, ...PART_2, ...PART_3, ...PART_4 },
};
