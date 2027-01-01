# Snail UI（蜗牛组件库 / snail-loader）

以顺时针螺旋为核心图形的零依赖原生 Web Components 组件库，包含 **28 个组件**：`<snail-progress>`（`snail-progress.js`）以及 20 个图标按钮 + 7 个交互组件（`snail-ui.js`）。

当前方向 v0.3（2026-11-30 用户定）：**极简，但要有蜗牛元素；不要页面顶部细条**。
v0.1（克制线条图标）被嫌“设计感不够、icon 不好看”；v0.2（凝胶蜗牛 + 珍珠母壳 + 擦雾）太花，被要求回到极简。
现在是“一笔蜗牛”：一根细线往前走，线头卷成螺旋壳、抬起头和两根带小圆点的触角，黑白单线。

核心对应关系（改设计时必须保留）：
- 身后的线 = 已完成的进度（均匀实线，不做渐隐——用户嫌渐隐/变淡的线难看）
- 蜗牛（线头卷成的螺旋壳 + 头 + 触角）始终在进度前端，和进度线是同一笔、同色同粗
- 没有新进度 = 卡住：触角收起，壳上的螺旋转起来（一道缺口沿螺旋流动）
- 进度未知：一小段线带着蜗牛往前爬，螺旋慢慢转
- 完成：**不停下，继续往前爬，从线的尽头爬出去**（轨道右边界把它裁掉），身后留下一根完整的绿色线。2026-11-30 用户在四个方案里选定。已否掉：各部件分别淡出、往起点回滚铺平、往尽头卷紧收进线头；回到壳里 / 变成对勾 / 点头淡出三个落选方案已删除（代码在提交 `c08666f`）
- 出错：线和蜗牛一起褪成灰色（仍是实线），蜗牛缩进壳里、轻轻摇一下；红色只用在文字上；给“重试”。用户否掉了“红壳”“红色断线符号 + 虚线”
- 线只走到“宽度 − 4px”，给蜗牛的头和触角留位置，到 100% 时不被裁掉
- 小号 spiral：螺旋按进度从外往里画，画满后补上身体和触角

## 入口
- 当前状态与下一步：`docs/CURRENT.md`
- 决策记录：`docs/DECISIONS.md`

## 结构
- `snail-progress.js`：进度条组件本体（Shadow DOM + 内联 SVG，样式内联，单文件可直接复制使用）；两种形态 `line`（默认）/ `spiral`。蜗牛字形在 32×20 网格、线宽 1.5，壳是代码生成的等距螺旋
- `snail-ui.js`：20 个图标按钮与 7 个交互组件（统一 `viewBox="0 0 32 20"`、`1.7px` 描边、无底框热区、`size` / `bare` / `disabled` 支持，含 `SnailUI.renderBrandGlyph` 静态标识助手与 `<snail-external href>`）
- `icons/`：网站图标（`favicon.svg` 跟随浅色 / 深色，`favicon-32.png`、`favicon-16.png` 给不支持 SVG 图标的浏览器，`apple-touch-icon.png` 180px 带底色），由 `scripts/make-icons.mjs` 生成；图标用的螺旋比组件里的稀一些（1.7 圈、圈距 3.5），16px 下才不糊
- `film/`：宣传片「手机拍屏幕」。`record.mjs` 用虚拟时钟逐帧录网站（1440×900、2 倍像素、60fps，带每帧蜗牛位置）→ `footage/`；`film.html` + `camera.js` 是 WebGL 渲染器：把录像当成 2880×1800 物理像素的显示器，按 RGB 子像素逐点取样（缩小时自然出现摩尔纹）、景深、运动模糊、镜头畸变 / 色差 / 噪点；`render.mjs` 出片（`--check` 检查是否拍到屏幕外、`--motion` 看运镜速度曲线、`--stills` 出关键帧）；`sound.py` 合成声音（用 `film/.venv` 里的 scipy）。`footage/`、`frames/`、`out/`、`.venv/` 不进 Git
- `README.md`：给公开仓库访客看的说明（引入方式、全部 28 个组件列表、仓库结构）
- `index.html`：Snail UI 统一组件库官网与实时演示页（960px 单栏、黑白单色、细线分隔）：进度条实时演示 + 五种状态 + 20 个图标按钮 + 7 个交互组件 + 8 个场景示例 + 快速接入与组件 API 弹窗
- `example.html`：给使用者的最小示例页（覆盖进度条与图标组件，README 里链接它）
- `scripts/build-artifact.sh <输出目录>`：生成发布到 claude.ai Artifact 的版本（去掉文档外壳，复制组件）；发布时带上附带文件 `snail-progress.js`，不需要声明任何能力
- `scripts/shoot.mjs <index.html 绝对路径> <输出目录>`：无头 Chrome + CDP 截图（明暗、手机宽度、减少动态、各模拟阶段）
- `scripts/readme-shots.mjs`：重新拍 README 用的高清截图（2 倍像素 PNG：首屏浅色 / 深色、五种状态），拍前把进度线反光停在线外；页面有可见改动时一起更新
- `scripts/speed.mjs <index.html 绝对路径>`：测首屏蜗牛速度的均匀度（变异系数、近乎停住的帧数）
- `docs/screenshots/`：只放 README 用的高清截图（`readme-*.png`，由 `scripts/readme-shots.mjs` 生成）；验收截图留在本地临时目录，不提交

本地预览：直接用浏览器打开 `index.html` 即可（无构建步骤）。

## 规则
- 不引入框架或构建工具；组件保持单文件、无依赖。
- 颜色全部走 CSS 变量（`--snail-*`），默认值用 `light-dark()` 跟随页面 `color-scheme`。保持黑白单色，只有完成（绿）和出错（红）用语义色。
- 不做页面顶部细条（用户明确不要）。
- 演示页全站不用句号“。”；不提供“动效 / 减少动态”切换（组件仍自动跟随系统的减少动态设置）；大标题是“蜗牛组件库”。
- 进度未知时蜗牛匀速慢爬（linear 7s 一趟），不要缓入缓出——中段加速会让人晕、看不清轨迹。
- 动效只用缓入缓出，不弹跳；进度用“速度跟随”插值（想要的速度 = 差值 ÷ 0.8 秒，再 0.5 秒低通），进度一块块到达时也近似匀速——不要换回每块都加速刹车的弹簧；任何新动效都要在 `prefers-reduced-motion` / `motion="reduce"` 下有静态或透明度替代。
- 无障碍：进度语义放在 Shadow DOM 内的 `role="progressbar"` 元素上（不放宿主上，因为 progressbar 的子元素会被当成纯展示，“重试”按钮会读不到）；不确定进度时去掉 `aria-valuenow`。
- 改完视觉后跑 `scripts/shoot.mjs`（输出到临时目录）看明暗两套和 390px 宽度；页面有可见改动时再跑 `scripts/readme-shots.mjs` 更新 README 截图。
- Artifact 链接：https://claude.ai/artifact/Y2DZejY9xy1tUdKCmBPg4T（更新时用同一链接重新发布）。
- **在线演示（GitHub Pages）**：https://snail.oniontnd.com/ （自定义域名，根目录 `CNAME` 文件；DNS 在 Cloudflare：`snail` CNAME → `onion0619.github.io`，必须“仅 DNS”不走代理，否则 GitHub 发不了证书；旧地址 onion0619.github.io/snail-loader/ 会自动跳转；`oniontnd.com` 已在 GitHub 账号里做了 Pages 域名验证，Cloudflare 上的 TXT 记录 `_github-pages-challenge-onion0619` 要一直保留，删了会失去验证），从 `main` 分支根目录发布（`index.html` + `snail-progress.js` + `snail-ui.js`，`.nojekyll` 跳过 Jekyll）；推送 `main` 后自动更新。
- **公开仓库**：https://github.com/onion0619/snail-loader（公开，默认分支 `main`）。别人用 jsDelivr 一行引用：`https://cdn.jsdelivr.net/gh/onion0619/snail-loader@0.3.10/snail-progress.js`。
- **发新版本**：改了 `snail-progress.js` 后，在 `main` 上打新标签（如 `v0.3.10`）并推送标签，再把 README 里的版本号改掉；已发布的标签不要移动或删除（别人的网站钉在那个版本上）。推送仍要用户说“提交/同步到仓库”。

- **提交身份**：本仓库本地配置了 `user.name=oniontnd`、`user.email=157449360+onion0619@users.noreply.github.com`（GitHub 隐私邮箱），这样 GitHub 能把提交认到用户账号上。不要改回或用别的邮箱提交。
