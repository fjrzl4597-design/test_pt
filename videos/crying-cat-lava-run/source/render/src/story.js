import {kf,lerp,clamp,smooth,h1,h2,wob} from './util.js';
export const FPS=30,DUR=18.4,NF=Math.round(DUR*FPS);
// key moments (seconds)
export const K={land0:.30,cut1:1.5,cut2:2.55,thunk0:2.95,cut3:3.35,j1:4.62,l1:5.22,hit:5.92,up:6.75,j2:7.0,l2:7.62,edge:8.55,p1:9.02,p2:9.22,p3:9.42,j3:9.72,l3:10.6,
 eat0:11.55,bites:[11.75,12.12,12.49,12.86,13.23],burp:13.85,click:14.55,fall:15.3,drop:15.62,splash:16.72,pop:17.35};
export const shot=t=>t<K.cut1?0:t<K.cut2?1:t<K.cut3?2:3;
export const PLATE=[.5,0,-52.5];
// ---- cat ground path
const ZK=[[3.0,-.6],[4.62,-13.6,'q'],[5.22,-18.2,'l'],[5.92,-22.6,'l'],[6.75,-25.2,'o'],[7.0,-26.4,'l'],[7.62,-31.6,'l'],[8.5,-39.4,'q'],[9.0,-39.6,'l'],[9.12,-40.5,'s'],[9.21,-40.5,'l'],[9.33,-41.5,'s'],[9.41,-41.5,'l'],[9.53,-42.5,'s'],[9.72,-42.8,'l'],[10.6,-48.9,'l'],[11.1,-51.1,'o']];
const XK=[[3.0,.5],[4.0,1.0],[4.62,.2],[5.22,-.4],[5.92,-.2],[6.75,.2],[7.0,.4],[7.62,1.6],[8.1,2.1],[8.55,1.7],[9.0,1.5],[9.72,1.5],[10.6,1.0],[11.1,.3]];
const jump=(t,a,b,h)=>t>a&&t<b?4*h*((t-a)/(b-a))*(1-(t-a)/(b-a)):0;
export function pathPos(t){return[kf(t,XK),jump(t,4.62,5.22,1.9)+jump(t,7.0,7.62,2.0)+jump(t,9.72,10.6,2.7),kf(t,ZK)]}
const cyc=(f,a,b)=>{const n=b-a;let k=((f%(2*n))+2*n)%(2*n);return a+(k<n?k:2*n-k)};
const sq=(t,t0,a=.28,d=.28)=>t<t0||t>t0+d?0:a*Math.exp(-(t-t0)*9)*Math.cos((t-t0)*26);
export function cat(t){
 const c={clip:'stand',f:0,x:0,y:0,z:0,rot:0,flip:0,sx:1,sy:1,open:0,blink:0,puff:0,cry:1,vis:1,lie:0,lookup:0};
 const bl=[1.1,3.1,14.98,17.8];for(const b of bl)c.blink=Math.max(c.blink,1-clamp(Math.abs(t-b)/.09));
 if(t<K.cut1){ // spawn-drop into frame
  const u=clamp(t/K.land0);c.x=.4;c.z=.9;c.y=t<K.land0?6*(1-u*u):0;c.clip='stand';c.f=t<K.land0?112+t*30:lerp(8,40,clamp((t-.3)/1.2));
  c.rot=t<K.land0?lerp(.9,0,u):0;const s=sq(t,K.land0,.34,.5);c.sy=1-s;c.sx=1+s*.7;c.open=t>.52&&t<1.12?Math.sin((t-.52)/.6*Math.PI):0;return c}
 if(t<K.cut2){c.vis=0;return c}
 if(t<K.cut3){c.x=.5;c.z=-.6;c.clip='sit';c.f=(t-K.cut2)*34;const s=sq(t,K.thunk0,.25,.4);c.y=t>K.thunk0?jump(t,K.thunk0,K.thunk0+.3,.75):0;c.sy=1+s;c.sx=1-s*.6;c.open=t>2.97?clamp((t-2.97)/.08):0;if(t>K.thunk0)c.f=lerp(6,1,(t-K.thunk0)/.4);return c}
 const p=pathPos(Math.min(t,11.1));[c.x,c.y,c.z]=p;
 const run=(t0,sp=52)=>{c.clip='back';c.f=8+(((t-t0)*sp)%44);const b=(t-t0)*2*Math.PI*3.4;c.y+=Math.abs(Math.sin(b))*.17;c.rot=Math.sin(b)*.075};
 if(t<K.j1)run(K.cut3);
 else if(t<K.l1){const u=(t-K.j1)/(K.l1-K.j1);c.clip='stand';c.f=78+u*26;c.rot=lerp(-.35,.3,u);c.open=.7}
 else if(t<K.hit){run(K.l1);const s=sq(t,K.l1,.3);c.sy=1-s;c.sx=1+s*.6}
 else if(t<K.up){const u=(t-K.hit)/(K.up-K.hit);c.clip='roll';c.f=lerp(40,104,u);c.y+=jump(t,K.hit,K.hit+.34,1.15)+jump(t,K.hit+.34,K.hit+.56,.3);c.rot=lerp(0,-Math.PI*2,smooth(clamp(u*1.75)));c.open=u<.5?.9:.3;}
 else if(t<K.j2){run(K.up,60)}
 else if(t<K.l2){const u=(t-K.j2)/(K.l2-K.j2);c.clip='stand';c.f=100+u*24;c.rot=lerp(.3,-.4,u);c.open=.6}
 else if(t<8.42){c.clip='trot';c.f=2+((t-K.l2)*48)%58;const b=(t-K.l2)*2*Math.PI*3.4;c.y+=Math.abs(Math.sin(b))*.14;const s=sq(t,K.l2,.3);c.sy=1-s;c.sx=1+s*.6}
 else if(t<K.j3){c.clip='stand';c.f=t<K.p1?cyc((t-8.42)*52,96,122):cyc((t-K.p1)*70,84,104);c.rot=t<9?Math.sin((t-8.42)*17)*.2*(1-(t-8.42)*.7):0;for(const q of[K.p1,K.p2,K.p3]){c.y+=jump(t,q-.03,q+.15,.4);const s=sq(t,q+.13,.2,.12);c.sy-=s}c.open=t<9?.8:.2}
 else if(t<K.l3){const u=(t-K.j3)/(K.l3-K.j3);c.clip='stand';c.f=108+u*34;c.rot=lerp(-.25,.5,u);c.open=.9}
 else if(t<11.38){const u=(t-K.l3)/(11.38-K.l3);c.clip='roll';c.f=lerp(46,108,u);const s=sq(t,K.l3,.35);c.sy=1-s;c.sx=1+s*.5;c.rot=lerp(-Math.PI*1.6,0,smooth(clamp(u*1.5)));c.y+=u<.6?.15*Math.abs(Math.sin(u*12)):0}
 else if(t<K.drop){[c.x,c.y,c.z]=[.5,.02,-52.1];c.clip='sit';
   if(t<K.burp-.15){c.f=cyc((t-11.38)*14,128,158);for(const b of K.bites){const d=t-b;if(d>-.12&&d<.2){c.open=Math.max(c.open,d<0?(d+.12)/.12:Math.max(0,1-d/.07))}const s=sq(t,b,.09,.25);c.sy-=s;c.sx+=s}c.puff=t>11.8?.25+.12*Math.sin(t*22):0}
   else if(t<K.burp+.55){const d=t-K.burp;c.f=lerp(110,100,clamp((d+.15)/.7));c.puff=d<0?1*(d+.15)/.15:Math.max(0,1-d*3);c.open=d>0&&d<.42?1:0;const s=d>0?Math.exp(-d*7)*.13*Math.sin(d*60):-.06;c.sy=1+s;c.sx=1-s;c.lookup=.5*Math.sin(clamp(d/.45)*Math.PI)}
   else if(t<K.fall+.13){c.f=lerp(60,64,(t-K.click+.15)/.9);if(t>K.fall){c.open=clamp((t-K.fall)/.06);c.y=.1}const s=sq(t,K.click,.07,.4);c.sy=1-s;c.y=t>K.fall?.12:t>K.click?-.05:.02}
   else{c.clip="top";c.f=18+(t-K.fall)*22;c.y=.55;c.lie=1;c.open=t>K.fall+.1?1:0;c.rot=Math.PI+.12*Math.sin((t-K.fall)*44)}
   return c}
 else if(t<K.splash){const d=t-K.drop,D=K.splash-K.drop;[c.x,c.z]=[.5+.25*d,-52.1];c.y=.55-5.6*(d/D)**2;c.clip='top';c.f=26+d*46;c.rot=Math.PI+d*3.2;c.open=1;c.lie=1;return c}
 else c.vis=0;
 return c}
// ---- camera: returns {p,l,fov,roll}
export function cam(t){
 const s=shot(t);let p,l,fov=58,roll=0,sh=.025,foc;
 if(s===0){const u=t/K.cut1;p=[lerp(1.5,1.15,u),lerp(3.7,2.9,smooth(u*1.6)),lerp(8.3,7.0,smooth(u))];l=[lerp(.1,.2,u),lerp(1.0,.75,u),-6];fov=62;sh=.02+.25*Math.exp(-Math.max(0,t-K.land0)*9)*(t>=K.land0)}
 else if(s===1){const u=(t-K.cut1)/(K.cut2-K.cut1);const e=1-(1-u)**2;p=[lerp(4.0,2.0,e),lerp(2.9,1.9,e),lerp(-44.6,-48.3,e)];l=[.4,lerp(2.3,1.75,e),-53];fov=lerp(56,46,e)}
 else if(s===2){const u=(t-K.cut2)/(K.cut3-K.cut2);p=[lerp(3.4,2.9,u),1.15,lerp(3.4,2.7,u)];l=[-.4,1.25,-1.6];fov=54;roll=-.07;sh=.02+.2*Math.exp(-Math.max(0,t-K.thunk0)*8)*(t>=K.thunk0)}
 else{
  // follow
  const a=pathPos(Math.min(t,11.1)),q=pathPos(Math.max(3.0,Math.min(t,11.1)-.13));
  const P=[a[0]*.25+q[0]*.35,q[1]*.62,q[2]];
  const off=kf(t,[[3.35,[1.0,3.3,5.8]],[4.4,[.5,3.0,5.6]],[4.92,[-.5,4.4,6.1]],[5.5,[-1.2,2.7,5.0]],[5.95,[-1.6,2.2,4.3],'o'],[6.7,[-2.2,2.9,4.9]],[7.2,[1.2,3.2,5.6]],[7.75,[6.6,2.1,1.6]],[8.35,[6.6,1.9,.2]],[8.75,[2.2,4.3,4.9]],[9.45,[-1.3,3.4,5.0]],[9.95,[-2.3,3.7,5.6]],[10.55,[-1.4,2.5,4.9]],[11.1,[.9,2.5,4.5]],[11.55,[1.15,1.55,3.45]],[13.6,[.75,1.35,2.85]],[14.5,[.35,1.35,2.75]],[15.28,[.25,1.4,2.3]]]);
  const look=kf(t,[[3.35,[-.2,.9,-5]],[4.92,[0,.1,-4]],[5.5,[0,.9,-4]],[5.95,[.1,.8,-1.5],'o'],[6.7,[0,.9,-3]],[7.2,[0,.5,-3]],[7.75,[-.2,.75,-1.5]],[8.35,[-.3,.6,-1.7]],[8.75,[.35,-.05,-1.8]],[9.45,[.95,.55,-3]],[9.95,[.7,1.15,-3]],[10.55,[0,.7,-3]],[11.1,[.2,.85,-1.2]],[11.55,[.2,.72,-.9]],[13.6,[.2,.72,-.9]],[14.5,[.2,.78,-.9]],[15.28,[.2,.86,-.9]]]);
  p=[P[0]+off[0],P[1]+off[1],P[2]+off[2]];l=[P[0]+look[0],P[1]+look[1],P[2]+look[2]];
  fov=kf(t,[[3.35,60],[4.4,66],[4.9,72],[5.5,62],[5.95,55,'o'],[6.7,62],[7.3,70],[7.8,58],[8.6,66],[9.7,60],[10.2,70],[10.7,60],[11.5,50],[15.28,47]]);
  roll=kf(t,[[3.35,0],[4.5,.04],[4.9,-.07],[5.5,.03],[6.0,.14,'o'],[6.7,-.02],[7.3,.06],[7.9,-.03],[8.7,.1],[9.6,-.04],[10.2,-.1],[10.8,0]]);
  if(t>K.fall){const u=smooth((t-K.fall+.06)/.42);const T=[.5+.35*Math.sin(t*.8),lerp(8.6,7.6,smooth((t-15.4)/2))-4.2*smooth((t-17.3)/.95),-51.2],TL=[.5,-2,-52.35];p=p.map((v,i)=>lerp(v,T[i],u));l=l.map((v,i)=>lerp(v,TL[i],u));fov=lerp(fov,56,u);roll=lerp(0,.06,u)*Math.sin(t*1.3)}
  sh=.035;const imp=(t0,a,d=8)=>t>=t0?a*Math.exp(-(t-t0)*d):0;
  sh+=imp(K.l1,.2)+imp(K.hit,.4,6)+imp(K.l2,.2)+imp(K.p1,.07,14)+imp(K.p2,.07,14)+imp(K.p3,.07,14)+imp(K.l3,.38,6)+imp(K.burp,.06,6)+imp(K.fall,.45,4)+imp(K.splash,.22,5);
  if(t>11.5&&t<K.fall)sh=.006+imp(K.burp,.05,6)+imp(K.click,.02,9);if(t>8.5&&t<9)sh+=.05;
 }
 p=[p[0]+wob(t*1.7,1)*sh,p[1]+wob(t*1.9,5)*sh,p[2]+wob(t*1.6,9)*sh*.5];l=[l[0]+wob(t*2.3,2)*sh*1.6,l[1]+wob(t*2.6,7)*sh*1.6,l[2]];
 return{p,l,fov,roll:roll+wob(t*1.5,4)*sh*.25}}
// ---- XP orbs
export const ORBS=(()=>{const o=[];let i=0;
 for(let t=3.42;t<10.75;t+=t>5.9&&t<6.75||t>8.5&&t<9.35?.21:.098){const p=pathPos(t);const j=(t>K.j1&&t<K.l1)||(t>K.j2&&t<K.l2)||(t>K.j3&&t<K.l3);o.push({i:i++,x:p[0]+Math.sin(t*5.2)*.25,y:(j?p[1]*.95+.8:.55),z:p[2]-.5,tp:t+.07,g:h1(i*3.3)>.45})}
 return o})();
// ---- arrows
const V=44;
export function makeArrows(disp,solidAt){const A=[];let i=0;
 const push=(tf,from,to,s,opt={})=>{const d=Math.hypot(to[0]-from[0],to[1]-from[1],to[2]-from[2]);A.push({i:A.length,tf,th:tf+d/V,from,to,s,stick:solidAt(to[0],to[1]-.3,to[2])&&to[1]<.2,...opt})};
 push(2.66,[-7,4.5,-6],[-1.35,0.05,-1.1],-1);push(2.86,[-7,6.5,-8],[-.15,.05,-1.35],-1);push(3.12,[7,4.5,-4],[1.7,.05,-1.9],1);
 for(let t=3.55;t<10.25;t+=.135+h1(i)*.07){i++;const s=h2(i,1)>.5?1:-1;const c=pathPos(Math.min(t+.22,11));const cz=c[2]-1.5+(h2(i,2)-.35)*6;const cand=disp.filter(d=>d[3]===s).sort((a,b)=>Math.abs(a[2]-(c[2]-6-4*h2(i,5)))-Math.abs(b[2]-(c[2]-6-4*h2(i,5))));if(!cand.length)continue;const d=cand[Math.floor(h2(i,3)*2)];
  const from=[d[0]+(s>0?-.2:1.2),d[1]+.5,d[2]+.5];let to=[c[0]+(h2(i,4)-.5)*3.6-s*.6,.05,cz];if(Math.abs(to[0]-c[0])<.55)to[0]=c[0]-s*.9;
  if(!solidAt(to[0],-.3,to[2])){const u=(from[1]-.05)/(from[1]-to[1]);const k=(from[1]+5.2)/(from[1]-.05);to=[from[0]+(to[0]-from[0])*k,-5.2,from[2]+(to[2]-from[2])*k]}
  push(t,from,to,s)}
 // the one that hits
 const hp=pathPos(K.hit);{const from=[7.8,2.5,-26.5],to=[hp[0]+.2,.9,hp[2]];const d=Math.hypot(to[0]-from[0],to[1]-from[1],to[2]-from[2]);A.push({i:999,tf:K.hit-d/V,th:K.hit,from,to,s:1,stick:false,hit:true})}
 return A.sort((a,b)=>a.tf-b.tf)}
// placed bridge blocks
export const PLACED=[{t:K.p1,x:1.5,z:-41},{t:K.p2,x:1.5,z:-42},{t:K.p3,x:1.5,z:-43}];
// crumble time for dynamic blocks
export function crumble(b){ if(b.z>=-41){const pt=7.62+(-31.6-b.z)/8.3*.88;return Math.max(7.95,pt+.42+h2(b.x,b.z)*.18)} const d=Math.hypot(b.x-0,b.z+53);return K.fall+.02+d*.05+h2(b.x,b.z)*.1}
// ---- UI state
export function ui(t){let xp=0;for(const o of ORBS)if(t>=o.tp)xp++;const tot=ORBS.length;const per=3;let level=Math.floor(xp/per),prog=(xp%per)/per;
 let hp=20;const hits=[[K.thunk0,1],[5.3,2],[K.hit,9],[8.3,2],[9.75,3]];for(const[h,d]of hits)if(t>=h)hp-=d;for(const b of K.bites)if(t>=b)hp+=4;hp=Math.min(20,hp);if(t>=K.splash)hp=Math.max(0,20-Math.floor((t-K.splash)*48));
 let food=13;for(const b of K.bites)if(t>=b)food=Math.min(20,food+2);if(t>=K.splash)food=20;
 let blocks=3;for(const p of PLACED)if(t>=p.t)blocks--;let fish=t>=11.32&&t<K.bites[4]?1:0;const bone=t>=K.bites[4]?1:0;
 let sel=0;if(t>=8.86)sel=2;if(t>=9.62)sel=0;if(t>=11.32)sel=4;
 const last=hits.reduce((a,h)=>t>=h[0]?h[0]:a,-9);const lb=K.bites.reduce((a,h)=>t>=h?h:a,-9);const lx=ORBS.reduce((a,o)=>t>=o.tp?o.tp:a,-9);
 return{hp,food,level,prog,blocks,fish,bone,sel,hurt:t-last,heal:t-lb,xpAge:t-lx,dead:t>=K.splash?t-K.splash:-1}}
export const HITS=[K.thunk0,5.3,K.hit,8.3,9.75];
export function plate(t){return t<K.click?0:Math.min(1,(t-K.click)/.05)}
export function fishEaten(t){let n=0;for(const b of K.bites)if(t>=b)n++;return n/5}
