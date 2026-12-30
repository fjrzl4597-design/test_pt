export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
export const h1=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
export const h2=(a,b)=>h1(a*1.37+b*57.31+3.1);
export const h3=(a,b,c)=>h1(a*13.7+b*57.31+c*113.3+7.7);
export function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// keyframes: [[t,v,ease?],...]; v number or array. ease: 's' smooth(default) 'l' linear 'o' out 'i' in
const E={s:smooth,l:t=>t,o:t=>1-(1-t)**3,i:t=>t*t*t,q:t=>1-(1-t)**2};
export function kf(t,K){if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++){if(t<=K[i][0]){const a=K[i-1],b=K[i],u=E[b[2]||'s']((t-a[0])/(b[0]-a[0]));return Array.isArray(a[1])?a[1].map((v,k)=>lerp(v,b[1][k],u)):lerp(a[1],b[1],u)}}return K[K.length-1][1]}
export const wob=(t,s)=>Math.sin(t*1.9+s)*.5+Math.sin(t*4.3+s*2.1)*.3+Math.sin(t*9.7+s*3.7)*.2;
