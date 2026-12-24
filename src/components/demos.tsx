"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { guides } from "@/content/guides";
import type { Law } from "@/content/types";

function Bar({ note, action, onClick }: { note: ReactNode; action: string; onClick: () => void }) {
  return <div className="d-bar"><p>{note}</p><button type="button" className="chip on" onClick={onClick}>{action}</button></div>;
}
const Spans = ({ of }: { of: string[] }) => <>{of.map((x) => <span key={x}>{x}</span>)}</>;

function Proximity() {
  const [on, set] = useState(true);
  return <><Bar note={on ? "Tight inner gaps, wide outer gap → 2 clear groups" : "Equal spacing everywhere → looks like 1 flat list"} action={on ? "Break grouping (equal gaps)" : "Apply proximity grouping"} onClick={() => set(!on)} />
    <div className={`d-prox ${on ? "on" : ""}`}><div><Spans of={["Home", "Work", "About"]} /></div><div><Spans of={["Figma", "React", "CSS"]} /></div></div></>;
}

function Similarity() {
  const [on, set] = useState(true);
  return <><Bar note={on ? "Actions share one solid style; tags share one subtle style" : "Tags styled like primary buttons trick people into tapping"} action={on ? "Mix styles (bad)" : "Separate styles (good)"} onClick={() => set(!on)} />
    <div className="d-row"><span className="solid">Save draft</span><span className="solid">Publish</span><span className={on ? "ghost" : "solid"}>Status: Ready (not a button)</span></div></>;
}

function CommonRegion() {
  const [on, set] = useState(true);
  return <><Bar note={on ? "Clear container regions define status immediately" : "Remove regions and cards blend together"} action={on ? "Hide boundaries" : "Show boundaries"} onClick={() => set(!on)} />
    <div className={`d-reg ${on ? "on" : ""}`}><div><p>To Do</p><Spans of={["Wireframe hero", "Audit contrast"]} /></div><div><p>Done</p><Spans of={["Ship tokens", "Compress images"]} /></div></div></>;
}

function VonRestorff() {
  const [on, set] = useState(false);
  return <><Bar note={on ? "When every item shouts, nothing stands out" : "One isolated item draws the eye instantly"} action={on ? "Isolate just one" : "Highlight everything"} onClick={() => set(!on)} />
    <div className="d-von">{["Starter", "Team", "Recommended", "Agency", "Enterprise"].map((x, i) => <span key={x} className={on || i === 2 ? "solid" : ""}>{x}</span>)}</div></>;
}

function Fitts() {
  const [big, setBig] = useState(true), [hits, setHits] = useState(0), [ms, setMs] = useState<number | null>(null), last = useRef(0);
  useEffect(() => { last.current = Date.now(); }, []);
  const hit = () => { const t = Date.now(); setMs(t - last.current); last.current = t; setHits(hits + 1); };
  return <><Bar note={`Hits: ${hits} ${ms === null ? "" : `· Last interval: ${ms}ms`}`} action={`Target size: ${big ? "Large" : "Tiny (18px)"}`} onClick={() => setBig(!big)} />
    <div className="d-fit"><button type="button" className={`solid ${big ? "" : "tiny"}`} onClick={hit}>Tap target</button></div></>;
}

function Hick() {
  const [few, setFew] = useState(true), [plan, setPlan] = useState<string | null>(null), n = few ? 3 : 12;
  return <><Bar note={plan ? `Selected: ${plan}` : `Choose from ${n} options`} action={`Switch to ${few ? "12 choices" : "3 choices"}`} onClick={() => { setFew(!few); setPlan(null); }} />
    <div className="d-hick">{Array.from({ length: n }, (_, i) => `Plan 0${i + 1}`).map((x) => <button type="button" key={x} className={plan === x ? "solid" : ""} onClick={() => setPlan(x)}>{x}</button>)}</div></>;
}

function Parkinson() {
  const [run, setRun] = useState(false), [n, setN] = useState(10);
  useEffect(() => {
    if (!run || n <= 0) return;
    const id = setTimeout(() => setN(n - 1), 1000);
    return () => clearTimeout(id);
  }, [run, n]);
  return (
    <div className="d-time"><p>Bounded decision window</p><strong>00:{String(n).padStart(2, "0")}</strong><i style={{ transform: `scaleX(${n / 10})` }} />
      <div><button type="button" className="chip on" onClick={() => setRun(!run)}>{run ? "Pause" : "Start 10s timer"}</button><button type="button" className="chip" onClick={() => { setRun(false); setN(10); }}>Reset</button></div></div>
  );
}

function Miller() {
  const [on, set] = useState(true);
  return <><Bar note="12 digits — notice which version you can recall at a glance" action={on ? "Show unchunked" : "Chunk into groups of 4"} onClick={() => set(!on)} /><p className="d-dig">{on ? "4928 · 1730 · 4912" : "492817304912"}</p></>;
}

function Serial() {
  const [at, set] = useState(0);
  return <><div className="d-bar"><p>First and last slots command highest recall; middle slots fade.</p></div>
    <div className="d-row">{["Home (First)", "Work", "Case Studies", "Process", "Blog", "Contact (Last)"].map((x, i) => <button type="button" key={x} className={at === i ? "solid" : i && i < 5 ? "dim" : "edge"} onClick={() => set(i)}>{x}</button>)}</div></>;
}

function Zeigarnik() {
  const [done, set] = useState([0, 1]), share = Math.round((done.length / 4) * 100);
  return <><div className="d-bar"><p>Profile completion</p><p>{share}%</p></div><div className="d-prog"><i style={{ width: `${share}%` }} /></div>
    <div className="d-todo">{["Create account", "Add portfolio link", "Upload avatar", "Publish profile"].map((x, i) => {
      const ok = done.includes(i);
      return <button type="button" key={x} onClick={() => set(ok ? done.filter((d) => d !== i) : [...done, i])}><span className={ok ? "done" : ""}>{x}</span><span>{ok ? "Done" : "Open"}</span></button>;
    })}</div></>;
}

function Doherty() {
  const [ms, setMs] = useState(80), [busy, setBusy] = useState(false), [note, setNote] = useState("Click test to feel response speed"), timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const run = () => {
    setBusy(true);
    setNote("Waiting...");
    timer.current = window.setTimeout(() => { setBusy(false); setNote(`Responded in ${ms}ms ${ms <= 400 ? "(Feels instant <400ms)" : "(Feels sluggish >400ms)"}`); }, ms);
  };
  return <><div className="d-row"><button type="button" className={ms === 80 ? "solid" : ""} onClick={() => setMs(80)}>80ms (Fast)</button><button type="button" className={ms === 1400 ? "solid" : ""} onClick={() => setMs(1400)}>1400ms (Lag)</button>
    <button type="button" className="solid push" disabled={busy} onClick={run}>{busy ? "Loading..." : "Run action"}</button></div><p className="d-note" role="status">{note}</p></>;
}

function Postel() {
  const [value, set] = useState("12 Jan 2027"), clean = value.replace(/[^\da-zA-Z]/g, " ").trim();
  return <><label htmlFor="postel">Try messy spacing, slashes, or dashes:</label><input id="postel" type="text" value={value} autoComplete="off" onChange={(e) => set(e.target.value)} />
    <p className="d-note" role="status">{clean ? `Accepted & normalized: "${clean.replace(/\s+/g, "-")}"` : "Type any phone or date format (spaces, dashes, slashes)"}</p></>;
}

function Versus({ law }: { law: Law }) {
  const v = guides.versus[law.visual ?? ""];
  return v ? <div className="d-vs"><div><h4>Avoid · {v.leftLabel}</h4><p>{v.leftText}</p></div><div className="yes"><h4>Apply · {v.rightLabel}</h4><p>{v.rightText}</p></div></div> : null;
}

const DEMOS: Record<string, (p: { law: Law }) => ReactNode> = {
  proximity: Proximity, similarity: Similarity, commonregion: CommonRegion, vonrestorff: VonRestorff, fitts: Fitts, hick: Hick, parkinson: Parkinson,
  miller: Miller, serial: Serial, zeigarnik: Zeigarnik, doherty: Doherty, postel: Postel, visual: Versus,
};

/** The hands-on example for one law. */
export function Demo({ law }: { law: Law }) {
  const It = DEMOS[law.demo];
  return It ? <It law={law} /> : null;
}
