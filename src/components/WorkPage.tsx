"use client";
import { useState } from "react";
import { flushSync } from "react-dom";
import gsap from "gsap";
import { useContent } from "@/lib/content";
import { engine } from "@/motion/engine";
import { Big } from "./bits";
import { Page } from "./Page";
import { Count, WorkBlock } from "./Work";

export function WorkPage() {
  const { site, groups, projects } = useContent(), [group, setGroup] = useState("");
  const pick = (id: string) => {
    const swap = () => {
      flushSync(() => setGroup(id));
      engine.scrollTo(Math.min(scrollY, document.querySelector<HTMLElement>(".arc")!.offsetTop - 60), true);
      engine.refresh();
      if (!engine.calm) gsap.fromTo(".bk", { opacity: 0 }, { opacity: 1, duration: 0.5 });
    };
    if (engine.calm) swap(); else gsap.to(".bk", { opacity: 0, duration: 0.25, onComplete: swap });
  };
  const chip = (id: string, label: string) => <button type="button" key={id} className={`chip ${group === id ? "on" : ""}`} aria-pressed={group === id} onClick={() => pick(id)}>{label} <span className="cn">{projects.filter((p) => !id || p.group === id).length}</span></button>;
  return (
    <Page kind="work">
      <section className="head"><div className="g"><div className="wk-h"><Big as="h1">{site.workHeading}</Big><Count n={projects.length} /></div><p className="tx lead">{site.workIntro}</p></div></section>
      <section className="arc">
        <div className="ar-c chips" role="group" aria-label="Filter projects">{chip("", "All")}{groups.map((g) => chip(g.id, g.title))}</div>
        {groups.map((g, i) => {
          const list = projects.filter((p) => p.group === g.id);
          return list.length > 0 && <WorkBlock key={g.id} as="h2" id={g.id} title={g.title} projects={list} total={list.length} mix={i} hidden={!!group && group !== g.id} />;
        })}
      </section>
    </Page>
  );
}
