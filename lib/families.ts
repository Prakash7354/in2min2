// The kinds of event in four families: the home page's invitation tabs
// (components/site/gallery.tsx) and the phone menu (components/site/header.tsx)
// group them the same way. Every kind is in exactly one.

export const FAMILIES: { id: string; name: string; kinds: string[] }[] = [
  { id: "love", name: "Weddings & love", kinds: ["wedding", "engagement", "anniversary"] },
  { id: "party", name: "Birthdays & parties", kinds: ["birthday", "party", "new-year", "reunion"] },
  { id: "culture", name: "Family & cultural", kinds: ["pasni", "bratabandha", "ceremony", "lhosar", "mela"] },
  { id: "community", name: "Seasons & community", kinds: ["christmas", "community", "charity", "corporate", "sport", "memorial"] },
];
