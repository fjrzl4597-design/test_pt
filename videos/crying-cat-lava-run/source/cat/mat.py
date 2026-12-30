import sys,os,glob,time,numpy as np,cv2,onnxruntime as ort
so=ort.SessionOptions();so.intra_op_num_threads=4
s=ort.InferenceSession('../model/lite.onnx',so);inp=s.get_inputs()[0]
M=np.array([.485,.456,.406],np.float32);D=np.array([.229,.224,.225],np.float32)
lim=int(sys.argv[2]) if len(sys.argv)>2 else 10**9
for c in sys.argv[1].split(','):
  os.makedirs('mat/'+c,exist_ok=True)
  import json
  CL=json.load(open('cat.json'));U=set()
  for z in CL:
    if z['vis'] and z['clip']==c:
      for v in(int(np.floor(z['f'])),int(np.ceil(z['f']))):
        for e in((v//2)*2,((v+1)//2)*2):U.add(e)
  U={min(e,{'back':64,'roll':112,'top':80,'trot':64,'stand':176}[c]) for e in U}
  print(c,len(U),flush=True)
  for f in [f'raw/{c}/{e:04d}.png' for e in sorted(U)]:
    o=f.replace('raw','mat')
    if os.path.exists(o):continue
    t=time.time();im=cv2.imread(f);h,w=im.shape[:2]
    x=(cv2.cvtColor(cv2.resize(im,(1024,1024),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2RGB)/255.-M)/D
    y=s.run(None,{inp.name:x.transpose(2,0,1)[None].astype(np.float32)})[-1].squeeze()
    if y.max()>1.01 or y.min()<-.01:y=1/(1+np.exp(-y))
    cv2.imwrite(o,cv2.resize((y*255).astype(np.uint8),(w,h),interpolation=cv2.INTER_LINEAR));print(o,round(time.time()-t,1),flush=True)
