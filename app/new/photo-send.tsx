"use client";

// The photo link, to send or to copy. Either way the host sees what it will
// look like first: copying also opens the preview underneath (13 Dec 2026).

import { useState } from "react";
import { Icon } from "@/components/icons";
import { copyLink } from "@/lib/share";
import { SendBox } from "./send-box";
import { PhotoSendPreview } from "./send-preview";
import { useB2 } from "./context";

export function PhotoSend({ url }: { url: string }) {
  const { d, say } = useB2();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const text = `Add your photos from ${d.title.trim() || "our event"} here. No app needed:`;
  async function copy() {
    const ok = (await copyLink(url)) === "copied";
    say(ok ? "Photo link copied." : "Couldn't copy here.");
    if (ok) { setCopied(true); setOpen(true); }
  }
  return (
    <>
      <button type="button" className="b2-btn b2-secondary b2-block" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="message" className="" />Send the photo link
      </button>
      <button type="button" className="b2-btn b2-secondary b2-block" onClick={() => void copy()}>
        <Icon name={copied ? "check" : "copy"} className="" />{copied ? "Link copied ✓" : "Copy the photo link"}
      </button>
      {open && (
        <SendBox url={url} text={text}>
          <PhotoSendPreview text={text} url={url} />
        </SendBox>
      )}
    </>
  );
}
