// 用法：node shoot.mjs <页面文件> <输出目录>
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [page, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const port = 9333;
const prof = mkdtempSync(join(process.env.TMPDIR || tmpdir(), 'chr-'));
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`,
  '--no-first-run', '--hide-scrollbars', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let targets;
for (let i = 0; i < 50; i++) { try { targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); if (targets.length) break; } catch {} await sleep(200); }
const pageT = targets.find((t) => t.type === 'page');
const ws = new WebSocket(pageT.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const pending = new Map(); const logs = [];
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  if (m.method === 'Runtime.consoleAPICalled') logs.push(m.params.type + ': ' + m.params.args.map((a) => a.value ?? a.description).join(' '));
  if (m.method === 'Runtime.exceptionThrown') logs.push('EXC: ' + JSON.stringify(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
});
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const evalJs = async (expr) => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value;
await send('Runtime.enable'); await send('Page.enable');

async function setup(w, h, scheme, reduce = false, mobile = false) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile });
  await send('Emulation.setEmulatedMedia', { features: [
    { name: 'prefers-color-scheme', value: scheme },
    { name: 'prefers-reduced-motion', value: reduce ? 'reduce' : 'no-preference' }] });
  await send('Page.navigate', { url: 'file://' + page });
  await sleep(1800);
}
async function shot(name, clipSel, full = false) {
  let params = { format: 'png' };
  if (clipSel) {
    const r = await evalJs(`(() => { const b = document.querySelector(${JSON.stringify(clipSel)}).getBoundingClientRect(); return {x:b.x+scrollX,y:b.y+scrollY,width:b.width,height:b.height}; })()`);
    params.clip = { ...r, scale: 1 }; params.captureBeyondViewport = true;
  } else if (full) {
    // 视口拉到整页高度，让懒绘制的 canvas（IntersectionObserver）都画出来
    const h = await evalJs('document.documentElement.scrollHeight');
    const w = await evalJs('document.documentElement.clientWidth');
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: w < 600 });
    await sleep(900);
    params.clip = { x: 0, y: 0, width: w, height: h, scale: 1 };
  }
  const r = await send('Page.captureScreenshot', params);
  writeFileSync(join(out, name + '.png'), Buffer.from(r.result.data, 'base64'));
}
const click = (sel) => evalJs(`document.querySelector(${JSON.stringify(sel)}).click()`);

for (const scheme of ['light', 'dark']) {
  await setup(1280, 900, scheme);
  await sleep(2500); await shot(`desktop-${scheme}-top`);
  await shot(`desktop-${scheme}-full`, null, true);
  await setup(1280, 900, scheme);
  // 实时演示各阶段
  await sleep(2500); await shot(`live-${scheme}-run`, '.stage'); await click('#net-stuck'); await sleep(2600); await shot(`live-${scheme}-stuck`, '.stage');
  await click('#net-error'); await sleep(600); await sleep(600); await shot(`live-${scheme}-error`, '.stage'); await shot(`page-${scheme}-error-top`);
  await click('#net-normal'); await sleep(1200);
  await click('#size-unknown'); await sleep(1100); await shot(`live-${scheme}-unknown`, '.stage');
  await click('#net-done'); await sleep(300); await shot(`live-${scheme}-done-mid`, '.stage'); await sleep(2200); await shot(`live-${scheme}-done`, '.stage');
  // 手机
  await setup(390, 844, scheme, false, true);
  await shot(`mobile-${scheme}-full`, null, true);
  const ov = await evalJs('document.documentElement.scrollWidth - document.documentElement.clientWidth');
  console.log(scheme, 'mobile horizontal overflow px:', ov);
}
// 减少动态
await setup(1280, 900, 'dark', true);
await shot('reduced-dark-states', '.matrix');
await click('#size-unknown'); await click('#net-stuck'); await sleep(2000); await shot('reduced-dark-unknown-stuck', '.stage');

// 计帧：确认动画不卡
const fps = await evalJs(`new Promise(r=>{let n=0,t0=performance.now();function f(){n++; if(performance.now()-t0<1000) requestAnimationFrame(f); else r(n);} requestAnimationFrame(f);})`);
console.log('raf frames in 1s:', fps);
console.log(logs.join('\n') || 'no console output');
ws.close(); chrome.kill();
