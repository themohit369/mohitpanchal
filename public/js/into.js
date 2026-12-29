/* "Inside the stone": the section with the large sentence. One quiet way in, between polished tiles of white and black ceramic, with blue light in their joints and behind them. No film effects: the camera is steady, nothing flickers, no rays, no noise.
   0  The stone of the page waits in the middle, turns clear, grows, and one goes through its face into it.
   1  A room of white and black tiles, bent a little out of shape; its walls close to a round tube, and the tiles open one after the other, like one breath that runs round the tube, and lie down again.
   2  The tube becomes six-sided, turns a little, the way quartz does, and closes in on one light. Then it is the stone again.
   The words are plain text and stand still. Everything follows the scroll (p); the pointer pushes the tiles, a click sends a wave through them. */
import { T, View, touch, calm } from './gl.js';
import D, { hexNum } from './live.js';
import { stage } from './stage.js';
import { planes } from './rock.js';

const lin = (c) => (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4), col = (h) => { const n = hexNum(h); return new T.Vector3(lin((n >> 16) / 255), lin((n >> 8 & 255) / 255), lin((n & 255) / 255)); }, val = (value) => ({ value });
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); }, lerp = (a, b, k) => a + (b - a) * k;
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
const OUT = 'vec2 scr=gl_FragCoord.xy/full*2.-1.;c*=1.-.84*won*smoothstep(.5,0.,length(max((abs(scr-word.xy)-word.zw)*rat,0.)));c*=1.-.8*smoothstep(.3,0.,length(max((abs(scr-name.xy)-name.zw)*rat,0.)))*(1.-smoothstep(.6,.72,dawn));c=max(c,0.);c*=.86;c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.);';


/** When each of the four lines is on the screen, and how high it stands (1 = bottom). */
export const LINES = [[.075, .235], [.265, .435], [.465, .635], [.665, .835]], HIGH = [.5, .5, .5, .5];
/* the way, in depth: where the tiles open most, where the tube becomes six-sided (from, to), the light at the end */
const OPEN = 25, TIP = 38, HEX = 43, END = 86, ROUND = 48, ROWS = 136, S = .5;
/* where one is at which moment */
const WAY = [[0, 0], [.035, 0], [.09, 3], [.24, 15], [.44, 30], [.60, 43], [.83, 62], [.95, 67], [1, 68]];
const way = (() => { /* a smooth, never backward curve through the points above */
  const n = WAY.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((WAY[i + 1][1] - WAY[i][1]) / (WAY[i + 1][0] - WAY[i][0])); m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
  return (x) => { let i = 0; while (i < n - 2 && x > WAY[i + 1][0]) i++; const h = WAY[i + 1][0] - WAY[i][0], t = clamp((x - WAY[i][0]) / h), a = t * t * (3 - 2 * t), b = t * (1 - t) * (1 - t), c = t * t * (t - 1); return WAY[i][1] * (1 - a) + WAY[i + 1][1] * a + (b * m[i] + c * m[i + 1]) * h; };
})();

/* the shape of the tube at every depth, for all that stands on its wall */
const TUBE = `uniform float cam,bent;const float PI=3.14159265;
  float rad(float s){return mix(3.7,2.75,smoothstep(${TIP}.-6.,${HEX}.,s))-1.05*smoothstep(${HEX}.+10.,${END}.-6.,s);}
  float spin(float s){float a=max(s-16.,0.);return .0005*min(a,30.)*min(a,30.)+.022*max(s-${HEX}.,0.);}
  /* u = way round (0 to 1), s = depth. Room, tube and six-sided crystal in one */
  vec2 rim(float u,float s){u=fract(u);float a=u*24.;vec2 q=a<7.5?vec2(a-3.75,-2.25):a<12.?vec2(3.75,a-9.75):a<19.5?vec2(15.75-a,2.25):vec2(-3.75,21.75-a);
    float f=u*2.*PI-2.356;vec2 c=vec2(cos(f),sin(f))*rad(s);float h=u*6.,i=floor(h),g=i*PI/3.-2.356;vec2 x=mix(vec2(cos(g),sin(g)),vec2(cos(g+PI/3.),sin(g+PI/3.)),h-i)*rad(s)*1.06;
    q=mix(q,c,smoothstep(8.,19.,s));q=mix(q,x,smoothstep(${TIP}.-6.,${HEX}.,s));float t=spin(s);return mat2(cos(t),sin(t),-sin(t),cos(t))*q;}
  vec2 bow(float s){float k=max(s-cam,0.),b=bent;return b*vec2(.017*k*k,.005*k*k*sin(s*.09+1.));}
  vec3 wall(float u,float s){float k=max(s-cam,0.),b=bent;vec2 q=rim(u,s);q*=1.+b*(.30*sin(s*.31+now*.22)+.16*sin(q.x*.9+s*.2))*smoothstep(0.,7.,k);float t=b*(.030*k*sin(now*.13+.6)+.012*k);q=mat2(cos(t),sin(t),-sin(t),cos(t))*q;return vec3(q+bow(s),-s);}
  vec3 turn(vec3 v,vec3 k,float a){return v*cos(a)+cross(k,v)*sin(a)+k*dot(k,v)*(1.-cos(a));}`;
/* the light: one lamp goes with the visitor, one stands far ahead (the star, later the last particle) */
const LAMPS = `uniform vec4 sun;float reach(vec3 P,vec3 l0,float p){vec3 l=l0-P;return p/(dot(l,l)+3.);}
  vec3 lampAt(){return vec3(sin(now*.4)*1.0,1.1+.2*sin(now*.7),cameraPosition.z-5.5);}
  /* the world a crystal reflects and breaks: the pattern of tiles all around, the lamp, the light ahead */
  float world(vec3 r,float soft){float a=atan(r.y,r.x),z=r.z/(length(r.xy)+.02);float c=smoothstep(-soft,soft,sin(a*8.)*sin(z*4.5)),v=mix(.012,.55,c)*exp(-abs(z)*.42);
    v+=1.9*smoothstep(.80,.95,dot(r,normalize(vec3(-.25,.88,.36))))+.9*smoothstep(.90,.985,dot(r,normalize(vec3(.85,-.2,.45))));return v+sun.w*.012*pow(max(-r.z,0.),14.);}`;

/** How much blue light there is in the joints: 0 = pure black and white, 1 = the full glow. */
const BLUE = 0;

export class Path extends View {
  constructor(canvas, host, sound) {
    super(canvas, 50, 260); this.fine = .85; this.dpr = Math.min(devicePixelRatio || 1, 1.5); this.slow = 0; this.scene.environment = null; this.sound = sound; this.host = host; this.p = this.a = this.s = this.pw = 0; this.track(host); this.q = new T.Vector2(); this.e = new T.Vector2();
    const l = D.look, u = this.u = { ac: val(col('#1A2FFB')), ink: val(col(l.ink)), pl: val(col(l.pl)), hue: val(new T.Vector3(.5, .5, .5)), now: val(0), ptr: val(new T.Vector2(9, 9)), push: val(0), rip: val(9), rat: val(new T.Vector2(1, 1)), full: val(new T.Vector2(1, 1)), open: val(0), dawn: val(0), word: val(new T.Vector4(0, 0, .5, .2)), name: val(new T.Vector4(-9, 9, 0, 0)), won: val(0), cam: val(0), bent: val(1), blue: val(BLUE), sun: val(new T.Vector4(0, 0, -END, 0)), high: val(400) };
    const add = (geo, vertexShader, fragmentShader, more = {}) => { const m = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: u, vertexShader: HEAD + vertexShader, fragmentShader: HEAD + LIGHT + ICE + LAMPS + fragmentShader, ...more })); m.frustumCulled = false; this.scene.add(m); return m; };
    let seed = 7; this.rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    this.tiles(add); this.behind(add); this.light(); this.lens(); stage.path = true; this.fit();
  }

  /* ---------- the tube of tiles. The same tiles go round and round: those behind the visitor stand again at the far end ---------- */
  tiles(add) {
    const n = ROUND * ROWS, at = new Float32Array(n * 3); let i = 0; for (let b = 0; b < ROWS; b++) for (let a = 0; a < ROUND; a++) { at[i++] = a; at[i++] = b; at[i++] = this.rnd(); }
    const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('at', new T.InstancedBufferAttribute(at, 3)); g.instanceCount = n;
    this.room = add(g, `attribute vec3 at;varying vec3 P;varying vec2 uvv;flat varying vec4 kind;varying float vd,ss;${TUBE}
      void main(){float row=floor(cam/${S})-5.,r0=row+mod(at.y-row,${ROWS}.),s=(r0+.5)*${S},u=(at.x+.5)/${ROUND}.,d=s-cam,id=fract(at.z*7.31+r0*.6180);uvv=position.xy;
        vec3 C=wall(u,s),A=wall(u+.004,s)-wall(u-.004,s),B=wall(u,s+.05)-wall(u,s-.05),n=normalize(cross(B,A));float e=.4998;vec3 Q=wall((at.x+.5+position.x*2.*e)/${ROUND}.,s+position.y*2.*e*${S})-C;
        /* the breath: two arms wind round the tube; where they pass, the tiles stand up, turn over once and lie down again, each a moment after its neighbour */
        float part=smoothstep(${OPEN}.-10.,${OPEN}.-2.,s)*(1.-smoothstep(${OPEN}.+3.,${OPEN}.+10.,s)),arm=.5+.5*sin(u*4.*PI+s*.42-now*.35),off=part*arm*arm*(3.-2.*arm);C-=n*off*(1.25+.25*id);Q=turn(Q,normalize(A),off*PI);Q*=1.-part*(.06+.20*arm);
        vec4 c4=projectionMatrix*viewMatrix*vec4(C,1.);vec2 o=c4.xy/max(c4.w,.001);
        /* the words: tiles behind them turn their black side */
        vec2 w=(abs(o-word.xy)-word.zw)*rat;float f=c4.w>0.?smoothstep(.20,.02,length(max(w,0.))+at.z*.09)*won:0.;w=(abs(o-name.xy)-name.zw)*rat;if(c4.w>0.)f=max(f,smoothstep(.2,.02,length(max(w,0.))+at.z*.09));
        float x=mod(at.x+r0,2.),black=max(x,step(.5,f)),near=exp(-dot((o-ptr)*rat,(o-ptr)*rat)*9.)*push,r=length((o-ptr)*rat),wave=exp(-pow((r-rip*1.5)*5.,2.))*exp(-rip*1.7);
        C+=n*(near*.36*(1.-f*.8)+wave*.7);Q=turn(Q,normalize(A),x<.5&&d<16.?f*PI:0.);Q=turn(Q,vec3(0,0,1),(near+wave)*(at.z-.5)*1.2);
        /* light that runs through the crystal, away from the visitor */
        float beam=smoothstep(${HEX}.-4.,${HEX}.+4.,s)*(exp(-pow(fract(s*.045-now*.16)*4.-2.,2.)*3.));
        kind=vec4(black,id,f,beam+1.1*part*arm*(1.-arm)*4.*.6);vd=d;ss=s;P=C+Q;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
        if(d<-2.4||s>${END}.-1.)gl_Position=vec4(9.,9.,9.,1.);}`,
      `varying vec3 P;varying vec2 uvv;flat varying vec4 kind;varying float vd,ss;uniform float cam,blue;
      void main(){vec3 X=dFdx(P),Y=dFdy(P),n=normalize(cross(X,Y)),w=normalize(cameraPosition-P);if(dot(n,w)<0.)n=-n;vec2 e=.5-abs(uvv);float px=max(fwidth(uvv.x),fwidth(uvv.y)),far=smoothstep(.02,.16,px),m=min(e.x,e.y),edge=smoothstep(.0,.02+px,m);
        /* every tile is glazed ceramic: a rounded edge, a calm mirror that is never quite flat */
        vec2 ux=dFdx(uvv),uy=dFdy(uvv);float det=ux.x*uy.y-uy.x*ux.y;det=abs(det)<1e-9?1e-9:det;vec3 tx=normalize((X*uy.y-Y*ux.y)/det+1e-6),ty=normalize((Y*ux.x-X*uy.x)/det+1e-6);
        vec2 at0=uvv*1.6+kind.y*vec2(37.,91.),bv=sign(uvv)*smoothstep(.13,.0,vec2(e.x,e.y)),g=bumps(at0)*(1.-far);vec3 nn=normalize(n+(tx*bv.x+ty*bv.y)*.55*(1.-far)-(tx*g.x+ty*g.y)*.006);float nv=max(dot(nn,w),0.),fr=.07+.93*pow(1.-nv,4.);
        vec3 lp=lampAt(),l=lp-P;float q=dot(l,l);l/=sqrt(q);float nl=max(dot(nn,l),0.),lit1=15./(q+3.);vec3 hv=normalize(l+w),l2=normalize(sun.xyz-P);float lit2=reach(P,sun.xyz,sun.w),nl2=max(dot(nn,l2),0.);
        vec3 body=kind.x>.5?vec3(.006,.006,.007):vec3(.76,.765,.80),glow=ac*blue*(1.-kind.z*.85);
        float into=lit1*(.40+.60*nl);vec3 c=body*(into+.05+(vec3(.8)+ac*blue*.5)*lit2*(.2+.8*nl2));
        vec3 r=reflect(-w,nn);c+=(world(r,.16+far*2.)*(.5+into)*mix(1.5,1.15,kind.x)+ac*blue*.55*pow(max(-r.z,0.),7.)+lamp(r,normalize(lp-P),vec3(1,0,0),vec2(.5,.1),.12)*2.)*(fr+.10)*(1.-kind.z*.75);c+=vec3(1.)*(pow(max(dot(nn,hv),0.),420.)*lit1*14.+pow(max(dot(nn,normalize(l2+w)),0.),60.)*lit2*.35)*(1.-kind.z*.8);
        /* the blue light in the joints: a thin line, its soft shine on the edge of the tile, and a wave of it that runs ahead */
        float run1=exp(-pow(fract(ss*.05-now*.14)*4.-2.,2.)*2.5),line=1.-smoothstep(.012,.030+px,m),shine=exp(-m*19.)*(1.-far);
                c*=mix(mix(.12,1.,edge),.94,far);c+=glow*(line*(.75+2.6*run1+kind.w*1.6)*(1.-far)+shine*(.05+.38*run1+kind.w*.42))*smoothstep(-1.,3.,vd);c=mix(c,vec3(.0015),smoothstep(14.,62.,vd)*.92*(1.-min(lit2*1.2,.8)));c+=glow*.03*far;${OUT}}`, { side: T.DoubleSide });
  }

  /* ---------- behind the tiles: blue light, seen where they open ---------- */
  behind(add) {
    const m = add(new T.CylinderGeometry(1, 1, 1, 48, 40, true), `varying float d,s,a;${TUBE}void main(){s=${OPEN}.+position.y*34.;d=s-cam;a=atan(position.z,position.x);P=vec3(position.xz*7.2+bow(s),-s);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`.replace('varying float d,s,a;', 'varying float d,s,a;varying vec3 P;'),
      `varying float d,s,a;varying vec3 P;uniform float blue;void main(){float z=smoothstep(17.,5.,abs(s-${OPEN}.)),v=.55+.45*sin(a*2.+s*.42-now*.35+3.14159);vec3 c=ac*blue*(.02+.62*v*v*v)*z*exp(-max(d,0.)*.035)*smoothstep(-2.,4.,d);${OUT}}`, { side: T.DoubleSide }); this.back = m;
  }

  /* ---------- the light at the end: a white heart and a soft halo ---------- */
  light() {
    const glow = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcColorFactor }, hush = 'vec2 scr=gl_FragCoord.xy/full*2.-1.;float dim=1.-.85*won*smoothstep(.5,0.,length(max((abs(scr-word.xy)-word.zw)*rat,0.)));';
    const q = this.last = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ ...glow, uniforms: { ...this.u, power: val(1), size: val(18) }, vertexShader: HEAD + 'uniform float size;varying vec2 v;void main(){v=position.xy*2.;vec4 e=viewMatrix*modelMatrix*vec4(0.,0.,0.,1.);e.xy+=position.xy*size;gl_Position=projectionMatrix*e;}', fragmentShader: HEAD + `varying vec2 v;uniform float power,blue;void main(){float r=length(v),e=max(1.-r,0.);float g=.030/(r*r+.0050)*e*e;${hush}gl_FragColor=vec4((1.-exp(-g*power*1.3*mix(vec3(1.),vec3(.62,.78,1.6),blue)))*dim,0.);}` })); q.frustumCulled = false; q.renderOrder = 6; this.scene.add(q); q.position.z = -END;
  }

  resize() { const n = document.querySelector('.brand')?.getBoundingClientRect(); if (n) this.u.name.value.set((n.left + n.width / 2) / this.w * 2 - 1, 1 - (n.top + n.height / 2) / this.h * 2, n.width / this.w + .02, n.height / this.h + .02);  this.u.rat.value.set(Math.max(1, this.w / this.h), 1); }
  /* ---------- the stone as a way in and out: the picture is made on its own sheet first and then laid into the shape of the stone, whose faces shift it. Small, it is a world in a crystal; grown over the window it is the world ---------- */
  lens() {
    this.sheet = new T.WebGLRenderTarget(4, 4, { samples: 4 }); const u = this.lu = { map: val(this.sheet.texture), cut: val(planes), box: val(new T.Vector2(1, 1)), pos: val(new T.Vector2()), unit: val(100), zoom: val(1), bend: val(0), grow: val(1), flash: val(0), spin: val(new T.Matrix3()), dot1: val(new T.Vector2()) };
    this.top = new T.Scene(); this.eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.top.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, blending: T.NoBlending, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 v;uniform sampler2D map;uniform vec4 cut[${planes.length}];uniform vec2 box,pos,dot1;uniform float unit,zoom,bend,grow,flash;uniform mat3 spin;
      vec3 tx(vec2 p){return texture2D(map,p).rgb;}float lum(vec2 p){return dot(tx(p),vec3(.35,.45,.20));}
      /* smooth edges: along every step in brightness the picture is blended the way the step runs */
      vec3 fine(vec2 p){float a=lum(p+vec2(-1,-1)*dot1),b=lum(p+vec2(1,-1)*dot1),c=lum(p+vec2(-1,1)*dot1),d=lum(p+vec2(1,1)*dot1),m=lum(p),lo=min(m,min(min(a,b),min(c,d))),hi=max(m,max(max(a,b),max(c,d)));if(hi-lo<max(.03,hi*.09))return tx(p);
        vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d));g=clamp(g/(min(abs(g.x),abs(g.y))+max((a+b+c+d)*.03,.008)),-8.,8.)*dot1;vec3 e=.5*(tx(p-g/6.)+tx(p+g/6.)),f=e*.5+.25*(tx(p-g*.5)+tx(p+g*.5));float y=dot(f,vec3(.35,.45,.20));return y<lo||y>hi?e:f;}
      vec2 fold(vec2 p){return 1.-abs(1.-mod(p,2.));}
      void main(){if(grow>.999){gl_FragColor=vec4(min(fine(v*.5+.5)/max(1.-flash,.004)+flash*flash*flash,1.),1.);return;}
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

  dispose() { stage.path = false; stage.veil = 0; this.sheet.dispose(); super.dispose(); }
  /** A click: a wave runs out from the pointer. */
  wave() { this.u.rip.value = 0; this.sound.knock(.35, 1.6); }
  /** Where the words are, in parts of the screen; the tiles behind them turn black. */
  words(i, el, on) { if (on > .01) { const k = Math.min(1, on * 1.4); this.u.word.value.set(0, 1 - 2 * HIGH[i], el.w / this.w + .06, el.h / this.h + .06); this.u.won.value = k; this.held = true; } }

  update(dt, t) {
    const u = this.u, was = this.s, d = this.p - this.s; this.s += d * (calm ? 1 : 1 - Math.exp(-dt * 5)); const s = this.s;
    const to = this.over ? 1 : 0; this.pw += (to - this.pw) * (1 - Math.exp(-dt * 6)); this.e.set(this.px, this.py).sub(this.q).multiplyScalar(1 - Math.exp(-dt * 9)); this.q.add(this.e);
    if (!this.held) u.won.value = 0; this.held = false; if (u.rip.value < 4) u.rip.value += dt;
    /* a machine that cannot keep up gets a slightly coarser picture */
    this.slow = lerp(this.slow, dt > .026 ? 1 : 0, .03); if (this.slow > .6 && this.fine > .5 && !this.force) { this.fine *= .85; this.slow = 0; }
    /* the way in (.025 to .10) and the way out (.855 to .92). The stone of the page (rock.js) lies on top until this one stands in exactly the same place, then it fades; at the end the other way round */
    const grow = calm ? +(s > .03 && s < .9) : ease(.025, .10, s) * (1 - ease(.855, .92, s)), stone = stage.stone, L = this.lu; this.shown = s > .003 && s < .95; stage.veil = calm ? +(s > .02 && s < .91) : ease(.012, .035, s) * (1 - ease(.92, .942, s)); L.grow.value = grow; this.cover = grow > .86;
    if (grow < .999 && stone) { const r = this.canvas.getBoundingClientRect(), k = clamp(grow * 4), U0 = stone.unit > 60 ? (this.unit0 = stone.unit) : this.unit0 || 130, far = Math.hypot(this.w, this.h) / 2 / .43; L.box.value.set(this.w / 2, this.h / 2); L.pos.value.set(lerp(stone.x - r.left - this.w / 2, 0, k), lerp(this.h / 2 - (stone.y - r.top), 0, k)); L.unit.value = U0 * (far / U0) ** grow; L.zoom.value = (this.h * .24 / U0) ** (1 - grow); L.bend.value = 1 - ease(.3, .85, grow); L.spin.value.setFromMatrix4((this.m4 ||= new T.Matrix4()).makeRotationFromQuaternion(stone.q)).transpose(); }
    if (!this.shown) { if (this.blank) return false; this.blank = true; } else this.blank = false;
    /* while nobody scrolls or points, film speed is enough */
    if (Math.abs(d) < .0004 && this.e.lengthSq() < 1e-7 && u.rip.value > 3 && !this.force && s > .11 && s < .84 && (this.rest = (this.rest || 0) + 1) % 2) return false;
    const T0 = calm ? 0 : t % 900, c = this.camera, z = way(s); u.now.value = T0; u.ptr.value.copy(this.q); u.push.value = this.pw; u.cam.value = z; u.bent.value = 1 - ease(5, 18, z); u.high.value = this.h * this.fine * 1.6;
    /* only what can be seen is drawn */
    this.last.visible = z > HEX - 6; this.back.visible = BLUE > 0 && z < OPEN + 18;
    /* the light at the end grows while one comes nearer */
    u.sun.value.set(0, 0, -END, 34 * ease(HEX - 4, HEX + 24, z)); this.last.material.uniforms.power.value = .9 * ease(HEX - 4, HEX + 6, z) + .9 * ease(HEX + 4, 66, z);
    /* the camera: always inwards, straight and steady; it only follows the pointer a little */
    const A = this.aim ||= new T.Vector3(), pw = this.pw;
    c.position.set(this.q.x * .35 * pw, this.q.y * .25 * pw, -z); A.set(this.q.x * .5 * pw, this.q.y * .3 * pw, -z - 14); c.lookAt(A); const fov = 58; if (Math.abs(fov - c.fov) > .01) { c.fov = fov; c.updateProjectionMatrix(); } c.updateMatrixWorld();
    if (this.a > .9) { const w = way(was); if ((w < HEX) !== (z < HEX)) this.sound.whoosh(z > w); LINES.forEach(([a], i) => { if (was < a !== s < a) this.sound.note?.(i * 2 + 1); }); }
  }
}
