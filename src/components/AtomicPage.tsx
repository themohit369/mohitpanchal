"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { guides } from "@/content/guides";
import { useContent } from "@/lib/content";
import { Btn, Ext } from "@/lib/nav";
import { engine } from "@/motion/engine";
import { Big, Sub } from "./bits";
import { Page } from "./Page";
import { Tabs } from "./Tabs";

const { book, stages, chapters, principles } = guides;
const TABS = [["assembler", "5 Stages Assembler"], ["principles", "Systems Principles"], ["matrix", "Component Matrix"], ["chapters", "Book Chapters"]] as const;

export function AtomicPage() {
  const { links } = useContent(), [tab, setTab] = useState<string>("assembler"), panel = useRef<HTMLDivElement>(null);
  useEffect(() => engine.animatePanel(panel.current), [tab]);
  return (
    <Page kind="atomic">
      <section className="head"><div className="g"><Big as="h1">Atomic Design</Big><div className="tx"><p className="lead">{book.heroTagline}</p><div className="cta"><Btn to={links.guide}>Get the guide — $9</Btn></div></div></div></section>
      <section className="lab">
        <Tabs tabs={TABS} at={tab} onPick={setTab}><span>Brad Frost (2016) · CC BY-SA 4.0</span></Tabs>
        <div className="panel" ref={panel}>{tab === "assembler" ? <Assembler /> : tab === "principles" ? <Principles /> : tab === "matrix" ? <Matrix /> : <Chapters />}</div>
        <OtherParts open={tab} />
      </section>
    </Page>
  );
}

/** Opens a panel like every other section: heading on the left, text on the right. */
const Intro = ({ label, title, bare, children }: { label?: string; title: string; bare?: boolean; children?: ReactNode }) => (
  <div className={`g cred${bare ? " bare" : ""}`}><div>{label && <p className="s">{label}</p>}<Sub>{title}</Sub></div>{children && <div>{children}</div>}</div>
);

function Assembler() {
  const [id, setId] = useState("atoms"), x = stages.find((s) => s.id === id)!, detail = useRef<HTMLDivElement>(null);
  useEffect(() => engine.animatePanel(detail.current), [id]);
  return <>
    <Intro label="Foundational attribution &amp; credits" title="Original Work by Brad Frost (2016)">
      <p>{book.attributionNote}</p><p className="s">License: {book.license}<br />Curator: Mohit Panchal · 10+ years UI/UX craft</p>
      <div className="cta"><Btn to={book.originalUrl}>Read original book free</Btn><Btn to={book.authorUrl}>bradfrost.com</Btn></div>
    </Intro>
    <Intro bare label="Interactive architecture simulator" title="The 5 Atomic Stages in Action"><span className="tag">Stage {x.index} · {x.name}</span></Intro>
    <div className="stages">{stages.map((g) => <button type="button" key={g.id} className={g.id === id ? "on" : ""} aria-pressed={g.id === id} onClick={() => setId(g.id)}><small>{g.index}</small><strong>{g.name}</strong><small>{g.kicker}</small></button>)}</div>
    <div className="stg">
      <div ref={detail} key={id}><p className="s">{x.kicker}</p><Sub as="h3">{x.name}</Sub><p className="lead">{x.tagline}</p>
        <div className="cell"><h4 className="s">Chemistry analogy:</h4><p>{x.chemistryMetaphor}</p></div>
        <h4 className="s">My systems lens:</h4><p className="q">{x.mohitPerspective}</p>
        <div className="key"><h4 className="m">Key principle:</h4><p>{x.keyTakeaway}</p></div>
      </div>
      <div>
        <div className="demo"><div className="d-bar"><p>Live render output</p><p>Interactive component preview</p></div>{PREVIEW[id]}</div>
        <Code key={id} title={x.tokensOrCode.caption} text={x.tokensOrCode.code} />
      </div>
    </div>
    <div hidden>{stages.filter((s) => s.id !== id).map((s) => <article key={s.id}><h3>{s.name}</h3><p>{s.tagline}</p><h4>Chemistry analogy</h4><p>{s.chemistryMetaphor}</p><h4>My systems lens</h4><p>{s.mohitPerspective}</p><h4>Key principle</h4><p>{s.keyTakeaway}</p></article>)}</div>
  </>;
}

/** The tabs that are not open, as plain text in the page, so search engines can read all of them. */
const OtherParts = ({ open }: { open: string }) => (
  <div hidden>
    {open !== "principles" && principles.map((p) => <article key={p.index}><h3>{p.title}</h3><p>{p.body}</p></article>)}
    {open !== "chapters" && chapters.map((c) => <article key={c.slug}><h3>{c.title}</h3><p>{c.summary}</p><ul>{c.coreConcepts.map((x) => <li key={x}>{x}</li>)}</ul><p>{c.mohitNotes}</p></article>)}
  </div>
);

function Code({ title, text }: { title: string; text: string }) {
  const [note, setNote] = useState("Copy code");
  const copy = () => navigator.clipboard.writeText(text).then(() => setNote("Copied"), () => setNote("Could not copy"));
  return <div className="code"><div className="d-bar"><p>{title}</p><button type="button" className="chip" onClick={copy}>{note}</button></div><pre><code>{text}</code></pre></div>;
}

const SWATCHES = [["var(--accent)", "#b2ffe1"], ["var(--ink-primary)", "#212224"], ["var(--bg-canvas)", "#d2d5d9"]];
const Pill = ({ kind = "ghost", children }: { kind?: string; children: ReactNode }) => <span className={kind}>{children}</span>;

const PREVIEW: Record<string, ReactNode> = {
  atoms: <>
    <div className="a-sw">{SWATCHES.map(([name, hex]) => <div key={hex}><i style={{ background: hex }} /><span>{name}</span><small>{hex}</small></div>)}
      <div><svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="2" /><ellipse cx="12" cy="12" rx="10" ry="4" /><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" /><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" /></g></svg><span>SVG glyph atom</span><small>&lt;svg&gt;</small></div></div>
    <div className="d-row"><Pill kind="solid">Primary Button Atom</Pill><Pill kind="edge">Secondary Button Atom</Pill><Pill>Input text atom...</Pill></div>
  </>,
  molecules: <>
    <p>Atoms bonded together into single-purpose interactive units:</p><p className="a-l">Search Molecule: [Search Icon Atom] + [Input Atom] + [Action Button Atom]</p>
    <div className="a-search"><input type="text" aria-label="Search demo" placeholder="Search design systems, tokens, components..." /><Pill kind="solid">Find</Pill></div>
    <div className="d-row"><Pill>100% WCAG AA Passing</Pill><Pill>28 Living Components</Pill></div>
  </>,
  organisms: <>
    <p className="a-l">Organism: Complete Standalone Header Section</p>
    <div className="a-head"><b>MP</b><strong>Mohit Panchal</strong><span>Work</span><span>About</span><span>Tech Stack</span><span>Laws of UX</span><Pill>Theme: Dark</Pill><Pill kind="solid">Contact</Pill></div>
    <div className="d-bar"><p>Organism Status: Assembled from 4 distinct molecules &amp; 8 atoms</p><p>✓ Fully Responsive</p></div>
  </>,
  templates: <>
    <p className="a-l">Template Wireframe: Structural Layout Skeleton with Slot Architecture</p>
    <div className="a-wire"><div>[SLOT: Global Navigation Organism]</div>
      <div className="two"><div><i style={{ width: "33%" }} /><i style={{ width: "80%", height: 26 }} /><i /><i style={{ width: "66%" }} /><span>[SLOT: Hero Copy &amp; CTAs]</span></div><div>[SLOT: Media Showcase]</div></div>
      <div>[SLOT: Multi-Column Project Matrix Organism]</div></div>
  </>,
  pages: <>
    <p className="a-l">Production Page: Real Content, Real Copy, High-Fidelity Validation</p>
    <div className="a-page"><div className="d-bar"><p>PowerPack Elements Case Study Page</p><p className="live">● Live Production</p></div>
      <p className="s">Case Study · Product Design</p><h4>WordPress Addons Suite Redesign (2.6M+ Downloads)</h4>
      <p>Redesigned core plugin interface, widget catalog, and responsive visual design system, resulting in a 34% increase in user retention.</p>
      <div className="d-row"><Pill kind="solid">2.6M+ Downloads</Pill><Pill>WordPress / Elementor</Pill><Pill>UI/UX Design</Pill></div></div>
  </>,
};

const Principles = () => <>
  <Intro title="Systems Perspective: Why Page-Based Design Fails in SaaS"><p className="lead">Over 10+ years of designing complex software products, WordPress plugin suites, and enterprise design systems, one rule has proven absolute: <strong>Users do not experience pages in isolation; they experience a continuous, living ecosystem of design tokens and stateful patterns.</strong></p></Intro>
  <div className="prin">{principles.map((p) => <article key={p.index}><small>{p.index}</small><h3>{p.title}</h3><p>{p.body}</p></article>)}</div>
</>;

const COLUMNS = ["Atomic Level", "Figma Counterpart", "React / Tailwind Counterpart", "Portfolio Example"];
const ROWS = [
  ["01 Atoms", "Variables & Style Presets (Colors, Typography, Radii)", "Tailwind tokens (var(--accent)), <button>", "Button Primitive, SF Mono font scale"],
  ["02 Molecules", "Micro Components with Variants (Input field + helper text)", "Compound components (<FieldInput />, <Badge />)", "Search Form, Availability status indicator"],
  ["03 Organisms", "Large Feature Sections (Global header, card grids)", "<Header />, <ProjectCard />, <TestimonialsCarousel />", "TechStackSection, Owner CMS Sidebar"],
  ["04 Templates", "Wireframe Layout Grids with slot frames", "Layout shells with props (<AppShell />, <SiteGrid />)", "CaseStudyPage layout, Two-column Vault Template"],
  ["05 Pages", "High-Fidelity Review Mockups with production copy", "Next.js / Vite Route Components (<HomePage />)", "Live PowerPack Case Study, Live Portfolio Homepage"],
];

const Matrix = () => <>
  <Intro label="System translation" title="Mapping Atomic Hierarchy to Modern React &amp; Figma"><p className="lead">How Brad Frost&apos;s 2016 chemical taxonomy translates into contemporary 2026 production workflows.</p></Intro>
  <table><thead><tr>{COLUMNS.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{ROWS.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i} data-l={COLUMNS[i]}>{c}</td>)}</tr>)}</tbody></table>
</>;

const Chapters = () => <>
  <Intro label="Complete literary guide" title="Brad Frost’s Book: Chapter Summaries &amp; Architectural Notes"><p className="lead">A comprehensive distillation of the five book chapters published on atomicdesign.bradfrost.com.</p></Intro>
  {chapters.map((c) => <article className="chap" key={c.slug}><div><p className="s">Chapter 0{c.number}</p><h3>{c.title}</h3><Ext href={`${book.originalUrl}chapter-${c.number}/`}>Read Original Chapter</Ext></div>
    <div><p className="lead">{c.summary}</p><h4>Core concepts from Brad Frost:</h4><ul>{c.coreConcepts.map((x) => <li key={x}>{x}</li>)}</ul><h4>My production commentary:</h4><p>{c.mohitNotes}</p></div></article>)}
</>;
