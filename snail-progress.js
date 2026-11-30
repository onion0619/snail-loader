/*!
 * <snail-progress> v0.2 — 蜗牛进度（无依赖 Web Component）
 *
 * 一只俯视的半透明凝胶蜗牛，背着珍珠母贝壳，在屏幕上爬。
 *   - 爬过的地方 = 已完成的进度（虹彩黏液轨迹 / 擦掉的雾）
 *   - 没有新进度 = 卡住：蜗牛缩回壳里，壳上的螺旋纹亮起一道向内流动的光
 *   - 进度未知 = 蜗牛一直慢慢爬，螺旋纹上的光慢慢转
 *   - 完成 = 爬到尽头，缩进壳里离开；出错 = 缩进壳里、壳褪成灰色，给“重试”
 *
 * 形态 variant：
 *   card（默认）  文件卡片：大号百分比 + 虹彩轨迹 + 状态行
 *   bar           页面顶部：蜗牛沿屏幕顶边爬，留下一道虹彩黏液
 *   shell         壳生长：贝壳按真实的生长方式从壳顶一圈圈长出来（行内/按钮内）
 *   reveal        擦雾揭示：配 src 图片，蜗牛沿螺旋路线爬过起雾的图片，爬过的地方变清晰
 *
 * 属性：value（缺省 = 不确定进度）、max、state（active | stalled | complete | error）、variant、label、detail、
 *   src（reveal 用）、ratio（reveal 宽高比，默认 3/2）、size（shell 尺寸 px，默认 48）、
 *   stall-after（毫秒，默认 2000，0 关闭）、hide-on-complete、motion（reduce | full）、
 *   text-stalled、text-error、text-complete、retry-label
 * 事件：retry、phasechange（detail.phase）
 * 主题：--snail-ink / --snail-success / --snail-danger / --snail-surface / --snail-border / --snail-muted /
 *   --snail-groove / --snail-film-1…5（虹彩五色）/ --snail-display（百分比字体）；默认值用 light-dark()。
 */
(() => {
  if (customElements.get('snail-progress')) return;

  const TAU = Math.PI * 2;
  const GROW = 2.3;                       // 每转一圈半径放大倍数（对数螺线）
  const B = Math.log(GROW) / TAU;
  const NACRE = [[255, 203, 226], [190, 222, 255], [200, 245, 226], [255, 234, 186], [220, 202, 255]];
  const GREY = [[208, 210, 216], [190, 193, 200], [218, 220, 225], [200, 202, 208], [210, 211, 217]];
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const approach = (cur, to, rate, dt) => cur + (to - cur) * (1 - Math.exp(-rate * dt));
  const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const smooth = (t) => t * t * (3 - 2 * t);

  // ───────────────────────── 绘制：贝壳 ─────────────────────────
  // 以螺线极点为原点；螺线 r(θ) = R·e^{Bθ}，θ ≤ te ≤ 0。te < 0 时就是“还没长大”的壳。
  function shellPath(ctx, R, te) {
    ctx.beginPath();
    const n = 64;
    for (let i = 0; i <= n; i++) {
      const th = te - TAU + (TAU * i) / n, r = R * Math.exp(B * th);
      i ? ctx.lineTo(r * Math.cos(th), r * Math.sin(th)) : ctx.moveTo(r * Math.cos(th), r * Math.sin(th));
    }
    ctx.closePath();
  }
  function spiralLine(ctx, R, from, to, n) {
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const th = from + ((to - from) * i) / n, r = R * Math.exp(B * th);
      i ? ctx.lineTo(r * Math.cos(th), r * Math.sin(th)) : ctx.moveTo(r * Math.cos(th), r * Math.sin(th));
    }
  }
  // 整壳外接框中心相对极点的偏移（te = 0 时），用于把壳摆正
  const SHELL_CX = 0.17, SHELL_CY = -0.14;

  function drawShell(ctx, R, te, o) {
    const Re = R * Math.exp(B * te);
    const k = o.dpr || 1;
    // 投影
    ctx.save();
    shellPath(ctx, R, te);
    ctx.shadowColor = o.dark ? 'rgba(0,0,0,.55)' : 'rgba(20,22,40,.28)';
    const sh = o.shadow ?? 1;  // 投影强度；壳生长形态里调小，免得被画布边缘切成方块
    ctx.shadowBlur = Re * 0.55 * sh; ctx.shadowOffsetX = Re * 0.06 * sh; ctx.shadowOffsetY = Re * 0.2 * sh;
    ctx.fillStyle = '#ddd'; ctx.fill();
    ctx.restore();

    ctx.save();
    shellPath(ctx, R, te);
    ctx.clip();
    // 珍珠母：锥形渐变缓慢转动
    const pal = NACRE.map((c, i) => c.map((v, j) => mix(v, GREY[i][j], o.gray)));
    let g;
    if (ctx.createConicGradient) {
      g = ctx.createConicGradient(o.t * 0.4 + te * 0.5, 0, 0);
      for (let i = 0; i <= 5; i++) g.addColorStop(i / 5, rgba(pal[i % 5], 1));
    } else {
      g = ctx.createLinearGradient(-Re, -Re, Re, Re);
      pal.forEach((c, i) => g.addColorStop(i / 4, rgba(c, 1)));
    }
    ctx.fillStyle = g;
    ctx.fillRect(-Re * 1.3, -Re * 1.3, Re * 2.6, Re * 2.6);
    // 体积：屏幕左上来光（反向旋转到壳的局部坐标）
    const la = -(o.rot || 0), lx = -0.38 * Re, ly = -0.42 * Re;
    const hx = lx * Math.cos(la) - ly * Math.sin(la), hy = lx * Math.sin(la) + ly * Math.cos(la);
    const rg = ctx.createRadialGradient(hx, hy, 0, hx * 0.2, hy * 0.2, Re * 1.35);
    rg.addColorStop(0, 'rgba(255,255,255,.75)');
    rg.addColorStop(0.32, 'rgba(255,255,255,.08)');
    rg.addColorStop(1, o.dark ? 'rgba(10,10,30,.55)' : 'rgba(40,40,80,.32)');
    ctx.fillStyle = rg;
    ctx.fillRect(-Re * 1.3, -Re * 1.3, Re * 2.6, Re * 2.6);
    // 螺旋缝合线：暗线 + 一条亮边，读出层层叠叠
    const lw = Math.max(0.7 * k, Re * 0.075);
    spiralLine(ctx, R, te - 3.6 * TAU, te - TAU, 140);
    ctx.lineWidth = lw; ctx.lineCap = 'round';
    ctx.strokeStyle = o.dark ? 'rgba(30,20,60,.45)' : 'rgba(40,30,70,.38)';
    ctx.stroke();
    ctx.save(); ctx.scale(1.07, 1.07);
    spiralLine(ctx, R, te - 3.4 * TAU, te - TAU, 140);
    ctx.lineWidth = lw * 0.6; ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.stroke();
    ctx.restore();
    // 加载流光：沿螺纹向壳顶流动的彗星
    if (o.light > 0.01) {
      ctx.lineCap = 'round';
      if (o.rm) {
        spiralLine(ctx, R, te - 3.2 * TAU, te - TAU * 0.98, 120);
        ctx.lineWidth = lw * 1.4;
        ctx.strokeStyle = `rgba(255,255,255,${(0.25 + 0.55 * o.breath) * o.light})`;
        ctx.stroke();
      } else {
        const head = te - TAU - o.lu * 2.2 * TAU, seg = 0.09;
        for (let i = 0; i < 16; i++) {
          const a0 = head + i * seg, a1 = a0 + seg;
          if (a1 > te - TAU * 0.98) break;
          spiralLine(ctx, R, a0, a1, 4);
          ctx.lineWidth = lw * (1.9 - i * 0.07);
          ctx.strokeStyle = `rgba(255,255,255,${(1 - i / 16) * 0.95 * o.light})`;
          ctx.stroke();
        }
      }
    }
    // 高光
    ctx.save();
    ctx.translate(hx * 0.95, hy * 0.95); ctx.rotate(-0.7 + la);
    ctx.beginPath(); ctx.ellipse(0, 0, Re * 0.2, Re * 0.09, 0, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fill();
    ctx.restore();
    ctx.restore();
    // 外缘
    shellPath(ctx, R, te);
    ctx.lineWidth = Math.max(0.6 * k, Re * 0.04);
    ctx.strokeStyle = rgba(o.ink, o.dark ? 0.28 : 0.3);
    ctx.stroke();
  }

  // ───────────────────────── 绘制：蜗牛（俯视，朝 +x） ─────────────────────────
  function bodyPath(ctx, L, S, hr) {
    const f = 0.5 * L, b = -0.5 * L, w = 0.6 * S;
    ctx.beginPath();
    ctx.moveTo(b, 0);
    ctx.bezierCurveTo(b + 0.2 * L, -0.3 * w, -0.2 * L, -w, 0.02 * L, -w);
    ctx.bezierCurveTo(0.22 * L, -w, f - hr * 1.6, -hr, f - hr, -hr);
    ctx.arc(f - hr, 0, hr, -Math.PI / 2, Math.PI / 2);
    ctx.bezierCurveTo(f - hr * 1.6, hr, 0.22 * L, w, 0.02 * L, w);
    ctx.bezierCurveTo(-0.2 * L, w, b + 0.2 * L, 0.3 * w, b, 0);
    ctx.closePath();
  }

  function drawSnail(ctx, S, s) {
    if (s.alpha < 0.01) return;
    const L0 = 3 * S, shellX = -0.05 * L0, r = s.retract;
    const R = 0.82 * S;
    ctx.save();
    ctx.globalAlpha = s.alpha;
    const fade = 1 - 0.35 * smooth(r);           // 缩回壳里时身体也变淡
    // 身体
    ctx.save();
    ctx.translate(shellX, 0);
    ctx.scale(1 - 0.62 * r, 1 - 0.32 * r);
    ctx.translate(-shellX, 0);
    const L = L0 * (1 + 0.06 * Math.sin(s.phase) * s.moving);
    const hr = 0.38 * S, f = 0.5 * L;
    bodyPath(ctx, L, S, hr);
    ctx.save();
    ctx.shadowColor = s.dark ? 'rgba(0,0,0,.6)' : 'rgba(20,22,40,.18)';
    ctx.shadowBlur = S * 0.6; ctx.shadowOffsetY = S * 0.12;
    const gel = s.onPhoto ? [238, 234, 255] : s.dark ? [214, 208, 250] : [178, 172, 214];
    const gg = ctx.createRadialGradient(0.28 * L, -0.15 * S, 0, 0.1 * L, 0, L * 0.62);
    gg.addColorStop(0, rgba(gel, (s.onPhoto ? 0.78 : s.dark ? 0.5 : 0.62) * fade));
    gg.addColorStop(1, rgba(gel, (s.onPhoto ? 0.45 : s.dark ? 0.22 : 0.3) * fade));
    ctx.fillStyle = gg; ctx.fill();
    ctx.restore();
    ctx.lineWidth = Math.max(0.6 * s.dpr, S * 0.05);
    ctx.strokeStyle = s.onPhoto ? `rgba(255,255,255,${0.7 * fade})` : rgba(s.ink, (s.dark ? 0.4 : 0.32) * fade);
    ctx.stroke();
    // 腹足波：从尾到头移动的淡色带
    if (s.moving > 0.02) {
      ctx.save(); bodyPath(ctx, L, S, hr); ctx.clip();
      ctx.lineWidth = S * 0.2;
      for (let i = 0; i < 3; i++) {
        const u = ((s.phase / TAU) * 0.5 + i / 3) % 1, x = -0.5 * L + u * L;
        ctx.beginPath(); ctx.moveTo(x, -S); ctx.lineTo(x - S * 0.15, S);
        ctx.strokeStyle = `rgba(255,255,255,${0.22 * s.moving})`; ctx.stroke();
      }
      ctx.restore();
    }
    // 头部高光
    ctx.beginPath(); ctx.arc(f - hr, 0, hr * 0.6, -1.25, -0.35);
    ctx.lineWidth = S * 0.09; ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(255,255,255,${0.7 * fade})`; ctx.stroke();
    // 触角
    const t = (1 - smooth(clamp(r * 1.6))) * s.tent;
    if (t > 0.02) {
      for (const sg of [-1, 1]) {
        const sway = Math.sin(s.t * 2.2 + sg) * 0.07 * (s.rm ? 0 : 1);
        const a = sg * (0.36 + sway), len = 0.62 * S * t;
        const bx = f - hr * 0.55, by = sg * hr * 0.5;
        const tx = bx + len * Math.cos(a), ty = by + len * Math.sin(a);
        ctx.beginPath(); ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(bx + len * 0.55, by + len * 0.55 * Math.sin(a * 0.5), tx, ty);
        ctx.lineWidth = Math.max(0.8 * s.dpr, S * 0.085);
        const tc = s.onPhoto ? [255, 255, 255] : s.ink;
        ctx.strokeStyle = rgba(tc, s.dark || s.onPhoto ? 0.75 : 0.5); ctx.stroke();
        ctx.beginPath(); ctx.arc(tx, ty, S * 0.1 * Math.max(0.5, t), 0, TAU);
        ctx.fillStyle = rgba(tc, s.dark || s.onPhoto ? 0.9 : 0.72); ctx.fill();
        // 下触角
        const a2 = sg * 1.0, l2 = 0.22 * S * t;
        ctx.beginPath(); ctx.moveTo(f - hr * 0.15, sg * hr * 0.5);
        ctx.lineTo(f - hr * 0.15 + l2 * Math.cos(a2), sg * hr * 0.5 + l2 * Math.sin(a2));
        ctx.lineWidth = Math.max(0.6 * s.dpr, S * 0.06);
        ctx.strokeStyle = rgba(s.onPhoto ? [255, 255, 255] : s.ink, 0.4); ctx.stroke();
      }
    }
    ctx.restore();
    // 壳
    ctx.save();
    ctx.translate(shellX, 0);
    const rot = 0.35;
    ctx.rotate(rot);
    ctx.translate(-SHELL_CX * R, -SHELL_CY * R);
    drawShell(ctx, R, 0, { ...s, rot: rot + (s.heading || 0) });
    ctx.restore();
    ctx.restore();
  }

  // ───────────────────────── 擦雾路线：矩形向内螺旋 + 圆角，等距采样 ─────────────────────────
  function revealPath(W, H, w) {
    let x0 = w * 0.5, y0 = w * 0.5, x1 = W - w * 0.5, y1 = H - w * 0.5;
    const pts = [[x0, y0]], min = w * 0.35;
    for (let guard = 0; guard < 40; guard++) {
      pts.push([x1, y0]); y0 += w; if (y1 - y0 < min) break;
      pts.push([x1, y1]); x1 -= w; if (x1 - x0 < min) break;
      pts.push([x0, y1]); y1 -= w; if (y1 - y0 < min) break;
      pts.push([x0, y0]); x0 += w; if (x1 - x0 < min) break;
    }
    // 圆角
    const rnd = [pts[0]], rad = w * 0.5;
    for (let i = 1; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i - 1], [px, py] = pts[i], [cx, cy] = pts[i + 1];
      const d1 = Math.hypot(px - ax, py - ay), d2 = Math.hypot(cx - px, cy - py);
      const r1 = Math.min(rad, d1 / 2), r2 = Math.min(rad, d2 / 2);
      const sx = px - ((px - ax) / d1) * r1, sy = py - ((py - ay) / d1) * r1;
      const ex = px + ((cx - px) / d2) * r2, ey = py + ((cy - py) / d2) * r2;
      for (let j = 0; j <= 8; j++) {
        const t = j / 8, u = 1 - t;
        rnd.push([u * u * sx + 2 * u * t * px + t * t * ex, u * u * sy + 2 * u * t * py + t * t * ey]);
      }
    }
    rnd.push(pts[pts.length - 1]);
    // 等距重采样
    const step = Math.max(2, w / 14), out = [rnd[0]], lens = [0];
    let acc = 0, carry = 0;
    for (let i = 1; i < rnd.length; i++) {
      const [ax, ay] = rnd[i - 1], [bx, by] = rnd[i];
      const d = Math.hypot(bx - ax, by - ay);
      let pos = step - carry;
      while (pos <= d) {
        const t = pos / d;
        out.push([ax + (bx - ax) * t, ay + (by - ay) * t]);
        lens.push(acc + pos);
        pos += step;
      }
      carry = d - (pos - step);
      acc += d;
    }
    // 蜿蜒：沿法线方向轻微摆动，不像机器画的矩形框
    const A = w * 0.12, lam = w * 3.4;
    const wob = out.map((p, i) => {
      const a = out[Math.max(0, i - 2)], b = out[Math.min(out.length - 1, i + 2)];
      const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
      const k = A * Math.sin((lens[i] / lam) * TAU) * Math.min(1, lens[i] / lam);
      return [p[0] - (dy / d) * k, p[1] + (dx / d) * k];
    });
    return { pts: wob, lens, total: lens[lens.length - 1], step };
  }

  // ───────────────────────── 全局帧循环 ─────────────────────────
  const Ticker = {
    set: new Set(), raf: 0, last: 0,
    add(i) { this.set.add(i); if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(Ticker.loop); } },
    delete(i) { this.set.delete(i); },
    loop(now) {
      const T = Ticker, dt = Math.min(0.05, (now - T.last) / 1000);
      T.last = now;
      T.set.forEach((i) => i._frame(dt, now / 1000));
      T.raf = T.set.size ? requestAnimationFrame(T.loop) : 0;
    },
  };

  const GLYPH = {
    complete: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="6.25"/><path d="M5.4 8.2l1.8 1.8 3.4-3.7"/></svg>',
    error: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="6.25"/><path d="M8 4.9v3.6"/><path d="M8 11.1v.01"/></svg>',
  };

  const CSS = `
:host{
  --_ink:var(--snail-ink,light-dark(#17181d,#eef0f6));
  --_success:var(--snail-success,light-dark(#13865a,#5fd49a));
  --_danger:var(--snail-danger,light-dark(#cf3545,#ff7a86));
  --_surface:var(--snail-surface,light-dark(rgb(255 255 255/.78),rgb(26 27 34/.72)));
  --_border:var(--snail-border,light-dark(rgb(20 22 30/.08),rgb(255 255 255/.08)));
  --_muted:var(--snail-muted,light-dark(#666976,#9195a5));
  --_groove:var(--snail-groove,light-dark(rgb(20 22 40/.07),rgb(255 255 255/.07)));
  --_f1:var(--snail-film-1,light-dark(#f08fbd,#ffb3d6));
  --_f2:var(--snail-film-2,light-dark(#7fb5f5,#a6cfff));
  --_f3:var(--snail-film-3,light-dark(#6fd3a8,#a0efcc));
  --_f4:var(--snail-film-4,light-dark(#efc36a,#ffdf9c));
  --_f5:var(--snail-film-5,light-dark(#a98df0,#cbb5ff));
  --_ease:cubic-bezier(.65,0,.35,1);
  display:block;color:var(--_ink);font:inherit;
  transition:opacity .6s var(--_ease);
}
:host([variant=shell]){display:inline-block}
:host([variant=bar]){pointer-events:none}
:host([hidden]){display:none}
:host([data-hidden]){opacity:0}
*,*::before,*::after{box-sizing:border-box}
.root{position:relative;--t0:0;--t1:0}
.probe{position:absolute;width:0;height:0;overflow:hidden;visibility:hidden}
.p-ink{color:var(--_ink)}.p-ok{color:var(--_success)}.p-bad{color:var(--_danger)}
.sr{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.label{font-size:14px;font-weight:500;line-height:20px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pct{flex:none;font-family:var(--snail-display,inherit);font-variant-numeric:tabular-nums;white-space:nowrap}
.pct small{font-size:.5em;opacity:.55;margin-left:.08em;font-weight:500}
.root.ind .pct{visibility:hidden}
.track{position:relative}
.cv{position:absolute;display:block;pointer-events:none}
.status{display:flex;align-items:center;gap:6px;min-width:0;font-size:12.5px;line-height:18px;color:var(--_muted);transition:color .3s var(--_ease)}
.status-text{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-variant-numeric:tabular-nums}
.glyph{display:none;flex:none;width:14px;height:14px}.glyph svg{display:block;width:100%;height:100%}
.retry{
  display:none;flex:none;align-items:center;height:28px;padding:0 12px;border-radius:999px;
  border:1px solid var(--_border);background:color-mix(in srgb,var(--_ink) 6%,transparent);color:var(--_ink);
  font:inherit;font-size:12.5px;font-weight:500;cursor:pointer;pointer-events:auto;
  transition:background-color .15s var(--_ease),transform .15s var(--_ease);
}
.retry:hover{background:color-mix(in srgb,var(--_ink) 11%,transparent)}
.retry:active{transform:scale(.97)}
.retry:focus-visible{outline:2px solid var(--_f2);outline-offset:2px}
.root[data-phase=error] .retry{display:inline-flex}
.root[data-phase=error] .status{color:var(--_danger)}
.root[data-phase=complete] .status{color:var(--_success)}
.root[data-phase=error] .glyph,.root[data-phase=complete] .glyph{display:block}

/* 虹彩黏液轨迹 */
.trail{
  position:absolute;left:calc(var(--t0) * 1%);width:calc((var(--t1) - var(--t0)) * 1%);border-radius:999px;overflow:hidden;
  background:linear-gradient(90deg,var(--_f1),var(--_f2),var(--_f3),var(--_f4),var(--_f5),var(--_f1));
  background-size:300% 100%;animation:film 10s linear infinite;
  -webkit-mask-image:linear-gradient(90deg,rgb(0 0 0/.25),#000 50%);mask-image:linear-gradient(90deg,rgb(0 0 0/.25),#000 50%);
}
.trail::before{content:"";position:absolute;inset:0;border-radius:inherit;
  background:linear-gradient(180deg,rgb(255 255 255/.75),rgb(255 255 255/.12) 42%,rgb(255 255 255/0) 58%,rgb(255 255 255/.3));}
.trail::after{content:"";position:absolute;top:0;bottom:0;left:-60px;width:60px;
  background:linear-gradient(90deg,transparent,rgb(255 255 255/.85),transparent);animation:sheen 3.2s var(--_ease) infinite;transition:opacity .3s}
.root:not([data-phase=determinate]) .trail::after{opacity:0}
.root[data-phase=stalled] .trail,.root[data-phase=error] .trail{animation-play-state:paused}
.root[data-phase=complete]{--_f1:var(--_success);--_f2:color-mix(in srgb,var(--_success) 55%,#fff);--_f3:var(--_success);--_f4:color-mix(in srgb,var(--_success) 70%,#fff);--_f5:var(--_success)}
.root[data-phase=error]{--_f1:var(--_danger);--_f2:color-mix(in srgb,var(--_danger) 50%,#999);--_f3:var(--_danger);--_f4:color-mix(in srgb,var(--_danger) 65%,#bbb);--_f5:var(--_danger)}

/* card */
.root[data-variant=card]{
  background:var(--_surface);border:1px solid var(--_border);border-radius:20px;padding:16px 18px 14px;
  -webkit-backdrop-filter:blur(18px) saturate(1.5);backdrop-filter:blur(18px) saturate(1.5);
  box-shadow:inset 0 1px 0 rgb(255 255 255/.35),0 18px 40px -24px rgb(10 12 30/.35);
}
.root[data-variant=card] .head{display:flex;align-items:flex-end;justify-content:space-between;gap:14px;min-width:0}
.root[data-variant=card] .head .label{align-self:center}
.root[data-variant=card] .pct{font-size:32px;line-height:1;font-weight:600;letter-spacing:-.035em}
.root[data-variant=card] .track{height:12px;margin-top:26px;border-radius:999px;background:var(--_groove)}
.root[data-variant=card] .trail{top:0;bottom:0}
.root[data-variant=card] .cv{left:-12px;top:-26px;width:calc(100% + 24px);height:calc(100% + 52px)}
.root[data-variant=card] .foot{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:28px;margin-top:12px}

/* bar：沿屏幕顶边爬 */
.root[data-variant=bar] .head{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.root[data-variant=bar] .track{height:28px;--_trail-top:10px}
.root[data-variant=bar] .trail{top:10px;height:6px}
.root[data-variant=bar] .cv{inset:0;width:100%;height:100%}
.root[data-variant=bar] .foot{
  position:absolute;top:34px;right:12px;display:none;align-items:center;gap:10px;
  padding:4px 4px 4px 12px;border-radius:999px;background:var(--_surface);border:1px solid var(--_border);
  -webkit-backdrop-filter:blur(16px) saturate(1.5);backdrop-filter:blur(16px) saturate(1.5);
  box-shadow:0 10px 30px -14px rgb(10 12 30/.4);
}
.root[data-variant=bar][data-phase=error] .foot{display:flex}

/* shell：壳生长 */
.root[data-variant=shell]{display:inline-grid;grid-template-columns:auto minmax(0,auto);grid-template-areas:"t h" "t f";column-gap:12px;align-items:center}
.root[data-variant=shell] .track{grid-area:t;width:var(--_size,48px);height:var(--_size,48px)}
.root[data-variant=shell] .cv{inset:0;width:100%;height:100%}
.root[data-variant=shell] .trail{display:none}
.root[data-variant=shell] .head{grid-area:h;align-self:end;display:flex;align-items:baseline;gap:8px;min-width:0}
.root[data-variant=shell] .pct{font-size:13px;color:var(--_muted)}
.root[data-variant=shell] .foot{grid-area:f;align-self:start;display:flex;align-items:center;gap:10px;min-width:0}
.root[data-variant=shell] .retry{height:24px;padding:0 10px}
:host([variant=shell][compact]) .head,:host([variant=shell][compact]) .foot{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
:host([variant=shell][compact]) .root{column-gap:0}

/* reveal：擦雾揭示 */
.root[data-variant=reveal]{display:grid;border-radius:22px;overflow:hidden;isolation:isolate;background:var(--_groove);
  box-shadow:0 30px 60px -34px rgb(10 12 30/.55)}
.root[data-variant=reveal] .track{grid-area:1/1;width:100%;aspect-ratio:var(--_ratio,3/2)}
.root[data-variant=reveal] .cv{inset:0;width:100%;height:100%}
.root[data-variant=reveal] .trail{display:none}
.root[data-variant=reveal] .head,.root[data-variant=reveal] .foot{
  grid-area:1/1;z-index:1;margin:12px;display:flex;align-items:center;gap:10px;min-width:0;max-width:calc(100% - 24px);
  padding:6px 14px;border-radius:999px;color:var(--_ink);
  background:light-dark(rgb(255 255 255/.55),rgb(14 15 20/.5));border:1px solid light-dark(rgb(255 255 255/.6),rgb(255 255 255/.12));
  -webkit-backdrop-filter:blur(14px) saturate(1.6);backdrop-filter:blur(14px) saturate(1.6);
}
.root[data-variant=reveal] .head{align-self:start;justify-self:start}
.root[data-variant=reveal] .foot{align-self:end;justify-self:start}
.root[data-variant=reveal] .pct{font-size:15px;font-weight:600}
.root[data-variant=reveal] .status{color:var(--_ink)}
.root[data-variant=reveal][data-phase=error] .status{color:var(--_danger)}
.root[data-variant=reveal][data-phase=complete] .status{color:var(--_success)}
.root[data-variant=reveal] .retry{margin:-2px -10px -2px 2px;height:26px}

/* 减少动态 */
.rm .trail,.rm .trail::after{animation:none}
.rm .trail::after{display:none}
.rm.ind .trail{-webkit-mask-image:none;mask-image:none;animation:breathe 1.8s ease-in-out infinite alternate}
.rm.ind:not([data-phase=indeterminate]) .trail{animation:none;opacity:.3}

@keyframes film{to{background-position:300% 0}}
@keyframes sheen{to{left:100%}}
@keyframes breathe{from{opacity:.18}to{opacity:.55}}
`;

  const TEMPLATE = `
<div class="root" part="root">
  <div class="head" part="head"><span class="label" id="label" part="label"></span><span class="pct" part="value" aria-hidden="true"><span class="n">0</span><small>%</small></span></div>
  <div class="track" part="track" role="progressbar" aria-labelledby="label" aria-describedby="status" aria-valuemin="0">
    <div class="trail"></div><canvas class="cv"></canvas>
  </div>
  <div class="foot" part="foot">
    <span class="status" id="status"><span class="glyph"></span><span class="status-text"></span></span>
    <button class="retry" type="button" part="retry"></button>
  </div>
  <span class="sr" aria-live="polite" aria-atomic="true"></span>
  <span class="probe" aria-hidden="true"><i class="p-ink"></i><i class="p-ok"></i><i class="p-bad"></i></span>
</div>`;

  const ATTRS = ['value', 'max', 'state', 'variant', 'label', 'detail', 'src', 'ratio', 'size', 'stall-after',
    'hide-on-complete', 'motion', 'text-stalled', 'text-error', 'text-complete', 'retry-label'];

  const parseColor = (str) => {
    const m = (str || '').match(/-?[\d.]+/g);
    if (!m) return [0, 0, 0];
    const v = m.slice(0, 3).map(Number);
    return str.startsWith('color(') ? v.map((x) => x * 255) : v;
  };

  class SnailProgress extends HTMLElement {
    static get observedAttributes() { return ATTRS; }

    constructor() {
      super();
      const sr = this.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>${CSS}</style>${TEMPLATE}`;
      const $ = (s) => sr.querySelector(s);
      this._el = {
        root: $('.root'), label: $('.label'), n: $('.pct .n'), track: $('.track'), cv: $('.cv'),
        status: $('.status-text'), glyph: $('.glyph'), retry: $('.retry'), sr: $('.sr'),
        pInk: $('.p-ink'),
      };
      this._ctx = this._el.cv.getContext('2d');
      this._shown = 0; this._vel = 0; this._target = 0;
      this._auto = false; this._phase = ''; this._timers = {};
      this._a = { retract: 0, gray: 0, alpha: 1, light: 0, lu: 0, phase: 0, moving: 0, t: 0, ind: 0, frost: 1, heading: 0, doneAt: 0, clock: 0 };
      this._col = { ink: [23, 24, 29], dark: false };
      this._colorAge = 99;
      this._visible = false;
      this._mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      this._onMq = () => this._render();
      this._ro = new ResizeObserver(() => this._resize());
      this._io = new IntersectionObserver((es) => {
        this._visible = es[es.length - 1].isIntersecting;
        this._visible ? Ticker.add(this) : Ticker.delete(this);
      }, { rootMargin: '200px' });
      this._el.retry.addEventListener('click', () => {
        this.dispatchEvent(new CustomEvent('retry', { bubbles: true, composed: true }));
      });
    }

    connectedCallback() {
      this._mq.addEventListener('change', this._onMq);
      this._ro.observe(this._el.cv);
      this._io.observe(this);
      this._render(true);
      this._armStall();
      if (this.getAttribute('src')) this._loadSrc();
    }

    disconnectedCallback() {
      this._mq.removeEventListener('change', this._onMq);
      this._ro.disconnect(); this._io.disconnect();
      Ticker.delete(this);
      Object.values(this._timers).forEach(clearTimeout);
    }

    attributeChangedCallback(name, oldV, newV) {
      if (oldV === newV || !this.isConnected) return;
      if (name === 'value' || name === 'state') this._auto = false;
      if (name === 'src') this._loadSrc();
      this._render();
      if (name === 'variant' || name === 'size' || name === 'ratio') this._resize();
      if (name === 'value' || name === 'state' || name === 'stall-after') this._armStall();
    }

    // ── 公开 API ──
    get value() {
      const v = this.getAttribute('value');
      if (v === null || v.trim() === '' || !isFinite(+v)) return null;
      return Math.min(Math.max(+v, 0), this.max);
    }
    set value(v) { v === null || v === undefined ? this.removeAttribute('value') : this.setAttribute('value', String(v)); }
    get max() { const m = +this.getAttribute('max'); return m > 0 ? m : 100; }
    set max(v) { this.setAttribute('max', String(v)); }
    get state() { return this.getAttribute('state') || 'active'; }
    set state(v) { v ? this.setAttribute('state', v) : this.removeAttribute('state'); }
    get phase() { return this._phase; }
    get stalled() { return this._phase === 'stalled'; }

    // ── 状态 ──
    get _variant() {
      const v = this.getAttribute('variant');
      return v === 'bar' || v === 'shell' || v === 'reveal' ? v : 'card';
    }
    _computePhase() {
      const s = this.state, v = this.value;
      if (s === 'error') return 'error';
      if (s === 'complete' || (v !== null && v >= this.max)) return 'complete';
      if (s === 'stalled' || (this._auto && v !== null)) return 'stalled';
      return v === null ? 'indeterminate' : 'determinate';
    }
    _reduced() {
      const m = this.getAttribute('motion');
      return m === 'reduce' || (m !== 'full' && this._mq.matches);
    }
    _armStall() {
      clearTimeout(this._timers.stall);
      const ms = this.hasAttribute('stall-after') ? +this.getAttribute('stall-after') : 2000;
      if (!(ms > 0) || this._auto || this._computePhase() !== 'determinate' || this.state !== 'active') return;
      this._timers.stall = setTimeout(() => { this._auto = true; this._render(); }, ms);
    }

    _render(first = false) {
      const el = this._el, variant = this._variant, bar = variant === 'bar';
      const phase = this._computePhase(), prev = this._phase;
      const v = this.value, max = this.max;
      const ind = v === null && phase !== 'complete';
      this._rm = this._reduced();
      this._ind = ind;

      el.root.dataset.phase = phase;
      el.root.dataset.variant = variant;
      el.root.classList.toggle('ind', ind);
      el.root.classList.toggle('rm', this._rm);
      el.root.style.setProperty('--_size', (+this.getAttribute('size') || 48) + 'px');
      el.root.style.setProperty('--_ratio', this.getAttribute('ratio') || '3/2');

      const msg = {
        stalled: this.getAttribute('text-stalled') || (bar ? '网络较慢，正在等待' : '网络不稳，蜗牛先缩回壳里等一等…'),
        error: this.getAttribute('text-error') || (bar ? '页面加载失败' : '加载失败，检查网络后再试'),
        complete: this.getAttribute('text-complete') || '已完成',
      };
      el.label.textContent = this.getAttribute('label') || (bar ? '页面加载进度' : '加载进度');
      el.retry.textContent = this.getAttribute('retry-label') || '重试';
      const statusText = msg[phase] || this.getAttribute('detail') || '正在加载…';
      el.status.textContent = statusText;
      el.glyph.innerHTML = GLYPH[phase] || '';

      const t = el.track;
      t.setAttribute('aria-valuemax', String(max));
      t.setAttribute('aria-busy', String(phase !== 'complete' && phase !== 'error'));
      if (ind) {
        t.removeAttribute('aria-valuenow');
        t.setAttribute('aria-valuetext', statusText);
      } else {
        const now = phase === 'complete' ? max : v;
        const pct = Math.round((now / max) * 100);
        t.setAttribute('aria-valuenow', String(Math.round(now)));
        t.setAttribute('aria-valuetext', msg[phase] ? `${pct}%，${msg[phase]}` : `${pct}%`);
      }

      const target = phase === 'complete' ? 100 : ind ? 0 : (v / max) * 100;
      this._target = target;
      if (first || this._rm || target < this._shown - 0.5) { this._shown = target; this._vel = 0; }
      if (first && phase === 'complete') { this._a.doneAt = -10; this._a.retract = 1; this._a.alpha = 0; this._a.frost = 0; }
      if (first) this._paintText();

      if (phase !== prev) {
        if (phase !== 'complete') { this._a.doneAt = 0; this.removeAttribute('data-hidden'); }
        if (prev === 'complete' || (prev && target < 1)) { this._a.frost = 1; }
        if (prev) {
          const say = msg[phase] || (prev === 'stalled' || prev === 'error' ? '已恢复加载' : '');
          if (say) this._announce(say);
        }
        this._phase = phase;
        if (prev) this.dispatchEvent(new CustomEvent('phasechange', { bubbles: true, detail: { phase, previous: prev } }));
      }
    }

    _announce(text) {
      const sr = this._el.sr;
      sr.textContent = '';
      clearTimeout(this._timers.sr);
      this._timers.sr = setTimeout(() => { sr.textContent = text; }, 60);
    }

    _paintText() {
      this._el.n.textContent = String(Math.round(this._shown));
    }

    // ── 尺寸与资源 ──
    _resize() {
      const cv = this._el.cv, r = cv.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = Math.max(1, Math.round(r.width * dpr)), H = Math.max(1, Math.round(r.height * dpr));
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      const tr = this._el.track.getBoundingClientRect();
      this._geo = { dpr, W, H, padL: (tr.left - r.left) * dpr, padT: (tr.top - r.top) * dpr, tw: tr.width * dpr, th: tr.height * dpr };
      if (this._variant === 'reveal') this._buildReveal();
    }

    _loadSrc() {
      const src = this.getAttribute('src');
      this._img = null;
      if (!src) return;
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => { if (this.getAttribute('src') === src) { this._img = img; this._buildReveal(); } };
      img.src = src;
    }

    _buildReveal() {
      const g = this._geo;
      if (!g || g.W < 4) return;
      const { W, H, dpr } = g, img = this._img;
      const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
      const sharp = mk(), sctx = sharp.getContext('2d');
      if (img) {
        const s = Math.max(W / img.naturalWidth, H / img.naturalHeight);
        const iw = img.naturalWidth * s, ih = img.naturalHeight * s;
        sctx.drawImage(img, (W - iw) / 2, (H - ih) / 2, iw, ih);
      } else {
        const lg = sctx.createLinearGradient(0, 0, W, H);
        lg.addColorStop(0, '#c9d3ea'); lg.addColorStop(1, '#e9d6e6');
        sctx.fillStyle = lg; sctx.fillRect(0, 0, W, H);
      }
      // 起雾：缩小再放大做模糊 + 一层薄雾 + 水珠
      const small = document.createElement('canvas');
      small.width = Math.max(2, Math.round(W / 28)); small.height = Math.max(2, Math.round(H / 28));
      const smx = small.getContext('2d');
      smx.imageSmoothingQuality = 'high';
      smx.drawImage(sharp, 0, 0, small.width, small.height);
      const mid = document.createElement('canvas');
      mid.width = Math.round(W / 6); mid.height = Math.round(H / 6);
      const mdx = mid.getContext('2d'); mdx.imageSmoothingQuality = 'high';
      mdx.drawImage(small, 0, 0, mid.width, mid.height);
      const frost = mk(), f = frost.getContext('2d');
      f.imageSmoothingQuality = 'high';
      f.drawImage(mid, 0, 0, W, H);
      const dark = this._col.dark;
      f.fillStyle = dark ? 'rgba(14,16,24,.38)' : 'rgba(244,246,250,.5)';
      f.fillRect(0, 0, W, H);
      let seed = 7;
      const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      const drops = Math.round((W * H) / (2600 * dpr * dpr));
      for (let i = 0; i < drops; i++) {
        const x = rnd() * W, y = rnd() * H, r = (0.6 + rnd() * rnd() * 3.2) * dpr;
        f.beginPath(); f.arc(x, y, r, 0, TAU);
        f.fillStyle = dark ? 'rgba(255,255,255,.1)' : 'rgba(255,255,255,.4)'; f.fill();
        f.beginPath(); f.arc(x + r * 0.25, y + r * 0.3, r * 0.75, 0.2, 2.6);
        f.strokeStyle = 'rgba(0,0,0,.12)'; f.lineWidth = Math.max(0.5, r * 0.25); f.stroke();
      }
      const w = H / 7.2;
      this._rv = { sharp, frost, off: mk(), rim: mk(), path: revealPath(W, H, w), w, dark };
    }

    _readColors() {
      const cs = getComputedStyle(this._el.pInk).color;
      const ink = parseColor(cs);
      const dark = (0.299 * ink[0] + 0.587 * ink[1] + 0.114 * ink[2]) / 255 > 0.5;
      const changed = dark !== this._col.dark;
      this._col = { ink, dark };
      if (changed && this._variant === 'reveal') this._buildReveal();
    }

    // ── 每帧 ──
    _frame(dt, now) {
      if (!this._geo) this._resize();
      this._colorAge += dt;
      if (this._colorAge > 0.4) { this._colorAge = 0; this._readColors(); }
      const a = this._a, ph = this._phase, rm = this._rm, ind = this._ind, variant = this._variant;
      a.clock += dt;

      // 进度：临界阻尼弹簧，速度连续，缓入缓出不回弹
      const w0 = 9, before = this._shown - this._target;
      if (Math.abs(before) > 1e-3 || Math.abs(this._vel) > 1e-3) {
        this._vel += (-w0 * w0 * before - 2 * w0 * this._vel) * dt;
        this._shown += this._vel * dt;
        const after = this._shown - this._target;
        if (before * after < 0 || (Math.abs(after) < 0.03 && Math.abs(this._vel) < 0.3)) { this._shown = this._target; this._vel = 0; }
        this._paintText();
      }

      const reached = ph === 'complete' && this._shown >= 99.9;
      if (reached && !a.doneAt) a.doneAt = a.clock;
      const doneFor = a.doneAt ? a.clock - a.doneAt : 0;

      const tRetract = ph === 'error' ? 1 : ph === 'stalled' ? 0.62 : reached && doneFor > 0.25 ? 1 : 0;
      a.retract = rm ? tRetract : approach(a.retract, tRetract, 6, dt);
      const tAlpha = reached && doneFor > 0.5 ? 0 : rm && ind ? 0 : 1;
      a.alpha = rm ? tAlpha : approach(a.alpha, tAlpha, 5, dt);
      a.gray = approach(a.gray, ph === 'error' ? 1 : 0, 4, dt);
      a.light = approach(a.light, ph === 'stalled' || ph === 'indeterminate' ? 1 : 0, 5, dt);
      if (!rm) a.lu = (a.lu + dt / (ph === 'stalled' ? 1.2 : 2.8)) % 1;
      a.frost = rm ? (reached ? 0 : a.frost) : approach(a.frost, reached && doneFor > 0.1 ? 0 : 1, 2.6, dt);
      if (reached && doneFor > 0.1 && a.frost < 0.01) a.frost = 0;
      if (this.hasAttribute('hide-on-complete') && reached && doneFor > 1.2) this.setAttribute('data-hidden', '');

      let speed = Math.abs(this._vel);
      if (ind && ph === 'indeterminate' && !rm) {
        a.ind += dt * (variant === 'reveal' ? 0.055 : 0.1);
        if (a.ind > 1.15) a.ind = -0.05;
        speed = 10;
      }
      const movingTarget = rm || ph === 'stalled' || ph === 'error' ? 0 : clamp(speed / 10);
      a.moving = approach(a.moving, movingTarget, 6, dt);
      a.phase += dt * 10 * a.moving;
      if (!rm) a.t += dt;

      const g = this._geo, ctx = this._ctx;
      if (!g) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, g.W, g.H);
      const st = {
        retract: a.retract, alpha: a.alpha, gray: a.gray, light: a.light, lu: a.lu, phase: a.phase,
        moving: a.moving, t: a.t, tent: 1, rm, breath: 0.5 + 0.5 * Math.sin(now * 3.4),
        ink: this._col.ink, dark: this._col.dark, dpr: g.dpr,
      };

      if (variant === 'shell') return this._drawShellForm(ctx, g, st);
      if (variant === 'reveal') return this._drawReveal(ctx, g, st);

      // bar / card：轨迹（DOM）+ 蜗牛（canvas）
      let head, tail;
      if (ind && !reached) { head = rm ? 1 : a.ind; tail = rm ? 0 : head - 0.3; }
      else { head = this._shown / 100; tail = 0; }
      const root = this._el.root.style;
      root.setProperty('--t0', (clamp(tail) * 100).toFixed(2));
      root.setProperty('--t1', (clamp(head) * 100).toFixed(2));

      const S = (variant === 'bar' ? 8 : 12) * g.dpr, L0 = 3 * S;
      let cx = g.padL + head * g.tw - 0.42 * L0;
      if (!ind) cx = clamp(cx, g.padL + 0.5 * L0, g.padL + g.tw - 0.5 * L0);
      const cy = variant === 'bar' ? 13 * g.dpr : g.padT + g.th / 2;
      if (ind && !rm) st.alpha *= clamp(Math.min((head + 0.02) / 0.06, (1.12 - head) / 0.08));
      ctx.save();
      ctx.translate(cx, cy);
      drawSnail(ctx, S, st);
      ctx.restore();
    }

    _drawShellForm(ctx, g, st) {
      const a = this._a, ph = this._phase;
      const size = Math.min(g.W, g.H), R = size * 0.44;
      st.shadow = 0.3;
      const grow = ph === 'complete' ? 1 : this._ind ? 1 : this._shown / 100;
      const te = -(1 - grow) * 1.4 * TAU;
      ctx.save();
      ctx.translate(g.W / 2 - SHELL_CX * R, g.H / 2 - SHELL_CY * R);
      if (this._ind && ph !== 'complete') {
        const spin = st.rm ? 0 : a.t * 0.5;
        ctx.translate(SHELL_CX * R, SHELL_CY * R); ctx.rotate(spin); ctx.translate(-SHELL_CX * R, -SHELL_CY * R);
        st.rot = spin;
      }
      // 目标轮廓：一个还没长出来的壳的虚影
      if (grow < 1) {
        shellPath(ctx, R, 0);
        ctx.setLineDash([1.5 * g.dpr, 3 * g.dpr]);
        ctx.lineWidth = Math.max(1, g.dpr);
        ctx.strokeStyle = rgba(st.ink, 0.28);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (grow > 0.002) drawShell(ctx, R, te, st);
      ctx.restore();
    }

    _drawReveal(ctx, g, st) {
      const rv = this._rv, a = this._a, ph = this._phase;
      if (!rv) return;
      const { path, w } = rv, { pts, lens, total } = path;
      ctx.drawImage(rv.sharp, 0, 0);
      const reached = ph === 'complete' && this._shown >= 99.9;
      let l1, l0;
      if (this._ind && !reached) {
        if (st.rm) { l0 = 0; l1 = 0; } else { l1 = clamp(a.ind, 0, 1) * total; l0 = Math.max(0, l1 - total * 0.16); }
      } else { l0 = 0; l1 = (this._shown / 100) * total; }
      const bw = w * 1.38;
      const strokeRange = (c, lw) => {
        if (l1 - l0 < 0.5) return;
        const i0 = Math.max(0, Math.floor(l0 / path.step)), i1 = Math.min(pts.length - 1, Math.ceil(l1 / path.step));
        c.beginPath();
        c.moveTo(pts[i0][0], pts[i0][1]);
        for (let i = i0 + 1; i <= i1; i++) c.lineTo(pts[i][0], pts[i][1]);
        c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round';
        c.stroke();
      };
      // 雾层：擦掉走过的路线（三层描边做柔边）
      if (a.frost > 0.003) {
        const o = rv.off.getContext('2d');
        o.globalCompositeOperation = 'source-over';
        o.clearRect(0, 0, g.W, g.H);
        o.drawImage(rv.frost, 0, 0);
        o.globalCompositeOperation = 'destination-out';
        // 渐进柔边：越往外擦得越少，边缘像被水汽慢慢吃掉
        for (let k = 6; k >= 0; k--) {
          o.strokeStyle = `rgba(0,0,0,${k ? 0.16 : 1})`;
          strokeRange(o, bw * (0.9 + k * 0.09));
        }
        ctx.globalAlpha = a.frost;
        ctx.drawImage(rv.off, 0, 0);
        // 湿痕：虹彩细边 + 一道反光
        const r = rv.rim.getContext('2d');
        r.globalCompositeOperation = 'source-over';
        r.clearRect(0, 0, g.W, g.H);
        const film = r.createLinearGradient(0, 0, g.W, g.H);
        NACRE.forEach((c, i) => film.addColorStop(i / 4, rgba(c.map((v, j) => mix(v, GREY[i][j], st.gray)), 1)));
        r.strokeStyle = film; strokeRange(r, bw * 0.98);
        r.globalCompositeOperation = 'destination-out';
        r.strokeStyle = '#000'; strokeRange(r, bw * 0.92);
        r.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = a.frost * 0.32;
        ctx.drawImage(rv.rim, 0, 0);
        ctx.save();
        ctx.translate(-w * 0.18, -w * 0.2);
        ctx.strokeStyle = 'rgba(255,255,255,.14)';
        ctx.globalAlpha = a.frost;
        strokeRange(ctx, w * 0.07);
        ctx.restore();
        ctx.globalAlpha = 1;
      }
      // 蜗牛：沿路线前端，朝向切线
      if (st.alpha > 0.01 && pts.length > 2) {
        const S = w * 0.42;
        const lead = clamp(l1, 0, total);
        const i = Math.min(pts.length - 1, Math.round(lead / path.step));
        const j = Math.max(0, i - Math.max(2, Math.round(S / path.step)));
        let ang = Math.atan2(pts[i][1] - pts[j][1], pts[i][0] - pts[j][0]);
        if (i === j) ang = a.heading;
        let d = ang - a.heading; d = Math.atan2(Math.sin(d), Math.cos(d));
        a.heading = st.rm ? ang : a.heading + d * (1 - Math.exp(-14 * 0.016));
        const back = 0.42 * 3 * S;
        const x = pts[i][0] - Math.cos(a.heading) * back, y = pts[i][1] - Math.sin(a.heading) * back;
        if (this._ind && !st.rm) st.alpha *= clamp(Math.min(a.ind / 0.03, (1 - a.ind) / 0.03));
        st.heading = a.heading; st.onPhoto = true;
        ctx.save(); ctx.translate(x, y); ctx.rotate(a.heading);
        drawSnail(ctx, S, st);
        ctx.restore();
      }
    }
  }

  customElements.define('snail-progress', SnailProgress);
  window.SnailProgress = SnailProgress;
  SnailProgress.drawSnail = drawSnail;
  SnailProgress.drawShell = drawShell;
})();
