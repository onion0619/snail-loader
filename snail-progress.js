/*!
 * <snail-progress> v0.3 — 一笔蜗牛（极简，无依赖 Web Component）
 *
 * 一根细线往前走，线头卷成螺旋壳、抬起头和两根触角——整只蜗牛是“一笔”画出来的。
 *   - 身后的线 = 已完成的进度（均匀实线，有一道很轻的反光往前流）
 *   - 没有新进度 = 卡住：触角收起，壳上的螺旋开始转（一道缺口沿螺旋流动）
 *   - 进度未知：一小段线带着蜗牛往前爬，螺旋慢慢转
 *   - 完成：触角收起、头贴回线，壳沿着线往回滚、边滚边铺平，最后只剩一根完整的线
 *   - 出错：蜗牛缩进壳里，走过的线原样保留；正前方一个红色断线符号，再往前是虚线，给“重试”
 *
 * variant：
 *   line（默认）  标题 + 百分比 + 一笔蜗牛线 + 状态行
 *   spiral        只有一只小蜗牛：螺旋按进度从外往里画，画满时身体和触角补上
 *
 * 属性：value（缺省 = 进度未知）、max、state（active | stalled | complete | error）、variant、label、detail、
 *   size（spiral 宽度 px，默认 40）、compact（spiral 不显示文字，只给读屏）、
 *   stall-after（毫秒，默认 2000，0 关闭）、motion（reduce | full）、
 *   text-stalled、text-error、text-complete、retry-label
 * 事件：retry、phasechange（detail.phase：determinate | indeterminate | stalled | complete | error）
 * 主题：--snail-ink、--snail-line、--snail-muted、--snail-success、--snail-danger、--snail-scale（line 整体缩放）
 */
(() => {
  if (customElements.get('snail-progress')) return;

  // ── 蜗牛字形：32×20 网格，基线 y=18，线宽 1.5 ──
  // 壳：等距（阿基米德）螺旋，从身体后下方起笔，顺时针向上绕过壳顶、向内收 1.75 圈
  const TAU = Math.PI * 2;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const smooth = (t) => t * t * (3 - 2 * t);
  function spiralPts(cx, cy, r0, turns, pitch, th0) {
    const k = pitch / TAU, n = Math.round(turns * 60), pts = [];
    for (let i = 0; i <= n; i++) {
      const th = th0 + (TAU * turns * i) / n, r = r0 - k * (th - th0);
      pts.push([cx + r * Math.cos(th), cy + r * Math.sin(th)]);
    }
    return pts;
  }
  const toD = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join('');
  const SP = spiralPts(12.5, 10.5, 7.2, 2.2, 2.6, 2.0);
  const SPL = SP.map((p, i) => 0);
  for (let i = 1; i < SP.length; i++) SPL[i] = SPL[i - 1] + Math.hypot(SP[i][0] - SP[i - 1][0], SP[i][1] - SP[i - 1][1]);
  const SPIRAL = toD(SP);

  // 完成时的“回缩”：壳沿着线往回滚，边滚边把螺旋铺平在线上（像卷尺收回）。
  // t=0 是原样，t=1 时整条螺旋都已铺进线里。已铺平的部分和进度线重合，不用画。
  function rolledD(t) {
    const L = SPL[SPL.length - 1], s = t * L;
    let k = 1;
    while (k < SP.length - 1 && SPL[k] < s) k++;
    const a = SP[k - 1], b = SP[k], f = clamp01((s - SPL[k - 1]) / (SPL[k] - SPL[k - 1] || 1));
    const P = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    let rot = Math.PI - Math.atan2(b[1] - a[1], b[0] - a[0]);
    rot = Math.atan2(Math.sin(rot), Math.cos(rot));
    const w = smooth(clamp01(t / 0.15));          // 开头 15% 从原姿态平滑过渡到“贴着线滚”
    rot *= w;
    const C = [P[0] + (SP[0][0] - s - P[0]) * w, P[1] + (18 - P[1]) * w];
    const c = Math.cos(rot), sn = Math.sin(rot);
    let d = 'M' + C[0].toFixed(2) + ' ' + C[1].toFixed(2);
    for (let i = k; i < SP.length; i++) {
      const dx = SP[i][0] - P[0], dy = SP[i][1] - P[1];
      d += 'L' + (C[0] + dx * c - dy * sn).toFixed(2) + ' ' + (C[1] + dx * sn + dy * c).toFixed(2);
    }
    return d;
  }
  const BODY = 'M0.75 18H20.5C23.5 18 25.5 16.8 26 13.8';
  const TENT = 'M25.4 14Q25.2 11 24.4 8.7M26.3 14.2Q27.6 11.7 29.5 9.9';
  const GLYPH =
    '<svg class="snail" viewBox="0 0 32 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
    `<path class="body" d="${BODY}" pathLength="100"/>` +
    `<path class="ghost" d="${SPIRAL}" pathLength="100"/>` +
    `<path class="shell" d="${SPIRAL}" pathLength="100"/>` +
    `<g class="tent"><path d="${TENT}"/><circle cx="24.4" cy="8.7" r=".95" fill="currentColor" stroke="none"/><circle cx="29.5" cy="9.9" r=".95" fill="currentColor" stroke="none"/></g>` +
    '</svg>';

  const ICON = {
    complete: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.4l2.9 2.8 6.1-6.4"/></svg>',
    error: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M8 3.2v6"/><path d="M8 12.6v.01"/></svg>',
  };

  const CSS = `
:host{
  --_ink:var(--snail-ink,light-dark(#111114,#f1f1f3));
  --_line:var(--snail-line,light-dark(rgb(17 17 20/.12),rgb(255 255 255/.14)));
  --_muted:var(--snail-muted,light-dark(#76767f,#8e8e98));
  --_success:var(--snail-success,light-dark(#2d7a52,#6fcf97));
  --_danger:var(--snail-danger,light-dark(#c4383f,#ff7b7b));
  --_s:var(--snail-scale,1);
  --_ease:cubic-bezier(.65,0,.35,1);
  display:block;color:var(--_ink);font:inherit;
}
:host([variant=spiral]){display:inline-block}
:host([hidden]){display:none}
*,*::before,*::after{box-sizing:border-box}
.root{--_c:var(--_ink);--p:0;position:relative}
.root[data-phase=complete]{--_c:var(--_success)}
.root[data-phase=error]{--_c:var(--_ink)}
.sr{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}

.head{display:flex;align-items:baseline;justify-content:space-between;gap:16px;min-width:0}
.label{font-size:13.5px;font-weight:500;line-height:20px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pct{flex:none;font-size:13.5px;line-height:20px;color:var(--_muted);font-variant-numeric:tabular-nums}
.root.ind .pct{visibility:hidden}
.foot{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:22px;margin-top:6px}
.status{display:flex;align-items:center;gap:5px;min-width:0;font-size:12.5px;line-height:18px;color:var(--_muted);transition:color .3s var(--_ease)}
.status-text{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-variant-numeric:tabular-nums}
.icon{display:none;flex:none;width:13px;height:13px}.icon svg{display:block;width:100%;height:100%}
.root[data-phase=complete] .status{color:var(--_success)}
.root[data-phase=error] .status{color:var(--_danger)}
.root[data-phase=complete] .icon{display:block}
.retry{
  display:none;flex:none;padding:0;border:0;background:none;color:var(--_ink);cursor:pointer;
  font:inherit;font-size:12.5px;font-weight:500;line-height:22px;
  text-decoration:underline;text-decoration-color:var(--_muted);text-underline-offset:4px;text-decoration-thickness:1px;
  transition:text-decoration-color .15s var(--_ease);
}
.retry:hover{text-decoration-color:currentColor}
.retry:focus-visible{outline:1.5px solid currentColor;outline-offset:3px;border-radius:2px}
.root[data-phase=error] .retry{display:inline-block}

/* ── 字形 ── */
.snail{display:block;overflow:visible;color:var(--_c);transition:color .4s var(--_ease),opacity .45s var(--_ease)}
.snail .ghost{display:none}
.snail .shell{stroke-dasharray:100 100;stroke-dashoffset:0;transition:stroke-dashoffset .6s var(--_ease)}
.snail .tent{transform-box:view-box;transform-origin:25.8px 14.2px;transition:transform .3s var(--_ease)}
.snail .body{stroke-dasharray:100 100;stroke-dashoffset:0;transition:stroke-dashoffset .45s var(--_ease),opacity .4s var(--_ease)}

/* ── line ── */
.track{position:relative;height:calc(22px * var(--_s));margin-top:calc(6px * var(--_s))}
.base{position:absolute;left:0;right:calc(4px * var(--_s));top:calc(17.5px * var(--_s));height:1px;background:var(--_line);transition:opacity .3s var(--_ease)}
.lane{position:absolute;inset:-8px 0 -4px;overflow:hidden;pointer-events:none}
.fill{position:absolute;left:0;top:8px;height:calc(20px * var(--_s));width:calc((100% - 4px * var(--_s)) * var(--p) / 100)}
.trail{
  position:absolute;left:0;right:calc(7px * var(--_s));top:calc(17.25px * var(--_s));height:calc(1.5px * var(--_s));
  border-radius:2px;background:var(--_c);overflow:hidden;
  transition:background-color .4s var(--_ease),right .5s var(--_ease);
}
.trail::after{
  content:"";position:absolute;top:0;bottom:0;left:-48px;width:48px;
  background:linear-gradient(90deg,transparent,light-dark(rgb(255 255 255/.9),rgb(0 0 0/.7)),transparent);
  animation:glint 3.6s var(--_ease) infinite;transition:opacity .3s;
}
.root:not([data-phase=determinate]) .trail::after{opacity:0}
.fill .snail{position:absolute;top:0;width:calc(32px * var(--_s));height:calc(20px * var(--_s));left:max(0px,calc(100% - 27px * var(--_s)))}

.root.moving .fill .tent{animation:feel .8s ease-in-out infinite alternate}
.root[data-phase=stalled] .tent{transform:scale(.35)}
/* 出错：蜗牛缩进壳里（头和触角收起），走过的线原样保留；正前方一个红色断线符号，再往前是虚线 */
.root[data-phase=error] .tent{transform:scale(0)}
.root[data-phase=error] .fill .body{stroke-dashoffset:26}
.root[data-phase=error] .solo .shell{stroke:var(--_danger)}
.break{
  position:absolute;display:none;width:calc(11px * var(--_s));height:calc(11px * var(--_s));top:calc(11.5px * var(--_s));
  left:calc((100% - 4px * var(--_s)) * var(--p) / 100 + 3px * var(--_s));
  fill:none;stroke:var(--_danger);stroke-width:1.5;stroke-linecap:round;overflow:visible;
}
.root[data-phase=error] .break{display:block;animation:snap .35s var(--_ease) both}
.root[data-phase=error] .base{
  left:calc((100% - 4px * var(--_s)) * var(--p) / 100 + 19px * var(--_s));
  background:repeating-linear-gradient(90deg,var(--_muted) 0 2px,transparent 2px 6px);opacity:.5;
}
.root[data-phase=stalled] .fill .shell{stroke-dasharray:72 28;animation:turn 1.15s linear infinite}
.root[data-phase=indeterminate] .fill .shell{stroke-dasharray:82 18;animation:turn 3.4s linear infinite}
.root.ind .fill{width:22%;animation:crawl 2.8s var(--_ease) infinite}
.root.ind:not([data-phase=indeterminate]) .fill{animation-play-state:paused}
/* 完成：触角收起 → 头低下贴回线 → 壳沿线往回滚、边滚边铺平（JS 逐帧改壳的路径）→ 线补到尽头 */
.root.done .fill .tent{transform:scale(0)}
.root.done .fill .body{stroke-dashoffset:26;opacity:0;transition:stroke-dashoffset .3s var(--_ease) .08s,opacity .15s linear .4s}
.root.done .trail{right:0;transition-delay:0s,.15s}
.root.gone .fill .snail{opacity:0;transition:opacity .15s linear}

/* ── spiral：螺旋按进度从外往里画，画满时补上身体和触角 ── */
.solo{display:none}
.root[data-variant=spiral]{display:inline-grid;grid-template-columns:auto minmax(0,auto);grid-template-areas:"g h" "g f";column-gap:12px;align-items:center}
.root[data-variant=spiral] .track{display:none}
.root[data-variant=spiral] .solo{display:block;grid-area:g}
.root[data-variant=spiral] .head{grid-area:h;align-self:end;justify-content:flex-start;gap:8px}
.root[data-variant=spiral] .foot{grid-area:f;align-self:start;margin:0;justify-content:flex-start;min-height:18px}
.root[data-variant=spiral] .pct{font-size:12.5px}
.root[data-variant=spiral] .status-text{white-space:normal}
.root[data-variant=spiral] .foot{flex-wrap:wrap;row-gap:0}
:host([compact]) .head,:host([compact]) .foot{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
:host([compact]) .root{column-gap:0}
.solo .snail{width:var(--_size,40px);height:calc(var(--_size,40px) * .625)}
.solo .ghost{display:inline;stroke:var(--_line);transition:opacity .4s}
.solo .shell{stroke-dashoffset:calc(100 - var(--p));transition:none}
.solo .body,.solo .tent{stroke:var(--_line);color:var(--_line);transition:stroke .4s var(--_ease),transform .45s var(--_ease)}
.solo .tent{transform:scale(.6)}
.root[data-phase=complete] .solo .body,.root[data-phase=complete] .solo .tent{stroke:var(--_c);color:var(--_c)}
.root[data-phase=complete] .solo .tent{transform:none;transition-delay:.25s}
.root[data-phase=complete] .solo .ghost{opacity:0}
.root.ind .solo .shell{stroke-dashoffset:0;stroke-dasharray:24 76;animation:turn 2.6s linear infinite}
.root.ind[data-phase=stalled] .solo .shell{animation-play-state:paused}
.root[data-phase=stalled] .solo .ghost{stroke:var(--_muted);stroke-dasharray:7 93;animation:turn 1.15s linear infinite}

/* ── 减少动态：不转、不流动、不爬，改用透明度 ── */
.rm .trail::after{display:none}
.rm .shell,.rm .ghost,.rm .fill,.rm .tent,.rm .break{animation:none!important}
.rm .shell,.rm .tent,.rm .snail .body{transition:none}
.rm .trail{transition:background-color .3s,opacity .3s}
.rm.ind .fill{width:100%}
.rm.ind .fill .snail{opacity:0}
.rm.ind .trail{animation:breathe 1.8s ease-in-out infinite alternate}
.rm[data-phase=stalled] .fill .shell{stroke-dasharray:100 100;animation:breathe 1.2s ease-in-out infinite alternate!important}
.rm[data-phase=stalled] .solo .ghost{stroke-dasharray:none;animation:breathe 1.2s ease-in-out infinite alternate!important}
.rm.ind .solo .shell{stroke-dasharray:100 100;animation:breathe 1.8s ease-in-out infinite alternate!important}

@keyframes turn{to{stroke-dashoffset:-100}}
@keyframes crawl{from{left:-22%}to{left:100%}}
@keyframes glint{to{left:100%}}
@keyframes feel{from{transform:rotate(-6deg)}to{transform:rotate(5deg)}}
@keyframes breathe{from{opacity:.3}to{opacity:1}}
@keyframes snap{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}
`;

  const TEMPLATE = `
<div class="root" part="root">
  <div class="solo">${GLYPH}</div>
  <div class="head" part="head"><span class="label" id="label" part="label"></span><span class="pct" part="value" aria-hidden="true"></span></div>
  <div class="track" part="track" role="progressbar" aria-labelledby="label" aria-describedby="status" aria-valuemin="0">
    <div class="base"></div>
    <svg class="break" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M3.2 11L6 1M7.2 11L10 1"/></svg>
    <div class="lane"><div class="fill"><div class="trail"></div>${GLYPH}</div></div>
  </div>
  <div class="foot" part="foot">
    <span class="status" id="status"><span class="icon"></span><span class="status-text"></span></span>
    <button class="retry" type="button" part="retry"></button>
  </div>
  <span class="sr" aria-live="polite" aria-atomic="true"></span>
</div>`;

  const ATTRS = ['value', 'max', 'state', 'variant', 'label', 'detail', 'size', 'stall-after', 'motion',
    'text-stalled', 'text-error', 'text-complete', 'retry-label'];

  class SnailProgress extends HTMLElement {
    static get observedAttributes() { return ATTRS; }
    /** 蜗牛字形 SVG（32×20 网格，线宽 1.5），可在页面别处复用 */
    static get glyph() { return GLYPH; }

    constructor() {
      super();
      const sr = this.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>${CSS}</style>${TEMPLATE}`;
      const $ = (s) => sr.querySelector(s);
      this._el = {
        root: $('.root'), label: $('.label'), pct: $('.pct'), track: $('.track'), solo: $('.solo'), roll: $('.fill .shell'),
        status: $('.status-text'), icon: $('.icon'), retry: $('.retry'), sr: $('.sr'),
      };
      this._shown = 0; this._vel = 0; this._target = 0; this._raf = 0; this._last = 0;
      this._auto = false; this._phase = ''; this._timers = {};
      this._mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      this._onMq = () => this._render();
      this._tick = this._tick.bind(this);
      this._el.retry.addEventListener('click', () => {
        this.dispatchEvent(new CustomEvent('retry', { bubbles: true, composed: true }));
      });
    }

    connectedCallback() {
      this._mq.addEventListener('change', this._onMq);
      this._render(true);
      this._armStall();
    }
    disconnectedCallback() {
      this._mq.removeEventListener('change', this._onMq);
      cancelAnimationFrame(this._raf); this._raf = 0;
      cancelAnimationFrame(this._rollRaf);
      Object.values(this._timers).forEach(clearTimeout);
    }
    attributeChangedCallback(name, oldV, newV) {
      if (oldV === newV || !this.isConnected) return;
      if (name === 'value' || name === 'state') this._auto = false;
      this._render();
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

    // ── 内部 ──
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
      const el = this._el, spiral = this.getAttribute('variant') === 'spiral';
      const phase = this._computePhase(), prev = this._phase;
      const v = this.value, max = this.max;
      const ind = v === null && phase !== 'complete';
      const rm = this._reduced();

      el.root.dataset.phase = phase;
      el.root.dataset.variant = spiral ? 'spiral' : 'line';
      el.root.classList.toggle('ind', ind);
      el.root.classList.toggle('rm', rm);
      el.root.style.setProperty('--_size', (+this.getAttribute('size') || 40) + 'px');

      const msg = {
        stalled: this.getAttribute('text-stalled') || '网络有点慢，蜗牛停下等一等',
        error: this.getAttribute('text-error') || '连接中断，没能加载完',
        complete: this.getAttribute('text-complete') || '已完成',
      };
      el.label.textContent = this.getAttribute('label') || '加载进度';
      el.retry.textContent = this.getAttribute('retry-label') || '重试';
      const statusText = msg[phase] || this.getAttribute('detail') || '正在加载…';
      el.status.textContent = statusText;
      el.icon.innerHTML = ICON[phase] || '';

      // 读屏：progressbar 放在看得见的那个元素上（line 是轨道，spiral 是小蜗牛）
      const pb = spiral ? el.solo : el.track, other = spiral ? el.track : el.solo;
      for (const a of ['role', 'aria-labelledby', 'aria-describedby', 'aria-valuemin', 'aria-valuemax', 'aria-valuenow', 'aria-valuetext', 'aria-busy']) other.removeAttribute(a);
      pb.setAttribute('role', 'progressbar');
      pb.setAttribute('aria-labelledby', 'label');
      pb.setAttribute('aria-describedby', 'status');
      pb.setAttribute('aria-valuemin', '0');
      pb.setAttribute('aria-valuemax', String(max));
      pb.setAttribute('aria-busy', String(phase !== 'complete' && phase !== 'error'));
      if (ind) {
        pb.removeAttribute('aria-valuenow');
        pb.setAttribute('aria-valuetext', statusText);
      } else {
        const now = phase === 'complete' ? max : v;
        const pct = Math.round((now / max) * 100);
        pb.setAttribute('aria-valuenow', String(Math.round(now)));
        pb.setAttribute('aria-valuetext', msg[phase] ? `${pct}%，${msg[phase]}` : `${pct}%`);
      }

      // 进度：临界阻尼弹簧追目标，速度连续，缓入缓出、不回弹；回退时直接跳，蜗牛不倒着爬
      const target = phase === 'complete' ? 100 : ind ? 0 : (v / max) * 100;
      this._target = target;
      if (first || rm || target < this._shown - 0.5) {
        cancelAnimationFrame(this._raf); this._raf = 0;
        this._shown = target; this._vel = 0; this._paint();
        if (first && phase === 'complete') el.root.classList.add('done', 'gone');
        else this._settled();
      } else if (!this._raf && Math.abs(target - this._shown) > 0.01) {
        this._last = 0; this._raf = requestAnimationFrame(this._tick);
      } else {
        this._paint();
        if (!this._raf) this._settled();
      }

      if (phase !== prev) {
        if (phase !== 'complete') this._unroll();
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

    _tick(now) {
      const dt = this._last ? Math.min((now - this._last) / 1000, 0.05) : 1 / 60;
      this._last = now;
      const w = 8, before = this._shown - this._target;
      this._vel += (-w * w * before - 2 * w * this._vel) * dt;
      this._shown += this._vel * dt;
      const after = this._shown - this._target;
      if (before * after < 0 || (Math.abs(after) < 0.03 && Math.abs(this._vel) < 0.3)) {
        this._shown = this._target; this._vel = 0;
      }
      this._paint();
      if (this._shown === this._target) { this._raf = 0; this._settled(); return; }
      this._raf = requestAnimationFrame(this._tick);
    }

    _paint() {
      const el = this._el;
      el.root.style.setProperty('--p', this._shown.toFixed(3));
      el.root.classList.toggle('moving', Math.abs(this._vel) > 1.5);
      el.pct.textContent = `${Math.round(this._shown)}%`;
      if (this._shown > 99.4 && this._phase === 'complete' && !el.root.classList.contains('done') && !this._timers.doneArmed) {
        this._timers.doneArmed = true;
        this._timers.done = setTimeout(() => { this._timers.doneArmed = false; this._roll(); }, 60);
      }
    }

    // 到达终点：收触角 → 头贴回线 → 壳沿线往回滚、边滚边铺平 → 只剩一根完整的线
    _settled() {
      const el = this._el;
      el.root.classList.remove('moving');
      if (this._computePhase() !== 'complete' || el.root.classList.contains('done')) return;
      if (this._timers.doneArmed) return;
      clearTimeout(this._timers.done);
      this._timers.done = setTimeout(() => this._roll(), this._reduced() ? 0 : 60);
    }

    _roll() {
      const el = this._el;
      if (el.root.classList.contains('done') || this._computePhase() !== 'complete') return;
      el.root.classList.add('done');
      if (this._reduced() || this.getAttribute('variant') === 'spiral') { el.root.classList.add('gone'); return; }
      const t0 = performance.now(), wait = 260, dur = 900;
      const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      const step = (now) => {
        const t = clamp01((now - t0 - wait) / dur);
        if (t >= 1) { el.root.classList.add('gone'); this._rollRaf = 0; return; }
        el.roll.setAttribute('d', rolledD(ease(t)));
        el.roll.style.opacity = String(1 - smooth(clamp01((t - 0.82) / 0.18)));
        this._rollRaf = requestAnimationFrame(step);
      };
      cancelAnimationFrame(this._rollRaf);
      this._rollRaf = requestAnimationFrame(step);
    }

    _unroll() {
      const el = this._el;
      clearTimeout(this._timers.done); this._timers.doneArmed = false;
      cancelAnimationFrame(this._rollRaf); this._rollRaf = 0;
      el.root.classList.remove('done', 'gone');
      el.roll.setAttribute('d', SPIRAL);
      el.roll.style.opacity = '';
    }
  }

  customElements.define('snail-progress', SnailProgress);
  window.SnailProgress = SnailProgress;
})();
