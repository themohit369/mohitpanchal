/* "Inside the stone": the section with the large sentence.
   0  The stone of the page waits in the middle, turns clear, grows, and one goes through its face into it.
   1  A skull cut from the same ice as the stone. Something golden glimmers in it.
   2  It opens along a clean cut: a brain of gold.
   3  Its stem runs down as a golden double helix; on the way the metal comes alive and is red, grown matter: human intuition.
   4  The two strands grow scales and are two serpents that turn to each other: work together. Then all of it draws together and is the stone again, lying on the white page.
   The words are plain text and stand still below the picture. Everything follows the scroll (p); the pointer moves the light, a click sends a glint through it.
   The three shapes come ready made from mind-shapes.js. The version before this one is path.js: main.js takes its Path, LINES and HIGH instead, and it is back. */
import { T, View, calm } from './gl.js';
import { stage } from './stage.js';
import { planes } from './rock.js';

const val = (value) => ({ value }), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); }, lerp = (a, b, k) => a + (b - a) * k;
/** When each of the four lines is on the screen, and how high it stands (1 = bottom). */
export const LINES = [[.13, .245], [.285, .395], [.545, .665], [.735, .835]], HIGH = [.81, .81, .81, .81];

/* the helix: it starts in the brain and ends in the necks of the serpents */
const TOP = -.34, LEN = 13.2, TURNS = 6.75, RAD = .40, NECK = .925, END = TOP - LEN * NECK;
/* the way of the camera: [p, position, where it looks, how far it is rolled, angle of view] */
const WAY = [
  [.00, [.9, .2, 7.2], [0, -.42, 0], 0, 34], [.135, [1.8, .15, 6.05], [0, -.50, 0], 0, 34], [.245, [.78, .0, 5.85], [0, -.50, 0], 0, 34], [.31, [.05, .1, 5.5], [0, -.47, 0], 0, 34], [.40, [-.75, .42, 4.7], [0, -.34, 0], 0, 34],
  [.465, [-3.0, .5, 2.3], [0, -.30, 0], .06, 34], [.515, [-2.2, -.75, 1.7], [0, -1.05, -.05], .3, 38], [.57, [-.75, -3.1, 1.75], [0, -3.75, 0], 1.0, 42], [.63, [.75, -5.9, 1.55], [0, -6.5, 0], 1.9, 42], [.69, [.95, -9.0, 2.2], [0, -9.8, 0], 2.7, 40],
  [.755, [.35, -12.6, 3.7], [0, -12.75, 0], Math.PI, 36], [.84, [-.1, -12.9, 3.5], [0, -12.78, 0], Math.PI, 36], [1, [0, -12.9, 5.4], [0, -12.78, 0], Math.PI, 36]];
const flat = WAY.map(([p, a, b, r, f]) => [p, ...a, ...b, r, f]);
/** A smooth way through all the points above. */
const way = (s) => { let i = 0; while (i < flat.length - 2 && s > flat[i + 1][0]) i++; const A = flat[Math.max(0, i - 1)], B = flat[i], C = flat[i + 1], D = flat[Math.min(flat.length - 1, i + 2)], h = C[0] - B[0], u = clamp((s - B[0]) / h), u2 = u * u, u3 = u2 * u; return B.map((b, n) => { const m0 = (C[n] - A[n]) / (C[0] - A[0]) * h, m1 = (D[n] - b) / (D[0] - B[0]) * h; return (2 * u3 - 3 * u2 + 1) * b + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * C[n] + (u3 - u2) * m1; }); };

const BASE = `precision highp float;uniform vec2 ptr,rat,full;uniform float now,rip,open,won;uniform vec4 word;uniform mat3 lit3;
  float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}`;
const COMMON = `${BASE}
  float fb(vec2 p){return vn(p)*.62+vn(p*2.3+7.)*.27+vn(p*5.1+3.)*.11;}
  float lamp(vec3 r,vec3 l,vec3 x,vec2 s,float e){float d=dot(r,l);if(d<=.01)return 0.;vec3 y=cross(l,x);vec2 q=abs(vec2(dot(r,x),dot(r,y))/d)-s;float o=length(max(q,0.))+min(max(q.x,q.y),0.);return smoothstep(e,-e,o);}
  /* the studio round it: black, one large soft light above, two tall strips behind that draw the outline, a low warm one */
  vec3 seen(vec3 r,float e){r=lit3*r;vec3 c=mix(vec3(.012,.012,.016),vec3(.16,.165,.18),smoothstep(-.2,1.,r.y));
    c+=vec3(1.,.985,.95)*3.4*lamp(r,normalize(vec3(-.34,.78,.52)),normalize(vec3(.84,.30,.10)),vec2(.62,.20),.10+e);
    c+=vec3(.95,.97,1.)*2.6*lamp(r,normalize(vec3(.92,.25,-.12)),vec3(0,1,0),vec2(.95,.13),.06+e);c+=vec3(1.,.96,.9)*2.0*lamp(r,normalize(vec3(-.90,-.05,-.25)),vec3(0,1,0),vec2(.85,.10),.06+e);
    c+=vec3(1.,.80,.55)*.55*lamp(r,normalize(vec3(.25,-.85,.45)),vec3(1,0,0),vec2(.7,.3),.25+e);return c;}
  vec3 gold(vec3 n,vec3 w,float ao,float rough){vec3 r=reflect(-w,n),f0=vec3(1.,.66,.235);float nv=max(dot(n,w),0.);vec3 F=f0+(1.-f0)*pow(1.-nv,5.)*.6,c=seen(r,rough)*F;
    /* in the folds the metal sees only itself: it gets deeper and redder */
    c=mix(c*f0*vec3(.9,.42,.18),c,smoothstep(.15,.85,ao))*mix(.10,1.,ao*ao);c+=vec3(.42,.105,.012)*pow(1.-ao,2.)*.34*ao*3.;
    c+=vec3(.23,.098,.014)*(.35+.65*max(dot(n,normalize(vec3(-.4,.75,.5))),0.))*ao;return c;}
  /* a glint that runs over everything after a click */
  float glint(vec3 P){vec2 s=gl_FragCoord.xy/full*2.-1.;float r=length((s-ptr)*rat);return exp(-pow((r-rip*1.6)*5.,2.))*exp(-rip*1.5);}
  vec4 done(vec3 c,float a){vec2 s=gl_FragCoord.xy/full*2.-1.;c*=1.-.90*won*smoothstep(.55,0.,length(max((abs(s-word.xy)-word.zw)*rat,0.)));c=1.-exp(-max(c,0.)*1.12);c=pow(c,vec3(1./2.2));c+=(hash(gl_FragCoord.xy)-.5)/255.;return vec4(c*a,a);}`;
/* the middle line of a strand (k = 0 or 1) at s = 0..1, and its thickness */
const HELIX = `uniform vec3 hp[2],hd[2];
  vec3 coil(float s,float k){float a=s*${(TURNS * 2 * Math.PI).toFixed(4)}+k*3.14159265+(${(-NECK * TURNS * 2 * Math.PI).toFixed(4)}),r=${RAD}*smoothstep(0.,.10,s)+.035;float st=max(1.-s/.055,0.),y=${TOP}-s*${LEN.toFixed(2)}+.42*st*st;return vec3(cos(a)*r+.10*sin(y*.55)*smoothstep(.1,.25,s)*(1.-smoothstep(.75,.9,s)),y,sin(a)*r-.06*(1.-smoothstep(0.,.08,s)));}
  vec3 mid(float s,float k){if(s<${NECK})return coil(s,k);float u=(s-${NECK})/${(1 - NECK).toFixed(4)},u2=u*u,u3=u2*u;vec3 a=coil(${NECK},k),t=(a-coil(${NECK}-.002,k))/.002*.055;int i=k<.5?0:1;return (2.*u3-3.*u2+1.)*a+(u3-2.*u2+u)*t+(3.*u2-2.*u3)*hp[i]+(u3-u2)*hd[i]*.85;}
  float red(float s){return smoothstep(.215,.315,s);}float skin(float s){return smoothstep(.60,.70,s);}
  float thick(float s){return mix(mix(.088,.112,red(s)),.128,skin(s))*mix(1.,.74,smoothstep(.93,1.,s))*mix(1.15,1.,smoothstep(0.,.09,s))*(1.-.42*exp(-pow((s-.055)*38.,2.)));}`;
/* grown, porous matter: cells with holes, in two sizes. x = height, y = hole */
const GROWN = `vec2 cell(vec2 p,float w){vec2 i=floor(p),f=p-i;float a=9.,b=9.,r=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),c=i+g;c.x=mod(c.x,w);vec2 o=g+.15+.7*vec2(hash(c+3.),hash(c+41.))-f;float d=dot(o,o);if(d<a){b=a;a=d;r=hash(c+9.);}else b=min(b,d);}a=sqrt(a);b=sqrt(b);float hole=smoothstep(.16+.26*r,.05+.16*r,a)*step(.30,r);return vec2(smoothstep(.0,.36,b-a)*-.55+.55-hole*1.1,hole);}
  vec2 grown(vec2 p){vec2 a=cell(vec2(p.x*7.,p.y*7.5),7.),b=cell(vec2(p.x*15.,p.y*16.)+vec2(0.,5.),15.);return vec2(a.x+b.x*.42,max(a.y,b.y*.75));}
  /* scales: diamonds that lie one over the other, closed round the body. x = height, y = seam, z = which one */
  vec3 scales(vec2 p){float n=9.;vec2 g=vec2(p.x*n+p.y*3.1,p.x*n-p.y*3.1),i=floor(g),f=g-i;float along=(f.x-f.y)*.5+.5,e=min(min(f.x,1.-f.x),min(f.y,1.-f.y)),id=hash(vec2(i.x-i.y+3.,mod(i.x+i.y,2.*n)));vec2 c=f-.5;float keel=exp(-pow((c.x+c.y)*9.,2.));return vec3(.25+.45*along+.40*smoothstep(0.,.26,e)+.10*keel,smoothstep(.085,.02,e),id);}
  vec3 bump(vec3 n,vec3 P,float h,float k){vec3 X=dFdx(P),Y=dFdy(P),a=cross(Y,n),b=cross(n,X);float d=dot(X,a);vec3 g=(a*dFdx(h)+b*dFdy(h))*sign(d);return normalize(abs(d)*n-g*k);}
  vec3 snake(float h,float seam,float id,vec3 n,vec3 w,float back,float ao){vec3 base=mix(vec3(.30,.155,.045),vec3(.085,.042,.018),smoothstep(.35,.8,id*.55+back*.6)),alb=mix(vec3(.62,.44,.20),base,smoothstep(-.1,.45,back));alb*=mix(1.,.16,seam);vec3 r=reflect(-w,n),F=mix(vec3(.06),alb*1.7,.65);F+=(1.-F)*pow(1.-max(dot(n,w),0.),5.)*.4;float l=max(dot(n,normalize(vec3(-.4,.2,.8))),0.);return (alb*(.10+.55*l)+seen(r,.20)*F*.85)*mix(.25,1.,ao)*(1.-seam*.5);}`;

export class Mind extends View {
  constructor(canvas, host, sound) {
    super(canvas, 34, 60); this.camera.near = .05; this.fine = 1; this.dpr = Math.min(devicePixelRatio || 1, 1.5); this.slow = 0; this.scene.environment = null; this.sound = sound; this.host = host; this.p = this.a = this.s = this.pw = 0; this.track(host); this.q = new T.Vector2(); this.e = new T.Vector2(); this.at1 = new T.Vector3();
    const u = this.u = { now: val(0), ptr: val(new T.Vector2(9, 9)), rip: val(9), rat: val(new T.Vector2(1, 1)), full: val(new T.Vector2(1, 1)), open: val(0), won: val(0), word: val(new T.Vector4(0, 0, 0, 0)), lit3: val(new T.Matrix3()), hp: val([new T.Vector3(), new T.Vector3()]), hd: val([new T.Vector3(), new T.Vector3()]), seenS: val(0) };
    this.strands(); this.lens(); this.load(); stage.path = true; this.fit();
  }
  mat(vertexShader, fragmentShader, more = {}) { return new T.ShaderMaterial({ uniforms: this.u, vertexShader: BASE + vertexShader, fragmentShader: COMMON + fragmentShader, ...more }); }

  /* ---------- the shapes that come ready made ---------- */
  async load() {
    const { PACK, PLACE } = await import('./mind-shapes.js'), raw = Uint8Array.from(atob(PACK), (c) => c.charCodeAt(0)), buf = await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); if (this.dead) return;
    const geo = {}; for (const k in PLACE) {
      const [at, n, m, x, y, z, s] = PLACE[k], lo = [x, y, z], pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), idx = new Uint32Array(m); let o = at; const up = () => { o = (o + 3) & ~3; };
      for (let a = 0; a < 3; a++) { up(); const d = new Int16Array(buf, o, n); let v = 0; for (let i = 0; i < n; i++) { v += d[i]; pos[i * 3 + a] = lo[a] + v * s; } o += n * 2; }
      up(); { const d = new Int32Array(buf, o, m); let v = 0; for (let i = 0; i < m; i++) idx[i] = v += d[i]; o += m * 4; } up(); { const d = new Int8Array(buf, o, n * 2); for (let i = 0; i < n; i++) { nor[i * 4] = d[i]; nor[i * 4 + 1] = d[i + n]; } o += n * 2; } up(); { const d = new Uint8Array(buf, o, n); for (let i = 0; i < n; i++) { nor[i * 4 + 2] = d[i] & 127; nor[i * 4 + 3] = d[i] > 127 ? 127 : 0; } }
      const g = geo[k] = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('lie', new T.BufferAttribute(nor, 4, true)); g.setIndex(new T.BufferAttribute(idx, 1));
    }
    this.bodies(geo); this.made = true; this.force = true;
  }
  bodies(geo) {
    const vert = `attribute vec4 lie;varying vec3 P,N,Q,M;varying float ao,kind;uniform float cutx;void main(){vec3 n=vec3(lie.xy,1.-abs(lie.x)-abs(lie.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x<0.?-1.:1.,n.y<0.?-1.:1.);n=normalize(n);Q=position;M=n;ao=lie.z;kind=lie.w;vec4 p=modelMatrix*vec4(position,1.);P=p.xyz;N=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*p;}`, vars = 'varying vec3 P,N,Q,M;varying float ao,kind;';
    /* gold: the brain, polished; the small brain behind it is finer and duller, like worked wire */
    const gold = this.mat(vert, `${vars}void main(){vec3 n=normalize(N),w=normalize(cameraPosition-P);vec2 q=Q.yz*9.;n=normalize(n+(vec3(vn(q),vn(q+9.),vn(q+31.))-.5)*.10);vec3 c=gold(n,w,ao,mix(.07,.20,kind));c*=mix(.10,1.05,open);float band=exp(-pow((Q.z+Q.y*.4-mod(now*.32,5.)+2.)*3.2,2.));c*=1.+band*.55;c+=vec3(1.,.72,.3)*glint(P)*(.25+ao)*.6;gl_FragColor=done(c,1.);}`);
    this.brain = new T.Group(); for (const x of [1, -1]) { const m = new T.Mesh(geo.brain, gold); m.scale.set(x, 1, x < 0 ? .985 : 1); m.position.set(x < 0 ? -.004 : .004, x < 0 ? .006 : 0, 0); m.frustumCulled = false; this.brain.add(m); } this.brain.scale.setScalar(.74); this.brain.position.set(0, .30, -.12); this.scene.add(this.brain);
    /* ice: the skull. First its depth, so that only the nearest face is seen, then the glass itself, through which the gold shines */
    const ICE = `${vars}uniform vec3 core;void main(){vec3 n=normalize(N),w=normalize(cameraPosition-P);float face=smoothstep(.9,.99,-M.x)*smoothstep(.03,.012,Q.x);
        vec2 q=abs(M.z)>.6?Q.xy:abs(M.y)>.6?Q.xz:Q.yz;float f=fb(q*3.4+3.),f2=fb(q*9.+17.),crack=smoothstep(.022,.0,abs(vn(q*2.6+f*2.2)-.5))+.6*smoothstep(.016,.0,abs(vn(q*5.2-f2*1.6+31.)-.5));vec3 t=vec3(vn(q*5.+7.),vn(q*5.+19.),vn(q*5.+43.))-.5,t2=vec3(vn(q*16.+7.),vn(q*16.+19.),vn(q*16.+43.))-.5;
        n=normalize(n+(t*.30+t2*.12)*(1.-face));float nv=max(dot(n,w),0.),fr=pow(1.-nv,3.);vec3 r=reflect(-w,n),e=seen(r,.05),in1=seen(refract(-w,n,.74)*vec3(-1.,1.,-1.),.30);
        vec3 c=vec3(.030,.040,.058)+in1*vec3(.10,.125,.16)+e*(.13+.75*fr)+vec3(.50,.60,.74)*fr*.42;c+=vec3(.55,.66,.80)*(crack*.16+smoothstep(.55,.9,f)*.09);
        c*=mix(.10,1.,pow(ao,1.5));/* the light of the gold inside */vec3 l=core-P;float d=dot(l,l);c+=vec3(1.,.50,.12)*(max(dot(n,normalize(l)),0.)*.9+.12+face*.5)*open/(.35+d*1.5);c+=face*vec3(.55,.62,.72)*(.10+.2*f2+crack*.3);
        c=mix(c,vec3(.62,.70,.80)*(.10+.75*max(dot(n,normalize(vec3(-.4,.55,.75))),0.))*ao*ao+e*.22,smoothstep(.3,.8,kind)*.8);/* the teeth are milkier ice */c+=vec3(.8,.9,1.)*glint(P)*.5;float a=mix(.50,.97,clamp(fr*1.3+(1.-ao)*.9+face+crack*.3+dot(e,vec3(.12)),0.,1.));gl_FragColor=done(c,a);}`;
    this.u.core = val(this.brain.position.clone()); const deep = new T.ShaderMaterial({ uniforms: this.u, vertexShader: BASE + vert, fragmentShader: 'void main(){gl_FragColor=vec4(0.);}', colorWrite: false, side: T.DoubleSide }), ice = this.mat(vert, ICE, { transparent: true, premultipliedAlpha: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, depthFunc: T.LessEqualDepth, depthWrite: false });
    this.half = [1, -1].map((x) => { const g = new T.Group(), a = new T.Mesh(geo.skull, deep), b = new T.Mesh(geo.skull, ice); a.renderOrder = 2; b.renderOrder = 3; for (const m of [a, b]) { m.scale.x = x; m.frustumCulled = false; g.add(m); } this.scene.add(g); return g; });
    /* the heads of the serpents */
    const head = this.mat(vert, `${GROWN}${vars}void main(){vec3 n=normalize(N),w=normalize(cameraPosition-P);
        if(kind>.5){vec3 q=(Q-vec3(sign(Q.x)*.262,.125,.33))/vec3(.088,.098,.108);float slit=smoothstep(.10,.04,abs(q.z)*1.0+q.y*q.y*.10),ring=smoothstep(.95,.70,length(q.yz)),rad=vn(vec2(atan(q.y,q.z)*6.,length(q.yz)*2.));vec3 c=mix(vec3(.02,.012,.004),mix(vec3(.75,.36,.03),vec3(1.,.70,.18),rad)*.75,ring);c=mix(c,vec3(.002),slit);vec3 r=reflect(-w,n);c+=seen(r,.02)*.45;gl_FragColor=done(c,1.);return;}
        vec3 a=abs(M);vec2 q=a.y>.55?Q.xz*vec2(1.,.8):a.x>a.z?Q.zy*vec2(.8,1.):Q.xy;float big=mix(8.,13.,smoothstep(.0,.7,Q.z)*step(.55,a.y)+step(a.y,.55)*.3);vec2 g=q*big,i=floor(g),f=g-i;float A=9.,B=9.,id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 c=vec2(x,y),o=c+.2+.6*vec2(hash(i+c+3.),hash(i+c+41.))-f;float d=dot(o,o);if(d<A){B=A;A=d;id=hash(i+c+9.);}else B=min(B,d);}float s=sqrt(B)-sqrt(A),seam=smoothstep(.13,.02,s);
        n=bump(n,P,smoothstep(0.,.35,s)*.009,1.);float back=smoothstep(-.12,.22,Q.y);vec3 c=snake(1.,seam,id,n,w,back,ao*ao);c+=vec3(1.,.8,.5)*glint(P)*.3;gl_FragColor=done(c,1.);}`);
    this.heads = [0, 1].map(() => { const m = new T.Mesh(geo.snake, head); m.frustumCulled = false; m.scale.setScalar(.315); this.scene.add(m); return m; });
  }

  /* ---------- the double helix: two strands and the steps between them. What it is made of depends only on how far down one is ---------- */
  strands() {
    const N = 1500, K = 30, pos = [], idx = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= K; j++) { pos.push(i / N, j / K, 0); if (i < N && j < K) { const a = i * (K + 1) + j; idx.push(a, a + 1, a + K + 1, a + 1, a + K + 2, a + K + 1); } }
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.setAttribute('which', new T.InstancedBufferAttribute(new Float32Array([0, 1]), 1)); g.instanceCount = 2;
    const vars = 'varying vec3 P,N;varying vec2 uvv;varying float S1,back;', PAINT = `
      vec3 matter(vec3 P,vec3 n,vec2 uvv,float s,float back,float ao){vec3 w=normalize(cameraPosition-P);float k=red(s+(vn(uvv*vec2(6.,5.))-.5)*.05),m=skin(s+(vn(uvv*vec2(8.,4.)+9.)-.5)*.05);vec3 c=vec3(0.);
        if(k<1.){vec3 g=normalize(n+(vec3(vn(uvv*vec2(4.,2.)),vn(uvv*vec2(4.,2.)+9.),vn(uvv*vec2(4.,2.)+31.))-.5)*.05);c=gold(g,w,ao,.03);}
        if(k>0.&&m<1.){vec2 h=grown(uvv);vec3 b=bump(n,P,h.x*.022,1.);float nv=max(dot(b,w),0.),l=max(dot(b,normalize(vec3(-.45,.5,.75))),0.),l2=max(dot(b,normalize(vec3(.9,-.2,-.35))),0.);vec3 q=vec3(.62,.016,.014)*(.05+.95*l)+vec3(.9,.05,.03)*l2*.5+vec3(1.,.10,.06)*pow(1.-nv,2.5)*.55+seen(reflect(-w,b),.22)*vec3(.075,.05,.05);q*=(1.-.93*h.y)*smoothstep(-.6,.55,h.x)*ao;q+=vec3(.55,.015,.01)*exp(-pow((fract(s*9.-now*.16)-.5)*7.,2.))*(.25+.75*smoothstep(.1,.6,h.x))*.55;/* a pulse runs through it */c=mix(c,q,k);}
        if(m>0.){vec3 h=scales(uvv*vec2(1.,1.15));vec3 b=bump(n,P,h.x*.014,1.);c=mix(c,snake(h.x,h.y,h.z,b,w,back,ao),m);}
        c+=mix(vec3(1.,.75,.4),vec3(1.,.3,.2),k*(1.-m))*glint(P)*.4;return c;}`;
    const tube = new T.Mesh(g, this.mat(`attribute float which;${HELIX}${vars}
      void main(){float s=position.x,a=position.y*6.2831853;vec3 C=mid(s,which),t=normalize(mid(s+.0012,which)-mid(s-.0012,which)),ax=vec3(0.,s*-${LEN.toFixed(2)}+${TOP},0.),o=C-ax;o.y=0.;o=normalize(o-t*dot(o,t)+1e-5);vec3 b=cross(t,o),d=cos(a)*o+sin(a)*b;float r=thick(s);
        float k=red(s)*(1.-skin(s));r*=1.+k*(.16*(vn(vec2(cos(a)*1.4+3.,s*70.))-.5)+.10*(vn(vec2(sin(a)*2.+9.,s*150.))-.5));vec3 Pp=C+d*r;P=Pp;N=d;uvv=vec2(position.y,s*${(LEN * 1.9).toFixed(2)});S1=s;back=dot(d,o)*.5+.5;gl_Position=projectionMatrix*viewMatrix*vec4(Pp,1.);}`,
      `${HELIX}${GROWN}${vars}${PAINT}void main(){float ao=mix(.45,1.,smoothstep(.0,.10,S1));vec3 c=matter(P,normalize(N),uvv,S1,back,ao);gl_FragColor=done(c,1.);}`)); tube.frustumCulled = false;
    const n = 92, r = new T.InstancedBufferGeometry(), q = new T.CylinderGeometry(1, 1, 1, 14, 10, true); r.index = q.index; r.setAttribute('position', q.attributes.position); r.setAttribute('which', new T.InstancedBufferAttribute(new Float32Array(n).map((_, i) => lerp(.075, NECK - .012, i / (n - 1))), 1)); r.instanceCount = n;
    const rung = new T.Mesh(r, this.mat(`attribute float which;${HELIX}${vars}void main(){float s=which;vec3 A=mid(s,0.),B=mid(s,1.),t=normalize(B-A),o=normalize(cross(t,vec3(0.,1.,0.))),b=cross(t,o);float u=position.y+.5,k=red(s)*(1.-skin(s)),r=mix(mix(.034,.036,red(s)),.022,skin(s));r*=1.+k*.35*sin(u*26.+s*300.)+.35*pow(abs(u*2.-1.),6.);vec3 d=o*position.x+b*position.z;P=mix(A,B,u)+d*r;N=d;uvv=vec2(atan(position.x,position.z)/6.2831853+.5,u*1.1+s*80.);S1=s;back=u;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
      `${HELIX}${GROWN}${vars}${PAINT}void main(){float e=abs(back*2.-1.),ao=mix(1.,.35,smoothstep(.62,.95,e)),m=skin(S1);vec3 n=normalize(N),w=normalize(cameraPosition-P);vec3 c=m<1.?matter(P,n,uvv,min(S1,.60),.5,ao):vec3(0.);if(m>0.)c=mix(c,gold(n,w,ao,.12)*.42,m);gl_FragColor=done(c,1.);}`)); rung.frustumCulled = false;
    this.coil = [tube, rung]; this.scene.add(tube, rung);
  }

  /* ---------- the stone as a lens: what lies behind its faces is this world ---------- */
  lens() {
    this.sheet = new T.WebGLRenderTarget(4, 4, { samples: 4 }); const u = this.lu = { map: val(this.sheet.texture), cut: val(planes), box: val(new T.Vector2(1, 1)), pos: val(new T.Vector2()), unit: val(100), zoom: val(1), bend: val(0), grow: val(1), spin: val(new T.Matrix3()), dot1: val(new T.Vector2()) };
    this.top = new T.Scene(); this.eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.top.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, blending: T.NoBlending, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 v;uniform sampler2D map;uniform vec4 cut[${planes.length}];uniform vec2 box,pos,dot1;uniform float unit,zoom,bend,grow;uniform mat3 spin;
      vec3 tx(vec2 p){return texture2D(map,p).rgb;}float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
      /* smooth edges: along every step in brightness the picture is blended the way the step runs */
      vec3 fine(vec2 p){vec3 M=tx(p);float a=lum(tx(p+vec2(-1,-1)*dot1)),b=lum(tx(p+vec2(1,-1)*dot1)),c=lum(tx(p+vec2(-1,1)*dot1)),d=lum(tx(p+vec2(1,1)*dot1)),m=lum(M),lo=min(m,min(min(a,b),min(c,d))),hi=max(m,max(max(a,b),max(c,d)));if(hi-lo<max(.04,hi*.12))return M;
        vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d));g=clamp(g/(min(abs(g.x),abs(g.y))+max((a+b+c+d)*.03,.008)),-8.,8.)*dot1;vec3 e=.5*(tx(p-g/6.)+tx(p+g/6.)),f=e*.5+.25*(tx(p-g*.5)+tx(p+g*.5));float k=lum(f);return k<lo||k>hi?e:f;}
      vec2 fold(vec2 p){return 1.-abs(1.-mod(p,2.));}
      void main(){if(grow>.999){gl_FragColor=vec4(fine(v*.5+.5),1.);return;}
        vec2 q=(v*box-pos)/unit;vec3 o=spin*vec3(0.,0.,6.21),r=spin*normalize(vec3(q,-6.21)),n1=vec3(0.),n2=vec3(0.);float a=-99.,a2=-99.,b=99.;
        for(int i=0;i<${planes.length};i++){float d=dot(r,cut[i].xyz),t=(cut[i].w*.985-dot(o,cut[i].xyz))/d;if(d<0.){if(t>a){a2=a;a=t;n1=cut[i].xyz;}else a2=max(a2,t);}else if(t<b){b=t;}}
        float h=b-a,al=smoothstep(0.,max(fwidth(h),1e-4)*1.5,h);if(al<=0.){gl_FragColor=vec4(0.);return;}
        /* through the front face, across the ice, out at the back */
        vec3 p=o+r*a,s=refract(r,n1,1./1.31);float l=9.;for(int i=0;i<${planes.length};i++){float d=dot(s,cut[i].xyz);if(d>.001){float t=(cut[i].w*.985-dot(p,cut[i].xyz))/d;if(t<l){l=t;n2=cut[i].xyz;}}}
        p+=s*max(l,0.);vec3 e=refract(s,-n2,1.31);if(dot(e,e)<.01)e=reflect(s,n2);vec3 P=p*spin,E=e*spin;vec2 w=mix(q,P.xy+E.xy*.9,bend);
        vec3 c=fine(fold((pos*(1.-1./max(zoom,1.))+w*unit*zoom)/box*.5+.5));
        vec3 N=n1*spin,Rr=reflect(normalize(vec3(q,-6.21)),N);float f=pow(1.-abs(dot(n1,r)),4.),edge=exp(-(a-a2)*(9.+unit*.12)),sun=max(dot(N,normalize(vec3(-.45,.72,.53))),0.);
        c=c*(1.-.35*f*bend)+bend*(vec3(.10)*sun*sun+vec3(.75)*f+vec3(.55)*edge*(.25+sun)+vec3(.9)*smoothstep(.93,.99,dot(Rr,normalize(vec3(-.3,.7,.62)))));
        c+=(1.-bend)*(1.-smoothstep(.9,1.,grow))*edge*.35;gl_FragColor=vec4(min(c,1.)*al,al);}` })));
  }
  draw(R, w, h) {
    const k = this.fine, a = Math.max(2, Math.round(w * k)), b = Math.max(2, Math.round(h * k)), s = this.sheet; if (s.width !== a || s.height !== b) s.setSize(a, b);
    this.u.full.value.set(a, b); this.lu.dot1.value.set(1 / a, 1 / b); if (this.lu.grow.value <= 0 && !this.shown) return;
    R.setRenderTarget(s); R.setClearColor(0, 1); R.clear(); R.render(this.scene, this.camera); R.setClearColor(0, 0); R.setRenderTarget(null); R.render(this.top, this.eye);
  }
  resize() { const m = Math.min(this.w, this.h); this.u.rat.value.set(this.w / m, this.h / m); }
  dispose() { this.dead = true; stage.path = false; stage.veil = 0; this.sheet.dispose(); super.dispose(); }
  /** A click: a glint runs out from the pointer. */
  wave() { this.u.rip.value = 0; this.sound.knock(.35, 1.6); }
  /** Where the words are, in parts of the screen; it gets dark behind them. */
  words(i, el, on) { if (on > .01) { this.u.word.value.set(0, 1 - 2 * HIGH[i], el.w / this.w + .02, el.h / this.h * .8); this.u.won.value = Math.min(1, on * 1.4); this.held = true; } }

  update(dt, t) {
    const u = this.u, was = this.s, d = this.p - this.s; this.s += d * (calm ? 1 : 1 - Math.exp(-dt * 5)); const s = this.s;
    this.pw += ((this.over ? 1 : 0) - this.pw) * (1 - Math.exp(-dt * 6)); this.e.set(this.px, this.py).sub(this.q).multiplyScalar(1 - Math.exp(-dt * 5)); this.q.add(this.e);
    if (!this.held) u.won.value = 0; this.held = false; if (u.rip.value < 4) u.rip.value += dt;
    /* a machine that cannot keep up gets a slightly coarser picture */
    this.slow = lerp(this.slow, dt > .026 ? 1 : 0, .03); if (this.slow > .6 && this.fine > .55 && !this.force) { this.fine *= .85; this.slow = 0; }
    /* the way in (.03 to .135) and the way out (.845 to .915). The stone of the page (rock.js) lies on top until this one stands in exactly the same place, then it fades; at the end the other way round */
    const grow = calm ? +(s > .03 && s < .9) : ease(.03, .135, s) * (1 - ease(.845, .915, s)), stone = stage.stone, L = this.lu; this.shown = s > .003 && s < .95; stage.veil = calm ? +(s > .02 && s < .91) : ease(.012, .035, s) * (1 - ease(.918, .94, s)); L.grow.value = grow; this.cover = grow > .86;
    if (grow < .999 && stone) { const r = this.canvas.getBoundingClientRect(), k = clamp(grow * 4), U0 = stone.unit > 60 ? (this.unit0 = stone.unit) : this.unit0 || 130, far = Math.hypot(this.w, this.h) / 2 / .43; L.box.value.set(this.w / 2, this.h / 2); L.pos.value.set(lerp(stone.x - r.left - this.w / 2, 0, k), lerp(this.h / 2 - (stone.y - r.top), 0, k)); L.unit.value = U0 * (far / U0) ** grow; L.zoom.value = (this.h * .24 / U0) ** (1 - grow); L.bend.value = 1 - ease(.3, .85, grow); L.spin.value.setFromMatrix4((this.m4 ||= new T.Matrix4()).makeRotationFromQuaternion(stone.q)).transpose(); }
    if (!this.shown) { if (this.blank) return false; this.blank = true; } else this.blank = false;
    /* while nobody scrolls or points, film speed is enough */
    if (Math.abs(d) < .0004 && this.e.lengthSq() < 1e-7 && u.rip.value > 3 && !this.force && s > .14 && s < .84 && (this.rest = (this.rest || 0) + 1) % 2) return false;
    const T0 = calm ? 0 : t % 900, c = this.camera, qx = this.q.x * this.pw, qy = this.q.y * this.pw; u.now.value = T0; u.ptr.value.copy(this.q);
    /* the light goes with the pointer, and wanders a little by itself */
    u.lit3.value.setFromMatrix4((this.m5 ||= new T.Matrix4()).makeRotationFromEuler((this.eu ||= new T.Euler()).set(-qy * .28 + Math.sin(T0 * .23) * .06, qx * .45 + Math.sin(T0 * .17) * .16, 0)));
    const opens = ease(.275, .385, s), off = ease(.385, .475, s); u.open.value = lerp(.10, 1, ease(.255, .36, s)); if (s > .5) u.open.value = 1;
    if (this.made) {
      this.brain.visible = s < .60; this.brain.rotation.set(0, Math.sin(T0 * .3) * .03, 0); this.brain.scale.setScalar(.74 * (1 + .006 * Math.sin(T0 * 1.6)));
      this.half.forEach((g, i) => { const x = i ? -1 : 1; g.visible = s < .475; g.position.set(x * (opens * .74 + off * 3.4), -opens * .02, opens * .10 + off * 2.6); g.rotation.set(0, x * (opens * .34 + off * .8), -x * opens * .10); });
    }
    const w = way(s), low = s > .48, br = calm ? 0 : 1; this.coil.forEach((m) => { m.visible = s > .27; });
    /* the serpents: first they look away from each other, then past the visitor to one another */
    { const k = ease(.735, .82, s), a = lerp(1.35, -1.12, k), on = s > .60; for (let i = 0; i < 2; i++) { const x = i ? -1 : 1, b = a + br * Math.sin(T0 * .7 + i * 2) * .07 + qx * .12 * x, y = br * Math.sin(T0 * .55 + i * 1.7) * .05 + qy * .10; const H = u.hp.value[i].set(x * lerp(.62, .80, Math.sin(k * Math.PI) * .3 + k * .7), END - .82 - .05 * x * Math.sin(T0 * .4) * br, .26), D = u.hd.value[i].set(x * Math.sin(b), -.10 + y, Math.cos(b)).normalize(); if (!this.made) continue; const m = this.heads[i]; m.visible = on; m.position.copy(H).addScaledVector(D, .19); const z = D, X = (this.v1 ||= new T.Vector3()).set(0, -1, 0).cross(z).normalize(), Y = (this.v2 ||= new T.Vector3()).crossVectors(z, X); m.quaternion.setFromRotationMatrix((this.m6 ||= new T.Matrix4()).makeBasis(X, Y, z)); } }
    c.position.set(w[1] + qx * .22 + br * Math.sin(T0 * .31) * .03, w[2] + qy * .14 * (low ? -1 : 1) + br * Math.sin(T0 * .27 + 2) * .025, w[3]); c.up.set(Math.sin(w[7]), Math.cos(w[7]), 0); c.lookAt(this.at1.set(w[4], w[5], w[6])); const fov = w[8] * Math.max(1, Math.min(1.5, 1.25 / (this.w / this.h))); if (Math.abs(fov - c.fov) > .01) { c.fov = fov; c.updateProjectionMatrix(); } c.updateMatrixWorld();
    if ((was < .28) !== (s < .28) && this.a > .9) this.sound.whoosh(s > .28);
    LINES.forEach(([a], i) => { if (was < a !== s < a && this.a > .9) this.sound.note?.(i * 2 + 1); });
  }
}
