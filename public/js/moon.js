/* The foot of the page is night: the moon stands large below the words, a few stars above it.
   Its ground (craters inside craters, thrown-out dust, dark seas) is worked out once on the graphics chip and kept as a map; after that a frame is cheap.
   The sun stands low, so every crater throws a real shadow; the pointer moves the sun, and the shadows move with it. The moon rises when the visitor arrives and turns very slowly.
   It is made of the same ice as the stone: the craters are cut into clear glass, light goes in on one side and comes out glowing on the other, and cracks run through it. */
import { T, View, touch, calm } from './gl.js';
import { stage } from './stage.js';
import D, { hexNum } from './live.js';

const val = (value) => ({ value }), QUAD = 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', STRIPS = 16;
const NOISE = `precision highp float;precision highp sampler2D;
  float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
  float vn(vec2 p,float w){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 j=mod(i+1.,w);i=mod(i,w);return mix(mix(hash(i),hash(vec2(j.x,i.y)),f.x),mix(hash(vec2(i.x,j.y)),hash(j),f.x),f.y);}`;

export class Moon extends View {
  constructor(canvas, host) {
    super(canvas, 30, 10); this.scene.environment = null; this.dpr = Math.min(devicePixelRatio || 1, touch ? 2 : 1.5); this.track(host); this.host = host; this.sun = new T.Vector2(); this.rise = calm ? 1 : 0; this.done = 0;
    const N = this.N = touch ? 1024 : 2048; this.map = new T.WebGLRenderTarget(N, N, { type: T.HalfFloatType, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, generateMipmaps: true, depthBuffer: false, anisotropy: 8 }); this.map.scissorTest = true;
    this.eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); const quad = (uniforms, fragmentShader, more) => { const s = new T.Scene(), m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms, vertexShader: QUAD, fragmentShader, depthTest: false, depthWrite: false, blending: T.NoBlending, ...more })); m.frustumCulled = false; s.add(m); return s; };
    /* the ground: x = height, y = brightness of the dust */
    this.ground = quad({}, `${NOISE}varying vec2 v;
      void main(){float h=0.,al=0.,w=4.,a=.5;for(int i=0;i<8;i++){float n=vn(v*w+float(i)*.0,w);h+=(n-.5)*a*.030;a*=.55;w*=2.;}
        float c=4.;for(int L=0;L<7;L++){float l=float(L);vec2 p=v*c,i=floor(p);
          for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=i+vec2(x,y),k=mod(g,c)+l*17.3;float has=hash(k+3.1);if(has>(L<2?.55:.72))continue;
            vec2 q=p-g-.2-.6*vec2(hash(k+7.7),hash(k+1.9));float r=mix(.09,.42,pow(hash(k+5.3),2.4)),an=atan(q.y,q.x),d=length(q)/r;if(d>2.6)continue;
            d*=1.+.05*sin(an*3.+has*40.)+.03*sin(an*7.+has*90.);float old=hash(k+9.1),deep=mix(.35,1.,old)*r/c;
            float bowl=d<1.?(d*d-1.)*.55+(r*c<14.&&L<3?.22*exp(-d*d*28.):0.):0.;bowl=max(bowl,-.42);float rim=.24*exp(-pow((d-1.)*(d<1.?5.:2.6),2.));
            h+=(bowl+rim)*deep*.62;float ray=smoothstep(2.6,1.,d)*(.55+.45*sin(an*13.+has*60.)*sin(an*5.+has*20.));al+=ray*step(.86,old)*.30*(L<4?1.:.5)-.05*step(d,.8)*(1.-old);}
          c*=2.;}
        gl_FragColor=vec4(h,al,0.,1.);}`);
    const u = this.u = { map: val(this.map.texture), box: val(new T.Vector2(1, 1)), ball: val(new T.Vector3(0, -1, 1)), sun: val(new T.Vector3(.7, .3, .4)), now: val(0), px: val(1), lamp: val(new T.Vector3(0, 0, 0)), tint: val(new T.Color(hexNum(D.look.ac)).convertLinearToSRGB()), shoot: val(new T.Vector4(0, 0, 0, 0)) };
    this.sky = quad(u, `${NOISE}varying vec2 v;uniform sampler2D map;uniform vec2 box;uniform vec3 ball,sun,lamp,tint;uniform float now,px;uniform vec4 shoot;
      const float TILE=1.25;
      /* split planes of the ice: xy = how a plane is tilted, z = distance to the next one */
      vec3 split(vec2 p){vec2 i=floor(p),f=p-i,id=vec2(0.);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),o=g+vec2(hash(i+g+3.),hash(i+g+41.))-f;float d=dot(o,o);if(d<a){b=a;a=d;id=i+g;}else b=min(b,d);}return vec3(hash(id+5.)-.5,hash(id+11.)-.5,sqrt(b)-sqrt(a));}
      void main(){vec2 p=v*box,q=(p-ball.xy)/ball.z;float r=length(q),edge=px/ball.z;vec3 c=vec3(0.);float al=0.;
        /* stars: few, small, some of them breathe */
        {float S=64.;vec2 g=floor(p/S),o=(vec2(hash(g+2.),hash(g+5.))*.8+.1)*S;float k=hash(g+11.),d=length(p-g*S-o),big=smoothstep(.93,1.,k);float a=step(.36,k)*exp(-pow(d/(.55+.75*big),2.)*1.6)*(.16+.70*big)*(.72+.28*sin(now*(.5+k)+k*50.));a+=big*.10*exp(-d*.42);a*=smoothstep(1.,1.12,r);c+=a;al+=a;}
        /* now and then one falls */
        if(shoot.w>0.){vec2 a=p-shoot.xy,d=normalize(vec2(-.86,-.5));float x=dot(a,-d),y=abs(dot(a,vec2(-d.y,d.x)));float s=step(0.,x)*exp(-x*.018)*exp(-y*y*1.2)*shoot.w*smoothstep(1.,1.03,r)*.8;c+=s;al+=s;}
        vec3 L=normalize(sun);
        /* the soft shine round the limb, on the side of the sun */
        {float g=max(r-1.,0.),s=.25+.75*smoothstep(-.4,.7,dot(normalize(q+1e-5),normalize(L.xy)));float a=(.17*exp(-g*26.)+.075*exp(-g*6.))*s*step(1.,r);c+=vec3(.90,.93,1.)*a;al+=a;}
        if(r<1.+edge){float in1=smoothstep(1.+edge,1.-edge,r);q*=min(1.,.9995/max(r,1e-4));vec3 n=vec3(q,sqrt(max(1.-dot(q,q),0.)));
          vec2 m=vec2(asin(clamp(n.x,-1.,1.)),atan(n.z,n.y)-now*.0035)/TILE;vec3 X=normalize(vec3(n.z+n.y,-n.x,-n.x)),U=normalize(vec3(1.-n.x*n.x,-n.x*n.y,-n.x*n.z)),V=cross(U,n);V*=-sign(dot(V,vec3(0.,-n.z,n.y)));V=normalize(vec3(0.,-n.z,n.y));
          vec2 dx=dFdx(m),dy=dFdy(m);const float e=1./1024.;
          vec4 t0=textureGrad(map,m,dx,dy);float hx=textureGrad(map,m+vec2(e,0.),dx,dy).x-textureGrad(map,m-vec2(e,0.),dx,dy).x,hy=textureGrad(map,m+vec2(0.,e),dx,dy).x-textureGrad(map,m-vec2(0.,e),dx,dy).x;
          vec3 N=normalize(n-(U*hx+V*hy)/(2.*e)*1.0);
          /* does a rim stand between this place and the sun? */
          vec2 way=vec2(dot(L,U),dot(L,V));float up=dot(L,n),wl=length(way),sh=1.;way/=max(wl,.01);float rise=max(up,.02)/max(wl,.05);
          for(int i=1;i<19;i++){float s=float(i*i)*.00022+.0008*float(i);float h=textureGrad(map,m+way*s,dx,dy).x-t0.x-s*rise;sh=min(sh,1.-smoothstep(-.0004-s*.03,.0018+s*.12,h));}
          /* clear ice: large split planes under the craters, thin frost where the seas were */
          vec2 wob=vec2(vn(m*9.,64.),vn(m*9.+20.,64.))*.35;vec3 f=split(m*7.+wob),f2=split(m*23.+wob*2.);vec3 I=normalize(N+(U*f.x+V*f.y)*.55+(U*f2.x+V*f2.y)*.16);
          float mu=max(dot(I,L),0.),day=smoothstep(-.10,.45,up),shade=mix(.35,1.,sh),sea=smoothstep(.42,.70,vn(m*2.3+3.7,64.)*.62+vn(m*5.1+1.3,64.)*.26+vn(m*13.+.7,64.)*.12);
          vec3 R=reflect(vec3(0.,0.,-1.),I);float fres=pow(1.-clamp(I.z,0.,1.),3.),a1=dot(R,normalize(vec3(L.xy*.9+vec2(0.,.35),.55))),a2=R.y*.8-R.x*.5;
          /* the body: dark where one looks deep into it, light where the light comes through */
          vec3 g=mix(vec3(.030,.042,.070),vec3(.145,.185,.245),day*(.25+.75*mu)*shade);
          float through=pow(max(dot(normalize(refract(vec3(0.,0.,-1.),I,.74)),-L),0.),2.5);g+=vec3(.42,.56,.78)*through*(.16+.34*(1.-sea))*(.35+.65*day);
          /* what its faces mirror: two long windows with crisp edges, and a dark floor */
          float w1=smoothstep(.60,.70,a1)*(1.-smoothstep(.86,.93,a1)),w2=smoothstep(.955,1.04,a1),floor1=smoothstep(-.10,-.28,a2);
          g=mix(g,vec3(.80,.88,.96),w1*.24*shade*(.35+.65*day));g+=vec3(.95,1.05,1.18)*w2*shade;g*=1.-.38*floor1;g=mix(g,tint*.9+vec3(.05,.08,.12),.20*floor1);
          /* rims of the craters are thin glass and shine; frost lies in the seas; cracks catch the light */
          float bend=clamp(length(N-n)*1.6,0.,1.);g+=vec3(.78,.88,1.)*bend*bend*mu*shade*1.15;g+=vec3(.70,.80,.92)*sea*(.04+.13*mu*shade)*day*(.75+.5*vn(m*150.,512.));
          float crack=(1.-smoothstep(.0,.030,f.z))*smoothstep(.35,.65,vn(m*6.+4.,64.))+.5*(1.-smoothstep(.0,.05,f2.z))*smoothstep(.55,.8,vn(m*11.+9.,64.));g+=vec3(.85,.93,1.)*crack*(.10+.50*day);
          g+=vec3(.86,.93,1.)*fres*(.14+1.05*day);g+=t0.y*.18*day;float dust=.9;
          /* the burning arrow shines on it */
          vec2 a=(p-lamp.xy)/max(box.x,700.);g+=mix(tint,vec3(.75,.84,1.),.35)*lamp.z*exp(-dot(a,a)*16.)*(.10+.30*max(dot(N,normalize(vec3(-a,.35))),0.))*dust;
          g=1.-exp(-g*1.45);c=mix(c,g,in1);al=mix(al,1.,in1);}
        gl_FragColor=vec4(min(c,1.),min(al,1.));}`, { premultipliedAlpha: true });
    this.fit();
  }
  resize() { this.u.box.value.set(this.w, this.h); this.u.px.value = this.w / this.canvas.width; }
  draw(R) {
    if (this.done < STRIPS) { const N = this.N, was = R.autoClear, many = this.quick ? STRIPS : 1; R.autoClear = false; for (let i = 0; i < many && this.done < STRIPS; i++, this.done++) { this.map.scissor.set(0, N / STRIPS * this.done, N, N / STRIPS); R.setRenderTarget(this.map); R.render(this.ground, this.eye); } R.setRenderTarget(null); R.autoClear = was; }
    if (this.done >= STRIPS) R.render(this.sky, this.eye);
  }
  update(dt, t) {
    const u = this.u, r = this.canvas.getBoundingClientRect(), W = this.w, k = 1 - Math.exp(-dt * 2.2), low = parseFloat(getComputedStyle(this.canvas).getPropertyValue('--moon')) || 300;
    if (this.done < STRIPS) return;
    /* a machine that cannot keep up draws it a little coarser */
    this.late = (this.late || 0) * .97 + dt * .03; if (!this.force && this.late > .03 && this.dpr > .8) { this.dpr *= .82; this.late = .01; this.fit(); }
    /* it comes up while the foot of the page comes into the window */
    const in1 = Math.min(1, Math.max(0, (innerHeight - r.bottom + r.height * .55) / (r.height * .55))); this.rise += ((calm ? 1 : in1) - this.rise) * (calm ? 1 : k); const e = this.rise, R = Math.max(W * .95, low * 1.35);
    u.ball.value.set(W * .5, low * (.35 + .65 * e) - R, R); u.now.value = calm ? 0 : t % 36000;
    this.sun.x += ((this.over && !touch ? this.px : calm ? .35 : .35 + .25 * Math.sin(t * .09)) - this.sun.x) * k; this.sun.y += ((this.over && !touch ? this.py : 0) - this.sun.y) * k;
    u.sun.value.set(.15 + this.sun.x * .95, .40 + .10 * this.sun.y, .20 + .10 * this.sun.y);
    const l = stage.lamp; if (l) u.lamp.value.set(l.x - r.left, r.bottom - l.y, l.k); else u.lamp.value.z = 0;
    /* a falling star about every eleven seconds */
    if (!calm) { const T1 = 11, i = Math.floor(t / T1), s = (t % T1) / 1.1, h = (n) => { const v = Math.sin(i * 91.7 + n * 47.3) * 43758.5; return v - Math.floor(v); }; if (s < 1) u.shoot.value.set(W * (.35 + .6 * h(1)) - 380 * s, this.h * (.80 + .18 * h(2)) - 221 * s, 0, Math.sin(s * Math.PI)); else u.shoot.value.w = 0; }
  }
  dispose() { this.map.dispose(); [this.ground, this.sky].forEach((s) => s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); })); super.dispose(); }
}
