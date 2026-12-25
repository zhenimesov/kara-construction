'use strict';
/* Разделы главной: по ссылке #... показываем нужный раздел, остальные скрыты в CSS */
const root = document.documentElement;
function openView(v) {
  root.dataset.open = v;
  document.querySelectorAll('.roof nav a, .menu a').forEach(a => { const h = a.getAttribute('href'); if (h[0] === '#' && h !== '#contacts' && VIEW[h.slice(1)] === v && document.querySelector(`[data-view=${v}][id]`).id === h.slice(1)) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
}
function jump(id) { // первый блок раздела открываем с самого верха страницы
  const e = $(id), first = e?.dataset.view && document.querySelector(`[data-view=${e.dataset.view}][id]`) === e;
  if (!e || first) scrollTo({ top: 0, behavior: 'instant' }); else e.scrollIntoView({ behavior: 'instant' });
}
function go(id) { if (location.hash !== '#' + id) history.pushState(null, '', '#' + id); openView(VIEW[id]); jump(id); }
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'), id = a?.getAttribute('href').slice(1);
  if (!a || !VIEW[id] || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault(); go(id);
});
addEventListener('popstate', () => { // кнопка «Назад»
  const id = location.hash.slice(1).split('=')[0], v = id ? VIEW[id] : 'home';
  if (v && v !== root.dataset.open) { openView(v); jump(id || 'top'); }
});
openView(kept?.view ?? root.dataset.open);
if (!kept && $(location.hash.slice(1))?.dataset.view) addEventListener('load', () => jump(location.hash.slice(1)));
