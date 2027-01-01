/*!
 * snail-ui.js v0.27 — 螺旋交互图标与组件库（27 个全族统一 32×20 坐标、14.4px 标准壳径、1.7px 等粗线条、无底框）
 *
 * 核心原则：
 *   1. 纯图标按钮统一按标准 UI icon 尺度设计（viewBox="0 0 32 20"、默认 24px 图标 / 40×40px 透明点击热区），
 *      去掉一切灰色/着色方形底框，支持 size / bare / disabled 属性与 currentColor 继承。
 *   2. 全站统一向右（→）顺时针经典螺旋，绝不镜像；缩壳/加载纯壳态/卡住红壳态时彻底清空身体与触角路径，
 *      只留一颗闭壳圆润的纯螺旋。
 *   3. 交互反馈克制在图形本体（轻缩放、颜色变化、火花、微晃），后台标签页自动暂停循环动画；
 *      表单控件支持 name 原生 <form> 提交与 width: 100% 自适应。
 *
 * 包含 27 个零依赖原生 Web Components：
 *   <snail-theme>    主题切换图标按钮（展开 ↔ 闭壳纯螺旋；支持 size / bare / disabled）
 *   <snail-password> 密码输入框（长蜗牛卷轴；支持 width:100% / name / disabled / 始终可输入）
 *   <snail-delete>   长按删除按钮（固定基线：左螺旋摊开成线 → 卷成红螺旋；支持 disabled）
 *   <snail-hold>     长按确认按钮（柔底按钮：波浪爬行进度 → 祖母绿完成；支持 disabled）
 *   <snail-rate>     评分控件（5 个极简圆点；支持 width:100% / name / disabled）
 *   <snail-details>  折叠面板（完整 2.2 圈壳，固定基线从左往右摊成短巧横线；支持 disabled）
 *   <snail-copy>     复制图标按钮（斜叠双蜗牛，紧凑 0.90× 后原件 + aria-live 提示；支持 size / bare / disabled）
 *   <snail-timer>    倒计时器（开放式盘香表盘：默认 5s，后台自动省电，支持 size / disabled）
 *   <snail-otp>      验证码输入框（原地卷起把数字卷入螺旋消失，再滑至居中旋转验证；支持 width:100% / name / disabled）
 *   <snail-loader>   加载指示图标按钮（纯壳 24% 弧线绕转 → 完成展开后左触角缩短、右触角拉长化成 ✓）
 *   <snail-stalled>  阻塞重试图标按钮（黑转红阻塞后明显晃两下，后台自动暂停；支持 size / bare / disabled）
 *   <snail-bell>     消息通知图标按钮（双触角顶两颗小圆点：未读实心红并周期轻晃，已读外圈墨色空心）
 *   <snail-mute>     静音切换图标按钮（耳蜗螺旋 + 呼吸声波 ↔ 居中划斜线；支持 size / bare / disabled）
 *   <snail-like>     点赞图标按钮（触角底部化成爱心：空心 ↔ 珊瑚红实心 + 3 道火花，无底框）
 *   <snail-top>      返回顶部图标按钮（颈部一体化延展成向上箭头，点击垂直发射回位；支持 auto-scroll / disabled）
 *   <snail-search>   搜索图标按钮（顺时针螺旋放大镜，点击微晃扫描）
 *   <snail-share>    分享图标按钮（螺旋枢纽引出双节点，点击涟漪扩散变绿）
 *   <snail-play>     播放控制图标按钮（开放顺时针旋环，播放态平滑慢转）
 *   <snail-power>    电源开关图标按钮（开放顺时针旋环 + 顶隙竖杠，开启亮祖母绿）
 *   <snail-history>  历史记录图标按钮（螺旋回溯表盘，点击逆时针快转一圈）
 *   <snail-user>     账户图标按钮（顺时针螺旋头像 + 弧形双肩）
 *   <snail-location> 定位图标按钮（水滴坐标针，针肚即为顺时针螺旋）
 *   <snail-undo>     撤销图标按钮（螺旋外圈向左甩出 ↩ 箭头，点击回卷）
 *   <snail-external> 外部链接图标按钮（颈部 45° 延展成 ↗，点击斜向发射回位）
 *   <snail-star>     收藏图标按钮（头顶五角星：空心 ↔ 琥珀金实心 + 3 道火花）
 *   <snail-chat>     评论图标按钮（圆润气泡短弧尾尖 + 右侧切线内旋，点击弹性回音）
 *   <snail-music>    音频开关图标按钮（螺旋音头 + 八分音符旗尾，播放轻摇）
 */
(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const f2 = (v) => Math.round(v * 100) / 100;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rotPt = (x, y, rad) => {
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    return [x * c - y * s, x * s + y * c];
  };

  function spiralPts(cx, cy, r0, turns, pitch, th0, dir = 1) {
    const k = pitch / TAU;
    const n = Math.round(turns * 60);
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = (TAU * turns * i) / n;
      const th = th0 + dir * a;
      const r = r0 - k * a;
      pts.push([cx + r * Math.cos(th), cy + r * Math.sin(th)]);
    }
    return pts;
  }

  function peelSpiralPts(cx, cy, rStart, rEnd, turns, th0, p = 1.45) {
    const n = Math.round(turns * 80);
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const th = th0 + TAU * turns * t;
      const r = rEnd + (rStart - rEnd) * Math.pow(1 - t, p);
      pts.push([cx + r * Math.cos(th), cy + r * Math.sin(th)]);
    }
    return pts;
  }

  const toD = (pts) =>
    pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join('');

  // ── 通用等距螺旋展开 / 反向卷回几何 ──
  function makeCoilGeom(R, turns, pitch, sw, N = 240) {
    const TH = turns * TAU;
    const B = pitch / TAU;
    const pts = [];
    const cum = [0];
    for (let i = 0; i <= N; i++) {
      const th = (TH * i) / N;
      const r = R - B * th;
      pts.push([r * Math.cos(th), r * Math.sin(th)]);
      if (i) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    }
    return { R, sw, N, pts, cum, LEN: cum[N] };
  }

  /**
   * mirror=false: 左侧螺旋从 xL 向右摊开成直线 [xL, xL+LEN*lineScale]
   * mirror=true : 镜像反射，直线左端卷起并向右滚动收成右侧螺旋（在 u=LEN 处完全无缝衔接！）
   * lineScale   : 保持完整正常螺旋圈数，同时让展开后的横线更短巧
   */
  function coilPath(geom, u, xL, GY, mirror = false, lineScale = 1) {
    const { N, pts, cum, LEN } = geom;
    const uc = clamp(u, 0, LEN);
    const span = LEN * lineScale;
    const mx = mirror ? (x) => 2 * xL + span - x : (x) => x;
    if (uc >= LEN - 0.05) {
      return `M${f2(mx(xL))} ${f2(GY)}H${f2(mx(xL + span))}`;
    }
    let lo = 1;
    let hi = N;
    while (lo < hi) {
      const m = (lo + hi) >> 1;
      if (cum[m] < uc) lo = m + 1;
      else hi = m;
    }
    const i = lo;
    const seg = cum[i] - cum[i - 1] || 1;
    const k = clamp((uc - cum[i - 1]) / seg, 0, 1);
    const px = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k;
    const py = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k;
    const phi = -Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]);
    const c = Math.cos(phi);
    const s = Math.sin(phi);
    const cx = xL + uc * lineScale;
    let d = uc > 0.25 ? `M${f2(mx(xL))} ${f2(GY)}H${f2(mx(cx))}` : `M${f2(mx(cx))} ${f2(GY)}`;
    for (let j = i; j <= N; j++) {
      const dx = pts[j][0] - px;
      const dy = pts[j][1] - py;
      d += `L${f2(mx(cx + c * dx - s * dy))} ${f2(GY - (s * dx + c * dy))}`;
    }
    return d;
  }

  const SHELL_CX = 12.5;
  const SHELL_CY = 10.5;
  const SHELL_OPEN_TH = 2.0;
  const SHELL_SHUT_TH = 1.58;
  const SHELL_OPEN_D = toD(spiralPts(SHELL_CX, SHELL_CY, 7.2, 2.2, 2.6, SHELL_OPEN_TH, 1));

  const RIG_SVG = (cls = 'snail', sw = 1.65, withGhost = false) =>
    `<svg class="${cls}" viewBox="0 0 32 20" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">` +
    `<path class="rig-body" d=""/>` +
    `<g class="rig-shell-g">` +
    (withGhost ? `<path class="rig-ghost" d="${SHELL_OPEN_D}" pathLength="100"/>` : '') +
    `<path class="rig-shell" d="${SHELL_OPEN_D}" pathLength="100"/></g>` +
    `<g class="rig-tents">` +
    `<path class="rig-tent1" d=""/>` +
    `<path class="rig-tent2" d=""/>` +
    `<circle class="rig-eye1" cx="0" cy="0" r="0" fill="currentColor" stroke="none"/>` +
    `<circle class="rig-eye2" cx="0" cy="0" r="0" fill="currentColor" stroke="none"/>` +
    `</g></svg>`;

  function createSnailRig(svg, opts = {}) {
    const tailLen = opts.tailLen ?? 5.6;
    const body = svg.querySelector('.rig-body');
    const ghost = svg.querySelector('.rig-ghost');
    const shell = svg.querySelector('.rig-shell');
    const shellG = svg.querySelector('.rig-shell-g');
    const tentsG = svg.querySelector('.rig-tents');
    const t1 = svg.querySelector('.rig-tent1');
    const t2 = svg.querySelector('.rig-tent2');
    const e1 = svg.querySelector('.rig-eye1');
    const e2 = svg.querySelector('.rig-eye2');
    let lastTh = -99;

    function update(s) {
      const extC = clamp(s.extend ?? 1, 0, 1);
      const tentA = clamp(s.tent1 ?? s.tent ?? 1, 0, 1.85);
      const tentB = clamp(s.tent2 ?? s.tent ?? 1, 0, 1.85);
      const tentMax = Math.max(tentA, tentB);
      const look = s.lookDeg ?? 0;
      const sway = s.swayDeg ?? 0;
      const stretch = s.stretch ?? 0;
      const sx = s.shellX ?? 0;
      const sy = s.shellY ?? (1 - extC) * 0.6;
      const sRot = s.shellRot ?? 0;

      const th0 = lerp(SHELL_SHUT_TH, SHELL_OPEN_TH, Math.pow(extC, 0.7));
      if (Math.abs(th0 - lastTh) > 0.004) {
        lastTh = th0;
        const d = toD(spiralPts(SHELL_CX, SHELL_CY, 7.2, 2.2, 2.6, th0, 1));
        shell.setAttribute('d', d);
        if (ghost) ghost.setAttribute('d', d);
      }

      shellG.setAttribute(
        'transform',
        `translate(${f2(sx)} ${f2(sy)}) rotate(${f2(sRot)} ${SHELL_CX} ${SHELL_CY})`
      );

      if (extC <= 0.025) {
        body.setAttribute('d', '');
        body.style.opacity = '0';
        t1.setAttribute('d', '');
        t2.setAttribute('d', '');
        e1.setAttribute('r', '0');
        e2.setAttribute('r', '0');
        tentsG.style.opacity = '0';
        return;
      }

      const xAnchor = 9.5;
      const xBack = lerp(xAnchor, Math.max(1.2, xAnchor - tailLen), Math.min(1, extC * 1.15));
      const xFlat = lerp(11.6, 20.5, extC) + stretch * 0.45;
      const xHead = lerp(13.2, 26.0, extC) + stretch;
      const yHead = lerp(17.7, 13.8, Math.pow(extC, 0.85));
      const c1x = lerp(xFlat, xHead, 0.56);
      const c2x = xHead - 0.5 * extC;
      const c2y = lerp(18, yHead, 0.36);

      body.setAttribute(
        'd',
        `M${f2(xBack)} 18H${f2(xFlat)}C${f2(c1x)} 18 ${f2(c2x)} ${f2(c2y)} ${f2(xHead)} ${f2(yHead)}`
      );
      body.style.opacity = String(f2(Math.min(1, extC * 4.5)));

      if (tentMax <= 0.035 || extC <= 0.16) {
        t1.setAttribute('d', '');
        t2.setAttribute('d', '');
        e1.setAttribute('r', '0');
        e2.setAttribute('r', '0');
        tentsG.style.opacity = '0';
        return;
      }

      const rad1 = ((look + sway) * Math.PI) / 180;
      const rad2 = ((look + sway * 1.18) * Math.PI) / 180;

      if (tentA > 0.03) {
        const b1x = xHead - 0.6;
        const b1y = yHead + 0.2;
        const [c1dx, c1dy] = rotPt(-0.2 * tentA, -3.0 * tentA, rad1);
        const [p1dx, p1dy] = rotPt(-1.6 * tentA, -5.1 * tentA, rad1);
        const tip1x = b1x + p1dx;
        const tip1y = b1y + p1dy;
        t1.setAttribute('d', `M${f2(b1x)} ${f2(b1y)}Q${f2(b1x + c1dx)} ${f2(b1y + c1dy)} ${f2(tip1x)} ${f2(tip1y)}`);
        e1.setAttribute('cx', String(f2(tip1x)));
        e1.setAttribute('cy', String(f2(tip1y)));
        e1.setAttribute('r', String(f2(0.95 * Math.min(1, tentA * 1.05))));
      } else {
        t1.setAttribute('d', '');
        e1.setAttribute('r', '0');
      }

      if (tentB > 0.03) {
        const b2x = xHead + 0.3;
        const b2y = yHead + 0.4;
        const [c2dx, c2dy] = rotPt(1.3 * tentB, -2.5 * tentB, rad2);
        const [p2dx, p2dy] = rotPt(3.2 * tentB, -4.3 * tentB, rad2);
        const tip2x = b2x + p2dx;
        const tip2y = b2y + p2dy;
        t2.setAttribute('d', `M${f2(b2x)} ${f2(b2y)}Q${f2(b2x + c2dx)} ${f2(b2y + c2dy)} ${f2(tip2x)} ${f2(tip2y)}`);
        e2.setAttribute('cx', String(f2(tip2x)));
        e2.setAttribute('cy', String(f2(tip2y)));
        e2.setAttribute('r', String(f2(0.95 * Math.min(1, tentB * 1.05))));
      } else {
        t2.setAttribute('d', '');
        e2.setAttribute('r', '0');
      }

      tentsG.style.opacity = String(f2(Math.min(1, (extC - 0.14) * 5 * tentMax * 1.4)));
    }

    return { update };
  }

  const BASE_CSS = `
:host{
  --_ink:var(--snail-ink,currentColor);
  --_line:var(--snail-line,color-mix(in srgb,currentColor 15%,transparent));
  --_line-strong:var(--snail-line-strong,color-mix(in srgb,currentColor 26%,transparent));
  --_surface:var(--snail-surface,color-mix(in srgb,currentColor 6%,transparent));
  --_surface-hover:var(--snail-surface-hover,color-mix(in srgb,currentColor 10%,transparent));
  --_muted:var(--snail-muted,color-mix(in srgb,currentColor 54%,transparent));
  --_bg:var(--snail-bg,light-dark(#fafafa,#0c0c0e));
  --_success:var(--snail-success,light-dark(#2d7a52,#6fcf97));
  --_danger:var(--snail-danger,light-dark(#c4383f,#ff7b7b));
  --_ease-out:cubic-bezier(.23,1,.32,1);
  --_sans:"Geist",ui-sans-serif,system-ui,-apple-system,"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;
  --_mono:"Geist Mono",ui-monospace,"SF Mono",Menlo,Consolas,monospace;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  vertical-align:middle;
  color:var(--snail-ink,inherit);
  font-family:var(--_sans);
  -webkit-font-smoothing:antialiased;
}
:host([hidden]){display:none}
:host([disabled]){opacity:0.42;pointer-events:none;cursor:not-allowed}
:host([aria-hidden="true"]),:host([inert]){pointer-events:none}
*,*::before,*::after{box-sizing:border-box}
button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}
button:focus-visible,input:focus-visible,[role="slider"]:focus-visible{
  outline:1.5px solid var(--_ink);outline-offset:4px;
}
svg.snail{display:block;overflow:visible;color:inherit}
.sr{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
`;

  const REDUCED_MQ = () => window.matchMedia('(prefers-reduced-motion: reduce)');
  const safeCapture = (el, id) => { try { el.setPointerCapture(id); } catch (_) { /* ignore */ } };
  const safeRelease = (el, id) => { try { if (el.hasPointerCapture(id)) el.releasePointerCapture(id); } catch (_) { /* ignore */ } };
  const define = (name, cls) => { if (!customElements.get(name)) customElements.define(name, cls); };

  const SIZE_PRESETS = { sm: '18px', md: '24px', lg: '32px' };
  function syncSizeVar(el) {
    const raw = (el.getAttribute('size') || '').trim();
    if (!raw) { el.style.removeProperty('--snail-size'); return; }
    const val = SIZE_PRESETS[raw] || (/^\d+(\.\d+)?$/.test(raw) ? `${raw}px` : raw);
    el.style.setProperty('--snail-size', val);
  }

  function syncDisabled(el, ...controls) {
    const off = el.hasAttribute('disabled');
    const decorative = el.getAttribute('aria-hidden') === 'true' || el.hasAttribute('inert');
    if (off) el.setAttribute('aria-disabled', 'true');
    else el.removeAttribute('aria-disabled');
    controls.forEach((c) => {
      if (!c) return;
      if ('disabled' in c && c.tagName !== 'DIV') c.disabled = off;
      if (decorative) c.setAttribute('tabindex', '-1');
      else if (off) c.setAttribute('tabindex', '-1');
      else c.setAttribute('tabindex', '0');
    });
  }

  function safeInternals(el) {
    try { return el.attachInternals ? el.attachInternals() : null; } catch (_) { return null; }
  }

  const visListeners = new Set();
  let visBound = false;
  function onVisibility(fn) {
    if (!visBound) {
      visBound = true;
      document.addEventListener('visibilitychange', () => {
        visListeners.forEach((cb) => cb(!document.hidden));
      });
    }
    visListeners.add(fn);
    return () => visListeners.delete(fn);
  }

  function renderBrandGlyph(container, width = 30) {
    container.innerHTML = RIG_SVG('snail', 1.7);
    const svg = container.querySelector('svg');
    svg.style.width = `${width}px`;
    svg.style.height = `${f2(width * 0.625)}px`;
    createSnailRig(svg, { tailLen: 5.8 }).update({ extend: 1, tent: 1, lookDeg: 0 });
  }

  window.SnailUI = {
    version: '0.27.0',
    renderBrandGlyph,
    createSnailRig,
    spiralPts,
  };

  // ═══════════════════════════════════════════════════════════
  // 1. <snail-theme> — 纯净图标按钮（正方形热区，支持 size / bare / currentColor）
  //    白天 = 展开蜗牛 icon；夜晚 = 闭壳纯螺旋 icon。零边框、零轨道。
  // ═══════════════════════════════════════════════════════════
  define('snail-theme', class SnailTheme extends HTMLElement {
    static get observedAttributes() { return ['checked', 'label', 'size', 'bare', 'disabled']; }

    constructor() {
      super();
      const sr = this.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>${BASE_CSS}
:host{
  --_size:var(--snail-size,24px);
  --_box:var(--snail-box,calc(var(--_size) + 16px));
}
.btn{
  display:inline-flex;align-items:center;justify-content:center;
  width:var(--_box);height:var(--_box);padding:0;
  border-radius:calc(var(--_box)*0.25);
  background:transparent;
  transition:transform 140ms var(--_ease-out);
  -webkit-tap-highlight-color:transparent;
}
@media (hover:hover) and (pointer:fine){
  .btn:hover{transform:scale(1.05)}
}
.btn:active{transform:scale(0.92)}
:host([bare]) .btn{width:auto;height:auto;padding:0;border-radius:6px;background:transparent}
.carrier{display:block;width:calc(var(--_size)*1.3333);height:calc(var(--_size)*0.8333);pointer-events:none;will-change:transform}
.snail{width:100%;height:100%;color:inherit}
</style>
<button class="btn" type="button" role="switch" aria-checked="false" aria-label="切换深色模式">
  <span class="carrier">${RIG_SVG('snail', 1.7)}</span>
</button>`;
      this._btn = sr.querySelector('.btn');
      this._carrier = sr.querySelector('.carrier');
      this._svg = sr.querySelector('svg.snail');
      this._rig = createSnailRig(this._svg, { tailLen: 5.8 });

      this._s = { x: 0, extend: 1, tent1: 1, tent2: 1, lookDeg: 0 };
      this._flinchUntil = 0;
      this._raf = 0;
      this._last = 0;
      this._tick = this._tick.bind(this);

      this._btn.addEventListener('click', () => {
        this._flinchUntil = 0;
        this.checked = !this.checked;
        this.dispatchEvent(new CustomEvent('change', {
          bubbles: true,
          composed: true,
          detail: { dark: this.checked },
        }));
      });
      this._btn.addEventListener('pointermove', (e) => {
        if (this.checked || e.pointerType !== 'mouse' || REDUCED_MQ().matches) return;
        const rect = this._svg.getBoundingClientRect();
        const vx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 32;
        const vy = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 20;
        if (vx > 21 && vx < 32 && vy > 3 && vy < 15) {
          const now = performance.now();
          if (now > this._flinchUntil + 220) {
            this._flinchUntil = now + 360;
            this._wake();
          }
        }
      });
    }

    connectedCallback() { syncSizeVar(this); syncDisabled(this, this._btn); this._applyImmediate(); this._syncAria(); }
    disconnectedCallback() { cancelAnimationFrame(this._raf); }
    attributeChangedCallback(name) {
      if (name === 'size') syncSizeVar(this);
      if (name === 'disabled') { syncDisabled(this, this._btn); return; }
      this._syncAria();
      this._wake();
    }

    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(v) { if (v) this.setAttribute('disabled', ''); else this.removeAttribute('disabled'); }

    get checked() { return this.hasAttribute('checked'); }
    set checked(v) {
      if (v) this.setAttribute('checked', '');
      else this.removeAttribute('checked');
      this._syncAria();
      this._wake();
    }

    _syncAria() {
      this._btn.setAttribute('aria-checked', String(this.checked));
      this._btn.setAttribute('aria-label', this.getAttribute('label') || '切换深色模式');
    }

    _targets(now) {
      if (this.checked) return { x: 10.94, extend: 0, tent1: 0, tent2: 0, lookDeg: 0 };
      if (now < this._flinchUntil) return { x: 0, extend: 0.94, tent1: 0.28, tent2: 0.22, lookDeg: -8 };
      return { x: 0, extend: 1, tent1: 1, tent2: 1, lookDeg: 0 };
    }

    _applyImmediate() { Object.assign(this._s, this._targets(performance.now())); this._render(); }
    _wake() {
      if (REDUCED_MQ().matches) { this._applyImmediate(); return; }
      if (!this._raf) { this._last = performance.now(); this._raf = requestAnimationFrame(this._tick); }
    }

    _tick(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - this._last) / 1000));
      this._last = now;
      const t = this._targets(now);
      const s = this._s;
      s.tent2 = lerp(s.tent2, t.tent2, 1 - Math.exp(-dt / (t.tent2 < s.tent2 ? 0.065 : 0.14)));
      s.tent1 = lerp(s.tent1, t.tent1, 1 - Math.exp(-dt / (t.tent1 < s.tent1 ? 0.08 : 0.19)));
      s.extend = lerp(s.extend, t.extend, 1 - Math.exp(-dt / (t.extend < s.extend ? 0.12 : 0.17)));
      s.x = lerp(s.x, t.x, 1 - Math.exp(-dt / 0.18));
      s.lookDeg = lerp(s.lookDeg, t.lookDeg, 1 - Math.exp(-dt / 0.12));
      this._render();
      const done =
        now >= this._flinchUntil &&
        Math.abs(s.x - t.x) < 0.15 &&
        Math.abs(s.extend - t.extend) < 0.005 &&
        Math.abs(s.tent1 - t.tent1) < 0.005 &&
        Math.abs(s.tent2 - t.tent2) < 0.005;
      if (done) { Object.assign(s, t); this._render(); this._raf = 0; return; }
      this._raf = requestAnimationFrame(this._tick);
    }

    _render() {
      this._carrier.style.transform = `translateX(${f2(this._s.x)}%)`;
      this._rig.update(this._s);
    }
  });

  // ═══════════════════════════════════════════════════════════
  // 2. <snail-password> — 长蜗牛卷轴密码框（始终可直接输入）
  //    隐藏态：极简细底线 + 右侧饱满顺时针闭壳螺旋；点击后从右向左摊开，
  //    左侧保留 1.65 圈饱满真壳（r≈5.75），右侧探出触角回望，整条化作一只
  //    背着明文密码的长蜗牛。再点一次先收角，左壳向右滚动把字符卷回圆点并收壳。
  // ═══════════════════════════════════════════════════════════
  define('snail-password', class SnailPassword extends HTMLElement {
    static formAssociated = true;
    static get observedAttributes() { return ['placeholder', 'value', 'maxlength', 'name', 'disabled']; }

    constructor() {
      super();
      this._internals = safeInternals(this);
      const sr = this.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>${BASE_CSS}
:host{width:var(--snail-width,224px);max-width:100%}
.field{position:relative;width:100%;height:44px;background:transparent}
.pw-svg{
  position:absolute;inset:0;width:100%;height:44px;
  display:block;overflow:visible;pointer-events:none;
}
.guide{stroke:var(--_line-strong);stroke-width:1.4;transition:stroke 180ms ease}
.field:focus-within .guide{stroke:var(--_muted)}
.coil-p,.neck-p{stroke:var(--_ink);stroke-width:1.7}
.t1,.t2{stroke:var(--_ink);stroke-width:1.7}
.e1,.e2{fill:var(--_ink);stroke:none}
input{
  position:absolute;left:10px;right:64px;top:11px;width:auto;height:24px;
  border:0;background:transparent;color:var(--_ink);outline:none;padding:0;
  font:15px/24px var(--_mono);letter-spacing:0.06em;
  caret-color:var(--_ink);will-change:transform;
}
input[type="text"]{letter-spacing:0.02em}
input:focus-visible{outline:none}
input::placeholder{color:var(--_muted);font-family:var(--_sans);font-size:13.5px;letter-spacing:0}
.field.is-sweeping input{color:transparent;caret-color:transparent}
.chars{
  position:absolute;left:10px;right:64px;top:11px;width:auto;height:24px;
  display:flex;align-items:center;overflow:hidden;pointer-events:none;
  font:15px/24px var(--_mono);letter-spacing:0.02em;color:var(--_ink);
  opacity:0;white-space:pre;will-change:transform;
}
.field.is-sweeping .chars{opacity:1}
.ch{
  display:inline-block;min-width:9.2px;text-align:center;
  will-change:transform,opacity;
}
.toggle{
  position:absolute;right:11px;bottom:2px;width:42px;height:36px;border-radius:10px;
  background:transparent;
  transition:transform 140ms var(--_ease-out);
  -webkit-tap-highlight-color:transparent;
}
.toggle:active{transform:scale(0.92)}
</style>
<div class="field">
  <button class="toggle" type="button" aria-label="显示密码" aria-pressed="false"></button>
  <svg class="pw-svg" viewBox="0 0 224 44" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <line class="guide" x1="8" y1="38" x2="176" y2="38"/>
    <g class="pw-shift">
      <path class="coil-p" d=""/>
      <path class="neck-p" d=""/>
      <path class="t1" d=""/>
      <path class="t2" d=""/>
      <circle class="e1" cx="0" cy="0" r="0"/>
      <circle class="e2" cx="0" cy="0" r="0"/>
    </g>
  </svg>
  <input type="password" autocomplete="off" spellcheck="false" />
  <div class="chars" aria-hidden="true"></div>
</div>`;
      this._field = sr.querySelector('.field');
      this._pwSvg = sr.querySelector('.pw-svg');
      this._guide = sr.querySelector('.guide');
      this._shiftG = sr.querySelector('.pw-shift');
      this._coilP = sr.querySelector('.coil-p');
      this._neckP = sr.querySelector('.neck-p');
      this._t1 = sr.querySelector('.t1');
      this._t2 = sr.querySelector('.t2');
      this._e1 = sr.querySelector('.e1');
      this._e2 = sr.querySelector('.e2');
      this._input = sr.querySelector('input');
      this._charsEl = sr.querySelector('.chars');
      this._toggleBtn = sr.querySelector('.toggle');

      // 隐藏与展开均与 <snail-otp> 严格对齐 [8..200] / R=7.6 / sw=1.7 / 热区居中 192
      this._geom = makeCoilGeom(7.6, 2.45, 2.5, 1.7, 260);
      this._uOpen = this._geom.LEN * 0.52;
      this._xR = 184;
      this._xCurl = 13.2;
      this._GY = 38;
      this._lineScale = (this._xR - this._xCurl) / this._uOpen;
      this._xL = this._xR - this._geom.LEN * this._lineScale;

      this._visible = false;
      this._animating = false;
      this._opening = true;
      this._animStart = 0;
      this._animDur = 480;
      this._k = 0; // 0 = hidden (closed right spiral), 1 = visible (1.65-turn left shell + peeking right head)
      this._bobStart = 0;
      this._bobUntil = 0;
      this._charSpans = [];
      this._charVal = '';
      this._raf = 0;
      this._tick = this._tick.bind(this);

      this._toggleBtn.addEventListener('click', () => { if (!this.disabled) this.toggle(); });
      this._input.addEventListener('input', () => {
        this._internals?.setFormValue(this._input.value);
        if (this._visible && !this._animating && !REDUCED_MQ().matches) {
          this._bobStart = performance.now();
          this._bobUntil = this._bobStart + 280;
          if (!this._raf) this._raf = requestAnimationFrame(this._tick);
        }
        this.dispatchEvent(new CustomEvent('input', {
          bubbles: true, composed: true, detail: { value: this._input.value },
        }));
      });
      this._ro = null;
    }

    connectedCallback() {
      this._syncAttrs();
      this._syncUI();
      syncDisabled(this, this._input, this._toggleBtn);
      this._syncLayout();
      this._internals?.setFormValue(this._input.value);
      if (typeof ResizeObserver !== 'undefined') {
        this._ro = new ResizeObserver(() => this._syncLayout());
        this._ro.observe(this._field);
      }
    }
    disconnectedCallback() {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
      if (this._ro) { this._ro.disconnect(); this._ro = null; }
    }
    attributeChangedCallback(name) {
      if (name === 'disabled') { syncDisabled(this, this._input, this._toggleBtn); return; }
      if (name === 'value' && this._input.value !== (this.getAttribute('value') || '')) {
        this._input.value = this.getAttribute('value') || '';
        this._internals?.setFormValue(this._input.value);
      } else { this._syncAttrs(); }
    }
    formResetCallback() {
      this._input.value = this.getAttribute('value') || '';
      this._internals?.setFormValue(this._input.value);
    }

    get value() { return this._input.value; }
    set value(v) { this._input.value = v || ''; this._internals?.setFormValue(this._input.value); }
    get visible() { return this._visible; }
    get name() { return this.getAttribute('name') || ''; }
    set name(v) { if (v) this.setAttribute('name', v); else this.removeAttribute('name'); }
    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(v) { if (v) this.setAttribute('disabled', ''); else this.removeAttribute('disabled'); }

    _syncLayout() {
      const W = Math.max(180, Math.round(this._field.offsetWidth || 224));
      this._pwSvg.setAttribute('viewBox', `0 0 ${W} 44`);
      this._guide.setAttribute('x2', String(W - 48));
      this._xR = W - 40;
      this._lineScale = (this._xR - this._xCurl) / this._uOpen;
      this._xL = this._xR - this._geom.LEN * this._lineScale;
      if (!this._animating) this._render(0);
    }

    _syncAttrs() {
      this._input.placeholder = this.getAttribute('placeholder') || '输入密码';
      this._input.maxLength = parseInt(this.getAttribute('maxlength') || '32', 10);
      if (this.hasAttribute('value') && !this._input.value) {
        this._input.value = this.getAttribute('value') || '';
      }
    }

    _syncUI() {
      this._toggleBtn.setAttribute('aria-pressed', String(this._visible));
      this._toggleBtn.setAttribute('aria-label', this._visible ? '隐藏密码' : '显示密码');
    }

    _buildCharOverlay(val, opening) {
      this._charVal = val.slice(0, 16);
      this._charsEl.innerHTML = '';
      this._charSpans = [];
      for (let i = 0; i < this._charVal.length; i++) {
        const span = document.createElement('span');
        span.className = 'ch';
        span.textContent = opening ? '•' : this._charVal[i];
        this._charsEl.appendChild(span);
        this._charSpans.push(span);
      }
    }

    _finishAnim() {
      this._animating = false;
      this._k = this._visible ? 1 : 0;
      this._input.type = this._visible ? 'text' : 'password';
      this._field.classList.remove('is-sweeping');
      this._charsEl.innerHTML = '';
      this._charSpans = [];
      this._render(0);
    }

    toggle() {
      if (this._animating) this._finishAnim();
      this._visible = !this._visible;
      this._syncUI();

      if (REDUCED_MQ().matches) {
        this._finishAnim();
      } else {
        this._opening = this._visible;
        this._animDur = this._visible ? 480 : 440;
        this._animStart = performance.now();
        this._animating = true;
        if (this._input.value.length > 0) {
          this._buildCharOverlay(this._input.value, this._opening);
          this._field.classList.add('is-sweeping');
        }
        this._updateChars();
        if (!this._raf) this._raf = requestAnimationFrame(this._tick);
      }

      this.dispatchEvent(new CustomEvent('toggle', {
        bubbles: true, composed: true, detail: { visible: this._visible },
      }));
    }

    _updateChars() {
      if (!this._charSpans.length) return;
      const shiftX = 8 * (1 - this._k);
      const coilX = shiftX + this._xR - this._uOpen * this._k * this._lineScale;
      if (this._opening) {
        for (let i = 0; i < this._charSpans.length; i++) {
          const span = this._charSpans[i];
          const cx = 10 + 14 * this._k + (i + 0.5) * 9.2;
          const q = clamp((cx - coilX + 6) / 18, 0, 1);
          const ch = q >= 0.5 ? this._charVal[i] : '•';
          if (span.textContent !== ch) span.textContent = ch;
          span.style.transform = q >= 0.5
            ? `translateY(${f2((1 - q) * 3.5)}px) rotate(${f2((1 - q) * -14)}deg)`
            : 'translateY(0px)';
          span.style.opacity = String(f2(q > 0.35 && q < 0.65 ? 0.5 + Math.abs(q - 0.5) * 3.2 : 1));
        }
      } else {
        for (let i = 0; i < this._charSpans.length; i++) {
          const span = this._charSpans[i];
          const cx = 10 + 14 * this._k + (i + 0.5) * 9.2;
          const q = clamp((coilX - cx + 6) / 18, 0, 1);
          const ch = q >= 0.5 ? '•' : this._charVal[i];
          if (span.textContent !== ch) span.textContent = ch;
          span.style.transform = q >= 0.5
            ? `translateY(${f2((1 - q) * 2.5)}px) rotate(${f2((1 - q) * 14)}deg)`
            : 'translateY(0px)';
          span.style.opacity = String(f2(q > 0.35 && q < 0.65 ? 0.5 + Math.abs(q - 0.5) * 3.2 : 1));
        }
      }
    }

    _tick(now) {
      const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

      if (this._animating) {
        const p = clamp((now - this._animStart) / this._animDur, 0, 1);
        const e = easeInOut(p);
        this._k = this._opening ? e : 1 - e;
        this._render(0);
        this._updateChars();

        if (p >= 1) {
          this._finishAnim();
          this._raf = 0;
          return;
        }
        this._raf = requestAnimationFrame(this._tick);
        return;
      }

      if (now < this._bobUntil && this._visible) {
        const bp = clamp((now - this._bobStart) / 280, 0, 1);
        const bob = Math.sin(bp * Math.PI);
        this._render(bob);
        this._raf = requestAnimationFrame(this._tick);
        return;
      }

      this._render(0);
      this._raf = 0;
    }

    _render(bob) {
      const k = this._k;
      const easeOut = (t) => 1 - Math.pow(1 - t, 3);
      const u = this._uOpen * k;

      const shift = f2(14 * k);
      this._input.style.transform = shift ? `translateX(${shift}px)` : '';
      this._charsEl.style.transform = shift ? `translateX(${shift}px)` : '';

      const shiftX = 8 * (1 - k);
      this._shiftG.setAttribute('transform', shiftX > 0.05 ? `translate(${f2(shiftX)} 0)` : '');

      this._guide.setAttribute('opacity', String(f2(1 - k)));
      this._coilP.setAttribute('d', coilPath(this._geom, u, this._xL, this._GY, true, this._lineScale));

      const headUp = this._opening || !this._animating
        ? easeOut(clamp((k - 0.25) / 0.75, 0, 1))
        : clamp((k - 0.45) / 0.55, 0, 1);
      const tent = this._opening || !this._animating
        ? easeOut(clamp((k - 0.42) / 0.58, 0, 1))
        : clamp((k - 0.55) / 0.45, 0, 1);

      if (headUp <= 0.025) {
        this._neckP.setAttribute('d', '');
        this._t1.setAttribute('d', '');
        this._t2.setAttribute('d', '');
        this._e1.setAttribute('r', '0');
        this._e2.setAttribute('r', '0');
        return;
      }

      const dx = lerp(4, 12.5, headUp);
      const dy = -10 * headUp;
      const xHead = this._xR + dx;
      const yHead = this._GY + dy;
      this._neckP.setAttribute(
        'd',
        `M${this._xR} ${this._GY}C${f2(this._xR + dx * 0.55)} ${this._GY} ${f2(this._xR + dx * 0.9)} ${f2(this._GY + dy * 0.3)} ${f2(xHead)} ${f2(yHead)}`
      );

      if (tent <= 0.04) {
        this._t1.setAttribute('d', '');
        this._t2.setAttribute('d', '');
        this._e1.setAttribute('r', '0');
        this._e2.setAttribute('r', '0');
        return;
      }

      const tLen = tent + bob * 0.08;
      const lookDeg = lerp(-6, -15, bob);
      const rad = (lookDeg * Math.PI) / 180;

      const b1x = xHead - 0.5;
      const b1y = yHead + 0.1;
      const [c1dx, c1dy] = rotPt(-0.2 * tLen, -3.1 * tLen, rad);
      const [p1dx, p1dy] = rotPt(-1.7 * tLen, -5.2 * tLen, rad);
      const tip1x = b1x + p1dx;
      const tip1y = b1y + p1dy;
      this._t1.setAttribute('d', `M${f2(b1x)} ${f2(b1y)}Q${f2(b1x + c1dx)} ${f2(b1y + c1dy)} ${f2(tip1x)} ${f2(tip1y)}`);
      this._e1.setAttribute('cx', String(f2(tip1x)));
      this._e1.setAttribute('cy', String(f2(tip1y)));
      this._e1.setAttribute('r', String(f2(1.0 * Math.min(1, tent * 1.1))));

      const b2x = xHead + 0.3;
      const b2y = yHead + 0.35;
      const [c2dx, c2dy] = rotPt(1.3 * tLen, -2.5 * tLen, rad);
      const [p2dx, p2dy] = rotPt(3.1 * tLen, -4.3 * tLen, rad);
      const tip2x = b2x + p2dx;
      const tip2y = b2y + p2dy;
      this._t2.setAttribute('d', `M${f2(b2x)} ${f2(b2y)}Q${f2(b2x + c2dx)} ${f2(b2y + c2dy)} ${f2(tip2x)} ${f2(tip2y)}`);
      this._e2.setAttribute('cx', String(f2(tip2x)));
      this._e2.setAttribute('cy', String(f2(tip2y)));
      this._e2.setAttribute('r', String(f2(1.0 * Math.min(1, tent * 1.1))));
    }
  });

  // ═══════════════════════════════════════════════════════════
  // 3. <snail-delete> — 长按删除按钮
  //    按住时：左侧螺旋摊开成一条水平线 (0→0.5)，再从另一端向右卷成新螺旋 (0.5→1)。
  // ═══════════════════════════════════════════════════════════
  define('snail-delete', class SnailDelete extends HTMLElement {
    static get observedAttributes() { return ['label', 'undo-label', 'hold', 'disabled']; }

    constructor() {
      super();
      const sr = this.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>${BASE_CSS}
:host{width:var(--snail-width,184px);max-width:100%}
.wrap{
  position:relative;width:100%;height:42px;border-radius:10px;
  background:var(--_surface);overflow:hidden;
  transition:background-color 240ms var(--_ease-out),transform 140ms var(--_ease-out);
}
.wrap:active{transform:scale(0.97)}
@media (hover:hover) and (pointer:fine){
  .wrap:not(.is-deleted):hover{background:var(--_surface-hover)}
}
.wrap.is-deleted{background:color-mix(in srgb,var(--_danger) 12%,transparent)}
.action{
  position:relative;z-index:1;width:100%;height:100%;display:block;
  user-select:none;-webkit-user-select:none;touch-action:none;
  transition:opacity 200ms var(--_ease-out);
}
.coil{
  position:absolute;left:calc(50% - 51.5px);top:50%;transform:translateY(-50%);
  display:block;overflow:visible;color:var(--_ink);pointer-events:none;
  transition:color 220ms var(--_ease-out),opacity 200ms var(--_ease-out);
}
.wrap.is-danger .coil{color:var(--_danger)}
.label{
  position:absolute;left:calc(50% - 14px);top:50%;transform:translateY(-50%);
  font-size:13.5px;font-weight:500;color:var(--_ink);white-space:nowrap;
  pointer-events:none;
}
.undo-btn{
  position:absolute;inset:0;z-index:2;width:100%;height:100%;
  display:flex;align-items:center;justify-content:center;gap:6px;
  font-size:13.5px;font-weight:500;color:var(--_danger);
  opacity:0;transform:translateY(5px);pointer-events:none;
  transition:opacity 220ms var(--_ease-out),transform 220ms var(--_ease-out);
}
.undo-text{opacity:0.7;font-weight:400}
.undo-act{text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1px}
.wrap.is-deleted .action{opacity:0;pointer-events:none}
.wrap.is-deleted .undo-btn{opacity:1;transform:translateY(0);pointer-events:auto}
</style>
<div class="wrap">
  <button class="action" type="button">
    <svg class="coil" viewBox="0 0 96 22" width="96" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <g class="coil-g"><path class="coil-p" d=""/></g>
    </svg>
    <span class="label">长按删除</span>
  </button>
  <button class="undo-btn" type="button">
    <span class="undo-text">已删除</span>
    <span>·</span>
    <span class="undo-act">撤销</span>
  </button>
</div>`;
      this._wrap = sr.querySelector('.wrap');
      this._action = sr.querySelector('.action');
      this._coilG = sr.querySelector('.coil-g');
      this._coilP = sr.querySelector('.coil-p');
      this._label = sr.querySelector('.label');
      this._undo = sr.querySelector('.undo-btn');
      this._undoAct = sr.querySelector('.undo-act');

      // 统一 14.4px 标准壳径（R=7.2 / 2.2 圈 / sw=1.7），壳中心对齐 50% - 41.5px
      this._geom = makeCoilGeom(7.2, 2.2, 2.6, 1.7, 240);
      this._xL = 10;
      this._GY = 18.2;
      this._lineScale = 1.25;

      this._p = 0;
      this._holding = false;
      this._deleted = false;
      this._rewinding = false;
      this._raf = 0;
      this._last = 0;
      this._tick = this._tick.bind(this);

      this._action.addEventListener('pointerdown', (e) => {
        if (this._deleted || e.button > 0) return;
        safeCapture(this._action, e.pointerId);
        this._rewinding = false;
        this._holding = true;
        this._wake();
      });
      const release = (e) => {
        safeRelease(this._action, e.pointerId);
        if (!this._holding) return;
        this._holding = false;
        this._wake();
      };
      this._action.addEventListener('pointerup', release);
      this._action.addEventListener('pointercancel', release);
      this._action.addEventListener('keydown', (e) => {
        if (this._deleted || e.repeat) return;
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          this._rewinding = false;
          this._holding = true;
          this._wake();
        }
      });
      this._action.addEventListener('keyup', (e) => {
        if (e.key === ' ' || e.key === 'Enter') { this._holding = false; this._wake(); }
      });
      this._action.addEventListener('blur', () => { this._holding = false; this._wake(); });
      this._undo.addEventListener('click', () => {
        this.reset();
        this.dispatchEvent(new CustomEvent('undo', { bubbles: true, composed: true }));
        this._action.focus({ preventScroll: true });
      });
    }

    connectedCallback() { this._syncText(); syncDisabled(this, this._action, this._undo); this._render(0); }
    disconnectedCallback() { cancelAnimationFrame(this._raf); }
    attributeChangedCallback(name) {
      if (name === 'disabled') {
        syncDisabled(this, this._action, this._undo);
        if (this.disabled) { this._holding = false; }
        return;
      }
      this._syncText();
    }

    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(v) { if (v) this.setAttribute('disabled', ''); else this.removeAttribute('disabled'); }

    get holdDuration() {
      const n = parseFloat(this.getAttribute('hold'));
      return Number.isFinite(n) && n > 0.2 ? n * 1000 : 1400;
    }

    _syncText() {
      this._label.textContent = this.getAttribute('label') || '长按删除';
      this._undoAct.textContent = this.getAttribute('undo-label') || '撤销';
    }

    _wake() { if (!this._raf) { this._last = performance.now(); this._raf = requestAnimationFrame(this._tick); } }

    _tick(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - this._last) / 1000));
      this._last = now;

      if (this._holding && !this._deleted) {
        this._p = Math.min(1, this._p + (dt * 1000) / this.holdDuration);
      } else if (!this._deleted) {
        // 撤销或松手时，经直线丝滑卷回左端螺旋
        const rewindMs = this._rewinding ? 680 : 340;
        this._p = Math.max(0, this._p - (dt * 1000) / rewindMs);
      }

      if (this._p >= 1 && !this._deleted) {
        this._deleted = true;
        this._holding = false;
        this._render(1);
        this._wrap.classList.add('is-deleted', 'is-danger');
        this.dispatchEvent(new CustomEvent('delete', { bubbles: true, composed: true }));
        this._undo.focus({ preventScroll: true });
        this._raf = 0;
        return;
      }

      this._render(this._p);

      if (!this._holding && !this._deleted && this._p <= 0) {
        this._rewinding = false;
        this._raf = 0;
        return;
      }
      this._raf = requestAnimationFrame(this._tick);
    }

    _render(p) {
      const { LEN } = this._geom;
      let u;
      let mirror;
      if (p <= 0.5) {
        u = LEN * (p / 0.5);
        mirror = false;
      } else {
        u = LEN * (1 - (p - 0.5) / 0.5);
        mirror = true;
      }

      this._coilP.setAttribute('d', coilPath(this._geom, u, this._xL, this._GY, mirror, this._lineScale));
      // 固定水平基线，滚动与卷回过程中上下位置绝对不动
      this._coilG.removeAttribute('transform');

      // 文字在螺旋刚开始摊开时就迅速淡出，留出干净舞台
      const textOp = clamp(1 - p / 0.16, 0, 1);
      this._label.style.opacity = String(f2(textOp));
      this._wrap.classList.toggle('is-danger', p > 0.52);
    }

    reset() {
      this._deleted = false;
      this._holding = false;
      this._rewinding = true;
      this._wrap.classList.remove('is-deleted', 'is-danger');
      this._p = 1;
      this._wake();
    }
  });

  // ═══════════════════════════════════════════════════════════
  // 4. <snail-hold> — 长按确认按钮（柔底无框 + 蜗牛 icon 爬行进度）
  // ═══════════════════════════════════════════════════════════
  define('snail-hold', class SnailHold extends HTMLElement {
    static get observedAttributes() { return ['label', 'done', 'time', 'disabled']; }

    constructor() {
      super();
      const sr = this.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>${BASE_CSS}
:host{width:var(--snail-width,184px);max-width:100%}
.btn{
  position:relative;display:block;width:100%;height:42px;border-radius:10px;
  background:var(--_surface);overflow:hidden;
  user-select:none;-webkit-user-select:none;touch-action:none;
  transition:background-color 260ms var(--_ease-out),transform 140ms var(--_ease-out);
}
.btn:active{transform:scale(0.97)}
@media (hover:hover) and (pointer:fine){
  .btn:not(.is-done):hover{background:var(--_surface-hover)}
}
.btn.is-done{background:color-mix(in srgb,var(--_success) 14%,transparent)}
.fill{
  position:absolute;inset:0;
  background:color-mix(in srgb,var(--_ink) 7%,transparent);
  transform-origin:left center;transform:scaleX(0);pointer-events:none;
  transition:opacity 200ms ease;
}
.btn.is-done .fill{opacity:0}
.content{
  position:relative;z-index:1;width:100%;height:100%;
  display:flex;align-items:center;justify-content:center;gap:10px;
  pointer-events:none;
}
.carrier{
  position:absolute;left:calc(50% - 54px);top:50%;width:32px;height:20px;
  transform:translate(0,-50%);
  will-change:transform,opacity;
}
.snail{width:100%;height:100%;color:inherit;transition:color 260ms var(--_ease-out)}
.btn.is-done .snail{color:var(--_success)}
.label{
  position:absolute;left:calc(50% - 14px);top:50%;transform:translateY(-50%);
  font-size:13.5px;font-weight:500;color:var(--_ink);white-space:nowrap;
  pointer-events:none;
  transition:opacity 180ms var(--_ease-out);
}
.pct{
  position:absolute;right:14px;top:50%;transform:translateY(-50%);
  font:11.5px/1 var(--_mono);color:var(--_muted);font-variant-numeric:tabular-nums;
}
.done-label{
  position:absolute;inset:0;z-index:2;
  display:flex;align-items:center;justify-content:center;gap:6px;
  font-size:13.5px;font-weight:500;color:var(--_success);
  opacity:0;transform:translateY(4px);pointer-events:none;
  transition:opacity 240ms var(--_ease-out) 100ms,transform 240ms var(--_ease-out) 100ms;
}
.done-label svg{width:14px;height:14px}
.btn.is-done .done-label{opacity:1;transform:translateY(0)}
.btn.is-done .label,.btn.is-done .pct{opacity:0}
</style>
<button class="btn" type="button">
  <span class="fill" aria-hidden="true"></span>
  <span class="carrier" aria-hidden="true">${RIG_SVG('snail', 1.7)}</span>
  <span class="label">长按确认</span>
  <span class="pct" aria-hidden="true"></span>
  <span class="done-label" aria-hidden="true">
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5l3.2 3 6.8-7"/></svg>
    <span class="done-text">已确认</span>
  </span>
</button>`;
      this._btn = sr.querySelector('.btn');
      this._fill = sr.querySelector('.fill');
      this._carrier = sr.querySelector('.carrier');
      this._label = sr.querySelector('.label');
      this._pct = sr.querySelector('.pct');
      this._doneText = sr.querySelector('.done-text');
      this._rig = createSnailRig(sr.querySelector('svg.snail'), { tailLen: 5.4 });

      this._p = 0;
      this._holding = false;
      this._done = false;
      this._cooldown = 0;
      this._pauseUntil = 0;
      this._exitX = 0;
      this._s = { extend: 1, tent1: 1, tent2: 1, swayDeg: 0, stretch: 0, shellX: 0 };
      this._raf = 0;
      this._last = 0;
      this._tick = this._tick.bind(this);

      this._btn.addEventListener('pointerdown', (e) => {
        if (e.button > 0) return;
        if (this._done) { if (performance.now() >= this._cooldown) this.reset(); return; }
        safeCapture(this._btn, e.pointerId);
        this._holding = true;
        this._pauseUntil = 0;
        this.dispatchEvent(new CustomEvent('start', { bubbles: true, composed: true }));
        this._wake();
      });
      const stop = (e) => {
        safeRelease(this._btn, e.pointerId);
        if (!this._holding) return;
        this._holding = false;
        if (!this._done) {
          this._pauseUntil = performance.now() + 100;
          this.dispatchEvent(new CustomEvent('cancel', { bubbles: true, composed: true }));
        }
        this._wake();
      };
      this._btn.addEventListener('pointerup', stop);
      this._btn.addEventListener('pointercancel', stop);
      this._btn.addEventListener('keydown', (e) => {
        if (e.repeat) return;
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          if (this._done) this.reset();
          else { this._holding = true; this._pauseUntil = 0; this._wake(); }
        }
      });
      this._btn.addEventListener('keyup', (e) => {
        if (e.key === ' ' || e.key === 'Enter') { this._holding = false; this._pauseUntil = performance.now() + 100; this._wake(); }
      });
      this._btn.addEventListener('blur', () => { this._holding = false; this._wake(); });
    }

    connectedCallback() { this._syncText(); syncDisabled(this, this._btn); this._rig.update(this._s); }
    disconnectedCallback() { cancelAnimationFrame(this._raf); }
    attributeChangedCallback(name) {
      if (name === 'disabled') {
        syncDisabled(this, this._btn);
        if (this.disabled) this._holding = false;
        return;
      }
      this._syncText();
    }

    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(v) { if (v) this.setAttribute('disabled', ''); else this.removeAttribute('disabled'); }

    get duration() {
      const n = parseFloat(this.getAttribute('time'));
      return Number.isFinite(n) && n > 0.2 ? n * 1000 : 1150;
    }

    _syncText() {
      this._label.textContent = this.getAttribute('label') || '长按确认';
      this._doneText.textContent = this.getAttribute('done') || '已确认';
    }

    _wake() { if (!this._raf) { this._last = performance.now(); this._raf = requestAnimationFrame(this._tick); } }

    _tick(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - this._last) / 1000));
      this._last = now;

      if (!this._done) {
        if (this._holding) this._p = Math.min(1, this._p + (dt * 1000) / this.duration);
        else if (now >= this._pauseUntil) this._p = Math.max(0, this._p - (dt * 1000) / 240);
      }

      if (this._p >= 1 && !this._done) {
        this._done = true;
        this._holding = false;
        this._cooldown = performance.now() + 500;
        this._btn.classList.add('is-done');
        this.dispatchEvent(new CustomEvent('confirm', { bubbles: true, composed: true }));
      }

      const p = this._p;
      const btnW = this._btn.offsetWidth || 184;
      const startX = btnW / 2 - 54;
      const travel = Math.max(48, btnW - startX - 44);
      let x = travel * p;
      let tStretch = 0;
      let tShellX = 0;
      let tSway = 0;
      let tTent = 1;
      let tExt = 1;

      if (this._done) {
        this._exitX = Math.min(58, this._exitX + dt * 150);
        x = travel + this._exitX;
        tTent = 1.08;
      } else if (this._holding) {
        const wave = Math.sin(p * Math.PI * 8);
        tStretch = wave * 1.1;
        tShellX = -wave * 0.55;
        tSway = Math.sin(now * 0.012) * 7;
        this._pct.textContent = `${Math.round(p * 100)}%`;
      } else if (p > 0.01) {
        tTent = 0.34;
        tExt = 0.72;
        this._pct.textContent = `${Math.round(p * 100)}%`;
      } else {
        this._pct.textContent = '';
      }

      const s = this._s;
      s.extend = lerp(s.extend, tExt, 1 - Math.exp(-dt / 0.12));
      s.tent1 = lerp(s.tent1, tTent, 1 - Math.exp(-dt / 0.09));
      s.tent2 = lerp(s.tent2, tTent, 1 - Math.exp(-dt / 0.08));
      s.stretch = lerp(s.stretch, tStretch, 1 - Math.exp(-dt / 0.08));
      s.shellX = lerp(s.shellX, tShellX, 1 - Math.exp(-dt / 0.09));
      s.swayDeg = lerp(s.swayDeg, tSway, 1 - Math.exp(-dt / 0.1));

      this._fill.style.transform = `scaleX(${f2(p)})`;
      this._label.style.opacity = this._done ? '0' : String(f2(clamp(1 - p / 0.22, 0, 1)));
      this._carrier.style.transform = `translate(${f2(x)}px, -50%)`;
      this._rig.update(s);

      const settled =
        !this._holding &&
        now >= this._pauseUntil &&
        (this._done ? this._exitX >= 58 : p <= 0 && Math.abs(s.extend - 1) < 0.005 && Math.abs(s.tent1 - 1) < 0.005);
      if (settled) { this._raf = 0; return; }
      this._raf = requestAnimationFrame(this._tick);
    }

    reset() {
      this._done = false;
      this._holding = false;
      this._p = 0;
      this._exitX = 0;
      this._pauseUntil = 0;
      this._s = { extend: 1, tent1: 1, tent2: 1, swayDeg: 0, stretch: 0, shellX: 0 };
      this._btn.classList.remove('is-done');
      this._pct.textContent = '';
      this._label.style.opacity = '1';
      this._fill.style.transform = 'scaleX(0)';
      this._carrier.style.transform = 'translate(0px, -50%)';
      this._rig.update(this._s);
    }
  });

  // ═══════════════════════════════════════════════════════════
  // 5. <snail-rate> — 五档体态评分（去掉横线和竖刻度，只留 5 个圆点）
  // ═══════════════════════════════════════════════════════════
  const RATE_TEXT = ['', '缩进壳里', '探个头', '还不错', '很满意', '超喜欢'];

  define('snail-rate', class SnailRate extends HTMLElement {
    static formAssociated = true;
    static get observedAttributes() { return ['value', 'label', 'name', 'disabled']; }

    constructor() {
      super();
      this._internals = safeInternals(this);
      const sr = this.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>${BASE_CSS}
:host{width:var(--snail-width,212px);max-width:100%}
.root{width:100%;display:flex;flex-direction:column;align-items:center;gap:8px;user-select:none;-webkit-user-select:none}
.slider{
  position:relative;width:100%;height:56px;border-radius:12px;
  cursor:pointer;touch-action:none;
}
.dots{
  position:absolute;left:22px;right:34px;bottom:10px;
  display:flex;align-items:center;justify-content:space-between;
  pointer-events:none;
}
.dot{
  width:6px;height:6px;border-radius:50%;
  background:var(--_line-strong);
  transition:background-color 200ms var(--_ease-out),transform 200ms var(--_ease-out);
}
.dot.active{background:var(--_ink)}
.dot.cur{transform:scale(1.25)}
.root[data-v="5"] .dot.active{background:var(--_success)}
.thumb{
  position:absolute;left:0;bottom:22px;width:32px;height:20px;
  pointer-events:none;will-change:transform;
}
.snail{width:100%;height:100%;color:inherit;transition:color 240ms var(--_ease-out)}
.root[data-v="1"] .snail{color:var(--_muted)}
.root[data-v="5"] .snail{color:var(--_success)}
.mood{font-size:12.5px;color:var(--_muted);transition:color 220ms var(--_ease-out)}
.root[data-v="5"] .mood{color:var(--_success)}
</style>
<div class="root" data-v="3">
  <div class="slider" role="slider" tabindex="0" aria-valuemin="1" aria-valuemax="5" aria-valuenow="3" aria-label="满意度">
    <span class="thumb">${RIG_SVG('snail', 1.7)}</span>
    <div class="dots">
      <span class="dot"></span>
      <span class="dot"></span>
      <span class="dot"></span>
      <span class="dot"></span>
      <span class="dot"></span>
    </div>
  </div>
  <div class="mood">还不错</div>
</div>`;
      this._root = sr.querySelector('.root');
      this._slider = sr.querySelector('.slider');
      this._thumb = sr.querySelector('.thumb');
      this._dots = Array.from(sr.querySelectorAll('.dot'));
      this._mood = sr.querySelector('.mood');
      this._rig = createSnailRig(sr.querySelector('svg.snail'), { tailLen: 5.2 });

      this._dragging = false;
      this._hoverRatio = null;
      this._joyUntil = 0;
      this._s = { x: 80, extend: 0.96, tent1: 0.35, tent2: 0.35, lookDeg: 0, swayDeg: 0, shellX: 0 };
      this._raf = 0;
      this._last = 0;
      this._tick = this._tick.bind(this);

      const pick = (clientX, emit) => {
        const rect = this._slider.getBoundingClientRect();
        const x = clamp(clientX, rect.left + 25, rect.right - 37);
        const ratio = (x - (rect.left + 25)) / Math.max(1, rect.width - 62);
        const v = Math.round(ratio * 4) + 1;
        if (v !== this.value) { this.value = v; if (emit) this._emit(); }
      };

      this._slider.addEventListener('pointerdown', (e) => {
        if (this.disabled || e.button > 0) return;
        this._dragging = true;
        safeCapture(this._slider, e.pointerId);
        pick(e.clientX, true);
      });
      this._slider.addEventListener('pointermove', (e) => {
        if (this._dragging) pick(e.clientX, true);
        else if (e.pointerType === 'mouse') {
          const rect = this._slider.getBoundingClientRect();
          this._hoverRatio = clamp((e.clientX - (rect.left + 25)) / Math.max(1, rect.width - 62), 0, 1);
          this._wake();
        }
      });
      this._slider.addEventListener('pointerleave', () => { this._hoverRatio = null; this._wake(); });
      const end = (e) => { this._dragging = false; safeRelease(this._slider, e.pointerId); };
      this._slider.addEventListener('pointerup', end);
      this._slider.addEventListener('pointercancel', end);
      this._slider.addEventListener('keydown', (e) => {
        if (this.disabled) return;
        let next = this.value;
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = Math.min(5, next + 1);
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = Math.max(1, next - 1);
        else if (e.key === 'Home') next = 1;
        else if (e.key === 'End') next = 5;
        else if (e.key >= '1' && e.key <= '5') next = parseInt(e.key, 10);
        else return;
        e.preventDefault();
        if (next !== this.value) { this.value = next; this._emit(); }
      });
      this._ro = null;
    }

    connectedCallback() {
      this._syncUI();
      syncDisabled(this, this._slider);
      Object.assign(this._s, this._pose());
      this._render();
      this._internals?.setFormValue(String(this.value));
      if (typeof ResizeObserver !== 'undefined') {
        this._ro = new ResizeObserver(() => { this._s.x = this._pose().x; this._render(); });
        this._ro.observe(this._slider);
      }
    }
    disconnectedCallback() {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
      if (this._ro) { this._ro.disconnect(); this._ro = null; }
    }
    attributeChangedCallback(name) {
      if (name === 'disabled') { syncDisabled(this, this._slider); return; }
      if (this.value === 5) this._joyUntil = performance.now() + 900;
      this._syncUI();
      this._internals?.setFormValue(String(this.value));
      this._wake();
    }
    formResetCallback() {
      this.value = parseInt(this.getAttribute('value') || '3', 10) || 3;
      this._internals?.setFormValue(String(this.value));
    }

    get name() { return this.getAttribute('name') || ''; }
    set name(v) { if (v) this.setAttribute('name', v); else this.removeAttribute('name'); }
    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(v) { if (v) this.setAttribute('disabled', ''); else this.removeAttribute('disabled'); }

    get value() {
      const n = parseInt(this.getAttribute('value') || '3', 10);
      return Number.isFinite(n) ? clamp(n, 1, 5) : 3;
    }
    set value(v) {
      const next = clamp(Math.round(v), 1, 5);
      if (next === 5) this._joyUntil = performance.now() + 900;
      this.setAttribute('value', String(next));
      this._internals?.setFormValue(String(next));
      this._syncUI();
      this._wake();
    }

    _emit() {
      this.dispatchEvent(new CustomEvent('change', { bubbles: true, composed: true, detail: { value: this.value } }));
    }

    _pose() {
      const v = this.value;
      const ratio = (v - 1) / 4;
      const trackW = Math.max(60, (this._slider.offsetWidth || 212) - 62);
      const x = trackW * ratio;
      const presets = {
        1: { extend: 0, tent: 0, lookDeg: 0 },
        2: { extend: 0.62, tent: 0, lookDeg: 0 },
        3: { extend: 0.96, tent: 0.35, lookDeg: 0 },
        4: { extend: 1.0, tent: 0.88, lookDeg: 0 },
        5: { extend: 1.0, tent: 1.12, lookDeg: -10 },
      };
      return { x, ...presets[v] };
    }

    _syncUI() {
      const v = this.value;
      this._root.dataset.v = String(v);
      this._slider.setAttribute('aria-valuenow', String(v));
      this._slider.setAttribute('aria-valuetext', `${v} 分，${RATE_TEXT[v]}`);
      this._slider.setAttribute('aria-label', this.getAttribute('label') || '满意度');
      this._dots.forEach((d, i) => {
        d.classList.toggle('active', i < v);
        d.classList.toggle('cur', i === v - 1);
      });
      this._mood.textContent = RATE_TEXT[v];
    }

    _wake() {
      if (REDUCED_MQ().matches) {
        const p = this._pose();
        Object.assign(this._s, p, { tent1: p.tent, tent2: p.tent, shellX: 0, swayDeg: 0 });
        this._render();
        return;
      }
      if (!this._raf) { this._last = performance.now(); this._raf = requestAnimationFrame(this._tick); }
    }

    _tick(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - this._last) / 1000));
      this._last = now;
      const t = this._pose();
      const s = this._s;

      const prevX = s.x;
      s.x = lerp(s.x, t.x, 1 - Math.exp(-dt / 0.11));
      const vx = (s.x - prevX) / dt;
      s.shellX = lerp(s.shellX, clamp(-vx * 0.006, -2.2, 2.2), 1 - Math.exp(-dt / 0.09));

      let curiosityLook = 0;
      if (this._hoverRatio !== null && this.value >= 2 && !this._dragging) {
        curiosityLook = clamp(-(this._hoverRatio - (this.value - 1) / 4) * 14, -10, 10);
      }
      const backDuck = vx < -120 ? 0.5 : 1;
      const joySway = this.value === 5 && now < this._joyUntil ? Math.sin(now * 0.018) * 6 : 0;

      s.extend = lerp(s.extend, t.extend, 1 - Math.exp(-dt / (t.extend < s.extend ? 0.1 : 0.16)));
      s.tent1 = lerp(s.tent1, t.tent * backDuck, 1 - Math.exp(-dt / 0.13));
      s.tent2 = lerp(s.tent2, t.tent * backDuck, 1 - Math.exp(-dt / 0.1));
      s.lookDeg = lerp(s.lookDeg, t.lookDeg + curiosityLook, 1 - Math.exp(-dt / 0.12));
      s.swayDeg = lerp(s.swayDeg, joySway, 1 - Math.exp(-dt / 0.1));
      this._render();

      const done =
        now >= this._joyUntil &&
        Math.abs(s.x - t.x) < 0.08 &&
        Math.abs(s.shellX) < 0.04 &&
        Math.abs(s.extend - t.extend) < 0.005 &&
        Math.abs(s.tent1 - t.tent) < 0.005 &&
        Math.abs(s.swayDeg) < 0.1;
      if (done) {
        Object.assign(s, { x: t.x, shellX: 0, extend: t.extend, tent1: t.tent, tent2: t.tent, swayDeg: 0 });
        this._render();
        this._raf = 0;
        return;
      }
      this._raf = requestAnimationFrame(this._tick);
    }

    _render() {
      // 32px 宽蜗牛壳圆心 = 12.5px，对齐圆点中心 25px + x
      this._thumb.style.transform = `translateX(${f2(25 + this._s.x - 12.5)}px)`;
      this._rig.update(this._s);
    }
  });

  // ═══════════════════════════════════════════════════════════
  // 6. <snail-details> — 折叠面板
  //    保持完整正常的 2.2 圈螺旋壳；通过 lineScale=0.48 让展开后的横线短巧 (~25px)，固定基线从左往右摊开。
  // ═══════════════════════════════════════════════════════════
  define('snail-details', class SnailDetails extends HTMLElement {
    static get observedAttributes() { return ['summary', 'open', 'disabled']; }

    constructor() {
      super();
      const sr = this.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>${BASE_CSS}
:host{width:var(--snail-width,236px);max-width:100%}
.root{width:100%;text-align:left}
.trigger{
  display:flex;align-items:center;justify-content:space-between;width:100%;
  height:42px;padding:0 12px 0 16px;border-radius:10px;gap:12px;
  background:var(--_surface);
  font-size:13.5px;font-weight:500;color:var(--_ink);
  transition:background-color 180ms var(--_ease-out),transform 140ms var(--_ease-out);
}
.trigger:active{transform:scale(0.98)}
@media (hover:hover) and (pointer:fine){
  .trigger:hover{background:var(--_surface-hover)}
}
.coil{display:block;flex:none;overflow:visible;color:var(--_ink);pointer-events:none}
.panel{
  display:grid;grid-template-rows:0fr;opacity:0;
  transition:grid-template-rows 340ms var(--_ease-out),opacity 240ms var(--_ease-out);
}
.panel-inner{overflow:hidden}
.content{padding:12px 14px 4px;font-size:13px;line-height:1.7;color:var(--_muted)}
.root.is-open .panel{grid-template-rows:1fr;opacity:1}
</style>
<div class="root">
  <button class="trigger" type="button" aria-expanded="false">
    <span class="summary">为什么是蜗牛？</span>
    <svg class="coil" viewBox="0 0 42 18" width="42" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <g class="coil-g"><path class="coil-p" d=""/></g>
    </svg>
  </button>
  <div class="panel">
    <div class="panel-inner">
      <div class="content"><slot>它本来就是一颗安静的 icon。收起时是一个正常饱满的壳，展开时化作一条短线。</slot></div>
    </div>
  </div>
</div>`;
      this._root = sr.querySelector('.root');
      this._trigger = sr.querySelector('.trigger');
      this._summary = sr.querySelector('.summary');
      this._coilG = sr.querySelector('.coil-g');
      this._coilP = sr.querySelector('.coil-p');

      // 统一 14.4px 标准壳径（R=7.2 / 2.2 圈 / sw=1.7）；lineScale=0.44 压缩为短横线
      this._geom = makeCoilGeom(7.2, 2.2, 2.6, 1.7, 220);
      this._xL = 8;
      this._GY = 16.2;
      this._lineScale = 0.44;

      this._u = 0;
      this._raf = 0;
      this._last = 0;
      this._tick = this._tick.bind(this);

      this._trigger.addEventListener('click', () => {
        this.open = !this.open;
        this.dispatchEvent(new CustomEvent('toggle', {
          bubbles: true, composed: true, detail: { open: this.open },
        }));
      });
    }

    connectedCallback() {
      this._syncSummary();
      this._syncOpenUI();
      syncDisabled(this, this._trigger);
      this._u = this.open ? this._geom.LEN : 0;
      this._render();
    }
    disconnectedCallback() { cancelAnimationFrame(this._raf); }
    attributeChangedCallback(name) {
      if (name === 'disabled') { syncDisabled(this, this._trigger); return; }
      if (name === 'summary') this._syncSummary();
      if (name === 'open') { this._syncOpenUI(); this._wake(); }
    }

    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(v) { if (v) this.setAttribute('disabled', ''); else this.removeAttribute('disabled'); }

    get open() { return this.hasAttribute('open'); }
    set open(v) { if (v) this.setAttribute('open', ''); else this.removeAttribute('open'); }

    _syncSummary() { this._summary.textContent = this.getAttribute('summary') || '为什么是蜗牛？'; }
    _syncOpenUI() {
      this._root.classList.toggle('is-open', this.open);
      this._trigger.setAttribute('aria-expanded', String(this.open));
    }

    _wake() {
      if (REDUCED_MQ().matches) {
        this._u = this.open ? this._geom.LEN : 0;
        this._render();
        return;
      }
      if (!this._raf) { this._last = performance.now(); this._raf = requestAnimationFrame(this._tick); }
    }

    _tick(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - this._last) / 1000));
      this._last = now;
      const target = this.open ? this._geom.LEN : 0;
      this._u = lerp(this._u, target, 1 - Math.exp(-dt / 0.16));
      this._render();
      if (Math.abs(this._u - target) < 0.15) {
        this._u = target;
        this._render();
        this._raf = 0;
        return;
      }
      this._raf = requestAnimationFrame(this._tick);
    }

    _render() {
      this._coilP.setAttribute('d', coilPath(this._geom, this._u, this._xL, this._GY, false, this._lineScale));
      this._coilG.removeAttribute('transform');
    }
  });

  // ═══════════════════════════════════════════════════════════
  // 7. <snail-copy> — 斜叠双蜗牛复制图标按钮（64×64 即插即用）
  //    静息态：两只清晰斜叠的向右蜗牛（左上淡色 + 右下全墨），透明 <mask> 镂空防纠缠；
  //    点击后：像盖章一样向中央贴合，随即弹出一只鲜绿副本至右上、原件柔和绿落位左下，
  //    触角轻晃致意后平滑褪回墨色并滑回斜叠静息态。
  // ═══════════════════════════════════════════════════════════
  define('snail-copy', class SnailCopy extends HTMLElement {
    static get observedAttributes() { return ['text', 'label', 'done', 'size', 'bare', 'disabled']; }

    constructor() {
      super();
      const sr = this.attachShadow({ mode: 'open' });
      const rigParts = (sw) =>
        `<path class="rig-body" d="" stroke-width="${sw}"/>` +
        `<g class="rig-shell-g"><path class="rig-shell" d="${SHELL_OPEN_D}" pathLength="100" stroke-width="${sw}"/></g>` +
        `<g class="rig-tents">` +
        `<path class="rig-tent1" d="" stroke-width="${sw}"/>` +
        `<path class="rig-tent2" d="" stroke-width="${sw}"/>` +
        `<circle class="rig-eye1" cx="0" cy="0" r="0" fill="currentColor" stroke="none"/>` +
        `<circle class="rig-eye2" cx="0" cy="0" r="0" fill="currentColor" stroke="none"/>` +
        `</g>`;
      sr.innerHTML = `<style>${BASE_CSS}
:host{
  --_size:var(--snail-size,24px);
  --_box:var(--snail-box,calc(var(--_size) + 16px));
}
.btn{
  position:relative;display:inline-flex;align-items:center;justify-content:center;
  width:var(--_box);height:var(--_box);padding:0;
  border-radius:calc(var(--_box)*0.25);
  background:transparent;color:inherit;cursor:pointer;
  transition:transform 140ms var(--_ease-out);
  -webkit-tap-highlight-color:transparent;
}
.btn:active{transform:scale(0.92)}
@media (hover:hover) and (pointer:fine){
  .btn:hover:not(.is-copied) .back-hover{transform:translate(-1.5px,-1.5px)}
}
:host([bare]) .btn{width:auto;height:auto;padding:0;border-radius:6px;background:transparent}
.copy-svg{display:block;width:calc(var(--_size)*1.3333);height:calc(var(--_size)*0.8333);overflow:visible;color:inherit}
.back-hover{transition:transform 220ms var(--_ease-out)}
.btn .back-layer{color:inherit;transition:color 220ms var(--_ease-out)}
.btn .front-layer{color:inherit;transition:color 220ms var(--_ease-out)}
.btn.is-copied .back-layer{color:var(--_success)}
.btn.is-copied .front-layer{color:var(--_success)}
</style>
<button class="btn" type="button" aria-label="复制">
  <svg class="copy-svg" viewBox="0 0 32 20" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <defs>
      <mask id="ko" maskUnits="userSpaceOnUse" x="-16" y="-18" width="64" height="54">
        <rect x="-16" y="-18" width="64" height="54" fill="white"/>
        <g class="ko-group">
          <circle cx="12.5" cy="10.5" r="8.4" fill="black"/>
          <path d="M4.3 18H20.5C23.5 18 25.5 15.3 26 13.8" stroke="black" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        </g>
      </mask>
    </defs>
    <g class="back-mask" mask="url(#ko)">
      <g class="back-hover">
        <g class="back-layer" stroke="currentColor">${rigParts(1.7)}</g>
      </g>
    </g>
    <g class="front-layer" stroke="currentColor">${rigParts(1.7)}</g>
  </svg>
</button>
<span class="sr" aria-live="polite"></span>`;
      this._btn = sr.querySelector('.btn');
      this._live = sr.querySelector('.sr');
      this._koGroup = sr.querySelector('.ko-group');
      this._backLayer = sr.querySelector('.back-layer');
      this._frontLayer = sr.querySelector('.front-layer');
      this._backRig = createSnailRig(this._backLayer, { tailLen: 5.2 });
      this._frontRig = createSnailRig(this._frontLayer, { tailLen: 5.2 });

      this._phase = 'idle'; // 'idle' | 'merge' | 'pop' | 'hold' | 'return'
      this._phaseStart = 0;
      this._cur = { fx: 1.2, fy: 0.5, bx: -3.0, by: -3.8, bScale: 0.9, bOp: 0.44, koOp: 1 };
      this._from = { ...this._cur };
      this._raf = 0;
      this._reducedTimer = 0;
      this._tick = this._tick.bind(this);

      this._btn.addEventListener('click', () => { if (!this.disabled) this.copy(); });
    }

    connectedCallback() {
      syncSizeVar(this);
      syncDisabled(this, this._btn);
      this._syncLabel();
      this._setResting();
    }
    disconnectedCallback() { cancelAnimationFrame(this._raf); clearTimeout(this._reducedTimer); }
    attributeChangedCallback(name) {
      if (name === 'size') syncSizeVar(this);
      if (name === 'disabled') { syncDisabled(this, this._btn); return; }
      this._syncLabel();
    }

    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(v) { if (v) this.setAttribute('disabled', ''); else this.removeAttribute('disabled'); }

    _syncLabel() {
      const idleLabel = this.getAttribute('label') || '复制';
      const doneLabel = this.getAttribute('done') || '已复制';
      this._btn.setAttribute('aria-label', this._btn.classList.contains('is-copied') ? doneLabel : idleLabel);
    }

    _applyPose(fx, fy, bx, by, bScale, bOp, koOp, frontPose, backPose) {
      this._cur = { fx, fy, bx, by, bScale, bOp, koOp };
      this._frontLayer.setAttribute('transform', `translate(${f2(fx)} ${f2(fy)})`);
      this._frontLayer.setAttribute('opacity', '1');
      this._frontRig.update(frontPose);

      this._koGroup.setAttribute('transform', `translate(${f2(fx)} ${f2(fy)})`);
      this._koGroup.setAttribute('opacity', String(f2(koOp)));

      const bs = f2(bScale);
      this._backLayer.setAttribute('transform', `translate(${f2(bx)} ${f2(by)}) translate(12.5 10.5) scale(${bs}) translate(-12.5 -10.5)`);
      this._backLayer.setAttribute('opacity', String(f2(bOp)));
      this._backRig.update(backPose);
    }

    _setResting() {
      this._phase = 'idle';
      this._btn.classList.remove('is-copied');
      this._live.textContent = '';
      this._applyPose(
        1.2, 0.5, -3.0, -3.8, 0.9, 0.44, 1,
        { extend: 1, tent: 0.95, lookDeg: 0, swayDeg: 0, stretch: 0, shellX: 0 },
        { extend: 1, tent: 0.85, lookDeg: 0, swayDeg: 0, stretch: 0, shellX: 0 }
      );
      this._syncLabel();
    }

    async copy() {
      const value = this.getAttribute('text') || window.location.href;
      try {
        await navigator.clipboard.writeText(value);
      } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = value;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      this._btn.classList.add('is-copied');
      this._live.textContent = this.getAttribute('done') || '已复制';
      this._syncLabel();
      this.dispatchEvent(new CustomEvent('copy', { bubbles: true, composed: true, detail: { text: value } }));

      if (REDUCED_MQ().matches) {
        this._applyPose(
          2.4, -3.2, -2.6, 1.8, 0.92, 0.46, 1,
          { extend: 1, tent: 1.12, lookDeg: -8, swayDeg: 0, stretch: 0, shellX: 0 },
          { extend: 1, tent: 0.85, lookDeg: 0, swayDeg: 0, stretch: 0, shellX: 0 }
        );
        clearTimeout(this._reducedTimer);
        this._reducedTimer = setTimeout(() => this._setResting(), 1500);
        return;
      }

      this._from = { ...this._cur };
      this._phase = 'merge';
      this._phaseStart = performance.now();
      if (!this._raf) this._raf = requestAnimationFrame(this._tick);
    }

    _tick(now) {
      const easeInOut = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
      const easeBack = (p) => {
        const t1 = p - 1;
        return 1 + 2.1 * t1 * t1 * t1 + 1.1 * t1 * t1;
      };
      const t = now - this._phaseStart;

      if (this._phase === 'merge') {
        const p = clamp(t / 210, 0, 1);
        const e = easeInOut(p);
        const f = this._from;
        this._applyPose(
          lerp(f.fx, 0, e), lerp(f.fy, 0, e),
          lerp(f.bx, 0, e), lerp(f.by, 0, e),
          lerp(f.bScale, 1, e), lerp(f.bOp, 1, e), lerp(f.koOp, 0, e),
          { extend: 1, tent: lerp(0.95, 0.45, e), lookDeg: 0, swayDeg: 0, stretch: 0, shellX: 0 },
          { extend: 1, tent: lerp(0.85, 0.45, e), lookDeg: 0, swayDeg: 0, stretch: 0, shellX: 0 }
        );
        if (p >= 1) {
          this._phase = 'pop';
          this._phaseStart = now;
        }
        this._raf = requestAnimationFrame(this._tick);
        return;
      }

      if (this._phase === 'pop') {
        const p = clamp(t / 340, 0, 1);
        const eb = easeBack(p);
        const e = clamp(eb, 0, 1.18);
        this._applyPose(
          2.4 * e, -3.2 * e,
          -2.6 * e, 1.8 * e,
          lerp(1, 0.92, p), lerp(1, 0.46, p), clamp(p * 1.4, 0, 1),
          { extend: 1, tent: clamp(lerp(0.45, 1.15, eb), 0.4, 1.25), lookDeg: -9 * clamp(p, 0, 1), swayDeg: 0, stretch: 0, shellX: 0 },
          { extend: 1, tent: lerp(0.45, 0.85, p), lookDeg: 0, swayDeg: 0, stretch: 0, shellX: 0 }
        );
        if (p >= 1) {
          this._phase = 'hold';
          this._phaseStart = now;
        }
        this._raf = requestAnimationFrame(this._tick);
        return;
      }

      if (this._phase === 'hold') {
        const sway = t < 480 ? Math.sin((t / 480) * Math.PI * 3) * (1 - t / 480) * 6.5 : 0;
        this._applyPose(
          2.4, -3.2, -2.6, 1.8, 0.92, 0.46, 1,
          { extend: 1, tent: 1.15, lookDeg: -9, swayDeg: sway, stretch: 0, shellX: 0 },
          { extend: 1, tent: 0.85, lookDeg: 0, swayDeg: 0, stretch: 0, shellX: 0 }
        );
        if (t >= 950) {
          this._btn.classList.remove('is-copied');
          this._syncLabel();
          this._phase = 'return';
          this._phaseStart = now;
        }
        this._raf = requestAnimationFrame(this._tick);
        return;
      }

      if (this._phase === 'return') {
        const p = clamp(t / 380, 0, 1);
        const e = easeInOut(p);
        this._applyPose(
          lerp(2.4, 1.2, e), lerp(-3.2, 0.5, e),
          lerp(-2.6, -3.0, e), lerp(1.8, -3.8, e),
          lerp(0.92, 0.9, e), lerp(0.46, 0.44, e), 1,
          { extend: 1, tent: lerp(1.15, 0.95, e), lookDeg: lerp(-9, 0, e), swayDeg: 0, stretch: 0, shellX: 0 },
          { extend: 1, tent: 0.85, lookDeg: 0, swayDeg: 0, stretch: 0, shellX: 0 }
        );
        if (p >= 1) {
          this._setResting();
          this._raf = 0;
          return;
        }
        this._raf = requestAnimationFrame(this._tick);
        return;
      }

      this._raf = 0;
    }
  });

  // ═══════════════════════════════════════════════════════════
  // 8. <snail-timer> — 倒计时（默认 5s，开放式盘香表盘 + 重来选项）
  //    上方大号蜗牛盘香，下方读数与可点击控制；运行缩成纯壳烧向圆心。
  // ═══════════════════════════════════════════════════════════
  define('snail-timer', class SnailTimer extends HTMLElement {
    static get observedAttributes() { return ['seconds', 'done', 'size', 'disabled']; }

    constructor() {
      super();
      const sr = this.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>${BASE_CSS}
:host{--_size:var(--snail-size,24px)}
.root{display:flex;flex-direction:column;align-items:center;gap:6px}
.dial{
  display:flex;align-items:center;justify-content:center;
  width:calc(var(--_size) + 20px);height:calc(var(--_size) + 12px);border-radius:10px;background:transparent;
  color:inherit;
  transition:color 240ms var(--_ease-out),transform 140ms var(--_ease-out);
}
.dial:active{transform:scale(0.93)}
.root.is-done .dial{color:var(--_success)}
.carrier{display:block;width:calc(var(--_size)*1.3333);height:calc(var(--_size)*0.8333);pointer-events:none;will-change:transform}
.snail{width:100%;height:100%;color:inherit}
.rig-ghost{stroke:var(--_line-strong);transition:opacity 240ms ease}
.rig-shell{stroke-dasharray:100 100;stroke-dashoffset:0}
.meta{display:flex;align-items:baseline;gap:8px;font-size:12px;color:var(--_muted)}
.readout{font:13.5px/1 var(--_mono);color:var(--_ink);font-variant-numeric:tabular-nums}
.root.is-done .readout{color:var(--_success);font-family:var(--_sans);font-weight:500}
.act,.reset-btn{
  font:inherit;font-size:12px;color:var(--_muted);padding:0;
  transition:color 150ms ease;
}
.act:hover,.reset-btn:hover{color:var(--_ink)}
.reset-btn{display:none;text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1px}
.root.is-started .reset-btn{display:inline}
.root.is-done .act{display:none}
.root.is-done .reset-btn{color:var(--_ink)}
</style>
<div class="root">
  <button class="dial" type="button" aria-label="开始倒计时">
    <span class="carrier" aria-hidden="true">${RIG_SVG('snail', 1.7, true)}</span>
  </button>
  <div class="meta">
    <span class="readout" aria-live="polite">0:05</span>
    <button class="act" type="button">开始</button>
    <button class="reset-btn" type="button" aria-label="重新计时">重来</button>
  </div>
</div>`;
      this._root = sr.querySelector('.root');
      this._chip = sr.querySelector('.dial');
      this._carrier = sr.querySelector('.carrier');
      this._shell = sr.querySelector('.rig-shell');
      this._readout = sr.querySelector('.readout');
      this._act = sr.querySelector('.act');
      this._resetBtn = sr.querySelector('.reset-btn');
      this._rig = createSnailRig(sr.querySelector('svg.snail'), { tailLen: 5.2 });

      this._mode = 'idle'; // idle | running | paused | done
      this._remaining = this.totalMs;
      this._s = { x: 0, extend: 1, tent1: 1, tent2: 1, lookDeg: 0, swayDeg: 0 };
      this._raf = 0;
      this._last = 0;
      this._joyUntil = 0;
      this._tick = this._tick.bind(this);

      const toggleRun = () => {
        if (this._mode === 'running') this.pause();
        else this.start();
      };
      this._chip.addEventListener('click', toggleRun);
      this._act.addEventListener('click', toggleRun);
      this._resetBtn.addEventListener('click', () => {
        this.reset();
        this.dispatchEvent(new CustomEvent('reset', { bubbles: true, composed: true }));
      });
    }

    connectedCallback() {
      syncSizeVar(this);
      syncDisabled(this, this._chip, this._act, this._resetBtn);
      this._remaining = this.totalMs;
      this._renderText();
      this._rig.update(this._s);
      this._unsubVis = onVisibility((vis) => {
        if (!vis) {
          if (this._mode === 'running') this._hiddenAt = performance.now();
          if (this._raf) { cancelAnimationFrame(this._raf); this._raf = 0; }
        } else if (this._mode === 'running' && !this.disabled) {
          if (this._hiddenAt) {
            this._remaining = Math.max(0, this._remaining - (performance.now() - this._hiddenAt));
            this._hiddenAt = 0;
          }
          this._wake();
        }
      });
    }
    disconnectedCallback() {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
      if (this._unsubVis) { this._unsubVis(); this._unsubVis = null; }
    }
    attributeChangedCallback(name) {
      if (name === 'size') syncSizeVar(this);
      if (name === 'disabled') {
        syncDisabled(this, this._chip, this._act, this._resetBtn);
        if (this.disabled && this._mode === 'running') this.pause();
        return;
      }
      if (name === 'seconds' && this._mode === 'idle') {
        this._remaining = this.totalMs;
        this._renderText();
      }
    }

    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(v) { if (v) this.setAttribute('disabled', ''); else this.removeAttribute('disabled'); }

    get totalMs() {
      const n = parseFloat(this.getAttribute('seconds'));
      return (Number.isFinite(n) && n > 0 ? n : 5) * 1000;
    }

    start() {
      if (this._mode === 'running') return;
      if (this._mode === 'done' || this._remaining <= 0) this._remaining = this.totalMs;
      this._mode = 'running';
      this._root.classList.remove('is-done');
      this._root.classList.add('is-started');
      this._act.textContent = '暂停';
      this._chip.setAttribute('aria-label', '暂停倒计时');
      this._wake();
      this.dispatchEvent(new CustomEvent('start', { bubbles: true, composed: true }));
    }

    pause() {
      if (this._mode !== 'running') return;
      this._mode = 'paused';
      this._act.textContent = '继续';
      this._chip.setAttribute('aria-label', '继续倒计时');
      this._wake();
      this.dispatchEvent(new CustomEvent('pause', { bubbles: true, composed: true }));
    }

    reset() {
      this._mode = 'idle';
      this._remaining = this.totalMs;
      this._root.classList.remove('is-done', 'is-started');
      this._act.textContent = '开始';
      this._chip.setAttribute('aria-label', '开始倒计时');
      this._shell.style.strokeDashoffset = '0';
      this._renderText();
      this._wake();
    }

    _targets(now) {
      if (this._mode === 'running') return { x: 10.94, extend: 0, tent1: 0, tent2: 0, lookDeg: 0, swayDeg: 0 };
      if (this._mode === 'paused') return { x: 3.5, extend: 0.62, tent1: 0.34, tent2: 0.34, lookDeg: 0, swayDeg: 0 };
      if (this._mode === 'done') {
        const w = now < this._joyUntil && !REDUCED_MQ().matches ? Math.sin(now * 0.02) * 7 : 0;
        return { x: 0, extend: 1, tent1: 1.12, tent2: 1.12, lookDeg: -10, swayDeg: w };
      }
      return { x: 0, extend: 1, tent1: 1, tent2: 1, lookDeg: 0, swayDeg: 0 };
    }

    _renderText() {
      if (this._mode === 'done') { this._readout.textContent = this.getAttribute('done') || '时间到'; return; }
      const s = Math.ceil(this._remaining / 1000);
      this._readout.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    }

    _wake() { if (!this._raf) { this._last = performance.now(); this._raf = requestAnimationFrame(this._tick); } }
    _tick(now) {
      const dt = Math.min(0.1, Math.max(0.001, (now - this._last) / 1000));
      this._last = now;
      if (this._mode === 'running') {
        this._remaining = Math.max(0, this._remaining - dt * 1000);
        this._shell.style.strokeDashoffset = String(f2(clamp(1 - this._remaining / this.totalMs, 0, 1) * 100));
        this._renderText();
        if (this._remaining <= 0) {
          this._mode = 'done';
          this._joyUntil = now + 760;
          this._root.classList.add('is-done');
          this._shell.style.strokeDashoffset = '0';
          this._renderText();
          this.dispatchEvent(new CustomEvent('done', { bubbles: true, composed: true }));
        }
      }
      const t = this._targets(now);
      const s = this._s;
      s.extend = lerp(s.extend, t.extend, 1 - Math.exp(-dt / (t.extend < s.extend ? 0.11 : 0.16)));
      s.tent1 = lerp(s.tent1, t.tent1, 1 - Math.exp(-dt / (t.tent1 < s.tent1 ? 0.07 : 0.15)));
      s.tent2 = lerp(s.tent2, t.tent2, 1 - Math.exp(-dt / (t.tent2 < s.tent2 ? 0.06 : 0.14)));
      s.x = lerp(s.x, t.x, 1 - Math.exp(-dt / 0.15));
      s.lookDeg = lerp(s.lookDeg, t.lookDeg, 1 - Math.exp(-dt / 0.12));
      s.swayDeg = lerp(s.swayDeg, t.swayDeg, 1 - Math.exp(-dt / 0.1));
      this._carrier.style.transform = `translateX(${f2(s.x)}%)`;
      this._rig.update(s);
      if (this._mode !== 'running' && now >= this._joyUntil && Math.abs(s.extend - t.extend) < 0.005 && Math.abs(s.tent1 - t.tent1) < 0.005 && Math.abs(s.x - t.x) < 0.15 && Math.abs(s.swayDeg) < 0.1) {
        Object.assign(s, t); this._carrier.style.transform = `translateX(${f2(s.x)}%)`; this._rig.update(s); this._raf = 0; return;
      }
      this._raf = requestAnimationFrame(this._tick);
    }
  });

  // ═══════════════════════════════════════════════════════════
  // 9. <snail-otp> — 验证码（输满 4 位卷成居中螺旋验证）
  //    静置：单一连续身体线直连头部；输满 4 位后整条线卷起裹住数字滚到居中旋转验证，
  //    输对 1234 展开成祖母绿蜗牛；输错变红抖动后摊回空线。
  // ═══════════════════════════════════════════════════════════
  define('snail-otp', class SnailOtp extends HTMLElement {
    static formAssociated = true;
    static get observedAttributes() { return ['code', 'name', 'disabled']; }

    constructor() {
      super();
      this._internals = safeInternals(this);
      const sr = this.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>${BASE_CSS}
:host{width:var(--snail-width,224px);max-width:100%}
.root{width:100%;display:flex;flex-direction:column;align-items:center;gap:6px}
.stage{position:relative;width:100%;height:56px;cursor:text}
.digits{
  position:absolute;left:8px;right:40px;top:15px;width:auto;height:30px;
  display:grid;grid-template-columns:repeat(4,1fr);
  pointer-events:none;
}
.digit{
  position:relative;display:flex;align-items:center;justify-content:center;
  font:19px/1 var(--_mono);color:var(--_ink);font-variant-numeric:tabular-nums;
  transition:color 200ms var(--_ease-out);
  will-change:opacity,transform;
}
.digit.is-empty::before{
  content:"";width:3.5px;height:3.5px;border-radius:50%;
  background:var(--_line-strong);
  transition:opacity 150ms ease;
}
.digit.active::before{opacity:0}
.digit.active::after{
  content:"";position:absolute;width:1.5px;height:18px;border-radius:1px;
  background:var(--_ink);animation:otp-blink 1s steps(1) infinite;
}
@keyframes otp-blink{50%{opacity:0}}
.body-svg{
  position:absolute;left:0;bottom:0;width:100%;height:44px;
  display:block;overflow:visible;pointer-events:none;
}
.coil-ghost{stroke:var(--_line-strong);stroke-width:1.7;opacity:0;transition:opacity 180ms ease}
.coil-path,.neck-path,.t1,.t2{
  stroke:var(--_ink);stroke-width:1.7;
  transition:stroke 220ms var(--_ease-out);
}
.coil-path{stroke-dasharray:100 100;stroke-dashoffset:0}
.e1,.e2{fill:var(--_ink);stroke:none;transition:fill 220ms var(--_ease-out)}
.root.is-verifying .coil-ghost{opacity:1}
.root.is-verifying .coil-path{
  stroke-dasharray:26 74;
  animation:otp-spin 0.85s linear infinite;
}
@keyframes otp-spin{to{stroke-dashoffset:-100}}
input{
  position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:text;
  border:0;background:none;font-size:16px;
}
.root.is-error .digit{color:var(--_danger)}
.root.is-error .coil-path,.root.is-error .neck-path,.root.is-error .t1,.root.is-error .t2{stroke:var(--_danger)}
.root.is-error .e1,.root.is-error .e2{fill:var(--_danger)}
.root.is-error .stage{animation:otp-shake 420ms var(--_ease-out)}
.root.is-ok .digit{color:var(--_success)}
.root.is-ok .coil-path,.root.is-ok .neck-path,.root.is-ok .t1,.root.is-ok .t2{stroke:var(--_success)}
.root.is-ok .e1,.root.is-ok .e2{fill:var(--_success)}
@keyframes otp-shake{
  0%,100%{transform:translateX(0)}
  20%{transform:translateX(-4px)}
  40%{transform:translateX(4px)}
  60%{transform:translateX(-2px)}
  80%{transform:translateX(2px)}
}
@media (prefers-reduced-motion:reduce){
  .root.is-error .stage,.digit.active::after,.root.is-verifying .coil-path{animation:none}
}
.foot{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--_muted);min-height:18px}
.root.is-error .msg{color:var(--_danger)}
.root.is-ok .msg{color:var(--_success);font-weight:500}
.retry{display:none;font-size:12px;color:var(--_ink);text-decoration:underline;text-underline-offset:3px}
.root.is-ok .retry{display:inline}
</style>
<div class="root">
  <div class="stage">
    <div class="digits" aria-hidden="true">
      <span class="digit is-empty"></span>
      <span class="digit is-empty"></span>
      <span class="digit is-empty"></span>
      <span class="digit is-empty"></span>
    </div>
    <svg class="body-svg" viewBox="0 0 224 44" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <g class="otp-shift">
        <path class="coil-ghost" d="" pathLength="100"/>
        <path class="coil-path" d="M8 38H184" pathLength="100"/>
        <path class="neck-path" d=""/>
        <path class="t1" d=""/>
        <path class="t2" d=""/>
        <circle class="e1" cx="0" cy="0" r="0"/>
        <circle class="e2" cx="0" cy="0" r="0"/>
      </g>
    </svg>
    <input type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="4" aria-label="4位验证码" />
  </div>
  <div class="foot">
    <span class="msg">试试 1234</span>
    <button class="retry" type="button">重试</button>
  </div>
</div>`;
      this._root = sr.querySelector('.root');
      this._stage = sr.querySelector('.stage');
      this._bodySvg = sr.querySelector('.body-svg');
      this._digits = Array.from(sr.querySelectorAll('.digit'));
      this._shiftG = sr.querySelector('.otp-shift');
      this._coilGhost = sr.querySelector('.coil-ghost');
      this._coilPath = sr.querySelector('.coil-path');
      this._neckPath = sr.querySelector('.neck-path');
      this._t1 = sr.querySelector('.t1');
      this._t2 = sr.querySelector('.t2');
      this._e1 = sr.querySelector('.e1');
      this._e2 = sr.querySelector('.e2');
      this._input = sr.querySelector('input');
      this._msg = sr.querySelector('.msg');
      this._retry = sr.querySelector('.retry');

      this._geom = makeCoilGeom(7.6, 2.2, 2.75, 1.7, 220);
      this._xL = 8;
      this._xR = 184;
      this._centerShift = -72;
      this._GY = 38;
      this._lineScale = (this._xR - this._xL) / this._geom.LEN;

      this._mode = 'idle'; // idle | rolling | verifying | ok | error | unrolling
      this._timer = 0;
      this._verifyTimer = 0;
      this._bob = 0;
      this._rollStart = 0;
      this._rollDur = 380;
      this._verifyStart = 0;
      this._s = { u: this._geom.LEN, shiftX: 0, headUp: 1, tent: 0.85, lookDeg: 0 };
      this._raf = 0;
      this._last = 0;
      this._tick = this._tick.bind(this);

      this._stage.addEventListener('click', () => {
        if (!this.disabled && (this._mode === 'idle' || this._mode === 'error')) this._input.focus();
      });
      this._retry.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.disabled) return;
        this.clear();
        setTimeout(() => this._input.focus(), 80);
      });
      this._input.addEventListener('focus', () => this._syncDigits());
      this._input.addEventListener('blur', () => this._syncDigits());
      this._input.addEventListener('input', () => {
        if (this._mode !== 'idle' || this.disabled) return;
        const clean = this._input.value.replace(/\D/g, '').slice(0, 4);
        this._input.value = clean;
        this._internals?.setFormValue(clean);
        this._bob = 1;
        this._syncDigits();
        this._wake();
        this.dispatchEvent(new CustomEvent('input', { bubbles: true, composed: true, detail: { value: clean } }));
        if (clean.length === 4) {
          this.dispatchEvent(new CustomEvent('complete', { bubbles: true, composed: true, detail: { value: clean } }));
          this._beginVerify(clean);
        }
      });
      this._ro = null;
    }

    connectedCallback() {
      syncDisabled(this, this._retry);
      this._input.disabled = this.disabled || this._mode !== 'idle';
      this._syncLayout();
      this._syncDigits();
      this._renderSvg();
      this._internals?.setFormValue(this._input.value);
      if (typeof ResizeObserver !== 'undefined') {
        this._ro = new ResizeObserver(() => this._syncLayout());
        this._ro.observe(this._stage);
      }
    }
    disconnectedCallback() {
      clearTimeout(this._timer);
      clearTimeout(this._verifyTimer);
      cancelAnimationFrame(this._raf);
      this._raf = 0;
      if (this._ro) { this._ro.disconnect(); this._ro = null; }
    }
    attributeChangedCallback(name) {
      if (name === 'disabled') {
        syncDisabled(this, this._retry);
        this._input.disabled = this.disabled || this._mode !== 'idle';
      }
    }
    formResetCallback() {
      this.clear();
      this._internals?.setFormValue('');
    }

    get value() { return this._input.value; }
    get name() { return this.getAttribute('name') || ''; }
    set name(v) { if (v) this.setAttribute('name', v); else this.removeAttribute('name'); }
    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(v) { if (v) this.setAttribute('disabled', ''); else this.removeAttribute('disabled'); }

    _syncLayout() {
      const W = Math.max(180, Math.round(this._stage.offsetWidth || 224));
      this._bodySvg.setAttribute('viewBox', `0 0 ${W} 44`);
      this._xR = W - 40;
      this._centerShift = -(this._xR - W / 2);
      this._lineScale = (this._xR - this._xL) / this._geom.LEN;
      if (this._mode === 'ok' || this._mode === 'error' || this._mode === 'verifying') {
        this._s.shiftX = this._centerShift;
      }
      this._renderSvg();
    }

    _beginVerify(value) {
      clearTimeout(this._timer);
      clearTimeout(this._verifyTimer);
      this._input.disabled = true;
      this._msg.textContent = '验证中…';
      this._mode = 'rolling';
      this._rollStart = performance.now();
      this._rollDur = 380;
      this._syncDigits();

      if (REDUCED_MQ().matches) {
        this._s = { u: 0, shiftX: this._centerShift, headUp: 0, tent: 0, lookDeg: 0 };
        this._renderSvg();
        this._finishVerify(value);
        return;
      }
      this._wake();
    }

    _finishVerify(value) {
      const expected = this.getAttribute('code');
      if (!expected || value === expected) this.accept();
      else this.reject();
    }

    accept() {
      clearTimeout(this._timer);
      clearTimeout(this._verifyTimer);
      this._mode = 'ok';
      this._root.classList.remove('is-verifying', 'is-error');
      this._root.classList.add('is-ok');
      this._msg.textContent = '✓ 已验证';
      this._input.disabled = true;
      this._s.u = 0;
      this._s.shiftX = this._centerShift;
      this._syncDigits();
      this._wake();
      this.dispatchEvent(new CustomEvent('accept', { bubbles: true, composed: true }));
    }

    reject() {
      clearTimeout(this._timer);
      clearTimeout(this._verifyTimer);
      this._mode = 'error';
      this._root.classList.remove('is-verifying', 'is-ok');
      this._root.classList.add('is-error');
      this._msg.textContent = '验证码错误';
      this._s.u = 0;
      this._s.shiftX = this._centerShift;
      this._s.headUp = 0;
      this._s.tent = 0;
      this._s.lookDeg = 0;
      this._syncDigits();
      this._renderSvg();
      this.dispatchEvent(new CustomEvent('reject', { bubbles: true, composed: true }));
      this._timer = setTimeout(() => {
        this._startUnroll();
      }, 680);
    }

    clear() {
      clearTimeout(this._timer);
      clearTimeout(this._verifyTimer);
      this._startUnroll();
    }

    _startUnroll() {
      this._root.classList.remove('is-verifying', 'is-error', 'is-ok');
      this._input.value = '';
      this._internals?.setFormValue('');
      this._msg.textContent = '试试 1234';
      this._syncDigits();
      if (REDUCED_MQ().matches || this._s.u >= this._geom.LEN - 0.2) {
        this._mode = 'idle';
        this._input.disabled = this.disabled;
        this._s = { u: this._geom.LEN, shiftX: 0, headUp: 1, tent: 0.85, lookDeg: 0 };
        this._renderSvg();
        return;
      }
      this._mode = 'unrolling';
      this._rollStart = performance.now();
      this._rollDur = 400;
      this._wake();
    }

    _syncDigits() {
      const val = this._input.value;
      const focused = this.shadowRoot.activeElement === this._input;
      const showDigits = this._mode === 'idle' || this._mode === 'rolling';
      const rollX = this._xR - this._s.u * this._lineScale;
      this._digits.forEach((el, i) => {
        const ch = val[i] || '';
        el.textContent = ch;
        el.classList.toggle('is-empty', !ch);
        el.classList.toggle('active', focused && i === Math.min(3, val.length) && !ch && this._mode === 'idle');
        if (!showDigits) {
          el.style.opacity = '0';
          el.style.transform = 'scale(0.15)';
        } else if (this._mode === 'rolling') {
          const xi = this._xL + (i + 0.5) * ((this._xR - this._xL) / 4);
          const p = clamp((rollX + 10 - xi) / 20, 0, 1);
          el.style.opacity = String(f2(1 - p));
          el.style.transform = `translate(${f2(-p * 10)}px, ${f2(-p * 4)}px) rotate(${f2(p * 80)}deg) scale(${f2(1 - p * 0.85)})`;
        } else {
          el.style.opacity = '';
          el.style.transform = '';
        }
      });
    }

    _targets() {
      const valLen = this._input.value.length;
      if (this._mode === 'ok') return { headUp: 1.08, tent: 1.12, lookDeg: -10 };
      if (this._mode === 'error' || this._mode === 'verifying' || this._mode === 'rolling') return { headUp: 0, tent: 0, lookDeg: 0 };
      return { headUp: 1, tent: lerp(0.85, 0.98, valLen / 4), lookDeg: 0 };
    }

    _wake() {
      if (REDUCED_MQ().matches) {
        Object.assign(this._s, this._targets());
        this._bob = 0;
        this._renderSvg();
        return;
      }
      if (!this._raf) { this._last = performance.now(); this._raf = requestAnimationFrame(this._tick); }
    }

    _tick(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - this._last) / 1000));
      this._last = now;
      const easeInOut = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
      const { LEN } = this._geom;

      if (this._mode === 'rolling') {
        const p = clamp((now - this._rollStart) / this._rollDur, 0, 1);
        const k = easeInOut(p);
        this._s.u = LEN * (1 - k);
        // 原地沿横线卷动，把数字逐个卷进螺旋消失（零浮动脱节）
        this._s.shiftX = 0;
        this._s.headUp = lerp(this._s.headUp, 0, 1 - Math.exp(-dt / 0.08));
        this._s.tent = lerp(this._s.tent, 0, 1 - Math.exp(-dt / 0.06));
        this._s.lookDeg = lerp(this._s.lookDeg, 0, 1 - Math.exp(-dt / 0.08));
        this._syncDigits();
        this._renderSvg();
        if (p >= 1) {
          this._s.u = 0;
          this._s.shiftX = 0;
          this._s.headUp = 0;
          this._s.tent = 0;
          this._mode = 'verifying';
          this._verifyStart = now;
          this._root.classList.add('is-verifying');
          this._syncDigits();
          this._renderSvg();
          const val = this._input.value;
          this._verifyTimer = setTimeout(() => this._finishVerify(val), 580);
        }
        this._raf = requestAnimationFrame(this._tick);
        return;
      }

      if (this._mode === 'verifying') {
        const p = clamp((now - this._verifyStart) / 220, 0, 1);
        this._s.shiftX = this._centerShift * easeInOut(p);
        this._renderSvg();
        if (p >= 1) {
          this._s.shiftX = this._centerShift;
          this._renderSvg();
          this._raf = 0;
          return;
        }
        this._raf = requestAnimationFrame(this._tick);
        return;
      }

      if (this._mode === 'unrolling') {
        const p = clamp((now - this._rollStart) / this._rollDur, 0, 1);
        const k = easeInOut(p);
        this._s.u = LEN * k;
        this._s.shiftX = this._centerShift * (1 - k);
        this._s.headUp = lerp(this._s.headUp, 1, 1 - Math.exp(-dt / 0.14));
        this._s.tent = lerp(this._s.tent, 0.85, 1 - Math.exp(-dt / 0.16));
        this._s.lookDeg = lerp(this._s.lookDeg, 0, 1 - Math.exp(-dt / 0.12));
        this._renderSvg();
        if (p >= 1) {
          this._mode = 'idle';
          this._input.disabled = this.disabled;
          this._s = { u: LEN, shiftX: 0, headUp: 1, tent: 0.85, lookDeg: 0 };
          this._syncDigits();
          this._renderSvg();
          this._raf = 0;
          return;
        }
        this._raf = requestAnimationFrame(this._tick);
        return;
      }

      this._bob = Math.max(0, this._bob - dt * 4.2);
      const t = this._targets();
      const s = this._s;
      const nod = this._mode === 'idle' ? Math.sin(this._bob * Math.PI) * 11 : 0;
      s.headUp = lerp(s.headUp, t.headUp, 1 - Math.exp(-dt / (t.headUp < s.headUp ? 0.08 : 0.15)));
      s.tent = lerp(s.tent, t.tent, 1 - Math.exp(-dt / (t.tent < s.tent ? 0.065 : 0.14)));
      s.lookDeg = lerp(s.lookDeg, t.lookDeg + nod, 1 - Math.exp(-dt / 0.09));
      this._renderSvg();
      const done =
        this._bob <= 0 &&
        Math.abs(s.headUp - t.headUp) < 0.005 &&
        Math.abs(s.tent - t.tent) < 0.005 &&
        Math.abs(s.lookDeg - t.lookDeg) < 0.1;
      if (done) { Object.assign(s, t); this._renderSvg(); this._raf = 0; return; }
      this._raf = requestAnimationFrame(this._tick);
    }

    _renderSvg() {
      const { u, shiftX, headUp, tent, lookDeg } = this._s;
      const { LEN } = this._geom;
      const h = clamp(headUp, 0, 1.15);
      const dx = lerp(4, 12.5, Math.min(1, h));
      const dy = -10 * h;
      const xHead = this._xR + dx;
      const yHead = this._GY + dy;

      this._shiftG.setAttribute('transform', shiftX ? `translate(${f2(shiftX)} 0)` : '');

      const isFlatIdle = u >= LEN - 0.1 && this._mode === 'idle';
      if (isFlatIdle) {
        if (h <= 0.02) {
          this._coilPath.setAttribute('d', `M${this._xL} ${this._GY}H${this._xR + 4}`);
        } else {
          const c1x = this._xR + dx * 0.55;
          const c2x = this._xR + dx * 0.9;
          const c2y = this._GY + dy * 0.3;
          this._coilPath.setAttribute('d', `M${this._xL} ${this._GY}H${this._xR}C${f2(c1x)} ${this._GY} ${f2(c2x)} ${f2(c2y)} ${f2(xHead)} ${f2(yHead)}`);
        }
        this._coilGhost.setAttribute('d', '');
        this._neckPath.setAttribute('d', '');
      } else {
        const dCoil = coilPath(this._geom, u, this._xL, this._GY, true, this._lineScale);
        this._coilPath.setAttribute('d', dCoil);
        this._coilGhost.setAttribute('d', dCoil);
        if (h <= 0.02) {
          this._neckPath.setAttribute('d', '');
        } else {
          const c1x = this._xR + dx * 0.55;
          const c2x = this._xR + dx * 0.9;
          const c2y = this._GY + dy * 0.3;
          this._neckPath.setAttribute('d', `M${this._xR} ${this._GY}C${f2(c1x)} ${this._GY} ${f2(c2x)} ${f2(c2y)} ${f2(xHead)} ${f2(yHead)}`);
        }
      }

      if (tent <= 0.04 || h <= 0.25) {
        this._t1.setAttribute('d', '');
        this._t2.setAttribute('d', '');
        this._e1.setAttribute('r', '0');
        this._e2.setAttribute('r', '0');
        return;
      }

      const rad = (lookDeg * Math.PI) / 180;
      const rad2 = (lookDeg * 1.15 * Math.PI) / 180;

      const b1x = xHead - 0.5;
      const b1y = yHead + 0.1;
      const [c1dx, c1dy] = rotPt(-0.2 * tent, -3.1 * tent, rad);
      const [p1dx, p1dy] = rotPt(-1.7 * tent, -5.2 * tent, rad);
      this._t1.setAttribute('d', `M${f2(b1x)} ${f2(b1y)}Q${f2(b1x + c1dx)} ${f2(b1y + c1dy)} ${f2(b1x + p1dx)} ${f2(b1y + p1dy)}`);
      this._e1.setAttribute('cx', String(f2(b1x + p1dx)));
      this._e1.setAttribute('cy', String(f2(b1y + p1dy)));
      this._e1.setAttribute('r', String(f2(1.0 * Math.min(1, tent * 1.1))));

      const b2x = xHead + 0.3;
      const b2y = yHead + 0.35;
      const [c2dx, c2dy] = rotPt(1.3 * tent, -2.5 * tent, rad2);
      const [p2dx, p2dy] = rotPt(3.1 * tent, -4.3 * tent, rad2);
      this._t2.setAttribute('d', `M${f2(b2x)} ${f2(b2y)}Q${f2(b2x + c2dx)} ${f2(b2y + c2dy)} ${f2(b2x + p2dx)} ${f2(b2y + p2dy)}`);
      this._e2.setAttribute('cx', String(f2(b2x + p2dx)));
      this._e2.setAttribute('cy', String(f2(b2y + p2dy)));
      this._e2.setAttribute('r', String(f2(1.0 * Math.min(1, tent * 1.1))));
    }
  });

  // ═══════════════════════════════════════════════════════════
  // 10. <snail-loader> — 加载指示图标按钮（纯壳转圈）
  //     默认纯壳 24% 弧线绕转；加 loop 属性时无缝循环演示「加载旋转 → 祖母绿展开并化成 ✓ → 收回重新加载」；
  //     点击完成后淡出底轨，祖母绿展开并勾出 ✓ 触角。
  // ═══════════════════════════════════════════════════════════
  define('snail-loader', class SnailLoader extends HTMLElement {
    static get observedAttributes() { return ['finished', 'loop', 'size', 'bare', 'disabled']; }

    constructor() {
      super();
      const sr = this.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>${BASE_CSS}
:host{
  --_size:var(--snail-size,24px);
  --_box:var(--snail-box,calc(var(--_size) + 16px));
}
.btn{
  display:inline-flex;align-items:center;justify-content:center;
  width:var(--_box);height:var(--_box);padding:0;
  border-radius:calc(var(--_box)*0.25);background:transparent;
  transition:transform 140ms var(--_ease-out);
  -webkit-tap-highlight-color:transparent;
}
@media (hover:hover) and (pointer:fine){
  .btn:hover{transform:scale(1.06)}
}
.btn:active{transform:scale(0.92)}
:host([bare]) .btn{width:auto;height:auto;padding:0;border-radius:6px;background:transparent}
.carrier{display:block;width:calc(var(--_size)*1.3333);height:calc(var(--_size)*0.8333);pointer-events:none;will-change:transform}
.snail{width:100%;height:100%;color:inherit;transition:color 260ms var(--_ease-out)}
.btn.is-done .snail{color:var(--_success)}
.rig-ghost{stroke:var(--_line-strong);transition:opacity 240ms var(--_ease-out)}
.rig-shell{stroke-dasharray:24 76;animation:spin-arc 1.8s linear infinite}
:host([loop]) .rig-shell{animation:none}
.btn.is-done .rig-ghost{opacity:0}
.btn.is-done .rig-shell{stroke-dasharray:100 100;animation:none}
:host([disabled]) .rig-shell{animation-play-state:paused}
@keyframes spin-arc{to{stroke-dashoffset:-100}}
@media (prefers-reduced-motion:reduce){
  .rig-shell{stroke-dasharray:100 100;animation:breathe 1.2s ease-in-out infinite alternate}
  :host([loop]) .rig-shell{animation:breathe 1.2s ease-in-out infinite alternate}
  .btn.is-done .rig-shell{animation:none}
}
@keyframes breathe{from{opacity:.35}to{opacity:1}}
</style>
<button class="btn" type="button" aria-label="加载中，点击完成">
  <span class="carrier" aria-hidden="true">${RIG_SVG('snail', 1.7, true)}</span>
</button>`;
      this._btn = sr.querySelector('.btn');
      this._carrier = sr.querySelector('.carrier');
      this._svg = sr.querySelector('svg.snail');
      this._ghost = sr.querySelector('.rig-ghost');
      this._shell = sr.querySelector('.rig-shell');
      this._rig = createSnailRig(this._svg, { tailLen: 5.2 });
      this._s = { x: 10.94, extend: 0, tent1: 0, tent2: 0, lookDeg: 0 };
      this._doneAt = 0;
      this._cycleStart = performance.now();
      this._raf = 0;
      this._last = 0;
      this._unsubVis = null;
      this._tick = this._tick.bind(this);
      this._btn.addEventListener('click', () => {
        if (this.disabled) return;
        if (this.finished) this.start();
        else this.finish();
        this.dispatchEvent(new CustomEvent('change', {
          bubbles: true, composed: true, detail: { finished: this.finished },
        }));
      });
    }

    connectedCallback() {
      syncSizeVar(this);
      syncDisabled(this, this._btn);
      this._cycleStart = performance.now();
      this._syncUI();
      Object.assign(this._s, this._targets(0));
      this._render();
      if (this._shouldLoop()) this._wake();
      this._unsubVis = onVisibility((vis) => {
        if (!vis) {
          if (this._raf) { cancelAnimationFrame(this._raf); this._raf = 0; }
        } else if (this._shouldLoop()) {
          this._cycleStart = performance.now();
          this._wake();
        }
      });
    }
    disconnectedCallback() {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
      if (this._unsubVis) { this._unsubVis(); this._unsubVis = null; }
    }
    attributeChangedCallback(name) {
      if (name === 'size') { syncSizeVar(this); return; }
      if (name === 'bare') return;
      if (name === 'disabled') {
        syncDisabled(this, this._btn);
        if (this.disabled) {
          if (this._raf) { cancelAnimationFrame(this._raf); this._raf = 0; }
        } else if (this._shouldLoop()) {
          this._cycleStart = performance.now();
          this._wake();
        }
        return;
      }
      if (name === 'finished') {
        this._doneAt = this.finished ? performance.now() : 0;
        if (this.finished) this._clearLoopStyles();
        else if (this.loop) this._cycleStart = performance.now();
      }
      if (name === 'loop') {
        if (this.loop && !this.finished) this._cycleStart = performance.now();
        else this._clearLoopStyles();
      }
      this._syncUI();
      this._wake();
    }

    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(v) { if (v) this.setAttribute('disabled', ''); else this.removeAttribute('disabled'); }
    get finished() { return this.hasAttribute('finished'); }
    set finished(v) { if (v) this.setAttribute('finished', ''); else this.removeAttribute('finished'); }
    get loop() { return this.hasAttribute('loop'); }
    set loop(v) { if (v) this.setAttribute('loop', ''); else this.removeAttribute('loop'); }

    start() { this.finished = false; }
    finish() { this.finished = true; }

    _shouldLoop() {
      return this.loop && !this.finished && !this.disabled && !REDUCED_MQ().matches;
    }

    _clearLoopStyles() {
      this._svg.style.color = '';
      this._ghost.style.opacity = '';
      this._shell.style.strokeDasharray = '';
      this._shell.style.strokeDashoffset = '';
    }

    _syncUI() {
      const f = this.finished;
      this._btn.classList.toggle('is-done', f);
      this._btn.setAttribute('aria-label', f ? '已完成，点击重新加载' : '加载中，点击完成');
    }

    _cycleState(now) {
      const t = ((now - this._cycleStart) / 1000) % 4.6;
      if (t < 1.80) {
        this._svg.style.color = '';
        this._ghost.style.opacity = '1';
        this._shell.style.strokeDasharray = '24 76';
        this._shell.style.strokeDashoffset = String(f2(-(t / 1.80) * 100));
        return { x: 10.94, extend: 0, tent1: 0, tent2: 0, lookDeg: 0 };
      }
      if (t < 2.20) {
        const p = (t - 1.80) / 0.40;
        const e = 1 - Math.pow(1 - p, 3);
        this._svg.style.color = 'var(--_success)';
        this._ghost.style.opacity = String(f2(lerp(1, 0, e)));
        this._shell.style.strokeDasharray = `${f2(lerp(24, 100, e))} ${f2(100 - lerp(24, 100, e))}`;
        this._shell.style.strokeDashoffset = '-100';
        return { x: 0, extend: 1, tent1: 0.98, tent2: 0.98, lookDeg: 0 };
      }
      if (t < 3.65) {
        this._svg.style.color = 'var(--_success)';
        this._ghost.style.opacity = '0';
        this._shell.style.strokeDasharray = '100 100';
        this._shell.style.strokeDashoffset = '0';
        return { x: 0, extend: 1, tent1: 0.58, tent2: 1.68, lookDeg: -6 };
      }
      if (t < 4.25) {
        this._svg.style.color = '';
        this._ghost.style.opacity = '0';
        this._shell.style.strokeDasharray = '100 100';
        this._shell.style.strokeDashoffset = '0';
        return { x: 10.94, extend: 0, tent1: 0, tent2: 0, lookDeg: 0 };
      }
      const p = (t - 4.25) / 0.35;
      const e = p * p * (3 - 2 * p);
      this._svg.style.color = '';
      this._ghost.style.opacity = String(f2(lerp(0, 1, e)));
      const d = lerp(100, 24, e);
      this._shell.style.strokeDasharray = `${f2(d)} ${f2(100 - d)}`;
      this._shell.style.strokeDashoffset = '0';
      return { x: 10.94, extend: 0, tent1: 0, tent2: 0, lookDeg: 0 };
    }

    _targets(now = 0) {
      if (!this.finished) return { x: 10.94, extend: 0, tent1: 0, tent2: 0, lookDeg: 0 };
      if (now && this._doneAt && now - this._doneAt < 230 && !REDUCED_MQ().matches) {
        return { x: 0, extend: 1, tent1: 0.98, tent2: 0.98, lookDeg: 0 };
      }
      return { x: 0, extend: 1, tent1: 0.58, tent2: 1.68, lookDeg: -6 };
    }

    _wake() {
      if (REDUCED_MQ().matches) {
        this._clearLoopStyles();
        Object.assign(this._s, this._targets(0));
        this._render();
        return;
      }
      if (!this._raf) { this._last = performance.now(); this._raf = requestAnimationFrame(this._tick); }
    }

    _tick(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - this._last) / 1000));
      this._last = now;
      const looping = this._shouldLoop();
      const t = looping ? this._cycleState(now) : this._targets(now);
      const s = this._s;
      s.extend = lerp(s.extend, t.extend, 1 - Math.exp(-dt / (t.extend < s.extend ? 0.11 : 0.16)));
      s.tent1 = lerp(s.tent1, t.tent1, 1 - Math.exp(-dt / (t.tent1 < s.tent1 ? 0.08 : 0.14)));
      s.tent2 = lerp(s.tent2, t.tent2, 1 - Math.exp(-dt / (t.tent2 < s.tent2 ? 0.07 : 0.15)));
      s.x = lerp(s.x, t.x, 1 - Math.exp(-dt / 0.16));
      s.lookDeg = lerp(s.lookDeg, t.lookDeg, 1 - Math.exp(-dt / 0.12));
      this._render();
      if (looping) {
        this._raf = requestAnimationFrame(this._tick);
        return;
      }
      const phaseDone = !this.finished || !this._doneAt || now - this._doneAt >= 230;
      if (
        phaseDone &&
        Math.abs(s.extend - t.extend) < 0.005 &&
        Math.abs(s.tent1 - t.tent1) < 0.005 &&
        Math.abs(s.tent2 - t.tent2) < 0.005 &&
        Math.abs(s.x - t.x) < 0.15 &&
        Math.abs(s.lookDeg - t.lookDeg) < 0.1
      ) {
        Object.assign(s, t); this._render(); this._raf = 0; return;
      }
      this._raf = requestAnimationFrame(this._tick);
    }

    _render() {
      this._carrier.style.transform = `translateX(${f2(this._s.x)}%)`;
      this._rig.update(this._s);
    }
  });

  // ═══════════════════════════════════════════════════════════
  // 11. <snail-stalled> — 阻塞重试图标按钮
  //     循环演示「正常黑色加载 → 减速卡住转为纯红闭壳并抖动 → 无缝回到黑色加载」；
  //     点击恢复后亮起祖母绿并展开舒展。
  // ═══════════════════════════════════════════════════════════
  define('snail-stalled', class SnailStalled extends HTMLElement {
    static get observedAttributes() { return ['recovered', 'size', 'bare', 'disabled']; }

    constructor() {
      super();
      const sr = this.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>${BASE_CSS}
:host{
  --_size:var(--snail-size,24px);
  --_box:var(--snail-box,calc(var(--_size) + 16px));
}
.btn{
  display:inline-flex;align-items:center;justify-content:center;
  width:var(--_box);height:var(--_box);padding:0;
  border-radius:calc(var(--_box)*0.25);background:transparent;
  transition:transform 140ms var(--_ease-out);
  -webkit-tap-highlight-color:transparent;
}
@media (hover:hover) and (pointer:fine){
  .btn:hover{transform:scale(1.06)}
}
.btn:active{transform:scale(0.92)}
:host([bare]) .btn{width:auto;height:auto;padding:0;border-radius:6px;background:transparent}
.carrier{display:block;width:calc(var(--_size)*1.3333);height:calc(var(--_size)*0.8333);pointer-events:none;will-change:transform}
.btn .snail{
  width:100%;height:100%;color:inherit;
  transform-origin:39.06% 52.5%;
  will-change:transform;
}
.btn .rig-ghost{stroke:var(--_line-strong);opacity:1}
.btn.is-recovered .snail{color:var(--_success);transition:color 260ms var(--_ease-out)}
.btn.is-recovered .rig-ghost{opacity:0}
</style>
<button class="btn" type="button" aria-label="加载阻塞，点击重试">
  <span class="carrier" aria-hidden="true">${RIG_SVG('snail', 1.7, true)}</span>
</button>`;
      this._btn = sr.querySelector('.btn');
      this._carrier = sr.querySelector('.carrier');
      this._svg = sr.querySelector('svg.snail');
      this._ghost = sr.querySelector('.rig-ghost');
      this._shell = sr.querySelector('.rig-shell');
      this._rig = createSnailRig(this._svg, { tailLen: 5.2 });
      this._s = { x: 10.94, extend: 0, tent1: 0, tent2: 0, lookDeg: 0, swayDeg: 0 };
      this._cycleStart = performance.now();
      this._joyUntil = 0;
      this._raf = 0;
      this._last = 0;
      this._tick = this._tick.bind(this);
      this._btn.addEventListener('click', () => {
        if (this.disabled) return;
        if (this.recovered) this.stall();
        else this.recover();
        this.dispatchEvent(new CustomEvent('change', {
          bubbles: true, composed: true, detail: { stalled: !this.recovered },
        }));
      });
    }

    connectedCallback() {
      syncSizeVar(this);
      syncDisabled(this, this._btn);
      this._cycleStart = performance.now();
      this._syncUI();
      Object.assign(this._s, this._targets(performance.now()));
      this._render();
      if (!this.recovered && !this.disabled && !REDUCED_MQ().matches) this._wake();
      this._unsubVis = onVisibility((vis) => {
        if (!vis) {
          if (this._raf) { cancelAnimationFrame(this._raf); this._raf = 0; }
        } else if (!this.recovered && !this.disabled && !REDUCED_MQ().matches) {
          this._cycleStart = performance.now();
          this._wake();
        }
      });
    }
    disconnectedCallback() {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
      if (this._unsubVis) { this._unsubVis(); this._unsubVis = null; }
    }
    attributeChangedCallback(name) {
      if (name === 'size') { syncSizeVar(this); return; }
      if (name === 'bare') return;
      if (name === 'disabled') {
        syncDisabled(this, this._btn);
        if (this.disabled) {
          if (this._raf) { cancelAnimationFrame(this._raf); this._raf = 0; }
        } else if (!this.recovered && !REDUCED_MQ().matches) {
          this._cycleStart = performance.now();
          this._wake();
        }
        return;
      }
      if (this.recovered) {
        this._joyUntil = performance.now() + 680;
        this._clearLoopStyles();
      } else {
        this._cycleStart = performance.now();
      }
      this._syncUI();
      this._wake();
    }

    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(v) { if (v) this.setAttribute('disabled', ''); else this.removeAttribute('disabled'); }

    get recovered() { return this.hasAttribute('recovered'); }
    set recovered(v) { if (v) this.setAttribute('recovered', ''); else this.removeAttribute('recovered'); }

    stall() { this.recovered = false; }
    recover() { this.recovered = true; }

    _clearLoopStyles() {
      this._svg.style.color = '';
      this._svg.style.transform = '';
      this._ghost.style.opacity = '0';
      this._shell.style.strokeDasharray = '100 100';
      this._shell.style.strokeDashoffset = '0';
    }

    _syncUI() {
      const r = this.recovered;
      this._btn.classList.toggle('is-recovered', r);
      this._btn.setAttribute('aria-label', r ? '已恢复，点击切回阻塞' : '加载阻塞，点击重试');
    }

    _applyCycle(now) {
      if (REDUCED_MQ().matches) {
        this._svg.style.color = 'var(--_danger)';
        this._svg.style.transform = '';
        this._ghost.style.opacity = '0';
        this._shell.style.strokeDasharray = '100 100';
        this._shell.style.strokeDashoffset = '0';
        return;
      }
      const t = ((now - this._cycleStart) / 1000) % 4.4;
      let redPct = 0;
      let dashLen = 26;
      let dashOff = 0;
      let ghostOp = 1;
      let tx = 0;
      let rot = 0;

      if (t < 1.3) {
        // 正常黑色加载（1 圈顺滑绕转）
        redPct = 0;
        dashLen = 26;
        dashOff = -(t / 1.3) * 100;
        ghostOp = 1;
      } else if (t < 1.85) {
        // 减速、锁死并由黑转为纯红闭壳
        const p = (t - 1.3) / 0.55;
        dashOff = -100 - (1 - Math.pow(1 - p, 3)) * 38;
        dashLen = lerp(26, 100, Math.pow(p, 0.7));
        redPct = Math.round(clamp(p * 1.25, 0, 1) * 100);
        ghostOp = 1 - p;
      } else if (t < 3.55) {
        // 纯红闭壳卡死，明显晃两下！
        redPct = 100;
        dashLen = 100;
        dashOff = -138;
        ghostOp = 0;
        if (t >= 1.95 && t <= 2.38) {
          const q = (t - 1.95) / 0.43;
          const wave = Math.sin(q * Math.PI * 4) * (1 - q);
          tx = wave * 3.5;
          rot = wave * 8;
        } else if (t >= 2.68 && t <= 3.12) {
          const q = (t - 2.68) / 0.44;
          const wave = Math.sin(q * Math.PI * 4) * (1 - q);
          tx = wave * 3.5;
          rot = wave * 8;
        }
      } else {
        // 无缝褪回黑色加载态（dashOff 回到 -200 ≡ 0 mod 100）
        const p = (t - 3.55) / 0.85;
        redPct = Math.round((1 - p) * 100);
        dashLen = lerp(100, 26, p);
        dashOff = lerp(-138, -200, p);
        ghostOp = p;
      }

      this._svg.style.color = redPct >= 100
        ? 'var(--_danger)'
        : redPct <= 0
          ? ''
          : `color-mix(in srgb, var(--_danger) ${redPct}%, var(--snail-ink, currentColor))`;
      this._ghost.style.opacity = String(f2(ghostOp));
      if (dashLen >= 99.5) {
        this._shell.style.strokeDasharray = '100 100';
        this._shell.style.strokeDashoffset = '0';
      } else {
        this._shell.style.strokeDasharray = `${f2(dashLen)} ${f2(100 - dashLen + 0.01)}`;
        this._shell.style.strokeDashoffset = String(f2(dashOff));
      }
      this._svg.style.transform = (tx || rot) ? `translateX(${f2(tx)}px) rotate(${f2(rot)}deg)` : '';
    }

    _targets(now) {
      if (this.recovered) {
        const w = now < this._joyUntil && !REDUCED_MQ().matches ? Math.sin(now * 0.022) * 5.5 : 0;
        return { x: 0, extend: 1, tent1: 1.08, tent2: 1.08, lookDeg: -8, swayDeg: w };
      }
      return { x: 10.94, extend: 0, tent1: 0, tent2: 0, lookDeg: 0, swayDeg: 0 };
    }

    _wake() {
      if (REDUCED_MQ().matches) {
        Object.assign(this._s, this._targets(0), { swayDeg: 0 });
        if (this.recovered) this._clearLoopStyles();
        else this._applyCycle(0);
        this._render();
        return;
      }
      if (!this._raf) { this._last = performance.now(); this._raf = requestAnimationFrame(this._tick); }
    }

    _tick(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - this._last) / 1000));
      this._last = now;
      const t = this._targets(now);
      const s = this._s;
      s.extend = lerp(s.extend, t.extend, 1 - Math.exp(-dt / (t.extend < s.extend ? 0.11 : 0.16)));
      s.tent1 = lerp(s.tent1, t.tent1, 1 - Math.exp(-dt / (t.tent1 < s.tent1 ? 0.075 : 0.14)));
      s.tent2 = lerp(s.tent2, t.tent2, 1 - Math.exp(-dt / (t.tent2 < s.tent2 ? 0.065 : 0.12)));
      s.x = lerp(s.x, t.x, 1 - Math.exp(-dt / 0.16));
      s.lookDeg = lerp(s.lookDeg, t.lookDeg, 1 - Math.exp(-dt / 0.12));
      s.swayDeg = lerp(s.swayDeg, t.swayDeg, 1 - Math.exp(-dt / 0.1));
      this._render();

      if (!this.recovered) {
        if (s.extend <= 0.04) this._applyCycle(now);
        this._raf = requestAnimationFrame(this._tick);
        return;
      }

      if (
        now >= this._joyUntil &&
        Math.abs(s.extend - t.extend) < 0.005 &&
        Math.abs(s.tent1 - t.tent1) < 0.005 &&
        Math.abs(s.x - t.x) < 0.15 &&
        Math.abs(s.lookDeg - t.lookDeg) < 0.1 &&
        Math.abs(s.swayDeg) < 0.1
      ) {
        Object.assign(s, t);
        this._render();
        this._raf = 0;
        return;
      }
      this._raf = requestAnimationFrame(this._tick);
    }

    _render() {
      this._carrier.style.transform = `translateX(${f2(this._s.x)}%)`;
      this._rig.update(this._s);
    }
  });

  // ═══════════════════════════════════════════════════════════
  // 12. <snail-bell> — 消息通知图标按钮（双触角顶两颗小圆点）
  //     未读态：两颗实心红点并每 3.4s 轻晃提醒；
  //     已读态：两颗外圈 currentColor 空心圆环（遮罩镂空触角线条），清晰区分于主题切换。
  // ═══════════════════════════════════════════════════════════
  let bellMaskSeq = 0;

  define('snail-bell', class SnailBell extends HTMLElement {
    static get observedAttributes() { return ['unread', 'label', 'size', 'bare', 'disabled']; }

    constructor() {
      super();
      const maskId = `snail-bko-${++bellMaskSeq}`;
      const sr = this.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>${BASE_CSS}
:host{
  --_size:var(--snail-size,24px);
  --_box:var(--snail-box,calc(var(--_size) + 16px));
}
.btn{
  display:inline-flex;align-items:center;justify-content:center;
  width:var(--_box);height:var(--_box);padding:0;
  border-radius:calc(var(--_box)*0.25);background:transparent;
  transition:transform 140ms var(--_ease-out);
  -webkit-tap-highlight-color:transparent;
}
.btn:active{transform:scale(0.92)}
:host([bare]) .btn{width:auto;height:auto;padding:0;border-radius:6px;background:transparent}
.bell-svg{
  display:block;overflow:visible;color:inherit;pointer-events:none;
  width:calc(var(--_size)*1.3333);height:calc(var(--_size)*0.8333);
}
.bell-dot{
  fill:transparent;stroke:currentColor;
  transform-box:fill-box;transform-origin:center;
  transition:fill 200ms var(--_ease-out),stroke 200ms var(--_ease-out),transform 200ms var(--_ease-out);
}
.btn.is-unread .bell-dot{fill:var(--_danger);stroke:var(--_danger)}
@media (hover:hover) and (pointer:fine){
  .btn:hover .bell-dot{transform:scale(1.12)}
}
@media (prefers-reduced-motion:reduce){
  .bell-dot{transition:none}
}
</style>
<button class="btn" type="button" aria-pressed="false" aria-label="消息通知">
  <svg class="snail bell-svg" viewBox="0 0 32 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <defs>
      <mask id="${maskId}" maskUnits="userSpaceOnUse" x="-4" y="-4" width="40" height="28">
        <rect x="-4" y="-4" width="40" height="28" fill="white"/>
        <circle class="bell-ko1" cx="23.7" cy="6.1" r="2.0" fill="black"/>
        <circle class="bell-ko2" cx="30.2" cy="8.0" r="2.0" fill="black"/>
      </mask>
    </defs>
    <path d="M4.3 18H20.5C23.58 18 25.5 15.31 26 13.8" stroke-width="1.7"/>
    <g class="bell-shell-g"><path d="${SHELL_OPEN_D}" stroke-width="1.7"/></g>
    <g mask="url(#${maskId})">
      <path class="bell-t1" d="" stroke-width="1.7"/>
      <path class="bell-t2" d="" stroke-width="1.7"/>
    </g>
    <circle class="bell-dot bell-dot1" cx="23.7" cy="6.1" r="1.95" stroke-width="1.4"/>
    <circle class="bell-dot bell-dot2" cx="30.2" cy="8.0" r="1.95" stroke-width="1.4"/>
  </svg>
</button>`;
      this._btn = sr.querySelector('.btn');
      this._shellG = sr.querySelector('.bell-shell-g');
      this._t1 = sr.querySelector('.bell-t1');
      this._t2 = sr.querySelector('.bell-t2');
      this._dot1 = sr.querySelector('.bell-dot1');
      this._dot2 = sr.querySelector('.bell-dot2');
      this._ko1 = sr.querySelector('.bell-ko1');
      this._ko2 = sr.querySelector('.bell-ko2');
      this._ringStart = 0;
      this._nextPulse = 0;
      this._raf = 0;
      this._tick = this._tick.bind(this);
      this._btn.addEventListener('click', () => {
        if (this.disabled) return;
        this.unread = !this.unread;
        this.dispatchEvent(new CustomEvent('change', {
          bubbles: true, composed: true, detail: { unread: this.unread },
        }));
      });
    }

    connectedCallback() {
      syncSizeVar(this);
      syncDisabled(this, this._btn);
      this._syncUI();
      this._render(0, 0);
      if (this.unread && !this.disabled && !REDUCED_MQ().matches) {
        this._triggerRing(performance.now() + 240);
        this._wake();
      }
      this._unsubVis = onVisibility((vis) => {
        if (!vis) {
          if (this._raf) { cancelAnimationFrame(this._raf); this._raf = 0; }
        } else if (this.unread && !this.disabled && !REDUCED_MQ().matches) {
          this._triggerRing(performance.now() + 240);
          this._wake();
        }
      });
    }
    disconnectedCallback() {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
      if (this._unsubVis) { this._unsubVis(); this._unsubVis = null; }
    }
    attributeChangedCallback(name) {
      if (name === 'size') { syncSizeVar(this); return; }
      if (name === 'bare') return;
      if (name === 'disabled') {
        syncDisabled(this, this._btn);
        if (this.disabled) {
          this._render(0, 0);
          if (this._raf) { cancelAnimationFrame(this._raf); this._raf = 0; }
        } else if (this.unread && !REDUCED_MQ().matches) {
          this._triggerRing(performance.now() + 240);
          this._wake();
        }
        return;
      }
      this._syncUI();
      if (name === 'unread') {
        if (this.unread && !this.disabled && !REDUCED_MQ().matches) {
          this._triggerRing(performance.now());
          this._wake();
        } else {
          this._ringStart = 0;
          this._nextPulse = 0;
          this._render(0, 0);
          if (this._raf) { cancelAnimationFrame(this._raf); this._raf = 0; }
        }
      }
    }

    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(v) { if (v) this.setAttribute('disabled', ''); else this.removeAttribute('disabled'); }

    get unread() { return this.hasAttribute('unread'); }
    set unread(v) { if (v) this.setAttribute('unread', ''); else this.removeAttribute('unread'); }

    _triggerRing(startAt) {
      this._ringStart = startAt;
      this._nextPulse = startAt + 3400;
    }

    _render(swayDeg, rotDeg) {
      const rad1 = (swayDeg * Math.PI) / 180;
      const rad2 = (swayDeg * 1.15 * Math.PI) / 180;

      const b1x = 25.4;
      const b1y = 14.0;
      const [c1dx, c1dy] = rotPt(-0.4, -4.4, rad1);
      const [p1dx, p1dy] = rotPt(-1.7, -7.9, rad1);
      const x1 = f2(b1x + p1dx);
      const y1 = f2(b1y + p1dy);
      this._t1.setAttribute('d', `M${b1x} ${b1y}Q${f2(b1x + c1dx)} ${f2(b1y + c1dy)} ${x1} ${y1}`);
      this._dot1.setAttribute('cx', String(x1));
      this._dot1.setAttribute('cy', String(y1));
      this._ko1.setAttribute('cx', String(x1));
      this._ko1.setAttribute('cy', String(y1));

      const b2x = 26.4;
      const b2y = 14.1;
      const [c2dx, c2dy] = rotPt(1.6, -3.4, rad2);
      const [p2dx, p2dy] = rotPt(3.8, -6.1, rad2);
      const x2 = f2(b2x + p2dx);
      const y2 = f2(b2y + p2dy);
      this._t2.setAttribute('d', `M${b2x} ${b2y}Q${f2(b2x + c2dx)} ${f2(b2y + c2dy)} ${x2} ${y2}`);
      this._dot2.setAttribute('cx', String(x2));
      this._dot2.setAttribute('cy', String(y2));
      this._ko2.setAttribute('cx', String(x2));
      this._ko2.setAttribute('cy', String(y2));

      if (Math.abs(rotDeg) > 0.05) {
        this._shellG.setAttribute('transform', `rotate(${f2(rotDeg)} 12.5 10.5)`);
      } else {
        this._shellG.removeAttribute('transform');
      }
    }

    _syncUI() {
      const u = this.unread;
      this._btn.classList.toggle('is-unread', u);
      this._btn.setAttribute('aria-pressed', String(u));
      const base = this.getAttribute('label') || '消息通知';
      this._btn.setAttribute('aria-label', u ? `${base}（有未读）` : `${base}（已读）`);
    }

    _wake() {
      if (REDUCED_MQ().matches) {
        this._render(0, 0);
        return;
      }
      if (!this._raf) this._raf = requestAnimationFrame(this._tick);
    }

    _tick(now) {
      if (!this.unread || REDUCED_MQ().matches) {
        this._render(0, 0);
        this._raf = 0;
        return;
      }
      if (!this._nextPulse) this._triggerRing(now + 400);
      if (now >= this._nextPulse) this._triggerRing(now);
      const age = now - this._ringStart;
      if (age >= 0 && age < 480) {
        const p = age / 480;
        const env = 1 - p;
        const sway = Math.sin(p * Math.PI * 3.5) * 9 * env;
        const rot = Math.sin(p * Math.PI * 3) * 3.5 * env;
        this._render(sway, rot);
      } else {
        this._render(0, 0);
      }
      this._raf = requestAnimationFrame(this._tick);
    }
  });

  // ═══════════════════════════════════════════════════════════
  // 13. <snail-mute> — 静音图标按钮
  //     纯耳蜗顺时针螺旋 + 2 道轻呼吸声波；点击静音后声波收拢淡出，
  //     螺旋顺滑居中并在透明镂空遮罩下利落划出斜线。
  // ═══════════════════════════════════════════════════════════
  const COCHLEA_D = toD(spiralPts(SHELL_CX, SHELL_CY, 7.2, 2.2, 2.6, SHELL_SHUT_TH, 1));
  let muteMaskSeq = 0;

  define('snail-mute', class SnailMute extends HTMLElement {
    static get observedAttributes() { return ['muted', 'label', 'size', 'bare', 'disabled']; }

    constructor() {
      super();
      const maskId = `snail-mko-${++muteMaskSeq}`;
      const sr = this.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>${BASE_CSS}
:host{
  --_size:var(--snail-size,24px);
  --_box:var(--snail-box,calc(var(--_size) + 16px));
}
.btn{
  display:inline-flex;align-items:center;justify-content:center;
  width:var(--_box);height:var(--_box);padding:0;
  border-radius:calc(var(--_box)*0.25);background:transparent;
  transition:transform 140ms var(--_ease-out);
  -webkit-tap-highlight-color:transparent;
}
.btn:active{transform:scale(0.92)}
:host([bare]) .btn{width:auto;height:auto;padding:0;border-radius:6px;background:transparent}
.mute-svg{
  display:block;overflow:visible;color:inherit;pointer-events:none;
  width:calc(var(--_size)*1.3333);height:calc(var(--_size)*0.8333);
  transition:color 220ms var(--_ease-out);
}
.cochlea-g{
  transform:translateX(0);
  transition:transform 260ms var(--_ease-out);
}
.wave{
  opacity:1;transform:translateX(0);
  transition:opacity 180ms var(--_ease-out),transform 220ms var(--_ease-out);
}
@keyframes snail-wave-breath{
  0%,100%{opacity:0.42}
  50%{opacity:1}
}
.wave1{animation:snail-wave-breath 2.2s ease-in-out infinite}
.wave2{animation:snail-wave-breath 2.2s ease-in-out 0.35s infinite}
.slash,.slash-ko{
  stroke-dasharray:100;stroke-dashoffset:100;opacity:0;
  transition:stroke-dashoffset 240ms var(--_ease-out),opacity 140ms ease;
}
.btn.is-muted .mute-svg{color:var(--_muted)}
.btn.is-muted .cochlea-g{transform:translateX(3.5px)}
.btn.is-muted .wave{animation:none;opacity:0;transform:translateX(-2.5px)}
.btn.is-muted .slash,.btn.is-muted .slash-ko{stroke-dashoffset:0;opacity:1}
@media (hover:hover) and (pointer:fine){
  .btn:hover:not(.is-muted) .wave1{transform:translateX(0.9px)}
  .btn:hover:not(.is-muted) .wave2{transform:translateX(1.8px)}
  .btn.is-muted:hover .mute-svg{color:color-mix(in srgb,currentColor 80%,transparent)}
}
:host([disabled]) .wave1,:host([disabled]) .wave2{animation-play-state:paused}
@media (prefers-reduced-motion:reduce){
  .wave1,.wave2{animation:none}
  .cochlea-g,.wave,.slash,.slash-ko{transition:none}
}
</style>
<button class="btn" type="button" aria-pressed="false" aria-label="静音">
  <svg class="snail mute-svg" viewBox="0 0 32 20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <defs>
      <mask id="${maskId}" maskUnits="userSpaceOnUse" x="-4" y="-4" width="40" height="28">
        <rect x="-4" y="-4" width="40" height="28" fill="white"/>
        <line class="slash-ko" x1="8.8" y1="17.7" x2="23.2" y2="3.3" stroke="black" stroke-width="4.4" stroke-linecap="round" pathLength="100"/>
      </mask>
    </defs>
    <g mask="url(#${maskId})">
      <g class="cochlea-g">
        <path d="${COCHLEA_D}" stroke-width="1.7"/>
      </g>
    </g>
    <path class="wave wave1" d="M22.4 6.5A6.0 6.0 0 0 1 22.4 14.5" stroke-width="1.65"/>
    <path class="wave wave2" d="M25.8 4.2A9.2 9.2 0 0 1 25.8 16.8" stroke-width="1.65"/>
    <line class="slash" x1="8.8" y1="17.7" x2="23.2" y2="3.3" stroke-width="1.75" pathLength="100"/>
  </svg>
</button>`;
      this._btn = sr.querySelector('.btn');
      this._btn.addEventListener('click', () => {
        if (this.disabled) return;
        this.muted = !this.muted;
        this.dispatchEvent(new CustomEvent('change', {
          bubbles: true, composed: true, detail: { muted: this.muted },
        }));
      });
    }

    connectedCallback() { syncSizeVar(this); syncDisabled(this, this._btn); this._syncUI(); }
    attributeChangedCallback(name) {
      if (name === 'size') { syncSizeVar(this); return; }
      if (name === 'bare') return;
      if (name === 'disabled') { syncDisabled(this, this._btn); return; }
      this._syncUI();
    }

    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(v) { if (v) this.setAttribute('disabled', ''); else this.removeAttribute('disabled'); }

    get muted() { return this.hasAttribute('muted'); }
    set muted(v) { if (v) this.setAttribute('muted', ''); else this.removeAttribute('muted'); }

    _syncUI() {
      const m = this.muted;
      this._btn.classList.toggle('is-muted', m);
      this._btn.setAttribute('aria-pressed', String(m));
      const base = this.getAttribute('label') || '声音';
      this._btn.setAttribute('aria-label', m ? `取消静音` : `${base}（点击静音）`);
    }
  });

  // ═══════════════════════════════════════════════════════════
  // 14. <snail-like> — 点赞图标按钮（触角底部即心尖）
  //     无背景框；蜗牛头顶两根触角合并收成一颗爱心，静息态为空心线框，
  //     点击后填满珊瑚红并伴随弹性跃动、微倾与 3 道火花绽放。
  // ═══════════════════════════════════════════════════════════
  define('snail-like', class SnailLike extends HTMLElement {
    static get observedAttributes() { return ['liked', 'label', 'size', 'bare', 'disabled']; }

    constructor() {
      super();
      const sr = this.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>${BASE_CSS}
:host{
  --_size:var(--snail-size,24px);
  --_box:var(--snail-box,calc(var(--_size) + 16px));
  --_like:var(--snail-like,light-dark(#d9485f,#ff7a90));
}
.btn{
  display:inline-flex;align-items:center;justify-content:center;
  width:var(--_box);height:var(--_box);padding:0;
  border-radius:calc(var(--_box)*0.25);background:transparent;
  transition:transform 140ms var(--_ease-out);
  -webkit-tap-highlight-color:transparent;
}
.btn:active{transform:scale(0.92)}
:host([bare]) .btn{width:auto;height:auto;padding:0;border-radius:6px;background:transparent}
.like-svg{
  display:block;overflow:visible;color:inherit;pointer-events:none;
  width:calc(var(--_size)*1.3333);height:calc(var(--_size)*0.8333);
}
.heart-scale{
  transform-origin:0 0;
  transition:transform 200ms var(--_ease-out);
}
@media (hover:hover) and (pointer:fine){
  .btn:hover .heart-scale{transform:scale(1.08)}
}
.heart-path{
  fill:transparent;stroke:currentColor;
  transition:fill 200ms var(--_ease-out),stroke 200ms var(--_ease-out);
}
.btn.is-liked .heart-path{fill:var(--_like);stroke:var(--_like)}
.spark{opacity:0;stroke-dasharray:100;stroke-dashoffset:100}
</style>
<button class="btn" type="button" aria-pressed="false" aria-label="点赞">
  <svg class="snail like-svg" viewBox="0 0 32 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <path class="rig-body" d=""/>
    <g class="rig-shell-g"><path class="rig-shell" d="${SHELL_OPEN_D}" pathLength="100"/></g>
    <g class="rig-tents">
      <path class="rig-tent1" d=""/>
      <path class="rig-tent2" d=""/>
      <circle class="rig-eye1" cx="0" cy="0" r="0" fill="currentColor" stroke="none"/>
      <circle class="rig-eye2" cx="0" cy="0" r="0" fill="currentColor" stroke="none"/>
    </g>
    <g class="heart-anchor" transform="translate(26.0 13.7) rotate(10)">
      <g class="heart-scale">
        <path class="heart-path" d="M0 0C-2.5 -2.2 -4.9 -4.1 -4.6 -6.5C-4.3 -8.6 -1.6 -8.9 0 -6.5C1.6 -8.9 4.3 -8.6 4.6 -6.5C4.9 -4.1 2.5 -2.2 0 0Z" stroke-width="1.7"/>
      </g>
    </g>
    <g class="sparks" stroke="var(--_like)" stroke-width="1.5">
      <path class="spark" d="M23.8 3.2L22.5 0.6" pathLength="100"/>
      <path class="spark" d="M27.6 2.6L28.0 -0.2" pathLength="100"/>
      <path class="spark" d="M31.0 4.8L33.0 3.0" pathLength="100"/>
    </g>
  </svg>
</button>`;
      this._btn = sr.querySelector('.btn');
      this._svg = sr.querySelector('.like-svg');
      this._heartScale = sr.querySelector('.heart-scale');
      this._sparks = Array.from(sr.querySelectorAll('.spark'));
      this._rig = createSnailRig(this._svg, { tailLen: 5.2 });
      this._s = { extend: 1, tent1: 0, tent2: 0, lookDeg: 0, swayDeg: 0, shellRot: 0, shellY: 0 };
      this._animMode = 'idle'; // 'idle' | 'like' | 'unlike'
      this._animStart = -9999;
      this._raf = 0;
      this._last = 0;
      this._tick = this._tick.bind(this);
      this._btn.addEventListener('click', () => {
        if (this.disabled) return;
        this.liked = !this.liked;
        this.dispatchEvent(new CustomEvent('change', {
          bubbles: true, composed: true, detail: { liked: this.liked },
        }));
      });
    }

    connectedCallback() {
      syncSizeVar(this);
      syncDisabled(this, this._btn);
      this._syncUI();
      this._rig.update(this._s);
    }
    disconnectedCallback() { cancelAnimationFrame(this._raf); this._raf = 0; }
    attributeChangedCallback(name) {
      if (name === 'size') { syncSizeVar(this); return; }
      if (name === 'bare') return;
      if (name === 'disabled') { syncDisabled(this, this._btn); return; }
      this._syncUI();
      if (name === 'liked') {
        if (REDUCED_MQ().matches) {
          this._animMode = 'idle';
          this._heartScale.style.transform = '';
          this._clearSparks();
          Object.assign(this._s, { shellRot: 0, shellY: 0 });
          this._rig.update(this._s);
          return;
        }
        this._animStart = performance.now();
        this._animMode = this.liked ? 'like' : 'unlike';
        if (!this.liked) this._clearSparks();
        this._wake();
      }
    }

    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(v) { if (v) this.setAttribute('disabled', ''); else this.removeAttribute('disabled'); }
    get liked() { return this.hasAttribute('liked'); }
    set liked(v) { if (v) this.setAttribute('liked', ''); else this.removeAttribute('liked'); }

    _clearSparks() {
      this._sparks.forEach((p) => { p.style.opacity = '0'; p.style.strokeDashoffset = '100'; });
    }

    _syncUI() {
      const l = this.liked;
      this._btn.classList.toggle('is-liked', l);
      this._btn.setAttribute('aria-pressed', String(l));
      const base = this.getAttribute('label') || '点赞';
      this._btn.setAttribute('aria-label', l ? `取消${base}` : base);
    }

    _wake() {
      if (REDUCED_MQ().matches) {
        this._animMode = 'idle';
        this._heartScale.style.transform = '';
        this._clearSparks();
        Object.assign(this._s, { shellRot: 0, shellY: 0 });
        this._rig.update(this._s);
        return;
      }
      if (!this._raf) { this._last = performance.now(); this._raf = requestAnimationFrame(this._tick); }
    }

    _tick(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - this._last) / 1000));
      this._last = now;
      const age = now - this._animStart;
      let active = false;
      let rotT = 0;
      let syT = 0;

      if (this._animMode === 'like' && age >= 0 && age < 440) {
        active = true;
        const p = age / 440;
        let sc;
        if (p < 0.22) sc = lerp(1, 0.84, p / 0.22);
        else if (p < 0.6) sc = lerp(0.84, 1.24, 1 - Math.pow(1 - (p - 0.22) / 0.38, 2));
        else sc = lerp(1.24, 1.0, (p - 0.6) / 0.4);
        this._heartScale.style.transform = `scale(${f2(sc)})`;

        const hop = Math.sin(p * Math.PI);
        rotT = hop * 7;
        syT = -hop * 1.1;

        const op = p < 0.25 ? p / 0.25 : 1 - (p - 0.25) / 0.75;
        const off = p < 0.45 ? lerp(100, 0, p / 0.45) : lerp(0, -100, (p - 0.45) / 0.55);
        this._sparks.forEach((el) => {
          el.style.opacity = String(f2(clamp(op, 0, 1)));
          el.style.strokeDashoffset = String(f2(off));
        });
      } else if (this._animMode === 'unlike' && age >= 0 && age < 220) {
        active = true;
        const p = age / 220;
        const sc = p < 0.5 ? lerp(1, 0.92, p / 0.5) : lerp(0.92, 1.0, (p - 0.5) / 0.5);
        this._heartScale.style.transform = `scale(${f2(sc)})`;
      } else {
        this._animMode = 'idle';
        this._heartScale.style.transform = '';
        this._clearSparks();
      }

      const k = 1 - Math.exp(-dt / 0.06);
      this._s.shellRot = lerp(this._s.shellRot, rotT, k);
      this._s.shellY = lerp(this._s.shellY, syT, k);
      this._rig.update(this._s);

      if (!active && Math.abs(this._s.shellRot) < 0.1 && Math.abs(this._s.shellY) < 0.05) {
        Object.assign(this._s, { shellRot: 0, shellY: 0 });
        this._heartScale.style.transform = '';
        this._clearSparks();
        this._rig.update(this._s);
        this._raf = 0;
        return;
      }
      this._raf = requestAnimationFrame(this._tick);
    }
  });

  // ═══════════════════════════════════════════════════════════
  // 15. <snail-top> — 返回顶部图标按钮（颈部一体化延展成向上箭头）
  //     无底框；身体曲线顺滑上扬化作垂直箭头杆与箭头尖端，
  //     悬停箭头轻抬、壳体微仰；点击垂直发射回位（仅设 auto-scroll 时滚动页面）。
  // ═══════════════════════════════════════════════════════════
  define('snail-top', class SnailTop extends HTMLElement {
    static get observedAttributes() { return ['label', 'size', 'bare', 'auto-scroll', 'disabled']; }

    constructor() {
      super();
      const sr = this.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>${BASE_CSS}
:host{
  --_size:var(--snail-size,24px);
  --_box:var(--snail-box,calc(var(--_size) + 16px));
}
.btn{
  display:inline-flex;align-items:center;justify-content:center;
  width:var(--_box);height:var(--_box);padding:0;overflow:hidden;
  border-radius:calc(var(--_box)*0.25);background:transparent;
  transition:transform 140ms var(--_ease-out);
  -webkit-tap-highlight-color:transparent;
}
.btn:active{transform:scale(0.92)}
:host([bare]) .btn{width:auto;height:auto;padding:0;border-radius:6px;background:transparent;overflow:visible}
.top-svg{
  display:block;overflow:visible;color:inherit;pointer-events:none;
  width:calc(var(--_size)*1.3333);height:calc(var(--_size)*0.8333);
}
.top-shell-g{
  transform-origin:12.5px 10.5px;
  transition:transform 220ms var(--_ease-out);
}
.top-head{
  transform:translateY(0);
  transition:transform 220ms var(--_ease-out);
}
@media (hover:hover) and (pointer:fine){
  .btn:hover .top-head{transform:translateY(-1.5px)}
  .btn:hover .top-shell-g{transform:rotate(-6deg)}
}
@media (prefers-reduced-motion:reduce){
  .top-shell-g,.top-head{transition:none}
}
.launch-g{will-change:transform,opacity}
</style>
<button class="btn" type="button" aria-label="返回顶部">
  <svg class="snail top-svg" viewBox="0 0 32 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <g class="launch-g">
      <g class="top-shell-g"><path class="top-shell" d="${SHELL_OPEN_D}" stroke-width="1.7"/></g>
      <path class="top-stem" d="M4.3 18H20.2C23.6 18 26.0 15.6 26.0 12.2V4.8" stroke-width="1.7"/>
      <path class="top-head" d="M23.0 7.6L26.0 4.4L29.0 7.6" stroke-width="1.7"/>
    </g>
  </svg>
</button>`;
      this._btn = sr.querySelector('.btn');
      this._launch = sr.querySelector('.launch-g');
      this._launchStart = -9999;
      this._raf = 0;
      this._tick = this._tick.bind(this);
      this._btn.addEventListener('click', () => {
        if (this.disabled) return;
        this.dispatchEvent(new CustomEvent('top', { bubbles: true, composed: true }));
        if (this.hasAttribute('auto-scroll')) {
          window.scrollTo({ top: 0, behavior: REDUCED_MQ().matches ? 'auto' : 'smooth' });
        }
        if (!REDUCED_MQ().matches) {
          this._launchStart = performance.now();
          if (!this._raf) this._raf = requestAnimationFrame(this._tick);
        }
      });
    }

    connectedCallback() {
      syncSizeVar(this);
      syncDisabled(this, this._btn);
      this._syncLabel();
    }
    disconnectedCallback() { cancelAnimationFrame(this._raf); this._raf = 0; }
    attributeChangedCallback(name) {
      if (name === 'size') { syncSizeVar(this); return; }
      if (name === 'disabled') { syncDisabled(this, this._btn); return; }
      if (name === 'label') this._syncLabel();
    }

    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(v) { if (v) this.setAttribute('disabled', ''); else this.removeAttribute('disabled'); }

    _syncLabel() {
      this._btn.setAttribute('aria-label', this.getAttribute('label') || '返回顶部');
    }

    _tick(now) {
      const age = now - this._launchStart;
      if (age >= 0 && age < 540) {
        if (age < 240) {
          const p = age / 240;
          const e = p * p;
          this._launch.style.transform = `translateY(${f2(-24 * e)}px)`;
          this._launch.style.opacity = String(f2(1 - e));
        } else {
          const p = (age - 240) / 300;
          const e = 1 - Math.pow(1 - p, 3);
          this._launch.style.transform = `translateY(${f2(18 * (1 - e))}px)`;
          this._launch.style.opacity = String(f2(e));
        }
        this._raf = requestAnimationFrame(this._tick);
        return;
      }
      this._launch.style.transform = '';
      this._launch.style.opacity = '1';
      this._raf = 0;
    }
  });

  // 通用纯图标样式片段（严格遵循 v0.24 零底框 32×20 契约）
  const ICON_HOST_CSS = `${BASE_CSS}
:host{
  --_size:var(--snail-size,24px);
  --_box:var(--snail-box,calc(var(--_size) + 16px));
}
.btn{
  display:inline-flex;align-items:center;justify-content:center;
  width:var(--_box);height:var(--_box);padding:0;
  border-radius:calc(var(--_box)*0.25);background:transparent;
  transition:transform 140ms var(--_ease-out);
  -webkit-tap-highlight-color:transparent;
}
.btn:active{transform:scale(0.92)}
:host([bare]) .btn{width:auto;height:auto;padding:0;border-radius:6px;background:transparent;overflow:visible}
.icon-svg{
  display:block;overflow:visible;color:inherit;pointer-events:none;
  width:calc(var(--_size)*1.3333);height:calc(var(--_size)*0.8333);
}`;

  // ═══════════════════════════════════════════════════════════
  // 16. <snail-search> — 搜索图标按钮（顺时针螺旋放大镜）
  // ═══════════════════════════════════════════════════════════
  const SEARCH_SPIRAL_D = toD(spiralPts(13.2, 9.0, 6.0, 1.95, 2.55, 0.78, 1));

  define('snail-search', class SnailSearch extends HTMLElement {
    static get observedAttributes() { return ['label', 'size', 'bare', 'disabled']; }

    constructor() {
      super();
      const sr = this.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>${ICON_HOST_CSS}
.search-g{transform-origin:13.2px 9.0px;transition:transform 220ms var(--_ease-out)}
@media (hover:hover) and (pointer:fine){
  .btn:hover .search-g{transform:scale(1.07)}
}
@media (prefers-reduced-motion:reduce){.search-g{transition:none}}
</style>
<button class="btn" type="button" aria-label="搜索">
  <svg class="snail icon-svg" viewBox="0 0 32 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <g class="search-g">
      <g class="search-anim">
        <path d="${SEARCH_SPIRAL_D}" stroke-width="1.7"/>
        <path d="M17.46 13.22L22.6 18.0" stroke-width="1.7"/>
      </g>
    </g>
  </svg>
</button>`;
      this._btn = sr.querySelector('.btn');
      this._anim = sr.querySelector('.search-anim');
      this._start = -9999;
      this._raf = 0;
      this._tick = this._tick.bind(this);
      this._btn.addEventListener('click', () => {
        if (this.disabled) return;
        this.dispatchEvent(new CustomEvent('search', { bubbles: true, composed: true }));
        if (!REDUCED_MQ().matches) {
          this._start = performance.now();
          if (!this._raf) this._raf = requestAnimationFrame(this._tick);
        }
      });
    }

    connectedCallback() { syncSizeVar(this); syncDisabled(this, this._btn); this._syncLabel(); }
    disconnectedCallback() { cancelAnimationFrame(this._raf); this._raf = 0; }
    attributeChangedCallback(name) {
      if (name === 'size') { syncSizeVar(this); return; }
      if (name === 'disabled') { syncDisabled(this, this._btn); return; }
      if (name === 'label') this._syncLabel();
    }
    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(v) { if (v) this.setAttribute('disabled', ''); else this.removeAttribute('disabled'); }
    _syncLabel() { this._btn.setAttribute('aria-label', this.getAttribute('label') || '搜索'); }
    _tick(now) {
      const age = now - this._start;
      if (age >= 0 && age < 420) {
        const p = age / 420;
        const rot = p < 0.45 ? lerp(0, 14, p / 0.45) : p < 0.78 ? lerp(14, -6, (p - 0.45) / 0.33) : lerp(-6, 0, (p - 0.78) / 0.22);
        const sc = 1 + Math.sin(p * Math.PI) * 0.1;
        this._anim.setAttribute('transform', `translate(13.2 9.0) rotate(${f2(rot)}) scale(${f2(sc)}) translate(-13.2 -9.0)`);
        this._raf = requestAnimationFrame(this._tick);
        return;
      }
      this._anim.removeAttribute('transform');
      this._raf = 0;
    }
  });

  // ═══════════════════════════════════════════════════════════
  // 17. <snail-share> — 分享图标按钮（螺旋枢纽引出双节点）
  // ═══════════════════════════════════════════════════════════
  const SHARE_SPIRAL_D = toD(spiralPts(10.4, 10.2, 5.2, 1.75, 2.45, 0.35, 1));
  let shareMaskSeq = 0;

  define('snail-share', class SnailShare extends HTMLElement {
    static get observedAttributes() { return ['label', 'size', 'bare', 'disabled']; }

    constructor() {
      super();
      const maskId = `snail-sko-${++shareMaskSeq}`;
      const sr = this.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>${ICON_HOST_CSS}
.share-hub{transform-origin:10.4px 10.2px;transition:transform 220ms var(--_ease-out)}
.share-node{
  fill:transparent;stroke:currentColor;
  transform-box:fill-box;transform-origin:center;
  transition:transform 200ms var(--_ease-out),fill 200ms var(--_ease-out),stroke 200ms var(--_ease-out);
}
@media (hover:hover) and (pointer:fine){
  .btn:hover .share-node{transform:scale(1.14)}
}
.btn.is-sent .share-node{fill:var(--_success);stroke:var(--_success);transform:scale(1.18)}
.btn.is-sent .share-hub{transform:scale(1.08)}
@media (prefers-reduced-motion:reduce){.share-hub,.share-node{transition:none}}
</style>
<button class="btn" type="button" aria-label="分享">
  <svg class="snail icon-svg" viewBox="0 0 32 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <defs>
      <mask id="${maskId}" maskUnits="userSpaceOnUse" x="-6" y="-6" width="44" height="32">
        <rect x="-6" y="-6" width="44" height="32" fill="white"/>
        <circle cx="24.6" cy="3.8" r="2.45" fill="black"/>
        <circle cx="24.6" cy="16.6" r="2.45" fill="black"/>
      </mask>
    </defs>
    <g mask="url(#${maskId})">
      <path d="M15.1 8.4L23.4 4.4M15.1 12.0L23.4 16.0" stroke-width="1.65"/>
    </g>
    <g class="share-hub"><path d="${SHARE_SPIRAL_D}" stroke-width="1.7"/></g>
    <circle class="share-node" cx="24.6" cy="3.8" r="2.35" stroke-width="1.65"/>
    <circle class="share-node" cx="24.6" cy="16.6" r="2.35" stroke-width="1.65"/>
  </svg>
</button>`;
      this._btn = sr.querySelector('.btn');
      this._timer = 0;
      this._btn.addEventListener('click', () => {
        if (this.disabled) return;
        this.dispatchEvent(new CustomEvent('share', { bubbles: true, composed: true }));
        this._btn.classList.add('is-sent');
        clearTimeout(this._timer);
        this._timer = setTimeout(() => this._btn.classList.remove('is-sent'), 540);
      });
    }

    connectedCallback() { syncSizeVar(this); syncDisabled(this, this._btn); this._syncLabel(); }
    disconnectedCallback() { clearTimeout(this._timer); }
    attributeChangedCallback(name) {
      if (name === 'size') { syncSizeVar(this); return; }
      if (name === 'disabled') { syncDisabled(this, this._btn); return; }
      if (name === 'label') this._syncLabel();
    }
    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(v) { if (v) this.setAttribute('disabled', ''); else this.removeAttribute('disabled'); }
    _syncLabel() { this._btn.setAttribute('aria-label', this.getAttribute('label') || '分享'); }
  });

  // ═══════════════════════════════════════════════════════════
  // 18. <snail-play> — 播放暂停图标按钮（开放顺时针旋环）
  // ═══════════════════════════════════════════════════════════
  const PLAY_RING_D = toD(spiralPts(16.0, 10.0, 7.2, 0.92, 2.4, 2.15, 1));

  define('snail-play', class SnailPlay extends HTMLElement {
    static get observedAttributes() { return ['playing', 'label', 'size', 'bare', 'disabled']; }

    constructor() {
      super();
      const sr = this.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>${ICON_HOST_CSS}
.play-g{transform-origin:16px 10px;transition:transform 200ms var(--_ease-out)}
@media (hover:hover) and (pointer:fine){
  .btn:hover .play-g{transform:scale(1.07)}
}
@keyframes snail-play-spin{to{transform:rotate(360deg)}}
.play-ring{transform-origin:16px 10px}
.btn.is-playing .play-ring{animation:snail-play-spin 4.2s linear infinite}
:host([disabled]) .play-ring{animation-play-state:paused}
.play-tri,.pause-bars{
  transform-origin:16px 10px;
  transition:opacity 180ms var(--_ease-out),transform 200ms var(--_ease-out);
}
.pause-bars{opacity:0;transform:scale(0.6)}
.btn.is-playing .play-tri{opacity:0;transform:scale(0.6)}
.btn.is-playing .pause-bars{opacity:1;transform:scale(1)}
@media (prefers-reduced-motion:reduce){
  .btn.is-playing .play-ring{animation:none}
  .play-g,.play-tri,.pause-bars{transition:none}
}
</style>
<button class="btn" type="button" aria-pressed="false" aria-label="播放">
  <svg class="snail icon-svg" viewBox="0 0 32 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <g class="play-g">
      <g class="play-ring"><path d="${PLAY_RING_D}" stroke-width="1.7"/></g>
      <path class="play-tri" d="M14.2 6.8L20.0 10.0L14.2 13.2Z" stroke-width="1.65" fill="currentColor"/>
      <g class="pause-bars"><path d="M13.8 6.8V13.2M18.2 6.8V13.2" stroke-width="1.8"/></g>
    </g>
  </svg>
</button>`;
      this._btn = sr.querySelector('.btn');
      this._btn.addEventListener('click', () => {
        if (this.disabled) return;
        this.playing = !this.playing;
        this.dispatchEvent(new CustomEvent('change', {
          bubbles: true, composed: true, detail: { playing: this.playing },
        }));
      });
    }

    connectedCallback() { syncSizeVar(this); syncDisabled(this, this._btn); this._syncUI(); }
    attributeChangedCallback(name) {
      if (name === 'size') { syncSizeVar(this); return; }
      if (name === 'disabled') { syncDisabled(this, this._btn); return; }
      this._syncUI();
    }
    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(v) { if (v) this.setAttribute('disabled', ''); else this.removeAttribute('disabled'); }
    get playing() { return this.hasAttribute('playing'); }
    set playing(v) { if (v) this.setAttribute('playing', ''); else this.removeAttribute('playing'); }
    _syncUI() {
      const p = this.playing;
      this._btn.classList.toggle('is-playing', p);
      this._btn.setAttribute('aria-pressed', String(p));
      const base = this.getAttribute('label') || '播放';
      this._btn.setAttribute('aria-label', p ? '暂停' : base);
    }
  });

  // ═══════════════════════════════════════════════════════════
  // 19. <snail-power> — 电源开关图标按钮（开放顺时针旋环 + 12 点钟竖杠）
  // ═══════════════════════════════════════════════════════════
  const POWER_RING_D = toD(spiralPts(16.0, 10.8, 7.0, 0.80, 2.2, 5.34, 1));

  define('snail-power', class SnailPower extends HTMLElement {
    static get observedAttributes() { return ['on', 'label', 'size', 'bare', 'disabled']; }

    constructor() {
      super();
      const sr = this.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>${ICON_HOST_CSS}
.power-svg{transition:color 220ms var(--_ease-out)}
.power-g{transform-origin:16px 10.8px}
.power-stem{transform:translateY(0);transition:transform 200ms var(--_ease-out)}
.btn.is-on .power-svg{color:var(--_success)}
@media (hover:hover) and (pointer:fine){
  .btn:hover .power-stem{transform:translateY(-1.0px)}
}
@media (prefers-reduced-motion:reduce){.power-svg,.power-stem{transition:none}}
</style>
<button class="btn" type="button" aria-pressed="false" aria-label="电源">
  <svg class="snail icon-svg power-svg" viewBox="0 0 32 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <g class="power-g">
      <path d="${POWER_RING_D}" stroke-width="1.7"/>
      <path class="power-stem" d="M16.0 2.0V10.4" stroke-width="1.75"/>
    </g>
  </svg>
</button>`;
      this._btn = sr.querySelector('.btn');
      this._g = sr.querySelector('.power-g');
      this._start = -9999;
      this._raf = 0;
      this._tick = this._tick.bind(this);
      this._btn.addEventListener('click', () => {
        if (this.disabled) return;
        this.on = !this.on;
        this.dispatchEvent(new CustomEvent('change', {
          bubbles: true, composed: true, detail: { on: this.on },
        }));
      });
    }

    connectedCallback() { syncSizeVar(this); syncDisabled(this, this._btn); this._syncUI(); }
    disconnectedCallback() { cancelAnimationFrame(this._raf); this._raf = 0; }
    attributeChangedCallback(name) {
      if (name === 'size') { syncSizeVar(this); return; }
      if (name === 'disabled') { syncDisabled(this, this._btn); return; }
      this._syncUI();
      if (name === 'on' && !REDUCED_MQ().matches) {
        this._start = performance.now();
        if (!this._raf) this._raf = requestAnimationFrame(this._tick);
      }
    }
    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(v) { if (v) this.setAttribute('disabled', ''); else this.removeAttribute('disabled'); }
    get on() { return this.hasAttribute('on'); }
    set on(v) { if (v) this.setAttribute('on', ''); else this.removeAttribute('on'); }
    _syncUI() {
      const o = this.on;
      this._btn.classList.toggle('is-on', o);
      this._btn.setAttribute('aria-pressed', String(o));
      const base = this.getAttribute('label') || '电源';
      this._btn.setAttribute('aria-label', o ? `${base}（已开启）` : base);
    }
    _tick(now) {
      const age = now - this._start;
      if (age >= 0 && age < 220) {
        const p = age / 220;
        const sc = p < 0.45 ? lerp(1, 0.90, p / 0.45) : lerp(0.90, 1.0, (p - 0.45) / 0.55);
        this._g.setAttribute('transform', `translate(16 10.8) scale(${f2(sc)}) translate(-16 -10.8)`);
        this._raf = requestAnimationFrame(this._tick);
        return;
      }
      this._g.removeAttribute('transform');
      this._raf = 0;
    }
  });

  // ═══════════════════════════════════════════════════════════
  // 20. <snail-history> — 历史记录图标按钮（螺旋回溯表盘）
  // ═══════════════════════════════════════════════════════════
  const HIST_RING_D = toD(spiralPts(16.0, 10.2, 7.0, 0.84, 2.2, 3.65, 1));

  define('snail-history', class SnailHistory extends HTMLElement {
    static get observedAttributes() { return ['label', 'size', 'bare', 'disabled']; }

    constructor() {
      super();
      const sr = this.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>${ICON_HOST_CSS}
.hist-ring{transform-origin:16px 10.2px;transition:transform 240ms var(--_ease-out)}
@media (hover:hover) and (pointer:fine){
  .btn:hover .hist-ring{transform:rotate(-20deg)}
}
@media (prefers-reduced-motion:reduce){.hist-ring{transition:none}}
</style>
<button class="btn" type="button" aria-label="历史记录">
  <svg class="snail icon-svg" viewBox="0 0 32 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <g class="hist-ring">
      <g class="hist-anim">
        <path d="${HIST_RING_D}" stroke-width="1.7"/>
        <path d="M9.6 3.8V7.1H12.9" stroke-width="1.65"/>
      </g>
    </g>
    <path d="M16.0 6.8V10.4L18.6 12.0" stroke-width="1.65"/>
  </svg>
</button>`;
      this._btn = sr.querySelector('.btn');
      this._anim = sr.querySelector('.hist-anim');
      this._start = -9999;
      this._raf = 0;
      this._tick = this._tick.bind(this);
      this._btn.addEventListener('click', () => {
        if (this.disabled) return;
        this.dispatchEvent(new CustomEvent('history', { bubbles: true, composed: true }));
        if (!REDUCED_MQ().matches) {
          this._start = performance.now();
          if (!this._raf) this._raf = requestAnimationFrame(this._tick);
        }
      });
    }

    connectedCallback() { syncSizeVar(this); syncDisabled(this, this._btn); this._syncLabel(); }
    disconnectedCallback() { cancelAnimationFrame(this._raf); this._raf = 0; }
    attributeChangedCallback(name) {
      if (name === 'size') { syncSizeVar(this); return; }
      if (name === 'disabled') { syncDisabled(this, this._btn); return; }
      if (name === 'label') this._syncLabel();
    }
    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(v) { if (v) this.setAttribute('disabled', ''); else this.removeAttribute('disabled'); }
    _syncLabel() { this._btn.setAttribute('aria-label', this.getAttribute('label') || '历史记录'); }
    _tick(now) {
      const age = now - this._start;
      if (age >= 0 && age < 520) {
        const p = age / 520;
        const e = 1 - Math.pow(1 - p, 3);
        this._anim.setAttribute('transform', `rotate(${f2(-360 * e)} 16 10.2)`);
        this._raf = requestAnimationFrame(this._tick);
        return;
      }
      this._anim.removeAttribute('transform');
      this._raf = 0;
    }
  });

  // ═══════════════════════════════════════════════════════════
  // 21. <snail-user> — 账户图标按钮（螺旋头像 + 弧形双肩）
  // ═══════════════════════════════════════════════════════════
  const USER_HEAD_D = toD(spiralPts(16.0, 6.8, 4.4, 1.65, 2.25, 1.58, 1));

  define('snail-user', class SnailUser extends HTMLElement {
    static get observedAttributes() { return ['label', 'size', 'bare', 'disabled']; }

    constructor() {
      super();
      const sr = this.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>${ICON_HOST_CSS}
.user-head{transform:translateY(0);transition:transform 220ms var(--_ease-out)}
@media (hover:hover) and (pointer:fine){
  .btn:hover .user-head{transform:translateY(-0.9px)}
}
@media (prefers-reduced-motion:reduce){.user-head{transition:none}}
</style>
<button class="btn" type="button" aria-label="账户">
  <svg class="snail icon-svg" viewBox="0 0 32 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <g class="user-head">
      <g class="user-anim"><path d="${USER_HEAD_D}" stroke-width="1.65"/></g>
    </g>
    <path d="M8.6 18.0C8.6 14.4 11.8 12.8 16.0 12.8C20.2 12.8 23.4 14.4 23.4 18.0" stroke-width="1.7"/>
  </svg>
</button>`;
      this._btn = sr.querySelector('.btn');
      this._anim = sr.querySelector('.user-anim');
      this._start = -9999;
      this._raf = 0;
      this._tick = this._tick.bind(this);
      this._btn.addEventListener('click', () => {
        if (this.disabled) return;
        this.dispatchEvent(new CustomEvent('user', { bubbles: true, composed: true }));
        if (!REDUCED_MQ().matches) {
          this._start = performance.now();
          if (!this._raf) this._raf = requestAnimationFrame(this._tick);
        }
      });
    }

    connectedCallback() { syncSizeVar(this); syncDisabled(this, this._btn); this._syncLabel(); }
    disconnectedCallback() { cancelAnimationFrame(this._raf); this._raf = 0; }
    attributeChangedCallback(name) {
      if (name === 'size') { syncSizeVar(this); return; }
      if (name === 'disabled') { syncDisabled(this, this._btn); return; }
      if (name === 'label') this._syncLabel();
    }
    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(v) { if (v) this.setAttribute('disabled', ''); else this.removeAttribute('disabled'); }
    _syncLabel() { this._btn.setAttribute('aria-label', this.getAttribute('label') || '账户'); }
    _tick(now) {
      const age = now - this._start;
      if (age >= 0 && age < 360) {
        const p = age / 360;
        const dy = p < 0.35 ? lerp(0, -1.6, p / 0.35) : p < 0.72 ? lerp(-1.6, 0.5, (p - 0.35) / 0.37) : lerp(0.5, 0, (p - 0.72) / 0.28);
        this._anim.setAttribute('transform', `translate(0 ${f2(dy)})`);
        this._raf = requestAnimationFrame(this._tick);
        return;
      }
      this._anim.removeAttribute('transform');
      this._raf = 0;
    }
  });

  // ═══════════════════════════════════════════════════════════
  // 22. <snail-location> — 定位图标按钮（对称水滴针身 + 单笔切线内旋）
  // ═══════════════════════════════════════════════════════════
  const PIN_SP_PTS = peelSpiralPts(16.0, 7.6, 6.0, 0.75, 1.18, 4 * Math.PI / 180, 1.50);
  const PIN_JOIN = PIN_SP_PTS[Math.round((28 / (360 * 1.18)) * (PIN_SP_PTS.length - 1))];
  const PIN_D = `M${PIN_JOIN[0].toFixed(2)} ${PIN_JOIN[1].toFixed(2)}C19.9 12.8 17.7 15.9 16.0 18.0C14.3 15.9 11.9 12.8 10.70 10.42A6.0 6.0 0 1 1 ${PIN_SP_PTS[0][0].toFixed(2)} ${PIN_SP_PTS[0][1].toFixed(2)}` +
    PIN_SP_PTS.slice(1).map((p) => `L${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join('');

  define('snail-location', class SnailLocation extends HTMLElement {
    static get observedAttributes() { return ['label', 'size', 'bare', 'disabled']; }

    constructor() {
      super();
      const sr = this.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>${ICON_HOST_CSS}
.pin-svg{transition:color 220ms var(--_ease-out)}
.pin-g{transform:translateY(0);transition:transform 200ms var(--_ease-out)}
@media (hover:hover) and (pointer:fine){
  .btn:hover .pin-g{transform:translateY(-1.5px)}
}
.btn.is-located .pin-svg{color:var(--_success)}
@media (prefers-reduced-motion:reduce){.pin-svg,.pin-g{transition:none}}
</style>
<button class="btn" type="button" aria-label="定位">
  <svg class="snail icon-svg pin-svg" viewBox="0 0 32 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <g class="pin-g">
      <g class="pin-anim">
        <path d="${PIN_D}" stroke-width="1.7"/>
      </g>
    </g>
  </svg>
</button>`;
      this._btn = sr.querySelector('.btn');
      this._anim = sr.querySelector('.pin-anim');
      this._timer = 0;
      this._start = -9999;
      this._raf = 0;
      this._tick = this._tick.bind(this);
      this._btn.addEventListener('click', () => {
        if (this.disabled) return;
        this.dispatchEvent(new CustomEvent('locate', { bubbles: true, composed: true }));
        this._btn.classList.add('is-located');
        clearTimeout(this._timer);
        this._timer = setTimeout(() => this._btn.classList.remove('is-located'), 600);
        if (!REDUCED_MQ().matches) {
          this._start = performance.now();
          if (!this._raf) this._raf = requestAnimationFrame(this._tick);
        }
      });
    }

    connectedCallback() { syncSizeVar(this); syncDisabled(this, this._btn); this._syncLabel(); }
    disconnectedCallback() { clearTimeout(this._timer); cancelAnimationFrame(this._raf); this._raf = 0; }
    attributeChangedCallback(name) {
      if (name === 'size') { syncSizeVar(this); return; }
      if (name === 'disabled') { syncDisabled(this, this._btn); return; }
      if (name === 'label') this._syncLabel();
    }
    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(v) { if (v) this.setAttribute('disabled', ''); else this.removeAttribute('disabled'); }
    _syncLabel() { this._btn.setAttribute('aria-label', this.getAttribute('label') || '定位'); }
    _tick(now) {
      const age = now - this._start;
      if (age >= 0 && age < 420) {
        const p = age / 420;
        const dy = p < 0.30 ? lerp(0, -2.6, p / 0.30) : p < 0.68 ? lerp(-2.6, 0.8, (p - 0.30) / 0.38) : lerp(0.8, 0, (p - 0.68) / 0.32);
        this._anim.setAttribute('transform', `translate(0 ${f2(dy)})`);
        this._raf = requestAnimationFrame(this._tick);
        return;
      }
      this._anim.removeAttribute('transform');
      this._raf = 0;
    }
  });

  // ═══════════════════════════════════════════════════════════
  // 23. <snail-undo> — 撤销图标按钮（螺旋外圈向左甩出 ↩ 箭头）
  // ═══════════════════════════════════════════════════════════
  const UNDO_SPIRAL_D = toD(spiralPts(17.6, 11.2, 6.4, 2.0, 2.55, 4.712, 1));

  define('snail-undo', class SnailUndo extends HTMLElement {
    static get observedAttributes() { return ['label', 'size', 'bare', 'disabled']; }

    constructor() {
      super();
      const sr = this.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>${ICON_HOST_CSS}
.undo-g{transform:translateX(0);transition:transform 200ms var(--_ease-out)}
@media (hover:hover) and (pointer:fine){
  .btn:hover .undo-g{transform:translateX(-1.2px)}
}
@media (prefers-reduced-motion:reduce){.undo-g{transition:none}}
</style>
<button class="btn" type="button" aria-label="撤销">
  <svg class="snail icon-svg" viewBox="0 0 32 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <g class="undo-g">
      <g class="undo-anim">
        <path d="${UNDO_SPIRAL_D}" stroke-width="1.7"/>
        <path d="M17.6 4.8H8.4M11.6 1.8L8.0 4.8L11.6 7.8" stroke-width="1.7"/>
      </g>
    </g>
  </svg>
</button>`;
      this._btn = sr.querySelector('.btn');
      this._anim = sr.querySelector('.undo-anim');
      this._start = -9999;
      this._raf = 0;
      this._tick = this._tick.bind(this);
      this._btn.addEventListener('click', () => {
        if (this.disabled) return;
        this.dispatchEvent(new CustomEvent('undo', { bubbles: true, composed: true }));
        if (!REDUCED_MQ().matches) {
          this._start = performance.now();
          if (!this._raf) this._raf = requestAnimationFrame(this._tick);
        }
      });
    }

    connectedCallback() { syncSizeVar(this); syncDisabled(this, this._btn); this._syncLabel(); }
    disconnectedCallback() { cancelAnimationFrame(this._raf); this._raf = 0; }
    attributeChangedCallback(name) {
      if (name === 'size') { syncSizeVar(this); return; }
      if (name === 'disabled') { syncDisabled(this, this._btn); return; }
      if (name === 'label') this._syncLabel();
    }
    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(v) { if (v) this.setAttribute('disabled', ''); else this.removeAttribute('disabled'); }
    _syncLabel() { this._btn.setAttribute('aria-label', this.getAttribute('label') || '撤销'); }
    _tick(now) {
      const age = now - this._start;
      if (age >= 0 && age < 420) {
        const p = age / 420;
        const rot = p < 0.42 ? lerp(0, -26, p / 0.42) : p < 0.76 ? lerp(-26, 4, (p - 0.42) / 0.34) : lerp(4, 0, (p - 0.76) / 0.24);
        this._anim.setAttribute('transform', `rotate(${f2(rot)} 17.6 11.2)`);
        this._raf = requestAnimationFrame(this._tick);
        return;
      }
      this._anim.removeAttribute('transform');
      this._raf = 0;
    }
  });

  // ═══════════════════════════════════════════════════════════
  // 24. <snail-external> — 外部链接图标按钮（颈部 45° 延展成 ↗）
  // ═══════════════════════════════════════════════════════════
  define('snail-external', class SnailExternal extends HTMLElement {
    static get observedAttributes() { return ['label', 'size', 'bare', 'disabled', 'href', 'target']; }

    constructor() {
      super();
      const sr = this.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>${ICON_HOST_CSS}
.btn{overflow:hidden}
:host([bare]) .btn{overflow:visible}
.ext-head{transform:translate(0,0);transition:transform 200ms var(--_ease-out)}
@media (hover:hover) and (pointer:fine){
  .btn:hover .ext-head{transform:translate(1.2px,-1.2px)}
}
.ext-launch{will-change:transform,opacity}
@media (prefers-reduced-motion:reduce){.ext-head{transition:none}}
</style>
<button class="btn" type="button" aria-label="外部链接">
  <svg class="snail icon-svg" viewBox="0 0 32 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <g class="ext-launch">
      <g class="ext-shell"><path d="${SHELL_OPEN_D}" stroke-width="1.7"/></g>
      <path d="M4.3 18H19.4C22.2 18 23.6 16.4 24.8 14.2L29.2 5.0" stroke-width="1.7"/>
      <path class="ext-head" d="M24.4 5.0H29.2V9.8" stroke-width="1.7"/>
    </g>
  </svg>
</button>`;
      this._btn = sr.querySelector('.btn');
      this._launch = sr.querySelector('.ext-launch');
      this._start = -9999;
      this._raf = 0;
      this._tick = this._tick.bind(this);
      this._btn.addEventListener('click', () => {
        if (this.disabled) return;
        const href = this.getAttribute('href');
        const ev = new CustomEvent('open', { bubbles: true, composed: true, cancelable: true, detail: { href } });
        this.dispatchEvent(ev);
        this.launch();
        if (href && !ev.defaultPrevented) {
          const target = this.getAttribute('target') || '_blank';
          if (target === '_self') window.location.assign(href);
          else window.open(href, target, 'noopener,noreferrer');
        }
      });
    }

    launch() {
      if (REDUCED_MQ().matches) return;
      this._start = performance.now();
      if (!this._raf) this._raf = requestAnimationFrame(this._tick);
    }

    connectedCallback() { syncSizeVar(this); syncDisabled(this, this._btn); this._syncLabel(); }
    disconnectedCallback() { cancelAnimationFrame(this._raf); this._raf = 0; }
    attributeChangedCallback(name) {
      if (name === 'size') { syncSizeVar(this); return; }
      if (name === 'disabled') { syncDisabled(this, this._btn); return; }
      if (name === 'label') this._syncLabel();
    }
    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(v) { if (v) this.setAttribute('disabled', ''); else this.removeAttribute('disabled'); }
    _syncLabel() { this._btn.setAttribute('aria-label', this.getAttribute('label') || '外部链接'); }
    _tick(now) {
      const age = now - this._start;
      if (age >= 0 && age < 480) {
        if (age < 220) {
          const p = age / 220;
          const e = p * p;
          this._launch.style.transform = `translate(${f2(18 * e)}px, ${f2(-14 * e)}px)`;
          this._launch.style.opacity = String(f2(1 - e));
        } else {
          const p = (age - 220) / 260;
          const e = 1 - Math.pow(1 - p, 3);
          this._launch.style.transform = `translate(${f2(-12 * (1 - e))}px, ${f2(10 * (1 - e))}px)`;
          this._launch.style.opacity = String(f2(e));
        }
        this._raf = requestAnimationFrame(this._tick);
        return;
      }
      this._launch.style.transform = '';
      this._launch.style.opacity = '1';
      this._raf = 0;
    }
  });

  // ═══════════════════════════════════════════════════════════
  // 25. <snail-star> — 收藏图标按钮（触角根部长出五角星，与 <snail-like> 同源）
  // ═══════════════════════════════════════════════════════════
  define('snail-star', class SnailStar extends HTMLElement {
    static get observedAttributes() { return ['saved', 'label', 'size', 'bare', 'disabled']; }

    constructor() {
      super();
      const sr = this.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>${ICON_HOST_CSS}
:host{--_star:var(--snail-star,light-dark(#d98218,#f5b041))}
.star-scale{transform-origin:0 0;transition:transform 200ms var(--_ease-out)}
@media (hover:hover) and (pointer:fine){
  .btn:hover .star-scale{transform:scale(1.10)}
}
.star-path{fill:transparent;stroke:currentColor;transition:fill 200ms var(--_ease-out),stroke 200ms var(--_ease-out)}
.btn.is-saved .star-path{fill:var(--_star);stroke:var(--_star)}
.spark{opacity:0;stroke-dasharray:100;stroke-dashoffset:100}
@media (prefers-reduced-motion:reduce){.star-scale,.star-path{transition:none}}
</style>
<button class="btn" type="button" aria-pressed="false" aria-label="收藏">
  <svg class="snail icon-svg" viewBox="0 0 32 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <path d="M4.3 18H20.5C23.58 18 25.5 15.31 26.0 13.8" stroke-width="1.7"/>
    <g class="star-shell"><path d="${SHELL_OPEN_D}" stroke-width="1.7"/></g>
    <g transform="translate(26.2 13.7) rotate(8)">
      <g class="star-scale">
        <path class="star-stem" d="M0 0V-2.85" stroke-width="1.6"/>
        <path class="star-path" d="M0 -9.4L1.2 -6.56L4.28 -6.29L1.95 -4.27L2.64 -1.26L0 -2.85L-2.64 -1.26L-1.95 -4.27L-4.28 -6.29L-1.2 -6.56Z" stroke-width="1.6"/>
      </g>
    </g>
    <g class="sparks" stroke="var(--_star)" stroke-width="1.5">
      <path class="spark" d="M23.6 3.0L22.2 0.4" pathLength="100"/>
      <path class="spark" d="M27.6 2.4L28.0 -0.4" pathLength="100"/>
      <path class="spark" d="M31.0 4.6L33.0 2.8" pathLength="100"/>
    </g>
  </svg>
</button>`;
      this._btn = sr.querySelector('.btn');
      this._shell = sr.querySelector('.star-shell');
      this._starScale = sr.querySelector('.star-scale');
      this._sparks = Array.from(sr.querySelectorAll('.spark'));
      this._animMode = 'idle';
      this._start = -9999;
      this._raf = 0;
      this._tick = this._tick.bind(this);
      this._btn.addEventListener('click', () => {
        if (this.disabled) return;
        this.saved = !this.saved;
        this.dispatchEvent(new CustomEvent('change', {
          bubbles: true, composed: true, detail: { saved: this.saved },
        }));
      });
    }

    connectedCallback() { syncSizeVar(this); syncDisabled(this, this._btn); this._syncUI(); }
    disconnectedCallback() { cancelAnimationFrame(this._raf); this._raf = 0; }
    attributeChangedCallback(name) {
      if (name === 'size') { syncSizeVar(this); return; }
      if (name === 'disabled') { syncDisabled(this, this._btn); return; }
      this._syncUI();
      if (name === 'saved') {
        if (REDUCED_MQ().matches) {
          this._animMode = 'idle';
          this._starScale.style.transform = '';
          this._shell.removeAttribute('transform');
          this._clearSparks();
          return;
        }
        this._start = performance.now();
        this._animMode = this.saved ? 'save' : 'unsave';
        if (!this.saved) this._clearSparks();
        if (!this._raf) this._raf = requestAnimationFrame(this._tick);
      }
    }
    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(v) { if (v) this.setAttribute('disabled', ''); else this.removeAttribute('disabled'); }
    get saved() { return this.hasAttribute('saved'); }
    set saved(v) { if (v) this.setAttribute('saved', ''); else this.removeAttribute('saved'); }
    _clearSparks() { this._sparks.forEach((p) => { p.style.opacity = '0'; p.style.strokeDashoffset = '100'; }); }
    _syncUI() {
      const s = this.saved;
      this._btn.classList.toggle('is-saved', s);
      this._btn.setAttribute('aria-pressed', String(s));
      const base = this.getAttribute('label') || '收藏';
      this._btn.setAttribute('aria-label', s ? `取消${base}` : base);
    }
    _tick(now) {
      const age = now - this._start;
      if (this._animMode === 'save' && age >= 0 && age < 440) {
        const p = age / 440;
        const sc = p < 0.22 ? lerp(1, 0.84, p / 0.22) : p < 0.6 ? lerp(0.84, 1.24, 1 - Math.pow(1 - (p - 0.22) / 0.38, 2)) : lerp(1.24, 1.0, (p - 0.6) / 0.4);
        this._starScale.style.transform = `scale(${f2(sc)})`;
        const hop = Math.sin(p * Math.PI);
        this._shell.setAttribute('transform', `translate(0 ${f2(-hop * 1.1)}) rotate(${f2(hop * 7)} 12.5 10.5)`);
        const op = p < 0.25 ? p / 0.25 : 1 - (p - 0.25) / 0.75;
        const off = p < 0.45 ? lerp(100, 0, p / 0.45) : lerp(0, -100, (p - 0.45) / 0.55);
        this._sparks.forEach((el) => {
          el.style.opacity = String(f2(clamp(op, 0, 1)));
          el.style.strokeDashoffset = String(f2(off));
        });
        this._raf = requestAnimationFrame(this._tick);
        return;
      }
      if (this._animMode === 'unsave' && age >= 0 && age < 220) {
        const p = age / 220;
        const sc = p < 0.5 ? lerp(1, 0.92, p / 0.5) : lerp(0.92, 1.0, (p - 0.5) / 0.5);
        this._starScale.style.transform = `scale(${f2(sc)})`;
        this._raf = requestAnimationFrame(this._tick);
        return;
      }
      this._animMode = 'idle';
      this._starScale.style.transform = '';
      this._shell.removeAttribute('transform');
      this._clearSparks();
      this._raf = 0;
    }
  });

  // ═══════════════════════════════════════════════════════════
  // 26. <snail-chat> — 评论图标按钮（圆润气泡短弧尾尖 + 单笔切线内旋）
  // ═══════════════════════════════════════════════════════════
  const CHAT_SP_PTS = peelSpiralPts(16.3, 9.2, 6.7, 0.80, 1.28, -10 * Math.PI / 180, 1.50);
  const CHAT_JOIN = CHAT_SP_PTS[Math.round((104 / (360 * 1.28)) * (CHAT_SP_PTS.length - 1))];
  const CHAT_D = `M${CHAT_JOIN[0].toFixed(2)} ${CHAT_JOIN[1].toFixed(2)}Q12.7 15.9 9.25 16.4Q10.2 14.55 10.38 12.35A6.7 6.7 0 1 1 ${CHAT_SP_PTS[0][0].toFixed(2)} ${CHAT_SP_PTS[0][1].toFixed(2)}` +
    CHAT_SP_PTS.slice(1).map((p) => `L${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join('');

  define('snail-chat', class SnailChat extends HTMLElement {
    static get observedAttributes() { return ['label', 'size', 'bare', 'disabled']; }

    constructor() {
      super();
      const sr = this.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>${ICON_HOST_CSS}
.chat-svg{transition:color 220ms var(--_ease-out)}
.chat-g{transform-origin:16.3px 9.2px;transition:transform 200ms var(--_ease-out)}
@media (hover:hover) and (pointer:fine){
  .btn:hover .chat-g{transform:scale(1.07)}
}
.btn.is-sent .chat-svg{color:var(--_success)}
@media (prefers-reduced-motion:reduce){.chat-svg,.chat-g{transition:none}}
</style>
<button class="btn" type="button" aria-label="评论">
  <svg class="snail icon-svg chat-svg" viewBox="0 0 32 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <g class="chat-g">
      <g class="chat-anim">
        <path d="${CHAT_D}" stroke-width="1.7"/>
      </g>
    </g>
  </svg>
</button>`;
      this._btn = sr.querySelector('.btn');
      this._anim = sr.querySelector('.chat-anim');
      this._timer = 0;
      this._start = -9999;
      this._raf = 0;
      this._tick = this._tick.bind(this);
      this._btn.addEventListener('click', () => {
        if (this.disabled) return;
        this.dispatchEvent(new CustomEvent('chat', { bubbles: true, composed: true }));
        this._btn.classList.add('is-sent');
        clearTimeout(this._timer);
        this._timer = setTimeout(() => this._btn.classList.remove('is-sent'), 500);
        if (!REDUCED_MQ().matches) {
          this._start = performance.now();
          if (!this._raf) this._raf = requestAnimationFrame(this._tick);
        }
      });
    }

    connectedCallback() { syncSizeVar(this); syncDisabled(this, this._btn); this._syncLabel(); }
    disconnectedCallback() { clearTimeout(this._timer); cancelAnimationFrame(this._raf); this._raf = 0; }
    attributeChangedCallback(name) {
      if (name === 'size') { syncSizeVar(this); return; }
      if (name === 'disabled') { syncDisabled(this, this._btn); return; }
      if (name === 'label') this._syncLabel();
    }
    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(v) { if (v) this.setAttribute('disabled', ''); else this.removeAttribute('disabled'); }
    _syncLabel() { this._btn.setAttribute('aria-label', this.getAttribute('label') || '评论'); }
    _tick(now) {
      const age = now - this._start;
      if (age >= 0 && age < 380) {
        const p = age / 380;
        const sc = p < 0.28 ? lerp(1, 0.90, p / 0.28) : p < 0.65 ? lerp(0.90, 1.12, (p - 0.28) / 0.37) : lerp(1.12, 1.0, (p - 0.65) / 0.35);
        this._anim.setAttribute('transform', `translate(16.3 9.2) scale(${f2(sc)}) translate(-16.3 -9.2)`);
        this._raf = requestAnimationFrame(this._tick);
        return;
      }
      this._anim.removeAttribute('transform');
      this._raf = 0;
    }
  });

  // ═══════════════════════════════════════════════════════════
  // 27. <snail-music> — 音频开关图标按钮（螺旋音头 + 八分音符旗尾）
  // ═══════════════════════════════════════════════════════════
  const MUSIC_HEAD_D = toD(spiralPts(12.6, 13.6, 4.4, 1.65, 2.25, 0, 1));

  define('snail-music', class SnailMusic extends HTMLElement {
    static get observedAttributes() { return ['playing', 'label', 'size', 'bare', 'disabled']; }

    constructor() {
      super();
      const sr = this.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>${ICON_HOST_CSS}
.music-svg{transition:color 220ms var(--_ease-out)}
.music-g{transform-origin:14px 14px;transform:rotate(0deg);transition:transform 220ms var(--_ease-out)}
.music-sway{transform-origin:14px 14px}
@keyframes snail-music-sway{
  0%,100%{transform:rotate(-6deg)}
  50%{transform:rotate(6deg)}
}
@media (hover:hover) and (pointer:fine){
  .btn:not(.is-playing):hover .music-g{transform:rotate(-8deg)}
}
.btn.is-playing .music-svg{color:var(--_success)}
.btn.is-playing .music-sway{animation:snail-music-sway 1.2s ease-in-out infinite}
:host([disabled]) .music-sway{animation-play-state:paused}
@media (prefers-reduced-motion:reduce){
  .btn.is-playing .music-sway{animation:none}
  .music-svg,.music-g{transition:none}
}
</style>
<button class="btn" type="button" aria-pressed="false" aria-label="音频开关">
  <svg class="snail icon-svg music-svg" viewBox="0 0 32 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <g class="music-g">
      <g class="music-sway">
        <path d="${MUSIC_HEAD_D}" stroke-width="1.7"/>
        <path d="M17.0 13.6V2.8C20.6 3.6 23.2 6.0 22.0 9.6" stroke-width="1.7"/>
      </g>
    </g>
  </svg>
</button>`;
      this._btn = sr.querySelector('.btn');
      this._btn.addEventListener('click', () => {
        if (this.disabled) return;
        this.playing = !this.playing;
        this.dispatchEvent(new CustomEvent('change', {
          bubbles: true, composed: true, detail: { playing: this.playing },
        }));
      });
    }

    connectedCallback() { syncSizeVar(this); syncDisabled(this, this._btn); this._syncUI(); }
    attributeChangedCallback(name) {
      if (name === 'size') { syncSizeVar(this); return; }
      if (name === 'disabled') { syncDisabled(this, this._btn); return; }
      this._syncUI();
    }
    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(v) { if (v) this.setAttribute('disabled', ''); else this.removeAttribute('disabled'); }
    get playing() { return this.hasAttribute('playing'); }
    set playing(v) { if (v) this.setAttribute('playing', ''); else this.removeAttribute('playing'); }
    _syncUI() {
      const p = this.playing;
      this._btn.classList.toggle('is-playing', p);
      this._btn.setAttribute('aria-pressed', String(p));
      const base = this.getAttribute('label') || '音频开关';
      this._btn.setAttribute('aria-label', p ? `${base}（播放中）` : base);
    }
  });
})();
