/* Страница «Карта» v2: скраб по эпохам, линза «Религии / Ветви»,
   региональные фильтры, поиск по странам, tooltip и панель. */
(function () {
  window.renderMapPage = function () {
    const el = (id) => document.getElementById(id);
    const root = document.getElementById("page-map");
    if (!root) return;
    if (root.dataset.init === "1") {
      if (window.__mapRefresh) window.__mapRefresh();
      return;
    }
    root.dataset.init = "1";

    const state = {
      rel: "all",
      lens: "groups", // "groups" (8 религий) | "branches" (15 ветвей)
      region: "all",
      mode: "share",  // share | count
      era: MAP_ERAS.length - 1,
      q: "",
      sel: null,
      cycle: 0,
      timer: null,
    };

    const byId = {};
    const COUNTRY_LIST = Object.keys(MAP_COUNTRIES).map((code) => {
      const d = MAP_COUNTRIES[code];
      const row = { code: code, n: d.ru, region: d.region, pop: d.pop, rel: d.rel, note: d.note };
      byId[code] = row;
      return row;
    });
    let regionNames = null;
    let regionNamesLang = "";
    function cname(code) {
      const d = byId[code];
      if (regionNamesLang !== LANG) {
        try { regionNames = new Intl.DisplayNames([LANG], { type: "region" }); regionNamesLang = LANG; } catch (e) { regionNames = null; regionNamesLang = LANG; }
      }
      if (regionNames && /^[A-Z]{2}$/.test(code)) {
        try { const n = regionNames.of(code); if (n && n !== code) return n; } catch (e) {}
      }
      return d ? d.n : code;
    }
    function eraLabel() { return t("era." + era().id); }
    function catName(k) { return state.lens === "branches" ? t("branch." + k) : t("rel." + k); }
    const svg = root.querySelector("svg#world-map");
    svg.setAttribute("viewBox", WORLD_VIEWBOX);
    if (!svg.querySelector("path[data-c]")) {
      const NS = "http://www.w3.org/2000/svg";
      WORLD_SHAPES.forEach((s) => {
        const p = document.createElementNS(NS, "path");
        p.setAttribute("d", s.d);
        p.setAttribute("data-c", s.c);
        p.setAttribute("class", "land");
        svg.appendChild(p);
      });
    }
    const shapes = Array.from(svg.querySelectorAll("path[data-c]"));
    const tip = document.getElementById("map-tip");
    const panel = document.getElementById("map-panel");

    /* ---------- эпохи ---------- */
    function era() { return MAP_ERAS[state.era]; }
    function isNow() { return era().id === "e2026"; }

    /* ---------- состав: branches для любой эпохи/линзы ---------- */
    function branchesOf(code) {
      const d = byId[code];
      if (!d || !d.rel) return null;
      if (isNow()) {
        if (state.lens === "groups") return d.rel; // точные данные стран
        const out = {};
        const gk = { jd: "jud", hn: "hin", bd: "bud", fl: "folk", un: "unaff", ot: "other" };
        Object.keys(gk).forEach((k) => { if (d.rel[k]) out[gk[k]] = d.rel[k]; });
        const ch = d.rel.ch || 0;
        if (ch) {
          const s = SPLIT_CH_2026[code] || CH_REGION_DEFAULT[d.region];
          ["orth", "cath", "pro", "orient"].forEach((k) => { out[k] = +((s[k] || 0) * ch / 100).toFixed(1); });
        }
        const ms = d.rel.ms || 0;
        if (ms) {
          const s = SPLIT_MS_2026[code] || MS_REGION_DEFAULT[d.region];
          ["sun", "shi", "ibad"].forEach((k) => { out[k] = +((s[k] || 0) * ms / 100).toFixed(1); });
        }
        return out;
      }
      const base = ERA_REGION[era().id][d.region] || {};
      const over = (ERA_COUNTRY[era().id] || {})[code];
      return over || base;
    }
    function collapse(comp) {
      /* ветви → 8 групп: ch, ms, jd, hn, bd, fl(folk+pagan), un, ot(zor+other) */
      const out = {};
      const g = (k, v) => { out[k] = +((out[k] || 0) + v).toFixed(1); };
      g("ch", (comp.orth || 0) + (comp.cath || 0) + (comp.pro || 0) + (comp.orient || 0));
      g("ms", (comp.sun || 0) + (comp.shi || 0) + (comp.ibad || 0));
      g("jd", comp.jud || 0); g("hn", comp.hin || 0); g("bd", comp.bud || 0);
      g("fl", (comp.folk || 0) + (comp.pagan || 0));
      g("un", comp.unaff || 0);
      g("ot", (comp.zor || 0) + (comp.other || 0));
      return out;
    }
    function compOf(code) {
      const b = branchesOf(code);
      if (!b) return null;
      // группы: в 2026 — точные данные стран; в прошлом — свёртка ветвей
      return state.lens === "groups" && !isNow() ? collapse(b) : b;
    }

    /* ---------- категории ---------- */
    function cats() {
      if (state.lens === "branches") return [{ id: "all", label: t("map.rel.all") }].concat(BRANCHES.map((b) => ({ id: b.id, label: t("branch." + b.id), color: b.color })));
      return [{ id: "all", label: t("map.rel.all") }].concat(MAP_RELIGIONS.map((r) => ({ id: r.id, label: t("rel." + r.id), color: r.color })));
    }
    function colorOf(k) {
      if (state.lens === "branches") { const b = BRANCHES.find((x) => x.id === k); return b ? b.color : "#777"; }
      const r = MAP_RELIGIONS.find((x) => x.id === k); return r ? r.color : "#777";
    }
    function pickOf(comp) {
      if (state.rel !== "all") return comp[state.rel] || 0;
      let best = 0, bestK = null;
      Object.keys(comp).forEach((k) => { if ((comp[k] || 0) > best) { best = comp[k]; bestK = k; } });
      return bestK ? comp[bestK] : 0;
    }
    function colorFor(comp) {
      if (state.rel !== "all") return colorOf(state.rel);
      let best = 0, bestK = null;
      Object.keys(comp).forEach((k) => { if ((comp[k] || 0) > best) { best = comp[k]; bestK = k; } });
      return bestK ? colorFor_(bestK) : "#241f1a";
    }
    function colorFor_(k) { return colorOf(k); }

    /* ---------- палитра ---------- */
    function colorForCode(code) {
      const d = byId[code];
      if (!d) return null;
      const comp = compOf(code);
      if (!comp) return null;
      const v = pickOf(comp);
      if (!v || state.rel === "all" && v < 0.5) return "#241f1a";
      if (state.mode === "count" && isNow()) {
        const max = 1600;
        const t = Math.min(1, Math.log10(1 + d.pop * (v / 100)) / Math.log10(1 + max));
        return mix("#1c1713", colorFor(comp), 0.15 + 0.85 * t);
      }
      return mix("#1c1713", colorFor(comp), 0.15 + 0.85 * (v / 100));
    }
    function mix(a, b, k) {
      const pa = [1, 3, 5].map((i) => parseInt(a.substr(i, 2), 16));
      const pb = [1, 3, 5].map((i) => parseInt(b.substr(i, 2), 16));
      const p = pa.map((v, i) => Math.round(v + (pb[i] - v) * k));
      return "#" + p.map((v) => v.toString(16).padStart(2, "0")).join("");
    }

    /* ---------- панель / tooltip ---------- */
    function rowShare(code) {
      const comp = compOf(code) || {};
      const keys = state.lens === "branches" ? BRANCHES : MAP_RELIGIONS.map((r) => ({ id: r.id }));
      const list = keys.filter((k) => comp[k.id]).sort((a, b) => comp[b.id] - comp[a.id]).slice(0, 5);
      return list.map((k) =>
        '<div class="row"><span class="sw" style="background:' + colorOf(k.id) + '"></span>' +
        esc(catName(k.id)) + '<b>' + comp[k.id] + "%</b></div>").join("");
    }
    function rowMill(code) {
      const d = byId[code];
      const comp = compOf(code) || {};
      const keys = state.lens === "branches" ? BRANCHES : MAP_RELIGIONS.map((r) => ({ id: r.id }));
      const list = keys.filter((k) => comp[k.id]).sort((a, b) => comp[b.id] - comp[a.id]).slice(0, 5);
      return list.map((k) => {
        const m = d.pop * comp[k.id] / 100;
        return '<div class="row"><span class="sw" style="background:' + colorOf(k.id) + '"></span>' +
          esc(catName(k.id)) + "<b>" + (m >= 10 ? Math.round(m) : m.toFixed(1)) + " " + t("stat.unit.m") + "</b></div>";
      }).join("");
    }
    function rowSum(code) {
      return state.mode === "count" && isNow() ? rowMill(code) : rowShare(code);
    }
    function valueOf(code) {
      const comp = compOf(code) || {};
      const v = pickOf(comp);
      if (state.mode === "count" && isNow()) return Math.round((byId[code] || { pop: 0 }).pop * v / 100 * 10) / 10;
      return v;
    }
    function unitLabel() { return state.mode === "count" && isNow() ? "млн" : "%"; }
    function empty() { return state.lens === "branches" ? "по ветвям данных нет" : "данных нет"; }
    function panelHTML(code) {
      const d = byId[code];
      if (!d) return "<h2>" + esc(code) + "</h2><p class='muted'>" + esc(empty()) + "</p>";
      let s = '<div class="panel-head"><h2>' + esc(cname(code)) + '</h2><button class="panel-close" id="map-close">×</button></div>';
      s += '<div class="p-meta">' + t("map.estimate") + " · " + esc(eraLabel()) +
        (isNow() ? "" : " · " + t("map.approx")) + "</div>";
      if (isNow()) s += '<div class="p-meta">≈ ' + Math.round(d.pop) + " " + t("stat.unit.m") + "</div>";
      s += '<div class="p-rows">' + rowSum(code) + "</div>";
      if (!isNow()) s += '<div class="p-note">' + t("map.era.disclaimer") + '</div>';
      if (isNow() && d.note) s += '<div class="p-note">' + esc(d.note) + "</div>";
      if (d.relig) s += '<div class="p-note">Религия: <b>' + esc(d.relig) + "</b></div>";
      const v = valueOf(code);
      const k = state.mode === "count" && isNow() ? "млн" : "%";
      s += '<div class="p-sum">' + (state.rel === "all"
        ? t("map.dominant") + ": <b>" + v + " " + k + "</b>"
        : esc(catName(state.rel)) + ": <b>" + v + " " + k + "</b>") + "</div>";
      return s;
    }
    function fillTip(code) {
      const d = byId[code];
      if (!d) return;
      const v = valueOf(code);
      const unit = state.mode === "count" && isNow() ? " млн" : "%";
      tip.innerHTML = "<b>" + esc(cname(code)) + "</b><br>" +
        (state.rel === "all"
          ? (state.lens === "branches" ? t("map.maxbranch") + ": " : t("map.dominant") + ": ") + v + unit
          : esc(catName(state.rel)) + ": " + v + unit) +
        (isNow() ? "" : "<br><span class='muted'>" + esc(eraLabel()) + "</span>");
    }

    /* ---------- отрисовка ---------- */
    function paint() {
      shapes.forEach((p) => {
        const code = p.dataset.c;
        const col = colorForCode(code);
        if (col == null) { p.setAttribute("fill", "#241f1a"); }
        else p.setAttribute("fill", col);
        p.classList.toggle("dim", state.region !== "all" && byId[code] && byId[code].region !== state.region);
        p.classList.toggle("sel", state.sel === code);
      });
      MAP_MICROS.forEach((m) => {
        const g = root.querySelector('.micro[data-c="' + m.c + '"]');
        if (!g) return;
        const col = colorForCode(m.c);
        const r = state.sel === m.c ? (m.r || 3) + 1 : (m.r || 3);
        g.querySelector("circle").setAttribute("fill", col || "#241f1a");
        g.querySelector("circle").setAttribute("r", r);
        g.classList.toggle("dim", state.region !== "all" && byId[m.c] && byId[m.c].region !== state.region);
        g.classList.toggle("sel", state.sel === m.c);
      });
      renderLegend();
      renderChips();
      renderSummary();
      const eraEl = document.getElementById("era-label");
      const noteEl = document.getElementById("era-note");
      const slider = document.getElementById("era-slider");
      if (eraEl) eraEl.textContent = eraLabel();
      if (noteEl) noteEl.textContent = t("era." + era().id + ".note");
      if (slider && +slider.value !== state.era) slider.value = state.era;
      const playBtn = document.getElementById("era-play");
      if (playBtn) playBtn.textContent = state.timer ? "⏸" : "▶";
      const cntBtn = document.getElementById("map-count-btn");
      const shrBtn = document.getElementById("map-share-btn");
      if (cntBtn) {
        if (!isNow() && state.mode === "count") state.mode = "share";
        cntBtn.disabled = !isNow();
        cntBtn.title = isNow() ? "" : t("map.count.hint");
        cntBtn.classList.toggle("on", state.mode === "count");
        if (shrBtn) shrBtn.classList.toggle("on", state.mode === "share");
      }
      if (state.sel) panel.innerHTML = panelHTML(state.sel);
    }

    function renderChips() {
      const box = el("map-rel");
      box.innerHTML = "";
      cats().forEach((c) => {
        const b = document.createElement("button");
        b.className = "chip" + (state.rel === c.id ? " on" : "");
        b.textContent = c.label;
        b.onclick = () => { state.rel = c.id; paint(); };
        box.appendChild(b);
      });
    }

    function renderLegend() {
      const box = el("map-legend");
      const groups = cats().filter((c) => c.id !== "all");
      box.innerHTML =
        '<div class="lg-row"><span class="lg-lab">' + t("map.lg.no") + '</span><span class="lg-scale"></span><span class="lg-lab">' + t("map.lg.yes") + '</span></div>' +
        '<div class="lg-row">' + groups.map((c) =>
          '<span class="lg-i"><i style="background:' + (c.color || colorOf(c.id)) + '"></i>' + esc(c.label) + "</span>").join("") + "</div>";
    }

    function renderSummary() {
      const box = el("map-summary");
      if (!box) return;
      const unit = state.mode === "count" && isNow() ? " " + t("stat.unit.m") : "%";
      let list = COUNTRY_LIST.filter((c) => {
        if (c.code === "AQ") return false;
        if (state.region !== "all" && c.region !== state.region) return false;
        return true;
      }).map((c) => ({ code: c.code, n: cname(c.code), v: valueOf(c.code) }));

      if (state.rel === "all") {
        list.sort((a, b) => b.v - a.v);
        box.innerHTML = "<h3>" + t("map.top") + " · " + esc(eraLabel()) + "</h3>" +
          '<div class="sm-grid">' + list.slice(0, 5).map((x, i) =>
            '<div class="sm-row" data-c="' + x.code + '"><b>' + (i + 1) + ".</b>" + esc(x.n) +
            "<span>" + x.v + unit + "</span></div>").join("") + "</div>";
      } else {
        list = list.filter((x) => x.v > 0.5).sort((a, b) => b.v - a.v);
        box.innerHTML = "<h3>" + esc(catName(state.rel)) + " · " + esc(eraLabel()) + "</h3>" +
          '<div class="sm-grid">' + list.slice(0, 8).map((x, i) =>
            '<div class="sm-row" data-c="' + x.code + '"><b>' + (i + 1) + ".</b>" + esc(x.n) +
            "<span>" + x.v + unit + "</span></div>").join("") + "</div>";
      }
      box.querySelectorAll(".sm-row").forEach((r) => {
        r.onclick = () => { state.sel = r.dataset.c; paint(); panel.style.display = "block"; };
      });
    }

    function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

    /* ---------- регион ---------- */
    function renderRegion() {
      const s = el("map-region");
      if (!s) return;
      s.innerHTML = '<option value="all">' + t("map.region.all") + "</option>" +
        MAP_REGIONS.map((r) => '<option value="' + r.id + '">' + t("region." + r.id) + "</option>").join("");
      s.value = state.region;
      s.onchange = () => {
        state.region = s.value;
        shapes.forEach((p) => p.classList.toggle("dim", state.region !== "all" && byId[p.dataset.c] && byId[p.dataset.c].region !== state.region));
        MAP_MICROS.forEach((m) => {
          const g = root.querySelector('.micro[data-c="' + m.c + '"]');
          if (g) g.classList.toggle("dim", state.region !== "all" && byId[m.c] && byId[m.c].region !== state.region);
        });
        paint();
      };
    }

    /* ---------- поиск ---------- */
    function renderSearch() {
      const inp = el("map-search");
      if (!inp) return;
      inp.placeholder = t("map.search");
      inp.oninput = () => {
        state.q = inp.value.trim().toLowerCase();
        if (!state.q) return;
        const hit = COUNTRY_LIST.find((c) => cname(c.code).toLowerCase() === state.q || c.n.toLowerCase() === state.q) ||
          COUNTRY_LIST.find((c) => cname(c.code).toLowerCase().indexOf(state.q) === 0 || c.n.toLowerCase().indexOf(state.q) === 0) ||
          COUNTRY_LIST.find((c) => cname(c.code).toLowerCase().indexOf(state.q) > -1 || c.n.toLowerCase().indexOf(state.q) > -1);
        if (hit) {
          state.sel = hit.code;
          paint();
          panel.style.display = "block";
        }
      };
    }

    /* ---------- линза ---------- */
    function renderLens() {
      const box = el("map-lens");
      if (!box) return;
      box.innerHTML = "";
      [["groups", t("map.lens.groups")], ["branches", t("map.lens.branches")]].forEach(([id, label]) => {
        const b = document.createElement("button");
        b.dataset.lens = id;
        b.className = state.lens === id ? "on" : "";
        b.textContent = label;
        b.onclick = () => { state.lens = id; paint(); };
        box.appendChild(b);
      });
    }

    /* ---------- эпохи: слайдер + проигрывание ---------- */
    function renderEra() {
      const slider = el("era-slider");
      const playBtn = el("era-play");
      if (!slider || !playBtn) return;
      slider.min = 0;
      slider.max = MAP_ERAS.length - 1;
      slider.value = state.era;
      slider.oninput = () => {
        state.era = +slider.value;
        if (!isNow() && state.mode === "count") { state.mode = "share"; renderMode(); }
        paint();
      };
      playBtn.onclick = () => {
        if (state.timer) { clearInterval(state.timer); state.timer = null; paint(); return; }
        state.timer = setInterval(() => {
          const mapEl = document.getElementById("page-map");
          if (!mapEl || mapEl.classList.contains("hidden")) { clearInterval(state.timer); state.timer = null; return; }
          state.era = (state.era + 1) % MAP_ERAS.length;
          paint();
        }, 1600);
        paint();
      };
    }

    /* ---------- прочие контролы ---------- */
    function renderMode() {
      const box = el("map-mode");
      box.innerHTML = "";
      [["share", t("map.share")], ["count", t("map.count")]].forEach(([id, label]) => {
        const b = document.createElement("button");
        b.id = id === "count" ? "map-count-btn" : "map-share-btn";
        b.className = state.mode === id ? "on" : "";
        b.textContent = label;
        b.onclick = () => {
          if (id === "count" && !isNow()) return;
          state.mode = id;
          paint();
          renderMode();
        };
        box.appendChild(b);
      });
      const cnt = el("map-count-btn");
      if (cnt) cnt.disabled = !isNow();
    }
    function renderReset() {
      const b = el("map-reset");
      b.onclick = () => {
        state.rel = "all"; state.region = "all"; state.mode = "share";
        state.era = MAP_ERAS.length - 1; state.sel = null; state.q = "";
        const inp = el("map-search"); if (inp) inp.value = "";
        if (state.timer) { clearInterval(state.timer); state.timer = null; }
        panel.style.display = "none";
        renderRegion(); renderMode(); paint();
      };
    }

    /* ---------- события по странам ---------- */
    function onEnter(code) {
      state.sel = code;
      fillTip(code);
      paint();
    }
    function bindCode(node, code) {
      node.addEventListener("mouseenter", (ev) => {
        onEnter(code);
        tip.classList.remove("hidden");
        tip.style.left = (ev.clientX + 14) + "px";
        tip.style.top = (ev.clientY + 14) + "px";
      });
      node.addEventListener("mousemove", (ev) => {
        tip.style.left = (ev.clientX + 14) + "px";
        tip.style.top = (ev.clientY + 14) + "px";
      });
      node.addEventListener("mouseleave", () => { tip.classList.add("hidden"); });
      node.addEventListener("click", () => {
        state.sel = code;
        paint();
        panel.style.display = "block";
      });
    }
    shapes.forEach((p) => bindCode(p, p.dataset.c));
    MAP_MICROS.forEach((m) => {
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.setAttribute("class", "land micro");
      g.setAttribute("data-c", m.c);
      const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      circle.setAttribute("cx", m.x); circle.setAttribute("cy", m.y); circle.setAttribute("r", m.r || 3);
      g.appendChild(circle);
      svg.appendChild(g);
      bindCode(g, m.c);
    });
    panel.addEventListener("click", (e) => { if (e.target.id === "map-close") { panel.style.display = "none"; state.sel = null; paint(); } });

    renderLens();
    renderEra();
    renderRegion();
    renderMode();
    renderSearch();
    renderReset();
    paint();
    window.__mapRefresh = function () {
      renderLens(); renderEra(); renderRegion(); renderMode(); renderSearch(); renderReset(); paint();
    };
  };
})();
