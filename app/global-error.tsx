"use client";

import CrashScreen from "@/components/crash-screen";

export default function GlobalError({ error }: { error: unknown }) {
  return (
    <html lang="en-GB">
      <body style={{ margin: 0 }}>
        <CrashScreen error={error} />
      </body>
    </html>
  );
}
