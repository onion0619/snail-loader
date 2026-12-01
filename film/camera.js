// 运镜：每个参数一条关键帧曲线（单调三次插值，不过冲，速度连续），再叠一层手持抖动。
// 机位用「看向屏幕上的哪一点 + 距离 + 方位角 + 仰角 + 横滚」描述；屏幕坐标是网页 CSS px（1440×900），z 轴朝向观众。
// 镜头可以跟随蜗牛：目标点 = 关键帧给的点 与 蜗牛位置（平滑后）按 w 混合。
(function () {
const KEYS = {
  // 跟随蜗牛的权重、相对蜗牛的偏移
  w:    [[0, 1], [7.2, 1], [8.0, 0], [9.7, 0], [11.0, 1], [13.9, 1], [14.9, 0], [23.6, 0]],
  ox:   [[0, 4], [2.6, 6], [3.6, 8], [5.4, 10], [5.9, 2], [7.2, 2], [11.0, 60], [13.6, 55], [14.2, 40]],
  oy:   [[0, -3], [2.6, -2], [3.6, -8], [5.4, -8], [5.9, -2], [7.2, -2], [11.0, 4], [13.6, 2]],
  // 不跟随时看向的点（视口 CSS px）：出错时的整条进度 + 鼠标点重试 → 线尽头 → 五种状态列表 → 右上角的壳 → 首屏
  tx:   [[0, 520], [7.2, 520], [8.1, 520], [8.6, 600], [9.7, 1046], [11.0, 1000], [13.9, 1100], [14.9, 1110], [16.2, 640], [18.6, 640], [19.9, 1086], [21.8, 1084], [23.1, 712], [23.6, 714]],
  ty:   [[0, 470], [7.2, 470], [8.1, 474], [8.6, 480], [9.7, 490], [11.0, 470], [13.9, 458], [14.9, 440], [16.2, 400], [18.6, 540], [19.9, 236], [21.8, 236], [23.1, 300], [23.6, 300]],
  d:    [[0, 330], [2.6, 300], [3.6, 200], [5.4, 215], [6.0, 360], [7.2, 360], [8.1, 500], [8.6, 500], [9.7, 425], [11.0, 300], [13.6, 330], [14.9, 400], [16.2, 520], [18.6, 510], [19.9, 360], [21.8, 370], [23.1, 700], [23.6, 706]],
  az:   [[0, -20], [2.6, -6], [3.6, 8], [5.4, 14], [6.0, 10], [7.2, 8], [8.1, -2], [8.6, -4], [9.7, -11], [11.0, -50], [13.6, -34], [14.9, -24], [16.2, -18], [18.6, -12], [19.9, -12], [21.8, -6], [23.1, 0], [23.6, 0]],
  el:   [[0, 70], [2.6, 60], [3.6, 47], [5.4, 50], [6.0, 84], [7.2, 85], [8.1, 80], [8.6, 79], [9.7, 76], [11.0, 42], [13.6, 48], [14.9, 64], [16.2, 72], [18.6, 74], [19.9, 72], [21.8, 74], [23.1, 86], [23.6, 86]],
  roll: [[0, -5], [2.6, -2], [3.6, 1], [5.4, 3], [6.0, 1], [7.2, 0], [8.1, -1], [8.6, -1.5], [9.7, -2], [11.0, -8], [13.6, -4], [14.9, -3], [16.2, -3], [18.6, -2], [19.9, 3], [21.8, 2], [23.1, 0.5], [23.6, 0.5]],
  fov:  [[0, 40], [2.6, 42], [3.6, 64], [5.4, 64], [6.0, 40], [7.2, 40], [8.0, 50], [9.7, 50], [11.0, 56], [13.6, 56], [14.9, 56], [18.6, 56], [19.9, 46], [21.8, 46], [23.1, 62], [23.6, 62]],
  // 镜头畸变（桶形）：贴着屏幕那段像 0.5 倍超广角
  k1:   [[0, 0.05], [2.6, 0.05], [3.6, 0.15], [5.4, 0.15], [6.0, 0.05], [13.6, 0.05], [16.2, 0.08], [18.6, 0.08], [19.9, 0.05], [23.6, 0.06]],
  // 光圈（弥散圆强度）、子像素/摩尔纹可见度、手持抖动幅度（度）、对焦倍数（自动对焦找焦）、对焦点在蜗牛上的权重
  K:    [[0, 28], [2.6, 24], [3.6, 20], [5.4, 20], [6.0, 24], [7.2, 24], [8.0, 10], [9.7, 12], [11.0, 14], [13.6, 14], [14.9, 10], [16.2, 8], [18.6, 8], [19.9, 12], [21.8, 12], [23.1, 3], [23.6, 3]],
  sub:  [[0, 0.32], [2.6, 0.32], [3.6, 0.28], [5.4, 0.28], [6.0, 0.32], [7.2, 0.32], [8.1, 0.2], [9.7, 0.22], [11.0, 0.28], [13.6, 0.28], [16.2, 0.18], [18.6, 0.18], [19.9, 0.12], [21.8, 0.12], [23.1, 0.15], [23.6, 0.15]],
  shake:[[0, 0.16], [2.6, 0.2], [3.6, 0.3], [5.4, 0.3], [6.0, 0.07], [7.2, 0.06], [8.0, 0.12], [9.7, 0.1], [11.0, 0.35], [13.6, 0.35], [16.2, 0.2], [18.6, 0.2], [19.9, 0.15], [23.1, 0.1], [23.6, 0.1]],
  fmul: [[0, 1.5], [0.45, 1.5], [0.85, 0.965], [1.2, 1], [3.4, 1], [3.7, 1.07], [4.1, 1], [23.0, 1], [23.25, 0.95], [23.5, 1]],
  fw:   [[0, 1], [7.2, 1], [8.0, 0], [9.7, 0], [11.0, 1], [14.4, 1], [15.0, 0], [23.6, 0]],
  exposure: [[0, 1.0], [23.6, 1.0]],
};

// 单调三次（Fritsch–Carlson）：经过每个关键帧、不过冲、一阶导连续
function curve(pts) {
  const n = pts.length, x = pts.map((p) => p[0]), y = pts.map((p) => p[1]);
  if (n === 1) return () => y[0];
  const d = [], m = new Array(n);
  for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / (x[i + 1] - x[i]));
  m[0] = 0; m[n - 1] = 0;                      // 起止都静止
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
    if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; }
  }
  return (t) => {
    if (t <= x[0]) return y[0];
    if (t >= x[n - 1]) return y[n - 1];
    let i = 0; while (t > x[i + 1]) i++;
    const h = x[i + 1] - x[i], u = (t - x[i]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * y[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * y[i + 1] + (u3 - u2) * h * m[i + 1];
  };
}
const C = {}; for (const k in KEYS) C[k] = curve(KEYS[k]);

let meta = null, snailX = null, snailY = null, t0 = 0;
function setMeta(m) {
  meta = m; t0 = m.frames[0].film;
  // 蜗牛壳中心的 x（CSS px），轻度平滑当作摄影师的跟拍反应
  const raw = m.frames.map((f) => f.snail[0] + f.snail[2] * 0.39);
  snailY = m.frames.map((f) => f.snail[1] + f.snail[3] * 10.5 / 20);
  const R = 9, sm = raw.map((_, i) => { let a = 0, w = 0; for (let k = -R; k <= R; k++) { const j = Math.min(raw.length - 1, Math.max(0, i + k)); const g = Math.exp(-(k * k) / (2 * 4.5 * 4.5)); a += raw[j] * g; w += g; } return a / w; });
  snailX = { raw, sm };
}
function sample(arr, t) {
  const f = (t - t0) * meta.FPS, i = Math.max(0, Math.min(arr.length - 2, Math.floor(f))), u = Math.max(0, Math.min(1, f - i));
  return arr[i] * (1 - u) + arr[i + 1] * u;
}
function footIndex(t) { return Math.max(0, Math.min(meta.frames.length - 1, Math.round((t - t0) * meta.FPS))); }

// 手持：几条不成倍数的正弦叠加（确定性，不用随机数）
function hand(t, seed) {
  const f = [0.23, 0.41, 0.67, 1.13, 1.71], p = [0.3, 1.7, 2.9, 4.1, 5.3];
  let s = 0; for (let i = 0; i < 5; i++) s += Math.sin(6.2832 * f[i] * t + p[i] * (1 + seed)) / (1 + i * 0.6);
  return s / 2.2;
}
const rad = (a) => a * Math.PI / 180;
const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const W = 1920, H = 1080;

function at(t) {
  const v = {}; for (const k in C) v[k] = C[k](t);
  const sx = sample(snailX.sm, t), sxRaw = sample(snailX.raw, t), sy = sample(snailY, t);
  const tx = v.w * (sx + v.ox) + (1 - v.w) * v.tx;
  const ty = v.w * (sy + v.oy) + (1 - v.w) * v.ty;
  const sh = v.shake;
  const az = v.az + hand(t, 0.0) * sh * 3.0, el = v.el + hand(t + 3.1, 1.3) * sh * 2.0, roll = v.roll + hand(t + 7.7, 2.1) * sh * 1.6;
  const dd = v.d * (1 + hand(t + 11.3, 0.7) * sh * 0.02);
  const h = [Math.sin(rad(az)), Math.cos(rad(az))];
  const ce = Math.cos(rad(el)), se = Math.sin(rad(el));
  const T = [tx + hand(t + 5.5, 3.3) * sh * 0.8, ty + hand(t + 9.2, 4.4) * sh * 0.8, 0];
  const Cpos = [T[0] + dd * ce * h[0], T[1] + dd * ce * h[1], dd * se];
  const F = norm([T[0] - Cpos[0], T[1] - Cpos[1], -Cpos[2]]);
  let U = norm([-h[0] * se, -h[1] * se, ce]);
  let R = norm(cross(U, F));
  const cr = Math.cos(rad(roll)), sr = Math.sin(rad(roll));
  const R2 = [R[0] * cr + U[0] * sr, R[1] * cr + U[1] * sr, R[2] * cr + U[2] * sr];
  const U2 = [U[0] * cr - R[0] * sr, U[1] * cr - R[1] * sr, U[2] * cr - R[2] * sr];
  const focal = (W / 2) / Math.tan(rad(v.fov) / 2);
  // 对焦点：蜗牛壳（实际位置）或镜头目标点
  const fp = [v.fw * sxRaw + (1 - v.fw) * tx, v.fw * sy + (1 - v.fw) * ty, 0];
  const focus = Math.hypot(fp[0] - Cpos[0], fp[1] - Cpos[1], fp[2] - Cpos[2]) * v.fmul;
  return { C: Cpos, R: R2, U: U2, F, focal, focus, aperture: v.K, sub: v.sub, exposure: v.exposure, k1: v.k1, T };
}

// 输出像素 → 屏幕平面上的点（CSS px）；看不到平面返回 null
function ray(c, px, py) {
  const q = [px - W / 2, py - H / 2];
  const r2 = (q[0] * q[0] + q[1] * q[1]) / (W * W / 4 + H * H / 4);
  q[0] *= 1 + c.k1 * r2; q[1] *= 1 + c.k1 * r2;
  const d = norm([c.F[0] * c.focal + q[0] * c.R[0] - q[1] * c.U[0], c.F[1] * c.focal + q[0] * c.R[1] - q[1] * c.U[1], c.F[2] * c.focal + q[0] * c.R[2] - q[1] * c.U[2]]);
  if (d[2] >= -1e-4) return null;
  const s = -c.C[2] / d[2];
  return [c.C[0] + s * d[0], c.C[1] + s * d[1]];
}
// 画面边缘离屏幕边界还有多少 CSS px（负数 = 拍到了屏幕外面）
function coverage(t) {
  const c = at(t); let worst = Infinity;
  for (let i = 0; i <= 16; i++) for (const [px, py] of [[i / 16 * W, 0], [i / 16 * W, H], [0, i / 16 * H], [W, i / 16 * H]]) {
    const P = ray(c, px * 1.02 - W * 0.01, py * 1.02 - H * 0.01);
    if (!P) return -9999;
    worst = Math.min(worst, P[0], P[1], 1440 - P[0], 900 - P[1]);
  }
  return worst;
}
// 运动模糊取样数：快门内画面上最大的位移 / 2px
function project(c, P) {
  const v = [P[0] - c.C[0], P[1] - c.C[1], -c.C[2]];
  const z = v[0] * c.F[0] + v[1] * c.F[1] + v[2] * c.F[2];
  return [W / 2 + c.focal * (v[0] * c.R[0] + v[1] * c.R[1] + v[2] * c.R[2]) / z, H / 2 - c.focal * (v[0] * c.U[0] + v[1] * c.U[1] + v[2] * c.U[2]) / z];
}
function samplesFor(t, shutter) {
  const a = { ...at(t - shutter / 2), k1: 0 }, b = { ...at(t + shutter / 2), k1: 0 };
  let far = 0;
  for (const [px, py] of [[W / 2, H / 2], [0, 0], [W, 0], [0, H], [W, H]]) {
    const P = ray(a, px, py); if (!P) continue;
    const q = project(b, P); far = Math.max(far, Math.hypot(q[0] - px, q[1] - py));
  }
  return Math.max(1, Math.min(32, Math.ceil(far / 2.0)));
}
window.CAM = { at, setMeta, footIndex, coverage, samplesFor, project, ray, KEYS, get meta() { return meta; } };
})();
