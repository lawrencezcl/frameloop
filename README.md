# FRAMELOOP — AI 影像索引

> 线上地址：https://frameloop-7b4.pages.dev
> 仓库：https://github.com/lawrencezcl/frameloop

一个把 **RSS / Atom 与 GitHub 上散落的 AI 视频进展**采集回来、人工策展后归档的索引站：案例、模型、开源工具、技法与行业动态，每条都保留原文链接与发布时间。

视觉与信息架构参考 [bananagallery.cn](https://bananagallery.cn) 的编辑式画廊语言：`#FAFAFA` 浅底、`#18181B` 墨黑文字、香蕉黄 `#F5C400` 点缀、大留白、发丝级分隔线，把内容本身放在视觉中心。

## 内容从哪来

| 来源 | 类型 | 抓取方式 | 收什么 |
| --- | --- | --- | --- |
| OpenAI | RSS | `https://openai.com/news/rss.xml` | Sora 模型、客户案例、安全与工程 |
| Variety | RSS | `https://variety.com/t/ai/feed/` | 影视产业的 AI 授权、成本、赛事 |
| fxguide | RSS | `https://www.fxguide.com/tag/ai/feed/` | 视效管线与制作技术 |
| Frame.io Insider | RSS | `https://blog.frame.io/feed/` | 后期工作流与工具评测 |
| GitHub | Search API | `topic:ai-video`、`text-to-video`、`comfyui` 等 | 开源剪辑器、生成模型、生产流水线 |

当前收录 **45 条**（案例 10 / 工具 21 / 技法 7 / 行业 5 / 模型 2），最后更新 2026-12-11。

## 采集管线

```bash
# Node 18+，GitHub 检索复用本机已登录的 gh CLI
node scripts/collect.mjs --out assets/raw.json
```

1. **采集**：并发拉取全部 RSS / Atom，解析 `<item>` 与 `<entry>`；GitHub 侧用 Search API 按 Star 排序取前 20，七组查询去重后按相关性过滤。
2. **过滤**：标题必须命中影像类关键词，跑题条目剔除；GitHub 侧排除无关项目（下载器、聊天应用等）。
3. **落地**：结果写入 `assets/raw.json`，保留标题、原文链接、发布时间、摘要、封面地址，便于复核。
4. **策展**（人工）：写入 `assets/js/data.js` —— 中文标题与摘要、分类、标签、精选位；封面统一裁切 1200×675 转 WebP，本地化到 `assets/media/`。

## 信息架构

| 路由 | 内容 |
| --- | --- |
| `#/` | 主视觉 + 统计、编辑精选、最新收录轨道、分类目录、采集来源、工具榜（按 Star）、采集三步说明 |
| `#/works` | 全部条目：分类胶囊、来源/排序下拉、关键词、收藏过滤、加载更多 |
| `#/work/:id` | 详情：静帧（或仓库面板 + Star/Fork/语言）、中文摘要、来源、标签、原文跳转、同分类推荐、←/→ 切换 |
| `#/sources` | 采集方式、来源清单（条数 / 最近一条 / 原始 feed 地址）、策展规则、免责 |
| `#/about` | 收录边界、版权说明、技术栈 |
| `⌘K` / `Ctrl+K` | 命令面板搜索：标题、原文标题、摘要、标签、作者、来源，↑↓↵ 键盘导航 |

卡片分两种形态，同一网格内混排：**有图条目**用 16:9 大图卡；**GitHub 仓库**用无图的资料卡（仓库名、路径、摘要、Star / Fork、语言），避免把重复的社交预览图堆成一片。

## 技术栈

原生 HTML / CSS / JavaScript，**零构建、零依赖**：

- hash 路由（`#/`、`#/works`、`#/work/:id`、`#/sources`、`#/about`），静态托管即可运行
- 数据驱动渲染，内容集中在 `assets/js/data.js`
- 图片 WebP + `loading="lazy"`，首屏无阻塞脚本；全站 24 张封面约 850 KB
- CSS 自定义属性组织设计 token，深浅色共用一套变量
- 采集脚本零第三方解析库，只用 Node 原生 `fetch` 与 `gh api`

## 目录结构

```
frameloop/
├── index.html              # 骨架：头部导航、主容器、页脚、搜索面板
├── scripts/collect.mjs     # 采集管线：RSS / Atom + GitHub Search
├── assets/
│   ├── css/app.css         # 设计 token + 全部组件样式
│   ├── js/data.js          # 来源 / 分类 / 45 条条目（策展层）
│   ├── js/app.js           # 路由、筛选、搜索、详情、收藏
│   ├── raw.json            # 采集原始快照（可复核）
│   └── media/*.webp        # 24 张本地化封面
├── _headers                # Cloudflare Pages 缓存与安全响应头
├── robots.txt
└── README.md
```

## 本地运行

```bash
python3 -m http.server 8788
# 打开 http://127.0.0.1:8788
```

## 数据结构

```js
{
  id: "sikkal",                                   // 唯一标识，对应 #/work/<id>
  title: "AI 恐怖短片《Sikkal》拿下 Filmathon",     // 中文标题
  sub: "AI Horror Short 'Sikkal' Wins …",          // 原文标题
  kind: "case",                                    // case | model | tool | craft | news
  source: "variety",                               // 对应 SOURCES
  url: "https://variety.com/…",                    // 原文链接
  date: "2026-11-25", author: "Variety",
  image: "assets/media/sikkal.webp",               // 工具条目无图
  summary: "一句话中文摘要",
  tags: ["短片竞赛", "恐怖类型"],
  stats: { stars: 150894, forks: 18098, language: "Python", pushed: "2026-12-11" } // 仅工具条目
}
```

`FEATURED` 控制首页大图与编辑精选；`STATS` 由 `ENTRIES` 推导，不手工维护计数。

## 部署

```bash
# 凭据只通过环境变量注入，不写入仓库
export CLOUDFLARE_EMAIL="..."
export CLOUDFLARE_API_KEY="..."
export CLOUDFLARE_ACCOUNT_ID="..."

npx wrangler pages deploy . --project-name=frameloop --commit-dirty=true
```

## 安全与合规

- 仓库、代码、提交记录、日志中**不包含任何凭据**；GitHub 与 Cloudflare 均通过环境变量或本机凭据管理器授权
- 站点为纯静态产物，无服务端逻辑、无用户数据上传，收藏仅存于浏览器 localStorage
- 不存储、不转载原文：标题与摘要用于索引与评论，封面版权归原发布方所有，详情页均指向原文
