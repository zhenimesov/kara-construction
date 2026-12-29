'use strict';
/* Комплексное снабжение: список покрытий на объект, рулоны, вес и клей */
const SERVICES = ['Подбор по проекту', 'Образцы', 'Документы на партию', 'Доставка на объект', 'Укладка'];
const snab = kept?.snab ?? { rows: [{ c: 'hetero', a: '1200' }, { c: 'homo', a: '450' }, { c: 'sport', a: '540' }], on: ['Подбор по проекту', 'Доставка на объект', 'Укладка'] };

const supply = () => { const rows = snab.rows.map(r => ({ c: r.c, a: num(r.a) })); return rows.every(r => good(r.a, 1e6)) ? supplyOf(rows) : null; };
function count() {
  document.querySelectorAll('#rows input').forEach(i => i.setAttribute('aria-invalid', !good(num(i.value), 1e6)));
  const e = supply();
  $('caption').textContent = e ? t('Покрытия на объект') : t('Проверьте площадь');
  $('total').textContent = e ? t('{0} м²', fmt(e.total)) : t('– м²');
  $('need').innerHTML = e ? e.lines.map(([n, v, more]) => `<div><dt>${n}</dt><dd>${v}${more ? `<small>${more}</small>` : ''}</dd></div>`).join('') : '';
  $('detail').textContent = e ? (e.vinyl ? t('Клей нужен для LVT, замковый SPC кладут без него.') + ' ' : '') + t('Запас на подрезку {0}%.', 5) + ' ' + t('Шнур, плинтус, грунтовку и профили посчитаем по размерам помещений.') : t('Впишите площадь каждого покрытия, например 450.');
  return e && inRussian(() => {
    const r = supply();
    return letter('Здравствуйте! Пишу с сайта KA&RA, нужно снабжение объекта полами.',
      ['Объект', `Объект: ${$('sObject').value.trim()}`, `Город: ${toRu($('sCity').value.trim())}`, `Этап: ${toRu($('sStage').value)}`, `Площадь: ${fmt(r.area)} м²`],
      ['Список с сайта', ...r.lines.map(([n, v, more]) => `${n}: ${v}${more ? ', ' + more : ''}`), `Всего покрытия с запасом 5%: ${fmt(r.total)} м²`],
      ['Посчитайте ещё', 'Сварочный шнур, плинтус, грунтовку и профили'],
      ['Что нужно от вас', ...snab.on, `Когда: ${low(toRu($('sWhen').value))}`, 'Пришлите, пожалуйста: цену, наличие и срок доставки.'],
      ['Комментарий', $('sNote').value.trim()],
      ['Контакты', `Имя или компания: ${$('sName').value.trim()}`, 'Когда удобно позвонить: '],
      ['', 'Проект или ведомость полов приложу следующим сообщением.']);
  });
}
function drawRows(focus) {
  $('rows').replaceChildren(...snab.rows.map((r, i) => {
    const row = document.createElement('div'); row.className = 'snab-row';
    const s = document.createElement('select'), a = document.createElement('input'), x = document.createElement('button');
    s.append(...Object.entries(COVER_NAMES).map(([c, n]) => new Option(t(n), c))); s.value = r.c; s.onchange = () => { r.c = s.value; count(); };
    a.value = r.a; a.inputMode = 'decimal'; a.autocomplete = 'off'; a.oninput = () => { r.a = a.value; };
    s.setAttribute('aria-label', t('{0}, строка {1}', t('Покрытие'), i + 1)); a.setAttribute('aria-label', t('{0}, строка {1}', t('Площадь, м²'), i + 1));
    x.type = 'button'; x.textContent = '×'; x.disabled = snab.rows.length < 2; x.setAttribute('aria-label', t('Удалить покрытие, строка {0}', i + 1));
    x.onclick = () => { snab.rows.splice(i, 1); drawRows(); $('add').focus(); };
    row.append(s, a, x); return row;
  }));
  if (focus) $('rows').lastChild.querySelector('select').focus();
  count();
}
function drawServices() {
  $('services').replaceChildren(...SERVICES.map(n => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = t(n); b.setAttribute('aria-pressed', snab.on.includes(n));
    b.onclick = () => { snab.on = SERVICES.filter(x => (x === n) !== snab.on.includes(x)); b.setAttribute('aria-pressed', snab.on.includes(n)); count(); };
    return b;
  }));
}
$('add').onclick = () => { snab.rows.push({ c: Object.keys(COVER_NAMES).find(c => !snab.rows.some(r => r.c === c)) ?? 'hetero', a: '100' }); drawRows(true); };
$('form').addEventListener('input', count);
$('form').addEventListener('submit', e => {
  e.preventDefault(); const text = count();
  if (!text) { document.querySelector('#rows [aria-invalid=true]').focus(); return; }
  window.open(wa(text), '_blank', 'noopener');
});
$('year').textContent = new Date().getFullYear();
if (kept) keptFields();
drawServices(); drawRows();
