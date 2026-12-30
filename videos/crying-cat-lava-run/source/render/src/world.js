import {L} from './tex.js';import {h2,h3,rng} from './util.js';
export const X0=-20,Y0=-9,Z0=-68,NX=41,NY=32,NZ=86;export const LAVA=-5;
const id=(x,y,z)=>((y-Y0)*NZ+(z-Z0))*NX+(x-X0);const ins=(x,y,z)=>x>=X0&&x<X0+NX&&y>=Y0&&y<Y0+NY&&z>=Z0&&z<Z0+NZ;
const vn=(x,y,s)=>{const X=Math.floor(x),Y=Math.floor(y),f=x-X,g=y-Y,u=f*f*(3-2*f),v=g*g*(3-2*g);return (h3(X,Y,s)*(1-u)+h3(X+1,Y,s)*u)*(1-v)+(h3(X,Y+1,s)*(1-u)+h3(X+1,Y+1,s)*u)*v};
// block occupies [x,x+1]; platform top is y=0 → block y=-1
export function build(){
 const g=new Uint8Array(NX*NY*NZ),dyn=new Uint8Array(NX*NY*NZ);const B=[];const torches=[],lamps=[],disp=[],lanterns=[];
 const set=(x,y,z,l)=>{if(ins(x,y,z))g[id(x,y,z)]=l+1};const get=(x,y,z)=>ins(x,y,z)?g[id(x,y,z)]:0;
 const R=rng(5);const pave=()=>{const r=R();return r<.52?L.brick:r<.74?L.mossy:r<.86?L.cracked:r<.95?L.polish:L.cobble};
 // canyon walls
 for(let z=Z0;z<Z0+NZ;z++)for(let y=Y0;y<Y0+NY;y++){
  for(const s of[-1,1]){const base=11.2-(vn(z*.16,y*.2,s+3)*5.2)+(y<-1?(-y)*.35:0)+(y>10?(y-10)*.18:0);
   for(let x=0;x<=20;x++){if(x>=base){const wx=s>0?x:-x;const deep=y<-2;const n=vn(z*.3,y*.45,s*7+1);
     let m=deep?(n>.62?L.magma:L.nether):(y>=0&&y<=12&&(vn(z*.11,y*.13,9+s)>.42))?(h3(wx,y,z)>.8?L.brownmoss:L.brown):L.cliff;
     if(!deep&&n>.8&&h3(x,y,z)>.5)m=L.moss;set(wx,y,z,m)}}}}
 // buttresses + dispenser faces on both sides
 for(const s of[-1,1])for(let z=4;z>-46;z-=6){const f=s*8,zz=z-(s>0?3:0);
  for(let y=-6;y<=9;y++)for(let k=0;k<3;k++)for(let x=8;x<=14;x++)set(s*x,y,zz-k,y%5===4?L.chisel:(h3(x,y,zz-k)>.82?L.brownmoss:L.brown));
  for(const y of[2,6]){set(f,y,zz-1,L.disp);disp.push([f,y,zz-1,s]);set(f,y+1,zz-1,L.lamp);lamps.push([f,y+1,zz-1,s])}
  set(f,-1,zz-1,L.chisel)}
 // platforms
 const plats=[[-2,2,5,-14],[-3,1,-18,-27],[0,3,-31,-40],[-7,7,-48,-61]];
 const D=(x,z)=>(z<=-34&&z>=-40&&x>=0&&x<=3)||(x>=-3&&x<=3&&z<=-50&&z>=-56);
 for(const[a,b,z0,z1]of plats)for(let z=z0;z>=z1;z--)for(let x=a;x<=b;x++){
   const last=z1===-61;const m=last?(Math.max(Math.abs(x),Math.abs(z+53))===4?L.polish:pave()):pave();
   set(x,-1,z,m);if(D(x,z))dyn[id(x,-1,z)]=1;
   else{const dep=2+Math.floor(h2(x,z)*2.6);for(let y=-2;y>=-1-dep;y--)set(x,y,z,h3(x,y,z)>.7?L.brownmoss:L.brown)}
 }
 // piers holding platforms
 for(const[x,z]of[[-1,2],[1,-6],[-1,-12],[-2,-20],[0,-25],[1,-32],[-6,-50],[6,-50],[-6,-59],[6,-59]])for(let y=-2;y>Y0;y--)for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])set(x+a-(x>0?1:0),y,z-b,h3(x+a,y,z)>.75?L.nether:L.brown);
 // parapets with torches
 const post=(x,z,t=1)=>{set(x,0,z,h2(x,z)>.5?L.cobble:L.cracked);if(t)torches.push([x+.5,1,z+.5])};
 for(const z of[3,-3,-9,-13]){post(-2,z,z!==-9);post(2,z,z!==3)}post(-2,0,0);post(2,-6,0);post(2,-7,0);
 for(const z of[-18,-23,-27]){post(-3,z);post(1,z,z!==-23)}post(-3,-22,0);
 post(0,-31);post(3,-33);post(3,-31,0);
 // temple
 for(let y=0;y<=15;y++)for(let x=-10;x<=10;x++){for(let k=0;k<3;k++){const m=y===6?L.chisel:(vn(x*.5,y*.5,77)>.68?L.moss:h3(x,y,k)>.75?L.brownmoss:L.brown);set(x,y,-62-k,m)}}
 for(const[x,z]of[[-7,-50],[7,-50],[-7,-55],[7,-55],[-7,-60],[7,-60]]){const br=h2(x,z)>.8;for(let y=0;y<=(br?4:11);y++)for(const a of[0])set(x,y,z,y===0||y===9||y===5?L.chisel:L.brown)}
 for(const[x,z]of[[-5,-49],[5,-49],[-5,-58],[5,-58]]){set(x,0,z,L.chisel);lanterns.push([x+.5,1,z+.5])}
 for(let i=0;i<26;i++){const x=Math.floor(h2(i,1)*13)-6,z=-49-Math.floor(h2(i,2)*12);if(!D(x,z)&&h2(i,3)>.72&&Math.abs(x)>4)set(x,0,z,L.moss)}
 // hanging rubble steps (scenery)
 for(const[x,y,z]of[[6,-2,-16],[7,-2,-16],[6,-2,-17],[-6,-3,-30],[-6,-3,-31],[-7,-3,-30],[7,-1,-43],[7,-1,-44],[-5,-2,-44],[-6,-2,-44],[-5,-2,-45]])set(x,y,z,pave());
 // back wall (behind start)
 for(let y=-6;y<=15;y++)for(let x=-12;x<=12;x++)for(let k=0;k<3;k++)set(x,y,9+k,(Math.abs(x)<2&&y>=0&&y<4)?(k?L.cobble:L.cobble):(h3(x,y,k)>.75?L.brownmoss:L.brown));
 // light BFS
 const solid=(x,y,z)=>get(x,y,z)>0;
 function flood(seeds,start){const a=new Float32Array(NX*NY*NZ);let q=[];for(const[x,y,z,l]of seeds)if(ins(x,y,z)){a[id(x,y,z)]=l??start;q.push([x,y,z])}
  while(q.length){const n=[];for(const[x,y,z]of q){const v=a[id(x,y,z)]-1;if(v<=0)continue;for(const[i,j,k]of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const X=x+i,Y=y+j,Z=z+k;if(!ins(X,Y,Z)||solid(X,Y,Z))continue;const o=id(X,Y,Z);if(a[o]<v){a[o]=v;n.push([X,Y,Z])}}}q=n}return a}
 const ts=[...torches.map(([x,y,z])=>[Math.floor(x),y,Math.floor(z),13]),...lanterns.map(([x,y,z])=>[Math.floor(x),y,Math.floor(z),13]),...lamps.map(([x,y,z,s])=>[x-s,y,z,10])];
 const T=flood(ts,13);const ls=[];for(let z=Z0;z<Z0+NZ;z++)for(let x=X0;x<X0+NX;x++)if(!solid(x,LAVA,z))ls.push([x,LAVA,z,13]);const V=flood(ls,13);
 // mesh
 const F=[[[1,0,0],[[1,0,1],[1,0,0],[1,1,0],[1,1,1]]],[[-1,0,0],[[0,0,0],[0,0,1],[0,1,1],[0,1,0]]],[[0,1,0],[[0,1,1],[1,1,1],[1,1,0],[0,1,0]]],[[0,-1,0],[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]],[[0,0,1],[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]],[[0,0,-1],[[1,0,0],[0,0,0],[0,1,0],[1,1,0]]]];
 const UV=[[0,1],[1,1],[1,0],[0,0]];
 const mk=()=>({p:[],n:[],u:[],d:[],i:[]});
 function face(M,x,y,z,f,layer,ox=0,oy=0,oz=0,open=true){const[n,vs]=F[f];const b=M.p.length/3;const ao=[];
  for(let k=0;k<4;k++){const v=vs[k];M.p.push(v[0]+x-ox,v[1]+y-oy,v[2]+z-oz);M.n.push(...n);M.u.push(...UV[k]);
   let a=1,t=0,l=0;if(open){const c=[0,1,2].filter(i=>n[i]===0);const s=c.map(i=>v[i]*2-1);const P=[x+n[0],y+n[1],z+n[2]];
     const A=[...P],Bb=[...P],C=[...P];A[c[0]]+=s[0];Bb[c[1]]+=s[1];C[c[0]]+=s[0];C[c[1]]+=s[1];const sa=solid(...A),sb=solid(...Bb),sc=solid(...C);
     a=[.42,.62,.8,1][(sa&&sb)?0:3-(sa+sb+sc)];let w=0;for(const q of[P,A,Bb,C])if(ins(...q)&&!solid(...q)){t+=T[id(...q)];l+=V[id(...q)];w++}if(w){t/=w;l/=w}}else{a=.55;t=4;l=5}
   ao.push(a);M.d.push(layer,a,t/14,l/14)}
  if(ao[0]+ao[2]>ao[1]+ao[3])M.i.push(b,b+1,b+2,b,b+2,b+3);else M.i.push(b+1,b+2,b+3,b+1,b+3,b)}
 const S=mk(),dynB=[];
 for(let y=Y0;y<Y0+NY;y++)for(let z=Z0;z<Z0+NZ;z++)for(let x=X0;x<X0+NX;x++){const m=get(x,y,z);if(!m)continue;const lay=m-1;const isD=dyn[id(x,y,z)];
  const Q=isD?mk():S;for(let f=0;f<6;f++){const n=F[f][0];const X=x+n[0],Y=y+n[1],Z=z+n[2];const o=get(X,Y,Z);const od=ins(X,Y,Z)&&dyn[id(X,Y,Z)];
   if(!isD&&o&&!od)continue;if(!isD&&!ins(X,Y,Z))continue;
   let l=lay;if(lay===L.disp&&!(n[0]!==0))l=L.smooth;if(isD&&f!==2)l=f===3?L.brown:lay;
   face(Q,x,y,z,f,l,isD?x+.5:0,isD?y+.5:0,isD?z+.5:0,!o)}
  if(isD)dynB.push({x,y,z,lay,geo:Q})}
 const lightAt=(x,y,z)=>{const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z);let t=0,l=0,w=0;for(let i=-1;i<=1;i++)for(let j=0;j<=1;j++)for(let k=-1;k<=1;k++)if(ins(a+i,b+j,c+k)&&!solid(a+i,b+j,c+k)){const o=id(a+i,b+j,c+k);t+=T[o];l+=V[o];w++}return w?[t/w/14,l/w/14]:[.3,.3]};
 function cube(layer){const M=mk();for(let f=0;f<6;f++)face(M,-.5,-.5,-.5,f,layer,0,0,0,false);for(let i=0;i<M.d.length;i+=4){M.d[i+1]=.95;M.d[i+2]=.45;M.d[i+3]=.5}return M}
 return{S,dynB,torches,lamps,disp,lanterns,lightAt,cube,solidAt:(x,y,z)=>get(Math.floor(x),Math.floor(y),Math.floor(z))>0}
}
