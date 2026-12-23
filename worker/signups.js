// New sign-ups for the owner's daily check email (owner, 23 Dec 2026): a count
// only, never names or addresses. Counted when the sign-in code was entered, so
// someone who asked for a code and stopped there isn't included.

export function countSince(users, since) {
  return users.filter((u) => Date.parse(u.email_confirmed_at ?? "") > since).length;
}

export function signupLine(n) {
  return `${n} new sign-up${n === 1 ? "" : "s"} on in2min2.com since the last count. Numbers: https://in2min2.com/admin`;
}

export async function newSignups(url, key, since) {
  const headers = { apikey: key, ...(key.startsWith("eyJ") ? { authorization: `Bearer ${key}` } : {}) };
  let n = 0;
  for (let page = 1; page <= 20; page++) {
    const r = await fetch(`${url}/auth/v1/admin/users?page=${page}&per_page=1000`, { headers });
    if (!r.ok) throw new Error(`the accounts list said ${r.status}`);
    const users = (await r.json()).users ?? [];
    n += countSince(users, since);
    if (users.length < 1000) break;
  }
  return n;
}
