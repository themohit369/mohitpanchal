import type { Store } from "@/lib/store/types";

/** Shrinks a photo to at most 2000 px and saves it as WebP. */
async function shrink(file: File): Promise<Blob> {
  if (!/^image\/(png|jpeg|webp|avif|gif|bmp)$/.test(file.type)) throw new Error("Use a PNG, JPG or WebP picture.");
  const img = await createImageBitmap(file).catch(() => { throw new Error("This picture could not be read."); });
  for (const [side, quality] of [[2000, 0.86], [1600, 0.8], [1200, 0.72]]) {
    const k = Math.min(1, side / Math.max(img.width, img.height)), canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * k);
    canvas.height = Math.round(img.height * k);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/webp", quality));
    if (blob && (blob.size < 700_000 || side === 1200)) return blob;
  }
  throw new Error("This picture could not be saved.");
}

const FONT = { woff2: "font/woff2", woff: "font/woff", ttf: "font/ttf", otf: "font/otf" } as Record<string, string>;

export async function uploadFile(store: Store, file: File, kind: "image" | "font" | "pdf"): Promise<string> {
  if (kind === "image") return store.upload(await shrink(file));
  if (kind === "pdf") { if (file.type !== "application/pdf") throw new Error("Use a PDF file."); return store.upload(file); }
  const type = FONT[file.name.split(".").pop()?.toLowerCase() ?? ""];
  if (!type) throw new Error("Use a WOFF2, WOFF, TTF or OTF font.");
  return store.upload(new Blob([file], { type }));
}

const UPLOADED = /^\/(?:_blob|media)\//, DATA = /^data:([\w/+-]+);base64,/;
/** Walks every string in a value and replaces those that match. */
async function mapStrings(v: unknown, test: RegExp, change: (s: string) => Promise<string>): Promise<unknown> {
  if (typeof v === "string") return test.test(v) ? change(v) : v;
  if (Array.isArray(v)) return Promise.all(v.map((x) => mapStrings(x, test, change)));
  if (v && typeof v === "object") return Object.fromEntries(await Promise.all(Object.entries(v).map(async ([k, x]) => [k, await mapStrings(x, test, change)] as const)));
  return v;
}

/** A backup that also holds the uploaded files, so it opens on another copy of the site. */
export const packBackup = (data: unknown) => mapStrings(data, UPLOADED, async (url) => {
  const blob = await (await fetch(url)).blob();
  return new Promise<string>((ok) => { const r = new FileReader(); r.onload = () => ok(r.result as string); r.readAsDataURL(blob); });
});
export const unpackBackup = (data: unknown, store: Store) => mapStrings(data, DATA, (s) => {
  const type = s.match(DATA)![1], bytes = Uint8Array.from(atob(s.slice(s.indexOf(",") + 1)), (c) => c.charCodeAt(0));
  return store.upload(new Blob([bytes], { type }));
});
