"use client";
import { useCallback, useEffect, useRef, type CSSProperties } from "react";
import { picture } from "@/lib/asset";
import { useNav } from "@/lib/nav";
import { engine } from "@/motion/engine";

/** Inline custom properties, such as the grid column a block starts and ends on. */
export const vars = (v: Record<string, string | number>) => v as CSSProperties;

type Tag = "h1" | "h2" | "h3" | "strong";
export const Big = ({ as: As = "h2", size = "d2", children }: { as?: Tag; size?: string; children: string }) => <As className={`${size} L`}>{children}</As>;
export const Sub = ({ as: As = "h2", children }: { as?: Tag; children: string }) => <As className="st L ">{children}</As>;

/** Work pictures use `whole`: the frame takes the picture's own proportions, so nothing is cut off. A very tall picture gets narrower instead of filling several screens. */
export function Pic({ src, alt, eager, whole }: { src: string; alt: string; eager?: boolean; whole?: boolean }) {
  const img = useRef<HTMLImageElement>(null);
  const fit = useCallback(() => {
    const i = img.current, frame = i?.parentElement;
    if (!whole || !i?.naturalWidth || !frame) return;
    const h = frame.offsetHeight, w = frame.offsetWidth;
    frame.style.aspectRatio = `${i.naturalWidth}/${i.naturalHeight}`;
    frame.style.setProperty("--ar", String(i.naturalWidth / i.naturalHeight));
    if (Math.abs(frame.offsetHeight - h) + Math.abs(frame.offsetWidth - w) > 1) engine.refresh();
  }, [whole]);
  // A cached picture can finish before React listens for it.
  useEffect(() => { if (img.current?.complete) fit(); }, [fit, src]);
  // The key makes a swapped picture mount fresh, without leftovers of the reveal.
  return <span className="im wait" key={src}>{src && <img ref={img} onLoad={fit} src={picture(src)} alt={alt} decoding="async" loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} />}</span>;
}

/** A sentence whose words light up one by one while scrolling. */
export const Words = ({ text }: { text: string }) => <>{text.split(" ").map((w, i) => <span key={i} style={{ display: "contents" }}>{i > 0 && " "}<b>{w}</b></span>)}</>;

export const useCurrent = (to: string) => (useNav().path === to ? "" : undefined);
