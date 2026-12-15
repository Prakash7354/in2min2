// The picture that goes beside an instruction (owner: many readers have English
// as a second language). The builder's own icons, so a step about **Look** or
// **Share** shows what that button shows. The button named in bold decides
// first, then the other words. Nepali words sit beside the English ones (15 Dec 2026)
// for the translated help (lib/i18n/ne).

import type { IconName } from "@/components/icons";

const RULES: [RegExp, IconName][] = [
  [/sign in|sign-in|account|use another email|साइन इन|खाता/, "user"],
  [/\bcode\b.*email|6-digit|spam|inbox|email address|इमेल|कोड/, "envelope"],
  [/generate|\bai\b|write with/, "sparkle"],
  [/invitation words/, "pen"],
  [/delete|remove|take off|uninstall|मेट|हटाउ/, "trash"],
  [/qr|scan|स्क्यान/, "qr"],
  [/\btv\b|big screen|full screen|slideshow|wheel|टिभी|ठूलो स्क्रिन|पाङ्ग्रा/, "tv"],
  [/print|छाप/, "printer"],
  [/whatsapp|viber|messenger|send|message|पठाउ|सन्देश/, "message"],
  [/share|\bone link\b/, "share"],
  [/copy|कपी/, "copy"],
  [/publish|update my page|\bgo live\b|\blink\b|प्रकाशित|लिङ्क/, "link"],
  [/envelope|खाम/, "envelope"],
  [/music|tune|song|संगीत|सङ्गीत|धुन/, "music"],
  [/photo|picture|gallery|फोटो|तस्बिर/, "images"],
  [/private|password|safe|secure|निजी|सुरक्षित/, "lock"],
  [/language|nepali|english|google|भाषा|नेपाली|अंग्रेजी/, "globe"],
  [/repl|who is coming|guest list|who.s invited|who it.s for|parents|people|guests?\b|famil|पाहुना|जवाफ|परिवार|आमाबुबा/, "people"],
  [/food|menu|meal|dish|caterer|kitchen|\bcake\b|खाना|परिकार|मेनु|क्याटरर|एलर्जी/, "bowlfood"],
  [/colour|looks?\b|design|style|border|theme|रङ|डिजाइन|किनारा/, "palette"],
  [/preview|\bsee\b|check|read/, "eye"],
  [/programme|running order|\bplan\b|list|order/, "list"],
  [/when and where|date|calendar|reply by|day before|मिति|क्यालेन्डर/, "calendar"],
  [/where|address|venue|postcode|map|directions|ठेगाना|स्थल|नक्सा|बाटो/, "pin"],
  [/time|clock|minutes|early|समय|मिनेट/, "clock"],
  [/words|write|type\b|box|edit/, "pen"],
  [/announce|update/, "megaphone"],
  [/bell|remind/, "bell"],
  [/setting|switch|choose|option/, "switches"],
  [/price|pay|free|plan|£/, "coins"],
  [/thank|bless|love|heart/, "heart"],
  [/save|done|tick|सेभ|टिक/, "check"],
  [/phone|home screen|install|add to|फोन|इन्स्टल/, "phone"],
  [/open|tap|click|press|खोल्नुहोस्|थिच्नुहोस्|क्लिक/, "next"],
];

export function iconFor(text: string, fallback: IconName = "check"): IconName {
  const find = (s: string) => RULES.find(([re]) => re.test(s))?.[1];
  const bold = /\*\*([^*]+)\*\*/.exec(text)?.[1];
  const plain = text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*/g, "").toLowerCase();
  return (bold && find(bold.toLowerCase())) || find(plain) || fallback;
}
