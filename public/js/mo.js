/* Mo, the small robot face in the corner that answers visitors (29 Dec, the user). Ready answers only, no AI. What it knows comes from the content of the site.
   The face is a 22 x 14 pixel screen on a canvas, the frame is CSS (mo.css). It notices the pointer, likes to be stroked, asks for attention when ignored and falls asleep.
   The cross turns it into the button "Ask Mo". It hides in the section with the name on the walls. Its sounds go through the site's own switch (js/sound.js, chirp). */
import { sound } from './sound.js';
import D from './live.js';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,body=document.body;
/* ---------- the faces ---------- */
const box=(x,y,w,h,cut)=>{const a=[];for(let i=0;i<w;i++)for(let j=0;j<h;j++)if(!(cut&&(i===0||i===w-1)&&(j===0||j===h-1)))a.push([x+i,y+j]);return a};
const art=(x,y,...l)=>l.flatMap((t,j)=>[...t].flatMap((c,i)=>c==='#'?[[x+i,y+j]]:c==='o'?[[x+i,y+j,1]]:[]));
const smile=art(4,12,'#......#','.#....#.','..####..'),grin=art(4,11,'########','########','.######.','..####..'),wave=art(4,13,'.##..##.','#..##..#'),up=['.##.','#..#'],
arc=['.####.','##..##','#....#'],heart=['.#.#.','#####','#####','.###.','..#..'],ex=['#...#','.#.#.','..#..','.#.#.','#...#'],gt=['##...','..##.','....#','..##.','##...'],lt=['...##','.##..','#....','.##..','...##'];
const face=(m,t,gx,gy,shut)=>{const b=t%6<3?1:0,mv=a=>a.map(([x,y,c])=>[x+gx,y+gy,c]),eyes=(x,y,w,h)=>[...box(x,y,w,h,1),...box(15-x-w+1,y,w,h,1)];switch(m){
 case'sleep':return[...box(2,8,4,1),...box(10,8,4,1),...box(7,13,2,1),...(t%16>5?art(12,1,'oooo','..o.','.o..','oooo'):[])];
 case'yawn':return[...box(2,6,4,1),...box(10,6,4,1),...box(5,10,6,t%14>10?3:6,1)];
 case'happy':return[...art(1,5,...arc),...art(9,5,...arc),...(t%4<2?grin:smile)];
 case'pet':return[...art(1,5+b,...arc),...art(9,5+b,...arc),...art(1,10+b,'oo..........oo'),...grin.map(([x,y])=>[x,y+b])];
 case'love':return[...art(1,4+b,...heart),...art(10,4+b,...heart),...smile];
 case'poke':return[...art(2,5,...gt),...art(9,5,...lt),...wave];
 case'dizzy':return[...art(1+b,5,...ex),...art(9+b,5,...ex),...wave.map(([x,y])=>[x+b,y])];
 case'cry':return[...art(1,4,'.####.','######','######'),...art(9,4,'.####.','######','######'),...box(7,11,2,1),...box(3,7,2,11).concat(box(11,7,2,11)).filter(([x,y])=>(y-t+1120)%5).map(([x,y])=>[x,y,1])];
 case'cool':return[...box(1,4,6,5,1).concat(box(9,4,6,5,1)).filter(([x,y])=>!(t%20<6&&(x%8)+y===5+t%20)),[7,5],[8,5],...art(5,12,'######','.####.'),...art(13,0,...(b?['.o.','ooo','.o.']:['...','.o.','...']))];
 case'confused':return[...art(1,4,'.###.','#####','#####','.###.'),...art(7,6+b,'.###.','#####','#####','.###.'),[6,13],[7,12],[8,12],...art(13,0,'ooo','..o','.o.','...','.o.')];
 case'yummy':return[...art(1,5,'..##..','.#..#.','#....#'),...art(9,5,'..##..','.#..#.','#....#'),...art(3,11,'#........#','.########.'),...box(8+b*2,13,2,2).map(([x,y])=>[x,y,1])];
 case'sigh':return[...art(1,6,'#....#','.####.'),...art(9,6,'#....#','.####.'),...box(7,11,2,1),...box(9+t%6,13,2+(t%6>2),2)];
 case'call':return[...eyes(2,3,4,7),...box(6,13-b,4,2+b*2,1)];
 case'knock':return[...eyes(1,3,6,8),...box(6,14,4,1)];
 case'ball':{const u=t%28,x=u<14?u:28-u,h=[0,2,3,4,3,2,0][t%7],k=Math.round((x-7)/4);return[...eyes(3,4,3,4).map(([x,y])=>[x+k,y+(h<2?1:0)]),...art(6+k,10,'#..#','.##.'),[x,17-h,1],[x+1,17-h,1],[x,16-h,1],[x+1,16-h,1]]}
 case'sulk':{const k=t%22>16?2:-1;return[...box(3+k,6,4,3),...box(10+k,6,4,3),...art(6+k,13,'.####','#....')]}
 case'think':return[...eyes(3,2,4,4),...[3,7,11].flatMap((x,i)=>(t>>1)%4>i?box(x,12,2,2):[])];
 case'bye':return mv([...art(2,6,'...#','.###','####','####'),...art(10,6,'#...','###.','####','####'),...art(5,13,'.####.','#....#')])}
 if(shut)return mv([...box(2,7,4,1),...box(10,7,4,1),...smile]);
 if(m==='listen')return mv([...eyes(1,3,6,7),...box(7,13,2,2)]);
 if(m==='notice')return mv([...eyes(2,2,4,8),...box(6,12,4,4,1)]);
 if(m==='curious')return mv([...box(1,2,5,8,1),...box(10,5,4,4,1),...art(6,13,'#..#','.##.')]);
 return mv([...eyes(2,4,4,6),...smile])};
/* faces are drawn on 16 x 18 and laid out on the wide 22 x 14 screen: eyes further apart, less height */
const wide=(m,a)=>{const top={think:2,ball:4}[m]??3,eye=m==='ball'?0:m==='yawn'?9:11,mid=m==='confused'?6:8,out=a.map(([x,y,c])=>{
 if(c&&x>12&&y<6&&/cool|confused|sleep/.test(m)||m==='sleep'&&c&&y<6)return[x+5,y,c];
 const split=y<eye||m==='cry'&&c;return[split?(x<mid?x+2:x+4):x+3,y-top,c]});
 return(m==='cool'?[...out,[10,2],[11,2]]:out).filter(([x,y])=>x>=0&&x<22&&y>=0&&y<14)};
/* how the head is held in each mood, s in seconds: turn, x %, y %, size, extra tilt */
const TAU=6.2832,sn=(s,p)=>Math.sin(s*TAU/p);
const pose=(m,s)=>{switch(m){
 case'notice':return[0,0,-3,1.04];case'curious':return[-3.5,0,-1,1.03];case'listen':return[4,0,0,1];case'think':return[-4,0,0,1];
 case'pet':return[sn(s,1.1)*3.5,0,0,1.03];case'love':return[sn(s,1.6)*3.5,0,0,1.03];case'happy':case'yummy':return[0,0,-2+sn(s,.8)*2,1.01];
 case'poke':return[0,0,1,.97];case'dizzy':return[sn(s,1.1)*7,sn(s+.27,1.1)*2.5,0,1];case'call':return[sn(s,1.1)*7,0,-5+sn(s,.55)*4,1.02];
 case'knock':return[0,0,0,1.05+Math.max(0,sn(s,.45))*.09];case'cry':return[sn(s,.5),sn(s,.5),2,.98];case'cool':return[-5,0,-1,1.03];case'confused':return[7,0,0,1];
 case'sigh':return[0,0,4,.97];case'sulk':return[-2,0,1,.98,s%2.9>2.1?-10:-38];case'bye':return[2,0,2,.99];case'ball':return[2,0,0,1];
 case'sleep':return[5,0,3+sn(s,3.6)*1.4,.98]}return[0,sn(s,5)*.3,sn(s,3.8)*.7,1]};
const N=22*14;let tick=0,shut=false;
/* every value glides to its target, nothing jumps */
const frame=(e,dt,s)=>{const m=e.dataset.m,k=calm?()=>1:v=>1-Math.exp(-dt*v),c=e.c||(e.c=e.querySelector('canvas')),hd=e.h||(e.h=e.querySelector('.mo-hd')),inn=e.i||(e.i=e.querySelector('.mo-in'));
 if(!e.p){e.p=[0,0,0,1,0];e.l=[0,0,0,0];e.a=new Float32Array(N*2);e.sq=0;e.sv=0}
 const q=pose(m,calm?0:s);for(let i=0;i<5;i++)e.p[i]+=((q[i]||0)-e.p[i])*k(9);
 const mv=/idle|listen|notice|curious|bye/.test(m)?1:0,T=[e.tx||0,e.ty||0,(e.tx||0)*mv,(e.ty||0)*mv];for(let i=0;i<4;i++)e.l[i]+=(T[i]-e.l[i])*k(i<2?5:8);
 e.sv+=(-e.sq*260-e.sv*20)*dt;e.sq+=e.sv*dt;
 const[r,x,y,z,ry]=e.p;hd.style.transform=`rotateX(${(-e.l[1]*13).toFixed(2)}deg) rotateY(${(e.l[0]*18+ry).toFixed(2)}deg)`;inn.style.transform=`translate(${x.toFixed(2)}%,${y.toFixed(2)}%) rotate(${r.toFixed(2)}deg) scale(${(z*(1+e.sq)).toFixed(4)})`;
 const t=calm?3:tick,key=m+t%112+shut;if(e.key!==key){e.key=key;const w=new Uint8Array(N*2);for(const[a,b,o]of wide(m,face(m,t,0,0,shut)))w[(b*22+a)*2+(o?1:0)]=1;e.w=w}
 let ch=Math.abs(e.l[2]-(e.dx??9))+Math.abs(e.l[3]-(e.dy??9))>.004;const f=k(17);for(let i=0;i<N*2;i++){const d=e.w[i]-e.a[i];if(d){if(Math.abs(d)<.01)e.a[i]=e.w[i];else e.a[i]+=d*f;ch=true}}if(!ch)return;
 e.dx=e.l[2];e.dy=e.l[3];const g=c.getContext('2d'),sm=c.clientWidth<90,ox=e.dx*32,oy=e.dy*24;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,440,280);g.translate(ox,oy);
 for(let i=0;i<N*2;i++){const a=e.a[i];if(a<.02)continue;const x=(i>>1)%22,y=(i>>1)/22|0;g.globalAlpha=a;g.fillStyle=i&1?'#5b7dff':'#fff';if(sm)g.fillRect(x*20,y*20,20.5,20.5);else{g.beginPath();g.roundRect(x*20+1,y*20+1,18,18,4);g.fill()}}g.globalAlpha=1};
/* sounds: from Hz, to Hz, start, length, loudness */
const V={notice:[[520,980,0,.12],[980,1240,.13,.1]],curious:[[560,500,0,.09,.8],[520,860,.11,.16,.8]],pet:[[620,760,0,.1,.7],[760,920,.12,.1,.7],[920,1180,.24,.18,.7],[92,86,0,.5,1.2]],love:[[660,670,0,.1],[830,840,.1,.1],[990,1000,.2,.1],[1320,1340,.3,.26]],poke:[[1150,420,0,.13]],dizzy:[[900,600,0,.16],[640,820,.16,.16],[780,480,.32,.18],[520,300,.5,.3]],bye:[[700,560,0,.16,.7],[540,400,.18,.24,.7]],call:[[660,680,0,.1,.7],[880,900,.13,.16,.7],[660,680,.62,.1,.7],[880,900,.75,.16,.7]],knock:[[190,80,0,.08,3],[190,80,.17,.09,3],[190,80,.9,.08,3],[190,80,1.07,.09,3]],ball:[[420,640,0,.08,.6],[420,640,.9,.08,.5],[420,640,1.8,.08,.4]],sulk:[[360,230,0,.3,.9]],cry:[[820,560,0,.3,.6],[760,500,.36,.32,.6],[700,420,.76,.45,.6]],sigh:[[480,210,0,.7,.6]],sleep:[[330,220,0,.6,.5]],think:[[740,750,0,.05,.5],[830,840,.2,.05,.5],[940,950,.4,.05,.5]],cool:[[523,526,0,.09],[659,662,.09,.09],[784,1040,.18,.22]],confused:[[500,430,0,.14],[430,820,.18,.24]],yummy:[[600,900,0,.08],[600,900,.12,.08],[700,1100,.24,.16]],listen:[[900,1050,0,.06,.4]]};
/* being ignored: seconds, mood, how long, what it says */
const want=[[6,'call',2600,'Psst. Over here.'],[14,'knock',2600,'Knock knock. Need help?'],[23,'ball',7400,"Want to see Mohit's best work?"],[34,'sulk',8600,"Fine. I'll wait."],[46,'cry',5200,'Please?'],[56,'sigh',2600,''],[62,'sleep',0,'']];
const HEAD='<span class="mo-f" data-m="idle"><span class="mo-hd"><span class="mo-in"><canvas width="440" height="280"></canvas></span></span></span>',CROSS='<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8"/></svg>';
const root=document.createElement('aside');root.id='mo';root.setAttribute('aria-label','Mo, the assistant');
root.innerHTML=`<section id="mo-chat" role="dialog" aria-label="Chat with Mo" inert><header>${HEAD}<div><b>Mo</b><span class="mo-st">Mohit's assistant</span></div><button type="button" class="mo-re">Start over</button><button type="button" class="mo-end" aria-label="Close the chat">${CROSS}</button></header><div class="mo-log" aria-live="polite"></div><div class="mo-ch"></div><form><input autocomplete="off" placeholder="Ask about work, price, time" aria-label="Your question"><button aria-label="Send"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 16V4M5 9l5-5 5 5"/></svg></button></form></section><div class="mo-w"><button type="button" class="mo-bb" tabindex="-1"></button><button type="button" class="mo-go" aria-label="Ask Mo" aria-expanded="false" aria-controls="mo-chat">${HEAD}</button><button type="button" class="mo-x" aria-label="Hide Mo">${CROSS}</button><button type="button" class="mo-pill">Ask Mo</button></div>`;
body.append(root);
const $=(q)=>root.querySelector(q),faceEl=$('.mo-go .mo-f'),mini=$('header .mo-f'),chat=$('#mo-chat'),w=$('.mo-w'),go=$('.mo-go'),bb=$('.mo-bb'),log=$('.mo-log'),ch=$('.mo-ch'),q=$('input'),st=$('.mo-st');
const keep={get:()=>{try{return sessionStorage.getItem('mo')==='off'}catch{return false}},set:(v)=>{try{sessionStorage.setItem('mo',v?'off':'on')}catch{}}};
let open=false,closed=keep.get(),cur='idle',rx=null,rt,over=false,near=false,seen=false,moved=false,px=0,py=0,glance=null,attn=Date.now(),last=attn,stage=0,offer=0,bt,lastS=0,step=null,run=0,job={};
w.classList.toggle('off',closed);
const away=()=>document.hidden||!body.classList.contains('go')||['inroom','nohf','lock','mn'].some((c)=>body.classList.contains(c));
/* ---------- moods ---------- */
const play=(m)=>{const n=Date.now();if(closed||n-lastS<90)return;lastS=n;if(m==='happy')sound.chirp([...Array(6)].map((_,i)=>{const f=480+Math.random()*520;return[f,f*(.8+Math.random()*.5),i*.1,.08,.6]}));else if(V[m])sound.chirp(V[m])};
const show=()=>{faceEl.dataset.m=mini.dataset.m=rx||cur};
const react=(m,ms,then)=>{clearTimeout(rt);if(rx!==m)play(m);rx=m;show();if(ms)rt=setTimeout(()=>{rx=then||null;show()},ms)};
const lines={hover:['Hi there.','Yes?','That tickles a bit.'],pet:["That's nice.",'Again, please.'],dizzy:["Stop, I'm dizzy."],bye:['Leaving already?','Come back soon.'],love:['Best visitor today.'],back:["You're back!"]};
const tell=(t,ms=2600,f)=>{if(closed||open||!f&&Date.now()<offer)return;offer=f?Date.now()+ms:0;clearTimeout(bt);bb.textContent=t;bb.classList.add('on');bt=setTimeout(()=>bb.classList.remove('on'),ms)},hush=()=>{clearTimeout(bt);offer=0;bb.classList.remove('on')},one=(k)=>tell(lines[k][Math.random()*lines[k].length|0]);
const care=()=>{const was=stage;attn=Date.now();stage=0;if(!was)return;clearTimeout(rt);rx=null;if(cur==='sleep')cur='idle';if(!over)react(was>3?'love':'notice',was>3?1500:700);one('back')};
const set=(m)=>{if(m!==cur)play(m);cur=m;last=Date.now();if(m!=='idle'&&m!=='sleep'){attn=last;stage=0;if(!over){clearTimeout(rt);rx=null}}show()};
const look=()=>{moved=false;for(const e of[faceEl,mini]){const r=e.getBoundingClientRect(),g=glance,x=g?g[0]*300:px-r.x-r.width/2,y=g?g[1]*300:py-r.y-r.height/2,d=Math.hypot(x,y)||1,k=seen||g?Math.min(1,d/170):0;e.tx=x/d*k;e.ty=y/d*k;
 if(e===faceEl&&seen&&!g&&!open&&!closed){const n=d<r.width*1.25;if(n&&!near&&!over&&(cur==='idle'||cur==='sleep')){if(stage)care();else react('notice',650)}if(n)attn=Date.now();near=n}}};
addEventListener('pointermove',(e)=>{if(e.pointerType==='touch')return;px=e.clientX;py=e.clientY;seen=moved=true;glance=null;last=Date.now()},{passive:true});
{let dir=0,lx=0,turn=[],hits=[],loved=false;
 go.addEventListener('pointerenter',(e)=>{if(e.pointerType==='touch')return;over=true;loved=false;turn=[];if(stage)care();else one('hover');attn=Date.now();if(rx!=='dizzy')react('curious')});
 go.addEventListener('pointermove',(v)=>{if(!over)return;const d=v.clientX-lx;if(Math.abs(d)<3)return;lx=v.clientX;const s=Math.sign(d),n=Date.now();if(s!==dir){dir=s;turn=turn.filter((t)=>n-t<1300);turn.push(n)}if(turn.length>=3&&rx!=='dizzy'){if(!loved)one('pet');loved=true;react('pet',900,'curious')}});
 go.addEventListener('pointerdown',()=>{const n=Date.now();hits=hits.filter((t)=>n-t<2600);hits.push(n);faceEl.sv=(faceEl.sv||0)-2.6;attn=n;if(hits.length>3){hits=[];one('dizzy');react('dizzy',2200,over?'curious':null)}else react('poke',600,over?'curious':null)});
 go.addEventListener('pointerleave',()=>{if(!over)return;over=false;attn=Date.now();one(loved?'love':'bye');react(loved?'love':'bye',loved?1500:1100)})}
/* ---------- one loop, only while Mo can be seen ---------- */
let pt=0;const loop=(n)=>{requestAnimationFrame(loop);if(document.hidden||closed&&!open&&!leaving||body.classList.contains('inroom')&&!open){pt=n;return}const dt=Math.min(.05,(n-pt)/1000);pt=n;if(moved)look();frame(faceEl,dt,n/1000);if(open)frame(mini,dt,n/1000)};let leaving=false;requestAnimationFrame(loop);
if(!calm){setInterval(()=>{if(!document.hidden)tick++},130);
 const blink=()=>{shut=true;setTimeout(()=>shut=false,150);setTimeout(blink,2200+Math.random()*3200)};setTimeout(blink,2600);
 setInterval(()=>{if(away()||closed||open){attn=Date.now();return}const n=Date.now();if(over||cur!=='idle'&&cur!=='sleep'){attn=n;return}const a=want[stage];if(a&&n-attn>a[0]*1000){stage++;if(a[1]==='sleep')set('sleep');else react(a[1],a[2]);if(a[3])tell(a[3],Math.max(3400,a[2]-600),1)}},500);
 setInterval(()=>{if(cur==='idle'&&!rx&&Date.now()-last>4000&&Math.random()<.6){glance=[[-1,-.2],[1,-.3],[.2,-1],[0,.05],[-.6,.8]][Math.random()*5|0];look()}},2600)}
/* ---------- open, close, hide ---------- */
const toggle=(v)=>{if(v===open)return;open=v;root.classList.toggle('open',v);chat.inert=!v;go.setAttribute('aria-expanded',v);hush();stage=0;attn=Date.now();if(v){if(cur==='sleep')cur='idle';if(!log.childElementCount)start(true);show();if(matchMedia('(hover:hover)').matches)q.focus({preventScroll:true})}else{set('idle');if(root.contains(document.activeElement))(closed?$('.mo-pill'):go).focus({preventScroll:true})}};
const hide=(v)=>{if(v){toggle(false);react('bye',700);hush();leaving=true;setTimeout(()=>{leaving=false},900)}closed=v;keep.set(v);setTimeout(()=>w.classList.toggle('off',closed),v?260:0);if(!v){over=false;react('notice',900);attn=Date.now();stage=0;tell("I'm back.",2000)}};
go.onclick=()=>toggle(!open);$('.mo-end').onclick=()=>toggle(false);$('.mo-x').onclick=()=>hide(true);$('.mo-pill').onclick=()=>{hide(false);toggle(true)};
bb.onclick=()=>{const work=/best work/.test(bb.textContent);care();toggle(true);if(work)say('See work')};
root.addEventListener('keydown',(e)=>{if(e.key==='Escape'&&open){e.stopPropagation();toggle(false)}});for(const n of['wheel','touchmove'])chat.addEventListener(n,(e)=>e.stopPropagation(),{passive:true});
/* ---------- the chat ---------- */
/* What visitors type is only ever set as text (textContent), never as HTML. */
const wait=(t)=>new Promise((r)=>setTimeout(r,t)),down=()=>{log.scrollTop=1e6},add=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;log.append(e);down();return e};
const LOG='/api/mo'; /* where the conversation is sent to be kept (api/mo.js) */
/* Mo remembers a visitor in this browser: name, email and the last 40 lines. "Forget me" in the chat clears it. */
const store={get:(k)=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}},drop:()=>{try{['mo-id','mo-n','mo-e','mo-h','mo-t'].forEach((k)=>localStorage.removeItem(k))}catch{}}};
const fresh=()=>(crypto.randomUUID?.()||String(Math.random()).slice(2)+Date.now()).replace(/[^\w-]/g,'').slice(0,40),me={sid:store.get('mo-id')||fresh(),name:store.get('mo-n')||'',email:store.get('mo-e')||''};store.set('mo-id',me.sid);
let outbox=[],talked=false,sendT=0;
let past=(()=>{try{const l=JSON.parse(store.get('mo-h')||'[]');return Array.isArray(l)?l.filter((m)=>m&&typeof m.t==='string').slice(-40):[]}catch{return[]}})();
const note=(w,t,miss)=>{t=String(t);if(!(w==='mo'&&!talked&&!past.length)){past=[...past,{w,t:t.slice(0,600)}].slice(-40);store.set('mo-h',JSON.stringify(past));store.set('mo-t',Date.now())}if(!LOG){if(w==='you')talked=true;return}outbox.push({w,t:t.slice(0,600),at:Date.now(),...(miss?{miss:1}:{})});if(w==='you')talked=true;clearTimeout(sendT);if(talked)sendT=setTimeout(flush,2500)};
async function flush(){clearTimeout(sendT);if(!LOG||!talked||!outbox.length)return!outbox.length&&talked;const msgs=outbox.splice(0,20);try{const r=await fetch(LOG,{method:'POST',headers:{'Content-Type':'application/json'},keepalive:true,signal:AbortSignal.timeout(6000),body:JSON.stringify({sid:me.sid,msgs,name:me.name,email:me.email,tz:Intl.DateTimeFormat().resolvedOptions().timeZone||'',lang:navigator.language||'',page:location.pathname,ref:document.referrer.slice(0,200),screen:innerWidth+' x '+innerHeight})});if(!r.ok)throw 0;return true}catch{if(outbox.length<60)outbox.unshift(...msgs);return false}}
addEventListener('pagehide',()=>{flush()});
/* ---------- what Mo knows, all of it from the site's own content ---------- */
const PR=[['Logo and brand','$250',/logo|brand|identity/],['Website design','$800',/web ?site|landing|web page|figma/],['Immersive 3D website','$2,000',/3d|immersive|webgl|three/],['WordPress template','$450',/wordpress|elementor|template|theme/],['Mobile app UI','$1,000',/\bapps?\b|mobile|ios|android/]];
const mail=D.links.email,L=D.links,site=(n)=>L.social.find((s)=>s.name.toLowerCase()===n),out=(t,h)=>({t,h}),BOOK=out('Book a call',D.site.together?.calendly||'https://cal.com/mohitpanchal'),FORM={t:'Write to Mohit',f:()=>{toggle(false);document.querySelector('#talk').click()}},WRITE=out('Write an email','mailto:'+mail),COPY={t:'Copy the address',f:async()=>{let ok=true;try{await navigator.clipboard.writeText(mail)}catch{ok=false}bot(ok?'Copied. Paste it wherever you like.':`Copying did not work here. The address is ${mail}`)}};
const M=['See work','Services and price','Is Mohit available?','Start a project'];
const caseOf=(p)=>p.case&&D.cases[p.case]?p.case:Object.keys(D.cases).find((k)=>D.cases[k].title===p.title&&p.group==='case-studies'),byImg=(re,n=3)=>D.projects.filter((p)=>re.test(`${p.title} ${p.category} ${p.group} ${p.id}`.toLowerCase())).slice(0,n);
const card=(p)=>{const c=caseOf(p),e=add('a','mo-c'),im=document.createElement('img'),d=document.createElement('div'),b=document.createElement('b'),s=document.createElement('span');e.href='#'+(c||'work');im.src=/^\//.test(p.img)?p.img:new URL(`../img/s/${p.img}`,import.meta.url);im.alt='';im.width=92;im.height=62;b.textContent=p.title;s.textContent=p.category+(c?', case study':'');d.append(b,s);e.append(im,d);e.addEventListener('click',()=>{note('you','Opened '+p.title);if(innerWidth<821)toggle(false)})};
const prices=(l=PR)=>{const dl=add('dl');for(const[a,b]of l){const r=document.createElement('div'),t=document.createElement('dt'),v=document.createElement('dd');t.textContent=a;v.textContent=b;r.append(t,v);dl.append(r)}down()};
const there=()=>new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'}),now=D.roles.find((r)=>/present/i.test(r.period)),list=(a)=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);
const allTools=D.tools.flatMap((t)=>t.tools),esc=(s)=>s.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
/* [name, what the question looks like, the answer]. An answer is {t: words, cards, table, chips, m: mood, ask: what "yes" means} */
const KNOW=[
['email',/e-?mails?\b|\bmail\b|mail ?id|gmail|\binbox\b/,()=>({t:`Mohit's email is ${mail}`,chips:[WRITE,COPY,BOOK]})],
['phone',/phone|whats ?app|mobile (no|number)|\bnumber\b|\bcall him\b|contact no|\bsms\b|telegram|skype/,()=>({t:`There is no phone number on this site. Email works best: ${mail}. Or book a call, the calendar shows your own time zone.`,chips:[BOOK,WRITE]})],
['resume',/resume|résumé|\bcv\b|bio ?data/,()=>({t:'Here is his resume, as a PDF.',chips:[out('Open the resume',L.resume.startsWith('/')?new URL('..'+L.resume,import.meta.url).href:L.resume),out('LinkedIn',site('linkedin')?.href||'#about')]})],
['social',/linked ?in|dribb?ble|insta(gram)?\b|git ?hub|social|contra\b|behance|twitter|\blinks?\b|profiles?\b/,(q)=>{const all=[...L.social,...(L.contra?[{name:'Contra',href:L.contra}]:[])],s=all.filter((x)=>q.replace(/\s/g,'').includes(x.name.toLowerCase()));return{t:s.length?`Here is his ${s[0].name}.`:`You can find him on ${list(all.map((x)=>x.name))}.`,chips:(s.length?s:all).map((x)=>out(x.name,x.href))}}],
['book',/\b(his|the) book\b|\bbook\b.*(writ|read|about|name)|identity code|writing a book|\bauthor\b|kitaab/,()=>({t:`He is writing a book, ${D.book.title}. ${D.book.text}`,chips:[{t:'About Mohit',f:()=>go2('about')}]})],
['call',/book|calendar|\bcall\b|meeting|\bmeet\b|zoom|schedule|appointment|\btalk\b|baat kar/,()=>({t:'Pick a time that suits you. The calendar shows your own time zone.',chips:[BOOK,FORM]})],
['contact',/contact|reach|get in touch|sampark|write to/,()=>({t:`Write to ${mail}, use the form at the bottom of the page, or book a call.`,chips:[FORM,WRITE,BOOK]})],
['price',/price|pricing|\bcosts?\b|\brates?\b|charge|\bfees?\b|budget|how much|kitn[aei]|paisa|paise|\bquote\b|expensive|cheap|\bmehn?ga/,(q)=>{const l=PR.filter((p)=>p[2].test(q));return{t:l.length===1?`${l[0][0]} starts at ${l[0][1]}. The final price depends on the scope.`:'Starting prices, in US dollars. The final one depends on the scope.',table:l.length===1?null:l.length?l:PR,chips:['Start a project','How long does it take?','See work'],m:'yummy'}}],
['discount',/discount|negotiat|less price|kam (kar|ho)|too much/,()=>({t:'A smaller scope makes a smaller price. Tell Mohit your budget and he can say what fits.',chips:['Start a project',BOOK]})],
['time',/how long|how (many|much) (days|weeks|time)|timeline|deadline|deliver|turnaround|kitne din|kab tak|\bfast\b|urgent/,()=>{const l=Object.values(D.cases).map((c)=>[c.title,c.meta?.find((m)=>m.label==='Timeline')?.value]).filter((x)=>x[1]);return{t:`It depends on the scope. Two examples: ${list(l.map(([a,b])=>`${a} took ${b.toLowerCase()}`))}. A logo is much smaller than that.`,chips:['Start a project',BOOK]}}],
['terms',/revision|refund|contract|\bnda\b|agreement|payment|paypal|upi|invoice|advance|\bpay\b|instal/,()=>({t:'Payment, revisions and contracts are agreed with Mohit directly, before the work starts. Ask him by email or on a call.',chips:[WRITE,BOOK]})],
['start',/how (do|can|to) (we |i )?(start|begin)|process|next step|how does it work|kaise (shuru|start|kaam)/,()=>({t:'You tell Mohit about the project, by message or on a call. Then you agree on scope, price and dates, and he starts. I can take down the first details now.',chips:['Start a project',BOOK],ask:'Start a project'})],
['time zone',/time ?zone|what time|office hours|working hours|kya time|\bist\b/,()=>({t:`Mohit is on India time, UTC+5:30. It is ${there()} there now.`,chips:[BOOK]})],
['place',/where (is|are|does|do)|based|location|which (country|city)|india|kaha(n)? (se|rehta|hai)|remote|outside|abroad|international|overseas/,()=>({t:`Mohit is based in India and works remotely with teams worldwide. It is ${there()} there now.`,chips:[BOOK,'Is Mohit available?']})],
['job',/full.?time|\bjob\b|vacancy|salary|\bemploy|recruit|position|\brole for\b|freelanc|part.?time|contract role/,()=>({t:'Yes, he is open to remote product design roles, and to freelance projects.',chips:[out('Open the resume',new URL('..'+(L.resume.startsWith('/')?L.resume:'/'),import.meta.url).href),BOOK,WRITE]})],
['free',/availab|\bfree\b|\bbusy\b|hire|take (on )?(new )?(work|projects|clients)|when can|khali/,()=>({t:'Yes. Mohit is available for remote work worldwide.',chips:['Start a project',BOOK,'See work'],m:'happy'})],
['made',/(who|how).*(made|built|build|designed|created) (this|the|your) ?(web)?site|this (web)?site|built with|three\.?js/,()=>({t:'Mohit designed and built this website himself, the 3D parts and me included.',chips:['Immersive 3D website price','See work'],m:'cool'})],
['mo',/who (are|r) (you|u)|your name|are you (an? )?(bot|robot|human|real|ai|person|chat ?gpt|claude|gemini)|\b(chat ?gpt|openai)\b.*you|tum kaun|kaun ho|what can you do|help me|^help$/,()=>({t:"I'm Mo, the small robot of this website. I am not a person and not a big AI. I know Mohit's work, prices and how to reach him, and I pass on what I don't know.",chips:M,m:'cool'})],
['reviews',/review|testimonial|recommend|feedback|what do (people|clients)|\btrust\b|references?\b|reliable|good designer|kaisa (hai|kaam)/,()=>{const s=D.quotes.filter((x)=>x.quote.length<170),x=(s.length?s:D.quotes)[Math.random()*(s.length||D.quotes.length)|0];return{t:`${x.name}, ${x.company||x.role}, says:\n\n“${x.quote.replace(/[“”]/g,'')}”`,chips:['Another review','See work','Start a project'],m:'love'}}],
['clients',/clients?\b|compan(y|ies)|worked (with|for|at)|brands? (has|have|did)|awesome motive|ideabox|webyot|wpbeginner/,(q)=>{const r=D.roles.find((x)=>q.includes(x.company.toLowerCase()));return{t:r?`${r.role} at ${r.company}, ${r.period}.`:`He has designed for ${D.hero.facts.find((f)=>f.wide)?.value||'many product teams'}.`,chips:['How much experience?','See work','Reviews']}}],
['years',/experience|work(ed)? before|previous(ly)?|used to work|last (job|company)|how many years|\byears\b|career|background|anubhav|kitne saal/,()=>({t:`Over 10 years. He is an ${now?.role||'independent designer'} since ${(now?.period||'').split(/\s[–-]/)[0]||'2023'}. Before that: ${list(D.roles.filter((r)=>r!==now&&!/contributor/i.test(r.role)).map((r)=>r.company))}.`,chips:[out('Open the resume',new URL('..'+(L.resume.startsWith('/')?L.resume:'/'),import.meta.url).href),'See work']})],
['tools',/tools?\b|software|\bstack\b|which (app|program)|technolog|skills?\b/,()=>({t:`Mostly ${list(D.tools[0].tools.slice(0,3))} for design, and ${list(D.tools[1].tools.slice(0,5))} for the build.`,chips:['See work','Can he build the website too?']})],
['build',/(can|does|do) (he|you|mohit).*(build|code|develop)|front.?end|coding|\bcode\b|developer|develop\b/,()=>({t:'Yes. He designs and builds complete websites and puts them live, like this one. He also makes templates for Elementor, Bricks and Oxygen.',chips:['Services and price','Start a project']})],
['access',/accessib|wcag|\bseo\b|responsive|mobile friendly/,()=>({t:'His screens are made responsive and accessible, after the WCAG rules. For SEO, ask him what your project needs.',chips:['Start a project',BOOK]})],
['count',/how many projects|kitne project/,()=>({t:`${D.projects.length} projects are on this site, and ${Object.keys(D.cases).length} of them are full case studies.`,cards:byImg(/case-studies/),m:'cool'})],
['templates',/templates?\b|themes?\b/,()=>({t:'He made these templates. There are more on the Work page.',cards:byImg(/template/),chips:['Services and price','Start a project'],m:'cool'})],
['product',/product design|\b(ui|ux|saas|dashboards?|apps?)\b|plugins?\b|interface/,()=>({t:'For product design, start with this one. One system of controls across a large Elementor widget suite.',cards:byImg(/powerpack-elements-case/,1),chips:['Logos and brands','Websites','Start a project'],m:'cool'})],
['logos',/logos?\b|brand|icons?\b|identity|graphic/,()=>({t:'A few good ones: the WordCamp Rajasthan identity, an icon system for Beaver Builder and the logo of The Drip Line.',cards:byImg(/wordcamp|beaver|drip/),chips:['Logo price','Websites','Start a project'],m:'cool'})],
['3d',/\b3d\b|immersive|animation|motion|webgl|video/,()=>({t:'You are inside one: this website is his 3D work. He makes immersive websites from $2,000.',chips:['Start a project','See work'],m:'cool'})],
['websites',/web ?sites?\b|landing|wordpress|elementor|bricks|shopify|online store/,()=>({t:'These are product websites he designed.',cards:byImg(/-website/),chips:['Website price','Product design','Start a project'],m:'cool'})],
['services',/services?\b|what (does|can|do) (he|mohit|you)|offer|kya karta|kya kya/,()=>({t:`He does ${list(D.services.map((s)=>s.title.replace(/ & /g,' and ')))}.`,chips:['Services and price','See work','Start a project']})],
['work',/\bworks?\b|projects?\b|portfolio|case stud|\bkaam\b|samples?\b|examples?\b|dikha/,()=>({t:`Mohit has ${D.projects.length} projects here. What are you looking for?`,cards:byImg(/case-studies/),chips:['Product design','Logos and brands','Websites'],m:'cool'})],
['about',/who is|about (him|mohit)|tell me about|\bmohit\b.*(kaun|who)|introduce/,()=>({t:`${D.about.intro[0].replace(/^I'm Mohit Panchal, a/,'Mohit is a').replace(/ I focus/,' He focuses')}`,chips:['How much experience?','See work','Reviews']})],
];
const TALK=[
[/^(hi+|hey+|hello+|hallo|namaste|hola|yo|good (morning|evening|afternoon))\b[\s!.a-z]{0,8}$/,()=>({t:me.name?`Hello ${me.name}. What do you need?`:'Hello. What do you need?',chips:M,m:'happy'})],
[/how are you|how r u|kaise ho|kya haal|what'?s up|sup\b/,()=>({t:"All my pixels are lit, thank you. What brings you here?",chips:M,m:'happy'})],
[/^(thanks?|thank you|thx|ty|shukriya|dhanyava+d|great|nice|cool|awesome|perfect|wow|good|super|mast|badhiya)\b.{0,24}$/,()=>({t:'Glad to help. Anything else?',chips:['Start a project','See work',BOOK],m:'love'})],
[/^(bye|good ?bye|see you|tata|good night)\b/,()=>({t:'Bye. Come back when you like, I am always in this corner.',m:'bye'})],
[/\b(joke|funny)\b/,()=>({t:'A designer walks into a bar. It was not aligned to the grid.',m:'happy'})],
[/love you|cute|adorable|pyar/,()=>({t:'You make my pixels blush.',m:'love'})],
[/stupid|idiot|dumb|useless|bakwas|pagal|\bfuck|\bshit|bekar/,()=>({t:'Sorry, I still learn. Mohit himself can surely help you.',chips:[WRITE,BOOK],m:'cry'})],
[/^(no|nope|nahi|na|later|not now|nothing)\b.{0,14}$/,()=>({t:'All right. I am here if something comes up.',chips:M})]];
const go2=(r)=>{const a=document.querySelector(`#dock a[data-r="${r}"]`);if(innerWidth<821)toggle(false);a?.click()};
/* small typing mistakes: a word that is one letter away from a word Mo knows is read as that word */
const VOC='email website websites price prices project projects portfolio available services contact resume template templates product design designer experience linkedin dribbble instagram github timeline testimonials reviews wordpress elementor immersive budget payment calendar meeting location logo brand branding landing'.split(' ');
const near1=(a,b)=>{if(Math.abs(a.length-b.length)>1)return false;let i=0,j=0,e=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue}if(++e>1)return false;if(a[i]===b[j+1]&&a[i+1]===b[j]){i+=2;j+=2}else if(a.length>b.length)i++;else if(a.length<b.length)j++;else{i++;j++}}return e+(a.length-i)+(b.length-j)<=1};
const clean=(t)=>t.toLowerCase().replace(/[’`]/g,"'").replace(/[a-z]{5,}/g,(w)=>VOC.includes(w)?w:VOC.find((v)=>v.length>4&&near1(w,v))||w).replace(/\s+/g,' ').trim();
const STOP=new Set('a an the is are was do does did can could you your he his him mohit i me my we to of for in on at and or with it this that what how who when where which please tell about have has'.split(' ')),words=(t)=>new Set((t.toLowerCase().match(/[\p{L}\p{N}]{2,}/gu)||[]).filter((w)=>!STOP.has(w)));
/* the owner's own answers (dashboard, Mo) come first, then the questions of the About page */
const written=(q,l,need)=>{const a=words(q);let best=null,top=0;for(const x of l||[]){if(!x.q||!x.a)continue;const b=words(x.q);if(!b.size)continue;let n=0;for(const w of b)if(a.has(w))n++;const s=n/Math.max(1,Math.min(b.size,Math.max(a.size,2)));if(s>top){top=s;best=x}}return top>=need?{t:best.a,chips:['Start a project',BOOK]}:null};
const tool=(q)=>/\b(know|uses?|using|work|works|aata|expert|good)\b/.test(q)&&allTools.find((t)=>new RegExp(`(^|[^a-z])${esc(t.replace(/^(adobe|google) /i,'').replace(/ builder$/i,''))}([^a-z]|$)`).test(q));
function think(raw){
 const q=clean(raw),own=written(q,D.mo?.answers,.75);if(own)return own;
 for(const[re,f]of TALK)if(re.test(q))return f();
 const p=D.projects.find((x)=>x.group!=='templates'&&x.title.length>4&&q.includes(x.title.toLowerCase()))||(/template|theme/.test(q)&&D.projects.find((x)=>x.group==='templates'&&x.title.toLowerCase().split(/\W+/).some((w)=>w.length>4&&q.includes(w))));if(p&&!/price|cost|how much/.test(q))return{t:p.summary||`${p.title}: ${p.category}.`,cards:[p],chips:['See more work','Start a project'],m:'cool'};
 const t=tool(q);if(t)return{t:`Yes, ${t} is one of the tools he works with.`,chips:['Tools','See work']};
 const no=q.match(/\b(webflow|framer|shopify|wix|squarespace|php|vue|angular|svelte|next\.?js|after effects|premiere|blender|cinema 4d|spline|indesign|corel ?draw|divi|laravel|python|flutter|swift)\b/);if(no&&!allTools.some((x)=>x.toLowerCase().includes(no[1])))return{t:`I don't see ${no[1][0].toUpperCase()+no[1].slice(1)} on his list of tools. He mostly works with ${list(D.tools[0].tools.slice(0,2))}, React, Elementor and Bricks. Ask him to be sure.`,chips:[WRITE,'Tools'],miss:true};
 const hit=KNOW.filter(([,re])=>re.test(q));if(hit.length){const a=hit[0][2](q);if(hit[1]&&/\b(and|aur|also|plus)\b|&|\?.+\?/.test(q)){const b=hit.slice(1).find(([n])=>!({email:'contact',call:'contact',price:'services'}[hit[0][0]]===n))?.[2](q);if(b&&b.t!==a.t)return{t:a.t+'\n\n'+b.t,cards:a.cards||b.cards,table:a.table||b.table,chips:[...(a.chips||[]),...(b.chips||[])].filter((c,i,l)=>l.findIndex((d)=>(d.t||d)===(c.t||c))===i).slice(0,4),m:a.m}}return a}
 return written(q,D.faq?.list,.6)}
/* ---------- talking ---------- */
const chips=(a)=>{ch.replaceChildren(...a.map((t)=>{const o=t.h,e=document.createElement(o?'a':'button');e.textContent=t.t||t;if(o){e.href=o;if(!/^mailto/.test(o)){e.target='_blank';e.rel='noopener noreferrer'}e.addEventListener('click',()=>note('you','Opened: '+t.t))}else{e.type='button';e.onclick=t.f?()=>{note('you',t.t);t.f()}:()=>say(t)}if(o||t==='Start a project')e.className='f';return e}));down()};
const bot=async(txt,o={})=>{const id=++run;ch.replaceChildren();set('think');st.textContent='Typing';const d=add('p','mo-d');d.innerHTML='<i></i><i></i><i></i>';await wait(calm?200:Math.min(1300,420+txt.length*5));d.remove();if(id!==run)return false;st.textContent="Mohit's assistant";add('p','',txt);note('mo',txt,o.miss);o.cards?.forEach(card);if(o.table)prices(o.table);chips(o.chips||[]);set(o.m||'happy');yes=o.ask||null;setTimeout(()=>{if(id===run)set('idle')},2100);return true};
const S=[['what','Good. What do you need?',['Website','Product design','Logo and brand','3D website']],['budget','What budget do you have in mind?',['Under $500','$500 to $1,000','$1,000 to $3,000','Over $3,000']],['when','And when should it start?',['This month','Next month','No rush']],['who','Last one: your name and email, so that Mohit can answer you?',['Skip']]];
const ask=(i)=>{if(i===3&&me.name&&me.email)return done();step=i;const n=S[i];bot(i===3&&me.email?'Last one: what is your name?':i===3&&me.name?`Last one, ${me.name}: your email, so that Mohit can answer you?`:n[1],{chips:n[2]})};
const MAIL=/[^\s@<>()",;:]{1,64}@[^\s@<>()",;:]+\.[a-z]{2,20}/i,person=(t,asked)=>{const m=t.match(/(?:my name is|i am|i'm|im|this is|mera naam|name is|naam)\s+([\p{L}][\p{L}'.-]{1,20}(?:\s+[\p{Lu}][\p{L}'.-]{1,20})?)/iu)||asked&&t.replace(MAIL,'').replace(/\b(and|my|email|is|name|it's|its|hai|i am|i'm)\b/gi,' ').replace(/[,;:.]/g,' ').trim().match(/^([\p{L}][\p{L}'.-]{1,20}(?:\s+[\p{L}][\p{L}'.-]{1,20}){0,2})$/u);const n=m?.[1]?.replace(/\s+(hai|here|from|and)$/i,'').trim();return n&&!/^(looking|from|a|an|the|not|just|here|interested|in|good|fine|ok|okay|yes|no|skip|haan|nahi|working|searching|trying|need|sure|happy|new|designer|developer|founder|busy)\b/i.test(n)?n.replace(/^\p{Ll}/u,(c)=>c.toUpperCase()):''};
const learn=(t,asked)=>{const e=t.match(MAIL)?.[0].replace(/\.$/,''),n=person(t,asked);if(e){me.email=e.toLowerCase();store.set('mo-e',me.email)}if(n){me.name=n;store.set('mo-n',n)}return{e,n}};
async function done(){step=null;const brief=`I need: ${job.what}\nBudget: ${job.budget}\nStart: ${job.when}`,sent=LOG?await flush():false;
 await bot(`Done${me.name?', '+me.name:''}. This is your brief:\n\n${brief}\n\n${sent&&me.email?'It is saved for Mohit. To be sure, email it too, or book a call.':'Send it to Mohit, or book a call and talk about it.'}`,{chips:[{t:'Email this brief',h:`mailto:${mail}?subject=${encodeURIComponent('New project: '+job.what)}&body=${encodeURIComponent('Hi Mohit,\n\n'+brief+(me.name?'\n\n'+me.name:'')+'\n')}`},BOOK,'Start over'],m:'love'})}
let yes=null,topic=null,count=0,lastSay=0;
async function say(t){t=t.trim().slice(0,500);if(!t||Date.now()-lastSay<250)return;lastSay=Date.now();
 if(/^start over$/i.test(t))return start();add('p','me',t);note('you',t);count++;
 const asked=topic==='name'||step===3,got=learn(t,asked&&!(topic==='name'&&step===null&&think(t)));
 if(/^(start a project|new project)$/i.test(t)||step===null&&/\b(i|we) (need|want|require)\b|looking for (a|an|some)|chahiye|banwana|bana do|start (a|my) project/i.test(t)&&!/price|cost|how much|e-?mail|number|kitn/i.test(t)){job={};topic=null;const k=!/^(start a project|new project)$/i.test(t);if(k){job.what=t.slice(0,160);return ask(1)}return ask(0)}
 if(step!==null){if(step<3&&/\?\s*$|^(what|how|who|where|when|can|do|does|is|are)\b/i.test(t)){const a=think(t);if(a){const s=step;if(await bot(a.t,{table:a.table})){await wait(900);if(step===s)ask(s)}return}}
  if(step===3){if(/^(skip|no|nahi|later)\b/i.test(t)||got.e||me.email)return done();if(got.n)return bot(`Thank you, ${got.n}. And your email?`,{chips:['Skip']});return bot('That does not look like an email address. Try again, or skip.',{chips:['Skip'],m:'confused'})}
  job[S[step][0]]=t.slice(0,160);return ask(step+1)}
 if(topic==='email'){topic=null;if(got.e)return bot(LOG&&await flush()?`Thank you. Mohit will see your question and can answer to ${got.e}.`:`Thank you. Please write to ${mail} too, so that it surely reaches him.`,{chips:[WRITE,'See work'],m:'love'})}
 if(topic==='name'){topic=null;if(got.n)return bot(`Nice to meet you, ${got.n}. What else would you like to know?`,{chips:M,m:'love'});if(/^skip\b/i.test(t))return bot('No problem. What else would you like to know?',{chips:M})}
 if(yes&&/^(yes|yeah|yep|sure|ok|okay|haan|ha|please)\b.{0,12}$/i.test(t)){const y=yes;yes=null;if(y==='Start a project'){job={};return ask(0)}t=y}
 else if(/^(yes|yeah|yep|sure|ok|okay|haan|ha)\b.{0,12}$/i.test(t))return bot('Good. What would you like to see?',{chips:M});
 const a=think(t);
 if(!a){if(got.e)return bot(`Thank you${me.name?', '+me.name:''}. What is it about?`,{chips:M,m:'love'});if(got.n)return bot(`Nice to meet you, ${got.n}. What do you need?`,{chips:M,m:'love'});if(!me.email)topic='email';return bot(me.email?"I don't know that one, and I won't guess. I noted the question. You can also ask Mohit directly.":"I don't know that one, and I won't guess. Leave your email and Mohit can answer you, or ask him directly.",{chips:[WRITE,BOOK,'See work'],m:'confused',miss:true})}
 if(await bot(a.t,{...a,chips:a.chips||M})&&count===2&&!me.name&&!topic){const id=run;await wait(1500);if(id===run&&open&&!q.value){topic='name';add('p','','By the way, what is your name?');note('mo','By the way, what is your name?');set('curious');setTimeout(()=>{if(id===run)set('idle')},1500)}}}
const fine=()=>{const n=add('small','mo-n',LOG?'This chat is saved with your IP address and city, so that Mohit can answer. ':'Mo remembers this chat in your browser. '),a=document.createElement('a'),f=document.createElement('button');a.href='#privacy';a.textContent='Privacy';f.type='button';f.textContent='Forget me';f.onclick=()=>{store.drop();past=[];me.name=me.email='';outbox=[];talked=false;me.sid=fresh();store.set('mo-id',me.sid);start();add('p','','Done. This browser has forgotten our chat.')};n.append(a,' ',f)};
function start(back){run++;step=topic=yes=null;count=0;log.replaceChildren();if(back===true&&past.length){for(const m of past){if(/^(Opened|Copy the address)/.test(m.t))continue;add('p',m.w==='you'?'me old':'old',m.t)}const t=`Welcome back${me.name?', '+me.name:''}. Shall we go on?`;add('p','',t);fine();chips(M);react('love',1600);note('mo',t);down();return}
 const t=`Hi${me.name?' '+me.name:''}, I'm Mo. Ask me anything about Mohit, in your own words.`;add('p','',t);note('mo',t);fine();chips(M);st.textContent="Mohit's assistant";set('idle')}
/* a click anywhere outside the open chat closes it */
document.addEventListener('pointerdown',(e)=>{if(open&&!root.contains(e.target)&&!e.target.closest?.('#snd'))toggle(false)},true);
$('.mo-re').onclick=()=>start();q.maxLength=500;q.oninput=()=>set('listen');q.onblur=()=>cur==='listen'&&set('idle');
$('form').onsubmit=(e)=>{e.preventDefault();const v=q.value;q.value='';say(v)};
