// The help library's search (components/site/help-search.tsx). People type a
// whole question, often in their second language, so small words such as
// "how do I" are ignored, word endings are trimmed, the article's own text is
// searched too, and the best match comes first. No imports: plain sums.

export type HelpText = { title: string; also: string; summary: string; body: string };

// Words that say nothing about the subject.
const SMALL = new Set(("a an and am are as at be been but by can cant could did didnt do does doesnt dont for from get gets got had has have how i if im in into is isnt it its " +
  "me my need needs not of on or our please should so some someone tell that the their them then there these they this those to up us " +
  "want wants was we what when where which who why will with without wont would you your").split(" "));

// Other words people use for ours.
const ALSO: Record<string, string> = { pic: "photo", pics: "photo", mobile: "phone", invite: "invitation", invites: "invitation", rsvp: "reply", money: "pay", erase: "delete" };

export function words(text: string): string[] {
  return text.toLowerCase().replace(/['’]/g, "").replace(/ङ्(?=[कखगघ])/g, "ं").split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);
}

// "replies", "reply" and "replied" all start "repl"; "sharing" and "share", "shar".
function stem(w: string): string {
  let s = w;
  if (s.length >= 7 && s.endsWith("ing")) s = s.slice(0, -3);
  else if (s.length >= 5 && /(ies|ied)$/.test(s)) s = s.slice(0, -3);
  else if (s.length >= 4 && s.endsWith("s") && !s.endsWith("ss")) s = s.slice(0, -1);
  if (s.length >= 5 && /[ey]$/.test(s)) s = s.slice(0, -1);
  return s;
}

// The words worth looking for. All small words? Then look for those.
export function queryTerms(query: string): string[] {
  const all = words(query);
  const real = all.filter((w) => !SMALL.has(w));
  return [...new Set((real.length ? real : all).map((w) => stem(ALSO[w] ?? w)))];
}

// Two letters ("tv", "qr", "ai") must be the whole word; longer ones may start it.
const has = (list: string[], term: string) => list.some((w) => (term.length <= 2 ? w === term || w === `${term}s` : w.startsWith(term)));

// The articles that answer the question, best first. Those with every word;
// if there are none, those with the most (at least half of them).
export function searchHelp<T extends HelpText>(entries: T[], query: string): T[] {
  const terms = queryTerms(query);
  if (!terms.length) return [];
  const scored = entries.map((entry) => {
    const places: [string[], number][] = [[words(entry.title), 10], [words(entry.also), 6], [words(entry.summary), 4], [words(entry.body), 1]];
    let found = 0, score = 0;
    for (const term of terms) {
      const points = places.reduce((sum, [list, weight]) => sum + (has(list, term) ? weight : 0), 0);
      if (points) found += 1;
      score += points;
    }
    return { entry, found, score };
  });
  const most = Math.max(0, ...scored.map((x) => x.found));
  if (!most || most < Math.ceil(terms.length / 2)) return [];
  return scored.filter((x) => x.found === most).sort((a, b) => b.score - a.score).map((x) => x.entry);
}
