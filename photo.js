'use strict';
/* Вариант 2: настоящие круговые съёмки помещений (Poly Haven, CC0). Новый пол кладётся на фото
   в точной перспективе; свет, тени и блики берутся с той же съёмки.
   at: куда смотрим, wall: к какой стене параллелен рисунок (доля круга), h: высота камеры, r: до стен, м */
const SHOTS = {
  school: { at: .56, wall: .221, h: 1.6, r: 6, tint: [1.03, 1, .9], lit: .92 },
  medical: { at: .74, wall: .39, h: 1.6, r: 3.4, tint: [.94, 1, 1.06], lit: 1 },
  office: { at: .5, wall: .3, h: 1.6, r: 2.8, tint: [1, .99, .97], lit: .82 },
  sport: { at: .42, wall: .63, h: 1.7, r: 9, tint: [1, 1, .98], lit: .95 },
  server: { at: .5, wall: .33, h: 1.6, r: 2.8, tint: [.98, .99, 1.02], lit: .9 },
  home: { at: .56, wall: .557, h: 1.6, r: 3.2, tint: [1.05, 1, .9], lit: .85 },
};
const GYM = { l: 26.6, w: 12.2, off: .45, sheet: 28 }; // размер зала на съёмке

function photoStage(holder, o) {
  const T = window.THREE; let gl;
  try { gl = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' }); } catch { return null; }
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, small = Math.min(screen.width, screen.height) < 641;
  gl.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.75 : 2)); gl.outputColorSpace = T.LinearSRGBColorSpace;
  const u = { pano: { value: null }, mask: { value: null }, light: { value: null }, mapA: { value: null }, mapB: { value: null }, uR: { value: 0 }, dim: { value: 0 }, look: { value: new T.Vector2() }, lens: { value: new T.Vector4() }, h: { value: 1.6 }, rad: { value: 4 }, axis: { value: new T.Vector2() }, scA: { value: 12 }, scB: { value: 12 }, off: { value: 0 }, gloss: { value: 1 }, tint: { value: new T.Vector3(1, 1, 1) } };
  const scene = new T.Scene(), cam = new T.Camera();
  scene.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: u, depthTest: false,
    vertexShader: 'out vec2 q; void main(){ q = position.xy; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `precision highp float; in vec2 q; out vec4 color;
      uniform sampler2D pano, mask, light, mapA, mapB; uniform float uR, dim, h, rad, scA, scB, off, gloss; uniform vec2 look, axis; uniform vec4 lens; uniform vec3 tint;
      const float PI = 3.14159265;
      vec2 at(vec3 d){ return vec2(atan(d.x, d.z) / (2. * PI) + .5, (50. - degrees(asin(clamp(d.y, -1., 1.)))) / 120.); }
      void main(){
        vec2 s = (q - lens.zw) * lens.xy; float cy = cos(look.x), sy = sin(look.x), cp = cos(look.y), sp = sin(look.y);
        vec3 f = vec3(sy * cp, sp, cy * cp), r = vec3(cy, 0., -sy), d = normalize(f + s.x * r + s.y * cross(f, r));
        vec2 uv = at(d); vec3 c = textureLod(pano, uv, 0.).rgb;
        vec2 g = d.xz / max(-d.y, .02) * h, k = vec2(dot(g, axis), dot(g, vec2(axis.y, -axis.x)) + off);
        vec3 a = texture(mapA, k / scA + .5).rgb, b = texture(mapB, k / scB + .5).rgb;
        if (d.y < 0.) {
          float m = textureLod(mask, uv, 0.).r, n = textureLod(light, uv, 0.).r;
          float near = distance(g, vec2(sy, cy) * h * 1.6);
          vec3 v = pow(mix(a, b, 1. - smoothstep(uR - .35, uR, near)), vec3(2.2)) * tint * n * n * 4.;
          // отражение: луч отскакивает от пола и попадает в стену на расстоянии rad
          vec2 e = d.xz; float A = dot(e, e), B = dot(g, e), C = dot(g, g) - rad * rad; vec3 w = vec3(d.x, -d.y, d.z);
          if (C < 0.) { float t = (-B + sqrt(B * B - A * C)) / A; w = normalize(vec3(g + e * t, -h - d.y * t).xzy); }
          vec3 z = pow(textureLod(pano, at(w), 4.5).rgb, vec3(2.2));
          v = mix(v, z, gloss * (.05 + .5 * pow(1. + d.y, 3.)));
          c = mix(c, pow(max(v, 0.), vec3(1. / 2.2)), smoothstep(.08, .92, m));
        }
        color = vec4(mix(vec3(.047, .106, .165), c, dim), 1.);
      }` })));
  const load = (src, mips) => new Promise((ok, no) => new T.TextureLoader().load(src, x => { x.flipY = false; x.colorSpace = T.NoColorSpace; x.wrapS = T.RepeatWrapping; x.generateMipmaps = !!mips; x.minFilter = mips ? T.LinearMipmapLinearFilter : T.LinearFilter; ok(x); }, undefined, no));
  const big = !small && gl.capabilities.maxTextureSize >= 6144, ready = new Map();
  function fetchRoom(id) {
    if (!ready.has(id)) {
      ready.set(id, Promise.all([load(`assets/room/${id}${big ? '' : '-s'}.webp`, true), load(`assets/room/${id}-mask.webp`), load(`assets/room/${id}-light.webp`)]));
      ready.get(id).catch(() => ready.delete(id));
      if (ready.size > 3) { const [old, p] = [...ready].find(([k]) => k !== id && k !== shown) ?? []; if (old) { ready.delete(old); p.then(x => x.forEach(i => i.dispose()), () => {}); } }
    }
    return ready.get(id);
  }

  /* ---------- Пол ---------- */
  let shown = null, wanted = null, front = null, spreading = false, spread = 0, born = 0, on = true, need = false, last = 0;
  function lay(sheet, metres, gloss, slow) {
    const x = new T.CanvasTexture(sheet); x.flipY = false; x.colorSpace = T.NoColorSpace; x.wrapS = x.wrapT = T.MirroredRepeatWrapping; x.anisotropy = gl.capabilities.getMaxAnisotropy(); x.minFilter = T.LinearMipmapLinearFilter;
    gl.initTexture(x); sheet.width = sheet.height = 1; u.gloss.value = gloss;
    if (spreading) settle();
    if (front && slow && !calm) { u.mapB.value = x; u.scB.value = metres; u.uR.value = 0; spreading = true; spread = 0; }
    else { front?.dispose(); front = x; u.mapA.value = u.mapB.value = x; u.scA.value = u.scB.value = metres; }
    wake();
  }
  function settle() { front.dispose(); front = u.mapA.value = u.mapB.value; u.scA.value = u.scB.value; u.uR.value = 0; spreading = false; }
  async function room(id, then) {
    wanted = id;
    if (id === shown) { then(true); return; }
    let x; try { x = await fetchRoom(id); } catch { if (!shown) fail(); return; }
    if (wanted !== id) return;
    const s = SHOTS[id]; [u.pano.value, u.mask.value, u.light.value] = x; const lon = (s.wall - .25) * 2 * Math.PI;
    u.h.value = s.h; u.rad.value = s.r; u.axis.value.set(Math.sin(lon), Math.cos(lon)); u.off.value = id === 'sport' ? GYM.off : 0; u.tint.value.set(...s.tint).multiplyScalar(s.lit);
    shown = id; rest.a = view.ta = (s.at - .5) * 2 * Math.PI; rest.e = view.te = o.pitch(id); view.e = view.te; view.a = view.ta - (calm ? 0 : .3); born = calm ? 1 : 0; then(false); holder.classList.add('live'); wake();
  }

  /* ---------- Камера ---------- */
  const view = { a: 0, e: -.2, ta: 0, te: -.2 }, rest = { a: 0, e: -.2 };
  const wake = () => { if (!need && on) { need = true; last = 0; requestAnimationFrame(frame); } };
  function frame(now) {
    const dt = Math.min(.05, last ? Math.max(0, now - last) / 1000 : .016); last = now; let busy = false;
    if (born < 1) { born = Math.min(1, born + dt / .6); busy = true; } u.dim.value = born;
    if (spreading) { spread += dt; busy = true; u.uR.value = 14 * (spread / 1.3) ** 1.8; if (spread > 1.3) settle(); }
    const f = calm ? 1 : 1 - Math.exp(-dt * 5); view.a += (view.ta - view.a) * f; view.e += (view.te - view.e) * f;
    if (Math.abs(view.ta - view.a) + Math.abs(view.te - view.e) > .0004) busy = true;
    u.look.value.set(view.a, view.e); if (shown && front) gl.render(scene, cam);
    need = busy && on; if (need) requestAnimationFrame(frame);
  }
  const el = gl.domElement;
  function size() {
    const w = holder.clientWidth, h = holder.clientHeight; if (!w || !h) return;
    const narrow = w < 641, l = o.lens(narrow), ty = Math.tan(l.fov * Math.PI / 360); gl.setSize(w, h); u.lens.value.set(ty * w / h, ty, l.x, l.y); wake();
  }
  // точка пола под пальцем, в метрах вдоль и поперёк зала
  function ground(e) {
    const r = el.getBoundingClientRect(), L = u.lens.value, x = ((e.clientX - r.left) / r.width * 2 - 1 - L.z) * L.x, y = (1 - (e.clientY - r.top) / r.height * 2 - L.w) * L.y;
    const [cy, sy, cp, sp] = [Math.cos(view.a), Math.sin(view.a), Math.cos(view.e), Math.sin(view.e)], dy = sp + y * cp; if (dy > -.01) return null;
    const dx = sy * cp + x * cy - y * sy * sp, dz = cy * cp - x * sy - y * cy * sp, k = u.h.value / -dy, A = u.axis.value;
    return [(dx * A.x + dz * A.y) * k, (dx * A.y - dz * A.x) * k + u.off.value, k];
  }
  let grab = null;
  el.addEventListener('pointerdown', e => { grab = { x: e.clientX, y: e.clientY, a: view.ta, e: view.te, moved: false }; try { el.setPointerCapture(e.pointerId); } catch {} });
  el.addEventListener('pointermove', e => {
    if (!grab) { if (e.pointerType === 'mouse') { if (o.over) el.style.cursor = o.over(ground(e), e) ? 'pointer' : 'grab'; } return; }
    const dx = e.clientX - grab.x, dy = e.clientY - grab.y; if (Math.hypot(dx, dy) > 6) grab.moved = true;
    if (grab.moved) { view.ta = grab.a - dx * .0028; view.te = Math.max(-.6, Math.min(.12, grab.e + dy * .0022)); el.style.cursor = 'grabbing'; o.turned?.(); wake(); }
  });
  el.addEventListener('pointerup', e => { if (grab && !grab.moved) o.tap?.(ground(e), e); grab = null; el.style.cursor = ''; });
  el.addEventListener('pointercancel', () => { grab = null; });
  const fail = () => { gl.dispose(); el.remove(); o.fail(); };
  el.addEventListener('webglcontextlost', fail);
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) wake(); }).observe(holder);
  el.setAttribute('aria-hidden', 'true'); holder.append(el); new ResizeObserver(size).observe(holder); size();
  return { el, lay, room, small, view, ground };
}
const newSheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/* ---------- Первый экран ---------- */
(() => {
  const holder = document.querySelector('.room'); if (!holder || !showRoom.last) return;
  const hint = document.createElement('span'); hint.className = 'hint'; hint.textContent = t('Покрутите комнату');
  const st = photoStage(holder, {
    lens: n => n ? { fov: 80, x: 0, y: -.2 } : { fov: 74, x: .34, y: .12 }, pitch: id => ({ sport: -.28, school: -.3 })[id] ?? -.38,
    turned: () => hint.classList.add('gone'),
    fail: () => { holder.classList.remove('live'); hint.remove(); showRoom.engine = null; showRoom(showRoom.last); },
  });
  if (!st) return;
  st.el.id = 'view'; holder.append(hint);
  const TW = st.small ? 2048 : 3072; let key = '';
  function draw(s, same) {
    const c = newSheet(TW, TW), court = s.lay === 'court', M = court ? GYM.sheet : 12, px = TW / M;
    if (court) {
      const x = c.getContext('2d'); cover(x, 'chip', s.color, 0, 0, TW, TW, px * 1.4);
      x.setTransform(px, 0, 0, px, TW / 2, TW / 2); x.strokeStyle = '#fff'; x.fillStyle = '#ef9a26'; x.lineWidth = .07; const L = 12.2, W = 5.6;
      x.beginPath(); x.arc(0, 0, 1.8, 0, 7); x.fill(); x.stroke(); x.strokeRect(-L, -W, 2 * L, 2 * W);
      for (const k of [-1, 1]) { x.fillRect(Math.min(k * L, k * (L - 5.8)), -2.45, 5.8, 4.9); x.strokeRect(Math.min(k * L, k * (L - 5.8)), -2.45, 5.8, 4.9); x.beginPath(); x.arc(k * (L - 5.8), 0, 1.8, 0, 7); x.stroke(); x.beginPath(); x.ellipse(k * (L - 1.4), 0, 6.75, 5.1, 0, k > 0 ? Math.PI / 2 : -Math.PI / 2, k > 0 ? Math.PI * 1.5 : Math.PI / 2); x.stroke(); }
      x.beginPath(); x.moveTo(0, -W); x.lineTo(0, W); x.stroke();
    } else { const k = s.lay === 'wave' ? TW / 1000 : 1; paint(c, s.lay, k > 1 ? s.second : s.color, .19 * px / k, s.color, k); } // в кадре видна левая половина рисунка: там выбранный цвет
    st.lay(c, M, ['tile', 'mix'].includes(s.lay) ? .12 : s.lay === 'wave' || s.lay === 'chips' || s.lay === 'court' ? 1 : .8, same);
  }
  function set(s) { st.room(SHOTS[s.object] ? s.object : 'office', same => { const k = [s.lay, s.color, s.second].join(); if (same && k === key) return; key = k; draw(s, same); }); }
  set.fresh = () => { key = ''; };
  showRoom.engine = set; set(showRoom.last);
})();

/* ---------- Спортзал: план, вписанный в зал на съёмке ---------- */
function hallEngine(holder, onPick) {
  let now = null; const probe = document.createElement('canvas').getContext('2d'), scale = () => Math.min(GYM.l / now.L, GYM.w / now.W);
  function part(g, e) {
    if (!g || !now) return null; const k = scale(), x = g[0] / k, y = g[1] / k; if (Math.abs(x) > now.L / 2 || Math.abs(y) > now.W / 2) return null;
    probe.lineWidth = Math.max(.25, g[2] / k * (e.pointerType === 'touch' ? .04 : .02)); const p = l => new Path2D(l.d);
    return ([...now.lines].reverse().find(l => probe.isPointInStroke(p(l), x, y)) ?? [...now.parts].reverse().find(l => probe.isPointInPath(p(l), x, y)))?.id;
  }
  const st = photoStage(holder, {
    lens: n => ({ fov: n ? 78 : 62, x: 0, y: 0 }), pitch: () => -.24, turned: () => holder.classList.add('turned'),
    over: part, tap: (g, e) => { const id = part(g, e); if (id) onPick(id); }, fail: () => holder.dispatchEvent(new Event('lost')),
  });
  if (!st) return null;
  st.el.id = 'hallView';
  function draw() {
    const TW = st.small ? 2048 : 4096, c = newSheet(TW, TW / 2), x = c.getContext('2d'), px = TW / GYM.sheet, k = scale() * px, tone = id => HALL_COLORS[colorOf(id)];
    const wood = (() => { const b = newSheet(1200, 720), q = b.getContext('2d'), r = random(5); for (let y = 0, j = 0; y < 720; y += 24, j++) for (let i = -300 * (j * .37 % 1); i < 1200; i += 300) { q.save(); q.translate(i, y); q.beginPath(); q.rect(0, 0, 300, 24); q.clip(); plank(q, 300, 24, '#c98f52', r); q.restore(); } const p = x.createPattern(b, 'repeat'); p.setTransform(new DOMMatrix().scale(.0065)); return p; })();
    const fill = id => tone(id)[0] === 'Под дерево' ? wood : tone(id)[1];
    x.setTransform(k, 0, 0, k, TW / 2, TW / 4); x.fillStyle = fill(now.parts[0].id); x.fillRect(-60, -60, 120, 120);
    now.parts.forEach(p => { x.fillStyle = fill(p.id); x.fill(new Path2D(p.d)); });
    if (SHOT.chip) { x.save(); const g = x.createPattern(SHOT.chip, 'repeat'); g.setTransform(new DOMMatrix().scale(1.4 / 512)); x.globalCompositeOperation = 'hard-light'; x.fillStyle = g; x.fillRect(-60, -60, 120, 120); x.restore(); }
    x.lineWidth = Math.max(.06, now.L / 420); now.lines.forEach(p => { x.strokeStyle = tone(p.id)[1]; x.stroke(new Path2D(p.d)); });
    if (hall.mark) { const m = [...now.parts, ...now.lines].find(p => p.id === hall.part); x.strokeStyle = '#ffb648'; x.lineWidth *= 1.6; x.setLineDash([.55, .35]); if (m) x.stroke(new Path2D(m.d)); }
    st.lay(c, GYM.sheet, .9, false);
  }
  return { set: p => { now = p; st.room('sport', draw); }, view: st.view };
}
