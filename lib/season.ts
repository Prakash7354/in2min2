// The website's seasonal dressing (owner, 13 Dec 2026): Christmas from
// 1 to 26 December, New Year from 27 December to 5 January, then nothing.
// By the visitor's own date, and it comes back each year.

export type Season = "christmas" | "new-year" | null;

export function seasonOn(time: number): Season {
  const d = new Date(time);
  const month = d.getMonth(), day = d.getDate();
  if (month === 11) return day <= 26 ? "christmas" : "new-year";
  if (month === 0 && day <= 5) return "new-year";
  return null;
}
