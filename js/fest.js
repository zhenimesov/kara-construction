'use strict';
/* Праздничное оформление. Сайт сам переодевается к праздникам Казахстана и сам возвращается к обычному виду.
   Посмотреть заранее: ?fest=newyear (или любой ключ ниже). Без праздника: ?fest=off. Вернуть как по календарю: ?fest=auto.
   Даты «с» и «по» пишем как месяц-день, обе включительно, по времени Астаны. Цвета праздников лежат в css/fest.css. */
const FESTS = {
  // Айт каждый год сдвигается, поэтому дни считаем по исламскому календарю: [месяц, с какого дня, по какой].
  // На 2027 год совпадает с датами ДУМК: Ораза айт 9 марта, Курбан айт 16 мая. Если ДУМК сдвинет день, впишите сюда from и to
  oraza: { moon: [10, 1, 3], hello: 'Ораза айт қабыл болсын!', look: 'moon', fly: 'star' },
  kurban: { moon: [12, 9, 12], hello: 'Құрбан айт қабыл болсын!', look: 'moon', fly: 'star' },
  newyear: { from: '12-17', to: '01-10', hello: 'С Новым годом!', before: 'С наступающим Новым годом!', look: 'winter', fly: 'snow' },
  women: { from: '03-05', to: '03-08', hello: 'С праздником 8 Марта!', look: 'bloom', fly: 'petal' },
  constitution: { from: '03-13', to: '03-15', hello: 'С Днём Конституции!', look: 'state', fly: 'paper' },
  nauryz: { from: '03-16', to: '03-25', hello: 'Наурыз құтты болсын!', look: 'spring', fly: 'petal' },
  unity: { from: '04-29', to: '05-01', hello: 'С Днём единства народа Казахстана!', look: 'state', fly: 'paper' },
  defender: { from: '05-05', to: '05-07', hello: 'С Днём защитника Отечества!', look: 'honor' },
  victory: { from: '05-08', to: '05-09', hello: 'С Днём Победы!', look: 'honor' },
  capital: { from: '07-04', to: '07-06', hello: 'С Днём столицы!', look: 'state', fly: 'paper' },
  builder: { sunday: [8, 2], hello: 'С Днём строителя!', look: 'build' }, // второе воскресенье августа и два дня до него
  republic: { from: '10-22', to: '10-25', hello: 'С Днём Республики!', look: 'state', fly: 'paper' },
  independence: { from: '12-13', to: '12-16', hello: 'С Днём Независимости!', look: 'state', fly: 'paper' },
};

// now: момент времени. Возвращает ключ праздника или null
function festOn(now) {
  const parts = (cal, tz) => Object.fromEntries(new Intl.DateTimeFormat('en-u-ca-' + cal, { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: tz }).formatToParts(now).map(p => [p.type, p.value]));
  let d; try { d = parts('gregory', 'Asia/Almaty'); } catch { return null; }
  let h; try { h = parts('islamic-umalqura', 'Asia/Almaty'); } catch { h = {}; }
  const md = `${d.month.padStart(2, 0)}-${d.day.padStart(2, 0)}`;
  for (const [id, f] of Object.entries(FESTS)) {
    if (f.from) { if (f.from <= f.to ? md >= f.from && md <= f.to : md >= f.from || md <= f.to) return id; }
    else if (f.moon) { if (+h.month === f.moon[0] && +h.day >= f.moon[1] && +h.day <= f.moon[2]) return id; }
    else { const [m, n] = f.sunday, first = 1 + (7 - new Date(Date.UTC(d.year, m - 1, 1)).getUTCDay()) % 7, day = first + 7 * (n - 1); if (+d.month === m && +d.day >= day - 2 && +d.day <= day) return id; }
  }
  return null;
}
const FEST = (() => {
  let v = new URLSearchParams(location.search).get('fest');
  try { if (v) sessionStorage.setItem('fest', v); v = sessionStorage.getItem('fest'); } catch {}
  return v === 'off' ? null : Object.hasOwn(FESTS, v ?? '') ? v : festOn(new Date());
})();
if (FEST) { document.documentElement.dataset.fest = FESTS[FEST].look; addEventListener('DOMContentLoaded', dressUp); }

/* ---------- Рисунки ---------- */
function festArt(look) {
  const tulip = (x, y, s, c, d) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 18Q3 50 0 96" stroke="#3f9b63" stroke-width="5" fill="none"/><path d="M0 78q-30-6-30-40 26 8 30 40zM0 66q26-6 30-34-26 4-30 34z" fill="#57b87b"/><path d="M-22-18Q-26 22 0 22T22-18L11-6 0-24-11-6z" fill="${c}"/><path d="M0-24L11-6Q10 14 0 22-10 14-11-6z" fill="${d}"/></g>`;
  const gift = (x, y, w, h, c, r) => `<path d="M${x} ${y}h${w}v${h}h-${w}z" fill="${c}"/><path d="M${x + w / 2 - 5} ${y}h10v${h}h-10zM${x} ${y + 10}h${w}v7h-${w}z" fill="${r}"/><path d="M${x + w / 2} ${y}q-24-22-26-6 0 8 26 6 26 2 26-6-2-16-26 6z" fill="none" stroke="${r}" stroke-width="5"/>`;
  const star = (x, y, r, c) => `<path fill="${c}" d="M${Array.from({ length: 10 }, (_, i) => { const a = Math.PI * (i / 5 - .5), q = i % 2 ? r * .42 : r; return (x + q * Math.cos(a)).toFixed(1) + ' ' + (y + q * Math.sin(a)).toFixed(1); }).join('L')}z"/>`;
  const ball = (x, y, c) => `<circle cx="${x}" cy="${y}" r="7" fill="${c}"/><circle cx="${x - 2}" cy="${y - 2}" r="2" fill="#fff" opacity=".7"/>`;
  return {
    winter: `<path d="M0 220q90-44 190-26t210-14v40z" fill="#eef6f8"/><path d="M112 168h16v34h-16z" fill="#7a4a28"/>
      <path d="M120 96l70 82q-70 18-140 0z" fill="#1f7a4d"/><path d="M120 62l56 72q-56 16-112 0z" fill="#27905c"/><path d="M120 28l40 60q-40 14-80 0z" fill="#33a86d"/>
      <path d="M50 178q70 18 140 0l-9-11q-60 14-122 0zM64 134q56 16 112 0l-8-11q-48 12-96 0zM80 88q40 14 80 0l-7-11q-33 10-66 0z" fill="#fff" opacity=".9"/>
      ${ball(98, 110, '#e2483d')}${ball(142, 114, '#ffc83d')}${ball(118, 74, '#ffc83d')}${ball(88, 156, '#ffc83d')}${ball(124, 154, '#e2483d')}${ball(160, 158, '#5aa9e6')}${star(120, 24, 17, '#ffc83d')}
      ${gift(204, 150, 58, 46, '#e2483d', '#ffd873')}${gift(250, 168, 42, 34, '#5aa9e6', '#fff')}<path d="M0 220q110-30 220-14t180-12v26z" fill="#fff"/>`,
    spring: `<path d="M0 220q120-26 400-8v8z" fill="#3f9b63"/><path d="M84 212v-64h184v64z" fill="#f4ead6"/><path d="M84 148Q100 92 160 78h32q60 14 76 70z" fill="#fffaf0"/><path d="M160 78q16-14 32 0z" fill="#b5493a"/>
      <path d="M84 146h184v16H84z" fill="#c8402f"/><path d="M92 154q8-10 16 0t16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 8 0" fill="none" stroke="#ffc83d" stroke-width="4"/>
      <path d="M176 78Q130 100 116 146M176 78v68M176 78q46 22 60 68" fill="none" stroke="#dcc9a4" stroke-width="3"/><path d="M154 170h44v42h-44z" fill="#b5493a"/><path d="M160 176h15v36h-15zM178 176h14v36h-14z" fill="#e0793f"/>
      ${tulip(40, 118, 1, '#e2483d', '#f47a5f')}${tulip(300, 126, .95, '#ffc83d', '#ffe08a')}${tulip(338, 142, .8, '#e2483d', '#f47a5f')}${tulip(68, 152, .65, '#ffc83d', '#ffe08a')}`,
    bloom: `${tulip(60, 96, 1.25, '#ff7f9f', '#ffb3c6')}${tulip(118, 66, 1.6, '#ffd1dc', '#fff')}${tulip(184, 100, 1.2, '#e84a72', '#ff8fab')}${tulip(240, 76, 1.5, '#ff9db5', '#ffd1dc')}${tulip(300, 112, 1.1, '#fff', '#ffe3ea')}`,
    moon: `<path d="M196 30a62 62 0 1 0 40 108 52 52 0 1 1-40-108z" fill="#f0c75e"/>${star(236, 74, 17, '#f0c75e')}
      <path d="M0 220v-32h40v-52l8-18 8 18v52h42q0-40 42-56 42 16 42 56h40v-52l8-18 8 18v52h162v32z" fill="#3d4080"/><path d="M48 118v-14M140 132v-20M230 118v-14" stroke="#f0c75e" stroke-width="4"/><path d="M126 220v-20q14-20 28 0v20zM66 220v-14q9-14 18 0v14zM194 220v-14q9-14 18 0v14z" fill="#f0c75e"/>`,
    state: `<circle cx="176" cy="76" r="72" fill="#ffcf33" opacity=".16"/><path d="M0 220v-46h36v-26h34v40h26v-58h34v90zM222 220v-74h36v30h26v-50q18-18 36 0v62h30v-32h50v64z" fill="#ffffff" opacity=".2"/>
      <path d="M160 220q14-60 8-104M192 220q-14-60-8-104M176 220V112" stroke="#fff" stroke-width="6" fill="none"/><path d="M150 220h52v-10h-52z" fill="#fff"/><path d="M168 126Q146 104 138 74M184 126q22-22 30-52M172 122q-12-20-14-40M180 122q12-20 14-40" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="176" cy="72" r="27" fill="#ffcf33"/><path d="M158 60q14-14 28-10" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>`,
    honor: `${star(150, 106, 78, '#d9a441')}${star(150, 106, 54, '#c63d2f')}<path d="M60 220q-20-70 14-140M240 220q20-70-14-140" stroke="#8fae6b" stroke-width="6" fill="none"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${56 + i * 2} ${196 - i * 26}q-28-2-30-24 24 0 30 24zM${244 - i * 2} ${196 - i * 26}q28-2 30-24-24 0-30 24z" fill="#8fae6b"/>`).join('')}`,
    build: `<path d="M0 206h400v14H0z" fill="#ffffff" opacity=".15"/><path d="M40 122h150v84H40z" fill="#c98a45"/><circle cx="190" cy="164" r="42" fill="#e0a95d"/><path d="M190 164m-28 0a28 28 0 1 1 28 28 18 18 0 1 1-10-32" fill="none" stroke="#8a5a28" stroke-width="5"/><path d="M190 206h150v-10H196z" fill="#c98a45"/>
      <path d="M66 122q2-60 60-60t60 60z" fill="#ffb648"/><path d="M52 112h148q8 0 8 10H44q0-10 8-10z" fill="#ef9a26"/><path d="M112 60h28v44h-28z" fill="#ffd58a"/><path d="M262 196l60-86 12 8-60 86z" fill="#8a5a28"/><path d="M300 96l44 30 14-20-44-30z" fill="#c9d2d9"/>`,
  }[look];
}
// Гирлянда: кусок шириной 240, повторяется по всей ширине. lit: только огоньки чётных или нечётных лампочек
function festString(look, lit) {
  const kinds = {
    winter: ['#e2483d', '#ffc83d', '#5aa9e6', '#4fc27f', '#ff8a3d', '#ffffff'], spring: ['#e2483d', '#ffc83d', '#4fc27f', '#5ad1d8', '#ff8a3d', '#fff'], bloom: ['#ff7f9f', '#ffd1dc', '#e84a72', '#fff', '#ff9db5', '#ffd1dc'],
    moon: ['#f0c75e', '#f0c75e', '#7fd6c2', '#f0c75e', '#f0c75e', '#7fd6c2'], state: ['#00afca', '#ffcf33', '#fff', '#00afca', '#ffcf33', '#fff'], honor: ['#d9a441', '#c63d2f', '#8fae6b', '#d9a441', '#c63d2f', '#8fae6b'], build: ['#ef9a26', '#fff', '#5a8fc4', '#ef9a26', '#fff', '#5a8fc4'],
  }[look];
  const item = (x, y, c, i) => lit !== undefined ? (i % 2 === lit ? `<circle cx="${x}" cy="${y + 13}" r="17" fill="url(#g${i})"/>` : '') : {
    winter: `<path d="M${x - 4} ${y - 1}h8v6h-8z" fill="#8d99a3"/><path d="M${x - 5} ${y + 5}q-6 12 5 19 11-7 5-19z" fill="${c}"/>`,
    moon: `<path d="M${x} ${y}v6" stroke="${c}" stroke-width="2"/>` + (i % 3 === 1 ? `<path d="M${x + 5} ${y + 8}a9 9 0 1 0 3 14 8 8 0 1 1-3-14z" fill="${c}"/>` : `<path d="M${x - 5} ${y + 6}h10l4 7-4 13h-10l-4-13z" fill="${c}"/><path d="M${x - 3} ${y + 12}h6v10h-6z" fill="#fff6d8"/>`),
    bloom: `<path d="M${x - 8} ${y + 2}q-2 20 8 20t8-20l-4 5-4-7-4 7z" fill="${c}" stroke="#0c1b2a" stroke-opacity=".18"/>`,
  }[look] ?? `<path d="M${x - 13} ${y - 1}h26l-13 26z" fill="${c}" stroke="#0c1b2a" stroke-opacity=".18"/>`;
  const items = kinds.map((c, i) => { const x = 20 + 40 * i, k = x / 240; return item(x, 4 + 88 * k * (1 - k), c, i); }).join('');
  const defs = lit === undefined ? '' : `<defs>${kinds.map((c, i) => `<radialGradient id="g${i}"><stop stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}</defs>`;
  const line = lit === undefined ? `<path d="M0 4Q120 48 240 4" fill="none" stroke="${look === 'winter' ? '#1f7a4d' : '#8d99a3'}" stroke-width="${look === 'winter' ? 4 : 2}"/>` : '';
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="60">${defs}${line}${items}</svg>`)}")`;
}
function dressUp() {
  const f = FESTS[FEST], roof = document.querySelector('.roof'), pitch = document.querySelector('.pitch'); if (!roof) return;
  const el = (cls, box, html = '') => { const e = document.createElement('div'); e.className = cls; e.setAttribute('aria-hidden', 'true'); e.innerHTML = html; box.append(e); return e; };
  const fest = el('fest', document.body), sky = el('sky', fest);
  roof.after(fest);
  el('string', fest).style.backgroundImage = festString(f.look);
  if (['winter', 'moon'].includes(f.look)) [0, 1].forEach(i => { el('string glow', fest).style.backgroundImage = festString(f.look, i); });
  if (f.fly) for (let i = 0; i < 34; i++) { // снег, лепестки, звёзды
    const p = document.createElement('i'), r = (a, b) => a + Math.random() * (b - a); p.className = f.fly;
    p.style.cssText = `left:${r(0, 100)}%;--s:${r(.5, 1.3).toFixed(2)};--x:${r(-70, 70).toFixed(0)}px;--t:${r(9, 20).toFixed(1)}s;--y:${r(6, 80).toFixed(0)}%;animation-delay:-${r(0, 20).toFixed(1)}s;--k:${i % 4}`; sky.append(p);
  }
  if (pitch) {
    const hello = document.createElement('p'), today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Almaty', month: '2-digit', day: '2-digit' }).formatToParts(new Date()), md = ['month', 'day'].map(k => today.find(p => p.type === k).value).join('-');
    hello.className = 'greet'; hello.textContent = t(f.before && md > '06' ? f.before : f.hello); pitch.prepend(hello);
    el('festart', pitch.parentElement, `<svg viewBox="0 0 400 220">${festArt(f.look)}</svg>`);
  }
  const theme = document.querySelector('meta[name=theme-color]'); if (theme) theme.content = getComputedStyle(document.documentElement).getPropertyValue('--navy').trim();
}
