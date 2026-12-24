"use client";
import { createContext, useContext, type ReactNode } from "react";
import type { Project } from "@/content/types";
import { Go } from "@/lib/nav";
import { Pic, vars } from "./bits";

/** Opens the project preview. */
export const PreviewContext = createContext<(id: string) => void>(() => {});

/** 3 becomes "03". */
const two = (n: number) => String(n).padStart(2, "0");

export const Count = ({ n }: { n: number }) => <span className="ct"><span aria-hidden="true">{two(n)}</span><span className="sr">{n} {n === 1 ? "project" : "projects"}</span></span>;

interface ItemProps { project: Project; /** Place in its block, from 1. */ no: number; /** Columns out of 12 on wide screens, then on tablets. */ span?: [number, number]; /** A repeat in the endless row, skipped by the keyboard. */ copy?: boolean }

/** One project picture with its labels. Opens the case study, or the preview. */
export function WorkItem({ project: p, no, span, copy }: ItemProps) {
  const open = useContext(PreviewContext);
  const props = { className: "wk", style: span && vars({ "--w": span[0], "--wt": span[1] }), tabIndex: copy ? -1 : undefined };
  const name = <b className="ty">{p.title}</b>, kind = <span className="ty">{p.category}</span>;
  const inside = span
    ? <><span className="no m">[ {two(no)} ]</span><Pic src={p.img} alt={p.alt} whole /><span className="cap m">{name}{kind}</span></>
    : <><Pic src={p.img} alt={p.alt} whole /><span className="cap m"><span className="nm"><i>{two(no)}</i>{name}</span>{kind}</span></>;
  return p.case ? <Go {...props} to={`/work/${p.case}`}>{inside}</Go> : <button type="button" {...props} onClick={() => open(p.id)}>{inside}</button>;
}

/** Three pictures in a row, each row in another mix of widths. */
const THREES = [[4, 5, 3], [3, 4, 5], [5, 3, 4]];
const TWOS = [[5, 7], [7, 5]];

/** Widths for a block of any length. Rows are always full: one or four left at the end are never a lonely picture. */
function widths(n: number, mix: number): [number, number][] {
  const wide: number[] = [];
  for (let row = mix; wide.length < n; row++) {
    const left = n - wide.length;
    wide.push(...(left === 1 ? [7] : left === 2 || left === 4 ? TWOS[row % 2] : THREES[row % 3]));
  }
  return wide.map((w, i) => [w, i === n - 1 && n % 2 ? 7 : TWOS[(mix + (i >> 1)) % 2][i % 2]]);
}

interface BlockProps { as: "h2" | "h3"; id?: string; title: string; projects: Project[]; total: number; /** Which mix of widths comes first, from 0. */ mix: number; hidden?: boolean; children?: ReactNode }

/** One kind of work with its count. */
export function WorkBlock({ as: As, id, title, projects, total, mix, hidden, children }: BlockProps) {
  const spans = widths(projects.length, mix);
  return (
    <div className="bk g" id={id} hidden={hidden}>
      <div className="bk-h"><As>{title}</As><Count n={total} />{children}</div>
      {projects.map((p, i) => <WorkItem key={p.id} project={p} no={i + 1} span={spans[i]} />)}
    </div>
  );
}
