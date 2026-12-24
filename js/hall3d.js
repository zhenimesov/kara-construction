'use strict';
/* 3D-спортзал. Рисует тот же план, что и hall.js: нажатие на пол выбирает зону или линию. */
function hallEngine(holder, onPick) {
  const T = window.THREE; let gl, dead = false;
  try { gl = new T.WebGLRenderer({ antialias: true, stencil: true, alpha: true }); } catch { return null; }
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, small = Math.min(screen.width, screen.height) < 641, H = 5.6;
  gl.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.75 : 2));
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, 1, 400);
  const R = typeof REAL === 'object' ? REAL : null;
  if (R) R.sky(gl, scene); scene.add(new T.HemisphereLight('#f2f7ff', '#9a8a78', R ? .7 : 2));
  const sun = new T.DirectionalLight('#fff3df', 2); sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 1024 : 2048); sun.shadow.radius = 4; sun.shadow.bias = -.0008; sun.shadow.normalBias = .04;
  scene.add(sun, sun.target);

  const mats = {}, mat = (color, o = {}) => mats[color + JSON.stringify(o)] ??= new T.MeshStandardMaterial({ color, roughness: .6, ...o });
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
  const box = (w, h, d, m, x, y, z) => mesh(new T.BoxGeometry(w, h, d), m, x, y, z);
  function rod(a, b, r, m) {
    const p = new T.Vector3(...a), q = new T.Vector3(...b), o = mesh(new T.CylinderGeometry(r, r, p.distanceTo(q), 14), m);
    o.position.copy(p).add(q).multiplyScalar(.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), q.clone().sub(p).normalize()); return o;
  }
  const texture = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const WHITE = mat('#f4f6f7'), STEEL = mat('#aeb8c0', { metalness: .5, roughness: .35 }), DARK = mat('#22303d'), WOOD3 = mat('#c98a45'), ORANGE = mat('#ef9a26'), RED = mat('#dd4f22');
  const mesh_ = texture(64, 64, (c, w) => { c.strokeStyle = '#fff'; c.lineWidth = 7; c.strokeRect(0, 0, w, w); }); mesh_.wrapS = mesh_.wrapT = T.RepeatWrapping;
  function net(w, h, cell = .14) {
    const g = new T.PlaneGeometry(w, h), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / cell, uv.getY(i) * h / cell);
    const o = new T.Mesh(g, net.m ??= new T.MeshBasicMaterial({ map: mesh_, transparent: true, opacity: .75, side: T.DoubleSide, depthWrite: false })); o.renderOrder = 4; return o;
  }

  /* ---------- Снаряды ---------- */
  function hoop(s, f, L) {
    const e = s * f.l / 2, x = e - s * 1.2 * f.k, r = e - s * 1.575 * f.k, g = new T.Group(), wall = s * L / 2;
    g.add(box(.05, 1.05, 1.8, WHITE, x, 3.43, 0));
    const face = x - s * .035;
    [[1.05, 1.8], [.45, .59]].forEach(([h, w], i) => { const y = i ? 3.28 : 3.43; g.add(box(.02, .06, w, ORANGE, face, y + h / 2 - .03, 0), box(.02, .06, w, ORANGE, face, y - h / 2 + .03, 0), box(.02, h, .06, ORANGE, face, y, w / 2 - .03), box(.02, h, .06, ORANGE, face, y, -w / 2 + .03)); });
    const ring = mesh(new T.TorusGeometry(.23, .022, 10, 36), RED, r, 3.05, 0); ring.rotation.x = Math.PI / 2; g.add(ring, box(Math.abs(x - r) - .2, .04, .12, RED, (x + r) / 2 + s * .1, 3.05, 0));
    const bag = new T.Mesh(new T.CylinderGeometry(.22, .13, .42, 12, 3, true), new T.MeshBasicMaterial({ color: '#fff', wireframe: true })); bag.position.set(r, 2.83, 0); g.add(bag);
    if (Math.abs(wall - x) < 4.5) [[3.75, .5], [3.75, -.5], [3.1, 0]].forEach(([y, z]) => g.add(rod([x, y, z], [wall, y, z], .045, DARK)));
    else { const b = e + s * 1.1; g.add(box(1.3, .4, 1.1, DARK, b, .2, 0), rod([b, .3, 0], [b, 2.4, 0], .1, DARK), rod([b, 2.3, 0], [x, 3.5, 0], .08, DARK), rod([b, 1.7, 0], [x, 3.1, 0], .05, DARK)); }
    return g;
  }
  function middleNet(w, top, tall) {
    const g = new T.Group(), z = w / 2 + .5, n = net(z * 2, tall); n.position.set(0, top - tall / 2, 0); n.rotation.y = Math.PI / 2;
    g.add(n, box(.03, .07, z * 2, WHITE, 0, top, 0)); [-z, z].forEach(q => g.add(rod([0, 0, q], [0, top + .08, q], .05, ORANGE))); return g;
  }
  function goal(s, f) { // ворота 3×2 м, стойки в красно-белую полоску
    const x = s * f.l / 2, b = x + s * .85, g = new T.Group(), k = f.k, y = 2 * k, z = 1.5 * k;
    const bar = (p, q, n) => { for (let i = 0; i < n; i++) { const at = v => p.map((c, j) => c + (q[j] - c) * v); g.add(rod(at(i / n), at((i + 1) / n), .06, i % 2 ? RED : WHITE)); } };
    [-z, z].forEach(q => { bar([x, 0, q], [x, y, q], 9); const m = net(.85, y * .8); m.position.set((x + b) / 2, y * .4, q); g.add(m); });
    [-z, z].forEach(q => g.add( rod([b, 0, q], [b, y * .8, q], .025, STEEL), rod([x, y, q], [b, y * .8, q], .025, STEEL), rod([x, .03, q], [b, .03, q], .025, STEEL)));
    bar([x, y, -z], [x, y, z], 15); g.add(rod([b, .03, -z], [b, .03, z], .025, STEEL));
    const n = net(z * 2, y * .8); n.position.set(b, y * .4, 0); n.rotation.y = Math.PI / 2; g.add(n); return g;
  }
  function ball(x, z, r, color, seam) {
    const g = new T.Group(); g.position.set(x, r, z); g.add(mesh(new T.SphereGeometry(r, 28, 20), mat(color, { roughness: .75 })));
    [[0, 0], [Math.PI / 2, .3], [0, Math.PI / 2]].forEach(([a, b]) => { const t = mesh(new T.TorusGeometry(r * 1.003, r * .035, 6, 40), mat(seam)); t.rotation.set(a, b, 0); g.add(t); }); return g;
  }
  function room({ L, W }) {
    const g = new T.Group(), sky = room.sky ??= new T.MeshBasicMaterial({ color: '#bfe0f5' });
    // У стен видна только внутренняя сторона, поэтому ближние не закрывают зал
    [[L, 0, -W / 2, 0], [L, 0, W / 2, Math.PI], [W, -L / 2, 0, Math.PI / 2], [W, L / 2, 0, -Math.PI / 2]].forEach(([w, x, z, turn], i) => {
      const s = new T.Group(); s.position.set(x, 0, z); s.rotation.y = turn;
      const flat = (a, h, m, u, y, d) => { const o = mesh(new T.PlaneGeometry(a, h), m, u, y, d); o.castShadow = false; s.add(o); };
      flat(w, H, mat('#e6ebee'), 0, H / 2, 0); flat(w, 1.9, mat('#4a7ba8'), 0, .95, .02); flat(w, .12, ORANGE, 0, 1.96, .03);
      if (i < 2) { const n = Math.max(2, Math.floor(w / 5)), step = w / n; for (let k = 0; k < n; k++) { const u = (k + .5) * step - w / 2; flat(step * .72 + .16, 1.66, WHITE, u, 4.3, .03); flat(step * .72, 1.5, sky, u, 4.3, .05); flat(.07, 1.5, WHITE, u, 4.3, .06); } }
      g.add(s);
    });
    // Шведские стенки и скамейки вдоль дальней стены
    for (const q of [-1, 1]) for (let i = 0; i < 2; i++) {
      const x = q * (L * .3 + i * 1.05), z = -W / 2 + .12; if (Math.abs(x) > L / 2 - .7) continue;
      [-.48, .48].forEach(a => g.add(box(.06, 2.6, .14, WOOD3, x + a, 1.3, z))); for (let y = .25; y < 2.6; y += .26) g.add(rod([x - .48, y, z + .04], [x + .48, y, z + .04], .022, WOOD3));
    }
    for (const x of [-1.8, 1.8]) g.add(box(3, .06, .3, WOOD3, x, .44, -W / 2 + .35), box(.06, .42, .26, DARK, x - 1.2, .21, -W / 2 + .35), box(.06, .42, .26, DARK, x + 1.2, .21, -W / 2 + .35));
    return g;
  }

  /* ---------- Пол ---------- */
  const TW = Math.min(small ? 2048 : 3072, gl.capabilities.maxTextureSize), sheet = document.createElement('canvas');
  const boards = document.createElement('canvas'); boards.width = 800; boards.height = 480;
  { const c = boards.getContext('2d'), r = random(5); for (let y = 0, j = 0; y < 480; y += 16, j++) for (let x = -200 * (j * .37 % 1); x < 800; x += 200) { c.save(); c.translate(x, y); c.beginPath(); c.rect(0, 0, 200, 16); c.clip(); plank(c, 200, 16, '#c98f52', r); c.restore(); } }
  let floorTex = null, size = '';
  const floorMat = new T.MeshStandardMaterial({ roughness: .4, transparent: true, opacity: .92 }), floor = new T.Mesh(new T.PlaneGeometry(1, 1), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.renderOrder = 2;
  const mask = new T.Mesh(floor.geometry, new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilZPass: T.ReplaceStencilOp }));
  mask.rotation.x = floor.rotation.x; mask.renderOrder = -3; scene.add(mask, floor);
  function drawFloor(p) {
    const k = TW / p.L, h = Math.round(p.W * k), c = sheet.getContext('2d'); sheet.width = TW; sheet.height = h;
    c.setTransform(k, 0, 0, k, TW / 2, h / 2);
    const wood = c.createPattern(boards, 'repeat'); wood.setTransform(new DOMMatrix().scale(.01));
    p.parts.forEach(x => { const [n, color] = HALL_COLORS[colorOf(x.id)]; c.fillStyle = n === 'Под дерево' ? wood : color; c.fill(new Path2D(x.d)); });
    if (SHOT.chip) { c.save(); const g = c.createPattern(SHOT.chip, 'repeat'); g.setTransform(new DOMMatrix().scale(1.6 / 512)); c.globalCompositeOperation = 'hard-light'; c.globalAlpha = .6; c.fillStyle = g; c.fillRect(-p.L / 2, -p.W / 2, p.L, p.W); c.restore(); }
    c.lineWidth = Math.max(.09, p.L / 330); c.lineJoin = 'miter'; p.lines.forEach(x => { c.strokeStyle = HALL_COLORS[colorOf(x.id)][1]; c.stroke(new Path2D(x.d)); });
    if (hall.mark) { const m = [...p.parts, ...p.lines].find(x => x.id === hall.part); c.strokeStyle = '#ffb648'; c.lineWidth *= 1.6; c.setLineDash([.55, .35]); if (m) c.stroke(new Path2D(m.d)); c.setLineDash([]); }
    floorTex?.dispose(); floorTex = new T.Texture(sheet); floorTex.colorSpace = T.SRGBColorSpace; floorTex.anisotropy = gl.capabilities.getMaxAnisotropy();
    floorTex.onUpdate = () => { sheet.width = sheet.height = 1; }; // холст больше не нужен, рисунок уже в видеокарте
    floorTex.needsUpdate = true; gl.initTexture(floorTex); floorMat.map = floorTex; floorMat.needsUpdate = true;
  }

  /* ---------- Сборка ---------- */
  let real = null, copy = null, now = null, born = 9;
  const slab = mat('#0a1621'), twins = new Map();
  // Отражение: перевёрнутая копия, видная только сквозь пол
  const twin = m => { if (!twins.has(m)) { const c = m.clone(); Object.assign(c, { stencilWrite: true, stencilRef: 1, stencilFunc: T.EqualStencilFunc }); twins.set(m, c); } return twins.get(m); };
  function label(text) {
    const s = new T.Sprite(new T.SpriteMaterial({ map: texture(256, 96, (c, w, h) => { c.font = '600 60px Montserrat,Arial,sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2); }), depthTest: false })); s.renderOrder = 6; return s;
  }
  function build(p) {
    [real, copy].forEach(g => { g?.removeFromParent(); }); real?.traverse(o => { o.geometry?.dispose(); if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } });
    const { L, W, fits } = p; floor.scale.set(L, W, 1); mask.scale.copy(floor.scale);
    const gear = new T.Group(); real = new T.Group(); real.add(room(p), gear);
    if (fits.b?.k) gear.add(hoop(-1, fits.b, L), hoop(1, fits.b, L), ball(-fits.b.l * .2, fits.b.w * .3, .16, '#e07a24', '#3a1d0c'), ball(-fits.b.l * .17, fits.b.w * .35, .16, '#e07a24', '#3a1d0c'));
    const gates = fits.f?.k ? fits.f : fits.b?.k ? { l: L - 1.84, k: Math.min(1, W / 9) } : null; // в школьном зале ворота стоят и под щитами
    if (gates) gear.add(goal(-1, gates), goal(1, gates));
    if (fits.f?.k) gear.add(ball(fits.f.l * .12, fits.f.w * .16, .14, '#f4f6f7', '#22303d'));
    if (hall.play === 'v' && fits.v?.k) gear.add(middleNet(fits.v.w, 2.43, 1), ball(fits.v.l * .3, fits.v.w * .36, .14, '#f2cf3b', '#2f6fae')); else if (hall.play === 'd' && fits.d?.k) gear.add(middleNet(fits.d.w - .8, 1.55, .76));
    copy = real.clone(true); copy.scale.y = -1; copy.traverse(o => { o.castShadow = o.receiveShadow = false; if (o.material) o.material = twin(o.material); o.renderOrder = -2; });
    // Лампы видны только бликами на полу
    for (let i = 0, n = Math.max(3, Math.round(L / 7)); i < n; i++) for (const q of [-.25, .25]) { const m = new T.Mesh(new T.PlaneGeometry(2.6, .5), twin(room.lamp ??= new T.MeshBasicMaterial({ color: '#ffffff', side: T.DoubleSide }))); m.rotation.x = Math.PI / 2; m.position.set((i + .5) * L / n - L / 2, 7, q * W); m.renderOrder = -2; copy.add(m); }
    [[L, 0, W / 2, 0], [L, 0, -W / 2, Math.PI], [W, L / 2, 0, Math.PI / 2], [W, -L / 2, 0, -Math.PI / 2]].forEach(([w, x, z, t]) => { const o = mesh(new T.PlaneGeometry(w, .45), slab, x, -.225, z); o.rotation.y = t; o.castShadow = false; real.add(o); });
    const a = label(`${fmt(L, 2)} ${t('{0} м', '').trim()}`), b = label(`${fmt(W, 2)} ${t('{0} м', '').trim()}`); a.userData.at = [0, W / 2]; b.userData.at = [L / 2, 0]; real.add(a, b); real.userData.labels = [a, b];
    scene.add(real, copy); real.userData.gear = gear; born = calm ? 9 : 0;
    sun.position.set(L * .28, 20, W * .55); const r = Math.hypot(L, W) / 2 + 2; Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 60 + r }); sun.shadow.camera.updateProjectionMatrix();
  }
  function set(p) {
    const k = [p.L, p.W, hall.on.join(''), hall.play].join(); now = p; drawFloor(p);
    if (k !== size) { build(p); size = k; }
    wake();
  }

  /* ---------- Камера и показ ---------- */
  const view = { a: calm ? 0 : .6, e: calm ? .72 : .4, ta: 0, te: .72 }, v = new T.Vector3();
  let need = false, last = 0, onScreen = true, dist = 0;
  const wake = () => { if (!need && onScreen) { need = true; last = 0; requestAnimationFrame(frame); } };
  function place(d) { const c = Math.cos(view.e); cam.position.set(Math.sin(view.a) * c * d, Math.sin(view.e) * d, Math.cos(view.a) * c * d); cam.lookAt(0, .6, 0); cam.updateMatrixWorld(); }
  // Самое близкое расстояние, при котором зал целиком в кадре
  function best() {
    let lo = 5, hi = 300;
    for (let i = 0; i < 18; i++) {
      const d = (lo + hi) / 2; place(d);
      const ok = [-1, 1].every(x => [-1, 1].every(z => [0, H].every(y => { if (y && x * cam.position.x > now.L / 2 && z * cam.position.z > now.W / 2) return true; /* обе стены этого угла не видны */ v.set(x * now.L / 2, y, z * now.W / 2).project(cam); return Math.abs(v.x) < (cam.aspect < 1.25 ? .93 : .86) && v.y > (cam.aspect < 1.25 ? -.66 : -.8) && v.y < .95 && v.z < 1; })));
      ok ? hi = d : lo = d;
    }
    return hi;
  }
  function frame(time) {
    if (dead) return;
    const dt = Math.min(.05, last ? Math.max(0, time - last) / 1000 : .016); last = time; let busy = false;
    const f = calm ? 1 : 1 - Math.exp(-dt * 4.5); view.a += (view.ta - view.a) * f; view.e += (view.te - view.e) * f;
    if (Math.abs(view.ta - view.a) + Math.abs(view.te - view.e) > .0005) busy = true;
    if (born < 1.2) { born += dt; busy = true; const g = real.userData.gear, i = copy.children[1]; g.children.forEach((o, n) => { const q = Math.max(.001, Math.min(1, (born - n * .07) / .5)), s = 1 - (1 - q) ** 3; o.scale.y = i.children[n].scale.y = s; }); }
    const d = best(); dist = dist ? dist + (d - dist) * (calm ? 1 : Math.min(1, f * 2)) : d; if (Math.abs(d - dist) > .02) busy = true;
    place(dist);
    real.userData.labels.forEach((s, i) => { const [x, z] = s.userData.at, side = i ? Math.sign(Math.sin(view.a)) || 1 : Math.sign(Math.cos(view.a)) || 1, o = dist * .03, face = Math.abs(i ? Math.cos(view.a) : Math.sin(view.a)) > .85 ? .92 : 0; /* смотрим прямо: подпись у ближнего угла, а не поверх стены */ s.position.set(i ? side * (x + o * (face ? 1.2 : 1)) : face * now.L / 2 * Math.sign(Math.sin(view.a)), 0, i ? face * now.W / 2 * Math.sign(Math.cos(view.a)) : side * (z + o * (face ? 1.2 : 1))); s.scale.set(dist * .085, dist * .032, 1); });
    gl.render(scene, cam); need = busy && onScreen; if (need) requestAnimationFrame(frame);
  }
  const el = gl.domElement; el.id = 'hallView'; el.setAttribute('aria-hidden', 'true'); holder.append(el);
  function resize() {
    const w = holder.clientWidth, h = holder.clientHeight; if (!w || !h) return;
    if (!holder.classList.contains('turned')) { const tall = w / h < 1.25; view.ta = tall ? Math.PI / 2 : 0; view.te = tall ? .85 : .72; if (calm) { view.a = view.ta; view.e = view.te; } } // зал стоит ровно; на высоком экране уходит вглубь
    gl.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); dist = 0; wake(); }

  /* ---------- Мышь и палец ---------- */
  const probe = document.createElement('canvas').getContext('2d'), ray = new T.Raycaster(), ground = new T.Plane(new T.Vector3(0, 1, 0), 0);
  function partAt(e) {
    const r = el.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
    const q = ray.ray.intersectPlane(ground, v); if (!q || Math.abs(q.x) > now.L / 2 || Math.abs(q.z) > now.W / 2) return null;
    probe.lineWidth = Math.max(.3, dist * (e.pointerType === 'touch' ? .014 : .008));
    const x = q.x, z = q.z, line = [...now.lines].reverse().find(l => probe.isPointInStroke(new Path2D(l.d), x, z));
    return (line ?? [...now.parts].reverse().find(l => probe.isPointInPath(new Path2D(l.d), x, z)))?.id;
  }
  let grab = null;
  el.addEventListener('pointerdown', e => { grab = { x: e.clientX, y: e.clientY, a: view.ta, e: view.te, moved: false }; try { el.setPointerCapture(e.pointerId); } catch {} });
  el.addEventListener('pointermove', e => {
    if (!grab) { if (e.pointerType === 'mouse') el.style.cursor = partAt(e) ? 'pointer' : 'grab'; return; }
    const dx = e.clientX - grab.x, dy = e.clientY - grab.y; if (Math.hypot(dx, dy) > 6) grab.moved = true;
    if (grab.moved) { view.ta = grab.a - dx * .007; view.te = Math.max(.16, Math.min(1.5, grab.e + dy * .005)); el.style.cursor = 'grabbing'; holder.classList.add('turned'); wake(); }
  });
  el.addEventListener('pointerup', e => { if (grab && !grab.moved) { const id = partAt(e); if (id) onPick(id); } grab = null; });
  el.addEventListener('pointercancel', () => { grab = null; });
  el.addEventListener('webglcontextlost', () => { if (dead) return; dead = true; el.remove(); holder.dispatchEvent(new Event('lost')); });
  const seen = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen && now) wake(); }), sized = new ResizeObserver(resize);
  seen.observe(holder); sized.observe(holder); resize();
  const relight = () => { if (now) wake(); }; R?.wake.push(relight);
  const stop = () => { dead = true; seen.disconnect(); sized.disconnect(); if (R) R.wake.splice(R.wake.indexOf(relight), 1); el.remove(); gl.dispose(); gl.forceContextLoss(); };
  return { set, view, stop };
}
