import {build} from './src/world.js';import * as S from './src/story.js';import fs from 'fs';const w=build();const A=S.makeArrows(w.disp,w.solidAt);
fs.writeFileSync('../snd/ev.json',JSON.stringify({K:S.K,DUR:S.DUR,orbs:S.ORBS.map(o=>o.tp),arrows:A.map(a=>({tf:a.tf,th:a.th,stick:a.stick,hit:!!a.hit,x:Math.sign(a.from[0])})),placed:S.PLACED.map(p=>p.t)}));console.log(A.length)
