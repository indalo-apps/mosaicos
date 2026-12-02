// 3.10 · La geometría precalculada de los alicatados (src/alicatados/js/precalculado.js) es la misma que la calculada en vivo:
// las mismas piezas para colorear (número, área y clase), la misma tinta, los mismos cruces y la misma red.
// Uso: node pruebas/alicatados/precalculado.js
const vm = require('vm'), fs = require('fs'), path = require('path'), S = path.join(__dirname, '../../src/');
global.GEO = require(S + 'dibujo/geometria.js'); globalThis.EN = false;
for (const f of ['js/motor.js', 'js/patrones.js', 'js/lazo8-dibujo.js', 'js/lazo8.js'])
  vm.runInThisContext(fs.readFileSync(S + f, 'utf8') + '\n;globalThis.MOTOR = typeof MOTOR !== "undefined" ? MOTOR : globalThis.MOTOR; globalThis.PATRONES = typeof PATRONES !== "undefined" ? PATRONES : globalThis.PATRONES;'
    + 'globalThis.D_LAZO = typeof D_LAZO !== "undefined" ? D_LAZO : globalThis.D_LAZO; globalThis.NAMES = typeof NAMES !== "undefined" ? NAMES : globalThis.NAMES; globalThis.PRESETS = typeof PRESETS !== "undefined" ? PRESETS : globalThis.PRESETS;');
global.ALICATADOS_PRE = require(S + 'alicatados/js/precalculado.js');
global.CARAS1 = require(S + 'patrones/caras-suelto.js');
const A = require(S + 'alicatados/js/coleccion.js'), CARAS = require(S + 'patrones/caras.js');
let ok = 0, mal = 0; const comprobar = (c, m) => c ? ok++ : (mal++, console.log('✗ ' + m));
const vivo = A.calcular(), pre = A.todos();
comprobar(vivo.length === pre.length, `${pre.length} precalculados y ${vivo.length} en vivo`);
const area = v => Math.abs(v.reduce((s, p, i) => { const q = v[(i + 1) % v.length]; return s + p.x * q.y - q.x * p.y; }, 0)) / 2;
for (let i = 0; i < vivo.length; i++) {
  const a = vivo[i], b = pre[i], id = a.id;
  comprobar(a.id === b.id && a.nombre === b.nombre, `${id}: otro alicatado en el mismo sitio (${b.id})`);
  comprobar(Math.abs(a.rep.v1.x - b.rep.v1.x) < 1e-9 && Math.abs(a.rep.v2.y - b.rep.v2.y) < 1e-9, `${id}: la red no coincide`);
  comprobar(a.pasos[0].tinta.length === b.pasos[0].tinta.length, `${id}: tinta ${b.pasos[0].tinta.length} y ${a.pasos[0].tinta.length}`);
  comprobar(a.cruces.length === b.cruces.length, `${id}: cruces ${b.cruces.length} y ${a.cruces.length}`);
  const ca = CARAS.calcular(a).caras, cb = CARAS.calcular(b).caras;
  comprobar(ca.length === cb.length, `${id}: ${cb.length} piezas para colorear y ${ca.length} en vivo`);
  const firma = L => L.map(c => area(c.v).toFixed(6) + ':' + (c.g || 0)).sort().join('|');
  comprobar(firma(ca) === firma(cb), `${id}: las piezas para colorear no tienen las mismas áreas o clases`);
  comprobar(JSON.stringify(a.propias) === JSON.stringify(b.propias), `${id}: paletas distintas`);
}
console.log(`Geometría precalculada: ${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
