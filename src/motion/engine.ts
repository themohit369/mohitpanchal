import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";
import type MatterNS from "matter-js";
import type { PageKind } from "@/lib/routes";
import type { Glass } from "./glass";
import type { Liquid } from "./liquid";
import { clamp, mix } from "./math";
import { createPit, type Pit } from "./pit";
import { createReel, type Reel } from "./reel";
import { sound } from "./sound";
import { rise, splitLines, typeIn, type Split } from "./text";

const $ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const pause = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms));
const samePage = (a: string, b: string) => (a.replace(/\/$/, "") || "/") === (b.replace(/\/$/, "") || "/");

export interface StartOptions { loader: boolean; glass: boolean; images: string[] }

/**
 * All page motion in one place: smooth scroll, headline and label motion, picture reveals,
 * the paper-to-ink background, the tool pile and the page change. React renders the pages;
 * the engine animates what is on screen and cleans up when a page leaves.
 */
class SiteEngine {
  /** True when the visitor asked for less motion, or while the dashboard is open. */
  calm = false;
  private reduced = false;
  private editing = false;
  private started = false;
  private lenis: Lenis | null = null;
  private glass: Glass | null = null;
  private Liquid: typeof Liquid | null = null;
  private name: Liquid | null = null;
  private hello: Liquid | null = null;
  private matter: typeof MatterNS | null = null;
  private ctx: gsap.Context | null = null;
  private pit: Pit | null = null;
  private reels: Reel[] = [];
  private views: IntersectionObserver[] = [];
  private main: HTMLElement | null = null;
  private kind: PageKind = "home";
  private path = "/";
  private push: (to: string) => void = () => {};
  private onMenu: () => void = () => {};
  private arrived: (() => void) | null = null;
  private busy = false;
  private leaving = false;
  private scrollMemory: Record<string, number> = {};
  private width = 0;
  private height = 0;
  private velocity = 0;
  private lastY = 0;

  get isNarrow() { return this.width <= 820; }

  connect(push: (to: string) => void, closeMenu: () => void) { this.push = push; this.onMenu = closeMenu; }

  /** Runs once, behind the loader. */
  async start(o: StartOptions, loaderGone: () => void) {
    if (this.started) return;
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    history.scrollRestoration = "manual";
    this.reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.calm = this.reduced || this.editing;
    const root = document.documentElement;
    root.classList.toggle("calm", this.calm);
    this.width = root.clientWidth;
    this.height = innerHeight;

    const load = $("#load"), count = load && $(".n", load);
    const fonts = Promise.all([document.fonts.load('500 40px "Inter Tight"'), document.fonts.load('20px "Geist Pixel"')]).then(() => document.fonts.ready).catch(() => {});
    const jobs: Promise<unknown>[] = [fonts];
    if (!this.reduced) {
      // The tool pile is far down the page, so nobody waits for it.
      void import("matter-js").then((m) => { this.matter = m.default; if (this.started) this.startPit(); }).catch(() => {});
      jobs.push(import("lenis").then(({ default: L }) => {
        this.lenis = new L({ lerp: 0.09, anchors: false, prevent: (n: Element) => !!n.closest?.("#menu,dialog,#dash") });
        this.lenis.on("scroll", ScrollTrigger.update);
        this.lenis.stop();
      }));
      if (o.glass) jobs.push(import("./glass").then(async ({ Glass: G }) => {
        this.glass = new G();
        await Promise.all(o.images.map((src) => this.glass!.load(src).catch(() => {})));
      }).catch(() => { this.glass = null; }));
      if (o.glass) jobs.push(import("./liquid").then((m) => { this.Liquid = m.Liquid; }));
    }
    let done = 0;
    jobs.forEach((j) => j.catch(() => {}).then(() => done++));
    const t0 = performance.now(), showLoader = o.loader && !this.calm;
    await new Promise<void>((ok) => {
      const step = () => {
        const t = performance.now() - t0;
        const v = Math.min(done / jobs.length, showLoader ? 1 - Math.pow(1 - clamp(t / 450), 2) : 1) * 100;
        if (count && showLoader) count.textContent = String(Math.round(v)).padStart(3, "0");
        if (v >= 100 || t > 8000) ok(); else requestAnimationFrame(step);
      };
      step();
    });

    this.started = true;
    this.lenis?.start();
    this.build();
    gsap.ticker.lagSmoothing(500, 33);
    gsap.ticker.add(this.tick);
    addEventListener("resize", this.resize);
    // On phones filters and tabs are one line that moves sideways: the chosen one comes to its middle.
    addEventListener("click", (e) => {
      const at = (e.target as Element).closest<HTMLElement>(".chips>*,.tabs>*"), line = at?.parentElement;
      if (at && line && line.scrollWidth > line.clientWidth) line.scrollTo({ left: line.scrollLeft + at.getBoundingClientRect().left - line.getBoundingClientRect().left - (line.clientWidth - at.offsetWidth) / 2, behavior: this.calm ? "auto" : "smooth" });
    });
    if (location.hash.length > 1) { const id = location.hash.slice(1); setTimeout(() => this.scrollToId(id, true), 60); }
    if (this.calm || !load || !showLoader) { loaderGone(); if (!this.calm) this.enter(); return; }
    gsap.to(count, { yPercent: -60, opacity: 0, duration: 0.5, ease: "power3.in" });
    gsap.to($(".m", load), { opacity: 0, duration: 0.3 });
    gsap.to($$(".cols i", load), {
      scaleY: 0, transformOrigin: "50% 0%", duration: 0.7, stagger: { each: 0.03, from: "random" }, ease: "expo.inOut", onComplete: loaderGone,
    });
    gsap.delayedCall(0.25, () => this.enter());
  }

  /** A page component tells the engine it is on screen. */
  mount(main: HTMLElement, kind: PageKind, path: string) {
    const moved = !!this.main || this.leaving, before = this.path;
    // The same page drawn again after an edit: it has had its entrance, so show the top picture right away.
    if (this.started && moved && !this.arrived && samePage(before, path)) $(".hero .im", main)?.classList.remove("wait");
    this.main = main;
    this.kind = kind;
    this.path = path;
    this.leaving = false;
    if (!this.started) return;
    if (this.arrived) { const go = this.arrived; this.arrived = null; this.build(); go(); return; }
    this.build();
    // Back and forward: the new page is already there, so only play the second half of the page change.
    if (moved && !samePage(before, path)) void this.uncover(this.scrollMemory[path] ?? 0);
  }

  unmount(path: string) {
    if (!this.arrived && this.started) this.scrollMemory[path] = this.lastY;
    this.leaving = true;
    this.clean();
    this.main = null;
  }

  /** Changes page, or scrolls when the target is on this page. */
  async navigate(to: string, back = false): Promise<void> {
    if (this.busy) return;
    this.onMenu();
    const [path, id] = to.split("#");
    // The 404 page has no footer, so its contact link goes to the one on the home page.
    if (!path && id === "contact" && !document.getElementById(id)?.offsetParent && this.path !== "/") return this.navigate("/#contact");
    if (!path || samePage(path, this.path)) {
      if (id) this.scrollToId(id); else this.scrollTo(0);
      return;
    }
    this.busy = true;
    sound.play("page");
    this.scrollMemory[this.path] = scrollY;
    const land = () => {
      const here = new Promise<void>((ok) => { this.arrived = ok; setTimeout(ok, 10000); });
      this.push(to);
      return here;
    };
    const settle = () => {
      if (id) this.scrollToId(id, true); else this.scrollTo(back ? this.scrollMemory[path] ?? 0 : 0, true);
      ScrollTrigger.update();
      $("#main")?.focus({ preventScroll: true });
    };
    if (this.calm) { await land(); settle(); } else {
      this.lenis?.stop();
      const wipe = $("#wipe")!, bars = $$("i", wipe);
      wipe.style.visibility = "visible";
      await gsap.fromTo(bars, { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 0.65, stagger: { each: 0.03, from: "random" }, ease: "expo.inOut" });
      await land();
      settle();
      await pause(120);
      await this.lift();
    }
    this.lenis?.start();
    this.busy = false;
  }

  scrollTo(y: number, now = false) {
    if (this.lenis) this.lenis.scrollTo(y, { immediate: now, force: true, duration: 1.4 }); else scrollTo(0, y);
  }

  scrollToId(id: string, now = false) {
    const el = document.getElementById(id);
    if (el) this.scrollTo(id === "contact" ? document.documentElement.scrollHeight : el.getBoundingClientRect().top + scrollY - 90, now);
  }

  lock(on: boolean) { if (on) this.lenis?.stop(); else this.lenis?.start(); }
  /** Many pictures can report their size at once, so they share one refresh. */
  refresh() {
    clearTimeout(this.refreshTimer);
    this.refreshTimer = window.setTimeout(() => { if (this.started) ScrollTrigger.refresh(); }, 80);
  }
  private refreshTimer = 0;
  filterPit(group: string) { this.pit?.filter(group); }
  type(el: Split | null) { if (el && !this.calm) typeIn(el); }

  /** Pulls one picture in through the glass. */
  reveal(host: HTMLElement | null) {
    if (!host || this.calm || !this.glass) { host?.classList.remove("wait"); return; }
    void this.glass.reveal(host, this.velocity < -0.02 ? -1 : 1);
  }

  /** Headlines inside a panel that was just redrawn. */
  animatePanel(scope: HTMLElement | null) {
    if (!scope || !this.started) return;
    $$<Split>(".st", scope).forEach((el) => { el._text = undefined; splitLines(el); if (!this.calm) rise(el._lines!); });
  }

  /** While the dashboard is open the page stands still, so every edit shows at once. */
  setEditing(on: boolean) {
    this.editing = on;
    this.calm = on || this.reduced;
    document.documentElement.classList.toggle("calm", this.calm);
  }

  private tick = (t: number, dt: number) => {
    this.lenis?.raf(t * 1000);
    const y = scrollY;
    this.velocity = mix(this.velocity, clamp((y - this.lastY) / (Math.min(50, dt) || 16) / 2.6, -1.4, 1.4), 0.14);
    this.lastY = y;
    this.glass?.tick(this.velocity);
    this.name?.tick(dt);
    this.hello?.tick(dt);
  };

  private resizeTimer = 0;
  private resize = () => {
    clearTimeout(this.resizeTimer);
    this.resizeTimer = window.setTimeout(() => {
      const w = document.documentElement.clientWidth, h = innerHeight, side = this.isNarrow !== w <= 820;
      if (w === this.width && Math.abs(h - this.height) < 140) return;
      this.width = w;
      this.height = h;
      if (!this.main) return;
      if (side) { const y = scrollY; this.build(); this.enter(); scrollTo(0, y); return; }
      $$<Split>(".L", this.main).forEach((el) => { if (el._lines) splitLines(el); });
      this.fit($(".hero h1", this.main));
      this.fit($(".hey"));
      ScrollTrigger.refresh();
    }, 160);
  };

  private clean() {
    this.pit?.stop();
    this.pit = null;
    this.reels.forEach((r) => r.stop());
    this.reels = [];
    this.ctx?.revert();
    this.ctx = null;
    this.views.forEach((v) => v.disconnect());
    this.views = [];
    this.glass?.clear();
    this.name?.dispose();
    this.name = null;
  }

  private build() {
    const main = this.main;
    if (!main) return;
    this.clean();
    const root = document.documentElement, calm = this.calm;
    root.classList.remove("ink");
    if (calm) $$(".im.wait").forEach((i) => i.classList.remove("wait"));
    this.fit($(".hero h1", main));
    this.fit($(".hey"));
    this.wakeLiquid(main);
    this.ctx = gsap.context(() => {
      $$<Split>(".L", main).forEach((el) => { if (!el.closest(".panel")) splitLines(el); });
      if (this.kind === "home") this.homeMotion(main);
      // Paper turns to ink while a dark part is on screen.
      $$("[data-ink]").forEach((el) => ScrollTrigger.create({
        trigger: el, start: "top 62%", end: "bottom 45%", onToggle: (s) => root.classList.toggle("ink", s.isActive),
      }));
      // The filter of the Work page only needs a background while pictures pass under it.
      $$(".ar-c", main).forEach((el) => ScrollTrigger.create({ trigger: el, start: () => `top top+=${parseFloat(getComputedStyle(el).top) || 0}`, end: "max", toggleClass: { targets: el, className: "stuck" } }));
      if (calm) return;
      $$(".say", main).forEach((s) => gsap.fromTo($$("b", s), { opacity: 0.14 }, {
        opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: s, start: "top 80%", end: "bottom 45%", scrub: 0.3 },
      }));
      $$<Split>(".L", main).forEach((el) => {
        if (!el._lines || el.closest(".head,.panel")) return;
        gsap.set(el._lines, { yPercent: 120 });
        ScrollTrigger.create({ trigger: el, start: "top 92%", once: true, onEnter: () => rise(el._lines!) });
      });
      $$(".cap", main).forEach((el) => ScrollTrigger.create({
        trigger: el, start: "top 96%", once: true, onEnter: () => $$<Split>(".ty", el).forEach((t, i) => typeIn(t, 0.2 + i * 0.1)),
      }));
      if (this.hello) return;
      gsap.set(".hey .ln>span", { yPercent: 120 });
      ScrollTrigger.create({ trigger: "#foot", start: "top 45%", once: true, onEnter: () => rise($$(".hey .ln>span")) });
    });
    ScrollTrigger.refresh();
    if (!calm) { this.watchPictures(main); void this.warm(main); }
  }

  /** Fetches the pictures of this page before they are reached, a few at a time from the top, so none arrives late. */
  private async warm(main: HTMLElement) {
    const left = $$<HTMLImageElement>(".im img", main);
    const next = async (): Promise<void> => {
      const img = left.shift();
      if (!img || this.main !== main) return;
      img.loading = "eager";
      await (this.glass ? this.glass.load(img) : img.decode()).catch(() => {});
      return next();
    };
    await Promise.all([next(), next(), next(), next()]);
  }

  /** Pictures come through the glass on every arrival, from above or below. */
  private watchPictures(main: HTMLElement) {
    const pictures = $$(".im", main);
    // The top picture waits for the loader or the page change; `enter` shows it the first time.
    const top = $(".hero .im.wait", main);
    let first = true;
    const arrive = new IntersectionObserver((all) => all.forEach((e) => {
      const el = e.target as HTMLElement;
      if (el === top && first) { first = false; return; }
      if (e.isIntersecting && el.classList.contains("wait")) this.reveal(el);
    }), { rootMargin: "-12% 0px" });
    const leave = new IntersectionObserver((all) => all.forEach((e) => {
      if (!e.isIntersecting && this.glass && !this.calm) this.glass.hide(e.target as HTMLElement);
    }));
    pictures.forEach((el) => { arrive.observe(el); leave.observe(el); });
    this.views = [arrive, leave];
  }

  /** Liquid letters for the name in the hero and the footer heading. Without them those lines simply slide up. */
  private wakeLiquid(main: HTMLElement) {
    this.hello?.dispose();
    const make = (stage: HTMLElement | null, heading: HTMLElement | null, held = false) => {
      if (this.calm || !this.glass || !this.Liquid || !stage || !heading) return null;
      try { return new this.Liquid(stage, heading, held); } catch { return null; }
    };
    // Like the top picture, the name waits for the loader or the page change.
    this.name = make($(".hero", main), $(".hero h1", main), !!$(".hero .im.wait", main));
    this.hello = make($("#foot"), $(".hey"));
  }

  private startPit() {
    const host = this.kind === "home" && this.main && $(".pit", this.main);
    if (host && !this.pit && !this.calm && this.matter) this.pit = createPit(host, this.matter, () => this.velocity);
  }

  /** The rows moved by hand: work, and testimonials. */
  private startReels(main: HTMLElement) {
    this.reels = $$(".rl-w", main).flatMap((host) => createReel(host, this.calm, (item, way) => this.passGlass(item, way)) ?? []);
  }

  /** The glass also passes over each picture that comes to the middle of the row. */
  private passGlass(item: HTMLElement, way: number) {
    sound.play("step");
    const picture = $(".im", item);
    if (picture && !this.calm) void this.glass?.reveal(picture, way, true);
  }

  /** Brings a project that got the keyboard focus to the middle of the row. */
  showInReel(el: HTMLElement) {
    const item = el.closest<HTMLElement>(".rl-i");
    if (item && el.matches(":focus-visible")) this.reels.forEach((r) => r.show(item));
  }

  /** A long name, a long footer heading or a wide font shrinks until it fits its column. */
  private fit(heading: HTMLElement | null) {
    if (!heading) return;
    heading.style.fontSize = "";
    const range = document.createRange(), room = heading.clientWidth;
    const widest = Math.max(...$$(".ln>span", heading).map((s) => { range.selectNodeContents(s); return range.getBoundingClientRect().width; }));
    if (room && widest > room) heading.style.fontSize = `${(parseFloat(getComputedStyle(heading).fontSize) * room * 0.99) / widest}px`;
  }

  private homeMotion(main: HTMLElement) {
    this.startPit();
    this.startReels(main);
  }

  /** First view of a page. */
  private enter() {
    if (this.calm || !this.main) return;
    const soft = { opacity: 0, y: 16, duration: 1, ease: "expo.out", clearProps: "all" };
    if ($(".hero", this.main)) {
      if (this.name) this.name.play(); else rise($$(".hero .ln>span"));
      const photo = $(".hero .im");
      if (this.glass && photo) void this.glass.reveal(photo, 0.15); else photo?.classList.remove("wait");
      gsap.from(".hero .loc,.hero .role,.hero .in,.hero .so", { ...soft, delay: 0.5, stagger: 0.08 });
      const label = $<Split>(".hero .av .ty");
      if (label) typeIn(label, 0.7);
    } else {
      const title = $<Split>(".head .L", this.main);
      if (title?._lines) rise(title._lines);
      const rest = $$(".head .tx,.head .meta,.head .lead", this.main);
      if (rest.length) gsap.from(rest, { ...soft, delay: 0.25, stagger: 0.07 });
    }
    $$<Split>("#top .brand,#top nav a:not(.btn)").forEach((el, i) => typeIn(el, 0.1 + i * 0.06));
  }

  private async lift() {
    const wipe = $("#wipe")!;
    gsap.delayedCall(0.2, () => this.enter());
    await gsap.fromTo($$("i", wipe), { transformOrigin: "50% 0%", scaleY: 1 }, { scaleY: 0, duration: 0.7, stagger: { each: 0.03, from: "random" }, ease: "expo.inOut" });
    wipe.style.visibility = "hidden";
  }

  private async uncover(y: number) {
    this.scrollTo(y, true);
    ScrollTrigger.update();
    if (this.calm) return;
    $("#wipe")!.style.visibility = "visible";
    gsap.set("#wipe i", { scaleY: 1 });
    await this.lift();
  }
}

export const engine = new SiteEngine();
