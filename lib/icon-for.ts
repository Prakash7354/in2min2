// The picture that goes beside an instruction (owner: many readers have English
// as a second language). The builder's own icons, so a step about **Look** or
// **Share** shows what that button shows. The button named in bold decides
// first, then the other words.

import type { IconName } from "@/components/icons";

const RULES: [RegExp, IconName][] = [
  [/sign in|sign-in|account|use another email/, "user"],
  [/\bcode\b.*email|6-digit|spam|inbox|email address/, "envelope"],
  [/generate|\bai\b|write with/, "sparkle"],
  [/invitation words/, "pen"],
  [/delete|remove|take off|uninstall/, "trash"],
  [/qr|scan/, "qr"],
  [/\btv\b|big screen|full screen|slideshow|wheel/, "tv"],
  [/print/, "printer"],
  [/whatsapp|viber|messenger|send|message/, "message"],
  [/share|\bone link\b/, "share"],
  [/copy/, "copy"],
  [/publish|update my page|\bgo live\b|\blink\b/, "link"],
  [/envelope/, "envelope"],
  [/music|tune|song/, "music"],
  [/photo|picture|gallery/, "images"],
  [/private|password|safe|secure/, "lock"],
  [/language|nepali|english|google/, "globe"],
  [/repl|who is coming|guest list|who.s invited|who it.s for|parents|people|guests?\b|famil/, "people"],
  [/food|menu|meal|dish|caterer|kitchen|\bcake\b/, "bowlfood"],
  [/colour|looks?\b|design|style|border|theme/, "palette"],
  [/preview|\bsee\b|check|read/, "eye"],
  [/programme|running order|\bplan\b|list|order/, "list"],
  [/when and where|date|calendar|reply by|day before/, "calendar"],
  [/where|address|venue|postcode|map|directions/, "pin"],
  [/time|clock|minutes|early/, "clock"],
  [/words|write|type\b|box|edit/, "pen"],
  [/announce|update/, "megaphone"],
  [/bell|remind/, "bell"],
  [/setting|switch|choose|option/, "switches"],
  [/price|pay|free|plan|£/, "coins"],
  [/thank|bless|love|heart/, "heart"],
  [/save|done|tick/, "check"],
  [/phone|home screen|install|add to/, "phone"],
  [/open|tap|click|press/, "next"],
];

export function iconFor(text: string, fallback: IconName = "check"): IconName {
  const find = (s: string) => RULES.find(([re]) => re.test(s))?.[1];
  const bold = /\*\*([^*]+)\*\*/.exec(text)?.[1];
  const plain = text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*/g, "").toLowerCase();
  return (bold && find(bold.toLowerCase())) || find(plain) || fallback;
}
