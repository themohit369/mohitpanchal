"use client";
import type { FocusEvent } from "react";
import { useContent } from "@/lib/content";
import { Btn } from "@/lib/nav";
import { engine } from "@/motion/engine";
import { Big } from "./bits";
import { Count, WorkItem } from "./Work";

/** An endless row needs enough to go round, also on a very wide screen. A short list is repeated; the copies are for the eye only. */
export function turns<T>(list: T[]): { item: T; copy: boolean }[] {
  const times = list.length < 3 ? 1 : Math.ceil(10 / list.length);
  return Array.from({ length: times }, (_, t) => list.map((item) => ({ item, copy: t > 0 }))).flat();
}

/**
 * The work on the home page: one endless row moved by hand, featured case studies first. The middle picture is the largest.
 * Scrolling down always moves the page, never the row (src/motion/reel.ts).
 */
export function WorkReel() {
  const { site, hero, groups, projects, homeWork } = useContent();
  // Case studies lead. After them the kinds of work stay in their order.
  const picked = groups.flatMap((g) => projects.filter((p) => p.group === g.id && homeWork.includes(p.id)));
  const shown = [...picked.filter((p) => p.case), ...picked.filter((p) => !p.case)];
  const focus = (e: FocusEvent<HTMLElement>) => engine.showInReel(e.target);
  return (
    <section id="selected-work" className="reel">
      <div className="rl-s">
        <div className="wk-h"><Big>{site.workHeading}</Big><Count n={projects.length} /></div>
        <Btn to="/work">{hero.workSectionCta}</Btn>
        {shown.length > 0 && <div className="rl-w"><div className="rl" onFocus={focus}>
          {turns(shown).map(({ item: p, copy }, i) => <div key={i} className="rl-i" aria-hidden={copy || undefined}><WorkItem project={p} no={(i % shown.length) + 1} copy={copy} /></div>)}
        </div></div>}
      </div>
    </section>
  );
}
