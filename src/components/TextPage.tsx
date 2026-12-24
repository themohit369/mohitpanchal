"use client";
import type { ReactNode } from "react";
import { useContent } from "@/lib/content";
import { Ext } from "@/lib/nav";
import { LEGAL_INTRO, PRIVACY_INTRO } from "@/lib/routes";
import { Big } from "./bits";
import { Page } from "./Page";

const LINKS: [string, string, string, string][] = [
  // sentence to find, text before the link, link text, address
  ["the Google Analytics opt-out add-on", "the ", "Google Analytics opt-out add-on", "https://tools.google.com/dlpage/gaoptout"],
  ["Google's privacy policy", "Google's ", "privacy policy", "https://policies.google.com/privacy"],
  ["its privacy policy", "its ", "privacy policy", "https://vercel.com/legal/privacy-policy"],
];

function rich(text: string, email: string): ReactNode {
  for (const [find, before, label, href] of LINKS) {
    const i = text.indexOf(find);
    if (i >= 0) return <>{rich(text.slice(0, i), email)}{before}<Ext href={href}>{label}</Ext>{rich(text.slice(i + find.length), email)}</>;
  }
  const i = email ? text.indexOf(email) : -1;
  return i < 0 ? text : <>{text.slice(0, i)}<a className="lnk" href={`mailto:${email}`}>{email}</a>{text.slice(i + email.length)}</>;
}

/** Short lines without a full stop are list items; the rest are paragraphs. */
function blocks(lines: string[], lists: boolean, email: string) {
  const out: ReactNode[] = [];
  let items: string[] = [];
  const close = () => { if (items.length) out.push(<ul key={out.length}>{items.map((x, i) => <li key={i}>{x}</li>)}</ul>); items = []; };
  lines.forEach((line) => {
    if (lists && line.length < 50 && !/[.:]$|@|India/.test(line)) { items.push(line); return; }
    close();
    out.push(<p key={out.length}>{rich(line, email)}</p>);
  });
  close();
  return out;
}

export function TextPage({ kind }: { kind: "legal" | "privacy" }) {
  const c = useContent(), legal = kind === "legal";
  return (
    <Page kind={kind}>
      <section className="head"><div className="g">
        <Big as="h1">{legal ? "Legal Notice" : "Privacy Policy"}</Big>
        <div className="tx"><p className="lead">{legal ? LEGAL_INTRO : PRIVACY_INTRO}</p><p className="m s">Last updated: 24 December 2026</p></div>
      </div></section>
      <section className="legal">{c[kind].map((s, i) => <article className="g" key={i}><h2>{s.title}</h2><div>{blocks(s.text, !legal, c.links.email)}</div></article>)}</section>
    </Page>
  );
}
