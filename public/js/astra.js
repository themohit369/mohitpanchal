/* "Inside the stone": the section with the large sentence, as one tunnel of glazed ceramic rings (white and blue only).
   0  The stone of the page waits in the middle; the tunnel is seen inside it. It grows over the window and one is in the tunnel.
   1-4  Four scenes, one for each line; the rings change their shape and their glaze from one to the next.
   5  The tunnel draws together and is the stone again, lying on the page.
   Everything follows the scroll (p). The version before this one is js/brain.js (room of tiles, brain of ice, nerves). */
import { T, View, calm } from './gl.js';
import { stage } from './stage.js';
import { planes } from './rock.js';

const val = (value) => ({ value });
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); }, lerp = (a, b, k) => a + (b - a) * k;
/** When each of the four lines is on the screen, and how high it stands (1 = bottom). */
export const LINES = [[.135, .265], [.275, .435], [.445, .605], [.615, .74]] /* each line owns its whole scene, 28 Dec 03:50; before: [.135,.225],[.28,.375],[.465,.56],[.62,.705] */, HIGH = [.5, .5, .5, .5];
/* where in the scroll each scene stands: [scroll, scene] */
const WAY = [[0, -.45], [.155, 0], [.305, 1], [.49, 2], [.655, 3], [.9, 3.3]];
const scene = (s) => { for (let i = 1; i < WAY.length; i++) if (s <= WAY[i][0] || i === WAY.length - 1) { const [a, x] = WAY[i - 1], [b, y] = WAY[i], k = clamp((s - a) / (b - a)); return lerp(x, y, k * k * (3 - 2 * k) * .55 + k * .45); } };
const COMMON = `
uniform float time,phase;
uniform vec3 styleA,styleB;
uniform vec4 scene;uniform float box;
uniform vec2 pointer;
varying vec3 pos, normalV;
varying float lane;
`, STUDIO = `
// Glazed ceramic under a studio of strip lights. Three colours only: black #0E0E0E, blue #204BFF, white #F0F1FA.
const vec3 INK=vec3(.055,.055,.058), BLUE=vec3(.125,.294,1.), CHALK=vec3(.94,.945,.98);
float band(float d,float width){return exp(-d*d/(width*width));}
vec3 glaze(vec3 n,vec3 eye,vec3 body){
 vec3 r=reflect(-eye,n);
 float v=r.y+0.27*sin(r.x*4.+r.z*1.8+time*.22)+0.18*r.z;
 float u=r.x+.42*r.z+.23*sin(4.*r.y);
 float h=v+.28*u;
 float f=pow(1.-clamp(dot(n,eye),0.,1.),3.);
 float lum=dot(body,vec3(.3,.5,.2));
 vec3 c=body*(mix(.30,.66,lum)+mix(.80,.40,lum)*smoothstep(-.75,.75,h));
 c=mix(c,body*mix(.45,.8,lum),band(h-.54,.05)*.5);
 float strip=.85*band(h-.27,.05)+.5*band(h+.49,.024)+band(u-.85,.05)*smoothstep(-.45,.4,v);
 strip+=pow(max(0.,dot(r,normalize(vec3(-.67,.72,.26)))),24.)+pow(max(0.,dot(r,normalize(vec3(.8,-.55,.36)))),44.);
 c=mix(c,CHALK,clamp(strip,0.,1.)*(.92-.35*lum));
 c=mix(c,mix(BLUE*.55,CHALK,lum),f*.45);
 return c;
}
`;
const RING_V = COMMON + `
attribute float id;
varying float along,depth,rid,sx;
vec3 surface(vec2 st){
 float turn=phase*6.5+time*.42;
 float k=mod(id-turn+3.,42.)-3.;
 float z=-k*.59;
 float clear=1.-styleA.y;
 float mech=styleB.x+styleB.y;
 float soft=styleB.y;
 float a=st.x*6.2831853;
 /* each line has its own behaviour. clarity, systems: the rings stand in one straight line and tick to and fro like a works, every second one the other way. human intuition: soft, breathing, drawn to the hand. work together: every ring takes the same shape and place, one corridor */
 float order=styleA.z,one=styleB.z,line=(1.-.9*order)*(1.-.9*one);
 float tk=fract(time*.55),sw=smoothstep(0.,.18,tk)-smoothstep(.5,.68,tk);
 float t=a+k*.129*(1.-.85*one)+time*.135+phase*1.57079633+order*.10*(sw-.5)*(mod(id,2.)*2.-1.);
 float w=sin(t*3.+k*.15+time*.22);
 float fluid=soft*(.41*sin(2.*t-time*.54)+.26*cos(t*3.+time*.9)+.13*sin(4.*a-k*.22+time)+.12*sin(time*1.1-k*.4));
 float pulse=sin(5.*t+k*.16);
 float r=2.05+.35*(1.-clear)*w+.35*styleA.x*sin(t*3.+k*.11)+.42*styleB.z*cos(4.*t+k*.27*(1.-one))+mech*(1.-soft)*(.21*pulse+.08*cos(10.*t+.1*k))+fluid;
 float spread=(st.y-.5);
 r+=spread*(.44+.22*mech+.22*soft+.19*styleA.x+.16*styleB.z);
 float drift=sin(k*.13);
 vec2 c=vec2(cos(a),sin(a));
 vec2 q=c*r;
 q.x+=.43*drift*line+.33*sin(k*.4+phase*3.14159265)*(1.-clear)+.29*fluid;
 q.y+=.35*line*cos(k*.19+phase*3.14159265)+.28*cos(k*.45+phase*4.71238898)*(1.-clear);
 q+=pointer*(.13+soft*.5)*cos(k*.18);
 z+=spread*(.5+.32*w)+(.66*(1.-clear)+soft*.73)*cos(3.*t+k*.32)+.28*mech*pulse;
 z+=.055*sin(st.y*3.14159);
 lane=st.y;along=t;depth=k;rid=id;sx=st.x;
 return vec3(q,z);
}
void main(){
 vec3 du=surface(uv+vec2(.00035,0.))-surface(uv-vec2(.00035,0.));
 vec3 dv=surface(uv+vec2(0.,.002))-surface(uv-vec2(0.,.002));
 normalV=normalMatrix*normalize(cross(du,dv));
 pos=(modelViewMatrix*vec4(surface(uv),1.)).xyz;
 gl_Position=projectionMatrix*vec4(pos,1.);
}`, RING_F = COMMON + STUDIO + `
varying float along,depth,rid,sx;
void main(){
 vec3 n=normalize(normalV);
 vec3 eye=normalize(-pos);
 n=faceforward(n,-eye,n);
 float shimmer=.5+.5*sin(depth*.72+along*3.+time*.41);
 // which glaze this ring wears in each of the four scenes
 float ri=floor(rid+.5),m3=mod(ri,3.),m4=mod(ri,4.),m5=mod(ri,5.);
 vec3 DEEP=BLUE*vec3(.55,.6,.78);
 vec3 b0=m5<.5?BLUE:CHALK;
 vec3 b1=m3<.5?BLUE:CHALK;
 vec3 b2=mod(ri+2.,5.)<.5?BLUE:CHALK;
 vec3 b3=m4<.5?BLUE:m4<1.5?DEEP:CHALK;
 float sum=max(.001,scene.x+scene.y+scene.z+scene.w);
 vec3 body=(b0*scene.x+b1*scene.y+b2*scene.z+b3*scene.w)/sum;
 float day=1.;
 float lumB=dot(body,vec3(.3,.5,.2));
 vec3 col=glaze(n,eye,body)*mix(.72+.34*shimmer,.94+.08*shimmer,lumB);
 // a coat like the skin of a soap bubble: seen at a slant the glaze breaks the light into colours, which wander along the ring
 float fr=pow(1.-clamp(dot(n,eye),0.,1.),1.8);vec3 irid=.56+.44*cos(6.2831853*(fr*1.7+along*.07+depth*.045+time*.035+vec3(0.,.33,.67)));
 col=mix(col,col*.3+irid*.9,fr*(.3+.5*(scene.y+scene.z+scene.w)/sum));
 // the ring is a row of glazed tiles: fine joints across it, and a soft edge on each tile
 float d=abs(fract(sx*30.+.5)-.5)*2.;
 float joint=smoothstep(0.,.07,d);
 col*=mix(.16+.55*lumB,1.,joint);
 col+=CHALK*.10*(1.-smoothstep(.07,.2,d))*joint;
 float rim=smoothstep(.93,1.,lane)+1.-smoothstep(0.,.05,lane);
 col+=rim*mix(BLUE,CHALK,.35+.4*dot(body,vec3(.33)))*(.25+.5*shimmer)*(1.-.6*day);
 vec3 far=mix(INK*.6,CHALK,day);
 col=mix(col,far,smoothstep(6.,32.,depth));
 col*=mix(.56+.44*smoothstep(.15,.71,length(pos.xy)/max(.1,-pos.z)),1.,day);
 col=mix(col,CHALK,box);
 gl_FragColor=vec4(col,1.);
}`;

/* The nerves: fine fibres that run through the whole tunnel, from the first scene to the last. Their behaviour changes with each line:
   loose and searching, wound into an ordered coil, soft and alive (they lean to the pointer), and at last all straight and side by side. */
const NERVE_V = COMMON + `uniform float lit;attribute vec4 seed;varying float s1,sd,edge,dep,bead;
vec3 way(float s){
 float z=1.2-s*25.,k=-z/.59,sum=max(.001,scene.x+scene.y+scene.z+scene.w);vec4 w=scene/sum;
 float n=floor(seed.x*12.),a0=seed.x*6.2831853,aq=n/12.*6.2831853+floor(seed.y*3.)*.26;
 float r0=1.15+seed.y*.6,rq=1.2+floor(seed.y*3.)*.2;
 /* loose: each wanders by itself */
 float aA=a0+1.1*sin(z*.42+seed.z*6.3+time*.5)+.5*sin(z*1.1+seed.w*9.),rA=r0+.22*sin(z*.8+seed.w*9.+time*.4);
 /* systems: wound into one coil, three clean layers */
 float aB=aq+z*.36+time*.12,rB=rq;
 /* intuition: soft, breathing, drawn to the pointer */
 /* a wave of narrowing runs down the tunnel like a swallow, and the fibres twine in pairs */
 float pair=floor(seed.x*15.),tw=(fract(seed.x*15.)<.5?1.:-1.);float aC=pair/15.*6.2831853+.35*tw*sin(z*2.4+pair*1.7+time*.7)+.45*sin(z*.3+time*.4+pair),rC=(1.32+.16*tw*cos(z*2.4+pair*1.7+time*.7))*(1.+.26*sin(z*.9+time*1.5));
 /* together: straight, side by side */
 float aD=aq,rD=1.45+floor(seed.y*3.)*.12;
 float a=aA*w.x+aB*w.y+aC*w.z+aD*w.w,r=rA*w.x+rB*w.y+rC*w.z+rD*w.w;
 vec2 q=vec2(cos(a),sin(a))*r;
 float bend=1.-.75*w.w;q.x+=(.43*sin(k*.13)+.2*sin(k*.4+phase*3.14159265)*(w.x+w.z))*bend;q.y+=.35*cos(k*.19+phase*3.14159265)*bend;
 q+=pointer*(.1+.55*w.z)*smoothstep(0.,6.,-z)*cos(k*.12);
 return vec3(q,z);
}
void main(){
 float s=position.y;vec3 p0=(modelViewMatrix*vec4(way(s),1.)).xyz,p1=(modelViewMatrix*vec4(way(s+.004),1.)).xyz;
 vec3 side=normalize(cross(p1-p0,p0));/* knots along each fibre, like the nodes of a nerve; they swell where the fibres are alive */
 float kn=pow(max(0.,sin(s*70.+seed.w*40.)),30.),zs=scene.z/max(.001,scene.x+scene.y+scene.z+scene.w);bead=kn;float wide=(.0035+.005*seed.z)*(1.+.5*zs)*(1.+kn*(2.6+3.4*zs+1.2*sin(time*2.+seed.w*30.)*zs));
 /* current: in the second and third scene the signals are electric; where one passes the fibre shivers, and a glow travels with it */
 float cur=(scene.y+scene.z)/max(.001,scene.x+scene.y+scene.z+scene.w),st=scene.w/max(.001,scene.x+scene.y+scene.z+scene.w),sg=smoothstep(.86,1.,sin(s*34.-time*(1.6+1.2*seed.w*(1.-st))+seed.w*40.*(1.-st)));
 wide*=2.4;
 p0+=side*position.x*wide;s1=s;sd=seed.w;edge=position.x;dep=-p0.z;gl_Position=projectionMatrix*vec4(p0,1.);
}`, NERVE_F = COMMON + `uniform float lit;varying float s1,sd,edge,dep,bead;
void main(){
 const vec3 BLUE=vec3(.125,.294,1.),CHALK=vec3(.94,.945,.98);
 /* signals travel along each fibre; in the last scene they all travel in step */
 float sum=max(.001,scene.x+scene.y+scene.z+scene.w),step1=scene.w/sum,ph=s1*34.-time*(1.6+1.2*sd*(1.-step1))+sd*40.*(1.-step1);
 float sig=smoothstep(.93,1.,sin(ph));
 vec3 c=mix(BLUE*.62,BLUE,1.-edge*edge);c=mix(c,CHALK,sig*.85*(1.-.6*edge*edge));
 c=mix(c,BLUE*.5,bead*.6);c=mix(c,CHALK,bead*smoothstep(.55,.0,abs(edge+.35))*.7);c=mix(c,CHALK,smoothstep(5.,22.,dep));
 float al=smoothstep(1.3,3.2,dep)*(1.-smoothstep(16.,24.,dep));if(al<.02)discard;
 /* white glass, soft at its edges: a bright line of light along it, a cool shadow at the rim so that it stands out from the white tiles */
 float e2=edge*edge;vec3 g=mix(vec3(.985,.99,1.),vec3(.60,.68,.90),smoothstep(.25,1.,e2));g=mix(g,vec3(1.),smoothstep(.3,0.,abs(edge+.3))*.9);g=mix(g,BLUE*.75,bead*.35*smoothstep(.2,1.,e2));g=mix(g,vec3(1.),sig*.5);
 g=mix(g,CHALK,smoothstep(7.,22.,dep));
 gl_FragColor=vec4(g,al*(1.-smoothstep(.45,1.,abs(edge)))*.86*(1.-box));
}`;


/* The last room: a shaft of glass beams, square frames that turn a little from one to the next, with struts between them and small lit plates on them. It is dark here, so the glass can shine. The stone is made out of this. */
const BEAM_V = COMMON + `uniform float travel;attribute vec2 kind;varying vec3 nv,pv;varying float kd,sd,dep;
void main(){
 vec4 p=instanceMatrix*vec4(position,1.);vec3 n=normalize(mat3(instanceMatrix)*normal);
 float m=mod(travel,.62),a=-(m/.62)*.15,c=cos(a),s=sin(a);p.z+=m;p.xy=mat2(c,s,-s,c)*p.xy;n.xy=mat2(c,s,-s,c)*n.xy;
 p.xy*=mix(1.9,1.,box);
 vec4 v=modelViewMatrix*p;nv=normalMatrix*n;pv=v.xyz;kd=kind.x;sd=kind.y;dep=-v.z;gl_Position=projectionMatrix*v;
}`, BEAM_F = COMMON + `varying vec3 nv,pv;varying float kd,sd,dep;
void main(){
 vec3 n=normalize(nv),e=normalize(-pv);if(dot(n,e)<0.)n=-n;float f=pow(1.-dot(n,e),2.4);vec3 r=reflect(-e,n);
 /* clear glass in a white room: the faces let nearly everything through; where one looks along a face it mirrors the room, grows cool and dark at the very rim, and splits the light into colours */
 float lamp=pow(max(dot(r,normalize(vec3(-.3,.8,.5))),0.),40.)+.7*smoothstep(.50,.56,r.y)*smoothstep(.74,.68,r.y)+.35*smoothstep(-.62,-.58,r.x)*smoothstep(-.5,-.54,r.x);
 vec3 hue=.56+.44*cos(6.2831853*(f*1.4+sd*.6+dep*.04+vec3(0.,.33,.67)));
 vec3 c=mix(vec3(.86,.90,.97),vec3(.50,.60,.86),f);c=mix(c,hue,f*.42);c*=1.-.45*smoothstep(.72,1.,f);c=mix(c,vec3(1.),clamp(lamp,0.,1.));
 float al=mix(.13,.88,f)+clamp(lamp,0.,1.)*.75;
 /* the small plates are blue glass, lit from inside */
 float fl=.55+.45*sin(time*(1.5+3.*sd)+sd*60.);if(kd>1.5){c=mix(vec3(.125,.294,1.),vec3(.6,.78,1.),fl*.6+lamp*.4);al=.9;}
 c=mix(c,vec3(.94,.945,.98),smoothstep(6.,24.,dep));al*=box*smoothstep(.25,1.5,dep)*(1.-smoothstep(17.,26.,dep));if(al<.012)discard;
 gl_FragColor=vec4(c,al);
}`;

export class Path extends View {
  constructor(canvas, host, sound) {
    super(canvas, 46, 100); this.camera.near = .045; this.fine = .8; this.dpr = Math.min(devicePixelRatio || 1, 1.5); this.slow = 0; this.scene.environment = null; this.sound = sound; this.host = host; this.p = this.a = this.s = this.pw = 0; this.track(host); this.q = new T.Vector2();
    const u = this.u = { time: val(0), phase: val(0), pointer: val(new T.Vector2()), styleA: val(new T.Vector3()), styleB: val(new T.Vector3()), scene: val(new T.Vector4(1, 0, 0, 0)), box: val(0), travel: val(0) };
    /* the light the tunnel ends in fills whatever the rings leave open */
    { const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { box: u.box }, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: 'varying vec2 v;uniform float box;void main(){float d=dot(v,v);vec3 night=mix(vec3(.985,.988,1.),vec3(.86,.89,.96),smoothstep(0.,1.6,d));gl_FragColor=vec4(mix(vec3(.94,.945,.98),night,box),1.);}' })); m.frustumCulled = false; m.renderOrder = -1; this.scene.add(m); }
    const pos = [], uv = [], ids = [], idx = [], R = 172, B = 6;
    for (let i = 0; i < 42; i++) { const start = ids.length; for (let j = 0; j <= R; j++) for (let k = 0; k <= B; k++) { pos.push(0, 0, 0); uv.push(j / R, k / B); ids.push(i); const a = start + j * (B + 1) + k; if (k < B && j < R) idx.push(a, a + B + 1, a + 1, a + 1, a + B + 1, a + B + 2); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('id', new T.Float32BufferAttribute(ids, 1)); g.setIndex(idx);
    this.inside = new T.Group(); this.scene.add(this.inside); const rings = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, vertexShader: RING_V, fragmentShader: RING_F, side: T.DoubleSide })); rings.frustumCulled = false; this.inside.add(rings); this.rings = rings;
    /* the nerves */
    { const n = 30, parts = 220, p = [], ix = [], sd = new Float32Array(n * 4); let a = 73; const rnd = () => (a = (a * 48271) % 2147483647) / 2147483647;
      for (let i = 0; i <= parts; i++) { p.push(-1, i / parts, 0, 1, i / parts, 0); if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); } for (let i = 0; i < n * 4; i++) sd[i] = rnd();
      const ng = new T.InstancedBufferGeometry(); ng.setAttribute('position', new T.Float32BufferAttribute(p, 3)); ng.setAttribute('seed', new T.InstancedBufferAttribute(sd, 4)); ng.setIndex(ix); ng.instanceCount = n;
      const nerves = new T.Mesh(ng, new T.ShaderMaterial({ uniforms: u, vertexShader: NERVE_V, fragmentShader: NERVE_F, side: T.DoubleSide, transparent: true })); nerves.frustumCulled = false; nerves.renderOrder = 3; this.inside.add(nerves); this.nerves = nerves; u.lit = val(0); }
    /* a ring of light that stands in the air in front of the tunnel and breathes: blue outside, white inside. First and last scene */
    { this.hu = { ...u, rat: val(new T.Vector2(1, 1)), halo: val(0), spin: val(0) }; const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: this.hu, depthTest: false, depthWrite: false, transparent: true, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 v;uniform vec2 rat,pointer;uniform float halo,time,phase,spin;uniform vec3 styleA,styleB;
      void main(){vec2 q=(v-pointer*.04)*rat;float d=length(q),a=atan(q.y,q.x),t=a-spin+phase*1.57079633+time*.135,soft=styleB.y,mech=styleB.x+styleB.y;
        /* the ring takes the outline of the tunnel in each scene, and turns with it */
        float R=.64*(1.+.02*sin(time*.9)+(.35*styleA.x*sin(t*3.)+.42*styleB.z*cos(4.*t)+soft*(.41*sin(2.*t-time*.54)+.26*cos(t*3.+time*.9))+mech*(1.-soft)*.21*sin(5.*t))/2.05*1.25),x=d-R;
        float outer=exp(-x*x/.012)*smoothstep(-.02,.1,x+.04),inner=exp(-x*x/.0016),haze=exp(-x*x/.09)*.35;
        /* light split into its colours across the width of the ring, as in a halo round the moon; the colours wander slowly round it */
        vec3 hue=.56+.44*cos(6.2831853*(x*5.5+a*.16+time*.05+vec3(0.,.33,.67)));vec3 c=mix(hue,vec3(.97,.975,1.),clamp(inner*1.15,0.,1.));float al=clamp(outer*.95+inner+haze*.9,0.,1.)*halo*(.82+.18*sin(a*2.-time*.5));
        gl_FragColor=vec4(c,al);}` })); m.frustumCulled = false; m.renderOrder = 6; this.scene.add(m); }
    /* the shaft of glass beams */
    { const D0 = .62, TW = .15, H = 2.15, frames = 46, items = [], lamps = []; let a = 577; const rnd = () => (a = (a * 48271) % 2147483647) / 2147483647, edge = () => { const k = Math.floor(rnd() * 4), t = (rnd() * 2 - 1) * H; return k === 0 ? [t, H] : k === 1 ? [t, -H] : k === 2 ? [H, t] : [-H, t]; };
      const M = new T.Matrix4(), Q = new T.Quaternion(), P0 = new T.Vector3(), S0 = new T.Vector3(), X = new T.Vector3(1, 0, 0), dir = new T.Vector3();
      for (const [x, y, w, h] of [[0, H, 2 * H + .2, .2], [0, -H, 2 * H + .2, .2], [H, 0, .2, 2 * H], [-H, 0, .2, 2 * H]]) items.push([new T.Matrix4().compose(P0.set(x, y, 0), Q.identity(), S0.set(w, h, .2)), 0, rnd()]);
      /* blocks of many sizes built on to the frame, inside and outside it */
      for (let i = 0; i < 16; i++) { const A = edge(), along = Math.abs(A[1]) === H, out = .78 + rnd() * .5, l = .18 + rnd() * .7, t = .08 + rnd() * .2; items.push([new T.Matrix4().compose(P0.set(A[0] * (along ? 1 : out), A[1] * (along ? out : 1), (rnd() - .5) * D0 * .9), Q.identity(), along ? S0.set(l, t, .1 + rnd() * .3) : S0.set(t, l, .1 + rnd() * .3)), 0, rnd()]); }
      for (let i = 0; i < 2; i++) { const A = edge(), B = edge(), za = (rnd() - .5) * D0 * 1.6, zb = (rnd() - .5) * D0 * 1.6; dir.set(B[0] - A[0], B[1] - A[1], zb - za); const len = dir.length(); if (len < 1) continue; Q.setFromUnitVectors(X, dir.normalize()); items.push([new T.Matrix4().compose(P0.set((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (za + zb) / 2), Q, S0.set(len, .07, .07)), 1, rnd()]); }
      for (let i = 0; i < 9; i++) { const A = edge(); Q.setFromEuler(new T.Euler(rnd() * 3, rnd() * 3, rnd() * 3)); items.push([new T.Matrix4().compose(P0.set(A[0] * (.86 + rnd() * .14), A[1] * (.86 + rnd() * .14), (rnd() - .5) * D0), Q, S0.set(.06 + rnd() * .1, .04 + rnd() * .04, .03)), 2, rnd()]); lamps.push(P0.x, P0.y, P0.z, rnd()); }
      const n = frames * items.length, mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.ShaderMaterial({ uniforms: u, vertexShader: BEAM_V, fragmentShader: BEAM_F, transparent: true, depthWrite: false, side: T.DoubleSide }), n), kind = new Float32Array(n * 2), F = new T.Matrix4(); let k = 0;
      for (let j = 0; j < frames; j++) { F.makeRotationZ(j * TW).setPosition(0, 0, 1.2 - j * D0); for (const [m, kd, sd] of items) { mesh.setMatrixAt(k, M.multiplyMatrices(F, m)); kind[k * 2] = kd; kind[k * 2 + 1] = sd; k++; } }
      mesh.geometry.setAttribute('kind', new T.InstancedBufferAttribute(kind, 2)); mesh.frustumCulled = false; mesh.renderOrder = 1; mesh.visible = false; this.inside.add(mesh); this.beams = mesh;
      /* every lit plate has a soft light round it, out of focus when near */
      const lp = [], ls = [], V = new T.Vector3(); for (let j = 0; j < frames; j++) { F.makeRotationZ(j * TW).setPosition(0, 0, 1.2 - j * D0); for (let i = 0; i < lamps.length; i += 4) { V.set(lamps[i], lamps[i + 1], lamps[i + 2]).applyMatrix4(F); lp.push(V.x, V.y, V.z); ls.push(lamps[i + 3]); } }
      const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(lp, 3)); lg.setAttribute('sd', new T.Float32BufferAttribute(ls, 1));
      const glows = new T.Points(lg, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: COMMON + `uniform float travel;attribute float sd;varying float s0,dep;void main(){vec3 p=position;float m=mod(travel,.62),a=-(m/.62)*.15,c=cos(a),s=sin(a);p.z+=m;p.xy=mat2(c,s,-s,c)*p.xy;p.xy*=mix(1.9,1.,box);vec4 v=modelViewMatrix*vec4(p,1.);s0=sd;dep=-v.z;gl_Position=projectionMatrix*v;gl_PointSize=min(240.,(70.+110.*sd)/max(.35,dep)*(1.+2.2*smoothstep(2.5,.3,dep)));}`, fragmentShader: COMMON + `varying float s0,dep;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float near=smoothstep(2.5,.3,dep),g=mix(exp(-d*d*5.),smoothstep(1.,.8,d)*.22,near),fl=.55+.45*sin(time*(1.5+3.*s0)+s0*60.);vec3 c=mix(vec3(.16,.36,1.),vec3(.55,.95,1.),s0);gl_FragColor=vec4(mix(vec3(.125,.294,1.),vec3(.5,.7,1.),s0),g*fl*box*(1.-smoothstep(14.,24.,dep))*.38);}` })); glows.frustumCulled = false; glows.renderOrder = 3; glows.visible = false; this.inside.add(glows); this.glows = glows; }
    this.lens(); stage.path = true; this.fit();
  }
  resize() { if (this.hu) this.hu.rat.value.set(Math.max(1, this.w / this.h), Math.max(1, this.h / this.w)); }
  /* ---------- the stone as a way in and out: the picture is made on its own sheet first and then laid into the shape of the stone, whose faces shift it. Small, it is a world in a crystal; grown over the window it is the world ---------- */
  lens() {
    this.sheet = new T.WebGLRenderTarget(4, 4, { samples: 4 }); const u = this.lu = { map: val(this.sheet.texture), cut: val(planes), box: val(new T.Vector2(1, 1)), pos: val(new T.Vector2()), unit: val(100), zoom: val(1), bend: val(0), grow: val(1), inside: val(0), spin: val(new T.Matrix3()), dot1: val(new T.Vector2()) };
    this.top = new T.Scene(); this.eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.top.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, blending: T.NoBlending, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 v;uniform sampler2D map;uniform vec4 cut[${planes.length}];uniform vec2 box,pos,dot1;uniform float unit,zoom,bend,grow,inside;uniform mat3 spin;
      vec3 tx(vec2 p){return texture2D(map,p).rgb;}float lum(vec2 p){return dot(tx(p),vec3(.35,.45,.20));}
      /* smooth edges: along every step in brightness the picture is blended the way the step runs */
      vec3 fine(vec2 p){float a=lum(p+vec2(-1,-1)*dot1),b=lum(p+vec2(1,-1)*dot1),c=lum(p+vec2(-1,1)*dot1),d=lum(p+vec2(1,1)*dot1),m=lum(p),lo=min(m,min(min(a,b),min(c,d))),hi=max(m,max(max(a,b),max(c,d)));if(hi-lo<max(.03,hi*.09))return tx(p);
        vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d));g=clamp(g/(min(abs(g.x),abs(g.y))+max((a+b+c+d)*.03,.008)),-8.,8.)*dot1;vec3 e=.5*(tx(p-g/6.)+tx(p+g/6.)),f=e*.5+.25*(tx(p-g*.5)+tx(p+g*.5));float y=dot(f,vec3(.35,.45,.20));return y<lo||y>hi?e:f;}
      vec2 fold(vec2 p){return 1.-abs(1.-mod(p,2.));}
      /* once one is inside the stone the ice does not go away: one looks out through its faces from within. Every face shifts the picture a little, its edges catch the light, and all of it turns as the stone turns */
      vec3 glass(vec3 c,vec3 ri,vec3 ni,float t1,float t2){float ed=exp(-(t2-t1)/t1*46.),fr=pow(1.-clamp(dot(ri,ni),0.,1.),2.5),gl=pow(max(dot(reflect(ri,-ni),spin*normalize(vec3(-.3,.7,.62))),0.),26.);vec3 hue=.6+.4*cos(6.2831853*(ed*.9+fr+vec3(0.,.33,.67)));
        return c*(1.-.16*inside*fr)+inside*(mix(vec3(.95),hue,.35)*ed*.42+vec3(.82,.9,1.)*fr*.15+vec3(1.)*gl*.55);}
      void main(){vec3 ri=spin*normalize(vec3(v*box/box.y*.95,-1.25)),ni=vec3(0.,0.,1.);float t1=99.,t2=99.;for(int i=0;i<${planes.length};i++){float d=dot(ri,cut[i].xyz);if(d>.001){float t=cut[i].w/d;if(t<t1){t2=t1;t1=t;ni=cut[i].xyz;}else t2=min(t2,t);}}
        vec2 off=(ni*spin).xy*.03*inside;
        if(grow>.999){gl_FragColor=vec4(min(glass(fine(fold(v*.5+.5+off)),ri,ni,t1,t2),1.),1.);return;}
        vec2 q=(v*box-pos)/unit;vec3 o=spin*vec3(0.,0.,6.21),r=spin*normalize(vec3(q,-6.21)),n1=vec3(0.),n2=vec3(0.);float a=-99.,a2=-99.,b=99.;
        for(int i=0;i<${planes.length};i++){float d=dot(r,cut[i].xyz),t=(cut[i].w*.985-dot(o,cut[i].xyz))/d;if(d<0.){if(t>a){a2=a;a=t;n1=cut[i].xyz;}else a2=max(a2,t);}else if(t<b){b=t;}}
        float h=b-a,al=smoothstep(0.,max(fwidth(h),1e-4)*1.5,h);if(al<=0.){gl_FragColor=vec4(0.);return;}
        /* through the front face, across the ice, out at the back */
        vec3 p=o+r*a,s=refract(r,n1,1./1.31);float l=9.;for(int i=0;i<${planes.length};i++){float d=dot(s,cut[i].xyz);if(d>.001){float t=(cut[i].w*.985-dot(p,cut[i].xyz))/d;if(t<l){l=t;n2=cut[i].xyz;}}}
        p+=s*max(l,0.);vec3 e=refract(s,-n2,1.31);if(dot(e,e)<.01)e=reflect(s,n2);vec3 P=p*spin,E=e*spin;vec2 w=mix(q,P.xy+E.xy*.9,bend);
        vec3 c=fine(fold((pos*(1.-1./max(zoom,1.))+w*unit*zoom)/box*.5+.5+off));
        vec3 N=n1*spin,Rr=reflect(normalize(vec3(q,-6.21)),N);float f=pow(1.-abs(dot(n1,r)),4.),edge=exp(-(a-a2)*(9.+unit*.12)),sun=max(dot(N,normalize(vec3(-.45,.72,.53))),0.);
        c=c*(1.-.35*f*bend)+bend*(vec3(.10)*sun*sun+vec3(.75)*f+vec3(.55)*edge*(.25+sun)+vec3(.9)*smoothstep(.93,.99,dot(Rr,normalize(vec3(-.3,.7,.62)))));
        c+=(1.-bend)*(1.-smoothstep(.9,1.,grow))*edge*.35;c=glass(c,ri,ni,t1,t2);gl_FragColor=vec4(min(c,1.)*al,al);}` })));
  }
  draw(R, w, h) {
    const k = this.fine, a = Math.max(2, Math.round(w * k)), b = Math.max(2, Math.round(h * k)), s = this.sheet; if (s.width !== a || s.height !== b) s.setSize(a, b);
    this.lu.dot1.value.set(1 / a, 1 / b); if (this.lu.grow.value <= 0 && !this.shown) return;
    R.setRenderTarget(s); R.clear(); R.render(this.scene, this.camera); R.setRenderTarget(null); R.render(this.top, this.eye);
  }
  dispose() { stage.path = false; stage.veil = 0; this.sheet.dispose(); this.gone = true; super.dispose(); }
  /** A click: the rings answer with a knock. */
  wave() { this.kick = 1; this.sound.knock(.35, 1.6); }
  words() {}

  update(dt, t) {
    /* ---------- the one clock of this section (built anew, 28 Dec 04:10) ----------
       p  where the page stands in the section (0 to 1), given by js/main.js
       s  where the picture stands. It runs after p and never jumps: through the two doors (the stone opens, 0 to .135; the tunnel closes into the stone, .755 to .92) it takes its time, between them it may hurry to catch up
       The tunnel starts to open only when the stone of the page has arrived in the middle, so the two always meet in one place.
       open: the tunnel is not a stone at this moment. js/main.js keeps the page inside the section meanwhile, so the stone can never be left behind. */
    const u = this.u, was = this.s, box = this.canvas.getBoundingClientRect(), st0 = stage.stone;
    const off = st0 && this.w ? Math.hypot(st0.x - (box.left + this.w / 2), st0.y - (box.top + this.h / 2)) : 0;
    const ready = !st0 || off < 12 && !(st0.seen < .9); if (this.s > .02 || ready) this.late = 0; else this.late = (this.late || 0) + Math.min(dt, .05); /* never wait for the stone for ever */
    const want = this.s <= .02 && !ready && this.late < 2.5 ? Math.min(this.p, .006) : this.p, d = want - this.s;
    if (calm || this.far) this.s = want; else { const door = this.s < .135 || this.s > .755, lim = dt * (door ? .13 : .5); this.s += Math.max(-lim, Math.min(lim, d * (1 - Math.exp(-dt * 3)))); }
    const s = this.s; this.open = s > .008 && s < .92;
    this.pw += ((this.over ? 1 : 0) - this.pw) * (1 - Math.exp(-dt * 6)); this.q.x += (this.px - this.q.x) * (1 - Math.exp(-dt * 3)); this.q.y += (this.py - this.q.y) * (1 - Math.exp(-dt * 3)); this.kick = (this.kick || 0) * Math.exp(-dt * 2.2);
    /* a machine that cannot keep up gets a slightly coarser picture */
    this.slow = lerp(this.slow, dt > .026 ? 1 : 0, .03); if (this.slow > .6 && this.fine > .5 && !this.force) { this.fine *= .85; this.slow = 0; }
    /* the way in (.03 to .135) and the way out (.755 to .885), slow, so that one sees the tunnel become the stone; after it the stone lies in the middle until the section is over. The stone of the page (rock.js) lies on top until this one stands in exactly the same place, then it fades; at the end the other way round */
    const grow = calm ? +(s > .03 && s < .9) : ease(.03, .135, s) * (1 - ease(.755, .885, s)), stone = stage.stone, L = this.lu; this.shown = s > .003 && s < .93; stage.veil = calm ? +(s > .02 && s < .88) : ease(.012, .035, s) * (1 - ease(.888, .915, s)); L.grow.value = grow; this.cover = grow > .86;
    L.inside.value = 0; /* the glass over the tunnel taken out, 28 Dec 03:40: was ease(.4, .92, grow) */ if (stone) { const r = this.canvas.getBoundingClientRect(), k = clamp(grow * 4), U0 = stone.unit > 60 ? (this.unit0 = stone.unit) : this.unit0 || 130, far = Math.hypot(this.w, this.h) / 2 / .43; L.box.value.set(this.w / 2, this.h / 2); L.pos.value.set(lerp(stone.x - r.left - this.w / 2, 0, k), lerp(this.h / 2 - (stone.y - r.top), 0, k)); L.unit.value = U0 * (far / U0) ** grow; L.zoom.value = (this.h * .24 / U0) ** (1 - grow); L.bend.value = 1 - ease(.3, .85, grow); L.spin.value.setFromMatrix4((this.m4 ||= new T.Matrix4()).makeRotationFromQuaternion(stone.q)).transpose(); }
    if (!this.shown) { if (this.blank) return false; this.blank = true; } else this.blank = false;
    const T0 = calm ? 0 : (this.clock = (this.clock || 0) + dt * .5) /* everything in the tunnel moves at half the pace */, P = scene(s), gate = (i) => 1 - ease(.06, 1, Math.abs(P - i)), [a, b, c, e] = [gate(0), gate(1), gate(2), gate(3)], x = this.q.x * this.pw, y = this.q.y * this.pw, I = this.inside, TAU = Math.PI * 2;
    u.phase.value = P; u.time.value = T0; u.pointer.value.set(x, y); u.styleA.value.set(a, .45 * a, b); u.styleB.value.set(.8 * b, c, e); u.scene.value.set(a, b, c, e); this.hu.halo.value = 0; /* the ring of light taken out, 28 Dec 03:40: was Math.max(a, e, c * .8) * ease(.135, .2, s) */
    I.position.z = -2.25 + .15 * Math.sin(P * TAU / 2) - .35 * this.kick; I.rotation.z = P * TAU / 6 + .046 * T0 + .09 * x; I.rotation.y = .046 * x + .075 * Math.sin(P * TAU / 2) * (.45 * a + c); I.rotation.x = -.043 * y; I.updateMatrixWorld(); this.hu.spin.value = I.rotation.z;
    /* after the last line the tunnel goes dark and turns into the shaft of glass beams; out of that the stone is made */
    { const bx = 0; /* the glass beam shaft at the end taken out, 28 Dec 03:20: was calm ? +(s > .74) : ease(.705, .765, s) */ u.box.value = bx; u.travel.value = T0 * 1.1 + s * 30; this.beams.visible = this.glows.visible = bx > .001; this.rings.visible = bx < .999; this.nerves.visible = false; /* nerves taken out, 28 Dec 03:08; `bx < .999` brings them back */ }
    if ((was < .14) !== (s < .14) && this.a > .9) this.sound.whoosh(s > .14);
    LINES.forEach(([n], i) => { if (was < n !== s < n && this.a > .9) this.sound.note?.(i * 2 + 1); });
  }
}
