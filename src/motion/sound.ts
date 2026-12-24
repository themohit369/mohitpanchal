type Kind = "hover" | "press" | "step" | "page" | "on";

/**
 * Small sounds for pointing, pressing, the moving rows and page changes. They are made here, so there is no file to load.
 * Sound is on at every visit and every reload, on purpose: turning it off is not remembered.
 * Browsers only allow sound after the visitor has clicked, tapped or pressed a key once.
 */
class Sound {
  private wanted = true;
  private allowed = false;
  private audio: AudioContext | null = null;
  private noise: AudioBuffer | null = null;
  private last: Partial<Record<Kind, number>> = {};
  private watchers = new Set<() => void>();

  get on() { return this.wanted; }
  watch = (fn: () => void) => { this.watchers.add(fn); return () => { this.watchers.delete(fn); }; };
  state = () => this.wanted;

  toggle() {
    this.wanted = !this.wanted;
    this.watchers.forEach((f) => f());
    if (this.wanted) this.play("on");
  }

  /** Listens to the whole page. Returns the function that stops it. */
  start() {
    this.allowed = true;
    const part = (e: Event) => (e.target instanceof Element && !e.target.closest("#dash") ? e.target.closest("a,button,.peb") : null);
    const wake = () => {
      try {
        this.audio ??= new AudioContext();
        if (this.audio.state === "suspended") void this.audio.resume().catch(() => {});
      } catch { /* no sound on this device */ }
    };
    let over: Element | null = null;
    const hover = (e: PointerEvent) => {
      const now = e.pointerType === "mouse" ? part(e) : null;
      if (now && now !== over) this.play("hover");
      over = now;
    };
    const press = (e: Event) => { if (part(e)) this.play("press"); };
    const events: [string, EventListener][] = [["pointerdown", wake], ["pointerup", wake], ["keydown", wake], ["pointerover", hover as EventListener], ["click", press]];
    events.forEach(([type, fn]) => addEventListener(type, fn, { capture: true, passive: true }));
    return () => { this.allowed = false; events.forEach(([type, fn]) => removeEventListener(type, fn, { capture: true })); };
  }

  play(kind: Kind) {
    const a = this.audio, now = performance.now();
    if (!this.wanted || !this.allowed || !a || a.state !== "running" || now - (this.last[kind] ?? -1e3) < 70) return;
    this.last[kind] = now;
    if (kind === "hover") this.tone(1500, 1250, 0.035, 0.018);
    if (kind === "press") { this.tone(520, 210, 0.09, 0.09); this.breath(2600, 2600, 0.02, 0.05); }
    if (kind === "step") { this.tone(860, 640, 0.05, 0.035); this.breath(3400, 3400, 0.014, 0.03); }
    if (kind === "page") this.breath(380, 1700, 0.5, 0.06);
    if (kind === "on") { this.tone(520, 520, 0.12, 0.05); this.tone(780, 780, 0.18, 0.05, 0.09); }
  }

  /** A soft note that slides from one pitch to another. */
  private tone(from: number, to: number, long: number, loud: number, wait = 0) {
    const a = this.audio!, t = a.currentTime + wait, o = a.createOscillator();
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + long);
    o.connect(this.fade(t, long, loud, 0.004));
    o.start(t);
    o.stop(t + long + 0.02);
  }

  /** Filtered noise: a click when short, air when long. */
  private breath(from: number, to: number, long: number, loud: number) {
    const a = this.audio!, t = a.currentTime, s = a.createBufferSource(), f = a.createBiquadFilter();
    if (!this.noise) {
      this.noise = a.createBuffer(1, a.sampleRate, a.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    s.buffer = this.noise;
    f.type = "bandpass";
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(to, t + long);
    s.connect(f).connect(this.fade(t, long, loud, long * 0.3));
    s.start(t, Math.random() * 0.4);
    s.stop(t + long + 0.02);
  }

  private fade(t: number, long: number, loud: number, rise: number) {
    const g = this.audio!.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(loud, t + rise);
    g.gain.exponentialRampToValueAtTime(0.0001, t + long);
    g.connect(this.audio!.destination);
    return g;
  }
}

export const sound = new Sound();
