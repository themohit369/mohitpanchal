"use client";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { SiteContent } from "@/content/types";
import { ConflictError } from "@/lib/store/types";
import { SECTIONS, type Obj } from "./fields";
import { Delete, Form } from "./Form";
import { Icon, type IconName } from "./icons";
import { NavContext, useDash } from "./nav";
import { Overview } from "./Overview";
import { Cases, History, LookScreen, Seo, Work } from "./screens";
import { useEditor } from "./SiteData";

/** The first step only keeps casual visitors out. Who may save is decided by the store's own sign-in and rules. */
const PIN = "0000", PASSED = "dash-open";

interface Item { id: IconName; name: string; screen?: () => ReactNode; count?: (c: SiteContent) => number }
const MENU: { name: string; items: Item[] }[] = [
  { name: "", items: [{ id: "overview", name: "Overview", screen: () => <Overview /> }] },
  { name: "Content", items: [
    { id: "work", name: "Projects", screen: () => <Work />, count: (c) => c.projects.length },
    { id: "cases", name: "Case studies", screen: () => <Cases />, count: (c) => Object.keys(c.cases).length },
    { id: "quotes", name: "Testimonials", count: (c) => c.quotes.length },
    { id: "tools", name: "Tools", count: (c) => c.tools.reduce((n, g) => n + g.tools.length, 0) },
    { id: "links", name: "Links and resume" },
  ] },
  { name: "Pages", items: [{ id: "home", name: "Home page text" }, { id: "about", name: "About page" }, { id: "images", name: "Main pictures" }, { id: "legal", name: "Legal and privacy" }] },
  { name: "Design", items: [{ id: "look", name: "Fonts and colours", screen: () => <LookScreen /> }] },
  { name: "Site", items: [{ id: "seo", name: "Google and Analytics", screen: () => <Seo /> }, { id: "history", name: "History and backup", screen: () => <History /> }] },
];
const ITEMS = MENU.flatMap((g) => g.items);

export default function Dashboard() {
  const { open } = useEditor(), [inside, setInside] = useState(false);
  useEffect(() => { try { setInside(sessionStorage.getItem(PASSED) === "1"); } catch { /* private window */ } }, []);
  if (!open) return null;
  return <div id="dash" role="dialog" aria-modal="true" aria-label="Dashboard" data-lenis-prevent="">{inside ? <Gate><Panel /></Gate> : <Pin onPass={() => { try { sessionStorage.setItem(PASSED, "1"); } catch { /* private window */ } setInside(true); }} />}</div>;
}

/** The quiet screen before the dashboard: password, sign-in and messages. */
function Door({ children }: { children: ReactNode }) {
  const { setOpen } = useEditor();
  return (
    <div className="d-door">
      <h1>Dashboard</h1>
      <div className="d-door-in">{children}</div>
      <button type="button" className="d-back" onClick={() => setOpen(false)}>Back to site</button>
    </div>
  );
}

function Pin({ onPass }: { onPass: () => void }) {
  const [pin, setPin] = useState(""), [wrong, setWrong] = useState(false);
  return (
    <Door>
      <form className={wrong ? "d-bad" : ""} onSubmit={(e) => { e.preventDefault(); if (pin === PIN) onPass(); else { setWrong(true); setPin(""); } }}>
        <label htmlFor="d-pin" className="d-lab">Password</label>
        <input id="d-pin" type="password" inputMode="numeric" autoComplete="off" autoFocus value={pin} aria-describedby="d-pin-e" onChange={(e) => { setPin(e.target.value); setWrong(false); }} />
        <small id="d-pin-e" className="d-err" role="alert">{wrong && "Wrong password. Try again."}</small>
        <button className="d-b d-main">Open</button>
      </form>
    </Door>
  );
}

/** What went wrong with the Google window, in plain words. */
const SIGN_IN_ERRORS: Record<string, string> = {
  "auth/popup-blocked": "The browser blocked the Google window. Allow pop-ups for this site, then try again.",
  "auth/popup-closed-by-user": "The Google window was closed before the sign-in finished. Try again.",
  "auth/cancelled-popup-request": "The Google window was closed before the sign-in finished. Try again.",
  "auth/unauthorized-domain": "Firebase does not allow sign-in on this address. Add it under Authentication, Settings, Authorized domains.",
  "auth/operation-not-allowed": "Google sign-in is off in Firebase. Turn it on under Authentication, Sign-in method.",
  "auth/network-request-failed": "Google could not be reached. Check your connection, or pause your ad blocker, then try again.",
};
const signInError = (e: unknown) => {
  const code = (e as { code?: string })?.code ?? "";
  return SIGN_IN_ERRORS[code] ?? `The sign-in did not finish. Try again.${code && ` (${code})`}`;
};

/** Lets only the owner through, and starts from the newest saved version. */
function Gate({ children }: { children: ReactNode }) {
  const { store, sync } = useEditor(), [state, setState] = useState<"check" | "ok" | "no" | string>("check"), [problem, setProblem] = useState(""), started = useRef(false);
  const check = async () => {
    try {
      if (!(await store.isOwner())) {
        const email = await store.account?.();
        if (email) setProblem(`${email} cannot edit this site. Choose the owner's Google account.`);
        return setState("no");
      }
      await sync();
      setState("ok");
    } catch (e) { setState(e instanceof ConflictError ? e.message : (e as { code?: string })?.code === "permission-denied" ? "Firebase does not allow this yet. Add firestore-additions.rules to the Firestore rules in the Firebase console, then try again." : "The saved content could not be loaded. Check your connection and try again."); }
  };
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void check();
  });
  if (state === "ok") return children;
  return (
    <Door>
      <div role="status">
        {state === "check" && <p>Checking</p>}
        {state === "no" && (store.signIn
          ? <><p>Sign in with the owner&apos;s Google account to edit the site.</p>{problem && <p className="d-err">{problem}</p>}<button type="button" className="d-b d-main" onClick={() => { setProblem(""); void store.signIn!().then(check, (e) => setProblem(signInError(e))); }}>Sign in with Google</button></>
          : <p>Only the owner of this site can edit it.</p>)}
        {!["check", "no"].includes(state) && <><p className="d-err">{state}</p><button type="button" className="d-b" onClick={() => { setState("check"); void check(); }}>Try again</button></>}
      </div>
    </Door>
  );
}

function Panel() {
  const editor = useEditor(), { draft, change, dirty, store } = editor;
  const [at, setAt] = useState<IconName>("overview"), [added, setAdded] = useState(""), [visit, setVisit] = useState(0), [menu, setMenu] = useState(false);
  const [saving, setSaving] = useState(false), [note, setNote] = useState<{ text: string; bad?: boolean } | null>(null), body = useRef<HTMLDivElement>(null);
  const here = ITEMS.find((i) => i.id === at)!, plain = SECTIONS.find((s) => s.id === at);

  const save = async () => {
    if (saving || !dirty) return;
    setSaving(true);
    setNote(null);
    try { await editor.save(); setNote({ text: store.reach === "browser" ? "Saved in this browser only" : "Saved for everyone" }); } catch (e) {
      setNote({ text: e instanceof ConflictError ? e.message : `Not saved. ${e instanceof Error ? e.message : "Try again."}`, bad: true });
    }
    setSaving(false);
  };
  const latest = useRef(save);
  useEffect(() => { latest.current = save; });
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") { e.preventDefault(); void latest.current(); }
      if (e.key === "Escape") setMenu(false);
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
  useEffect(() => { if (!note || note.bad) return; const t = setTimeout(() => setNote(null), 4000); return () => clearTimeout(t); }, [note]);

  const go = useCallback((id: string, list = "") => {
    setAt(id as IconName);
    setAdded(list);
    setVisit((v) => v + 1);
    setMenu(false);
    body.current?.scrollTo(0, 0);
  }, []);
  const nav = useMemo(() => ({ go, added }), [go, added]);
  const update = (next: Obj) => {
    const old = draft as unknown as Obj;
    for (const k of Object.keys(next)) if (next[k] !== old[k]) change(k as keyof SiteContent, next[k] as never);
  };

  return (
    <NavContext value={nav}>
      <div className="d-app">
        <Side at={at} open={menu} close={() => setMenu(false)} />
        <header className="d-top">
          <button type="button" className="d-m d-burger" aria-label="Open menu" aria-expanded={menu} onClick={() => setMenu(true)}><Icon name="menu" /></button>
          <h1 key={at}>{here.name}</h1>
          <p role="status" className={note?.bad ? "d-err" : ""}>{dirty && !note?.bad && <i className="d-dot" />}<span>{(note && (note.bad || !dirty) ? note.text : null) ?? (dirty ? "You have unsaved changes" : "All changes saved")}</span></p>
          {dirty && <Delete label="Discard" sure="Click again to discard" onDelete={editor.discard} />}
          <button type="button" className={`d-b d-main ${note && !note.bad && !dirty ? "done" : ""}`} disabled={!dirty || saving} onClick={() => void save()}>{note && !note.bad && !dirty && <Icon name="check" />}{saving ? "Saving" : "Save"}</button>
        </header>
        <div className="d-body" ref={body}>
          <div className="d-in" key={`${at}-${visit}`}>
            {store.reach === "browser" && <p className="d-warn"><Icon name="warn" /><span>Firebase is not connected yet, so changes stay in this browser. Visitors won&apos;t see them.</span></p>}
            {plain ? <Form fields={plain.fields} value={draft as unknown as Obj} onChange={update} /> : here.screen?.()}
          </div>
        </div>
      </div>
    </NavContext>
  );
}

function Side({ at, open, close }: { at: IconName; open: boolean; close: () => void }) {
  const { draft, dirty, discard, setOpen } = useEditor(), list = useRef<HTMLElement>(null), mark = useRef<HTMLSpanElement>(null);
  // The light block slides to the open section.
  useLayoutEffect(() => {
    const on = list.current?.querySelector<HTMLElement>("[aria-current]");
    if (on && mark.current) mark.current.style.transform = `translateY(${on.offsetTop}px)`;
    on?.scrollIntoView({ block: "nearest" });
  }, [at]);
  return (
    <>
      {open && <button type="button" className="d-shade" aria-label="Close menu" onClick={close} />}
      <aside className={`d-side ${open ? "open" : ""}`}>
        <p className="d-brand"><b>{draft.site.name}</b><span className="d-lab">Dashboard</span></p>
        <nav className="d-nav" aria-label="Dashboard sections" ref={list}>
          <span className="d-mark" ref={mark} aria-hidden="true" />
          {MENU.map((g) => <div key={g.name}>{g.name && <p className="d-lab">{g.name}</p>}{g.items.map((i) => <NavItem key={i.id} item={i} on={i.id === at} />)}</div>)}
        </nav>
        <div className="d-leave">{dirty
          ? <Delete label="Back to site" sure="Leave without saving" onDelete={() => { discard(); setOpen(false); }} />
          : <button type="button" className="d-b" onClick={() => setOpen(false)}><Icon name="exit" />Back to site</button>}</div>
      </aside>
    </>
  );
}

function NavItem({ item, on }: { item: Item; on: boolean }) {
  const { draft } = useEditor(), { go } = useDash();
  return <button type="button" aria-current={on ? "page" : undefined} onClick={() => go(item.id)}><Icon name={item.id} /><span>{item.name}</span>{item.count && <small>{String(item.count(draft)).padStart(2, "0")}</small>}</button>;
}
