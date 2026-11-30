# 当前状态（2026-11-30）

分支：`ai/20261130-snail-loader`（本地提交，未推送，也没有远端）。

## 现状
- `<snail-progress>` 组件可用（`snail-progress.js`，无依赖 Web Component）：
  - 规格：`variant="bar"` 页面顶部 3px 细条（蜗牛倒挂在细条下方爬，身体线与细条重合；出错时右侧出现“页面加载失败 · 重试”小胶囊）；默认卡片规格（标题、百分比、副文字、重试按钮）。
  - 状态：确定进度、不确定进度（不写 value）、卡住（`state="stalled"`，或 `stall-after` 毫秒内没有新 value 时自动判定，收到新进度自动恢复）、完成（value 到 max 或 `state="complete"`，蜗牛收起，轨迹变绿；`hide-on-complete` 时整条淡出）、出错（`state="error"`，派发 `retry` 事件）。
  - 进度移动用临界阻尼弹簧追目标值：速度连续、缓入缓出、不回弹；进度回退时直接跳回，不倒着爬。
  - 减少动态：跟随 `prefers-reduced-motion`，也可 `motion="reduce"` 强制；不旋转、不流动，卡住时加载弧明暗呼吸，不确定进度改为整条低透明度呼吸。
  - 无障碍：Shadow DOM 内 `role="progressbar"` + `aria-valuemin/max/now/valuetext`，不确定进度去掉 `aria-valuenow`；状态变化（卡住、恢复、出错、完成）通过 `aria-live="polite"` 播报。
  - 明暗主题：`--snail-*` CSS 变量，默认 `light-dark()` 跟随页面 `color-scheme`。
- 演示页 `index.html`：页头主题切换（跟随系统 / 浅色 / 深色）和动效切换；实时演示区（卡片 + 迷你网页框细条 + 本页真正的顶部细条三者联动），模拟网络：正常 / 慢速 / 卡住 / 出错 / 完成，文件大小已知 / 未知，重新开始；五种状态 × 两种规格对照；图标 16/20/24px；用法与属性表。
- 已发布 Artifact：https://claude.ai/artifact/Y2DZejY9xy1tUdKCmBPg4T（`scripts/build-artifact.sh` 生成发布版）。

## 验证（2026-11-30，无头 Chrome）
- 1280px 明 / 暗整页、390px 明 / 暗整页、减少动态（暗色）、实时演示各阶段（卡住、出错、未知大小、完成过程与完成后）都截图检查过，存于 `docs/screenshots/`。
- 390px 宽度无横向溢出；控制台无报错；动画时 rAF 约 60fps。
- 只在 Chrome（含无头）测过。

## 已知不足 / 没做的
- 没在 Safari、Firefox、真机 iPhone 上测；`light-dark()` 需要 Safari 17.5+ / Chrome 123+ / Firefox 120+，更老的浏览器颜色会失效（没有写降级）。
- 没用真实读屏软件（VoiceOver / NVDA）实听，只核对了 ARIA 属性。
- 不确定进度时无法自动判定卡住（没有数值可比），需要调用方自己设 `state="stalled"`；可考虑加 `el.ping()` 表示“仍有数据”。
- 没有 npm 包、没有 TypeScript 类型、没有 React/Vue 包装、没有自动化测试。
- 顶部细条倒挂的蜗牛只有 18px，深色背景下比卡片版弱一些，用户还没确认是否喜欢这个“倒挂”的处理。

## 下一步
- 等用户看 Artifact 反馈：重点问蜗牛图标造型、顶部细条倒挂是否保留、强调色。
- 之后可做：Safari / 真机测试；`light-dark()` 降级；`el.ping()`；打包成 npm 包或 React 包装。
