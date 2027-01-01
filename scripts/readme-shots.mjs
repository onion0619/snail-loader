// README 用的高清截图（2 倍像素）：首屏浅色 / 深色、图标与交互组件浅色 / 深色、五种状态
// 用法：node scripts/readme-shots.mjs   （输出到 docs/screenshots/readme-*.png）
import { spawn } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const page = 'file://' + join(root, 'index.html');
const out = join(root, 'docs/screenshots');
const DPR = 2;
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const port = 9351;
const prof = mkdtempSync(join(process.env.TMPDIR || tmpdir(), 'chr-'));
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`,
  '--no-first-run', '--hide-scrollbars', '--font-render-hinting=none', 'about:blank'], { stdio: 'ignore' });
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
});
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const evalJs = async (expr) => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value;
await send('Runtime.enable'); await send('Page.enable');

async function open(scheme) {
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 1400, deviceScaleFactor: DPR, mobile: false });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }, { name: 'prefers-reduced-motion', value: 'no-preference' }] });
  await send('Page.navigate', { url: page });
  for (let i = 0; i < 40; i++) { await sleep(150); if (await evalJs('document.readyState === "complete" && document.fonts.status === "loaded"')) break; }
  return Date.now();
}
// 截取 .wrap 左右各留 56px；from/to 是区域上下边界的选择器
async function shot(name, fromSel, toSel, padTop, padBottom) {
  const r = await evalJs(`(() => {
    const w = document.querySelector('.wrap').getBoundingClientRect();
    const a = ${fromSel ? `document.querySelector(${JSON.stringify(fromSel)}).getBoundingClientRect().top + scrollY - ${padTop}` : '0'};
    const b = document.querySelector(${JSON.stringify(toSel)}).getBoundingClientRect().bottom + scrollY + ${padBottom};
    return { x: w.left - 56, y: a, width: w.width + 112, height: b - a };
  })()`);
  const res = await send('Page.captureScreenshot', { format: 'png', clip: { ...r, scale: 1 }, captureBeyondViewport: true });
  writeFileSync(join(out, name + '.png'), Buffer.from(res.result.data, 'base64'));
  console.log(name, Math.round(r.width * DPR) + '×' + Math.round(r.height * DPR));
}

// 首屏：GitHub 入口已滚开（约 4.3–6.6 秒）、进度条走到四成多时拍
for (const scheme of ['light', 'dark']) {
  const t0 = await open(scheme);
  await sleep(Math.max(0, 5200 - (Date.now() - t0)));
  // 进度线上的反光是流动的，静态图里会像线断了一截：拍照前把它停在起点（线外）
  await evalJs(`document.querySelectorAll('snail-progress').forEach((el) => el.shadowRoot.getAnimations().filter((a) => a.animationName === 'glint').forEach((a) => { a.pause(); a.currentTime = 0; }))`);
  await sleep(100);
  await shot(`readme-hero-${scheme}`, null, '.live', 0, 14);
  await shot(`readme-icons-${scheme}`, '#icons', '#widgets', 28, 28);
}
// 五种状态
await open('light'); await sleep(2500);
await shot('readme-states-light', '.states-wrap', '.rows', 24, 16);

console.log('errors:', errors.length ? errors : 'none');
chrome.kill(); process.exit(0);
