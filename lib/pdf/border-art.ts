// Reuses the event's own border art in the printed programme's PDF (12 Dec
// 2026), instead of a separate paper "Look" — so the PDF shows the design
// the host actually built. pdf-lib can't read WebP (the art's real format)
// at all, and embedding it as a plain PNG was measured at 4.7–6.9× the
// WebP's own size. The fix, tested the same day: let the browser's own
// canvas decode the WebP (it does, natively), paint it onto the event's
// real paper colour, and re-encode as a JPEG — landing at 63–90% of the
// original WebP's size across four designs tried, with no visible loss on
// even the finest gold linework at quality 0.8. Keep to that quality unless
// a future design needs to come down further (try 0.7 next — still clean).
//
// Only the ~20 designs with real top/bottom band art are listed here (every
// other border is code-drawn, with no picture to reuse); programme-pdf.ts
// falls back to a plain double rule in the event's own colour for the rest.

const QUALITY = 0.8;

export const BORDER_ART: Record<string, string> = {
  watercolour_frame: "watercolour",
  golden_lotus: "gold-lotus-frame",
  golden_poinsettia: "gold-poinsettia-frame",
  christmas_bow: "christmas-bow",
  gold_filigree: "gold-filigree",
  blush_rose: "blush-rose",
  crimson_dahlia: "crimson-dahlia",
  blue_garden: "blue-garden",
  birthday_blooms: "birthday-blooms",
  bubbly_blooms: "bubbly-blooms",
  bubbly_roses: "bubbly-roses",
  gold_balloons: "gold-balloons",
  lantern_gifts: "lanterns",
  marigold_cascade: "marigold-cascade",
  marigold_toran: "marigold-toran",
  himalayan_blooms: "himalayan-blooms",
  woven_dhaka: "woven-dhaka",
  carved_window: "carved-window",
  christmas_presents: "xmas-presents",
  christmas_candles: "xmas-candles",
};

async function compositeToJpeg(url: string, bgHex: string): Promise<{ bytes: Uint8Array; width: number; height: number }> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = () => reject(new Error(`Could not load ${url}`));
    i.src = url;
  });
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No 2D canvas context");
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", QUALITY));
  if (!blob) throw new Error("Could not encode JPEG");
  return { bytes: new Uint8Array(await blob.arrayBuffer()), width: canvas.width, height: canvas.height };
}

export type BorderPiece = { bytes: Uint8Array; ratio: number }; // ratio: width / height

// Composites the border's top and bottom pieces onto the event's own paper
// colour and returns their JPEG bytes, ready for doc.embedJpg. Returns null
// on any failure (a network hiccup, or a border with no art), so the caller
// can fall back to the plain rule rather than fail the whole PDF.
export async function loadBorderArt(border: string, bgHex: string): Promise<{ top: BorderPiece; bottom: BorderPiece } | null> {
  const basename = BORDER_ART[border];
  if (!basename) return null;
  try {
    const [top, bottom] = await Promise.all([
      compositeToJpeg(`/art/frames/${basename}-top.webp`, bgHex),
      compositeToJpeg(`/art/frames/${basename}-bottom.webp`, bgHex),
    ]);
    return {
      top: { bytes: top.bytes, ratio: top.width / top.height },
      bottom: { bytes: bottom.bytes, ratio: bottom.width / bottom.height },
    };
  } catch {
    return null;
  }
}
