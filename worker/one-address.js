// One address for every page (owner, 11 Dec 2026): http:// and www. forward
// permanently to https://in2min2.com, so search engines don't see copies. The
// path and the rest of the link are kept. The workers.dev preview and localhost
// are left alone. Returns the address to go to, or null.
export function oneAddress(address, visitor) {
  const url = new URL(address);
  const www = url.hostname === "www.in2min2.com";
  // "cf-visitor" is how Cloudflare says whether the person used http or https.
  const plain = url.hostname === "in2min2.com" && /"scheme"\s*:\s*"http"/.test(visitor ?? "");
  if (!www && !plain) return null;
  url.protocol = "https:";
  url.hostname = "in2min2.com";
  url.port = "";
  return url.href;
}
