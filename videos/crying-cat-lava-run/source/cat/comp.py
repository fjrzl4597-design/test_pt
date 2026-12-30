import cv2,json,sys,os,numpy as np,glob
from headlib import face,CEN,WID
from scipy.ndimage import gaussian_filter1d
CL=json.load(open('cat.json'));N=1024
# head keys: frame:(cx,cy,ang)  | w: overlay width | up: vertical offset | ppb: px per block | S blocks/canvas
H={
'sit':dict(w=262,ppb=290,S=2.7,k={0:(342,146,-8),3:(333,149,-4),6:(318,150,0),12:(304,150,2),20:(300,168,2),34:(270,205,-6),60:(296,205,8),64:(289,200,6),100:(272,174,8),110:(268,180,5),128:(224,214,-6),134:(233,198,-4),140:(248,200,4),146:(256,238,4),152:(240,298,4),158:(230,288,0)}),
'stand':dict(w=345,ppb=520,S=3.7,k={8:(549,606,2),16:(518,545,2),24:(504,500,0),32:(486,480,0),40:(495,498,0),78:(473,525,0),84:(473,508,0),90:(495,458,4),96:(508,405,6),102:(518,346,8),108:(565,372,6),114:(576,458,6),120:(625,512,8),126:(616,502,6),132:(592,472,8),142:(612,440,10)}),
'back':dict(w=330,ppb=350,S=3.5,k={2:(619,480,6),8:(675,480,8),14:(735,440,8),20:(835,395,10),26:(890,405,10),32:(872,425,8),38:(800,435,8),44:(775,415,6),50:(850,440,6),56:(950,440,6),60:(955,430,6),64:(900,440,6)}),
'roll':dict(w=330,ppb=350,S=3.5,k={24:(662,312,0),30:(525,360,90),36:(245,415,178),42:(222,400,185),48:(312,370,200),54:(360,360,232),60:(600,370,272),66:(680,372,295),72:(630,395,332),78:(437,350,368),84:(355,380,342),90:(378,385,343),96:(365,395,348),102:(358,385,355),108:(402,365,367),112:(405,370,370)}),
'top':dict(w=315,ppb=330,S=3.6,k={6:(690,765,130),12:(660,790,150),18:(574,690,180),24:(574,853,177),30:(468,920,160),36:(440,905,158),42:(568,845,185),48:(660,722,250),54:(690,620,325),60:(715,520,357),66:(735,475,362),72:(735,510,364),80:(720,580,370)}),
'trot':dict(w=310,ppb=440,S=3.5,k={2:(1015,590,4),8:(1010,585,4),14:(935,625,8),20:(1095,620,8),26:(1180,570,2),32:(1108,550,2),38:(1030,505,-2),44:(965,480,-4),50:(1000,540,0),56:(1110,540,2),60:(1200,548,3),64:(1228,556,3)}),
}
def interp(k,f):
  K=sorted(k);A=np.array([k[q] for q in K],float);return [np.interp(f,K,A[:,i]) for i in range(3)]
def grade(c,im):
  im=im.astype(np.float32)
  b,g,r=im[...,0],im[...,1],im[...,2]
  if c=='sit':o=im*np.array([.95,1.,1.045],np.float32)
  elif c in('stand','top'):
    l=.2*r+.25*g+.55*b;sat=np.clip((r-b)/np.maximum(r,1),0,1);l=l*(1-.42*np.clip(sat*1.7-.18,0,1)*(1.0 if c=='stand' else .55))
    if c=='top':l=np.clip((l-20)*1.32,0,255)
    o=l[...,None]*np.array([.89,.97,1.03],np.float32)*(1-.1)+im*.1
  elif c=='back':
    l=.2*r+.25*g+.55*b;sat=np.clip((r-b)/np.maximum(r,1),0,1);l=l*(1-.5*np.clip(sat*2.2-.15,0,1));st=.5+.5*np.sin(cv2.GaussianBlur(l,(0,0),9)*.55+np.mgrid[0:l.shape[0],0:l.shape[1]][1]*.05);l=np.clip((l-46)*2.75,4,238)*(1-.16*st*np.clip(sat*3-.2,0,1));l=l*.88+36;l=l+(l-cv2.GaussianBlur(l,(0,0),4))*.9+cv2.GaussianBlur(np.random.default_rng(2).normal(0,1,l.shape).astype(np.float32),(0,0),1.3,sigmaY=3)*14;o=l[...,None]*np.array([.85,.96,1.08],np.float32)
  else:
    l=.25*r+.45*g+.3*b;o=l[...,None]*np.array([.93,.985,1.05],np.float32)*.68+im*.32
    if c=='trot':o=np.clip((o-8)*1.35,0,245)
    if c=='roll':o=255*np.power(np.clip(o/255,0,1),.62)*.86
  return np.clip(o,0,255)
_c={}
def key(im):
  im=im.astype(np.float32);b,g,r=cv2.split(im);k=g-np.maximum(b,r);a=np.clip(1-(k-6)/44,0,1);g=np.minimum(g,np.maximum(b,r)*1.0+1);a=np.clip((a-.1)/.85,0,1);return cv2.merge([b,g,r]),a
DIS=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
def flow(a,b):return DIS.calc(cv2.cvtColor(a,cv2.COLOR_BGR2GRAY),cv2.cvtColor(b,cv2.COLOR_BGR2GRAY),None)
def warp(i,f,s=1.):
  h,w=f.shape[:2];Y,X=np.mgrid[0:h,0:w].astype(np.float32);return cv2.remap(i,X+f[...,0]*s,Y+f[...,1]*s,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
def raw(c,n):return cv2.imread(f'raw/{c}/{n:04d}.png')
def matte(c,n):
  p=f'mat/{c}/{n:04d}.png'
  if os.path.exists(p):return cv2.imread(p,0).astype(np.float32)/255
  lo=n-1;hi=n+1
  while lo>=0 and not os.path.exists(f'mat/{c}/{lo:04d}.png'):lo-=1
  while hi<300 and not os.path.exists(f'mat/{c}/{hi:04d}.png'):hi+=1
  M=[];c0=raw(c,n)
  for q in(lo,hi):
    if 0<=q<300:M.append(warp(matte(c,q),flow(c0,raw(c,q))))
  return sum(M)/len(M)
def frame(c,n):
  k=(c,n)
  if k not in _c:
    if len(_c)>10:_c.pop(next(iter(_c)))
    im=raw(c,n)
    if c=='sit':col,a=key(im)
    else:
      col=im.astype(np.float32);a=np.clip((matte(c,n)-.06)/.88,0,1)
      if c=='trot':a*=1-cv2.dilate(((im[...,1].astype(int)-im[...,2])>45).astype(np.uint8),np.ones((9,9)))
      if c=='roll':a*=np.clip((np.arange(a.shape[1])-2)/40,0,1)[None]
    # keep the main blob
    nl,l,st,_=cv2.connectedComponentsWithStats((a>.3).astype(np.uint8));
    if nl>2:
      keep=np.isin(l,[i for i in range(1,nl) if st[i,4]>.04*st[1:,4].max()]).astype(np.uint8);a*=cv2.dilate(keep,np.ones((15,15)))
    # decontaminate edges with interior colour
    core=(cv2.erode(a,np.ones((5,5)),iterations=2)>.97).astype(np.float32);bc=cv2.GaussianBlur(col*core[...,None],(0,0),6);bw=cv2.GaussianBlur(core,(0,0),6)[...,None];fill=bc/np.maximum(bw,1e-3);mm=np.where(bw>.01,1-cv2.GaussianBlur(core,(0,0),1.5)[...,None],0)*.75
    if c!='sit':col=col*(1-mm)+fill*mm
    _c[k]=(grade(c,col),a,im)
  return _c[k]
def body(c,f):
  n=int(np.floor(f));u=f-n
  if u<.12 or u>.88 or c in('back',):return frame(c,int(round(f)))[:2]
  A=frame(c,n);B=frame(c,n+1);fab=flow(A[2],B[2]);fba=flow(B[2],A[2])
  pa=np.dstack([A[0]*A[1][...,None],A[1]]).astype(np.float32);pb=np.dstack([B[0]*B[1][...,None],B[1]]).astype(np.float32)
  r=warp(pa,fba,u)*(1-u)+warp(pb,fab,1-u)*u;return r[...,:3]/np.maximum(r[...,3:],1e-3),r[...,3]
_an={}
def anchors(c):
  if c in _an:return _an[c]
  p=f'anc_{c}.npy'
  if os.path.exists(p):_an[c]=np.load(p);return _an[c]
  fs=sorted(H[c]['k']);R=np.arange(fs[0],fs[-1]+1);o=[]
  for n in R:
    if c=='sit':o.append((290,548));continue
    a=(matte(c,n) if (n%2==0) else (matte(c,n-1)))>.5;ys=np.where(a.any(1))[0];y1=ys.max();xs=np.where(a)[1]
    if c=='top':yy,xx=np.where(a);o.append((xx.mean(),yy.mean()))
    elif c=='stand':
      b=a[int(y1-.12*(y1-ys.min())):y1];o.append((np.where(b)[1].mean(),y1))
    else:o.append((xs.mean(),y1))
  o=np.array(o,float);s={'back':3,'stand':3,'roll':4,'top':4,'trot':2.5,'sit':1}[c];o=np.column_stack([gaussian_filter1d(o[:,i],s) for i in(0,1)])
  o=np.column_stack([R,o]);np.save(p,o);_an[c]=o;return o
def make(n):
  s=CL[n]
  if not s['vis']:return None
  c=s['clip'];h=H[c];K=sorted(h['k']);f=float(np.clip(s['f'],K[0],K[-1]))
  if c not in('sit',):f=min(f,K[-1])
  an=anchors(c);ax=np.interp(f,an[:,0],an[:,1]);ay=np.interp(f,an[:,0],an[:,2])
  col,a=body(c,f);cx,cy,ang=interp(h['k'],f)
  sc=N/(h['S']*h['ppb']);tx=N*.5;ty=N*(.5 if c=='top' else .93)
  M=np.array([[sc,0,tx-ax*sc],[0,sc,ty-ay*sc]],np.float32)
  pm=np.dstack([col*a[...,None],a]).astype(np.float32);B=cv2.warpAffine(pm,M,(N,N),flags=cv2.INTER_CUBIC if sc>1 else cv2.INTER_AREA)
  hx,hy=cx*sc+M[0,2],cy*sc+M[1,2];t=n/30
  # head has its own floppy lag
  ang+=4.5*np.sin(t*13+1)*(c in('back','trot'))+3*np.sin(t*21)*(c in('top','roll'))+ (2.2*np.sin(t*17) if c=='stand' else 0)
  if s.get('lookup'):hy-=16*s['lookup'];ang-=6*s['lookup']
  w=h['w']*sc*(1+.05*s['puff']);z=w/WID;th=np.deg2rad(ang);ca,sa=np.cos(th)*z,np.sin(th)*z
  Mh=np.array([[ca,-sa,hx-ca*CEN[0]+sa*CEN[1]],[sa,ca,hy-sa*CEN[0]-ca*CEN[1]]],np.float32)
  fc,fa=face(t,s['open'],s['blink'],s['puff'],1);hd=np.dstack([fc*fa[...,None],fa]).astype(np.float32)
  if z<.5:q=max(z*1.3,.2);hd=cv2.resize(hd,None,fx=q,fy=q,interpolation=cv2.INTER_AREA);Mh[:,:2]/=q
  Hd=cv2.warpAffine(hd,Mh,(N,N),flags=cv2.INTER_LINEAR);Hd=np.clip(Hd,0,None)
  # remove original head parts poking out above the new one
  Y,X=np.mgrid[0:N,0:N].astype(np.float32);dx,dy=X-hx,Y-hy;ux,uy=np.sin(th),-np.cos(th);al=dx*ux+dy*uy;la=dx*np.cos(th)+dy*np.sin(th);r=np.hypot(dx,dy)
  er=np.clip((w*.63-r)/(w*.05),0,1)*np.clip((al+w*.05)/(w*.08),0,1)
  if c=='stand':er*=np.clip((w*.47-la)/(w*.05),0,1)
  if c=='back':er*=np.clip((la+w*.30)/(w*.06),0,1)
  if c in('roll','top'):er*=(1 if abs((ang+180)%360-180)<40 and c=='roll' else 0)*np.clip((al-w*.18)/(w*.06),0,1)*np.clip((w*.56-r)/(w*.05),0,1)
  if c=='sit':er*=np.clip((w*.4-np.abs(la))/(w*.05),0,1)*np.clip((w*.52-r)/(w*.05),0,1)
  B*=(1-er)[...,None]
  # soft contact shade from the head on the body
  sh=cv2.GaussianBlur(np.roll(Hd[...,3],int(w*.05),axis=0),(0,0),w*.045);B[...,:3]*=(1-.38*np.clip(sh,0,1))[...,None]
  o=Hd+B*(1-np.clip(Hd[...,3:],0,1));A=np.clip(o[...,3:],0,1);rgb=o[...,:3]/np.maximum(A,1e-3)
  # bleed colour under transparent pixels for clean mip-maps
  bl=cv2.GaussianBlur(o,(0,0),9);rgb=np.where(A>.02,rgb,bl[...,:3]/np.maximum(bl[...,3:],1e-3))
  cv2.imwrite(f'../app/pub/cat/{n:04d}.webp',np.dstack([np.clip(rgb,0,255),A*255]).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,96])
  return 1
def meta():
  m=[]
  for s in CL:
    if not s['vis']:m.append({});continue
    c=s['clip'];m.append(dict(S=H[c]['S'],ay=.5 if c=='top' else .07,mid={'sit':.8,'stand':1.1,'back':.6,'roll':.55,'top':0,'trot':.55}[c],cr={'sit':.8,'stand':.7,'back':1.0,'roll':1.35,'top':1.2,'trot':1.2}[c]))
  json.dump(m,open('../app/pub/catmeta.json','w'))
if __name__=='__main__':
  meta();cv2.setNumThreads(1)
  R=eval(sys.argv[1])
  if len(sys.argv)>2:
    from multiprocessing import Pool
    for c in set(CL[n]['clip'] for n in R if CL[n]['vis']):anchors(c)
    with Pool(int(sys.argv[2])) as p:p.map(make,R,chunksize=6)
  else:
    for n in R:make(n)
