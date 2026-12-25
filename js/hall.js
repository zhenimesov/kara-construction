'use strict';
/* Спортзал с разметкой: размеры зала → линии по правилам, цвета нажатием на пол, расчёт материала.
   Размеры в метрах. Баскетбол: правила FIBA 2026 (28×15, до препятствий 2 м). Волейбол: FIVB (18×9, свободная зона от 3 м).
   Мини-футбол: 40×20, допускается от 25×16. Бадминтон: 13,4×6,1. */
const HALL_COLORS = [['Синий', '#2f6fae'], ['Зелёный', '#3b8a5e'], ['Под дерево', '#c98f52'], ['Терракота', '#b9573a'], ['Бирюзовый', '#4f8f94'], ['Серый', '#aab3b9'], ['Оранжевый', '#ef9a26'], ['Красный', '#c8372d'], ['Жёлтый', '#f2cf3b'], ['Белый', '#ffffff'], ['Чёрный', '#17212b']];
const SPORTS = {
  b: { name: 'Баскетбол', lines: 'Линии баскетбола', size: [28, 15], free: 2, zone: 'Зоны под кольцом', circle: 1.8 },
  f: { name: 'Мини-футбол', lines: 'Линии мини-футбола', size: [40, 20], zone: 'Штрафные площади', circle: 3 },
  v: { name: 'Волейбол', lines: 'Линии волейбола', size: [18, 9], free: 3, zone: 'Передняя зона у сетки' },
  d: { name: 'Бадминтон', lines: 'Линии бадминтона', size: [13.4, 6.1], zone: 'Передняя зона у сетки' },
};
const hall = { l: '30', w: '18', on: ['b'], play: 'b', fill: { outer: 1, court: 2, zone: 0, circle: 6 }, line: { b: 9, f: 7, v: 10, d: 8 }, part: 'court', touched: false, mark: false, mode: 'plan', engine: null };
const MARGIN = 1; // ближе метра к стене линии не ставим

const hallSize = () => { const a = num(hall.l), b = num(hall.w); return good(a, 100) && good(b, 100) && Math.min(a, b) >= 6 ? { L: Math.max(a, b), W: Math.min(a, b) } : null; };
// Какая площадка встанет в зал: полная, впритык к стенам или уменьшенная
function fit(id, { L, W }) {
  const s = SPORTS[id], [l, w] = s.size, side = Math.min((L - l) / 2, (W - w) / 2);
  if (side >= MARGIN - 1e-9) return { l, w, k: 1, side, state: s.free && side < s.free - 1e-9 ? 'tight' : 'full' };
  if (id === 'f') {
    const a = Math.min(l, L - 2), b = Math.min(w, W - 2);
    if (a >= 25 && b >= 16 && a > b) return { l: a, w: b, k: 1, state: 'allowed' };
  }
  const k = Math.min((L - 2 * MARGIN) / l, (W - 2 * MARGIN) / w);
  return k >= .5 ? { l: l * k, w: w * k, k, state: 'small' } : { state: 'none' };
}
const n3 = v => +v.toFixed(3);
const rect = (l, w) => `M${n3(-l / 2)} ${n3(-w / 2)}H${n3(l / 2)}V${n3(w / 2)}H${n3(-l / 2)}Z`;
const ring = r => `M${n3(-r)} 0A${n3(r)} ${n3(r)} 0 1 1 ${n3(r)} 0A${n3(r)} ${n3(r)} 0 1 1 ${n3(-r)} 0Z`;
const penalty = (s, f) => { const x = s * f.l / 2, r = 6 * f.k, g = 1.5 * f.k, a = s > 0 ? 0 : 1; return `M${n3(x)} ${n3(-g - r)}A${n3(r)} ${n3(r)} 0 0 ${a} ${n3(x - s * r)} ${n3(-g)}V${n3(g)}A${n3(r)} ${n3(r)} 0 0 ${a} ${n3(x)} ${n3(g + r)}`; };
const LINES = {
  b(f) {
    const { l, w, k } = f; let d = rect(l, w) + `M0 ${n3(-w / 2 - .15 * k)}V${n3(w / 2 + .15 * k)}` + ring(1.8 * k);
    for (const s of [-1, 1]) {
      const e = s * l / 2, ft = e - s * 5.8 * k, y = 2.45 * k, bx = e - s * 1.575 * k, ty = w / 2 - .9 * k, tx = bx - s * Math.sqrt((6.75 * k) ** 2 - ty ** 2), a = s > 0 ? 0 : 1, no = 1.25 * k, q = e - s * 1.2 * k;
      d += `M${n3(e)} ${n3(-y)}H${n3(ft)}V${n3(y)}H${n3(e)}M${n3(ft)} ${n3(-1.8 * k)}A${n3(1.8 * k)} ${n3(1.8 * k)} 0 0 ${a} ${n3(ft)} ${n3(1.8 * k)}`
        + `M${n3(e)} ${n3(-ty)}H${n3(tx)}A${n3(6.75 * k)} ${n3(6.75 * k)} 0 0 ${a} ${n3(tx)} ${n3(ty)}H${n3(e)}M${n3(q)} ${n3(-no)}H${n3(bx)}A${n3(no)} ${n3(no)} 0 0 ${a} ${n3(bx)} ${n3(no)}H${n3(q)}`;
    }
    return d;
  },
  v: ({ l, w, k }) => rect(l, w) + [-3, 0, 3].map(x => `M${n3(x * k)} ${n3(-w / 2)}V${n3(w / 2)}`).join(''),
  f: f => rect(f.l, f.w) + `M0 ${n3(-f.w / 2)}V${n3(f.w / 2)}` + ring(3 * f.k) + [-1, 1].map(s => penalty(s, f) + [6, 10].map(m => `M${n3(s * (f.l / 2 - m * f.k) - .1)} 0h.2`).join('')).join(''),
  d({ l, w, k }) {
    const y = 2.59 * k; let d = rect(l, w) + `M${n3(-l / 2)} ${n3(-y)}H${n3(l / 2)}M${n3(-l / 2)} ${n3(y)}H${n3(l / 2)}`;
    for (const s of [-1, 1]) d += `M${n3(s * 1.98 * k)} ${n3(-w / 2)}V${n3(w / 2)}M${n3(s * (l / 2 - .76 * k))} ${n3(-w / 2)}V${n3(w / 2)}M${n3(s * 1.98 * k)} 0H${n3(s * l / 2)}`;
    return d;
  },
};
// Цветные зоны берём у главной площадки, чтобы они не перекрывали друг друга
function plan() {
  const size = hallSize(); if (!size) return null;
  const { L, W } = size, fits = Object.fromEntries(hall.on.map(id => [id, fit(id, size)]));
  const main = Object.keys(SPORTS).find(id => fits[id]?.k), parts = [{ id: 'outer', name: main ? 'Пол вокруг площадки' : 'Весь пол', d: rect(L, W), area: L * W }];
  if (main) {
    const f = fits[main], s = SPORTS[main], k = f.k, court = f.l * f.w; let d, zone;
    if (main === 'b') { const x = f.l / 2; zone = 2 * 4.9 * 5.8 * k * k; d = [-1, 1].map(q => `M${n3(q * x)} ${n3(-2.45 * k)}H${n3(q * (x - 5.8 * k))}V${n3(2.45 * k)}H${n3(q * x)}Z`).join(''); }
    else if (main === 'f') { zone = (Math.PI * 36 + 2 * 3 * 6) * k * k; d = [-1, 1].map(q => penalty(q, f) + 'Z').join(''); }
    else { const x = (main === 'v' ? 3 : 1.98) * k; zone = 2 * x * f.w; d = rect(2 * x, f.w); }
    const circle = s.circle ? Math.PI * (s.circle * k) ** 2 : 0;
    parts[0].area -= court;
    parts.push({ id: 'court', name: 'Площадка', d: rect(f.l, f.w), area: court - zone - circle }, { id: 'zone', name: s.zone, d, area: zone });
    if (circle) parts.push({ id: 'circle', name: 'Центральный круг', d: ring(s.circle * k), area: circle });
  }
  const lines = Object.keys(SPORTS).filter(id => fits[id]?.k).reverse().map(id => ({ id: 'line-' + id, sport: id, name: SPORTS[id].lines, d: LINES[id](fits[id]) }));
  return { L, W, fits, main, parts, lines };
}
const colorOf = id => id.startsWith('line-') ? hall.line[id[5]] : hall.fill[id];
function fitNote(id, f, { L, W }) {
  const m = v => fmt(v, 1), walls = f.k ? ' ' + t('До стен {0} м по длине и {1} м по ширине.', m((L - f.l) / 2), m((W - f.w) / 2)) : '';
  const s = SPORTS[id], [l, w] = s.size.map(m);
  return { full: () => t('Полный размер {0} × {1} м.', l, w), tight: () => t('Полный размер {0} × {1} м, но для матчей по правилам нужно {2} м свободного пола со всех сторон.', l, w, m(s.free)), allowed: () => t('Площадка {0} × {1} м, правила это разрешают.', m(f.l), m(f.w)),
    small: () => t('Полная {0} × {1} м не помещается, нарисовали уменьшенную {2} × {3} м.', l, w, m(f.l), m(f.w)), none: () => t('В этот зал не помещается.') }[f.state]() + walls;
}
function hallEstimate(p) {
  const cut = strips(p.L, p.W, ROLLS.sport.m), area = p.L * p.W, total = up(cut.area * 1.03);
  const paint = [...document.querySelectorAll('#plan [data-line]')].reduce((s, e) => { try { return s + e.getTotalLength(); } catch { return s; } }, 0); // раздел скрыт: длину посчитаем, когда откроют
  const roll = rolls('sport', total, cut.pieces), stick = glueLines('sport', area);
  return { total, note: roll.note + ' ' + stick.note, lines: [['Площадь зала', t('{0} м²', fmt(area))], ...roll.lines, cut.weld && ['Сварочный шнур', t('около {0} м', fmt(up(cut.weld * 1.05)))], ...stick.lines, ...plinthLines('sport', up(2 * (p.L + p.W))),
    paint && ['Линии разметки', t('около {0} м', fmt(up(paint), 0))], PRICES.sport > 0 && ['Материал примерно', `${fmt(total * PRICES.sport, 0)} ₸`]].filter(Boolean) };
}
const hallCode = () => [`${num(hall.l)}x${num(hall.w)}`, hall.on.join(''), Object.values(hall.fill).join('-'), Object.values(hall.line).join('-')].join('_');
const hallLink = () => withLook(location.href.split(/[?#]/)[0] + '?lang=ru') + '#zal=' + hallCode();
function drawHall() {
  const p = plan(), svg = $('plan');
  ['hallL', 'hallW'].forEach(id => $(id).setAttribute('aria-invalid', !p));
  document.querySelectorAll('#hallPresets button').forEach(b => b.setAttribute('aria-pressed', b.dataset.size === `${hall.l}x${hall.w}`));
  document.querySelectorAll('#hallSports button').forEach(b => b.setAttribute('aria-pressed', hall.on.includes(b.dataset.sport)));
  ['hallOut', 'stage', 'fits', 'paintBox'].forEach(id => { $(id).hidden = !p; }); $('hallError').hidden = !!p;
  if (!p) return;
  const all = [...p.parts, ...p.lines];
  if (!all.some(x => x.id === hall.part)) hall.part = p.main ? 'court' : 'outer';
  // Толщина линий и букв в пикселях экрана, поэтому на телефоне всё тоже видно
  const px = (p.L + 3) / Math.max(280, svg.clientWidth || 700), font = 14 * px, pad = font * 1.7;
  svg.setAttribute('viewBox', [-p.L / 2 - pad, -p.W / 2 - pad, p.L + pad * 1.3, p.W + pad * 1.3].map(n3).join(' '));
  const wood = `<defs><pattern id="wood" width="4" height=".6" patternUnits="userSpaceOnUse"><path fill="#c98f52" d="M0 0h4v.6H0z"/><path fill="#bb7f43" d="M0 0h1.6v.2H0zM2.4 .2H4v.2H2.4zM.8 .4h2v.2h-2z"/><path d="M0 0h4M0 .2h4M0 .4h4" stroke="#8a5a28" stroke-opacity=".45" stroke-width=".02"/></pattern></defs>`;
  const fill = id => HALL_COLORS[colorOf(id)][0] === 'Под дерево' ? 'url(#wood)' : HALL_COLORS[colorOf(id)][1];
  svg.innerHTML = wood + `<title>${t('План зала с разметкой')}</title>`
    + p.parts.map(x => `<path data-part="${x.id}" d="${x.d}" fill="${fill(x.id)}"/>`).join('')
    + p.lines.map(x => `<path data-part="${x.id}" d="${x.d}" fill="none" stroke="#000" stroke-opacity="0" stroke-width="${n3(9 * px)}"/><path data-line="${x.sport}" d="${x.d}" fill="none" stroke="${HALL_COLORS[colorOf(x.id)][1]}" stroke-width="${n3(Math.max(.05, 2 * px))}" pointer-events="none"/>`).join('')
    + `<path data-mark="1" d="${all.find(x => x.id === hall.part).d}" fill="none" stroke="#ffb648" stroke-width="${n3(3 * px)}" stroke-dasharray="${n3(7 * px)} ${n3(5 * px)}" pointer-events="none"/>`
    + `<g fill="#ffffff" font-family="Montserrat,Arial,sans-serif" font-weight="600" font-size="${n3(font)}" text-anchor="middle" pointer-events="none"><text x="0" y="${n3(-p.W / 2 - font * .5)}">${t('{0} м', fmt(p.L, 2))}</text><text transform="translate(${n3(-p.L / 2 - font * .5)} 0) rotate(-90)">${t('{0} м', fmt(p.W, 2))}</text></g>`;
  $('fits').innerHTML = hall.on.map(id => `<li><b>${t(SPORTS[id].name)}</b>${fitNote(id, p.fits[id], p)}</li>`).join('');
  const focus = document.activeElement?.closest?.('#parts,#paints')?.id, chosen = all.find(x => x.id === hall.part);
  $('parts').innerHTML = all.map(x => `<button type="button" data-part="${x.id}" aria-pressed="${x.id === hall.part}"><i style="background:${HALL_COLORS[colorOf(x.id)][1]}"></i>${t(x.name)}</button>`).join('');
  $('paintName').textContent = `${t(chosen.name)}: ${low(t(HALL_COLORS[colorOf(hall.part)][0]))}`;
  $('paints').innerHTML = HALL_COLORS.map(([n, c], i) => `<button type="button" data-color="${i}" style="--c:${c}" aria-pressed="${i === colorOf(hall.part)}" aria-label="${t(n)}" title="${t(n)}"></button>`).join('');
  if (focus) $(focus).querySelector('[aria-pressed=true]')?.focus({ preventScroll: true });
  hall.engine?.set(p);
  const e = hallEstimate(p);
  $('hallTotal').textContent = t('{0} м²', fmt(e.total));
  $('hallLines').innerHTML = e.lines.map(([n, v]) => `<div><dt>${t(n)}</dt><dd>${v}</dd></div>`).join('');
  $('hallNote').textContent = e.note;
  $('hallAreas').innerHTML = p.parts.map(x => `<div><dt><i style="background:${HALL_COLORS[colorOf(x.id)][1]}"></i>${t(x.name)}</dt><dd>${t('{0} м²', fmt(x.area))}</dd></div>`).join('');
}
const hallMessage = () => inRussian(() => {
  const p = plan(), e = hallEstimate(p), tone = id => low(HALL_COLORS[colorOf(id)][0]);
  return letter('Здравствуйте! Пишу с сайта KA&RA, нужен пол в спортзал с разметкой.',
    ['Зал', `Размер: ${fmt(p.L, 2)} × ${fmt(p.W, 2)} м`, `План зала: ${hallLink()}`],
    ['Расчёт с сайта', `Спортивный линолеум с запасом: ${fmt(e.total)} м²`, ...e.lines.map(([n, v]) => `${n}: ${v}`)],
    ['Разметка', ...hall.on.map(id => `${SPORTS[id].name}. ${fitNote(id, p.fits[id], p)}`)],
    ['Цвета', ...p.parts.map(x => `${x.name}: ${tone(x.id)}, ${fmt(x.area)} м²`), ...[...p.lines].reverse().map(x => `${x.name}: ${tone(x.id)}`)],
    ['Что нужно', 'Материал, укладка или всё вместе: ', 'Когда нужно: ', 'Подскажите, пожалуйста: цену за м², срок доставки, цену укладки и разметки.'],
    ['Контакты', 'Имя и компания: ', 'Город и адрес объекта: ', 'Когда удобно позвонить: ']);
});
function savePlan() {
  const svg = $('plan').cloneNode(true), [, , w, h] = svg.getAttribute('viewBox').split(' ').map(Number), W = 2000, H = Math.round(W * h / w);
  svg.querySelector('[data-mark]').remove(); svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); svg.setAttribute('width', W); svg.setAttribute('height', H);
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H; x.fillStyle = '#0c1b2a'; x.fillRect(0, 0, W, H); x.drawImage(img, 0, 0, W, H);
    const a = document.createElement('a'); a.download = `sportzal-${num(hall.l)}x${num(hall.w)}.png`; a.href = c.toDataURL('image/png'); a.click();
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
}
{ // открыли ссылку на готовый зал
  const m = /^#zal=(\d+(?:\.\d+)?)x(\d+(?:\.\d+)?)_([bfvd]*)_([\d-]+)_([\d-]+)$/.exec(location.hash);
  const take = (o, s) => s.split('-').forEach((v, i) => { const k = Object.keys(o)[i]; if (k && HALL_COLORS[v]) o[k] = +v; });
  if (m) {
    hall.l = fmt(+m[1], 2); hall.w = fmt(+m[2], 2); hall.on = Object.keys(SPORTS).filter(id => m[3].includes(id)); hall.play = hall.on[0]; hall.touched = true;
    take(hall.fill, m[4]); take(hall.line, m[5]);
    addEventListener('load', () => $('hall').scrollIntoView({ behavior: 'instant' }));
  }
}
$('hallL').value = hall.l; $('hallW').value = hall.w;
$('hallSports').innerHTML = Object.entries(SPORTS).map(([id, s]) => `<button type="button" data-sport="${id}">${t(s.name)}</button>`).join('');
$('hall').addEventListener('input', e => { const k = { hallL: 'l', hallW: 'w' }[e.target.id]; if (k) { hall[k] = e.target.value; hall.touched = true; drawHall(); } });
$('hall').addEventListener('click', e => {
  const b = e.target.closest('[data-size],[data-sport],[data-part],[data-color]'); if (!b) return;
  const { size, sport, part, color } = b.dataset; hall.touched = true;
  if (size) { [hall.l, hall.w] = size.split('x'); $('hallL').value = hall.l; $('hallW').value = hall.w; }
  if (sport) { hall.on = Object.keys(SPORTS).filter(id => (id === sport) !== hall.on.includes(id)); hall.play = hall.on.includes(sport) ? sport : hall.on[0]; } // сетку ставим, только если волейбол или бадминтон выбрали последним
  if (part) { hall.part = part; hall.mark = true; }
  if (color) hall.part.startsWith('line-') ? hall.line[hall.part[5]] = +color : hall.fill[hall.part] = +color;
  drawHall();
});
$('hallSend').onclick = () => window.open(wa(hallMessage()), '_blank', 'noopener');
$('hallSave').onclick = savePlan;
/* ---------- Пол зала на холсте: 1 единица = 1 метр. zoom: во сколько раз уменьшен план, фактура остаётся настоящего размера ---------- */
function hallPaint(c, p, zoom = 1) {
  const boards = hallPaint.boards ??= (() => {
    const b = document.createElement('canvas'), x = b.getContext('2d'), r = random(5); b.width = 800; b.height = 480;
    for (let y = 0, j = 0; y < 480; y += 16, j++) for (let u = -200 * (j * .37 % 1); u < 800; u += 200) { x.save(); x.translate(u, y); x.beginPath(); x.rect(0, 0, 200, 16); x.clip(); plank(x, 200, 16, '#c98f52', r); x.restore(); }
    return b;
  })();
  const wood = c.createPattern(boards, 'repeat'), all = new Path2D(rect(200, 200)); wood.setTransform(new DOMMatrix().scale(.01 / zoom));
  p.parts.forEach((x, i) => { const [n, color] = HALL_COLORS[colorOf(x.id)]; c.fillStyle = n === 'Под дерево' ? wood : color; c.fill(i ? new Path2D(x.d) : all); });
  if (SHOT.chip) { c.save(); const g = c.createPattern(SHOT.chip, 'repeat'); g.setTransform(new DOMMatrix().scale(1.6 / 512 / zoom)); c.globalCompositeOperation = 'hard-light'; c.globalAlpha = .6; c.fillStyle = g; c.fill(all); c.restore(); }
  c.lineWidth = zoom === 1 ? Math.max(.09, p.L / 330) : .06 / zoom; c.lineJoin = 'miter'; p.lines.forEach(x => { c.strokeStyle = HALL_COLORS[colorOf(x.id)][1]; c.stroke(new Path2D(x.d)); });
  if (hall.mark) { const m = [...p.parts, ...p.lines].find(x => x.id === hall.part); c.strokeStyle = '#ffb648'; c.lineWidth *= 1.6; c.setLineDash([.55, .35]); if (m) c.stroke(new Path2D(m.d)); c.setLineDash([]); }
}

/* ---------- Виды: живое, 3D, план ---------- */
const pickPart = part => { hall.part = part; hall.mark = hall.touched = true; drawHall(); };
// Живой зал просчитан заранее, его размеры не меняются. Кладём туда половину площадки так, чтобы кольцо и ворота стояли на месте
function liveFit(p) {
  const f = p.main ? p.fits[p.main] : { l: p.L, w: p.W, k: 1 }, zoom = Math.min(.66 / f.k, 4.95 / (f.w / 2));
  return { zoom, x0: 1.45, z0: -1.5 + f.l / 2 * zoom }; // точка (0, 0) плана в комнате
}
function openLive() {
  const probe = document.createElement('canvas').getContext('2d');
  const view = startLive({
    holder: $('stage'), key: s => JSON.stringify([s.p.L, s.p.W, hall.on, hall.fill, hall.line, hall.mark && hall.part]),
    draw({ p }, c, m, [left, top]) { const { zoom, x0, z0 } = liveFit(p), k = zoom * m; c.setTransform(0, k, k, 0, (x0 - left) * m, (z0 - top) * m); hallPaint(c, p, zoom); c.setTransform(1, 0, 0, 1, 0, 0); },
    pick(x, z) {
      const p = plan(); if (!p) return; const { zoom, x0, z0 } = liveFit(p), u = (z - z0) / zoom, v = (x - x0) / zoom; probe.lineWidth = .3 / zoom;
      pickPart(([...p.lines].reverse().find(l => probe.isPointInStroke(new Path2D(l.d), u, v)) ?? [...p.parts].reverse().find(l => probe.isPointInPath(new Path2D(l.d), u, v)) ?? p.parts[0]).id);
    },
    lost: () => { hall.engine = null; setHallView('3d'); },
  });
  return view && { set: p => view.set({ object: 'sport', p }), stop: view.stop, turn: view.turn };
}
let hallTry = 0;
async function setHallView(mode) {
  const n = ++hallTry; hall.mode = mode; roomNote('', $('stage'));
  document.querySelectorAll('#hallMode button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
  $('hallHint').hidden = mode === 'plan'; $('hallAbout').hidden = mode !== 'live'; $('stage').classList.toggle('in3d', mode !== 'plan' && hall.kind === mode && !!hall.engine);
  if (mode === 'plan' || hall.kind === mode && hall.engine) return;
  const slow = setTimeout(() => roomNote('Загружаем зал…', $('stage')), 250);
  try { if (mode === 'live') await add('js/live.js'); else { await add('js/three.min.js'); await add('js/toon.js'); await add('js/hall3d.js'); } }
  catch { if (n === hallTry) { setHallView('plan'); roomNote('Не загрузилось. Проверьте интернет и нажмите ещё раз.', $('stage')); } return; } finally { clearTimeout(slow); }
  if (n !== hallTry) return; roomNote('', $('stage')); // уже выбрали другой вид
  hall.engine?.stop(); hall.kind = mode; hall.engine = mode === 'live' ? openLive() : hallEngine($('stage'), pickPart);
  if (!hall.engine) return setHallView(mode === 'live' ? '3d' : 'plan');
  $('stage').classList.add('in3d'); drawHall();
}
$('hallMode').onclick = e => { const b = e.target.closest('button'); if (b) setHallView(b.dataset.mode); };
$('stage').addEventListener('lost', () => { hall.engine = null; setHallView('plan'); });
// Объём включается, когда до раздела долистали: до этого память не занята
function startHall3d() {
  new IntersectionObserver((e, o) => { if (!e.some(x => x.isIntersecting)) return; o.disconnect(); $('hallMode').hidden = false; setHallView('live'); }, { rootMargin: '300px' }).observe($('stage'));
}
let planWidth = 0;
new ResizeObserver(([e]) => { const w = Math.round(e.contentRect.width); if (w && w !== planWidth) { planWidth = w; drawHall(); } }).observe($('plan'));
drawHall();
