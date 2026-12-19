# 鹿境 · LUX Realm

[在线作品集](https://lzh050328.github.io/lux-realm/) · [知序](https://lzh050328.github.io/lux-realm/agent/) · [天枢](https://lzh050328.github.io/lux-realm/monitor/) · [云台](https://lzh050328.github.io/lux-realm/admin/)

玻璃鹿首页、实屏切换与三款交互应用。当前版本恢复了新建仓库前已调整名称和浅色风格的整套项目。

![鹿境玻璃鹿首页](docs/home.png)

| 知序 · AI 任务协作平台 | 天枢 · 实时数据指挥舱 | 云台 · 运营管理中心 |
| --- | --- | --- |
| [![知序对话工作台](docs/tasks.png)](docs/tasks.png) | [![天枢实时数据大屏](docs/monitor.png)](docs/monitor.png) | [![云台仪表盘](docs/orders.png)](docs/orders.png) |
| Nuxt 4、Vue 3、Pinia、Vue Flow、Three.js | React 19、Web Worker、ECharts、Three.js | Vue 3、Pinia、TanStack、ECharts、MSW |
| 流式回答、工具记录、代码高亮、会话保存、七节点工作流 | 实时事件、3D 拓扑、服务筛选、时间回放、主题与密度切换 | 仪表盘、十万行虚拟订单表、审批表单、角色权限与中英切换 |

首页可切换应用和子视图，点击截图全屏查看。点击「打开知序」「打开天枢」「打开云台」进入对应应用。默认使用浅色外观，也可切换深色。

## 本地运行

需要 Node.js 24+、npm 和 pnpm 11.22.0。

```sh
git clone https://github.com/lzh050328/lux-realm.git
cd lux-realm
npm ci
pnpm --dir showcase install --frozen-lockfile
npm run dev
```

本地开发使用四个服务，首页会打开相应开发端口。

| 服务 | 本地地址 |
| --- | --- |
| 鹿境首页 | http://127.0.0.1:4170/ |
| 知序 | http://127.0.0.1:3000/ |
| 天枢 | http://127.0.0.1:5174/ |
| 云台 | http://127.0.0.1:5173/ |

## 体验路径

- **知序**进入对话页，选择一个示例或输入工作流问题。生成后展开工具记录查看参数和结果。可停止生成、重新生成并刷新恢复会话。在工作流页运行示例，观察通过和复核分支的状态，也可调整阈值。
- **天枢**在 3D 拓扑或服务筛选中选择范围，观察图表和事件表联动。暂停数据流，拖动时间轴回放，再恢复实时。窄屏下可滚动查看筛选项。
- **云台**查看仪表盘，进入订单页体验十万行虚拟滚动、排序、列筛选和详情。进入审批页查看动态表单，切换角色和语言，比较操作权限。

## 项目结构

当前页面与三个应用的源码位于 `showcase/`，发布入口为 `scripts/build-pages.mjs`。

| 路径 | 用途 |
| --- | --- |
| [showcase/portfolio](showcase/portfolio) | 玻璃鹿首页、实屏预览、主题与灯箱 |
| [showcase/apps/agent-nuxt](showcase/apps/agent-nuxt) | 知序工作台与模拟对话服务 |
| [showcase/apps/console-react](showcase/apps/console-react) | 天枢数据大屏与 Worker |
| [showcase/apps/admin-vue](showcase/apps/admin-vue) | 云台运营后台、表格和表单 |
| [showcase/packages](showcase/packages) | 共享设计变量和无障碍组件 |
| [scripts/verify-pages.mjs](scripts/verify-pages.mjs) | 静态发布版本的浏览器交互检查 |

## 检查与构建

```sh
npm test
npm run check
npm run build
npm run test:browser
```

构建产物生成到 `release/pages/`。执行 `npm run preview` 后，可在 http://127.0.0.1:4191/lux-realm/ 查看生产版本。浏览器检查使用本机 Chrome，会自动启动并关闭独立的 4192 端口。加上 `-- --capture` 可更新本页截图。

```sh
npm run test:browser -- --capture
```

## GitHub Pages 运行方式

Pages 发布纯静态文件。知序在此模式中使用浏览器内的流式适配器，直接复用原服务端的模拟回答计划和 SSE 编码，保留原来的对话界面、工具记录和逐步输出。云台和天枢使用原项目的 MSW 模拟数据、Worker 和前端逻辑。

本地开发仍可运行知序的 Nuxt 服务端接口。未配置真实大模型、飞书或支付服务。所有对话、执行结果与业务数据均为演示，请使用示例内容。

## 来源说明

本仓库的首页与三个应用直接复用自 [Lihang Qin / Frontend Showcase](https://github.com/qlheric/frontend-showcase)，保留项目来源。当前界面基于新建本仓库前保存的版本，包含鹿境、知序、天枢、云台的名称与浅色风格调整。玻璃鹿主视觉由 AI 生成，README 截图来自当前静态生产预览。

本次适配涉及静态站点子路径、后台哈希路由、Service Worker 地址、知序浏览器流式模拟和必要的类型检查修复。原组件布局和主要交互沿用保存的代码。
