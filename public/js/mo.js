/* Mo, the small robot face in the corner that answers visitors (29 Dec, the user). Ready answers only, no AI, nothing is sent anywhere.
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
const toggle=(v)=>{if(v===open)return;open=v;root.classList.toggle('open',v);chat.inert=!v;go.setAttribute('aria-expanded',v);hush();stage=0;attn=Date.now();if(v){if(cur==='sleep')cur='idle';if(!log.childElementCount)start();show();if(matchMedia('(hover:hover)').matches)q.focus({preventScroll:true})}else{set('idle');if(root.contains(document.activeElement))(closed?$('.mo-pill'):go).focus({preventScroll:true})}};
const hide=(v)=>{if(v){toggle(false);react('bye',700);hush();leaving=true;setTimeout(()=>{leaving=false},900)}closed=v;keep.set(v);setTimeout(()=>w.classList.toggle('off',closed),v?260:0);if(!v){over=false;react('notice',900);attn=Date.now();stage=0;tell("I'm back.",2000)}};
go.onclick=()=>toggle(!open);$('.mo-end').onclick=()=>toggle(false);$('.mo-x').onclick=()=>hide(true);$('.mo-pill').onclick=()=>{hide(false);toggle(true)};
bb.onclick=()=>{const work=/best work/.test(bb.textContent);care();toggle(true);if(work)say('See work')};
root.addEventListener('keydown',(e)=>{if(e.key==='Escape'&&open){e.stopPropagation();toggle(false)}});for(const n of['wheel','touchmove'])chat.addEventListener(n,(e)=>e.stopPropagation(),{passive:true});
/* ---------- the chat ---------- */
const wait=(t)=>new Promise((r)=>setTimeout(r,t)),down=()=>{log.scrollTop=1e6},add=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;log.append(e);down();return e};
const P={powerpack:['PowerPack Elements','Product design, case study','powerpack-case-study-cover','powerpack-elements'],max:['Max Addons for Bricks','Brand and website, case study','max-addons-case-study-cover','max-addons'],wc:['WordCamp Rajasthan','Logo and identity, case study','wordcamp-rajasthan-logo','wordcamp-rajasthan'],wpf:['WPFomify','Product website','wpfomify-website','work'],bb:['Beaver Builder','Icon system','beaver-builder-icons','work']};
const card=(k)=>{const[t,s,i,to]=P[k],e=add('a','mo-c');e.href='#'+to;e.innerHTML=`<img src="${new URL(`../img/s/${i}.webp`,import.meta.url)}" alt="" width="92" height="62"><div><b>${t}</b><span>${s}</span></div>`;e.addEventListener('click',()=>{if(innerWidth<821)toggle(false)})};
const M=['See work','Services and price','Is Mohit available?','Start a project'],BOOK={t:'Book a call',h:D.site.together?.calendly||'https://cal.com/mohitpanchal'},FORM={t:'Write to Mohit',f:()=>{toggle(false);document.querySelector('#talk').click()}};
const chips=(a)=>{ch.replaceChildren(...a.map((t)=>{const o=t.h,e=document.createElement(o?'a':'button');e.textContent=t.t||t;if(o){e.href=o;if(!/^mailto/.test(o)){e.target='_blank';e.rel='noopener'}}else{e.type='button';e.onclick=t.f||(()=>say(t))}if(o||t==='Start a project')e.className='f';return e}));down()};
const reply=async(txt,then,next)=>{const id=++run;ch.replaceChildren();set('think');st.textContent='Thinking';const d=add('p','mo-d');d.innerHTML='<i></i><i></i><i></i>';await wait(800);d.remove();if(id!==run)return;st.textContent="Mohit's assistant";add('p','',txt);then&&then();chips(next||M);set(/^Done/.test(txt)?'love':/guess/.test(txt)?'confused':/prices|budget/.test(txt)?'yummy':/projects here|two are|Two good|start with/.test(txt)?'cool':'happy');await wait(2100);if(id===run)set('idle')};
const R=[
[/product|\b(ui|ux|apps?|dashboard|saas)\b/i,()=>reply('For product design, start with this one. One system of controls across a large Elementor widget suite.',()=>card('powerpack'),['Logos and brands','Websites','Start a project'])],
[/logo|brand|icon|identity/i,()=>reply('Two good ones: the WordCamp Rajasthan identity, and an icon system for Beaver Builder.',()=>{card('wc');card('bb')},['Websites','Services and price','Start a project'])],
[/web ?site|landing|wordpress|elementor|template/i,()=>reply('These two are product websites.',()=>{card('max');card('wpf')},['Product design','Services and price','Start a project'])],
[/work|project|portfolio|case|kaam/i,()=>reply(`Mohit has ${D.projects.length} projects here. What are you looking for?`,()=>['powerpack','max','wc'].forEach(card),['Product design','Logos and brands','Websites'])],
[/price|cost|rate|service|budget|how much|kitn|charge/i,()=>reply('Starting prices, in US dollars. The final one depends on the scope.',()=>{add('dl').innerHTML=[['Logo and brand','$250'],['Website design','$800'],['Immersive 3D website','$2,000'],['WordPress template','$450'],['Mobile app UI','$1,000']].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');log.scrollTop=1e6},['See work','Start a project'])],
[/availab|free|hire|remote|job|when can/i,()=>reply('Yes. Mohit is available for remote work worldwide.',null,[BOOK,'Start a project','See work'])],
[/who|about|experience|years/i,()=>reply('Mohit is a UI/UX and product designer with over 10 years of experience: product interfaces, brands and websites.',null,['See work','Is Mohit available?'])],
[/call|meet|contact|email|talk|whats/i,()=>reply('Pick a time that suits you. The calendar shows your own time zone.',null,[BOOK,FORM,'Start a project'])],
[/^(hi|hey|hello|namaste)\b/i,()=>reply('Hello. Tell me what you need, or pick one.')]];
const S=[['what','Good. What do you need?',['Website','Product design','Logo and brand','3D website']],['budget','What budget do you have in mind?',['Under $500','$500 to $1,000','$1,000 to $3,000','Over $3,000']],['when','And when should it start?',['This month','Next month','No rush']]];
const ask=(i)=>{step=i;reply(S[i][1],null,S[i][2])};
function say(t){t=t.trim();if(!t)return;
 if(/^start over$/i.test(t))return start();add('p','me',t);
 if(step!==null&&!/^start a project$/i.test(t)){job[S[step][0]]=t;if(step<2)return ask(step+1);step=null;const brief=`I need: ${job.what}\nBudget: ${job.budget}\nStart: ${job.when}`;return reply(`Done. This is your brief:\n\n${brief}\n\nSend it to Mohit, or book a call and talk about it.`,null,[{t:'Email this brief',h:`mailto:${D.links.email}?subject=${encodeURIComponent('New project: '+job.what)}&body=${encodeURIComponent('Hi Mohit,\n\n'+brief+'\n')}`},BOOK,'Start over'])}
 if(/start a project|need|want|chahiye/i.test(t)&&!/price|cost/i.test(t)){job={};return ask(0)}
 const r=R.find(([x])=>x.test(t));r?r[1]():reply("I don't know that one, and I won't guess. Mohit can tell you.",null,[FORM,BOOK,'See work'])}
function start(){run++;step=null;log.replaceChildren();add('p','',"Hi, I'm Mo. Mohit is busy designing. What do you need?");chips(M);st.textContent="Mohit's assistant";set('idle')}
$('.mo-re').onclick=start;q.oninput=()=>set('listen');q.onblur=()=>cur==='listen'&&set('idle');
$('form').onsubmit=(e)=>{e.preventDefault();const v=q.value;q.value='';say(v)};
