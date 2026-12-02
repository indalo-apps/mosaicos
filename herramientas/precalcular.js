// 3.10 · Geometría de los alicatados calculada al publicar, no en el móvil.
// El adaptador (src/alicatados/js/coleccion.js) convierte cada alicatado de Mosaicos al formato común: teselar, cortar,
// buscar el centro de más simetría y el entrelazado. En el móvil eso tardaba varios segundos al abrir alicatados.html;
// aquí se hace una vez y se guarda en src/alicatados/js/precalculado.js, que la página carga ya hecho.
// Los puntos {x, y} se guardan como "x,y" con 10 decimales (los márgenes del motor son de 1e-9 o mayores).
// Uso: node herramientas/precalcular.js        → escribe src/alicatados/js/precalculado.js
//      node herramientas/precalcular.js --ver  → solo comprueba que está al día (sale con error si no)
const vm = require('vm'), fs = require('fs'), path = require('path');
const S = path.join(__dirname, '../src/'), DEST = path.join(S, 'alicatados/js/precalculado.js');
global.GEO = require(S + 'dibujo/geometria.js'); globalThis.EN = false;
for (const f of ['js/motor.js', 'js/patrones.js', 'js/lazo8-dibujo.js', 'js/lazo8.js'])
  vm.runInThisContext(fs.readFileSync(S + f, 'utf8') + '\n;globalThis.MOTOR = typeof MOTOR !== "undefined" ? MOTOR : globalThis.MOTOR; globalThis.PATRONES = typeof PATRONES !== "undefined" ? PATRONES : globalThis.PATRONES;'
    + 'globalThis.D_LAZO = typeof D_LAZO !== "undefined" ? D_LAZO : globalThis.D_LAZO; globalThis.NAMES = typeof NAMES !== "undefined" ? NAMES : globalThis.NAMES; globalThis.PRESETS = typeof PRESETS !== "undefined" ? PRESETS : globalThis.PRESETS;');
const A = require(S + 'alicatados/js/coleccion.js');
const n10 = v => { const r = Math.round(v * 1e10) / 1e10; return Object.is(r, -0) ? 0 : r; };
function datos() {
  return A.calcular().map(p => { const { claseDe, mosaicos, ...r } = p; r.mosaicos = { pags: mosaicos.pags };
    // las piezas del libro solo sirven para saber la clase de cada pieza (punto dentro de polígono): basta con 4 decimales
    r.piezasLibro = r.piezasLibro.map(({ cl, v }) => ({ cl, v: v.map(q => q.x.toFixed(4).replace(/\.?0+$/, '') + ',' + q.y.toFixed(4).replace(/\.?0+$/, '')) })); return r; });
}
const texto = () => {
  const j = JSON.stringify(datos(), (k, v) => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 2 && typeof v.x === 'number' && typeof v.y === 'number' ? n10(v.x) + ',' + n10(v.y) : typeof v === 'number' ? n10(v) : v);
  return '// Hecho por herramientas/precalcular.js: no editar a mano. Geometría de los alicatados en el formato común (3.10).\n'
    + 'const ALICATADOS_PRE = ' + j + ';\nif (typeof module !== \'undefined\') module.exports = ALICATADOS_PRE;\n';
};
const t = texto();
if (process.argv.includes('--ver')) {
  const ok = fs.existsSync(DEST) && fs.readFileSync(DEST, 'utf8') === t;
  console.log(ok ? 'Geometría de los alicatados al día' : 'La geometría de los alicatados NO está al día: ejecuta node herramientas/precalcular.js');
  process.exit(ok ? 0 : 1);
}
fs.writeFileSync(DEST, t); console.log('src/alicatados/js/precalculado.js:', (t.length / 1024).toFixed(0), 'KB');
