'use strict';


/* ---------- Цены, ₸ за м² ----------
   Впишите число вместо 0, и калькулятор сам покажет примерную стоимость материала. */
const PRICES = { homo: 0, hetero: 0, sport: 0, cond: 0, vinyl: 0, carpet: 0, raised: 0 };

/* ---------- Данные ---------- */
const LINO = tr([['Охра', '#d8a548'], ['Голубой', '#7fa6c9'], ['Зелёный', '#8fb396'], ['Песочный', '#d6c3a0'], ['Серый', '#aab3b9']]);
const COVERS = tr({
  homo: { name: 'Гомогенный линолеум', tones: LINO, lays: ['wave', 'chips'], object: 'school', demo: ['chips', 1],
    text: 'Один состав на всю толщину. Для коридоров с большой проходимостью.', why: 'Рисунок идёт на всю толщину, поэтому не стирается. Со временем поверхность можно освежить полировкой.' },
  hetero: { name: 'Гетерогенный линолеум', tones: WOOD, lays: ['sheet'], object: 'office', demo: ['sheet', 0],
    text: 'Несколько слоёв и прозрачная защита. Для классов и кабинетов.', why: 'Прозрачный верхний слой защищает рисунок, а многослойная основа гасит шум шагов.' },
  sport: { name: 'Спортивный линолеум', tones: [['Синий', '#2f6fae'], ['Зелёный', '#3b8a5e'], ['Под дерево', '#c98f52'], ['Терракота', '#b9573a']], lays: ['court', 'chips'], object: 'sport', demo: ['court', 0],
    text: 'Упругая основа и ровный отскок мяча. Для игровых залов и фитнеса.', why: 'Упругая основа смягчает удар при прыжке, а мяч отскакивает предсказуемо.' },
  cond: { name: 'Токопроводящий линолеум', tones: [['Светло-серый', '#c3cacd'], ['Серо-голубой', '#93a9b8'], ['Бежевый', '#cfc3ae']], lays: ['chips'], object: 'medical', demo: ['chips', 1],
    text: 'Отводит статику от техники. Для лабораторий, МРТ и серверных.', why: 'Отводит статическое электричество, чтобы оно не мешало чувствительной технике.' },
  vinyl: { name: 'Кварцвинил', tones: WOOD, lays: ['deck', 'herring', 'chevron'], object: 'office', demo: ['herring', 1],
    text: 'LVT на клею или SPC на замках. Выглядит как дерево, не боится воды.', why: 'Не боится воды, держит высокую проходимость и меняется отдельными планками.' },
  carpet: { name: 'Ковровая плитка', tones: [['Синий', '#35567a'], ['Графит', '#4b5157'], ['Песочный', '#b7a182'], ['Терракота', '#a8583c'], ['Бирюзовый', '#4f8f94']], lays: ['tile', 'mix'], object: 'office', demo: ['mix', 0],
    text: 'Глушит шаги, меняется по одной штуке. Для офисов и гостиниц.', why: 'В офисе становится тише. Испачканную плитку меняют отдельно, остальной пол не трогают.' },
  raised: { name: 'Фальшпол', tones: [['Светло-серый', '#b9c1c6'], ['Графит', '#59626a'], ['Бежевый', '#c9bda6']], lays: ['panels'], object: 'server', demo: ['panels', 0],
    text: 'Плиты на стальных стойках, под ними кабели. Для серверных и офисов.', why: 'Кабели спрятаны под плитами. Чтобы до них добраться, достаточно поднять одну плиту.' },
});
const LAYS = tr({ wave: 'Со вставкой', chips: 'Ровный', court: 'С разметкой', sheet: 'Под дерево', deck: 'Палуба', herring: 'Ёлка', chevron: 'Французская ёлка', tile: 'Один цвет', mix: 'Микс', panels: 'Плиты' });
const OBJECTS = tr({
  school: { name: 'Школа', covers: ['homo', 'hetero', 'vinyl'] },
  medical: { name: 'Больница', covers: ['homo', 'cond', 'hetero'] },
  office: { name: 'Офис', covers: ['carpet', 'vinyl', 'hetero', 'raised'] },
  sport: { name: 'Спортзал', covers: ['sport'] },
  server: { name: 'Серверная', covers: ['raised', 'cond'] },
});
/* Рисунки комнат. Линия пола y=210, предметы стоят на y≈300–370. */
const desk = (x, y) => `<path d="M${x + 14} ${y + 12}v78M${x + 136} ${y + 12}v78" stroke="#8d99a3" stroke-width="7"/><path d="M${x} ${y}h150v13H${x}z" fill="#ef9a26"/><path d="M${x} ${y + 13}h150v6H${x}z" fill="#b86f10"/><path d="M${x + 14} ${y + 19}h122v24H${x + 14}z" fill="#c9d2d9"/><path d="M${x + 48} ${y - 16}h54v16h-54z" fill="#5a8fc4"/><path d="M${x + 48} ${y - 5}h54v5h-54z" fill="#fff"/>`;
const shadow = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r / 14 + 4}" fill="#08121c" opacity=".3"/>`;
const rack = x => `<path d="M${x} 62h124v290H${x}z" fill="#1d2b38"/><path d="M${x + 108} 62h16v290h-16z" fill="#13202b"/><path d="M${x} 62h124v8H${x}z" fill="#51677a"/>` + [0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${x + 10} ${82 + i * 37}h90v28h-90z" fill="#33485a"/><path d="M${x + 18} ${91 + i * 37}h44M${x + 18} ${100 + i * 37}h44" stroke="#1d2b38" stroke-width="4"/><circle cx="${x + 78}" cy="${96 + i * 37}" r="4" fill="${(i + x) % 3 ? '#6fe0a0' : '#ef9a26'}"/><circle cx="${x + 90}" cy="${96 + i * 37}" r="4" fill="#6fb6e8"/>`).join('');
const SCENES = {
  school: `<path d="M120 24h400v152H120z" fill="#c98a45"/><path d="M130 34h380v132H130z" fill="#2c5a4c"/><path d="M130 34h380l-90 132H130z" fill="#346656"/>
    <path d="M165 118l45-62 45 62zM210 56v62M300 72h86M300 94h130M300 116h64" fill="none" stroke="#f2f5f2" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M420 160h44v8h-44z" fill="#fff"/>
    ${shadow(210, 340, 110)}${shadow(440, 340, 110)}${desk(135, 248)}${desk(365, 248)}`,
  medical: `<path d="M70 20h150v120H70z" fill="#dfe8ee"/><path d="M80 30h62v100H80zM148 30h62v100h-62z" fill="#8fc0e0"/><path d="M80 130l62-70v70zM148 130l62-70v70z" fill="#a9d1ea"/>
    ${shadow(320, 366, 250)}<path d="M122 300v52M520 300v52" stroke="#8d99a3" stroke-width="8"/><circle cx="122" cy="356" r="10" fill="#33485a"/><circle cx="520" cy="356" r="10" fill="#33485a"/>
    <path d="M100 180h16v130h-16zM526 220h14v90h-14z" fill="#c3ccd3"/><path d="M110 282h420v26H110z" fill="#9fabb5"/><path d="M116 246h412v38H116z" fill="#fff"/><path d="M250 236h278v50H250z" fill="#5a9cc9"/><path d="M250 236h278v14H250z" fill="#7db6db"/><path d="M250 236h30v50h-30z" fill="#e9f2f8"/>
    <rect x="124" y="214" width="104" height="38" rx="16" fill="#eaf0f4"/><path d="M300 272h160M300 292h160M300 272v36M340 272v36M380 272v36M420 272v36M460 272v36" stroke="#dfe5e9" stroke-width="5"/>
    <path d="M590 366V60M566 60h48" stroke="#c3ccd3" stroke-width="6"/><path d="M560 366h60" stroke="#8d99a3" stroke-width="8" stroke-linecap="round"/><path d="M562 66h26v52q-13 10-26 0z" fill="#ef9a26"/><path d="M575 122q-10 90-60 130" fill="none" stroke="#f7c988" stroke-width="3"/>`,
  office: `<path d="M70 20h230v130H70z" fill="#dfe8ee"/><path d="M80 30h100v110H80zM190 30h100v110H190z" fill="#33587a"/><path d="M92 140V84h26v56zM126 140V62h30v78zM204 140V74h32v66zM244 140V96h34v44z" fill="#20405c"/><path d="M98 94h6M108 104h6M134 74h6M144 88h6M212 86h6M222 100h6M252 108h6" stroke="#ffd58a" stroke-width="6"/>
    ${shadow(330, 364, 240)}<path d="M128 262v98M508 262v98" stroke="#8d99a3" stroke-width="9"/><path d="M110 244h416v18H110z" fill="#c98a45"/><path d="M110 262h416v7H110z" fill="#8a5a28"/><path d="M400 269h108v66H400z" fill="#dfe5e9"/><path d="M400 300h108M446 285h16M446 318h16" stroke="#8d99a3" stroke-width="4"/>
    <path d="M190 144h150v84H190z" fill="#1d2b38"/><path d="M198 152h134v68H198z" fill="#5a9cc9"/><path d="M198 220v-20l36-20 30 12 68-34v62z" fill="#8fc0e0"/><path d="M256 228h18v16h-18zM236 240h58v5h-58z" fill="#8d99a3"/><path d="M410 226h26v18h-26z" fill="#ef9a26"/>
    <path d="M250 258h84q10 0 10 12v44H240v-44q0-12 10-12z" fill="#ef9a26"/><path d="M240 304h104v14H240z" fill="#b86f10"/><path d="M292 318v28M256 360l36-16 36 16" stroke="#33485a" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M566 300h52l-8 64h-36z" fill="#eef2f5"/><path d="M596 300h22l-8 64h-18z" fill="#c3ccd3"/><path d="M592 302q-52-50-34-120 34 50 34 120q-4-80 32-140 14 80-32 140q14-60 50-66-6 50-50 66z" fill="#3f8a62"/>`,
  sport: `<path d="M330 10h180v116H330z" fill="#eef2f5"/><path d="M340 20h160v96H340z" fill="none" stroke="#ef9a26" stroke-width="6"/><path d="M390 60h60v44h-60z" fill="none" stroke="#d0502c" stroke-width="6"/><path d="M382 112h76" stroke="#d0502c" stroke-width="8" stroke-linecap="round"/><path d="M386 116l12 52h44l12-52M402 116l10 52M438 116l-10 52M392 136h56M396 154h48" fill="none" stroke="#fff" stroke-width="3"/>
    <path d="M110 40v170M150 40v170M190 40v170M230 40v170M104 60h132M104 90h132M104 120h132M104 150h132M104 180h132" stroke="#c98a45" stroke-width="8"/>
    ${shadow(220, 352, 160)}<path d="M96 318v32M340 318v32" stroke="#33485a" stroke-width="9"/><path d="M72 296h292v14H72z" fill="#e0a95d"/><path d="M72 310h292v8H72z" fill="#a86f2c"/>
    ${shadow(500, 366, 44)}<circle cx="500" cy="326" r="38" fill="#ef8a26"/><path d="M500 288a38 38 0 0 1 0 76 60 60 0 0 0 0-76z" fill="#c8641a"/><path d="M462 326h76M500 288v76M473 299q22 27 0 54M527 299q-22 27 0 54" fill="none" stroke="#5a2c10" stroke-width="3"/>`,
  server: `${shadow(330, 354, 240)}${rack(100)}${rack(236)}${rack(372)}<path d="M100 40h396M130 40v22M298 40v22M434 40v22" stroke="#ef9a26" stroke-width="8" fill="none"/>
    <path d="M560 300h60v10h-60zM568 310v54M612 310v54" stroke="#8d99a3" stroke-width="5" fill="#c3ccd3"/><path d="M566 262h48v34h-48z" fill="#5a9cc9"/><path d="M556 296h68v6h-68z" fill="#dfe5e9"/>`,
};
/* Слои: сверху вниз [название, цвет, толщина] */
const LAYERS = tr({
  homo: { text: 'Весь лист из одного материала. Верхний слой не может протереться до другого цвета.', list: [['Однородный материал на всю толщину', '#7fa6c9', 58]] },
  hetero: { text: 'Каждый слой делает свою работу: защищает, украшает, держит форму, гасит шум.', list: [['Прозрачная защита', '#bcd6e8', 10], ['Слой с рисунком', '#c0905a', 12], ['Сетка из стекловолокна', '#e9edf0', 8], ['Плотная основа', '#6d7a85', 32]] },
  vinyl: { text: 'Жёсткая плита держит форму, а рисунок спрятан под двумя защитными слоями.', list: [['Полиуретановая защита', '#cfe3f0', 8], ['Защитный слой ПВХ', '#a9c6d9', 10], ['Рисунок дерева', '#a8703c', 8], ['Плотная плита ПВХ', '#7b8792', 28], ['Стабилизирующий слой', '#4d5963', 12]] },
  raised: { text: 'Между полом и бетоном остаётся место для кабелей. Сверху кладут ковровую плитку или другое покрытие.', list: [['Финишное покрытие', '#35567a', 12], ['Прочная плита', '#c3ccd3', 26]], legs: true },
});
const state = { object: 'school', cover: 'homo', tone: 0, lay: 'wave' };


/* ---------- Примерка ---------- */
function setCover(id, lay = COVERS[id].lays[0], tone = 0) {
  Object.assign(state, { cover: id, lay, tone }); render();
}
function setObject(id) { state.object = id; setCover(OBJECTS[id].covers[0]); }
function render() {
  const k = COVERS[state.cover], o = OBJECTS[state.object];
  buttons($('object'), Object.entries(OBJECTS).map(([id, v]) => [id, v.name]), state.object, setObject);
  buttons($('cover'), o.covers.map(id => [id, COVERS[id].name]), state.cover, id => setCover(id));
  buttons($('tone'), k.tones.map((t, i) => [i, t[0], t[1]]), state.tone, v => { state.tone = v; render(); });
  $('layBox').hidden = k.lays.length < 2;
  buttons($('lay'), k.lays.map(id => [id, LAYS[id]]), state.lay, v => { state.lay = v; render(); });
  $('scene').innerHTML = SCENES[state.object];
  $('why').textContent = k.why;
  const sport = state.object === 'sport'; // для спортзала свой расчёт, с разметкой
  $('toCalc').textContent = t(sport ? 'Рассчитать зал с разметкой' : 'Рассчитать этот пол'); $('toCalc').href = sport ? '#hall' : '#request';
  showRoom({ object: state.object, lay: state.lay, color: k.tones[state.tone][1], second: k.tones[(state.tone + 1) % k.tones.length][1] });
  $('fObject').value = state.object; $('fCover').value = state.cover;
  calculate();
}

/* ---------- Калькулятор ----------
   Линолеум считается полосами из рулона шириной 2 м, фальшпол целыми плитами 60×60 см,
   плитка и кварцвинил по площади с запасом. Марка и расход клея: GLUE в floor.js. */
function rolls(id, total, pieces = []) { // машине важен вес целых рулонов
  const r = ROLLS[id], one = r.m * ROLL, n = Math.max(up(total / one), rollCount(pieces, r.m));
  const count = t('{0} шт. по {1} м²', fmt(n, 0), one), weight = t('около {0} кг', fmt(Math.round(n * one * r.kg / 10) * 10, 0));
  return { count, weight, lines: [['Рулоны', count], ['Вес линолеума', weight], ['Пожарный класс', t('КМ2')]],
    note: t('Один рулон весит около {0} кг, считали по {1}.', fmt(one * r.kg, 0), r.by) };
}
const calc = { mode: 'rooms', rooms: [{ name: t('Кабинет'), l: '9', w: '6' }, { name: t('Коридор'), l: '30', w: '3' }] };


// Раскрой рулона: полосы вдоль длинной стены, узкий остаток нарезаем из одной полосы. К каждой полосе припуск TRIM
function strips(l, w, m) {
  const along = Math.max(l, w), across = Math.min(l, w), joints = len => up(len / m) - 1; // полоса длиннее рулона: стыкуем поперёк
  const full = Math.floor(across / ROLL + 1e-9), rest = across - full * ROLL, long = along + TRIM, pieces = Array(full).fill(long);
  let weld = Math.max(0, full - 1) * along + full * joints(long) * ROLL;
  if (rest > 1e-6) {
    const parts = Math.floor(ROLL / rest + 1e-9), piece = along / parts + TRIM; pieces.push(piece);
    weld += (full ? along : 0) + (parts - 1) * rest + parts * joints(piece) * rest;
  }
  return { area: pieces.reduce((s, p) => s + p, 0) * ROLL, weld, pieces };
}
// Сколько рулонов уйдёт на полосы: короткие режем целиком, длинные идут подряд со стыками
function rollCount(pieces, m) {
  const long = pieces.filter(p => p > m).reduce((s, p) => s + p, 0), n = up(long / m), left = [n * m - long]; // остаток длинных идёт на короткие
  pieces.filter(p => p <= m).sort((a, b) => b - a).forEach(p => { const i = left.findIndex(v => v >= p - 1e-9); if (i < 0) left.push(m - p); else left[i] -= p; });
  return n + left.length - 1;
}
function estimate(id = $('fCover').value) {
  const k = COVERS[id], byRooms = calc.mode === 'rooms';
  const rooms = byRooms ? calc.rooms.map(r => ({ name: r.name.trim() || t('Помещение'), l: num(r.l), w: num(r.w) })) : [];
  if (byRooms ? !rooms.every(r => good(r.l, 1000) && good(r.w, 1000)) : !good(num($('fArea').value), 1e6)) return null;
  const area = byRooms ? rooms.reduce((s, r) => s + r.l * r.w, 0) : num($('fArea').value);
  let pieces, count = '', weight = ''; const lines = [], add = (n, v) => lines.push([n, v]);
  let total = area, note = t('Точное количество посчитает инженер по проекту.');
  add(t('Площадь пола'), t('{0} м²', fmt(area)));
  if (!k) return { area, total, rooms, lines, note: t('Покрытие и запас подберём вместе с вами.'), caption: t('Площадь объекта') };
  if (ROLLED.includes(id) && byRooms) {
    const cut = rooms.map(r => strips(r.l, r.w, ROLLS[id].m)), weld = cut.reduce((s, c) => s + c.weld, 0);
    total = up(cut.reduce((s, c) => s + c.area, 0));
    pieces = cut.flatMap(c => c.pieces);
    if (weld) add(t('Сварочный шнур'), t('около {0} м', fmt(up(weld * 1.05))));
    note = t('Считаем рулон шириной 2 м и по 10 см припуска на полосу.') + ' ' + note;
  } else if (id === 'raised') {
    const n = byRooms ? rooms.reduce((s, r) => s + up(r.l / PANEL) * up(r.w / PANEL), 0) : up(area * 1.05 / PANEL ** 2);
    total = up(n * PANEL ** 2);
    count = t('{0} шт.', fmt(n)); add(t('Плиты 60×60 см'), count);
    if (byRooms) add(t('Стойки'), t('около {0} шт.', fmt(rooms.reduce((s, r) => s + (up(r.l / PANEL) + 1) * (up(r.w / PANEL) + 1), 0))));
  } else {
    const lay = id === state.cover ? state.lay : k.lays[0], spare = spareOf(lay);
    total = up(area * (1 + spare / 100));
    if (id === 'carpet') { count = t('{0} шт.', fmt(up(total / .25))); add(t('Плитка 50×50 см'), count); }
    note = t('Запас на подрезку {0}%.', spare) + ' ' + note;
  }
  if (ROLLED.includes(id)) { const r = rolls(id, total, pieces); ({ count, weight } = r); r.lines.forEach(([n, v]) => add(t(n), v)); note = r.note + ' ' + note; }
  const stick = glueLines(id, area); stick.lines.forEach(([n, v]) => add(t(n), v)); if (stick.note) note = stick.note + ' ' + note;
  if (id === 'vinyl') note = t('Клей нужен для LVT, замковый SPC кладут без него.') + ' ' + note;
  if (byRooms) plinthLines(id, up(rooms.reduce((s, r) => s + 2 * (r.l + r.w), 0))).forEach(([n, v]) => add(t(n), v));
  if (PRICES[id] > 0) add(t('Материал примерно'), `${fmt(total * PRICES[id], 0)} ₸`);
  return { area, total, rooms, lines, note, count, weight, glue: stick.lines[0]?.[1] ?? '', caption: t('Нужно материала') };
}
// Все покрытия по тем же размерам. Нажали на строку: она открывается в подробном расчёте
function compare() {
  const box = $('allRows'), focus = box.contains(document.activeElement) && document.activeElement.dataset.id, now = $('fCover').value;
  const rows = Object.keys(COVERS).map(id => [id, estimate(id)]);
  $('all').hidden = !rows[0][1]; if (!rows[0][1]) return;
  const cell = (label, v) => `<td data-label="${t(label)}">${v || '–'}</td>`;
  box.innerHTML = rows.map(([id, e]) => `<tr${id === now ? ' class="on"' : ''}><th scope="row"><button type="button" data-id="${id}" aria-pressed="${id === now}">${COVERS[id].name}</button></th>${cell('Материал', t('{0} м²', fmt(e.total)))}${cell('Рулоны или штуки', e.count)}${cell('Клей', e.glue)}${cell('Вес рулонов', e.weight)}</tr>`).join('');
  if (focus) box.querySelector(`[data-id=${focus}]`).focus({ preventScroll: true });
}
$('allRows').onclick = e => { const id = e.target.closest('tr')?.querySelector('button').dataset.id; if (id) { $('fCover').value = id; calculate(); } };
function calculate() {
  document.querySelectorAll('#rooms input[inputmode]').forEach(i => i.setAttribute('aria-invalid', !good(num(i.value), 1000)));
  $('fArea').setAttribute('aria-invalid', !good(num($('fArea').value), 1e6));
  const e = estimate();
  $('caption').textContent = e ? e.caption : t('Проверьте размеры');
  $('total').textContent = e ? t('{0} м²', fmt(e.total)) : t('– м²');
  $('lines').innerHTML = e ? e.lines.map(([n, v]) => `<div><dt>${n}</dt><dd>${v}</dd></div>`).join('') : '';
  $('aboutGlue').hidden = !e || !GLUE_OF[$('fCover').value];
  $('detail').textContent = e ? e.note : t('Проверьте размеры: числа от 0,1 до 1000, например 4,5.');
  compare();
  const text = inRussian(() => message(estimate()));
  $('mail').href = `mailto:${MAIL}?subject=${encodeURIComponent(inRussian(() => t('Заявка на расчёт: {0}', toRu(objectName(), 'Офис'))))}&body=${encodeURIComponent(text.replaceAll('*', '') + '\nТелефон: ')}`;
  return e && text;
}
const objectName = () => OBJECTS[$('fObject').value]?.name ?? t('Другой объект');
function roomRu(name) { // «Room 3» → «Помещение 3»
  const n = name.match(/\d+/)?.[0];
  return n && name === roomName(n) ? `Помещение ${n}` : toRu(name);
}
const roomName = n => { const was = inRussian.on; inRussian.on = false; const s = t('Помещение {0}', n); inRussian.on = was; return s; };
function message(e) {
  const id = $('fCover').value, k = COVERS[id], city = $('fCity').value.trim(), name = $('fName').value.trim();
  const look = id === state.cover ? ` (${low(toRu(k.tones[state.tone][0], 'Под дерево'))}${k.lays.length > 1 ? ', ' + low(toRu(LAYS[state.lay])) : ''})` : '';
  const need = toRu($('fNeed').value), own = id === state.cover;
  return letter('Здравствуйте! Пишу с сайта KA&RA, нужен расчёт пола.',
    ['Объект', `Тип: ${toRu(objectName(), 'Офис')}`, city && `Город: ${toRu(city)}`, `Этап: ${toRu($('fStage').value)}`, e && `Площадь: ${fmt(e.area)} м²`],
    ['Покрытие', k ? toRu(k.name) + look : 'Нужна помощь с выбором', own && `Посмотреть этот пол: ${withLook(location.href.split(/[?#]/)[0] + '?lang=ru')}#pol=${floorCode()}`],
    ['Помещения', ...(e ? e.rooms.map(r => `${roomRu(r.name)}: ${fmt(r.l, 2)} × ${fmt(r.w, 2)} м`) : [])],
    ['Расчёт с сайта', e && k && `Материала с запасом: ${fmt(e.total)} м²`, ...(e && k ? e.lines.slice(1).map(([n, v]) => `${n}: ${v}`) : [])],
    ['Сколько нужно по каждому покрытию', ...(e && !k ? Object.keys(COVERS).map(c => [c, estimate(c)]).map(([c, v]) => `${toRu(COVERS[c].name)}: ${fmt(v.total)} м²${v.count ? ', ' + v.count : ''}${v.glue ? ', клей ' + v.glue : ''}`) : [])],
    ['Что нужно', need, `Когда: ${low(toRu($('fWhen').value))}`, `Подскажите, пожалуйста: ${need === 'Только укладка' ? 'цену укладки и когда сможете начать' : 'цену за м², наличие и срок доставки' + (need === 'Только материал' ? '' : ', цену укладки')}.`],
    ['Комментарий', $('fNote').value.trim()],
    ['Контакты', `Имя или компания: ${name}`, 'Когда удобно позвонить: ']);
}
function drawRooms(focus) {
  $('rooms').replaceChildren(...calc.rooms.map((r, i) => {
    const row = document.createElement('div');
    row.className = 'room-row';
    [['name', 'Помещение'], ['l', 'Длина, м'], ['w', 'Ширина, м']].forEach(([key, label]) => {
      const f = document.createElement('input');
      f.id = `room-${i}-${key}`; f.value = r[key]; f.setAttribute('aria-label', t('{0}, строка {1}', t(label), i + 1));
      if (key !== 'name') f.inputMode = 'decimal';
      f.oninput = () => { r[key] = f.value; };
      row.append(f);
    });
    const x = document.createElement('button');
    x.type = 'button'; x.textContent = '×'; x.disabled = calc.rooms.length < 2;
    x.setAttribute('aria-label', t('Удалить помещение, строка {0}', i + 1));
    x.onclick = () => { calc.rooms.splice(i, 1); drawRooms(); $('add').focus(); };
    row.append(x);
    return row;
  }));
  if (focus) $(`room-${calc.rooms.length - 1}-l`).focus();
  calculate();
}
function setMode(mode) {
  calc.mode = mode;
  buttons($('mode'), [['rooms', t('По помещениям')], ['area', t('Знаю площадь')]], mode, setMode);
  $('byRooms').hidden = mode !== 'rooms'; $('byArea').hidden = mode !== 'area';
  calculate();
}
$('add').onclick = () => { calc.rooms.push({ name: roomName(calc.rooms.length + 1), l: '6', w: '4' }); drawRooms(true); };
$('fObject').innerHTML = Object.entries(OBJECTS).map(([id, o]) => `<option value="${id}">${o.name}</option>`).join('') + '<option value="other">' + t('Другой объект') + '</option>';
$('fCover').innerHTML = Object.entries(COVERS).map(([id, k]) => `<option value="${id}">${k.name}</option>`).join('') + '<option value="help">' + t('Помогите выбрать') + '</option>';
$('form').addEventListener('input', calculate);
$('form').addEventListener('submit', e => {
  e.preventDefault();
  const text = calculate();
  if (!text) { [...document.querySelectorAll('#form [aria-invalid=true]')].find(i => i.offsetParent)?.focus(); return; }
  window.open(wa(text), '_blank', 'noopener');
});

/* ---------- Карточки ---------- */
for (const [id, k] of Object.entries(COVERS)) {
  const a = document.createElement('article');
  a.innerHTML = `<canvas width="560" height="420" aria-hidden="true"></canvas><h3>${k.name}</h3><p>${k.text}</p>${ROLLS[id] ? `<small>${t('Класс КМ2, рулон 2 × {0} м', ROLLS[id].m)}</small>` : ''}<button type="button">${t('Примерить')}</button>`;
  shots.then(() => paint(a.querySelector('canvas'), k.demo[0], k.tones[k.demo[1]][1], 48));
  a.querySelector('button').onclick = () => { state.object = k.object; setCover(id, ...k.demo); go('top'); };
  $('cards').append(a);
}
$('cards').insertAdjacentHTML('beforeend', `<article class="extra"><h3>${t('И всё для укладки')}</h3><ul>${['Грунтовка и клей', 'Сварочный шнур для швов', 'Плинтус и профили', 'Профили для завода линолеума на стену'].map(x => `<li>${t(x)}</li>`).join('')}</ul></article>`);

/* ---------- Слои ---------- */
let layersRun = 0;
function showLayers(id) { // слои плавно раздвигаются
  buttons($('tabs'), Object.keys(LAYERS).map(k => [k, COVERS[k].name]), id, showLayers);
  $('layerText').textContent = LAYERS[id].text;
  const run = ++layersRun, t0 = performance.now();
  drawLayers(id, 34);
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const step = now => { if (run !== layersRun) return; const t = Math.min(1, Math.max(0, now - t0) / 900); drawLayers(id, 34 * (1 - (1 - t) ** 4)); if (t < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
// Фактура слоя: доски, ворс или крошка с тех же снимков
const faces = new Map();
function face(name, color, i, id) {
  if (!SHOT.wood) return ''; const key = id + i;
  if (!faces.has(key)) {
    const c = document.createElement('canvas'); c.width = c.height = 420; const wood = id === 'hetero' ? i === 1 : id === 'vinyl' && i === 2;
    if (wood) paint(c, 'deck', color, 52); else if (id === 'raised' && !i) paint(c, 'tile', color, 54); else cover(c.getContext('2d'), 'chip', color, 0, 0, 420, 420, 420);
    faces.set(key, c.toDataURL('image/jpeg', .85));
  }
  return faces.get(key);
}
function drawLayers(id, gap) {
  const d = LAYERS[id], X = 20, A = 170, B = 62; // A,B: половины ромба
  const sum = d.list.reduce((s, l) => s + l[2], 0) + gap * (d.list.length - 1) + (d.legs ? 110 : 0);
  let y = (430 - sum - B * 2) / 2 + B, out = [];
  d.list.forEach(([name, color, t], i) => {
    const cx = X + A, skin = face(name, color, i, id), clear = i === 0 && id !== 'homo' && id !== 'raised' || id === 'vinyl' && i === 1;
    out.push(`<path d="M${cx - A} ${y}L${cx} ${y + B}V${y + B + t}L${cx - A} ${y + t}z" fill="${shade(color, .78)}"/><path d="M${cx + A} ${y}L${cx} ${y + B}V${y + B + t}L${cx + A} ${y + t}z" fill="${shade(color, .6)}"/><path d="M${cx} ${y - B}L${cx + A} ${y}L${cx} ${y + B}L${cx - A} ${y}z" fill="${color}"/>${skin ? `<image href="${skin}" width="420" height="420" preserveAspectRatio="none" opacity="${clear ? .35 : 1}" transform="matrix(${A / 420} ${-B / 420} ${A / 420} ${B / 420} ${cx - A} ${y})"/>` : ''}${clear ? `<path d="M${cx - A * .45} ${y - B * .1}L${cx + A * .1} ${y - B * .8}L${cx + A * .34} ${y - B * .62}L${cx - A * .22} ${y + B * .12}z" fill="#fff" opacity=".35"/>` : ''}
      <path d="M${cx + A - 14} ${y + t / 2}H${cx + A + 26}" stroke="#ef9a26" stroke-width="3"/>` + label(name, cx + A + 36, y + t / 2));
    y += t + gap;
  });
  if (d.legs) {
    const cx = X + A, base = y - gap;
    const leg = (x, yy) => `<path d="M${x - 5} ${yy}h10v84h-10z" fill="#9fabb5"/><path d="M${x + 1} ${yy}h4v84h-4z" fill="#6d7a85"/><path d="M${x - 20} ${yy + 84}h40v7h-40z" fill="#c3ccd3"/><path d="M${x - 9} ${yy + 24}h18v9h-18z" fill="#ef9a26"/>`;
    out.unshift(leg(cx, base - B + 20) + leg(cx - A + 16, base) + leg(cx + A - 16, base));
    out.push(leg(cx, base + B - 6) + `<path d="M${cx + A} ${base + 60}h26" stroke="#ef9a26" stroke-width="3"/>` + label(t('Стальные стойки с регулировкой'), cx + A + 36, base + 60));
  }
  $('layerList').innerHTML = [...d.list, ...(d.legs ? [[t('Стальные стойки с регулировкой'), '#9fabb5']] : [])].map(([n, c]) => `<li><i style="background:${c}"></i>${n}</li>`).join('');
  $('layers').innerHTML = `<title id="layersTitle">${t('{0}: слои сверху вниз', COVERS[id].name)}</title>` + out.join('');
}
function label(text, x, y) {
  const lines = text.split(' ').reduce((a, w) => { (a[a.length - 1] + ' ' + w).length > 21 && a[a.length - 1] ? a.push(w) : a[a.length - 1] = (a[a.length - 1] + ' ' + w).trim(); return a; }, ['']);
  return `<text fill="#fff" x="${x}" y="${y + 6 - (lines.length - 1) * 10}">${lines.map((l, i) => `<tspan x="${x}" dy="${i ? 20 : 0}">${l}</tspan>`).join('')}</text>`;
}

$('year').textContent = new Date().getFullYear();
const phone = matchMedia('(max-width:640px)');
const fitLayers = () => $('layers').setAttribute('viewBox', phone.matches ? '0 0 380 400' : '0 0 640 430');
phone.addEventListener('change', fitLayers); fitLayers();
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); showLayers('hetero'); } }, { threshold: .4 }).observe($('layers'));
showLayers('hetero');
{ // открыли ссылку на готовый пол
  const [o, c, t, l] = sharedFloor();
  if (Object.hasOwn(OBJECTS, o) && Object.hasOwn(COVERS, c ?? '') && /^\d+$/.test(t) && COVERS[c].tones[t] && COVERS[c].lays.includes(l)) Object.assign(state, { object: o, cover: c, tone: +t, lay: l });
}
const floorCode = () => [state.object, state.cover, state.tone, state.lay].join('.');
$('share').onclick = e => shareFloor(floorCode(), e.currentTarget);
if (kept) Object.assign(state, kept.state);
render();
if (kept) { calc.rooms = kept.rooms.map(r => ({ ...r, name: relang(r.name) })); keptFields(); }
drawRooms();
setMode(kept?.mode ?? 'rooms');
