"use client";
import { lazy, Suspense, useCallback, useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { SiteContent } from "@/content/types";
import { SiteData, useEditor } from "@/dashboard/SiteData";
import { siteStore } from "@/lib/store";
import { Analytics } from "./Analytics";
import { Shell } from "./Shell";

const Dashboard = lazy(() => import("@/dashboard/Dashboard"));
const href = (to: string) => to;

/** Connects the site to the Next.js router and to the place edits are saved. */
export function NextShell({ saved, children }: { saved: Partial<SiteContent> | null; children: ReactNode }) {
  return <SiteData saved={saved} store={siteStore}><Site>{children}</Site></SiteData>;
}

function Site({ children }: { children: ReactNode }) {
  const router = useRouter(), path = usePathname(), { open, setOpen } = useEditor(), dash = path === "/dashboard";
  const push = useCallback((to: string) => router.push(to, { scroll: false }), [router]);
  useEffect(() => { if (dash) setOpen(true); }, [dash, setOpen]);
  return <><Analytics /><Shell path={dash ? "/" : path} href={href} push={push} panel={open && <Suspense><Dashboard /></Suspense>}>{children}</Shell></>;
}
