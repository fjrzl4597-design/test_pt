import {createRequire} from 'module';const {chromium}=createRequire('/usr/lib/')('playwright');
const [,,w,fr,gl='swiftshader']=process.argv;const b=await chromium.launch({args:['--use-angle='+gl,'--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('console',m=>console.log('>',m.text().slice(0,900)));p.on('pageerror',e=>console.log('ERR',e.message.slice(0,600)));
await p.goto('http://127.0.0.1:8123/?w='+w);await p.waitForFunction('window.ready',null,{timeout:60000});
for(const f of fr.split(',')){const t=Date.now();await p.evaluate(n=>grab(n,.92),+f);console.log(f,Date.now()-t)}await b.close();
