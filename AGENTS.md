# snail-loader（蜗牛加载进度条）

把“缓冲中的蜗牛”做成网站可用的加载进度组件：原生 Web Component `<snail-progress>`，无框架依赖。

v0.2 起的方向（用户 2026-11-30 否掉了 v0.1 的“克制线条图标”版，要求跳出传统进度条、要抓眼球）：
一只**俯视**的半透明凝胶蜗牛，背着**珍珠母贝壳**（对数螺线、锥形渐变虹彩），在屏幕上爬。

核心对应关系（改设计时必须保留）：
- 爬过的地方 = 已完成的进度（虹彩黏液轨迹；reveal 形态里是被擦掉的雾）
- 蜗牛始终在进度前端，移动时有腹足波和身体伸缩
- 没有新进度 = 卡住：蜗牛缩回壳里、触角收起，壳上的螺纹亮起一道向壳顶流动的光
- 进度未知：蜗牛一直慢慢爬，螺纹上的光慢慢流
- 完成：爬到尽头缩进壳里离开；出错：缩进壳里、壳褪成灰色，给“重试”
- 壳生长形态：壳按真实方式从壳顶一圈圈长出来，长满 = 100%

## 入口
- 当前状态与下一步：`docs/CURRENT.md`
- 决策记录：`docs/DECISIONS.md`

## 结构
- `snail-progress.js`：组件本体（Shadow DOM + Canvas 绘制蜗牛，样式内联，单文件可直接复制使用）；四种形态 `card` / `bar` / `shell` / `reveal`
- `index.html`：演示页（擦雾揭示首屏 + 模拟网络控制区 + 五种状态 × 三种形态矩阵 + 用法）；演示图片是页面里程序生成的黄昏山景
- `scripts/build-artifact.sh <输出目录>`：生成发布到 claude.ai Artifact 的版本（去掉文档外壳）
- `scripts/shoot.mjs <index.html 绝对路径> <输出目录>`：无头 Chrome + CDP 截图（明暗、手机宽度、减少动态、各模拟阶段）
- `docs/screenshots/`：最近一次验收截图（JPG，压缩过）

本地预览：直接用浏览器打开 `index.html` 即可（无构建步骤）。

## 规则
- 不引入框架或构建工具；组件保持单文件、无依赖。
- 颜色全部走 CSS 变量（`--snail-*`），默认值用 `light-dark()` 跟随页面 `color-scheme`。
- 动效只用缓入缓出，不弹跳（进度用临界阻尼弹簧）；任何新动效都要在 `prefers-reduced-motion` / `motion="reduce"` 下有静态或透明度替代。
- 无障碍：进度语义放在 Shadow DOM 内的 `role="progressbar"` 元素上（不放宿主上，因为 progressbar 的子元素会被当成纯展示，“重试”按钮会读不到）；不确定进度时去掉 `aria-valuenow`。
- 改完视觉后跑 `scripts/shoot.mjs` 看明暗两套和 390px 宽度，再更新 `docs/screenshots/`（转 JPG 再提交）。
- 屏幕外的组件不画（IntersectionObserver）；截整页时要把视口拉到整页高度，脚本已这样做。
- Artifact 链接：https://claude.ai/artifact/Y2DZejY9xy1tUdKCmBPg4T（更新时用同一链接重新发布）。
