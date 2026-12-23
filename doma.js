'use strict';
const COVERS = {
  laminate: { name: 'Ламинат', tones: WOOD, lays: ['deck', 'herring', 'chevron'], why: 'Для спальни, гостиной и детской. Рисунок дерева, укладка на замках.' },
  vinyl: { name: 'Кварцвинил', tones: WOOD, lays: ['deck', 'herring', 'chevron'], why: 'Для кухни, прихожей и ванной: не боится воды.' },
  lino: { name: 'Линолеум', tones: WOOD, lays: ['sheet'], why: 'Стелется цельным полотном, в небольшой комнате можно без швов.' },
  carpet: { name: 'Ковровая плитка', tones: [['Синий', '#35567a'], ['Графит', '#4b5157'], ['Песочный', '#b7a182'], ['Терракота', '#a8583c']], lays: ['tile', 'mix'], why: 'Глушит шаги, а испачканную плитку меняют отдельно.' },
};
const LAYS = { deck: 'Палуба', herring: 'Ёлка', chevron: 'Французская ёлка', sheet: 'Под дерево', tile: 'Один цвет', mix: 'Микс' };
const BRANDS = [
  ['Pergo', 'Премиальный, износостойкий, с защитой от влаги', [['Malmö Pro', 'Классический вид, защита от влаги'], ['Göteborg Pro', 'Натуральная текстура, защита от царапин'], ['Uppsala Pro', 'Усиленный, подходит и для магазина']]],
  ['Classen', 'Немецкий, с удобными замками', [['Legend', 'Прочный, классические оттенки'], ['Trend', 'Популярные рисунки по доступной цене'], ['Diamond', 'Глянцевый, устойчив к пятнам']]],
  ['Kastamonu', 'Турецкий, очень прочный', [['Malva', 'Матовый, классический'], ['Black', 'Глубокие тёмные оттенки'], ['Color Block', 'Яркие цвета']]],
  ['Swiss Krono', 'Европейский, из экологичных материалов', [['Synchropolis', 'Выглядит как натуральное дерево'], ['Dovod', 'Не скользит'], ['Magister', 'Высокий класс износостойкости']]],
  ['Joss Beaumont', 'Премиальный, для стильных комнат', [['Opus', 'Легко мыть, устойчив к ударам'], ['Liberte', 'Натуральный рисунок, не боится влаги'], ['Gusto', 'Стильный, повышенной прочности']]],
  ['Wood Style', 'Прочный и простой в уходе', [['Crossbow', 'Классический стиль, защита от влаги'], ['Arrow', 'Легко уложить, устойчив к царапинам']]],
];
const state = { cover: 'laminate', tone: 1, lay: 'herring' };
const wa = text => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;

function render() {
  const k = COVERS[state.cover];
  buttons($('cover'), Object.entries(COVERS).map(([id, v]) => [id, v.name]), state.cover, id => { Object.assign(state, { cover: id, tone: 0, lay: COVERS[id].lays[0] }); render(); });
  buttons($('tone'), k.tones.map((t, i) => [i, t[0], t[1]]), state.tone, v => { state.tone = v; render(); });
  $('layBox').hidden = k.lays.length < 2;
  buttons($('lay'), k.lays.map(id => [id, LAYS[id]]), state.lay, v => { state.lay = v; render(); });
  $('whyText').textContent = k.why;
  paint($('floor'), state.lay, k.tones[state.tone][1], 38);
  calculate();
}
function calculate() {
  const l = num($('len').value), w = num($('wid').value), p = num($('pack').value), k = COVERS[state.cover];
  const okL = good(l, 200), okW = good(w, 200);
  $('len').setAttribute('aria-invalid', !okL); $('wid').setAttribute('aria-invalid', !okW);
  const spare = ['herring', 'chevron'].includes(state.lay) ? 10 : 5, total = Math.ceil(l * w * (100 + spare) / 10 - 1e-9) / 10;
  const look = `${k.name}, ${low(k.tones[state.tone][0])}${k.lays.length > 1 ? ', ' + low(LAYS[state.lay]) : ''}`;
  const lines = okL && okW ? [['Комната', `${fmt(l * w)} м²`], ['Запас на подрезку', `${spare}%`], ...(p > 0 && state.cover !== 'lino' ? [['Пачек', up(total / p)]] : []), ['Плинтус', `до ${fmt(up(2 * (l + w)))} м`]] : [];
  $('total').textContent = lines.length ? `${fmt(total)} м²` : '– м²';
  $('lines').innerHTML = lines.map(([n, v]) => `<div><dt>${n}</dt><dd>${v}</dd></div>`).join('');
  $('detail').textContent = !lines.length ? 'Впишите числа больше нуля, например 4,5.' : look + '.' + (state.cover === 'lino' ? ' Точный метраж зависит от ширины рулона.' : '');
  return lines.length ? ['Здравствуйте! Нужен пол для дома.', look, `Размер: ${fmt(l, 2)} × ${fmt(w, 2)} м`, `Нужно с запасом: ${fmt(total)} м²`, ...lines.slice(2).map(x => x.join(': ')), $('name').value.trim() && `Имя: ${$('name').value.trim()}`].filter(Boolean).join('\n') : null;
}
$('form').addEventListener('input', calculate);
$('form').addEventListener('submit', e => {
  e.preventDefault();
  const text = calculate();
  if (!text) { document.querySelector('#form [aria-invalid=true]').focus(); return; }
  window.open(wa(text), '_blank', 'noopener');
});
$('brands').innerHTML = BRANDS.map(([b, about, list]) => `<div><h3>${b}</h3><p>${about}</p><ul>${list.map(([n, t]) => `<li><a href="${wa(`Здравствуйте! Подскажите цену и наличие: ламинат ${b} ${n}.`)}" target="_blank" rel="noopener"><b>${n}</b><i>Узнать цену</i><span>${t}</span></a></li>`).join('')}</ul></div>`).join('');
document.querySelectorAll('.menu a').forEach(a => a.addEventListener('click', () => a.closest('details').open = false));
$('year').textContent = new Date().getFullYear();
render();
