"use client";

// A send button that shows what will go before it goes (owner, 13 Dec 2026):
// tap it, and the preview and "Send on WhatsApp" open underneath.

import type { ReactNode } from "react";
import { AppIcon } from "@/components/app-icons";
import { whatsappUrl } from "@/lib/share";
import { ReadyLine } from "./ready-line";

export function SendBox({ url, text, children }: { url: string; text: string; children: ReactNode }) {
  return (
    <div className="b2-msg">
      <ReadyLine />
      {children}
      <a className="b2-btn b2-primary b2-block b2-wa" href={whatsappUrl(url, text)} target="_blank" rel="noreferrer">
        <AppIcon app="whatsapp" bare size={22} />Send on WhatsApp
      </a>
    </div>
  );
}
