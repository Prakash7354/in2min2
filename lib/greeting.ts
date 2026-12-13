// Who a message to one guest opens with. A first name is warmest ("Dear Asha,"),
// but not where it would read wrong: "Mrs Maya Gurung" must never become
// "Dear Mrs," and "Maya & family" is all of them (13 Dec 2026).
const TITLES = new Set(["mr", "mrs", "ms", "miss", "mx", "dr", "prof", "rev", "fr", "sr", "sir", "dame", "lady", "lord",
  "capt", "captain", "major", "col", "shri", "shree", "smt", "srimati", "uncle", "aunt", "aunty", "auntie", "grandma",
  "grandpa", "nana", "nani", "the", "cllr", "councillor", "mayor"]);

export function greetingName(full: string): string {
  const name = full.trim().replace(/\s+/g, " ");
  const first = name.split(" ")[0];
  const together = /&|\+|\band\b/i.test(name);
  return together || TITLES.has(first.toLowerCase().replace(/\.$/, "")) ? name : first;
}
