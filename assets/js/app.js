/* ============================================================
   FRAMELOOP — app
   纯前端 SPA（hash 路由），零依赖，静态托管即可运行
   数据：assets/js/data.js（由 scripts/collect.mjs 采集后人工策展）
   ============================================================ */
(function () {
  "use strict";

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const app = $("#app");

  const KIND_BY_ID = Object.fromEntries(KINDS.map((k) => [k.id, k]));
  const SOURCE_BY_ID = Object.fromEntries(SOURCES.map((s) => [s.id, s]));
  const BY_ID = Object.fromEntries(ENTRIES.map((e) => [e.id, e]));
  const MEDIA = ENTRIES.filter((e) => e.kind !== "tool");
  const REPOS = ENTRIES.filter((e) => e.kind === "tool").sort((a, b) => b.stats.stars - a.stats.stars);

  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };

  /* ---------------- utils ---------------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const dateCn = (iso) => { const d = new Date(iso + "T00:00:00"); return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`; };
  const kfmt = (n) => (n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1) + "k" : String(n));
  const kindName = (id) => (KIND_BY_ID[id] || {}).name || id;
  const kindEn = (id) => (KIND_BY_ID[id] || {}).en || "";
  const srcName = (id) => (SOURCE_BY_ID[id] || {}).name || id;
  const kindCount = (id) => ENTRIES.filter((e) => e.kind === id).length;
  const srcCount = (id) => ENTRIES.filter((e) => e.source === id).length;
  const lastOf = (id) => ENTRIES.filter((e) => e.source === id).map((e) => e.date).sort().pop() || "";

  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("is-on");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("is-on"), 2200);
  }

  const ICON = {
    play: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.6l9 5.4-9 5.4z" fill="currentColor"/></svg>',
    heart: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13.4S1.9 9.9 1.9 5.9A3.1 3.1 0 018 4.2a3.1 3.1 0 016.1 1.7c0 4-6.1 7.5-6.1 7.5z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>',
    heartFill: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13.4S1.9 9.9 1.9 5.9A3.1 3.1 0 018 4.2a3.1 3.1 0 016.1 1.7c0 4-6.1 7.5-6.1 7.5z" fill="currentColor"/></svg>',
    arr: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13L13 3M13 3H6M13 3v7" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>',
    back: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13 8H3M7 3.6L2.6 8 7 12.4" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    left: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    right: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    link: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6.4 9.6l3.2-3.2M6.9 4.2l.9-.9a2.7 2.7 0 013.9 3.9l-.9.9M9.1 11.8l-.9.9a2.7 2.7 0 01-3.9-3.9l.9-.9" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
    star: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.8l1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.6l-3.8 2 .7-4.3-3.1-3 4.3-.6z" fill="currentColor"/></svg>',
    fork: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="4" cy="4" r="1.8" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="12" cy="4" r="1.8" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="8" cy="12.5" r="1.8" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M4 5.8v1.4c0 1.6 1.2 2.4 2.6 2.6M12 5.8v1.4c0 1.6-1.2 2.4-2.6 2.6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
  };

  /* ---------------- cards ---------------- */
  function mediaCard(e, o) {
    o = o || {};
    const saved = isSaved(e.id);
    return `
    <article class="card card-media ${o.cls || ""}" data-id="${e.id}">
      <a class="thumb-a" href="#/work/${e.id}" aria-label="${esc(e.title)}">
        <div class="thumb">
          <img src="${e.image}" alt="${esc(e.title)}" width="1200" height="675" loading="${o.eager ? "eager" : "lazy"}" decoding="async" />
          <div class="top-badges">
            <span class="badge kind k-${e.kind}">${esc(kindName(e.kind))}</span>
            <span class="badge src">${esc(srcName(e.source))}</span>
          </div>
          <div class="veil"><span class="play-dot">${ICON.arr}</span></div>
        </div>
      </a>
      <button class="save-btn ${saved ? "is-on" : ""}" data-save="${e.id}" aria-pressed="${saved}" aria-label="收藏 ${esc(e.title)}">${saved ? ICON.heartFill : ICON.heart}</button>
      <div class="meta">
        <div class="meta-row">
          <a class="title" href="#/work/${e.id}">${esc(e.title)}<span>${esc(e.sub)}</span></a>
        </div>
        <div class="sub-row">
          <span>${esc(e.author)}</span><i class="sep"></i>
          <span>${dateCn(e.date)}</span><i class="sep"></i>
          <span>${esc(e.tags[0])}</span>
        </div>
      </div>
    </article>`;
  }

  function repoCard(e, o) {
    o = o || {};
    const saved = isSaved(e.id);
    return `
    <article class="card card-repo ${o.cls || ""}" data-id="${e.id}">
      <a class="thumb-a" href="#/work/${e.id}" aria-label="${esc(e.title)}">
        <div class="thumb repo-tile">
          <div class="rt-top">
            <span class="badge kind k-tool">工具</span>
            <span class="rt-lang">${esc(e.stats.language)}</span>
          </div>
          <div class="rt-name">${esc(e.title)}</div>
          <div class="rt-repo">${esc(e.sub)}</div>
          <p class="rt-sum">${esc(e.summary)}</p>
          <div class="rt-foot">
            <span class="rt-stat">${ICON.star}${kfmt(e.stats.stars)}</span>
            <span class="rt-stat">${ICON.fork}${kfmt(e.stats.forks)}</span>
            <span class="rt-push">${dateCn(e.stats.pushed)}</span>
          </div>
          <div class="veil"><span class="play-dot">${ICON.arr}</span></div>
        </div>
      </a>
      <button class="save-btn ${saved ? "is-on" : ""}" data-save="${e.id}" aria-pressed="${saved}" aria-label="收藏 ${esc(e.title)}">${saved ? ICON.heartFill : ICON.heart}</button>
      <div class="meta">
        <div class="sub-row">
          <span>${esc(e.author)}</span><i class="sep"></i>
          <span>${e.tags.map((t) => "#" + t).join(" ")}</span>
        </div>
      </div>
    </article>`;
  }

  const cardHTML = (e, o) => (e.kind === "tool" ? repoCard(e, o) : mediaCard(e, o));

  /* ---------------- saved ---------------- */
  function savedList() { return store.get("fl-saved", []); }
  function isSaved(id) { return savedList().indexOf(id) > -1; }
  function toggleSave(id) {
    const list = savedList();
    const i = list.indexOf(id);
    if (i > -1) { list.splice(i, 1); } else { list.unshift(id); }
    store.set("fl-saved", list);
    $$(`[data-save="${id}"]`).forEach((b) => {
      const on = list.indexOf(id) > -1;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", String(on));
      b.innerHTML = on ? ICON.heartFill : ICON.heart;
    });
    toast(list.indexOf(id) > -1 ? "已加入收藏" : "已取消收藏");
    if (location.hash.indexOf("saved=1") > -1) route();
  }

  /* ---------------- home ---------------- */
  function viewHome() {
    const hero = BY_ID[HERO.main] || ENTRIES[0];
    const heroSmall = BY_ID[HERO.small] || MEDIA[1];
    const used = [hero.id, heroSmall.id];
    const picks = FEATURED.filter((id) => used.indexOf(id) < 0).map((id) => BY_ID[id]).filter(Boolean);
    const fill = [...MEDIA].sort((a, b) => (a.date < b.date ? 1 : -1)).filter((e) => used.indexOf(e.id) < 0 && picks.indexOf(e) < 0);
    while (picks.length < 3 && fill.length) picks.push(fill.shift());
    const fMain = picks[0] || MEDIA[0];
    const side = picks.slice(1, 3);
    const latest = [...ENTRIES].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 8);
    const topTools = REPOS.slice(0, 6);
    const maxSrc = Math.max(...SOURCES.map((s) => srcCount(s.id)), 1);

    const kindRows = KINDS.map((k, i) => `
      <a class="cat-row" href="#/works?kind=${k.id}">
        <span class="idx">${pad(i + 1)}</span>
        <span class="nm">${esc(k.name)}<em>${esc(k.en)}</em></span>
        <span class="ct">${pad(kindCount(k.id))}</span>
        <span class="arr">${ICON.arr}</span>
      </a>`).join("");

    const srcCards = SOURCES.map((s) => `
      <a class="model-card" href="#/works?src=${s.id}">
        <div class="mc-top"><span class="mc-name">${esc(s.name)}</span><span class="mc-count">${pad(srcCount(s.id))}</span></div>
        <div class="mc-vendor">${esc(s.note)}</div>
        <div class="bar"><i style="width:${Math.round((srcCount(s.id) / maxSrc) * 100)}%"></i></div>
      </a>`).join("");

    const toolRows = topTools.map((e, i) => `
      <a class="tool-row" href="#/work/${e.id}">
        <span class="tr-idx">${pad(i + 1)}</span>
        <span class="tr-main">
          <span class="tr-name">${esc(e.title)}<em>${esc(e.sub)}</em></span>
          <span class="tr-desc">${esc(e.summary)}</span>
        </span>
        <span class="tr-meta">
          <span class="tr-lang">${esc(e.stats.language)}</span>
          <span class="tr-stars">${ICON.star}${kfmt(e.stats.stars)}</span>
        </span>
      </a>`).join("");

    app.innerHTML = `
    <section class="hero wrap">
      <div class="hero-grid">
        <div class="hero-copy">
          <div class="eyebrow reveal"><span class="dot"></span> AI VIDEO INDEX <span style="opacity:.5">/</span> VOL. 02</div>
          <h1 class="reveal-2">把散落的 AI 影像<br/>收进一个<span class="hl">索引</span>。</h1>
          <p class="lede reveal-3">从 RSS 与 GitHub 抓取条目，人工策展后归档：<b>${STATS.entries}</b> 条案例、模型、工具、技法与行业动态，每条都指向原文。</p>
          <button class="hero-search reveal-3" data-search-open>
            <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="5.6" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M13.2 13.2L17 17" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
            <span class="ph">搜索条目、工具、来源…</span>
            <span class="go">搜索</span>
          </button>
          <div class="hero-stats reveal-3">
            <div><b>${STATS.entries}</b><span>Entries</span></div>
            <div><b>${STATS.cases}</b><span>Cases</span></div>
            <div><b>${STATS.tools}</b><span>Tools</span></div>
            <div><b>${STATS.sources}</b><span>Sources</span></div>
          </div>
        </div>

        <div class="hero-media reveal-2">
          <a class="hero-frame main" href="#/work/${hero.id}" aria-label="${esc(hero.title)}">
            <img src="${hero.image}" alt="${esc(hero.title)}" width="1200" height="675" fetchpriority="high" decoding="async" />
            <span class="chip"><span class="pulse"></span> ${esc(srcName(hero.source))}</span>
            <div class="hero-caption">
              <h3>${esc(hero.title)}</h3>
              <p>${esc(kindName(hero.kind))} · ${dateCn(hero.date)}</p>
            </div>
            <span class="big-play">${ICON.arr}</span>
          </a>
          <a class="hero-frame small" href="#/work/${heroSmall.id}" aria-label="${esc(heroSmall.title)}">
            <img src="${heroSmall.image}" alt="${esc(heroSmall.title)}" width="800" height="450" loading="lazy" decoding="async" />
          </a>
        </div>
      </div>
    </section>

    <section class="sec">
      <div class="wrap">
        <div class="sec-head">
          <div>
            <div class="eyebrow"><span class="dot"></span> EDITOR'S PICKS</div>
            <h2>编辑精选</h2>
            <p class="sub">本期挑出的四条：获奖的 AI 恐怖短片、HeyGen 开源的视频编辑器，以及两条可直接点回原文的案例记录。</p>
          </div>
          <a class="more" href="#/works?pick=1">全部精选 ${ICON.arr}</a>
        </div>
        <div class="feat-grid">
          ${cardHTML(fMain, { cls: "feat-main", eager: true })}
          <div class="feat-side">${side.map((e) => cardHTML(e)).join("")}</div>
        </div>
      </div>
    </section>

    <section class="sec">
      <div class="wrap">
        <div class="sec-head">
          <div>
            <div class="eyebrow"><span class="dot"></span> LATEST INTAKE</div>
            <h2>最新收录</h2>
          </div>
          <div class="rail-nav">
            <button data-rail="-1" aria-label="向左滚动">${ICON.left}</button>
            <button data-rail="1" aria-label="向右滚动">${ICON.right}</button>
          </div>
        </div>
        <div class="rail-wrap"><div class="rail" id="rail">${latest.map((e) => cardHTML(e)).join("")}</div></div>
      </div>
    </section>

    <section class="sec" id="categories">
      <div class="wrap">
        <div class="sec-head">
          <div>
            <div class="eyebrow"><span class="dot"></span> INDEX</div>
            <h2>分类目录</h2>
            <p class="sub">按「拿来干什么」分类，而不是按平台或模型名称。</p>
          </div>
          <a class="more" href="#/works">浏览全部 ${ICON.arr}</a>
        </div>
        <div class="cat-grid">${kindRows}</div>
      </div>
    </section>

    <section class="sec" id="sources">
      <div class="wrap">
        <div class="sec-head">
          <div>
            <div class="eyebrow"><span class="dot"></span> SOURCES</div>
            <h2>采集来源</h2>
            <p class="sub">四个 RSS 源 + GitHub 仓库检索，每天重跑一次采集脚本。</p>
          </div>
          <a class="more" href="#/sources">怎么采集的 ${ICON.arr}</a>
        </div>
        <div class="model-grid">${srcCards}</div>
      </div>
    </section>

    <section class="sec" id="tools">
      <div class="wrap">
        <div class="sec-head">
          <div>
            <div class="eyebrow"><span class="dot"></span> OPEN SOURCE</div>
            <h2>工具榜</h2>
            <p class="sub">按 Star 排序的开源项目，覆盖工作流、剪辑器与生成模型。</p>
          </div>
          <a class="more" href="#/works?kind=tool&sort=stars">全部工具 ${ICON.arr}</a>
        </div>
        <div class="tool-list">${toolRows}</div>
      </div>
    </section>

    <section class="sec">
      <div class="wrap">
        <div class="steps">
          <div class="step"><span class="mono">01 / COLLECT</span><h3>采集</h3><p>Node 脚本并发抓取 RSS / Atom，并用 GitHub Search API 检索 topic 为 ai-video、text-to-video 的仓库。</p></div>
          <div class="step"><span class="mono">02 / CURATE</span><h3>策展</h3><p>人工筛掉跑题条目，补中文标题与摘要，判定分类与标签，保留原文链接与发布时间。</p></div>
          <div class="step"><span class="mono">03 / ARCHIVE</span><h3>归档</h3><p>封面本地化转 WebP，数据写入 data.js，静态直出到 CDN；不做二次转载。</p></div>
        </div>
      </div>
    </section>
    `;
  }

  /* ---------------- works ---------------- */
  function parseQuery(qs) {
    const o = {};
    (qs || "").split("&").forEach((kv) => {
      if (!kv) return;
      const i = kv.indexOf("=");
      const k = i < 0 ? kv : kv.slice(0, i);
      const v = i < 0 ? "" : kv.slice(i + 1);
      o[decodeURIComponent(k)] = decodeURIComponent(v || "");
    });
    return o;
  }
  function buildQuery(o) {
    const parts = Object.keys(o).filter((k) => o[k] !== "" && o[k] != null).map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(o[k])}`);
    return parts.length ? "?" + parts.join("&") : "";
  }

  let visibleCount = 12;

  function filterEntries(q) {
    let list = ENTRIES.slice();
    if (q.saved === "1") { const s = savedList(); list = list.filter((e) => s.indexOf(e.id) > -1); }
    if (q.pick === "1") list = list.filter((e) => FEATURED.indexOf(e.id) > -1);
    if (q.kind) list = list.filter((e) => e.kind === q.kind);
    if (q.src) list = list.filter((e) => e.source === q.src);
    if (q.tag) list = list.filter((e) => e.tags.indexOf(q.tag) > -1);
    if (q.q) {
      const s = q.q.trim().toLowerCase();
      list = list.filter((e) => (
        e.title + " " + e.sub + " " + e.summary + " " + e.tags.join(" ") + " " + e.author + " " + kindName(e.kind) + " " + srcName(e.source)
      ).toLowerCase().includes(s));
    }
    const sort = q.sort || "new";
    if (sort === "new") list.sort((a, b) => (a.date < b.date ? 1 : -1));
    if (sort === "old") list.sort((a, b) => (a.date > b.date ? 1 : -1));
    if (sort === "stars") list.sort((a, b) => ((b.stats ? b.stats.stars : -1) - (a.stats ? a.stats.stars : -1)));
    if (sort === "kind") list.sort((a, b) => (a.kind < b.kind ? -1 : 1));
    return list;
  }

  function viewWorks(q) {
    const list = filterEntries(q);
    const shown = list.slice(0, visibleCount);

    const pills = [{ id: "", name: "全部", n: ENTRIES.length }]
      .concat(KINDS.map((k) => ({ id: k.id, name: k.name, n: kindCount(k.id) })))
      .map((c) => `<button class="pill ${(q.kind || "") === c.id ? "is-on" : ""}" data-filter="kind" data-val="${c.id}">${esc(c.name)}<em>${c.n}</em></button>`).join("");

    const srcOpts = ['<option value="">全部来源</option>'].concat(SOURCES.map((s) => `<option value="${s.id}" ${q.src === s.id ? "selected" : ""}>${esc(s.name)}（${srcCount(s.id)}）</option>`)).join("");
    const sortOpts = [["new", "最新收录"], ["old", "最早收录"], ["stars", "Star 最多"], ["kind", "按分类"]].map(([v, n]) => `<option value="${v}" ${(q.sort || "new") === v ? "selected" : ""}>${n}</option>`).join("");

    const headTitle = q.kind ? kindName(q.kind) : q.saved === "1" ? "我的收藏" : q.pick === "1" ? "编辑精选" : q.q ? `搜索：${esc(q.q)}` : q.src ? srcName(q.src) : "全部条目";
    const headSub = q.kind ? (KIND_BY_ID[q.kind] || {}).desc : q.saved === "1" ? "本机保存的片单，换设备不会同步。" : "案例、模型、工具、技法与行业动态，按分类、来源、标签与关键词交叉筛选。";
    const resultLabel = q.q ? "KEYWORD · " + esc(q.q) : q.kind ? esc(kindEn(q.kind)).toUpperCase() : q.src ? esc(srcName(q.src)).toUpperCase() : "ALL ENTRIES";

    app.innerHTML = `
    <div class="wrap">
      <div class="page-head">
        <div class="eyebrow"><span class="dot"></span> LIBRARY <span style="opacity:.5">/</span> ${pad(STATS.entries)} ENTRIES</div>
        <h1>${esc(headTitle)}</h1>
        <p>${esc(headSub)}</p>
        <div class="count-line"><span>${pad(list.length)}</span> 条结果 <span style="opacity:.4">·</span> 最后更新 ${dateCn(UPDATED)}</div>
      </div>
    </div>

    <div class="filters">
      <div class="wrap filters-in">
        <div class="pills">${pills}</div>
        <select class="f-select" data-filter="src" aria-label="按来源筛选">${srcOpts}</select>
        <select class="f-select" data-filter="sort" aria-label="排序">${sortOpts}</select>
        <label class="f-search">
          <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="5.6" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M13.2 13.2L17 17" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
          <input id="fq" type="search" placeholder="筛选关键词…" value="${esc(q.q || "")}" aria-label="关键词筛选" />
        </label>
        <button class="pill ${q.saved === "1" ? "is-on" : ""}" data-filter="saved" data-val="${q.saved === "1" ? "" : "1"}">${ICON.heart} 收藏<em>${savedList().length}</em></button>
        <button class="f-clear" data-clear>清除</button>
      </div>
    </div>

    <div class="wrap gallery-body">
      <div class="result-line"><span>${resultLabel}</span><span>${shown.length} / ${list.length}</span></div>
      ${list.length ? `<div class="grid-works">${shown.map((e) => cardHTML(e)).join("")}</div>
      ${list.length > shown.length ? `<div class="load-more"><button data-more>加载更多（${list.length - shown.length}）</button></div>` : ""}` :
      `<div class="empty">
         <h3>这里还没有条目</h3>
         <p>换一个关键词，或者清掉筛选条件再试一次。</p>
         <button class="btn-ghost" data-clear>清除全部筛选</button>
       </div>`}
    </div>`;
  }

  /* ---------------- sources ---------------- */
  function viewSources() {
    const rows = SOURCES.map((s) => {
      const items = ENTRIES.filter((e) => e.source === s.id).sort((a, b) => (a.date < b.date ? 1 : -1));
      return `
      <div class="src-row">
        <div class="sr-head">
          <a class="sr-name" href="#/works?src=${s.id}">${esc(s.name)}</a>
          <span class="sr-kind mono">${s.kind === "api" ? "SEARCH API" : "RSS / ATOM"}</span>
          <span class="sr-count">${pad(items.length)} 条</span>
        </div>
        <p class="sr-note">${esc(s.note)}</p>
        <p class="sr-last">最近一条：${items.length ? dateCn(items[0].date) + " · " + esc(items[0].title) : "—"}</p>
        <a class="sr-link" href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.url)} ${ICON.arr}</a>
      </div>`;
    }).join("");

    app.innerHTML = `
    <div class="wrap about">
      <div class="about-hero">
        <div class="eyebrow"><span class="dot"></span> INGEST PIPELINE</div>
        <h1>条目从哪来，<br/>怎么变成一条档案。</h1>
        <p>本站不是投稿站，也不做二次转载。所有条目由脚本从公开 RSS / Atom 与 GitHub 检索接口抓取，经人工筛选后归档，正文只保留中文摘要与原文链接。</p>
      </div>

      <div class="src-list">${rows}</div>

      <div class="about-grid" style="margin-top:52px">
        <div class="about-card">
          <h3>采集脚本</h3>
          <p><code>scripts/collect.mjs</code> 并发拉取全部源，解析 RSS / Atom，按标题关键词做第一轮过滤；GitHub 侧用 <code>topic:ai-video</code>、<code>text-to-video</code> 等查询按 Star 排序取前 20。</p>
          <p style="margin-top:8px">原始结果写入 <code>assets/raw.json</code>，保留标题、链接、发布时间、摘要与封面地址，便于复核。</p>
        </div>
        <div class="about-card">
          <h3>策展规则</h3>
          <ul>
            <li>只收与「用 AI 做视频」直接相关的条目，跑题的一律剔除</li>
            <li>标题与摘要中文化，原文标题保留在副标题位置</li>
            <li>按案例 / 模型 / 工具 / 技法 / 行业五类归档</li>
            <li>封面本地化转 WebP，避免外链失效</li>
          </ul>
        </div>
        <div class="about-card">
          <h3>更新节奏</h3>
          <p>每天重跑一次采集，人工复核后发布。最近一次更新：<b>${dateCn(UPDATED)}</b>。</p>
          <p style="margin-top:8px">来源停更或条目过期时，条目会保留在档案里，不做删除——索引的价值在于可回溯。</p>
        </div>
        <div class="about-card" id="license">
          <h3>版权与免责</h3>
          <p>条目标题、摘要与封面版权归原作者与发布平台所有，本站仅作索引与评论用途。点击条目详情可跳转原文；如需下架，请来信说明。</p>
          <p style="margin-top:8px">联系：<code>hello@frameloop.art</code></p>
        </div>
      </div>
    </div>`;
  }

  /* ---------------- detail ---------------- */
  function viewDetail(id) {
    const e = BY_ID[id];
    if (!e) {
      app.innerHTML = `<div class="wrap" style="padding:120px 0"><h1>找不到这条档案</h1><p style="margin-top:12px"><a href="#/works" style="border-bottom:1px solid var(--accent)">返回全部条目</a></p></div>`;
      return;
    }
    const src = SOURCE_BY_ID[e.source] || {};
    const sameKind = ENTRIES.filter((x) => x.kind === e.kind && x.id !== e.id);
    const rel = sameKind.slice(0, 3);
    const saved = isSaved(e.id);
    const idx = ENTRIES.findIndex((x) => x.id === e.id);
    const prev = ENTRIES[(idx - 1 + ENTRIES.length) % ENTRIES.length];
    const next = ENTRIES[(idx + 1) % ENTRIES.length];
    const isRepo = e.kind === "tool";

    const heroBlock = isRepo ? `
      <div class="repo-hero">
        <div class="rh-head">
          <span class="rh-repo mono">${esc(e.sub)}</span>
          <span class="rh-lang">${esc(e.stats.language)}</span>
        </div>
        <div class="rh-stats">
          <div><b>${kfmt(e.stats.stars)}</b><span>Stars</span></div>
          <div><b>${kfmt(e.stats.forks)}</b><span>Forks</span></div>
          <div><b>${dateCn(e.date).slice(2)}</b><span>创建</span></div>
          <div><b>${dateCn(e.stats.pushed).slice(2)}</b><span>最近提交</span></div>
        </div>
        <a class="rh-cta" href="${esc(e.url)}" target="_blank" rel="noopener">在 GitHub 打开 ${ICON.arr}</a>
      </div>`
      : `
      <div class="still">
        <img src="${e.image}" alt="${esc(e.title)}" width="1200" height="675" fetchpriority="high" decoding="async" />
        <div class="still-bar">
          <span class="mono">${esc(srcName(e.source))} · ${dateCn(e.date)}</span>
          <a href="${esc(e.url)}" target="_blank" rel="noopener">阅读原文 ${ICON.arr}</a>
        </div>
      </div>`;

    app.innerHTML = `
    <div class="wrap detail">
      <a class="back" href="#/works">${ICON.back} 返回索引</a>

      <div class="d-head">
        <div class="kicker">
          <span class="k-cat">${esc(kindName(e.kind))}</span>
          <span class="k-en">${esc(kindEn(e.kind))} <span style="opacity:.45">/</span> ${esc(srcName(e.source))}</span>
        </div>
        <h1>${esc(e.title)}</h1>
        <p class="d-brief">${esc(e.sub)}</p>
      </div>

      <div class="d-grid">
        <div class="player-col">
          ${heroBlock}

          <div class="d-abstract">
            <span class="mono">Abstract · 摘要</span>
            <p>${esc(e.summary)}</p>
          </div>

          <div class="p-note">
            <span class="mono">Index Note</span>
            <p>${isRepo
              ? "本条为开源仓库索引：摘要由本站撰写，Star / Fork 与时间取自 GitHub API，随仓库变化。代码与文档版权归作者所有，请以仓库 README 为准。"
              : "本条为外链索引：摘要由本站撰写，配图与标题版权归原发布方所有。完整内容、数据与结论请点击「阅读原文」核对，本站不做全文转载。"}</p>
            <a href="#/sources">采集方式与免责说明 ${ICON.arr}</a>
          </div>
        </div>

        <aside class="d-side">
          <div class="side-block" style="border-top:0;padding-top:0">
            <h4>Source</h4>
            <a class="src-mini" href="#/works?src=${e.source}">
              <span class="src-mark">${esc(srcName(e.source).slice(0, 2))}</span>
              <span>
                <span class="sm-n">${esc(srcName(e.source))}</span>
                <span class="sm-s">${esc(src.note || "")}</span>
              </span>
            </a>
          </div>

          <div class="side-block">
            <h4>Record</h4>
            <dl class="meta-list" style="margin:0">
              <div><dt>分类</dt><dd><a href="#/works?kind=${e.kind}">${esc(kindName(e.kind))}</a></dd></div>
              <div><dt>作者</dt><dd>${esc(e.author)}</dd></div>
              <div><dt>发布</dt><dd>${dateCn(e.date)}</dd></div>
              ${isRepo ? `<div><dt>语言</dt><dd>${esc(e.stats.language)}</dd></div>
              <div><dt>Stars</dt><dd>${e.stats.stars.toLocaleString("en-US")}</dd></div>
              <div><dt>Forks</dt><dd>${e.stats.forks.toLocaleString("en-US")}</dd></div>` : ""}
              <div><dt>收录</dt><dd>${dateCn(UPDATED)}</dd></div>
            </dl>
          </div>

          <div class="side-block">
            <h4>Tags</h4>
            <div class="tag-row">${e.tags.map((t) => `<a class="tag" href="#/works?tag=${encodeURIComponent(t)}">#${esc(t)}</a>`).join("")}</div>
          </div>

          <div class="d-actions">
            <a class="act-primary" href="${esc(e.url)}" target="_blank" rel="noopener">${isRepo ? "打开仓库" : "阅读原文"} ${ICON.arr}</a>
            <button class="${saved ? "is-on" : ""}" data-save="${e.id}">${saved ? ICON.heartFill : ICON.heart} ${saved ? "已收藏" : "收藏"}</button>
            <button data-share="${e.id}">${ICON.link} 分享</button>
          </div>
        </aside>
      </div>

      <div class="related">
        <h3>同一分类</h3>
        <div class="grid-works">${rel.map((x) => cardHTML(x)).join("")}</div>
        <div class="pn">
          <a class="back" style="margin:0" href="#/work/${prev.id}">${ICON.left} ${esc(prev.title)}</a>
          <a class="back" style="margin:0" href="#/work/${next.id}">${esc(next.title)} ${ICON.right}</a>
        </div>
      </div>
    </div>`;
  }

  /* ---------------- about ---------------- */
  function viewAbout() {
    app.innerHTML = `
    <div class="wrap about">
      <div class="about-hero">
        <div class="eyebrow"><span class="dot"></span> ABOUT FRAMELOOP</div>
        <h1>一个给 AI 影像<br/>用的索引柜。</h1>
        <p>AI 视频的进展不再只发生在论文里，它散落在厂商博客、产业媒体、视效技术站和 GitHub 的 commit 里。FRAMELOOP 把这些碎片抓下来、翻译成中文、按用途归档，让你在动手之前先看清这一周发生了什么。</p>
      </div>

      <div class="about-grid">
        <div class="about-card">
          <h3>它收什么</h3>
          <ul>
            <li><b>案例</b>：品牌、工作室与片方把 AI 放进真实制作流程的记录</li>
            <li><b>模型</b>：视频生成模型的发布、系统卡与能力边界</li>
            <li><b>工具</b>：可安装、可运行的开源项目，附 Star 与语言</li>
            <li><b>技法</b>：工作流、工程化与创作方法的一手拆解</li>
            <li><b>行业</b>：授权、版权、成本与平台规则的变动</li>
          </ul>
        </div>
        <div class="about-card">
          <h3>它不收什么</h3>
          <p>产品促销、跑分榜单、无来源的「十大神器」合集，以及无法追溯到原文的二手转述。收录标准只有一条：能点回原文，且原文里有可核对的事实。</p>
          <p style="margin-top:8px">索引不做排名，Star 数只作为「这个项目被多少人用过」的粗略参考。</p>
        </div>
        <div class="about-card" id="license">
          <h3>版权与免责</h3>
          <p>标题、摘要引用与封面版权归原作者与发布平台所有，本站仅作索引与评论用途，不存储、不转载原文。需要下架请来信。</p>
          <p style="margin-top:8px">联系：<code>hello@frameloop.art</code></p>
        </div>
        <div class="about-card">
          <h3>技术栈</h3>
          <p>原生 HTML / CSS / JavaScript，零构建、零运行时依赖；hash 路由 + 数据驱动渲染，静态直出部署在 Cloudflare Pages。</p>
          <p style="margin-top:8px">采集侧为 Node 脚本（<code>scripts/collect.mjs</code>），无第三方解析库；封面统一裁切为 1200×675 的 WebP。</p>
        </div>
      </div>
    </div>`;
  }

  /* ---------------- router ---------------- */
  let lastPath = "";

  function route() {
    const raw = location.hash.replace(/^#/, "") || "/";
    const [path, qs] = raw.split("?");
    const q = parseQuery(qs);
    const parts = path.split("/").filter(Boolean);

    let view = "home", arg = "";
    if (parts[0] === "works") view = "works";
    else if (parts[0] === "work") { view = "detail"; arg = parts[1]; }
    else if (parts[0] === "sources") view = "sources";
    else if (parts[0] === "about") view = "about";

    $("#nav").classList.remove("is-open");
    $("#menuBtn").setAttribute("aria-expanded", "false");

    if (view === "home") viewHome();
    else if (view === "works") viewWorks(q);
    else if (view === "detail") viewDetail(arg);
    else if (view === "sources") viewSources();
    else if (view === "about") viewAbout();

    if (view !== "works" || lastPath.split("?")[0] !== path) visibleCount = 12;

    setActiveNav(view);
    if (path !== lastPath.split("?")[0] && !(view === "works" && lastPath.indexOf("/works") === 0 && !location.hash.includes("#/"))) {
      window.scrollTo(0, 0);
    }
    lastPath = raw;
  }

  function setActiveNav(view) {
    $$("#nav a").forEach((a) => a.classList.remove("is-active"));
    const map = { home: "home", works: "works", detail: "works", sources: "sources", about: "about" };
    const key = map[view];
    if (key) { const el = $(`#nav a[data-nav="${key}"]`); if (el) el.classList.add("is-active"); }
  }

  function go(hash) {
    if (location.hash === hash) { route(); return; }
    location.hash = hash;
  }

  /* ---------------- filters ---------------- */
  function currentQuery() {
    const raw = location.hash.replace(/^#/, "");
    return parseQuery(raw.split("?")[1]);
  }

  function setParam(k, v) {
    const q = currentQuery();
    if (v === "" || v == null) delete q[k]; else q[k] = v;
    history.replaceState(null, "", "#/works" + buildQuery(q));
    visibleCount = 12;
    route();
  }

  app.addEventListener("click", (ev) => {
    const saveBtn = ev.target.closest("[data-save]");
    if (saveBtn) { ev.preventDefault(); toggleSave(saveBtn.getAttribute("data-save")); return; }

    const shareBtn = ev.target.closest("[data-share]");
    if (shareBtn) {
      const e = BY_ID[shareBtn.getAttribute("data-share")];
      const url = location.origin + location.pathname + `#/work/${e.id}`;
      const done = () => toast("链接已复制");
      if (navigator.share) { navigator.share({ title: e.title, url }).catch(() => {}); }
      else if (navigator.clipboard) { navigator.clipboard.writeText(url).then(done).catch(() => toast(url)); }
      else toast(url);
      return;
    }

    const filterBtn = ev.target.closest("[data-filter]");
    if (filterBtn && filterBtn.tagName === "BUTTON") {
      const k = filterBtn.getAttribute("data-filter");
      if (k === "saved") setParam("saved", filterBtn.getAttribute("data-val"));
      else {
        const v = filterBtn.getAttribute("data-val");
        setParam(k, currentQuery()[k] === v ? "" : v);
      }
      return;
    }

    if (ev.target.closest("[data-clear]")) { history.replaceState(null, "", "#/works"); visibleCount = 12; route(); return; }
    if (ev.target.closest("[data-more]")) { visibleCount += 12; route(); return; }

    const railBtn = ev.target.closest("[data-rail]");
    if (railBtn) { const rail = $("#rail"); if (rail) rail.scrollBy({ left: rail.clientWidth * 0.8 * Number(railBtn.getAttribute("data-rail")), behavior: "smooth" }); return; }

    if (ev.target.closest("[data-search-open]")) { openSearch(); return; }
  });

  app.addEventListener("change", (ev) => {
    const sel = ev.target.closest("select[data-filter]");
    if (sel) setParam(sel.getAttribute("data-filter"), sel.value);
  });

  let qTimer = null;
  app.addEventListener("input", (ev) => {
    if (ev.target.id === "fq") {
      const v = ev.target.value;
      clearTimeout(qTimer);
      qTimer = setTimeout(() => {
        const q = currentQuery();
        if (v) q.q = v; else delete q.q;
        history.replaceState(null, "", "#/works" + buildQuery(q));
        visibleCount = 12;
        route();
        const el = $("#fq"); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      }, 280);
    }
  });

  /* ---------------- search overlay ---------------- */
  const cmdk = $("#cmdk");
  const cmdkInput = $("#cmdkInput");
  const cmdkBody = $("#cmdkBody");
  let cmdkItems = [], cmdkActive = 0;

  const HOT = ["短片", "剪辑器", "开源权重", "版权", "成本", "工作流"];

  function score(e, s) {
    const t = e.title.toLowerCase(), sub = e.sub.toLowerCase(), tags = e.tags.join(" ").toLowerCase();
    const meta = (e.author + " " + kindName(e.kind) + " " + srcName(e.source)).toLowerCase();
    let sc = 0;
    if (t.includes(s)) sc += 60;
    if (sub.includes(s)) sc += 40;
    if (tags.includes(s)) sc += 30;
    if (meta.includes(s)) sc += 20;
    if (e.summary.toLowerCase().includes(s)) sc += 26;
    return sc;
  }

  function searchRow(e, s) {
    const thumb = e.kind === "tool"
      ? `<span class="ci-repo mono">${esc(e.stats.language.slice(0, 2).toUpperCase())}</span>`
      : `<img src="${e.image}" alt="" loading="lazy" />`;
    return `<div class="cmdk-item" data-work="${e.id}">
      ${thumb}
      <div>
        <div class="ci-t">${esc(e.title)} <span style="color:var(--ink-3);font-weight:400">${esc(e.sub)}</span></div>
        <div class="ci-s">${esc(kindName(e.kind))} · ${esc(srcName(e.source))} · ${dateCn(e.date)}</div>
      </div>
      <span class="ci-k">${ICON.arr}</span>
    </div>`;
  }

  function renderSearch(q) {
    const s = (q || "").trim().toLowerCase();
    if (!s) {
      const picks = FEATURED.map((id) => BY_ID[id]).filter(Boolean);
      cmdkItems = picks.map((e) => ({ type: "work", id: e.id }));
      cmdkBody.innerHTML = `
        <div class="cmdk-hint">热门标签</div>
        <div class="cmdk-chips">${HOT.map((h) => `<button data-hot="${h}">#${h}</button>`).join("")}</div>
        <div class="cmdk-hint">编辑精选</div>
        ${picks.map((e) => searchRow(e, "")).join("")}`;
    } else {
      const list = ENTRIES.map((e) => ({ e, sc: score(e, s) })).filter((x) => x.sc > 0).sort((a, b) => b.sc - a.sc).map((x) => x.e);
      cmdkItems = list.map((e) => ({ type: "work", id: e.id }));
      if (list.length) cmdkItems.push({ type: "all" });
      cmdkBody.innerHTML = list.length
        ? `<div class="cmdk-hint">${list.length} 个匹配</div>` + list.slice(0, 6).map((e) => searchRow(e, s)).join("") +
          `<div class="cmdk-item" data-all="1" style="margin-top:6px;border-top:1px solid var(--line);border-radius:0">
             <span style="width:62px;display:grid;place-items:center;color:var(--ink-3)">${ICON.arr}</span>
             <div><div class="ci-t">在索引里查看全部结果</div><div class="ci-s">${list.length} results for “${esc(q)}”</div></div>
           </div>`
        : `<div style="padding:32px 12px;text-align:center;color:var(--ink-3);font-size:13px">没有匹配 “${esc(q)}” 的条目，换个词试试。</div>
           <div class="cmdk-chips" style="justify-content:center">${HOT.map((h) => `<button data-hot="${h}">#${h}</button>`).join("")}</div>`;
    }
    cmdkActive = 0;
    paintActive();
    $("#cmdkCount").textContent = cmdkItems.length ? `${cmdkItems.length} ITEMS` : "";
  }

  function paintActive() {
    $$(".cmdk-item", cmdkBody).forEach((el, i) => el.classList.toggle("is-active", i === cmdkActive));
    const act = $$(".cmdk-item", cmdkBody)[cmdkActive];
    if (act) act.scrollIntoView({ block: "nearest" });
  }

  function openSearch() {
    cmdk.classList.add("is-open");
    cmdk.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-locked");
    cmdkInput.value = "";
    renderSearch("");
    setTimeout(() => cmdkInput.focus(), 30);
  }
  function closeSearch() {
    cmdk.classList.remove("is-open");
    cmdk.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-locked");
    cmdkInput.blur();
  }

  cmdkInput.addEventListener("input", () => renderSearch(cmdkInput.value));
  cmdk.addEventListener("click", (ev) => {
    if (ev.target === cmdk) closeSearch();
    const hot = ev.target.closest("[data-hot]");
    if (hot) { cmdkInput.value = hot.getAttribute("data-hot"); renderSearch(cmdkInput.value); cmdkInput.focus(); return; }
    const item = ev.target.closest("[data-work]");
    if (item) { const id = item.getAttribute("data-work"); closeSearch(); go(`#/work/${id}`); return; }
    if (ev.target.closest("[data-all]")) { const q = cmdkInput.value.trim(); closeSearch(); go(`#/works?q=${encodeURIComponent(q)}`); }
  });

  cmdkInput.addEventListener("keydown", (ev) => {
    if (ev.key === "ArrowDown") { ev.preventDefault(); cmdkActive = Math.min(cmdkActive + 1, cmdkItems.length - 1); paintActive(); }
    else if (ev.key === "ArrowUp") { ev.preventDefault(); cmdkActive = Math.max(cmdkActive - 1, 0); paintActive(); }
    else if (ev.key === "Enter") {
      const it = cmdkItems[cmdkActive];
      if (!it) {
        const qq = cmdkInput.value.trim();
        if (qq) { closeSearch(); go(`#/works?q=${encodeURIComponent(qq)}`); }
        return;
      }
      if (it.type === "work") { closeSearch(); go(`#/work/${it.id}`); }
      else { const q = cmdkInput.value.trim(); closeSearch(); go(`#/works?q=${encodeURIComponent(q)}`); }
    } else if (ev.key === "Escape") { closeSearch(); }
  });

  /* ---------------- global chrome ---------------- */
  $("#themeBtn").addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    store.set("fl-theme", next);
    try { localStorage.setItem("fl-theme", next); } catch (e) {}
    $('meta[name="theme-color"]').setAttribute("content", next === "dark" ? "#09090B" : "#FAFAFA");
  });

  $("#searchTrigger").addEventListener("click", openSearch);
  $("#menuBtn").addEventListener("click", () => {
    const nav = $("#nav");
    const open = nav.classList.toggle("is-open");
    $("#menuBtn").setAttribute("aria-expanded", String(open));
  });

  document.addEventListener("keydown", (ev) => {
    const meta = ev.metaKey || ev.ctrlKey;
    if (meta && ev.key.toLowerCase() === "k") { ev.preventDefault(); cmdk.classList.contains("is-open") ? closeSearch() : openSearch(); return; }
    if (ev.key === "Escape" && cmdk.classList.contains("is-open")) { closeSearch(); return; }
    if (cmdk.classList.contains("is-open")) return;
    const parts = location.hash.replace(/^#/, "").split("?")[0].split("/").filter(Boolean);
    if (parts[0] === "work" && parts[1]) {
      if (ev.key === "ArrowRight" || ev.key === "ArrowLeft") {
        const idx = ENTRIES.findIndex((x) => x.id === parts[1]);
        const n = ev.key === "ArrowRight" ? (idx + 1) % ENTRIES.length : (idx - 1 + ENTRIES.length) % ENTRIES.length;
        go(`#/work/${ENTRIES[n].id}`);
      }
    }
  });

  const hdr = $("#hdr");
  const onScroll = () => hdr.classList.toggle("is-stuck", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  document.addEventListener("click", (ev) => {
    const navLink = ev.target.closest("#nav a, .nav a");
    if (navLink) { $("#nav").classList.remove("is-open"); $("#menuBtn").setAttribute("aria-expanded", "false"); }
  });

  $("#subForm").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const v = $("#subEmail").value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { toast("请填写有效的邮箱"); return; }
    $("#subEmail").value = "";
    toast("已订阅，每周四发送影像简讯");
  });

  window.addEventListener("hashchange", route);
  route();
})();
