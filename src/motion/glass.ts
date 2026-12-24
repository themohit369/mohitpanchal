import {
  LinearFilter, LinearMipmapLinearFilter, LinearSRGBColorSpace, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Texture, Vector2, Vector3, WebGLRenderer,
} from "three";
import gsap from "gsap";

interface Item {
  host: GlassHost;
  p: number;
  texture: Texture;
  ratio: number;
  canvas: HTMLCanvasElement;
  paint: CanvasRenderingContext2D;
  aspect: number;
  origin: [number, number];
  /** 1 when the glass travels upwards, -1 when it travels downwards. */
  way: number;
  /** 1 when the glass travels sideways, for the work row. The photo then stays under it. */
  side: number;
  /** Colour of the frame, 0 to 1. */
  back: [number, number, number];
}
type GlassHost = HTMLElement & { _glass?: Item | null };

/**
 * Pictures arrive softly frosted, and one smooth swell of liquid glass passes over and leaves the plain photo, each time they come into view.
 * One WebGL renderer draws every picture; the result is copied into a 2D canvas laid over the image.
 */
export class Glass {
  private canvas = document.createElement("canvas");
  private renderer = new WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: false, preserveDrawingBuffer: true });
  private scene = new Scene();
  private camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private items = new Set<Item>();
  private wanted = new WeakSet<GlassHost>();
  private cache = new Map<string, Promise<{ texture: Texture; ratio: number }>>();
  private size: [number, number] = [0, 0];
  private uniforms = {
    a: { value: null as Texture | null }, ia: { value: 1 }, as: { value: 1 }, p: { value: 0 }, o: { value: new Vector2(0.5, 0.5) }, way: { value: 1 }, side: { value: 0 }, v: { value: 0 }, back: { value: new Vector3() },
  };

  constructor() {
    this.renderer.outputColorSpace = LinearSRGBColorSpace;
    this.renderer.setPixelRatio(1);
    this.scene.add(new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
      uniforms: this.uniforms, transparent: true, depthTest: false,
      vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}",
      fragmentShader: `uniform sampler2D a;uniform float ia,as,p,way,side,v;uniform vec2 o;uniform vec3 back;varying vec2 u;
vec2 fit(vec2 q){q=clamp(q,.002,.998);if(as>ia){float k=ia/as;q.y=q.y*k+(1.-k)*o.y;}else{float k=as/ia;q.x=q.x*k+(1.-k)*o.x;}return q;}
// See-through pictures sit on the colour of their frame.
vec3 pic(vec2 q,float soft){vec4 c=textureLod(a,fit(q),soft);return mix(back,c.rgb,c.a);}
void main(){
 vec2 e=side>.5?u.yx:u;
 float t=1.-p,y=way>0.?e.y:1.-e.y;
 // One wide, slightly curved swell of glass travels over the picture. In front of it the glass is frosted, behind it the photo is clear.
 float wide=.34,at=mix(-.42,1.5,t)+.07*sin(e.x*2.6+.6+t*2.2)+.12*(e.x-.5);
 float d=(y-at)/wide,swell=exp(-d*d),slope=-2.*d*swell;
 float frost=smoothstep(-.5,1.1,d)*(1.-smoothstep(.55,1.,t));
 vec2 lens=vec2(.012*cos(e.x*2.6+.6+t*2.2)*swell,slope*way)*vec2(1.,.05)*(1.+abs(v)*.5);
 if(side>.5)lens=lens.yx;
 vec2 q=(u-.5)*(1.-.05*p*p)+.5;
 vec2 px=vec2(textureSize(a,0)),fx=dFdx(fit(q))*px,fy=dFdy(fit(q))*px;
 float base=max(0.,.5*log2(max(dot(fx,fx),dot(fy,fy))));
 vec3 c;
 // Where the glass has passed, one look is enough. Under it, ten looks from red to blue keep blur and colour split smooth.
 if(frost<.004&&swell<.02)c=pic(q+lens,base);
 else{vec3 sum=vec3(0.),weight=vec3(0.);
 for(int i=0;i<10;i++){
  float s=(float(i)+.5)/10.,r=sqrt(s)*frost*.017,g=float(i)*2.39996;
  vec3 w=vec3(smoothstep(.75,.0,s),1.-abs(s*2.-1.),smoothstep(.25,1.,s));
  sum+=w*pic(q+lens*(1.+(s-.5)*.2)+vec2(cos(g),sin(g)*as)*r,base+frost*2.3);
  weight+=w;
 }
 c=sum/weight;}
 float shine=exp(-pow((d-.62)*3.2,2.))*.11+exp(-pow((d+.75)*4.,2.))*.05;
 c=mix(c,vec3(1.),shine*1.6*(1.-smoothstep(.8,1.,t))+frost*.05);
 gl_FragColor=vec4(min(c,1.),smoothstep(0.,.2,t));}`,
    })));
  }

  /** Takes a picture on the page, or the address of one that is not there yet. */
  load(from: HTMLImageElement | string) {
    const src = typeof from === "string" ? from : from.getAttribute("src")!;
    let hit = this.cache.get(src);
    if (!hit) {
      hit = (async () => {
        const image = await this.open(from, src), texture = new Texture(image);
        texture.flipY = false;
        texture.needsUpdate = true;
        // The smaller copies give the soft look behind glass.
        texture.minFilter = LinearMipmapLinearFilter;
        texture.magFilter = LinearFilter;
        texture.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
        // The first pictures are sent to the graphics card early, so their arrival does not stutter.
        if (this.cache.size <= 14) this.renderer.initTexture(texture);
        return { texture, ratio: image.width / image.height };
      })();
      this.cache.set(src, hit);
      hit.catch(() => this.cache.delete(src));
    }
    return hit;
  }

  /** The picture as a bitmap in its own size. The size of the element itself would be the size it has on the page. */
  private async open(from: HTMLImageElement | string, src: string): Promise<ImageBitmap> {
    const image = from instanceof HTMLImageElement ? from : Object.assign(new Image(), { src });
    await image.decode();
    const upright: ImageBitmapOptions = { imageOrientation: "flipY", premultiplyAlpha: "none" };
    // WebGL refuses pictures of other sites. Those are fetched, which works when that site allows it.
    const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    try { probe.drawImage(image, 0, 0, 1, 1); probe.getImageData(0, 0, 1, 1); } catch { return createImageBitmap(await (await fetch(src)).blob(), upright); }
    return createImageBitmap(image, upright);
  }

  /** `sideways` passes the glass over a photo that is already in view, along the row. */
  async reveal(host: GlassHost, way = 1, sideways = false) {
    if (sideways && (host._glass || host.classList.contains("wait"))) return;
    this.wanted.add(host);
    const item = await this.prepare(host).catch(() => null);
    // It may have left the screen again while its file was loading.
    if (!this.wanted.has(host)) { if (item) host._glass = null; return; }
    if (!item) { host.classList.remove("wait"); return; }
    item.p = 1;
    item.way = way;
    item.side = sideways ? 1 : 0;
    this.show(item);
    gsap.to(item, { p: 0, duration: 1.5, ease: "power2.out", onComplete: () => this.drop(item) });
  }

  /** Covers a picture that is off screen, ready for its next arrival. */
  hide(host: GlassHost) {
    this.wanted.delete(host);
    if (host._glass) this.drop(host._glass);
    host.classList.add("wait");
  }

  clear() { this.items.forEach((item) => this.drop(item)); }

  /** `speed` is the scroll speed, from about -1.4 to 1.4. */
  tick(speed: number) {
    this.uniforms.v.value = speed;
    this.items.forEach((item) => {
      const r = item.host.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) this.draw(item);
    });
  }

  private async prepare(host: GlassHost): Promise<Item | null> {
    const img = host.querySelector("img");
    if (!img) return null;
    const { texture, ratio } = await this.load(img);
    if (host._glass || !host.isConnected) return null;
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    const w = host.clientWidth, h = host.clientHeight, k = Math.min(devicePixelRatio || 1, 2, 1700 / w, Math.max(1, (texture.image as ImageBitmap).width / w));
    canvas.width = Math.max(1, Math.floor(w * k));
    canvas.height = Math.max(1, Math.floor(h * k));
    const [x, y] = getComputedStyle(img).objectPosition.split(" ").map((v) => parseFloat(v) / 100);
    const item: Item = {
      host, p: 0, texture, ratio, canvas, paint: canvas.getContext("2d")!, aspect: w / h,
      origin: [x, 1 - y], way: 1, side: 0, back: [1, 1, 1],
    };
    host._glass = item;
    return item;
  }

  private show(item: Item) {
    item.host.classList.remove("wait");
    const [r, g, b] = (getComputedStyle(item.host).backgroundColor.match(/[\d.]+/g) ?? [255, 255, 255]).map((v) => Number(v) / 255);
    item.back = [r, g, b];
    this.draw(item);
    item.host.append(item.canvas);
    if (!item.side) item.host.classList.add("live");
    this.items.add(item);
  }

  private drop(item: Item) {
    gsap.killTweensOf(item);
    this.items.delete(item);
    item.host.classList.remove("live");
    item.canvas.remove();
    item.host._glass = null;
  }

  private draw(item: Item) {
    const { width: w, height: h } = item.canvas, u = this.uniforms;
    if (this.size[0] !== w || this.size[1] !== h) { this.renderer.setSize(w, h, false); this.size = [w, h]; }
    u.a.value = item.texture; u.ia.value = item.ratio; u.as.value = item.aspect; u.p.value = item.p; u.o.value.set(...item.origin); u.way.value = item.way; u.side.value = item.side; u.back.value.set(...item.back);
    this.renderer.render(this.scene, this.camera);
    item.paint.clearRect(0, 0, w, h);
    item.paint.drawImage(this.canvas, 0, 0);
  }
}
