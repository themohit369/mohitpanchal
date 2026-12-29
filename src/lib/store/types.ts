import type { SiteContent } from "@/content/types";

export interface Saved { rev: number; at: number; data: Partial<SiteContent> }

/** Where edits are kept. Every place that can hold them implements this. */
export interface Store {
  /** "everyone": saved for all visitors. "browser": only on this device. */
  reach: "everyone" | "browser";
  load(): Promise<Saved | null>;
  /** True when the person at the screen may save. */
  isOwner(): Promise<boolean>;
  /** Present when the owner has to sign in first. */
  signIn?(): Promise<void>;
  /** Email of the signed-in account, owner or not. */
  account?(): Promise<string | null>;
  /** Saves on top of revision `base`. Throws ConflictError when someone saved in between. */
  save(data: Partial<SiteContent>, base: number): Promise<Saved>;
  /** Keeps a file and returns the value to store in the content. */
  upload(file: Blob): Promise<string>;
  history(): Promise<Saved[]>;
}

export class ConflictError extends Error {
  constructor() { super("The site was changed somewhere else. Reload to get the latest version."); }
}

/** How many older versions are kept. */
export const KEEP = 10;

export function parseSaved(value: { rev?: unknown; at?: unknown; json?: unknown } | null | undefined): Saved | null {
  if (!value || typeof value.json !== "string") return null;
  try { return { rev: Number(value.rev) || 0, at: Number(value.at) || 0, data: JSON.parse(value.json) as Partial<SiteContent> }; } catch { return null; }
}
export const packSaved = (s: Saved) => ({ rev: s.rev, at: s.at, json: JSON.stringify(s.data) });

export const toDataUrl = (file: Blob) => new Promise<string>((ok, fail) => {
  const r = new FileReader();
  r.onload = () => ok(r.result as string);
  r.onerror = () => fail(new Error("This file could not be read."));
  r.readAsDataURL(file);
});
