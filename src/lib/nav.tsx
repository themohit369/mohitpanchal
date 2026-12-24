"use client";
import { createContext, useContext, type AnchorHTMLAttributes, type MouseEvent } from "react";
import { engine } from "@/motion/engine";
import { isFile, safeUrl } from "./asset";

export interface Nav {
  /** Path of the page on screen, such as "/work". */
  path: string;
  /** Turns a site path into the href this build uses (a real path, or a hash in the preview). */
  href: (to: string) => string;
}
export const NavContext = createContext<Nav>({ path: "/", href: (to) => to });
export const useNav = () => useContext(NavContext);

/** Internal link. Plays the page change, and still opens in a new tab on Cmd or Ctrl click. */
export function Go({ to, onClick, ...rest }: { to: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const { href } = useNav();
  const click = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    e.preventDefault();
    engine.navigate(to);
  };
  return <a {...rest} href={href(to)} onClick={click} />;
}

export function Arrow() {
  return (
    <svg className="ar" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M2.5 9.5l7-7M4 2.5h5.5v5.5" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

export function Ext({ href, children }: { href: string; children: React.ReactNode }) {
  return <a className="lnk " href={safeUrl(href)} target="_blank" rel="noopener noreferrer">{children}<Arrow /></a>;
}

/** Black button. Site paths change page, anything else opens as a normal link. */
export function Btn({ to, children }: { to: string; children: React.ReactNode }) {
  if (/^[/#]/.test(to) && !isFile(to)) return <Go className="btn" to={to}>{children}</Go>;
  const web = /^http/.test(to) || isFile(to);
  return <a className="btn" href={safeUrl(to)} target={web ? "_blank" : undefined} rel={web ? "noopener noreferrer" : undefined}>{children}</a>;
}
