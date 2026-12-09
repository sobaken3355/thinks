/* Языки сайта: RU (база) → EN → PL. Словари заполняются ниже.
   t(key) ищет в текущем языке, потом в RU, иначе отдаёт сам ключ. */
const I18N = { ru: {}, en: {}, pl: {} };
let LANG = (function () { try { return localStorage.getItem("dv-lang") || "ru"; } catch (e) { return "ru"; } })();
function t(key) {
  const d = I18N[LANG] || {};
  if (d[key] != null) return d[key];
  if (I18N.ru[key] != null) return I18N.ru[key];
  return key;
}
/* Локализация поля контента: obj[LANG] — {n,d} или строка, иначе база */
function loc(obj, field) {
  if (obj == null) return "";
  const L = obj[LANG];
  if (L && L[field] != null) return L[field];
  const E = obj.en;
  if (LANG !== "ru" && E && E[field] != null) return E[field];
  return obj[field];
}
function setLang(l) {
  if (!I18N[l]) l = "ru";
  LANG = l;
  try { localStorage.setItem("dv-lang", l); } catch (e) {}
  document.documentElement.lang = l;
  applyStatic();
  document.querySelectorAll("[data-lang-btn]").forEach((b) => b.classList.toggle("on", b.dataset.langBtn === l));
  if (typeof go === "function") go(location.hash || "#/");
  else location.reload();
}
function applyStatic() {
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
  document.querySelectorAll("[data-i18n-title]").forEach((el) => { el.title = t(el.dataset.i18nTitle); });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
}
