import {rng,clamp} from './util.js';
export const L={brick:0,mossy:1,cracked:2,brown:3,cliff:4,nether:5,polish:6,disp:7,lamp:8,gold:9,chisel:10,moss:11,magma:12,wood:13,smooth:14,cobble:15,brownmoss:16};
const N=17;
export function makeTextures(){
 const d=new Uint8Array(16*16*4*N);
 const put=(l,x,y,c)=>{x&=15;y&=15;const i=(l*256+y*16+x)*4;d[i]=clamp(c[0],0,255);d[i+1]=clamp(c[1],0,255);d[i+2]=clamp(c[2],0,255);d[i+3]=255};
 const mul=(c,f)=>c.map(v=>v*f);
 function bricks(l,base,mortar,seed,rows=4,bw=8,opt={}){const r=rng(seed);const h=16/rows;const tone={};
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){const row=Math.floor(y/h),off=(row%2)*(bw/2);const bx=Math.floor(((x+off)&15)/bw),lx=(x+off)%bw,ly=y%h;const k=row+'_'+bx;tone[k]??=.88+r()*.24;
   let f=tone[k]*(.93+Math.round(r()*3)/3*.14);let c=base;
   if(ly===h-1||lx===bw-1){c=mortar;f=.85+r()*.25}
   else if(ly===0||lx===0)f*=1.17;else if(ly===h-2||lx===bw-2)f*=.84;
   put(l,x,y,mul(c,f));}
  if(opt.moss){for(let i=0;i<opt.moss;i++){let x=Math.floor(r()*16),y=Math.floor(r()*16);const n=5+r()*12;for(let j=0;j<n;j++){put(l,x,y,mul([92,112,44],.7+r()*.55));x+=Math.floor(r()*3)-1;y+=Math.floor(r()*3)-1}}}
  if(opt.crack){for(let i=0;i<4;i++){let x=Math.floor(r()*16),y=Math.floor(r()*16);for(let j=0;j<9;j++){put(l,x,y,mul(mortar,.7));x+=r()<.5?1:0;y+=r()<.6?1:-1}}}
 }
 function rock(l,pal,seed,s=1){const r=rng(seed);const g=[];for(let i=0;i<25;i++)g.push([r()*16,r()*16,r()]);
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){let b=99,v=0,b2=99;for(const[p,q,w]of g){let dx=Math.abs(x-p),dy=Math.abs(y-q);dx=Math.min(dx,16-dx);dy=Math.min(dy,16-dy);const e=dx*dx*.6+dy*dy*1.8;if(e<b){b2=b;b=e;v=w}else if(e<b2)b2=e}
   const edge=Math.sqrt(b2)-Math.sqrt(b);let k=Math.floor(clamp(v*.75+r()*.35)*(pal.length-1.01))+1;if(edge<.5*s)k=0;put(l,x,y,mul(pal[k],.94+r()*.12))}}
 bricks(L.brick,[142,140,138],[84,80,80],11);bricks(L.mossy,[136,136,128],[78,78,70],12,4,8,{moss:7});bricks(L.cracked,[132,129,128],[88,83,82],13,4,8,{crack:1});
 bricks(L.brown,[139,101,76],[82,56,44],21,4,8);bricks(L.brownmoss,[132,98,72],[78,56,42],22,4,8,{moss:6});
 rock(L.cliff,[[74,48,36],[104,70,50],[122,84,60],[138,97,68],[150,108,78]],31);
 rock(L.nether,[[48,18,18],[78,30,28],[96,38,33],[116,50,40],[134,62,48]],32);
 rock(L.cobble,[[74,71,72],[96,93,94],[108,105,105],[120,117,115],[130,127,125]],33,1.4);
 {const r=rng(41);for(let y=0;y<16;y++)for(let x=0;x<16;x++){const e=x===0||y===0?1.22:(x===15||y===15?.68:1);const s=r();put(L.polish,x,y,mul([146,146,144],e*(s<.12?.86:s>.9?1.12:.98+r()*.05)))}}
 {const r=rng(42);for(let y=0;y<16;y++)for(let x=0;x<16;x++)put(L.smooth,x,y,mul([120,116,114],(y===7||y===15?.72:y===0||y===8?1.1:1)*(.93+r()*.13)))}
 {const r=rng(43);for(let y=0;y<16;y++)for(let x=0;x<16;x++){const e=x===0||y===0||x===15||y===15;let c=mul([118,114,112],(e?.75:1)*(.92+r()*.14));
   const eye=(y>=4&&y<=6&&((x>=3&&x<=5)||(x>=10&&x<=12)));const mouth=(x>=6&&x<=9&&y>=9&&y<=12)||(y===10||y===11)&&(x===5||x===10);if(eye||mouth)c=[22,18,20];if(eye&&y===6&&(x===4||x===11))c=[210,60,30];put(L.disp,x,y,c)}}
 {const r=rng(44);for(let y=0;y<16;y++)for(let x=0;x<16;x++){const e=x===0||y===0||x===15||y===15;const dd=Math.hypot(x-7.5,y-7.5);const c=e?[92,58,32]:((x%5===0||y%5===0)?[196,120,44]:mul([255,206,120],1.05-dd*.03+r()*.08));put(L.lamp,x,y,c)}}
 {const r=rng(45);for(let y=0;y<16;y++)for(let x=0;x<16;x++){const e=x===0||y===0?1.18:(x===15||y===15?.72:1);const w=((x+y*2)%7===0)?1.14:1;put(L.gold,x,y,mul([246,196,46],e*w*(.93+r()*.12)))}}
 {const r=rng(46);for(let y=0;y<16;y++)for(let x=0;x<16;x++){const a=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));const f=a>7?.72:a>6?1.2:a>5?.6:a>4?1.12:a>2?.98:a>1?.6:1.25;put(L.chisel,x,y,mul([144,106,80],f*(.94+r()*.12)))}}
 {const r=rng(47);for(let i=0;i<256;i++)put(L.moss,i&15,i>>4,mul([92,116,42],[.62,.8,1,1.22][Math.floor(r()*4)]))}
 rock(L.magma,[[255,150,40],[70,26,18],[92,34,20],[112,42,22],[190,72,24]],48,1.5);
 {const r=rng(49);for(let y=0;y<16;y++)for(let x=0;x<16;x++)put(L.wood,x,y,mul([140,100,58],(x%4===0?.75:1)*(.88+r()*.22)))}
 return{data:d,n:N};
}
