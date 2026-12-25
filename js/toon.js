'use strict';
/* Мультяшный вид: общее для «Макета» (room3d.js) и спортзала (hall3d.js). Краски в три тона и тёмный контур */
function toonKit(T, thin = .03, line = .0021) { // thin: вещи тоньше этого, м, остаются без контура; line: толщина контура
  const mats = {}, steps = new T.DataTexture(new Uint8Array([150, 215, 255]), 3, 1, T.RedFormat);
  steps.minFilter = steps.magFilter = T.NearestFilter; steps.needsUpdate = true;
  const paintMat = o => new T.MeshToonMaterial({ gradientMap: steps, ...o }), mat = color => mats[color] ??= paintMat({ color });
  // Контур: та же фигура, вывернутая и чуть раздутая. На экране он одной толщины вблизи и вдали
  const ink = new T.MeshBasicMaterial({ color: '#14212e', side: T.BackSide });
  ink.onBeforeCompile = s => { s.vertexShader = 'attribute vec3 out3;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\n mvPosition.xyz += normalize(normalMatrix * out3) * -mvPosition.z * ${line}; gl_Position = projectionMatrix * mvPosition;`); };
  function outline(o) {
    const g = o.geometry; g.computeBoundingBox(); const s = g.boundingBox.getSize(new T.Vector3()).multiply(o.scale).toArray().sort((a, b) => a - b);
    if (s[1] < thin) return;
    const p = g.attributes.position, n = g.attributes.normal, sum = new Map(), at = i => [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 2000)).join();
    for (let i = 0; i < p.count; i++) { const k = at(i), m = sum.get(k) ?? sum.set(k, { v: new T.Vector3(), seen: new Set() }).get(k), q = [n.getX(i), n.getY(i), n.getZ(i)], id = q.map(v => v.toFixed(2)).join(); if (!m.seen.has(id)) { m.seen.add(id); m.v.add(new T.Vector3(...q)); } }
    const a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) sum.get(at(i)).v.clone().normalize().toArray(a, i * 3);
    g.setAttribute('out3', new T.BufferAttribute(a, 3)); o.add(new T.Mesh(g, ink));
  }
  function outlineAll(group) { // плоские картинки и стены без контура
    const solid = []; group.traverse(o => { if (o.isMesh && o.material.isMeshToonMaterial && o.geometry.type !== 'PlaneGeometry') solid.push(o); }); solid.forEach(outline);
  }
  return { mat, paintMat, outline, outlineAll };
}
function drawnFloor(draw) { // пол без съёмок материалов: рисованный
  const photo = { ...SHOT }; Object.keys(SHOT).forEach(k => delete SHOT[k]);
  try { draw(); } finally { Object.assign(SHOT, photo); }
}
