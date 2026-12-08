/* Страница «Карта мира»: хороплет по религиозному составу, фильтры, панель страны. */
(() => {
  const BG = "#100e0c";
  const NODATA = "#1a1613";
  const state = { rel: "all", region: "all", mode: "share", q: "", sel: null, cycle: 0 };
  let inited = false;
  const shapeByName = {}; // код → английское имя
  let svg, tip, panel, legend, relChips, regionSel, modeBox, searchInp, summary;

  const relById = Object.fromEntries(MAP_RELIGIONS.map((r) => [r.id, r]));
  const regById = Object.fromEntries(MAP_REGIONS.map((r) => [r.id, r]));

  const hex2rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  function shade(hex, t) {
    const [r, g, b] = hex2rgb(hex);
    const [br, bg, bb] = hex2rgb(BG);
    const m = (a, z) => Math.round(z + (a - z) * t);
    return `rgb(${m(r, br)},${m(g, bg)},${m(b, bb)})`;
  }
  const fmtPop = (m) => (m >= 100 ? `${Math.round(m)} млн` : m >= 1 ? `${m.toFixed(1).replace(".0", "")} млн` : `${Math.round(m * 1000)} тыс.`);
  const fmtNum = (m) => (m >= 1 ? `${m.toFixed(m >= 100 ? 0 : 1).replace(".0", "")} млн` : `${Math.round(m * 1000)} тыс.`);

  function domOf(code) {
    const d = MAP_COUNTRIES[code];
    if (!d || !d.rel) return null;
    let best = null;
    for (const k of Object.keys(d.rel)) if (!best || d.rel[k] > d.rel[best]) best = k;
    return best;
  }
  function valueOf(code) {
    const d = MAP_COUNTRIES[code];
    if (!d || !d.rel) return null;
    if (state.rel !== "all") return d.rel[state.rel] || 0;
    if (state.mode === "count") {
      const k = domOf(code);
      return (d.pop * d.rel[k]) / 100;
    }
    return d.rel[domOf(code)];
  }
  function fillFor(code) {
    const d = MAP_COUNTRIES[code];
    const inRegion = state.region === "all" || (d && d.region === state.region);
    if (!inRegion) return NODATA;
    if (!d || !d.rel) return NODATA;
    let color, v;
    if (state.rel !== "all") {
      color = relById[state.rel].color;
      v = d.rel[state.rel] || 0;
      if (state.mode === "count") v = (d.pop * v) / 100;
    } else {
      const k = domOf(code);
      color = relById[k].color;
      v = state.mode === "count" ? (d.pop * d.rel[k]) / 100 : d.rel[k];
    }
    let t;
    if (state.mode === "count") t = Math.min(1, Math.log10(v + 1) / Math.log10(801));
    else t = Math.pow(v / 100, 0.75);
    if (v <= 0) t = 0.05;
    return shade(color, 0.14 + 0.82 * t);
  }
  function visible(c) {
    const d = MAP_COUNTRIES[c];
    if (state.region !== "all" && (!d || d.region !== state.region)) return false;
    return true;
  }

  function init() {
    inited = true;
    svg = document.getElementById("world-map");
    tip = document.getElementById("map-tip");
    panel = document.getElementById("map-panel");
    legend = document.getElementById("map-legend");
    relChips = document.getElementById("map-rel");
    regionSel = document.getElementById("map-region");
    modeBox = document.getElementById("map-mode");
    searchInp = document.getElementById("map-search");
    summary = document.getElementById("map-summary");

    /* чипы религий */
    relChips.innerHTML =
      `<button type="button" data-rel="all" class="chip on">Все</button>` +
      MAP_RELIGIONS.map((r) => `<button type="button" data-rel="${r.id}" class="chip"><span class="dot" style="background:${r.color}"></span>${r.label}</button>`).join("");
    relChips.querySelectorAll(".chip").forEach((b) =>
      b.addEventListener("click", () => {
        state.rel = b.dataset.rel;
        relChips.querySelectorAll(".chip").forEach((x) => x.classList.toggle("on", x === b));
        paint();
      })
    );

    /* регион */
    regionSel.innerHTML =
      `<option value="all">Весь мир</option>` +
      MAP_REGIONS.map((r) => `<option value="${r.id}">${r.label}</option>`).join("");
    regionSel.addEventListener("change", () => {
      state.region = regionSel.value;
      if (state.sel && !visible(state.sel)) state.sel = null;
      paint();
    });

    /* режим */
    modeBox.innerHTML = `<button type="button" data-mode="share" class="on">Доля, %</button><button type="button" data-mode="count">Верующие, млн</button>`;
    modeBox.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => {
        state.mode = b.dataset.mode;
        modeBox.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
        paint();
      })
    );

    /* поиск */
    searchInp.addEventListener("input", () => {
      state.q = searchInp.value.trim().toLowerCase();
      state.cycle = 0;
      const m = matches();
      if (m.length) select(m[0]);
      else paint();
    });
    searchInp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const m = matches();
        if (m.length) {
          state.cycle = (state.cycle + 1) % m.length;
          select(m[state.cycle]);
        }
        e.preventDefault();
      }
    });

    /* сама карта */
    const paths = WORLD_SHAPES.map((s) => {
      shapeByName[s.c] = s.n;
      return `<path class="land" data-c="${s.c}" d="${s.d}"><title>${s.n}</title></path>`;
    }).join("");
    const dots = MAP_MICROS.map(
      (m) => `<circle class="land micro" data-c="${m.c}" cx="${m.x}" cy="${m.y}" r="${m.r}"><title>${m.c}</title></circle>`
    ).join("");
    svg.setAttribute("viewBox", WORLD_VIEWBOX);
    svg.innerHTML = paths + dots;

    svg.addEventListener("click", (e) => {
      const el = e.target.closest("[data-c]");
      if (!el) return;
      const c = el.dataset.c;
      const d = MAP_COUNTRIES[c];
      if (state.region !== "all" && (!d || d.region !== state.region)) return;
      select(c);
    });
    svg.addEventListener("mousemove", (e) => {
      const el = e.target.closest("[data-c]");
      if (!el) { tip.classList.add("hidden"); return; }
      const c = el.dataset.c;
      const d = MAP_COUNTRIES[c];
      if (!d || (state.region !== "all" && d.region !== state.region)) { tip.classList.add("hidden"); return; }
      tip.innerHTML = tipHtml(c);
      const box = svg.getBoundingClientRect();
      let x = e.clientX - box.left + 14;
      let y = e.clientY - box.top + 14;
      if (x > box.width - 220) x = e.clientX - box.left - 220;
      tip.style.left = x + "px";
      tip.style.top = y + "px";
      tip.classList.remove("hidden");
    });
    svg.addEventListener("mouseleave", () => tip.classList.add("hidden"));
  }

  function matches() {
    if (!state.q) return [];
    return WORLD_SHAPES.concat(MAP_MICROS.map((m) => ({ c: m.c })))
      .map((s) => s.c)
      .filter((c, i, a) => a.indexOf(c) === i)
      .filter((c) => {
        const d = MAP_COUNTRIES[c];
        if (!d) return false;
        return d.ru.toLowerCase().includes(state.q) || (shapeByName[c] || "").toLowerCase().includes(state.q);
      });
  }
  function select(c) {
    state.sel = c;
    paint();
  }

  function tipHtml(c) {
    const d = MAP_COUNTRIES[c];
    if (!d) return `<b>${shapeByName[c] || c}</b><br>нет данных`;
    if (!d.rel) return `<b>${d.ru}</b><br>состав не внесён в сводку`;
    const k = state.rel !== "all" ? state.rel : domOf(c);
    const v = d.rel[k] || 0;
    return `<b>${d.ru}</b><br>${relById[k].label} — ${v}%<br><span class="tip-sub">${fmtPop(d.pop)} · нажмите для состава</span>`;
  }

  function paint() {
    svg.querySelectorAll("[data-c]").forEach((el) => {
      const c = el.dataset.c;
      el.setAttribute("fill", fillFor(c));
      el.classList.toggle("sel", state.sel === c);
      const d = MAP_COUNTRIES[c];
      el.classList.toggle("dim", state.region !== "all" && (!d || d.region !== state.region));
    });
    renderLegend();
    renderPanel();
    renderSummary();
  }

  function renderLegend() {
    const color = state.rel !== "all" ? relById[state.rel].color : "#d4a84b";
    const label = state.rel !== "all" ? relById[state.rel].label : "доминирующая группа";
    if (state.mode === "share") {
      const stops = [5, 20, 40, 60, 80, 95].map((v) => shade(color, 0.14 + 0.82 * Math.pow(v / 100, 0.75))).join(",");
      legend.innerHTML = `<span class="lg-title">${label}</span><span class="lg-grad" style="background:linear-gradient(90deg,${stops})"></span><span class="lg-ends"><i>0%</i><i>100%</i></span>`;
    } else {
      const stops = [1, 3, 10, 30, 100, 400].map((v) => shade(color, 0.14 + 0.82 * Math.min(1, Math.log10(v + 1) / Math.log10(801)))).join(",");
      legend.innerHTML = `<span class="lg-title">${label}, млн</span><span class="lg-grad" style="background:linear-gradient(90deg,${stops})"></span><span class="lg-ends"><i>1</i><i>10</i><i>100</i><i>800</i></span>`;
    }
  }

  function barsHtml(d) {
    return MAP_RELIGIONS.filter((r) => (d.rel[r.id] || 0) > 0)
      .sort((a, b) => d.rel[b.id] - d.rel[a.id])
      .map((r) => {
        const v = d.rel[r.id];
        const n = (d.pop * v) / 100;
        return `<div class="cbar"><div class="cb-top"><span><i class="dot" style="background:${r.color}"></i>${r.label}</span><b>${v}%</b></div><div class="track"><div class="fill" style="width:${v}%;background:${r.color}"></div></div><small>${fmtNum(n)} чел.</small></div>`;
      })
      .join("");
  }

  function renderPanel() {
    if (!state.sel) {
      panel.innerHTML = `<p class="ph">Нажмите страну на карте — здесь её состав, числа и заметка.</p>`;
      return;
    }
    const c = state.sel;
    const d = MAP_COUNTRIES[c];
    const en = shapeByName[c] || "";
    if (!d) {
      panel.innerHTML = `<h3>${en || c}</h3><p class="ph">Для этой территории нет данных в сводке.</p>`;
      return;
    }
    const head = `<div class="cp-head"><h3>${d.ru}</h3>${en && en !== d.ru ? `<small>${en}</small>` : ""}<div class="cp-tags"><span>${regById[d.region] ? regById[d.region].label : ""}</span><span>${d.pop ? fmtPop(d.pop) : "нет данных о численности"}</span></div></div>`;
    if (!d.rel) {
      panel.innerHTML = head + `<p class="ph">Религиозный состав не внесён в сводку.</p>`;
      return;
    }
    const k = state.rel !== "all" ? state.rel : domOf(c);
    const dom = `<p class="cp-dom"><i class="dot" style="background:${relById[k].color}"></i><b>${relById[k].label}</b> — ${d.rel[k] || 0}%</p>`;
    const note = d.note ? `<p class="cp-note">${d.note}</p>` : "";
    const src = `<p class="cp-src">Оценка: Pew Research / WRD, округлено. Сумма ≈ 100%.</p>`;
    panel.innerHTML = head + dom + `<div class="cp-bars">${barsHtml(d)}</div>` + note + src;
  }

  function renderSummary() {
    if (state.sel) { summary.innerHTML = ""; return; }
    const pool = Object.keys(MAP_COUNTRIES).filter((c) => visible(c) && MAP_COUNTRIES[c].rel);
    let byShare = [], byCount = [];
    if (state.rel !== "all") {
      byShare = pool.filter((c) => MAP_COUNTRIES[c].rel[state.rel] > 0 && MAP_COUNTRIES[c].pop >= 1)
        .sort((a, b) => MAP_COUNTRIES[b].rel[state.rel] - MAP_COUNTRIES[a].rel[state.rel]).slice(0, 6);
      byCount = pool.map((c) => ({ c, v: (MAP_COUNTRIES[c].pop * MAP_COUNTRIES[c].rel[state.rel]) / 100 }))
        .filter((x) => x.v >= 0.5).sort((a, b) => b.v - a.v).slice(0, 6);
    } else {
      byCount = pool.map((c) => ({ c, v: MAP_COUNTRIES[c].pop })).sort((a, b) => b.v - a.v).slice(0, 6);
    }
    const col = state.rel !== "all" ? relById[state.rel].color : "#d4a84b";
    let html = "";
    if (state.rel !== "all") {
      html += `<div class="sum-col"><h4>Выше всего доля — ${relById[state.rel].label.toLowerCase()}</h4>` +
        byShare.map((c) => { const d = MAP_COUNTRIES[c]; return `<button type="button" class="sum-row" data-c="${c}"><span>${d.ru}</span><b style="color:${col}">${d.rel[state.rel]}%</b></button>`; }).join("") + `</div>`;
    }
    html += `<div class="sum-col"><h4>${state.rel !== "all" ? "Больше всего верующих" : "Крупнейшие страны сводки"}</h4>` +
      byCount.map((x) => {
        const d = MAP_COUNTRIES[x.c];
        const val = state.rel !== "all" ? fmtNum(x.v) + " чел." : fmtPop(d.pop);
        const sub = state.rel === "all" ? ` — ${relById[domOf(x.c)].label.toLowerCase()}` : "";
        return `<button type="button" class="sum-row" data-c="${x.c}"><span>${d.ru}${sub}</span><b style="color:${col}">${val}</b></button>`;
      }).join("") + `</div>`;
    summary.innerHTML = html;
    summary.querySelectorAll(".sum-row").forEach((b) => b.addEventListener("click", () => select(b.dataset.c)));
  }

  window.renderMapPage = function () {
    if (!inited) init();
    paint();
  };
})();
