/* FRAMELOOP — 收录数据
 * 数据来源：RSS / Atom（OpenAI、Variety、fxguide、Frame.io）与 GitHub Search
 * 采集脚本：scripts/collect.mjs（原文快照见 assets/raw.json）
 * 本文件是人工策展层：标题中文化、分类、摘要与标签；原文链接与发布日保留原值。
 */

const SOURCES = [
  { id: "openai", name: "OpenAI", kind: "rss", url: "https://openai.com/news/rss.xml", note: "官方博客 · 案例与模型" },
  { id: "variety", name: "Variety", kind: "rss", url: "https://variety.com/t/ai/feed/", note: "产业媒体 · 影视 AI" },
  { id: "fxguide", name: "fxguide", kind: "rss", url: "https://www.fxguide.com/tag/ai/feed/", note: "视效与制作技术" },
  { id: "frameio", name: "Frame.io Insider", kind: "rss", url: "https://blog.frame.io/feed/", note: "后期工作流" },
  { id: "github", name: "GitHub", kind: "api", url: "https://github.com/search?q=topic%3Aai-video&type=repositories", note: "仓库检索 · 开源项目" },
];

const KINDS = [
  { id: "case",  name: "案例", en: "Case Study", desc: "品牌、工作室与片方把 AI 放进真实制作流程的落地记录。" },
  { id: "model", name: "模型", en: "Model",      desc: "视频生成模型的发布、能力边界与系统卡。" },
  { id: "tool",  name: "工具", en: "Tool",       desc: "可安装、可运行的开源项目：编辑器、工作流与生产流水线。" },
  { id: "craft", name: "技法", en: "Craft",      desc: "工作流、工程化与创作方法的一手拆解。" },
  { id: "news",  name: "行业", en: "Industry",   desc: "授权、版权、成本与平台规则的变动。" },
];

const ENTRIES = [
  /* ---------- 案例 ---------- */
  {
    id: "higgsfield-ten-minutes", title: "把 AI 视频从 1 分钟推到 10 分钟", sub: "Higgsfield takes AI video from 1 minute to over 10",
    kind: "case", source: "openai", url: "https://openai.com/index/higgsfield-longer-videos-voice",
    date: "2026-10-13", author: "OpenAI", image: "assets/media/higgsfield-ten-minutes.webp",
    summary: "Higgsfield 借 GPT-6 Astra 把单条生成片长从 1 分钟拉到 10 分钟以上，并用 GPT-Live 试水声音驱动的表演控制。",
    tags: ["长片生成", "声音驱动", "商业片"]
  },
  {
    id: "invideo-grading", title: "调色效率提升 3 倍的剪辑台", sub: "How invideo improves color grading 3x with GPT-6 Astra",
    kind: "case", source: "openai", url: "https://openai.com/index/invideo-builds-with-gpt-6-astra",
    date: "2026-09-23", author: "OpenAI", image: "assets/media/invideo-grading.webp",
    summary: "invideo 用 GPT-6 Astra 做剪辑规划：调色与校色效率提升三倍，一天内产出 50 个自定义效果。",
    tags: ["调色", "自动化剪辑", "批量生产"]
  },
  {
    id: "higgsfield-one-day", title: "一天上线一个新视频功能", sub: "Higgsfield AI ships new video features in a day",
    kind: "case", source: "openai", url: "https://openai.com/index/higgsfield-from-prompt-to-production-with-astra",
    date: "2026-09-21", author: "OpenAI", image: "assets/media/higgsfield-one-day.webp",
    summary: "面向小商家的广告生成工具，从想法到上线压进一天：模型能力之外，真正的差距在交付节奏。",
    tags: ["小商家", "广告生成", "产品迭代"]
  },
  {
    id: "impossible-objects", title: "把本地 AI 模型接进 VFX 管线", sub: "Impossible Objects superpowers VFX production with AI models on HP ZGX Nano",
    kind: "case", source: "fxguide", url: "https://www.fxguide.com/quicktakes/impossible-objects-superpowers-vfx-production-with-ai-models-running-on-hp-zgx-nano/",
    date: "2026-08-11", author: "fxguide", image: "assets/media/impossible-objects.webp",
    summary: "洛杉矶的 Impossible Objects 用桌面级工作站跑本地模型，让生成式工具与传统合成、回批流程并排工作。",
    tags: ["VFX", "本地部署", "混合工作流"]
  },
  {
    id: "descript-dubbing", title: "整库视频的多语配音怎么做", sub: "How Descript engineers multilingual video dubbing at scale",
    kind: "case", source: "openai", url: "https://openai.com/index/descript",
    date: "2026-03-06", author: "OpenAI", image: "assets/media/descript-dubbing.webp",
    summary: "Descript 用推理模型完成存量内容库的自动本地化：时间轴不塌、语义不走样，是配音自动化的核心难点。",
    tags: ["配音", "本地化", "时间轴对齐"]
  },
  {
    id: "higgsfield-cinematic", title: "一句想法变成电影感短片", sub: "How Higgsfield turns simple ideas into cinematic social videos",
    kind: "case", source: "openai", url: "https://openai.com/index/higgsfield",
    date: "2026-01-21", author: "OpenAI", image: "assets/media/higgsfield-cinematic.webp",
    summary: "Higgsfield 用 GPT-4.1、GPT-5 与 Sora 2 串起一条链路：输入越简单，越依赖提示词与风格模板的可复用性。",
    tags: ["社交短片", "提示词模板", "风格一致性"]
  },
  {
    id: "invideo-speed", title: "出片速度提升 10 倍之后", sub: "Invideo AI uses OpenAI models to create videos 10x faster",
    kind: "case", source: "openai", url: "https://openai.com/index/invideo-ai",
    date: "2025-07-17", author: "OpenAI", image: "assets/media/invideo-speed.webp",
    summary: "invideo 把 GPT-4.1、图像模型与语音模型拼成一条出片流水线，从创意到成片压缩到分钟级。",
    tags: ["流水线", "语音合成", "成片效率"]
  },
  {
    id: "vallee-duhamel", title: "Vallée Duhamel：用 Sora 造世界", sub: "Vallée Duhamel & Sora",
    kind: "case", source: "openai", url: "https://openai.com/index/sora-vallee-duhamel",
    date: "2024-12-09", author: "OpenAI", image: "assets/media/vallee-duhamel.webp",
    summary: "双人导演组谈他们怎么把 Sora 当作美术部门：先搭世界观，再用镜头一段段试出来。",
    tags: ["导演方法", "世界观", "美术"]
  },
  {
    id: "sikkal", title: "AI 恐怖短片《Sikkal》拿下 Filmathon", sub: "AI Horror Short 'Sikkal' Wins WIF India x Google Flow Filmathon",
    kind: "case", source: "variety", url: "https://variety.com/2026/film/festivals/ai-horror-short-sikkal-wif-india-google-flow-filmathon-1236951406/",
    date: "2026-11-25", author: "Variety", image: "assets/media/sikkal.webp",
    summary: "印度 WIF 与 Google Flow 合办的 AI 短片竞赛揭晓：恐怖类型在生成视频里反而更容易做完整叙事。",
    tags: ["短片竞赛", "恐怖类型", "Google Flow"]
  },
  {
    id: "sora-music-video", title: "第一支 Sora 音乐视频", sub: "1st SORA music video, how SORA is evolving & guessing possible pricing",
    kind: "case", source: "fxguide", url: "https://www.fxguide.com/fxfeatured/1st-sora-music-video-how-sora-is-evolving-guessing-possible-pricing/",
    date: "2024-05-08", author: "fxguide", image: "assets/media/sora-music-video.webp",
    summary: "MV 导演用 Sora 做的第一支成片，兼谈当时模型的能力边界与按秒计价的成本推算。",
    tags: ["音乐视频", "成本", "早期实验"]
  },

  /* ---------- 模型 ---------- */
  {
    id: "sora-2", title: "Sora 2：带对白与环境音的视频生成", sub: "Sora 2 is here",
    kind: "model", source: "openai", url: "https://openai.com/index/sora-2",
    date: "2025-09-30", author: "OpenAI", image: "assets/media/sora-2.webp",
    summary: "同步对白与音效是这一代最实质的变化：视频模型开始同时负责声音，剪辑阶段的工作被前移。",
    tags: ["音频同步", "对白", "模型发布"]
  },
  {
    id: "sora-2-card", title: "Sora 2 系统卡：能力与边界", sub: "Sora 2 System Card",
    kind: "model", source: "openai", url: "https://openai.com/index/sora-2-system-card",
    date: "2025-09-30", author: "OpenAI", image: "assets/media/sora-2-card.webp",
    summary: "系统卡里最值得读的不是跑分，而是失败案例的分类：物理连续性、长镜头一致性与音频可靠性的真实水位。",
    tags: ["系统卡", "评测", "风险"]
  },
  {
    id: "disney-sora", title: "迪士尼把 200+ 角色放进 Sora", sub: "The Walt Disney Company and OpenAI reach landmark agreement",
    kind: "news", source: "openai", url: "https://openai.com/index/disney-sora-agreement",
    date: "2025-12-11", author: "OpenAI", image: "assets/media/disney-sora.webp",
    summary: "迪士尼、漫威、皮克斯与星战的 200 多个角色授权进入 Sora，用于粉丝短片——版权方第一次大规模正面入场。",
    tags: ["版权授权", "IP", "粉丝创作"]
  },

  /* ---------- 技法 ---------- */
  {
    id: "sora-rate-limits", title: "限流之外：如何让 Sora 一直可用", sub: "Beyond rate limits: scaling access to Codex and Sora",
    kind: "craft", source: "openai", url: "https://openai.com/index/beyond-rate-limits",
    date: "2026-02-13", author: "OpenAI", image: "assets/media/sora-rate-limits.webp",
    summary: "把限流、用量追踪与额度做成一套实时系统，是生成服务能不能被专业团队当生产工具用的分水岭。",
    tags: ["基础设施", "配额", "工程"]
  },
  {
    id: "sora-feed", title: "Sora 信息流的排序哲学", sub: "The Sora feed philosophy",
    kind: "craft", source: "openai", url: "https://openai.com/index/sora-feed-philosophy",
    date: "2026-02-03", author: "OpenAI", image: "assets/media/sora-feed.webp",
    summary: "推荐、连接与护栏三者的取舍：一个生成视频平台的产品逻辑，往往比模型本身更决定谁能被看见。",
    tags: ["推荐系统", "产品设计", "内容安全"]
  },
  {
    id: "sora-android", title: "28 天交付 Sora Android 版", sub: "How we used Codex to ship Sora for Android in 28 days",
    kind: "craft", source: "openai", url: "https://openai.com/index/shipping-sora-for-android-with-codex",
    date: "2025-12-12", author: "OpenAI", image: "assets/media/sora-android.webp",
    summary: "小团队用编码代理做并行开发、翻译与规划，把客户端交付周期压到四周——工程侧最直接的 AI 提效样本。",
    tags: ["开发效率", "编码代理", "客户端"]
  },
  {
    id: "sora-safety", title: "让 Sora 安全地开放创作", sub: "Creating with Sora safely",
    kind: "news", source: "openai", url: "https://openai.com/index/creating-with-sora-safely",
    date: "2026-03-23", author: "OpenAI", image: "assets/media/sora-safety.webp",
    summary: "肖像、未成年人、推荐与家长控制的具体设计：一个视频社交产品把安全做在生成层，而不是事后审核。",
    tags: ["安全", "肖像权", "平台治理"]
  },
  {
    id: "genai-prime-time", title: "生成式 AI 够格进正片流程了吗", sub: "Is Generative AI for Video Ready for Prime Time Production?",
    kind: "craft", source: "frameio", url: "https://blog.frame.io/2023/07/31/generative-ai-ready-for-video-production/",
    date: "2023-07-31", author: "Frame.io", image: "assets/media/genai-prime-time.webp",
    summary: "一篇早期的冷静评估：可控性、可重复性与交付规范，才是生成工具进不了正片流程的真正原因。",
    tags: ["制作流程", "可控性", "评估"]
  },
  {
    id: "fxg-genai-fieldguide", title: "生成式 AI 在影视管线里的实务指南", sub: "Generative AI in media and entertainment",
    kind: "craft", source: "fxguide", url: "https://www.fxguide.com/fxfeatured/generative-ai-in-media-and-entertainment/",
    date: "2024-11-18", author: "fxguide", image: "assets/media/fxg-genai-fieldguide.webp",
    summary: "把生成工具放进预演、概念设计、清理与延伸这四个环节分别看：哪里真的省时间，哪里只是换了个说法。",
    tags: ["视效管线", "预演", "概念设计"]
  },
  {
    id: "nle-ai-battle", title: "三家剪辑台各自的 AI 押注", sub: "AI: the battleground for Final Cut Pro vs. Premiere Pro vs. Resolve",
    kind: "craft", source: "fxguide", url: "https://www.fxguide.com/quicktakes/ai-the-battleground-for-fcp-vs-premiere-pro-vs-resolve/",
    date: "2024-05-10", author: "fxguide", image: "assets/media/nle-ai-battle.webp",
    summary: "Final Cut、Premiere 与 Resolve 的 AI 功能对照：自动字幕、语音剪辑、对象遮罩，三条不同的产品路线。",
    tags: ["剪辑软件", "字幕", "遮罩"]
  },
  {
    id: "nerf-art", title: "NeRF 入门：从照片重建场景", sub: "The art of NeRFs, part one",
    kind: "craft", source: "fxguide", url: "https://www.fxguide.com/fxfeatured/the-art-of-nerfs-part1/",
    date: "2023-08-31", author: "fxguide", image: "assets/media/nerf-art.webp",
    summary: "在生成视频之前，先理解可漫游场景是怎么被重建的——NeRF 的思路至今仍影响运镜与空间一致性。",
    tags: ["NeRF", "三维重建", "运镜"]
  },

  /* ---------- 行业 ---------- */
  {
    id: "doc-archive-ai", title: "纪录片素材卖给 AI 训练库之后", sub: "What happens when documentary makers sell their footage to AI aggregators?",
    kind: "news", source: "variety", url: "https://variety.com/2026/film/global/docmakers-archive-sale-ai-training-dos-and-donts-1236951760/",
    date: "2026-11-19", author: "Variety", image: "assets/media/doc-archive-ai.webp",
    summary: "素材库交易正在改写纪录片的经济模型：一次性买断与长期授权之间，创作者真正让出的是什么。",
    tags: ["素材授权", "训练数据", "纪录片"]
  },
  {
    id: "ai-costlier", title: "AI 可能让拍片比 35mm 更贵", sub: "AI could make filmmaking costlier than the 35mm era, Korean pioneers warn",
    kind: "news", source: "variety", url: "https://variety.com/2026/film/markets-festivals/ai-films-costlier-35mm-era-korean-pioneers-warn-1236951546/",
    date: "2026-11-08", author: "Variety", image: "assets/media/ai-costlier.webp",
    summary: "韩国创作者在论坛上泼的冷水：算力、试错与返工成本叠加后，AI 制作的单位成本未必低于胶片时代。",
    tags: ["成本", "制作经济", "论坛"]
  },
  {
    id: "autodesk-wonder", title: "Autodesk 收购 Wonder Dynamics", sub: "Autodesk buys Wonder Dynamics",
    kind: "news", source: "fxguide", url: "https://www.fxguide.com/fxfeatured/autodesk-buys-wonder-dynamics/",
    date: "2024-05-21", author: "fxguide", image: "assets/media/autodesk-wonder.webp",
    summary: "AI 角色动画工具被并入主流 DCC：生成式能力不再以独立产品的形式存在，而是变成软件里的一个按钮。",
    tags: ["收购", "角色动画", "DCC"]
  },

  /* ---------- 工具（GitHub） ---------- */
  {
    id: "comfyui", title: "ComfyUI", sub: "Comfy-Org/ComfyUI",
    kind: "tool", source: "github", url: "https://github.com/Comfy-Org/ComfyUI",
    date: "2023-01-17", author: "Comfy-Org",
    summary: "节点式生成工作流的事实标准：把采样、条件与后处理拆成可连线的节点，本地推理与视频流水线大多从它起步。",
    tags: ["节点工作流", "本地推理", "扩散模型"],
    stats: { stars: 150894, forks: 18098, language: "Python", pushed: "2026-12-11" }
  },
  {
    id: "openmontage", title: "OpenMontage", sub: "OpenMontageInc/OpenMontage",
    kind: "tool", source: "github", url: "https://github.com/OpenMontageInc/OpenMontage",
    date: "2026-03-29", author: "OpenMontage",
    summary: "开源的 agentic 视频生产系统：12 条生产流水线、100+ 工具、700+ 制作知识文件，把编码助手变成一支制片组。",
    tags: ["agent", "生产流水线", "ffmpeg"],
    stats: { stars: 87003, forks: 11928, language: "Python", pushed: "2026-12-09" }
  },
  {
    id: "hyperframes", title: "Hyperframes", sub: "heygen-com/hyperframes",
    kind: "tool", source: "github", url: "https://github.com/heygen-com/hyperframes",
    date: "2026-03-10", author: "HeyGen",
    summary: "HeyGen 开源的 AI 视频编辑器：写 HTML、渲染 MP4，可以剪自己的素材，也可以整段重制。",
    tags: ["视频编辑器", "HTML 渲染", "agent skills"],
    stats: { stars: 98642, forks: 9451, language: "TypeScript", pushed: "2026-12-11" }
  },
  {
    id: "comfyui-manager", title: "ComfyUI Manager", sub: "Comfy-Org/ComfyUI-Manager",
    kind: "tool", source: "github", url: "https://github.com/Comfy-Org/ComfyUI-Manager",
    date: "2023-04-23", author: "Comfy-Org",
    summary: "ComfyUI 的插件管家：安装、禁用、删除自定义节点，顺带解决缺件与环境迁移这类最常见的失败原因。",
    tags: ["插件管理", "环境", "ComfyUI"],
    stats: { stars: 17075, forks: 2668, language: "Python", pushed: "2026-12-11" }
  },
  {
    id: "invokeai", title: "InvokeAI", sub: "invoke-ai/InvokeAI",
    kind: "tool", source: "github", url: "https://github.com/invoke-ai/InvokeAI",
    date: "2022-08-17", author: "Invoke",
    summary: "面向专业创作者的生成工作台，图像与视频共用一套画布：图生图、局部重绘与分层控制都在同一个界面里。",
    tags: ["创作工作台", "局部重绘", "图生图"],
    stats: { stars: 29325, forks: 3163, language: "TypeScript", pushed: "2026-12-11" }
  },
  {
    id: "wan22", title: "Wan 2.2", sub: "Wan-Video/Wan2.2",
    kind: "tool", source: "github", url: "https://github.com/Wan-Video/Wan2.2",
    date: "2025-07-28", author: "Wan-Video",
    summary: "阿里 Wan 系列的开源视频生成模型：MoE 架构，文生与图生视频，权重与推理代码同步放出。",
    tags: ["开源权重", "MoE", "图生视频"],
    stats: { stars: 19543, forks: 2671, language: "Python", pushed: "2026-09-21" }
  },
  {
    id: "hunyuanvideo", title: "HunyuanVideo", sub: "Tencent-Hunyuan/HunyuanVideo",
    kind: "tool", source: "github", url: "https://github.com/Tencent-Hunyuan/HunyuanVideo",
    date: "2024-11-28", author: "腾讯混元",
    summary: "腾讯混元的视频生成框架，训练与推理代码齐全，是少数把完整训练链路开出来的大模型项目。",
    tags: ["开源权重", "训练代码", "Diffusion Transformer"],
    stats: { stars: 12888, forks: 1428, language: "Python", pushed: "2026-10-08" }
  },
  {
    id: "ltxvideo", title: "LTX-Video", sub: "Lightricks/LTX-Video",
    kind: "tool", source: "github", url: "https://github.com/Lightricks/LTX-Video",
    date: "2024-11-20", author: "Lightricks",
    summary: "主打速度的 DiT 视频模型：消费级显卡上也能跑实时预览，适合把生成塞进迭代频繁的分镜环节。",
    tags: ["实时预览", "DiT", "消费级显卡"],
    stats: { stars: 11670, forks: 1290, language: "Python", pushed: "2026-11-02" }
  },
  {
    id: "cogvideo", title: "CogVideo", sub: "zai-org/CogVideo",
    kind: "tool", source: "github", url: "https://github.com/zai-org/CogVideo",
    date: "2022-05-29", author: "智谱",
    summary: "CogVideoX 系列：文生与图生视频的早期开源基线，很多后续工作都拿它当对照实验。",
    tags: ["开源基线", "文生视频", "研究"],
    stats: { stars: 13257, forks: 1407, language: "Python", pushed: "2025-11-04" }
  },
  {
    id: "videolingo", title: "VideoLingo", sub: "Huanshere/VideoLingo",
    kind: "tool", source: "github", url: "https://github.com/Huanshere/VideoLingo",
    date: "2024-08-09", author: "Huanshere",
    summary: "一条命令完成字幕切割、翻译、对齐甚至配音，把搬运视频里最耗人的那一段自动化掉。",
    tags: ["字幕", "翻译", "配音"],
    stats: { stars: 19581, forks: 2168, language: "Python", pushed: "2026-11-13" }
  },
  {
    id: "opencreator", title: "OpenCreator", sub: "krillinai/OpenCreator",
    kind: "tool", source: "github", url: "https://github.com/krillinai/OpenCreator",
    date: "2024-12-17", author: "Krillin AI",
    summary: "前身 KrillinAI：120+ 语言的视频翻译与配音，外加重写、生图、TTS 的创作者工作台。",
    tags: ["多语言", "配音", "桌面应用"],
    stats: { stars: 15040, forks: 1724, language: "TypeScript", pushed: "2026-12-11" }
  },
  {
    id: "palmier", title: "Palmier Pro", sub: "palmier-io/palmier-pro",
    kind: "tool", source: "github", url: "https://github.com/palmier-io/palmier-pro",
    date: "2026-04-07", author: "Palmier",
    summary: "为 AI 重写的 macOS 原生剪辑器：时间线、素材与模型调用在同一个进程里，走 MCP 接外部工具。",
    tags: ["macOS", "原生剪辑器", "MCP"],
    stats: { stars: 14851, forks: 1168, language: "Swift", pushed: "2026-12-11" }
  },
  {
    id: "vimax", title: "ViMax", sub: "HKUDS/ViMax",
    kind: "tool", source: "github", url: "https://github.com/HKUDS/ViMax",
    date: "2025-03-30", author: "HKUDS",
    summary: "把导演、编剧、制片与生成器塞进同一个 agent，并附论文：多智能体协作做长视频的一次系统尝试。",
    tags: ["多智能体", "长视频", "论文"],
    stats: { stars: 13419, forks: 2033, language: "Python", pushed: "2026-12-11" }
  },
  {
    id: "shotcraft", title: "Video Shotcraft", sub: "Vincentwei1021/video-shotcraft",
    kind: "tool", source: "github", url: "https://github.com/Vincentwei1021/video-shotcraft",
    date: "2026-07-19", author: "Vincent Wei",
    summary: "给编码助手的「分镜手册」：124 张镜头配方、150 个运动预览，用 Remotion 渲染可编辑的产品片。",
    tags: ["分镜配方", "Remotion", "产品片"],
    stats: { stars: 26484, forks: 2378, language: "TypeScript", pushed: "2026-12-09" }
  },
  {
    id: "openmotion", title: "OpenMotion", sub: "nexu-io/openmotion",
    kind: "tool", source: "github", url: "https://github.com/nexu-io/openmotion",
    date: "2026-05-11", author: "Nexu",
    summary: "把参考视频逆向成可编辑的动效图层，套上品牌套件后直接导出各平台画幅——开源版的 Motion 替代路线。",
    tags: ["动效", "品牌套件", "多平台导出"],
    stats: { stars: 19616, forks: 1966, language: "TypeScript", pushed: "2026-12-11" }
  },
  {
    id: "reavideo", title: "REA Video", sub: "JuneYaooo/rea-video",
    kind: "tool", source: "github", url: "https://github.com/JuneYaooo/rea-video",
    date: "2026-10-29", author: "JuneYaooo",
    summary: "逐镜头逆向任何视频：哪些是实拍、哪些是 AI 生成、哪些是代码做的，并按 VIDEO.md 格式给出复刻路径。",
    tags: ["拆片", "复刻", "格式规范"],
    stats: { stars: 18092, forks: 2593, language: "Python", pushed: "2026-12-11" }
  },
  {
    id: "lemo", title: "Lemo Opuscar", sub: "lemomo-ai/lemo-opuscar",
    kind: "tool", source: "github", url: "https://github.com/lemomo-ai/lemo-opuscar",
    date: "2026-09-26", author: "Lemomo",
    summary: "99 个「用代码拍的电影」风格模板，每个都附风格提示词与一支完整示范片，可替换成自己的。",
    tags: ["风格模板", "代码影像", "提示词"],
    stats: { stars: 28302, forks: 3765, language: "JavaScript", pushed: "2026-11-26" }
  },
  {
    id: "toonflow", title: "Toonflow", sub: "HBAI-Ltd/Toonflow-app",
    kind: "tool", source: "github", url: "https://github.com/HBAI-Ltd/Toonflow-app",
    date: "2026-01-29", author: "HBAI",
    summary: "短剧与漫剧的整条生产线：剧本、智能分镜、角色与场景资产管理、图生视频，用无限画布组织。",
    tags: ["短剧", "分镜", "角色一致性"],
    stats: { stars: 24212, forks: 4449, language: "TypeScript", pushed: "2026-12-09" }
  },
  {
    id: "waoowaoo", title: "Waoowaoo", sub: "waooAI/waoowaoo",
    kind: "tool", source: "github", url: "https://github.com/waooAI/waoowaoo",
    date: "2026-01-22", author: "waooAI",
    summary: "面向短剧到实拍的全流程 AI 制片平台，卖点不是生成质量而是「可控」：分镜、资产与镜头都要可回退。",
    tags: ["制片平台", "可控性", "短剧"],
    stats: { stars: 15090, forks: 3258, language: "TypeScript", pushed: "2026-09-21" }
  },
  {
    id: "pixelle", title: "Pixelle Video", sub: "ATH-MaaS/Pixelle-Video",
    kind: "tool", source: "github", url: "https://github.com/ATH-MaaS/Pixelle-Video",
    date: "2025-11-07", author: "ATH MaaS",
    summary: "全自动短视频引擎：ComfyUI 驱动，把脚本、配音、画面与成片串成一条可批量跑的流水线。",
    tags: ["自动化", "ComfyUI", "批量生产"],
    stats: { stars: 30865, forks: 4468, language: "Python", pushed: "2026-06-14" }
  },
  {
    id: "duix", title: "Duix Avatar", sub: "duixcom/Duix-Avatar",
    kind: "tool", source: "github", url: "https://github.com/duixcom/Duix-Avatar",
    date: "2024-12-24", author: "Duix",
    summary: "可离线运行的数字人工具包：克隆形象与声音，本地生成口播视频，数据不出机器。",
    tags: ["数字人", "离线", "口播"],
    stats: { stars: 16767, forks: 2873, language: "C", pushed: "2026-04-21" }
  },
];

/* 首页首屏：大图 + 叠放小图 */
const HERO = { main: "sikkal", small: "doc-archive-ai" };

/* 编辑精选（首页精选区与 ?pick=1 过滤） */
const FEATURED = ["sikkal", "sora-music-video", "hyperframes", "higgsfield-ten-minutes"];

const STATS = {
  entries: ENTRIES.length,
  cases: ENTRIES.filter((e) => e.kind === "case").length,
  tools: ENTRIES.filter((e) => e.kind === "tool").length,
  sources: SOURCES.length,
};

const UPDATED = "2026-12-11";
