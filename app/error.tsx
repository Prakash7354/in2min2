"use client";

import CrashScreen from "@/components/crash-screen";

export default function Error({ error }: { error: unknown }) {
  return <CrashScreen error={error} />;
}
