"use client";
import { useEffect, useState } from "react";
import type { Sections, SiteContent } from "@/content/types";
import { newProject } from "./screens";
import { newId } from "./fields";
import { Icon, type IconName } from "./icons";
import { useDash } from "./nav";
import { useEditor } from "./SiteData";

interface Part { key: keyof Sections; icon: IconName; name: string; note: string }
const EFFECTS: Part[] = [
  { key: "gridLines", icon: "grid", name: "Grid lines", note: "Always on behind every page. Inspect shows its own grid" },
  { key: "grain", icon: "grain", name: "Grain", note: "On the background. Set its strength in Colours and fonts" },
  { key: "sound", icon: "sound", name: "Interaction sound", note: "With a button in the header. On again after every reload" },
  { key: "loader", icon: "loader", name: "Loading screen", note: "The 000 to 100 count, from the next visit" },
  { key: "glass", icon: "glass", name: "Glass effect", note: "On pictures, from the next visit" },
  { key: "inspect", icon: "inspect", name: "Inspect button", note: "In the header" },
];
const HOME: Part[] = [
  { key: "work", icon: "work", name: "Selected work", note: "Projects in their groups" },
  { key: "about", icon: "about", name: "About", note: "The sentence that lights up" },
  { key: "experience", icon: "history", name: "Work experience", note: "Jobs and dates" },
  { key: "tools", icon: "tools", name: "Tools", note: "The falling tags" },
  { key: "quotes", icon: "quotes", name: "Testimonials", note: "Quotes with photos" },
];

function Switches({ title, parts }: { title: string; parts: Part[] }) {
  const { draft: { sections }, change } = useEditor();
  return (
    <section className="d-sec"><h2>{title}</h2>
      <div className="d-tiles">{parts.map((p) => (
        <label key={p.key} className={`d-tile ${sections[p.key] ? "on" : ""}`}>
          <Icon name={p.icon} />
          <span><b>{p.name}</b><small>{p.note}</small></span>
          <input type="checkbox" role="switch" aria-label={p.name} checked={sections[p.key]} onChange={(e) => change("sections", { ...sections, [p.key]: e.target.checked })} />
        </label>
      ))}</div>
    </section>
  );
}

const Parts = () => <><Switches title="On every page" parts={EFFECTS} /><Switches title="Home page sections" parts={HOME} /></>;

/** Counts up once, when the overview opens. */
function Number({ value }: { value: number }) {
  const [n, setN] = useState(value);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setN(value);
    let id = 0;
    const t0 = performance.now(), step = (t: number) => { const p = Math.min(1, Math.max(0, t - t0) / 700); setN(Math.round(value * (1 - (1 - p) ** 3))); if (p < 1) id = requestAnimationFrame(step); };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [value]);
  return <b>{String(n).padStart(2, "0")}</b>;
}

/** Small gaps a visitor or Google would notice. */
function gaps(c: SiteContent): { text: string; at: string }[] {
  const many = (n: number, one: string, more: string) => (n === 1 ? `1 ${one}` : `${n} ${more}`), out: { text: string; at: string }[] = [];
  const add = (n: number, one: string, more: string, rest: string, at: string) => { if (n) out.push({ text: `${many(n, one, more)} ${rest}`, at }); };
  add(c.projects.filter((p) => !p.img).length, "project has", "projects have", "no picture", "work");
  add(c.projects.filter((p) => p.img && !p.alt).length, "project picture has", "project pictures have", "no description", "work");
  add(c.quotes.filter((q) => !q.avatar).length, "testimonial has", "testimonials have", "no photo", "quotes");
  add([...c.links.social, ...c.links.footer].filter((l) => !l.href).length, "link is", "links are", "empty", "links");
  return out;
}

export function Overview() {
  const { draft, change } = useEditor(), { go } = useDash(), todo = gaps(draft);
  const stats: [IconName, string, number][] = [["work", "Projects", draft.projects.length], ["cases", "Case studies", Object.keys(draft.cases).length], ["quotes", "Testimonials", draft.quotes.length], ["tools", "Tools", draft.tools.reduce((n, g) => n + g.tools.length, 0)]];
  const actions: [IconName, string, () => void][] = [
    ["plus", "Add a project", () => { change("projects", [...draft.projects, newProject()]); go("work", "projects"); }],
    ["plus", "Add a testimonial", () => { change("quotes", [...draft.quotes, { id: newId("quote"), quote: "", name: "", role: "", company: "", avatar: "" }]); go("quotes", "quotes"); }],
    ["look", "Change colours", () => go("look")],
    ["links", "Update resume", () => go("links")],
  ];
  return (
    <>
      <div className="d-stats">{stats.map(([id, name, n]) => <button type="button" key={id} onClick={() => go(id)}><Icon name={id} /><Number value={n} /><span>{name}</span></button>)}</div>
      <section className="d-sec"><h2>Quick actions</h2><div className="d-quick">{actions.map(([icon, name, run]) => <button type="button" className="d-b" key={name} onClick={run}><Icon name={icon} />{name}</button>)}</div></section>
      {todo.length > 0 && <section className="d-sec"><h2>Worth fixing</h2><div className="d-gaps">{todo.map((t) => <button type="button" key={t.text} onClick={() => go(t.at)}><Icon name="warn" /><span>{t.text}</span><Icon name="next" /></button>)}</div></section>}
      <Parts />
    </>
  );
}
