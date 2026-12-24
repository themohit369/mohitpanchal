"use client";
import { useEffect, useRef, useState } from "react";
import { guides } from "@/content/guides";
import type { Law } from "@/content/types";
import { Ext } from "@/lib/nav";
import { LAWS_INTRO } from "@/lib/routes";
import { engine } from "@/motion/engine";
import { Big, Sub } from "./bits";
import { Demo } from "./demos";
import { Page } from "./Page";
import { Tabs } from "./Tabs";

const { laws, lawCategories } = guides;
const TABS = [["explore", "Explore 21 Laws"], ["quiz", "Quick Quiz"], ["match", "Match Definition"]] as const;

export function LawsPage() {
  const [tab, setTab] = useState<string>("explore");
  return (
    <Page kind="laws">
      <section className="head"><div className="g"><Big as="h1">Laws of UX</Big>
        <div className="tx"><p className="lead">{LAWS_INTRO}</p><p>Based on <Ext href="https://lawsofux.com">Laws of UX</Ext> by <Ext href="https://jonyablonski.com">Jon Yablonski</Ext></p></div>
      </div></section>
      <section className="lab"><Tabs tabs={TABS} at={tab} onPick={setTab} /><div className="panel">{tab === "explore" ? <Explore /> : tab === "quiz" ? <div><Quiz /></div> : <div><Match /></div>}</div></section>
    </Page>
  );
}

function Explore() {
  const [query, setQuery] = useState(""), [cat, setCat] = useState("all"), [id, setId] = useState("proximity");
  const list = useRef<HTMLDivElement>(null), detail = useRef<HTMLDivElement>(null), picked = useRef(false);
  const inCat = laws.filter((l) => cat === "all" || l.category === cat), q = query.trim().toLowerCase();
  const shown = inCat.filter((l) => !q || (l.name + l.plain + l.definition).toLowerCase().includes(q));
  const law = shown.find((l) => l.id === id) ?? shown[0] ?? laws[0];

  useEffect(() => {
    engine.animatePanel(detail.current);
    if (!picked.current) return;
    picked.current = false;
    list.current?.querySelector<HTMLElement>(".on")?.focus({ preventScroll: true });
    if (engine.isNarrow) engine.scrollTo(detail.current!.getBoundingClientRect().top + scrollY - 90);
    list.current?.querySelector(".on")?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [law.id]);

  const pick = (next: string) => { picked.current = true; setId(next); };
  const step = (d: number) => {
    const i = inCat.findIndex((l) => l.id === law.id);
    setQuery("");
    pick(inCat[(i + d + inCat.length) % inCat.length].id);
    engine.scrollTo(detail.current!.getBoundingClientRect().top + scrollY - 90);
  };
  return <>
    <div className="lx-b">
      <div className="chips">{lawCategories.map((c) => <button type="button" key={c.id} className={`chip ${c.id === cat ? "on" : ""}`} onClick={() => setCat(c.id)}>{c.label}</button>)}</div>
      <input id="lawq" type="search" placeholder="Search principles..." aria-label="Search UX laws" value={query} onChange={(e) => setQuery(e.target.value)} />
    </div>
    <p className="blurb">{lawCategories.find((c) => c.id === cat)?.blurb}</p>
    <div className="lx">
      <div className="lx-l" ref={list}>{shown.length ? shown.map((l) => <button type="button" key={l.id} className={l.id === law.id ? "on" : ""} onClick={() => pick(l.id)}>{l.name}</button>) : <p>No matching principles found.</p>}</div>
      <div className="lx-d" aria-live="polite" ref={detail}><Detail key={law.id} law={law} onStep={step} /></div>
    </div>
    <OtherLaws open={law.id} />
  </>;
}

function Detail({ law: l, onStep }: { law: Law; onStep: (d: number) => void }) {
  return <>
    <Sub>{l.name}</Sub><p className="pl">{l.plain}</p>
    <div className="demo"><p className="s">Interactive demo</p><div data-demo=""><Demo law={l} /></div></div>
    <div className="two"><div><h3>Use it</h3><p>{l.designer}</p></div><div><h3>Watch out for</h3><p>{l.watchOut}</p></div></div>
    <div className="wild"><h3>In the wild</h3><p>{l.example}</p>{l.live.map((x) => <p key={x.url}><Ext href={x.url}>{x.label}</Ext></p>)}</div>
    <div className="def"><h3>Formal definition</h3><p>“{l.definition}”</p></div>
    <div className="pn"><button type="button" className="chip" onClick={() => onStep(-1)}>Previous law</button><button type="button" className="chip" onClick={() => onStep(1)}>Next law</button></div>
  </>;
}

/** The laws that are not open, as plain text in the page, so search engines can read all of them. */
const OtherLaws = ({ open }: { open: string }) => (
  <div hidden>{laws.filter((l) => l.id !== open).map((l) => (
    <article key={l.id}><h2>{l.name}</h2><p>{l.plain}</p><h3>Use it</h3><p>{l.designer}</p><h3>Watch out for</h3><p>{l.watchOut}</p><h3>In the wild</h3><p>{l.example}</p><h3>Formal definition</h3><p>{l.definition}</p></article>
  ))}</div>
);

const QUESTIONS = laws.slice(0, 8).map((law, t) => ({
  law, options: [law, ...laws.filter((x) => x.id !== law.id).slice(t % 5, (t % 5) + 3)].sort((a, b) => a.name.localeCompare(b.name)),
}));

function Quiz() {
  const [at, setAt] = useState(0), [answer, setAnswer] = useState<string | null>(null), [score, setScore] = useState(0);
  if (at >= 8) return <div className="q-end"><p className="s">Practice complete</p><h2>Score: {score} / 8</h2><button type="button" className="btn" onClick={() => { setAt(0); setScore(0); setAnswer(null); }}><span>Try again</span></button></div>;
  const { law, options } = QUESTIONS[at];
  return <>
    <div className="d-bar"><p>Question 0{at + 1} / 08</p><p>Score: {score}</p></div><p className="q-q">“{law.plain}”</p>
    <div className="q-o">{options.map((o) => <button type="button" key={o.id} disabled={!!answer} className={answer && o.id === law.id ? "right" : answer === o.id ? "wrong" : ""} onClick={() => { setAnswer(o.id); if (o.id === law.id) setScore(score + 1); }}>{o.name}</button>)}</div>
    {answer && <div className="d-bar foot"><p role="status">{answer === law.id ? "Correct!" : `Answer: ${law.name}`} · {law.credit}</p><button type="button" className="btn" onClick={() => { setAt(at + 1); setAnswer(null); }}><span>{at === 7 ? "Finish" : "Next question"}</span></button></div>}
  </>;
}

const PAIRS = laws.slice(0, 6), MEANINGS = [...PAIRS].sort((a, b) => a.plain.localeCompare(b.plain));

function Match() {
  const [held, setHeld] = useState<string | null>(null), [done, setDone] = useState<string[]>([]);
  return <>
    <div className="d-bar"><p>Matched {done.length} / 6 — Select a law on the left, then tap its plain description</p><button type="button" className="chip" onClick={() => { setDone([]); setHeld(null); }}>Reset</button></div>
    <div className="m-g">
      <div>{PAIRS.map((l) => <button type="button" key={l.id} disabled={done.includes(l.id)} className={held === l.id ? "solid" : ""} onClick={() => setHeld(l.id)}>{l.name}</button>)}</div>
      <div>{MEANINGS.map((l) => <button type="button" key={l.id} disabled={done.includes(l.id) || !held} className={done.includes(l.id) ? "right" : ""} onClick={() => { if (held === l.id) setDone([...done, l.id]); setHeld(null); }}>{l.plain}</button>)}</div>
    </div>
  </>;
}
