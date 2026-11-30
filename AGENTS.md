# snail-loader（蜗牛加载进度条）

把“缓冲中的蜗牛”做成网站可用的加载进度组件：原生 Web Component `<snail-progress>`，无框架依赖。

当前方向 v0.3（2026-11-30 用户定）：**极简，但要有蜗牛元素；不要页面顶部细条**。
v0.1（克制线条图标）被嫌“设计感不够、icon 不好看”；v0.2（凝胶蜗牛 + 珍珠母壳 + 擦雾）太花，被要求回到极简。
现在是“一笔蜗牛”：一根细线往前走，线头卷成螺旋壳、抬起头和两根带小圆点的触角，黑白单线。

核心对应关系（改设计时必须保留）：
- 身后的线 = 已完成的进度（越往后越淡）
- 蜗牛（线头卷成的螺旋壳 + 头 + 触角）始终在进度前端，和进度线是同一笔、同色同粗
- 没有新进度 = 卡住：触角收起，壳上的螺旋转起来（一道缺口沿螺旋流动）
- 进度未知：一小段线带着蜗牛往前爬，螺旋慢慢转
- 完成：蜗牛把自己擦掉，只留一根完整的线；出错：线变红、触角收起，给“重试”
- 小号 spiral：螺旋按进度从外往里画，画满后补上身体和触角

## 入口
- 当前状态与下一步：`docs/CURRENT.md`
- 决策记录：`docs/DECISIONS.md`

## 结构
- `snail-progress.js`：组件本体（Shadow DOM + 内联 SVG，样式内联，单文件可直接复制使用）；两种形态 `line`（默认）/ `spiral`。蜗牛字形在 32×20 网格、线宽 1.5，壳是代码生成的等距螺旋
- `index.html`：极简演示页（760px 单栏、黑白、1px 细线分隔）：实时演示 + 模拟网络文字按钮 + 五种状态 + 用法
- `scripts/build-artifact.sh <输出目录>`：生成发布到 claude.ai Artifact 的版本（去掉文档外壳）
- `scripts/shoot.mjs <index.html 绝对路径> <输出目录>`：无头 Chrome + CDP 截图（明暗、手机宽度、减少动态、各模拟阶段）
- `docs/screenshots/`：最近一次验收截图（JPG，压缩过）

本地预览：直接用浏览器打开 `index.html` 即可（无构建步骤）。

## 规则
- 不引入框架或构建工具；组件保持单文件、无依赖。
- 颜色全部走 CSS 变量（`--snail-*`），默认值用 `light-dark()` 跟随页面 `color-scheme`。保持黑白单色，只有完成（绿）和出错（红）用语义色。
- 不做页面顶部细条（用户明确不要）。
- 动效只用缓入缓出，不弹跳（进度用临界阻尼弹簧）；任何新动效都要在 `prefers-reduced-motion` / `motion="reduce"` 下有静态或透明度替代。
- 无障碍：进度语义放在 Shadow DOM 内的 `role="progressbar"` 元素上（不放宿主上，因为 progressbar 的子元素会被当成纯展示，“重试”按钮会读不到）；不确定进度时去掉 `aria-valuenow`。
- 改完视觉后跑 `scripts/shoot.mjs` 看明暗两套和 390px 宽度，再更新 `docs/screenshots/`（转 JPG 再提交）。
- Artifact 链接：https://claude.ai/artifact/Y2DZejY9xy1tUdKCmBPg4T（更新时用同一链接重新发布）。
