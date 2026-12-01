// Formas del módulo en Teselar (3.4): cada forma que ofrece un alicatado cubre el plano sin huecos ni solapes
// y se repite con desplazamientos que dejan el dibujo igual (no se estira nada); las que no valen no se ofrecen.
// Uso: node pruebas/formas.js
const vm = require('vm'), fs = require('fs'), path = require('path');
const S = path.join(__dirname, '../src/');
for (const f of ['js/motor.js', 'js/patrones.js']) vm.runInThisContext(fs.readFileSync(S + f, 'utf8') + '\n;globalThis.MOTOR = typeof MOTOR !== "undefined" ? MOTOR : globalThis.MOTOR; globalThis.PATRONES = typeof PATRONES !== "undefined" ? PATRONES : globalThis.PATRONES;');
const FORMAS = require('../src/js/formas.js');
let ok = 0, mal = 0; const comprobar = (c, m) => { if (c) ok++; else { mal++; console.log('✗ ' + m); } };

const dentro = (v, x, y) => { let s = false; for (let i = 0, j = v.length - 1; i < v.length; j = i++) if ((v[i][1] > y) !== (v[j][1] > y) && x < (v[j][0] - v[i][0]) * (y - v[i][1]) / (v[j][1] - v[i][1]) + v[i][0]) s = !s; return s; };
const area = v => Math.abs(v.reduce((s, p, i) => { const q = v[(i + 1) % v.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
const cruz = (A, B) => Math.abs(A[0] * B[1] - A[1] * B[0]);
// Pseudoazar fijo (las pruebas salen siempre igual)
let semilla = 7; const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;

const P = PATRONES.P, ids = Object.keys(P).filter(id => typeof P[id].lineas === 'function' && P[id].W && P[id].H);
comprobar(ids.length >= 10, `Pocos alicatados con líneas (${ids.length})`);
for (const id of ids) {
  const p = P[id], M = p.modulo, F = FORMAS.de(p), nombres = F.map(f => f.id).join(',');
  // Qué formas se ofrecen según la red
  if (M && M.tipo === 'hex') comprobar(nombres === 'hex,tri,rombo,rect', `${id}: red hexagonal con formas ${nombres}`);
  else { const w = M ? M.m : p.W, h = M ? M.m : p.H; comprobar(nombres === (Math.abs(w - h) < 1e-9 ? 'cuad,rombo,rect' : 'cuad,rombo'), `${id}: red cuadrada con formas ${nombres}`); }
  comprobar(!F.some(f => (M && M.tipo === 'hex') ? f.id === 'cuad' : (f.id === 'hex' || f.id === 'tri')), `${id}: ofrece una forma que no vale`);
  comprobar(FORMAS.elegida(p, 'nada').id === F[0].id, `${id}: una forma desconocida no vuelve a la del libro`);
  // Las líneas del alicatado (varios periodos) y su giro en el muro
  let lin;
  try { lin = MOTOR.cortar(MOTOR.fundir(MOTOR.teselar(p.lineas(), p.W, p.H, -3, 3, -3, 3))); } catch (e) { comprobar(false, `${id}: no se pueden sacar las líneas (${e.message})`); continue; }
  const g = -((M && M.giro) || 0) * Math.PI / 180, aDibujo = ([x, y]) => [x * Math.cos(g) - y * Math.sin(g), x * Math.sin(g) + y * Math.cos(g)];
  const cx = M && M.cx != null ? M.cx : p.W / 2, cy = M && M.cy != null ? M.cy : p.H / 2;
  const muestra = lin.filter(s => Math.abs((s[0] + s[2]) / 2 - cx) < p.W && Math.abs((s[1] + s[3]) / 2 - cy) < p.H).flatMap(s => [0.23, 0.61].map(t => [s[0] + (s[2] - s[0]) * t, s[1] + (s[3] - s[1]) * t]));
  const caja = lin.map(s => [Math.min(s[0], s[2]) - 1e-6, Math.max(s[0], s[2]) + 1e-6, Math.min(s[1], s[3]) - 1e-6, Math.max(s[1], s[3]) + 1e-6]);
  const enLinea = (x, y) => lin.some((s, i) => { const c = caja[i]; if (x < c[0] || x > c[1] || y < c[2] || y > c[3]) return false; const dx = s[2] - s[0], dy = s[3] - s[1]; return Math.abs(dx * (y - s[1]) - dy * (x - s[0])) / Math.hypot(dx, dy) < 1e-5; });
  for (const f of F) {
    const n = `${id}/${f.id}`;
    // 1. Se repite: trasladar el dibujo por A o por B lo deja igual (en el marco del muro)
    for (const [nom, V] of [['A', f.A], ['B', f.B]]) {
      const [vx, vy] = aDibujo(V), fuera = muestra.filter(([x, y]) => !enLinea(x + vx, y + vy)).length;
      comprobar(muestra.length > 0 && fuera === 0, `${n}: al trasladar por ${nom} el dibujo no coincide (${fuera} de ${muestra.length} puntos fuera)`);
    }
    // 2. Cubre el plano sin huecos ni solapes: cada punto está en una sola copia
    const cel = f.refleja ? [f.celda, [f.A, [f.A[0] + f.B[0], f.A[1] + f.B[1]], f.B].map(([a, b], i) => [a, b])] : [f.celda];
    const A2 = cel.reduce((s, v) => s + area(v), 0);
    comprobar(Math.abs(A2 - cruz(f.A, f.B)) < 1e-6 * cruz(f.A, f.B), `${n}: el área de la forma (${A2.toFixed(3)}) no es la de una repetición (${cruz(f.A, f.B).toFixed(3)})`);
    const T = Math.hypot(...f.A) + Math.hypot(...f.B);
    let mala = 0;
    for (let k = 0; k < 300; k++) {
      const x = (azar() - 0.5) * 2 * T, y = (azar() - 0.5) * 2 * T; let veces = 0;
      for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) for (const v of cel) if (dentro(v, x - i * f.A[0] - j * f.B[0], y - i * f.A[1] - j * f.B[1])) veces++;
      if (veces !== 1) mala++;
    }
    comprobar(mala === 0, `${n}: hay huecos o solapes (${mala} de 300 puntos)`);
    comprobar(f.n[0] && f.n[1] && f.como[0] && f.como[1], `${n}: falta el nombre o la explicación`);
  }
}
console.log(`Formas: ${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
