/* "The name on the walls": the section with the large sentence (new, 28 Dec 05:00). One set of strips, each with the name in another script, builds four places and never leaves the screen:
   0  a room: every row round the walls is the name in one language, and the rows come towards one
   1  a wheel of plates, each one designed differently; the second line of the sentence is one of them
   2  tall words on two walls that run into a corner and lose themselves there in grain
   3  a corridor in two colours, open at its end
   Then every strip turns over, the colours change places, and all of it runs backwards to the first room. This time the name is not printed on the walls but comes out of them: white keys on springs, and porcelain balls that set them swinging (js/keys.js, 28 Dec 13:30); the room closes into the stone.
   Everything follows the scroll. The section before this one is js/astra.js (tunnel of rings). The names are outlines in js/names.js. */
import { T, View, calm, gfx, okay } from './gl.js';
import { stage } from './stage.js';
import { planes } from './rock.js';
import NAMES, { LETTERS } from './names.js';
import { Tiles, Words, KEY } from './type.js';

const val = (value) => ({ value }), PI = Math.PI;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); }, lerp = (a, b, k) => a + (b - a) * k, mod = (a, n) => ((a % n) + n) % n;
/** When each of the four lines is on the screen, and how high it stands (1 = bottom). */
export const LINES = [[.135, .235], [.30, .41], [.485, .57], [.64, .715]], HIGH = [.5, .5, .5, .5];
/* where in the scroll each place stands: [scroll, place] */
const WAY = [[0, 0], [.235, 0], [.295, 1], [.41, 1], [.485, 2], [.57, 2], [.64, 3], [1, 3]]; /* 29 Dec 17:30, user: far too much scroll after "work together", the last room with the balls made no sense. The way ends in the white gallery now: in the mist at its middle his name falls like in The Matrix (RAIN below); it rests a moment, comes forward and fills the window, then the stone closes. He wanted neither his portrait nor the wheel of boards there. Before: js/wall.js and js/keys.js in before-short-end */
const place = (s) => { for (let i = 1; i < WAY.length; i++) if (s <= WAY[i][0]) { const [a, x] = WAY[i - 1], [b, y] = WAY[i]; return lerp(x, y, (s - a) / (b - a)); } return 3; };
const TURN = [.715, .76] /* the strips turn over and the colours change places */, SHUT = [.868, .934] /* the gallery closes into the stone */, GLIMPSE = [.748, .785], COME = [.812, .85] /* the rain comes forward out of the gallery, whose walls melt away */;
export const END = .974 /* the stone rests */; const OFF = 1 - END;

const BLUE = [.125, .294, 1], WHITE = [.94, .945, .98], INK = [.055, .055, .055], SKY = [.66, .75, 1], DEEP = [.075, .19, .78], RED = [.96, .22, .16], SUN = [1, .79, .10], GREEN = [.03, .62, .40], PINK = [1, .62, .82], HOT = [.98, .25, .55], VIO = [.43, .26, .93], ORA = [1, .47, .10], MINT = [.45, .95, .74], AQUA = [.35, .80, 1];

/* ---------- the pictures on the strips: red = letters, green = ornament ---------- */
const TW = 1024, TH = 256, FINE = 1.5 /* the pictures are drawn in units of 1024 x 256 and stored this much finer */, PW = TW * FINE, PH = TH * FINE;
const put = (g, id, x, y, w, h, keep) => { const [a, b, d] = NAMES[id]; let sx = w / a, sy = h / b; if (keep) { const k = Math.min(sx, sy * keep); x += (w - a * k) / 2; const ky = k / keep; y += (h - b * ky) / 2; sx = k; sy = ky; } g.save(); g.translate(x, y); g.scale(sx, sy); g.fill(new Path2D(d)); g.restore(); };
const R = '#f00', G = '#0f0', O = '#000';
const plain = (id) => (g) => { g.fillStyle = R; put(g, id, 22, 26, TW - 44, TH - 52); };
/* a word made of little squares, like a cross-stitch pattern or a lamp board */
const stitch = (id, n, dots) => (g) => { const c = document.createElement('canvas'), m = TW / n, h = Math.round(TH / m / dots), W = n; c.width = W; c.height = h; const q = c.getContext('2d', { willReadFrequently: true }); q.fillStyle = '#fff'; put(q, id, 4, 2, W - 8, h - 4); const d = q.getImageData(0, 0, W, h).data, ch = TH / h; for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) { const on = d[(y * W + x) * 4 + 3] > 110; g.fillStyle = on ? R : '#030'; g.fillRect(x * m + 1, y * ch + 1, m - 2, ch - 2); } };
/* the wheel is a street of coloured signs (user, 28 Dec 20:34): letters and ground of every plate on the way in. Only this one place has colours and lamps; on the way back the plates are blue and white (PLATES), as the user wanted it back (20:42) */
const SIGNS = [[WHITE, BLUE], [HOT, INK], [RED, SUN], [INK, PINK], [WHITE, RED], [VIO, PINK], [MINT, INK], [BLUE, MINT], [INK, SUN], [WHITE, HOT], [SUN, INK], [WHITE, ORA], [VIO, MINT], [AQUA, INK], [INK, ORA], [WHITE, VIO], [SUN, GREEN], [ORA, INK]];
const NONE = { al: 0, w: 1, h: 1, thick: 0, p: new T.Vector3(), q: new T.Quaternion() };
const PLATES = [ /* width, height, letters, ground, picture */
  [3.5, .62, WHITE, BLUE, (g, say) => { g.fillStyle = R; g.textAlign = 'center'; g.textBaseline = 'middle'; let f = 150; do { f -= 2; g.font = `600 ${f}px "Chambal Sans", sans-serif`; } while (g.measureText(say).width > TW * .9 / .72); g.save(); g.translate(TW / 2, TH / 2 + 4); g.scale(.72, 1); g.fillText(say, 0, 0); g.restore(); }],
  [2.6, .5, WHITE, INK, stitch('ja', 104, 1.5)],
  [2.2, .72, BLUE, WHITE, (g) => { g.fillStyle = G; g.fillRect(0, 0, TW, 14); g.fillRect(0, TH - 14, TW, 14); g.beginPath(); g.ellipse(150, TH / 2, 74, 84, 0, 0, 7); g.fill(); g.fillStyle = R; put(g, 'zh2', 290, 36, 660, TH - 72); g.fillStyle = O; put(g, 'zh3', 104, 90, 92, 76); }],
  [3, .4, INK, SKY, (g) => { for (let i = 0; i < 3; i++) { g.fillStyle = i === 1 ? R : G; put(g, 'en', 20 + i * 334, 44, 316, TH - 88); } }],
  [2.4, .8, WHITE, BLUE, (g) => { g.fillStyle = G; for (let y = 10; y < TH; y += 16) for (let x = 8; x < TW; x += 16) { const r = 7 * clamp(Math.abs(x - TW / 2) / (TW / 2) * 1.5 - .5); if (r > .4) { g.beginPath(); g.arc(x + (y / 16 & 1) * 8, y, r, 0, 7); g.fill(); } } g.fillStyle = R; put(g, 'hi3', 190, 14, TW - 380, TH - 28); }],
  [2.8, .46, BLUE, WHITE, stitch('ru', 116, 1.4)],
  [2.1, .56, WHITE, INK, (g) => { g.fillStyle = R; put(g, 'ar2', 210, 24, TW - 420, TH - 48); g.fillStyle = G; for (let i = 0; i < 9; i++) for (const s of [0, 1]) { const x = s ? TW - 24 - i * 18 : 14 + i * 18, h = 40 + 170 * Math.abs(Math.sin(i * 1.9 + 1)); g.fillRect(x, (TH - h) / 2, 9, h); } }],
  [3.1, .66, BLUE, SKY, (g) => { for (let i = 0; i < 8; i++) { const h = TH / 8; g.save(); g.beginPath(); g.rect(0, i * h, TW, h - 2); g.clip(); g.translate(Math.sin(i * 2.4) * 34, 0); g.fillStyle = R; put(g, 'ko', 60, 22, TW - 120, TH - 44); g.restore(); } }],
  [2.5, .42, INK, WHITE, (g) => { g.fillStyle = G; for (let x = 0; x < TW; x += 32) { g.fillRect(x, 0, 16, 16); g.fillRect(x + 16, 16, 16, 16); g.fillRect(x, TH - 32, 16, 16); g.fillRect(x + 16, TH - 16, 16, 16); } g.fillStyle = R; put(g, 'el', 40, 54, TW - 80, TH - 108); }],
  [2, .74, WHITE, BLUE, (g) => { g.fillStyle = R; put(g, 'hi2', 40, 22, 600, 212); g.fillStyle = G; put(g, 'sur', 680, 120, 300, 100); g.fillRect(680, 40, 300, 10); g.fillRect(680, 66, 200, 10); }],
  [2.9, .5, SKY, INK, stitch('th', 96, 1.4)],
  [2.3, .6, WHITE, BLUE, (g) => { g.fillStyle = R; g.beginPath(); (g.roundRect || g.rect).call(g, 26, 22, TW - 52, TH - 44, 106); g.fill(); g.fillStyle = O; put(g, 'he', 150, 62, TW - 300, TH - 124); }],
  [3.3, .56, BLUE, WHITE, (g) => { g.fillStyle = G; g.save(); g.beginPath(); g.rect(0, 0, 170, TH); g.rect(TW - 170, 0, 170, TH); g.clip(); for (let x = -TH; x < TW + TH; x += 44) { g.beginPath(); g.moveTo(x, TH); g.lineTo(x + TH * .7, 0); g.lineTo(x + TH * .7 + 20, 0); g.lineTo(x + 20, TH); g.fill(); } g.restore(); g.fillStyle = R; put(g, 'gu', 205, 26, TW - 410, TH - 52); }],
  [2.2, .44, WHITE, INK, (g) => { for (let i = 5; i >= 0; i--) { g.fillStyle = i ? (i & 1 ? G : O) : R; put(g, 'ja2', 90 + i * 11, 60 - i * 8, TW - 210, TH - 90); } }],
  [2.7, .7, INK, SKY, (g) => { g.fillStyle = R; put(g, 'bn', 36, 26, TW - 72, TH - 52); }],
  [2.4, .48, WHITE, BLUE, stitch('zh', 110, 1.1)],
  [3, .58, BLUE, WHITE, (g) => { g.lineWidth = 9; g.strokeStyle = G; for (let i = 0; i < 4; i++) g.strokeRect(14 + i * 17, 14 + i * 13, TW - 28 - i * 34, TH - 28 - i * 26); g.fillStyle = R; put(g, 'ta', 120, 76, TW - 240, TH - 152); }],
  [2.1, .52, WHITE, INK, (g) => { g.fillStyle = R; put(g, 'pa', 60, 24, TW - 120, TH - 48); g.globalCompositeOperation = 'destination-out'; for (let y = 0; y < TH; y += 14) g.fillRect(0, y, TW, 4); g.globalCompositeOperation = 'source-over'; }],
];
const WORDS = ['en', 'hi', 'ja', 'zh', 'ko', 'ar', 'ru', 'he', 'bn', 'th', 'el', 'gu', 'ta', 'pa', 'hy', 'te', 'ka', 'kn', 'ml'], NP = PLATES.length, layers = NP + WORDS.length, LAY = (id) => NP + WORDS.indexOf(id);
let sheet = null, drawn = '';
/** All pictures in one texture, drawn once and kept; one after the other in quiet moments, so that the page never waits. */
let full = false, step = null; const quiet = (f) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 90 }) : setTimeout(f, 12));
function pictures(say) {
  const c = document.createElement('canvas'); c.width = PW; c.height = PH; const g = c.getContext('2d', { willReadFrequently: true }), n = PW * PH * 2;
  const one = (i, f) => { g.setTransform(FINE, 0, 0, FINE, 0, 0); g.globalCompositeOperation = 'source-over'; g.fillStyle = O; g.fillRect(0, 0, TW, TH); f(g, say); const d = g.getImageData(0, 0, PW, PH).data, out = sheet.image.data; for (let y = 0; y < PH; y++) for (let x = 0, a = y * PW * 4, b = i * n + (PH - 1 - y) * PW * 2; x < PW; x++, a += 4) { out[b++] = d[a]; out[b++] = d[a + 1]; } };
  if (!sheet) { sheet = new T.DataArrayTexture(new Uint8Array(n * layers), PW, PH, layers); sheet.format = T.RGFormat; sheet.minFilter = T.LinearMipmapLinearFilter; sheet.magFilter = T.LinearFilter; sheet.generateMipmaps = true; sheet.anisotropy = 4; }
  if (!full) { drawn = say; if (step) return; let i = 0; step = () => { if (full) return; if (i < NP) one(i, (q) => PLATES[i][4](q, drawn)); else one(i, plain(WORDS[i - NP])); if (++i >= layers) { one(0, (q) => PLATES[0][4](q, drawn)); full = true; sheet.needsUpdate = true; } }; const next = () => { step(); if (!full) quiet(next); }; quiet(next); return; }
  if (say === drawn) return; one(0, PLATES[0][4]);
  drawn = say; sheet.needsUpdate = true;
}

/* the ground behind everything has two colours at most: the new one opens out of the middle as a round window. The strips know it too, for their depth and for the clear space round the words */
const GROUND = `uniform vec3 backA,backB;uniform float iris;uniform vec2 rat;
vec3 ground(vec2 ndc){vec2 q=ndc*rat;float d=length(q),e=max(fwidth(d),1e-4);vec3 c=mix(backA,backB,1.-smoothstep(iris-e,iris+e,d));return c*(1.03-.05*d*d*(1.-c.r));}`;
const V = `
attribute vec3 at;attribute vec4 turn,lay;attribute vec2 size,more;attribute vec3 ink;attribute vec4 ground;
varying vec2 uv0;varying vec3 wp,fg,nn;varying vec4 bg,la;varying float fade,face;varying vec4 clip;
vec3 spin(vec3 p){return p+2.*cross(turn.xyz,cross(turn.xyz,p)+turn.w*p);}
void main(){vec3 p=spin(position*vec3(size,more.y))+at;wp=p;nn=spin(normal);face=abs(normal.z);uv0=uv;fg=ink;bg=ground;la=lay;fade=more.x;if(lay.w<.01){gl_Position=clip=vec4(0.,0.,2.,1.);return;}/* unseen strips cost nothing */vec4 v=viewMatrix*vec4(p,1.);clip=gl_Position=projectionMatrix*v;}`, F = `
precision highp sampler2DArray;uniform sampler2DArray map;uniform float time,room,lamp,gap,end,far,hall,hidden,cool;uniform vec2 clear;uniform vec3 hand;uniform sampler2D plate;uniform vec3 plateN;uniform vec3 plateS;uniform float tube;
varying vec2 uv0;varying vec3 wp,fg,nn;varying vec4 bg,la;varying float fade,face;varying vec4 clip;
`+GROUND+KEY+`
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){if(la.w<.01||-wp.z>end||-wp.z<hidden)discard;bool side=face<.5;if(side&&bg.a<.5)discard;
 vec2 m=side?vec2(0.):texture(map,vec3(uv0,la.x)).rg;
 /* the plate with the second line answers the hand like the free words do: its keys turn over (js/type.js) */
 float turned=0.,facing=1.;if(plateN.z>.5&&la.x<.5&&!side){vec2 gx=dFdx(uv0),gy=dFdy(uv0),g=uv0*plateN.xy,to=g-plateS.xy;vec4 k=key(plate,plateN.xy,g);vec2 off=texture(plate,uv0).yz+to*.13*plateS.z*exp(-dot(to,to)/22.);turned=k.z;facing=k.w;m=k.z<-.5?vec2(0.):textureGrad(map,vec3((k.xy-off)/plateN.xy,la.x),gx,gy).rg;}
 /* letters near the eye keep a sharp edge */
 float w=fwidth(m.r);m.r=mix(clamp((m.r-.5)/max(w,.004)+.5,0.,1.),m.r,smoothstep(.45,.9,w));
 float lum=dot(bg.rgb,vec3(.3,.5,.2)),edge=min(uv0.x,1.-uv0.x);vec3 n=normalize(nn),eye=normalize(-wp),L=normalize(vec3(-.25,.55,.8));
 vec3 base=bg.rgb,ink=fg;if(turned>.5){base=fg*mix(.78,1.,facing);ink=bg.rgb;}else if(turned<-.5)base*=.72;
 /* loose plates: light from above left, a sheen that runs over them as they turn */
 float loose=1.-room,li=.5+.5*dot(n,L),sheen=pow(max(dot(reflect(-eye,n),L),0.),22.);base*=mix(1.,.60+.46*li,loose);ink*=mix(1.,.74+.30*li,loose*bg.a);
 /* the room has light: bright bands travel in its walls, it is weaker in the corners and dies away in the depth */
 float d=mod(wp.z-lamp+gap*.5,gap)-gap*.5,glow=exp(-d*d*.95)*room*(1.-hall);
 float shade=mix(1.,mix(.70,1.,smoothstep(0.,.17,edge)),room);base*=mix(vec3(shade),vec3(mix(shade,1.,.35),mix(shade,1.,.5),1.),cool);ink*=mix(1.,shade,.35);
 base=mix(base,vec3(.40,.60,1.),glow*.66*(1.-smoothstep(.3,.6,lum)));base+=glow*.06*lum;
 if(side)base=bg.rgb*(bg.b<max(bg.r,bg.g)-.02?vec3(.72):mix(vec3(.34,.38,.62),vec3(.62,.68,.90),smoothstep(.3,.6,lum)));
 vec3 c=mix(base,mix(base,ink,.42),m.g);c=mix(c,ink,m.r);c+=sheen*loose*bg.a*vec3(.20,.22,.26);
 /* the black plates are lamps: their letters are tubes in the colour of the letters. They start with a flicker, one piece after the other, and throw a soft light on their ground (user, 28 Dec 20:18) */
 bool dark=max(bg.r,bg.b)<.1,wh=min(fg.r,min(fg.g,fg.b))>.9;if(!side&&bg.a>.5&&(dark||wh)&&tube>-.5&&la.x>.5&&la.x<${NP}.-.5){
  float id=floor(uv0.x*11.),h=hash(vec2(id,la.x+3.)),born=.10+h*.85,on=smoothstep(born,born+.05,tube)*(tube<born+.55?step(.38,hash(vec2(floor(tube*26.),id+la.x*7.))):1.); /* the starter */
  float tired=hash(vec2(la.x,9.))*11.;if(abs(id-floor(tired))<.5)on*=1.-.65*step(.965,hash(vec2(floor(time*9.),la.x)))*step(1.8,tube); /* one tube in every plate is not quite well */
  on*=.985+.015*sin(time*50.+h*6.);
  float near1=textureLod(map,vec3(uv0,la.x),3.2).r,wide=textureLod(map,vec3(uv0,la.x),4.8).r,all1=textureLod(map,vec3(uv0,la.x),6.2).r,body=smoothstep(.25,.95,textureLod(map,vec3(uv0,la.x),2.2).r);
  vec3 glass=mix(dark?mix(vec3(.12),fg,.22):mix(bg.rgb,vec3(1.),.5),dark?mix(fg*1.05,mix(fg,vec3(1.),.62),body):vec3(1.),on);
  vec3 halo=(dark?fg*fg*.9:vec3(0.))*(near1*.60+wide*.80+all1*.62)*on+fg*near1*near1*.14*on;if(!dark)halo=(1.-bg.rgb)*.42*(near1*.45+wide*.45+all1*.2)*on;
  c=mix(mix(base,mix(base,fg,.42),m.g)+halo*(1.-m.g*.4),glass,m.r);}
 float al=mix(max(m.r,m.g*.6),1.,bg.a);
 /* tall words: bright at the edge that is near, then they go down into the ground as grain */
 if(fade>.001){float g=hash(floor(gl_FragCoord.xy/1.3)+floor(time*5.)*7.),v=smoothstep(.0,.72,uv0.y);float grain=smoothstep(g*.8-.16,g*.8+.36,v*1.2);
 al*=mix(1.,grain*(.22+.66*v*v),fade);}
 /* depth, and a clear space in the middle for the words */
 vec2 ndc=clip.xy/clip.w;vec3 back=ground(ndc);float fog=max(smoothstep(far*.42,far,-wp.z),hall*smoothstep(end-4.3,end-.5,-wp.z)) /* the corridor melts into the ground at its end, no edge is to be seen */,cl=clear.x*(1.-smoothstep(clear.y*.75,clear.y*1.45,length(ndc*rat*vec2(1.,1.75))));
 c=mix(c,back,max(fog,cl*bg.a));al*=1.-cl*(1.-bg.a);al*=1.-fog*(1.-bg.a);if(al*la.w<.01)discard;
 gl_FragColor=vec4(c,al*la.w);}`;

/* ---------- the rain of names ----------
   29 Dec 18:06, user: no wheel of boards here; the look of "& human intuition", or his name like in The Matrix. It is both: the name falls letter by letter in columns, each column one language, blue and white, dissolving into the same grain. All of it is worked out in the shader. */
const ROWS = 20, COLS = 44, ORDER = [0, 1, 2, 0, 4, 1, 3, 0, 6, 1, 5, 0, 7, 1, 2, 0, 9, 1, 4, 0, 8, 1];
const RV = `uniform float t,e;uniform vec2 words[${LETTERS.length}];attribute vec4 col;/* x at depth 1, depth, seed, word */varying vec2 q;varying float b,head;varying vec4 clip;
float h1(float x){return fract(sin(x*127.1+3.7)*43758.5453);}
void main(){int id=gl_InstanceID;float r=float(id-id/${ROWS}*${ROWS}),z=col.y,a2=h1(col.z+41.),a3=h1(col.z+83.),s=.44;vec2 W=words[int(col.w)];float l=mod(r+floor(a3*5.),W.y+1.);if(l>=W.y){gl_Position=vec4(0.,0.,2.,1.);return;}
 /* d: how long ago the falling light passed this letter */
 float L=13.+6.*a2,d=mod(t*(2.6+2.2*a3)*(.55+.075*z)+a2*37.+a3*11.-r,L);b=exp(-d/7.5);head=1.-smoothstep(.7,1.7,d);
 float g=W.x+l;if(d<.3)g=floor(h1(floor(t*16.)+float(id))*35.);/* the falling letter is undecided for a moment, then the name stands */
 q=(vec2(mod(g,6.),floor(g/6.))+vec2(uv.x,1.-uv.y))/6.;
 vec3 p=vec3(col.x*z,z*.4245*1.06+s*(a2-.5)-r*s*1.06,-z-(1.-e)*3.4);p.xy+=position.xy*s;clip=gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const RF = `uniform sampler2D map;uniform float t,k,e;uniform vec3 blue;varying vec2 q;varying float b,head;varying vec4 clip;
` + GROUND + `float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){float m=texture2D(map,q).r,w=fwidth(m);m=mix(clamp((m-.5)/max(w,.004)+.5,0.,1.),m,smoothstep(.45,.9,w));if(m<.01)discard;
 float g=hash(floor(gl_FragCoord.xy/1.3)+floor(t*5.)*7.),v=max(b,head),grain=smoothstep(g*.8-.16,g*.8+.36,v*1.75);vec2 n=clip.xy/clip.w,a=abs(n);
 float al=m*mix(grain*(.42+.55*v),1.,head)*k;al*=mix((1.-smoothstep(.24,.40,a.x))*(1.-smoothstep(.20,.42,a.y)),1.,e);if(al<.01)discard;
 /* white on the blue ground, blue on the white one */
 vec3 c=ground(n);gl_FragColor=vec4(mix(blue,vec3(.94,.945,.98),smoothstep(.45,.75,c.b-c.r)),al);}`;
let letters = null;
function atlas() { if (letters) return letters; const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'), u = 1024 / 6; g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024); g.fillStyle = '#fff'; LETTERS.flat().forEach(([w, h, d], i) => { const k = Math.min(u * .80 / w, u * .80 / h); g.save(); g.translate((i % 6 + .5) * u - w * k / 2, (Math.floor(i / 6) + .5) * u - h * k / 2); g.scale(k, k); g.fill(new Path2D(d)); g.restore(); }); const t = letters = new T.CanvasTexture(c); t.flipY = false; t.colorSpace = T.NoColorSpace; t.anisotropy = 4; return t; }

const N = 96, SIDE = 24, PITCH = .62, Q = (r, u) => { const x = new T.Vector3(...r).normalize(), y = new T.Vector3(...u).normalize(), z = x.clone().cross(y); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); };
const FACE = [Q([1, 0, 0], [0, 0, -1]), Q([0, -1, 0], [0, 0, 1]), Q([1, 0, 0], [0, 0, 1]), Q([0, 1, 0], [0, 0, 1])]; /* floor, right wall, ceiling, left wall */
const rnd = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
/* the wheel: where each plate lies on its rim */
const TALL = 1.24, ANG = []; let RIM; { const gap = .075; let a = 0; PLATES.forEach((p) => { p[1] *= TALL; }); const sum = PLATES.reduce((n, p) => n + p[1] + gap, 0); RIM = sum / PI / 2; PLATES.forEach((p, i) => { if (i) a += (PLATES[i - 1][1] + p[1]) / 2 + gap; ANG.push(a / sum * PI * 2); }); }

export class Path extends View {
  static OWN = {};
  warm() { return [[this.scene, this.camera, this.sheet], [this.top, this.eye]]; }
  constructor(canvas, host, sound) {
    super(canvas, 46, 100); this.camera.near = .2; this.fine = 1; this.dpr = Math.min(devicePixelRatio || 1, 1.35); /* 28 Dec 23:00, lighter: as fine as the stone; the edges are smoothed four times anyway */ this.slow = 0; this.scene.environment = null; this.sound = sound; this.host = host; this.p = this.a = this.s = this.pw = 0; this.track(host); this.q = new T.Vector2(); this.line2 = ''; this.drawn = 1; /* the second line stands on a plate */
    const shown = canvas.clientWidth > 0; if (shown) { const t0 = performance.now(); pictures(drawn); window.__pics = performance.now() - t0; } /* on phones this section is plain text: nothing is drawn */
    const u = this.u = { map: val(sheet), time: val(0), room: val(1), lamp: val(0), gap: val(3.72), end: val(50), far: val(15), rat: val(new T.Vector2(1, 1)), clear: val(new T.Vector2(0, .5)), hand: val(new T.Vector3()), hall: val(0), hidden: val(0), cool: val(0), backA: val(new T.Vector3()), backB: val(new T.Vector3()), iris: val(0), plate: val(null), plateN: val(new T.Vector3()), plateS: val(new T.Vector3()), tube: val(calm ? 9 : 0) };
    this.tiles = new Tiles(46, 10, 3.6); u.plate.value = this.tiles.map; u.plateN.value.set(46, 10, 0);
    { const m = this.wall = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: 'varying vec2 v;' + GROUND + 'void main(){gl_FragColor=vec4(ground(v),1.);}' })); m.frustumCulled = false; m.renderOrder = -1; this.scene.add(m); }
    const g = new T.InstancedBufferGeometry(), pl = new T.BoxGeometry(1, 1, 1); g.index = pl.index; g.setAttribute('normal', pl.attributes.normal); g.setAttribute('position', pl.attributes.position); g.setAttribute('uv', pl.attributes.uv); g.instanceCount = N; this.at1 = {};
    for (const [k, n] of [['at', 3], ['turn', 4], ['lay', 4], ['size', 2], ['more', 2], ['ink', 3], ['ground', 4]]) { const b = new T.InstancedBufferAttribute(new Float32Array(N * n), n); b.setUsage(T.DynamicDrawUsage); g.setAttribute(k, b); this.at1[k] = b; }
    const strips = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, vertexShader: V, fragmentShader: F, transparent: true })); strips.frustumCulled = false; this.strips = strips; this.scene.add(strips); this.glimpse();
    this.list = Array.from({ length: N }, (_, i) => ({ i, z: 0, p: new T.Vector3(), q: new T.Quaternion(), w: 1, h: 1, l1: 0, l2: 0, mix: 0, al: 1, ink: [0, 0, 0], gr: [0, 0, 0, 1], fade: 0, n: 0, up: 0 })); this.A = this.blank1(); this.B = this.blank1(); this.side = []; this.fq = new T.Quaternion(); this.fx = new T.Vector3(1, 0, 0); this.back = [0, 0, 0];
    this.lens(); this.type = new Words(this.top); stage.path = true; this.fit();
    this.early();
  }
  blank1() { return { p: new T.Vector3(), q: new T.Quaternion(), w: 1, h: 1, l: 0, al: 1, ink: WHITE, gr: BLUE, plate: 1, fade: 0, order: 0, thick: .1 }; }
  /** Its shaders are made ready while the visitor is still at the top of the page. */
  early() { setTimeout(() => { if (!this.gone && this.glx) okay(this, this.glx); }, 700); }
  /** The rain of names, small and faint in the mist at the end of the white gallery, later in the whole window. */
  glimpse() {
    if (!(this.canvas.clientWidth > 0)) return; const g = new T.InstancedBufferGeometry(), pl = new T.PlaneGeometry(1, 1); g.index = pl.index; for (const k of ['position', 'uv']) g.setAttribute(k, pl.attributes[k]); let at = 0; this.fall = 40; this.col = new T.InstancedBufferAttribute(new Float32Array(COLS * 4), 4, false, ROWS); g.setAttribute('col', this.col); g.instanceCount = 0;
    const u = this.ru = { map: val(atlas()), t: val(0), e: val(0), k: val(0), blue: val(new T.Vector3(...BLUE)), words: val(LETTERS.map((w) => { const v = new T.Vector2(at, w.length); at += w.length; return v; })), backA: this.u.backA, backB: this.u.backB, iris: this.u.iris, rat: this.u.rat };
    const m = this.peek = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, vertexShader: RV, fragmentShader: RF, transparent: true, depthTest: false, depthWrite: false })); m.frustumCulled = false; m.visible = false; m.renderOrder = 2; this.scene.add(m);
  }
  /** The columns side by side, none on top of another: small and far in the middle, large and near at the sides, like the tall words of the third place. */
  columns(aspect) {
    this.wide = aspect; const half = aspect * .4245, out = []; const size = (x) => .44 / lerp(8.4, 3.1, Math.min(1, x / half) ** 1.15); /* width of a cell at depth 1 */
    let x = 0; for (let i = 0; x < half * 1.08 && out.length < COLS - 1; i++) { const w = size(x) * 1.12; out.push([x + (i ? w / 2 : 0), i]); if (i) out.push([-(x + w / 2), i + 30]); x += i ? w : w / 2; }
    out.sort((a, b) => a[0] - b[0]).forEach(([x, i], n) => this.col.setXYZW(n, x, .44 / size(Math.abs(x)), i * 1.7 + 1, ORDER[n % ORDER.length])); this.col.needsUpdate = true; this.peek.geometry.instanceCount = out.length * ROWS;
  }
  /** k: how clearly it is seen; e: 0 in the mist, 1 in the whole window. */
  run(k, e, dt) {
    const m = this.peek; if (!m) return; m.visible = k > .004; if (!m.visible) return; const u = this.ru; if (!calm) this.fall += dt; u.t.value = this.fall % 3600; u.k.value = k; u.e.value = e; if (this.wide !== this.camera.aspect) this.columns(this.camera.aspect);
  }
  resize() { this.u?.rat.value.set(Math.max(1, this.w / this.h), Math.max(1, this.h / this.w)); }
  /** The lines of the sentence; the second one is painted on its plate. */
  say(lines) { this.line2 = lines[1] || ''; const go = () => { if (!this.gone && sheet && this.u.map.value) { pictures(this.line2); this.force = true; } }; go(); document.fonts?.load('600 90px "Chambal Sans"').then(() => { drawn = ''; go(); }); }
  lens() {
    this.sheet = new T.WebGLRenderTarget(4, 4, { samples: gfx.k < .9 ? 2 : 4 }); const u = this.lu = { map: val(this.sheet.texture), cut: val(planes), box: val(new T.Vector2(1, 1)), pos: val(new T.Vector2()), unit: val(100), zoom: val(1), bend: val(0), grow: val(1), spin: val(new T.Matrix3()), dot1: val(new T.Vector2()) };
    this.top = new T.Scene(); this.eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.top.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, blending: T.NoBlending, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 v;uniform sampler2D map;uniform vec4 cut[${planes.length}];uniform vec2 box,pos,dot1;uniform float unit,zoom,bend,grow;uniform mat3 spin;
      vec3 tx(vec2 p){return texture2D(map,p).rgb;}float lum(vec2 p){return dot(tx(p),vec3(.35,.45,.20));}
      /* smooth edges: along every step in brightness the picture is blended the way the step runs */
      vec3 fine(vec2 p){float a=lum(p+vec2(-1,-1)*dot1),b=lum(p+vec2(1,-1)*dot1),c=lum(p+vec2(-1,1)*dot1),d=lum(p+vec2(1,1)*dot1),m=lum(p),lo=min(m,min(min(a,b),min(c,d))),hi=max(m,max(max(a,b),max(c,d)));if(hi-lo<max(.03,hi*.09))return tx(p);
        vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d));g=clamp(g/(min(abs(g.x),abs(g.y))+max((a+b+c+d)*.03,.008)),-8.,8.)*dot1;vec3 e=.5*(tx(p-g/6.)+tx(p+g/6.)),f=e*.5+.25*(tx(p-g*.5)+tx(p+g*.5));float y=dot(f,vec3(.35,.45,.20));return y<lo||y>hi?e:f;}
      vec2 fold(vec2 p){return 1.-abs(1.-mod(p,2.));}
      void main(){
        if(grow>.999){gl_FragColor=vec4(tx(v*.5+.5),1.);return;}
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
    const k = this.fine = gfx.k, a = Math.max(2, Math.round(w * k)), b = Math.max(2, Math.round(h * k)), s = this.sheet; if (s.width !== a || s.height !== b) s.setSize(a, b);
    this.lu.dot1.value.set(1 / a, 1 / b); if (this.lu.grow.value <= 0 && !this.shown) return;
    R.setRenderTarget(s); R.clear(); R.render(this.scene, this.camera); R.setRenderTarget(null); R.render(this.top, this.eye);
  }
  dispose() { stage.path = false; stage.veil = 0; this.sheet.dispose(); this.type.dispose(); this.tiles.dispose(); this.gone = true; this.u.map.value = null; super.dispose(); }
  /** A click: a wave of turning strips runs through the place. */
  wave() { if (this.type.on >= 0) this.type.hit((this.px * .5 + .5) * this.w, (.5 - this.py * .5) * this.h); if (this.atPlate) this.tiles.drop(this.atPlate.x, this.atPlate.y); this.kick = this.kick > 0 ? this.kick : 1e-4; this.sound.knock(.35, 1.6); }
  /** Line i of the sentence, as strong as the scroll wants it; true: it is drawn here and answers the hand, the page need not show it. */
  line(i, el, o) { return this.type.show(i, el, o, this.canvas); }
  /** The hand on the words and on the plate with the second line. */
  touch(dt, P, back) {
    const hand = this.over && !calm, n = this.type.update(dt, this.w, this.h, hand ? { x: (this.px * .5 + .5) * this.w, y: (.5 - this.py * .5) * this.h } : null), near = !back && Math.abs(P - 1) < .5, T1 = this.tiles, u = this.u; let at = null;
    if (near && hand) { const o = this.list.find((x) => x.l1 === 0) || NONE /* the plate with the second line; the list is sorted by depth, so it is found by its picture */, v = this.v1 ||= new T.Vector3(), c = this.v2 ||= new T.Vector3(), q = this.q1 ||= new T.Quaternion(); v.set(this.px, this.py, .5).unproject(this.camera).sub(this.camera.position); q.copy(o.q).invert(); v.applyQuaternion(q); c.copy(this.camera.position).sub(o.p).applyQuaternion(q); const k = (o.thick / 2 - c.z) / v.z, x = (c.x + v.x * k) / o.w + .5, y = (c.y + v.y * k) / o.h + .5; if (o.al > .5 && k > 0 && x > -.05 && x < 1.05 && y > -.2 && y < 1.2) at = { x: x * T1.cols, y: y * T1.rows }; }
    this.atPlate = at; if (near) T1.step(dt, at); u.plateN.value.z = +(near && !(T1.rest && !at)); u.plateS.value.set(T1.x, T1.y, T1.near);
    if (n + (near ? T1.fresh : 0) > 2 && (this.tick1 = (this.tick1 || 0) - dt) <= 0) { this.tick1 = .07; this.sound.flap?.(clamp(this.px, -1, 1), .3); } else if (this.tick1 > 0) this.tick1 -= dt;
  }

  /* ---------- the four places: where strip i lies in each of them ---------- */
  spot(k, i, o) {
    const X = this.camera.aspect * 1.0, f = i % 4, r = i >> 2, S = this.trip; o.fade = 0; o.n = o.up = 0; o.plate = 1; o.al = 1;
    if (k === 0 || k === 3) { o.thick = .12; /* rows round a room; every row is one language. In the corridor: MOHIT on floor and ceiling, the Hindi name on the walls */
      const pitch = k ? .47 : PITCH, L = pitch * SIDE, z = mod(-r * pitch + S * (k ? 1.5 : 1), L), n = SIDE - r; o.p.set(f === 1 ? X : f === 3 ? -X : 0, f === 0 ? -1 : f === 2 ? 1 : 0, z - L - 1.55); o.q.copy(FACE[f]); o.w = f & 1 ? 2 : 2 * X; o.h = pitch; { const zz = z - L, lift = (k ? 0 : .055) * (1 + Math.sin(zz * 1.25 - this.clock * 5 + f * PI / 2)) - .06; /* the rows rise and sink like keys, one after another */ if (f === 0) o.p.y += lift; else if (f === 2) o.p.y -= lift; else o.p.x += f === 1 ? -lift : lift; }
      o.al = clamp((L - z) / .3) * clamp(z / .3); o.order = clamp(1 - z / L);
      if (k) { o.l = f & 1 ? LAY('hi') : LAY('en'); o.ink = f & 1 ? WHITE : BLUE; o.gr = f & 1 ? BLUE : WHITE; }
      else { const lit = r % 6 === 0; o.l = NP + (r * 5 + (f === 2 ? 1 : f)) % WORDS.length; o.ink = lit ? BLUE : WHITE; o.gr = lit ? WHITE : BLUE; }
    } else if (k === 1) {
      const n = this.line1[i]; /* [wheel, plate] */ const [w, j] = n, P = PLATES[j], big = w === 0, dir = w & 1 ? -1 : 1, a = mod(ANG[j] - (big ? this.spin : dir * this.spin * 1.4 + w * 1.7) + PI, PI * 2) - PI, R1 = RIM, x = big ? 0 : (w < 3 ? -1 : 1) * (w % 2 ? 4.15 : 7), z0 = big ? -3.9 - RIM : w % 2 ? -8.2 : -11.5; o.thick = .09;
      o.p.set(x, Math.sin(a) * R1, z0 + Math.cos(a) * R1); o.q.setFromAxisAngle(this.fx, -a); o.w = P[0] * (big ? 1 : .92); o.h = P[1]; o.al = clamp(Math.cos(a) * 5 - .3); o.l = j; [o.ink, o.gr] = SIGNS[j]; o.order = Math.abs(a) / PI;
      if (this.narrow) { o.w *= .64; o.h *= .8; if (!big) o.al = 0; }
    } else { /* two walls that run into a corner; the words climb on the left and fall on the right */
      const side = f === 1 ? 1 : f === 3 ? -1 : r & 1 ? 1 : -1, id = f & 1 ? r : (f ? 36 : 24) + (r >> 1), c = id % 6, n = Math.floor(id / 6), t = Math.min(1, c / 3) /* the quiet place: four words a side, the same on both, large and slow; the other strips wait unseen; what came from a wall stays on its side */, x = lerp(X * 1.04, .12, t ** .92) * side, z = lerp(-2.55, -7.4, t), hgt = -z * .4245 * 2, len = hgt * .86, all = len * 8, y = mod(n * len + (c & 1 ? 1 : -1) * (this.clock * .55 + S * .03) * hgt * .5 + c * .5 * len, all) - all / 2;
      o.p.set(x * (1 + .035 * Math.sin(this.clock * 4.2 - t * 1.6)), y, z); { const dx = -X * .92 * side, dz = -4.85, l = Math.hypot(dx, dz), key = side > 0 ? 'qr' : 'ql'; if (this.qx !== X) { this.qx = X; this.ql = Q([0, 1, 0], [-(X * .92) / Math.hypot(X * .92, 4.85), 0, 4.85 / Math.hypot(X * .92, 4.85)]); this.qr = Q([0, -1, 0], [(X * .92) / Math.hypot(X * .92, 4.85), 0, 4.85 / Math.hypot(X * .92, 4.85)]); } o.q.copy(this[key]); }
      o.w = len * .94; o.h = 1.62; o.fade = 1; o.plate = 0; o.thick = .002; o.al = c > 3 ? 0 : clamp((all / 2 - Math.abs(y)) / (len * .3)); o.l = LAY(['hi', 'ja', 'en', 'zh'][c & 3]); o.ink = WHITE; o.gr = BLUE; o.order = t;
    }
  }
  put(P, flip, t) {
    const k0 = Math.min(2, Math.floor(P)), f = P - k0, A = this.A, B = this.B, L = this.list, m = this.at1, wv = this.kick || 0;
    for (let i = 0; i < N; i++) {
      const o = L[i]; this.spot(k0, i, A); let k = 0; if (f > 0) { this.spot(k0 + 1, i, B); const lag = i ? .45 * (.65 * A.order + .35 * rnd(i)) : 0; k = ease(0, 1, clamp(f * 1.45 - lag)); }
      const E = k > .5 ? B : A, plate = !k ? A.plate : B.plate < A.plate ? lerp(1, B.plate, ease(.8, 1, k)) : lerp(A.plate, B.plate, ease(0, .2, k)), arc = Math.sin(k * PI); let al = A.al;
      o.p.copy(A.p); o.q.copy(A.q); o.w = A.w; o.h = A.h; o.thick = A.thick;
      /* on its way a strip leaves the middle, swings round it on the whole width of the window and turns over once; seen from the edge it becomes the next one, so two words never lie on top of each other */
      if (k) { const an = i * 2.399963 + k * 1.9, wide = this.camera.aspect; o.p.lerp(B.p, k); o.p.x += arc * Math.cos(an) * wide * (.95 + .8 * rnd(i + 31)); o.p.y += arc * Math.sin(an) * (.95 + .8 * rnd(i + 57)); o.p.z -= arc * (.9 + 2.6 * rnd(i + 9)); o.q.slerp(B.q, k); o.w = lerp(A.w, B.w, k) * (1 - .18 * arc); o.h = lerp(A.h, B.h, k); o.thick = lerp(A.thick, B.thick, k) * plate + .002; al = lerp(A.al, B.al, A.al < B.al ? ease(0, .4, k) : ease(.6, 1, k)); }
      o.l1 = E.l; o.n = E.n; o.up = E.up; o.fade = k ? E.fade * (1 - plate) : A.fade; o.w *= lerp(1, al, plate); o.h *= lerp(1, al, plate); o.al = lerp(al, +(al > .004), plate); /* a plate that goes grows small, it does not fade */
      const fl = flip <= 0 ? 0 : flip >= 1 ? 1 : ease(0, 1, clamp(flip * 2.6 - 1.6 * clamp(E.order * 1.5 - .1 + .12 * rnd(i)))), w1 = wv ? clamp(wv * 1.7 - .7 * E.order) : 0, inv = fl > .5, half = (x) => (x > 0 && x < 1 ? (x > .5 ? x - 1 : x) * PI : 0), roll = half(fl) + half(w1) + (k ? half(k) : 0); if (roll) o.q.multiply(this.fq.setFromAxisAngle(this.fx, roll));
      { const id = i, key = (k > .5 ? k0 + 1 : k0) * 4 + (inv ? 1 : 0) + (w1 > .5 && w1 < 1 ? 2 : 0), old = this.side[id]; this.side[id] = key; if (old !== undefined && old !== key && al > .05 && o.p.z < -1) this.sound.flap?.(clamp(o.p.x / (-o.p.z * .45 * this.camera.aspect), -1, 1), clamp(1.25 + o.p.z / 9)); } /* it clacks as it turns over */
      { const I = inv ? E.gr : E.ink, U = inv ? E.ink : E.gr, i1 = inv && I === INK ? BLUE : I, u1 = inv && U === INK ? BLUE : U; /* no black on the way back (user, 28 Dec 13:04) */ for (let c = 0; c < 3; c++) { o.ink[c] = i1[c]; o.gr[c] = u1[c]; } } o.gr[3] = plate;
      o.z = o.p.x * o.p.x + o.p.y * o.p.y + o.p.z * o.p.z;
    }
    L.sort((a, b) => b.z - a.z);
    L.forEach((o, n) => { o.p.toArray(m.at.array, n * 3); o.q.toArray(m.turn.array, n * 4); m.size.setXY(n, o.w, o.h); m.lay.setXYZW(n, o.l1, o.n, o.up, o.al); m.more.setXY(n, o.fade, o.thick); m.ink.array.set(o.ink, n * 3); m.ground.array.set(o.gr, n * 4); }); for (const k in m) m[k].needsUpdate = true;
  }

  update(dt, t) {
    /* ---------- the clock of this section (as proven in js/astra.js) ----------
       p  where the page stands in the section (0 to 1), given by js/main.js
       s  where the picture stands. It runs after p and never jumps: through the two doors (the stone opens; the room closes into the stone) it takes its time, between them it may hurry to catch up
       The room starts to open only when the stone of the page has arrived in the middle, so the two always meet in one place.
       open: the room is not a stone at this moment. js/main.js keeps the page inside the section meanwhile, so the stone can never be left behind. */
    if (!full) { pictures(this.line2); for (let i = 0; i < 5; i++) step(); /* someone is already here */ if (!full) return false; } if (!this.ok) { this.force = true; return; } /* pictures and shaders first */
    /* sixty pictures a second are smooth; a screen that runs at 120 gets every second one */
    this.rest = (this.rest || 0) + dt; if (!this.force && this.rest < .0125) return false; dt = Math.min(this.rest, .1); this.rest = 0;
    const u = this.u, was = this.s, box = this.canvas.getBoundingClientRect(), st0 = stage.stone;
    const off = st0 && this.w ? Math.hypot(st0.x - (box.left + this.w / 2), st0.y - (box.top + this.h / 2)) : 0;
    const ready = !st0 || off < 12 && !(st0.seen < .9); if (this.s > .02 || ready) this.late = 0; else this.late = (this.late || 0) + Math.min(dt, .05); /* never wait for the stone for ever */
    const want = this.s <= .02 && !ready && this.late < 2.5 ? Math.min(this.p, .006) : this.p, d = want - this.s;
    if (calm || this.far) this.s = want; else { const door = this.s < .135 || this.s > SHUT[0] - .003, lim = dt * (door ? .1 : .3); this.s += Math.max(-lim, Math.min(lim, d * (1 - Math.exp(-dt * 3)))); }
    const s = this.s; this.open = s > .008 && s < .985 - OFF;
    this.pw += ((this.over ? 1 : 0) - this.pw) * (1 - Math.exp(-dt * 6)); this.q.x += (this.px - this.q.x) * (1 - Math.exp(-dt * 3)); this.q.y += (this.py - this.q.y) * (1 - Math.exp(-dt * 3)); if (this.kick) { this.kick += dt / 1.1; if (this.kick >= 1) this.kick = 0; }
    /* the way in and the way out. The stone of the page (rock.js) lies on top until this one stands in exactly the same place, then it fades; at the end the other way round */
    const grow = calm ? +(s > .03 && s < .92 - OFF) : ease(.03, .135, s) * (1 - ease(SHUT[0], SHUT[1], s)), stone = stage.stone, L = this.lu; this.shown = s > .003 && s < .992 - OFF; stage.veil = calm ? +(s > .02 && s < .93 - OFF) : ease(.012, .035, s) * (1 - ease(.957 - OFF, .982 - OFF, s)); L.grow.value = grow; this.cover = grow > .86;
    if (stone) { const r = box, k = clamp(grow * 4), U0 = stone.unit > 60 ? (this.unit0 = stone.unit) : this.unit0 || 130, far = Math.hypot(this.w, this.h) / 2 / .43; L.box.value.set(this.w / 2, this.h / 2); L.pos.value.set(lerp(stone.x - r.left - this.w / 2, 0, k), lerp(this.h / 2 - (stone.y - r.top), 0, k)); L.unit.value = U0 * (far / U0) ** grow; L.zoom.value = (this.h * .24 / U0) ** (1 - grow); L.bend.value = 1 - ease(.3, .85, grow); L.spin.value.setFromMatrix4((this.m4 ||= new T.Matrix4()).makeRotationFromQuaternion(stone.q)).transpose(); }
    if (!u.map.value) { pictures(this.line2); u.map.value = sheet; }
    if (!this.shown) { if (this.blank) return false; this.blank = true; } else this.blank = false;
    /* ---------- the scene ---------- */
    const P = place(s), flip = clamp((s - TURN[0]) / (TURN[1] - TURN[0])), back = flip > .5, x = this.q.x * this.pw, y = this.q.y * this.pw, gate = (i) => 1 - ease(0, 1, Math.abs(P - i)), g = [gate(0), gate(1), gate(2), gate(3)];
    this.clock = (this.clock || 0) + (calm ? 0 : dt * .22); this.trip = this.clock + s * 16; this.narrow = this.camera.aspect < 1;
    { const m = (s - .355) / .055, c = calm ? 0 : m; this.spin = .055 * c * c * c + .05 * c; }
    u.hand.value.set(this.q.x, this.q.y, this.pw); { const lit = !back && g[1] > (this.lamps ? 0 : .25); u.tube.value = back ? -1 /* no lamps on the way back */ : calm ? 9 : lit ? Math.min(9, Math.max(0, u.tube.value) + dt) : 0; if (lit && !this.lamps && this.a > .9) this.sound.flap?.(0, .5); this.lamps = lit; } /* the lamps are switched on when the plates have come */
    this.put(P, flip, t); this.touch(Math.min(dt, .05), P, back);
    const come = ease(COME[0], COME[1], s); this.strips.visible = come < 1; /* the walls are gone, no work for them */ this.run(lerp(.85, 1, come) * ease(GLIMPSE[0], GLIMPSE[1], s), come, dt);
    /* the ground: blue, white behind the plates, blue again; on the way back the other way round. A new ground opens out of the middle */
    { const at = (k, o) => ((k === 1) !== o ? WHITE : BLUE), k0 = Math.min(2, Math.floor(P)), f = P - k0, tr = flip > 0 && flip < 1, A = come ? WHITE : tr ? at(3, false) : at(k0, back), B = come ? BLUE : tr ? at(3, true) : at(k0 + 1, back), I = come || (tr ? flip : f) /* the rain brings the blue ground back */; u.backA.value.fromArray(A); u.backB.value.fromArray(B); const R1 = u.iris.value = I <= 0 ? -1 : I >= 1 ? 9 : ease(.18, .92, I) * 2.3 - .02; this.blue = (R1 > Math.hypot(u.rat.value.x, u.rat.value.y) * .86 ? B : A) === BLUE; } /* js/main.js: colour of the corner name */
    u.cool.value = +back; 
    u.time.value = calm ? 0 : t % 60; u.room.value = Math.max(g[0], g[3]); u.hall.value = ease(.5, 1, g[3]); u.lamp.value = this.trip - .62 * SIDE - 1.55; u.far.value = lerp(15, 60, Math.max(g[1], g[2], g[3])); u.end.value = g[3] > .5 ? lerp(lerp(40, 7.6, ease(.5, .95, g[3])), .8, come) : 40;
    const talk = (i) => ease(LINES[i][0] - .03, LINES[i][0], s) * (1 - ease(LINES[i][1], LINES[i][1] + .03, s)); u.clear.value.set(Math.max(talk(0), talk(2), talk(3)), this.narrow ? 1 : 1.04); /* 28 Dec 12:15, user: larger lines, so the clear space round them grew with them */
    const C = this.camera; C.position.set(x * .16, y * .1, .25 * Math.sin(Math.min(1, grow) * PI / 2) - .25); C.rotation.set(y * .035, -x * .05, (1 - grow) * .5 + .006 * Math.sin(this.clock)); C.updateMatrixWorld();
    if ((was < .14) !== (s < .14) && this.a > .9) this.sound.whoosh(s > .14); { const m = (TURN[0] + TURN[1]) / 2; if ((was < m) !== (s < m)) this.sound.turn?.(); }
    LINES.forEach(([n], i) => { if (was < n !== s < n && this.a > .9) this.sound.line?.(i); });
    /* the music plays what is to be seen */
    { const sp = clamp(Math.abs(s - was) / Math.max(dt, .001) / .12), row = Math.floor(this.trip / .62), f = P - Math.floor(P); this.pace = lerp(this.pace || 0, sp, 1 - Math.exp(-dt * 5)); if (row !== this.row1 && this.row1 !== undefined && g[0] + g[3] > .8) this.sound.row?.(); this.row1 = row; const sum = Math.max(.001, g[0] + g[1] + g[2] + g[3]); this.sound.stage?.({ g: come ? [0, 0, come, 1 - come] : g.map((x) => x / sum), grow, speed: this.pace, fly: Math.sin(f * PI) * .8, back }); }
  }
}
/* which plate each strip becomes: the first wheel in the middle, four more behind it at the sides */
Path.prototype.line1 = Array.from({ length: N }, (_, i) => { const n = (i * 37) % N; return n < NP ? [0, n] : [1 + Math.floor((n - NP) / NP) % 4, (n - NP) % NP === 0 ? 7 : (n - NP) % NP]; });
