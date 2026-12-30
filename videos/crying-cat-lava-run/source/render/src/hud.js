import {clamp,h1} from './util.js';
// pixel HUD on a 270x480 canvas (scaled x4)
const HEART=['.kk.kk..','kaakrrk.','karrrrk.','krrrrrk.','.krrrk..','..krk...','...k....'];const HEARTE=['.kk.kk..','keekeek.','keeeeek.','keeeeek.','.keeek..','..kek...','...k....'];
const DR=['....kk..','..kkmmk.','.kmmmmk.','.kmmmk..','.kmmk...','kwkk....','wk......'];
const DG={'0':['111','101','101','101','111'],'1':['010','110','010','010','111'],'2':['111','001','111','100','111'],'3':['111','001','111','001','111'],'4':['101','101','111','001','001'],'5':['111','100','111','001','111'],'6':['111','100','111','101','111'],'7':['111','001','001','010','010'],'8':['111','101','111','101','111'],'9':['111','101','111','001','111']};
const IC={
 yarn:['....kkkk....','..kkpppPkk..','.kpPpppPppk.','.kppPpPpppk.','kpPpppPppPpk','kppPpPppPppk','kpppPppPpppk','kpPpppPpPppk','.kppPpppPpk.','.kPppPpppPkw','..kkpppPkk.w','....kkkk.www'],
 bell:['.....kk.....','....kyyk....','...kyYYyk...','..kyYyyyyk..','..kyYyyyok..','..kyYyyyok..','.kyYyyyyook.','.kyyyyyyook.','kkkkkkkkkkkk','....krrk....','.....kk.....','............'],
 block:['............','kkkkkkkkkkkk','kGGGGGGGGGGk','kGggggggggdk','kGgggdggggdk','kGggggggggdk','kGgdggggggdk','kGggggggdgdk','kGggggggggdk','kGddddddddDk','kkkkkkkkkkkk','............'],
 milk:['............','..kkkkkkkk..','.kGGGGGGGGk.','.kwwwwwwwwk.','.kGwwwwwwdk.','.kgGGGGGddk.','..kgggggdk..','..kgggggdk..','..kgggggdk..','...kggddk...','...kkkkkk...','............'],
 fish:['............','.........kk.','...kkk..kPk.','..kpppkkPPk.','.kpPPppkPk..','kpkpPPpPPk..','kpppPPpPPk..','.kwwwpppkPk.','..kwwwwk.kPk','...kkkk...k.','............','............'],
 bone:['............','.........ww.','.www....www.','wwwww.w.ww..','wkwww.w.w...','wwwwwwwww...','wwww..w.w...','.ww...w.ww..','........www.','.........ww.','............','............'],
 feather:['..........kk','........kkwk','......kkwwwk','.....kwwGwk.','....kwwGwk..','...kwwGwwk..','..kwwGwwk...','..kwGwwk....','..kGwkk.....','.kkkk.......','.k..........','k...........']};
const PAL={k:'#1b1216',r:'#ff2b2b',a:'#ffc9c9',e:'#3a2426',m:'#b5663a',w:'#f3f1ec',p:'#ef6f86',P:'#ffb0b4',y:'#f4c02e',Y:'#fff0a0',o:'#c8851c',G:'#d6d6d4',g:'#a7a6a5',d:'#7e7c7d',D:'#5e5c5e'};
const spr=(g,m,x,y,al)=>{for(let j=0;j<m.length;j++)for(let i=0;i<m[j].length;i++){const c=m[j][i];if(c==='.')continue;g.fillStyle=PAL[c];g.fillRect(x+i,y+j,1,1)}};
const num=(g,s,x,y,c,o='#0c0a06')=>{s=String(s);const P=(dx,dy,col)=>{let X=x+dx;for(const ch of s){const m=DG[ch];g.fillStyle=col;for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(m[j][i]==='1')g.fillRect(X+i,y+dy+j,1,1);X+=4}};if(o)for(const[a,b]of[[-1,0],[1,0],[0,-1],[0,1],[1,1]])P(a,b,o);P(0,0,c)};
export function drawUI(cv,u,t){const g=cv.getContext('2d');g.clearRect(0,0,270,480);const W=182,x0=44;let y0=404;if(u.dead>=0&&u.dead<.5)y0+=Math.round(Math.sin(u.dead*70)*3*(1-u.dead*2));
 // hearts
 const low=u.hp<=4&&u.hp>0;for(let i=0;i<10;i++){let y=y0-17;if(low)y+=Math.floor(h1(i+Math.floor(t*12))*2);if(u.heal>=0&&u.heal<.4){const w=Math.floor(u.heal*30);if(w===i||w===i+1)y-=2}const x=x0+i*8;const f=u.hp-i*2;const fl=u.hurt<.4&&Math.floor(u.hurt*16)%2===0||u.heal<.12;spr(g,HEARTE,x,y);if(fl){g.fillStyle='#fff';for(let k=0;k<7;k++){if(HEART[k][k>4?0:0]);}g.fillRect(x+1,y,2,1);g.fillRect(x+4,y,2,1);g.fillRect(x,y+1,1,3);g.fillRect(x+6,y+1,1,3)}
  if(f>=2)spr(g,HEART,x,y);else if(f===1)spr(g,HEART.map(r=>r.slice(0,4)),x,y);if(fl&&f>=2){g.fillStyle='rgba(255,255,255,.45)';g.fillRect(x+1,y+1,5,4)}}
 for(let i=0;i<10;i++){const x=x0+W-8-i*8,y=y0-17;const f=u.food-i*2;const D=f>=2?DR:DR.map(r=>r.replace(/[mw]/g,'e'));spr(g,f===1?DR.map(r=>r.replace(/m/g,(m,i)=>i>3?'m':'e')):D,x,y)}
 // xp
 g.fillStyle='#0d0f0a';g.fillRect(x0,y0-8,W,5);g.fillStyle='#2c3a24';g.fillRect(x0+1,y0-7,W-2,3);const w=Math.round((W-2)*u.prog);const gl=u.xpAge<.12;g.fillStyle=gl?'#e6ff9c':'#7ee02a';g.fillRect(x0+1,y0-7,w,3);g.fillStyle=gl?'#fff':'#b9ff66';g.fillRect(x0+1,y0-7,w,1);g.fillStyle='rgba(0,0,0,.45)';for(let i=1;i<18;i++)g.fillRect(x0+i*10,y0-7,1,3);
 if(u.level>0){const s=String(u.level);num(g,s,135-(s.length*4-1)/2|0,y0-15-(gl?1:0),gl?'#efffb0':'#80ff20')}
 // hotbar
 g.fillStyle='rgba(14,12,14,.62)';g.fillRect(x0,y0,W,22);g.fillStyle='#0a090a';g.fillRect(x0,y0,W,1);g.fillRect(x0,y0+21,W,1);g.fillRect(x0,y0,1,22);g.fillRect(x0+W-1,y0,1,22);
 for(let i=0;i<9;i++){const x=x0+1+i*20;g.strokeStyle='#8c898a';g.lineWidth=1;g.strokeRect(x+.5,y0+1.5,19,19);g.fillStyle='#4b494b';g.fillRect(x+1,y0+19,18,1);g.fillRect(x+18,y0+2,1,18)}
 const it=['yarn','bell',u.blocks>0?'block':null,'milk',u.fish?'fish':u.bone?'bone':null,null,null,null,'feather'];
 it.forEach((n,i)=>{if(!n||(u.dead>=0&&u.dead>.12))return;const pop=(i===2&&t>9&&t<9.62)||(i===4&&t>11.32&&t<11.5);spr(g,IC[n],x0+5+i*20,y0+5-(pop?1:0));if(i===2)num(g,u.blocks,x0+15+i*20,y0+14,'#fff')});
 if(u.dead>=0&&u.dead<.9){const d=u.dead;it.forEach((n,i)=>{if(!n)return;const vx=(h1(i+2)-.5)*150,y=y0+5-140*d+330*d*d;if(d>.12&&y<470){const X=x0+5+i*20+vx*d|0;spr(g,IC[n],X,y|0)}})}
 const sx=x0-1+u.sel*20;g.fillStyle='#0a090a';g.fillRect(sx-1,y0-2,26,26);g.clearRect(sx+2,y0+1,20,20);g.fillStyle='#f2f0ee';g.fillRect(sx,y0-1,24,3);g.fillRect(sx,y0+20,24,3);g.fillRect(sx,y0-1,3,24);g.fillRect(sx+21,y0-1,3,24);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(sx+3,y0+2,18,18);const n=it[u.sel];if(n&&u.dead<.12){spr(g,IC[n],x0+5+u.sel*20,y0+5);if(u.sel===2)num(g,u.blocks,x0+55,y0+14,'#fff')}
}
