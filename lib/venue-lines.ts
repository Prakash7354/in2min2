// The venue as up to three short lines for the host's dashboard (9 Dec 2026):
// the place, then the town or city, then the country. Made from the venue name
// and the one address box the host already fills in, so nothing is stored
// twice. The postcode is left out of what is shown (the map link still uses the
// whole address, so directions stay exact). With only a street, the street shows.

// A part that is only a postcode (UK, US ZIP, or 4 to 6 digits) goes; a postcode
// at the end of a part ("Aldershot GU11 1NX") is cut off.
const UK_POSTCODE = /\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/i;
const ONLY_CODE = /^(?:[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}|\d{5}(?:-\d{4})?|\d{4,6})$/i;
const TRAILING_CODE = /\s+\d{5,6}(?:-\d{4})?$/;

export function venueLines(venueName: string, venueAddress: string): string[] {
  const parts = venueAddress
    .split(/[\n,]+/)
    .map((p) => p.replace(UK_POSTCODE, "").replace(TRAILING_CODE, "").replace(/\s{2,}/g, " ").trim())
    .filter((p) => p && !ONLY_CODE.test(p))
    .filter((p, i, all) => i === all.length - 1 || !/^[A-Z]{2}$/.test(p));   // a US state ("IL") before the country goes
  const name = venueName.trim();
  // With three or more parts the street is dropped: the town and country are what planning a journey needs.
  const rest = parts.length >= 3 ? parts.slice(-2) : parts;
  return [...(name ? [name] : []), ...rest].slice(0, 3);
}
