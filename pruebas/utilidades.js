// 3.54 · Utilidades: las cuentas (tamaños, calculadora de módulos, escalador y plantilla a tamaño real), sin navegador.
// Uso: node pruebas/utilidades.js
const U = require('../src/js/utilidades.js');
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
const cerca = (a, b, e = 1e-6) => Math.abs(a - b) <= e;

// Tamaños: la serie A (ISO 216) y que cada uno es la mitad del anterior
const A = U.GRUPOS[0][2];
ok(A.length === 7 && A[0][0] === 'A0' && A[6][0] === 'A6', 'La serie A va de A0 a A6');
ok(cerca(A[0][3] * A[0][4], 10000, 5), `A0 mide casi 1 m² (${(A[0][3] * A[0][4]).toFixed(1)} cm²)`);
let bien = true; for (let i = 0; i < 6; i++) { const [, , , w, h] = A[i], [, , , w2, h2] = A[i + 1]; if (!(cerca(w2, Math.floor(h / 2 * 10) / 10, 0.11) && cerca(h2, w, 0.11))) bien = false; }
ok(bien, 'Cada tamaño de la serie A es la mitad del anterior (en milímetros enteros)');
ok(A.every(q => cerca(q[4] / q[3], Math.SQRT2, 0.01)), 'Todos los A tienen la proporción 1 : √2');
const todos = U.GRUPOS.flatMap(g => g[2]); ok(new Set(todos.map(q => q[0])).size === todos.length, `Los ${todos.length} tamaños tienen identificador único`);
ok(todos.every(q => q[3] <= q[4]), 'Todos están guardados en vertical (ancho ≤ alto)');

// Tu papel
const E = U.E0();
let M = U.papelActual(E); ok(M.w === 21 && M.h === 29.7 && M.m === 2, `Por defecto: A4 vertical con 2 cm de margen (${M.nombre})`);
E.o = 'h'; M = U.papelActual(E); ok(M.w === 29.7 && M.h === 21, 'A4 horizontal intercambia ancho y alto');
E.p = 'c25'; M = U.papelActual(E); ok(M.w === 25 && M.h === 25 && !/vertical|horizontal/.test(M.nombre), 'Un cuadrado no lleva orientación');
E.p = 'medida'; E.w = 33; E.h = 44; M = U.papelActual(E); ok(M.w === 33 && M.h === 44, 'A medida usa lo escrito');
E.p = 'x-no-existe'; E.o = 'v'; M = U.papelActual(E); ok(M.w === 21 && M.h === 29.7, 'Un tamaño desconocido vuelve a A4');
E.p = 'u1'; E.mis = [{ id: 'u1', n: 'Mi lámina', w: 12, h: 18 }]; M = U.papelActual(E); ok(M.w === 12 && M.h === 18 && /Mi lámina/.test(M.nombre), 'Un tamaño propio se usa con su nombre');

// Calculadora, «Tengo el módulo»
const A4 = { w: 21, h: 29.7, m: 2 };
let R = U.calcular(A4, { modo: 'dado', mw: 3.4, mh: 3.4, cuad: true });
ok(R.nx === 5 && R.ny === 7, `A4, margen 2, módulo 3,4 → 5 × 7 (${R.nx} × ${R.ny}); 17 / 3,4 da justo 5, sin perder uno por redondeo`);
ok(cerca(R.sx, 0) && cerca(R.x0, 2), 'Ancho exacto: no sobra nada y empieza en el margen (2 cm)');
ok(cerca(R.sy, 25.7 - 7 * 3.4) && cerca(R.y0, 2 + R.sy / 2), `Lo que sobra a lo alto (${R.sy.toFixed(2)} cm) se reparte por igual`);
ok(R.xs.length === 6 && R.ys.length === 8 && cerca(R.xs[5], 19) && cerca(R.ys[7] - R.ys[0], 7 * 3.4), 'Las marcas: 6 verticales y 8 horizontales, a la distancia del módulo');
R = U.calcular(A4, { modo: 'dado', mw: 5, mh: 8, cuad: false });
ok(R.nx === 3 && R.ny === 3 && cerca(R.mh, 8), 'Módulo rectangular de 5 × 8: 3 × 3');
R = U.calcular(A4, { modo: 'dado', mw: 20, mh: 20, cuad: true }); ok(R.error === 'no-cabe', 'Un módulo mayor que el área útil no cabe');
R = U.calcular(A4, { modo: 'dado', mw: 0.2, cuad: true }); ok(R.error === 'modulo', 'Un módulo de menos de 0,5 cm se rechaza');
R = U.calcular(A4, { modo: 'dado', mw: null, cuad: true }); ok(R.error === 'modulo', 'Un módulo vacío se rechaza');
R = U.calcular({ w: 21, h: 29.7, m: 11 }, { modo: 'dado', mw: 3, cuad: true }); ok(R.error === 'margen', 'Un margen que se come el papel se avisa');
R = U.calcular({ w: 0, h: 29.7, m: 0 }, { modo: 'dado', mw: 3, cuad: true }); ok(R.error === 'papel', 'Sin ancho de papel se avisa');
ok(U.calcular({ w: 21, h: 29.7, m: 0 }, { modo: 'dado', mw: 3.5, cuad: true }).total === 6 * 8, 'A4 sin margen y módulo de 3,5: 6 × 8 = 48');
// Calculadora, «Quiero un número de repeticiones»
R = U.calcular(A4, { modo: 'reparto', nx: 4, ny: 6, pr: 1 });
ok(cerca(R.mw, Math.min(17 / 4, 25.7 / 6)) && cerca(R.mh, R.mw) && R.lim === 'ancho', `4 × 6 cuadrados en A4: módulo de ${R.mw.toFixed(3)} cm, manda el ancho`);
ok(R.nx * R.mw <= R.aw + 1e-9 && R.ny * R.mh <= R.ah + 1e-9, 'El reparto nunca se sale del área útil');
R = U.calcular(A4, { modo: 'reparto', nx: 2, ny: 10, pr: 1 }); ok(R.lim === 'alto' && cerca(R.mw, 25.7 / 10), 'Si el alto es lo que limita, lo dice');
R = U.calcular(A4, { modo: 'reparto', nx: 3, ny: 3, pr: 1.732 }); ok(cerca(R.mh / R.mw, 1.732) && R.ny * R.mh <= R.ah + 1e-9, 'Con proporción √3 el módulo la conserva');
ok(U.calcular(A4, { modo: 'reparto', nx: 0, ny: 3, pr: 1 }).error === 'reparto' && U.calcular(A4, { modo: 'reparto', nx: 3, ny: 3, pr: null }).error === 'reparto', 'Repartos sin datos se avisan');
R = U.calcular(A4, { modo: 'dado', mw: 3.3, cuad: true }); ok(R.ajustes.length === 2 && R.ajustes[0].n === R.nx && R.ajustes.every(q => cerca(q.mw, R.aw / q.n)), 'El ajuste exacto propone n y n + 1 repeticiones a lo ancho');
// Por si se repite mucho: en todas las combinaciones, el reparto cabe
let cabe = true, n = 0; for (const [w, h] of [[21, 29.7], [29.7, 42], [25, 25], [50, 70]]) for (const m of [0, 1, 2.5]) for (const mw of [0.5, 1.7, 3.3, 5, 7.1]) { const r = U.calcular({ w, h, m }, { modo: 'dado', mw, cuad: true }); n++; if (!r.error && (r.xs[r.nx] > w - m + 1e-9 || r.ys[r.ny] > h - m + 1e-9 || r.xs[0] < m - 1e-9 || r.ys[0] < m - 1e-9)) cabe = false; }
ok(cabe, `En ${n} combinaciones de papel, margen y módulo, la rejilla queda dentro del margen`);

// Escalador
ok(cerca(U.factor(12, 30), 2.5) && U.factor(0, 3) === null && U.factor(null, 3) === null, 'Factor: de 12 a 30 cm es ×2,5; sin datos no hay factor');
let L = U.llenar(17, 25.7, 12, 12); ok(cerca(L.f, 17 / 12) && cerca(L.W, 17) && cerca(L.sobraX, 0) && cerca(L.sobraY, 25.7 - 17), 'Llenar: un dibujo de 12 × 12 en 17 × 25,7 se amplía hasta el ancho');
L = U.llenar(17, 25.7, 24, 12); ok(L.girar && L.girar > L.f, 'Si girando el papel se llena más, lo dice');
ok(U.llenar(17, 25.7, null, 12) === null && U.llenar(0, 25, 3, 3) === null, 'Sin medidas no hay resultado');

// Hojas A4
let H = U.hojasA4(21, 29.7); ok(H.nx === 1 && H.ny === 1 || H.nx * H.ny <= 4, 'A4 en A4: una hoja o muy pocas (la zona útil deja 1 cm por lado)');
ok(U.cabeEnA4(21, 29.7) && U.cabeEnA4(29.7, 21) && U.cabeEnA4(20, 20) && !U.cabeEnA4(29.7, 42) && !U.cabeEnA4(25, 25), 'Cabe en A4: A4 (en cualquier sentido) y 20 × 20; no caben A3 ni 25 × 25');
H = U.hojasA4(29.7, 42); ok(H.nx * H.ny === 4 || H.nx * H.ny === 3, `A3 en A4: ${H.nx * H.ny} hojas (con 1 cm de margen y 1 cm de solape)`);
H = U.hojasA4(84.1, 118.9); ok(H.nx * H.ny >= 20 && H.nx * H.ny <= 30, `A0 en A4: ${H.nx * H.ny} hojas`);
// Cada punto del papel grande queda en alguna hoja
let cubre = true; for (const [w, h] of [[29.7, 42], [50, 70], [84.1, 118.9], [40, 50]]) { const k = U.hojasA4(w, h); if (k.uw + (k.nx - 1) * k.px < w - 1e-9 || k.uh + (k.ny - 1) * k.py < h - 1e-9) cubre = false; }
ok(cubre, 'Las hojas A4 cubren todo el papel en A3, 50 × 70, A0 y 40 × 50');

// Plantilla
const P0 = { tipo: 'mod', n: 2, diag: true, ejes: true, marcas: true, borde: true, cotas: true };
const C = U.calcular(A4, { modo: 'dado', mw: 3.4, cuad: true });
let pr = U.primitivas(A4, C, P0, 'prueba');
const vert = pr.L.filter(l => l.x1 === l.x2 && l.y1 === C.ys[0] && l.y2 === C.ys[C.ny]);
ok(vert.length === C.nx + 1, `La plantilla de módulos lleva ${C.nx + 1} líneas verticales de rejilla (${vert.length})`);
ok(pr.L.filter(l => l.g === 0.72).length === C.nx * C.ny * 2, `y dos diagonales por casilla (${C.nx * C.ny * 2})`);
ok(pr.L.some(l => l.pdf && l.x1 === 1 && l.x2 === 6 && l.y1 === l.y2), 'Lleva la raya de 5 cm (solo para el PDF)');
ok(pr.L.every(l => l.x1 >= -1e-9 && l.x2 <= 21 + 1e-9 && l.y1 >= -1e-9 && l.y2 <= 29.7 + 1e-9), 'Ninguna línea se sale del papel');
ok(pr.T.some(t => !t.pdf && t.t === U.nf(C.xs[0], 1)), 'Las medidas de los bordes salen en cm desde el borde del papel');
pr = U.primitivas(A4, null, Object.assign({}, P0, { tipo: 'cuad', n: 2, diag: false, cotas: false, ejes: false, marcas: false, borde: false }), '');
ok(pr.L.filter(l => !l.pdf && l.x1 === l.x2).length === 9 && pr.L.filter(l => !l.pdf && l.y1 === l.y2).length === 13, 'Cuadrícula cada 2 cm en A4 con 2 cm de margen: 9 verticales y 13 horizontales');
pr = U.primitivas(A4, null, Object.assign({}, P0, { tipo: 'nada' }), ''); ok(pr.xs.length === 0 && pr.L.some(l => l.d), 'Sin rejilla quedan los ejes y el margen');
pr = U.primitivas({ w: 300, h: 300, m: 0 }, null, Object.assign({}, P0, { tipo: 'cuad', n: 0.5 }), ''); ok(pr.omitidas === 'rejilla' && pr.L.length < 20, 'Una cuadrícula de 0,5 cm en 300 × 300 se omite por demasiadas líneas');
pr = U.primitivas({ w: 84.1, h: 118.9, m: 0 }, null, Object.assign({}, P0, { tipo: 'cuad', n: 0.5 }), ''); ok(pr.omitidas === 'diagonales' && pr.L.length < 1500, 'Cada 0,5 cm en A0 se dibuja la rejilla pero no las diagonales');
pr = U.primitivas({ w: 84.1, h: 118.9, m: 0 }, null, Object.assign({}, P0, { tipo: 'cuad', n: 5 }), ''); ok(pr.omitidas === '' && pr.L.length > 300, 'Cada 5 cm en A0 se dibuja todo, con diagonales');
pr = U.primitivas({ w: 5, h: 5, m: 0 }, null, P0, 'x'); ok(!pr.L.some(l => l.pdf), 'En un papel de menos de 6,6 cm no cabe la raya de 5 cm y no se pone');

// El PDF: lo escribe el generador común de la app
const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'src/dibujo/pdf.js'), 'utf8');
global.PDFS = new Function(src + '; return PDFS;')();
global.Blob = class { constructor(p, o) { this.t = p.join(''); this.type = o.type; } };
const A3 = { w: 29.7, h: 42, m: 2, nombre: 'A3 vertical' }, C3 = U.calcular(A3, { modo: 'dado', mw: 5, cuad: true }), pr3 = U.primitivas(A3, C3, P0, 'A3');
let b = U.pdfEntero(A3, pr3);
ok(b.type === 'application/pdf' && b.t.startsWith('%PDF-1.4') && /\/Count 1 /.test(b.t), 'El PDF entero es un PDF de una página');
ok(b.t.includes('/MediaBox [0 0 841.89 1190.55]'), 'A3 mide 841,89 × 1190,55 puntos (29,7 × 42 cm)');
const h3 = U.hojasA4(A3.w, A3.h); b = U.pdfA4(A3, pr3, 'A3');
ok(new RegExp('/Count ' + h3.nx * h3.ny + ' ').test(b.t) && b.t.includes('/MediaBox [0 0 ' + (h3.sw * 72 / 2.54).toFixed(2)), `El PDF en hojas A4 tiene ${h3.nx * h3.ny} páginas de A4`);
ok(b.t.includes('Hoja fila 1, columna 1') && b.t.includes('\\332ltima hoja.'), 'Cada hoja lleva su fila y columna, y la última lo dice');
ok(!/[^\x00-\x7f]/.test(b.t.replace(/[\u00c0-\u00ff]/g, '')), 'El PDF solo lleva caracteres que su fuente sabe escribir');
console.log(mal ? `\n${mal} fallo(s)` : '\nTodo bien');
process.exit(mal ? 1 : 0);
