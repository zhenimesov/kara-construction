'use strict';
/* Технический каталог. null = нет подтверждённых данных, на сайте будет «Уточняем по паспорту».
   Источники, 23.12.2026: juteks-rus.ru (Strong Plus, Bigfoot), ivc-rus.ru (Centra, Inter, Sport 43/0.6), tarkett.ru (Primo Plus, Horizon,
   Pragmatic, iQ Era SC, New Age, Lounge, DESSO), tarkett-kz.com (Stratos). Длина рулона Primo Plus и iQ Era SC: карточки дилеров.
   24.12.2026: gerflor.co.uk (Badminton Portable, Table Tennis Portable; ширину рулона на сайте дают по-разному, 1,38 и 1,5 м, поэтому null), каталог Taraflex США (Sport M Plus).
   30.12.2026: Premium AS, заводская карточка образцов PROFI 2026 (фото от сотрудников). Завод, ширина и вес: juteks-rus.ru.
   30.12.2026, что раньше уточняли: juteks-rus.ru (вес Bigfoot 4.3/0.6), листы tarkett.ru (упаковки Lounge и New Age), карточки дилеров: kp-opt.ru и unionmart.ru (рулон и вес Pragmatic),
   ostmarket.ru (Profi Office), bestfloor.spb.ru (длина Horizon), floordealer.ru (листы Gerflor Portable и DESSO Stratos Blocks). Класс КМ у DESSO дилеры пишут по-разному, поэтому null.
   Bigfoot: класс, основа, отскок, поглощение удара и рулон 4.3/0.6 с заводской карточки образцов PROFI 2026. roll: длина рулона, если завод даёт диапазон.
   30.12.2026, фото заводских карточек образцов от сотрудников: Omnisports Action, Новарт (ширины на карточке нет), Primo Plus, iQ Era SC, Pragmatic, Horizon, Essence, Mohawk. Класс Omnisports: tarkett.ru.
   У Mohawk и DESSO на карточке только европейский класс Bfl-s1, в КМ его не переводим.
   fresh: новинка, стоит первой. photo: обложка, большие фото рядом в assets/photo/more (сколько их, см. SHOTS).
   km: пожарный класс, th: толщина, top: защитный слой (мм), w: ширины рулона (м), len: длина рулона (м), kg: вес 1 м², pack: [м², штук] в упаковке. */
const KINDS = { lino: 'Линолеум', sport: 'Спортивный линолеум', lvt: 'Кварцвинил', carpet: 'Ковровая плитка' };
const TYPES = { hetero: 'Гетерогенный', homo: 'Гомогенный' }, sectionOf = g => TYPES[g.c] ? 'lino' : g.c; // оба вида лежат в разделе «Линолеум»
const USES = { school: 'Школа', medical: 'Больница', office: 'Офис', sport: 'Спортзал', server: 'Серверная' };
const GOODS = [
  { c: 'hetero', brand: 'IVC', name: 'Centra', cls: '34/43', km: 'КМ2', th: 2, top: .7, w: [2, 2.5, 3, 4], len: 25, kg: 3, base: 'Компактный ПВХ', use: ['school', 'medical', 'office'], skin: ['sheet', '#a59c90'] },
  { c: 'hetero', brand: 'TARKETT', name: 'Pragmatic', photo: 'tarkett-pragmatic', cls: '34/43', km: 'КМ2', th: 2, top: .7, w: [2, 3, 4], len: 20, kg: 3, base: 'Компактная пена', use: ['school', 'medical', 'office'], skin: ['chips', '#aab3b9'] },
  { c: 'hetero', brand: 'JUTEKS', name: 'Profi Premium AS', fresh: true, photo: 'profi-premium-as', cls: '34/43', km: 'КМ2', th: 2, top: .7, w: [2, 2.5, 3, 3.5, 4], len: null, roll: '18–26', kg: 2.5, base: 'Компактная', use: ['school'], skin: ['chips', '#a9a6a4'] },
  { c: 'hetero', brand: 'JUTEKS', name: 'Profi Strong Plus', cls: '42', km: 'КМ2', th: 2.4, top: .6, w: [2, 2.5, 3, 3.5, 4], len: 27, kg: 2.2, base: 'Вспененный ПВХ', use: ['school', 'medical', 'office'], skin: ['sheet', '#bd8a55'] },
  { c: 'hetero', brand: 'JUTEKS', name: 'Profi Office', cls: '23/34/43', km: 'КМ2', th: 2, top: .7, w: null, len: null, roll: '18–26', kg: null, base: 'Компактная', use: ['office'], skin: ['chips', '#d6c3a0'] },
  { c: 'hetero', brand: 'IVC', name: 'Новарт', fresh: true, id: 'novart', photo: 'ivc-novart', cls: '34/43', km: 'КМ2', th: 2, top: .7, w: null, len: 25, kg: 2.54, use: ['school', 'medical', 'office'], skin: ['sheet', '#e8963c'] },
  { c: 'hetero', brand: 'IVC', name: 'Inter', note: 'Полукоммерческий', cls: '23/32', km: 'КМ2', th: 2, top: .4, w: [1.5, 2, 2.5, 3, 3.5, 4], len: 30, kg: 1.6, base: 'Вспененный ПВХ', use: ['office'], skin: ['sheet', '#d9b98c'] },
  { c: 'homo', brand: 'TARKETT', name: 'Primo Plus', photo: 'tarkett-primo-plus', cls: '34/43', km: 'КМ2', th: 2, top: 2, w: [2], len: 23, kg: 3.2, base: 'Однородный по всей толщине', use: ['school', 'medical', 'office'], skin: ['chips', '#7fa6c9'] },
  { c: 'homo', brand: 'TARKETT', name: 'Horizon', photo: 'tarkett-horizon', cls: '34/41', km: 'КМ2', th: 2, top: 2, w: [2], len: 20, kg: 3.5, base: 'Однородный по всей толщине', use: ['school', 'medical', 'office'], skin: ['chips', '#8fb396'] },
  { c: 'sport', brand: 'JUTEKS', name: 'Profi Bigfoot 6.0/1.0', photo: 'profi-bigfoot', cls: '34/43', km: 'КМ2', th: 6, top: 1, w: [2], len: 18, kg: 4.6, base: 'Вспененный ПВХ', use: ['sport', 'school'], skin: ['court', '#2f6fae'] },
  { c: 'sport', brand: 'JUTEKS', name: 'Profi Bigfoot 6.0/0.6', photo: 'profi-bigfoot', cls: '34/42', km: 'КМ2', th: 6, top: .6, w: [2], len: 18, kg: 4.2, base: 'Вспененный ПВХ', use: ['sport', 'school'], skin: ['court', '#3b8a5e'] },
  { c: 'sport', brand: 'JUTEKS', name: 'Profi Bigfoot 4.3/0.6', fresh: true, photo: 'profi-bigfoot', cls: '34/42', km: 'КМ2', th: 4.3, top: .6, w: [2], len: null, roll: '18–25', kg: 3.4, base: 'Вспененный ПВХ', use: ['sport', 'school'], skin: ['court', '#b9573a'] },
  { c: 'sport', brand: 'TARKETT', name: 'Omnisports Action 65', fresh: true, photo: 'tarkett-omnisports', cls: '34/43', km: 'КМ2', th: 6.5, top: .7, w: [2], len: 20.5, kg: 4.65, use: ['sport', 'school'], skin: ['court', '#3b8a5e'] },
  { c: 'sport', brand: 'TARKETT', name: 'Omnisports Action 40', fresh: true, photo: 'tarkett-omnisports', cls: '34/43', km: 'КМ2', th: 4, top: .65, w: [2], len: 20.5, kg: 3.6, use: ['sport', 'school'], skin: ['court', '#3b8a5e'] },
  { c: 'sport', brand: 'IVC', name: 'Sport 4.3/0.6', cls: '34/43', km: 'КМ2', th: 4.3, top: .6, w: [2], len: 25, kg: 3.4, base: 'Вспененный ПВХ', use: ['sport', 'school'], skin: ['court', '#b9573a'] },
  { c: 'sport', brand: 'GERFLOR', name: 'Taraflex Badminton Portable', note: 'Съёмный, для бадминтона', cls: null, km: null, th: 3.9, top: null, w: null, len: 16, kg: 1.95, base: null, use: ['sport', 'school'], skin: ['court', '#3b8a5e'] },
  { c: 'sport', brand: 'GERFLOR', name: 'Taraflex Table Tennis Portable', note: 'Съёмный, для настольного тенниса', cls: null, km: null, th: 3.7, top: null, w: [1.5], len: 16, kg: 1.9, base: null, use: ['sport', 'school'], skin: ['court', '#b9573a'] },
  { c: 'sport', brand: 'GERFLOR', name: 'Taraflex Sport M Plus', note: 'Съёмный или постоянный, для волейбола', cls: null, km: null, th: 7.5, top: 2.1, w: [1.5], len: 20.5, kg: 4.6, base: 'Вспененный ПВХ', use: ['sport', 'school'], skin: ['court', '#ef9a26'] },
  { c: 'homo', brand: 'TARKETT', name: 'iQ Era SC', photo: 'tarkett-iq-era-sc', note: 'Токопроводящий', cls: '34/43', km: 'КМ2', th: 2, top: 2, w: [2], len: 23, kg: 2.95, base: 'Однородный по всей толщине', use: ['server', 'medical'], skin: ['chips', '#93a9b8'] },
  { c: 'lvt', brand: 'TARKETT', name: 'Lounge', cls: '34/43', km: 'КМ2', th: 3, top: .7, kg: 4.9, pack: [2.09, 15], use: ['office'], skin: ['herring', '#a59c90'] },
  { c: 'lvt', brand: 'TARKETT', name: 'New Age', cls: '23/32/41', km: 'КМ5', th: 2.1, top: .4, kg: 3.5, pack: [2.5, 18], use: ['office'], skin: ['deck', '#bd8a55'] },
  { c: 'carpet', brand: 'DESSO', name: 'Essence', photo: 'desso-essence', cls: '23/33', km: null, th: 5.5, kg: 3.9, pack: [5, 20], base: 'ProBase', use: ['office'], skin: ['tile', '#4b5157'] },
  { c: 'carpet', brand: 'DESSO', name: 'Stratos', cls: '33', km: null, th: 5.5, kg: 3.8, pack: [5, 20], base: 'EcoBase', use: ['office'], skin: ['tile', '#35567a'] },
  { c: 'carpet', brand: 'DESSO', name: 'Jeans Original', cls: '23/33', km: 'КМ3', th: 6, kg: 3.95, pack: [5, 20], base: 'EcoBase', use: ['office'], skin: ['mix', '#35567a'] },
  { c: 'carpet', brand: 'DESSO', name: 'Desert AirMaster', cls: '23/33', km: 'КМ3', th: 6.5, kg: 3.9, pack: [5, 20], base: 'EcoBase', use: ['office'], skin: ['tile', '#b7a182'] },
  { c: 'carpet', brand: 'DESSO', name: 'Futurity', cls: '23/33', km: null, th: 7.5, kg: 4.15, pack: [5, 20], base: 'EcoBase', use: ['office'], skin: ['mix', '#4b5157'] },
  { c: 'carpet', brand: 'MOHAWK', name: 'Creative Spark', fresh: true, photo: 'mohawk-creative-spark', cls: '33', km: null, th: 6.3, kg: 4.1, pack: [5, 20], use: ['office'], skin: ['tile', '#4b5157'] },
  { c: 'carpet', brand: 'MOHAWK', name: 'Basalt', fresh: true, photo: 'mohawk-basalt', cls: '33', km: null, th: 6.3, kg: 3.65, pack: [5, 20], use: ['office'], skin: ['tile', '#5b6672'] },
  { c: 'carpet', brand: 'MOHAWK', name: 'Jute', fresh: true, photo: 'mohawk-jute', cls: '33', km: null, th: 6.1, kg: 3.65, pack: [5, 20], use: ['office'], skin: ['tile', '#8a7c68'] },
  { c: 'carpet', brand: 'MOHAWK', name: 'Teak', fresh: true, photo: 'mohawk-teak', cls: '33', km: null, th: 6.5, kg: 3.65, pack: [5, 20], use: ['office'], skin: ['tile', '#3a3a40'] },
];
const SHOTS = { 'desso-essence': 3, 'mohawk-creative-spark': 4, 'mohawk-basalt': 4, 'mohawk-jute': 4, 'mohawk-teak': 4 }; // у остальных с фото по одному
const slug = g => g.id ?? g.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const pick = { c: 'all', use: 'all', km: false, area: '', view: 'cards', width: {} };
const NONE = { c: 'all', use: 'all', km: false, type: '', brand: '', th: '', top: '', cls: '', w: '' }; Object.assign(pick, NONE);
const has = v => v !== null && v !== undefined, isRoll = g => ['hetero', 'homo', 'sport'].includes(g.c);
const mm = v => t('{0} мм', fmt(v, 2)), kindName = g => t(g.note ?? { hetero: 'Гетерогенный линолеум', homo: 'Гомогенный линолеум', sport: 'Спортивный линолеум', lvt: 'Клеевой кварцвинил', carpet: 'Ковровая плитка' }[g.c]);
const widthOf = g => pick.width[g.name] ?? (g.w?.includes(+pick.w) ? +pick.w : g.w?.includes(2) ? 2 : g.w?.[0]);
// Только главное: подробности клиент получает в паспорте
function specs(g) {
  const rows = [['Класс применения', g.cls], ['Пожарный класс', has(g.km) ? t(g.km) : null], ['Общая толщина', has(g.th) ? mm(g.th) : null]];
  if (g.c !== 'carpet') rows.push(['Защитный слой', has(g.top) ? mm(g.top) : null]);
  if (isRoll(g)) rows.push(['Ширина рулона', g.w && t('{0} м', g.w.map(x => fmt(x)).join(' / '))], ['Длина рулона', (g.len || g.roll) && t('{0} м', g.len ? fmt(g.len) : g.roll)]);
  else rows.push(['Размер', g.c === 'carpet' ? '50 × 50 ' + t('см') : undefined], ['В упаковке', g.pack && t('{0} м², {1} шт.', fmt(g.pack[0], 2), g.pack[1])]);
  rows.push(['Вес 1 м²', has(g.kg) ? t('{0} кг', fmt(g.kg, 2)) : null]);
  return rows.filter(r => r[1] !== undefined).map(([k, v]) => [t(k), v || t('Уточняем по паспорту')]);
}
const area = () => { const v = num(pick.area); return good(v, 1e6) ? v : 0; };
function need(g) { // сколько рулонов или упаковок на введённую площадь
  const a = area(), one = isRoll(g) ? g.len && g.w && g.len * widthOf(g) : g.pack?.[0]; if (!a) return '';
  if (!one || !has(g.kg)) return t('Количество посчитаем, когда подтвердим размер.');
  const n = up(a * 1.05 / one); return t(isRoll(g) ? 'На {0} м²: {1} рул., {2} кг' : 'На {0} м²: {1} уп., {2} кг', fmt(a), fmt(n), fmt(Math.round(n * one * g.kg), 0));
}
const ask = g => wa(inRussian(() => letter('Здравствуйте! Пишу с сайта KA&RA, интересует покрытие из каталога.',
  ['Коллекция', `${g.brand} ${g.name}`, isRoll(g) && g.w && `Ширина рулона: ${fmt(widthOf(g))} м`, `Площадь, м²: ${area() ? fmt(area()) : ''}`],
  ['Пришлите, пожалуйста', 'Цену за м² и наличие', 'Срок доставки', 'Паспорт и пожарный сертификат'],
  ['Об объекте', 'Объект и город: ', 'Когда нужно: '], ['Контакты', 'Имя и компания: ', 'Почта для документов: '])));
const between = (v, s) => { const [a, b] = s.split('-').map(Number); return has(v) && v >= a && v <= b; };
const fits = (g, f) => (f.c === 'all' || sectionOf(g) === f.c) && (!f.type || g.c === f.type) && (f.use === 'all' || g.use.includes(f.use)) && (!f.km || g.km === 'КМ2') && (!f.brand || g.brand === f.brand)
  && (!f.th || between(g.th, f.th)) && (!f.top || g.top >= +f.top) && (!f.cls || !!g.cls?.split('/').includes(f.cls)) && (!f.w || !!g.w?.includes(+f.w));
const rank = g => g.fresh ? 0 : g.photo ? 1 : 2;
const chosen = () => GOODS.filter(g => fits(g, pick)).sort((a, b) => rank(a) - rank(b)); // новинки, потом с фото
const uniq = a => [...new Set(a)];
const SELECTS = {
  fType: ['type', Object.entries(TYPES).map(([v, n]) => [v, () => t(n)])],
  fBrand: ['brand', uniq(GOODS.map(g => g.brand)).map(b => [b, () => b])],
  fTh: ['th', [['0-2.4', '2–2,4'], ['3-4.3', '3–4,3'], ['5.5-7.5', '5,5–7,5']].map(([v, s]) => [v, () => t('{0} мм', LANG === 'en' ? s.replaceAll(',', '.') : s)])],
  fTop: ['top', [.4, .6, .7, 1].map(v => [String(v), () => t('от {0} мм', fmt(v))])],
  fCls: ['cls', uniq(GOODS.flatMap(g => g.cls?.split('/') ?? [])).sort().map(v => [v, () => v])],
  fW: ['w', uniq(GOODS.flatMap(g => g.w ?? [])).sort((a, b) => a - b).map(v => [String(v), () => t('{0} м', fmt(v))])],
};
// В скобках видно, сколько коллекций останется; пустые варианты выбрать нельзя
function drawSelects() {
  for (const [id, [k, items]] of Object.entries(SELECTS)) {
    const s = $(id);
    s.replaceChildren(new Option(t('Любой вариант'), ''), ...items.map(([v, name]) => { const n = GOODS.filter(g => fits(g, { ...pick, [k]: v })).length, o = new Option(`${name()} (${n})`, v); o.disabled = !n && pick[k] !== v; return o; }));
    s.value = pick[k]; s.classList.toggle('on', !!pick[k]);
  }
  $('clear').hidden = Object.keys(NONE).every(k => pick[k] === NONE[k]);
}
// Образец: пол в перспективе и торец. Толщина у всех в одном масштабе, 1 мм = 13 точек
function sample(canvas, g) {
  const W = canvas.width, H = canvas.height, c = canvas.getContext('2d'), mmPx = 13, th = has(g.th) ? g.th * mmPx : 0, edge = H - 44 - th, back = 0;
  const [lay, color] = g.skin, flat = document.createElement('canvas'); flat.width = 1500; flat.height = lay === 'court' ? 480 : 900; paint(flat, lay, color, lay === 'court' ? 40 : lay === 'tile' || lay === 'mix' ? 118 : 92);
  const grey = c.createLinearGradient(0, edge, 0, H); grey.addColorStop(0, '#c9ced1'); grey.addColorStop(1, '#e6e9ea'); c.fillStyle = grey; c.fillRect(0, 0, W, H);
  // верх: каждая строка сжимается к дальнему краю
  const far = .56, z = y => 1 / (far + (1 - far) * y), z0 = z(0), z1 = z(1), inset = 0;
  for (let y = back; y < edge; y++) {
    const q = (y - back) / (edge - back), v = (z0 - z(q)) / (z0 - z1), sc = 1 / z(q), half = W / 2 - inset, sw = Math.min(1500, 2 * half / sc * .82);
    c.drawImage(flat, 750 - sw / 2, v * (flat.height - 2), sw, 1, inset, y, W - 2 * inset, 1.6);
  }
  const light = c.createLinearGradient(0, 0, W, edge); light.addColorStop(0, 'rgba(255,255,255,.3)'); light.addColorStop(.45, 'rgba(255,255,255,0)'); light.addColorStop(1, 'rgba(10,20,30,.2)'); c.fillStyle = light; c.fillRect(inset, 0, W - 2 * inset, edge);
  if (!th) { c.fillStyle = 'rgba(10,20,30,.35)'; c.fillRect(inset, edge, W - 2 * inset, 3); return; }
  // тень под образцом
  c.save(); c.shadowColor = 'rgba(10,20,30,.5)'; c.shadowBlur = 22; c.shadowOffsetY = 12; c.fillStyle = '#555'; c.fillRect(inset, edge, W - 2 * inset, th); c.restore();
  const band = (y, h, name, col, size) => { c.save(); c.translate(inset, y); cover(c, name, col, 0, 0, W - 2 * inset, h, size); c.restore(); };
  if (g.c === 'carpet') { // ворс и подложка: деление условное, завод даёт только общую толщину
    const pile = th * .55, r = random(9); band(edge + pile, th - pile, 'chip', '#3a3f43', 160); band(edge, pile, 'pile', shade(color, .8), 200);
    for (let x = inset; x < W - inset; x += 7) { c.fillStyle = shade(color, .55 + r() * .75); c.beginPath(); c.ellipse(x + 3.5, edge + 3, 4.4, 6 + r() * 3, 0, 0, 7); c.fill(); c.fillStyle = `rgba(0,0,0,${.12 + r() * .2})`; c.fillRect(x, edge + 5, 1.6, pile - 5); }
  } else if (g.top === g.th) band(edge, th, 'chip', shade(color, .9), 300);
  else {
    const top = Math.max(4, (g.top ?? 0) * mmPx), foam = /спен|пена/.test(g.base ?? '');
    band(edge, th, 'chip', g.c === 'lvt' ? '#6b6f72' : foam ? '#d8d5cc' : '#aeb1ae', foam ? 420 : 200);
    c.fillStyle = shade(color, .8); c.fillRect(inset, edge + top, W - 2 * inset, 3);
    const film = c.createLinearGradient(0, edge, 0, edge + top); film.addColorStop(0, '#f7fafb'); film.addColorStop(1, '#bccbd3'); c.fillStyle = film; c.fillRect(inset, edge, W - 2 * inset, top);
  }
  const deep = c.createLinearGradient(0, edge, 0, edge + th); deep.addColorStop(0, 'rgba(0,0,0,0)'); deep.addColorStop(1, 'rgba(0,0,0,.28)'); c.fillStyle = deep; c.fillRect(inset, edge, W - 2 * inset, th);
  c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(inset, edge - 1, W - 2 * inset, 2);
}
const samples = new Map(); // готовые образцы, чтобы не рисовать заново при каждом фильтре
function sampleOf(g) {
  let c = samples.get(g);
  if (!c && g.photo) { c = new Image(1200, 430); c.src = `assets/photo/${g.photo}.webp`; c.alt = t('Образцы расцветок {0}', `${g.brand} ${g.name}`); samples.set(g, c); }
  if (!c) { c = document.createElement('canvas'); c.width = 1200; c.height = 430; c.setAttribute('aria-hidden', 'true'); sample(c, g); samples.set(g, c); }
  return c;
}
// Сначала короткий список, остальное по кнопке. Новый фильтр снова показывает начало
const FIRST = { glues: 4 }, opened = { glues: '' };
function short(list, id, button, filter, redraw) {
  const rest = list.length - FIRST[id], cut = rest > 1 && opened[id] !== filter, b = $(button);
  b.hidden = !cut; b.textContent = t('Показать ещё {0}', rest);
  b.onclick = () => { opened[id] = filter; redraw(); const e = $(id).children[FIRST[id]]; e.tabIndex = -1; e.focus({ preventScroll: true }); };
  return cut ? list.slice(0, FIRST[id]) : list;
}
function show() {
  drawSelects();
  const list = chosen(), chips = (id, items, now, set) => buttons($(id), items, now, v => { set(v); show(); });
  chips('kinds', [['all', t('Все')], ...Object.entries(KINDS).map(([k, v]) => [k, t(v)])], pick.c, v => { pick.c = v; if (v !== 'lino') pick.type = ''; });
  chips('uses', [['all', t('Любой')], ...Object.entries(USES).map(([k, v]) => [k, t(v)])], pick.use, v => { pick.use = v; });
  chips('km', [[false, t('Любой')], [true, t('Только КМ2')]], pick.km, v => { pick.km = v; });
  chips('viewMode', [['cards', t('Карточки')], ['table', t('Таблица')]], pick.view, v => { pick.view = v; });
  $('found').textContent = list.length ? t('Коллекций: {0}', list.length) : t('Ничего не нашлось. Уберите один из фильтров.');
  $('goods').classList.toggle('counted', !!area()); $('goods').hidden = pick.view !== 'cards'; $('sheet').hidden = pick.view !== 'table';
  if (pick.view === 'cards') {
    $('moreGoods').hidden = true;
    const card = g => {
      const a = document.createElement('article'), id = GOODS.indexOf(g);
      const top = [[has(g.km) && t(g.km), 'Пожарный класс'], [g.cls, 'Класс применения'], [has(g.th) && mm(g.th), 'Толщина'], [has(g.kg) && t('{0} кг', fmt(g.kg, 2)), 'Вес 1 м²']];
      const size = isRoll(g) ? g.w && t('{0} м', fmt(g.w[0])) : g.pack && t('{0} м², {1} шт.', fmt(g.pack[0], 2), g.pack[1]);
      a.innerHTML = `<div class="shot">${g.fresh ? `<em>${t('Новинка')}</em>` : ''}${has(g.th) ? `<p>${t('Толщина')} <b>${mm(g.th)}</b>${has(g.top) && g.top !== g.th ? `<br>${t('Защитный слой')} <b>${mm(g.top)}</b>` : ''}</p>` : ''}</div><div class="name"><h3><a href="#${slug(g)}">${g.brand} ${g.name}</a></h3><p>${kindName(g)}</p></div>
        <ul class="key">${top.map(([v, k]) => `<li><b${v ? '' : ' class="tbc"'}>${v || t('уточняем')}</b>${t(k)}</li>`).join('')}</ul>
        ${g.w?.length > 1 ? `<label for="w${id}">${t('Ширина рулона')}<select id="w${id}">${g.w.map(x => `<option value="${x}"${x === widthOf(g) ? ' selected' : ''}>${t('{0} м', fmt(x))}</option>`).join('')}</select></label>` : `<div class="size">${t(isRoll(g) ? 'Ширина рулона' : 'В упаковке')}<span>${size || t('уточняем')}</span></div>`}
        <p class="need"${area() ? '' : ' hidden'}>${need(g)}</p>
        <a class="btn dark" href="#${slug(g)}">${t(g.photo ? 'Все фото и характеристики' : 'Все характеристики')}</a>
        <a class="btn" href="${ask(g)}" target="_blank" rel="noopener">${t('Запросить цену и паспорт')}</a>`;
      a.querySelector('.shot').prepend(sampleOf(g));
      a.querySelector('.shot').onclick = () => { location.hash = slug(g); };
      const s = a.querySelector('select'); if (s) s.onchange = () => { pick.width[g.name] = +s.value; show(); $(`w${id}`)?.focus({ preventScroll: true }); };
      return a;
    };
    // «Все»: каждый вид пола отдельной полкой, на полке до четырёх коллекций. Внутри раздела только этот вид, целиком
    const shelf = c => {
      const own = list.filter(g => sectionOf(g) === c), h = document.createElement('div'); if (!own.length) return [];
      h.className = 'shelf'; h.innerHTML = `<h2>${t(KINDS[c])}</h2>${own.length > 4 ? `<button type="button">${t('Показать все {0}', own.length)}</button>` : ''}`;
      const b = h.querySelector('button'); if (b) b.onclick = () => { pick.c = c; show(); $('found').tabIndex = -1; $('found').focus({ preventScroll: true }); $('kinds').scrollIntoView({ block: 'center', behavior: 'instant' }); };
      return [h, ...own.slice(0, 4).map(card)];
    };
    $('goods').replaceChildren(...(pick.c === 'all' ? Object.keys(KINDS).flatMap(shelf) : list.map(card)));
  } else {
    $('moreGoods').hidden = true;
    const head = ['Коллекция', 'Тип', 'Класс применения', 'Пожарный класс', 'Общая толщина', 'Защитный слой', 'Ширина рулона', 'Длина рулона', 'Вес 1 м²', 'В упаковке'].map(x => t(x));
    $('sheet').innerHTML = `<table><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${list.map(g => { const s = Object.fromEntries(specs(g)); return `<tr><th scope="row">${g.brand} ${g.name}</th><td>${kindName(g)}</td>${head.slice(2).map(h => `<td>${!s[h] ? '–' : s[h] === t('Уточняем по паспорту') ? t('уточняем') : s[h]}</td>`).join('')}</tr>`; }).join('')}</tbody></table>`;
  }
}
// Таблица для Excel: всегда на русском, из тех же данных
function saveTable() {
  const rows = inRussian(() => {
    const all = chosen().map(g => [g, Object.fromEntries(specs(g))]), keys = [...new Set(all.flatMap(([, s]) => Object.keys(s)))];
    return [['Производитель', 'Коллекция', 'Тип', ...keys], ...all.map(([g, s]) => [g.brand, g.name, kindName(g), ...keys.map(k => s[k] ?? '')])];
  });
  // Знак «=» не даёт Excel превратить 34/43 в дату
  const cell = v => /^\d+(\/\d+)+$/.test(v) ? `"=""${v}"""` : `"${String(v).replace(/"/g, '""')}"`;
  const a = document.createElement('a'); a.download = 'KARA-katalog.csv'; a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(cell).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' })); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
$('area').addEventListener('input', e => { pick.area = e.target.value; e.target.setAttribute('aria-invalid', !!pick.area.trim() && !area()); show(); });
for (const [id, [k]] of Object.entries(SELECTS)) $(id).onchange = e => { pick[k] = e.target.value; if (k === 'w') pick.width = {}; show(); };
$('clear').onclick = () => { Object.assign(pick, NONE); show(); $('found').tabIndex = -1; $('found').focus({ preventScroll: true }); };
$('more').open = innerWidth > 800;
$('save').onclick = saveTable;
$('year').textContent = new Date().getFullYear();
{ const k = location.hash.slice(1); if (Object.hasOwn(KINDS, k)) pick.c = k; else if (Object.hasOwn(TYPES, k)) { pick.c = 'lino'; pick.type = k; } }
/* Страница товара: открывается по ссылке #название, кнопка «Назад» её закрывает */
const card = $('card');
let inside = false; // пришли из каталога, значит назад вернёт в каталог
function openCard() {
  const g = GOODS.find(x => slug(x) === location.hash.slice(1)); if (!g) { if (card.open) card.close(); return; }
  const n = g.photo ? SHOTS[g.photo] ?? 1 : 0, name = `${g.brand} ${g.name}`;
  $('cardIn').innerHTML = `<h2 id="cardName" tabindex="-1">${name}</h2><p>${kindName(g)}</p>
    <div class="pics">${Array.from({ length: n }, (_, i) => `<img src="assets/photo/more/${g.photo}-${i + 1}.webp" width="720" height="960" alt="${t('Образцы расцветок {0}', name)}">`).join('')}</div>
    <dl>${specs(g).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><a class="btn" href="${ask(g)}" target="_blank" rel="noopener">${t('Запросить цену и паспорт')}</a>`;
  $('cardIn').querySelector('.pics').classList.toggle('one', n < 2);
  if (!n) { const c = document.createElement('canvas'); c.width = 1200; c.height = 430; c.setAttribute('aria-hidden', 'true'); sample(c, g); $('cardIn').querySelector('.pics').append(c); }
  if (!card.open) card.showModal();
  card.scrollTop = 0; $('cardName').focus({ preventScroll: true });
}
const leave = () => { if (inside) history.back(); else { history.replaceState(null, '', location.pathname + location.search); card.close(); } };
addEventListener('hashchange', e => { inside = !new URL(e.newURL).hash ? false : true; openCard(); });
card.addEventListener('cancel', e => { e.preventDefault(); leave(); });
card.onclick = e => { if (e.target === card) leave(); };
$('cardClose').onclick = leave;
if (kept) { Object.assign(pick, kept.pick); keptFields(); }
show(); openCard(); shots.then(() => { if (SHOT.wood) { samples.clear(); show(); if (card.open) openCard(); } });

/* ---------- Клей: данные с сайта производителя goldbastik.com и goldbastik.ru, цифры в GLUE в floor.js ---------- */
const GLUES = [
  { id: 'bf55', top: true, to: ['lino', 'carpet'], about: 'Для коммерческого линолеума и ковровых покрытий', base: 'Только впитывающее основание', tool: 'A2 или B1' },
  { id: 'bf53', to: ['lvt', 'carpet'], about: 'Фиксатор: плитку можно снять и заменить', base: 'Любое основание', tool: 'A1 или валик' },
  { id: 'bf60', to: ['lino', 'lvt', 'carpet'], about: 'Универсальный, для пола и стен', base: 'Любое основание', tool: 'A1, A2, B1 или B2' },
  { id: 'bf59', to: ['static'], about: 'Токопроводящий: для операционных и серверных', base: 'Токопроводящий грунт или медная лента', tool: 'S1 или S2' },
  { id: 'knp', to: ['lino', 'carpet'], about: 'Для бытового и полукоммерческого линолеума', base: 'Только впитывающее основание', tool: 'A2 или B1' },
  { id: 'bm83', to: ['wood'], about: 'Силановый, эластичный, для паркета и инженерной доски', base: 'Любое основание', tool: 'B3, B5 или B11' },
  { id: 'bp85', to: ['wood'], about: 'Двухкомпонентный, для паркета и резиновых покрытий', base: 'Любое основание', tool: 'A1, A2, B3 или B11' },
  { id: 'kit', to: ['grass'], about: 'Двухкомпонентный, для швов искусственной травы', base: 'Шовная лента, в помещении и на улице', tool: 'B3 или B11', seam: true },
].map(g => ({ ...GLUE[g.id], ...g }));
const GLUE_FOR = { all: 'Всё', lino: 'Линолеум', lvt: 'LVT-плитка', carpet: 'Ковровые покрытия', wood: 'Паркет', static: 'Токопроводящий пол', grass: 'Искусственная трава' };
const glue = { to: kept?.glue ?? 'all' };
function drawGlues() {
  const a = num($('glueArea').value), ok = good(a, 1e6); $('glueArea').setAttribute('aria-invalid', !ok);
  buttons($('glueFor'), Object.entries(GLUE_FOR).map(([k, n]) => [k, t(n)]), glue.to, v => { glue.to = v; drawGlues(); });
  $('glues').innerHTML = short(GLUES.filter(g => glue.to === 'all' || g.to.includes(glue.to)), 'glues', 'moreGlues', glue.to, drawGlues).map(g => {
    const send = wa(inRussian(() => letter('Здравствуйте! Пишу с сайта KA&RA, интересует клей.', ['Клей', g.name, ok && `Площадь: ${fmt(a)} м²`, ok && g.kg && `Расчёт с сайта: ${glueKg(g, a)} кг`, ok && g.count && `Вёдра: ${glueCans(g, a).n} по ${glueCans(g, a).size} кг`], ['Пришлите, пожалуйста', 'Цену за ведро и наличие', 'Срок доставки'], ['Об объекте', 'Покрытие: ', 'Основание (стяжка, фанера, старый пол): ', 'Город: '], ['Контакты', 'Имя и компания: '])));
    return `<li><div class="can"><img src="assets/klej/${g.id}.webp" width="320" height="320" loading="lazy" alt="${t(g.name)}">${g.top ? `<b>${t('Берут чаще всего')}</b>` : ''}</div><h3>${t(g.name)}</h3><p>${t(g.about)}</p>
      <dl><div><dt>${t('Основание')}</dt><dd>${t(g.base)}</dd></div><div><dt>${t('Шпатель')}</dt><dd>${t(g.tool)}</dd></div><div><dt>${t('Расход')}</dt><dd>${g.seam ? t('210–270 г на метр шва') : t('{0} г/м²', g.kg.map(k => fmt(k * 1000, 0)).join('–'))}</dd></div><div><dt>${t('Ведро')}</dt><dd>${g.pack ? t('{0} кг', g.pack.map(p => fmt(p, 2)).join(' / ')) : t('уточняем')}</dd></div></dl>
      <p class="sum">${!ok || !g.kg ? '' : t('На {0} м²: {1} кг', fmt(a), glueKg(g, a)) + (g.count ? '<br>' + t('Вёдер по {0} кг: {1}', glueCans(g, a).size, glueCans(g, a).n) : '')}</p><a class="btn" href="${send}" target="_blank" rel="noopener">${t('Узнать цену')}</a></li>`;
  }).join('');
}
$('glueArea').addEventListener('input', drawGlues); drawGlues();
