'use strict';
const COVERS = tr({
  laminate: { name: 'Ламинат', tones: WOOD, lays: ['deck', 'herring', 'chevron'], why: 'Для спальни, гостиной и детской. Рисунок дерева, укладка на замках.' },
  vinyl: { name: 'Кварцвинил', tones: WOOD, lays: ['deck', 'herring', 'chevron'], why: 'Для кухни, прихожей и ванной: не боится воды.' },
  lino: { name: 'Линолеум', tones: WOOD, lays: ['sheet'], why: 'Стелется цельным полотном, в небольшой комнате можно без швов.' },
  carpet: { name: 'Ковровая плитка', tones: [['Синий', '#35567a'], ['Графит', '#4b5157'], ['Песочный', '#b7a182'], ['Терракота', '#a8583c']], lays: ['tile', 'mix'], why: 'Глушит шаги, а испачканную плитку меняют отдельно.' },
});
const LAYS = tr({ deck: 'Палуба', herring: 'Ёлка', chevron: 'Французская ёлка', sheet: 'Под дерево', tile: 'Один цвет', mix: 'Микс' });
const BRANDS = tr([
  ['Pergo', 'Премиальный, износостойкий, с защитой от влаги', [['Malmö Pro', 'Классический вид, защита от влаги'], ['Göteborg Pro', 'Натуральная текстура, защита от царапин'], ['Uppsala Pro', 'Усиленный, подходит и для магазина']]],
  ['Classen', 'Немецкий, с удобными замками', [['Legend', 'Прочный, классические оттенки'], ['Trend', 'Популярные рисунки по доступной цене'], ['Diamond', 'Глянцевый, устойчив к пятнам']]],
  ['Kastamonu', 'Турецкий, очень прочный', [['Malva', 'Матовый, классический'], ['Black', 'Глубокие тёмные оттенки'], ['Color Block', 'Яркие цвета']]],
  ['Swiss Krono', 'Европейский, из экологичных материалов', [['Synchropolis', 'Выглядит как натуральное дерево'], ['Dovod', 'Не скользит'], ['Magister', 'Высокий класс износостойкости']]],
  ['Joss Beaumont', 'Премиальный, для стильных комнат', [['Opus', 'Легко мыть, устойчив к ударам'], ['Liberte', 'Натуральный рисунок, не боится влаги'], ['Gusto', 'Стильный, повышенной прочности']]],
  ['Wood Style', 'Прочный и простой в уходе', [['Crossbow', 'Классический стиль, защита от влаги'], ['Arrow', 'Легко уложить, устойчив к царапинам']]],
  ['Egger', 'Влагостойкий, для кухни, прихожей и офиса', [['Ever Sense', '34 класс, рисунок натурального дерева']]],
]);
const VINYLS = tr([
  ['Berry Alloc', 'На замках, для квартиры и офиса', [['Spirit 30', 'Защитный слой 0,3 мм'], ['PureLoc 40', 'Рисунок дерева, укладка на замках']]],
  ['Aberhof', 'Тихий и тёплый под ногами', [['Carmelita', 'Рисунок дерева, не боится воды и царапин']]],
  ['Смарт-винил', 'Цена за м²', [['Смарт-винил 6 мм', 'Планка 5 мм и своя подложка 1 мм', 13000], ['Смарт-винил 5 мм', 'Толщина 5 мм', 11000]]],
  ['Aqua Wood', 'Жёсткий SPC толщиной 5–6 мм', [['Aqua Wood', 'Со своей подложкой, подходит для ванной']]],
]);
const state = { cover: 'laminate', tone: 1, lay: 'herring' };

function render() {
  const k = COVERS[state.cover];
  buttons($('cover'), Object.entries(COVERS).map(([id, v]) => [id, v.name]), state.cover, id => { Object.assign(state, { cover: id, tone: 0, lay: COVERS[id].lays[0] }); render(); });
  buttons($('tone'), k.tones.map((t, i) => [i, t[0], t[1]]), state.tone, v => { state.tone = v; render(); });
  $('layBox').hidden = k.lays.length < 2;
  buttons($('lay'), k.lays.map(id => [id, LAYS[id]]), state.lay, v => { state.lay = v; render(); });
  $('whyText').textContent = k.why;
  showRoom({ object: 'home', lay: state.lay, color: k.tones[state.tone][1] });
  calculate();
}
function calculate() {
  const l = num($('len').value), w = num($('wid').value), p = good(num($('pack').value), 100) ? num($('pack').value) : 0, k = COVERS[state.cover];
  const okL = good(l, 1000), okW = good(w, 1000);
  $('len').setAttribute('aria-invalid', !okL); $('wid').setAttribute('aria-invalid', !okW);
  const spare = spareOf(state.lay), total = Math.ceil(l * w * (100 + spare) / 10 - 1e-9) / 10;
  const look = `${k.name}, ${low(k.tones[state.tone][0])}${k.lays.length > 1 ? ', ' + low(LAYS[state.lay]) : ''}`;
  const lines = okL && okW ? [[t('Комната'), t('{0} м²', fmt(l * w))], [t('Запас на подрезку'), `${spare}%`], ...(p > 0 && state.cover !== 'lino' ? [[t('Пачек'), up(total / p)]] : []), ...plinthLines(state.cover, up(2 * (l + w))).map(([n, v]) => [t(n), v])] : [];
  $('total').textContent = lines.length ? t('{0} м²', fmt(total)) : t('– м²');
  $('lines').innerHTML = lines.map(([n, v]) => `<div><dt>${n}</dt><dd>${v}</dd></div>`).join('');
  $('detail').textContent = !lines.length ? t('Проверьте размеры: числа от 0,1 до 1000, например 4,5.') : look + '.' + (state.cover === 'lino' ? ' ' + t('Точный метраж зависит от ширины рулона.') : '');
  if (!lines.length) return null;
  return inRussian(() => {
    const floor = `${toRu(k.name)}, ${low(toRu(k.tones[state.tone][0]))}${k.lays.length > 1 ? ', ' + low(toRu(LAYS[state.lay])) : ''}`, name = $('name').value.trim();
    return letter('Здравствуйте! Пишу с сайта MisterPol, нужен пол для дома.',
      ['Покрытие', floor, `Посмотреть этот пол: ${withLook(location.href.split(/[?#]/)[0] + '?lang=ru')}#pol=${floorCode()}`],
      ['Расчёт с сайта', `Комната: ${fmt(l, 2)} × ${fmt(w, 2)} м`, `Нужно с запасом ${spare}%: ${fmt(total)} м²`, p > 0 && state.cover !== 'lino' && `Пачек: ${up(total / p)}`, ...plinthLines(state.cover, up(2 * (l + w))).map(([n, v]) => `${n}: ${v}`)],
      ['Что нужно', toRu($('need').value), 'Подскажите, пожалуйста: цену за м², наличие и срок доставки.'],
      ['Контакты', `Имя: ${name}`, `Город и адрес: ${$('city').value.trim()}`, 'Когда удобно позвонить: ']);
  });
}
$('form').addEventListener('input', calculate);
$('form').addEventListener('submit', e => {
  e.preventDefault();
  const text = calculate();
  if (!text) { document.querySelector('#form [aria-invalid=true]').focus(); return; }
  window.open(wa(text), '_blank', 'noopener');
});
const shelf = (list, kind) => list.map(([b, about, list]) => `<div><h3>${b}</h3><p>${about}</p><ul>${list.map(([n, note, price]) => `<li><a href="${wa(inRussian(() => letter('Здравствуйте! Пишу с сайта MisterPol, интересует ' + kind + '.', ['Коллекция', `${b} ${n}`], ['Подскажите, пожалуйста', 'Цену за м² и что есть в наличии', 'Какие есть цвета', 'Сколько стоит доставка и укладка'], ['О комнате', 'Площадь, м²: ', 'Город и адрес: '], ['Контакты', 'Имя: '])))}" target="_blank" rel="noopener"><b>${n}</b><i>${price ? t('{0} ₸/м²', fmt(price)) : t('Узнать цену')}</i><span>${note}</span></a></li>`).join('')}</ul></div>`).join('');
$('brands').innerHTML = shelf(BRANDS, 'ламинат'); $('vinyls').innerHTML = shelf(VINYLS, 'кварцвинил');
$('year').textContent = new Date().getFullYear();
{ // открыли ссылку на готовый пол
  const [c, t, l] = sharedFloor();
  if (Object.hasOwn(COVERS, c) && /^\d+$/.test(t) && COVERS[c].tones[t] && COVERS[c].lays.includes(l)) { Object.assign(state, { cover: c, tone: +t, lay: l }); $('primerka').scrollIntoView(); }
}
const floorCode = () => [state.cover, state.tone, state.lay].join('.');
$('share').onclick = e => shareFloor(floorCode(), e.currentTarget);
if (kept) { Object.assign(state, kept.state); keptFields(); }
render();
