import { defaultContent } from "@/content/default";
import type { SiteContent } from "@/content/types";

/** Puts saved changes on top of the built-in content. Unknown keys are dropped. */
export function withSaved(saved: Partial<SiteContent> | null | undefined): SiteContent {
  const out = { ...defaultContent } as Record<string, unknown>;
  for (const key of Object.keys(defaultContent) as (keyof SiteContent)[]) {
    const value = saved?.[key], base = defaultContent[key];
    if (value === undefined || value === null || Array.isArray(value) !== Array.isArray(base) || typeof value !== typeof base) continue;
    // Settings objects keep new fields that an older save doesn't know about.
    out[key] = Array.isArray(base) || key === "cases" ? value : { ...(base as object), ...(value as object) };
  }
  return out as unknown as SiteContent;
}
