// 3.19 · Las redes de «Explorar el ángulo» cubren el plano sin huecos ni solapes, con todos los lados de 1,
// y las familias de Jay Bonner dan las aberturas del libro (60/90/120 y 45/90/135).
const H = require('../src/patrones/hankin.js');
const area = P => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
const dentro = (pt, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > pt[1]) !== (b[1] > pt[1]) && pt[0] < (b[0] - a[0]) * (pt[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
let fallos = 0; const mal = m => { fallos++; console.error('✗ ' + m); };
let semilla = 7; const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
for (const [k, R] of Object.entries(H.REDES)) {
  if (R.suelta) continue;
  const base = R.pol(), celda = Math.abs(R.v1[0] * R.v2[1] - R.v1[1] * R.v2[0]), suma = base.reduce((s, P) => s + area(P), 0);
  if (Math.abs(celda - suma) > 1e-9) mal(`${k}: las piezas suman ${suma}, la celda ${celda}`);
  base.forEach(P => P.forEach((p, i) => { const q = P[(i + 1) % P.length]; if (Math.abs(Math.hypot(q[0] - p[0], q[1] - p[1]) - 1) > 1e-9) mal(`${k}: un lado no mide 1`); }));
  const polis = []; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) for (const P of base) polis.push(P.map(p => [p[0] + i * R.v1[0] + j * R.v2[0], p[1] + i * R.v1[1] + j * R.v2[1]]));
  let malos = 0; for (let t = 0; t < 2000; t++) { const a = azar(), b = azar(), pt = [a * R.v1[0] + b * R.v2[0], a * R.v1[1] + b * R.v2[1]]; if (polis.filter(P => dentro(pt, P)).length !== 1) malos++; }
  if (malos) mal(`${k}: ${malos} puntos con hueco o solape`);
  if (!H.FAM[R.sis]) mal(`${k}: sin sistema de Bonner`);
  if (!H.svg(k, R.def, true).includes('<path')) mal(`${k}: no se dibuja`);
}
const ab = th => 180 - 2 * th;
const esperado = { reg: [60, 90, 120], cuatro: [45, 90, 135], diez: [36, 72, 108] };
// 4.7 · La red de decágonos (girih) abre con 54°, el ángulo de las teselas girih
if (!H.REDES.dec || H.REDES.dec.def !== 54) mal('dec: falta la red de decágonos o no abre en 54°');
for (const [s, F] of Object.entries(H.FAM)) { const v = [ab(F.aguda), ab(F.media), ab(F.obtusa)]; if (v.join() !== esperado[s].join()) mal(`familias ${s}: ${v}`); }
// 3.75 · La estrella clásica de ocho sale con 45° (abertura de 90°): ese es el ángulo con el que abre la red 4.8.8
if (H.REDES.oct.def !== 45) mal(`oct: abre en ${H.REDES.oct.def}° y debería abrir en 45°`);
if (fallos) { console.error(`hankin-redes: ${fallos} fallos`); process.exit(1); }
console.log(`✓ hankin-redes: ${Object.keys(H.REDES).length - 1} redes sin huecos ni solapes y familias de Bonner correctas`);
