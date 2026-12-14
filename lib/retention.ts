// When an event is deleted (0027, worker/cleanup.js): 30 days after its page
// closes, at the earliest of its time running out, the host closing it or
// cancelling it. Keep in step with page_ended_at() and data_cleanup() in SQL.

export const GRACE_DAYS = 30;

// The deletion time, or null while the page is still open.
export function deletionAt(e: { hosting_until?: string | null; closed_at?: string | null; cancelled_at?: string | null }, now = Date.now()): number | null {
  const ends = [e.hosting_until, e.closed_at, e.cancelled_at].flatMap((t) => (t ? [Date.parse(t)] : []));
  const ended = Math.min(...ends);
  return ends.length && ended <= now ? ended + GRACE_DAYS * 86_400_000 : null;
}
