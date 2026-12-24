import { packSaved, parseSaved, KEEP, toDataUrl, type Saved, type Store } from "./types";

const LIVE = "site-live", PAST = "site-history";
const read = (key: string) => { try { return JSON.parse(localStorage.getItem(key) ?? "null"); } catch { return null; } };

/** Keeps edits in this browser only. Used until Firebase is connected. */
export const browserStore: Store = {
  reach: "browser",
  load: async () => parseSaved(read(LIVE)),
  isOwner: async () => true,
  async save(data) {
    const before = parseSaved(read(LIVE)), next: Saved = { rev: (before?.rev ?? 0) + 1, at: Date.now(), data };
    try {
      localStorage.setItem(LIVE, JSON.stringify(packSaved(next)));
      if (before) localStorage.setItem(PAST, JSON.stringify([packSaved(before), ...(read(PAST) ?? [])].slice(0, KEEP)));
    } catch { throw new Error("This browser has no room left. Use smaller pictures, or connect Firebase."); }
    return next;
  },
  async upload(file) {
    if (!/^(image|font)\//.test(file.type)) throw new Error("Connect Firebase to upload this kind of file, or paste a link.");
    if (file.size > 900_000) throw new Error("Too big to keep in the browser. Connect Firebase, or paste a link.");
    return toDataUrl(file);
  },
  history: async () => ((read(PAST) ?? []) as object[]).map(parseSaved).filter((s): s is Saved => !!s),
};
