// 3.84 · Auditoría de piezas para pintar, de los 54 patrones (7 estrellas, 17 losetas, 10 rosetas, 20 alicatados) y Chella.
// Vigila lo que falló en Fez y en el Sultán Hasán: extremos de tinta que no encajan, tolerancia que no alcanza, piezas iguales separadas,
// piezas distintas juntas, astillas y piezas que no cubren la figura. Uso: node pruebas/auditoria-piezas.js
const vm = require('vm'), fs = require('fs'), R = p => require('path').join(__dirname, '../', p);
global.GEO = require(R('src/dibujo/geometria.js')); global.CARAS1 = require(R('src/patrones/caras-suelto.js'));
global.TRAZOS = require(R('src/estrellas/js/trazos.js')); global.TRAZOS2 = require(R('src/estrellas/js/trazos2.js'));
global.PATRONES = require(R('src/estrellas/js/patrones.js')); global.LOSETAS = require(R('src/estrellas/js/losetas.js'));
global.CARAS = require(R('src/patrones/caras.js'));
const G = GEO;
let ok = 0, mal = 0; const fallo = m => { mal++; console.log('✗ ' + m); }, comprobar = (c, m) => c ? ok++ : fallo(m);
const COLECCIONES = [['estrellas', PATRONES], ['losetas', require(R('src/estrellas/js/coleccion.js')).todos().filter(p => p.rep)], ['rosetas', require(R('src/rosetas/js/patrones.js'))], ['chella', [LOSETAS.find(p => p.id === 'chella')]]];
globalThis.EN = false;
for (const f of ['js/motor.js', 'js/patrones.js', 'js/lazo8-dibujo.js', 'js/lazo8.js']) vm.runInThisContext(fs.readFileSync(R('src/') + f, 'utf8') + '\n;globalThis.MOTOR = typeof MOTOR !== "undefined" ? MOTOR : globalThis.MOTOR; globalThis.PATRONES = typeof PATRONES !== "undefined" ? PATRONES : globalThis.PATRONES;');
COLECCIONES.push(['alicatados', require(R('src/alicatados/js/coleccion.js')).todos()]);
// Lo que se junta o se separa a propósito (la prueba lo declara para que nada se junte o separe sin querer)
const ASTILLAS_CONOCIDAS = { samarcanda: 3, jambas31: 12 };   // Samarcanda: astillas de la construcción del pack; Jambas 31: piezas finas del original (área < 0,002)
const sinRectos = v => v.filter((p, i) => { const a = v[(i - 1 + v.length) % v.length], b = v[(i + 1) % v.length]; return Math.abs(G.crs(G.sub(p, a), G.sub(b, p))) > 1e-5 * G.dist(p, a) * G.dist(b, p); });
const firma = v => { v = sinRectos(v); const n = v.length; return v.map((p, i) => { const a = v[(i - 1 + n) % n], b = v[(i + 1) % n], u = G.sub(a, p), w = G.sub(b, p); return [Math.abs(Math.atan2(G.crs(u, w), G.dot(u, w))) * 180 / Math.PI, G.dist(p, b)]; }); };
const giros = f => { const r = f.slice().reverse().map((x, i, Q) => [x[0], Q[(i + 1) % Q.length][1]]), o = []; for (const s of [f, r]) for (let i = 0; i < s.length; i++) o.push(s.slice(i).concat(s.slice(0, i))); return o; };
const cong = (x, y) => x.length === y.length && giros(y).some(s => s.every(([an, l], i) => Math.abs(an - x[i][0]) < 0.2 && Math.abs(l - x[i][1]) <= 2e-3 * Math.max(l, x[i][1]) + 1e-9));
const dseg = (p, [a, b]) => { const d = G.sub(b, a), L2 = G.dot(d, d), t = Math.max(0, Math.min(1, G.dot(G.sub(p, a), d) / L2)); return G.dist(p, G.add(a, G.mul(d, t))); };
// Mayor desajuste (entre 1e-9 y 1e-4) de un extremo de tinta con el resto de líneas
function desajuste(S, filtro) {
  let mx = 0;
  S.forEach(([a, b], i) => [a, b].forEach(p => { if (filtro && !filtro(p)) return; let m = Infinity; for (let j = 0; j < S.length; j++) { if (j === i) continue; m = Math.min(m, dseg(p, S[j])); if (m < 1e-9) return; } if (m < 1e-4) mx = Math.max(mx, m); }));
  return mx;
}
let total = 0;
for (const [col, lista] of COLECCIONES) for (const pat of lista) {
  const n = col + '/' + pat.id; total++;
  const r = CARAS.calcular(pat), caras = r.caras, suelto = !pat.rep || pat.carasLoseta;
  const exento = !!(pat.claseDe || pat.colores || pat.casiIguales || pat.juntar || pat.carasLoseta);
  // 1 · Extremos que encajan: en los que se repiten, exactos; en los sueltos, la tolerancia de los vértices tiene que triplicar el desajuste
  if (!suelto) {
    const S = CARAS.motivo(pat).map(([a, b]) => [a, b]), L = Math.max(G.len(pat.rep.v1), G.len(pat.rep.v2));
    const base = CARAS.desplazamientos(pat, 2.2 * L).flatMap(d => CARAS.motivo(pat).map(([a, b]) => [G.add(a, d), G.add(b, d)]));
    comprobar(desajuste(base, p => G.len(p) < L * 0.7) < 1e-9, `${n}: hay extremos de tinta que no encajan con las líneas (desajuste menor de 1e-4)`);
  } else {
    const p0 = pat.viejo || pat, S = [];
    p0.pasos.forEach(p => (p.tinta || []).forEach(e => { if (e.t === 'l') S.push([e.a, e.b]); else if (e.t === 'p') for (let i = 0; i < e.v.length - (e.z ? 0 : 1); i++) S.push([e.v[i], e.v[(i + 1) % e.v.length]]); }));
    const d = desajuste(S), tol = CARAS1.tolerancia(p0);
    comprobar(tol >= 3 * d - 1e-12, `${n}: la tolerancia de los vértices (${tol}) no triplica el desajuste de los extremos (${d.toExponential(1)})`);
    // 2 · Estable: el mismo reparto con la tolerancia entre ×1 y ×10 (y 1e-4 como tope)
    const base = CARAS1.calcular(p0, tol);
    for (const k of [2, 5, 10]) { const t = Math.min(tol * k, 1e-4); if (t <= tol) continue; const x = CARAS1.calcular(Object.assign({}, p0, { id: p0.id + '|aud' + k }), t); comprobar(x.caras.length === base.caras.length && x.ngrupos === base.ngrupos, `${n}: con la tolerancia ×${k} salen otras piezas (${x.caras.length}/${x.ngrupos} frente a ${base.caras.length}/${base.ngrupos})`); }
  }
  // 3 · Las piezas cubren justo la figura
  const A = caras.reduce((s, c) => s + Math.abs(c.A), 0);
  if (pat.rep && !pat.carasLoseta) comprobar(Math.abs(A - CARAS.area(pat)) < 1e-6, `${n}: las piezas no cubren la loseta (${A.toFixed(6)} frente a ${CARAS.area(pat).toFixed(6)})`);
  else if (!pat.rep) { const esperada = pat.marco === 'hexagono' ? 3 * Math.sqrt(3) / 2 : 360 * Math.sin(2 * Math.PI / 720); comprobar(Math.abs(A - esperada) < 1e-5, `${n}: las piezas no cubren la figura (${A.toFixed(6)} frente a ${esperada.toFixed(6)})`); }
  // 4 · Familias = clases de piezas realmente iguales (salvo las que se juntan o se separan a propósito)
  if (!exento) {
    const clases = [];
    caras.forEach(c => { const f = firma(c.v); let k = clases.findIndex(K => Math.abs(K.A - c.A) <= 2e-3 * Math.max(K.A, c.A) && cong(K.f, f)); if (k < 0) { clases.push({ f, A: c.A }); k = clases.length - 1; } c._k = k; });
    const gs = new Map(), ks = new Map();
    caras.forEach(c => { (gs.get(c.g) || gs.set(c.g, new Set()).get(c.g)).add(c._k); (ks.get(c._k) || ks.set(c._k, new Set()).get(c._k)).add(c.g); });
    comprobar([...gs.values()].every(s => s.size === 1), `${n}: una familia de pintura junta piezas de distinta forma`);
    comprobar([...ks.values()].every(s => s.size === 1), `${n}: piezas iguales quedan en familias distintas (${clases.length} formas y ${r.ngrupos} familias)`);
  }
  // 5 · Astillas: piezas que no se pueden tocar
  const astillas = caras.filter(c => Math.abs(c.A) < 2e-3).length;
  comprobar(astillas === (ASTILLAS_CONOCIDAS[pat.id] || 0), `${n}: ${astillas} piezas diminutas (área < 0,002) y se esperaban ${ASTILLAS_CONOCIDAS[pat.id] || 0}`);
}
comprobar(total === 55, `Se esperaban 55 patrones (54 y Chella) y hay ${total}`);
console.log(`${ok} comprobaciones bien, ${mal} mal`);
process.exit(mal ? 1 : 0);
