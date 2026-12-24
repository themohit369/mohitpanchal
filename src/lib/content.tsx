"use client";
import { createContext, useContext } from "react";
import { defaultContent } from "@/content/default";
import type { SiteContent } from "@/content/types";

export interface ContentState {
  content: SiteContent;
  /** Goes up on every edit, so the page on screen redraws. */
  revision: number;
}
export const ContentContext = createContext<ContentState>({ content: defaultContent, revision: 0 });
export const useContent = () => useContext(ContentContext).content;
