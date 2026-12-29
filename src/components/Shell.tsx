"use client";
import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode, useSyncExternalStore } from "react";
import gsap from "gsap";
import { picture } from "@/lib/asset";
import { useEditor } from "@/dashboard/SiteData";
import { useContent } from "@/lib/content";
import { Btn, Ext, Go, NavContext } from "@/lib/nav";
import { engine } from "@/motion/engine";
import { sound } from "@/motion/sound";
import { useCurrent, vars } from "./bits";
import { Inspect } from "./Inspect";
import { LookStyle } from "./LookStyle";
import { ProjectPreview } from "./ProjectPreview";
import { PreviewContext } from "./Work";

const COLUMNS = Array.from({ length: 12 }, (_, i) => <i key={i} />);
const MENU = [["Home", "/"], ["Work", "/work"], ["Laws of UX", "/laws-of-ux"], ["Atomic Design", "/atomic-design"], ["About", "/about"], ["Contact", "#contact"]];
export const workMail = (email: string) => `mailto:${email}?subject=Work%20Enquiry`;

interface Props {
  path: string;
  href: (to: string) => string;
  push: (to: string) => void;
  /** The dashboard, when it is open. */
  panel?: ReactNode;
  children: ReactNode;
}

/** Everything around a page: loader, grid lines, header, menu, footer, page-change bars and the project preview. */
export function Shell({ path, href, push, panel, children }: Props) {
  const { site, sections } = useContent();
  const [loading, setLoading] = useState(true), [menu, setMenu] = useState(false), [project, setProject] = useState<string | null>(null);
  const nav = useMemo(() => ({ path, href }), [path, href]);
  const closeMenu = useCallback(() => setMenu(false), []);

  useEffect(() => engine.connect(push, closeMenu), [push, closeMenu]);
  useEffect(() => {
    void engine.start({ loader: sections.loader, glass: sections.glass, images: [picture(site.heroImage)] }, () => { setLoading(false); });
    // Only the first load matters; later changes to these settings apply on the next visit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <NavContext value={nav}>
      <PreviewContext value={setProject}>
        <LookStyle />
        <div inert={!!panel}>
        <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById("main")?.focus(); }}>Skip to content</a>
        {loading && <div id="load" role="status" aria-label="Loading"><div className="cols" aria-hidden="true">{COLUMNS}</div><div className="g"><span className="n d1">000</span><p className="m">{site.name}<br />UI/UX Designer</p></div></div>}
        {/* Hidden grid lines still come up with Inspect, which has its own grid. */}
        <div id="lines" className={sections.gridLines ? undefined : "off"} aria-hidden="true">{COLUMNS}</div>
        {sections.grain && <div id="grain" aria-hidden="true" />}
        <div id="haze" aria-hidden="true" />
        <Header menu={menu} setMenu={setMenu} />
        <Menu open={menu} close={closeMenu} />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer />
        <div id="wipe" aria-hidden="true"><div className="cols">{COLUMNS}</div></div>
        <ProjectPreview id={project} onChange={setProject} />
        </div>
        {panel}
      </PreviewContext>
    </NavContext>
  );
}

function NavLink({ to, children }: { to: string; children: string }) {
  return <Go to={to} aria-current={useCurrent(to) === undefined ? undefined : "page"} onPointerEnter={(e) => engine.type(e.currentTarget)}>{children}</Go>;
}

const INDIA = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });

/** Five quick clicks or taps on the time open the dashboard, so no link or address gives it away. */
const TAPS = 5, TAP_GAP = 1000;

/** The time in India. Filled in after load, because the server cannot know when the page is read. */
function Clock() {
  const [now, setNow] = useState(""), { setOpen } = useEditor(), taps = useRef({ count: 0, at: 0 });
  const tap = (e: MouseEvent) => {
    const t = taps.current, time = e.timeStamp;
    t.count = time - t.at < TAP_GAP ? t.count + 1 : 1;
    t.at = time;
    if (t.count === TAPS) { t.count = 0; setOpen(true); }
  };
  useEffect(() => {
    let id = 0;
    const tick = () => { setNow(INDIA.format(new Date())); id = window.setTimeout(tick, 1000 - (Date.now() % 1000) + 5); };
    tick();
    return () => clearTimeout(id);
  }, []);
  return now && <time className="clock" onClick={tap} aria-label={`Time in India ${now.slice(0, 5)}`}>{now} <span>UTC+5:30</span></time>;
}

/** Turns the interaction sounds on and off. They are on again after every reload. */
function SoundButton() {
  const on = useSyncExternalStore(sound.watch, sound.state, () => true);
  useEffect(() => sound.start(), []);
  return <button type="button" id="snd" aria-pressed={on} aria-label="Sound" onClick={() => sound.toggle()}><span>Sound</span><i aria-hidden="true"><b /><b /><b /><b /></i></button>;
}

function Header({ menu, setMenu }: { menu: boolean; setMenu: (v: boolean) => void }) {
  const { site, sections } = useContent();
  return (
    <header id="top" className="m" style={menu ? { color: "var(--paper)" } : undefined}>
      <div className="brand-t"><Go className="brand" to="/">{site.name}</Go><Clock /></div>
      <nav aria-label="Main">
        <NavLink to="/work">Work</NavLink><NavLink to="/laws-of-ux">Laws of UX</NavLink><NavLink to="/atomic-design">Atomic Design</NavLink><NavLink to="/about">About</NavLink>
        {sections.inspect && <Inspect />}
        {sections.sound && <SoundButton />}
        <Go className="btn" to="#contact">Let&apos;s talk</Go>
        <button type="button" id="burger" className="btn" aria-expanded={menu} aria-controls="menu" onClick={() => setMenu(!menu)} style={menu ? { background: "var(--paper)", color: "var(--ink)", boxShadow: "none" } : undefined}>{menu ? "Close" : "Menu"}</button>
      </nav>
    </header>
  );
}

function Menu({ open, close }: { open: boolean; close: () => void }) {
  const { links } = useContent(), host = useRef<HTMLDivElement>(null), first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const m = host.current!, duration = engine.calm ? 0 : 0.7;
    engine.lock(open);
    gsap.to(m, {
      clipPath: open ? "inset(0 0 0% 0)" : "inset(0 0 100% 0)", duration, ease: "expo.inOut", overwrite: true,
      onStart: () => { m.style.visibility = "visible"; }, onComplete: () => { if (!open) m.style.visibility = "hidden"; },
    });
    if (!open) return;
    if (!engine.calm) gsap.fromTo(m.querySelectorAll("li a"), { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, delay: 0.15, stagger: 0.04, ease: "expo.out" });
    m.style.visibility = "visible";
    m.querySelector<HTMLElement>("li a")!.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { close(); document.getElementById("burger")?.focus(); } };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [open, close]);
  return (
    <div id="menu" ref={host} aria-hidden={!open} inert={!open}>
      <ul>{MENU.map(([t, to]) => <li key={to}><Go to={to}>{t}</Go></li>)}</ul>
      <p className="m">{links.social.filter((s) => s.name && s.href).map((s, i) => <Ext key={i} href={s.href}>{s.name}</Ext>)}</p>
    </div>
  );
}

function Footer() {
  const { links, site } = useContent();
  // The links fill columns of three. After nine the three columns grow together, so any number keeps the layout. Phones have two columns.
  const list = [...links.social, ...links.footer].filter((l) => l.name && l.href), n = list.length;
  return (
    <footer id="foot" data-ink="">
      <div className="g">
        <div className="fl"><a className="mail" href={`mailto:${links.email}`}>{links.email}</a><div className="cta"><Btn to={workMail(links.email)}>Let&apos;s Connect</Btn>{links.contra && <Btn to={links.contra}>Hire me on Contra</Btn>}</div></div>
        <div className="fl fl-l m" style={vars({ "--r": Math.max(3, Math.ceil(n / 3)), "--rm": Math.max(1, Math.ceil(n / 2)) })}>{list.map((l, i) => <Ext key={i} href={l.href}>{l.name}</Ext>)}</div>
        <div className="fl m"><Go to="/legal-notice">Legal notice</Go><Go to="/privacy-policy">Privacy policy</Go></div>
      </div>
      <h2 className="hey" id="contact"><span className="ln"><span>{site.footerHeading}</span></span></h2>
    </footer>
  );
}
