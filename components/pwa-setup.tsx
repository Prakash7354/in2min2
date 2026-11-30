"use client";

// Starts the app-on-the-home-screen support for the host's builder (lib/pwa.ts).
// Draws nothing.

import { useEffect } from "react";
import { startPwa } from "@/lib/pwa";

export default function PwaSetup() {
  useEffect(() => { startPwa(); }, []);
  return null;
}
