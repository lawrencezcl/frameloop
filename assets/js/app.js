/* ============================================================
   FRAMELOOP — app
   纯前端 SPA（hash 路由），零依赖，静态托管即可运行
   ============================================================ */
(function () {
  "use strict";

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const app = $("#app");

  const CAT_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
  const MODEL_BY_ID = Object.fromEntries(MODELS.map((m) => [m.id, m]));
  const CREATOR_BY_ID = Object.fromEntries(CREATORS.map((c) => [c.id, c]));
  const WORK_BY_ID = Object.fromEntries(WORKS.map((w) => [w.id, w]));

  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };

  /* ---------------- utils ---------------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const dur = (s) => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
  const dateCn = (iso) => { const d = new Date(iso + "T00:00:00"); return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`; };
  const media = (w) => `assets/media/${w.id}.webp`;
  const modelName = (id) => (MODEL_BY_ID[id] || {}).name || id;
  const catName = (id) => (CAT_BY_ID[id] || {}).name || id;
  const creatorName = (id) => (CREATOR_BY_ID[id] || {}).name || id;
  const creatorHandle = (id) => (CREATOR_BY_ID[id] || {}).handle || "";
  const catCount = (id) => WORKS.filter((w) => w.cat === id).length;
  const modelCount = (id) => WORKS.filter((w) => w.model === id).length;
  const creatorCount = (id) => WORKS.filter((w) => w.creator === id).length;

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
    copy: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M10.5 3.5H3.9A1.4 1.4 0 002.5 4.9v6.6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
    link: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6.4 9.6l3.2-3.2M6.9 4.2l.9-.9a2.7 2.7 0 013.9 3.9l-.9.9M9.1 11.8l-.9.9a2.7 2.7 0 01-3.9-3.9l.9-.9" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
  };

  /* ---------------- card ---------------- */
  function cardHTML(w, opts) {
    const o = opts || {};
    const saved = isSaved(w.id);
    const pick = FEATURED.includes(w.id);
    return `
    <article class="card ${o.cls || ""}" data-id="${w.id}">
      <a class="thumb-a" href="#/work/${w.id}" aria-label="${esc(w.title)} — ${esc(w.en)}">
        <div class="thumb">
          <img src="${media(w)}" alt="${esc(w.title)} 静帧" width="${w.aspect === "9:16" ? 900 : 1600}" height="${w.aspect === "9:16" ? 1600 : 900}" loading="${o.eager ? "eager" : "lazy"}" decoding="async" />
          <div class="top-badges">
            ${pick ? '<span class="badge pick">PICK</span>' : ""}
            <span class="badge">${w.aspect}</span>
          </div>
          <span class="dur">${dur(w.duration)}</span>
          <div class="veil"><span class="play-dot">${ICON.play}</span></div>
        </div>
      </a>
      <button class="save-btn ${saved ? "is-on" : ""}" data-save="${w.id}" aria-pressed="${saved}" aria-label="收藏 ${esc(w.title)}">${saved ? ICON.heartFill : ICON.heart}</button>
      <div class="meta">
        <div class="meta-row">
          <a class="title" href="#/work/${w.id}">${esc(w.title)}<span>${esc(w.en)}</span></a>
          <span class="model-tag">${esc(modelName(w.model))}</span>
        </div>
        <div class="sub-row">
          <span>${esc(creatorName(w.creator))}</span><i class="sep"></i>
          <span>${esc(catName(w.cat))}</span><i class="sep"></i>
          <span>${dateCn(w.date)}</span>
        </div>
      </div>
    </article>`;
  }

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
    return list.indexOf(id) > -1;
  }

  /* ---------------- home ---------------- */
  function viewHome() {
    const main = WORK_BY_ID["after-last-train"] || WORKS[0];
    const heroSmall = WORK_BY_ID["sound-pressure"] || WORKS[1];
    const featured = FEATURED.map((id) => WORK_BY_ID[id]).filter(Boolean).filter((w) => w.id !== main.id);
    const fMain = featured[0] || WORKS[0];
    const side = featured.slice(1, 3);
    const latest = [...WORKS].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6);
    const maxModel = Math.max(...MODELS.map((m) => modelCount(m.id)), 1);

    const catRows = CATEGORIES.map((c, i) => `
      <a class="cat-row" href="#/works?cat=${c.id}">
        <span class="idx">${pad(i + 1)}</span>
        <span class="nm">${esc(c.name)}<em>${esc(c.en)}</em></span>
        <span class="ct">${pad(catCount(c.id))}</span>
        <span class="arr">${ICON.arr}</span>
      </a>`).join("");

    const modelCards = MODELS.map((m) => `
      <a class="model-card" href="#/works?model=${m.id}">
        <div class="mc-top"><span class="mc-name">${esc(m.name)}</span><span class="mc-count">${pad(modelCount(m.id))}</span></div>
        <div class="mc-vendor">${esc(m.vendor)}</div>
        <div class="bar"><i style="width:${Math.round((modelCount(m.id) / maxModel) * 100)}%"></i></div>
      </a>`).join("");

    const creatorCards = CREATORS.map((c) => `
      <a class="creator-card" href="#/works?creator=${c.id}">
        <div class="avatar">${esc(c.name.slice(0, 2).toUpperCase())}</div>
        <div>
          <div class="cn">${esc(c.name)}</div>
          <div class="ch">${esc(c.handle)}</div>
        </div>
        <div class="cb">${esc(c.bio)}</div>
        <div class="cf"><span>${pad(creatorCount(c.id))} 部作品</span><span>${ICON.arr}</span></div>
      </a>`).join("");

    app.innerHTML = `
    <section class="hero wrap">
      <div class="hero-grid">
        <div class="hero-copy">
          <div class="eyebrow reveal"><span class="dot"></span> AI VIDEO ARCHIVE <span style="opacity:.5">/</span> VOL. 01</div>
          <h1 class="reveal-2">把每一帧<br/>都当作<span class="hl">作品</span>。</h1>
          <p class="lede reveal-3"><b>FRAMELOOP</b> 收录 ${STATS.works} 部 AI 生成短片、商业广告与实验影像，按分类、模型与创作者重新编排。看片、读提示词、拆工作流。</p>
          <button class="hero-search reveal-3" data-search-open>
            <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="5.6" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M13.2 13.2L17 17" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
            <span class="ph">搜索作品、提示词、创作者…</span>
            <span class="go">搜索</span>
          </button>
          <div class="hero-stats reveal-3">
            <div><b>${STATS.works}</b><span>Works</span></div>
            <div><b>${STATS.categories}</b><span>Categories</span></div>
            <div><b>${STATS.models}</b><span>Models</span></div>
            <div><b>${STATS.creators}</b><span>Creators</span></div>
          </div>
        </div>

        <div class="hero-media reveal-2">
          <a class="hero-frame main" href="#/work/${main.id}" aria-label="${esc(main.title)}">
            <img src="${media(main)}" alt="${esc(main.title)} 静帧" width="1600" height="900" fetchpriority="high" decoding="async" />
            <span class="chip"><span class="pulse"></span> Now Showing</span>
            <div class="hero-caption">
              <h3>${esc(main.title)}</h3>
              <p>${esc(main.en)} · ${esc(modelName(main.model))} · ${dur(main.duration)}</p>
            </div>
            <span class="big-play">${ICON.play}</span>
          </a>
          <a class="hero-frame small" href="#/work/${heroSmall.id}" aria-label="${esc(heroSmall.title)}">
            <img src="${media(heroSmall)}" alt="${esc(heroSmall.title)} 静帧" width="800" height="500" loading="lazy" decoding="async" />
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
            <p class="sub">本周挑出的四部片子：一个夜景、一个商业、一个航拍，还有一个纯字体。</p>
          </div>
          <a class="more" href="#/works?pick=1">全部精选 ${ICON.arr}</a>
        </div>
        <div class="feat-grid">
          ${cardHTML(fMain, { cls: "feat-main", eager: true })}
          <div class="feat-side">
            ${side.map((w) => cardHTML(w)).join("")}
          </div>
        </div>
      </div>
    </section>

    <section class="sec">
      <div class="wrap">
        <div class="sec-head">
          <div>
            <div class="eyebrow"><span class="dot"></span> NEW ARRIVALS</div>
            <h2>最新入库</h2>
          </div>
          <div class="rail-nav">
            <button data-rail="-1" aria-label="向左滚动">${ICON.left}</button>
            <button data-rail="1" aria-label="向右滚动">${ICON.right}</button>
          </div>
        </div>
        <div class="rail-wrap">
          <div class="rail" id="rail">${latest.map((w) => cardHTML(w)).join("")}</div>
        </div>
      </div>
    </section>

    <section class="sec" id="categories">
      <div class="wrap">
        <div class="sec-head">
          <div>
            <div class="eyebrow"><span class="dot"></span> INDEX</div>
            <h2>分类目录</h2>
            <p class="sub">按拍摄意图而非模型能力分类，方便你按用途找参考。</p>
          </div>
          <a class="more" href="#/works">浏览全部 ${ICON.arr}</a>
        </div>
        <div class="cat-grid">${catRows}</div>
      </div>
    </section>

    <section class="sec" id="models">
      <div class="wrap">
        <div class="sec-head">
          <div>
            <div class="eyebrow"><span class="dot"></span> MODELS</div>
            <h2>生成模型</h2>
            <p class="sub">同样一句提示词，不同模型给出完全不同的时间感与物理直觉。</p>
          </div>
          <a class="more" href="#/works?sort=model">按模型浏览 ${ICON.arr}</a>
        </div>
        <div class="model-grid">${modelCards}</div>
      </div>
    </section>

    <section class="sec" id="creators">
      <div class="wrap">
        <div class="sec-head">
          <div>
            <div class="eyebrow"><span class="dot"></span> CREATORS</div>
            <h2>创作者</h2>
            <p class="sub">把片子当作品的人。点进去可以看他们全部收录。</p>
          </div>
        </div>
        <div class="creator-grid">${creatorCards}</div>
      </div>
    </section>
    `;
  }

  /* ---------------- works ---------------- */
  function parseQuery(qs) {
    const o = {};
    (qs || "").split("&").forEach((kv) => {
      if (!kv) return;
      const [k, v] = kv.split("=");
      o[decodeURIComponent(k)] = decodeURIComponent(v || "");
    });
    return o;
  }
  function buildQuery(o) {
    const parts = Object.keys(o).filter((k) => o[k] !== "" && o[k] != null).map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(o[k])}`);
    return parts.length ? "?" + parts.join("&") : "";
  }

  let visibleCount = 12;

  function filterWorks(q) {
    let list = WORKS.slice();
    if (q.saved === "1") { const s = savedList(); list = list.filter((w) => s.indexOf(w.id) > -1); }
    if (q.pick === "1") list = list.filter((w) => FEATURED.indexOf(w.id) > -1);
    if (q.cat) list = list.filter((w) => w.cat === q.cat);
    if (q.model) list = list.filter((w) => w.model === q.model);
    if (q.creator) list = list.filter((w) => w.creator === q.creator);
    if (q.aspect) list = list.filter((w) => w.aspect === q.aspect);
    if (q.tag) list = list.filter((w) => w.tags.indexOf(q.tag) > -1);
    if (q.q) {
      const s = q.q.trim().toLowerCase();
      list = list.filter((w) => (
        w.title + " " + w.en + " " + w.brief + " " + w.prompt + " " + w.tags.join(" ") + " " + modelName(w.model) + " " + creatorName(w.creator) + " " + catName(w.cat)
      ).toLowerCase().includes(s));
    }
    const sort = q.sort || "new";
    if (sort === "new") list.sort((a, b) => (a.date < b.date ? 1 : -1));
    if (sort === "old") list.sort((a, b) => (a.date > b.date ? 1 : -1));
    if (sort === "dur") list.sort((a, b) => b.duration - a.duration);
    if (sort === "model") list.sort((a, b) => (a.model < b.model ? -1 : 1));
    return list;
  }

  function viewWorks(q) {
    const list = filterWorks(q);
    const shown = list.slice(0, visibleCount);

    const pills = [{ id: "", name: "全部", n: WORKS.length }]
      .concat(CATEGORIES.map((c) => ({ id: c.id, name: c.name, n: catCount(c.id) })))
      .map((c) => `<button class="pill ${(q.cat || "") === c.id ? "is-on" : ""}" data-filter="cat" data-val="${c.id}">${esc(c.name)}<em>${c.n}</em></button>`).join("");

    const modelOpts = ['<option value="">全部模型</option>'].concat(MODELS.map((m) => `<option value="${m.id}" ${q.model === m.id ? "selected" : ""}>${esc(m.name)}</option>`)).join("");
    const aspectOpts = ['<option value="">全部画幅</option>', `<option value="16:9" ${q.aspect === "16:9" ? "selected" : ""}>16:9 横屏</option>`, `<option value="9:16" ${q.aspect === "9:16" ? "selected" : ""}>9:16 竖屏</option>`].join("");
    const sortOpts = [["new", "最新入库"], ["old", "最早上架"], ["dur", "时长最长"], ["model", "按模型"]].map(([v, n]) => `<option value="${v}" ${(q.sort || "new") === v ? "selected" : ""}>${n}</option>`).join("");

    const headTitle = q.cat ? catName(q.cat) : q.saved === "1" ? "我的收藏" : q.pick === "1" ? "编辑精选" : q.q ? `搜索：${esc(q.q)}` : q.creator ? creatorName(q.creator) : "作品库";
    const headSub = q.cat ? (CAT_BY_ID[q.cat] || {}).desc || "" : q.saved === "1" ? "本机保存的片单，换设备不会同步。" : "全部收录的 AI 影像作品，按分类、模型、画幅与关键词自由交叉筛选。";

    app.innerHTML = `
    <div class="wrap">
      <div class="page-head">
        <div class="eyebrow"><span class="dot"></span> LIBRARY <span style="opacity:.5">/</span> ${pad(list.length)} WORKS</div>
        <h1>${esc(headTitle)}</h1>
        <p>${esc(headSub)}</p>
        <div class="count-line"><span>${pad(list.length)}</span> 条结果 <span style="opacity:.4">·</span> 共 ${STATS.works} 部作品</div>
      </div>
    </div>

    <div class="filters">
      <div class="wrap filters-in">
        <div class="pills">${pills}</div>
        <select class="f-select" data-filter="model" aria-label="按模型筛选">${modelOpts}</select>
        <select class="f-select" data-filter="aspect" aria-label="按画幅筛选">${aspectOpts}</select>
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
      <div class="result-line">
        <span>${q.q ? "KEYWORD · " + esc(q.q) : q.cat ? esc(CAT_BY_ID[q.cat] ? CAT_BY_ID[q.cat].en : "") : "ALL WORKS"}</span>
        <span>${shown.length} / ${list.length}</span>
      </div>
      ${list.length ? `<div class="grid-works">${shown.map((w) => cardHTML(w)).join("")}</div>
      ${list.length > shown.length ? `<div class="load-more"><button data-more>加载更多（${list.length - shown.length}）</button></div>` : ""}` :
      `<div class="empty">
         <h3>这里还没有片子</h3>
         <p>换一个关键词，或者清掉筛选条件再试一次。</p>
         <button class="btn-ghost" data-clear>清除全部筛选</button>
       </div>`}
    </div>`;
  }

  /* ---------------- detail ---------------- */
  function viewDetail(id) {
    const w = WORK_BY_ID[id];
    if (!w) { app.innerHTML = `<div class="wrap" style="padding:120px 0"><h1>找不到这部作品</h1><p style="margin-top:12px"><a href="#/works" style="border-bottom:1px solid var(--accent)">返回作品库</a></p></div>`; return; }
    const c = CREATOR_BY_ID[w.creator] || {};
    const related = WORKS.filter((x) => x.cat === w.cat && x.id !== w.id).slice(0, 3);
    const fill = WORKS.filter((x) => x.id !== w.id && !related.includes(x)).slice(0, 3 - related.length);
    const rel = related.concat(fill);
    const saved = isSaved(w.id);
    const idx = WORKS.findIndex((x) => x.id === w.id);
    const prev = WORKS[(idx - 1 + WORKS.length) % WORKS.length];
    const next = WORKS[(idx + 1) % WORKS.length];

    app.innerHTML = `
    <div class="wrap detail">
      <a class="back" href="#/works">${ICON.back} 返回作品库</a>

      <div class="d-head">
        <div class="kicker">
          <span class="k-cat">${esc(catName(w.cat))}</span>
          <span class="k-en">${esc(CAT_BY_ID[w.cat].en)} <span style="opacity:.45">/</span> CATEGORY</span>
        </div>
        <h1>${esc(w.title)}</h1>
        <p class="d-brief">${esc(w.brief)} <span style="color:var(--ink-3)">${esc(w.en)}</span></p>
      </div>

      <div class="d-grid ${w.aspect === "9:16" ? "is-vertical" : ""}">
        <div class="player-col">
          <div class="player ${w.aspect === "9:16" ? "is-vertical" : ""}" id="player" style="--dur:${w.duration}s">
            ${w.aspect === "9:16" ? `<div class="p-bg" style="background-image:url('${media(w)}')"></div>` : ""}
            ${w.video
              ? `<video src="${w.video}" poster="${media(w)}" playsinline muted loop autoplay controls></video>`
              : `<img src="${media(w)}" alt="${esc(w.title)} 预览静帧" width="${w.aspect === "9:16" ? 900 : 1600}" height="${w.aspect === "9:16" ? 1600 : 900}" />`}
            <div class="p-top">
              <span class="p-tag"><span class="rec"></span> Still Preview</span>
              <span class="p-tag">${esc(modelName(w.model))}</span>
            </div>
            ${w.video ? "" : `<div class="p-center">
              <button class="p-play" id="pPlay" aria-label="播放静帧预览">${ICON.play}</button>
            </div>`}
            ${w.video ? "" : `<div class="p-bottom">
              <div class="p-track"><i></i></div>
              <div class="p-time">
                <span id="pClock">00:00 / ${dur(w.duration)}</span>
                <span class="r"><span>${w.res}</span><span>${w.fps}fps</span></span>
              </div>
            </div>`}
          </div>

          <div class="frames">
            <div class="frames-head"><span>KEY FRAMES · 关键帧</span><span>0s — ${w.duration}s</span></div>
            <div class="frames-strip">
              ${[0.12, 0.36, 0.62, 0.88].map((p, i) => `
                <div class="frame-thumb">
                  <img src="${media(w)}" alt="关键帧 ${i + 1}" loading="lazy" style="object-position:${Math.round(p * 100)}% 50%; transform:scale(1.24)" />
                  <span>${(w.duration * p).toFixed(1)}s</span>
                </div>`).join("")}
            </div>
          </div>

          <div class="p-note">
            <span class="mono">Preview Mode</span>
            <p>当前条目为静帧预览：详情页用缓慢推拉（Ken Burns）模拟镜头运动，并未包含真实视频流。数据层已预留 <code>video</code> 字段，接入片源后此处将自动切换为播放器。</p>
            <a href="#/about#license">了解素材授权 ${ICON.arr}</a>
          </div>
        </div>

        <aside class="d-side">
          <div class="side-block" style="border-top:0;padding-top:0">
            <h4>Creator</h4>
            <a class="creator-mini" href="#/works?creator=${w.creator}" style="display:flex;gap:12px;align-items:center">
              <span class="avatar">${esc((c.name || "").slice(0, 2).toUpperCase())}</span>
              <span>
                <span style="display:block;font-size:14px;font-weight:560">${esc(c.name || w.creator)}</span>
                <span style="display:block;font-family:var(--mono);font-size:10px;color:var(--ink-3)">${esc(c.handle || "")} · ${pad(creatorCount(w.creator))} 部作品</span>
              </span>
            </a>
          </div>

          <div class="side-block">
            <h4>Specs</h4>
            <dl class="meta-list" style="margin:0">
              <div><dt>模型</dt><dd><a href="#/works?model=${w.model}">${esc(modelName(w.model))}</a></dd></div>
              <div><dt>时长</dt><dd>${dur(w.duration)}</dd></div>
              <div><dt>画幅</dt><dd>${w.aspect}</dd></div>
              <div><dt>分辨率</dt><dd>${esc(w.res)}</dd></div>
              <div><dt>帧率</dt><dd>${w.fps} fps</dd></div>
              <div><dt>Seed</dt><dd>${esc(w.seed)}</dd></div>
              <div><dt>入库</dt><dd>${dateCn(w.date)}</dd></div>
            </dl>
          </div>

          <div class="side-block">
            <h4>Prompt</h4>
            <div class="prompt-box">
              <div class="pb-head"><span>${w.prompt.length} chars · ${esc(modelName(w.model))}</span><button class="copy-btn" data-copy="${esc(w.prompt)}">复制</button></div>
              <p>${esc(w.prompt)}</p>
            </div>
          </div>

          <div class="side-block">
            <h4>Tags</h4>
            <div class="tag-row">${w.tags.map((t) => `<a class="tag" href="#/works?tag=${encodeURIComponent(t)}">#${esc(t)}</a>`).join("")}</div>
          </div>

          <div class="d-actions">
            <button class="${saved ? "is-on" : ""}" data-save="${w.id}">${saved ? ICON.heartFill : ICON.heart} ${saved ? "已收藏" : "收藏"}</button>
            <button data-share="${w.id}">${ICON.link} 分享</button>
          </div>
        </aside>
      </div>

      <div class="related">
        <h3>同一分类</h3>
        <div class="grid-works">${rel.map((x) => cardHTML(x)).join("")}</div>
        <div style="display:flex;justify-content:space-between;gap:16px;margin-top:48px;border-top:1px solid var(--line);padding-top:20px">
          <a class="back" style="margin:0" href="#/work/${prev.id}">${ICON.left} ${esc(prev.title)}</a>
          <a class="back" style="margin:0" href="#/work/${next.id}">${esc(next.title)} ${ICON.right}</a>
        </div>
      </div>
    </div>`;

    /* player simulation */
    const player = $("#player");
    const playBtn = $("#pPlay");
    const clock = $("#pClock");
    if (player && playBtn) {
      let playing = false, raf = null, t0 = 0;
      const tick = () => {
        if (!playing) return;
        const elapsed = ((performance.now() - t0) / 1000) % w.duration;
        clock.textContent = `${dur(Math.floor(elapsed))} / ${dur(w.duration)}`;
        raf = requestAnimationFrame(tick);
      };
      const setPlaying = (v) => {
        playing = v;
        player.classList.toggle("is-playing", v);
        if (v) { t0 = performance.now(); tick(); } else { cancelAnimationFrame(raf); clock.textContent = `00:00 / ${dur(w.duration)}`; }
      };
      playBtn.addEventListener("click", () => setPlaying(!playing));
      player.querySelector(".p-track").addEventListener("click", () => setPlaying(!playing));
    }
  }

  /* ---------------- about ---------------- */
  function viewAbout() {
    app.innerHTML = `
    <div class="wrap about">
      <div class="about-hero">
        <div class="eyebrow"><span class="dot"></span> ABOUT FRAMELOOP</div>
        <h1>一个给 AI 影像<br/>用的档案柜。</h1>
        <p>FRAMELOOP 把散落在社交平台上的 AI 短片重新整理成可检索的档案：按拍摄意图分类，标注模型、时长与画幅，并保留完整提示词。它不做排行榜，也不做生成工具，只做一件事——让你在动手之前，先看见足够多的参考。</p>
      </div>

      <div class="about-grid">
        <div class="about-card">
          <h3>信息架构</h3>
          <ul>
            <li>首页：编辑精选 + 最新入库 + 分类 / 模型 / 创作者入口</li>
            <li>作品库：分类标签、模型、画幅、排序、关键词与收藏交叉筛选</li>
            <li>作品详情：静帧预览、关键帧、规格参数、完整提示词与同分类推荐</li>
            <li>全站搜索：⌘K 唤起，支持作品名、提示词、标签、创作者与模型</li>
          </ul>
        </div>
        <div class="about-card" id="license">
          <h3>素材授权与说明</h3>
          <p>本项目为版式与交互演示：作品条目、提示词与规格为示例数据；影像素材取自 <a href="https://picsum.photos" target="_blank" rel="noopener" style="border-bottom:1px solid var(--accent)">Lorem Picsum</a>（图源 Unsplash License，可免费商用），已本地化并以 WebP 输出，仅用于呈现「影片静帧」的视觉效果。</p>
          <p style="margin-top:8px">详情页的播放为<b>静帧推拉预览</b>（Ken Burns），并不包含真实视频流；数据层预留了 <code>video</code> 字段，接入真实片源即可播放。</p>
        </div>
        <div class="about-card" id="submit">
          <h3>提交作品</h3>
          <p>收录标准：画面完整、有明确意图、能说清是怎么做出来的。提交时请附上模型、时长、画幅与完整提示词。</p>
          <p style="margin-top:8px">联系：<code>hello@frameloop.art</code></p>
        </div>
        <div class="about-card">
          <h3>技术栈</h3>
          <p>原生 HTML / CSS / JavaScript，零构建、零依赖；hash 路由 + 数据驱动渲染，静态直出，可直接部署到任何对象存储或边缘网络。</p>
          <p style="margin-top:8px">字体使用系统字体栈，图片为 WebP + 懒加载，首屏无阻塞脚本。</p>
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
    else if (parts[0] === "about") view = "about";

    $("#nav").classList.remove("is-open");
    $("#menuBtn").setAttribute("aria-expanded", "false");

    if (view === "home") viewHome();
    else if (view === "works") { if (lastPath.split("?")[0] !== path) visibleCount = 12; viewWorks(q); }
    else if (view === "detail") viewDetail(arg);
    else if (view === "about") viewAbout();

    if (view !== "works" || lastPath.split("?")[0] !== path) visibleCount = 12;

    setActiveNav(view, q);
    if (path !== lastPath.split("?")[0] && !(view === "works" && lastPath.indexOf("/works") === 0 && !location.hash.includes("#/"))) {
      window.scrollTo(0, 0);
    }
    lastPath = raw;
  }

  function setActiveNav(view, q) {
    $$("#nav a").forEach((a) => a.classList.remove("is-active"));
    const map = { home: "home", works: "works", detail: "works", about: "" };
    const key = map[view];
    if (key) { const el = $(`#nav a[data-nav="${key}"]`); if (el) el.classList.add("is-active"); }
  }

  function go(hash, opts) {
    if (location.hash === hash) { route(); return; }
    location.hash = hash;
  }

  /* ---------------- filters / gallery interactions ---------------- */
  function currentQuery() {
    const raw = location.hash.replace(/^#/, "");
    const qs = raw.split("?")[1];
    return parseQuery(qs);
  }

  function setParam(k, v, resetScroll) {
    const q = currentQuery();
    if (v === "" || v == null) delete q[k]; else q[k] = v;
    const hash = "#/works" + buildQuery(q);
    history.replaceState(null, "", hash);
    visibleCount = resetScroll === false ? visibleCount : 12;
    route();
  }

  app.addEventListener("click", (e) => {
    const saveBtn = e.target.closest("[data-save]");
    if (saveBtn) { e.preventDefault(); toggleSave(saveBtn.getAttribute("data-save")); return; }

    const shareBtn = e.target.closest("[data-share]");
    if (shareBtn) {
      const w = WORK_BY_ID[shareBtn.getAttribute("data-share")];
      const url = location.origin + location.pathname + `#/work/${w.id}`;
      const done = () => toast("链接已复制");
      if (navigator.share) { navigator.share({ title: w.title, url }).catch(() => {}); }
      else if (navigator.clipboard) { navigator.clipboard.writeText(url).then(done).catch(() => toast(url)); }
      else toast(url);
      return;
    }

    const copyBtn = e.target.closest("[data-copy]");
    if (copyBtn) {
      const text = copyBtn.getAttribute("data-copy");
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => toast("提示词已复制")).catch(() => toast("复制失败，请手动选择"));
      else toast("复制失败，请手动选择");
      return;
    }

    const filterBtn = e.target.closest("[data-filter]");
    if (filterBtn && filterBtn.tagName === "BUTTON") {
      const k = filterBtn.getAttribute("data-filter");
      if (k === "saved") setParam("saved", filterBtn.getAttribute("data-val"));
      else {
        const v = filterBtn.getAttribute("data-val");
        const cur = currentQuery();
        setParam(k, cur[k] === v ? "" : v);
      }
      return;
    }

    if (e.target.closest("[data-clear]")) { history.replaceState(null, "", "#/works"); visibleCount = 12; route(); return; }
    if (e.target.closest("[data-more]")) { visibleCount += 12; route(); return; }

    const railBtn = e.target.closest("[data-rail]");
    if (railBtn) { const rail = $("#rail"); if (rail) rail.scrollBy({ left: rail.clientWidth * 0.8 * Number(railBtn.getAttribute("data-rail")), behavior: "smooth" }); return; }

    if (e.target.closest("[data-search-open]")) { openSearch(); return; }
  });

  app.addEventListener("change", (e) => {
    const sel = e.target.closest("select[data-filter]");
    if (sel) { setParam(sel.getAttribute("data-filter"), sel.value); }
  });

  let qTimer = null;
  app.addEventListener("input", (e) => {
    if (e.target.id === "fq") {
      const v = e.target.value;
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

  const HOT = ["夜景", "产品", "竖屏", "黑白", "雾气", "字体"];

  function score(w, s) {
    const t = w.title.toLowerCase(), en = w.en.toLowerCase(), tags = w.tags.join(" ").toLowerCase();
    const meta = (modelName(w.model) + " " + creatorName(w.creator) + " " + catName(w.cat)).toLowerCase();
    let sc = 0;
    if (t.includes(s)) sc += 60;
    if (en.includes(s)) sc += 40;
    if (tags.includes(s)) sc += 30;
    if (meta.includes(s)) sc += 20;
    if (w.brief.toLowerCase().includes(s)) sc += 26;
    if (w.prompt.toLowerCase().includes(s)) sc += 10;
    return sc;
  }

  function renderSearch(q) {
    const s = (q || "").trim().toLowerCase();
    if (!s) {
      const picks = FEATURED.map((id) => WORK_BY_ID[id]).filter(Boolean);
      cmdkItems = picks.map((w) => ({ type: "work", id: w.id }));
      cmdkBody.innerHTML = `
        <div class="cmdk-hint">热门标签</div>
        <div class="cmdk-chips">${HOT.map((h) => `<button data-hot="${h}">#${h}</button>`).join("")}</div>
        <div class="cmdk-hint">编辑精选</div>
        ${picks.map((w) => searchRow(w, "")).join("")}`;
    } else {
      const list = WORKS.map((w) => ({ w, sc: score(w, s) })).filter((x) => x.sc > 0).sort((a, b) => b.sc - a.sc).map((x) => x.w);
      cmdkItems = list.map((w) => ({ type: "work", id: w.id }));
      if (list.length) cmdkItems.push({ type: "all" });
      cmdkBody.innerHTML = list.length
        ? `<div class="cmdk-hint">${list.length} 个匹配</div>` + list.slice(0, 6).map((w) => searchRow(w, s)).join("") +
          `<div class="cmdk-item" data-all="1" style="margin-top:6px;border-top:1px solid var(--line);border-radius:0">
             <span style="width:62px;display:grid;place-items:center;color:var(--ink-3)">${ICON.arr}</span>
             <div><div class="ci-t">在作品库中查看全部结果</div><div class="ci-s">${list.length} results for “${esc(q)}”</div></div>
           </div>`
        : `<div style="padding:32px 12px;text-align:center;color:var(--ink-3);font-size:13px">没有匹配 “${esc(q)}” 的作品，换个词试试。</div>
           <div class="cmdk-chips" style="justify-content:center">${HOT.map((h) => `<button data-hot="${h}">#${h}</button>`).join("")}</div>`;
    }
    cmdkActive = 0;
    paintActive();
    $("#cmdkCount").textContent = cmdkItems.length ? `${cmdkItems.length} ITEMS` : "";
  }

  function searchRow(w, s) {
    return `<div class="cmdk-item" data-work="${w.id}">
      <img src="${media(w)}" alt="" loading="lazy" />
      <div>
        <div class="ci-t">${esc(w.title)} <span style="color:var(--ink-3);font-weight:400">${esc(w.en)}</span></div>
        <div class="ci-s">${esc(catName(w.cat))} · ${esc(modelName(w.model))} · ${dur(w.duration)}</div>
      </div>
      <span class="ci-k">${ICON.arr}</span>
    </div>`;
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
  cmdk.addEventListener("click", (e) => {
    if (e.target === cmdk) closeSearch();
    const hot = e.target.closest("[data-hot]");
    if (hot) { cmdkInput.value = hot.getAttribute("data-hot"); renderSearch(cmdkInput.value); cmdkInput.focus(); return; }
    const item = e.target.closest("[data-work]");
    if (item) { const id = item.getAttribute("data-work"); closeSearch(); go(`#/work/${id}`); return; }
    if (e.target.closest("[data-all]")) { const q = cmdkInput.value.trim(); closeSearch(); go(`#/works?q=${encodeURIComponent(q)}`); }
  });

  cmdkInput.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); cmdkActive = Math.min(cmdkActive + 1, cmdkItems.length - 1); paintActive(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); cmdkActive = Math.max(cmdkActive - 1, 0); paintActive(); }
    else if (e.key === "Enter") {
      const it = cmdkItems[cmdkActive];
      if (!it) {
        const qq = cmdkInput.value.trim();
        if (qq) { closeSearch(); go(`#/works?q=${encodeURIComponent(qq)}`); }
        return;
      }
      if (it.type === "work") { closeSearch(); go(`#/work/${it.id}`); }
      else { const q = cmdkInput.value.trim(); closeSearch(); go(`#/works?q=${encodeURIComponent(q)}`); }
    } else if (e.key === "Escape") { closeSearch(); }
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

  document.addEventListener("keydown", (e) => {
    const meta = e.metaKey || e.ctrlKey;
    if (meta && e.key.toLowerCase() === "k") { e.preventDefault(); cmdk.classList.contains("is-open") ? closeSearch() : openSearch(); return; }
    if (e.key === "Escape" && cmdk.classList.contains("is-open")) { closeSearch(); return; }
    if (cmdk.classList.contains("is-open")) return;
    const parts = location.hash.replace(/^#/, "").split("?")[0].split("/").filter(Boolean);
    if (parts[0] === "work" && parts[1]) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const idx = WORKS.findIndex((x) => x.id === parts[1]);
        const n = e.key === "ArrowRight" ? (idx + 1) % WORKS.length : (idx - 1 + WORKS.length) % WORKS.length;
        go(`#/work/${WORKS[n].id}`);
      }
    }
  });

  const hdr = $("#hdr");
  const onScroll = () => hdr.classList.toggle("is-stuck", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  document.addEventListener("click", (e) => {
    const navLink = e.target.closest("#nav a, .nav a");
    if (navLink) { $("#nav").classList.remove("is-open"); $("#menuBtn").setAttribute("aria-expanded", "false"); }
  });

  $("#subForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const v = $("#subEmail").value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { toast("请填写有效的邮箱"); return; }
    $("#subEmail").value = "";
    toast("已订阅，每周四发送影像简讯");
  });

  window.addEventListener("hashchange", route);
  route();
})();
