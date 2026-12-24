"use client";
import { useState, type ReactNode } from "react";
import type { Role } from "@/content/types";
import { useContent } from "@/lib/content";
import { Ext } from "@/lib/nav";
import { engine } from "@/motion/engine";
import { Big } from "./bits";

/** Work history. Used on the home page and on About. */
export function Experience({ id, size = "d3", children }: { id: string; size?: string; children?: ReactNode }) {
  const { about, roles } = useContent();
  return (
    <section className="cv" id={id}><div className="g">
      <Big size={size}>Experience</Big>
      <div><p className="lead">{about.experience}</p>{roles.map((r, i) => <RoleRow key={r.id} role={r} first={!i} />)}{children}</div>
    </div></section>
  );
}

function RoleRow({ role: r, first }: { role: Role; first: boolean }) {
  const [open, setOpen] = useState(first);
  return (
    <div className="role">
      <button type="button" aria-expanded={open} aria-controls={`r-${r.id}`} onClick={() => { setOpen(!open); setTimeout(() => engine.refresh(), 750); }}>
        <span className="p m s">{r.period}</span><span className="r">{r.role}<span className="c">{r.company}</span></span><span className="pm m" aria-hidden="true" />
      </button>
      <div className="fold" id={`r-${r.id}`}><div>
        <ul>{r.highlights.map((h, i) => <li key={i}>{h.lead && <>{h.href ? <Ext href={h.href}>{h.lead}</Ext> : h.lead} </>}{h.text}</li>)}</ul>
        <p className="t">{r.tools ? `Tools: ${r.tools}` : ""}</p>
      </div></div>
    </div>
  );
}
