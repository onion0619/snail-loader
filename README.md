# Snail UI — 蜗牛组件库

以顺时针螺旋为核心图形的零依赖原生 Web Components 组件库，现包含 **28 个组件**：`snail-progress.js`（进度条）与 `snail-ui.js`（20 个图标按钮 + 7 个交互组件）

在线演示：https://snail.oniontnd.com/

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/readme-hero-dark.png">
  <img alt="Snail UI 蜗牛组件库演示页首屏：顶栏主题切换、标题、GitHub 入口与实时进度条" src="docs/screenshots/readme-hero-light.png">
</picture>

- 原生 Web Components，Shadow DOM 隔离，没有任何依赖
- 跟随页面的浅色 / 深色主题与系统的减少动态设置
- 继承 `currentColor`，全系图标统一 `viewBox="0 0 32 20"`、`1.7px` 描边与无底框热区

## 进度条（`snail-progress.js`）

<img alt="五种状态：进行中、进度未知、卡住、完成、出错，每种都有长条和小号两种样子" src="docs/screenshots/readme-states-light.png">

```html
<script src="https://cdn.jsdelivr.net/gh/onion0619/snail-loader@0.3.10/snail-progress.js"></script>
```

也可以直接引入本仓库的 [`snail-progress.js`](snail-progress.js) 与 [`example.html`](example.html) 最小示例

```html
<!-- 长条：标题 brand-assets.zip，进度 45% -->
<snail-progress label="brand-assets.zip" value="45"></snail-progress>

<!-- 小号：只有一只 24px 宽的蜗牛，不带文字，可以放进按钮 -->
<snail-progress variant="spiral" size="24" compact></snail-progress>
```

| 属性 | 说明 |
| --- | --- |
| `variant` | `line`（默认）· `spiral` 小号，只有一只蜗牛 |
| `value` / `max` | 不写 `value` 就是进度未知；`value` 到 `max` 自动完成 |
| `state` | `active` · `stalled` · `complete` · `error` |
| `label` / `detail` | 标题与副文字 |
| `stall-after` | 多少毫秒没有新进度判定为卡住，默认 2000，0 关闭 |
| `size` / `compact` | `spiral` 的宽度；`compact` 不显示文字，文字只给读屏 |
| `motion` | 默认跟随系统；`reduce` 时不转、不爬，只用明暗 |
| `text-stalled` / `text-error` / `text-complete` / `retry-label` | 换掉默认的状态文案 |
| `--snail-scale` | 线型整体缩放；颜色用 `--snail-ink` / `--snail-line` 等 CSS 变量 |

事件：`retry`（点了重试）、`phasechange`（状态变化）

## 图标与交互组件（`snail-ui.js`）

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/readme-icons-dark.png">
  <img alt="Snail UI 20 个图标按钮与 7 个交互组件总览" src="docs/screenshots/readme-icons-light.png">
</picture>

```html
<!-- CDN（或直接引入本仓库的 snail-ui.js） -->
<script src="https://cdn.jsdelivr.net/gh/onion0619/snail-loader@main/snail-ui.js"></script>

<snail-theme size="20"></snail-theme>
<snail-loader size="20" loop></snail-loader>
<snail-copy bare size="18" text="https://snail.oniontnd.com"></snail-copy>
<snail-external bare size="18" href="https://github.com/onion0619/snail-loader"></snail-external>
<snail-password value="snail-2026"></snail-password>
```

- **`size`**：支持 `sm` (`18px`)、`md` (`24px`)、`lg` (`32px`) 或任意数值/CSS 长度
- **`bare`**：移除按钮内边距，便于零冲突嵌入现有 `<button>`、链接或行内文本；配合 `aria-hidden="true"` / `inert` 作为装饰图标时自动禁用指针事件与 `tabindex`，避免重复聚焦
- **`disabled` 与原生 `<form>`**：全部 27 个组件支持 `disabled`；`<snail-password>`、`<snail-otp>`、`<snail-rate>` 实现 `formAssociated`（`ElementInternals`）
- **品牌字形工具**：提供 `SnailUI.renderBrandGlyph(el, width)`，可输出与全系图标描边（`1.7px`）和比例完全一致的静态蜗牛标识
- **后台省电**：`<snail-loader loop>`、`<snail-bell>`、`<snail-stalled>`、`<snail-timer>` 监听 `visibilitychange`，页面切入后台时自动暂停帧循环

| 标签 | 名称 | 形态与说明 |
| --- | --- | --- |
| `<snail-like>` | 点赞 | 无底框图标按钮（`size`/`bare`）：触角底部构筑爱心，激活填充珊瑚红并伴随扩散动效 |
| `<snail-chat>` | 评论 | 无底框图标按钮（`size`/`bare`）：单笔圆润气泡短弧尾尖，右侧切线内旋 |
| `<snail-star>` | 收藏 | 无底框图标按钮（`size`/`bare`）：同源五角星构图，激活填充琥珀金并伴随扩散动效 |
| `<snail-share>` | 分享 | 无底框图标按钮（`size`/`bare`）：螺旋枢纽引出双镂空节点，点击呈成功态涟漪填充 |
| `<snail-theme>` | 主题切换 | 无底框图标按钮（`size`/`bare`）：浅色展开态 ↔ 深色闭壳纯螺旋 |
| `<snail-bell>` | 消息通知 | 无底框图标按钮（`size`/`bare`）：双触角顶端状态点，未读实心红，已读空心描边 |
| `<snail-loader>` | 加载指示 | 无底框图标按钮（`size`/`bare`/`loop`）：24% 弧段旋转，完成态展开演变为 `✓`；`loop` 自动循环演示 |
| `<snail-stalled>` | 阻塞重试 | 无底框图标按钮（`size`/`bare`）：减速转红阻塞并抖动提醒，点击触发重试恢复 |
| `<snail-play>` | 播放控制 | 无底框图标按钮（`size`/`bare`）：开放顺时针旋环内嵌播放/暂停切换 |
| `<snail-mute>` | 静音切换 | 无底框图标按钮（`size`/`bare`）：耳蜗螺旋配呼吸声波，静音态叠加透明遮罩斜线 |
| `<snail-music>` | 音频开关 | 无底框图标按钮（`size`/`bare`）：螺旋音头与八分音符旗尾，播放态高亮并保持舒缓律动 |
| `<snail-power>` | 电源开关 | 无底框图标按钮（`size`/`bare`）：开放顺时针旋环配 12 点钟竖杠，开启态高亮成功绿 |
| `<snail-search>` | 搜索 | 无底框图标按钮（`size`/`bare`）：顺时针螺旋镜圈延伸手柄，点击触发扫描微动效 |
| `<snail-location>` | 定位 | 无底框图标按钮（`size`/`bare`）：单笔对称水滴坐标针 + 切线内旋，点击落针弹跳反馈 |
| `<snail-history>` | 历史记录 | 无底框图标按钮（`size`/`bare`）：开放螺旋回溯表盘，点击执行逆时针快转 |
| `<snail-user>` | 账户 | 无底框图标按钮（`size`/`bare`）：顺时针螺旋头像与弧形双肩 |
| `<snail-copy>` | 复制 | 无底框图标按钮（`size`/`bare`）：斜叠双蜗牛轮廓 + `aria-live` 提示 |
| `<snail-undo>` | 撤销 | 无底框图标按钮（`size`/`bare`）：螺旋外圈延展 `↩` 箭头，点击弹性回卷 |
| `<snail-external>` | 外部链接 | 无底框图标按钮（`size`/`bare`/`href`/`target`）：颈部 `45°` 延展为 `↗`，支持原生跳转、可取消的 `open` 事件与 `launch()` 动效 |
| `<snail-top>` | 返回顶部 | 无底框图标按钮（`size`/`bare`）：颈部向上延展为箭头，支持 `auto-scroll` 平滑回顶 |
| `<snail-password>` | 密码输入框 | 可切换明密文的密码输入组件，支持 `width: 100%` / `name` / `disabled` |
| `<snail-otp>` | 验证码输入框 | 连续基线四位一次性验证码组件，输满卷入居中校验，支持 `width: 100%` / `name` / `disabled` |
| `<snail-hold>` | 长按确认 | `42px` 防误触确认按钮，波浪步态推进并实时显示百分比，支持 `disabled` |
| `<snail-delete>` | 长按删除 | `42px` 防误触删除按钮，沿基线展开重卷为警示红螺旋并支持撤销 |
| `<snail-rate>` | 评分 | 五档离散圆点评分组件，滑块形态随分值演进，支持键盘导航与原生表单提交 |
| `<snail-details>` | 折叠面板 | `42px` 折叠容器配 2.2 圈螺旋指示器，展开沿基线舒展为短横线 |
| `<snail-timer>` | 倒计时器 | 开放式螺旋盘香倒计时组件（默认 5 秒），支持暂停、继续、重置与后台自动降频 |

## 仓库结构

- [`snail-progress.js`](snail-progress.js)：进度条组件（`<snail-progress>`，`line` / `spiral` 两种形态）
- [`snail-ui.js`](snail-ui.js)：20 个图标按钮与 7 个交互组件（含 `SnailUI.renderBrandGlyph`）
- [`index.html`](index.html)：Snail UI 统一组件库官网与实时演示页（无构建步骤）
- [`example.html`](example.html)：开箱即用的最小示例页

## 浏览器

用到了 CSS `light-dark()`，需要 Chrome 123+、Safari 17.5+、Firefox 120+ 这一代较新的浏览器

## 许可证

[MIT](LICENSE)：可以免费用在个人或商业项目里，也可以修改、再发布，保留版权声明即可
