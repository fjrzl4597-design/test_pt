import cv2,numpy as np
SRC='/root/.claude/uploads/5d40c162-e272-53bc-b140-2f0c98eb23a4/d035261a-image.jpg'
rng=np.random.default_rng(3)
K=1
def build():
  s=cv2.imread(SRC).astype(np.float32);h,w=s.shape[:2]
  mx=s.max(2);mn=s.min(2);bg=((mn>228)&(mx-mn<10)).astype(np.uint8)
  ff=np.zeros((h+2,w+2),np.uint8);t=bg.copy()
  for p in((2,2),(w-3,2),(2,h-3),(w-3,h-3),(60,300),(650,300)):
    if t[p[1],p[0]]==1:cv2.floodFill(t,ff,p,2)
  fg=(t!=2).astype(np.uint8);fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,np.ones((5,5)));n,l,st,_=cv2.connectedComponentsWithStats(fg);fg=(l==1+np.argmax(st[1:,4])).astype(np.float32)
  fg=cv2.erode(fg,np.ones((3,3)),iterations=4)
  # bleed colour outwards from the safe interior
  c=s*fg[...,None];a=fg.copy();acc=c.copy();wa=a.copy()
  for r in(3,7,15,31,61):
    bc=cv2.blur(c,(r,r));ba=cv2.blur(a,(r,r));m=(wa<.01)&(ba>1e-3);acc[m]=(bc[m]/ba[m][:,None]);wa[m]=1
  pad=90;acc=cv2.copyMakeBorder(acc,pad,0,40,40,cv2.BORDER_REFLECT);fg=cv2.copyMakeBorder(fg,pad,0,40,40,cv2.BORDER_CONSTANT)
  acc=cv2.resize(acc,None,fx=K,fy=K,interpolation=cv2.INTER_CUBIC)
  # mild sharpen + fine fur grain so the low-res face sits with HD bodies
  bl=cv2.GaussianBlur(acc,(0,0),3);acc=acc+(acc-bl)*.55
  H,W=acc.shape[:2];Y,X=np.mgrid[0:H,0:W].astype(np.float32);x=X/K-40;y=Y/K-pad   # photo coords
  g=rng.normal(0,1,(H,W)).astype(np.float32);ang=np.arctan2(y-250,x-372)
  k=np.zeros((13,13),np.float32);k[:,6]=1/13;gv=cv2.filter2D(g,-1,k);gh=cv2.filter2D(g,-1,k.T);gr=cv2.GaussianBlur(np.where(np.abs(np.sin(ang))>.7,gv,gh),(0,0),.8);
  em=np.minimum(np.hypot((x-290)/38,(y-212)/34),np.hypot((x-442)/38,(y-197)/34));em=np.minimum(em,np.hypot((x-372)/36,(y-280)/52));acc+=(gr/gr.std()*3.2*np.clip(em-1,0,1))[...,None]
  # head outline: dome + low ears + cheeks (polar profile in photo coords)
  cx,cy=368,218
  P=np.array([[368,8],[430,14],[478,34],[522,2],[572,-14],[584,52],[572,118],[560,176],[566,232],[562,286],[536,330],[486,362],[430,382],[372,388],[316,382],[262,366],[222,334],[200,286],[192,232],[180,178],[156,120],[132,60],[134,-8],[190,6],[236,36],[268,28],[312,12]],np.float32)
  # smooth closed curve
  n=len(P);T=np.linspace(0,n,900,endpoint=False);i=T.astype(int);f=(T-i)[:,None];p0,p1,p2,p3=P[(i-1)%n],P[i%n],P[(i+1)%n],P[(i+2)%n]
  C=.5*((2*p1)+(-p0+p2)*f+(2*p0-5*p1+4*p2-p3)*f**2+(-p0+3*p1-3*p2+p3)*f**3)
  m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.round((C+[40,pad])*K).astype(np.int32)],255)
  d=cv2.distanceTransform(m,cv2.DIST_L2,5)/K;
  # fur-ragged edge: strands
  st=cv2.GaussianBlur(rng.normal(0,1,(1,720)).astype(np.float32),(0,0),1.1)[0];st=(st-st.min())/(np.ptp(st));Af=((ang/np.pi+1)*360+3*np.sin(d*.35));A0=np.floor(Af).astype(int);fr=Af-A0;edge=(st[A0%720]*(1-fr)+st[(A0+1)%720]*fr)*15
  bot=np.clip((y-300)/60,0,1);soft=9+bot*34
  al=np.clip((d-edge)/soft,0,1);al=al*al*(3-2*al)
  # stretch the crown a little upward so the cropped top becomes a dome
  my=y.copy();u=np.clip((86-y)/86,0,1.2);my=np.where(y<86,86-(86-y)*.44,y);mapy=(my+pad)*K;mapx=X.copy()
  # ears: tuck sampling inward where the photo ends
  xl=140+np.clip(y,0,400)*.16;mapx=np.where(x<xl+16,(xl+16+(xl+16-x)*.35+40)*K,mapx);mapx=np.where(x>540,(540-(x-540)*.35+40)*K,mapx)
  col=cv2.remap(acc,mapx.astype(np.float32),mapy.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
  # inner-ear hint + ear edge shading for structure
  for ex,ey,sx in((166,74,1),(548,68,-1)):
    e=np.exp(-(((x-ex)/20)**2+((y-ey)/32)**2)*1.2)[...,None];col=col*(1-.45*e)+np.array([120,128,176],np.float32)*.45*e
  rim=np.clip(1-d/26,0,1)[...,None];col*=1-.2*rim*(1-bot[...,None])
  return np.clip(col,0,255),al,(x,y)
COL,AL,(PX,PY)=build()
EYES=((290,212,36,33),(442,197,34,32))
def _lid():
  sm=cv2.resize(COL,None,fx=1/K,fy=1/K,interpolation=cv2.INTER_AREA).astype(np.uint8);m=np.zeros(sm.shape[:2],np.uint8)
  for ex,ey,rx,ry in EYES:cv2.ellipse(m,(ex+40,ey+90),(int(rx*1.25),int(ry*1.25)),0,0,360,255,-1)
  p=cv2.inpaint(sm,m,9,cv2.INPAINT_TELEA);p=cv2.resize(p.astype(np.float32),(COL.shape[1],COL.shape[0]),interpolation=cv2.INTER_CUBIC);p=cv2.GaussianBlur(p,(0,0),3)
  hf=COL-cv2.GaussianBlur(COL,(0,0),4);return p*.9+np.roll(hf,62*K,axis=0)*.9
LIDC=_lid()
def face(t,opn=0,blink=0,puff=0,cry=1):
  c=COL.copy();x,y=PX,PY
  # tears: pooled wet line + running drops with highlight
  if cry:
    for side,(sx,sy,dx) in enumerate(((282,240,-16),(456,226,10))):
      for j in range(2):
        u=(t*.75+j*.5+side*.27)%1;ty=sy+u*u*105;tx=sx+dx*np.sin(u*1.5);r=7.5*(1-.25*u);e=((x-tx)/r)**2+((y-ty)/(r*(1.35 if 1 else 1)))**2
        a=np.clip(1.25-e,0,1)[...,None]*min(1,(1-u)*5);c=c*(1-.38*a)+np.array([255,244,232],np.float32)*.38*a
        h=np.exp(-(((x-tx+2.4)/2.3)**2+((y-ty+3)/2.8)**2))[...,None]*min(1,(1-u)*5);c=c*(1-h*.95)+255*h*.95
      tr=np.exp(-((x-sx-dx*np.clip((y-sy)/105,0,1)*.9)/4.2)**2)*np.clip((y-sy)/10,0,1)*np.clip((sy+108-y)/30,0,1);c=c*(1-.2*tr[...,None])+np.array([250,240,232],np.float32)*.2*tr[...,None]
    sh=.5+.5*np.sin(t*7);
    for ex,ey,rx,ry in EYES:
      h=np.exp(-(((x-ex-7)/(4+sh))**2+((y-ey-15)/(3+sh))**2))[...,None];c=c*(1-.6*h)+255*.6*h
  if blink>0:
    for ex,ey,rx,ry in EYES:
      e=((x-ex)/rx)**2+((y-ey)/ry)**2;yy=ey-ry+1.75*ry*blink+5*(1-((x-ex)/rx)**2);m=np.clip((1.25-e)*2.2,0,1)*np.clip((yy-y)/5+.5,0,1)
      sh=1-.25*np.exp(-((y-yy)/14)**2);c=c*(1-m[...,None])+LIDC*sh[...,None]*m[...,None];ln=np.exp(-((y-yy)/2.8)**2)*np.clip((1.0-((x-ex)/rx)**2)*2,0,1)*min(1,blink*3);c=c*(1-.78*ln[...,None])+np.array([34,28,34],np.float32)*.78*ln[...,None]
  al=AL
  if opn>.02 or puff>.02:
    # jaw drop + cheek puff as an image warp, then paint the open mouth
    mx,my=376,317;J=40*opn
    wx=np.exp(-((x-mx)/74)**2);dn=np.clip((y-my)/16,0,1);fall=np.clip(1-(y-my)/120,0,1);sy=y-J*wx*dn*fall
    q=np.zeros_like(x)
    for bx in(306,446):q+=np.exp(-(((x-bx)/46)**2+((y-312)/40)**2))
    sx=x-(x-mx)*.2*puff*np.clip(q,0,1);sy=sy-(y-306)*.16*puff*np.clip(q,0,1)
    M=(((sx+40)*K).astype(np.float32),((sy+90)*K).astype(np.float32));c=cv2.remap(c,*M,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT);al=cv2.remap(al,*M,cv2.INTER_LINEAR)
    if opn>.02:
      hh=6+J*.62;cyy=my+J*.5+1;ww=30-3*opn;e=((x-mx)/ww)**2+((y-cyy)/hh)**2;m=np.clip((1-e)*4,0,1)[...,None]
      ins=np.array([42,26,74],np.float32)*(1-.35*np.clip((cyy-y)/hh,0,1))[...,None];tg=np.clip((1-((x-mx)/(ww*.72))**2-((y-cyy-hh*.55)/(hh*.62))**2)*3,0,1)[...,None];ins=ins*(1-tg)+np.array([140,122,226],np.float32)*tg
      for fx in(-15,15):
        f=np.clip(1-np.abs(x-mx-fx)/4.2-(y-(cyy-hh*.86))/(8+9*opn),0,1)*(y>cyy-hh*.95);f=np.clip(f*3,0,1)[...,None];ins=ins*(1-f)+np.array([232,240,244],np.float32)*f
      ins=ins*(1-.35*np.clip(e,0,1)[...,None])+(np.random.default_rng(1).normal(0,5,x.shape).astype(np.float32))[...,None];m=cv2.GaussianBlur(m[...,0],(0,0),2.4)[...,None];lip=np.clip(1-np.abs(np.sqrt(np.maximum(e,0))-1.06)*7,0,1)[...,None];c=c*(1-.35*lip);c=c*(1-m)+cv2.GaussianBlur(ins,(0,0),1.6)*m
  return np.clip(c,0,255),al
CEN=((368+40)*K,(214+90)*K);WID=400*K
if __name__=='__main__':
  o=[]
  for a in((0,0,0),(1,0,0),(.4,0,0),(0,1,0),(0,.5,0),(0,0,1)):
    c,al=face(.6,*a);o.append(cv2.resize(c*al[...,None]+np.array([60,110,60])*(1-al[...,None]),None,fx=.4,fy=.4))
  cv2.imwrite('head.png',np.vstack([np.hstack(o[:3]),np.hstack(o[3:])]))
