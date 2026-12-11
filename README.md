# FRAMELOOP — AI 影像作品档案

> 线上地址：https://frameloop-7b4.pages.dev
> 仓库：https://github.com/lawrencezcl/frameloop

一个以画面为先的 AI 视频展示与发现站点：作品画廊、分类/标签筛选、搜索、静帧预览与详情页、创作者与模型索引。

视觉与信息架构参考 [bananagallery.cn](https://bananagallery.cn) 的编辑式画廊语言：`#FAFAFA` 浅底、`#18181B` 墨黑文字、香蕉黄 `#F5C400` 点缀、大留白、发丝级分隔线，把内容本身放在视觉中心。

## 功能

| 模块 | 说明 |
| --- | --- |
| 首页 | 主视觉 + 统计条、编辑精选、最新入库横向轨道、分类目录、生成模型、创作者 |
| 作品库 | 8 个分类胶囊、模型/画幅/排序下拉、关键词输入、收藏过滤、加载更多 |
| 搜索 | 顶部 ⌘K / Ctrl+K 唤起命令面板，支持作品名、英文名、提示词、标签、模型、创作者，键盘 ↑↓↵ 导航 |
| 作品详情 | 大画幅预览（静帧推拉或真实 `<video>`）、关键帧条、规格参数、完整提示词与一键复制、标签、收藏/分享、同分类推荐、←/→ 切换 |
| 收藏 | localStorage 本地收藏，作品库可按收藏过滤 |
| 主题 | 浅色/深色切换，跟随系统偏好并记忆 |
| 响应式 | 1440 / 1024 / 900 / 640 / 390 断点，移动端抽屉导航与单列卡片 |

## 技术栈

原生 HTML / CSS / JavaScript，**零构建、零依赖**：

- hash 路由（`#/`、`#/works`、`#/work/:id`、`#/about`），静态托管即可运行
- 数据驱动渲染，全部内容集中在 `assets/js/data.js`
- 图片 WebP + `loading="lazy"`，首屏无阻塞脚本
- CSS 自定义属性组织设计 token，深浅色共用一套变量

## 目录结构

```
frameloop/
├── index.html              # 骨架：头部导航、主容器、页脚、搜索面板
├── assets/
│   ├── css/app.css         # 设计 token + 全部组件样式
│   ├── js/data.js          # 分类 / 模型 / 创作者 / 24 部作品
│   ├── js/app.js           # 路由、筛选、搜索、详情、收藏
│   └── media/*.webp        # 24 张静帧素材
├── _headers                # Cloudflare Pages 缓存与安全响应头
├── robots.txt
└── README.md
```

## 本地运行

```bash
# 任意静态服务器均可
python3 -m http.server 8788
# 打开 http://127.0.0.1:8788
```

## 维护数据

`assets/js/data.js` 中每条作品的字段：

```js
{
  id: "after-last-train",     // 唯一标识，同时对应 assets/media/<id>.webp
  title: "末班车之后", en: "After the Last Train",
  cat: "city",                // 对应 CATEGORIES
  creator: "northloop",       // 对应 CREATORS
  model: "sora-2",            // 对应 MODELS
  date: "2026-12-09", duration: 8,
  aspect: "16:9", res: "1920×1080", fps: 24, seed: "8812-04",
  tags: ["夜景", "雾气"],
  brief: "一句话描述",
  prompt: "完整英文提示词",
  video: null                 // 可选：填入 mp4 地址后，详情页自动切换为真实播放器
}
```

`FEATURED` 控制编辑精选与卡片上的 `PICK` 角标。

## 部署

```bash
# 凭据只通过环境变量注入，不写入仓库
export CLOUDFLARE_EMAIL="..."
export CLOUDFLARE_API_KEY="..."

npx wrangler pages deploy . --project-name=frameloop --commit-dirty=true
```

## 安全与合规

- 仓库、代码、提交记录、日志中**不包含任何凭据**；GitHub 与 Cloudflare 均通过环境变量或本机凭据管理器授权
- 站点为纯静态产物，无服务端逻辑、无用户数据上传，收藏仅存于浏览器 localStorage

## 素材授权

演示项目：作品条目、提示词与规格为示例数据；影像素材取自 [Lorem Picsum](https://picsum.photos)（图源 Unsplash License，可免费商用），已本地化并以 WebP 输出，仅用于呈现「影片静帧」的视觉效果。详情页播放为静帧推拉预览，不含真实视频流。
