'use strict';
/* Вид «Живое»: те же комнаты и камера, но с реалистичными моделями, фактурой и мягким светом (Poly Haven, CC0) */
const REAL = (() => {
  const T = window.THREE, box = new Map(), small = Math.min(screen.width, screen.height) < 641, loader = new window.THREE_GLTF();
  // Какие модели нужны комнате
  const NEED = {
    school: ['SchoolDesk_01', 'SchoolChair_01', 'wall_clock', 'potted_plant_02'], medical: ['wheelchair_01', 'medical_box', 'wall_clock'],
    office: ['metal_office_desk', 'mid_century_lounge_chair', 'desk_lamp_arm_01', 'potted_plant_02', 'sofa_02', 'fancy_picture_frame_01'], sport: ['dirty_football'],
    server: ['power_box_01'], home: ['sofa_03', 'modern_arm_chair_01', 'modern_coffee_table_01', 'potted_plant_02', 'throw_pillows_01', 'fancy_picture_frame_01'],
  };
  const fetchOne = n => { if (!box.has(n)) box.set(n, loader.loadAsync(`assets/model/${n}.glb`).then(g => { g.scene.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.userData.keep = true; if (o.material.map) o.material.map.anisotropy = 8; } }); box.get(n).scene = g.scene; }, () => { box.get(n).scene = new T.Group(); })); return box.get(n); };
  const has = id => NEED[id].every(n => box.get(n)?.scene), need = id => Promise.all(NEED[id].map(fetchOne));
  // Поставить модель: место, поворот, масштаб, высота
  function put(n, x, z, turn = 0, k = 1, y = 0) { const g = new T.Group(); g.add(box.get(n).scene.clone(true)); g.position.set(x, y, z); g.rotation.y = turn; g.children[0].scale.multiplyScalar(k); return g; }
  function sky(gl, scene) { // отражения и рассеянный свет с настоящей съёмки
    new T.TextureLoader().load('assets/model/env.webp', t => { t.mapping = T.EquirectangularReflectionMapping; t.colorSpace = T.SRGBColorSpace; const p = new T.PMREMGenerator(gl); scene.environment = p.fromEquirectangular(t).texture; p.dispose(); t.dispose(); REAL.wake.forEach(f => f()); });
  }
  // Мягкая тень: вместо одной лампы несколько рядом, как от окна
  function light(scene, from, power, spread, area) {
    const list = [], add = (n, p, w, s, color) => { for (let i = 0; i < n; i++) { const a = i * 2.4, r = Math.sqrt((i + .5) / n) * s, l = new T.DirectionalLight(color, w / n); l.position.set(p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r * .6, p[2] + Math.sin(a) * r); l.castShadow = true; l.shadow.mapSize.setScalar(1024); l.shadow.radius = 3; l.shadow.bias = -.0006; l.shadow.normalBias = .02; Object.assign(l.shadow.camera, area); scene.add(l, l.target); list.push(l); } };
    add(small ? 3 : 5, from, power, spread, '#fff0dc'); add(small ? 1 : 3, [1.5, 11, 1], power * .42, spread * 3.2, '#eaf2ff');
    return list;
  }
  const maps = {};
  const tex = (src, rx, ry, srgb) => { const t = new T.TextureLoader().load(src, () => REAL.wake.forEach(f => f())); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; return t; };
  const plaster = (color, rx, ry) => new T.MeshStandardMaterial({ color, map: tex('assets/model/wall.webp', rx, ry, true), normalMap: tex('assets/model/wall-n.webp', rx, ry), roughness: .92, normalScale: new T.Vector2(.35, .35) });
  function wood(color) { // дерево для брусков, досок и рам
    if (!SHOT.wood) return new T.MeshStandardMaterial({ color, roughness: .55 });
    const c = document.createElement('canvas'); c.width = 1024; c.height = 120; c.getContext('2d').drawImage(dye('wood', color), 0, 121, 1024, 118, 0, 0, 1024, 120); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; return maps[color] ??= new T.MeshStandardMaterial({ map: t, roughness: .5 });
  }
  return { need, has, put, sky, light, plaster, wood, wake: [], small };
})();

// b: кирпичики из room3d.js
const realRooms = b => {
  const { T, box, cyl, soft, mesh, mat, group, picture, at, tube, W } = b, put = REAL.put, OAK = REAL.wood('#c08a52'), STEEL = mat('#c4cace', { metalness: .9, roughness: .28 }), BLACK = mat('#15181b', { roughness: .35 }), PLASTIC = mat('#e9ebea', { roughness: .45 }), RUBBER = mat('#1b1d1f', { roughness: .8 }), LINEN = mat('#eef0ee', { roughness: .95 }), BLUE = mat('#6f93a8', { roughness: .95 });
  const screen = (w, h, x, y, z, draw) => [box(w + .03, h + .03, .025, BLACK, x, y, z), at(picture(w, h, 512, Math.round(512 * h / w), draw, true), x, y, z + .0135)];
  const frame = (w, h, y, d = .05) => [box(w, d, .035, OAK, 0, y + h / 2, 0), box(w, d, .035, OAK, 0, y - h / 2, 0), box(d, h, .035, OAK, -w / 2 + d / 2, y, 0), box(d, h, .035, OAK, w / 2 - d / 2, y, 0)];
  const seat = (x, z) => [put('SchoolDesk_01', x, z), put('SchoolChair_01', x, z + .52, Math.PI)];
  const rack = x => group(x, -.75, 0, box(.72, 2.1, .95, mat('#17191b', { roughness: .42, metalness: .5 }), 0, 1.07, 0), at(picture(.62, 1.96, 512, 1600, (c, a, h) => {
    c.fillStyle = '#0b0d0f'; c.fillRect(0, 0, a, h);
    for (let i = 0; i < 20; i++) { const y = 10 + i * 79, g = c.createLinearGradient(0, y, 0, y + 70); g.addColorStop(0, '#3a3f44'); g.addColorStop(.15, '#23272b'); g.addColorStop(1, '#14171a'); c.fillStyle = g; c.fillRect(14, y, a - 28, 70);
      if (i % 5 === 3) { c.fillStyle = '#0a0b0c'; for (let k = 0; k < 24; k++) c.fillRect(40 + k * 17, y + 22, 12, 24); for (let k = 0; k < 24; k += 2) { c.strokeStyle = ['#3d6fa8', '#c9a23a', '#8b9096'][k % 3]; c.lineWidth = 5; c.beginPath(); c.moveTo(46 + k * 17, y + 34); c.quadraticCurveTo(46 + k * 17, y + 90, 60 + k * 15, y + 100); c.stroke(); } }
      else { for (let k = 0; k < 8; k++) { c.fillStyle = '#0e1012'; c.fillRect(34 + k * 44, y + 12, 38, 46); c.fillStyle = '#2b3035'; for (let q = 0; q < 6; q++) c.fillRect(38 + k * 44, y + 17 + q * 7, 30, 2); } c.fillStyle = (i * 7 + x * 10 | 0) % 3 ? '#58d68d' : '#5aa9e6'; c.fillRect(410, y + 18, 9, 9); c.fillStyle = '#58d68d'; c.fillRect(430, y + 18, 9, 9); } }
  }), 0, 1.07, .478));
  return {
    school: () => [
      group(0, W + .02, 0, ...frame(3.5, 1.4, 1.72), at(picture(3.42, 1.32, 1536, 593, (c, a, h) => {
        c.fillStyle = '#24463b'; c.fillRect(0, 0, a, h); const r = random(4); for (let i = 0; i < 60; i++) { c.strokeStyle = `rgba(225,240,232,${r() * .035})`; c.lineWidth = 30 + r() * 60; c.beginPath(); const y = r() * h; c.moveTo(r() * a * .6, y); c.lineTo(a * (.4 + r() * .6), y + (r() - .5) * 90); c.stroke(); }
        c.strokeStyle = c.fillStyle = 'rgba(238,245,240,.86)'; c.lineWidth = 6; c.lineCap = 'round'; c.strokeRect(170, 160, 400, 270); c.font = '500 62px "Bradley Hand","Segoe Print","Comic Sans MS",cursive'; c.fillText('9 м', 330, 135); c.fillText('6 м', 600, 310); c.fillText('S = 9 × 6', 860, 260); c.fillText('S = 54 м²', 860, 370);
      }), 0, 1.72, .02), box(1.4, .03, .09, OAK, 0, .99, .05)),
      put('wall_clock', 2.35, W + .01, 0, 1.15, 2.15), ...seat(-.95, -.7), ...seat(1.05, -.7), ...seat(-.95, .75), ...seat(1.05, .75), put('potted_plant_02', 2.55, -1.55, .4, 1.25),
    ],
    medical: () => {
      const wheel = (a, z) => { const m = cyl(.06, .035, RUBBER, a, .06, z); m.rotation.x = Math.PI / 2; return m; };
      const rail = z => [box(1.05, .022, .022, STEEL, .05, .98, z), box(1.05, .022, .022, STEEL, .05, .78, z), ...[-.45, -.2, .05, .3, .55].map(a => cyl(.008, .24, STEEL, a, .87, z))];
      return [
        group(.1, -.45, 0, box(2, .05, .86, STEEL, 0, .46, 0), box(1.9, .06, .1, PLASTIC, 0, .36, .3), box(1.9, .06, .1, PLASTIC, 0, .36, -.3), soft(1.98, .16, .86, LINEN, 0, .57, 0, .06), soft(1.3, .07, .93, BLUE, .32, .655, 0, .03), soft(.3, .085, .94, LINEN, -.28, .665, 0, .035), soft(.42, .13, .62, LINEN, -.74, .71, 0, .06),
          soft(.05, .62, .9, PLASTIC, -1.04, .74, 0, .024), soft(.05, .46, .9, PLASTIC, 1.04, .62, 0, .024), ...rail(.46), ...rail(-.46), ...[[-.85, -.34], [.85, -.34], [-.85, .34], [.85, .34]].flatMap(([a, z]) => [cyl(.018, .34, STEEL, a, .26, z), wheel(a, z)])),
        group(-1.45, -.35, 0, cyl(.012, 1.9, STEEL, 0, .97, 0), ...[0, 1, 2, 3, 4].map(i => { const g = box(.26, .02, .03, STEEL, Math.cos(i * 1.257) * .13, .05, Math.sin(i * 1.257) * .13); g.rotation.y = -i * 1.257; return g; }), box(.3, .012, .012, STEEL, 0, 1.92, 0), soft(.13, .22, .04, mat('#dfe9ee', { roughness: .15, transparent: true, opacity: .75 }), .13, 1.78, 0, .02), tube([[.13, 1.67, 0], [.18, 1.2, .1], [.5, .9, .1], [.85, .74, 0]], .004, PLASTIC)),
        box(2.4, .16, .05, PLASTIC, -.1, 1.35, W + .02), ...[-.8, -.4, .3, .7].map(x => box(.07, .07, .02, BLACK, x, 1.35, W + .05)), put('wall_clock', 1.7, W + .01, 0, 1.15, 2.05), put('wheelchair_01', 2, .35, -.7), put('medical_box', 2.15, -1.35, -.1, 1, .92),
        group(2.1, -1.4, 0, box(.62, .88, .46, PLASTIC, 0, .46, 0), ...[.24, .5, .76].map(y => box(.2, .015, .02, STEEL, 0, y, .24)), ...[.18, .33, .6].map(y => box(.6, .004, .004, BLACK, 0, y + .04, .232))),
      ];
    },
    office: () => [
      put('metal_office_desk', -.1, -.75), ...[-.42, .28].flatMap((x, i) => [...screen(.6, .34, x, 1.13, -.85, (c, a, h) => { c.fillStyle = i ? '#f4f5f6' : '#1b2430'; c.fillRect(0, 0, a, h); c.fillStyle = i ? '#d9dde1' : '#26313f'; c.fillRect(0, 0, a, 24); if (i) { c.fillStyle = '#3b4248'; [.8, .72, .76, .5, 0, .8, .64, .7, .3].forEach((w, k) => c.fillRect(40, 50 + k * 24, (a - 80) * w, 7)); } else { c.strokeStyle = '#33404f'; for (let k = 0; k < 5; k++) c.strokeRect(40, 60 + k * 42, a - 80, 0); [.4, .55, .48, .7, .62, .85, .74, .9].forEach((v, k) => { c.fillStyle = '#4d8fc4'; c.fillRect(60 + k * 52, h - 28 - v * 190, 26, v * 190); }); } }), box(.045, .2, .03, BLACK, x, .86, -.87), box(.22, .012, .16, BLACK, x, .768, -.85)]),
      box(.42, .014, .13, BLACK, -.1, .77, -.52), put('desk_lamp_arm_01', -.82, -.8, .5, 1, .762), put('mid_century_lounge_chair', -.15, .35, Math.PI - .35), put('potted_plant_02', -1.65, -1.5, 1, 1.5), put('sofa_02', 2.15, -.35, -1.15, .92), put('fancy_picture_frame_01', .1, W + .02, 0, 1.25, 2),
    ],
    sport: () => {
      const RIM = mat('#c2481d', { metalness: .4, roughness: .45 }), PAINT = mat('#c0431b', { roughness: .6 }), ring = mesh(new T.TorusGeometry(.225, .01, 12, 48), RIM, 1.4, 1.72, W + .44); ring.rotation.x = Math.PI / 2;
      const cord = []; for (let i = 0; i < 12; i++) for (const s of [1, -1]) { const p = k => { const a = i / 12 * Math.PI * 2 + s * k * .55, r = .222 - .1 * Math.sqrt(k); return [1.4 + Math.cos(a) * r, 1.715 - k * .4, W + .44 + Math.sin(a) * r]; }; cord.push(tube([p(0), p(.33), p(.66), p(1)], .0035, LINEN)); }
      const ball = (x, z, turn) => { const r = .12, c = document.createElement('canvas'); c.width = 1024; c.height = 512; const q = c.getContext('2d'), n = random(3); q.fillStyle = '#b8571f'; q.fillRect(0, 0, 1024, 512); for (let i = 0; i < 9000; i++) { q.fillStyle = n() > .5 ? 'rgba(255,190,130,.16)' : 'rgba(60,20,0,.2)'; q.beginPath(); q.arc(n() * 1024, n() * 512, 1.6, 0, 7); q.fill(); } q.strokeStyle = '#1c1310'; q.lineWidth = 7; q.beginPath(); q.moveTo(0, 256); q.lineTo(1024, 256); for (const x of [0, 256, 512, 768, 1024]) { q.moveTo(x, 0); q.lineTo(x, 512); } for (const x of [128, 640]) { q.moveTo(x - 90, 0); q.bezierCurveTo(x + 60, 170, x + 60, 342, x - 90, 512); q.moveTo(x + 346, 0); q.bezierCurveTo(x + 196, 170, x + 196, 342, x + 346, 512); } q.stroke(); const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; const o = mesh(new T.SphereGeometry(r, 48, 32), new T.MeshStandardMaterial({ map: m, bumpMap: m, bumpScale: 1.2, roughness: .72 }), x, r, z); o.rotation.set(.5, turn, .4); return o; };
      return [
        group(0, 0, 0, box(1.8, 1.05, .03, mat('#f3f4f4', { roughness: .25 }), 1.4, 2.12, W + .14), ...[[1.8, .05, 0, .5], [1.8, .05, 0, -.5], [.05, 1.05, .875, 0], [.05, 1.05, -.875, 0], [.59, .05, 0, .07], [.59, .05, 0, -.36], [.05, .45, .27, -.145], [.05, .45, -.27, -.145]].map(([a, h, x, y]) => box(a, h, .004, PAINT, 1.4 + x, 2.12 + y, W + .157)), box(.12, .1, .2, RIM, 1.4, 1.71, W + .2), box(.05, .05, .14, STEEL, .9, 2.3, W + .06), box(.05, .05, .14, STEEL, 1.9, 2.3, W + .06), ring, ...cord),
        group(-1.3, W + .1, 0, ...[-.95, -.05, .85].map(x => box(.045, 2.5, .13, OAK, x, 1.25, 0)), ...Array.from({ length: 13 }, (_, i) => { const r = cyl(.018, 1.8, OAK, -.05, .22 + i * .18, .05); r.rotation.z = Math.PI / 2; return r; })),
        group(-1.1, .1, .12, box(1.9, .035, .24, OAK, 0, .4, 0), ...[-.75, .75].flatMap(x => [box(.05, .38, .2, OAK, x, .19, 0)]), box(1.5, .08, .03, OAK, 0, .33, 0)), ball(1, .8, .4), ball(1.45, .2, 1.7), put('dirty_football', -.2, .95, .6),
      ];
    },
    server: () => [rack(-.75), rack(.02), rack(.79), rack(1.56), group(0, 0, 0, ...[-.17, .17].map(z => box(4, .06, .012, STEEL, .4, 2.5, -.9 + z)), ...Array.from({ length: 18 }, (_, i) => box(.02, .012, .34, STEEL, -1.5 + i * .22, 2.475, -.9)), ...[-.1, -.05, 0, .06].map((z, i) => { const c = cyl(.016, 3.9, mat(['#2c5f93', '#1d1f21', '#8b9096', '#b98a1f'][i], { roughness: .6 }), .4, 2.497, -.9 + z); c.rotation.z = Math.PI / 2; return c; })), put('power_box_01', -1.75, W + .02, 0, 1, 1.2)],
    home: () => [put('sofa_03', .05, -.95), put('modern_coffee_table_01', .1, .45), put('modern_arm_chair_01', 2.1, .2, -.95), put('potted_plant_02', -1.75, -1.45, 0, 1.5), put('fancy_picture_frame_01', .05, W + .02, 0, 1.4, 1.95)],
  };
};
