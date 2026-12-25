'use strict';
/* «Макет»: мультяшная 3D-комната первого экрана. Краски в три тона, тёмный контур, пухлые формы. Если WebGL недоступен, остаётся плоская картинка. */
function startRoom3d() {
  stopRoom3d?.();
  const T = window.THREE, holder = document.querySelector('.room');
  if (!T || !holder) return;
  let gl;
  try { gl = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch { return; }
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const NAVY = '#0c1b2a', FW = 28, FD = 7.2, BACK = -2.2;
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
  gl.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 641 ? 1.75 : 2));
  const scene = new T.Scene(); scene.background = new T.Color(NAVY);
  const INK = '#14212e', WALLS = { school: ['#c4e8ff', '#7cc6ee'], medical: ['#a9e4dc', '#6cc7bd'], office: ['#ffe6ad', '#f9cb6c'], sport: ['#ffc49a', '#f3935c'], server: ['#c3bdf7', '#9189e0'], home: ['#ffc7cf', '#f093a2'] }; // верх и низ стены
  const cam = new T.PerspectiveCamera(35, 1, .5, 60);
  scene.add(new T.HemisphereLight('#eaf3ff', '#b9a894', 2));
  const sun = new T.DirectionalLight('#fff6e6', 2.1);
  sun.position.set(-4.5, 7.5, 6); sun.castShadow = true; sun.shadow.mapSize.setScalar(innerWidth < 641 ? 1024 : 2048); sun.shadow.radius = 1.5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 6, bottom: -5, near: 1, far: 22 });
  scene.add(sun);

  /* ---------- Кирпичики ---------- */
  const mats = {};
  const steps = new T.DataTexture(new Uint8Array([150, 215, 255]), 3, 1, T.RedFormat); steps.minFilter = steps.magFilter = T.NearestFilter; steps.needsUpdate = true;
  const mat = color => mats[color] ??= new T.MeshToonMaterial({ color, gradientMap: steps });
  // Контур: та же фигура, вывернутая и чуть раздутая. Толщина одинаковая у больших и маленьких вещей
  const ink = new T.MeshBasicMaterial({ color: INK, side: T.BackSide });
  ink.onBeforeCompile = s => { s.vertexShader = 'attribute vec3 out3;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n mvPosition.xyz += normalize(normalMatrix * out3) * .017; gl_Position = projectionMatrix * mvPosition;'); };
  function outline(o) {
    const g = o.geometry; g.computeBoundingBox(); const s = g.boundingBox.getSize(new T.Vector3()).multiply(o.scale).toArray().sort((a, b) => a - b);
    if (s[1] < .03) return; // сетка ворот и тонкие провода без контура
    const p = g.attributes.position, n = g.attributes.normal, sum = new Map(), at = i => [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 2000)).join();
    for (let i = 0; i < p.count; i++) { const k = at(i), m = sum.get(k) ?? sum.set(k, { v: new T.Vector3(), seen: new Set() }).get(k), q = [n.getX(i), n.getY(i), n.getZ(i)], id = q.map(v => v.toFixed(2)).join(); if (!m.seen.has(id)) { m.seen.add(id); m.v.add(new T.Vector3(...q)); } }
    const a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) sum.get(at(i)).v.clone().normalize().toArray(a, i * 3);
    g.setAttribute('out3', new T.BufferAttribute(a, 3)); o.add(new T.Mesh(g, ink));
  }
  const mesh = (g, m, x, y, z) => { const o = new T.Mesh(g, typeof m === 'string' ? mat(m) : m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
  const box = (w, h, d, m, x, y, z) => mesh(new T.BoxGeometry(w, h, d), m, x, y, z);
  const cyl = (r, h, m, x, y, z, r2 = r) => { if (r < .03 && h > .2) r = r2 = Math.max(.024, r * 1.6); return mesh(new T.CylinderGeometry(r2, r, h, 20), m, x, y, z); }; // тонкие ножки делаем толще
  function soft(w, h, d, m, x, y, z, r = .07) { // скруглённый брусок
    const b = Math.min(r, w / 3, h / 3, d / 3), s = new T.Shape(), a = w / 2 - b, c = h / 2 - b;
    s.moveTo(-a, -c); s.lineTo(a, -c); s.lineTo(a, c); s.lineTo(-a, c);
    const g = new T.ExtrudeGeometry(s, { depth: d - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 5 });
    g.translate(0, 0, -(d - b * 2) / 2); return mesh(g, m, x, y, z);
  }
  function tube(points, r, m) { return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p))), 40, r, 8), m, 0, 0, 0); }
  function group(x, z, turn, ...parts) { const g = new T.Group(); g.add(...parts); g.position.set(x, 0, z); g.rotation.y = turn; return g; }
  function picture(w, h, pw, ph, draw, glow) {
    const c = document.createElement('canvas'); c.width = pw; c.height = ph; draw(c.getContext('2d'), pw, ph);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    const m = glow ? new T.MeshBasicMaterial({ map: t }) : new T.MeshToonMaterial({ map: t, gradientMap: steps });
    const o = new T.Mesh(new T.PlaneGeometry(w, h), m); o.receiveShadow = !glow; return o;
  }
  const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
  const STEEL = mat('#9fb4c6'), DARK = mat('#34475a'), WOODM = mat('#d98a3a'), ORANGE = mat('#ff9a1f'), WHITE = mat('#ffffff'), LIGHT = mat('#dfe8ee');
  const plant = (x, z) => {
    const leaves = [];
    for (let i = 0; i < 11; i++) {
      const l = mesh(new T.SphereGeometry(1, 12, 10), i % 2 ? '#3f8a62' : '#2f7350', 0, 0, 0), a = i * 2.4, t = .25 + (i % 4) * .13;
      l.scale.set(.075, .42, .02); l.position.set(Math.sin(a) * t * .55, .78 + (i % 3) * .1, Math.cos(a) * t * .55); l.rotation.set(Math.cos(a) * t, a, -Math.sin(a) * t); leaves.push(l);
    }
    return group(x, z, 0, cyl(.15, .4, WHITE, 0, .2, 0, .2), ...leaves);
  };
  const chair = (x, z, turn, color) => group(x, z, turn, soft(.42, .05, .4, color, 0, .46, 0, .02), soft(.42, .32, .05, color, 0, .78, .2, .02),
    ...[[-.17, -.16], [.17, -.16], [-.17, .18], [.17, .18]].map(([a, b]) => cyl(.013, .45, STEEL, a, .225, b)), ...[-.17, .17].map(a => cyl(.013, .3, STEEL, a, .6, .2)));
  const swivel = (x, z, turn, color) => group(x, z, turn, soft(.52, .1, .5, color, 0, .5, 0), soft(.48, .62, .09, color, 0, .92, .24), cyl(.025, .36, STEEL, 0, .28, 0),
    ...[0, 1, 2, 3, 4].map(i => { const g = box(.3, .03, .045, DARK, Math.cos(i * 1.257) * .15, .08, Math.sin(i * 1.257) * .15); g.rotation.y = -i * 1.257; return g; }));

  /* ---------- Комнаты ---------- */
  const W = BACK + .03;
  const windowView = (w, h, x, y) => group(0, 0, 0, box(w + .16, h + .16, .08, WHITE, x, y, W), at(picture(w, h, 512, 384, (c, a, b) => {
    const s = c.createLinearGradient(0, 0, 0, b); s.addColorStop(0, '#6fa9d6'); s.addColorStop(1, '#f6d9ae'); c.fillStyle = s; c.fillRect(0, 0, a, b);
    [[0, 190, 70], [80, 120, 60], [150, 220, 90], [250, 90, 50], [310, 170, 80], [400, 135, 60], [470, 210, 50]].forEach(([p, q, r], i) => { c.fillStyle = i % 2 ? '#54789a' : '#6b8dac'; c.fillRect(p, q, r, b); c.fillStyle = '#ffe2a6'; for (let v = q + 16; v < b; v += 26) for (let u = p + 8; u < p + r - 10; u += 18) if ((u + v) % 5 < 3) c.fillRect(u, v, 8, 12); });
  }, true), x, y, W + .05), box(.06, h, .05, WHITE, x, y, W + .06));
  const desk = (x, z) => group(x, z, 0, soft(1.15, .045, .52, ORANGE, 0, .74, 0, .015), box(1.05, .16, .4, LIGHT, 0, .63, 0),
    ...[[-.5, -.2], [.5, -.2], [-.5, .2], [.5, .2]].map(([a, b]) => cyl(.018, .72, STEEL, a, .36, b)), box(.3, .035, .22, '#3f7fc0', -.26, .78, 0), box(.27, .03, .2, WHITE, -.25, .813, .01), box(.24, .012, .3, WHITE, .24, .77, .02));
  const rack = x => group(x, -.75, 0, box(.72, 2.15, .95, mat('#3a5675'), 0, 1.09, 0), at(picture(.64, 2, 256, 800, (c, a, b) => {
    c.fillStyle = '#101a23'; c.fillRect(0, 0, a, b);
    for (let i = 0; i < 16; i++) { const y = 10 + i * 49; c.fillStyle = i % 5 === 3 ? '#1b2a37' : '#33485a'; c.fillRect(10, y, a - 20, 41); c.fillStyle = '#15212c'; for (let k = 0; k < 9; k++) c.fillRect(22 + k * 13, y + 9, 7, 23); ['#6fe0a0', '#6fb6e8', '#ef9a26'].forEach((q, k) => { c.fillStyle = (i * 3 + k + x * 10 | 0) % 4 ? q : '#22384a'; c.beginPath(); c.arc(176 + k * 22, y + 20, 6, 0, 7); c.fill(); }); }
  }, true), 0, 1.09, .48));
  const ROOMS = {
    school: () => [
      group(0, 0, 0, box(3.5, 1.42, .07, WOODM, .1, 1.72, W), at(picture(3.36, 1.28, 1024, 390, (c, a, b) => {
        c.fillStyle = '#2c5f4f'; c.fillRect(0, 0, a, b); c.strokeStyle = c.fillStyle = '#eef5f0'; c.lineWidth = 6; c.lineJoin = c.lineCap = 'round';
        c.strokeRect(90, 100, 270, 180); c.font = '600 44px Montserrat,sans-serif'; c.fillText('9', 212, 82); c.fillText('6', 384, 205); c.fillText('S = 9 × 6', 560, 160); c.fillText('S = 54', 560, 240);
      }), .1, 1.72, W + .04), box(1.2, .04, .1, WOODM, .1, 1, W + .06)),
      desk(-.95, -.75), chair(-.95, -.15, 0, '#3f7fc0'), desk(1.1, -.75), chair(1.1, -.15, 0, '#3f7fc0'), desk(-.95, .95), chair(-.95, 1.55, 0, '#3f7fc0'), desk(1.1, .95), chair(1.1, 1.55, 0, '#3f7fc0'),
      group(2.5, -1.5, 0, box(.7, .8, .45, WOODM, 0, .4, 0), cyl(.12, .04, DARK, 0, .82, 0), cyl(.015, .12, STEEL, 0, .89, 0), mesh(new T.SphereGeometry(.2, 28, 20), '#4f93cf', 0, 1.12, 0)),
    ],
    medical: () => {
      const wheel = (a, b) => { const m = cyl(.07, .05, DARK, a, .07, b); m.rotation.x = Math.PI / 2; return m; };
      return [
        windowView(1.7, 1.15, -.8, 1.8),
        group(.1, -.35, 0, box(2.1, .1, .92, LIGHT, 0, .48, 0), soft(2.05, .18, .88, WHITE, 0, .62, 0), soft(1.35, .1, .93, '#5a9cc9', .34, .7, 0, .04), soft(.42, .13, .6, '#ffffff', -.76, .77, 0, .06),
          soft(.06, .75, .94, LIGHT, -1.08, .72, 0, .025), soft(.06, .55, .94, LIGHT, 1.08, .6, 0, .025), ...[[-.85, -.38], [.85, -.38], [-.85, .38], [.85, .38]].flatMap(([a, b]) => [cyl(.025, .36, STEEL, a, .27, b), wheel(a, b)]),
          box(1, .035, .03, STEEL, .1, .98, .47), ...[-.35, -.1, .15, .4, .55].map(a => cyl(.012, .3, STEEL, a, .83, .47))),
        group(-1.6, .1, 0, cyl(.02, 1.85, STEEL, 0, .95, 0), cyl(.22, .04, STEEL, 0, .04, 0), box(.36, .025, .025, STEEL, 0, 1.86, 0), soft(.17, .27, .06, '#ffc46b', .14, 1.68, 0, .03), tube([[.14, 1.55, 0], [.2, 1.1, .1], [.55, .85, .1], [.95, .82, 0]], .008, WHITE)),
        group(1.95, -.8, -.25, box(.5, .7, .42, WHITE, 0, .4, 0), box(.44, .012, .01, STEEL, 0, .5, .215), cyl(.02, .3, STEEL, 0, .9, 0), box(.52, .36, .05, DARK, 0, 1.2, 0), at(picture(.47, .31, 256, 170, (c, a, b) => { c.fillStyle = '#0c2233'; c.fillRect(0, 0, a, b); c.lineWidth = 5; [['#6fe0a0', 50], ['#6fb6e8', 115]].forEach(([q, y]) => { c.strokeStyle = q; c.beginPath(); c.moveTo(0, y); for (let x = 0; x < a; x += 64) { c.lineTo(x + 24, y); c.lineTo(x + 32, y - 32); c.lineTo(x + 40, y + 18); c.lineTo(x + 46, y); } c.stroke(); }); }, true), 0, 1.2, .03)),
      ];
    },
    office: () => [
      windowView(2.6, 1.25, -.2, 1.8),
      group(-.1, -.5, 0, soft(2.3, .05, .85, WOODM, 0, .75, 0, .015), box(.05, .73, .75, LIGHT, -1.05, .365, 0), box(.5, .55, .65, WHITE, .82, .45, 0), box(.2, .02, .02, STEEL, .82, .55, .335),
        ...[-.55, .2].flatMap((x, i) => [box(.66, .4, .035, DARK, x, 1.12, -.15), box(.05, .2, .04, STEEL, x, .87, -.17), box(.24, .015, .17, STEEL, x, .785, -.15), at(picture(.61, .35, 320, 184, (c, a, b) => { c.fillStyle = i ? '#f1f4f6' : '#16304a'; c.fillRect(0, 0, a, b); if (i) { c.fillStyle = '#0c1b2a'; [.8, .5, .65, .4].forEach((w, k) => c.fillRect(24, 26 + k * 34, a * w, 12)); } else [.4, .65, .5, .85, .7].forEach((h, k) => { c.fillStyle = k === 3 ? '#ef9a26' : '#5a9cc9'; c.fillRect(30 + k * 54, b - 20 - h * 130, 36, h * 130); }); }, true), x, 1.12, -.13)]),
        box(.42, .015, .14, WHITE, -.2, .785, .2), cyl(.045, .1, ORANGE, .68, .83, .12)),
      swivel(-.25, .55, .35, ORANGE), plant(1.75, -1.2), plant(-1.75, -1.5),
      group(1.5, .75, -.6, soft(.85, .28, .8, '#3f6f9c', 0, .3, 0, .1), soft(.85, .55, .2, '#3f6f9c', 0, .6, .34, .09), soft(.16, .42, .8, '#34608a', -.44, .4, 0, .07), soft(.16, .42, .8, '#34608a', .44, .4, 0, .07)),
    ],
    sport: () => {
      const ring = mesh(new T.TorusGeometry(.23, .016, 10, 40), '#e2551f', 1.4, 1.62, W + .42); ring.rotation.x = Math.PI / 2;
      const net = new T.Mesh(new T.CylinderGeometry(.225, .13, .4, 14, 4, true), new T.MeshBasicMaterial({ color: '#ffffff', wireframe: true })); net.position.set(1.4, 1.41, W + .42);
      const ball = (x, z, r) => { const g = group(x, z, .5, mesh(new T.SphereGeometry(r, 36, 28), mat('#ff8420'), 0, r, 0)); [[0, 0], [Math.PI / 2, 0], [0, Math.PI / 2]].forEach(([a, b]) => { const t = mesh(new T.TorusGeometry(r * 1.002, .006, 6, 60), '#3a1d0c', 0, r, 0); t.rotation.set(a, b, 0); g.add(t); }); return g; };
      return [
        group(0, 0, 0, box(1.7, 1.05, .05, WHITE, 1.4, 2.02, W + .08), ...[[1.7, .05, 0, .5], [1.7, .05, 0, -.5], [.05, 1.05, .83, 0], [.05, 1.05, -.83, 0], [.6, .04, 0, .1], [.6, .04, 0, -.32], [.04, .45, .28, -.1], [.04, .45, -.28, -.1]].map(([a, b, x, y]) => box(a, b, .012, ORANGE, 1.4 + x, 2.02 + y, W + .11)), ring, net),
        group(-1.3, W + .1, 0, ...[-.95, -.05, .85].map(x => box(.06, 2.3, .14, WOODM, x, 1.15, 0)), ...Array.from({ length: 10 }, (_, i) => { const r = cyl(.02, 1.8, WOODM, -.05, .25 + i * .215, .05); r.rotation.z = Math.PI / 2; return r; })),
        group(-1.1, .1, .12, soft(1.9, .06, .34, WOODM, 0, .44, 0, .02), ...[-.75, .75].map(x => box(.06, .42, .3, DARK, x, .21, 0))),
        group(1.4, W + .1, 0, ...[-.85, .85].flatMap(x => [cyl(.035, 1.2, WHITE, x, .6, .7), box(.03, .03, .7, STEEL, x, .02, .35), box(.03, .03, .7, STEEL, x, 1.18, .35), cyl(.02, 1.18, STEEL, x, .59, 0)]), box(1.77, .07, .07, WHITE, 0, 1.2, .7),
          ...Array.from({ length: 15 }, (_, i) => box(.008, 1.16, .008, WHITE, -.84 + i * .12, .6, .01)), ...Array.from({ length: 10 }, (_, i) => box(1.7, .008, .008, WHITE, 0, .06 + i * .12, .01))),
        ball(1.05, .75, .19), ball(1.75, .1, .19), ball(-.35, .95, .19),
      ];
    },
    server: () => [rack(-.75), rack(.02), rack(.79), rack(1.56), group(0, 0, 0, box(3.6, .05, .4, ORANGE, .4, 2.42, -.9), ...[-1, .4, 1.8].map(x => box(.05, .05, 1.35, STEEL, x, 2.37, -1.5))),
      group(1.3, .85, -.4, cyl(.02, .95, STEEL, 0, .5, 0), cyl(.2, .03, STEEL, 0, .03, 0), box(.5, .03, .36, WHITE, 0, .98, 0), box(.36, .015, .24, DARK, 0, 1.005, .02), box(.36, .24, .015, DARK, 0, 1.12, -.1), at(picture(.32, .2, 128, 80, (c, a, b) => { c.fillStyle = '#0c2233'; c.fillRect(0, 0, a, b); c.fillStyle = '#6fe0a0'; [60, 90, 45, 76, 30].forEach((w, i) => c.fillRect(10, 10 + i * 13, w, 5)); }, true), 0, 1.12, -.09))],
    home: () => [
      group(.05, -.65, 0, soft(2.5, .3, .95, LIGHT, 0, .34, 0, .08), soft(2.5, .62, .26, LIGHT, 0, .66, -.36, .11), soft(.26, .5, .98, '#c0c9d0', -1.25, .43, 0, .11), soft(.26, .5, .98, '#c0c9d0', 1.25, .43, 0, .11), ...[-.56, .56].map(x => soft(1.09, .17, .74, '#e3e8eb', x, .55, .08, .07)),
        ...[[-.86, .3], [.78, -.25]].map(([x, t], i) => { const p = soft(.44, .44, .15, i ? '#3f6f9c' : ORANGE, x, .83, -.1, .07); p.rotation.set(-.25, 0, t); return p; }), ...[[-1.1, .36], [1.1, .36], [-1.1, -.36], [1.1, -.36]].map(([x, z]) => cyl(.025, .16, WOODM, x, .08, z))),
      group(.15, .85, 0, cyl(.5, .045, WOODM, 0, .4, 0), ...[0, 2.09, 4.19].map(a => cyl(.02, .38, DARK, Math.sin(a) * .32, .19, Math.cos(a) * .32)), cyl(.05, .1, WHITE, -.12, .47, .05), box(.3, .035, .22, '#3f7fc0', .15, .44, -.04)),
      group(1.95, -1.15, 0, cyl(.17, .03, DARK, 0, .015, 0), cyl(.015, 1.55, STEEL, 0, .78, 0), mesh(new T.CylinderGeometry(.17, .27, .34, 32, 1, true), new T.MeshBasicMaterial({ color: '#ffe08a', side: T.DoubleSide }), 0, 1.68, 0)),
      plant(-1.7, -1.35),
      group(0, 0, 0, box(1.5, .95, .05, WOODM, .05, 1.85, W), at(picture(1.4, .85, 420, 255, (c, a, b) => { c.fillStyle = '#e8dcc8'; c.fillRect(0, 0, a, b); [['#ef9a26', 120, 110, 62], ['#16304a', 250, 150, 86], ['#7fa6c9', 330, 80, 44]].forEach(([q, x, y, r]) => { c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }); }), .05, 1.85, W + .03)),
    ],
  };

  /* ---------- Стена и пол ---------- */
  const wall = mesh(new T.PlaneGeometry(44, 9), new T.MeshToonMaterial({ color: '#ffffff', gradientMap: steps }), 0, 4.5, BACK); wall.castShadow = false;
  const panel = mesh(new T.PlaneGeometry(44, .95), new T.MeshToonMaterial({ color: '#ffffff', gradientMap: steps }), 0, .475, BACK + .008), rail = box(44, .06, .04, WHITE, 0, .96, BACK + .02); panel.castShadow = false; outline(rail);
  const base = box(44, .13, .04, WHITE, 0, .065, BACK + .02);
  outline(base); scene.add(wall, panel, rail, base);
  const small = Math.min(screen.width, screen.height) < 641; // телефон: вчетверо меньше памяти
  const TW = Math.min(small ? 2048 : 4096, gl.capabilities.maxTextureSize), TH = Math.round(TW * FD / FW);
  // Один общий холст: после отправки в видеокарту освобождаем его
  const sheet = document.createElement('canvas');
  const newTex = () => { const t = new T.Texture(sheet); t.onUpdate = () => { sheet.width = sheet.height = 1; }; t.colorSpace = T.SRGBColorSpace; t.anisotropy = gl.capabilities.getMaxAnisotropy(); return t; };
  let front = newTex(), next = newTex();
  const uni = { mapB: { value: next }, uR: { value: 0 } };
  const floorMat = new T.MeshToonMaterial({ map: front, gradientMap: steps });
  floorMat.onBeforeCompile = s => {
    Object.assign(s.uniforms, uni);
    s.fragmentShader = 'uniform sampler2D mapB; uniform float uR;\n' + s.fragmentShader.replace('#include <map_fragment>', `
      vec4 fa = texture2D(map, vMapUv), fb = texture2D(mapB, vMapUv);
      float fd = distance(vMapUv * vec2(${FW}., ${FD}), vec2(${FW / 2}., 4.6));
      diffuseColor *= mix(fa, fb, 1. - smoothstep(uR - .06, uR, fd));
      float rim = (1. - smoothstep(0., .16, abs(fd - uR))) * step(.05, uR);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .5, .06), rim);`);
  };
  const floor = new T.Mesh(new T.PlaneGeometry(FW, FD), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.position.z = BACK + FD / 2; floor.receiveShadow = true; floor.renderOrder = 2;
  scene.add(floor);

  /* ---------- Показ ---------- */
  let real = null, shown = '', key = '', born = 0, spread = 0, spreading = false, onScreen = true;
  const view = { a: -.2, e: .3, ta: -.2, te: .3 }, rest = { a: -.2, e: .3 };
  let need = true, last = 0;
  const wake = () => { if (!need) { need = true; last = 0; requestAnimationFrame(frame); } };
  function furnish(id) {
    real?.removeFromParent();
    real?.traverse(o => { if (!o.userData.keep) o.geometry?.dispose(); });
    real = new T.Group(); real.add(...ROOMS[id]());
    const solid = []; real.traverse(o => { if (o.isMesh && o.material.isMeshToonMaterial && o.geometry.type !== 'PlaneGeometry') solid.push(o); }); solid.forEach(outline);
    [wall, panel].forEach((o, i) => o.material.color.set(WALLS[id][i]));
    scene.add(real); shown = id; born = calm ? 9 : 0; gl.shadowMap.needsUpdate = true;
    if (!calm) view.a = rest.a - .45;
  }
  function set(s) {
    const k = [s.lay, s.color, s.second].join();
    if (k !== key) {
      if (spreading) finish();
      const t = key ? next : front, photo = { ...SHOT };
      sheet.width = TW; sheet.height = TH;
      Object.keys(SHOT).forEach(k => delete SHOT[k]); // без съёмок материалов пол рисованный
      paint(sheet, s.lay, s.color, TW * .0093, s.second, ['wave', 'court'].includes(s.lay) ? TW / 2400 : 1); Object.assign(SHOT, photo);
      t.needsUpdate = true; gl.initTexture(t);
      if (key) { spreading = true; spread = 0; if (calm) finish(); }
      key = k;
    }
    if (s.object !== shown) furnish(s.object);
    wake();
  }
  function finish() { [front, next] = [next, front]; floorMat.map = front; uni.mapB.value = next; uni.uR.value = 0; spreading = false; }
  const pop = t => t >= 1 ? 1 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
  let dead = false;
  function frame(now) {
    if (dead) return;
    const dt = Math.min(.05, last ? Math.max(0, now - last) / 1000 : .016); last = now;
    let busy = false;
    if (born < 2) {
      born += dt; busy = true;
      gl.shadowMap.needsUpdate = true;
      real?.children.forEach((o, i) => { const v = Math.max(.001, pop(Math.max(0, Math.min(1, (born - i * .06) / .6)))); o.scale.setScalar(v); });
    }
    if (spreading) { spread += dt; busy = true; uni.uR.value = .05 + 16 * (spread / 1.5) ** 1.7; if (spread > 1.5) finish(); }
    const f = calm ? 1 : 1 - Math.exp(-dt * 5);
    view.a += (view.ta - view.a) * f; view.e += (view.te - view.e) * f;
    if (Math.abs(view.ta - view.a) + Math.abs(view.te - view.e) > .0005) busy = true;
    const d = cam.userData.d, y = .75;
    cam.position.set(Math.sin(view.a) * Math.cos(view.e) * d, y + Math.sin(view.e) * d, Math.cos(view.a) * Math.cos(view.e) * d);
    cam.lookAt(0, y, 0);
    gl.render(scene, cam);
    need = busy && onScreen;
    if (need) requestAnimationFrame(frame);
  }
  function size() {
    const w = holder.clientWidth, h = holder.clientHeight, narrow = w < 641, middle = !!holder.closest('.try'); // на странице «Для дома» комната без заголовка, стоит по центру
    if (!w || !h) return; // раздел скрыт
    gl.setSize(w, h); cam.aspect = w / h;
    const half = Math.tan(cam.fov * Math.PI / 360);
    cam.userData.d = Math.max(7.6, (narrow ? 4.9 : 0) / (2 * half * cam.aspect));
    cam.setViewOffset(w, h, narrow || middle ? 0 : -w * .2, -h * (middle ? .06 : narrow ? .24 : .16), w, h);
    wake();
  }

  /* ---------- Управление ---------- */
  const el = gl.domElement; el.id = 'view';
  const hint = document.createElement('span'); hint.className = 'hint'; hint.textContent = t('Покрутите комнату');
  let grab = null;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  el.addEventListener('pointerdown', e => { grab = [e.clientX, e.clientY, view.ta, view.te]; el.setPointerCapture(e.pointerId); hint.classList.add('gone'); });
  el.addEventListener('pointermove', e => {
    if (grab) { view.ta = clamp(grab[2] - (e.clientX - grab[0]) * .005, -.75, .75); view.te = clamp(grab[3] + (e.clientY - grab[1]) * .004, .14, .75); wake(); }
    else if (e.pointerType === 'mouse' && !calm) { const r = el.getBoundingClientRect(); view.ta = rest.a - ((e.clientX - r.left) / r.width - .5) * .16; view.te = rest.e + ((e.clientY - r.top) / r.height - .5) * .06; wake(); }
  });
  const drop = () => { if (grab) { rest.a = view.ta; rest.e = view.te; grab = null; } };
  el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop);
  const seen = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen) wake(); }); seen.observe(holder);
  el.addEventListener('webglcontextlost', () => { if (dead) return; dead = true; holder.classList.remove('live'); el.remove(); hint.remove(); stopRoom3d = null; showRoom.engine = null; showRoom(showRoom.last); });

  holder.append(el, hint);
  size(); set(showRoom.last);
  const sized = new ResizeObserver(size); sized.observe(holder);
  set.fresh = () => { if (spreading) finish(); key = ''; }; // перерисовать пол, когда загрузилась съёмка материалов
  stopRoom3d = () => { dead = true; seen.disconnect(); sized.disconnect(); el.remove(); hint.remove(); gl.dispose(); gl.forceContextLoss(); stopRoom3d = null; showRoom.engine = null; };
  showRoom.engine = set;
  holder.classList.add('live');
  requestAnimationFrame(frame);
}
