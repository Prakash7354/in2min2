// "We're opening soon" (owner, 14 Dec 2026): until in2min2 is registered and
// open, new sign-ups are switched off in Supabase › Authentication › Sign In /
// Providers. The website and the sign-in screens read that switch, so turning
// it back on removes every notice, with nothing to build or deploy.

import { useEffect, useState } from "react";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/supabase/config";

// Once per page load. If it can't be read, no notice is shown.
let asked: Promise<boolean> | null = null;
function signupsClosed(): Promise<boolean> {
  asked ??= fetch(`${SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: SUPABASE_PUBLISHABLE_KEY } })
    .then((r) => (r.ok ? r.json() : null))
    .then((j: { disable_signup?: boolean } | null) => j?.disable_signup === true)
    .catch(() => false);
  return asked;
}

export function useSignupsClosed(): boolean {
  const [closed, setClosed] = useState(false);
  useEffect(() => { let gone = false; void signupsClosed().then((v) => { if (!gone) setClosed(v); }); return () => { gone = true; }; }, []);
  return closed;
}

// True only once the switch has been read as on, for things that invite people
// to start (the Christmas strip): they never flash up while we're closed.
export function useSignupsOpen(): boolean {
  const [open, setOpen] = useState(false);
  useEffect(() => { let gone = false; void signupsClosed().then((v) => { if (!gone) setOpen(!v); }); return () => { gone = true; }; }, []);
  return open;
}

// What Supabase says to a new email while sign-ups are off.
export const isSignupClosedError = (message: string) => /signups? not allowed|signup is disabled|signups? (are )?disabled/i.test(message);
