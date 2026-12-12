// The back page's own photo, oval like the printed card's pp-oval
// (components/programme/programme.css): any format the host's photo was
// uploaded in, cover-cropped in canvas to the same 4:5 portrait the card
// uses, then saved as a JPEG so pdf-lib can embed it (it only reads JPEG
// and PNG, never the host's original format directly).

const QUALITY = 0.85;
const RATIO = 4 / 5; // width / height, matching .pp-oval img's aspect-ratio
const OUT_W = 640;

// Returns null rather than throwing on any failure (a network hiccup, a
// photo the browser can't decode), so the caller can just leave the oval
// out instead of failing the whole PDF.
export async function loadCoverPhoto(url: string): Promise<Uint8Array | null> {
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      // The photo lives on Supabase Storage, a different origin from the
      // page — without this, the canvas it's drawn into is "tainted" and
      // toBlob() throws, even though Storage's public buckets already send
      // a permissive CORS header.
      i.crossOrigin = "anonymous";
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error(`Could not load ${url}`));
      i.src = url;
    });
    const w = img.naturalWidth, h = img.naturalHeight;
    if (!w || !h) return null;
    // Cover-fit crop to the oval's own ratio, centred, as CSS object-fit: cover does.
    let sx = 0, sy = 0, sw = w, sh = h;
    if (w / h > RATIO) { sw = h * RATIO; sx = (w - sw) / 2; } else { sh = w / RATIO; sy = (h - sh) / 2; }
    const canvas = document.createElement("canvas");
    canvas.width = OUT_W;
    canvas.height = Math.round(OUT_W / RATIO);
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", QUALITY));
    return blob ? new Uint8Array(await blob.arrayBuffer()) : null;
  } catch {
    return null;
  }
}
