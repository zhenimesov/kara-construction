'use strict';
/* Общее для обеих страниц: контакты, рисование пола, кнопки выбора */
const PHONE = '77788889393', MAIL = 'misterpol.kz@gmail.com';
// Два варианта сайта для выбора: 1 — нарисованные 3D-комнаты, 2 — реалистичные: модели, фактуры и свет со съёмок. Ссылка ?v=2 запоминается
const LOOK = (() => { let s; try { s = localStorage.getItem('look'); } catch {} const v = new URLSearchParams(location.search).get('v') ?? s; const ok = v === '2' ? 2 : 1; try { localStorage.setItem('look', ok); } catch {} return ok; })();
const withLook = url => LOOK === 2 && !/[?&]v=2/.test(url) ? url + (url.includes('?') ? '&' : '?') + 'v=2' : url.replace(/([?&])v=1&?/, '$1').replace(/[?&]$/, '');
document.documentElement.classList.add('look' + LOOK);
const $ = id => document.getElementById(id);
const fmt = (n, d = 1) => n.toLocaleString(inRussian.on ? 'ru-RU' : LOCALE, { maximumFractionDigits: d });
const up = n => Math.ceil(n - 1e-9);
const num = v => Number(String(v).replace(LANG === 'en' ? /\s|,(?=\d{3})/g : /\s/g, '').replace(',', '.'));
const good = (v, max) => v > 0 && v <= max;
// Письмо магазину: приветствие, затем блоки с жирным заголовком (*так* выделяет WhatsApp). Пустые строки пропускаем
const letter = (hello, ...blocks) => [hello, ...blocks.map(([head, ...rows]) => [head && `*${head}*`, ...rows.filter(Boolean)].filter(Boolean)).filter(b => b.length > 1 || b[0]?.[0] !== '*').map(b => b.join('\n'))].join('\n\n');
const wa = text => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
// Анкеты для кнопок «Написать в WhatsApp»: клиент дописывает ответы после двоеточий
const ASK = {
  business: letter('Здравствуйте! Пишу с сайта KA&RA, нужен пол на объект.', ['Об объекте', 'Объект (школа, больница, офис, спортзал):', 'Город и адрес:', 'Площадь, м²:', 'Что сейчас (проект, стройка, ремонт, тендер):'], ['Что нужно', 'Покрытие, если уже выбрали:', 'Материал, укладка или всё вместе:', 'Когда нужно:'], ['Контакты', 'Имя и компания:', 'Когда удобно позвонить:'], ['', 'Проект, ведомость полов или фото пришлю следующим сообщением, если есть.']),
  home: letter('Здравствуйте! Пишу с сайта MisterPol, нужен пол домой.', ['О комнате', 'Какая комната:', 'Размеры или площадь, м²:', 'Что сейчас на полу:'], ['Что нужно', 'Покрытие (ламинат, кварцвинил, линолеум, ковровая плитка):', 'Цвет:', 'Доставка и укладка (да или нет):', 'Когда нужно:'], ['Контакты', 'Имя:', 'Город и адрес:']),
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
  if (gap) { c.strokeStyle = 'rgba(25,14,6,.5)'; c.lineWidth = Math.max(1, w / 32); c.strokeRect(0, 0, len, w); }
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
    if (lay === 'court') {
      const x = W / 2, q = Math.min(1, W / 900, H / 270), y = Math.max(Math.min(150, H * .42), 134 * q);
      c.strokeStyle = '#fff'; c.lineWidth = 9 * q;
      c.beginPath(); c.moveTo(0, 22 * q); c.lineTo(W, 22 * q); c.moveTo(x - 190 * q, 22 * q); c.lineTo(x - 190 * q, H); c.stroke();
      c.fillStyle = '#ef9a26'; c.beginPath(); c.arc(x - 190 * q, y, 100 * q, 0, 7); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(x - 190 * q, y - 100 * q); c.lineTo(x - 190 * q, y + 100 * q); c.stroke();
      c.strokeRect(x + 110 * q, 22 * q, 220 * q, 170 * q);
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
function showRoom(s) {
  showRoom.last = s;
  if (showRoom.engine) showRoom.engine(s); else paint($('floor'), s.lay, s.color, 38, s.second);
}
shots.then(() => { if (SHOT.wood && showRoom.last) { showRoom.engine?.fresh?.(); showRoom(showRoom.last); } });
addEventListener('load', () => setTimeout(() => {
  if (!document.querySelector('.room')) return;
  if (navigator.deviceMemory <= 2 || navigator.connection?.saveData) return; // слабый телефон или экономия трафика: остаётся картинка
  const add = (src, next) => { const t = document.createElement('script'); t.src = src; t.onload = next; document.head.append(t); };
  if (LOOK === 2) { shots.then(() => add('assets/three.min.js', () => add('assets/gltf.min.js', () => add('real.js', () => { add('room3d.js'); if ($('hall')) add('hall3d.js', () => startHall3d()); })))); return; }
  add('assets/three.min.js', () => { add('room3d.js'); if ($('hall')) shots.then(() => add('hall3d.js', () => startHall3d())); });
}, 50));

/* ---------- Ссылка на выбранный пол ---------- */
async function shareFloor(code, button) {
  const url = withLook(location.href.split('#')[0]) + '#pol=' + code, label = button.textContent;
  try {
    if (navigator.share && matchMedia('(pointer:coarse)').matches) return await navigator.share({ title: document.title, url });
    await navigator.clipboard.writeText(url); button.textContent = t('Ссылка скопирована');
  } catch (e) { if (e.name === 'AbortError') return; history.replaceState(null, '', url); button.textContent = t('Ссылка в адресной строке'); }
  setTimeout(() => { button.textContent = label; }, 2500);
}
const sharedFloor = () => (location.hash.match(/^#pol=([\w.]+)$/)?.[1] || '').split('.');

/* ---------- Переключатель вариантов, пока сайт на согласовании ---------- */
{
  const box = document.createElement('div'); box.className = 'looks'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', t('Вариант сайта'));
  box.innerHTML = [1, 2].map(v => `<button type="button" data-v="${v}" aria-pressed="${v === LOOK}">${t('Вариант {0}', v)}</button>`).join('');
  box.onclick = e => { const v = e.target.dataset.v; if (!v || +v === LOOK) return; const u = new URL(location.href); u.searchParams.set('v', v); if (typeof hall === 'object' && hall.touched && hallSize()) u.hash = 'zal=' + hallCode(); else if (typeof floorCode === 'function') u.hash = 'pol=' + floorCode(); location.href = u.href; };
  const bar = document.getElementById('lang'), wide = matchMedia('(min-width:901px)'), put = () => wide.matches ? bar.before(box) : document.body.append(box); // на широком экране в шапке, на телефоне внизу
  wide.onchange = put; put();
}
