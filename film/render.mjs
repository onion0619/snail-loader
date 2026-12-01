// 渲染宣传片：本地起一个静态服务器 → Chrome（GPU）打开 film.html → 逐帧 __render → PNG → ffmpeg
// 用法：
//   node film/render.mjs --check                    只检查每帧画面是否拍到屏幕外、运动模糊取样数
//   node film/render.mjs --stills 0.3,2,4.5,7,10,13.9,15.5,17   出几张关键帧到 film/out/stills/
//   node film/render.mjs --fps 30 --out film/out/draft.mp4 [--audio film/out/sound.wav]   1080p 草稿
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, existsSync, rmSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const has = (k) => process.argv.includes(k);
const FPS = +arg('--fps', 30), DUR = +arg('--dur', 30.6), OUT = arg('--out', join(here, 'out/draft.mp4'));
// 成片：--scale 2 输出 3840×2160；--shutter 快门秒数（默认 1/60；60fps 时用 1/120 = 180° 快门）；--spread 每个输出像素的取样范围
const SCALE = +arg('--scale', 1), SHUTTER = +arg('--shutter', 1 / 60), SPREAD = arg('--spread', '');

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg' };
const srv = createServer((q, r) => { try { const p = join(here, decodeURIComponent(q.url.split('?')[0])); const b = readFileSync(p); r.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise((r) => srv.listen(8791, r));

const port = 9391, prof = mkdtempSync(join(process.env.TMPDIR || '/tmp', 'chr-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--no-first-run', '--hide-scrollbars', '--force-color-profile=srgb', 'about:blank'], { stdio: 'ignore' });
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
const ev = async (x) => { const r = await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 400)); return r.result?.result?.value; };
await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1920 * SCALE, height: 1080 * SCALE, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: `http://127.0.0.1:8791/film.html?scale=${SCALE}${SPREAD ? '&spread=' + SPREAD : ''}` });
for (let i = 0; i < 50; i++) { await sleep(200); if (await ev('!!window.__ready')) break; }
await ev('window.__ready.then(() => true)');
const done = () => { chrome.kill(); srv.close(); };

if (has('--motion')) {
  // 画面中心点在屏幕上的速度（输出 px/帧）和加速度，找不顺的地方
  const r = await ev(`(() => { const out = []; const dt = 1 / ${FPS};
    const pos = (t) => { const a = CAM.at(t); const P = CAM.ray(a, 960, 540); return P; };
    for (let f = 1; f < ${Math.round(DUR * FPS)}; f++) { const t = f * dt; const a = CAM.at(t);
      const P0 = CAM.ray(CAM.at(t - dt), 960, 540), P1 = CAM.ray(a, 960, 540);
      const q = CAM.project(a, P0); out.push([t, Math.hypot(q[0] - 960, q[1] - 540)]); }
    return out; })()`);
  for (let i = 1; i < r.length - 1; i++) { const acc = r[i + 1][1] - 2 * r[i][1] + r[i - 1][1]; r[i].push(acc); }
  const lines = r.filter((x, i) => i % 6 === 0).map((x) => `${x[0].toFixed(2)} v=${x[1].toFixed(1)} a=${(x[2] || 0).toFixed(1)}`);
  console.log(lines.join('\n'));
  const spikes = r.filter((x) => Math.abs(x[2] || 0) > 6); console.log('jerk spikes', spikes.length, spikes.slice(0, 20).map((x) => x[0].toFixed(2) + ':' + x[2].toFixed(1)).join(' '));
  done(); process.exit(0);
}
if (has('--check')) {
  const r = await ev(`(() => { const out = []; for (let f = 0; f <= ${Math.round(DUR * FPS)}; f++) { const t = f / ${FPS}; out.push([t, CAM.coverage(t), CAM.samplesFor(t, 1 / 60)]); } return out; })()`);
  const bad = r.filter((x) => x[1] < 0);
  console.log('frames', r.length, 'off-screen frames', bad.length);
  const runs = []; for (const x of bad) { const last = runs[runs.length - 1]; if (last && x[0] - last[1] < 0.05) { last[1] = x[0]; last[2] = Math.min(last[2], x[1]); } else runs.push([x[0], x[0], x[1]]); }
  for (const [a, b, m] of runs) console.log(`  ${a.toFixed(2)}–${b.toFixed(2)} s  最差 ${m.toFixed(0)} px`);
  const S = r.map((x) => x[2]); console.log('samples min/avg/max', Math.min(...S), (S.reduce((a, b) => a + b) / S.length).toFixed(1), Math.max(...S));
  done(); process.exit(0);
}

if (has('--stills')) {
  const dir = join(here, 'out/stills'); mkdirSync(dir, { recursive: true });
  for (const t of arg('--stills').split(',').map(Number)) {
    const r = await ev(`window.__render(${t}, ${Math.round(t * 60)}, { shutter: ${SHUTTER} })`);
    writeFileSync(join(dir, `t${t.toFixed(2)}.png`), Buffer.from(r.png.split(',')[1], 'base64'));
    console.log('still', t, 'samples', r.S);
  }
  console.log('errors', errors.length ? errors : 'none');
  done(); process.exit(0);
}

const frDir = join(here, 'frames'); if (existsSync(frDir)) rmSync(frDir, { recursive: true }); mkdirSync(frDir, { recursive: true });
mkdirSync(dirname(OUT), { recursive: true });
const N = Math.round(DUR * FPS), t0 = Date.now();
for (let f = 0; f < N; f++) {
  const t = f / FPS;
  const r = await ev(`window.__render(${t}, ${f}, { shutter: ${SHUTTER} })`);
  writeFileSync(join(frDir, String(f).padStart(5, '0') + '.png'), Buffer.from(r.png.split(',')[1], 'base64'));
  if (f % 30 === 0) console.log(`frame ${f}/${N}  t ${t.toFixed(2)}  samples ${r.S}  ${((Date.now() - t0) / (f + 1)).toFixed(0)} ms/frame`);
}
done();
const audio = arg('--audio');
const ff = ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(frDir, '%05d.png')];
if (audio) ff.push('-i', audio);
ff.push('-c:v', 'libx264', '-preset', 'slow', '-crf', arg('--crf', '15'), '-pix_fmt', 'yuv420p', '-movflags', '+faststart');
if (audio) ff.push('-c:a', 'aac', '-b:a', '256k', '-shortest');
ff.push(OUT);
await new Promise((res, rej) => { const p = spawn('ffmpeg', ff, { stdio: 'inherit' }); p.on('exit', (c) => c ? rej(new Error('ffmpeg ' + c)) : res()); });
console.log('wrote', OUT, 'in', ((Date.now() - t0) / 1000).toFixed(0), 's', 'errors', errors.length ? errors.slice(0, 3) : 'none');
process.exit(0);
