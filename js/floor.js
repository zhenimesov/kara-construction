'use strict';
/* Общее для обеих страниц: контакты, рисование пола, кнопки выбора */
const PHONE = '77788889393', MAIL = 'misterpol.kz@gmail.com';
// Два вида 3D: 2 — «Живое» (модели, фактуры и свет со съёмок), 1 — «Макет». Выбирают под комнатой, ссылка ?v=1 открывает макет
let LOOK = (() => { const v = new URLSearchParams(location.search).get('v'); let s; try { if (v) localStorage.setItem('view3d', v); s = localStorage.getItem('view3d'); } catch {} return (v ?? s) === '1' ? 1 : 2; })();
const withLook = url => { const u = new URL(url); u.searchParams.delete('v'); if (LOOK === 1) u.searchParams.set('v', 1); return u.href; };
document.documentElement.classList.add('look' + LOOK);
const $ = id => document.getElementById(id);
const fmt = (n, d = 1) => n.toLocaleString(inRussian.on ? 'ru-RU' : LOCALE, { maximumFractionDigits: d });
const up = n => Math.ceil(n - 1e-9);
const num = v => Number(String(v).replace(LANG === 'en' ? /\s|,(?=\d{3})/g : /\s/g, '').replace(',', '.'));
const good = (v, max) => v >= .1 && v <= max;
// Письмо магазину: приветствие, затем блоки с жирным заголовком (*так* выделяет WhatsApp). Пустые строки пропускаем
const letter = (hello, ...blocks) => [hello, ...blocks.map(([head, ...rows]) => [head && `*${head}*`, ...rows.filter(Boolean)].filter(Boolean)).filter(b => b.length > 1 || b[0]?.[0] !== '*').map(b => b.join('\n'))].join('\n\n');
const wa = text => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
// Анкеты для кнопок «Написать в WhatsApp»: клиент дописывает ответы после двоеточий
const ASK = {
  business: letter('Здравствуйте! Пишу с сайта KA&RA, нужен пол на объект.', ['Об объекте', 'Объект (школа, больница, офис, спортзал):', 'Город и адрес:', 'Площадь, м²:', 'Что сейчас (проект, стройка, ремонт, тендер):'], ['Что нужно', 'Покрытие, если уже выбрали:', 'Материал, укладка или всё вместе:', 'Когда нужно:'], ['Контакты', 'Имя и компания:', 'Когда удобно позвонить:'], ['', 'Проект, ведомость полов или фото пришлю следующим сообщением, если есть.']),
  home: letter('Здравствуйте! Пишу с сайта MisterPol, нужен пол домой.', ['О комнате', 'Какая комната:', 'Размеры или площадь, м²:', 'Что сейчас на полу:'], ['Что нужно', 'Покрытие (ламинат, кварцвинил, линолеум, ковровая плитка):', 'Цвет:', 'Доставка и укладка (да или нет):', 'Когда нужно:'], ['Контакты', 'Имя:', 'Город и адрес:']),
  supply: letter('Здравствуйте! Пишу с сайта KA&RA, нужно снабжение объекта полами.', ['Об объекте', 'Объект:', 'Город и адрес:', 'Площадь, м²:', 'Что сейчас (проект, стройка, ремонт, тендер):'], ['Что нужно', 'Покрытия, если уже известны:', 'Клей, шнур, плинтус (да или нет):', 'Доставка и укладка (да или нет):', 'Когда нужно:'], ['Контакты', 'Имя и компания:', 'Когда удобно позвонить:'], ['', 'Проект или ведомость полов приложу следующим сообщением.']),
  mobile: letter('Здравствуйте! Пишу с сайта KA&RA, нужен съёмный спортивный пол в рулонах.', ['О площадке', 'Вид спорта:', 'Размер площадки или зала, м:', 'Какой пол сейчас:', 'Город:'], ['Что нужно', 'Как часто будете стелить и убирать:', 'К какому числу:', 'Какие соревнования и требования к полу:'], ['Пришлите, пожалуйста', 'Цену и срок поставки', 'Паспорт и сертификат'], ['Контакты', 'Имя и компания:', 'Когда удобно позвонить:']),
  docs: letter('Здравствуйте! Пишу с сайта KA&RA, нужны документы на покрытие.', ['Что прислать', 'Коллекция или артикул:', 'Документы (паспорт, сертификат КМ, гарантия):', 'Объём, м²:'], ['Об объекте', 'Объект и город:', 'К какому числу нужны документы:'], ['Контакты', 'Имя и компания:', 'Почта для документов:']),
};
document.querySelectorAll('[data-ask]').forEach(a => { a.href = wa(ASK[a.dataset.ask]); });
const WOOD = tr([['Светлый дуб', '#d9b98c'], ['Натуральный дуб', '#bd8a55'], ['Орех', '#7d5033'], ['Серый дуб', '#a59c90'], ['Венге', '#46342b']]);

/* ---------- Рисование пола ---------- */
function random(seed) {
  return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
}
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  return 'rgb(' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v * k)))).join() + ')';
}
// Съёмка настоящих материалов (assets/floor, CC0): средний цвет приведён к серому, нужный цвет ложится через hard-light
const SHOT = {}, dyed = new Map();
const shots = Promise.all(['wood', 'chip', 'pile'].map(n => new Promise(ok => {
  const i = new Image(); i.onerror = ok;
  i.onload = () => {
    try { const c = document.createElement('canvas').getContext('2d'); c.drawImage(i, 0, 0, 1, 1); c.getImageData(0, 0, 1, 1); SHOT[n] = i; } catch { /* сайт открыт файлом с диска: остаётся рисунок */ }
    ok();
  };
  i.src = `assets/floor/${n}.jpg`;
})));
function dye(name, color) {
  const key = name + color; let v = dyed.get(key);
  if (!v) {
    const i = SHOT[name]; v = document.createElement('canvas'); v.width = i.width; v.height = i.height;
    const c = v.getContext('2d'); c.fillStyle = color; c.fillRect(0, 0, v.width, v.height);
    c.globalCompositeOperation = 'hard-light'; c.drawImage(i, 0, 0);
    if (dyed.size > 4) dyed.delete(dyed.keys().next().value);
    dyed.set(key, v);
  }
  return v;
}
// Залить фактурой: size — сторона одного снимка на рисунке
function cover(c, name, color, x, y, w, h, size) {
  if (!SHOT[name]) { c.fillStyle = color; c.fillRect(x, y, w, h); return; }
  const v = dye(name, color), p = c.createPattern(v, 'repeat'); p.setTransform(new DOMMatrix().scale(size / v.width));
  c.fillStyle = p; c.fillRect(x, y, w, h);
}
// Доска вдоль оси X с волокнами. Контур задаёт вызывающий код через clip.
function plank(c, len, w, color, r, gap = true) {
  if (SHOT.wood) {
    const sl = Math.min(1024, 128 * len / w), v = r(), flip = r() > .5;
    c.save(); if (flip) { c.translate(len, w); c.rotate(Math.PI); }
    c.drawImage(dye('wood', color), r() * (1024 - sl), Math.floor(r() * 8) * 120 + 1, sl, 118, 0, 0, len, w); c.restore();
    c.fillStyle = v > .5 ? `rgba(255,240,220,${(v - .5) * .22})` : `rgba(30,15,5,${(.5 - v) * .34})`; c.fillRect(0, 0, len, w);
    c.lineWidth = Math.max(.8, w / 60); c.strokeStyle = gap ? 'rgba(20,11,5,.62)' : 'rgba(30,18,8,.3)'; c.strokeRect(0, 0, len, w);
    return;
  }
  c.fillStyle = shade(color, .88 + r() * .24);
  c.fillRect(0, 0, len, w);
  c.lineWidth = Math.max(.7, w / 45);
  for (let i = 0; i < 9; i++) {
    const y = r() * w, a = (r() - .5) * w * .35;
    c.strokeStyle = r() > .3 ? `rgba(50,25,8,${.06 + r() * .13})` : 'rgba(255,240,215,.16)';
    c.beginPath(); c.moveTo(0, y);
    c.bezierCurveTo(len * .3, y + a, len * .65, y - a, len, y + a * .4);
    c.stroke();
  }
  if (gap) { c.strokeStyle = 'rgba(25,14,6,.5)'; c.lineWidth = Math.max(1, w / 16); c.strokeRect(0, 0, len, w); }
}
function boxed(c, x, y, len, w, vertical, color, r) {
  c.save(); c.translate(x, y);
  if (vertical) { c.translate(w, 0); c.rotate(Math.PI / 2); }
  c.beginPath(); c.rect(0, 0, len, w); c.clip();
  plank(c, len, w, color, r); c.restore();
}
// Вкрапления коммерческого линолеума
function specks(c, x, y, w, h, r, n) {
  for (let i = 0; i < n; i++) {
    c.fillStyle = r() > .5 ? 'rgba(255,255,255,.28)' : 'rgba(10,30,50,.16)';
    c.fillRect(x + r() * w, y + r() * h, 1.5 + r() * 3, 1 + r() * 2);
  }
}
function paint(canvas, lay, color, w, second, k = 1) { // k: масштаб крупного рисунка
  const c = canvas.getContext('2d'), W = canvas.width / k, H = canvas.height / k, r = random(77);
  c.setTransform(k, 0, 0, k, 0, 0);
  c.clearRect(0, 0, W, H);
  if (lay === 'deck' || lay === 'sheet') {
    const len = w * 7;
    for (let y = 0, row = 0; y < H; y += w, row++)
      for (let x = -len * ((row * .37) % 1); x < W; x += len) {
        if (lay === 'deck') boxed(c, x, y, len, w, false, color, r);
        else { c.save(); c.translate(x, y); c.beginPath(); c.rect(0, 0, len + 1, w + 1); c.clip(); plank(c, len + 1, w + 1, color, r, false); c.restore(); }
      }
  } else if (lay === 'herring') {
    const n = 5, R = Math.ceil(Math.hypot(W, H) / w / 2) + n * 2;
    c.save(); c.translate(W / 2, H / 2); c.rotate(Math.PI / 4);
    for (let k = -R; k <= R; k++)
      for (let m = -Math.ceil(R / n) - 1; m <= Math.ceil(R / n) + 1; m++) {
        const x = k + 2 * n * m;
        if (Math.abs(x) > R + n) continue;
        boxed(c, x * w, k * w, n * w, w, false, color, r);
        boxed(c, x * w, (k - 2 * n + 1) * w, n * w, w, true, color, r);
      }
    c.restore();
  } else if (lay === 'chevron') {
    const col = w * 3.2;
    for (let i = 0; i * col < W; i++)
      for (let y = -col; y < H + col; y += w * 1.35) {
        c.save();
        if (i % 2) c.transform(1, -1, 0, 1, i * col, y + col); else c.transform(1, 1, 0, 1, i * col, y);
        c.beginPath(); c.rect(0, 0, col, w * 1.35); c.clip();
        plank(c, col, w * 1.35, color, r); c.restore();
      }
  } else if (lay === 'tile' || lay === 'mix') {
    const s = w * 2.6;
    for (let y = 0, j = 0; y < H; y += s, j++)
      for (let x = 0, i = 0; x < W; x += s, i++) {
        const v = lay === 'mix' && r() > .62 ? (r() > .5 ? '#ef9a26' : '#aab5be') : color;
        const lit = .93 + r() * .14;
        if (SHOT.pile) { cover(c, 'pile', v, x, y, s, s, s * 1.5); c.fillStyle = lit > 1 ? `rgba(255,255,255,${lit - 1})` : `rgba(0,0,0,${(1 - lit) * 1.6})`; c.fillRect(x, y, s, s); }
        else { c.fillStyle = shade(v, lit); c.fillRect(x, y, s, s); }
        for (let k = 0; k < 26; k++) {
          c.fillStyle = r() > .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.09)';
          const p = s * k / 26, a = r() * s * .5, l = s * (.3 + r() * .5), t = s / 40;
          (i + j) % 2 ? c.fillRect(x + a, y + p, Math.min(l, s - a), t) : c.fillRect(x + p, y + a, t, Math.min(l, s - a));
        }
        c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 1; c.strokeRect(x, y, s, s);
      }
  } else if (lay === 'panels') {
    const s = w * 2.8, ox = (W / 2 - s * 2.6) % s, open = [Math.floor((W / 2 - s * 2.6) / s) + 1, 1];
    for (let y = 0, j = 0; y < H; y += s, j++)
      for (let x = ox - s, i = 0; x < W; x += s, i++) {
        cover(c, 'chip', shade(color, .95 + r() * .1), x, y, s, s, s * 1.4);
        if (!SHOT.chip) specks(c, x, y, s, s, r, 60);
        if (i === open[0] && j === open[1]) {
          c.fillStyle = '#0a141d'; c.fillRect(x + 3, y + 3, s - 6, s - 6);
          [['#ef9a26', .3], ['#5a9cc9', .5], ['#6fe0a0', .7]].forEach(([v, k]) => { c.strokeStyle = v; c.lineWidth = s / 18; c.beginPath(); c.moveTo(x + 3, y + s * k); c.bezierCurveTo(x + s * .4, y + s * (k - .2), x + s * .6, y + s * (k + .2), x + s - 3, y + s * k); c.stroke(); });
        }
        c.strokeStyle = 'rgba(15,25,35,.6)'; c.lineWidth = Math.max(1.5, s / 45); c.strokeRect(x, y, s, s);
      }
  } else {
    const grain = w * 7; cover(c, 'chip', color, 0, 0, W, H, grain);
    if (lay === 'wave') {
      if (SHOT.chip) { const p = c.createPattern(dye('chip', second), 'repeat'); p.setTransform(new DOMMatrix().scale(grain / 512)); c.fillStyle = p; } else c.fillStyle = second; c.beginPath(); c.moveTo(W / 2 - 60, 0);
      c.bezierCurveTo(W / 2 - 260, 90, W / 2 + 120, 150, W / 2 - 60, 250);
      c.bezierCurveTo(W / 2 - 200, 330, W / 2 - 60, 420, W / 2 - 80, H); c.lineTo(0, H); c.lineTo(0, 0); c.fill();
      c.beginPath(); c.ellipse(W / 2 + 190, 215, 80, 50, 0, 0, 7); c.fill();
    }
    if (!SHOT.chip) specks(c, 0, 0, W, H, r, W * H / 110);
    if (lay === 'court') { // баскетбольная половина по правилам FIBA: лицевая линия у стены, кольцо над зоной
      const m = W > 700 ? 2400 / 28 : H / 6.4, x = W / 2 + (W > 700 ? 1.45 * m : 0), y = .12 * m, hoop = y + 1.575 * m, R = 6.75 * m, side = 6.6 * m;
      c.strokeStyle = '#fff'; c.lineWidth = Math.max(1.5, .06 * m);
      c.fillStyle = '#ef9a26'; c.fillRect(x - 2.45 * m, y, 4.9 * m, 5.8 * m); if (SHOT.chip) { c.save(); c.globalCompositeOperation = 'hard-light'; c.globalAlpha = .5; const g = c.createPattern(SHOT.chip, 'repeat'); g.setTransform(new DOMMatrix().scale(grain / 512)); c.fillStyle = g; c.fillRect(x - 2.45 * m, y, 4.9 * m, 5.8 * m); c.restore(); }
      c.strokeRect(x - 2.45 * m, y, 4.9 * m, 5.8 * m);
      c.beginPath(); c.moveTo(0, y); c.lineTo(W, y);
      c.moveTo(x + 1.8 * m, y + 5.8 * m); c.arc(x, y + 5.8 * m, 1.8 * m, 0, Math.PI);
      const q = Math.asin(Math.sqrt(1 - (side / R) ** 2)); c.moveTo(x + side, y); c.lineTo(x + side, hoop + R * Math.sin(q)); c.arc(x, hoop, R, q, Math.PI - q); c.lineTo(x - side, y);
      c.moveTo(x + 1.25 * m, y + 1.2 * m); c.lineTo(x + 1.25 * m, hoop); c.arc(x, hoop, 1.25 * m, 0, Math.PI); c.lineTo(x - 1.25 * m, y + 1.2 * m); c.stroke();
    }
  }
}

const low = s => s.charAt(0).toLowerCase() + s.slice(1);
function buttons(box, items, current, pick) {
  const refocus = box.contains(document.activeElement);
  box.replaceChildren(...items.map(([value, label, color]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-pressed', value === current);
    if (color) { b.style.setProperty('--c', color); b.setAttribute('aria-label', label); b.title = label; } else b.textContent = label;
    b.onclick = () => pick(value);
    return b;
  }));
  if (refocus) box.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true });
}

/* ---------- Комната: плоская сразу, 3D после загрузки ---------- */
// Комнаты, просчитанные заранее (assets/live). Остальные в «Живом» показывает обычное 3D
const LIVE = ['school', 'office', 'medical', 'sport', 'server', 'home'], kindOf = s => LOOK === 2 && LIVE.includes(s.object) ? 'live' : 'toon';
let stopRoom3d = null, loads = 0;
function showRoom(s) {
  showRoom.last = s;
  if (showRoom.engine && showRoom.kind !== kindOf(s)) loadRoom(); // у этой комнаты другой показ
  else if (showRoom.engine) showRoom.engine(s); else paint($('floor'), s.lay, s.color, 38, s.second);
}
shots.then(() => { if (SHOT.wood && showRoom.last) { showRoom.engine?.fresh?.(); showRoom(showRoom.last); } });
const got = new Map();
// Номер версии из адреса этого файла: после обновления сайта браузер не смешает старые файлы с новыми
const VERSION = new URL(document.currentScript.src).search;
// Не загрузилось: по следующему нажатию пробуем снова
const add = src => { if (!got.has(src)) got.set(src, new Promise((ok, no) => { const t = document.createElement('script'); t.src = src + VERSION; t.onload = ok; t.onerror = () => { got.delete(src); t.remove(); no(); }; document.head.append(t); })); return got.get(src); };
function roomNote(text, box = document.querySelector('.room')) { // сообщение поверх комнаты или зала, пока вид загружается
  let e = box.querySelector('.note'); if (!text) return e?.remove();
  if (!e) { e = document.createElement('span'); e.className = 'note'; e.setAttribute('role', 'status'); box.append(e); } e.textContent = t(text);
}
async function loadRoom() {
  const n = ++loads; // щёлкнули ещё раз, пока грузилось: продолжает только последний запуск
  const room = document.querySelector('.room'); if (!showRoom.engine) room.classList.add('wait'); // рисованную комнату показываем, только если 3D не открылось
  const slow = setTimeout(() => roomNote('Загружаем комнату…'), 250);
  try {
    await shots; const kind = kindOf(showRoom.last);
    if (kind === 'live') await add('js/live.js'); else { await add('js/three.min.js'); await add('js/toon.js'); await add('js/room3d.js'); }
    if (n !== loads) return;
    showRoom.kind = kind; kind === 'live' ? startLive() : startRoom3d(); roomNote(showRoom.engine ? '' : 'Этот вид не открылся. Попробуйте другой.');
  } catch { if (n === loads) roomNote('Не загрузилось. Проверьте интернет и нажмите ещё раз.'); } finally { clearTimeout(slow); if (n === loads) room.classList.remove('wait'); }
}
async function loadHall() {
  if (!$('hall')) return;
  await shots;
  startHall3d();
}
function load3d() { loadRoom(); loadHall(); }
addEventListener('load', () => setTimeout(() => {
  if (!document.querySelector('.room')) return;
  if (navigator.deviceMemory <= 2 || navigator.connection?.saveData) return; // слабый телефон или экономия трафика: остаётся картинка
  load3d();
}, 50));

/* ---------- Рулоны и плиты ---------- */
const ROLL = 2, PANEL = .6;
/* Запас. TRIM: припуск на полосу линолеума, по 5 см с каждого конца. SPARE: процент на подрезку плитки и планок,
   turned для ёлки (в руководствах по укладке 10–20%). Режете иначе? Поменяйте здесь */
const TRIM = .1, SPARE = { straight: 5, turned: 15 };
const spareOf = lay => ['herring', 'chevron'].includes(lay) ? SPARE.turned : SPARE.straight;
const ROLLED = ['homo', 'hetero', 'sport', 'cond'];
/* Рулоны шириной 2 м: длина и вес м² из паспортов этих марок, у всех класс КМ2.
   Возите другую марку? Поменяйте числа и название здесь. */
const ROLLS = {
  homo: { m: 23, kg: 3.2, by: 'Tarkett Primo Plus' },
  hetero: { m: 25, kg: 3, by: 'IVC Centra' },
  sport: { m: 18, kg: 4.6, by: 'Juteks Profi Bigfoot 6.0/1.0' },
  cond: { m: 23, kg: 2.95, by: 'Tarkett iQ Era SC' },
};

/* ---------- Клей: цифры завода Goldbastik. kg: расход на м², pack: какие есть вёдра, count: обычное ведро ---------- */
const GLUE = {
  bf55: { name: 'Goldbastik BF 55', kg: [.28, .35], pack: [7, 14, 21], count: 14 },
  bf53: { name: 'Goldbastik BF 53', kg: [.1, .2], pack: [1.2, 12], count: 12 },
  bf60: { name: 'Goldbastik BF 60', kg: [.25, .45], pack: [6.5, 13, 19.5], count: 13 },
  bf59: { name: 'Goldbastik BF 59', kg: [.25, .45], pack: [12], count: 12 },
  knp: { name: 'NaPol Напольный профи', kg: [.3, .5], pack: [15], count: 15 },
  bm83: { name: 'Goldbastik BM 83', kg: [.8, 1.2] },
  bp85: { name: 'Goldbastik BP 85', kg: [.45, .95], pack: [4.76, 9.35], count: 9.35 },
  kit: { name: 'NaPol КИТ', pack: [12.1] },
};
// Какой клей советуем к покрытию из калькулятора. Другая марка? Поменяйте здесь
const GLUE_OF = { homo: 'bf55', hetero: 'bf55', sport: 'bf55', cond: 'bf59', vinyl: 'bf60', carpet: 'bf53' };
const GLUE_NOTE = { bf55: 'BF 55 подходит для впитывающего основания, для невпитывающего возьмите BF 60.', bf59: 'BF 59 кладут на токопроводящий грунт или медную ленту.', bf53: 'Ковровую плитку на BF 53 можно снять и заменить.' };
const span = (a, b) => a === b ? `${a}` : `${a}–${b}`;
const glueKg = (g, area) => span(...g.kg.map(k => fmt(up(area * k), 0)));
function glueCans(g, area) { // хватает одного маленького ведра: берём его, иначе считаем обычными
  const size = g.pack.find(p => p >= area * g.kg[1] - 1e-9) ?? g.count;
  return { size: fmt(size, 2), n: span(...g.kg.map(k => fmt(up(area * k / size), 0))) };
}
function glueLines(cover, area) {
  const id = GLUE_OF[cover], g = GLUE[id]; if (!g) return { lines: [], note: '' };
  const c = glueCans(g, area);
  return { lines: [['Клей', t('{0} кг', glueKg(g, area))], ['Марка клея', g.name], ['Вёдра с клеем', t('{0} по {1} кг', c.n, c.size)]], note: GLUE_NOTE[id] ? t(GLUE_NOTE[id]) : '' };
}

/* ---------- Список на объект: рулоны, вес и клей (снабжение и презентация) ---------- */
const COVER_NAMES = { homo: 'Гомогенный линолеум', hetero: 'Гетерогенный линолеум', sport: 'Спортивный линолеум', cond: 'Токопроводящий линолеум', vinyl: 'Кварцвинил', carpet: 'Ковровая плитка', raised: 'Фальшпол' };
function supplyOf(rows) { // rows: [{ c: покрытие, a: площадь }]. Всё с запасом 5%, клей на чистую площадь
  const byCover = new Map(), glues = new Map(), lines = []; let total = 0, kg = 0;
  rows.forEach(r => byCover.set(r.c, (byCover.get(r.c) ?? 0) + r.a)); // одинаковые покрытия складываем
  for (const [c, a] of byCover) {
    const roll = ROLLS[c]; let need = up(a * 1.05), count = '';
    if (roll) { const one = roll.m * ROLL, n = up(need / one); kg += n * one * roll.kg; count = t('{0} рул. по {1} м²', fmt(n, 0), one); }
    if (c === 'carpet') count = t('{0} шт.', fmt(up(need / .25)));
    if (c === 'raised') { const n = up(a * 1.05 / PANEL ** 2); need = up(n * PANEL ** 2); count = t('{0} шт.', fmt(n)); }
    total += need; lines.push([t(COVER_NAMES[c]), t('{0} м²', fmt(need)), count]);
    if (GLUE_OF[c]) glues.set(GLUE_OF[c], (glues.get(GLUE_OF[c]) ?? 0) + a);
  }
  if (kg) lines.push([t('Вес линолеума'), t('около {0} кг', fmt(Math.round(kg / 10) * 10, 0)), '']);
  for (const [id, a] of glues) { const g = GLUE[id], n = glueCans(g, a); lines.push([t('Клей') + ' ' + g.name, t('{0} кг', glueKg(g, a)), t('вёдра: {0} по {1} кг', n.n, n.size)]); }
  return { area: rows.reduce((s, r) => s + r.a, 0), total, lines, vinyl: byCover.has('vinyl') };
}

/* ---------- Плинтус: длина планки в метрах, данные заказчика 24.12.2026. Другая планка? Поменяйте здесь ---------- */
const PLINTH = { lino: { m: 2.2, name: '«Идеал»' }, carpet: { m: 2.7 } };
const PLINTH_OF = { homo: 'lino', hetero: 'lino', sport: 'lino', cond: 'lino', lino: 'lino', carpet: 'carpet' };
function plinthLines(cover, metres) { // строки «Плинтус» и «Планки плинтуса»
  const p = PLINTH[PLINTH_OF[cover]], all = ['Плинтус', t('до {0} м', fmt(metres))]; if (!p) return [all];
  return [all, [p.name ? `Планки плинтуса ${p.name}` : 'Планки плинтуса', t('{0} шт. по {1} м', fmt(up(metres / p.m), 0), fmt(p.m))]];
}

/* ---------- Ссылка на выбранный пол ---------- */
async function shareFloor(code, button) {
  const url = withLook(location.href.split('#')[0]) + '#pol=' + code, label = button.dataset.label ??= button.textContent;
  try {
    if (navigator.share && matchMedia('(pointer:coarse)').matches) return await navigator.share({ title: document.title, url });
    await navigator.clipboard.writeText(url); button.textContent = t('Ссылка скопирована');
  } catch (e) { if (e.name === 'AbortError') return; history.replaceState(null, '', url); button.textContent = t('Ссылка в адресной строке'); }
  setTimeout(() => { button.textContent = label; }, 2500);
}
const sharedFloor = () => (location.hash.match(/^#pol=([\w.]+)$/)?.[1] || '').split('.');

/* ---------- Вид 3D: живое или макет ---------- */
function setLook(v) {
  if (v === LOOK && showRoom.engine && showRoom.kind === kindOf(showRoom.last)) return;
  document.documentElement.classList.replace('look' + LOOK, 'look' + v); LOOK = v;
  try { localStorage.setItem('view3d', v); } catch {}
  if (/[?&]v=/.test(location.search)) history.replaceState(null, '', withLook(location.href));
  drawLooks(); loadRoom();
}
const drawLooks = () => document.querySelectorAll('.looks div').forEach(b => buttons(b, [[2, t('Живое')], [1, t('Макет')]], LOOK, setLook));
drawLooks();

/* ---------- Мелочи страниц ---------- */
document.querySelectorAll('.menu').forEach(m => { // меню закрывается по ссылке, по Esc и нажатием мимо
  m.addEventListener('click', e => { if (e.target.closest('a')) m.open = false; });
  addEventListener('pointerdown', e => { if (!m.contains(e.target)) m.open = false; });
  addEventListener('keydown', e => { if (e.key === 'Escape' && m.open) { m.open = false; m.querySelector('summary').focus(); } });
});
addEventListener('hashchange', () => { if (/^#(pol|zal)=/.test(location.hash)) location.reload(); });
