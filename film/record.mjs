// 宣传片素材录制：用虚拟时钟逐帧驱动真实网站（index.html），每 1/60 秒截一张屏幕像素 1:1 的图
// 用法：node film/record.mjs            → film/footage/00000.jpg …、film/footage/meta.json
// 虚拟时钟接管 performance.now / Date.now / requestAnimationFrame / setTimeout / setInterval / Math.random，
// CSS 动画与过渡每步手动推进，所以录出来的每一帧在时间上是精确、可重复的
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, mkdtempSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const out = join(here, 'footage');
mkdirSync(out, { recursive: true });

const W = 1440, H = 900, DPR = 3, FPS = 60;
const T_FILM0 = 13.4;     // 片子第 0 秒对应网页加载后的第 13.4 秒（让右上角 GitHub 壳的循环在片尾 25.4 秒正好开始滚开）
const DUR = 30.6;          // 录制的片长（秒）
// 网页上的操作（片子时间，秒）：重新开始 → 卡住 → 出错 → 鼠标点“重试”
const ACTIONS = [
  [-2.4, `document.querySelector('#restart').click()`],
  [4.2, `document.querySelector('#net-stuck').click()`],
  [8.6, `document.querySelector('#net-error').click()`],
  [12.0, `document.getElementById('live').shadowRoot.querySelector('.retry').click()`],
].map(([t, js]) => [T_FILM0 + t, js]);
// 页面滚动（片子时间 → scrollY）：走完、蜗牛爬出去之后滚到「五种状态」，慢慢往下看，再滚回顶部
const SCROLL = [[18.2, 0], [19.8, 760], [23.8, 1062], [25.2, 0]];
const ease = (u) => u < 0 ? 0 : u > 1 ? 1 : (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const easeOut = (u) => u < 0 ? 0 : u > 1 ? 1 : 1 - Math.pow(1 - u, 3);
function scrollAt(ft) {
  if (ft <= SCROLL[0][0]) return 0;
  for (let i = 0; i < SCROLL.length - 1; i++) {
    const [a, ya] = SCROLL[i], [b, yb] = SCROLL[i + 1];
    if (ft <= b) { const u = (ft - a) / (b - a); const k = i === 1 ? u * (2 - u) * 0.5 + u * 0.5 : ease(u); return ya + (yb - ya) * k; }
  }
  return SCROLL[SCROLL.length - 1][1];
}
// 鼠标（片子时间、视口坐标）：从右下角进来，停在“重试”上稍等再点，再移开
const CURSOR = [[10.3, 1500, 860], [11.6, null, null], [12.35, null, null], [13.6, 1470, 760]];

const CLOCK = `(() => {
  let now = 0, rafId = 0, tid = 0, seed = 20261201;
  const raf = new Map(), timers = new Map();
  performance.now = () => now;
  const BASE = 1764547200000; Date.now = () => BASE + now;
  window.requestAnimationFrame = (cb) => { raf.set(++rafId, cb); return rafId; };
  window.cancelAnimationFrame = (i) => { raf.delete(i); };
  window.setTimeout = (cb, ms = 0, ...a) => { timers.set(++tid, { at: now + Math.max(0, +ms || 0), cb, a }); return tid; };
  window.clearTimeout = (i) => { timers.delete(i); };
  window.setInterval = (cb, ms = 0, ...a) => { const id = ++tid; const arm = () => timers.set(id, { at: now + Math.max(1, +ms || 0), cb: () => { arm(); cb(...a); }, a: [] }); arm(); return id; };
  window.clearInterval = (i) => { timers.delete(i); };
  Math.random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const seen = new WeakSet();
  function anims() {
    const list = new Set(document.getAnimations());
    document.querySelectorAll('snail-progress').forEach((el) => el.shadowRoot && el.shadowRoot.getAnimations().forEach((a) => list.add(a)));
    return list;
  }
  window.__step = (dt) => {
    const target = now + dt;
    for (;;) {
      let best = null;
      for (const [i, t] of timers) if (t.at <= target && (!best || t.at < best[1].at)) best = [i, t];
      if (!best) break;
      timers.delete(best[0]); now = best[1].at;
      try { best[1].cb(...best[1].a); } catch (e) { console.error(e); }
    }
    now = target;
    const cbs = [...raf.values()]; raf.clear();
    for (const cb of cbs) { try { cb(now); } catch (e) { console.error(e); } }
    for (const a of anims()) {
      if (!seen.has(a)) { seen.add(a); a.pause(); a.currentTime = 0; }
      else { a.pause(); a.currentTime = (a.currentTime || 0) + dt; }
    }
    return now;
  };
  window.__now = () => now;
})();`;

const port = 9381, prof = mkdtempSync(join(process.env.TMPDIR || '/tmp', 'chr-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`,
  '--no-first-run', '--hide-scrollbars', '--force-color-profile=srgb', '--font-render-hinting=none', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let targets;
for (let i = 0; i < 50; i++) { try { targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); if (targets.length) break; } catch {} await sleep(200); }
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const pending = new Map(); const errors = [];
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map((a) => a.value ?? a.description).join(' '));
});
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (x) => (await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true })).result?.result?.value;

await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: DPR, mobile: false });
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }, { name: 'prefers-reduced-motion', value: 'no-preference' }] });
await send('Page.addScriptToEvaluateOnNewDocument', { source: CLOCK });
await send('Page.navigate', { url: 'file://' + join(root, 'index.html') });
for (let i = 0; i < 60; i++) { await sleep(200); if (await ev('document.readyState === "complete"')) break; }
await ev('document.fonts.ready.then(() => true)');
await sleep(500);

// 鼠标：macOS 样式的黑色箭头（白描边），放在页面最上层
await ev(`(() => { const d = document.createElement('div'); d.id = '__cursor';
  d.style.cssText = 'position:fixed;left:0;top:0;width:18px;height:27px;z-index:99999;pointer-events:none;transform:translate(-100px,-100px);will-change:transform';
  d.innerHTML = '<svg viewBox="0 0 18 27" width="18" height="27"><path d="M1.5 1.5v19.2l4.6-4.4 3.1 7.3 3.2-1.4-3.1-7.1h6.4z" fill="#111" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  document.body.append(d); })()`);
let retryPt = null;
function cursorAt(ft) {
  if (!retryPt || ft <= CURSOR[0][0]) return [-100, -100];
  const P = CURSOR.map(([t, x, y]) => [t, x ?? retryPt[0], y ?? retryPt[1]]);
  for (let i = 0; i < P.length - 1; i++) {
    const [a, xa, ya] = P[i], [b, xb, yb] = P[i + 1];
    if (ft <= b) { const u = ease((ft - a) / (b - a)); const arc = Math.sin(Math.PI * u) * (i === 0 ? -24 : 18); return [xa + (xb - xa) * u, ya + (yb - ya) * u + arc]; }
  }
  return [P[P.length - 1][1], P[P.length - 1][2]];
}
async function applyFrame(ft) {
  if (!retryPt && ft >= 8.8) retryPt = await ev(`(() => { const b = document.getElementById('live').shadowRoot.querySelector('.retry').getBoundingClientRect(); return [b.x + b.width * 0.55, b.y + b.height * 0.62]; })()`);
  const [cx, cy] = cursorAt(ft);
  await ev(`window.scrollTo(0, ${scrollAt(ft).toFixed(3)}); document.getElementById('__cursor').style.transform = 'translate(${cx.toFixed(2)}px, ${cy.toFixed(2)}px)'`);
}
// 每帧要记下的位置（CSS px，相对视口），给镜头追踪用
const META = `(() => {
  const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return [b.x, b.y, b.width, b.height].map((v) => Math.round(v * 100) / 100); };
  const hero = document.getElementById('live');
  const sr = hero.shadowRoot;
  return {
    t: performance.now() / 1000,
    snail: r(sr.querySelector('.fill .snail')),
    track: r(sr.querySelector('.track')),
    shell: r(sr.querySelector('.fill .snail .shell')),
    phase: hero.phase || '', value: hero.value,
    h1: r(document.querySelector('h1')), lede: r(document.querySelector('.lede')),
    repo: r(document.querySelector('.repo .coil path')), repoText: r(document.querySelector('.repo-title')),
    mark: r(document.querySelector('.mark')), net: r(document.getElementById('net')),
    retry: r(sr.querySelector('.retry')), scrollY: scrollY,
    rows: [...document.querySelectorAll('.row')].map((x) => r(x)),
    cursor: r(document.getElementById('__cursor')),
  };
})()`;

const dt = 1000 / FPS;
const start = T_FILM0 - 0.25, end = T_FILM0 + DUR + 0.25;   // 前后各多录 0.25 秒，给运动模糊取样
let acts = ACTIONS.slice().sort((a, b) => a[0] - b[0]);
// 先空跑到开拍前
while (await ev('__now()') / 1000 < start - 1e-6) {
  const nowS = await ev(`__step(${dt}) / 1000`);
  while (acts.length && acts[0][0] <= nowS + 1e-9) { await ev(acts[0][1]); acts.shift(); }
}
const frames = [];
let n = 0;
const t0 = Date.now();
for (;;) {
  const nowS = await ev(`__step(${dt}) / 1000`);
  while (acts.length && acts[0][0] <= nowS + 1e-9) { await ev(acts[0][1]); acts.shift(); }
  await applyFrame(nowS - T_FILM0);
  const m = await ev(META);
  m.film = Math.round((nowS - T_FILM0) * 1e6) / 1e6;
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 93 });   // 截当前视口（滚动后也对）
  writeFileSync(join(out, String(n).padStart(5, '0') + '.jpg'), Buffer.from(shot.result.data, 'base64'));
  frames.push(m); n++;
  if (n % 240 === 0) console.log(`frame ${n}  film ${m.film.toFixed(2)}s  progress ${m.value}  phase ${m.phase}  ${((Date.now() - t0) / n).toFixed(0)} ms/frame`);
  if (nowS >= end) break;
}
writeFileSync(join(out, 'meta.json'), JSON.stringify({ W, H, DPR, FPS, T_FILM0, filmStart: frames[0].film, frames }, null, 0));
console.log('frames', n, 'errors', errors.length ? errors.slice(0, 5) : 'none');
chrome.kill(); process.exit(0);
