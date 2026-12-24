"use client";
import { useId, useRef, useState, type DragEvent, type ReactNode } from "react";
import { defaultContent } from "@/content/default";
import { picture } from "@/lib/asset";
import { useEditor } from "./SiteData";
import type { Field, Obj } from "./fields";
import { uploadFile } from "./files";
import { Icon } from "./icons";
import { useDash } from "./nav";

interface FormProps { fields: Field[]; value: Obj; onChange: (next: Obj) => void }

export function Form({ fields, value, onChange }: FormProps) {
  return <>{fields.map((f, i) => <Input key={`${f.key}-${i}`} field={f} value={value[f.key]} onChange={(v) => onChange({ ...value, [f.key]: v })} />)}</>;
}

function Input({ field: f, value, onChange }: { field: Field; value: unknown; onChange: (v: unknown) => void }) {
  const id = useId(), { draft } = useEditor(), text = String(value ?? "");
  const row = (input: ReactNode) => <div className="d-f"><label htmlFor={id}>{f.label}</label>{input}{f.hint && <small>{f.hint}</small>}</div>;
  switch (f.type) {
    case "text": return row(<input id={id} value={text} onChange={(e) => onChange(e.target.value)} />);
    case "url": return row(<input id={id} value={text} inputMode="url" placeholder="https://" onChange={(e) => onChange(e.target.value.trim())} />);
    case "area": return row(<textarea id={id} value={text} rows={Math.min(9, Math.max(2, Math.ceil(text.length / 44)))} onChange={(e) => onChange(e.target.value)} />);
    case "lines": return row(<textarea id={id} rows={3} value={((value as string[]) ?? []).join("\n")} onChange={(e) => onChange(e.target.value.split("\n"))} />);
    case "paragraphs": return row(<Paragraphs id={id} value={(value as string[]) ?? []} onChange={onChange} />);
    case "tags": return row(<Tags id={id} value={(value as string[]) ?? []} onChange={onChange} />);
    case "image": return row(<ImageInput id={id} value={text} onChange={onChange} />);
    case "file": return row(<FileInput id={id} value={text} kind="pdf" onChange={onChange} />);
    case "switch": return <label className="d-sw"><span>{f.label}</span><input type="checkbox" role="switch" checked={!!value} onChange={(e) => onChange(e.target.checked)} /></label>;
    case "select": return row(<select id={id} value={text} onChange={(e) => onChange(e.target.value)}>{f.options(draft).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>);
    case "color": return row(<Color id={id} value={text} onChange={onChange} />);
    case "group": return <fieldset className="d-g">{f.label && <legend>{f.label}</legend>}<Form fields={f.fields} value={(value as Obj) ?? {}} onChange={onChange} /></fieldset>;
    case "list": return <List field={f} value={(value as Obj[]) ?? []} onChange={onChange} />;
  }
}

/** One text box; an empty line starts a new paragraph. */
function Paragraphs({ id, value, onChange }: { id: string; value: string[]; onChange: (v: string[]) => void }) {
  const [text, setText] = useState(value.join("\n\n")), sent = useRef(value);
  if (sent.current !== value) { sent.current = value; const next = value.join("\n\n"); if (next !== split(text).join("\n\n")) setText(next); }
  return <><textarea id={id} rows={9} value={text} onChange={(e) => { setText(e.target.value); onChange(split(e.target.value)); }} /><small>Leave an empty line between paragraphs.</small></>;
}
const split = (t: string) => t.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

function Tags({ id, value, onChange }: { id: string; value: string[]; onChange: (v: string[]) => void }) {
  const [text, setText] = useState("");
  const add = () => {
    const fresh = text.split(",").map((s) => s.trim()).filter((s, i, all) => s && all.indexOf(s) === i && !value.includes(s));
    if (fresh.length) onChange([...value, ...fresh]);
    setText("");
  };
  return (
    <div className="d-tags">
      {value.map((v) => <span key={v}>{v}<button type="button" aria-label={`Remove ${v}`} onClick={() => onChange(value.filter((x) => x !== v))}><Icon name="close" /></button></span>)}
      <input id={id} value={text} placeholder="Add one" onChange={(e) => setText(e.target.value)} onBlur={add} onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(); }
        if (e.key === "Backspace" && !text && value.length) onChange(value.slice(0, -1));
      }} />
    </div>
  );
}

export function Color({ id, value, onChange }: { id?: string; value: string; onChange: (v: string) => void }) {
  const [text, setText] = useState(value), seen = useRef(value);
  if (seen.current !== value) { seen.current = value; setText(value); }
  return (
    <span className="d-col">
      <input type="color" value={value} aria-label="Pick a colour" onChange={(e) => onChange(e.target.value)} />
      <input id={id} value={text} maxLength={7} spellCheck={false} onChange={(e) => { setText(e.target.value); if (/^#[0-9a-f]{6}$/i.test(e.target.value)) onChange(e.target.value); }} onBlur={() => setText(value)} />
    </span>
  );
}

/** Every picture that ships with the site, for "Choose from site". */
const SITE_PICTURES = [...new Set(JSON.stringify(defaultContent).match(/"[\w-]+\.webp"/g)!.map((s) => s.slice(1, -1)))];

/** `builtIn`: the picture shown is the site's own fallback, so there is nothing to remove. */
export function ImageInput({ id, value, builtIn, onChange }: { id: string; value: string; builtIn?: boolean; onChange: (v: string) => void }) {
  const [pick, setPick] = useState(false);
  return (
    <div className="d-img">
      {value ? <span className="d-now"><img src={picture(value)} alt="" /></span> : <span className="d-none">No picture</span>}
      <Upload id={id} kind="image" accept="image/*" onDone={onChange} />
      <button type="button" className="d-b" aria-expanded={pick} onClick={() => setPick(!pick)}>Choose from site</button>
      {value && !builtIn && <button type="button" className="d-b" onClick={() => onChange("")}>Remove</button>}
      {pick && <div className="d-pick">{SITE_PICTURES.map((p) => <button type="button" key={p} aria-label={p.replace(/[-.]|webp/g, " ")} aria-pressed={p === value} onClick={() => { onChange(p); setPick(false); }}><img src={picture(p)} alt="" loading="lazy" /></button>)}</div>}
    </div>
  );
}

export function FileInput({ id, value, kind, onChange }: { id: string; value: string; kind: "pdf" | "font"; onChange: (v: string) => void }) {
  const own = /^(\/_blob|\/media|data:)/.test(value);
  return (
    <div className="d-img">
      {kind === "pdf" && !own && <input id={id} value={value} inputMode="url" onChange={(e) => onChange(e.target.value.trim())} />}
      {own && <span className="d-none">Your file is in use</span>}
      <Upload id={own ? id : undefined} kind={kind} accept={kind === "pdf" ? "application/pdf" : ".woff2,.woff,.ttf,.otf"} onDone={onChange} />
      {own && <button type="button" className="d-b" onClick={() => onChange(kind === "pdf" ? defaultContent.links.resume : "")}>Remove</button>}
    </div>
  );
}

function Upload({ id, kind, accept, onDone }: { id?: string; kind: "image" | "pdf" | "font"; accept: string; onDone: (v: string) => void }) {
  const { store } = useEditor(), [busy, setBusy] = useState(false), [error, setError] = useState(""), input = useRef<HTMLInputElement>(null);
  const take = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setError("");
    try { onDone(await uploadFile(store, file, kind)); } catch (e) { setError(e instanceof Error ? e.message : "The upload did not work. Try again."); }
    setBusy(false);
    if (input.current) input.current.value = "";
  };
  return <><button type="button" id={id} className="d-b" disabled={busy} onClick={() => input.current?.click()}><Icon name="up" />{busy ? "Uploading" : "Upload"}</button><input ref={input} type="file" accept={accept} hidden onChange={(e) => void take(e.target.files?.[0])} />{error && <small className="d-err" role="alert">{error}</small>}</>;
}

/** Asks for a second click instead of a pop-up. */
export function Delete({ label = "Delete", sure = "Click again to delete", onDelete }: { label?: string; sure?: string; onDelete: () => void }) {
  const [armed, setArmed] = useState(false);
  return <button type="button" className={`d-b ${armed ? "d-red" : ""}`} onBlur={() => setArmed(false)} onClick={() => (armed ? (setArmed(false), onDelete()) : setArmed(true))}>{armed ? sure : label}</button>;
}

/** Drag to a new place with the mouse. The arrow buttons do the same for touch and keyboard. */
export function useDrag(move: (from: number, to: number) => void) {
  const [at, setAt] = useState<number | null>(null), [held, setHeld] = useState<number | null>(null);
  return {
    at,
    handle: (i: number) => ({ onPointerDown: () => setHeld(i), onPointerUp: () => setHeld(null) }),
    row: (i: number) => ({
      draggable: held === i || at !== null,
      onDragStart: (e: DragEvent) => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", String(i)); setAt(i); },
      onDragOver: (e: DragEvent) => { if (at === null) return; e.preventDefault(); if (at !== i) { move(at, i); setAt(i); } },
      onDrop: (e: DragEvent) => { if (at !== null) e.preventDefault(); },
      onDragEnd: () => { setAt(null); setHeld(null); },
    }),
  };
}
export function moved<T>(list: T[], from: number, to: number): T[] { const next = [...list]; next.splice(to, 0, ...next.splice(from, 1)); return next; }

type ListField = Extract<Field, { type: "list" }>;
export function List({ field: f, value, onChange }: { field: ListField; value: Obj[]; onChange: (v: Obj[]) => void }) {
  const { added } = useDash(), { draft } = useEditor(), [open, setOpen] = useState<number | null>(added === f.key ? value.length - 1 : null);
  const drag = useDrag((from, to) => { setOpen(null); onChange(moved(value, from, to)); });
  const step = (i: number, d: number) => { onChange(moved(value, i, i + d)); setOpen((o) => (o === i ? i + d : o === i + d ? i : o)); };
  const add = (item: Obj, at = value.length) => { onChange([...value.slice(0, at), item, ...value.slice(at)]); setOpen(at); };
  return (
    <div className="d-l">
      {f.label && <h3>{f.label}</h3>}
      {value.map((item, i) => {
        const keep = f.keep?.(item, draft) ?? "";
        return (
          <div key={i} className={`d-i ${open === i ? "on" : ""} ${drag.at === i ? "held" : ""}`} {...drag.row(i)}>
            <div className="d-r">
              <span className="d-grip" title="Drag to move" {...drag.handle(i)}><Icon name="grip" /></span>
              <button type="button" className="d-t" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>{f.image && (item[f.image] ? <img src={picture(String(item[f.image]))} alt="" /> : <i />)}<span>{f.title(item)}</span></button>
              <button type="button" className="d-m" aria-label="Move up" disabled={!i} onClick={() => step(i, -1)}><Icon name="up" /></button>
              <button type="button" className="d-m" aria-label="Move down" disabled={i === value.length - 1} onClick={() => step(i, 1)}><Icon name="down" /></button>
              <span className="d-chev"><Icon name="open" /></span>
            </div>
            {open === i && <div className="d-o">
              <Form fields={f.fields} value={item} onChange={(next) => onChange(value.map((v, k) => (k === i ? next : v)))} />
              <div className="d-a">
                <button type="button" className="d-b" onClick={() => add({ ...structuredClone(item), ...("id" in item ? { id: f.make().id } : {}) }, i + 1)}>Duplicate</button>
                {keep ? <small>{keep}</small> : <Delete onDelete={() => { onChange(value.filter((_, k) => k !== i)); setOpen(null); }} />}
              </div>
            </div>}
          </div>
        );
      })}
      <button type="button" className="d-b d-add" onClick={() => add(f.make())}><Icon name="plus" />{f.add}</button>
    </div>
  );
}
