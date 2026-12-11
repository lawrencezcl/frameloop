#!/usr/bin/env node
/**
 * FRAMELOOP — ingest pipeline
 * 从 RSS / Atom 与 GitHub Search 抓取 AI 视频相关条目，规范化后输出 raw.json
 * 供人工策展（标题中文化、分类、摘要），再由 build-data 生成站点数据。
 *
 *   node scripts/collect.mjs [--out raw.json]
 *
 * 依赖：Node 18+（原生 fetch）、gh CLI（GitHub 检索走已登录凭据）
 */

import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const run = promisify(execFile);
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) FRAMELOOP-Ingest/1.0";

/* ---------- 源配置：RSS / Atom ---------- */
const FEEDS = [
  { id: "openai", name: "OpenAI", url: "https://openai.com/news/rss.xml", ai: true, cap: 16 },
  { id: "googleai", name: "Google AI", url: "https://blog.google/technology/ai/rss/", ai: true, cap: 6 },
  { id: "techcrunch", name: "TechCrunch", url: "https://techcrunch.com/category/artificial-intelligence/feed/", ai: true, cap: 8 },
  { id: "verge", name: "The Verge", url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", ai: true, cap: 6 },
  { id: "wired", name: "WIRED", url: "https://www.wired.com/feed/tag/ai/latest/rss", ai: true, cap: 5 },
  { id: "ars", name: "Ars Technica", url: "https://arstechnica.com/ai/feed/", ai: true, cap: 6 },
  { id: "fxguide", name: "fxguide", url: "https://www.fxguide.com/feed/", ai: false, cap: 6 },
  { id: "cined", name: "CineD", url: "https://www.cined.com/feed/", ai: false, cap: 6 },
  { id: "404media", name: "404 Media", url: "https://www.404media.co/rss/", ai: false, cap: 5 },
  { id: "nofilmschool", name: "No Film School", url: "https://nofilmschool.com/rss.xml", ai: false, cap: 8 },
  { id: "frameio", name: "Frame.io Insider", url: "https://blog.frame.io/feed/", ai: false, cap: 8 },
  { id: "premiumbeat", name: "PremiumBeat", url: "https://www.premiumbeat.com/blog/feed/", ai: false, cap: 5 },
  { id: "creativebloq", name: "Creative Bloq", url: "https://www.creativebloq.com/feeds.xml", ai: false, cap: 6 },
  { id: "cartoonbrew", name: "Cartoon Brew", url: "https://www.cartoonbrew.com/feed", ai: false, cap: 5 },
  { id: "indiewire", name: "IndieWire", url: "https://www.indiewire.com/feed/", ai: false, cap: 5 },
  // 标签聚合源：已按主题筛选，无需再做标题过滤
  { id: "fxguide", name: "fxguide", url: "https://www.fxguide.com/tag/ai/feed/", ai: true, cap: 6, trust: true },
  { id: "variety", name: "Variety", url: "https://variety.com/t/ai/feed/", ai: true, cap: 6 },
];

const TITLE_VIDEO = /(video|film|filmmak|cinema|movie|footage|trailer|animat|sora|veo|runway|kling|pika|luma|hailuo|seedance|vfx|render|dubbing|subtitle|生成视频|短片|影像)/i;
const AI_RE = /(\bai\b|artificial intelligence|machine learning|diffusion|generative|model|neural|llm|gpt|gemini|gen-?\d|deepfake|synthetic)/i;

/* ---------- 轻量 RSS / Atom 解析（无依赖） ---------- */
const stripTags = (s) =>
  String(s || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&hellip;/g, "…")
    .replace(/\s+/g, " ")
    .trim();

const pick = (block, re) => {
  const m = block.match(re);
  return m ? stripTags(m[1]) : "";
};

function parseFeed(xml, feed) {
  const isAtom = /<entry[\s>]/.test(xml);
  const chunks = xml.split(isAtom ? /<entry[\s>]/ : /<item[\s>]/).slice(1);
  return chunks.map((raw) => {
    const block = raw.split(isAtom ? "</entry>" : "</item>")[0];
    const title = pick(block, /<title[^>]*>([\s\S]*?)<\/title>/);
    let link = "";
    const atomLink = block.match(/<link[^>]*rel="alternate"[^>]*href="([^"]+)"/) || block.match(/<link[^>]*href="([^"]+)"[^>]*\/?>/);
    const rssLink = block.match(/<link[^>]*>([\s\S]*?)<\/link>/);
    link = atomLink ? atomLink[1] : rssLink ? stripTags(rssLink[1]) : "";
    const dateRaw = pick(block, /<(?:pubDate|published|updated|dc:date)[^>]*>([\s\S]*?)<\/(?:pubDate|published|updated|dc:date)>/);
    const desc = pick(block, /<(?:description|summary|content:encoded)[^>]*>([\s\S]*?)<\/(?:description|summary|content:encoded)>/);
    const media =
      (block.match(/<enclosure[^>]*url="([^"]+)"/) || [])[1] ||
      (block.match(/<media:content[^>]*url="([^"]+)"/) || [])[1] ||
      (block.match(/<media:thumbnail[^>]*url="([^"]+)"/) || [])[1] ||
      "";
    const author = pick(block, /<(?:dc:creator|author)[^>]*>([\s\S]*?)<\/(?:dc:creator|author)>/).replace(/^.*?\(|\).*$/g, "");
    const ts = Date.parse(dateRaw);
    return {
      kind: "rss",
      feed: feed.id,
      feedName: feed.name,
      title,
      url: link,
      date: Number.isFinite(ts) ? new Date(ts).toISOString().slice(0, 10) : "",
      excerpt: desc.slice(0, 420),
      image: media,
      creator: author || feed.name,
    };
  }).filter((it) => it.title && it.url && it.date);
}

async function getText(url, ms = 15000) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctl.signal, headers: { "User-Agent": UA, Accept: "*/*" }, redirect: "follow" });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.text();
  } finally {
    clearTimeout(t);
  }
}

/* ---------- GitHub ---------- */
const GH_QUERIES = [
  "topic:ai-video sort:stars",
  "topic:text-to-video sort:stars",
  "topic:video-generation sort:stars",
  "topic:ai-filmmaking sort:stars",
  '"AI video" in:description stars:>800',
  '"video generation" in:description stars:>1200',
  "comfyui in:name stars:>1500",
];

const GH_BLOCK = /(dictatorship|propaganda|wechat|whatsapp|douyin.*(download|clone)|tiktok.*(download|clone)|porn|nsfw|wallpaper|camera app)/i;
const GH_KEEP = /(video|film|animat|diffusion|comfy|render|frame|motion|cinematic|subtitle|vfx|3d|avatar|lip.?sync|talking|restor|interpolat|upscal)/i;

async function fromGitHub() {
  const seen = new Map();
  for (const q of GH_QUERIES) {
    try {
      const { stdout } = await run("gh", [
        "api",
        `search/repositories?q=${encodeURIComponent(q)}&sort=stars&order=desc&per_page=20`,
      ], { maxBuffer: 12 * 1024 * 1024 });
      const items = (JSON.parse(stdout).items || []);
      for (const r of items) {
        if (seen.has(r.full_name)) continue;
        const desc = r.description || "";
        if (!desc || GH_BLOCK.test(`${r.full_name} ${desc}`) || !GH_KEEP.test(`${r.full_name} ${desc}`)) continue;
        seen.set(r.full_name, {
          kind: "github",
          feed: "github",
          feedName: "GitHub",
          repo: r.full_name,
          title: r.name,
          url: r.html_url,
          date: (r.created_at || r.pushed_at || "").slice(0, 10),
          pushed: (r.pushed_at || "").slice(0, 10),
          excerpt: desc,
          stars: r.stargazers_count,
          forks: r.forks_count,
          language: r.language || "",
          topics: r.topics || [],
          image: `https://opengraph.githubassets.com/1/${r.full_name}`,
          creator: r.owner.login,
          homepage: r.homepage || "",
          archived: !!r.archived,
        });
      }
    } catch (e) {
      console.error(`[github] ${q} -> ${e.message}`);
    }
  }
  return [...seen.values()].sort((a, b) => b.stars - a.stars);
}

/* ---------- og:image 兜底 ---------- */
async function ogImage(url) {
  try {
    const html = await getText(url, 12000);
    const m =
      html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i) ||
      html.match(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i);
    return m ? m[1].replace(/&amp;/g, "&") : "";
  } catch {
    return "";
  }
}

/* ---------- main ---------- */
const args = process.argv.slice(2);
const outIdx = args.indexOf("--out");
const outPath = path.resolve(outIdx > -1 ? args[outIdx + 1] : "raw.json");
const imgDir = path.resolve("assets/raw");

async function main() {
  const started = Date.now();
  const all = [];

  const feedJobs = FEEDS.map(async (f) => {
    try {
      const xml = await getText(f.url);
      const items = parseFeed(xml, f);
      const kept = items
        .filter((it) => {
          if (!f.trust && !TITLE_VIDEO.test(it.title)) return false;
          const hay = `${it.title} ${it.excerpt}`;
          return f.ai ? true : AI_RE.test(hay);
        })
        .sort((a, b) => (a.date < b.date ? 1 : -1))
        .slice(0, f.cap);
      console.log(`[rss] ${f.name.padEnd(14)} ${items.length} items -> keep ${kept.length}`);
      return kept;
    } catch (e) {
      console.error(`[rss] ${f.name} -> ${e.message}`);
      return [];
    }
  });

  const [feeds, gh] = await Promise.all([Promise.all(feedJobs), fromGitHub()]);
  feeds.forEach((list) => all.push(...list));
  console.log(`[github] kept ${gh.length} repos`);
  all.push(...gh.slice(0, 26));

  // 去重
  const byKey = new Map();
  for (const it of all) {
    const key = (it.url || "").replace(/[?#].*$/, "").replace(/\/$/, "").toLowerCase() || it.title.toLowerCase();
    if (!byKey.has(key)) byKey.set(key, it);
  }
  let list = [...byKey.values()];

  // og:image 兜底
  const need = list.filter((it) => !it.image).slice(0, 40);
  let i = 0;
  const workers = Array.from({ length: 8 }, async () => {
    while (i < need.length) {
      const it = need[i++];
      it.image = await ogImage(it.url);
    }
  });
  await Promise.all(workers);

  await mkdir(imgDir, { recursive: true });
  list.sort((a, b) => (a.date < b.date ? 1 : -1));

  const payload = {
    generatedAt: new Date().toISOString(),
    sources: FEEDS.map((f) => ({ id: f.id, name: f.name, url: f.url })),
    count: list.length,
    items: list,
  };
  await writeFile(outPath, JSON.stringify(payload, null, 1));
  console.log(`\n-> ${list.length} items in ${((Date.now() - started) / 1000).toFixed(1)}s -> ${outPath}`);
  console.log(`   with image: ${list.filter((x) => x.image).length}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
