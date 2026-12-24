import {
  DataTexture, DataUtils, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, LinearSRGBColorSpace, Mesh, NoBlending, OrthographicCamera, PlaneGeometry, RGBAFormat, Scene, ShaderMaterial, Texture, Vector2, Vector3, WebGLRenderer,
} from "three";
import gsap from "gsap";

/**
 * A very big heading: the name in the hero and the line in the footer. It comes out of frosted glass from left to right on every arrival. After that the letters behave
 * like liquid under the mouse: they are pulled along, soften and split a little in colour, then settle back.
 * The real heading stays in the page for screen readers and selection; only its colour is hidden while this is drawn.
 */
export class Liquid {
  private canvas = document.createElement("canvas");
  private renderer = new WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: false });
  private scene = new Scene();
  private camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private sheet = document.createElement("canvas");
  private texture = new Texture(this.sheet);
  private view: IntersectionObserver;
  private resize: ResizeObserver;
  private state = { t: 0 };
  private live = false;
  private seen = false;
  /** Measure of all distances here: about 4.6 times the letter size. */
  private unit = 1;
  private mouse: { x: number; y: number } | null = null;
  private spot = new Vector2();
  private last: { x: number; y: number } | null = null;
  /** The surface: how far each point is pulled (x, y) and how fast it moves (x, y), on a coarse grid. */
  private cols = 1;
  private rows = 1;
  private pull = new Float32Array(0);
  private speed = new Float32Array(0);
  private flow = new DataTexture(new Uint16Array(4), 1, 1, RGBAFormat, HalfFloatType);
  private uniforms = {
    a: { value: this.texture }, size: { value: new Vector2(1, 1) }, unit: { value: 1 }, t: { value: 0 }, near: { value: 0 },
    f: { value: this.flow }, spot: { value: this.spot }, fg: { value: new Vector3() }, bg: { value: new Vector3() },
  };

  /** `stage` listens to the mouse and holds the canvas. `held` waits for `play` before the first arrival. */
  constructor(private stage: HTMLElement, private heading: HTMLElement, private held = false) {
    this.renderer.outputColorSpace = LinearSRGBColorSpace;
    this.renderer.setPixelRatio(1);
    this.flow.minFilter = this.flow.magFilter = LinearFilter;
    this.texture.minFilter = LinearMipmapLinearFilter;
    this.texture.magFilter = LinearFilter;
    this.canvas.className = "liquid";
    this.canvas.setAttribute("aria-hidden", "true");
    this.scene.add(new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
      uniforms: this.uniforms, transparent: true, depthTest: false, blending: NoBlending,
      vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}",
      fragmentShader: `uniform sampler2D a;uniform sampler2D f;uniform vec2 size,spot;uniform vec3 fg,bg;uniform float unit,t,near;varying vec2 u;
float word(vec2 q,float soft){return textureLod(a,q/size,soft).r;}
void main(){
 vec2 x=u*size;
 // Arrival: a swell of glass runs along the word. Ahead of it the letters are frosted, behind it they are clear.
 float front=mix(-.3,1.45,t)+.05*sin(u.y*3.+1.),d=(u.x-front)/.2,swell=exp(-d*d);
 float frost=smoothstep(-.4,.9,d),seen=1.-smoothstep(.3,1.5,d);
 vec2 off=vec2(-2.*d*swell*.022*unit,-swell*.016*unit);
 // The mouse: letters are dragged by the moving surface, and swell very slightly where it rests. No edge, no shape.
 vec2 move=texture2D(f,u).xy,to=x-spot;float reach=.085*unit,pulled=length(move)/unit;
 off-=move+to*.11*near*exp(-dot(to,to)/(reach*reach));
 frost=max(frost,smoothstep(.004,.05,pulled)*.3);
 vec3 c;
 if(frost<.004&&swell<.01&&near<.01&&pulled<.0004)c=vec3(word(x,0.));
 else{vec3 sum=vec3(0.),weight=vec3(0.);
 for(int i=0;i<9;i++){
  float s=(float(i)+.5)/9.,g=float(i)*2.39996,q=sqrt(s)*frost*.012*unit;
  vec3 w=vec3(smoothstep(.75,.0,s),1.-abs(s*2.-1.),smoothstep(.25,1.,s));
  sum+=w*word(x+off*(1.+(s-.5)*.26)+vec2(cos(g),sin(g))*q,frost*4.);
  weight+=w;
 }
 c=sum/weight*seen;}
 // Each colour covers the page on its own, so the split shows on paper as well as on ink.
 float cover=max(max(c.r,c.g),c.b);
 gl_FragColor=vec4(fg*c+bg*(cover-c),cover);}`,
    })));
    this.canvas.addEventListener("webglcontextlost", () => this.dispose());
    stage.addEventListener("pointermove", this.follow);
    stage.addEventListener("pointerleave", this.release);
    stage.addEventListener("pointercancel", this.release);
    this.view = new IntersectionObserver(([e]) => {
      this.seen = e.intersectionRatio >= 0.35;
      if (this.seen && !this.live && !this.held) this.arrive(); else if (!e.isIntersecting) this.leave();
    }, { threshold: [0, 0.35] });
    this.view.observe(heading);
    this.resize = new ResizeObserver(() => { if (this.live) this.measure(); });
    this.resize.observe(stage);
    heading.classList.add("wet");
  }

  dispose() {
    this.leave();
    this.view.disconnect();
    this.resize.disconnect();
    this.stage.removeEventListener("pointermove", this.follow);
    this.stage.removeEventListener("pointerleave", this.release);
    this.stage.removeEventListener("pointercancel", this.release);
    this.heading.classList.remove("wet");
    this.canvas.remove();
    this.texture.dispose();
    this.flow.dispose();
    this.renderer.dispose();
  }

  /** The first arrival of a held heading. */
  play() {
    this.held = false;
    if (this.seen && !this.live) this.arrive();
  }

  tick(ms: number) {
    if (!this.live) return;
    const u = this.uniforms;
    this.stir(Math.min(ms, 33) / 1000);
    // The page turns from paper to ink here, so the letters take the colour of the moment.
    const colour = (v: string) => (v.match(/[\d.]+/g) ?? [0, 0, 0]).slice(0, 3).map((n) => Number(n) / 255) as [number, number, number];
    u.fg.value.set(...colour(getComputedStyle(this.stage).color));
    u.bg.value.set(...colour(getComputedStyle(document.body).backgroundColor));
    u.t.value = this.state.t;
    this.renderer.render(this.scene, this.camera);
  }

  /** Moves the surface on by one frame. Every point is on a soft spring and tugs at its neighbours. */
  private stir(dt: number) {
    const { pull, speed, cols, rows, mouse, last, unit } = this, u = this.uniforms, cell = u.size.value.x / cols, wide = unit * 0.075;
    if (mouse) this.spot.lerp(new Vector2(mouse.x, mouse.y), u.near.value < 0.05 ? 1 : 1 - Math.exp(-9 * dt));
    u.near.value += ((mouse ? 1 : 0) - u.near.value) * (1 - Math.exp(-5 * dt));
    const most = unit * 0.05;
    const dx = mouse && last ? Math.max(-most, Math.min(most, mouse.x - last.x)) : 0, dy = mouse && last ? Math.max(-most, Math.min(most, mouse.y - last.y)) : 0;
    this.last = mouse && { ...mouse };
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = (r * cols + c) * 2, l = c ? i - 2 : i, e = c < cols - 1 ? i + 2 : i, d = r ? i - cols * 2 : i, a = r < rows - 1 ? i + cols * 2 : i;
      let push = 0;
      if (mouse && (dx || dy)) { const x = (c + 0.5) * cell - mouse.x, y = (r + 0.5) * cell - mouse.y; push = Math.exp(-(x * x + y * y) / (wide * wide)) * 5; }
      for (let k = 0; k < 2; k++) {
        const near = pull[l + k] + pull[e + k] + pull[d + k] + pull[a + k] - 4 * pull[i + k];
        speed[i + k] += (-52 * pull[i + k] + 46 * near - 7.5 * speed[i + k]) * dt + push * (k ? dy : dx);
      }
    }
    const out = this.flow.image.data as unknown as Uint16Array;
    for (let i = 0; i < pull.length; i++) {
      pull[i] = Math.max(-most * 1.4, Math.min(most * 1.4, pull[i] + speed[i] * dt));
      out[i * 2 - (i % 2)] = DataUtils.toHalfFloat(pull[i]);
    }
    this.flow.needsUpdate = true;
  }

  private follow = (e: PointerEvent) => {
    const box = this.canvas.getBoundingClientRect();
    this.mouse = { x: e.clientX - box.left, y: box.bottom - e.clientY };
  };
  private release = () => { this.mouse = null; };

  private arrive() {
    if (!this.measure()) return;
    this.live = true;
    gsap.killTweensOf(this.state);
    gsap.fromTo(this.state, { t: 0 }, { t: 1, duration: 2.4, ease: "power2.out" });
  }

  private leave() {
    gsap.killTweensOf(this.state);
    this.live = false;
    this.state.t = 0;
    this.renderer.clear();
  }

  /** Draws the heading into the texture exactly where the page has it, letter by letter so spacing and kerning match. */
  private measure() {
    const box = this.stage.getBoundingClientRect(), style = getComputedStyle(this.heading), size = parseFloat(style.fontSize);
    const pen = this.sheet.getContext("2d")!, range = document.createRange(), font = `${style.fontStyle} ${style.fontWeight} ${size}px ${style.fontFamily}`;
    const walk = document.createTreeWalker(this.heading, NodeFilter.SHOW_TEXT), lines: { node: Text; text: string; base: number; rect: DOMRect }[] = [];
    pen.font = font;
    while (walk.nextNode()) {
      const node = walk.currentNode as Text, text = node.data;
      if (!text.trim()) continue;
      range.selectNodeContents(node);
      const rect = range.getBoundingClientRect(), { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = pen.measureText(text);
      lines.push({ node, text, rect, base: rect.top + (rect.height - up - down) / 2 + up });
    }
    if (!lines.length || !box.width) return false;
    // Room around the word for the bend, but never past the edge of the page. The tail of a "y" may hang a little below the footer.
    const last = lines.at(-1)!.base, room = size * 0.35;
    const left = Math.floor(Math.max(box.left, Math.min(...lines.map((l) => l.rect.left)) - room)), right = Math.min(box.right, Math.max(...lines.map((l) => l.rect.right)) + room);
    const top = Math.floor(lines[0].base - size * 1.03), bottom = Math.min(last + size * 0.4, Math.max(box.bottom, last + size * 0.24));
    const w = Math.round(right - left), h = Math.round(bottom - top), k = Math.min(devicePixelRatio || 1, 2, 2880 / w);
    Object.assign(this.canvas.style, { left: `${left - box.left}px`, top: `${top - box.top}px`, width: `${w}px`, height: `${h}px` });
    // Joins the page only once it has its place, so nothing on the page shifts.
    if (!this.canvas.isConnected) this.stage.append(this.canvas);
    this.sheet.width = Math.round(w * k);
    this.sheet.height = Math.round(h * k);
    pen.fillStyle = "#000";
    pen.fillRect(0, 0, this.sheet.width, this.sheet.height);
    pen.scale(k, k);
    pen.font = font;
    pen.fillStyle = "#fff";
    for (const { node, text, base } of lines) {
      const letters = "Segmenter" in Intl ? [...new Intl.Segmenter().segment(text)].map((s) => [s.index, s.segment] as const) : [...text].map((c, i) => [i, c] as const);
      for (const [i, letter] of letters) {
        range.setStart(node, i);
        range.setEnd(node, i + letter.length);
        pen.fillText(letter, range.getBoundingClientRect().left - left, base - top);
      }
    }
    this.unit = this.uniforms.unit.value = size / 0.216;
    this.uniforms.size.value.set(w, h);
    this.cols = Math.max(2, Math.round((72 * w) / this.unit));
    this.rows = Math.max(2, Math.round((72 * h) / this.unit));
    this.pull = new Float32Array(this.cols * this.rows * 2);
    this.speed = new Float32Array(this.cols * this.rows * 2);
    this.flow.dispose();
    Object.assign(this.flow.image, { data: new Uint16Array(this.cols * this.rows * 4), width: this.cols, height: this.rows });
    // A texture keeps its first size, so a new size needs a new upload.
    this.texture.dispose();
    this.texture.needsUpdate = true;
    this.renderer.setSize(this.sheet.width, this.sheet.height, false);
    return true;
  }
}
