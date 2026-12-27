# Resets.Page — AI 额度重置追踪

[English](./README.md) | **简体中文**

所有 AI 重置，一页掌握。

[Resets.Page](https://resets.page/?lang=zh) 将 AI 使用额度重置公告、历史记录和提醒整合到一个面板中，提供 OpenAI Codex、Anthropic Claude、Google Gemini 和 xAI Grok 的平台视图。本仓库为网站的 React + TypeScript 前端。

**[访问网站](https://resets.page/?lang=zh)** ·
[重置历史](https://resets.page/?lang=zh#history) ·
[重置热力图](https://resets.page/?lang=zh#heatmap) ·
[常见问题](https://resets.page/?lang=zh#faq)

## 功能

- **平台总览：** 切换 Codex、Claude、Gemini 和 Grok，查看最近一次事件、重置次数、平均间隔和最长等待时间。
- **26 周热力图：** 立即重置用橙色、Banked Reset 用紫色，同一天两种都有时显示双色；点击日期查看带类型标签的记录。
- **历史搜索：** 按平台和重置类型筛选记录，搜索事件内容。
- 页脚提供重置归档、重置指南、数据来源和 `llms.txt` 四个入口。
- **时区切换：** 按本地时区或来源时区显示事件时间。
- **浏览器提醒：** 配置兼容后端后，通过 Web Push 订阅新的真实重置记录。
- **多语言和主题：** 默认英文，支持简体中文、繁体中文、日语、韩语、法语、西班牙语、葡萄牙语、俄语，以及浅色和深色主题。
- **本地开发演示：** 无需后端即可使用内置示例数据浏览界面，并在浏览器中保存本地偏好。

## 推文管理后台

访问 `/admin`，输入后端配置的固定密码。按厂商和分析状态筛选，点击推文展开全文、判断理由、证据和可用的中文译文。列表只读，每页 20 条，不使用演示数据。时间按浏览器本地时区显示。

本地使用 `npm run dev` 和后端的 8787 端口代理。生产使用 `resets.page` 与 `api.resets.page`，需要后端完成 `0008_admin.sql` 迁移并配置 `ADMIN_PASSWORD`。管理密码仅保存在后端。

## 如何使用网站

1. 打开 [AI 额度重置追踪网站](https://resets.page/?lang=zh)，在总览中选择平台。
2. 查看最近一次重置、来源链接和数据状态标识。
3. 浏览[重置热力图](https://resets.page/?lang=zh#heatmap)，或在[历史记录](https://resets.page/?lang=zh#history)中搜索过去的事件。
4. 在提醒入口选择“浏览器”，勾选平台并保存，允许浏览器通知。保存后可点击“发送测试通知”验证。
5. 在页头切换语言和主题，在平台操作区切换时间显示方式。

无需注册账号。网站会在浏览器中保存匿名访客 ID，用于访问后端中的个人偏好；清除站点数据会生成新身份，不支持跨设备同步。

### 数据与通知状态

| 平台 / 渠道 | 当前行为 |
| --- | --- |
| OpenAI Codex | 展示 X + LLM 识别的已完成或正在执行的重置公告，并保留旧真实历史 |
| Claude、Gemini、Grok | 展示 X + LLM 识别的已完成或正在执行的重置公告，没有确认记录时显示等待公告 |
| 浏览器通知 | 通过 Web Push 发送新的真实记录；需要后端配置 VAPID 并获得通知权限 |
| Telegram、飞书、钉钉、Slack | 目前仅保存订阅偏好，尚未实现通知发送 |

Codex 记录仅描述 Codex 相关事件，不代表整个 ChatGPT 产品的额度变化。本网站是独立项目，与 OpenAI、Anthropic、Google 和 xAI 无隶属关系。历史事件不能确定个人账号下一次重置的时间。

重置分为两种：立即重置由平台直接清零用量；Banked Reset 是可由用户选择何时使用的手动重置机会。
两种都计入 reset，Banked Reset 在发放时记录，不代表用户已使用。未来计划仍单独展示。

浏览器推送在生产环境需要 HTTPS（本地开发可使用 `localhost`），同时需要浏览器支持和系统通知权限。关闭网页后的接收情况取决于浏览器与操作系统。

## 本地运行

需要 **Node.js 22.12+** 和 npm。

```sh
git clone https://github.com/01stu/resets.page.git
cd resets.page
npm ci
npm run dev
```

打开 **http://localhost:3000**。预览演示界面无需启动后端。

Vite 默认将 `/api` 代理到 `http://127.0.0.1:8787`。后端未启动，或快照请求失败、返回无效数据、超过 3 秒时，界面会自动回退到本地演示数据。演示模式中的点赞和订阅偏好保存在当前浏览器，后端恢复后不会自动上传。点击“同步”或刷新页面可重新尝试连接后端。

### 连接后端

本仓库只包含前端。需要连接兼容 API 时，将 [`.env.example`](./.env.example) 复制为 `.env.local`：

```sh
cp .env.example .env.local
```

设置后端 origin，不要在末尾加 `/api`：

```dotenv
VITE_API_BASE_URL=https://your-api.example.com
```

修改环境变量后重启开发服务器。后端需要通过 CORS 允许前端来源，并允许 `X-Client-Id` 请求头。接口路径见 [`src/services/monitorApi.ts`](./src/services/monitorApi.ts)，请求与响应类型见 [`src/types/monitor.ts`](./src/types/monitor.ts)。

## 构建与检查

| 命令 | 用途 |
| --- | --- |
| `npm run dev` | 启动开发服务器，端口为 3000 |
| `npm run lint` | 执行 TypeScript 类型检查 |
| `npm test` | 测试重置统计、API 行为、浏览器推送、搜索元数据及 Worker |
| `npm run build` | 构建生产资源到 `dist/` |
| `npm run preview` | 用 Wrangler 在 3000 端口预览生产构建和 Worker |
| `npm run deploy` | 构建并部署到 Cloudflare Workers |

检查并预览生产构建：

```sh
npm run lint
npm test
npm run build
npm run preview
```

生产构建默认使用 [`.env.production`](./.env.production) 中的公开 API 地址 `https://api.resets.page`。自行部署时，请在构建前用自己的后端 origin 覆盖 `VITE_API_BASE_URL`。该变量在构建时写入前端，修改后需要重新构建。设为空值时会请求同源的 `/api` 路径。

生产环境同步失败时保留当前真实数据。重新打开页面时优先显示 HTML 中的公开公告，其次读取浏览器最近 24 小时内同步的公开摘要（每个平台最多 5 条，不含访客偏好）。没有真实记录时显示重试入口。生产环境不回退到演示模式，也不会将写入失败报告为成功。

`/assets/` 仅存放带哈希的构建资源，缓存一年。拉丁字体与授权文件随站点发布，其他文字使用系统字体。百度统计在页面加载后的空闲时段启动。

## 公开页面与搜索收录

`npm run build` 预渲染首页、四个产品页（`/codex-reset`、`/claude-reset`、`/gemini-reset`、`/grok-reset`）、重置归档 `/history`、重置指南 `/guides` 和数据来源 `/sources` 的九种语言版本。英文使用无参数的路径，其他语言沿用 `?lang=zh`、`?lang=ru` 等参数。构建后运行 `npm run preview`，即可在关闭 JavaScript 的情况下检查页面。

配置公开的 HTTPS API 地址后，Worker 会在 HTML 中加入近期公告，按 UTC 为有记录的月份动态生成 `/history/YYYY-MM`，并将链接加入 `sitemap.xml`、`llms.txt` 和 `llms-full.txt`。新增月份无需重新构建。归档单独标注社区观察，手动重置机会在发放时计入。没有记录的月份返回 404。接口暂时不可用时，归档返回 503 和 `Retry-After`，指南仍可阅读。

Worker 仅缓存公开的事件时间、平台标识、重置类型、多语言标题、社区观察标记、原帖链接和账号检查时间，有效期为 60 秒。演示数据与访客偏好均不进入缓存。浏览器单独请求当前访客的订阅设置。

关键词样本及上线后的验证方法见[搜索需求与效果核对](./docs/search.zh-CN.md)。

## 部署到 Cloudflare Workers

使用 [`wrangler.jsonc`](./wrangler.jsonc) 一起部署 [`src/worker.ts`](./src/worker.ts) 和 `dist/`。未知路径返回 404。新增平台时，记得将产品路径加入 `assets.run_worker_first`。

1. 按上文配置自己的 API 地址。
2. 修改 `wrangler.jsonc` 中的 `name` 和 `routes`，设置自己的 Worker 名称与域名。也可以删除 `routes`，使用 `workers.dev` 地址。更换公开域名时，同步更新 `src/seo/routes.ts` 里的 `SITE_ORIGIN`、`public/robots.txt` 和 `index.html` 的社交分享图片地址。
3. 登录并部署：

```sh
npx wrangler login
npm run deploy
```

通过 Cloudflare Workers Builds 连接自己的 GitHub fork 时：

| 配置 | 值 |
| --- | --- |
| 生产分支 | `main` |
| 根目录 | 仓库根目录 |
| 构建命令 | `npm run build` |
| 部署命令 | `npx wrangler deploy` |
| 环境变量 `NODE_VERSION` | `22` |
| 环境变量 `VITE_API_BASE_URL` | 自己的后端 origin |

同时在后端 CORS 配置中允许部署后的前端来源。

## 项目结构

```text
src/
  components/    总览、热力图、历史记录、SEO 元数据和提醒组件
  data/          内置演示平台和事件数据
  i18n/          九种语言的翻译
  seo/           产品路径、多语言指南、元数据及相关测试
  services/      API 客户端、本地演示适配器和浏览器推送
  types/         共用 TypeScript 数据类型
  utils/         重置统计、筛选和日期工具
  worker.ts      语言路由和公开公告
scripts/         生成页面 HTML、站点地图和供 AI 阅读的资料
public/          Service Worker、图标及 robots.txt
```

## 配置与凭据

- 所有 `VITE_*` 变量都会公开出现在浏览器构建产物中，只能用于 API 地址等公开配置。
- API Token 和 VAPID 私钥应保存在后端 secrets 中。
- 本地环境文件、`.dev.vars`、`.wrangler`、数据库和密钥文件已被 Git 忽略。提交到仓库的 `.env.production` 仅包含公开配置。
- 浏览器访客 ID 和本地偏好属于运行时数据，不要导出到测试样例或公开资源中。

## 参与贡献

欢迎通过 Issue 和 Pull Request 改进界面、翻译、可访问性或修复问题。报告问题时请附复现步骤，涉及界面调整时请附截图。提交 Pull Request 前，请运行 `npm run lint`、`npm test` 和 `npm run build`。

访问 [Resets.Page 英文站](https://resets.page/?lang=en)、
[简体中文站](https://resets.page/?lang=zh)或[日文站](https://resets.page/?lang=ja)。
