/*!
 * <snail-progress> — 蜗牛进度条 Web Component（无依赖）
 *
 * 概念：已填充部分 = 蜗牛爬过留下的轨迹；图标（圆壳 + 螺旋 + 一段身体）始终在进度前端；
 * 一段时间没有新进度时蜗牛停下、螺旋换成旋转的加载指示；进度未知时螺旋慢慢转；
 * 完成时蜗牛走到尽头后收起，进度条变为完成态。
 *
 * 用法：
 *   <snail-progress label="brand-assets.zip" value="45"></snail-progress>   卡片（默认）
 *   <snail-progress variant="bar" hide-on-complete></snail-progress>         页面顶部细条
 *   el.value = 72; el.value = null; el.state = 'error';
 *
 * 属性：value（缺省 = 不确定进度）、max（默认 100）、state（active | stalled | complete | error）、
 *   variant（card | bar）、label、detail、stall-after（毫秒，默认 2000，0 关闭自动判定卡住）、
 *   hide-on-complete、motion（reduce | full，默认跟随系统）、
 *   text-stalled、text-error、text-complete、retry-label
 * 事件：retry（点“重试”）、phasechange（detail.phase：determinate | indeterminate | stalled | complete | error）
 * 主题：读取 --snail-accent / --snail-track / --snail-success / --snail-danger / --snail-surface /
 *   --snail-border / --snail-text / --snail-muted / --snail-sheen / --snail-bar-track；
 *   默认值用 light-dark()，跟随页面的 color-scheme。
 */
(() => {
  if (customElements.get('snail-progress')) return;

  // 20×20 网格：身体线 + 圆壳 + 壳内螺旋；.spin 是卡住时替换螺旋的加载弧
  const ICON =
    '<svg class="icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
    '<path class="body" d="M1.75 16.25H14.25c2 0 3.5-1.4 3.75-3.5"/>' +
    '<circle class="shell" cx="8.5" cy="9.5" r="5.75"/>' +
    '<path class="spiral" d="M8.5 9.5a1.45 1.45 0 0 1 2.9 0a2.9 2.9 0 0 1-5.8 0"/>' +
    '<circle class="spin" cx="8.5" cy="9.5" r="2.6" pathLength="100" stroke-dasharray="34 100"/>' +
    '</svg>';

  const GLYPH = {
    complete:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="6.25"/><path d="M5.4 8.2l1.8 1.8 3.4-3.7"/></svg>',
    error:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="6.25"/><path d="M8 4.9v3.6"/><path d="M8 11.1v.01"/></svg>',
  };

  const CSS = `
:host{
  --_accent:var(--snail-accent,light-dark(#4b55d1,#8f98ff));
  --_track:var(--snail-track,light-dark(#e6e6eb,#2a2b31));
  --_success:var(--snail-success,light-dark(#1d8549,#4cc27f));
  --_danger:var(--snail-danger,light-dark(#cc3b3b,#f07373));
  --_surface:var(--snail-surface,light-dark(#fff,#17181c));
  --_border:var(--snail-border,light-dark(#e4e4e9,#2b2c32));
  --_text:var(--snail-text,light-dark(#19191d,#ededf2));
  --_muted:var(--snail-muted,light-dark(#6a6a76,#9b9ca8));
  --_sheen:var(--snail-sheen,light-dark(rgb(255 255 255/.5),rgb(255 255 255/.3)));
  --_ease:cubic-bezier(.65,0,.35,1);
  --_h:4px;--_icon:20px;--_bleed:26px;
  display:block;color:var(--_text);font:inherit;
  transition:opacity .4s var(--_ease);
}
:host([hidden]){display:none}
:host([data-hidden]){opacity:0;pointer-events:none}
*,*::before,*::after{box-sizing:border-box}
.root{--_fill:var(--_accent);--p:0;position:relative}
.root[data-phase=complete]{--_fill:var(--_success)}
.root[data-phase=error]{--_fill:var(--_danger)}

/* ── 卡片 ── */
:host(:not([variant=bar])) .root{
  background:var(--_surface);border:1px solid var(--_border);border-radius:12px;
  padding:14px 16px 12px;
}
.head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;min-width:0}
.label{font-size:14px;font-weight:500;line-height:20px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pct{flex:none;font-size:13px;line-height:20px;color:var(--_muted);font-variant-numeric:tabular-nums}
.track{position:relative;height:var(--_h);margin-top:24px;border-radius:999px;background:var(--_track)}
.lane{position:absolute;inset:calc(var(--_bleed) * -1) 0;overflow:hidden;pointer-events:none}
.fill{position:absolute;left:0;top:var(--_bleed);height:var(--_h);width:calc(var(--p) * 1%)}
.trail{
  position:absolute;inset:0;border-radius:999px;overflow:hidden;background:var(--_fill);
  -webkit-mask-image:linear-gradient(90deg,rgb(0 0 0/.45),#000 72%);
  mask-image:linear-gradient(90deg,rgb(0 0 0/.45),#000 72%);
  transition:background-color .35s var(--_ease),opacity .35s var(--_ease);
}
.sheen{position:absolute;inset:0;transition:opacity .3s var(--_ease)}
.sheen::before{
  content:"";position:absolute;top:0;bottom:0;left:-56px;width:56px;
  background:linear-gradient(90deg,transparent,var(--_sheen),transparent);
  animation:sheen 3s var(--_ease) infinite;
}
.snail{
  position:absolute;bottom:calc(100% - 3.25px);left:max(0px,calc(100% - var(--_icon) + 1px));
  width:var(--_icon);height:var(--_icon);color:var(--_accent);
  transform-origin:60% 85%;
  transition:opacity .35s var(--_ease),transform .35s var(--_ease),color .35s var(--_ease);
}
.icon{display:block;width:100%;height:100%;overflow:visible}
.spiral,.spin{transform-box:view-box;transform-origin:8.5px 9.5px;transition:opacity .25s var(--_ease)}
.spin{opacity:0}
.foot{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:24px;margin-top:10px}
.status{display:flex;align-items:center;gap:6px;min-width:0;font-size:12.5px;line-height:18px;color:var(--_muted);transition:color .3s var(--_ease)}
.status-text{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-variant-numeric:tabular-nums}
.glyph{display:none;flex:none;width:14px;height:14px}
.glyph svg{display:block;width:100%;height:100%}
.retry{
  display:none;flex:none;align-items:center;height:26px;padding:0 10px;border-radius:7px;
  border:1px solid var(--_border);background:transparent;color:var(--_text);
  font:inherit;font-size:12.5px;font-weight:500;cursor:pointer;
  transition:background-color .15s var(--_ease);
}
.retry:hover{background:color-mix(in srgb,var(--_text) 7%,transparent)}
.retry:active{background:color-mix(in srgb,var(--_text) 11%,transparent)}
.retry:focus-visible{outline:2px solid var(--_accent);outline-offset:2px}
.sr{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}

/* ── 顶部细条 ── 蜗牛倒挂在细条下方爬（像在天花板上），身体线与细条重合 */
:host([variant=bar]){--_h:3px;--_icon:18px;--_track:var(--snail-bar-track,transparent);height:var(--_h)}
:host([variant=bar]) .head{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
:host([variant=bar]) .track{margin:0;border-radius:0}
:host([variant=bar]) .trail{border-radius:0 2px 2px 0}
:host([variant=bar]) .snail{bottom:auto;top:calc(var(--_h) / 2 - 3.375px);transform-origin:60% 15%}
:host([variant=bar]) .icon{transform:scaleY(-1)}
:host([variant=bar]) .foot{
  position:absolute;top:calc(var(--_h) + 10px);right:12px;margin:0;display:none;
  padding:3px 3px 3px 10px;border-radius:999px;background:var(--_surface);border:1px solid var(--_border);
  box-shadow:0 2px 8px rgb(0 0 0/.08);
}
:host([variant=bar]) .root[data-phase=error] .foot{display:flex}
:host([variant=bar]) .retry{height:22px;border-radius:999px;padding:0 9px}

/* ── 状态 ── */
.root:not([data-phase=determinate]) .sheen{opacity:0}
.root:not([data-phase=determinate]) .sheen::before{animation-play-state:paused}
.root[data-phase=indeterminate] .spiral{animation:spin 3.6s linear infinite}
.root[data-phase=stalled] .spiral{opacity:0}
.root[data-phase=stalled] .spin{opacity:1;animation:spin .9s linear infinite}
.root.ind .fill{width:30%;animation:crawl 2.6s var(--_ease) infinite}
.root.ind:not([data-phase=indeterminate]) .fill{animation-play-state:paused}
.root[data-phase=complete] .snail{color:var(--_success)}
.root.retracted .snail{opacity:0;transform:translateX(3px) scale(.55)}
.root[data-phase=error] .snail{color:var(--_muted)}
.root[data-phase=error] .trail{opacity:.9}
.root[data-phase=error] .status{color:var(--_danger)}
.root[data-phase=error] .glyph,.root[data-phase=complete] .glyph{display:block}
.root[data-phase=error] .retry{display:inline-flex}
.root[data-phase=complete] .status{color:var(--_success)}

/* ── 减少动态：不旋转、不流动，改用静态或透明度变化 ── */
.rm .sheen{display:none}
.rm .spiral,.rm .spin,.rm .fill{animation:none!important}
.rm .snail,.rm .trail{transition-property:opacity,color,background-color}
.rm.ind .fill{left:0;width:100%}
/* 不确定进度：整条低透明度呼吸，避免看起来像已满 */
.rm.ind .trail{-webkit-mask-image:none;mask-image:none;animation:breatheSoft 1.6s ease-in-out infinite alternate}
.rm.ind:not([data-phase=indeterminate]) .trail{animation:none;opacity:.25}
.rm.ind .snail{opacity:0}
.rm[data-phase=stalled] .spin{stroke-dasharray:none;animation:breathe 1.2s ease-in-out infinite alternate!important}
.rm.retracted .snail{transform:none}

@keyframes spin{to{transform:rotate(360deg)}}
@keyframes sheen{to{left:100%}}
@keyframes crawl{from{left:-30%}to{left:100%}}
@keyframes breathe{from{opacity:.35}to{opacity:1}}
@keyframes breatheSoft{from{opacity:.18}to{opacity:.5}}
`;

  const TEMPLATE = `
<div class="root" part="root">
  <div class="head" part="head"><span class="label" id="label" part="label"></span><span class="pct" part="value" aria-hidden="true"></span></div>
  <div class="track" part="track" role="progressbar" aria-labelledby="label" aria-describedby="status" aria-valuemin="0">
    <div class="lane"><div class="fill"><div class="trail"><span class="sheen"></span></div><span class="snail">${ICON}</span></div></div>
  </div>
  <div class="foot" part="foot">
    <span class="status" id="status"><span class="glyph"></span><span class="status-text"></span></span>
    <button class="retry" type="button" part="retry"></button>
  </div>
  <span class="sr" aria-live="polite" aria-atomic="true"></span>
</div>`;

  const ATTRS = ['value', 'max', 'state', 'variant', 'label', 'detail', 'stall-after', 'hide-on-complete',
    'motion', 'text-stalled', 'text-error', 'text-complete', 'retry-label'];

  class SnailProgress extends HTMLElement {
    static get observedAttributes() { return ATTRS; }
    static get icon() { return ICON; }

    constructor() {
      super();
      const root = this.attachShadow({ mode: 'open' });
      root.innerHTML = `<style>${CSS}</style>${TEMPLATE}`;
      const $ = (s) => root.querySelector(s);
      this._el = {
        root: $('.root'), label: $('.label'), pct: $('.pct'), track: $('.track'),
        status: $('.status-text'), glyph: $('.glyph'), retry: $('.retry'), sr: $('.sr'),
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
    /** 实际显示的状态：determinate | indeterminate | stalled | complete | error */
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

    _text(name, fallback) { return this.getAttribute(name) || fallback; }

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
      const el = this._el, bar = this.getAttribute('variant') === 'bar';
      const phase = this._computePhase(), prev = this._phase;
      const v = this.value, max = this.max;
      const ind = v === null && phase !== 'complete';
      const rm = this._reduced();

      el.root.dataset.phase = phase;
      el.root.classList.toggle('ind', ind);
      el.root.classList.toggle('rm', rm);

      const msg = {
        stalled: this._text('text-stalled', bar ? '网络较慢，正在等待' : '网络较慢，正在等待响应…'),
        error: this._text('text-error', bar ? '页面加载失败' : '加载失败，请检查网络后重试'),
        complete: this._text('text-complete', '已完成'),
      };
      el.label.textContent = this.getAttribute('label') || (bar ? '页面加载进度' : '加载进度');
      el.retry.textContent = this._text('retry-label', '重试');
      const statusText = msg[phase] || this.getAttribute('detail') || '正在加载…';
      el.status.textContent = statusText;
      el.glyph.innerHTML = GLYPH[phase] || '';

      // 无障碍：不确定进度时去掉 aria-valuenow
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

      // 进度：用临界阻尼弹簧追目标值，速度连续 → 缓入缓出、不回弹
      const target = phase === 'complete' ? 100 : ind ? 0 : (v / max) * 100;
      this._target = target;
      if (first || rm || target < this._shown - 0.5) {
        // 首次渲染 / 减少动态 / 进度回退（重新开始）：直接到位，蜗牛不倒着爬
        cancelAnimationFrame(this._raf); this._raf = 0;
        this._shown = target; this._vel = 0; this._paint();
        // 一开始就是完成态：直接收起，不播收起动画
        if (first && phase === 'complete') el.root.classList.add('retracted');
        else this._settled();
      } else if (!this._raf && Math.abs(target - this._shown) > 0.01) {
        this._last = 0; this._raf = requestAnimationFrame(this._tick);
      } else {
        this._paint();
        if (!this._raf) this._settled();
      }

      if (phase !== prev) {
        if (phase !== 'complete') {
          clearTimeout(this._timers.retract); clearTimeout(this._timers.hide);
          el.root.classList.remove('retracted'); this.removeAttribute('data-hidden');
        }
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
      const w = 9, before = this._shown - this._target;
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
      el.pct.textContent = el.root.classList.contains('ind') ? '' : `${Math.round(this._shown)}%`;
    }

    // 到达目标后：若已完成，蜗牛收起；需要时整条淡出
    _settled() {
      if (this._computePhase() !== 'complete' || this._timers.retract && this._el.root.classList.contains('retracted')) return;
      const rm = this._reduced();
      clearTimeout(this._timers.retract); clearTimeout(this._timers.hide);
      this._timers.retract = setTimeout(() => this._el.root.classList.add('retracted'), rm ? 0 : 160);
      if (this.hasAttribute('hide-on-complete')) {
        this._timers.hide = setTimeout(() => this.setAttribute('data-hidden', ''), rm ? 900 : 1100);
      }
    }
  }

  customElements.define('snail-progress', SnailProgress);
  window.SnailProgress = SnailProgress;
})();
