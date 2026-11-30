# snail-loader（蜗牛加载进度条）

把“缓冲中的蜗牛”做成网站可用的加载进度条组件：原生 Web Component `<snail-progress>`，无框架依赖。视觉是克制的产品 UI 风格（参考 Linear / Vercel / Apple），不做卡通。

核心对应关系（改设计时必须保留）：
- 已填充部分 = 蜗牛爬过留下的轨迹（尾部略淡，确定进度时有一道缓慢流过的高光）
- 蜗牛图标（圆壳 + 螺旋 + 一段身体线）始终在进度前端
- 一段时间没有新进度 = 卡住：蜗牛停下，螺旋换成旋转的加载弧
- 进度未知：螺旋持续慢慢转
- 完成：蜗牛走到尽头后收起，轨迹变完成色

## 入口
- 当前状态与下一步：`docs/CURRENT.md`
- 决策记录：`docs/DECISIONS.md`

## 结构
- `snail-progress.js`：组件本体（Shadow DOM，样式内联，单文件可直接复制使用）
- `index.html`：演示页（全部状态 × 两种规格 + 模拟网络控制区）
- `scripts/build-artifact.sh <输出目录>`：生成发布到 claude.ai Artifact 的版本（去掉文档外壳）
- `scripts/shoot.mjs <index.html 绝对路径> <输出目录>`：无头 Chrome + CDP 截图（明暗、手机宽度、减少动态、各模拟阶段）
- `docs/screenshots/`：最近一次验收截图

本地预览：直接用浏览器打开 `index.html` 即可（无构建步骤）。

## 规则
- 不引入框架或构建工具；组件保持单文件、无依赖。
- 颜色全部走 CSS 变量（`--snail-*`），默认值用 `light-dark()` 跟随页面 `color-scheme`。
- 动效只用缓入缓出，不弹跳；任何新动效都要在 `prefers-reduced-motion` / `motion="reduce"` 下有静态或透明度替代。
- 无障碍：进度语义放在 Shadow DOM 内的 `role="progressbar"` 元素上（不放宿主上，因为 progressbar 的子元素会被当成纯展示，“重试”按钮会读不到）；不确定进度时去掉 `aria-valuenow`。
- 改完视觉后跑 `scripts/shoot.mjs` 看明暗两套和 390px 宽度，再更新 `docs/screenshots/`。
- Artifact 链接：https://claude.ai/artifact/Y2DZejY9xy1tUdKCmBPg4T（更新时用同一链接重新发布）。
