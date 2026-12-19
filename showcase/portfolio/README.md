# Portfolio 入口页

静态作品集入口页：串联三个项目、共享设计系统与工程实践。纯 HTML + CSS + 一个 ES 模块，不引入框架与构建步骤。

## 打开方式

在仓库根目录执行以下命令后访问 http://127.0.0.1:4170/ 。

```bash
pnpm install
pnpm --filter @showcase/admin-vue exec vite ../../portfolio --host 127.0.0.1 --port 4170 --strictPort
```

作品集可独立静态托管。在本机使用“打开应用”入口时，需先按根目录 README 启动三个应用。静态托管会显示本地运行说明。

可选的产物链接（同样需要先构建）：

- Storybook：`pnpm --filter @showcase/ui-vue build-storybook` → `packages/ui-vue/storybook-static/index.html`
- 令牌文档页：`packages/tokens/dist/tokens.html`

## 截图

截图由 `portfolio/scripts/capture.mjs` 生成，它复用各应用自带的 `@playwright/test`（通过 `createRequire` 从应用的 `node_modules` 解析），因此不需要给工作区新增依赖。

```bash
# 1. 启动目标应用（示例：agent-nuxt 的生产构建）
pnpm --filter @showcase/agent-nuxt run build
HOST=127.0.0.1 PORT=4179 NUXT_MOCK_SPEED=0 node apps/agent-nuxt/.output/server/index.mjs

# 2. 另一个终端里截图
node portfolio/scripts/capture.mjs agent-nuxt http://127.0.0.1:4179 portfolio/assets

# 3. 停止应用
```

`console-react` 与 `admin-vue` 同理（先 `pnpm run dev:console` / `pnpm run dev:admin`，再把对应地址传给脚本）。脚本会按应用内置的流程等待关键元素出现后再截图，输出到 `portfolio/assets/`。

浏览器安装：`pnpm --filter @showcase/console-react exec playwright install chromium`；默认 CDN 不可达时加 `PLAYWRIGHT_DOWNLOAD_HOST=https://npmmirror.com/mirrors/playwright`。

## 结构

| 文件                    | 说明                                             |
| ----------------------- | ------------------------------------------------ |
| `index.html`            | 页面结构：项目卡片、设计系统、工程实践、运行命令 |
| `styles.css`            | 样式，全部来自 `@showcase/tokens` 的 CSS 变量     |
| `main.js`               | 主题切换（持久化）与命令复制按钮                 |
| `assets/*.png`          | 三个应用的真实截图                               |
| `scripts/capture.mjs`   | 截图脚本                                         |
