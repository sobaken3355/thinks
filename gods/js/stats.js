/* Страница «Статистика»: обзор всех сводов + drill-down.
   Карточки-итоги, интерактивные полосы, детализация по клику. */
(function () {
  window.renderStatsPage = function () {
    const root = document.getElementById("page-stat");
    if (!root) return;
    root.dataset.init = "1";
    const el = (id) => document.getElementById(id);
    const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

    /* ---------- данные ---------- */
    const kinds = {};
    RELIGIONS.forEach((r) => { kinds[r.kind || "religion"] = (kinds[r.kind || "religion"] || 0) + 1; });
    const eraBucket = (m) => {
      if (m.alive) return "alive";
      const e = String(m.era || "");
      return /до н\.э|бронз|Урарту|Геродот|V в\.|VIII/.test(e) ? "ancient" : "historical";
    };
    const ERA_BUCKETS = [
      { id: "ancient", name: "Древность" },
      { id: "historical", name: "Исторические" },
      { id: "alive", name: "Живые / память 2026" },
    ];
    const mythsByBand = ERA_BUCKETS.map((b) => ({ id: b.id, name: b.name, n: MYTHOLOGIES.filter((m) => eraBucket(m) === b.id).length }));
    const mythsByFamily = MYTH_FAMILIES.map((f) => ({ id: f.id, name: f.name, n: MYTHOLOGIES.filter((m) => (m.family || []).indexOf(f.id) > -1).length }));
    const holByGroup = HOL_RELIGIONS.map((g) => ({ id: g.id, name: g.label, n: HOLIDAYS.filter((h) => h.rel === g.id).length }));
    const glossGroups = {};
    GLOSS_GROUPS.forEach((gr) => gr.terms.forEach((x) => { glossGroups[gr.id] = (glossGroups[gr.id] || 0) + 1; }));
    const relType = {};
    RELIGIONS.forEach((r) => { relType[r.id] = r.type; });
    const godType = (g) => relType[g.religion] || "";
    const godsByType = TYPES.map((ty) => ({ id: ty.id, name: ty.name, n: GODS.filter((g) => godType(g) === ty.id).length }));
    const kindLabel = { religion: t("stat.kind.religion"), root: t("stat.kind.root"), reconstructed: t("stat.kind.reconstructed"), school: t("stat.kind.school"), cult: t("stat.kind.cult") };

    /* ---------- карточки-итоги ---------- */
    const cards = [
      ["stat.c.relig", RELIGIONS.length, "религий и толков в сводах"],
      ["stat.c.types", TYPES.length, "полос ветвей и направлений"],
      ["stat.c.gods", GODS.length, "богов в каталоге"],
      ["stat.c.pan", PANTHEONS.length, "пантеонов"],
      ["stat.c.myths", MYTHOLOGIES.length, "мифологий и традиций"],
      ["stat.c.hol", HOLIDAYS.length, "праздников в календаре"],
      ["stat.c.gloss", GLOSS_GROUPS.reduce((n, g) => n + g.terms.length, 0), "терминов в глоссарии"],
      ["stat.c.map", Object.keys(MAP_COUNTRIES).length, "стран и территорий на карте"],
      ["stat.c.micro", Object.keys(MAP_MICROS).length, "микрогосударств-точек"],
      ["stat.c.year", 2026, "текущая эпоха на карте"],
    ];

    /* ---------- drill-down разделы ---------- */
    const views = [
      {
        id: "gods", label: t("stat.v.gods"),
        rows: () => godsByType,
        items: (id) => GODS.filter((g) => godType(g) === id).map((g) => g.name),
      },
      {
        id: "myths-band", label: t("stat.v.mythEra"),
        rows: () => mythsByBand,
        items: (id) => MYTHOLOGIES.filter((m) => eraBucket(m) === id).map((m) => m.name),
      },
      {
        id: "myths-fam", label: t("stat.v.mythFamily"),
        rows: () => mythsByFamily,
        items: (id) => MYTHOLOGIES.filter((m) => (m.family || []).indexOf(id) > -1).map((m) => m.name),
      },
      {
        id: "faiths", label: t("stat.v.faiths"),
        rows: () => Object.keys(kinds).map((k) => ({ id: k, name: kindLabel[k] || k, n: kinds[k] })),
        items: (id) => RELIGIONS.filter((r) => (r.kind || "religion") === id).map((r) => r.name + (r.followers ? " — " + r.followers : "")),
      },
      {
        id: "hol", label: t("stat.hol"),
        rows: () => holByGroup,
        items: (id) => HOLIDAYS.filter((h) => h.rel === id).map((h) => h.name),
      },
      {
        id: "gloss", label: t("stat.v.gloss"),
        rows: () => Object.keys(glossGroups).map((k) => ({ id: k, name: (GLOSS_GROUPS.find((g) => g.id === k) || {}).title || k, n: glossGroups[k] })),
        items: (id) => (GLOSS_GROUPS.find((g) => g.id === id) || { terms: [] }).terms.map((x) => x.t),
      },
      {
        id: "religion-types", label: t("stat.v.lane"),
        rows: () => TYPES.map((ty) => ({ id: ty.id, name: ty.name, n: RELIGIONS.filter((r) => r.type === ty.id).length })),
        items: (id) => RELIGIONS.filter((r) => r.type === id).map((r) => r.name + (r.followers ? " — " + r.followers : "")),
      },
    ];
    let activeView = "gods";
    let activeRow = null;

    function bars(rows, total) {
      const max = Math.max.apply(null, rows.map((r) => r.n).concat([1]));
      return rows.map((r) =>
        '<div class="st-bar' + (activeRow === r.id ? " on" : "") + '" data-row="' + esc(r.id) + '">' +
        '<span class="st-name">' + esc(r.name) + "</span>" +
        '<span class="st-track"><i style="width:' + Math.round((r.n / max) * 100) + '%"></i></span>' +
        "<b>" + r.n + "</b></div>").join("");
    }

    function renderDetail() {
      const box = el("stat-detail");
      const v = views.find((x) => x.id === activeView);
      if (!v) return;
      if (!activeRow) {
        box.innerHTML = "<h3>" + esc(v.label) + '</h3><p class="muted">Выберите строку — покажем список.</p>';
        return;
      }
      const rows = v.rows();
      const r = rows.find((x) => x.id === activeRow);
      const items = v.items(activeRow);
      box.innerHTML = "<h3>" + esc(v.label) + " → " + esc(r ? r.name : activeRow) + " · " + items.length + "</h3>" +
        '<div class="st-list">' + items.map((s) => "<span>" + esc(s) + "</span>").join("") + "</div>";
    }

    function renderView() {
      const sel = el("stat-view");
      sel.innerHTML = views.map((v) => '<option value="' + v.id + '">' + v.label + "</option>").join("");
      sel.value = activeView;
      sel.onchange = () => { activeView = sel.value; activeRow = null; renderBars(); renderDetail(); };
      renderBars();
      renderDetail();
    }
    function renderBars() {
      const v = views.find((x) => x.id === activeView);
      const box = el("stat-bars");
      box.innerHTML = bars(v.rows());
      box.querySelectorAll(".st-bar").forEach((b) => {
        b.onclick = () => { activeRow = activeRow === b.dataset.row ? null : b.dataset.row; renderBars(); renderDetail(); };
      });
    }

    /* ---------- секции ---------- */
    el("stat-cards").innerHTML = cards.map((c) =>
      '<div class="st-card"><b>' + esc(String(c[1])) + "</b><span>" + t(c[0]) + "</span><em>" + t(c[0] + ".sub") + "</em></div>").join("");

    el("stat-lanes").innerHTML = bars(godsByType);

    el("stat-faiths").innerHTML = Object.keys(kinds).map((k) =>
      '<div class="st-frow"><b>' + esc(kindLabel[k] || k) + "</b><span>" + kinds[k] + " " + t("stat.pc") + "</span></div>").join("") +
      '<div class="st-frow"><b>' + t("stat.total") + "</b><span>" + RELIGIONS.length + "</span></div>";

    el("stat-myth").innerHTML =
      '<div class="st-sub">' + t("stat.byPeriod") + "</div>" + bars(mythsByBand) +
      '<div class="st-sub">' + t("stat.byFamily") + "</div>" + bars(mythsByFamily);

    el("stat-hol").innerHTML = bars(holByGroup.map((r) => ({ id: r.id, name: t("hol.rel." + r.id), n: r.n })));

    /* карта: топ стран по населению + религия */
    const topPop = Object.keys(MAP_COUNTRIES).map((code) => ({ code: code, n: MAP_COUNTRIES[code].ru, pop: MAP_COUNTRIES[code].pop, rel: MAP_COUNTRIES[code].rel })).filter((c) => c.code !== "AQ").sort((a, b) => b.pop - a.pop).slice(0, 8);
    el("stat-map").innerHTML = topPop.map((c) => {
      const rel = MAP_RELIGIONS.find((r) => r.id === (c.rel && Object.keys(c.rel).sort((a, b) => c.rel[b] - c.rel[a])[0]));
      return '<div class="st-frow"><b>' + esc(c.n) + "</b><span>" + Math.round(c.pop) + " " + t("stat.unit.m") + " · " + esc(rel ? t("rel." + rel.id) : "—") + "</span></div>";
    }).join("");

    renderView();
  };
})();
