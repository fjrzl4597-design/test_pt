import * as T from 'three';
import {makeTextures,L} from './tex.js';import {build,LAVA} from './world.js';import * as S from './story.js';import {drawUI} from './hud.js';
import {clamp,lerp,h1,h2,h3,smooth} from './util.js';
const Q=new URLSearchParams(location.search);const W=+(Q.get('w')||1080),H=Math.round(W*16/9);
const cv=document.createElement('canvas');document.body.style.margin=0;document.body.appendChild(cv);
const R=new T.WebGLRenderer({canvas:cv,antialias:false,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H);R.outputColorSpace=T.LinearSRGBColorSpace;R.toneMapping=T.NoToneMapping;R.autoClear=false;
T.ColorManagement.enabled=false;
const world=build();const arrows=S.makeArrows(world.disp,world.solidAt);window.STORY={arrows:arrows.map(a=>({tf:a.tf,th:a.th,stick:a.stick,hit:!!a.hit,x:a.from[0]})),orbs:S.ORBS};
const tx=makeTextures();const tex=new T.DataArrayTexture(tx.data,16,16,tx.n);tex.magFilter=T.NearestFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;tex.needsUpdate=true;
const SUN=new T.Vector3(-.42,.8,.34).normalize();
const SM=2048;const sh=new T.WebGLRenderTarget(SM,SM,{depthTexture:new T.DepthTexture(SM,SM,T.UnsignedIntType)});sh.depthTexture.minFilter=sh.depthTexture.magFilter=T.NearestFilter;
const G={uT:{value:0},uSun:{value:SUN},uSMat:{value:new T.Matrix4()},uSh:{value:sh.depthTexture},uCam:{value:new T.Vector3()},uCat:{value:new T.Vector4()},uCatR:{value:1},uFl:{value:1},uTex:{value:tex},uFlash:{value:new T.Vector4()}};
const COMMON=`precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;
uniform float uT,uFl;uniform vec3 uSun,uCam;uniform mat4 uSMat;uniform sampler2D uSh;uniform vec4 uCat,uFlash;uniform float uCatR;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float shad(vec3 p,vec2 fc,float soft){vec4 q=uSMat*vec4(p,1.);vec3 c=q.xyz/q.w*.5+.5;if(c.x<.0||c.y<.0||c.x>1.||c.y>1.||c.z>1.)return 1.;float a=hash(fc)*6.283,s=0.;for(int i=0;i<10;i++){float r=sqrt((float(i)+.5)/10.)*soft;float th=a+float(i)*2.399;s+=step(c.z-.0011,texture(uSh,c.xy+vec2(cos(th),sin(th))*r).r);}return s/10.;}
vec3 fogc(vec3 c,vec3 p){vec3 v=p-uCam;float d=length(v);v/=d;float hh=exp(-max(0.,p.y+5.)*.12);float f=1.-exp(-pow(d*.0115,1.45)*(1.+hh*.9));float s=pow(max(0.,dot(v,uSun)),4.);vec3 fc=mix(vec3(.30,.135,.075),vec3(.52,.2,.075),hh*.75)+s*vec3(.3,.17,.08);return mix(c,fc,clamp(f,0.,.94));}
`;
const vW=COMMON+`in vec3 position;in vec3 normal;in vec2 uv;in vec4 data;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;uniform vec2 uLi;out vec3 vp,vn;out vec2 vu;flat out float vl;out vec3 vd;
void main(){vec4 w=modelMatrix*vec4(position,1.);vp=w.xyz;vn=mat3(modelMatrix)*normal;vu=uv;vl=data.x;vd=data.yzw;if(uLi.x>=0.)vd=vec3(data.y,mix(data.zw,uLi,.8));gl_Position=projectionMatrix*viewMatrix*w;}`;
const fW=COMMON+`uniform sampler2DArray uTex;in vec3 vp,vn;in vec2 vu;flat in float vl;in vec3 vd;out vec4 o;
float lu(vec2 u){vec3 c=textureLod(uTex,vec3(u,vl),0.).rgb;return dot(c,vec3(.3,.6,.1));}
void main(){vec3 t=texture(uTex,vec3(vu,vl)).rgb;vec3 a=pow(t,vec3(2.2));vec3 N=normalize(vn);
vec3 dx=dFdx(vp),dy=dFdy(vp);vec2 ux=dFdx(vu),uy=dFdy(vu);float det=ux.x*uy.y-ux.y*uy.x;vec3 Tn=normalize((dx*uy.y-dy*ux.y)*sign(det)+1e-6),Bn=normalize((dy*ux.x-dx*uy.x)*sign(det)+1e-6);
float dist=length(vp-uCam);float e=1./16.;float k=1.5*smoothstep(34.,6.,dist);vec2 g=vec2(lu(vu+vec2(e,0))-lu(vu-vec2(e,0)),lu(vu+vec2(0,e))-lu(vu-vec2(0,e)));
vec3 M=normalize(N-(Tn*g.x+Bn*g.y)*k);
float ao=vd.x*mix(.86,1.,vd.x);float nl=max(0.,dot(M,uSun))*step(0.,dot(N,uSun));float s=nl>0.?shad(vp+N*.03,gl_FragCoord.xy,.0011):0.;
float sky=clamp((vp.y+7.)/11.,.12,1.);
vec3 amb=mix(vec3(.2,.125,.1),vec3(.5,.47,.5),M.y*.5+.5)*sky;
vec3 L=amb*ao;L+=vec3(2.3,1.86,1.4)*nl*s;
float tl=pow(vd.y,1.7)*uFl;L+=vec3(1.75,.95,.42)*tl*ao*(.72+.28*M.y+.15*g.x);
float ll=pow(vd.z,1.55);float dn=.6-.4*M.y;L+=vec3(2.5,.68,.15)*ll*dn*(.93+.07*sin(uT*2.1+vp.z*.7+vp.x));
vec4 fl=uFlash;L+=vec3(3.,1.8,.8)*fl.w/(1.+dot(vp-fl.xyz,vp-fl.xyz)*.5);
if(N.y>.5){vec2 dd=(vp.xz-uCat.xz)/vec2(uCatR,uCatR*.62);float hgt=max(0.,uCat.y-vp.y);float c=exp(-dot(dd,dd)*1.5)*exp(-hgt*1.1)*uCat.w;L*=1.-.72*c;}
vec3 V=normalize(uCam-vp),Hh=normalize(V+uSun);float gl=pow(max(0.,dot(M,Hh)),38.);float fr=pow(1.-max(0.,dot(M,V)),4.);float rough=(vl==6.||vl==9.)?1.:.32;
vec3 c=a*L+vec3(1.,.72,.42)*gl*s*rough*1.4+fr*rough*vec3(.4,.2,.1)*ao*.5*sky;
if(vl==8.)c+=a*vec3(2.2,1.6,.95)*uFl*smoothstep(.2,.6,t.r);
if(vl==9.)c+=a*vec3(.5,.42,.16);
if(vl==12.)c+=a*step(.62,t.r)*vec3(5.,2.,.6)*(.75+.25*sin(uT*1.7+vp.z));
if(vl==7.&&t.r>.7&&t.g<.35)c+=vec3(1.6,.25,.08);
o=vec4(fogc(c,vp),0.);}`;
const mk=(vs,fs,u,x={})=>new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:vs,fragmentShader:fs,uniforms:{...G,...u},...x});
const wMat=mk(vW,fW,{uLi:{value:new T.Vector2(-1,-1)}});
const toGeo=M=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(M.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(M.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(M.u,2));g.setAttribute('data',new T.Float32BufferAttribute(M.d,4));g.setIndex(M.i);return g};
const scene=new T.Scene(),trans=new T.Scene(),catS=new T.Scene(),shCat=new T.Scene();
const sMesh=new T.Mesh(toGeo(world.S),wMat);scene.add(sMesh);
const dyn=world.dynB.map(b=>{const m=new T.Mesh(toGeo(b.geo),wMat);m.userData=b;m.position.set(b.x+.5,b.y+.5,b.z+.5);scene.add(m);return m});
const placed=S.PLACED.map(p=>{const m=new T.Mesh(toGeo(world.cube(L.polish)),wMat);m.userData=p;scene.add(m);return m});
// lava
const LV=`vec2 hh(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
float vno(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i).x,hh(i+vec2(1,0)).x,f.x),mix(hh(i+vec2(0,1)).x,hh(i+vec2(1,1)).x,f.x),f.y);}
vec3 lav(vec2 u,float t){vec2 p=floor(u*16.)/16.;vec2 w=vec2(vno(p*.8+t*.12),vno(p*.8-t*.1+9.))*1.6;float n=vno(p*.9+w+t*.1)*.6+vno(p*2.3-w*.8-t*.16)*.3+hash(floor(u*16.)+floor(t*3.+hash(floor(u*16.))*3.))*.13;float c=1.-abs(vno(p*.62+w*.7-t*.05)*2.-1.);n+=pow(c,7.)*.36;
vec3 q=mix(vec3(.34,.03,.008),vec3(1.5,.24,.02),smoothstep(.22,.5,n));q=mix(q,vec3(3.1,1.0,.12),smoothstep(.5,.72,n));return mix(q,vec3(5.6,3.3,.85),smoothstep(.76,.98,n));}`;
const lava=new T.Mesh(new T.PlaneGeometry(60,120).rotateX(-Math.PI/2).translate(0,LAVA+.9,-26),mk(COMMON+`in vec3 position;uniform mat4 viewMatrix,projectionMatrix;out vec3 vp;void main(){vp=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,COMMON+LV+`in vec3 vp;out vec4 o;uniform vec3 uSpl;void main(){float r=length(vp.xz-uSpl.xy),a=uSpl.z;vec2 u=vp.xz;float w=0.;if(a>0.){w=sin(r*5.-a*16.)*exp(-a*2.2)*exp(-abs(r-a*4.)*1.1);u+=normalize(vp.xz-uSpl.xy+1e-4)*w*.6;}vec3 c=lav(u,uT)*(1.+w*1.1);o=vec4(fogc(c*.5,vp),0.);}`,{uSpl:{value:new T.Vector3()}}));scene.add(lava);
const fallM=mk(COMMON+`in vec3 position;in vec2 uv;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;out vec3 vp;out vec2 vu;void main(){vec4 w=modelMatrix*vec4(position,1.);vp=w.xyz;vu=uv;gl_Position=projectionMatrix*viewMatrix*w;}`,COMMON+LV+`in vec3 vp;in vec2 vu;out vec4 o;void main(){vec3 c=lav(vec2(vp.z+vp.x,vp.y*.45+uT*1.5),uT*.6);o=vec4(fogc(c*.55,vp),0.);}`,{});
for(const[x,y,z,w,h]of[[-7.75,1,-13,2,13],[7.75,0,-21.5,2,11],[-7.6,2,-37.5,2,15],[7.8,1,-35,1,13],[-9.4,3,-46,2,16],[9.4,3,-47,2,16]]){const m=new T.Mesh(new T.BoxGeometry(.5,h,w),fallM);m.position.set(x,y,z);scene.add(m)}
// instanced boxes
const NB=5200;const bg=new T.InstancedBufferGeometry();{const b=new T.BoxGeometry(1,1,1);bg.index=b.index;bg.setAttribute('position',b.attributes.position);bg.setAttribute('normal',b.attributes.normal)}
const iA=new T.InstancedBufferAttribute(new Float32Array(NB*4),4),iB=new T.InstancedBufferAttribute(new Float32Array(NB*4),4),iC=new T.InstancedBufferAttribute(new Float32Array(NB*4),4),iD=new T.InstancedBufferAttribute(new Float32Array(NB*4),4);bg.setAttribute('ia',iA);bg.setAttribute('ib',iB);bg.setAttribute('ic',iC);bg.setAttribute('id',iD);
const BV=`in vec3 position,normal;in vec4 ia,ib,ic,id;uniform mat4 viewMatrix,projectionMatrix;out vec3 vp,vn;out vec4 vc;out float vlx;vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}void main(){vp=ia.xyz+qr(ib,position*ic.xyz);vn=qr(ib,normal);vc=id;vlx=ia.w;gl_Position=projectionMatrix*viewMatrix*vec4(vp,1.);}`;
const bMat=mk(COMMON+BV,COMMON+`in vec3 vp,vn;in vec4 vc;in float vlx;out vec4 o;void main(){vec3 N=normalize(vn);vec3 a=pow(vc.rgb,vec3(2.2));float nl=max(0.,dot(N,uSun));float s=nl>0.?shad(vp+N*.05,gl_FragCoord.xy,.001):0.;vec3 L=mix(vec3(.26,.14,.1),vec3(.48,.4,.38),N.y*.5+.5)+vec3(2.1,1.7,1.25)*nl*s+vec3(.8,.42,.18)*vlx*uFl+vec3(.9,.25,.05)*(.5-.5*N.y);o=vec4(fogc(a*L+a*vc.a,vp),0.);}`,{});
const boxes=new T.Mesh(bg,bMat);boxes.frustumCulled=false;scene.add(boxes);let nb=0;
const _q=new T.Quaternion(),_v=new T.Vector3(),_e=new T.Euler();
const box=(x,y,z,sx,sy,sz,q,c,em=0,li=.35)=>{if(nb>=NB)return;iA.setXYZW(nb,x,y,z,li);iB.setXYZW(nb,q.x,q.y,q.z,q.w);iC.setXYZW(nb,sx,sy,sz,0);iD.setXYZW(nb,c[0],c[1],c[2],em);nb++};
const Q0=new T.Quaternion();
// particles
const NP=2600;const pg=()=>{const g=new T.InstancedBufferGeometry();const p=new T.PlaneGeometry(1,1);g.index=p.index;g.setAttribute('position',p.attributes.position);for(const n of['pa','pb','pc'])g.setAttribute(n,new T.InstancedBufferAttribute(new Float32Array(NP*4),4));return g};
const PV=COMMON+`in vec3 position;in vec4 pa,pb,pc;uniform mat4 viewMatrix,projectionMatrix;out vec2 vu;out vec4 vc;flat out vec4 vk;out vec3 vp;void main(){vu=position.xy+.5;vc=pb;vk=pc;vec4 v=viewMatrix*vec4(pa.xyz,1.);vp=pa.xyz;float a=pc.y;vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy*vec2(1.,pc.z>0.?pc.z:1.);v.xy+=q*pa.w;v.z+=pc.w;gl_Position=projectionMatrix*v;}`;
// kinds: 0 square,1 glow,2 orb,3 flame,4 smoke-soft pixel
const PF=COMMON+`in vec2 vu;in vec4 vc;flat in vec4 vk;in vec3 vp;out vec4 o;void main(){int k=int(vk.x+.5);vec4 c=vc;float d=length(vp-uCam);
if(k==1){float r=length(vu-.5)*2.;c.a*=pow(max(0.,1.-r),2.4);}
else if(k==2){vec2 p=floor(vu*11.)-5.;float r=length(p);if(r>5.2)discard;vec3 q=c.rgb;float f=r>4.3?.42:r>3.1?.9:r>1.9?1.5:r>.9?.5:1.9;c.rgb=q*f+(r<1.?vec3(.7,.8,.1):vec3(0.));if(p.x+p.y<-4.5&&r>2.&&r<4.)c.rgb*=1.0;c.a=1.;}
else if(k==3){vec2 p=floor(vu*vec2(8.,10.));float n=hash(vec2(p.x,floor(uT*14.)+vk.y));float hgt=(4.-abs(p.x-3.5))*2.+n*2.6;if(p.y>hgt)discard;c.rgb=mix(vec3(3.6,2.7,1.2),vec3(2.6,.8,.1),p.y/9.);c.a=1.;}
else if(k==4){vec2 p=floor(vu*6.)-2.5;if(length(p)>2.9)discard;}
c.rgb=mix(c.rgb,c.rgb*.8,clamp(d*.012,0.,.8));o=vec4(c.rgb,c.a);}`;
const pAdd=new T.Mesh(pg(),mk(PV,PF,{},{transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}));
const pAlp=new T.Mesh(pg(),mk(PV,PF,{},{transparent:true,depthWrite:true,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}));
for(const p of[pAdd,pAlp]){p.frustumCulled=false;p.userData.n=0;}trans.add(pAlp);trans.add(pAdd);pAdd.renderOrder=2;
const part=(P,x,y,z,s,r,g,b,a,k=0,rot=0,asp=0,bias=0)=>{const n=P.userData.n;if(n>=NP)return;const G=P.geometry.attributes;G.pa.setXYZW(n,x,y,z,s);G.pb.setXYZW(n,r,g,b,a);G.pc.setXYZW(n,k,rot,asp,bias);P.userData.n++};
// beam
const beam=new T.Mesh(new T.CylinderGeometry(1,1,30,24,1,true),mk(COMMON+`in vec3 position;in vec2 uv;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;out vec3 vp;out vec2 vu;void main(){vec4 w=modelMatrix*vec4(position,1.);vp=w.xyz;vu=uv;gl_Position=projectionMatrix*viewMatrix*w;}`,COMMON+`in vec3 vp;in vec2 vu;out vec4 o;uniform float uA;void main(){float st=hash(vec2(floor(vu.x*48.),1.))*.6+.4;float mv=.8+.2*sin(vu.y*20.-uT*3.+vu.x*30.);float fall=exp(-max(0.,vp.y)*.09);o=vec4(vec3(1.,.66,.26)*st*mv*fall*uA,1.);}`,{uA:{value:.4}},{transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}));beam.position.set(S.PLATE[0],15,S.PLATE[2]);const beam2=beam.clone();beam2.material=beam.material;beam2.scale.set(.45,1,.45);trans.add(beam,beam2);
// cat
const catTex=new T.Texture();catTex.colorSpace=T.NoColorSpace;catTex.minFilter=T.LinearMipmapLinearFilter;catTex.generateMipmaps=true;catTex.premultiplyAlpha=false;
const CU={uMap:{value:catTex},uA:{value:new T.Vector3()},uX:{value:new T.Vector3()},uY:{value:new T.Vector3()},uLi:{value:new T.Vector2()},uSd:{value:1},uBias:{value:.6},uHurt:{value:0},uAn:{value:new T.Vector2()},uSunV:{value:new T.Vector2()},uGl:{value:0}};
const catG=new T.PlaneGeometry(1,1,1,1);
const cVS=`in vec3 position;uniform vec3 uA,uX,uY;uniform vec2 uAn;uniform float uBias;uniform mat4 viewMatrix,projectionMatrix;out vec2 vu;out vec3 vp;void main(){vu=position.xy+.5;vec2 q=vu-uAn;vp=uA+uX*q.x+uY*q.y;vec4 v=viewMatrix*vec4(vp,1.);vec4 p0=projectionMatrix*v;vec4 v2=v;v2.xyz*=1.-uBias/length(v.xyz);vec4 p1=projectionMatrix*v2;gl_Position=vec4(p0.xy,p1.z/p1.w*p0.w,p0.w);}`;
const catMesh=new T.Mesh(catG,mk(COMMON+cVS,COMMON+`uniform sampler2D uMap;uniform vec2 uLi,uSunV;uniform float uSd,uHurt,uGl;in vec2 vu;in vec3 vp;out vec4 o;
void main(){vec4 t=texture(uMap,vu,-.6);if(t.a<.02)discard;vec3 a=pow(t.rgb,vec3(2.2));float e=.012;
float al=textureLod(uMap,vu+uSunV*e*1.0,3.).a,al2=textureLod(uMap,vu+uSunV*e*2.6,5.).a;float rim=pow(clamp(1.-(al*.45+al2*.55),0.,1.),1.6);
float ab=textureLod(uMap,vu-vec2(0.,e*2.),4.).a,ab2=textureLod(uMap,vu-vec2(0.,e*6.),6.).a;float under=clamp(1.-(ab*.5+ab2*.5),0.,1.);
vec3 L=vec3(.34,.335,.35)+vec3(.76,.68,.6)*mix(.35,1.,uSd)*(.72+.5*smoothstep(.05,.75,vu.y))+vec3(.55,.3,.13)*pow(uLi.x,1.3)*uFl+vec3(.85,.26,.05)*pow(uLi.y,1.2)*(.25+under*1.5);
vec3 c=a*L*.92+vec3(1.35,.95,.55)*rim*uSd*(.06+a)*.8+vec3(2.2,.6,.1)*uGl*(.15+a)*(.4+under);c=mix(c,vec3(1.5,.12,.08)*(.35+dot(a,vec3(.33))),uHurt*.32);
o=vec4(fogc(c,vp),smoothstep(.02,.9,t.a));}`,CU,{transparent:true,depthWrite:true,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor}));catMesh.frustumCulled=false;catS.add(catMesh);
const SU={...CU,uA:{value:new T.Vector3()},uX:{value:new T.Vector3()},uY:{value:new T.Vector3()},uBias:{value:0}};
const catSh=new T.Mesh(catG,mk(COMMON+cVS,COMMON+`uniform sampler2D uMap;in vec2 vu;in vec3 vp;out vec4 o;void main(){if(texture(uMap,vu).a<.4)discard;o=vec4(1.);}`,SU,{side:T.DoubleSide}));catSh.frustumCulled=false;shCat.add(catSh);
const depM=mk(COMMON+`in vec3 position;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`,COMMON+`out vec4 o;void main(){o=vec4(1.);}`,{},{side:T.DoubleSide});
const depB=mk(COMMON+BV,COMMON+`out vec4 o;void main(){o=vec4(1.);}`,{},{side:T.DoubleSide});
// player head block (crying face) for the ending
const headTex=new T.Texture();headTex.magFilter=T.NearestFilter;headTex.minFilter=T.NearestFilter;headTex.generateMipmaps=false;
const headM=new T.Mesh(new T.BoxGeometry(1,1,1),mk(COMMON+`in vec3 position,normal;in vec2 uv;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;out vec3 vp,vn,vo;out vec2 vu;void main(){vec4 w=modelMatrix*vec4(position,1.);vp=w.xyz;vo=normal;vn=mat3(modelMatrix)*normal;vu=uv;gl_Position=projectionMatrix*viewMatrix*w;}`,COMMON+`uniform sampler2D uM;in vec3 vp,vn,vo;in vec2 vu;out vec4 o;void main(){vec2 u=vo.z>.5?vec2(vu.x*.5,vu.y):vec2(.5+vu.x*.5,vu.y);vec3 a=pow(texture(uM,u).rgb,vec3(2.2));vec3 N=normalize(vn);vec3 L=vec3(.75,.55,.46)+vec3(1.6,1.2,.8)*max(0.,dot(N,uSun))+vec3(1.5,.42,.08)*(.5-.5*N.y);o=vec4(fogc(a*L,vp),1.);}`,{uM:{value:headTex}}));scene.add(headM);
// post
const FS=`in vec3 position;out vec2 vu;void main(){vu=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
const tri=new T.BufferGeometry();tri.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));const ps=new T.Scene(),pm=new T.Mesh(tri);pm.frustumCulled=false;ps.add(pm);const oc=new T.Camera();
const pass=(m,t)=>{pm.material=m;R.setRenderTarget(t);R.render(ps,oc)};
const HF={type:T.HalfFloatType,depthBuffer:false};
const rt=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:4,depthTexture:new T.DepthTexture(W,H,T.UnsignedIntType)});rt.depthTexture.minFilter=rt.depthTexture.magFilter=T.NearestFilter;
const B=[];for(let i=1;i<=6;i++)B.push([new T.WebGLRenderTarget(W>>i,H>>i,HF),new T.WebGLRenderTarget(W>>i,H>>i,HF)]);
const volT=[new T.WebGLRenderTarget(W>>2,H>>2,HF),new T.WebGLRenderTarget(W>>2,H>>2,HF)];const mbT=new T.WebGLRenderTarget(W,H,HF);
const PH=`precision highp float;precision highp sampler2D;in vec2 vu;out vec4 o;`;
const pmk=(f,u)=>new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:'precision highp float;'+FS,fragmentShader:PH+f,uniforms:u,depthTest:false,depthWrite:false});
const uS={value:null},uPx={value:new T.Vector2()},uTh={value:0};
const dnM=pmk(`uniform sampler2D s;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);c+=texture(s,vu).rgb*4.;c+=texture(s,vu+px*vec2(1,1)).rgb+texture(s,vu+px*vec2(-1,1)).rgb+texture(s,vu+px*vec2(1,-1)).rgb+texture(s,vu+px*vec2(-1,-1)).rgb;c/=8.;c=min(c,vec3(9.));if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th*.6,th*1.9,l);}o=vec4(c,1.);}`,{s:uS,px:uPx,th:uTh});
const uB2={value:null},uK={value:.7};
const upM=pmk(`uniform sampler2D s,b;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0.);c+=texture(s,vu+px*vec2(-2,0)).rgb+texture(s,vu+px*vec2(2,0)).rgb+texture(s,vu+px*vec2(0,2)).rgb+texture(s,vu+px*vec2(0,-2)).rgb;c+=2.*(texture(s,vu+px).rgb+texture(s,vu-px).rgb+texture(s,vu+px*vec2(1,-1)).rgb+texture(s,vu+px*vec2(-1,1)).rgb);o=vec4(texture(b,vu).rgb+c/12.*k,1.);}`,{s:uS,b:uB2,px:uPx,k:uK});
const uIV={value:new T.Matrix4()},uPV={value:new T.Matrix4()};
const volM=new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:'precision highp float;'+FS,fragmentShader:COMMON+`in vec2 vu;out vec4 o;uniform sampler2D d;uniform mat4 iv;void main(){float z=texture(d,vu).r;vec4 p=iv*vec4(vu*2.-1.,z*2.-1.,1.);vec3 w=p.xyz/p.w;vec3 r=w-uCam;float L=min(length(r),42.);r=normalize(r);float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float a=0.;const int N=22;for(int i=0;i<N;i++){float t=(float(i)+j)/float(N);t=t*t;vec3 q=uCam+r*L*t;vec4 c=uSMat*vec4(q,1.);vec3 s=c.xyz*.5+.5;float v=(s.x<0.||s.y<0.||s.x>1.||s.y>1.)?.35:step(s.z-.001,texture(uSh,s.xy).r);a+=v*2.*sqrt(t+.0001)*(.75+.35*sin(q.x*.5+uT*.4)*sin(q.z*.6-uT*.3+q.y*.4));}a*=L/float(N);float ph=.35+.9*pow(max(0.,dot(r,uSun)),3.);o=vec4(vec3(1.,.6,.3)*a*.0052*ph,1.);}`,uniforms:{...G,d:{value:rt.depthTexture},iv:uIV},depthTest:false,depthWrite:false});
const uDir={value:new T.Vector2()};const blM=pmk(`uniform sampler2D s;uniform vec2 px;void main(){vec3 c=texture(s,vu).rgb*.28;c+=(texture(s,vu+px).rgb+texture(s,vu-px).rgb)*.22;c+=(texture(s,vu+px*2.).rgb+texture(s,vu-px*2.).rgb)*.14;o=vec4(c,1.);}`,{s:uS,px:uDir});
const mbU={s:{value:rt.texture},d:{value:rt.depthTexture},iv:uIV,pv:uPV,mb:{value:1},foc:{value:6},ap:{value:0},cl:{value:new T.Vector2(.1,150)},px:{value:new T.Vector2(1/W,1/H)}};
const mbM=pmk(`uniform sampler2D s,d;uniform mat4 iv,pv;uniform float mb,foc,ap;uniform vec2 cl,px;float lin(float z){return 2.*cl.x*cl.y/(cl.y+cl.x-(z*2.-1.)*(cl.y-cl.x));}
float coc(float L){return clamp(abs(L-foc)/L*ap,0.,11.);}
void main(){float z=texture(d,vu).r;vec4 c0=texture(s,vu);vec4 p=iv*vec4(vu*2.-1.,z*2.-1.,1.);p/=p.w;vec4 q=pv*p;vec2 v=(vu-(q.xy/q.w*.5+.5))*.55*mb;float vl=length(v);v*=min(1.,.045/max(vl,1e-5));
float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 a=c0.rgb;float w=1.;float L0=lin(z);
if(c0.a<.5&&vl>px.y*.7){for(int i=0;i<10;i++){float t=(float(i)+j)/10.-.5;vec4 c=texture(s,vu+v*t);float k=1.-smoothstep(.2,.6,c.a);a+=min(c.rgb,vec3(12.))*k;w+=k;}a/=w;}
if(ap>0.){float r=c0.a>.5?0.:coc(L0);if(r>.6){vec3 e=a;float ww=1.;for(int i=0;i<18;i++){float rr=sqrt((float(i)+.5)/18.)*r;float th=j*6.283+float(i)*2.399;vec2 o2=vec2(cos(th),sin(th))*rr*px*(1080./1080.);vec4 c=texture(s,vu+o2);float L1=lin(texture(d,vu+o2).r);float k=(L1<L0-.5?smoothstep(0.,rr+.01,coc(L1)):1.)*(1.-smoothstep(.2,.6,c.a));e+=min(c.rgb,vec3(14.))*k;ww+=k;}a=e/ww;}}
o=vec4(a,c0.a);}`,mbU);
const uiC=document.createElement('canvas');uiC.width=270;uiC.height=480;const uiT=new T.CanvasTexture(uiC);uiT.magFilter=uiT.minFilter=T.NearestFilter;uiT.generateMipmaps=false;uiT.premultiplyAlpha=false;
const fU={s:{value:mbT.texture},b:{value:B[0][1].texture},v:{value:volT[0].texture},ui:{value:uiT},t:{value:0},hurt:{value:0},dead:{value:0},ex:{value:1},px:{value:new T.Vector2(1/W,1/H)},wh:{value:0}};
const fM=pmk(`uniform sampler2D s,b,v,ui;uniform float t,hurt,dead,ex,wh;uniform vec2 px;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+t)*43758.5453);}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 q=vu-.5;vec3 c=texture(s,vu).rgb;float ca=dot(q,q)*.0045+hurt*.004;vec3 cr=texture(s,vu+q*ca).rgb,cb=texture(s,vu-q*ca).rgb;c=vec3(cr.r,c.g,cb.b);
vec3 n=(texture(s,vu+vec2(px.x,0)).rgb+texture(s,vu-vec2(px.x,0)).rgb+texture(s,vu+vec2(0,px.y)).rgb+texture(s,vu-vec2(0,px.y)).rgb)*.25;c=max(c+clamp((c-n)*.35,-.12,.12),0.);
c+=texture(b,vu).rgb*.075+texture(v,vu).rgb;c*=ex*1.12;c=aces(c*.82);c=pow(c,vec3(1./2.2));c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.1);c=c*c*(3.-2.*c)*.3+c*.7;
float vg=smoothstep(.95,.3,length(q*vec2(.95,.82)));c*=mix(.68,1.,vg);c=mix(c,vec3(.75,.04,.02),hurt*.42*smoothstep(.15,.62,length(q)));c=mix(c,vec3(1.,.75,.4),wh);
c+=(h(gl_FragCoord.xy)-.5)*.022;vec4 u=texture(ui,vu);c=mix(c,u.rgb,u.a);o=vec4(c,1.);}`,fU);
const cam=new T.PerspectiveCamera(60,W/H,.1,150),sc=new T.OrthographicCamera(-19,19,19,-19,1,90);
function setCam(c,s){c.fov=s.fov;c.up.set(0,1,0);c.position.set(...s.p);c.lookAt(...s.l);c.rotateZ(s.roll);c.updateProjectionMatrix();c.updateMatrixWorld()}
// fish: own pixel art (pink tuna steak-fish)
const FISH=['................','.............aa.','...ccc......abba','..cddddcc..abbba','.cdeedddeccabba.','cdwkedeeddebba..','cdwwdeedededba..','cddddfffffddbba.','.cgggffffggcabba','..cggggggcc..aba','....cccc......a.','................'];
const FC={a:[.55,.2,.3],b:[.98,.55,.6],c:[.35,.13,.2],d:[.95,.42,.45],e:[1,.66,.62],f:[1,.82,.74],g:[1,.93,.86],w:[1,1,1],k:[.08,.06,.1]};
const BONE=['................','.............ww.','..www.......wwww','.wwwww..w..w.ww.','.wkwww.ww.ww.w..','.wwwwwwwwwwwww..','..wwww.ww.ww.w..','...ww...w..w.ww.','............wwww','.............ww.','................','................'];
function fish(x,y,z,q,s,stage,em){for(let r=0;r<12;r++)for(let c=0;c<16;c++){let ch=FISH[r][c];const eaten=c>15-stage*16+(h2(r,c)-.5)*2.2;let col=FC[ch];if(eaten||ch==='.'){const b=BONE[r][c];if(b==='.'||stage===0||!eaten)continue;col=b==='k'?[.1,.08,.08]:[.86,.84,.78]}
 _v.set((c-7.5)/16*s,(5.5-r)/16*s,0).applyQuaternion(q);box(x+_v.x,y+_v.y,z+_v.z,s/16,s/16,s/14,q,col,em,.6)}}
// ember field, debris
function particles(t,C,cat){const A=pAdd,P=pAlp;
 for(let i=0;i<330;i++){const life=3.5+h1(i)*4,ph=(t+h1(i+.3)*20)/life,k=Math.floor(ph),u=ph-k;const z=C.position.z+4-h2(i,k)*36,x=(h2(i+9,k)-.5)*19,y=-4+u*(9+h1(i+2)*6);const fl=.6+.4*Math.sin(t*9+i);const a=Math.sin(u*Math.PI)*fl;part(A,x+Math.sin(t*1.3+i)*.6,y,z+Math.cos(t+i)*.4,.035+h1(i+5)*.055,6,2.1+h1(i)*1.4,.4,a,0)}
 for(let i=0;i<46;i++){const life=1.1+h1(i)*1.2,ph=(t+h1(i+.7)*9)/life,k=Math.floor(ph),u=ph-k;const z=C.position.z+2-h2(i,k+3)*32,x=(h2(i+4,k)-.5)*13;for(let j=0;j<4;j++){const v=2+h2(j,k+i)*3.4;part(A,x+(h2(i,j+k)-.5)*u*2.4,LAVA+.9+v*u-5.2*u*u,z+(h2(i+1,j+k)-.5)*u*2.4,.11,4,1.3,.15,1-u*.6,0)}}
 for(const[x,y,z]of world.torches){if(z>C.position.z+6)continue;part(A,x,y+.8,z,.3,1,1,1,1,3,h1(x+z)*40,1.25);const f=.85+.15*Math.sin(t*13+x*7)*Math.sin(t*7.7+z);part(A,x,y+.75,z,2.6,1.2,.55,.18,.2*f,1);for(let i=0;i<2;i++){const u=(t*.9+h2(x+i,z))%1;part(A,x+Math.sin(t*3+i*3+x)*.09,y+.85+u*1.1,z,.06*(1-u*.5),5,2.2,.4,1-u,0)}}
 for(const[x,y,z]of world.lanterns)part(A,x,y+.4,z,2.2,1.2,.62,.24,.2,1);
 for(const[x,y,z,s]of world.lamps)part(A,x+.5-s*.6,y+.5,z+.5,2.2,1.2,.62,.25,.14,1,0,0,.0);
 for(const o of S.ORBS){if(t>o.tp||S.shot(t)===2&&o.z>-3)continue;const d=o.tp-t;let x=o.x,y=o.y+Math.sin(t*4+o.i*.6)*.09,z=o.z;const u=clamp(1-d/.13);if(u>0&&cat.vis){x=lerp(x,cat.x,u*.8);y=lerp(y,cat.y+.8,u*.8);z=lerp(z,cat.z,u*.6)}if(z>C.position.z)continue;const pl=.75+.45*Math.sin(t*8+o.i*.9);const c=o.g?[.12*pl,1.9,.1]:[1.35,1.65*pl+.35,.06];part(P,x,y,z,.34*(1-u*.45),c[0],c[1],c[2],1,2);part(A,x,y,z,.85,c[0]*.4,c[1]*.4,c[2],.3,1)}
 for(const o of S.ORBS){const a=t-o.tp;if(a>=0&&a<.25&&cat.vis)for(let j=0;j<3;j++)part(A,cat.x+(h2(o.i,j)-.5)*1.6*(1+a*2),cat.y+.5+h2(j,o.i)*1.2+a*1.5,cat.z+.3,.07*(1-a*3),.8,4,.4,1,0)}
 for(const a of arrows){if(t>=a.tf&&t<a.tf+.22){const u=(t-a.tf)/.22;const s=a.from;part(A,s[0]-a.s*.2,s[1],s[2],1.6*(1-u*.4),4,2.2,.9,.8*(1-u),1);for(let j=0;j<5;j++)part(P,s[0]-a.s*(.2+u*1.4*h2(j,a.i)),s[1]+(h2(a.i,j)-.5)*.7,s[2]+(h2(a.i,j+9)-.5)*.7+u*.2,.2+u*.15,.42,.38,.36,.8*(1-u),4)}
  if(a.stick&&t>=a.th&&t<a.th+.4){const u=(t-a.th);for(let j=0;j<8;j++)part(P,a.to[0]+(h2(a.i,j)-.5)*u*4,a.to[1]+u*(2+3*h2(j,a.i))-u*u*11,a.to[2]+(h2(a.i,j+4)-.5)*u*4,.09,.4,.38,.36,1,0)}}
 const dust=(t0,x,y,z,n=22,sc=1)=>{const u=(t-t0)/.55;if(u<0||u>1)return;for(let j=0;j<n;j++){const an=j/n*6.283+h1(j)*.6,r=(.3+1.9*(1-(1-u)**2)*(.6+.5*h1(j+3)))*sc;part(P,x+Math.cos(an)*r,y+.1+u*.5*h1(j+7),z+Math.sin(an)*r*.8,(.26-.1*u)*sc,.36,.27,.2,.55*(1-u),4)}};
 dust(S.K.land0,.4,0,.9,30,1.2);for(const k of[S.K.l1,S.K.l2,S.K.hit+.34,S.K.l3]){const p=S.pathPos(k);dust(k,p[0],0,p[2],26,k===S.K.l3?1.35:1)}
 for(let k=0;k<70;k++){const tt=3.4+k*.147;if((tt>S.K.j1&&tt<S.K.l1)||(tt>S.K.hit&&tt<S.K.up)||(tt>S.K.j2&&tt<S.K.l2)||tt>8.4)continue;const u=(t-tt)/.4;if(u<0||u>1)continue;const p=S.pathPos(tt);for(let j=0;j<3;j++)part(P,p[0]+(h2(k,j)-.5)*.7,.08+u*.35*h2(j,k),p[2]+.35+u*.5,.17*(1-u*.4),.34,.26,.19,.5*(1-u),4)}
 for(const p of S.PLACED){const u=(t-p.t)/.4;if(u>=0&&u<1)for(let j=0;j<16;j++)part(A,p.x+(h2(j,1)-.5)*(1.1+u),-.5+(h2(j,2)-.5)*1.1,p.z+.5+(h2(j,3)-.5)*(1.1+u),.09*(1-u),4,3.4,2.4,1,0)}
 {const u=(t-S.K.hit);if(u>=0&&u<.6){const p=S.pathPos(S.K.hit);for(let j=0;j<26;j++)part(P,p[0]+(h2(j,1)-.5)*u*7,.9+(h2(j,2)*5-1)*u-u*u*9,p[2]+(h2(j,3)-.5)*u*6,.1,.85,.06,.07,1,0)}}
 for(const b of S.K.bites){const u=t-b;if(u>=0&&u<.55)for(let j=0;j<18;j++)part(P,.45+(h2(j,b*9)-.5)*(.4+u*4),.62+(1.2+2.4*h2(b*5,j))*u-u*u*9,-51.45+h2(j+3,b*3)*u*2.4,.034+.03*h1(j),...(j%3?[1,.45,.46]:[1,.85,.76]),1,0)}
 {const u=(t-S.K.burp)/.75;if(u>=0&&u<1)for(let j=0;j<12;j++){const v=1-(1-u)**2;part(P,.5+(h2(j,3)-.5)*.5*v+.35*v,1.02+v*.35+(h2(j,5)-.5)*.4*v,-51.4+v*(.5+h1(j)*.7),.1+.22*v,.66,.78,.42,.55*(1-u),4)}}
 {const u=(t-S.K.click);if(u>=0&&u<.5)for(let j=0;j<8;j++)part(A,1.35+(h2(j,1)-.5)*1.1,.12+u*1.2*h1(j),-51.7+(h2(j,2)-.5)*.9,.06*(1-u*1.8),4,3,.8,1,0)}
 {const u=t-S.K.splash;if(u>=0&&u<1.1){for(let j=0;j<130;j++){const an=h1(j)*6.283,v=1+3.4*h1(j+40);part(A,.8+Math.cos(an)*v*u*.8,LAVA+.9+(3.5+6.5*h1(j+80))*u-9.5*u*u,-52.1+Math.sin(an)*v*u*.8,.12+.16*h1(j+9),5,1.9,.25,1-u*.7,0)}part(A,.8,LAVA+1.2,-52.1,7*(1+u),4,1.6,.4,.5*Math.exp(-u*5),1)}
  for(let j=0;j<16;j++){const tt=S.K.splash+.15+j*.09,w=t-tt;if(w>0&&w<.7)part(P,.8+(h2(j,2)-.5)*1.2,LAVA+1+w*2.4,-52.1+(h2(j,4)-.5)*1.2,.25+w*.5,.2,.17,.16,.6*(1-w/.7),4)}}
}
function boxesFor(t,C){nb=0;
 for(const[x,y,z]of world.torches){box(x,y+.3,z,.13,.6,.13,Q0,[.5,.36,.2],.1,1);box(x,y+.62,z,.135,.12,.135,Q0,[1,.8,.42],2.6,1)}
 for(const[x,y,z]of world.lanterns){box(x,y+.06,z,.4,.12,.4,Q0,[.22,.24,.3]);box(x,y+.33,z,.32,.42,.32,Q0,[1,.7,.3],2.4,1);for(const a of[-1,1])for(const b of[-1,1])box(x+a*.17,y+.33,z+b*.17,.05,.44,.05,Q0,[.2,.22,.28]);box(x,y+.58,z,.42,.1,.42,Q0,[.22,.24,.3]);box(x,y+.68,z,.2,.1,.2,Q0,[.2,.22,.28])}
 const st=[];for(const a of arrows){if(t<a.tf||(!a.stick&&t>a.th+.02)||(S.shot(t)===3&&a.tf<3.3)||t>16)continue;if(t>S.K.fall&&Math.abs(a.to[2]+53)<5)continue;const u=clamp((t-a.tf)/(a.th-a.tf));_v.set(a.to[0]-a.from[0],a.to[1]-a.from[1],a.to[2]-a.from[2]).normalize();_q.setFromUnitVectors(new T.Vector3(0,0,1),_v);const w=t>a.th?Math.sin((t-a.th)*70)*.12*Math.exp(-(t-a.th)*9):0;if(w){_e.set(w,w*.6,0);_q.multiply(new T.Quaternion().setFromEuler(_e))}
  const x=lerp(a.from[0],a.to[0],u),y=lerp(a.from[1],a.to[1],u),z=lerp(a.from[2],a.to[2],u);const q=_q.clone();const d=new T.Vector3(0,0,1).applyQuaternion(q);const at=(o,c,sx,sy,sz,em=0)=>box(x-d.x*o,y-d.y*o,z-d.z*o,sx,sy,sz,q,c,em,.5);
  at(.45,[.55,.4,.24],.055,.055,.9);at(.02,[.75,.75,.78],.13,.13,.12);at(.86,[.95,.95,.97],.3,.045,.24,.25);at(.86,[.95,.95,.97],.045,.3,.24,.25);at(.72,[.8,.8,.84],.2,.045,.1,.2);
  if(u<1&&u>.02){const L=Math.min(5.5,44*(t-a.tf));for(let j=0;j<6;j++)box(x-d.x*(1+L*(j+.5)/6),y-d.y*(1+L*(j+.5)/6),z-d.z*(1+L*(j+.5)/6),.05*(1-j/7),.05*(1-j/7),L/6,q,[1,.9,.75],1.9*(1-j/6),.5)}}
 // plate
 const pl=S.plate(t);if(t<S.K.fall)box(1.45,.055-pl*.045,-52.0,1.05,.1,.95,Q0,[.8,.56,.1],.0+pl*1.1*Math.exp(-(t-S.K.click)*5),.7);
 // fish
 if(t<11.32){const b=.0+Math.sin(t*2.4)*.12;_q.setFromEuler(_e.set(0,Math.sin(t*1.1)*.7+.3,.35));fish(.5,1.75+b,-53.1,_q.clone(),1.9,0,.12)}
 else if(t<S.K.fall+.25){const u=smooth((t-11.32)/.22);_q.setFromEuler(_e.set(lerp(0,-.55,u),lerp(.3,.12,u),lerp(.35,0,u)));let by=0;for(const b of S.K.bites){const d=t-b+.17;if(d>0&&d<.3)by+=.4*Math.sin(d/.3*Math.PI)}const fall=t>S.K.fall?-9*(t-S.K.fall)**2:0;fish(.42,lerp(1.75,.24,u)+by+fall,lerp(-53.1,-51.15,u),_q.clone(),lerp(1.9,.92,u),t<11.32?0:Math.min(1.1,S.fishEaten(t)*1.12),.05)}
 if(t>S.K.pop-.0){const u=t-S.K.pop;const y=LAVA+.9+Math.max(0,.9*Math.sin(clamp(u/.5)*Math.PI)*(u<.5?1:0))+.08+Math.sin(t*4)*.05;_q.setFromEuler(_e.set(-1.35,.1*Math.sin(t*2),.5+u*.25));if(u>.12)fish(2.35,y+.1,-51.2,_q.clone(),1.5,1.1,.25)}
 // debris
 for(const m of dyn){const c=S.crumble(m.userData);const u=t-c;if(u>0&&u<1.4){const b=m.userData;for(let j=0;j<5;j++){_q.setFromEuler(_e.set(u*6*h2(j,b.z),u*5*h2(b.x,j),0));box(b.x+.5+(h3(j,b.x,b.z)-.5)*(1+u*1.6),-.4+1.6*u*h2(j,b.x)-8*u*u,b.z+.5+(h3(b.x,j,b.z)-.5)*(1+u*1.6),.14,.14,.14,_q.clone(),[.5,.48,.46],0,.4)}}}
}
async function loadImg(u){const i=new Image();i.src=u;await i.decode();return i}
let headLoaded=0;const catMeta=await(await fetch('/catmeta.json')).json().catch(()=>null);
async function draw(n){const t=n/S.FPS;const s=S.cam(t);setCam(cam,s);const cut=n===0||S.shot(t)!==S.shot((n-1)/S.FPS);
 const VP=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);uIV.value.copy(VP).invert();
 const pc=new T.PerspectiveCamera(60,W/H,.1,150);setCam(pc,cut?s:S.cam(t-1/S.FPS));uPV.value.multiplyMatrices(pc.projectionMatrix,pc.matrixWorldInverse);mbU.mb.value=cut?0:1;
 G.uT.value=t;G.uCam.value.copy(cam.position);G.uFl.value=.93+.05*Math.sin(t*11)+.04*Math.sin(t*17.3+1);
 const c=S.cat(t);const cm=catMeta&&catMeta[n];if(cm)Object.assign(c,cm);
 if(c.vis){let im;try{im=await loadImg(`/cat/${String(n).padStart(4,'0')}.webp`)}catch(e){im=await loadImg('/ph.webp')}catTex.image=im;catTex.dispose();catTex.needsUpdate=true}
 if(!headLoaded){headTex.image=await loadImg('/headblk.png');headTex.needsUpdate=true;headLoaded=1}
 // cat billboard basis
 const big=t<S.K.cut1?1.12:t<S.K.cut3?1:t<11.38?1.24:1;const SZ=(c.S||3.2)*big,F=new T.Vector3();cam.getWorldDirection(F);let up=new T.Vector3(0,1,0).applyQuaternion(cam.quaternion),rt3=new T.Vector3(1,0,0).applyQuaternion(cam.quaternion);
 if(!c.lie){const w=new T.Vector3(0,1,0);up.lerp(w,.45).normalize();rt3.crossVectors(F,up).normalize()}
 const ca=Math.cos(c.rot),sa=Math.sin(c.rot);const X=rt3.clone().multiplyScalar(ca).addScaledVector(up,sa).multiplyScalar(SZ*c.sx*(c.flip?-1:1)),Y=up.clone().multiplyScalar(ca).addScaledVector(rt3,-sa).multiplyScalar(SZ*c.sy);
 const ax=c.ax??.5,ay=c.ay??.07;const A=new T.Vector3(c.x,c.y,c.z);
 const mid=(c.mid??1.0)*big; // rotate about body centre
 if(c.rot&&!c.lie)A.add(up.clone().multiplyScalar(mid)).sub(up.clone().multiplyScalar(ca*mid)).add(rt3.clone().multiplyScalar(sa*mid));
 CU.uA.value.copy(A);CU.uX.value.copy(X);CU.uY.value.copy(Y);CU.uAn.value.set(ax,ay);CU.uBias.value=c.lie?.2:.75;
 const li=world.lightAt(c.x,Math.max(0,c.y)+.4,c.z);CU.uLi.value.set(li[0],li[1]);CU.uSd.value=1;CU.uGl.value=t>S.K.drop?clamp((t-S.K.drop)/(S.K.splash-S.K.drop))*.9:0;
 let hu=0;for(const h of S.HITS)if(t>=h)hu=Math.max(hu,(h===S.K.hit?1:.4)*Math.exp(-(t-h)*(h===S.K.hit?5:9)));CU.uHurt.value=hu*(t<11?1:0);
 const sv=new T.Vector3().copy(SUN);const sxv=sv.dot(rt3),syv=sv.dot(up);CU.uSunV.value.set(sxv*ca+syv*sa,-sxv*sa+syv*ca).normalize();
 // shadow caster: vertical plane facing the sun azimuth
 const sr=new T.Vector3(SUN.z,0,-SUN.x).normalize();if(sr.dot(rt3)<0)sr.negate();const uy=c.lie?new T.Vector3(0,0,-1):new T.Vector3(0,1,0);if(c.lie)sr.set(1,0,0);SU.uA.value.copy(A);SU.uX.value.copy(sr).multiplyScalar(ca).addScaledVector(uy,sa).multiplyScalar(SZ*c.sx);SU.uY.value.copy(uy).multiplyScalar(ca).addScaledVector(sr,-sa).multiplyScalar(SZ*c.sy);
 catMesh.visible=catSh.visible=!!c.vis;G.uCat.value.set(c.x,Math.max(c.y,-.2),c.z-.05,c.vis?1:0);G.uCatR.value=(c.cr||.85);
 // flash light from latest dispenser
 let fl=null;for(const a of arrows)if(t>=a.tf&&t<a.tf+.15&&(!fl||a.tf>fl.tf))fl=a;fl?G.uFlash.value.set(fl.from[0]-fl.s,fl.from[1],fl.from[2],1.6*(1-(t-fl.tf)/.15)):G.uFlash.value.set(0,-99,0,0);
 // dynamic blocks
 for(const m of dyn){const b=m.userData,u=t-S.crumble(b);if(u<=0){m.position.set(b.x+.5,b.y+.5,b.z+.5);m.rotation.set(0,0,0);if(u>-.28&&b.z<-45){const j=.05*(1+u/.28);m.position.x+=Math.sin(t*90+b.x)*j;m.position.y+=Math.sin(t*110+b.z)*j*.6}m.scale.setScalar(1);m.visible=true}else{m.position.set(b.x+.5+(h2(b.x,b.z)-.5)*u*1.5,b.y+.5-9*u*u,b.z+.5+(h2(b.z,b.x)-.5)*u*1.5);m.rotation.set(u*(h2(b.x,b.z+1)-.5)*7,u*(h2(b.x+1,b.z)-.5)*5,u*(h2(b.z,b.x+2)-.5)*7);m.scale.setScalar(.985);m.visible=m.position.y>LAVA-.2}}
 for(const m of placed){const p=m.userData,u=t-p.t;m.visible=u>=0&&t<15;const s=u<.12?lerp(1.25,1,u/.12):1;m.scale.setScalar(s);let y=-.5;const cu=t-(p.t+1.0+(p.z+43)*-.12);if(cu>0)y-=9*cu*cu;m.position.set(p.x,y,p.z+.5);m.rotation.set(cu>0?cu*3:0,0,cu>0?cu*2:0)}
 lava.material.uniforms.uSpl.value.set(.8,-52.1,t>S.K.splash?t-S.K.splash:0);
 {const u=t-S.K.pop;headM.visible=u>0;if(u>0){const hop=u<.55?Math.sin(u/.55*Math.PI)*2.2:0;const b=u>.55?Math.exp(-(u-.55)*5)*.25*Math.sin((u-.55)*22):0;const sc2=1.75*(u<.12?u/.12:1);headM.scale.setScalar(sc2);headM.position.set(.6,LAVA+.9+hop+.18-b+Math.sin(t*3.4)*.05,-52.4);headM.rotation.set(-Math.PI/2+.22+.06*Math.sin(t*2.7),0,0);headM.rotation.order='XZY';headM.rotation.z=(u<.55?(1-u/.55)*5:0)+.09*Math.sin(t*2.2)}}
 boxesFor(t,cam);for(const a of[iA,iB,iC,iD])a.needsUpdate=true;bg.instanceCount=nb;
 pAdd.userData.n=pAlp.userData.n=0;particles(t,cam,c);
 // sort alpha particles back-to-front
 {const g=pAlp.geometry.attributes,n=pAlp.userData.n;const o=[...Array(n).keys()].map(i=>[i,(g.pa.array[i*4]-cam.position.x)*F.x+(g.pa.array[i*4+1]-cam.position.y)*F.y+(g.pa.array[i*4+2]-cam.position.z)*F.z]).sort((a,b)=>b[1]-a[1]);for(const k of['pa','pb','pc']){const s0=g[k].array.slice(0,n*4);o.forEach(([i],j)=>{for(let q=0;q<4;q++)g[k].array[j*4+q]=s0[i*4+q]})}}
 for(const P of[pAdd,pAlp]){P.geometry.instanceCount=P.userData.n;for(const k of['pa','pb','pc'])P.geometry.attributes[k].needsUpdate=true}
 beam.material.uniforms.uA.value=t>11.3?Math.max(0,.12*(1-(t-11.3)*1.4)):.12;beam.visible=beam2.visible=t<12.1;beam.material.uniforms.uA.value*=S.shot(t)===1?.8:1;
 // shadow
 const ctr=new T.Vector3().copy(cam.position).addScaledVector(F,9);ctr.y=0;const tx2=38/SM;const sq=new T.Quaternion();sc.position.set(0,0,0);sc.up.set(0,1,0);sc.lookAt(SUN.clone().negate());sc.updateMatrixWorld();const lc=ctr.clone().applyQuaternion(sc.quaternion.clone().invert());lc.x=Math.round(lc.x/tx2)*tx2;lc.y=Math.round(lc.y/tx2)*tx2;lc.applyQuaternion(sc.quaternion);sc.position.copy(lc).addScaledVector(SUN,45);sc.updateMatrixWorld();G.uSMat.value.multiplyMatrices(sc.projectionMatrix,sc.matrixWorldInverse);
 G.uSh.value=null;R.setRenderTarget(sh);R.clear();const keep=boxes.material;lava.visible=false;boxes.visible=false;scene.overrideMaterial=depM;R.render(scene,sc);scene.overrideMaterial=null;boxes.visible=true;boxes.material=depB;const vis=[];scene.children.forEach(o=>{if(o!==boxes&&o.visible){o.visible=false;vis.push(o)}});R.render(scene,sc);vis.forEach(o=>o.visible=true);boxes.material=keep;lava.visible=true;R.render(shCat,sc);G.uSh.value=sh.depthTexture;
 // main
 R.setRenderTarget(rt);R.setClearColor(0x000000,0);R.clear();skyM.uniforms.iv.value=uIV.value;pm.material=skyM;R.render(ps,oc);R.clearDepth();R.render(scene,cam);R.render(catS,cam);R.render(trans,cam);
 // post
 pass(volM,volT[0]);uS.value=volT[0].texture;uDir.value.set(1.2/volT[0].width,0);pass(blM,volT[1]);uS.value=volT[1].texture;uDir.value.set(0,1.2/volT[0].height);pass(blM,volT[0]);
 mbU.ap.value=c.dof??(S.shot(t)===1?26:(t>11.3&&t<S.K.fall+.1)?30:t<S.K.cut3?9:4)*W/1080;const fp=S.shot(t)===1?new T.Vector3(.5,1.7,-53):c.vis?new T.Vector3(c.x,c.y+.8,c.z):new T.Vector3(.6,-3.8,-52.3);mbU.foc.value=Math.max(1,fp.sub(cam.position).dot(F));pass(mbM,mbT);
 uS.value=mbT.texture;for(let i=0;i<6;i++){uPx.value.set(.75/(W>>i),.75/(H>>i));uTh.value=i===0?1.15:0;if(i)uS.value=B[i-1][0].texture;pass(dnM,B[i][0])}
 let pr=B[5][0];for(let i=4;i>=0;i--){uS.value=pr.texture;uB2.value=B[i][0].texture;uPx.value.set(.5/B[i][0].width,.5/B[i][0].height);uK.value=.95;pass(upM,B[i][1]);pr=B[i][1]}
 drawUI(uiC,S.ui(t),t);uiT.needsUpdate=true;fU.t.value=(n%97)*.13;fU.hurt.value=hu*(t<11?1:0)*.9;fU.ex.value=1;fU.wh.value=t>=S.K.splash&&t<S.K.splash+.2?.3*(1-(t-S.K.splash)/.2):0;pass(fM,null);
}
const skyM=pmk(`uniform mat4 iv;void main(){vec4 a=iv*vec4(vu*2.-1.,-1.,1.),b=iv*vec4(vu*2.-1.,1.,1.);vec3 r=normalize(b.xyz/b.w-a.xyz/a.w);vec3 c=mix(vec3(.42,.18,.08),vec3(.2,.085,.055),smoothstep(-.05,.65,r.y));c+=vec3(.9,.5,.25)*pow(max(0.,dot(r,normalize(vec3(-.42,.8,.34)))),6.)*.6;o=vec4(c,0.);}`,{iv:{value:null}});
window.frame=async n=>{await draw(n);R.getContext().finish();return true};
window.grab=async(n,q=.97)=>{await window.frame(n);const b=await new Promise(r=>cv.toBlob(r,'image/jpeg',q));await fetch('/out/'+String(n).padStart(4,'0')+'.jpg',{method:'POST',body:b});return b.size};
window.ready=true;
