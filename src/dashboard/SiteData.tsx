"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { defaultContent } from "@/content/default";
import type { SiteContent } from "@/content/types";
import { ContentContext } from "@/lib/content";
import { withSaved } from "@/lib/content-merge";
import { ConflictError, type Saved, type Store } from "@/lib/store/types";
import { engine } from "@/motion/engine";

interface Editor {
  store: Store;
  open: boolean;
  setOpen: (open: boolean) => void;
  /** This person has used the dashboard here, so the footer can link to it. */
  known: boolean;
  draft: SiteContent;
  /** Changes one part of the draft. The site follows after Save. */
  change: <K extends keyof SiteContent>(key: K, value: SiteContent[K]) => void;
  replace: (data: Partial<SiteContent>) => void;
  dirty: boolean;
  discard: () => void;
  save: () => Promise<void>;
  /** Gets the newest saved version before editing starts. */
  sync: () => Promise<void>;
}
const EditorContext = createContext<Editor | null>(null);
export const useEditor = () => useContext(EditorContext)!;

const KNOWN = "dash-used";
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
/** Only the parts that differ from the built-in content are saved. */
export function changedParts(content: SiteContent): Partial<SiteContent> {
  return Object.fromEntries(Object.entries(content).filter(([k, v]) => !same(v, defaultContent[k as keyof SiteContent])));
}

interface Props { saved?: Partial<SiteContent> | null; store: Store; children: ReactNode }

/** Holds the content shown on the site and, while the dashboard is open, the owner's draft. */
export function SiteData({ saved, store, children }: Props) {
  const [live, setLive] = useState(() => withSaved(saved)), [draft, setDraft] = useState(live);
  const [shown, setShown] = useState({ content: live, revision: 0 });
  const [open, setOpenState] = useState(false), rev = useRef(0), touched = useRef(false);

  const show = useCallback((content: SiteContent) => {
    setShown((s) => ({ content, revision: s.revision + 1 }));
  }, []);
  const take = useCallback((s: Saved | null) => {
    rev.current = s?.rev ?? 0;
    const next = withSaved(s?.data);
    touched.current = false;
    setLive(next);
    setDraft(next);
    return next;
  }, []);

  // Edits kept in this browser are not in the HTML the server sent, so they are added after load.
  const late = store.reach === "browser" || saved === undefined;
  useEffect(() => {
    if (late) void store.load().then((s) => { if (s && !touched.current && s.rev > rev.current) show(take(s)); }, () => {});
  }, [late, store, show, take]);

  const [known, setKnown] = useState(false);
  useEffect(() => {
    if (open) { try { localStorage.setItem(KNOWN, "1"); } catch { /* private window */ } setKnown(true); return; }
    let used = false;
    try { used = localStorage.getItem(KNOWN) === "1"; } catch { /* private window */ }
    if (used) setKnown(true); else if (store.reach === "everyone" && !store.signIn) void store.isOwner().then(setKnown, () => {});
  }, [open, store]);

  const edit = useCallback((next: (d: SiteContent) => SiteContent) => { touched.current = true; setDraft(next); }, []);

  const setOpen = useCallback((next: boolean) => {
    engine.setEditing(next);
    engine.lock(next);
    setOpenState(next);
    setShown((s) => ({ ...s, revision: s.revision + 1 }));
  }, []);

  const dirty = useMemo(() => !same(draft, live), [draft, live]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  const editor = useMemo<Editor>(() => ({
    store, open, setOpen, known, draft, dirty,
    change: (key, value) => edit((d) => ({ ...d, [key]: value })),
    replace: (data) => edit(() => withSaved(data)),
    discard: () => { touched.current = false; setDraft(live); show(live); },
    async save() {
      const done = await store.save(changedParts(draft), rev.current);
      rev.current = done.rev;
      setLive(draft);
      show(draft);
    },
    async sync() {
      const s = await store.load();
      if (dirty) { if ((s?.rev ?? 0) !== rev.current) throw new ConflictError(); return; }
      const next = take(s);
      if (!same(next, live)) show(next);
    },
  }), [store, open, setOpen, known, draft, dirty, live, edit, show, take]);

  return <EditorContext value={editor}><ContentContext value={shown}>{children}</ContentContext></EditorContext>;
}
