import json,numpy as np,scipy.io.wavfile as wf
from scipy.signal import butter,sosfilt,fftconvolve
R=48000;E=json.load(open('ev.json'));K=E['K'];D=E['DUR'];N=int(D*R)+R;rng=np.random.default_rng(4)
L={n:wf.read(f'n/{n}.wav')[1].astype(np.float64) for n in 'angry bite burp crunch flyby hungry lava lever meow rock shoot sizzle splash stones wood'.split()}
for k in L:L[k]=L[k]/np.abs(L[k]).max()
dry=np.zeros((N,2));wet=np.zeros((N,2))
f=lambda x,t,fc,o=2:sosfilt(butter(o,fc,t,fs=R,output='sos'),x)
def rs(x,r):
  if np.isscalar(r):p=np.arange(0,len(x)-1,r)
  else:p=np.cumsum(r);p=p[p<len(x)-1]
  return np.interp(p,np.arange(len(x)),x)
def cut(n,a,b,fi=.004,fo=.02):
  x=L[n][int(a*R):int(b*R)].copy();i=int(fi*R);o=int(fo*R);x[:i]*=np.linspace(0,1,i);x[-o:]*=np.linspace(1,0,o);return x
def put(x,t,g=1,pan=0,rv=.18):
  i=int(round(t*R));
  if i<0:x=x[-i:];i=0
  x=x[:N-i];th=(pan+1)*np.pi/4;s=np.column_stack([x*np.cos(th),x*np.sin(th)])*g*1.2;dry[i:i+len(x)]+=s;wet[i:i+len(x)]+=s*rv
env=lambda n,a,d:np.minimum(1,np.arange(n)/max(1,a*R))*np.exp(-np.arange(n)/(d*R))
def orb(p,g=1):
  n=int(.32*R);t=np.arange(n)/R;f0=1180*p;x=np.sin(2*np.pi*f0*t+1.6*np.sin(2*np.pi*f0*2.76*t)*np.exp(-t*40))*np.exp(-t*17)+.45*np.sin(2*np.pi*f0*2*t)*np.exp(-t*26)+.18*np.sin(2*np.pi*f0*4.1*t)*np.exp(-t*60);return x*np.minimum(1,t/.001)*.5*g
def pop(p=1,up=1):
  n=int(.11*R);t=np.arange(n)/R;f0=p*(320+(900 if up else -200)*t/.11);return np.sin(2*np.pi*np.cumsum(f0)/R)*np.exp(-t*30)*np.minimum(1,t/.002)
def thud(g=1,fr=95):
  n=int(.3*R);t=np.arange(n)/R;x=np.sin(2*np.pi*np.cumsum(fr*(1+1.3*np.exp(-t*45)))/R)*np.exp(-t*17);z=f(rng.normal(0,1,n),'lowpass',1300)*np.exp(-t*38)*.8;return (x+z)*g
def dust(d,fc=2500):
  n=int(d*R);return f(rng.normal(0,1,n),'bandpass',[350,fc])*env(n,.004,d/4)
def chime(ns,g=1):
  x=np.zeros(int(1.0*R))
  for i,p in enumerate(ns):
    o=orb(p)*1.0;j=int(i*.065*R);x[j:j+len(o)]+=o
  return x*g
# lava bed with camera proximity, hard-muted for the dead-silent beat
la=np.concatenate([L['lava'],L['lava']])[:N];la=f(la,'highpass',45);la=la+f(la,'lowpass',260)*1.3
tt=np.arange(N)/R;g=np.interp(tt,[0,1.45,1.5,2.5,2.55,3.4,4.5,4.9,5.3,8.4,8.9,10,10.8,11.6,14.5,14.58,14.62,15.29,15.34,15.8,16.7,17.0,18.3,18.4],[.0,.2,.12,.12,.2,.2,.24,.4,.24,.26,.42,.42,.24,.1,.08,.06,0,0,.24,.5,.62,.6,.5,0])
lr=np.roll(la,2111);dry+=np.column_stack([la*.8+lr*.2,lr*.8+la*.2])*g[:,None]*.62
rum=f(rng.normal(0,1,N),'lowpass',85)*3.0;dry+=(rum*g*.32)[:,None]
# intro: falling whistle-less drop → land → meow
n=int(.3*R);w=f(rng.normal(0,1,n),'bandpass',[500,2200])*np.linspace(0,1,n)**2;put(w,0,.35)
put(thud(1.0),K['land0'],.95);put(dust(.4),K['land0'],.45);put(L['wood'],K['land0'],.3)
put(cut('meow',.12,1.0,.01,.12),K['land0']+.18,1.15)
# goal shot
put(chime([1,1.26,1.5,2.0]),K['cut1']+.08,.42,rv=.5);n=int(.95*R);sh=(np.sin(2*np.pi*880*np.arange(n)/R)+np.sin(2*np.pi*1108*np.arange(n)/R)*.7+np.sin(2*np.pi*1318*np.arange(n)/R)*.6)*np.sin(np.linspace(0,np.pi,n))**2*(.75+.25*np.sin(np.arange(n)/R*40));put(sh,K['cut1']+.02,.028,rv=.8)
put(dust(.12,4000),K['cut1'],.18);put(dust(.12,4000),K['cut2'],.18)
# arrows
for i,a in enumerate(E['arrows']):
  p=a['x']*.65;q=.9+.25*rng.random();loud=1 if (a['tf']<3.3 or a['hit']) else .55
  put(rs(cut('shoot',0,.3),q),a['tf'],.5*loud,p);put(rs(L['lever'][:int(.12*R)],1.3),a['tf']-.02,.16*loud,p)
  put(rs(cut('flyby',0,.4),.85+.4*rng.random()),max(a['tf']+.03,a['th']-.12),.62*loud,p*.2)
  if a['stick'] or a['hit']:put(rs(L['wood'],.8+.3*rng.random()),a['th'],.62*loud,-p*.2);put(dust(.09,5000),a['th'],.3*loud)
put(rs(cut('hungry',.12,.8),np.linspace(1.35,1.15,int(.8*R))),2.985,1.0)
# xp orbs – climbing pitch
sc=[0,2,4,7,9];
for i,t in enumerate(E['orbs']):
  s=i//3;p=2**((sc[s%5]+12*(s//5)*.5)/12)*.62;put(orb(p*(1+.01*(i%3))),t,.36,rng.uniform(-.25,.25),.22)
  if (i+1)%15==0:put(chime([p,p*1.26,p*1.5,p*2]),t+.03,.3,rv=.4)
# footfalls
jm=lambda t:(K['j1']<t<K['l1']) or (K['hit']<t<K['up']) or (K['j2']<t<K['l2']) or t>8.45
t=3.42;k=0
while t<8.45:
  if not jm(t):put(rs(f(L['wood'],'lowpass',2400),1.1+.25*rng.random()),t,.3 if k%2 else .4,.15*(-1)**k,.12);put(dust(.05,3500),t,.14)
  t+=.0735;k+=1
for a in('j1','j2','j3'):n=int(.22*R);put(f(rng.normal(0,1,n),'bandpass',[400,1800])*np.sin(np.linspace(0,np.pi,n)),K[a],.32);put(pop(.75),K[a],.22)
for a,gg in(('l1',.85),('l2',.85),('l3',1.15)):put(thud(1),K[a],gg);put(dust(.35),K[a],.42);put(L['wood'],K[a],.25)
# being hit + tumble
put(thud(1,140),K['hit'],1.0);put(rs(cut('hungry',.2,.8),np.linspace(1.75,1.3,int(.8*R))),K['hit']+.02,1.15)
for d,gg in((.34,.8),(.56,.45),(.7,.3)):put(thud(1),K['hit']+d,gg);put(dust(.25),K['hit']+d,.3)
# crumbling path
for i,t in enumerate(np.arange(8.0,9.3,.21)):put(rs(cut('stones',.05+.3*i%2.2,.05+.3*i%2.2+.3,.003,.15),1.1),t,.36,.4*(-1)**i)
# teeter meow, block placing, hop
put(rs(cut('meow',.14,.75,.01,.1),np.linspace(1.5,1.75,int(.7*R))),8.52,.62)
for i,t in enumerate(E['placed']):put(rs(L['rock'][:int(.22*R)],1.25),t,.6);put(rs(L['wood'],.75),t,.55);put(pop(1.0+.2*i),t,.4)
put(rs(cut('hungry',.12,.85,.01,.1),1.12),K['j3']+.12,.85)
for d,gg in((.22,.55),(.42,.35)):put(thud(1),K['l3']+d,gg);put(dust(.25),K['l3']+d,.3)
# pick up fish
put(pop(1.1),11.32,.8);put(chime([1,1.5]),11.34,.4,rv=.4)
for i,t in enumerate(K['bites']):
  put(rs(cut('crunch',0,.42),.95+.1*rng.random()),t-.09,1.05);put(rs(cut('bite',.33,.5,.003,.05),1.05),t-.045,.6);put(pop(.8+.1*i),t+.02,.3);
  put(orb(.8*2**(sc[i%5]/12)),t+.05,.22)
put(f(cut('burp',0,.53),'lowpass',5200),K['burp']-.01,1.5,rv=.35);put(rs(cut('burp',.08,.5),1.3),K['burp']+.03,.35)
# trap click, then nothing, then collapse
put(L['lever'],K['click']-.035,1.15,.2,0);put(thud(.5,170),K['click'],.5,.2,0)
c=K['fall'];put(cut('stones',0,1.9,.002,.7),c-.02,1.25);put(L['rock'],c,.9);put(rs(cut('stones',.1,1.6,.002,.5),.7),c+.05,.75)
for i in range(10):put(thud(.5,70+rng.random()*60),c+.04+i*.06+rng.random()*.03,.55,rng.uniform(-.7,.7))
x=cut('meow',.13,1.05,.008,.12);n=int(1.25*R);put(rs(x,np.linspace(1.55,.62,n)),K['drop']-.28,1.45,rv=.55)
s=K['splash'];put(rs(L['splash'],.62),s,1.0);put(thud(1.2,60),s,1.0);put(cut('sizzle',0,1.3,.002,.8),s+.02,.55);put(cut('sizzle',18,19.4,.02,.7)/np.abs(L['sizzle'][18*R:20*R]).max(),s+.1,.42)
for i in range(7):put(pop(.35+.2*rng.random()),s+.22+i*.075,.25,rng.uniform(-.5,.5))
# item scatter + head pops out
for i in range(4):put(pop(.9+.15*i),s+.1+i*.045,.18,rng.uniform(-.6,.6))
put(pop(.7),K['pop'],1.0);put(pop(1.2),K['pop']+.03,.6);put(rs(L['splash'][:int(.3*R)],1.4),K['pop'],.4);put(rs(L['splash'][:int(.3*R)],1.1),K['pop']+.55,.35)
put(rs(cut('hungry',.12,.85,.01,.15),1.05),K['pop']+.36,.9,rv=.4)
# cave reverb
n=int(1.1*R);t=np.arange(n)/R;w=[]
for ch in(0,1):
  ir=f(rng.normal(0,1,n),'lowpass',4200)*np.exp(-t*5.5);ir[:int(.012*R)]=0;ir/=np.sqrt((ir**2).sum());w.append(fftconvolve(wet[:,ch],ir)[:N])
W=np.column_stack(w);gate=np.interp(tt,[0,14.60,14.72,15.27,15.28,19],[1,1,0,0,1,1]);out=dry+W*1.0;out*=gate[:,None]
out=out[:int(D*R)]
# glue: fast limiter
lv=np.abs(out).max(1);from scipy.ndimage import maximum_filter1d,uniform_filter1d
out*=1.25;lv*=1.25;gn=np.minimum(1,.86/np.maximum(maximum_filter1d(lv,int(.008*R)),1e-6));gn=uniform_filter1d(gn,int(.006*R));out*=gn[:,None];out=np.clip(out,-.9,.9)
fo=int(.05*R);out[-fo:]*=np.linspace(1,0,fo)[:,None]
wf.write('mix.wav',R,(out*32767).astype(np.int16))
e=[20*np.log10(np.sqrt((out[int(a*R):int((a+.2)*R)]**2).mean())+1e-9) for a in np.arange(0,D-.2,.2)];print(' '.join(f'{x:.0f}' for x in e))
