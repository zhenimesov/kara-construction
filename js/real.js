'use strict';
/* Спортзал в виде «Живое»: отражения и рассеянный свет с настоящей съёмки (Poly Haven, CC0) */
const REAL = {
  wake: [],
  sky(gl, scene) {
    const T = window.THREE;
    new T.TextureLoader().load('assets/model/env.webp', t => { if (gl.getContext().isContextLost()) return; t.mapping = T.EquirectangularReflectionMapping; t.colorSpace = T.SRGBColorSpace; const p = new T.PMREMGenerator(gl); scene.environment = p.fromEquirectangular(t).texture; p.dispose(); t.dispose(); REAL.wake.forEach(f => f()); });
  },
};
