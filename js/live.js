'use strict';
/* «Живое»: комнаты просчитаны заранее в Blender (модели и фактуры Poly Haven, CC0), по 49 ракурсов на комнату.
   В каждом файле четыре слоя: комната без пола, свет на полу, блики, маска пола.
   Пол кладём здесь: точка пола под каждым пикселем считается по камере кадра, поэтому покрытие, цвет и рисунок меняются сразу. */
/* own: показ в другом месте страницы со своим полом (спортзал): { holder, draw(c, точек на метр, box), key(s), pick(x, z), lost } */
function startLive(own) {
  if (!own) stopRoom3d?.();
  const holder = own ? own.holder : document.querySelector('.room'), el = document.createElement('canvas');
  const gl = holder && el.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, small = Math.min(screen.width, screen.height) < 641;
  const LAST = 48, MID = 24, TURN = .026, START = 16, SKIP = small ? 2 : 1, KEEP = small ? 4 : 9;
  const box = o => o === 'sport' ? [-6.5, -2.2, 13, 11.7] : [-4.2, -2.2, 8.4, 6]; // пол комнаты: левый дальний угол и размеры, м
  const BRIGHT = { server: .55 }; // экспозиция съёмки, у остальных .35

  /* ---------- Шейдер ---------- */
  const VS = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
  const FS = `#version 300 es
precision highp float; precision highp sampler2D;
uniform sampler2D f0, f1, ta, tb; uniform vec2 view; uniform vec4 at, area; uniform float a0, a1, part, uR, gain, matte, fadeL, fadeT; out vec4 o;
const float E = .25, D = 7.6, Y = .75, T = 0.31529879;
vec3 lin(vec3 c){ return mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c)); }
vec3 tone(vec3 c){ // Khronos PBR Neutral, как при просчёте
  float x = min(c.r, min(c.g, c.b)); c -= x < .08 ? x - 6.25 * x * x : .04;
  float p = max(c.r, max(c.g, c.b)), s = .76, d = .24;
  if (p >= s) { float n = 1. - d * d / (p + d - s); c *= n / p; c = mix(c, vec3(n), 1. - 1. / (.15 * (p - n) + 1.)); }
  c = max(c, 0.); return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c));
}
vec3 frame(sampler2D f, vec2 q, float a){ // q: 0..1 слева сверху
  vec3 room = texture(f, vec2(q.x, clamp(q.y, .0008, .9992) * .4)).rgb;
  float m = smoothstep(.04, .96, texture(f, vec2(q.x, .6 + clamp(q.y, .0008, .9992) * .4)).g);
  vec2 h = vec2(clamp(q.x, .002, .998) * .5, .4 + clamp(q.y, .003, .997) * .2);
  vec3 l = texture(f, h).rgb, g = texture(f, h + vec2(.5, 0.)).rgb;
  float ce = cos(E), se = sin(E), ca = cos(a), sa = sin(a);
  vec3 eye = vec3(sa * ce * D, Y + se * D, ca * ce * D), back = vec3(sa * ce, se, ca * ce), right = vec3(ca, 0., -sa), up = cross(back, right);
  vec3 ray = right * (q.x * 2. - 1.) * T * 16. / 9. + up * (1. - q.y * 2.) * T - back;
  float t = eye.y / max(.02, -ray.y); vec2 w = (eye + ray * t).xz, uv = (w - area.xy) / area.zw;
  if (ray.y < 0.) m = max(m, smoothstep(-.03, .0, w.y - area.y - area.w)); // ближе к зрителю комната кончается: продолжаем пол
  vec2 dx = dFdx(uv), dy = dFdy(uv);
  vec3 c = textureGrad(ta, uv, dx, dy).rgb;
  if (uR > 0.) { float r = distance(w, vec2(0., 2.4)); c = mix(c, textureGrad(tb, uv, dx, dy).rgb, 1. - smoothstep(uR - .06, uR, r)); c = mix(c, vec3(1., .74, .28), (1. - smoothstep(0., .16, abs(r - uR))) * step(.05, uR)); }
  vec3 flo = tone((lin(c) * l * l * 4. + g * g * matte) * gain);
  return mix(room, flo, m);
}
void main(){
  vec2 s = vec2(gl_FragCoord.x, view.y - gl_FragCoord.y), q = (s - at.xy) / at.zw;
  vec3 c = frame(f0, q, a0); if (part > .001) c = mix(c, frame(f1, q, a1), part);
  float k = step(0., q.x) * step(q.x, 1.) * step(0., q.y) * step(q.y, 1.);
  if (fadeL > 0.) k *= smoothstep(0., fadeL, q.x); if (fadeT > 0.) k *= smoothstep(0., fadeT, q.y);
  o = vec4(mix(vec3(.047, .106, .165), c, k), 1.);
}`;
  const prog = gl.createProgram();
  for (const [kind, text] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(kind); gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) { console.error(gl.getShaderInfoLog(s)); return; } gl.attachShader(prog, s); }
  gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const slot = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(slot); gl.vertexAttribPointer(slot, 2, gl.FLOAT, false, 0, 0);
  const u = new Proxy({}, { get: (o, n) => o[n] ??= gl.getUniformLocation(prog, n) });
  ['f0', 'f1', 'ta', 'tb'].forEach((n, i) => gl.uniform1i(u[n], i));
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const texture = (img, mips) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, mips ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE);
    if (mips) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); }
    else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return t;
  };

  /* ---------- Кадры ---------- */
  const rooms = new Map(); // комната → { files: сжатые кадры, texs: распакованные, busy }
  const get = id => { if (!rooms.has(id)) rooms.set(id, { files: [], texs: new Map(), busy: new Set() }); return rooms.get(id); };
  const load = async (id, i) => {
    const r = get(id); if (r.files[i]) return true;
    try { const a = await fetch(`assets/live/${id}/${i}.webp`); if (!a.ok) return false; r.files[i] = await a.blob(); return true; } catch { return false; }
  };
  const drop = t => gl.deleteTexture(t);
  async function unpack(id, i) {
    const r = get(id); if (!r.files[i] || r.texs.has(i) || r.busy.has(i)) return;
    r.busy.add(i);
    try {
      const b = await createImageBitmap(r.files[i], { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
      if (!dead && id === want) { r.texs.set(i, texture(b)); while (r.texs.size > KEEP) { const far = [...r.texs.keys()].filter(k => !using.includes(k)).sort((a, b) => Math.abs(b - pos) - Math.abs(a - pos))[0]; if (far === undefined) break; drop(r.texs.get(far)); r.texs.delete(far); } }
      b.close();
    } catch { r.files[i] = null; }
    r.busy.delete(i); wake();
  }
  // Сначала кадр, который видно, потом всё реже расставленные, потом промежуточные: крутить можно почти сразу
  async function fetchRoom(id) {
    const first = Math.round(pos / SKIP) * SKIP;
    if (!await load(id, first)) return false;
    if (id === want) await unpack(id, first);
    const list = Array.from({ length: LAST / SKIP + 1 }, (_, i) => i * SKIP).sort((a, b) => (a % 8 ? a % 4 ? 2 : 1 : 0) - (b % 8 ? b % 4 ? 2 : 1 : 0) || Math.abs(a - first) - Math.abs(b - first));
    const run = async () => { while (list.length && !dead && id === want) { await load(id, list.shift()); wake(); } };
    if (!get(id).full) { get(id).full = true; Promise.all([run(), run(), run(), run()]).then(() => { if (list.length) get(id).full = false; }); }
    return true;
  }

  /* ---------- Пол ---------- */
  const sheet = document.createElement('canvas'), TW = Math.min(small ? 2048 : 3072, gl.getParameter(gl.MAX_TEXTURE_SIZE));
  let front = null, next = null, spread = 9, key = '';
  function lay(s) {
    const [, , w, d] = box(s.object), m = TW / w; // точек на метр
    const big = ['wave', 'court'].includes(s.lay), k = m / (big ? 2400 / 28 : 4096 / 28);
    sheet.width = TW; sheet.height = Math.round(TW * d / w);
    if (own) own.draw(s, sheet.getContext('2d'), m, box(s.object)); else paint(sheet, s.lay, s.color, ['deck', 'herring', 'chevron'].includes(s.lay) ? 28 : 38, s.second, k); // доска 19 см, плитка 50×50
    const t = texture(sheet, true); sheet.width = sheet.height = 1; return t;
  }

  /* ---------- Показ ---------- */
  let dead = false, cur = null, want = '', shown = '', pos = START, to = START, rest = START, need = false, last = 0, onScreen = true, using = [], born = 9, place = [0, 0, 1, 1], fade = [0, 0];
  const wake = () => { if (!need && !dead && onScreen) { need = true; last = 0; requestAnimationFrame(draw); } };
  const angle = i => (i - MID) * TURN;
  function near(r, x) { let n = null; for (const i of r.texs.keys()) if (n === null || Math.abs(i - x) < Math.abs(n - x)) n = i; return n; }
  function draw(now) {
    if (dead) return;
    const dt = Math.min(.05, last ? Math.max(0, now - last) / 1000 : .016); last = now; need = false;
    let busy = false;
    const goal = Math.round(to / SKIP) * SKIP; // стоим всегда ровно на кадре, тогда картинка чёткая
    pos += (goal - pos) * (calm ? 1 : 1 - Math.exp(-dt * 7)); if (Math.abs(goal - pos) < .02) pos = goal; else busy = true;
    if (spread < 1.5) { spread += dt; busy = true; if (spread >= 1.5) settle(); }
    const r = get(shown || want), lo = Math.floor(pos / SKIP) * SKIP, hi = Math.min(LAST, lo + SKIP), f = (pos - lo) / SKIP;
    [lo, hi, goal, lo - SKIP, hi + SKIP].forEach(i => { if (i >= 0 && i <= LAST && !r.texs.has(i)) unpack(shown || want, i); });
    let a = lo, b = hi, part = f;
    if (!r.texs.has(lo) || !r.texs.has(hi)) { a = b = near(r, pos); part = 0; }
    if (a === null || !front) return;
    using = [a, b];
    gl.viewport(0, 0, el.width, el.height);
    [[r.texs.get(a)], [r.texs.get(b)], [front], [next || front]].forEach(([t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
    gl.uniform2f(u.view, el.width, el.height); gl.uniform4f(u.at, ...place); gl.uniform4f(u.area, ...box(shown));
    gl.uniform1f(u.a0, angle(a)); gl.uniform1f(u.a1, angle(b)); gl.uniform1f(u.part, part);
    gl.uniform1f(u.uR, next ? .05 + 16 * (Math.min(1.5, spread) / 1.5) ** 1.7 : 0);
    gl.uniform1f(u.gain, 2 ** (BRIGHT[shown] ?? .35)); gl.uniform1f(u.matte, ['tile', 'mix'].includes(cur.lay) ? .12 : 1);
    gl.uniform1f(u.fadeL, fade[0]); gl.uniform1f(u.fadeT, fade[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (busy) wake();
  }
  function settle() { if (!next) return; drop(front); front = next; next = null; spread = 9; }
  function refloor(s, move) {
    const k = own ? own.key(s) : [s.lay, s.color, s.second, box(s.object)].join(); if (k === key) return;
    settle(); const t = lay(s); key = k;
    if (move && front && !calm) { next = t; spread = 0; } else { if (front) drop(front); front = t; }
  }
  function set(s) {
    cur = s; want = s.object;
    if (want === shown) { refloor(s, !own); return wake(); }
    fetchRoom(want).then(ok => { // комнату меняем, когда её первый кадр уже здесь
      if (dead || want !== s.object || shown === want) return;
      if (!ok || !get(want).texs.size) { if (!shown) quit(); return; }
      if (shown) { for (const t of get(shown).texs.values()) drop(t); get(shown).texs.clear(); }
      shown = want; settle(); refloor(cur, false); holder.classList.add('live'); if (!own) showRoom.shown = shown; wake();
    });
  }
  function size() {
    const w = holder.clientWidth, h = holder.clientHeight, narrow = w < 641, middle = own || !!holder.closest('.try'), k = Math.min(devicePixelRatio || 1, 2);
    if (!w || !h) return;
    el.width = Math.round(w * k); el.height = Math.round(h * k);
    let fw, x, y;
    if (middle) { fw = Math.max(w, h * 16 / 9); x = (w - fw) / 2; y = (h - fw * 9 / 16) * .7; fade = [0, 0]; }
    else if (narrow) { fw = w / .58; x = (w - fw) / 2; y = h - fw * 9 / 16; fade = [0, .2]; }
    else { fw = Math.max(h * 16 / 9, w * .8); x = Math.max(w * .66 - fw / 2, w - fw); y = (h - fw * 9 / 16) * .7 + h * .07; fade = [x > 0 ? .3 : 0, .12]; } // чуть ниже и правее: меню и заголовок не закрывают комнату
    place = [x * k, y * k, fw * k, fw * k * 9 / 16]; wake();
  }

  /* ---------- Управление ---------- */
  el.id = own ? 'hallLive' : 'view'; el.setAttribute('aria-hidden', 'true');
  const hint = document.createElement('span'); hint.className = 'hint'; hint.textContent = t('Покрутите комнату');
  let grab = null, moved = false;
  // Точка пола под указателем, та же камера, что в шейдере
  function floorAt(e) {
    const b = el.getBoundingClientRect(), k = el.width / b.width, x = ((e.clientX - b.left) * k - place[0]) / place[2] * 2 - 1, y = 1 - ((e.clientY - b.top) * k - place[1]) / place[3] * 2;
    const E = .25, D = 7.6, T = .31529879, a = angle(pos), ce = Math.cos(E), se = Math.sin(E), ca = Math.cos(a), sa = Math.sin(a), rx = x * T * 16 / 9, uy = y * T;
    const ray = [ca * rx - sa * se * uy - sa * ce, ce * uy - se, -sa * rx - ca * se * uy - ca * ce]; if (ray[1] > -.01) return null;
    const far = (.75 + se * D) / -ray[1]; return [sa * ce * D + ray[0] * far, ca * ce * D + ray[2] * far];
  }
  const clamp = v => Math.max(0, Math.min(LAST, v));
  el.addEventListener('pointerdown', e => { grab = [e.clientX, to]; moved = false; try { el.setPointerCapture(e.pointerId); } catch {} hint.classList.add('gone'); });
  el.addEventListener('pointermove', e => {
    if (grab) { if (Math.abs(e.clientX - grab[0]) > 6) { moved = true; holder.classList.add('turned'); } if (own && !moved) return; to = clamp(grab[1] - (e.clientX - grab[0]) * .005 / TURN * (small ? 1.4 : 1)); wake(); }
    else if (e.pointerType === 'mouse' && !calm && !own) { const r = el.getBoundingClientRect(); to = clamp(rest - ((e.clientX - r.left) / r.width - .5) * 5); wake(); }
  });
  const release = () => { if (grab) { rest = to; grab = null; } };
  el.addEventListener('pointerup', e => { if (own && grab && !moved) { const f = floorAt(e); if (f) own.pick(...f); } release(); }); el.addEventListener('pointercancel', release);
  const seen = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen) wake(); }); seen.observe(holder);
  const sized = new ResizeObserver(size); sized.observe(holder);
  function quit() { // нет связи или видеокарта отключилась: остаётся плоская картинка
    if (dead) return; if (own) { stop(); own.lost(); return; }
    stopRoom3d(); holder.classList.remove('live'); showRoom(showRoom.last);
  }
  el.addEventListener('webglcontextlost', quit);
  set.fresh = () => { settle(); key = ''; };
  set.turn = v => { to = rest = clamp(v); wake(); };
  const stop = () => { dead = true; seen.disconnect(); sized.disconnect(); el.remove(); hint.remove(); rooms.clear(); gl.getExtension('WEBGL_lose_context')?.loseContext(); };
  if (own) { holder.append(el); size(); return { set, stop, turn: set.turn }; }
  stopRoom3d = () => { stop(); stopRoom3d = null; showRoom.engine = null; };
  holder.append(el, hint); size(); showRoom.engine = set; set(showRoom.last);
}
