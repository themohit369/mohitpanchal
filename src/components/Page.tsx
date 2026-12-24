"use client";
import { useContext, useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { ContentContext } from "@/lib/content";
import type { PageKind } from "@/lib/routes";
import { useNav } from "@/lib/nav";
import { engine } from "@/motion/engine";

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Wraps every page and hands it to the motion engine when it appears and leaves. */
export function Page({ kind, children }: { kind: PageKind; children: ReactNode }) {
  const { revision } = useContext(ContentContext), { path } = useNav();
  return <Stage key={revision} kind={kind} path={path}>{children}</Stage>;
}

function Stage({ kind, path, children }: { kind: PageKind; path: string; children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null), at = useRef(path);
  useBrowserLayoutEffect(() => {
    const here = at.current;
    engine.mount(host.current!, kind, here);
    return () => engine.unmount(here);
  }, [kind]);
  return <div ref={host}>{children}</div>;
}
