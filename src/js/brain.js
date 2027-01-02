/* "Inside the stone": the section with the large sentence.
   0  The stone of the page waits in the middle, turns clear, grows, and one goes through its face into it.
   1  A room of glazed ceramic tiles, all of one colour (TILE), bent out of shape, straightens while it is read: clarity, systems.
   2  The tiles turn into clear glass; the room bends like one cloth and closes into a ball. Everything around is dark, the tiles open, and under them lies a brain of clear ice, seen from above. Its folds rise and frost grows over it. Then its halves part and one goes in between them, among the nerve cells: human intuition.
   3  All its fibres find their place and run in straight lines: work together. Then all of it draws together and is the stone again, lying on the white page.
   The words are plain text and stand still. Everything follows the scroll (p); the pointer bends the room a little, a click sends a wave through it. The version with the brain of glass tiles is js/path.js. */
import { T, View, touch, calm } from './gl.js';
import D, { hexNum } from './live.js';
import { stage } from './stage.js';
import { planes } from './rock.js';

const lin = (c) => (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4), col = (h) => { const n = hexNum(h); return new T.Vector3(lin((n >> 16) / 255), lin((n >> 8 & 255) / 255), lin((n & 255) / 255)); }, val = (value) => ({ value });
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); }, lerp = (a, b, k) => a + (b - a) * k;
const W = 8, HI = 5, S = .5, LONG = 72; /* the room and its tiles */
const TILE = 0; /* the glaze of the tiles: 0 = black, 1 = white */
/** When each of the four lines is on the screen, and how high it stands (1 = bottom). */
export const LINES = [[.09, .235], [.255, .36], [.50, .605], [.725, .83]], HIGH = [.5, .5, .885, .5];

/** One hair, many times: a blade of a few pieces. seed = where it stands, how long, how wild. */
function hairs(count, parts = 4) {
  const g = new T.InstancedBufferGeometry(), p = [], idx = [], s = new Float32Array(count * 4); let a = 91; const rnd = () => (a = (a * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i <= parts; i++) { p.push(-1, i / parts, 0, 1, i / parts, 0); if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); }
  for (let i = 0; i < count * 4; i++) s[i] = rnd(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('seed', new T.InstancedBufferAttribute(s, 4)); g.setIndex(idx); g.instanceCount = count; return g;
}

/* ---------- light ---------- */
const HEAD = `precision highp float;precision highp sampler2D;uniform vec3 ac,ink,pl,hue;uniform vec2 ptr,rat;uniform float now,push,rip,open,won,dawn;uniform vec2 full;uniform vec4 word,name;
  float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}`;
const LIGHT = `const vec3 WARM=vec3(.25,.42,1.),KEY=vec3(-.417,.695,.585);
  float lamp(vec3 r,vec3 l,vec3 x,vec2 s,float e){float d=dot(r,l);if(d<=.01)return 0.;vec3 y=cross(l,x);vec2 q=abs(vec2(dot(r,x),dot(r,y))/d)-s;float o=length(max(q,0.))+min(max(q.x,q.y),0.);return smoothstep(e,-e,o);}
  /* what a polished surface sees: the frames of the tunnel, the light at its end, and two soft lamps */
  vec3 seen(vec3 r,float e){float a=acos(clamp(-r.z,-1.,1.)),b=.5+.5*sin(a*24.+cos(atan(r.y,r.x)*4.+a*5.)*1.5-now*1.4);vec3 c=hue*mix(smoothstep(.3,.7,b),.5,min(e*2.5,1.))*(.18+.5*smoothstep(2.6,.5,a))*open+vec3(.035);
    c+=mix(vec3(.86,.92,1.),hue,.5)*open*(2.2*exp(-a*a*mix(26.,7.,e)));
    c+=vec3(1.)*5.*lamp(r,normalize(vec3(-.2,.86,.42)),vec3(1,0,0),vec2(.6,.16),.03+e)+vec3(.72,.84,1.)*2.6*lamp(r,normalize(vec3(-.9,.12,.36)),normalize(vec3(.37,0.,.93)),vec2(.1,.8),.03+e)+WARM*3.2*lamp(r,normalize(vec3(.92,.1,.2)),normalize(vec3(.21,0.,-.97)),vec2(.09,.8),.03+e);return c;}
  vec3 matter(vec3 P,vec3 n,vec3 alb,float metal,float rough,float ao){vec3 w=normalize(cameraPosition-P);if(dot(n,w)<0.)n=normalize(n-w*dot(n,w)*1.02);vec3 r=reflect(-w,n);float nv=max(dot(n,w),0.);
    vec3 f0=mix(vec3(.045),alb,metal),F=f0+(max(vec3(1.-rough),f0)-f0)*pow(1.-nv,5.),dif=vec3(1.)*2.*max(dot(n,KEY),0.)+vec3(.6,.72,1.)*1.2*open*max(-n.z*.8+.1,0.)+hue*.35*open*(.6-.4*n.y)+.06;
    return (alb*(1.-metal)*dif+seen(r,rough*.7)*F)*ao;}`;
const ICE = `float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
  float fb(vec2 p){return vn(p)*.62+vn(p*2.3+7.)*.27+vn(p*5.1+3.)*.11;}
  /* how the surface of the ice lies: calm waves, fine ripples, small melted dents */
  vec2 bumps(vec2 p){const float e=.035;float a=fb(p);return vec2(fb(p+vec2(e,0.))-a,fb(p+vec2(0.,e))-a)/e;}
  /* what froze into it: hairline cracks (x) and clouds of frost (y) */
  vec2 veins(vec2 p){float b=fb(p*1.3+11.),w=abs(vn(p*.9+b*2.2)-.5),v=abs(vn(p*1.9-b*1.7+31.)-.5);return vec2(smoothstep(.016,.0,w)*.9+smoothstep(.010,.0,v)*.6*step(.5,b),smoothstep(.20,.0,w)*.22+smoothstep(.50,.95,b)*.45);}`;
const OUT = 'vec2 scr=gl_FragCoord.xy/full*2.-1.;c*=1.-.84*won*smoothstep(.5,0.,length(max((abs(scr-word.xy)-word.zw)*rat,0.)));c*=1.-.8*smoothstep(.3,0.,length(max((abs(scr-name.xy)-name.zw)*rat,0.)))*(1.-smoothstep(.6,.72,dawn));c=max(c,0.);c=vec3(dot(c,vec3(.25,.55,.20))*.86);c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.);';

export class Path extends View {
  constructor(canvas, host, sound) {
    super(canvas, 50, 170); this.fine = .8; this.dpr = Math.min(devicePixelRatio || 1, 1.5); this.slow = 0; this.scene.environment = null; this.sound = sound; this.host = host; this.p = this.a = this.s = this.pw = 0; this.track(host); this.q = new T.Vector2(); this.e = new T.Vector2(); 
    const l = D.look, u = this.u = { ac: val(col(l.ac)), ink: val(col(l.ink)), pl: val(col(l.pl)), hue: val(new T.Vector3()), now: val(0), ptr: val(new T.Vector2(9, 9)), push: val(0), rip: val(9), rat: val(new T.Vector2(1, 1)), full: val(new T.Vector2(1, 1)), open: val(0), dawn: val(0), tidy: val(0), bent: val(1), cam: val(0), front: val(48), word: val(new T.Vector4(0, 0, .5, .2)), name: val(new T.Vector4(-9, 9, 0, 0)), won: val(0), run: val(0), stage: val(0), liquid: val(0), wide: val(2.1), turn: val(0), form: val(0), melt: val(0), mind: val(new T.Matrix4()), show: val(0), show2: val(0), frost: val(0), folds: val(null), rise: val(0), part: val(0), there: val(0), roll: val(0), crease: val(0) };
    const add = (geo, vertexShader, fragmentShader, more = {}) => { const m = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: u, vertexShader: HEAD + vertexShader, fragmentShader: HEAD + LIGHT + ICE + fragmentShader, ...more })); m.frustumCulled = false; this.scene.add(m); return m; };
    this.room = this.tiles(add); this.skin = this.glass(add, null, 52, 36, true); this.mind = new T.Object3D(); this.ice = this.brain(add); this.net1 = this.cells(add); this.lens(); stage.path = true; this.fit();
  }

  /* ---------- the room: every tile is its own piece, so each can turn, bend with the wall and leave ---------- */
  tiles(add) {
    const round = Math.round((W + HI) * 2 / S), n = round * Math.round(LONG / S), at = new Float32Array(n * 3); let i = 0;
    for (let a = 0; a < round; a++) for (let b = 0; b < LONG / S; b++) { at[i++] = a * S; at[i++] = b * S; at[i++] = Math.random(); }
    const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('at', new T.InstancedBufferAttribute(at, 3)); g.instanceCount = n;
    return add(g, `attribute vec3 at;uniform float bent,cam,front;varying vec3 P;varying vec2 uvv;flat varying vec3 kind;varying float vd;
      const float W=${W}.,H=${HI}.;
      /* a point of the wall: a = way round the room, s = way into it */
      vec3 wall(float a,float s){a=mod(a,2.*(W+H));vec2 q=a<W?vec2(a-W/2.,-H/2.):a<W+H?vec2(W/2.,a-W-H/2.):a<2.*W+H?vec2(W/2.-(a-W-H),H/2.):vec2(-W/2.,H/2.-(a-2.*W-H));
        float d=s-cam,b=bent;float k=max(d,0.);
        q*=1.+b*(.30*sin(s*.31+now*.22)+.16*sin(q.x*.9+s*.2))*smoothstep(0.,7.,k);
        float t=b*(.030*k*sin(now*.13+.6)+.012*k);q=mat2(cos(t),sin(t),-sin(t),cos(t))*q;
        q+=b*vec2(.019*k*k,.0055*k*k*sin(s*.09+1.));return vec3(q,-s);}
      vec3 face(float a){a=mod(a,2.*(W+H));return a<W?vec3(0,1,0):a<W+H?vec3(-1,0,0):a<2.*W+H?vec3(0,-1,0):vec3(1,0,0);}
      vec3 turn(vec3 v,vec3 k,float a){return v*cos(a)+cross(k,v)*sin(a)+k*dot(k,v)*(1.-cos(a));}
      void main(){float h=${S / 2};vec2 m=at.xy+h;vec3 C=wall(m.x,m.y),n=face(m.x),Q=wall(clamp(at.x+(position.x+.5)*${S},at.x+.0001,at.x+${S - .0001}),at.y+(position.y+.5)*${S})-C;uvv=position.xy;
        vec4 e=projectionMatrix*viewMatrix*vec4(C,1.);vec2 o=e.xy/max(e.w,.001);float d=m.y-cam,gone=step(front,d+at.z*6.);
        /* the words: tiles behind them turn their black side, the edge stays a little ragged */
        vec2 w=(abs(o-word.xy)-word.zw)*rat;float f=e.w>0.?smoothstep(.20,.02,length(max(w,0.))+at.z*.09)*won:0.;w=(abs(o-name.xy)-name.zw)*rat;if(e.w>0.)f=max(f,smoothstep(.2,.02,length(max(w,0.))+at.z*.09));
        float black=${1 - TILE}.;
        float near=exp(-dot((o-ptr)*rat,(o-ptr)*rat)*9.)*push,r=length((o-ptr)*rat),wave=exp(-pow((r-rip*1.5)*5.,2.))*exp(-rip*1.7);
        float swell=exp(-pow((d-46.+mod(now*3.2,64.)+(at.z-.5)*1.5)*.42,2.))*(1.-f);C+=n*(near*.42*(1.-f*.8)+wave*.8+swell*.55);Q=turn(Q,normalize(vec3(n.y,n.x,.0001)),swell*.5);
        Q=turn(Q,normalize(vec3(n.y,n.x,.0001)),0.);Q=turn(Q,vec3(0,0,1),(near*(at.z-.5)*.5+wave*(at.z-.5))*2.);
        /* a ring of darkness comes from the far end towards the visitor; behind it the room is gone and the tunnel stands there */
        Q*=1.-gone;
        kind=vec3(black,at.z+floor(clamp(swell,0.,.99)*50.)*2.,f);vd=d;P=C+Q;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);if(d<-2.5||gone>.5)gl_Position=vec4(9.,9.,9.,1.);}`,
      `varying vec3 P;varying vec2 uvv;flat varying vec3 kind;varying float vd;uniform float cam,front;
      /* the pattern of the walls as a ray inside the room meets it: that is what the glass reflects */
      float board(vec3 o,vec3 r,out float t){const float W=${W}.,H=${HI}.;vec2 k=(vec2(W,H)*.5*sign(r.xy)-o.xy)/(r.xy+sign(r.xy)*1e-4);t=min(k.x,k.y);vec3 h=o+r*t;float a=k.y<k.x?(r.y<0.?h.x+W*.5:W+H+W*.5-h.x):(r.x>0.?W+h.y+H*.5:2.*W+H+H*.5-h.y);vec2 g=abs(fract(vec2(a,-h.z)/${S})-.5);return (.86+.14*hash(floor(vec2(a,-h.z)/${S})))*smoothstep(.5,.45,max(g.x,g.y));}
      void main(){vec3 n=normalize(cross(dFdx(P),dFdy(P))),w=normalize(cameraPosition-P);if(dot(n,w)<0.)n=-n;vec2 e=.5-abs(uvv);float px=max(fwidth(uvv.x),fwidth(uvv.y)),far=smoothstep(.02,.16,px),m=min(e.x,e.y),edge=smoothstep(.0,.02+px,m);
        /* every tile is glazed ceramic: a flat face with soft, rounded edges */
        vec3 X=dFdx(P),Y=dFdy(P);vec2 ux=dFdx(uvv),uy=dFdy(uvv);float det=ux.x*uy.y-uy.x*ux.y;det=abs(det)<1e-9?1e-9:det;vec3 tx=normalize((X*uy.y-Y*ux.y)/det+1e-6),ty=normalize((Y*ux.x-X*uy.x)/det+1e-6);
        vec2 at0=uvv*1.6+kind.y*vec2(37.,91.),bv=sign(uvv)*smoothstep(.12,.0,vec2(e.x,e.y)),g=bumps(at0*.55)*(1.-far),tip=(vec2(fract(kind.y*7.31),fract(kind.y*13.7))-.5)*.05;vec3 nn=normalize(n+(tx*bv.x+ty*bv.y)*.60*(1.-far)-(tx*g.x+ty*g.y)*.005+tx*tip.x+ty*tip.y);float nv=max(dot(nn,w),0.),fr=.045+.955*pow(1.-nv,5.);
        vec3 lp=vec3(sin(now*.4)*1.1,1.5+.2*sin(now*.7),-cam-6.5),l=lp-P;float q=dot(l,l);l/=sqrt(q);float nl=max(dot(nn,l),0.),lit1=17./(q+3.);vec3 hv=normalize(l+w);
        /* the glaze: an even colour below, a clear coat above that mirrors the lamps and the other walls */
        float shade=.90+.10*fract(kind.y*5.7);vec3 body=kind.x>.5?vec3(.020,.021,.024):vec3(.60,.61,.63)*shade;float into=.40+.60*nl;vec3 c=body*(lit1*into+.05);
        vec3 r=reflect(-w,nn);float t,b=board(P,r,t);vec3 hit=P+r*t-lp;vec3 mir=(kind.x>.5?vec3(.05):vec3(.50))*b*17./(dot(hit,hit)+3.)*exp(-t*.06);
        vec3 win=vec3(1.)*(lamp(r,normalize(lp-P),vec3(1,0,0),vec2(.5,.1),.06)*2.6+lamp(r,normalize(vec3(-.80,.35,-.50)),normalize(vec3(.5,.0,-.8)),vec2(.10,.42),.05)*1.5+lamp(r,normalize(vec3(.80,.20,-.55)),normalize(vec3(.55,.0,.8)),vec2(.07,.50),.05)*1.1);
        float coat=(fr+(kind.x>.5?.10:.06))*(1.-kind.z*.75);c+=(mir+win*(kind.x>.5?1.5:1.))*coat+(kind.x>.5?.05*fr:0.);c+=vec3(1.)*pow(max(dot(nn,hv),0.),420.)*lit1*(kind.x>.5?6.:4.)*(1.-kind.z*.8);
        c+=vec3(1.)*smoothstep(.12,.04,m)*smoothstep(.0,.04,m)*(kind.x>.5?.05+.34*nl*nl:.08*nl)*lit1*(1.-far)*(1.-kind.z*.8)*(kind.x>.5?.38:1.); /* light caught in the rim */
        c*=mix(mix(.25,1.,edge),.94,far);c=mix(c,vec3(.0015),smoothstep(12.,58.,vd)*.92);${OUT}}`, { side: T.DoubleSide });
  }

  /* ---------- the brain: ice, seen from above, over which frost grows from the middle outwards. Its folds are a picture of heights (img/brain/folds.png: red = coarse, green = fine) round the top of the head; the halves are two shells with a wall between them, so that they can part ---------- */
  brain(add) {
    const RINGS = touch ? 150 : 260, AROUND = touch ? 130 : 230, WALLS = 10, pos = [], half = [], idx = [];
    for (const h of [1, -1]) {
      const o = pos.length / 3; for (let i = 0; i <= RINGS; i++) for (let j = 0; j <= AROUND; j++) { const f = j / AROUND * Math.PI * h, r = i / RINGS; pos.push(Math.cos(f) * r, Math.abs(Math.sin(f)) * r * h, 1); half.push(h); if (i < RINGS && j < AROUND) { const a = o + i * (AROUND + 1) + j, b = a + AROUND + 1; h > 0 ? idx.push(a, a + 1, b, a + 1, b + 1, b) : idx.push(a, b, a + 1, a + 1, b, b + 1); } }
      const w = pos.length / 3, N = 160; for (let i = 0; i <= N; i++) for (let j = 0; j <= WALLS; j++) { pos.push(i / N * 2 - 1, 0, j / WALLS - 1.0001); half.push(h); if (i < N && j < WALLS) { const a = w + i * (WALLS + 1) + j, b = a + WALLS + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('half1', new T.Float32BufferAttribute(half, 1)); g.setIndex(idx);
    const flat = new T.DataTexture(new Uint16Array(4), 1, 1, T.RedFormat, T.HalfFloatType); flat.needsUpdate = true; this.u.folds.value = this.map = flat;
    const im = new Image(); im.onload = () => { if (this.gone) return; const n = im.naturalWidth, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const p = x.getImageData(0, 0, n, n).data, d = new Uint16Array(n * n); for (let i = 0; i < n * n; i++) d[i] = T.DataUtils.toHalfFloat((p[i * 4] * 256 + p[i * 4 + 1]) / 65535); const m = new T.DataTexture(d, n, n, T.RedFormat, T.HalfFloatType); m.minFilter = m.magFilter = T.LinearFilter; m.needsUpdate = true; this.map.dispose(); this.u.folds.value = this.map = m; this.blank = false; }; im.src = new URL('../img/brain/folds.png', import.meta.url).href;
    /* q = place on the picture, -1 to 1: across the head and from front to back. LO, HI = the span of the heights */
    const SHAPE = `uniform sampler2D folds;uniform float rise,part;const float LO=-0.5254591059077096,HI=1.0065334625622233;
      float lift(vec2 q){return mix(LO,HI,texture2D(folds,(q+1.1)/2.2).r);}
      vec3 shell(vec2 q,float k){float r=length(q),t=r*2.0595;vec2 c=r>1e-5?q/r:vec2(1.,0.);vec3 d=vec3(sin(t)*c.x,cos(t),sin(t)*c.y);
        float lo=smoothstep(-.25,.25,d.y);vec3 B=vec3(d.x*1.32,d.y*mix(.66,.98,lo)-.10*d.x*d.x*mix(1.,.5,lo)-.05*d.x,d.z*(1.-.10*d.x));B.z*=1.+rise*.20*smoothstep(-.1,1.25,B.x);
        return B+normalize(d*vec3(.70,1.2,1.))*(k*.098-.02);}`;
    const m = add(g, `attribute float half1;varying vec3 ob;varying vec2 q;varying vec3 P;varying float wall1,sgn;uniform mat4 mind;${SHAPE}
      void main(){q=position.xy;sgn=half1;wall1=step(position.z,.5);vec3 o=shell(q,lift(q)*rise);if(wall1>.5){float z=position.z+1.;o*=z;o.z+=half1*.035*sin(o.x*9.+o.y*7.)*z*(1.-z)*3.;}ob=o;o.z+=half1*part;P=(mind*vec4(o,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
    `varying vec3 ob;varying vec2 q;varying vec3 P;varying float wall1,sgn;uniform mat4 mind;uniform float there,frost;${SHAPE}
      float ridge(vec2 p){float a=0.,k=.55;for(int i=0;i<4;i++){a+=k*pow(1.-abs(vn(p)*2.-1.),3.);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;k*=.5;}return a;}
      void main(){const float e=.0062;vec3 n;float h=lift(q)*rise+(1.-rise)*.9;if(wall1>.5)n=mat3(mind)*vec3(0.,0.,-sgn);else{vec3 a=shell(q+vec2(e,0.),lift(q+vec2(e,0.))*rise)-shell(q-vec2(e,0.),lift(q-vec2(e,0.))*rise),b=shell(q+vec2(0.,e),lift(q+vec2(0.,e))*rise)-shell(q-vec2(0.,e),lift(q-vec2(0.,e))*rise);n=mat3(mind)*cross(b,a);}
        n=normalize(n);vec3 w=normalize(cameraPosition-P),r=reflect(-w,n);float nv=max(dot(n,w),0.),f=.045+.955*pow(1.-nv,5.);
        /* the frost: it starts at the cleft and creeps outwards in feathers, first along the ridges */
        float up=smoothstep(-.15,.75,h),ao=mix(.22,1.,smoothstep(-.35,.80,h)),warp=vn(q*5.+3.),fern=ridge(wall1>.5?ob.xy*3.4+warp*.4:q*9.+warp*1.6),grain=vn(q*150.)*.6+vn(q*310.+5.)*.4,patch1=vn(q*2.6+9.)*.55+vn(q*6.3+2.)*.25,edge=frost*1.50-length(q)*.40-(1.-fern)*.62-patch1*1.05-(1.-up)*.42+.10;
        float ice=smoothstep(.0,.42,edge)*(.45+.55*smoothstep(.25,.85,fern))*(1.-.25*wall1),rim=smoothstep(-.05,.05,edge)*smoothstep(.22,.05,edge);
        vec3 nf=normalize(n+(vec3(grain,vn(q*150.+31.),vn(q*150.+67.))-.5)*.30*ice);
        vec3 k=normalize(vec3(-.45,.55,.72)),s=normalize(vec3(.85,-.15,.30));float kd=max(dot(nf,k)*.75+.25,0.),sd=max(dot(nf,s),0.);
        /* below: clear ice, dark inside, with light bent through it and cracks deep down */
        vec3 t=refract(-w,n,.76);float deep1=pow(.5+.5*sin(t.x*8.+t.y*11.+q.x*7.),5.)*nv,line=veins(q*4.2+t.xy*.35).x;
        vec3 clear1=vec3(.018,.026,.036)+vec3(.55,.74,.95)*(deep1*.15+f*.75+line*.28)*mix(.25,1.,ao)+vec3(.30,.42,.55)*sd*sd*.17;
        float win=lamp(r,normalize(vec3(-.52,.62,.60)),normalize(vec3(.76,.65,0.)),vec2(.42,.26),.035),strip=lamp(r,normalize(vec3(.10,.93,.36)),vec3(1,0,0),vec2(.75,.07),.03),side1=lamp(r,normalize(vec3(.88,-.10,.42)),normalize(vec3(.1,1.,0.)),vec2(.40,.07),.04),up1=smoothstep(-.1,.55,h);
        clear1+=vec3(1.)*(win*.75+strip*.6+side1*.5)*up1;
        /* above: frost, milky and rough; light sinks in and comes out again a little blue in the furrows */
        vec3 milk=mix(vec3(.20,.33,.46),vec3(.86,.95,1.),up*.62+fern*.42);vec3 cold=milk*(kd*kd*.95+.10+sd*.26)*mix(.40,1.,ao)*(.42+.86*fern+.20*grain);cold+=vec3(.75,.88,1.)*pow(1.-nv,2.2)*.38*ao;
        cold+=vec3(1.)*(lamp(reflect(-w,normalize(mix(n,nf,.35))),normalize(vec3(-.52,.62,.60)),normalize(vec3(.76,.65,0.)),vec2(.42,.26),.30)*.20)*up1;
        float star=step(.988,hash(floor(q*230.)))*pow(max(dot(normalize(nf+.5*(hash(floor(q*230.)+7.)-.5)),normalize(k+w)),0.),24.);cold+=star*.9;
        vec3 c=mix(clear1,cold+vec3(1.)*(win*.30+strip*.25)*up1,ice*.92)+vec3(.8,.92,1.)*rim*.35*(.3+kd);if(wall1>.5){float lay=veins(ob.xy*2.6).x,dp=length(ob.xy)/1.2;c=mix(vec3(.012,.018,.026),vec3(.42,.58,.74),.10+.55*fern*fern+.30*smoothstep(.55,1.,dp))*(.30+.5*sd+f*.6)+vec3(.5,.66,.8)*lay*.25;};
        c=c/(1.+max(max(c.r,max(c.g,c.b))-1.,0.));gl_FragColor=vec4(pow(max(c,0.),vec3(1./2.2)),1.)*there;}`, { transparent: true, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
    m.renderOrder = 1; m.onBeforeRender = (R) => R.clearDepth(); /* the nerves behind it are drawn first and must never stand in front of it */ return m;
  }

  /* ---------- the sheet of glass tiles. It starts as the walls of the room, tile for tile, and ends as the brain ---------- */
  glass(add, map, cols, rows, from) {
    const room = from === true, wide = 26 / cols, deep = 18 / rows, n = cols * rows, at = new Float32Array(n * 3), src = this.room.geometry.attributes.at.array, long = Math.round(LONG / S); let i = 0;
    for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) { at[i++] = a * wide; at[i++] = 10 + b * deep; at[i++] = room ? src[(a * long + 20 + b) * 3 + 2] : Math.random(); }
    const fine = room ? 6 : 4, g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1, fine, fine); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('at', new T.InstancedBufferAttribute(at, 3)); g.instanceCount = n;
    const uniforms = { ...this.u, chart: val(map) }, vert = `attribute vec3 at;uniform sampler2D chart;uniform mat4 mind;uniform float cam,front,roll,crease,show,melt;varying vec3 P,Nn,Tx,Ty;varying vec2 v;varying vec4 k;varying float lit,birth,thin;
      const float W=${W}.,H=${HI}.;
      vec4 spot(vec2 p){float V=clamp((p.y-10.)/18.,0.,1.);vec4 f=texture2D(chart,vec2(p.x/26.,V));
        ${room ? `float a=mod(p.x,26.),th=V*3.14159,ph=-1.570796+(p.x-4.)/26.*6.283185,x=cos(th),y=sin(th)*sin(ph),z=-sin(th)*cos(ph);
        vec2 q=a<W?vec2(a-W/2.,-H/2.):a<W+H?vec2(W/2.,a-W-H/2.):a<2.*W+H?vec2(W/2.-(a-W-H),H/2.):vec2(-W/2.,H/2.-(a-2.*W-H));
        vec3 R=vec3((19.-p.y),q.y,-q.x)/2.55,B=vec3(x*1.32,y*mix(.66,.98,smoothstep(-.25,.25,y))-.10*x*x*mix(1.,.5,smoothstep(-.25,.25,y))-.05*x,z*(1.-.10*x));
        /* the far end closes first; the sheet waves a little while it bends */
        float m=clamp(roll*1.7-.7*(1.-V),0.,1.);m=m*m*(3.-2.*m);B=mix(B,f.xyz,crease);vec3 o=mix(R,B,m);o.yz*=1.+.13*sin(3.14159*m)*sin(ph*3.+V*7.);return vec4(o,mix(1.,f.w,crease*m));` : `vec3 c=vec3(${from[0]},${from[1]},0.);return vec4(mix(c,f.xyz,show),f.w);`}}
      vec3 turn(vec3 v,vec3 k,float a){return v*cos(a)+cross(k,v)*sin(a)+k*dot(k,v)*(1.-cos(a));}
      void main(){vec2 h=vec2(${wide / 2},${deep / 2}),c=at.xy+h,p=c+position.xy*h*1.998;v=position.xy;birth=${room ? '(at.y-cam+at.z*6.-front)/9.' : '1.'};if(birth<=0.${room ? '' : '||show<.01'}){gl_Position=vec4(9.,9.,9.,1.);return;}
        const float e=.06;vec4 o=spot(p);vec3 da=spot(p+vec2(e,0.)).xyz-spot(p-vec2(e,0.)).xyz,ds=spot(p+vec2(0.,e)).xyz-spot(p-vec2(0.,e)).xyz,n=-cross(da,ds);n=length(n)>1e-7?normalize(n):normalize(o.xyz+1e-4);mat3 M=mat3(mind)/2.55;vec3 C=(mind*vec4(spot(c).xyz,1.)).xyz;P=(mind*vec4(o.xyz,1.)).xyz;Nn=M*n;Tx=M*normalize(da+1e-6);Ty=M*normalize(ds+1e-6);
        vec4 s1=projectionMatrix*viewMatrix*vec4(C,1.);vec2 sc=s1.xy/max(s1.w,.01);float formed=smoothstep(.12,.70,roll);
        /* light runs from tile to tile; the pointer lights the tiles below it and lifts them */
        float x=fract(c.y*.034+.05*sin(c.x*.72)+at.z*.05-now*.11),beat=exp(-pow((x-.5)*30.,2.))*formed*(.35+.65*fract(at.z*7.3));vec2 w=(sc-ptr)*rat;float near=push*exp(-dot(w,w)*24.);
        /* the doors: the tiles before the visitor turn on one edge and let the way free */
        float go=clamp(melt*2.6-length(sc*rat)*.55-at.z*.45,0.,1.);go=go*go*(3.-2.*go);vec3 Q=P-C,hin=normalize(M*normalize(spot(c+vec2(0.,e)).xyz-spot(c-vec2(0.,e)).xyz+1e-6)),ed=normalize(cross(hin,Nn)+1e-6)*${room ? '.19' : '.14'};Q=turn(Q+ed,hin,-go*1.75)-ed;Nn=turn(Nn,hin,-go*1.75);
        vec2 r=C.xy-cameraPosition.xy;P=C+Q*(1.-.35*go);P.xy+=r/(length(r)+.01)*go*(.5+1.4*at.z);P+=Nn*(near*.10+beat*.03)*formed*(1.-go);
        lit=beat*.8+near*.9;k=vec4(mod(floor(at.x/${wide}+.5)+floor((at.y-10.)/${deep}+.5),2.),at.z,o.w,formed);thin=smoothstep(.35,1.4,length(cameraPosition-P))*(1.-smoothstep(.42,.86,melt));gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
    frag = `varying vec3 P,Nn,Tx,Ty;varying vec2 v;varying vec4 k;varying float lit,birth,thin;uniform float cam;
      void main(){vec2 e=.5-abs(v);float m=min(e.x,e.y),px=max(fwidth(v.x),fwidth(v.y)),far=smoothstep(.05,.30,px);vec3 w=normalize(cameraPosition-P),n0=normalize(Nn);float inner=step(dot(n0,w),0.);if(inner>.5)n0=-n0;
        /* a block of glass: rounded edges, a surface that is never quite even */
        vec2 bv=sign(v)*smoothstep(.16,.0,e),g=bumps(v*1.3+k.y*vec2(37.,91.))*(1.-far);vec3 n=normalize(n0+(Tx*bv.x+Ty*bv.y)*.55*(1.-far*.7)*(1.-2.*inner)-(Tx*g.x+Ty*g.y)*.09);float nv=max(dot(n,w),0.),fr=pow(1.-nv,2.6);vec3 r=reflect(-w,n),q=refract(-w,n,.70);
        float lens=pow(.5+.5*sin(q.x*7.+q.y*11.+q.z*5.+k.y*4.),6.)*nv,groove=smoothstep(.06,.62,k.z),key=max(dot(n0,normalize(vec3(-.42,.78,.46))),0.),back=max(dot(n0,normalize(vec3(.86,.12,-.42))),0.),milk=${TILE ? '.62' : '.20'}+.25*fract(k.y*9.1),seam=smoothstep(.0,.035+px,m),rim=smoothstep(.15,.03,m)*seam*(1.-far*.6);
        float room=1.-k.w,dep=-cam-P.z;vec3 c=vec3(.010)+milk*(.02+.20*key*key+.12*back)*(1.-room*.62)+.16*lens*(.4+.6*milk)+.85*fr*(.35+.65*key+.4*back);
        c+=vec3(2.)*lamp(r,normalize(vec3(-.35,.78,.52)),vec3(1,0,0),vec2(.34,.11),.07)+vec3(1.)*lamp(r,normalize(vec3(.85,.18,.35)),vec3(0,1,0),vec2(.55,.05),.08);
        c+=rim*(.06+.42*key+.35*back+.05*room);c+=lit*(vec3(.34)*nv+rim*1.3+.25*lens);
        /* the moment a tile turns to glass, light runs round its edge */
        float born=exp(-birth*2.2)*smoothstep(0.,.10,birth);c+=born*(rim*2.2+.22);
        c*=mix(.10,1.,groove)*mix(.12,1.,seam)*mix(1.,.42,inner*k.w)*mix(1.,.70,k.w)*mix(1.,exp(-max(dep-2.,0.)*.12),room)*thin;
        float al=clamp(.13+.22*milk*key+.55*fr+rim*.30+(1.-groove)*.45+(1.-seam)*.30+lit*.2+.35*room,0.,.96)*mix(1.,.5,inner)*thin*smoothstep(0.,.05,birth);if(al<.004)discard;${OUT}gl_FragColor.a=al;}`;
    /* first the walls one sees from inside, then the ones that face the visitor */
    return [T.FrontSide, T.BackSide].map((side, i) => { const m = add(g, vert, frag, { uniforms, side, transparent: true, depthWrite: i > 0, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }); m.renderOrder = 2 + i * 3 + (room ? 0 : 1); return m; });
  }

  /* ---------- in the brain: nerve cells with their arms, and the long fibres between them, each in its sheath of beads. Signals run along them. Glass, seen against the dark ---------- */
  cells(add) {
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, V = (x, y, z) => new T.Vector3(x, y, z), GLASS = `vec3 glass(vec3 n,vec3 w,float lit){float nv=max(dot(n,w),0.),f=pow(1.-nv,2.4);vec3 r=reflect(-w,n);vec3 k=refract(-w,n,.74);float in1=pow(.5+.5*sin(k.x*9.+k.y*13.+k.z*4.),7.)*nv,in2=pow(.5+.5*sin(k.y*11.-k.x*7.+2.),10.)*nv;return vec3(.012+.30*in1+.20*in2)+vec3(1.05)*pow(1.-nv,3.2)+vec3(1.)*(2.*1.5*lamp(r,normalize(vec3(-.3,.8,.5)),vec3(1,0,0),vec2(.35,.10),.10)+.5*lamp(r,normalize(vec3(.9,.1,.3)),vec3(0,1,0),vec2(.6,.05),.12))*.6+vec3(1.3)*lit*(.15+.85*nv);}`;
    const make = () => {
      const pos = [], nor = [], far = [], idx = [], S = 8;
      const tube = (pts, rad, from) => { const c = new T.CatmullRomCurve3(pts), n = Math.max(5, pts.length * 4), fr = c.computeFrenetFrames(n), o = pos.length / 3, len = c.getLength(); for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n), r = rad(i / n); for (let j = 0; j <= S; j++) { const a = j / S * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), N = fr.normals[i], B = fr.binormals[i], v = V(N.x * x + B.x * y, N.y * x + B.y * y, N.z * x + B.z * y); pos.push(p.x + v.x * r, p.y + v.y * r, p.z + v.z * r); nor.push(v.x, v.y, v.z); far.push(from + len * i / n); if (i < n && j < S) { const q = o + i * (S + 1) + j, k = q + S + 1; idx.push(q, k, q + 1, k, k + 1, q + 1); } } } };
      const grow = (p, d, r, len, lvl, from) => { const pts = [p.clone()], e = d.clone(), n = 4; let q = p.clone(); for (let i = 1; i <= n; i++) { e.add(V(rnd() - .5, rnd() - .5, rnd() - .5).multiplyScalar(.55)).normalize(); q = q.clone().addScaledVector(e, len / n); pts.push(q); } const end = lvl ? r * .5 : .012; tube(pts, (t) => (lvl === 3 ? r * .85 * Math.exp(-t * 9) : 0) + lerp(r, end, Math.pow(t, .8)), from); if (lvl) for (let k = 0; k < 2; k++) { const s = V(rnd() - .5, rnd() - .5, rnd() - .5).normalize().multiplyScalar(.85).add(e).normalize(); grow(q, s, r * .5, len * (.62 + rnd() * .3), lvl - 1, from + len); } };
      /* the body of the cell */ { const o = 0, A = 26, B = 34, w = [rnd() * 9, rnd() * 9]; for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) { const th = i / A * Math.PI, ph = j / B * Math.PI * 2, d = V(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)), r = .50 * (1 + .10 * Math.sin(d.x * 4 + w[0]) + .09 * Math.sin(d.y * 5 + w[1])); pos.push(d.x * r, d.y * r * 1.15, d.z * r); nor.push(d.x, d.y, d.z); far.push(-1); if (i < A && j < B) { const a = o + i * (B + 1) + j, b = a + B + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } } }
      const N = 7; for (let i = 0; i < N; i++) { const y = 1 - (i + .5) / N * 2, a = i * 2.4 + rnd(), h = Math.sqrt(1 - y * y), d = V(Math.cos(a) * h, y, Math.sin(a) * h); grow(d.clone().multiplyScalar(.36), d, .15 + rnd() * .05, 1.15 + rnd() * .5, 3, .4); }
      const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('far', new T.Float32BufferAttribute(far, 1)); g.setIndex(idx); return g;
    };
    const kinds = 3, each = 11, list = []; for (let k = 0; k < kinds; k++) {
      const g = make(), at = []; for (let i = 0; i < each; i++) { const n = i * kinds + k; at.push(n * 2.39996, 3.3 + rnd() * 3.2, n * 54 / (kinds * each), rnd()); } g.setAttribute('at', new T.InstancedBufferAttribute(new Float32Array(at), 4)); g.instanceCount = each;
      list.push(add(g, `attribute vec4 at;attribute float far;uniform float cam,run,tidy;varying vec3 P,Nn;varying float f,id,dep;
        void main(){float K=6.28318/6.,a=mix(at.x,(floor(at.x/K)+.5)*K,tidy),R=mix(at.y,4.1,tidy),d=mod(at.z-run,54.)-6.;R+=2.6*smoothstep(6.5,1.,d); /* they part before the visitor */ vec3 q=position*mix(1.,.86,tidy),m=normal;float t=at.w*6.28+now*.03*(at.w-.5);mat2 M=mat2(cos(t),sin(t),-sin(t),cos(t));q.xz=M*q.xz;m.xz=M*m.xz;t=at.w*40.;M=mat2(cos(t),sin(t),-sin(t),cos(t));q.xy=M*q.xy;m.xy=M*m.xy;
          q+=.05*sin(q.yzx*1.7+now*.5+at.w*9.)*length(q)*.6;f=far;id=at.w;P=vec3(cos(a)*R,sin(a)*R,-cam-d)+q;dep=-cam-P.z;Nn=m;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
      `varying vec3 P,Nn;varying float f,id,dep;uniform float show2,tidy;${GLASS}
        void main(){vec3 n=normalize(Nn),w=normalize(cameraPosition-P);if(dot(n,w)<0.)n=-n;float per=mix(5.+id*4.,5.,tidy),t=mod(now+id*per*7.*(1.-tidy),per),nv=max(dot(n,w),0.);
          /* the cell gathers light, then it fires: the light runs out into the arms */
          float body=step(f,-.5),fire=exp(-pow((f-t*2.6)*1.4,2.))*(1.-body),full=body*(exp(-t*1.1)+smoothstep(per-1.1,per,t));vec3 c=glass(n,w,fire);c+=body*vec3(1.)*(pow(nv,3.)*(.10+1.5*full)+.05);
          c*=exp(-max(dep,0.)*.085)*smoothstep(.4,2.2,dep)*show2;${OUT}}`));
    }
    /* the long fibres */
    { const n = 12, rings = 300, S = 9, p = [], idx = [], at = []; for (let i = 0; i <= rings; i++) for (let j = 0; j <= S; j++) { p.push(i / rings, j / S, 0); if (i < rings && j < S) { const a = i * (S + 1) + j, b = a + S + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } }
      const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(idx); for (let i = 0; i < n; i++) at.push(i, rnd(), rnd()); g.setAttribute('at', new T.InstancedBufferAttribute(new Float32Array(at), 3)); g.instanceCount = n;
      const PATH = `vec2 way(vec3 k,float z){float l=1.-tidy,a=k.x*6.28318/12.+l*(.55*sin(z*.11+k.y*40.)+.22*sin(z*.31+k.z*30.)),R=mix(2.0+k.y*1.7+.55*sin(z*.17+k.z*50.),2.35,tidy);return vec2(cos(a),sin(a))*R;}
        float beat(vec3 k,float z){float x=fract(z*.1+(k.y*7.+k.z*3.)*(1.-tidy)+now*.11);return exp(-pow((x-.5)*9.,2.));}`;
      list.push(add(g, `attribute vec3 at;uniform float cam,run,tidy;varying vec3 P,Nn;varying float lit,dep,gapv;${PATH}
        void main(){float d=mix(-1.,42.,position.x*position.x*.55+position.x*.45),z=d+run;vec2 c=way(at,z),e=way(at,z+.05);vec3 t=normalize(vec3((e-c)/.05,-1.)),x=normalize(cross(t,vec3(0.,1.,.01))),y=cross(x,t);float s=fract(z/1.9+at.y),bead=smoothstep(0.,.10,s)*smoothstep(1.,.90,s),r=.035+.062*bead,a=position.y*6.28318;Nn=x*cos(a)+y*sin(a);P=vec3(c,-cam-d)+Nn*r;lit=beat(at,z);gapv=bead;dep=d;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
      `varying vec3 P,Nn;varying float lit,dep,gapv;uniform float show2;${GLASS}void main(){vec3 n=normalize(Nn),w=normalize(cameraPosition-P);if(dot(n,w)<0.)n=-n;vec3 c=glass(n,w,lit*.9)*(1.+.3*gapv)+(1.-gapv)*.12+(1.-gapv)*lit*1.5;c*=exp(-max(dep,0.)*.075)*smoothstep(.3,1.8,dep)*show2;${OUT}}`));
      /* the glow round every signal */
      const q = new T.InstancedBufferGeometry(), b = new T.PlaneGeometry(1, 1), h = []; q.index = b.index; q.setAttribute('position', b.attributes.position); for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) h.push(at[i * 3], at[i * 3 + 1], at[i * 3 + 2], j); q.setAttribute('at', new T.InstancedBufferAttribute(new Float32Array(h), 4)); q.instanceCount = n * 4;
      const glow = add(q, `attribute vec4 at;uniform float cam,run,tidy;varying vec2 v;varying float dep;${PATH}
        void main(){v=position.xy*2.;float x=.5-(at.y*7.+at.z*3.)*(1.-tidy)-now*.11,z=x/.1,d=mod(z-run,10.)+at.w*10.-1.;vec4 e=viewMatrix*vec4(way(at.xyz,d+run),-cam-d,1.);dep=d;e.xy+=position.xy*2.;e.z+=.35;gl_Position=projectionMatrix*e;}`,
      `varying vec2 v;varying float dep;uniform float show2;void main(){float r=length(v),g=pow(max(1.-r,0.),2.6)*1.1*exp(-max(dep,0.)*.05)*smoothstep(.8,3.,dep)*show2;vec2 scr=gl_FragCoord.xy/full*2.-1.;g*=1.-.8*won*smoothstep(.5,0.,length(max((abs(scr-word.xy)-word.zw)*rat,0.)));gl_FragColor=vec4(vec3(g),0.);}`, { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcColorFactor }); glow.renderOrder = 9; list.push(glow); }
    /* all around: the coat of finest fibres the cells live in. The signals run through it as waves of light, the pointer parts it, and at the end it lies combed straight */
    list.push(this.coat = add(hairs(46000, 4), `attribute vec4 seed;uniform float cam,run,tidy;varying float a1,up,side,dep;
      void main(){float d=mod(seed.y*30.-run,30.)-1.,z=d+run,l=1.-tidy,a=seed.x*6.28318,R=6.3+l*(.85*sin(a*3.+z*.23)+.5*sin(a*2.-z*.37+1.));vec3 n=vec3(-cos(a),-sin(a),0.),s=vec3(-n.y,n.x,0.),ro=vec3(cos(a)*R,sin(a)*R,-cam-d);
        float way=l*(1.25*sin(a*2.+z*.26+.8*sin(a*3.-z*.17))+sin(a*17.+z*1.3+2.*sin(a*5.-z*.6))*.24+.16*sin(now*.7+a*4.+z*.5))+(seed.w-.5)*.34;vec4 e=projectionMatrix*viewMatrix*vec4(ro,1.);vec2 o=(e.xy/max(e.w,.01)-ptr)*rat;float k=push*exp(-dot(o,o)*14.);
        vec3 lie=vec3(0.,0.,1.)*cos(way)+s*sin(way);lie+=s*k*2.*sign(dot(o,s.xy)+.001);lie=normalize(lie);float t=position.y,len=(.9+.9*seed.z)*(1.+.2*k);vec3 P=ro+(n*(t*.42-.26*t*t)+lie*(t*.70+t*t*.30))*len,T1=normalize(n*(.42-.52*t)+lie*(.70+.6*t)),V=normalize(cameraPosition-P);P+=normalize(cross(T1,V))*position.x*max(.0095*(1.-t*t*.85),d*.0008);
        float x=fract(z*.055+l*.10*sin(a*3.)+now*.11),wave=exp(-pow((x-.5)*6.,2.)),q=dot(T1,normalize(vec3(-.3,.8,.5)));float sh=sqrt(max(1.-q*q,0.));a1=(.24+1.25*wave+k*.7)*(.12+.60*sh*sh+.9*pow(sh,18.))*(.6+.55*seed.w);up=t;side=position.x;dep=d;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
      `varying float a1,up,side,dep;uniform float show2;void main(){vec3 c=vec3(a1*mix(.05,.85,up*up*.6+up*.4)*(1.-.35*abs(side)))*exp(-max(dep,0.)*.075)*smoothstep(.3,2.5,dep)*show2;${OUT}}`, { side: T.DoubleSide }));
    return list;
  }

  resize() { const n = document.querySelector('.brand')?.getBoundingClientRect(); if (n) this.u.name.value.set((n.left + n.width / 2) / this.w * 2 - 1, 1 - (n.top + n.height / 2) / this.h * 2, n.width / this.w + .02, n.height / this.h + .02);  this.u.rat.value.set(Math.max(1, this.w / this.h), 1); }
  /* ---------- the stone as a way in and out: the picture is made on its own sheet first and then laid into the shape of the stone, whose faces shift it. Small, it is a world in a crystal; grown over the window it is the world ---------- */
  lens() {
    this.sheet = new T.WebGLRenderTarget(4, 4, { samples: 4 }); const u = this.lu = { map: val(this.sheet.texture), cut: val(planes), box: val(new T.Vector2(1, 1)), pos: val(new T.Vector2()), unit: val(100), zoom: val(1), bend: val(0), grow: val(1), spin: val(new T.Matrix3()), dot1: val(new T.Vector2()) };
    this.top = new T.Scene(); this.eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.top.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, blending: T.NoBlending, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 v;uniform sampler2D map;uniform vec4 cut[${planes.length}];uniform vec2 box,pos,dot1;uniform float unit,zoom,bend,grow;uniform mat3 spin;
      vec3 tx(vec2 p){return texture2D(map,p).rgb;}float lum(vec2 p){return dot(tx(p),vec3(.35,.45,.20));}
      /* smooth edges: along every step in brightness the picture is blended the way the step runs */
      vec3 fine(vec2 p){float a=lum(p+vec2(-1,-1)*dot1),b=lum(p+vec2(1,-1)*dot1),c=lum(p+vec2(-1,1)*dot1),d=lum(p+vec2(1,1)*dot1),m=lum(p),lo=min(m,min(min(a,b),min(c,d))),hi=max(m,max(max(a,b),max(c,d)));if(hi-lo<max(.03,hi*.09))return tx(p);
        vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d));g=clamp(g/(min(abs(g.x),abs(g.y))+max((a+b+c+d)*.03,.008)),-8.,8.)*dot1;vec3 e=.5*(tx(p-g/6.)+tx(p+g/6.)),f=e*.5+.25*(tx(p-g*.5)+tx(p+g*.5));float y=dot(f,vec3(.35,.45,.20));return y<lo||y>hi?e:f;}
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
    R.setRenderTarget(s); R.clear(); R.render(this.scene, this.camera); R.setRenderTarget(null); R.render(this.top, this.eye);
  }
  dispose() { stage.path = false; stage.veil = 0; this.sheet.dispose(); this.gone = true; this.map.dispose(); super.dispose(); }
  /** A click: a wave runs out from the pointer. */
  wave() { this.u.rip.value = 0; this.sound.knock(.35, 1.6); }
  /** Where the words are, in parts of the screen; the tiles behind them turn black. */
  words(i, el, on) { if (on > .01) { const k = Math.min(1, on * 1.4); this.u.word.value.set(0, 1 - 2 * HIGH[i], el.w / this.w + .06, el.h / this.h + .06); this.u.won.value = k; this.held = true; } }

  update(dt, t) {
    const u = this.u, was = this.s, d = this.p - this.s; this.s += d * (calm ? 1 : 1 - Math.exp(-dt * 5)); const s = this.s;
    const to = this.over ? 1 : 0; this.pw += (to - this.pw) * (1 - Math.exp(-dt * 6)); this.e.set(this.px, this.py).sub(this.q).multiplyScalar(1 - Math.exp(-dt * 9)); this.q.add(this.e);
    if (!this.held) u.won.value = 0; this.held = false; if (u.rip.value < 4) u.rip.value += dt;
    /* a machine that cannot keep up gets a slightly coarser picture */
    this.slow = lerp(this.slow, dt > .026 ? 1 : 0, .03); if (this.slow > .6 && this.fine > .5 && !this.force) { this.fine *= .85; this.slow = 0; this.coat.geometry.instanceCount = Math.round(this.coat.geometry.instanceCount * .8); }
    /* the way in (.03 to .135) and the way out (.845 to .915). The stone of the page (rock.js) lies on top until this one stands in exactly the same place, then it fades; at the end the other way round */
    const grow = calm ? +(s > .03 && s < .9) : ease(.03, .135, s) * (1 - ease(.845, .915, s)), stone = stage.stone, L = this.lu; this.shown = s > .003 && s < .95; stage.veil = calm ? +(s > .02 && s < .91) : ease(.012, .035, s) * (1 - ease(.918, .94, s)); L.grow.value = grow; this.cover = grow > .86;
    if (grow < .999 && stone) { const r = this.canvas.getBoundingClientRect(), k = clamp(grow * 4), U0 = stone.unit > 60 ? (this.unit0 = stone.unit) : this.unit0 || 130, far = Math.hypot(this.w, this.h) / 2 / .43; L.box.value.set(this.w / 2, this.h / 2); L.pos.value.set(lerp(stone.x - r.left - this.w / 2, 0, k), lerp(this.h / 2 - (stone.y - r.top), 0, k)); L.unit.value = U0 * (far / U0) ** grow; L.zoom.value = (this.h * .24 / U0) ** (1 - grow); L.bend.value = 1 - ease(.3, .85, grow); L.spin.value.setFromMatrix4((this.m4 ||= new T.Matrix4()).makeRotationFromQuaternion(stone.q)).transpose(); }
    /* while nobody scrolls or points, film speed is enough */
    if (!this.shown) { if (this.blank) return false; this.blank = true; } else this.blank = false;
    if (Math.abs(d) < .0004 && this.e.lengthSq() < 1e-7 && u.rip.value > 3 && !this.force && s > .14 && s < .84 && (this.rest = (this.rest || 0) + 1) % 2) return false;
    const T0 = calm ? 0 : t % 900, c = this.camera; u.now.value = T0; u.ptr.value.copy(this.q); u.push.value = this.pw; u.bent.value = 1 - ease(.12, .33, s); u.front.value = lerp(64, -11, 1 - (1 - clamp((s - .318) / .07)) ** 1.6); u.roll.value = clamp((s - .372) / .066); u.crease.value = 0; /* .318 to .388: glass, the far tiles first; to .438: the room closes */ u.open.value = ease(.3, .46, s);
    const walk = ease(.05, .36, s) * 11, out = ease(.36, .5, s), last = ease(.72, .95, s); u.cam.value = walk; this.room.visible = s < .392;  
    /* the tunnel: runs with the scroll and a little by itself; shape, colour and softness each have their time */
    this.gone1 = (this.gone1 || 0) + dt * (calm ? 0 : .22); const cellsOn = s > .620; this.net1.forEach((m) => { m.visible = cellsOn; }); u.tidy.value = ease(.69, .80, s); u.run.value = 200 + (s - .5) * 34 + this.gone1; u.show2.value = ease(.622, .668, s);
    /* the brain: seen from above. The tiles open, the folds rise, then the halves part and one goes in between */
    { const m = this.mind, e = ease(.380, .462, s), into = ease(.598, .668, s), far = 8 + 4.2 * ease(.378, .435, s) - 1.6 * ease(.455, .53, s) - .7 * ease(.52, .60, s) - 13 * into;
      this.skin.forEach((q) => { q.visible = s > .318 && s < .53; }); u.melt.value = ease(.440, .520, s);
      this.ice.visible = s > .428 && s < .668; u.there.value = ease(.428, .446, s) * (1 - ease(.640, .666, s)); u.rise.value = ease(.448, .520, s); u.frost.value = ease(.462, .585, s); u.part.value = 1.25 * ease(.590, .655, s);
      const A = this.qa ||= new T.Quaternion().setFromEuler(new T.Euler(0, -Math.PI / 2, 0)), B = this.qb ||= new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0))), C = (this.qc ||= new T.Quaternion()).setFromEuler((this.ec ||= new T.Euler()).set((-.20 + (calm ? 0 : Math.sin(t * .31) * .05) - this.q.y * .10 * this.pw) * (1 - into), ((calm ? 0 : Math.sin(t * .23) * .10) + this.q.x * .16 * this.pw) * (1 - into), 0));
      m.scale.setScalar(2.55); m.quaternion.slerpQuaternions(A, C.multiply(B), e); m.position.set(0, .62 * e * (1 - into), -walk - far); m.updateMatrixWorld(); u.mind.value.copy(m.matrixWorld); }
    u.hue.value.setScalar(.5);
    /* the camera: a slow drive through the room and the tunnel. It breathes like one held by hand */
    const hx = Math.sin(T0 * .31) * .16 + Math.sin(T0 * .83) * .05, hy = Math.sin(T0 * .27 + 2) * .11 + Math.sin(T0 * .71) * .04, A = this.aim ||= new T.Vector3(), pw = this.pw, low = 0;
    c.position.set(hx + this.q.x * .4 * pw - low * .55, -.15 + hy + this.q.y * .28 * pw - low * .5 + last * .15, -walk); A.set(this.q.x * .5 * pw, -.15 + this.q.y * .3 * pw + low * .25 + last * .15, -walk - 14); c.lookAt(A); c.rotateZ((1 - ease(.12, .33, s)) * -.09 + Math.sin(T0 * .19) * .012 + low * .03); const fov = lerp(lerp(58, 46, ease(.1, .42, s)), 54, out) - last * 10; if (Math.abs(fov - c.fov) > .01) { c.fov = fov; c.updateProjectionMatrix(); } c.updateMatrixWorld();
    if ((was < .38) !== (s < .38) && this.a > .9) this.sound.whoosh(s > .38);
    LINES.forEach(([a], i) => { if (was < a !== s < a && this.a > .9) this.sound.note?.(i * 2 + 1); });
  }

}
