(() => {
  const byId = Object.fromEntries(RELIGIONS.map((r) => [r.id, r]));
  const godById = Object.fromEntries(GODS.map((g) => [g.id, g]));
  const typeById = Object.fromEntries(TYPES.map((t) => [t.id, t]));
  const pantheonByRel = Object.fromEntries(PANTHEONS.map((p) => [p.religion, p]));

  const LANE_ORDER = ["indigenous", "ancient", "iranian", "abrahamic", "dharmic", "eastasian", "occult", "nrm"];
  const CANVAS_W = 3680;
  const AXIS_H = 34;
  const ROW_H = 40;
  const POS_KEY = "drevo-pos-v1";
  const PIN_KEY = "drevo-pins-v1";

  const state = {
    view: "timeline",
    types: new Set(LANE_ORDER),
    query: "",
    selected: null,
    selectedKind: "religion",
    scale: 1,
    density: "all",
    pos: loadJSON(POS_KEY, {}),
    pins: new Set(loadJSON(PIN_KEY, [])),
    compare: [],
    mythDomain: "",
    mythPantheon: "",
    mythFamily: "",
    loreId: null,
    aliveFilter: "",
    showFirsts: false,
    lens: "",
    keepHash: null,
    defaults: {},
  };

  const isPhone = () => window.matchMedia("(max-width: 900px)").matches;
  if (isPhone()) state.scale = 0.56;

  const el = {
    views: document.querySelectorAll(".views button[data-view]"),
    chips: document.querySelector("#filters"),
    search: document.querySelector("#q"),
    timeline: document.querySelector("#timeline"),
    families: document.querySelector("#families"),
    catalog: document.querySelector("#catalog"),
    myths: document.querySelector("#myths"),
    lore: document.querySelector("#lore"),
    hint: document.querySelector("#hint"),
    drawer: document.querySelector("#drawer"),
    drawerBg: document.querySelector("#drawer-bg"),
    drawerInner: document.querySelector("#drawer-inner"),
    pins: document.querySelector("#pin-tray"),
    compare: document.querySelector("#compare-dock"),
    density: document.querySelectorAll("[data-density]"),
    lens: document.querySelectorAll("[data-lens]"),
    pageHome: document.querySelector("#page-home"),
    pageAtlas: document.querySelector("#page-atlas"),
    pageAbout: document.querySelector("#page-about"),
    pageScale: document.querySelector("#page-scale"),
    pageMap: document.querySelector("#page-map"),
    pageHolidays: document.querySelector("#page-holidays"),
    pageGlossary: document.querySelector("#page-glossary"),
    pageStat: document.querySelector("#page-stat"),
    header: document.querySelector(".site-header"),
    navToggle: document.querySelector("#nav-toggle"),
    nav: document.querySelectorAll(".site-nav a, .logo"),
  };

  function loadJSON(key, fallback) {
    try {
      const v = JSON.parse(localStorage.getItem(key) || "null");
      return v == null ? fallback : v;
    } catch {
      return fallback;
    }
  }
  function savePos() {
    localStorage.setItem(POS_KEY, JSON.stringify(state.pos));
  }
  function savePins() {
    localStorage.setItem(PIN_KEY, JSON.stringify([...state.pins]));
  }

  function yearToX(year) {
    const segs = [
      { y0: -40000, y1: -3000, x0: 200, x1: 500 },
      { y0: -3000, y1: -800, x0: 500, x1: 900 },
      { y0: -800, y1: -200, x0: 900, x1: 1260 },
      { y0: -200, y1: 500, x0: 1260, x1: 1800 },
      { y0: 500, y1: 1500, x0: 1800, x1: 2440 },
      { y0: 1500, y1: 1800, x0: 2440, x1: 2760 },
      { y0: 1800, y1: 1900, x0: 2760, x1: 3040 },
      { y0: 1900, y1: 2026, x0: 3040, x1: 3580 },
    ];
    const s = segs.find((g) => year <= g.y1) || segs[segs.length - 1];
    const t = (year - s.y0) / (s.y1 - s.y0);
    return s.x0 + t * (s.x1 - s.x0);
  }

  function shortYear(y) {
    if (y <= -10000) return `~${Math.round(Math.abs(y) / 1000)} тыс. до н.э.`;
    if (y < 0) return `${Math.abs(y)} до н.э.`;
    return `${y}`;
  }

  function matchesQuery(r) {
    const q = state.query.trim().toLowerCase();
    if (!q) return true;
    const vals = [r.name, r.founder, r.region, r.idea, r.about, r.differs, r.yearLabel, ...(r.texts || []), ...(r.firsts || [])];
    const tx = (window.i18nText ? vals.map((x) => window.i18nText(x)) : []);
    const blob = vals.concat(tx).join(" ").toLowerCase();
    return blob.includes(q);
  }

  function godMatches(g) {
    const q = state.query.trim().toLowerCase();
    if (!q) return true;
    const rel = byId[g.religion];
    const vals = [g.name, ...(g.aka || []), g.origin, g.story, g.about, g.domain, rel && rel.name];
    const tx = (window.i18nText ? vals.map((x) => window.i18nText(x)) : []);
    const blob = vals.concat(tx).join(" ").toLowerCase();
    return blob.includes(q);
  }

  function isFaith(r) {
    if (r.asSect) return false;
    return r.kind === "religion" || r.kind === "root" || r.kind === "reconstructed";
  }
  function isSect(r) {
    if (r.asSect) return true;
    return r.kind === "school" || r.kind === "cult";
  }
  function bandOk(r) {
    if (state.lens === "faiths") return isFaith(r);
    if (state.lens === "sects") return isSect(r);
    return true;
  }

  function densityOk(r) {
    if (state.density === "all") return true;
    if (state.density === "trunk") return !!(r.major || r.kind === "root" || r.kind === "reconstructed");
    return r.kind !== "school" && r.kind !== "cult";
  }

  function isShown(r) {
    return state.types.has(r.type) && matchesQuery(r) && densityOk(r) && bandOk(r) && (!state.showFirsts || (r.firsts && r.firsts.length));
  }

  function childrenOf(id) {
    return RELIGIONS.filter((r) => r.parent === id).sort((a, b) => a.year - b.year);
  }

  function chainOf(id) {
    const out = [];
    const seen = new Set();
    let cur = byId[id];
    while (cur && !seen.has(cur.id)) {
      out.unshift(cur);
      seen.add(cur.id);
      cur = cur.parent ? byId[cur.parent] : null;
    }
    return out;
  }

  function godsOf(relId) {
    return GODS.filter((g) => g.religion === relId);
  }

  /* ——— LAYOUT ——— */
  function layoutNodes(nodes) {
    const groups = {};
    for (const id of LANE_ORDER) groups[id] = [];
    for (const n of nodes) (groups[n.type] || groups.ancient).push(n);
    for (const id of LANE_ORDER) groups[id].sort((a, b) => a.year - b.year || a.name.localeCompare(b.name, "ru"));

    const placed = {};
    const rowsCount = {};
    for (const id of LANE_ORDER) {
      const rows = [];
      for (const r of groups[id]) {
        const w = r.major ? 170 : 150;
        const x0 = yearToX(r.year);
        let row = 0;
        for (;;) {
          if (!rows[row]) rows[row] = [];
          const hit = rows[row].some((p) => x0 < p.x + p.w + 10 && x0 + w + 10 > p.x);
          if (!hit) {
            rows[row].push({ x: x0, w });
            break;
          }
          row++;
        }
        placed[r.id] = { x: x0, row, w };
      }
      rowsCount[id] = Math.max(2, rows.length);
    }
    const laneH = {};
    const off = {};
    let y = AXIS_H + 10;
    for (const id of LANE_ORDER) {
      laneH[id] = 52 + rowsCount[id] * ROW_H;
      off[id] = y;
      y += laneH[id] + 12;
    }
    for (const r of nodes) {
      const p = placed[r.id];
      p.y = (off[r.type] != null ? off[r.type] : off.ancient) + 44 + p.row * ROW_H;
      const user = state.pos[r.id];
      if (user) {
        p.x += user.dx || 0;
        p.y += user.dy || 0;
      }
    }
    state.defaults = {};
    for (const r of nodes) {
      const user = state.pos[r.id] || { dx: 0, dy: 0 };
      state.defaults[r.id] = { x: placed[r.id].x - (user.dx || 0), y: placed[r.id].y - (user.dy || 0), w: placed[r.id].w };
    }
    return { placed, laneH, off, height: y + 16 };
  }

  /* ——— TIMELINE ——— */
  function renderTimeline(keepScroll) {
    const scOld = document.querySelector("#tl-scroll");
    const saved = keepScroll && scOld ? { x: scOld.scrollLeft, y: scOld.scrollTop } : null;

    const nodes = RELIGIONS.filter((r) => r.onTimeline !== false && densityOk(r) && bandOk(r));
    const vis = nodes.filter(isShown);
    const { placed, laneH, off, height } = layoutNodes(nodes);
    const ticks = [-40000, -10000, -3000, -800, -200, 1, 1054, 1517, 1800, 1900, 1966, 2013, 2026];

    const legendHtml = LANE_ORDER.map((id) => {
      const t = typeById[id];
      if (!t) return "";
      return `<div class="leg" style="top:${12 + off[id] * state.scale}px;color:${t.color}"><span class="dot" style="background:${t.color}"></span>${t.short}</div>`;
    }).join("");

    const laneHtml = LANE_ORDER.map((id) => `<div class="lane" style="top:${off[id]}px;height:${laneH[id]}px"></div>`).join("");

    const tickHtml = ticks
      .map((y) => {
        const x = yearToX(y);
        const label = y === 1 ? "1 н.э." : y === 2026 ? "сегодня" : shortYear(y);
        return `<div class="axis-year" style="left:${x}px">${label}</div>`;
      })
      .join("");

    const paths = [];
    for (const r of nodes) {
      if (!r.parent || !placed[r.parent] || !placed[r.id]) continue;
      if (!isShown(r) && !isShown(byId[r.parent])) continue;
      const a = placed[r.parent];
      const b = placed[r.id];
      const x1 = a.x + a.w * 0.6;
      const y1 = a.y + 18;
      const x2 = b.x;
      const y2 = b.y + 18;
      const c = Math.max(36, (x2 - x1) * 0.42);
      const col = (typeById[r.type] || { color: "#888" }).color;
      const op = isShown(r) && isShown(byId[r.parent]) ? 0.5 : 0.12;
      paths.push(
        `<path d="M ${x1} ${y1} C ${x1 + c} ${y1}, ${x2 - c} ${y2}, ${x2} ${y2}" fill="none" stroke="${col}" stroke-opacity="${op}" stroke-width="${r.kind === "archetype" ? 1.8 : 1.3}"/>`
      );
    }

    const eraMarks = ERAS.map((e) => {
      const x1 = yearToX(e.start);
      const x2 = yearToX(e.end);
      return `<rect x="${x1}" y="${AXIS_H}" width="${x2 - x1}" height="${height - AXIS_H}" fill="rgba(212,168,75,0.02)"/>
        <text x="${x1 + 8}" y="${AXIS_H + 20}" fill="rgba(212,168,75,0.38)" font-size="10" font-family="Manrope,sans-serif" letter-spacing="1">${e.name}</text>`;
    }).join("");

    const nodeHtml = nodes
      .map((r) => {
        const p = placed[r.id];
        const cls = [
          "node",
          r.major ? "major" : "",
          r.alive ? "" : "extinct",
          r.reconstructed || r.kind === "reconstructed" ? "ghost" : "",
          r.kind === "archetype" ? "archetype" : "",
          isShown(r) ? "" : "dim",
          state.selected === r.id ? "selected" : "",
          state.pins.has(r.id) ? "pinned" : "",
        ]
          .filter(Boolean)
          .join(" ");
        const first = (r.firsts && r.firsts[0]) || "";
        return `<div class="${cls}" data-id="${r.id}" data-type="${r.type}" style="left:${p.x}px;top:${p.y}px" role="button" tabindex="0">
          <span class="sym">${r.symbol || ""}</span>
          <span class="yr">${r.yearLabel}${first ? " · " + first : ""}</span>
          <span class="nm">${r.name}</span>
        </div>`;
      })
      .join("");

    el.timeline.innerHTML = `
      <div class="tl-scroll" id="tl-scroll">
        <div class="tl-legend">${legendHtml}</div>
        <div style="width:${Math.round(CANVAS_W * state.scale)}px;height:${Math.round(height * state.scale)}px;position:relative">
          <div class="tl-canvas" id="tl-canvas" style="width:${CANVAS_W}px;height:${height}px;transform:scale(${state.scale})">
            <svg class="tl-svg" viewBox="0 0 ${CANVAS_W} ${height}" preserveAspectRatio="none">${eraMarks}${paths.join("")}</svg>
            ${tickHtml}${laneHtml}
            <div class="now-line" style="left:${yearToX(2026)}px"><span>2026</span></div>
            ${nodeHtml}
          </div>
        </div>
      </div>`;

    const sc = el.timeline.querySelector("#tl-scroll");
    enableDragScroll(sc);
    el.timeline.querySelectorAll(".node").forEach(bindNodeDrag);
    if (saved) {
      sc.scrollLeft = saved.x;
      sc.scrollTop = saved.y;
    } else {
      sc.scrollLeft = yearToX(-800) * state.scale - 80;
    }
  }

  function bindNodeDrag(node) {
    const id = node.dataset.id;
    if (isPhone()) {
      node.addEventListener("click", () => openReligion(id));
      return;
    }
    let sx = 0, sy = 0, sl = 0, st = 0, dragging = false, armed = false;
    node.addEventListener("pointerdown", (e) => {
      if (e.button != null && e.button !== 0) return;
      e.stopPropagation();
      armed = true;
      dragging = false;
      sx = e.clientX;
      sy = e.clientY;
      sl = parseFloat(node.style.left);
      st = parseFloat(node.style.top);
      node.setPointerCapture(e.pointerId);
    });
    node.addEventListener("pointermove", (e) => {
      if (!armed) return;
      const dx = (e.clientX - sx) / state.scale;
      const dy = (e.clientY - sy) / state.scale;
      if (!dragging && Math.hypot(e.clientX - sx, e.clientY - sy) < 8) return;
      dragging = true;
      node.classList.add("dragging");
      node.style.left = sl + dx + "px";
      node.style.top = st + dy + "px";
    });
    const end = () => {
      if (!armed) return;
      armed = false;
      node.classList.remove("dragging");
      if (dragging) {
        const def = state.defaults[id];
        if (def) {
          state.pos[id] = { dx: parseFloat(node.style.left) - def.x, dy: parseFloat(node.style.top) - def.y };
          savePos();
        }
        renderTimeline(true);
      } else {
        openReligion(id);
      }
    };
    node.addEventListener("pointerup", end);
    node.addEventListener("pointercancel", () => {
      armed = false;
      dragging = false;
    });
    node.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openReligion(id);
      }
    });
  }

  function enableDragScroll(sc) {
    if (isPhone()) return;
    let down = false, startX = 0, startY = 0, sl = 0, st = 0;
    sc.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".node")) return;
      down = true;
      sc.setPointerCapture(e.pointerId);
      startX = e.clientX;
      startY = e.clientY;
      sl = sc.scrollLeft;
      st = sc.scrollTop;
    });
    sc.addEventListener("pointermove", (e) => {
      if (!down) return;
      sc.scrollLeft = sl - (e.clientX - startX);
      sc.scrollTop = st - (e.clientY - startY);
    });
    const up = () => {
      down = false;
    };
    sc.addEventListener("pointerup", up);
    sc.addEventListener("pointercancel", up);
  }

  /* ——— TREES ——— */
  function treeForType(type) {
    const items = RELIGIONS.filter((r) => r.type === type && bandOk(r));
    const ids = new Set(items.map((r) => r.id));
    const kids = (id) =>
      items
        .filter((r) => r.parent === id)
        .sort((a, b) => a.year - b.year)
        .map((r) => ({ id: r.id, children: kids(r.id) }));
    return items
      .filter((r) => !r.parent || !ids.has(r.parent))
      .sort((a, b) => a.year - b.year)
      .map((r) => ({ id: r.id, children: kids(r.id) }));
  }

  function leafButton(rel) {
    const dim = isShown(rel) ? "" : "dim";
    const k = KIND_RU[rel.kind] || "";
    return `<button class="leaf ${dim}" type="button" data-id="${rel.id}">
      <span class="leaf-name">${rel.symbol || ""} ${rel.name}</span>
      <span class="leaf-meta">${rel.yearLabel} · ${k}${rel.alive ? "" : " · не живая"}</span>
      <span class="leaf-diff">${rel.differs || rel.idea || ""}</span>
    </button>`;
  }

  function renderBranch(node) {
    const rel = byId[node.id];
    if (!rel) return "";
    const kids = node.children || [];
    if (!kids.length) return `<li>${leafButton(rel)}</li>`;
    return `<li>${leafButton(rel)}<ul>${kids.map(renderBranch).join("")}</ul></li>`;
  }

  function renderFamilies() {
    el.families.innerHTML = TYPES.map((t) => {
      if (!state.types.has(t.id)) return "";
      const tree = treeForType(t.id);
      if (!tree.length) return "";
      return `<article class="family-card" style="border-color:${t.color}33">
        <header>
          <h2 style="color:${t.color}">${t.name}</h2>
          <div class="root-tag">${RELIGIONS.filter((r) => r.type === t.id && bandOk(r)).length} узлов</div>
        </header>
        <p class="note">${t.blurb}</p>
        <ul class="vtree">${tree.map(renderBranch).join("")}</ul>
      </article>`;
    }).join("");
    el.families.querySelectorAll(".leaf[data-id]").forEach((b) => b.addEventListener("click", () => openReligion(b.dataset.id)));
  }

  /* ——— CATALOG ——— */
  function aliveOk(r) {
    if (state.view !== "sects" || !state.aliveFilter) return true;
    if (state.aliveFilter === "alive") return !!r.alive;
    if (state.aliveFilter === "dead") return !r.alive;
    return true;
  }

  function renderCatalog() {
    const aliveBar =
      state.view === "sects"
        ? `<div class="myth-filters alive-filters"><div class="filters">${[
            ["", "Все"],
            ["alive", "Живые"],
            ["dead", "Исчезнувшие"],
          ]
            .map(
              ([id, name]) =>
                `<button type="button" class="chip ${state.aliveFilter === id ? "on gold" : ""}" data-alive="${id}">${name}</button>`
            )
            .join(
              ""
            )}</div><p class="muted" style="margin-top:8px">Живые общины и толки, которые уже закрылись. «Секта» здесь — толк, не ругательство.</p></div>`
        : "";
    el.catalog.innerHTML =
      aliveBar +
      TYPES.map((t) => {
        if (!state.types.has(t.id)) return "";
        const items = RELIGIONS.filter((r) => r.type === t.id && densityOk(r) && bandOk(r) && aliveOk(r)).sort(
          (a, b) => a.year - b.year
        );
        if (!items.length) return "";
        const cards = items
          .map((r) => {
            const dim = matchesQuery(r) ? "" : "dim";
            const dead = r.alive ? "" : "dead";
            return `<button class="card ${dim} ${dead}" data-id="${r.id}">
            <div class="top"><h3>${r.symbol || ""} ${r.name}</h3><span class="yr">${r.yearLabel}</span></div>
            ${r.alive ? "" : `<span class="dead-tag">исчезла</span>`}
            <p class="idea"><b>Чем отличается.</b> ${r.differs || r.idea}</p>
            <div class="foot"><span>${r.founder}</span><span>${KIND_RU[r.kind] || ""}</span></div>
          </button>`;
          })
          .join("");
        return `<section class="cat-section">
        <div class="cat-head"><h2 style="color:${t.color}">${t.name}</h2><p>${t.blurb}</p></div>
        <div class="cards">${cards}</div>
      </section>`;
      }).join("");
    el.catalog.querySelectorAll(".card").forEach((c) => c.addEventListener("click", () => openReligion(c.dataset.id)));
    el.catalog.querySelectorAll("[data-alive]").forEach((b) =>
      b.addEventListener("click", () => {
        state.aliveFilter = b.dataset.alive || "";
        renderCatalog();
      })
    );
  }

  /* ——— MYTHS ——— */
  function renderMyths() {
    const domainChips = `<button class="chip ${state.mythDomain === "" ? "on gold" : ""}" data-domain="">Все сферы</button>` +
      MYTH_DOMAINS.map(
        (d) => `<button class="chip ${state.mythDomain === d.id ? "on gold" : ""}" data-domain="${d.id}">${d.name}</button>`
      ).join("");

    const panChips = `<button class="chip ${state.mythPantheon === "" ? "on gold" : ""}" data-pan="">Все пантеоны</button>` +
      PANTHEONS.map((p) => {
        const rel = byId[p.religion];
        if (rel && !state.types.has(rel.type)) return "";
        return `<button class="chip ${state.mythPantheon === p.religion ? "on gold" : ""}" data-pan="${p.religion}">${p.name}</button>`;
      }).join("");

    let gods = GODS.filter((g) => {
      const rel = byId[g.religion];
      if (rel && !state.types.has(rel.type)) return false;
      if (state.mythDomain && g.domain !== state.mythDomain && !(state.mythDomain === "one" && g.kind === "one-god")) return false;
      if (state.mythPantheon && g.religion !== state.mythPantheon) return false;
      return godMatches(g);
    });

    const archHtml = MYTH_ARCHETYPES.map((a) => {
      if (state.mythDomain && a.domain !== state.mythDomain) return "";
      const gs = a.gods.map((id) => godById[id]).filter(Boolean);
      return `<article class="arch-card">
        <h3>${a.name}</h3>
        <p>${a.idea}</p>
        <div class="arch-gods">${gs
          .map((g) => `<button type="button" data-god="${g.id}">${g.name}<small>${byId[g.religion] ? byId[g.religion].name : ""}</small></button>`)
          .join("")}</div>
      </article>`;
    }).join("");

    const cards = gods
      .map((g) => {
        const rel = byId[g.religion];
        const pan = pantheonByRel[g.religion];
        return `<button class="god-card" data-god="${g.id}">
          <div class="g-top"><strong>${g.name}</strong><span>${g.symbol || ""}</span></div>
          <div class="g-meta">${pan ? pan.name : rel ? rel.name : ""} · ${g.kind === "one-god" ? "единый" : g.kind}</div>
          <p>${g.origin}</p>
        </button>`;
      })
      .join("");

    el.myths.innerHTML = `
      <div class="myth-wrap">
        <p class="myth-lead">Карточки лиц: боги, ками, ориша, будды, священные фигуры. Космогонию и цикл целиком смотрите во вкладке «Мифы». У монотеизма нет пантеона равных — там Единый, не «бог среди богов». Сферы помогают увидеть одного громовика у греков, славян, йоруба и вед.</p>
        <div class="myth-filters"><div class="filters">${panChips}</div></div>
        <div class="myth-filters"><div class="filters">${domainChips}</div></div>
        <h2 class="myth-h">Сквозные архетипы</h2>
        <div class="arch-grid">${archHtml}</div>
        <h2 class="myth-h">Карточки (${gods.length})</h2>
        <div class="god-grid">${cards || "<p class='muted'>Ничего не найдено. Снимите фильтр или поищите иначе.</p>"}</div>
      </div>`;

    el.myths.querySelectorAll("[data-domain]").forEach((b) =>
      b.addEventListener("click", () => {
        state.mythDomain = b.dataset.domain;
        renderMyths();
      })
    );
    el.myths.querySelectorAll("[data-pan]").forEach((b) =>
      b.addEventListener("click", () => {
        state.mythPantheon = b.dataset.pan;
        renderMyths();
      })
    );
    el.myths.querySelectorAll("[data-god]").forEach((b) => b.addEventListener("click", () => openGod(b.dataset.god)));
  }


  function mythMatches(m) {
    const q = state.query.trim().toLowerCase();
    if (!q) return true;
    const vals = [m.name, m.region, m.era, m.differs, m.cosmogony, m.cycle, m.rites, m.afterlife, m.fate, ...(m.sources || [])];
    const tx = (window.i18nText ? vals.map((x) => window.i18nText(x)) : []);
    const blob = vals.concat(tx).join(" ").toLowerCase();
    return blob.includes(q);
  }

  function loreOfReligion(relId) {
    return (typeof MYTHOLOGIES !== "undefined" ? MYTHOLOGIES : []).find((m) => m.religion === relId) || null;
  }

  /* ——— MYTHOLOGIES ——— */
  function bindLoreLinks(root) {
    root.querySelectorAll("[data-myth]").forEach((b) => b.addEventListener("click", () => openMyth(b.dataset.myth)));
    root.querySelectorAll("[data-god]").forEach((b) => b.addEventListener("click", () => openGod(b.dataset.god)));
    root.querySelectorAll("button[data-id]").forEach((b) => b.addEventListener("click", () => openReligion(b.dataset.id)));
  }

  function renderLoreArticle(m) {
    const rel = byId[m.religion];
    const fam = typeof MYTH_FAMILIES !== "undefined" ? MYTH_FAMILIES.find((f) => f.id === m.family) : null;
    const gods = (m.gods || []).map((g) => godById[g]).filter(Boolean);
    const related = (m.related || [])
      .map((id) => MYTHOLOGIES.find((x) => x.id === id))
      .filter(Boolean);
    const src = (m.sources || []).map((x) => `<li>${x}</li>`).join("");
    const c = document.querySelector("#crumb-here");
    const k = document.querySelector("#page-kicker");
    const t = document.querySelector("#page-title");
    const l = document.querySelector("#page-lede");
    if (c) c.textContent = "Мифы";
    if (k) k.textContent = fam ? fam.name : "статья · мифология";
    if (t) t.textContent = m.name;
    if (l) l.textContent = `${m.region}. ${m.era}. Даты — вехи записи, не день рождения мифа.`;
    document.title = `${m.name} — Мифологии — Древо вер`;
    el.lore.innerHTML = `
      <article class="lore-article">
        <button type="button" class="lore-back" id="lore-back">← все мифологии</button>
        <p class="lore-kicker">${fam ? fam.name + " · " : ""}${m.region}</p>
        <p class="quote">${m.differs}</p>
        <p class="lore-flags">${m.alive ? `<span class="ghost-tag">живой культ / память 2026</span>` : `<span class="dead-tag">как культ не жива</span>`}</p>
        <dl class="meta-grid">
          <div><dt>Когда записали / жили</dt><dd>${m.era}</dd></div>
          <div><dt>Где</dt><dd>${m.region}</dd></div>
        </dl>
        <section class="lore-sec"><h3>Космогония — как возник мир</h3><p>${m.cosmogony || "—"}</p></section>
        <section class="lore-sec"><h3>Главный цикл</h3><p>${m.cycle || "—"}</p></section>
        ${m.rites ? `<section class="lore-sec"><h3>Обряд</h3><p>${m.rites}</p></section>` : ""}
        <section class="lore-sec"><h3>Смерть и иной мир</h3><p>${m.afterlife || "—"}</p></section>
        <section class="lore-sec"><h3>Что стало с культом</h3><p>${m.fate || "—"}</p></section>
        ${src ? `<section class="lore-sec"><h3>Источники</h3><ul class="txt">${src}</ul></section>` : ""}
        ${
          gods.length
            ? `<section class="lore-sec"><h3>Лица этого мифа</h3>
               <div class="kids">${gods.map((g) => `<button type="button" data-god="${g.id}">${g.symbol || ""} ${g.name}</button>`).join("")}</div></section>`
            : ""
        }
        ${
          related.length
            ? `<section class="lore-sec"><h3>Родня</h3>
               <div class="kids">${related.map((x) => `<button type="button" data-myth="${x.id}">${x.name}</button>`).join("")}</div></section>`
            : ""
        }
        ${
          rel
            ? `<section class="lore-sec"><h3>На древе вер</h3><button class="parent-link" type="button" data-id="${rel.id}">${rel.name}</button></section>`
            : ""
        }
        <div class="drawer-actions">
          <button type="button" id="btn-gods">карточки богов</button>
        </div>
      </article>`;
    const back = el.lore.querySelector("#lore-back");
    if (back) back.addEventListener("click", () => { location.hash = "#/mify"; });
    const bg = el.lore.querySelector("#btn-gods");
    if (bg)
      bg.addEventListener("click", () => {
        if (m.religion) state.mythPantheon = m.religion;
        setView("myths");
      });
    bindLoreLinks(el.lore);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderLore() {
    if (!el.lore || typeof MYTHOLOGIES === "undefined") return;
    if (state.loreId) {
      const m = MYTHOLOGIES.find((x) => x.id === state.loreId);
      if (m) {
        renderLoreArticle(m);
        return;
      }
      state.loreId = null;
    }
    const famChips =
      `<button class="chip ${state.mythFamily === "" ? "on gold" : ""}" data-fam="">Все круги</button>` +
      MYTH_FAMILIES.map(
        (f) => `<button class="chip ${state.mythFamily === f.id ? "on gold" : ""}" data-fam="${f.id}">${f.name}</button>`
      ).join("");
    const items = MYTHOLOGIES.filter((m) => (!state.mythFamily || m.family === state.mythFamily) && mythMatches(m));
    const cards = items
      .map((m) => {
        const rel = byId[m.religion];
        return `<button class="lore-card" type="button" data-myth="${m.id}">
          <span class="era">${m.era}${m.alive ? "" : " · не жива"}</span>
          <h3>${m.name}</h3>
          <div class="reg">${m.region}${rel ? " · " + rel.name : ""}</div>
          <p>${m.differs}</p>
          <span class="more">статья: космогония, цикл, участь →</span>
        </button>`;
      })
      .join("");
    el.lore.innerHTML = `
      <div class="lore-wrap">
        <p class="myth-lead">Не лица богов, а мифология целиком: как возник мир, главный цикл, обряд, что с мёртвыми, что стало с культом. Карточка открывает статью на этой странице. Имена внутри ведут к богам. Даты — вехи записи, не «день рождения мифа».</p>
        <div class="myth-filters"><div class="filters">${famChips}</div></div>
        <h2 class="myth-h">Мифологии (${items.length})</h2>
        <div class="lore-grid">${cards || "<p class='muted'>Ничего не найдено. Снимите фильтр или поищите иначе.</p>"}</div>
      </div>`;
    el.lore.querySelectorAll("[data-fam]").forEach((b) =>
      b.addEventListener("click", () => {
        state.mythFamily = b.dataset.fam;
        renderLore();
      })
    );
    el.lore.querySelectorAll("[data-myth]").forEach((b) => b.addEventListener("click", () => openMyth(b.dataset.myth)));
  }

  function openMyth(id) {
    const m = (typeof MYTHOLOGIES !== "undefined" ? MYTHOLOGIES : []).find((x) => x.id === id);
    if (!m) return;
    closeDrawer();
    const want = "#/mify/" + id;
    if (location.hash !== want) location.hash = want;
    else {
      state.loreId = id;
      setView("lore");
    }
  }

  /* ——— DRAWER ——— */
  function originHtml(id) {
    const chain = chainOf(id);
    if (chain.length < 2) return "";
    return `<div class="origin">
      <div class="lbl">Происхождение — кто за кем</div>
      <div class="origin-path">${chain
        .map((c, i) => `<button type="button" data-id="${c.id}">${c.name}</button>${i < chain.length - 1 ? "<span>→</span>" : ""}`)
        .join("")}</div>
      <div class="origin-found">${chain
        .map((c) => `<div><b>${c.name}</b> — ${c.founder}. ${FOUNDED_RU[c.foundedHow] || ""}</div>`)
        .join("")}</div>
    </div>`;
  }

  function openReligion(id) {
    const r = byId[id];
    if (!r) return;
    state.selected = id;
    state.selectedKind = "religion";
    const t = typeById[r.type] || { name: r.type || "—", color: "#c45c78" };
    const parent = r.parent ? byId[r.parent] : null;
    const kids = childrenOf(id);
    const sibs = parent ? childrenOf(parent.id).filter((x) => x.id !== id) : [];
    const gods = godsOf(id);
    const texts = (r.texts || []).map((x) => `<li>${x}</li>`).join("");
    const firsts = (r.firsts || []).map((x) => `<span class="dead-tag">${x}</span>`).join("");
    const pinOn = state.pins.has(id);

    el.drawerInner.innerHTML = `
      <div class="drawer-type" style="color:${t.color}">${t.name} · ${KIND_RU[r.kind] || ""} · ${THEISM[r.theism] || r.theism}</div>
      <h2>${r.name}</h2>
      ${r.alive ? "" : `<span class="dead-tag">не живая как культ</span>`}
      ${r.reconstructed || r.kind === "reconstructed" ? `<span class="ghost-tag">реконструкция</span>` : ""}
      ${firsts}
      <p class="quote">${r.idea}</p>
      <div class="diff-box"><div class="lbl">Чем отличается</div><p>${r.differs || "—"}</p></div>
      <dl class="meta-grid">
        <div><dt>Дата</dt><dd>${r.yearLabel}</dd></div>
        <div><dt>Кем основана</dt><dd>${r.founder}<div class="mini">${FOUNDED_RU[r.foundedHow] || ""}</div></dd></div>
        <div><dt>Регион</dt><dd>${r.region}</dd></div>
        <div><dt>Последователи</dt><dd>${r.followers}</dd></div>
      </dl>
      ${originHtml(id)}
      <p class="about">${r.about}</p>
      <div><div class="lbl">Тексты</div><ul class="txt">${texts}</ul></div>
      ${
        gods.length
          ? `<div class="block"><div class="lbl">Боги и священные фигуры</div>
             <div class="kids">${gods.map((g) => `<button type="button" data-god="${g.id}">${g.symbol || ""} ${g.name}</button>`).join("")}</div></div>`
          : ""
      }
      ${
        parent
          ? `<div class="block"><div class="lbl">Выросла из</div><button class="parent-link" data-id="${parent.id}">${parent.name}</button></div>`
          : ""
      }
      ${
        kids.length
          ? `<div class="block"><div class="lbl">Толки и секты внутри</div><div class="kids">${kids
              .map((k) => `<button data-id="${k.id}">${k.name}<small>${(window.i18nText ? window.i18nText(k.differs || KIND_RU[k.kind] || "") : (k.differs || KIND_RU[k.kind] || "")).slice(0, 140)}</small></button>`)
              .join("")}</div></div>`
          : ""
      }
      ${
        sibs.length
          ? `<div class="block"><div class="lbl">Соседние толки — чем не они</div><div class="kids">${sibs
              .slice(0, 14)
              .map((k) => `<button data-id="${k.id}">${k.name}<small>${(window.i18nText ? window.i18nText(k.differs || "") : (k.differs || "")).slice(0, 140)}</small></button>`)
              .join("")}</div></div>`
          : ""
      }
      ${
        loreOfReligion(id)
          ? `<div class="block"><div class="lbl">Мифология</div><button type="button" data-myth="${loreOfReligion(id).id}">${loreOfReligion(id).name}: космогония и цикл</button></div>`
          : ""
      }
      <div class="drawer-actions">
        <button type="button" id="btn-pin">${pinOn ? "★ в слежке" : "☆ следить"}</button>
        <button type="button" id="btn-cmp">сравнить</button>
        <button type="button" id="btn-focus">на хронодреве</button>
      </div>
    `;
    bindDrawerCommon();
    document.querySelector("#btn-pin").addEventListener("click", () => {
      if (state.pins.has(id)) state.pins.delete(id);
      else state.pins.add(id);
      savePins();
      renderPins();
      openReligion(id);
    });
    document.querySelector("#btn-cmp").addEventListener("click", () => addCompare("r", id));
    document.querySelector("#btn-focus").addEventListener("click", () => {
      setView("timeline");
      setTimeout(() => {
        const n = document.querySelector(`.node[data-id="${id}"]`);
        if (n) n.scrollIntoView({ block: "center", inline: "center", behavior: "smooth" });
      }, 50);
    });
    showDrawer();
  }

  function openGod(id) {
    const g = godById[id];
    if (!g) return;
    state.selected = id;
    state.selectedKind = "god";
    const rel = byId[g.religion];
    const parents = (g.parents || []).map((p) => godById[p]).filter(Boolean);
    const children = GODS.filter((x) => (x.parents || []).includes(id));
    const cogn = (g.cognates || []).map((p) => godById[p]).filter(Boolean);
    const same = MYTH_ARCHETYPES.filter((a) => a.gods.includes(id));

    el.drawerInner.innerHTML = `
      <div class="drawer-type" style="color:var(--gold)">${pantheonByRel[g.religion] ? pantheonByRel[g.religion].name : ""} · ${g.kind}${g.kind === "one-god" ? " — не «бог среди богов»" : ""}</div>
      <h2>${g.symbol || ""} ${g.name}</h2>
      ${(g.aka || []).length ? `<div class="aka">${g.aka.join(" · ")}</div>` : ""}
      <p class="quote">${g.about}</p>
      <div class="diff-box"><div class="lbl">Происхождение</div><p>${g.origin}</p></div>
      <div class="story-box"><div class="lbl">Главный сюжет</div><p>${g.story}</p></div>
      ${
        rel
          ? `<div class="block"><div class="lbl">Традиция</div><button class="parent-link" data-id="${rel.id}">${rel.name}</button></div>`
          : ""
      }
      ${
        parents.length
          ? `<div class="block"><div class="lbl">Родители / старше</div><div class="kids">${parents
              .map((p) => `<button data-god="${p.id}">${p.name}</button>`)
              .join("")}</div></div>`
          : ""
      }
      ${
        children.length
          ? `<div class="block"><div class="lbl">Дети / младше</div><div class="kids">${children
              .map((p) => `<button data-god="${p.id}">${p.name}</button>`)
              .join("")}</div></div>`
          : ""
      }
      ${
        cogn.length
          ? `<div class="block"><div class="lbl">Родня в других мифах</div><div class="kids">${cogn
              .map((p) => `<button data-god="${p.id}">${p.name}<small>${byId[p.religion] ? byId[p.religion].name : ""}</small></button>`)
              .join("")}</div></div>`
          : ""
      }
      ${
        same.length
          ? `<div class="block"><div class="lbl">Архетип</div><p class="about">${same.map((a) => a.name + ": " + a.idea).join(" ")}</p></div>`
          : ""
      }
      ${
        loreOfReligion(g.religion)
          ? `<div class="block"><div class="lbl">Мифология целиком</div><button type="button" data-myth="${loreOfReligion(g.religion).id}">${loreOfReligion(g.religion).name}</button></div>`
          : ""
      }
      <div class="drawer-actions">
        <button type="button" id="btn-cmp">сравнить</button>
        <button type="button" id="btn-myth">все пантеоны</button>
        <button type="button" id="btn-lore">вкладка мифов</button>
      </div>
    `;
    bindDrawerCommon();
    document.querySelector("#btn-cmp").addEventListener("click", () => addCompare("g", id));
    document.querySelector("#btn-myth").addEventListener("click", () => {
      state.mythPantheon = g.religion;
      setView("myths");
    });
    const bl = document.querySelector("#btn-lore");
    if (bl)
      bl.addEventListener("click", () => {
        const lm = loreOfReligion(g.religion);
        if (lm) openMyth(lm.id);
        else setView("lore");
      });
    showDrawer();
  }

  function bindDrawerCommon() {
    el.drawerInner.querySelectorAll("button[data-id]").forEach((b) => b.addEventListener("click", () => openReligion(b.dataset.id)));
    el.drawerInner.querySelectorAll("button[data-god]").forEach((b) => b.addEventListener("click", () => openGod(b.dataset.god)));
    el.drawerInner.querySelectorAll("button[data-myth]").forEach((b) => b.addEventListener("click", () => openMyth(b.dataset.myth)));
  }

  function showDrawer() {
    el.drawer.classList.add("open");
    el.drawerBg.classList.add("open");
    document.body.classList.add("drawer-open");
    document.querySelectorAll(".node").forEach((n) => n.classList.toggle("selected", n.dataset.id === state.selected));
  }

  function closeDrawer() {
    state.selected = null;
    el.drawer.classList.remove("open");
    el.drawerBg.classList.remove("open");
    document.body.classList.remove("drawer-open");
    document.querySelectorAll(".node.selected").forEach((n) => n.classList.remove("selected"));
  }

  /* ——— COMPARE / PINS ——— */
  function addCompare(kind, id) {
    const key = kind + ":" + id;
    if (state.compare.includes(key)) return;
    if (state.compare.length >= 3) state.compare = state.compare.slice(1);
    state.compare.push(key);
    renderCompare();
  }

  function renderCompare() {
    if (!state.compare.length) {
      el.compare.classList.add("hidden");
      el.compare.innerHTML = "";
      return;
    }
    el.compare.classList.remove("hidden");
    const cards = state.compare.map((key) => {
      const [kind, id] = key.split(":");
      if (kind === "r") {
        const r = byId[id];
        return `<div class="cmp-col"><h3>${r.name}</h3>
          <p><b>Когда:</b> ${r.yearLabel}</p>
          <p><b>Кто:</b> ${r.founder}</p>
          <p><b>Тип:</b> ${KIND_RU[r.kind]} · ${THEISM[r.theism] || ""}</p>
          <p><b>Суть:</b> ${r.idea}</p>
          <p><b>Отличие:</b> ${r.differs}</p></div>`;
      }
      const g = godById[id];
      const rel = byId[g.religion];
      const dom = (typeof MYTH_DOMAINS !== "undefined" ? MYTH_DOMAINS.find((d) => d.id === g.domain) : null);
      return `<div class="cmp-col"><h3>${g.symbol || ""} ${g.name}</h3>
        <p><b>Пантеон:</b> ${rel ? rel.name : ""}</p>
        <p><b>Сфера:</b> ${dom ? dom.name : g.domain || "—"}</p>
        <p><b>Происхождение:</b> ${g.origin}</p>
        <p><b>Сюжет:</b> ${g.story}</p>
        <p><b>Суть:</b> ${g.about}</p></div>`;
    });
    el.compare.innerHTML = `<div class="cmp-bar"><span>Сравнение</span><button type="button" id="cmp-x">закрыть</button></div>
      <div class="cmp-grid">${cards.join("<div class='cmp-vs'>↔</div>")}</div>`;
    document.querySelector("#cmp-x").addEventListener("click", () => {
      state.compare = [];
      renderCompare();
    });
  }

  function renderPins() {
    if (!state.pins.size) {
      el.pins.classList.add("hidden");
      el.pins.innerHTML = "";
      return;
    }
    el.pins.classList.remove("hidden");
    el.pins.innerHTML =
      `<span class="lbl">Слежу</span>` +
      [...state.pins]
        .map((id) => {
          const r = byId[id];
          if (!r) return "";
          return `<button type="button" data-id="${id}">${r.symbol || ""} ${r.name}</button>`;
        })
        .join("") +
      `<button type="button" id="pins-clear" class="quiet">очистить</button>`;
    el.pins.querySelectorAll("button[data-id]").forEach((b) => b.addEventListener("click", () => openReligion(b.dataset.id)));
    const cl = document.querySelector("#pins-clear");
    if (cl)
      cl.addEventListener("click", () => {
        state.pins.clear();
        savePins();
        renderPins();
      });
  }

  function renderScale() {
    if (!el.pageScale) return;
    const n = RELIGIONS.length;
    const sects = RELIGIONS.filter(isSect).length;
    const elN = document.querySelector("#scale-site-n");
    if (elN) elN.textContent = String(n);
    const bars = document.querySelector("#scale-bars");
    if (!bars) return;
    const chr = RELIGIONS.filter((r) => r.type === "abrahamic" && (r.symbol === "✝" || r.symbol === "☦")).length;
    const rows = [
      { name: "Религии / этнокульты в сводах", world: "~10 000", site: n, pct: Math.max(3, Math.round((n / 10000) * 100)), note: "На сайте — заметные стволы. Тысячи безымянных — полка «этнорелигии»." },
      { name: "Христианские деноминации (CSGC)", world: "~47 000", site: chr, pct: 3, note: "47 000 — сети по странам, не 47 000 богов. Полки AIC и независимых залов — про это." },
      { name: "Толки на странице «Секты»", world: "сотни тысяч мелких НРД", site: sects, pct: Math.max(4, Math.min(22, Math.round(sects / 50))), note: "Карточки — известные имена. Полка «мелкие НРД» честно говорит: остальных нет в справочнике." },
    ];
    bars.innerHTML = rows
      .map(
        (r) => `<div class="sbar">
        <div class="sb-top"><b>${r.name}</b><span>здесь ${r.site} · в сводах ${r.world}</span></div>
        <div class="track"><div class="fill" style="width:${r.pct}%"></div></div>
        <p>${r.note}</p>
      </div>`
      )
      .join("");
  }

  /* ——— VIEW ——— */
  const ROUTES = {
    "/": "home",
    "/home": "home",
    "/drevo": "timeline",
    "/vetvi": "tree",
    "/panteony": "myths",
    "/mify": "lore",
    "/katalog": "catalog",
    "/religii": "faiths",
    "/sekty": "sects",
    "/masshtab": "scale",
    "/o-sajte": "about",
    "/karta": "map",
    "/prazdniki": "holidays",
    "/glossariy": "glossary",
    "/stat": "stat",
  };

  function closeNav() {
    if (!el.header) return;
    el.header.classList.remove("nav-open");
    if (el.navToggle) el.navToggle.setAttribute("aria-expanded", "false");
  }

  function go(hash) {
    const path = (hash || "#/").replace(/^#/, "") || "/";
    if (path === "/satanizm") {
      state.query = "";
      if (el.search) el.search.value = "";
      state.lens = "";
      state.types = new Set(["occult"]);
      state.keepHash = "/satanizm";
      setView("tree");
      return;
    }
    if (state.keepHash === "/satanizm") state.types = new Set(LANE_ORDER);
    state.keepHash = null;
    const mify = path.match(/^\/mify(?:\/([^/]+))?$/);
    if (mify) {
      state.loreId = mify[1] ? decodeURIComponent(mify[1]) : null;
      setView("lore");
      return;
    }
    state.loreId = null;
    setView(ROUTES[path] || "home");
  }

  function syncLens() {
    el.lens.forEach((b) => b.classList.toggle("active", (b.dataset.lens || "") === (state.lens || "")));
  }

  function setView(v) {
    state.view = v;
    if (v === "faiths") state.lens = "faiths";
    else if (v === "sects") state.lens = "sects";
    else if (v === "home" || v === "about" || v === "scale" || v === "map" || v === "holidays" || v === "glossary" || v === "stat") state.lens = "";
    closeNav();
    const atlas = v !== "home" && v !== "about" && v !== "scale" && v !== "map" && v !== "holidays" && v !== "glossary" && v !== "stat";
    el.pageHome.classList.toggle("hidden", v !== "home");
    el.pageAbout.classList.toggle("hidden", v !== "about");
    if (el.pageScale) el.pageScale.classList.toggle("hidden", v !== "scale");
    if (el.pageMap) el.pageMap.classList.toggle("hidden", v !== "map");
    if (el.pageHolidays) el.pageHolidays.classList.toggle("hidden", v !== "holidays");
    if (el.pageGlossary) el.pageGlossary.classList.toggle("hidden", v !== "glossary");
    if (el.pageStat) el.pageStat.classList.toggle("hidden", v !== "stat");
    el.pageAtlas.classList.toggle("hidden", !atlas);
    document.querySelectorAll(".site-nav a").forEach((a) => a.classList.toggle("active", a.dataset.nav === v));
    const want = { timeline: "/drevo", tree: "/vetvi", catalog: "/katalog", myths: "/panteony", lore: state.loreId ? "/mify/" + state.loreId : "/mify", home: "/", about: "/o-sajte", scale: "/masshtab", faiths: "/religii", sects: "/sekty", map: "/karta", holidays: "/prazdniki", glossary: "/glossariy", stat: "/stat" }[v];
    const pin = state.keepHash;
    if (pin) {
      if (location.hash.replace(/^#/, "") !== pin) history.replaceState(null, "", "#" + pin);
    } else if (want && location.hash.replace(/^#/, "") !== want) history.replaceState(null, "", "#" + want);
    const titles = {
      home: "Древо вер — религии, толки и боги",
      about: "О сайте — Древо вер",
      scale: "Масштаб — сколько религий в мире",
      timeline: "Хронодрево — Древо вер",
      tree: "Ветви и секты — Древо вер",
      catalog: "Каталог — Древо вер",
      myths: "Боги и пантеоны — Древо вер",
      lore: "Мифологии — Древо вер",
      faiths: "Религии — Древо вер",
      sects: "Секты и толки — Древо вер",
      map: "Карта мира — Древо вер",
      holidays: "Праздники — Древо вер",
      glossary: "Глоссарий — Древо вер",
      stat: "Статистика — Древо вер",
    };
    document.title = titles[v] || titles.home;
    if (v === "scale") renderScale();
    if (v === "map") renderMapPage();
    if (v === "holidays") renderHolidaysPage();
    if (v === "glossary") renderGlossaryPage();
    if (v === "stat") renderStatsPage();
    if (!atlas) {
      if (typeof applyDynamicI18n === "function") applyDynamicI18n(v);
      return;
    }
    const hero = {
      timeline: {
        crumb: "Древо",
        kicker: "страница · время",
        title: "Хронодрево",
        lede: "Слева — древность, справа — 2026. На телефоне свайпайте холст. Нажмите имя — описание и отличие от соседних толков.",
      },
      tree: {
        crumb: "Ветви и секты",
        kicker: "страница · расколы",
        title: "Ветви и секты",
        lede: "Ствол и сучья: церкви, школы, новые движения, оккультные ордена — в одном ряду. Под именем — чем толк не похож на соседний.",
      },
      catalog: {
        crumb: "Каталог",
        kicker: "страница · карточки",
        title: "Каталог традиций",
        lede: "Все видимые толки по дате. «Чем отличается» на лицевой стороне. Отдельно: религии и секты.",
      },
      myths: {
        crumb: "Боги",
        kicker: "страница · лица",
        title: "Боги и священные фигуры",
        lede: "Имена и сюжеты. Целые мифологии (как возник мир, главный цикл) — во вкладке «Мифы». Сферы — один громовик в разных традициях.",
      },
      lore: {
        crumb: "Мифы",
        kicker: "страница · мифологии",
        title: "Мифологии",
        lede: "Греки, асы, Нил, Веды, орфики, айну, вудун, бон, гностики — не список богов, а устройство мира. Карточка открывает статью.",
      },
      faiths: {
        crumb: "Религии",
        kicker: "страница · веры",
        title: "Религии",
        lede: "Стволы и самостоятельные веры — без мелких толков. Секты смотрите отдельной страницей.",
      },
      sects: {
        crumb: "Секты",
        kicker: "страница · толки",
        title: "Секты и толки",
        lede: "Живые и исчезнувшие: фарисеи, табориты, адживики, тайпин, пляска духов. Фильтр сверху. «Секта» — толк, не ругательство.",
      },
    }[v];
    if (hero) {
      const c = document.querySelector("#crumb-here");
      const k = document.querySelector("#page-kicker");
      const t = document.querySelector("#page-title");
      const l = document.querySelector("#page-lede");
      if (c) c.textContent = hero.crumb;
      if (k) k.textContent = hero.kicker;
      if (t) t.textContent = hero.title;
      if (l) l.textContent = hero.lede;
    }
    if (state.keepHash === "/satanizm") {
      document.title = "Оккультные движения — Древо вер";
      const c = document.querySelector("#crumb-here");
      const k = document.querySelector("#page-kicker");
      const tt = document.querySelector("#page-title");
      const l = document.querySelector("#page-lede");
      if (c) c.textContent = "Оккульт";
      if (k) k.textContent = "полоса древа";
      if (tt) tt.textContent = "Оккультные движения";
      if (l) l.textContent = "Герметизм, теософия, викка, телема, сатанизм и соседние ордена — без отдельного пьедестала. Нажмите имя: отличие от соседа.";
    }
    el.views.forEach((b) => b.classList.toggle("active", b.dataset.view === v));
    const showCat = v === "catalog" || v === "faiths" || v === "sects";
    el.timeline.classList.toggle("hidden", v !== "timeline");
    el.families.classList.toggle("hidden", v !== "tree");
    el.catalog.classList.toggle("hidden", !showCat);
    el.myths.classList.toggle("hidden", v !== "myths");
    if (el.lore) el.lore.classList.toggle("hidden", v !== "lore");
    const tb = document.querySelector(".toolbar");
    if (tb) tb.classList.toggle("lore-mode", v === "lore");
    const hints = {
      timeline: isPhone()
        ? "Свайпните холст пальцем. Нажмите карточку. «Секты» — только толки; «Религии» — стволы."
        : "Тяните холст. Карточку можно подвинуть. Клик — описание и соседние толки. Справа на оси — 2026.",
      tree: "Расколы как дерево. У каждого сука — короткое «чем отличается». Кнопки «Религии / Секты» режут список.",
      catalog: "«Чем отличается» на лицевой стороне. Ищите по имени толка или основателя.",
      myths: "Фильтр по пантеону и сфере. Космогонию целиком — во вкладке «Мифы».",
      lore: "Круги мифов слева направо не важны: читайте карточку. Поиск ищет по космогонии и циклу.",
      faiths: "Только религии и корни. Секты и школы спрятаны — они на странице «Секты».",
      sects: "Толки, культы, расколы и новые движения. Оккультные ордена — в своей полосе рядом с прочими, не выше их.",
    };
    if (el.hint) el.hint.textContent = hints[v] || "";
    syncLens();
    if (v === "timeline") renderTimeline();
    if (v === "tree") renderFamilies();
    if (showCat) renderCatalog();
    if (v === "myths") renderMyths();
    if (v === "lore") renderLore();
    if (typeof applyDynamicI18n === "function") applyDynamicI18n(v);
  }

  function renderFilters() {
    el.chips.innerHTML = TYPES.map((t) => {
      const on = state.types.has(t.id) ? "on" : "";
      return `<button class="chip ${on}" data-type="${t.id}"><span class="dot" style="background:${t.color}"></span>${t.short}</button>`;
    }).join("");
    el.chips.querySelectorAll(".chip").forEach((c) => {
      c.addEventListener("click", () => {
        const id = c.dataset.type;
        if (state.types.has(id)) {
          if (state.types.size === 1) return;
          state.types.delete(id);
        } else state.types.add(id);
        refresh();
      });
    });
  }

  function refresh() {
    renderFilters();
    renderPins();
    syncLens();
    if (state.view === "timeline") renderTimeline(true);
    if (state.view === "tree") renderFamilies();
    if (state.view === "catalog" || state.view === "faiths" || state.view === "sects") renderCatalog();
    if (state.view === "myths") renderMyths();
    if (state.view === "lore") renderLore();
  }

  el.views.forEach((b) => b.addEventListener("click", () => setView(b.dataset.view)));
  if (el.navToggle) {
    el.navToggle.addEventListener("click", () => {
      const open = el.header.classList.toggle("nav-open");
      el.navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
  window.addEventListener("hashchange", () => go(location.hash));
  el.search.addEventListener("input", (e) => {
    state.query = e.target.value;
    refresh();
  });
  el.drawerBg.addEventListener("click", closeDrawer);
  document.querySelector("#close-drawer").addEventListener("click", closeDrawer);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeDrawer(); closeNav(); }
  });
  document.querySelector("#zoom-in").addEventListener("click", () => {
    state.scale = Math.min(1.55, +(state.scale + 0.15).toFixed(2));
    if (state.view === "timeline") renderTimeline(true);
  });
  document.querySelector("#zoom-out").addEventListener("click", () => {
    state.scale = Math.max(0.5, +(state.scale - 0.15).toFixed(2));
    if (state.view === "timeline") renderTimeline(true);
  });
  document.querySelector("#reset-layout").addEventListener("click", () => {
    state.pos = {};
    savePos();
    if (state.view === "timeline") renderTimeline(true);
  });
  document.querySelector("#btn-firsts").addEventListener("click", () => {
    state.showFirsts = !state.showFirsts;
    document.querySelector("#btn-firsts").classList.toggle("active", state.showFirsts);
    refresh();
  });
  const btnNow = document.querySelector("#btn-now");
  if (btnNow) {
    btnNow.addEventListener("click", () => {
      state.keepHash = null;
      if (state.view !== "timeline") setView("timeline");
      else renderTimeline();
      setTimeout(() => {
        const sc = document.querySelector("#tl-scroll");
        if (sc) sc.scrollLeft = yearToX(1966) * state.scale - 40;
      }, 60);
    });
  }
  el.density.forEach((b) => {
    b.addEventListener("click", () => {
      state.density = b.dataset.density;
      el.density.forEach((x) => x.classList.toggle("active", x.dataset.density === state.density));
      refresh();
    });
  });
  el.lens.forEach((b) => {
    b.addEventListener("click", () => {
      state.lens = b.dataset.lens || "";
      refresh();
    });
  });

  renderFilters();
  renderPins();
  renderCompare();
  window.go = go;
  go(location.hash || "#/");
})();