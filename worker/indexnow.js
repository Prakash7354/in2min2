// IndexNow (owner, 11 Dec 2026): tells Bing, and the other search engines that
// share it, which pages are new, changed or gone, so they needn't wait to
// notice. The list is the site's own sitemap, so only public pages are ever
// sent: never a guest's page or a personal link. A page counts as changed when
// its "lastmod" date changes (app/sitemap.ts).
//
// The key is not a secret: IndexNow proves the site is ours by reading it from
// public/KEY.txt. Change both together.

export const INDEXNOW_KEY = "3322de28c77f131c38c3cca90ab62870";
const SITE = "https://in2min2.com";
// The same list reaches the same search engines through either address. The
// second is tried when the first refuses (it often answers 429 to Cloudflare's
// shared addresses).
const ENDPOINTS = ["https://api.indexnow.org/indexnow", "https://www.bing.com/indexnow"];

// { address: lastmod } from the sitemap's XML.
export function sitemapPages(xml) {
  const pages = {};
  for (const [, entry] of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = /<loc>([^<]+)<\/loc>/.exec(entry)?.[1];
    if (loc?.startsWith(`${SITE}/`)) pages[loc] = /<lastmod>([^<]+)<\/lastmod>/.exec(entry)?.[1] ?? "";
  }
  return pages;
}

export function changedPages(before, now) {
  return [
    ...Object.keys(now).filter((u) => before[u] !== now[u]),
    ...Object.keys(before).filter((u) => !(u in now)),
  ];
}

// before: what was last accepted. Returns what to remember and how many went;
// throws if they weren't accepted, so they are tried again.
export async function indexNow(sitemap, before, send = fetch) {
  const pages = sitemapPages(sitemap);
  // An empty or broken sitemap must not report every page as removed.
  if (!Object.keys(pages).length) throw new Error("the sitemap listed no pages");
  const urls = changedPages(before, pages);
  if (urls.length) {
    const body = JSON.stringify({ host: "in2min2.com", key: INDEXNOW_KEY, keyLocation: `${SITE}/${INDEXNOW_KEY}.txt`, urlList: urls });
    const said = [];
    for (const endpoint of ENDPOINTS) {
      const r = await send(endpoint, { method: "POST", headers: { "content-type": "application/json; charset=utf-8" }, body });
      // 200 received; 202 received, key still being checked.
      if (r.status === 200 || r.status === 202) return { pages, sent: urls.length };
      said.push(`${new URL(endpoint).hostname} said ${r.status}`);
    }
    throw new Error(said.join(", "));
  }
  return { pages, sent: urls.length };
}
