'use strict';
/* Технический каталог. null = нет подтверждённых данных, на сайте будет «Уточняем по паспорту».
   Источники, 23.12.2026: juteks-rus.ru (Strong Plus, Bigfoot), ivc-rus.ru (Centra, Inter, Sport 43/0.6), tarkett.ru (Primo Plus, Horizon,
   Pragmatic, iQ Era SC, New Age, Lounge, DESSO), tarkett-kz.com (Stratos). Длина рулона Primo Plus и iQ Era SC: карточки дилеров.
   km: пожарный класс, th: толщина, top: защитный слой (мм), w: ширины рулона (м), len: длина рулона (м), kg: вес 1 м², pack: [м², штук] в упаковке. */
const KINDS = { hetero: 'Коммерческий гетерогенный', homo: 'Гомогенный', sport: 'Спортивный и специальный', lvt: 'Клеевая LVT', carpet: 'Ковровая плитка DESSO' };
const USES = { school: 'Школа', medical: 'Больница', office: 'Офис', sport: 'Спортзал', server: 'Серверная' };
const GOODS = [
  { c: 'hetero', brand: 'IVC', name: 'Centra', cls: '34/43', km: 'КМ2', th: 2, top: .7, w: [2, 2.5, 3, 4], len: 25, kg: 3, base: 'Компактный ПВХ', from: 'Россия', use: ['school', 'medical', 'office'], lay: 'На клей', more: [['Сопротивление скольжению', 'R10'], ['Снижение ударного шума', '7 дБ']], skin: ['sheet', '#a59c90'] },
  { c: 'hetero', brand: 'TARKETT', name: 'Pragmatic', cls: '34/43', km: 'КМ2', th: 2, top: .7, w: null, len: null, kg: null, base: 'Компактная пена', from: null, use: ['school', 'medical', 'office'], lay: 'На клей', more: [['Снижение ударного шума', '14 дБ'], ['Тёплый пол', 'до 29 °C'], ['Статика', 'Антистатический, до 2 кВ']], skin: ['chips', '#aab3b9'] },
  { c: 'hetero', brand: 'JUTEKS', name: 'Profi Strong Plus', cls: '42', km: 'КМ2', th: 2.4, top: .6, w: [2, 2.5, 3, 3.5, 4], len: 27, kg: 2.2, base: 'Вспененный ПВХ', from: 'Россия', use: ['school', 'medical', 'office'], lay: 'На клей', more: [['Тёплый пол', 'до 27 °C']], skin: ['sheet', '#bd8a55'] },
  { c: 'hetero', brand: 'JUTEKS', name: 'Profi Office', cls: null, km: null, th: null, top: null, w: null, len: null, kg: null, base: null, from: 'Россия', use: ['office'], lay: null, more: [], skin: ['chips', '#d6c3a0'] },
  { c: 'hetero', brand: 'IVC', name: 'Inter', note: 'Полукоммерческий', cls: '23/32', km: 'КМ2', th: 2, top: .4, w: [1.5, 2, 2.5, 3, 3.5, 4], len: 30, kg: 1.6, base: 'Вспененный ПВХ', from: 'Россия', use: ['office'], lay: 'На клей', more: [['Сопротивление скольжению', 'R10'], ['Снижение ударного шума', '16 дБ']], skin: ['sheet', '#d9b98c'] },
  { c: 'homo', brand: 'TARKETT', name: 'Primo Plus', cls: '34/43', km: 'КМ2', th: 2, top: 2, w: [2], len: 23, kg: 3.2, base: 'Однородный по всей толщине', from: 'Россия', use: ['school', 'medical', 'office'], lay: 'На клей', more: [['Сопротивление скольжению', 'R10'], ['Тёплый пол', 'до 27 °C'], ['Статика', 'Антистатический, до 2 кВ'], ['Пожарные группы', 'В2, Д2, Т2, РП1']], skin: ['chips', '#7fa6c9'] },
  { c: 'homo', brand: 'TARKETT', name: 'Horizon', cls: '34/41', km: 'КМ2', th: 2, top: 2, w: [2], len: null, kg: 3.5, base: 'Однородный по всей толщине', from: 'Россия', use: ['school', 'medical', 'office'], lay: 'На клей', more: [['Сопротивление скольжению', 'R9'], ['Тёплый пол', 'до 27 °C'], ['Статика', 'Антистатический, до 2 кВ'], ['Пожарные группы', 'В2, Д2, Т2, РП1']], skin: ['chips', '#8fb396'] },
  { c: 'sport', brand: 'JUTEKS', name: 'Profi Bigfoot 6.0/1.0', cls: '34/43', km: 'КМ2', th: 6, top: 1, w: [2], len: 18, kg: 4.6, base: 'Плотный ПВХ', from: 'Россия', use: ['sport', 'school'], lay: 'На клей', more: [['Пожарные группы', 'В2, Д2, Т2, РП1'], ['Тёплый пол', 'до 27 °C']], skin: ['court', '#2f6fae'] },
  { c: 'sport', brand: 'JUTEKS', name: 'Profi Bigfoot 6.0/0.6', cls: '34/43', km: 'КМ2', th: 6, top: .6, w: [2], len: 18, kg: 4.2, base: 'Плотный ПВХ', from: 'Россия', use: ['sport', 'school'], lay: 'На клей', more: [['Пожарные группы', 'В2, Д2, Т2, РП1'], ['Тёплый пол', 'до 27 °C']], skin: ['court', '#3b8a5e'] },
  { c: 'sport', brand: 'IVC', name: 'Sport 4.3/0.6', cls: '34/43', km: 'КМ2', th: 4.3, top: .6, w: [2], len: 25, kg: 3.4, base: 'Вспененный ПВХ', from: 'Россия', use: ['sport', 'school'], lay: 'На клей', more: [['Сопротивление скольжению', 'R10']], skin: ['court', '#b9573a'] },
  { c: 'sport', brand: 'TARKETT', name: 'iQ Era SC', note: 'Токопроводящий', cls: '34/43', km: 'КМ2', th: 2, top: 2, w: [2], len: 23, kg: 2.95, base: 'Однородный по всей толщине', from: null, use: ['server', 'medical'], lay: 'На клей', more: [['Электрическое сопротивление', '5×10⁴–10⁶ Ом'], ['Тёплый пол', 'до 29 °C'], ['Пожарные группы', 'В2, Д2, Т2, РП1']], skin: ['chips', '#93a9b8'] },
  { c: 'lvt', brand: 'TARKETT', name: 'Lounge', cls: '34/43', km: 'КМ2', th: 3, top: .7, kg: 4.9, pack: null, from: null, use: ['office'], lay: 'На клей', more: [['Фаска', 'С четырёх сторон'], ['Пожарные группы', 'В2, Д2, Т2, РП1']], skin: ['herring', '#a59c90'] },
  { c: 'lvt', brand: 'TARKETT', name: 'New Age', cls: '23/32/41', km: 'КМ5', th: 2.1, top: .4, kg: 3.5, pack: null, from: null, use: ['office'], lay: 'На клей', more: [['Планка', '914,4 × 152,4 мм'], ['Плитка', '457,2 × 457,2 мм'], ['Пожарные группы', 'В3, Д3, Т4, РП4']], skin: ['deck', '#bd8a55'] },
  { c: 'carpet', brand: 'DESSO', name: 'Essence', cls: '23/33', km: null, th: 5.5, kg: 3.9, pack: [5, 20], base: 'ProBase', from: null, use: ['office'], lay: 'Плавающая', more: [['Ворс', 'Петлевой, полиамид PA6'], ['Снижение ударного шума', '24 дБ']], skin: ['tile', '#4b5157'] },
  { c: 'carpet', brand: 'DESSO', name: 'Stratos', cls: '33', km: null, th: 5.5, kg: 3.8, pack: null, base: 'EcoBase', from: null, use: ['office'], lay: null, more: [['Ворс', 'Полиамид PA6 Econyl']], skin: ['tile', '#35567a'] },
  { c: 'carpet', brand: 'DESSO', name: 'Jeans Original', cls: '23/33', km: 'КМ3', th: 6, kg: 3.95, pack: [5, 20], base: 'EcoBase', from: null, use: ['office'], lay: 'Плавающая', more: [['Ворс', 'Петлевой, полиамид PA6 Econyl']], skin: ['mix', '#35567a'] },
  { c: 'carpet', brand: 'DESSO', name: 'Desert AirMaster', cls: '23/33', km: 'КМ3', th: 6.5, kg: 3.9, pack: [5, 20], base: 'EcoBase', from: null, use: ['office'], lay: 'Плавающая', more: [['Ворс', 'Петлевой, полиамид PA6 Econyl'], ['Снижение ударного шума', '23 дБ']], skin: ['tile', '#b7a182'] },
  { c: 'carpet', brand: 'DESSO', name: 'Futurity', cls: '23/33', km: null, th: 7.5, kg: 4.15, pack: [5, 20], base: 'EcoBase', from: null, use: ['office'], lay: 'Плавающая', more: [['Ворс', 'Петлевой, полиамид PA6 Econyl'], ['Снижение ударного шума', '26 дБ']], skin: ['mix', '#4b5157'] },
];
const pick = { c: 'all', use: 'all', km: false, area: '', view: 'cards', width: {} };
const has = v => v !== null && v !== undefined, isRoll = g => ['hetero', 'homo', 'sport'].includes(g.c);
const mm = v => t('{0} мм', fmt(v, 2)), kilo = v => t('{0} кг', fmt(v, 1)), kindName = g => t(g.note ?? { hetero: 'Гетерогенный линолеум', homo: 'Гомогенный линолеум', sport: 'Спортивный линолеум', lvt: 'Клеевая LVT', carpet: 'Ковровая плитка' }[g.c]);
const widthOf = g => pick.width[g.name] ?? (g.w?.includes(2) ? 2 : g.w?.[0]);
// Вес м², погонного метра и рулона держим отдельно
function specs(g) {
  const w = widthOf(g), rows = [['Класс применения', g.cls], ['Пожарный класс', has(g.km) ? t(g.km) : null], ['Общая толщина', has(g.th) ? mm(g.th) : null]];
  if (g.c !== 'carpet') rows.push(['Защитный слой', has(g.top) ? mm(g.top) : null]);
  if (isRoll(g)) rows.push(['Ширина рулона', g.w && t('{0} м', g.w.map(x => fmt(x)).join(' / '))], ['Длина рулона', g.len && t('{0} м', g.len)], ['Площадь рулона', g.len && t('{0} м²', fmt(g.len * w))]);
  else rows.push(['Размер', g.c === 'carpet' ? '50 × 50 ' + t('см') : undefined], ['В упаковке', g.pack && t('{0} м², {1} шт.', ...g.pack)]);
  rows.push(['Вес 1 м²', has(g.kg) ? t('{0} кг', fmt(g.kg, 2)) : null]);
  if (isRoll(g)) rows.push(['Вес погонного метра', has(g.kg) && w ? kilo(g.kg * w) : null], ['Вес рулона, расчётный', has(g.kg) && g.len ? kilo(g.kg * w * g.len) : null]);
  else if (g.pack) rows.push(['Вес упаковки, расчётный', kilo(g.kg * g.pack[0])]);
  rows.push(['Основа', g.c === 'lvt' ? undefined : g.base && t(g.base)], ['Укладка', g.lay && t(g.lay)], ...g.more.map(([k, v]) => [k, t(v)]), ['Страна производства', g.from ? t(g.from) : t('Подтверждаем документами партии')]);
  return rows.filter(r => r[1] !== undefined).map(([k, v]) => [t(k), v || t('Уточняем по паспорту')]);
}
const area = () => { const v = num(pick.area); return good(v, 1e6) ? v : 0; };
function need(g) { // сколько рулонов или упаковок на введённую площадь
  const a = area(), one = isRoll(g) ? g.len && g.len * widthOf(g) : g.pack?.[0]; if (!a) return '';
  if (!one || !has(g.kg)) return t('Количество посчитаем, когда подтвердим размер.');
  const n = up(a * 1.05 / one); return t(isRoll(g) ? 'На {0} м²: {1} рул., {2} кг' : 'На {0} м²: {1} уп., {2} кг', fmt(a), fmt(n), fmt(Math.round(n * one * g.kg), 0));
}
const ask = g => `https://wa.me/${PHONE}?text=${encodeURIComponent(inRussian(() => `Здравствуйте! Пришлите, пожалуйста, цену и документы: ${g.brand} ${g.name}.${isRoll(g) && g.w ? ` Ширина ${fmt(widthOf(g))} м.` : ''}${area() ? ` Нужно ${fmt(area())} м².` : ''}`))}`;
const chosen = () => GOODS.filter(g => (pick.c === 'all' || g.c === pick.c) && (pick.use === 'all' || g.use.includes(pick.use)) && (!pick.km || g.km === 'КМ2'));
function show() {
  const list = chosen(), chips = (id, items, now, set) => buttons($(id), items, now, v => { set(v); show(); });
  chips('kinds', [['all', t('Все')], ...Object.entries(KINDS).map(([k, v]) => [k, t(v)])], pick.c, v => { pick.c = v; });
  chips('uses', [['all', t('Любой')], ...Object.entries(USES).map(([k, v]) => [k, t(v)])], pick.use, v => { pick.use = v; });
  chips('km', [[false, t('Любой')], [true, t('Только КМ2')]], pick.km, v => { pick.km = v; });
  chips('viewMode', [['cards', t('Карточки')], ['table', t('Таблица')]], pick.view, v => { pick.view = v; });
  $('found').textContent = list.length ? t('Коллекций: {0}', list.length) : t('Ничего не нашлось. Уберите один из фильтров.');
  $('goods').classList.toggle('counted', !!area()); $('goods').hidden = pick.view !== 'cards'; $('sheet').hidden = pick.view !== 'table';
  if (pick.view === 'cards') {
    $('goods').replaceChildren(...list.map(g => {
      const a = document.createElement('article'), id = GOODS.indexOf(g);
      const top = [[has(g.km) && t(g.km), 'Пожарный класс'], [g.cls, 'Класс применения'], [has(g.th) && mm(g.th), 'Толщина'], [has(g.kg) && t('{0} кг', fmt(g.kg, 2)), 'Вес 1 м²']];
      const size = isRoll(g) ? g.w && t('{0} м', fmt(g.w[0])) : g.pack && t('{0} м², {1} шт.', ...g.pack);
      a.innerHTML = `<canvas width="900" height="150" aria-hidden="true"></canvas><div class="name"><h3>${g.brand} ${g.name}</h3><p>${kindName(g)}</p></div>
        <ul class="key">${top.map(([v, k]) => `<li><b${v ? '' : ' class="tbc"'}>${v || t('уточняем')}</b>${t(k)}</li>`).join('')}</ul>
        ${g.w?.length > 1 ? `<label for="w${id}">${t('Ширина рулона')}<select id="w${id}">${g.w.map(x => `<option value="${x}"${x === widthOf(g) ? ' selected' : ''}>${t('{0} м', fmt(x))}</option>`).join('')}</select></label>` : `<div class="size">${t(isRoll(g) ? 'Ширина рулона' : 'В упаковке')}<span>${size || t('уточняем')}</span></div>`}
        <p class="need"${area() ? '' : ' hidden'}>${need(g)}</p>
        <details><summary>${t('Все характеристики')}</summary><dl>${specs(g).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></details>
        <a class="btn" href="${ask(g)}" target="_blank" rel="noopener">${t('Запросить цену и паспорт')}</a>`;
      paint(a.querySelector('canvas'), g.skin[0], g.skin[1], 30, null, g.skin[0] === 'court' ? .8 : 1);
      const d = a.querySelector('details'); d.open = !!show.open?.has(g.name); d.ontoggle = () => {
        (show.open ??= new Set())[d.open ? 'add' : 'delete'](g.name);
        // Соседняя карточка в ряду раскрывается вместе: ряд остаётся ровным, коллекции удобно сравнить
        for (const b of $('goods').children) if (b !== a && b.offsetTop === a.offsetTop) b.querySelector('details').open = d.open;
      };
      const s = a.querySelector('select'); if (s) s.onchange = () => { pick.width[g.name] = +s.value; show(); $(`w${id}`)?.focus({ preventScroll: true }); };
      return a;
    }));
  } else {
    const head = ['Коллекция', 'Тип', 'Класс применения', 'Пожарный класс', 'Общая толщина', 'Защитный слой', 'Ширина рулона', 'Длина рулона', 'Вес 1 м²', 'Вес погонного метра', 'Вес рулона, расчётный', 'Укладка'].map(x => t(x));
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
$('save').onclick = saveTable;
document.querySelectorAll('.menu a').forEach(a => a.addEventListener('click', () => a.closest('details').open = false));
$('year').textContent = new Date().getFullYear();
{ const k = location.hash.slice(1); if (Object.hasOwn(KINDS, k)) pick.c = k; }
show();
