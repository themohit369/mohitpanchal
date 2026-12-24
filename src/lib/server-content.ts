import type { SiteContent } from "@/content/types";
import { firebaseConfig, firebaseDatabase, hasFirebase } from "./store/firebase-config";
import { parseSaved } from "./store/types";

type Fields = Record<string, { stringValue?: string; integerValue?: string; doubleValue?: number }>;

/** Reads one public Firestore document over HTTP. Null when it isn't there. */
export async function readDocument(path: string, seconds: number): Promise<Record<string, string | number | undefined> | null> {
  if (!hasFirebase) return null;
  const { projectId, apiKey } = firebaseConfig;
  const res = await fetch(`https://firestore.googleapis.com/v1/projects/${projectId}/databases/${firebaseDatabase || "(default)"}/documents/${path}?key=${apiKey}`, { next: { revalidate: seconds } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Firestore answered ${res.status}`);
  const { fields = {} } = (await res.json()) as { fields?: Fields };
  return Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, v.stringValue ?? v.integerValue ?? v.doubleValue]));
}

/** The owner's saved changes, so pages arrive complete from the server. New saves show within a minute. */
export async function getSaved(): Promise<Partial<SiteContent> | null> {
  try { return parseSaved(await readDocument("site_v3/live", 60))?.data ?? null; } catch (e) {
    // A warning, not an error: the page still works, and until firestore-additions.rules is published this is expected.
    console.warn(`Saved content could not be read, showing the built-in content. ${e instanceof Error ? e.message : e}`);
    return null;
  }
}
