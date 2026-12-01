// 生成网站图标：用和组件同一个蜗牛字形（螺旋壳 + 身体 + 带圆点的触角），线条加粗以便 16px 下还认得出
// 用法：node scripts/make-icons.mjs
// 输出：icons/favicon.svg（跟随浅色 / 深色）、icons/favicon-32.png、icons/favicon-16.png、icons/apple-touch-icon.png（180px，带底色）
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'icons');
mkdirSync(out, { recursive: true });

// 与 snail-progress.js 里的字形一致（32×20 网格）
const TAU = Math.PI * 2;
function spiralPts(cx, cy, r0, turns, pitch, th0) {
  const k = pitch / TAU, n = Math.round(turns * 60), pts = [];
  for (let i = 0; i <= n; i++) {
    const th = th0 + (TAU * turns * i) / n, r = r0 - k * (th - th0);
    pts.push([cx + r * Math.cos(th), cy + r * Math.sin(th)]);
  }
  return pts;
}
const toD = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join('');
// 图标尺寸很小，螺旋圈距从 2.6 放大到 3.5、圈数从 2.2 减到 1.7，否则 16px 下圈会糊在一起
const SPIRAL = toD(spiralPts(12.5, 10.5, 7.2, 1.7, 3.5, 2.0));
const BODY = 'M0.75 18H20.5C23.5 18 25.5 16.8 26 13.8';
const TENT = 'M25.4 14Q25.2 11 24.4 8.7M26.3 14.2Q27.6 11.7 29.5 9.9';

// 字形内容约占 x 0–30、y 3–19；放进正方形画布并居中，线宽从 1.5 加粗到 2
const glyph = (color, sw) =>
  `<g fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">` +
  `<path d="${BODY}"/><path d="${SPIRAL}"/><path d="${TENT}"/></g>` +
  `<g fill="${color}"><circle cx="24.4" cy="8.7" r="${(sw * 0.62).toFixed(2)}"/><circle cx="29.5" cy="9.9" r="${(sw * 0.62).toFixed(2)}"/></g>`;
const VB = '-1 -5 32 32';

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB}">` +
  `<style>g{stroke:#111114}g+g{fill:#111114;stroke:none}@media (prefers-color-scheme:dark){g{stroke:#f1f1f3}g+g{fill:#f1f1f3}}</style>` +
  glyph('#111114', 2).replace(/ stroke="#111114"/, '').replace(/ fill="#111114"/, '') + `</svg>\n`;
writeFileSync(join(out, 'favicon.svg'), favicon);

// PNG：浏览器渲染后截图
const pngSvg = (size, bg, color, sw, pad) => {
  const s = 32 + pad * 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${-1 - pad} ${-5 - pad} ${s} ${s}">` +
    (bg ? `<rect x="${-1 - pad}" y="${-5 - pad}" width="${s}" height="${s}" fill="${bg}"/>` : '') + glyph(color, sw) + `</svg>`;
};
const jobs = [
  ['favicon-32.png', 32, null, '#111114', 2, 0],
  ['favicon-16.png', 16, null, '#111114', 2.2, 0],
  ['apple-touch-icon.png', 180, '#fafafa', '#111114', 1.8, 6],
];

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const port = 9361;
const prof = mkdtempSync(join(process.env.TMPDIR || tmpdir(), 'chr-'));
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let targets;
for (let i = 0; i < 50; i++) { try { targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); if (targets.length) break; } catch {} await sleep(200); }
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const pending = new Map();
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Page.enable');
await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
for (const [name, size, bg, color, sw, pad] of jobs) {
  await send('Emulation.setDeviceMetricsOverride', { width: size, height: size, deviceScaleFactor: 1, mobile: false });
  const html = `<!doctype html><style>html,body{margin:0;background:transparent}svg{display:block}</style>${pngSvg(size, bg, color, sw, pad)}`;
  await send('Page.navigate', { url: 'data:text/html;base64,' + Buffer.from(html).toString('base64') });
  await sleep(300);
  const r = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: size, height: size, scale: 1 } });
  writeFileSync(join(out, name), Buffer.from(r.result.data, 'base64'));
  console.log(name, size + 'px');
}
chrome.kill(); process.exit(0);
