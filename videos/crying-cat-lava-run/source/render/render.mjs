import {createRequire} from 'module';const {chromium}=createRequire('/usr/lib/')('playwright');
const [,,w,a,b,step=1,q=.97]=process.argv;const br=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await br.newPage();p.on('pageerror',e=>console.log('ERR',e.message.slice(0,400)));
await p.goto('http://127.0.0.1:8123/?w='+w);await p.waitForFunction('window.ready',null,{timeout:90000});const t0=Date.now();
for(let f=+a;f<+b;f+=+step){await p.evaluate(([n,q])=>grab(n,q),[f,+q]);if(f%50==0)console.log(f,((Date.now()-t0)/1000).toFixed(0))}await br.close();console.log('done')
