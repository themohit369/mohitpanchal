"use client";
import { useEffect, useRef, useState } from "react";
import { defaultContent } from "@/content/default";
import type { CaseStudy, Look, Project, SiteContent, TextStyleId } from "@/content/types";
import { picture } from "@/lib/asset";
import { MONO_FONTS, TEXT_FONTS } from "@/lib/fonts";
import { pageMeta, shareImage } from "@/lib/routes";
import { TEXT_STYLES, WEIGHT_NAMES } from "@/lib/type-styles";
import type { Saved } from "@/lib/store/types";
import { CASE_FIELDS, newId, slug, type Field, type Obj } from "./fields";
import { packBackup, unpackBackup } from "./files";
import { Color, Delete, FileInput, Form, ImageInput, List, moved, useDrag } from "./Form";
import { Icon } from "./icons";
import { useDash } from "./nav";
import { changedParts, useEditor } from "./SiteData";

type ListField = Extract<Field, { type: "list" }>;
const objects = <T,>(v: T[]) => v as unknown as Obj[];

export const newProject = (group = defaultContent.groups[0].id): Project => ({ id: newId("project"), title: "", category: "", group, summary: "", img: "", alt: "" });
const PROJECT_FIELDS: Field[] = [
  { key: "title", label: "Title", type: "text" }, { key: "category", label: "Category", type: "text", hint: "Small line beside the title, such as Logo Design." },
  { key: "group", label: "Group", type: "select", options: (c) => c.groups.map((g) => [g.id, g.title]) },
  { key: "img", label: "Picture", type: "image" }, { key: "alt", label: "Describe the picture", type: "text", hint: "Read aloud to blind visitors, and used by image search." },
  { key: "summary", label: "Short description", type: "area" },
  { key: "case", label: "Opens", type: "select", options: (c) => [["", "The picture, large"], ...Object.values(c.cases).map((k): [string, string] => [k.slug, `Case study: ${k.title}`])] },
  { key: "link", label: "Live site (optional)", type: "url", hint: "Shown as a button beside the large picture." },
];
const GROUPS: ListField = {
  key: "groups", label: "Groups", type: "list", add: "Add a group", title: (g) => String(g.title || "New group"), make: () => ({ id: newId("group"), title: "" }), fields: [{ key: "title", label: "Name", type: "text" }],
  keep: (g, c) => { const n = c.projects.filter((p) => p.group === g.id).length; return n ? `${n} projects use this group. Move them first.` : c.groups.length < 2 ? "Keep at least one group." : ""; },
};

export function Work() {
  const { draft, change } = useEditor(), { added } = useDash(), { projects, homeWork, groups } = draft;
  const [open, setOpen] = useState<string | null>(() => (added === "projects" ? projects[projects.length - 1].id : null)), [group, setGroup] = useState(""), [find, setFind] = useState("");
  const home = (id: string) => change("homeWork", homeWork.includes(id) ? homeWork.filter((x) => x !== id) : [...homeWork, id]);
  const place = (id: string) => projects.findIndex((p) => p.id === id);
  const list = projects.filter((p) => (!group || p.group === group) && `${p.title} ${p.category}`.toLowerCase().includes(find.trim().toLowerCase()));
  const drag = useDrag((from, to) => change("projects", moved(projects, place(list[from].id), place(list[to].id))));
  const edit = (p: Project) => setOpen(p.id);
  const add = (p: Project, at = projects.length) => { change("projects", [...projects.slice(0, at), p, ...projects.slice(at)]); edit(p); };

  const now = projects.find((p) => p.id === open);
  if (now) {
    const kin = projects.filter((p) => p.group === now.group), i = kin.indexOf(now);
    return (
      <>
        <div className="d-head"><button type="button" className="d-b" onClick={() => setOpen(null)}><Icon name="back" />All projects</button><span className="d-lab">{`${String(i + 1).padStart(2, "0")} of ${kin.length} in its group`}</span>
          <button type="button" className="d-m" aria-label="Move earlier" disabled={!i} onClick={() => change("projects", moved(projects, place(now.id), place(kin[i - 1].id)))}><Icon name="up" /></button>
          <button type="button" className="d-m" aria-label="Move later" disabled={i === kin.length - 1} onClick={() => change("projects", moved(projects, place(now.id), place(kin[i + 1].id)))}><Icon name="down" /></button>
        </div>
        <label className="d-sw"><span>Show on the home page</span><input type="checkbox" role="switch" checked={homeWork.includes(now.id)} onChange={() => home(now.id)} /></label>
        <Form fields={PROJECT_FIELDS} value={now as unknown as Obj} onChange={(v) => change("projects", projects.map((p) => (p === now ? (v as unknown as Project) : p)))} />
        <div className="d-a"><button type="button" className="d-b" onClick={() => add({ ...now, id: newId("project") }, place(now.id) + 1)}>Duplicate</button><Delete onDelete={() => { change("projects", projects.filter((p) => p !== now)); change("homeWork", homeWork.filter((id) => id !== now.id)); setOpen(null); }} /></div>
      </>
    );
  }
  return (
    <>
      <div className="d-head"><input type="search" aria-label="Find a project" placeholder="Find a project" value={find} onChange={(e) => setFind(e.target.value)} /><button type="button" className="d-b d-main" onClick={() => add(newProject(group || undefined))}><Icon name="plus" />Add a project</button></div>
      <div className="d-tabs" role="group" aria-label="Filter projects">{[{ id: "", title: "All" }, ...groups].map((g) => <button type="button" key={g.id} aria-pressed={group === g.id} onClick={() => setGroup(g.id)}>{g.title}<small>{g.id ? projects.filter((p) => p.group === g.id).length : projects.length}</small></button>)}</div>
      <div className="d-cards">{list.map((p, i) => {
        const on = homeWork.includes(p.id);
        return (
          <article key={i} className={`d-card ${drag.at === i ? "held" : ""} ${on ? "" : "off"}`} {...drag.row(i)}>
            <button type="button" className="d-open" onClick={() => edit(p)}><span className="d-shot">{p.img ? <img src={picture(p.img)} alt="" loading="lazy" draggable={false} /> : <Icon name="images" />}</span><b>{p.title || "New project"}</b><small>{p.category}</small></button>
            <span className="d-grip" title="Drag to move" {...drag.handle(i)}><Icon name="grip" /></span>
            <button type="button" className="d-m d-eye" aria-label={`Show ${p.title} on the home page`} aria-pressed={on} title={on ? "On the home page" : "Hidden from the home page"} onClick={() => home(p.id)}><Icon name={on ? "eye" : "hidden"} /></button>
          </article>
        );
      })}</div>
      {!list.length && <p className="d-hint">No project matches.</p>}
      <p className="d-hint">The eye shows or hides a project on the home page. The Work page always shows all of them.</p>
      <List field={GROUPS} value={objects(groups)} onChange={(v) => change("groups", v as unknown as SiteContent["groups"])} />
    </>
  );
}

export function Cases() {
  const { draft, change } = useEditor(), [at, setAt] = useState<string | null>(null), [title, setTitle] = useState("");
  const { cases, projects } = draft, open = at ? cases[at] : null;
  if (open) return (
    <>
      <div className="d-head"><button type="button" className="d-b" onClick={() => setAt(null)}><Icon name="back" />All case studies</button></div>
      <Form fields={CASE_FIELDS} value={open as unknown as Obj} onChange={(v) => change("cases", { ...cases, [open.slug]: v as unknown as CaseStudy })} />
      <div className="d-a"><Delete label="Delete this case study" onDelete={() => {
        change("projects", projects.map((p) => (p.case === open.slug ? { ...p, case: "" } : p)));
        change("cases", Object.fromEntries(Object.entries(cases).filter(([k]) => k !== open.slug)));
        setAt(null);
      }} /></div>
    </>
  );
  const edit = (id: string) => setAt(id);
  const add = () => {
    const base = slug(title);
    let id = base;
    for (let n = 2; cases[id]; n++) id = `${base}-${n}`;
    const empty = { img: "", alt: "" };
    change("cases", { ...cases, [id]: { slug: id, title: title.trim(), intro: "", meta: [{ label: "Year", value: String(new Date().getFullYear()) }, { label: "Role", value: "" }], heroImage: empty, storyTitle: "", storySteps: [{ label: "Challenge", heading: "", body: "" }, { label: "Solution", heading: "", body: "" }], storyImage: empty, outcomeTitle: "Reflection", outcomeHeading: "", outcomeBody: "", outcomeTags: [], outcomeImage: empty, nextSlug: Object.keys(cases)[0] ?? "" } });
    setTitle("");
    edit(id);
  };
  return (
    <>
      <div className="d-cards">{Object.values(cases).map((c) => <article className="d-card" key={c.slug}><button type="button" className="d-open" onClick={() => edit(c.slug)}><span className="d-shot">{c.heroImage.img ? <img src={picture(c.heroImage.img)} alt="" /> : <Icon name="images" />}</span><b>{c.title || c.slug}</b><small>{c.meta[0]?.value}</small></button></article>)}</div>
      <form onSubmit={(e) => { e.preventDefault(); if (title.trim()) add(); }}><div className="d-f"><label htmlFor="d-case">New case study</label><input id="d-case" value={title} placeholder="Project name" onChange={(e) => setTitle(e.target.value)} /><small>Then open Projects and set the project to open this case study.</small></div><button className="d-b" disabled={!title.trim()}><Icon name="plus" />Add case study</button></form>
    </>
  );
}

const PRESETS: [string, string, string, string][] = [["Paper", "#f6f6f3", "#0a0a0a", "#f0420a"], ["White", "#ffffff", "#111111", "#1f4bff"], ["Sand", "#efe9df", "#1d1a16", "#b4431a"], ["Mist", "#e9eef0", "#10181c", "#0b6e6e"], ["Night", "#0e0e0e", "#f3f2ee", "#ff6a3d"]];
const light = (hex: string) => { const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a: string, b: string) => { const [x, y] = [light(a), light(b)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

/** Real size and weight of every text style, with the original beside it. */
function TextStyles() {
  const { draft: { look }, change } = useEditor();
  const set = (id: TextStyleId, patch: Partial<Look["styles"][TextStyleId]>) => change("look", { ...look, styles: { ...look.styles, [id]: { ...look.styles[id], ...patch } } });
  return (
    <section className="d-types"><h2>Text styles</h2><p className="d-hint">Sizes are for a laptop screen. On a phone they get smaller on their own.</p>
      {TEXT_STYLES.map((s) => {
        const now = look.styles[s.id], font = look[s.font], own = s.font !== "mono" && look[`${s.font}File`], weights = own ? [300, 400, 500, 600, 700] : (s.font === "mono" ? MONO_FONTS : TEXT_FONTS)[font] ?? [s.weight];
        const options = weights.includes(now.weight) ? weights : [...weights, now.weight].sort((a, b) => a - b), moved = now.size !== s.size || now.weight !== s.weight;
        return (
          <div className="d-type" key={s.id} role="group" aria-label={s.name}>
            <div className="d-type-t"><b>{s.name}</b><small>{s.where}</small></div>
            <p className="d-spec" aria-hidden="true" style={{ fontFamily: `${own ? (s.font === "heading" ? '"Own Heading",' : '"Own Body",') : ""}"${font}"`, fontWeight: now.weight, fontSize: Math.min(now.size, 88) }}>{s.id === "name" ? "Mohit" : s.id === "label" ? "VIEW ALL" : s.name}</p>
            <div className="d-type-c">
              <Px name={s.name} label={`${s.name} size in px`} value={now.size} min={s.min} max={s.max} onChange={(size) => set(s.id, { size })} />
              <select aria-label={`${s.name} weight`} value={now.weight} onChange={(e) => set(s.id, { weight: Number(e.target.value) })}>{options.map((w) => <option key={w} value={w}>{WEIGHT_NAMES[w]} {w}</option>)}</select>
              <small>Original {s.size} px, {WEIGHT_NAMES[s.weight]} {s.weight}</small>
              {moved && <button type="button" className="d-b" onClick={() => set(s.id, { size: s.size, weight: s.weight })}>Reset</button>}
            </div>
          </div>
        );
      })}
    </section>
  );
}

/** A size with a minus and a plus button. */
function Px({ id, name, label = `${name} in px`, value, min, max, step = 1, unit = "px", onChange }: { id?: string; name: string; label?: string; unit?: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void }) {
  return <div className="d-px"><button type="button" className="d-m" aria-label={`${name} smaller`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - step))}>−</button><PxInput id={id} label={label} value={value} min={min} max={max} onChange={onChange} /><span>{unit}</span><button type="button" className="d-m" aria-label={`${name} bigger`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + step))}>+</button></div>;
}

/** Lets a number be typed freely and applies it once it is inside the limits. */
function PxInput({ id, label, value, min, max, onChange }: { id?: string; label: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  const [text, setText] = useState(String(value)), seen = useRef(value);
  if (seen.current !== value) { seen.current = value; setText(String(value)); }
  const fix = () => { const v = Math.min(max, Math.max(min, text.trim() && Number.isFinite(Number(text)) ? Math.round(Number(text)) : value)); setText(String(v)); if (v !== value) onChange(v); };
  return <input id={id} aria-label={label} inputMode="numeric" value={text} onChange={(e) => { setText(e.target.value); const v = Number(e.target.value); if (e.target.value.trim() && Number.isInteger(v) && v >= min && v <= max) { seen.current = v; onChange(v); } }} onBlur={fix} onKeyDown={(e) => { if (e.key === "Enter") fix(); }} />;
}

export function LookScreen() {
  const { draft: { look }, change } = useEditor(), set = (patch: Partial<Look>) => change("look", { ...look, ...patch });
  const colour = (key: "paper" | "ink" | "accent", label: string) => <div className="d-f"><label htmlFor={`d-${key}`}>{label}</label><Color id={`d-${key}`} value={look[key]} onChange={(v) => set({ [key]: v })} /></div>;
  const font = (key: "heading" | "body" | "mono", label: string, list: Record<string, number[]>, own?: "headingFile" | "bodyFile") => (
    <div className="d-f"><label htmlFor={`d-f-${key}`}>{label}</label>
      <select id={`d-f-${key}`} value={look[key]} disabled={!!own && !!look[own]} onChange={(e) => set({ [key]: e.target.value })}>{Object.keys(list).map((n) => <option key={n}>{n}</option>)}</select>
      {own && <FileInput id={`d-u-${key}`} kind="font" value={look[own]} onChange={(v) => set({ [own]: v })} />}
    </div>
  );
  return (
    <>
      <div className="d-pre" role="group" aria-label="Ready colour sets">{PRESETS.map(([name, paper, ink, accent]) => <button type="button" key={name} aria-pressed={look.paper === paper && look.ink === ink} onClick={() => set({ paper, ink, accent })}><i style={{ background: `linear-gradient(90deg,${paper} 45%,${ink} 45% 85%,${accent} 85%)` }} />{name}</button>)}</div>
      {colour("paper", "Background")}{colour("ink", "Text")}{colour("accent", "Accent")}
      {contrast(look.paper, look.ink) < 7 && <p className="d-warn">Background and text are close in colour. {contrast(look.paper, look.ink) < 4.5 ? "The text will be hard to read." : "Small grey text may be hard to read."}</p>}
      {font("heading", "Heading font", TEXT_FONTS, "headingFile")}{font("body", "Text font", TEXT_FONTS, "bodyFile")}{font("mono", "Small label font", MONO_FONTS)}
      <div className="d-f" role="group" aria-label="Corner radius"><label htmlFor="d-radius">Corner radius</label>
        <div className="d-type-c"><Px id="d-radius" name="Corner radius" value={look.radius} min={0} max={40} step={2} onChange={(radius) => set({ radius })} /><small>Pictures and cards. Original {defaultContent.look.radius} px. With 0 the buttons are square too.</small></div>
      </div>
      <div className="d-f" role="group" aria-label="Grain strength"><label htmlFor="d-grain">Grain strength</label>
        <div className="d-type-c"><Px id="d-grain" name="Grain strength" label="Grain strength from 1 to 100" unit="" value={look.grain} min={1} max={100} step={5} onChange={(grain) => set({ grain })} /><small>Grain on the background, 1 to 100. Original {defaultContent.look.grain}. Turn it off on the Overview.</small></div>
      </div>
      <TextStyles />
      <div className="d-a"><Delete label="Back to the original look" sure="Click again to reset" onDelete={() => change("look", defaultContent.look)} /></div>
    </>
  );
}

export function Seo() {
  const { draft, change } = useEditor(), [page, setPage] = useState("/");
  const pages: [string, string][] = [["/", "Home"], ["/work", "Work"], ["/about", "About"], ["/laws-of-ux", "Laws of UX"], ["/atomic-design", "Atomic Design"], ...Object.values(draft.cases).map((c): [string, string] => [`/work/${c.slug}`, c.title]), ["/legal-notice", "Legal notice"], ["/privacy-policy", "Privacy policy"]];
  const own = draft.seo[page], now = pageMeta(page, draft), set = (patch: Partial<typeof now & { image: string }>) => change("seo", { ...draft.seo, [page]: { ...(own ?? { title: "", description: "" }), ...patch } });
  const builtIn = pageMeta(page, { ...draft, seo: {} }), id = draft.analytics.googleId;
  return (
    <>
      <div className="d-f"><label htmlFor="d-seo">Page</label><select id="d-seo" value={page} onChange={(e) => setPage(e.target.value)}>{pages.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
      <div className="d-goo" aria-label="How it looks in Google"><b>{now.title}</b><p>{now.description.length > 158 ? `${now.description.slice(0, 155)}...` : now.description}</p></div>
      <div className="d-f"><label htmlFor="d-seo-t">Title</label><input id="d-seo-t" value={own?.title ?? ""} placeholder={builtIn.title} onChange={(e) => set({ title: e.target.value })} /><small>{now.title.length} characters. Google shows about 60.</small></div>
      <div className="d-f"><label htmlFor="d-seo-d">Description</label><textarea id="d-seo-d" rows={4} value={own?.description ?? ""} placeholder={builtIn.description} onChange={(e) => set({ description: e.target.value })} /><small>{now.description.length} characters. Google shows about 155.</small></div>
      <div className="d-f"><label htmlFor="d-share">Share image</label><ImageInput id="d-share" value={shareImage(page, draft)} builtIn={!own?.image} onChange={(image) => set({ image })} /><small>Shown when this page is shared on LinkedIn, WhatsApp or X. Best size 1200 × 630.</small></div>
      <div className="d-f"><label htmlFor="d-ga">Google Analytics ID</label><input id="d-ga" value={id} placeholder="G-XXXXXXXXXX" onChange={(e) => change("analytics", { googleId: e.target.value.trim().toUpperCase() })} />{id && !/^G-[A-Z0-9]{6,}$/.test(id) ? <small className="d-err">An ID starts with G- and then letters and numbers.</small> : <small>Counts visits on your real domain only. Leave empty to turn it off.</small>}</div>
    </>
  );
}

export function History() {
  const { store, draft, replace, dirty } = useEditor(), [list, setList] = useState<Saved[] | null>(null), [note, setNote] = useState(""), file = useRef<HTMLInputElement>(null);
  useEffect(() => {
    let here = true;
    store.history().then((h) => here && setList(h), () => here && (setList([]), setNote("Older versions could not be loaded.")));
    return () => { here = false; };
  }, [store, dirty]);
  const download = async () => {
    setNote("Preparing your backup");
    try {
      const url = URL.createObjectURL(new Blob([JSON.stringify(await packBackup(changedParts(draft)))], { type: "application/json" })), a = document.createElement("a");
      a.href = url;
      a.download = `site-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      setNote("");
    } catch { setNote("The backup could not be made."); }
  };
  const open = async (f?: File) => {
    if (!f) return;
    setNote("Opening the backup");
    try {
      const data: unknown = JSON.parse(await f.text());
      if (!data || typeof data !== "object" || Array.isArray(data) || !Object.keys(data).every((k) => k in defaultContent)) throw new Error("This file is not a backup of this site.");
      replace((await unpackBackup(data, store)) as Partial<SiteContent>);
      setNote("Backup opened. Press Save to put it on the site.");
    } catch (e) { setNote(e instanceof SyntaxError ? "This file is not a backup of this site." : e instanceof Error ? e.message : "The backup could not be opened."); }
    if (file.current) file.current.value = "";
  };
  return (
    <>
      <div className="d-l"><h3>Older versions</h3>
        {list === null && <p className="d-hint">Loading</p>}
        {list?.length === 0 && <p className="d-hint">Nothing here yet. Every time you save, the version before it is kept here.</p>}
        {list?.map((s) => <div className="d-i" key={s.rev}><div className="d-r"><span className="d-t">{new Date(s.at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}</span><button type="button" className="d-b" onClick={() => { replace(s.data); setNote("Old version opened. Press Save to put it on the site."); }}>Bring back</button></div></div>)}
      </div>
      <div className="d-l"><h3>Backup</h3><div className="d-a"><button type="button" className="d-b" onClick={() => void download()}>Download backup</button><button type="button" className="d-b" onClick={() => file.current?.click()}>Open a backup</button><input ref={file} type="file" accept="application/json" hidden onChange={(e) => void open(e.target.files?.[0])} /></div></div>
      <div className="d-l"><h3>Start over</h3><div className="d-a"><Delete label="Original content" sure="Click again to go back to the original" onDelete={() => { replace({}); setNote("Original content opened. Press Save to keep it."); }} /></div></div>
      {note && <p className="d-hint" role="status">{note}</p>}
    </>
  );
}
