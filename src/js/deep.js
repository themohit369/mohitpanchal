/* "Inside the stone": the section with the large sentence. What the stone is made of and what it went through, in one way inwards.
   sky      Space, clouds of dust; a star in a hollow of them swells, falls in and bursts. Silicon and oxygen are made in stars like it.
   fall     The dust has become rock: an asteroid passes, burns in the air and strikes.
   life     Hot water in the dark: the crystal grows, glows, cools, cracks, keeps a drop of water. Then one is inside it, and light splits in it.
   grid     Its chemistry: silicon and oxygen as they really stand in quartz (the measured places of the atoms), and the charge that runs through when it is pressed.
   atom     One silicon atom: the cloud of its 14 electrons, drawn from their probabilities.
   core     The nucleus, one proton of it, three quarks, one point of light: the star of the beginning. Round it the stone closes again.
   The scenes are in deep-acts.js, the pictures (dust, rock, clouds of the earth) in img/deep; they were worked out once, by own programs.
   The words are plain text and stand still. Everything follows the scroll (p); the pointer moves the light a little.
   Earlier versions: mind.js (skull, gold, serpents) and path.js (wall, glass brain, nerves). main.js takes the class, LINES and HIGH from one of the three. */
import { T, View, calm } from './gl.js';
import { stage } from './stage.js';
import { planes } from './rock.js';
import { acts, val, clamp, ease, lerp } from './deep-acts.js';

/** When each of the four lines is on the screen, and how high it stands (1 = bottom). */
export const LINES = [[.13, .205], [.43, .50], [.585, .65], [.785, .85]], HIGH = [.81, .81, .81, .81];
const FULL = 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}';

export class Deep extends View {
  constructor(canvas, host, sound) {
    super(canvas, 34, 60); this.fine = 1; this.dpr = Math.min(devicePixelRatio || 1, 1.5); this.slow = 0; this.scene.environment = null; this.sound = sound; this.p = this.a = this.s = this.pw = 0; this.track(host); this.q = new T.Vector2(); this.e = new T.Vector2();
    const u = this.u = { now: val(0), full: val(new T.Vector2(1, 1)), noise: val(null), lit3: val(new T.Matrix3()), sun: val(new T.Vector3(-.75, .42, .52).normalize()) };
    this.acts = acts(u, () => { this.force = true; }); this.passes(); this.lens(); stage.path = true; this.fit();
  }

  /* ---------- from light to picture: two scenes flow into one another, bright things glow, the range is brought down to that of a screen ---------- */
  passes() {
    const half = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter }; this.room = [0, 4].map((samples) => [0, 1].map(() => new T.WebGLRenderTarget(4, 4, { ...half, samples })));
    this.sum = new T.WebGLRenderTarget(4, 4, { ...half, depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); this.sheet = new T.WebGLRenderTarget(4, 4, { depthBuffer: false });
    const make = (uniforms, fragmentShader) => { const s = new T.Scene(), m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, blending: T.NoBlending, vertexShader: FULL, fragmentShader })); m.frustumCulled = false; s.add(m); return s; };
    const m = this.mu = { A: val(null), B: val(null), a: val(1), b: val(0), white: val(new T.Vector3()) }, g = this.gu = { S: val(this.sum.texture), full: this.u.full, word: val(new T.Vector4()), won: val(0), glow: val(1) };
    this.mixing = make(m, 'varying vec2 v;uniform sampler2D A,B;uniform float a,b;uniform vec3 white;void main(){vec2 p=v*.5+.5;vec3 c=texture2D(A,p).rgb*a;if(b>0.)c+=texture2D(B,p).rgb*b;gl_FragColor=vec4(min(max(c,0.)+white,vec3(60.)),1.);}');
    this.grading = make(g, `varying vec2 v;uniform sampler2D S;uniform vec2 full;uniform vec4 word;uniform float won,glow;
      vec3 soft(vec2 p,float l){vec2 d=exp2(l)/full;vec3 c=textureLod(S,p,l).rgb*.25;c+=(textureLod(S,p+vec2(d.x,0.),l).rgb+textureLod(S,p-vec2(d.x,0.),l).rgb+textureLod(S,p+vec2(0.,d.y),l).rgb+textureLod(S,p-vec2(0.,d.y),l).rgb)*.125;return c+(textureLod(S,p+d,l).rgb+textureLod(S,p-d,l).rgb+textureLod(S,p+vec2(d.x,-d.y),l).rgb+textureLod(S,p+vec2(-d.x,d.y),l).rgb)*.0625;}
      float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
      void main(){vec2 p=v*.5+.5;vec3 c=textureLod(S,p,0.).rgb,h=soft(p,2.)*.30+soft(p,3.5)*.28+soft(p,5.)*.24+soft(p,6.5)*.18;c=mix(c,h,.13*glow);
        c*=1.-.86*won*smoothstep(.55,0.,length(max((abs(v-word.xy)-word.zw)*vec2(full.x/full.y,1.),0.)));
        c*=.92;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(hash(gl_FragCoord.xy)+hash(gl_FragCoord.yx+17.)-1.)/255.;gl_FragColor=vec4(c,1.);}`);
  }

  /* ---------- the stone as a lens: what lies behind its faces is this world ---------- */
  lens() {
    const u = this.lu = { map: val(this.sheet.texture), cut: val(planes), box: val(new T.Vector2(1, 1)), pos: val(new T.Vector2()), unit: val(100), zoom: val(1), bend: val(0), grow: val(1), spin: val(new T.Matrix3()) }, n = planes.length;
    this.top = new T.Scene(); this.eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.top.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, blending: T.NoBlending, vertexShader: FULL, fragmentShader: `varying vec2 v;uniform sampler2D map;uniform vec4 cut[${n}];uniform vec2 box,pos;uniform float unit,zoom,bend,grow;uniform mat3 spin;
      vec2 fold(vec2 p){return 1.-abs(1.-mod(p,2.));}
      void main(){if(grow>.999){gl_FragColor=vec4(texture2D(map,v*.5+.5).rgb,1.);return;}
        vec2 q=(v*box-pos)/unit;vec3 o=spin*vec3(0.,0.,6.21),r=spin*normalize(vec3(q,-6.21)),n1=vec3(0.),n2=vec3(0.);float a=-99.,a2=-99.,b=99.;
        for(int i=0;i<${n};i++){float d=dot(r,cut[i].xyz),t=(cut[i].w*.985-dot(o,cut[i].xyz))/d;if(d<0.){if(t>a){a2=a;a=t;n1=cut[i].xyz;}else a2=max(a2,t);}else if(t<b){b=t;}}
        float h=b-a,al=smoothstep(0.,max(fwidth(h),1e-4)*1.5,h);if(al<=0.){gl_FragColor=vec4(0.);return;}
        /* through the front face, across the ice, out at the back */
        vec3 p=o+r*a,s=refract(r,n1,1./1.31);float l=9.;for(int i=0;i<${n};i++){float d=dot(s,cut[i].xyz);if(d>.001){float t=(cut[i].w*.985-dot(p,cut[i].xyz))/d;if(t<l){l=t;n2=cut[i].xyz;}}}
        p+=s*max(l,0.);vec3 e=refract(s,-n2,1.31);if(dot(e,e)<.01)e=reflect(s,n2);vec3 P=p*spin,E=e*spin;vec2 w=mix(q,P.xy+E.xy*.9,bend);
        vec3 c=texture2D(map,fold((pos*(1.-1./max(zoom,1.))+w*unit*zoom)/box*.5+.5)).rgb;
        vec3 N=n1*spin,Rr=reflect(normalize(vec3(q,-6.21)),N);float f=pow(1.-abs(dot(n1,r)),4.),edge=exp(-(a-a2)*(9.+unit*.12)),sun=max(dot(N,normalize(vec3(-.45,.72,.53))),0.);
        c=c*(1.-.35*f*bend)+bend*(vec3(.10)*sun*sun+vec3(.75)*f+vec3(.55)*edge*(.25+sun)+vec3(.9)*smoothstep(.93,.99,dot(Rr,normalize(vec3(-.3,.7,.62)))));
        c+=(1.-bend)*(1.-smoothstep(.9,1.,grow))*edge*.35;gl_FragColor=vec4(min(c,1.)*al,al);}` })));
  }
  draw(R, w, h) {
    const k = this.fine, a = Math.max(2, Math.round(w * k)), b = Math.max(2, Math.round(h * k)), size = (t, q = 1) => { const x = Math.round(a * q), y = Math.round(b * q); if (t.width !== x || t.height !== y) t.setSize(x, y); return t; };
    if (!this.shown) return; this.u.full.value.set(a, b); size(this.sum); size(this.sheet);
    const wait = this.acts.maps.find((m) => m.image?.width && !m.sent); if (wait) { wait.sent = true; R.initTexture(wait); } /* one picture per frame goes to the graphics card ahead of time */
    /* the programs of all scenes are made while the first one is still on, so that no later one stops the picture */
    if (!this.warm) { this.warm = true; this.acts.forEach((x, i) => setTimeout(() => { if (!this.dead) R.compileAsync ? R.compileAsync(x.scene, x.cam).catch(() => {}) : R.compile(x.scene, x.cam); }, 60 * i)); }
    R.setClearColor(0, 1); const on = this.acts.filter((x) => x.w > .002).slice(0, 2);
    on.forEach((x, i) => { x.room = size(this.room[x.fine ? 1 : 0][i], x.scale); this.u.full.value.set(x.room.width, x.room.height); R.setRenderTarget(x.room); R.clear(); R.render(x.scene, x.cam); });
    this.u.full.value.set(a, b); const m = this.mu; m.A.value = on[0]?.room.texture || null; m.a.value = on[0]?.w || 0; m.B.value = on[1]?.room.texture || m.A.value; m.b.value = on[1]?.w || 0;
    R.setRenderTarget(this.sum); R.render(this.mixing, this.eye); R.setRenderTarget(this.sheet); R.render(this.grading, this.eye); R.setClearColor(0, 0); R.setRenderTarget(null); R.render(this.top, this.eye);
  }
  dispose() { this.dead = true; stage.path = false; stage.veil = 0; this.room.flat().forEach((r) => r.dispose()); this.sum.dispose(); this.sheet.dispose(); this.acts.forEach((x) => x.scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); })); this.acts.done(); super.dispose(); }
  wave() { this.sound.knock(.35, 1.6); }
  /** Where the words are, in parts of the screen; it gets darker behind them. */
  words(i, el, on) { if (on > .01) { const g = this.gu; g.word.value.set(0, 1 - 2 * HIGH[i], el.w / this.w, el.h / this.h * .7); g.won.value = Math.min(1, on * 1.4); this.held = true; } }

  update(dt, t) {
    const was = this.s, d = this.p - this.s; this.s += d * (calm ? 1 : 1 - Math.exp(-dt * 5)); const s = this.s;
    this.pw += ((this.over ? 1 : 0) - this.pw) * (1 - Math.exp(-dt * 6)); this.e.set(this.px, this.py).sub(this.q).multiplyScalar(1 - Math.exp(-dt * 4)); this.q.add(this.e);
    if (!this.held) this.gu.won.value = 0; this.held = false;
    /* a machine that cannot keep up gets a slightly coarser picture */
    this.slow = lerp(this.slow, dt > .026 ? 1 : 0, .03); if (this.slow > .6 && this.fine > .5 && !this.force) { this.fine *= .85; this.slow = 0; }
    /* the way in (.03 to .135) and the way out (.845 to .915). The stone of the page (rock.js) lies on top until this one stands in exactly the same place, then it fades; at the end the other way round */
    const grow = calm ? +(s > .03 && s < .9) : ease(.03, .135, s) * (1 - ease(.845, .915, s)), stone = stage.stone, L = this.lu; this.shown = s > .003 && s < .95; stage.veil = calm ? +(s > .02 && s < .91) : ease(.012, .035, s) * (1 - ease(.918, .94, s)); L.grow.value = grow; this.cover = grow > .86;
    if (grow < .999 && stone) { const r = this.canvas.getBoundingClientRect(), k = clamp(grow * 4), U0 = stone.unit > 60 ? (this.unit0 = stone.unit) : this.unit0 || 130, far = Math.hypot(this.w, this.h) / 2 / .43; L.box.value.set(this.w / 2, this.h / 2); L.pos.value.set(lerp(stone.x - r.left - this.w / 2, 0, k), lerp(this.h / 2 - (stone.y - r.top), 0, k)); L.unit.value = U0 * (far / U0) ** grow; L.zoom.value = (this.h * .24 / U0) ** (1 - grow); L.bend.value = 1 - ease(.3, .85, grow); L.spin.value.setFromMatrix4((this.m4 ||= new T.Matrix4()).makeRotationFromQuaternion(stone.q)).transpose(); }
    if (!this.shown) { if (this.blank) return false; this.blank = true; } else this.blank = false;
    const u = this.u, T0 = calm ? 0 : t % 900, x = this.q.x * this.pw, y = this.q.y * this.pw; u.now.value = T0;
    u.lit3.value.setFromMatrix4((this.m5 ||= new T.Matrix4()).makeRotationFromEuler((this.eu ||= new T.Euler()).set(-y * .25 + Math.sin(T0 * .23) * .05, x * .4 + Math.sin(T0 * .17) * .12, 0)));
    const at = { s, T0, x, y, dt, wide: this.w / this.h, tall: this.h, white: this.mu.white.value.set(0, 0, 0) }; this.gu.glow.value = 1;
    for (const a of this.acts) { a.w = ease(a.span[0], a.span[1], s) * (1 - ease(a.span[2], a.span[3], s)); if (a.w > 0) { a.update(at); const c = a.cam, f = a.fov * Math.max(1, Math.min(1.5, 1.25 / at.wide)); if (c.fov !== f || c.aspect !== at.wide) { c.fov = f; c.aspect = at.wide; c.updateProjectionMatrix(); } c.updateMatrixWorld(); } }
    if (this.a > .9) { for (const [k, v] of [[.236, 1.1], [.402, .7]]) if (was < k && s >= k && s < k + .05) this.sound.knock(v, .35); for (const k of [.30, .56, .66, .73]) if ((was < k) !== (s < k)) this.sound.whoosh(s > k); LINES.forEach(([a], i) => { if (was < a !== s < a) this.sound.note?.(i * 2 + 1); }); }
  }
}
