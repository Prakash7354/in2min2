"use client";

// "Send the photo link": what it will look like, then WhatsApp.

import { useState } from "react";
import { Icon } from "@/components/icons";
import { SendBox } from "./send-box";
import { PhotoSendPreview } from "./send-preview";
import { useB2 } from "./context";

export function PhotoSend({ url }: { url: string }) {
  const { d } = useB2();
  const [open, setOpen] = useState(false);
  const text = `Add your photos from ${d.title.trim() || "our event"} here. No app needed:`;
  return (
    <>
      <button type="button" className="b2-btn b2-secondary b2-block" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="message" className="" />Send the photo link
      </button>
      {open && (
        <SendBox url={url} text={text}>
          <PhotoSendPreview text={text} url={url} />
        </SendBox>
      )}
    </>
  );
}
