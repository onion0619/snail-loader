# 蜗牛进度条 snail-progress

一根线、一个螺旋、两根触角，身后的线是走过的进度

网络卡住时，蜗牛收起触角，壳上的螺旋转起来；走完了，它从线的尽头爬出去

在线演示：https://onion0619.github.io/snail-loader/

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/readme-hero-dark.png">
  <img alt="蜗牛进度条演示页首屏：大标题、GitHub 入口、正在上传的进度条" src="docs/screenshots/readme-hero-light.png">
</picture>

- 原生 Web Component，单个 js 文件，没有任何依赖
- 五种状态：进行中、进度未知、卡住（自动判定）、完成、出错（带重试）
- 跟随页面的浅色 / 深色，跟随系统的减少动态设置
- 读屏支持：`role="progressbar"`，进度未知时去掉 `aria-valuenow`，状态变化会播报

## 五种状态

<img alt="五种状态：进行中、进度未知、卡住、完成、出错，每种都有长条和小号两种样子" src="docs/screenshots/readme-states-light.png">

## 一行引入

```html
<script src="https://cdn.jsdelivr.net/gh/onion0619/snail-loader@0.3.9/snail-progress.js"></script>
```

也可以下载 [`snail-progress.js`](snail-progress.js) 放进自己的网站，再用 `<script src="snail-progress.js"></script>` 引入

## 用法

```html
<!-- 长条：标题 brand-assets.zip，进度 45% -->
<snail-progress label="brand-assets.zip" value="45"></snail-progress>

<!-- 小号：只有一只 24px 宽的蜗牛，不带文字，可以放进按钮 -->
<snail-progress variant="spiral" size="24" compact></snail-progress>
```

```js
const p = document.querySelector('snail-progress');
p.value = 72;          // 进行中，蜗牛爬到 72%
p.value = null;        // 进度未知
p.state = 'error';     // 出错；也可以是 stalled 卡住、complete 完成
p.addEventListener('retry', startUpload);   // 用户点“重试”时要做的事
```

可以直接打开 [`example.html`](example.html) 看一个能跑的最小例子

## 属性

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

## 浏览器

用到了 CSS `light-dark()`，需要 Chrome 123+、Safari 17.5+、Firefox 120+ 这一代较新的浏览器；目前只在 Chrome 里完整测过

## 许可证

[MIT](LICENSE)：可以免费用在个人或商业项目里，也可以修改、再发布，保留版权声明即可
