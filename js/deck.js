'use strict';
/* Презентация для компаний. Ссылка с названием: prezentaciya.html?dlya=Название. Сделать такую ссылку: prezentaciya.html?ssylka */
const KINDS = { // объект: название, картинка, подходящие покрытия
  school: ['Школа', 'room-school', ['homo', 'hetero', 'vinyl']], medical: ['Больница', 'room-medical', ['homo', 'cond', 'hetero']],
  office: ['Офис', 'room-office', ['carpet', 'vinyl', 'hetero', 'raised']], sport: ['Спортзал', 'room-sport', ['sport']],
  server: ['Серверная', 'room-server', ['raised', 'cond']], other: ['Другой объект', '', []],
};
const FLOORS = { // описание и образец: рисунок, цвет, второй цвет
  homo: ['Один состав на всю толщину. Для коридоров с большой проходимостью.', 'chips', '#7fa6c9'], hetero: ['Несколько слоёв и прозрачная защита. Для классов и кабинетов.', 'sheet', '#d9b98c'],
  sport: ['Упругая основа и ровный отскок мяча. Для игровых залов и фитнеса.', 'court', '#2f6fae'], cond: ['Отводит статику от техники. Для лабораторий, МРТ и серверных.', 'chips', '#93a9b8'],
  vinyl: ['LVT на клею или SPC на замках. Выглядит как дерево, не боится воды.', 'herring', '#bd8a55'], carpet: ['Глушит шаги, меняется по одной штуке. Для офисов и гостиниц.', 'mix', '#35567a'],
  raised: ['Плиты на стальных стойках, под ними кабели. Для серверных и офисов.', 'panels', '#b9c1c6'],
};
const EXTRAS = { 'Работа': ['Подбор по проекту', 'Доставка на объект', 'Укладка'], 'Материалы': ['Клей', 'Грунтовка', 'Сварочный шнур', 'Плинтус'], 'Документы и образцы': ['Коммерческое предложение', 'Документы на партию', 'Образцы'] };
const query = new URLSearchParams(location.search), IDS = ['dCompany', 'dName', 'dCity', 'dWhen', 'dNote'];
const deck = { who: '', kind: '', floors: {}, on: ['Коммерческое предложение'], fields: {} }; // floors: покрытие и площадь, как её вписали
try { Object.assign(deck, JSON.parse(sessionStorage.getItem('deck'))); } catch {}
const invited = (query.get('dlya') ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);
if (invited && invited !== deck.who) Object.assign(deck, { who: invited, kind: '', floors: {}, on: ['Коммерческое предложение'], fields: { dCompany: invited } }); // новая компания: выбор с чистого листа
const slides = [...document.querySelectorAll('.slide')], LAST = slides.length - 1; let at = 0;

function save() {
  IDS.forEach(id => { const e = $(id); deck.fields[id] = e.tagName === 'SELECT' ? e.selectedIndex : toRu(e.value); });
  try { sessionStorage.setItem('deck', JSON.stringify(deck)); } catch {}
}
function show(n, push = true) {
  at = Math.max(0, Math.min(LAST, n));
  slides.forEach((s, i) => s.classList.toggle('on', i === at));
  if (push) history.pushState(null, '', '#' + (at + 1));
  $('back').style.visibility = at ? '' : 'hidden'; $('next').hidden = at === LAST; $('send').hidden = at !== LAST;
  $('line').style.width = (at + 1) / slides.length * 100 + '%';
  document.querySelectorAll('#lang a').forEach(a => { const q = new URLSearchParams({ lang: a.lang }); if (deck.who) q.set('dlya', deck.who); a.href = `?${q}#${at + 1}`; });
  if (at === LAST) summary();
  status();
  if (push) { scrollTo({ top: 0, behavior: 'instant' }); const h = slides[at].querySelector('h1,h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); }
}
function status() {
  const n = Object.keys(deck.floors).length;
  $('where').textContent = t('{0} из {1}', at + 1, slides.length) + (n ? ' · ' + t('покрытий: {0}', n) : '');
}

/* ---------- Выбор ---------- */
function drawKinds() {
  $('objects').replaceChildren(...Object.entries(KINDS).map(([id, [name, img]]) => {
    const box = document.createElement('div'), b = document.createElement('button'), sel = deck.kind === id;
    box.className = 'pick' + (sel ? ' sel' : '') + (img ? '' : ' plain'); b.type = 'button'; b.setAttribute('aria-pressed', sel);
    b.innerHTML = (img ? `<img src="assets/photo/${img}.webp" width="800" height="500" alt="">` : '') + `<b>${t(name)}</b>`;
    b.onclick = () => { deck.kind = id; drawKinds(); drawFloors(); save(); show(at + 1); };
    box.append(b); return box;
  }));
}
function drawFloors() {
  const fit = KINDS[deck.kind]?.[2] ?? [], order = [...fit, ...Object.keys(FLOORS).filter(c => !fit.includes(c))];
  $('floors').replaceChildren(...order.map(c => {
    const [text, lay, color] = FLOORS[c], box = document.createElement('div'), b = document.createElement('button'), cv = document.createElement('canvas');
    b.type = 'button'; cv.width = 480; cv.height = 270; paint(cv, lay, color, 34, color);
    b.innerHTML = `<b>${t(COVER_NAMES[c])}</b><span>${t(text)}</span>` + (fit.includes(c) ? `<em>${t('Подходит')}</em>` : ''); b.prepend(cv);
    const l = document.createElement('label'), i = document.createElement('input'); l.append(t('Площадь, м²'), i); i.inputMode = 'decimal'; i.autocomplete = 'off'; i.placeholder = t('если знаете');
    i.oninput = () => { deck.floors[c] = i.value; i.setAttribute('aria-invalid', !!i.value.trim() && !good(num(i.value), 1e6)); save(); };
    const mark = () => { const sel = c in deck.floors; box.className = 'pick' + (sel ? ' sel' : ''); b.setAttribute('aria-pressed', sel); l.hidden = !sel; i.value = deck.floors[c] ?? ''; if (sel) i.oninput(); };
    b.onclick = () => { if (c in deck.floors) delete deck.floors[c]; else deck.floors[c] = ''; mark(); save(); status(); };
    box.append(b, l); mark(); return box;
  }));
}
function drawExtras() {
  $('extras').replaceChildren(...Object.entries(EXTRAS).map(([head, items]) => {
    const f = document.createElement('fieldset'), g = document.createElement('legend'), d = document.createElement('div'); g.textContent = t(head);
    d.append(...items.map(n => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = t(n); b.setAttribute('aria-pressed', deck.on.includes(n));
      b.onclick = () => { deck.on = deck.on.includes(n) ? deck.on.filter(x => x !== n) : [...deck.on, n]; b.setAttribute('aria-pressed', deck.on.includes(n)); save(); };
      return b;
    }));
    f.append(g, d); return f;
  }));
}

/* ---------- Итог и сообщение ---------- */
const extrasOn = () => Object.values(EXTRAS).flat().filter(n => deck.on.includes(n));
function count() { // known: покрытия с площадью, по ним считаем рулоны. Остальные идут с пометкой
  const all = Object.keys(FLOORS).filter(c => c in deck.floors), known = all.filter(c => good(num(deck.floors[c]), 1e6));
  const e = known.length ? supplyOf(known.map(c => ({ c, a: num(deck.floors[c]) }))) : null;
  const rows = all.map(c => { const i = known.indexOf(c); return i < 0 ? [t(COVER_NAMES[c]), t('площадь уточним')] : [t(COVER_NAMES[c]), t('{0} м²', fmt(num(deck.floors[c]))), e.lines[i][2] && t('с запасом {0}', e.lines[i][1] + ', ' + e.lines[i][2])]; });
  return { rows, more: e ? e.lines.slice(known.length) : [] };
}
function summary() {
  const { rows, more } = count(), dl = $('sum'); dl.replaceChildren();
  const line = (name, items) => { const d = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = name; items.forEach(([a, b]) => { const s = document.createElement('span'); s.textContent = a; dd.append(s); if (b) { const m = document.createElement('small'); m.textContent = b; dd.append(m); } }); d.append(dt, dd); dl.append(d); };
  line(t('Объект'), [[deck.kind ? t(KINDS[deck.kind][0]) : t('не выбран')]]);
  line(t('Покрытия'), rows.length ? rows.map(([n, v, x]) => [n, [v, x].filter(Boolean).join(', ')]) : [[t('не выбраны')]]);
  more.forEach(([n, v, x]) => line(n, [[v, x]]));
  line(t('Что ещё нужно'), extrasOn().length ? extrasOn().map(n => [t(n)]) : [[t('ничего')]]);
  $('sumNote').textContent = more.length ? t('Количество предварительное, точное посчитает инженер.') : '';
}
const message = () => inRussian(() => {
  const { rows, more } = count(), v = id => toRu($(id).value.trim());
  return letter('Здравствуйте! Посмотрели вашу презентацию полов, отправляем список.',
    ['Компания', v('dCompany') && `Компания: ${v('dCompany')}`, v('dName') && `Имя: ${v('dName')}`, v('dCity') && `Город: ${v('dCity')}`, deck.who && deck.who !== v('dCompany') && `Презентация была для: ${deck.who}`],
    ['Объект', deck.kind && KINDS[deck.kind][0], `Когда: ${low(toRu($('dWhen').value))}`],
    ['Покрытия', ...rows.map(([n, a, x]) => `• ${n}: ${[a, x].filter(Boolean).join(', ')}`)],
    ['Предварительный расчёт', ...more.map(([n, a, x]) => `${n}: ${[a, x].filter(Boolean).join(', ')}`)],
    ['Что ещё нужно', ...extrasOn().map(n => `• ${n}`)],
    ['Комментарий', v('dNote')]);
});
$('form').addEventListener('submit', e => {
  e.preventDefault(); save();
  $('empty').hidden = !!(Object.keys(deck.floors).length || deck.on.length); if (!$('empty').hidden) return;
  window.open(wa(message()), '_blank', 'noopener');
});
$('form').addEventListener('input', save);

/* ---------- Листание: кнопки, стрелки, палец, «Назад» в браузере ---------- */
$('back').onclick = () => show(at - 1); $('next').onclick = () => show(at + 1);
document.querySelectorAll('[data-go]').forEach(b => { b.onclick = () => show(+b.dataset.go); });
const busy = e => e.target.closest?.('input,select,.maker') || !$('maker').hidden;
addEventListener('keydown', e => { if (busy(e) || e.metaKey || e.ctrlKey || e.altKey) return; const d = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key]; if (d && at + d >= 0 && at + d <= LAST) { e.preventDefault(); show(at + d); } });
let touch = null;
addEventListener('touchstart', e => { touch = busy(e) || e.touches.length > 1 ? null : [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
addEventListener('touchend', e => { if (!touch) return; const x = e.changedTouches[0].clientX - touch[0], y = e.changedTouches[0].clientY - touch[1], n = at - Math.sign(x); touch = null; if (Math.abs(x) > 80 && Math.abs(y) < 50 && n >= 0 && n <= LAST) show(n); });
const fromHash = () => (parseInt(location.hash.slice(1), 10) || 1) - 1;
addEventListener('popstate', () => show(fromHash(), false));
addEventListener('beforeprint', summary);

/* ---------- Ссылка для компании: страница для сотрудников ---------- */
if (query.has('ssylka')) {
  const link = () => { const n = $('mName').value.replace(/\s+/g, ' ').trim(), q = []; if (LANG !== 'ru') q.push('lang=' + LANG); if (n) q.push('dlya=' + n.replace(/[^\p{L}\p{N}]/gu, c => c === ' ' ? '+' : encodeURIComponent(c))); return location.origin + location.pathname + (q.length ? '?' + q.join('&') : ''); }; // буквы не кодируем, чтобы ссылка читалась
  const draw = () => { $('mLink').textContent = link(); }; $('maker').hidden = false; $('mName').oninput = draw; draw();
  $('mCopy').onclick = async () => { const b = $('mCopy'), was = t('Скопировать ссылку'); try { await navigator.clipboard.writeText(link()); b.textContent = t('Ссылка скопирована'); } catch { getSelection().selectAllChildren($('mLink')); b.textContent = t('Скопируйте выделенную ссылку'); } setTimeout(() => { b.textContent = was; }, 2500); };
  $('maker').onsubmit = e => { e.preventDefault(); window.open('https://wa.me/?text=' + encodeURIComponent(t('Здравствуйте! Это KA&RA Construction, поставляем и укладываем полы. Подготовили для вас презентацию: отметьте, что нужно, и отправьте список нам.') + '\n\n' + link()), '_blank', 'noopener'); };
}

if (deck.who) { $('forWhom').hidden = false; $('forWhom').textContent = t('Для компании {0}', deck.who); }
for (const id of IDS) if (deck.fields[id] !== undefined) { const e = $(id); if (e.tagName === 'SELECT') e.selectedIndex = deck.fields[id]; else e.value = id === 'dCity' ? t(deck.fields[id]) : deck.fields[id]; }
drawKinds(); drawFloors(); drawExtras(); show(fromHash(), false);
shots.then(drawFloors); // настоящие фактуры подгрузились
