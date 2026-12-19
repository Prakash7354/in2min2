// The common titles a host can put before a guest's name, so the envelope reads
// formally (owner, 19 Dec 2026). The title is part of the name itself, so the
// envelope, the message, the reply and the lists all show it with nothing extra
// to keep in step.

export const TITLES = ["Mr", "Mrs", "Ms", "Miss", "Dr", "Mr & Mrs"] as const;
export type Title = (typeof TITLES)[number];

const LEADS = /^(mr\.?\s*(?:&|and)\s*mrs|mrs|mr|ms|miss|dr)\b\.?\s*/i;

// "Mrs Maya Rai" → the title and the rest. A name with no title comes back whole.
export function splitTitle(name: string): { title: Title | ""; rest: string } {
  const m = LEADS.exec(name.trim());
  if (!m) return { title: "", rest: name };
  const said = m[1].toLowerCase().replace(/\./g, "");
  const title = /&|and/.test(said) ? "Mr & Mrs" : TITLES.find((t) => t.toLowerCase() === said) ?? "";
  return { title, rest: name.trim().slice(m[0].length) };
}

// Never twice: a title typed in the box wins over the chip.
export function withTitle(title: Title | "", name: string): string {
  const rest = name.trim();
  return !rest || !title || splitTitle(rest).title ? rest : `${title} ${rest}`;
}

// The same person twice? "Maya Rai" and "Mrs Maya Rai" are; "Mr Rai" and "Mrs Rai" aren't.
export function sameGuest(a: string, b: string): boolean {
  const [x, y] = [a, b].map((n) => { const s = splitTitle(n); return { title: s.title, rest: s.rest.trim().replace(/\s+/g, " ").toLowerCase() }; });
  return x.rest === y.rest && (!x.title || !y.title || x.title === y.title);
}
