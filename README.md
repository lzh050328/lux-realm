<div align="center">

# 鹿境 · LUX Realm

**Canvas 2D · Vue 3 · TypeScript · Vite**

[在线体验 3D 星环展台](https://lzh050328.github.io/lux-realm/) · [知序](https://lzh050328.github.io/lux-realm/apps.html#tasks) · [天枢](https://lzh050328.github.io/lux-realm/apps.html#monitor) · [云台](https://lzh050328.github.io/lux-realm/apps.html#orders)

[应用预览](#应用预览) · [本地运行](#本地运行) · [交互示例](#交互示例) · [测试与构建](#测试与构建)

</div>

[![鹿境首页，展示 3D 架构星环和交互展台](docs/home.png)](docs/home.png)

## 应用预览

拖动首页的星环可以旋转视角，选择下方的应用按钮可切换展台。首页保留原版的六张实屏、技术说明和四套主题。点击展台的「打开知序」「打开天枢」或「打开云台」进入鹿境的交互演示。下表展示三个可操作的应用，点击截图查看原图。

| 知序 · AI 任务协作平台 | 天枢 · 实时数据指挥舱 | 云台 · 运营管理中心 |
| :--- | :--- | :--- |
| [![知序的任务步骤、审批草稿和费用记录](docs/tasks.png)](docs/tasks.png) | [![天枢的服务指标、趋势曲线和时间轴](docs/monitor.png)](docs/monitor.png) | [![云台的订单统计、筛选条件和订单列表](docs/orders.png)](docs/orders.png) |
| 拆分任务，审批前修订草稿，追踪每一步的费用。 | 切换五个服务，定位延迟告警，回放最近 90 秒。 | 在十万条订单中检索，切换角色处理退款。 |
| [任务界面](src/Tasks.vue) · [审批规则](src/tasks.ts) | [监控界面](src/Monitor.vue) · [采样算法](src/telemetry.ts) | [订单界面](src/Orders.vue) · [角色权限](src/orders.ts) |

> **演示范围**　应用在浏览器内使用模拟数据，无需 API 密钥。知序按模板和标点规则生成清单，未接入大模型或飞书。云台的角色切换用于演示前端权限，未接入服务端鉴权或支付系统。所有发送、计费和退款均为模拟操作。

## 本地运行

准备 Node.js 24 或更高版本和 npm，在终端中执行以下命令。

```sh
git clone https://github.com/lzh050328/lux-realm.git
cd lux-realm
npm ci
npm run dev
```

服务启动后，打开 [鹿境首页](http://127.0.0.1:4180/) 或直接进入 [知序](http://127.0.0.1:4180/#tasks)、[天枢](http://127.0.0.1:4180/#monitor)、[云台](http://127.0.0.1:4180/#orders)。这些地址仅在本机服务运行时可用。

任务、订单变更和外观偏好保存在当前浏览器的本地存储中。建议使用示例数据，避免录入敏感信息。

## 交互示例

### 知序 · 审批被驳回后，费用如何变化？

1. 打开示例经营周报，前三步已完成，累计费用为 **0.48 元**。
2. 点击「驳回」，编辑并保存草稿，再点击「重新提交审批」。此时仍为 **0.48 元**。
3. 点击「批准并模拟发送」，最后一步增加 0.08 元，累计 **0.56 元**。刷新页面可查看已保存的交付记录。

费用按整数分累计。审批和重提不会重复执行已完成的步骤。还可以用 0.30 元预算创建自定义任务，观察预算不足时如何暂停、追加预算和继续执行。

[查看任务状态机](src/tasks.ts) · [查看计费与审批测试](tests/tasks.test.mjs)

### 天枢 · 从一条告警定位延迟峰值

1. 选择「库存中心」，点击下方告警的「定位采样点」。
2. 页面进入回放模式，曲线切换到响应延迟。拖动时间轴，比较告警前后各服务的延迟。
3. 点击「返回实时」，恢复每秒更新。

采样值由服务编号和时间共同决定。相同服务在同一秒的数值可以复现，便于核对图表、状态列表和告警记录。延迟达到 250 毫秒时触发告警。

[查看采样与折线计算](src/telemetry.ts) · [查看回放一致性测试](tests/monitor.test.mjs)

### 云台 · 一笔退款需要哪些角色？

1. 以「运营」身份搜索订单 `LX8600000`，打开详情并申请退款。
2. 切换到「访客」查看同一笔订单，确认只能查看记录。
3. 切换到「审核员」，在详情中同意退款或驳回申请。核对列表状态、净成交金额和操作记录。

应用在内存中生成十万条订单，先筛选和汇总，再按每页十条渲染。浏览器只持久化订单变更记录。提交操作时会再次校验角色与订单状态，防止重复退款。

[查看订单筛选和审批规则](src/orders.ts) · [查看角色与退款测试](tests/orders.test.mjs)

## 测试与构建

```sh
npm test
npm run build
npm run test:browser
```

| 命令 | 用途 |
| --- | --- |
| `npm test` | 使用 Node.js 内置测试运行器检查任务状态、费用、采样、筛选与退款规则。 |
| `npm run check` | 使用 `vue-tsc` 单独检查 TypeScript 和 Vue 模板类型。 |
| `npm run build` | 先检查类型，再由 Vite 将静态文件生成到 `release/`。 |
| `npm run test:browser` | 对构建产物执行 [Playwright 浏览器测试](tests/browser.mjs)，验证关键操作及 320、390、768、1024 像素宽度下的布局。 |
| `npm run preview` | 手动预览构建产物，默认地址为 [本机 4181 端口](http://127.0.0.1:4181/)。 |

浏览器测试需要本机安装 Chrome，也可以将环境变量 `BROWSER_CHANNEL` 设为 `msedge` 使用 Edge。测试会自行启动并关闭预览服务，请保持 4181 端口空闲。

<details>
<summary>更新截图与发布静态站点</summary>

构建后运行以下命令，浏览器测试会将四张截图写入 `docs/`。

```sh
npm run test:browser -- --capture
```

将最新构建的 `release/` 目录内容上传到静态托管服务即可发布。[Vite 配置](vite.config.ts) 使用相对资源路径，[页面导航](src/site.ts) 使用哈希路由，支持子目录部署。

</details>

## 设计来源

首页直接复用了 Lihang Qin 的 [Frontend Showcase 原版展台](https://github.com/qlheric/frontend-showcase/tree/9d903b717db65b2d21a57684bd07584efa20af67/portfolio) 中的 HTML、样式表、交互脚本和六张应用截图。鹿境调整了项目名称、链接、说明和本地运行命令，并修复了减少动态效果时的画布重绘。

展台中的原版截图与技术说明保留了原项目的界面和技术栈。通过 [应用入口](apps.html) 打开的三个 Vue 应用是鹿境独立实现的前端演示，使用模拟数据。README 中的四张图来自鹿境的生产预览。
