import { spawn } from 'node:child_process';
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
const c=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--remote-debugging-port=9342','--user-data-dir='+process.env.TMPDIR+'/spprof','about:blank'],{stdio:'ignore'});
let t;for(let i=0;i<50;i++){try{t=await (await fetch('http://127.0.0.1:9342/json/list')).json();if(t.length)break}catch{}await sleep(200)}
const ws=new WebSocket(t.find(x=>x.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r));
let id=0;const p=new Map();ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&p.has(m.id)){p.get(m.id)(m);p.delete(m.id)}});
const send=(method,params={})=>new Promise(r=>{const i=++id;p.set(i,r);ws.send(JSON.stringify({id:i,method,params}))});
const ev=async(x)=>(await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true})).result.result.value;
await send('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
await send('Page.navigate',{url:'file://'+process.argv[2]});await sleep(1500);
for (const mode of ['normal','slow']) {
  await ev(`document.querySelector('#restart').click()`); await ev(`document.querySelector('#net-${mode}').click()`); await sleep(1500);
  const r=await ev(`new Promise(res=>{const root=document.querySelector('#live').shadowRoot.querySelector('.root');const xs=[];let t0=performance.now(),last=t0;function f(now){xs.push([now,parseFloat(root.style.getPropertyValue('--p'))]); if(now-t0<4000) requestAnimationFrame(f); else res(xs);} requestAnimationFrame(f);})`);
  const v=[]; for(let i=1;i<r.length;i++){const dt=(r[i][0]-r[i-1][0])/1000; if(dt>0) v.push((r[i][1]-r[i-1][1])/dt);}
  const mean=v.reduce((a,b)=>a+b,0)/v.length, sd=Math.sqrt(v.reduce((a,b)=>a+(b-mean)**2,0)/v.length);
  const stops=v.filter(x=>x<mean*0.2).length;
  console.log(mode, 'frames',v.length,'mean %/s',mean.toFixed(2),'CV',(sd/mean).toFixed(2),'near-stop frames',stops);
}
ws.close();c.kill();
