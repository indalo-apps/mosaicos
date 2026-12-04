// 3.24 · La obra compuesta: la geometría de las formas del corte, las almenillas, la cinta entrelazada, la pauta y las medidas de control.
// Uso: node pruebas/obra-formas.js
const O = require('../src/patrones/obra-formas.js');
let ok = 0, mal = 0; const comp = (c, m) => c ? ok++ : (mal++, console.log('✗ ' + m));
const cerca = (a, b, e = 1e-6) => Math.abs(a - b) < e;
// ---- Formas: superficie, convexas y centradas
const T = O.circulo(20, 25, 10), Oc = O.octogono(20, 25, 10), A = O.arco(20, 25, 8, 14);
// 3.25 · Rombo y triángulo equilátero
const Ro = O.rombo(20, 25, 8, 12), Tr = O.triangulo(20, 25, 10, 10 * Math.sqrt(3) / 2);
comp(cerca(O.area(Ro), 2 * 8 * 12), 'rombo: superficie (la mitad de su caja)');
comp(JSON.stringify(O.caja(Ro)) === JSON.stringify([12, 13, 28, 37]), 'rombo: su caja no es la pedida');
const lr = Ro.map((p, i) => Math.hypot(Ro[(i + 1) % 4].x - p.x, Ro[(i + 1) % 4].y - p.y)); comp(lr.every(l => cerca(l, Math.hypot(8, 12))), 'rombo: los cuatro lados no miden lo mismo');
const lt = Tr.map((p, i) => Math.hypot(Tr[(i + 1) % 3].x - p.x, Tr[(i + 1) % 3].y - p.y)); comp(lt.every(l => cerca(l, 20)), 'triángulo: no es equilátero');
comp(cerca(O.area(Tr), Math.sqrt(3) / 4 * 400) && Tr[0].y < Tr[1].y, 'triángulo: superficie o punta abajo');
comp(cerca(O.area(T), Math.PI * 100, 0.3), 'tondo: la superficie no es la del círculo');
comp(cerca(O.area(Oc), 8 * 100 * Math.tan(Math.PI / 8), 1e-6), 'octógono: superficie');
comp(cerca(O.area(A), 16 * 20 + Math.PI * 64 / 2, 0.2), 'arco: superficie (rectángulo y media circunferencia)');
const lados = Oc.map((p, i) => Math.hypot(Oc[(i + 1) % 8].x - p.x, Oc[(i + 1) % 8].y - p.y));
comp(lados.every(l => cerca(l, lados[0])), 'octógono: los ocho lados no miden lo mismo');
comp(JSON.stringify(O.caja(A).map(v => +v.toFixed(6))) === JSON.stringify([12, 11, 28, 39]), 'arco: su caja no es la pedida ' + O.caja(A));
// 3.26 · Hexágono, dodecágono, arcos apuntado y de herradura, estrella de ocho
const Hx = O.hexagono(20, 25, 10), Dd = O.dodecagono(20, 25, 10), Ap = O.apuntado(20, 25, 8, 14), He = O.herradura(20, 25, 8, 14), E8 = O.estrella8(20, 25, 10);
comp(cerca(O.area(Hx), 3 * Math.sqrt(3) / 2 * 100) && cerca(Hx[0].x, 20) && cerca(Hx[0].y, 15), 'hexágono: superficie o punta arriba');
comp(cerca(O.area(Dd), 12 * 100 * Math.tan(Math.PI / 12)), 'dodecágono: superficie');
comp(JSON.stringify(O.caja(Ap).map(v => +v.toFixed(6))) === JSON.stringify([12, 11, 28, 39]) && O.convexa(Ap), 'apuntado: su caja o no es convexo');
comp(JSON.stringify(O.caja(He).map(v => +v.toFixed(6))) === JSON.stringify([12, 11, 28, 39]) && !O.convexa(He), 'herradura: su caja o no tiene entrantes');
comp(!O.convexa(E8) && cerca(O.area(E8), 8 * 0.5 * 10 * 10 * Math.cos(Math.PI / 4) / Math.cos(Math.PI / 8) * Math.sin(Math.PI / 8) * 2), 'estrella de ocho: superficie');
// con entrantes: la estrella no tiene nada entre dos puntas; una horizontal por debajo de las puntas de los lados la corta en dos tramos
// la recta que pasa cerca de las puntas de 0° y de 45°, y una franja fina a lo largo de ella: atraviesan el entrante que hay entre las dos
const rA = O.P(30.9, 28.35), rB = O.P(23.9, 11.6);
comp(!O.dentro(O.P(20 + 9 * Math.cos(Math.PI / 8 * 3), 25 - 9 * Math.sin(Math.PI / 8 * 3)), E8) && O.segmentos(rA, rB, E8).length === 2, 'estrella de ocho: los entrantes no se recortan');
comp(!O.dentro(O.P(27.5, 30), He) && O.dentro(O.P(27.9, 19), He), 'herradura: el entrante bajo el arco');
// la cuadrícula recortada por cada forma suma justo su superficie, y un polígono que la cubre da la forma entera en un solo trozo
for (const [n, F] of [['hexágono', Hx], ['dodecágono', Dd], ['apuntado', Ap], ['herradura', He], ['estrella', E8]]) {
  let s = 0; for (let x = 0; x < 40; x += 0.7) for (let y = 0; y < 50; y += 0.7) s += O.cortarTodos([O.P(x, y), O.P(x + 0.7, y), O.P(x + 0.7, y + 0.7), O.P(x, y + 0.7)], F).reduce((t, f) => t + O.area(f), 0);
  comp(cerca(s, O.area(F), 1e-6), n + ': la cuadrícula recortada no suma su superficie');
  const L = O.cortarTodos([O.P(-1, -1), O.P(41, -1), O.P(41, 51), O.P(-1, 51)], F); comp(L.length === 1 && cerca(O.area(L[0]), O.area(F)), n + ': cubrirla no da un solo trozo');
}
// un trozo partido por el entrante de la estrella sale en dos
comp(O.cortarTodos([rA, rB, O.P(rB.x + 0.1, rB.y - 0.04), O.P(rA.x + 0.1, rA.y - 0.04)], E8).length === 2, 'estrella de ocho: una franja no se parte en dos trozos');
for (const [n, F] of [['tondo', T], ['octógono', Oc], ['arco', A], ['rombo', Ro], ['triángulo', Tr], ['hexágono', Hx], ['dodecágono', Dd], ['apuntado', Ap], ['herradura', He], ['estrella', E8]]) {
  comp(O.dentro(O.P(20, 25), F) && !O.dentro(O.P(20, 60), F), n + ': dentro y fuera');
  // un tramo que cruza la forma queda con los dos extremos en el borde; uno de fuera, nada
  const s = O.segmento(O.P(-5, 26), O.P(60, 26), F);
  comp(s && s[0].x < s[1].x && O.dentro(s[0], F, 1e-6) && O.dentro(s[1], F, 1e-6) && !O.dentro(O.P(s[0].x - 0.01, 26), F), n + ': el tramo no se recorta en el borde');
  comp(O.segmento(O.P(-5, 80), O.P(60, 80), F) === null, n + ': un tramo de fuera no se quita');
  // un cuadrado grande recortado da la forma entera; uno de dentro queda igual
  const g = [O.P(-50, -50), O.P(90, -50), O.P(90, 90), O.P(-50, 90)], d = [O.P(19, 24), O.P(21, 24), O.P(21, 26), O.P(19, 26)];
  comp(cerca(O.area(O.cortar(g, F)), O.area(F), 1e-6), n + ': recortar un polígono mayor no da la forma');
  comp(cerca(O.area(O.cortar(d, F)), 4), n + ': recortar un polígono de dentro lo cambia');
  // crecer: cada vértice nuevo queda a b del polígono (por fuera), y la superficie crece
  const E = O.crecer(F, 0.6); comp(E.length === F.length && O.area(E) > O.area(F) && E.every(p => !O.dentro(p, F)), n + ': la cinta no queda por fuera');
  const I = O.crecer(F, -0.5); comp(O.area(I) < O.area(F) && I.every(p => O.dentro(p, F)), n + ': encoger no queda por dentro');
}
const ET = O.crecer(T, 0.6); comp(ET.every(p => cerca(Math.hypot(p.x - 20, p.y - 25), 10.6, 0.01)), 'tondo: la cinta no queda a 0,6 cm');
comp(O.enLado(O.P(12, 30), O.P(12, 35), A) && !O.enLado(O.P(13, 30), O.P(13, 35), A), 'arco: no reconoce un tramo de su borde');
// ---- Almenillas: llenan justo el ancho, simétricas, tres escalones
for (const L of [8, 21.2, 35.5, 60]) {
  const a = O.almenas(5, 5 + L, 10), xs = a.rellenos.flatMap(r => r.v.map(p => p[0])), ys = a.rellenos.flatMap(r => r.v.map(p => p[1]));
  comp(cerca(a.k * 6 * a.s, L) && cerca(a.alto, 3 * a.s) && cerca(a.alto, O.altoAlmenas(L)), `almenas (${L}): no llenan el ancho`);
  comp(Math.min(...xs) >= 5 - 1e-9 && Math.max(...xs) <= 5 + L + 1e-9 && cerca(Math.min(...ys), 10 - a.alto) && cerca(Math.max(...ys), 10), `almenas (${L}): se salen de su banda`);
  comp(cerca(Math.min(...xs) - 5, 5 + L - Math.max(...xs)) && a.s > 0.3 && a.s < 0.75, `almenas (${L}): no quedan simétricas o el escalón no es de unos 5 mm (${a.s})`);
  // la oscura ocupa la mitad de la banda (la otra mitad, la almena del revés)
  const sup = a.rellenos.reduce((s, r) => s + O.area(r.v.map(([x, y]) => O.P(x, y))), 0); comp(cerca(sup, L * a.alto / 2, 1e-6), `almenas (${L}): la oscura y la clara no son iguales`);
}
// ---- Cinta entrelazada: dentro de su banda, y ninguna línea de la cinta de debajo cruza la de encima
{
  const Z = O.lazo(10, 10, 30.4, 37.2, 1), [a, b, c, d] = Z.fuera;
  comp(a === 9 && b === 9 && cerca(c, 31.4) && cerca(d, 38.2), 'lazo: la banda no mide 1 cm');
  comp(Z.lineas.every(l => l.every((v, i) => i % 2 ? v >= b - 1e-9 && v <= d + 1e-9 : v >= a - 1e-9 && v <= c + 1e-9)), 'lazo: hay líneas fuera de la banda');
  comp(Z.lineas.every(([p, q, r, s]) => !(p > 10.001 && p < 30.399 && q > 10.001 && q < 37.199) && !(r > 10.001 && r < 30.399 && s > 10.001 && s < 37.199)), 'lazo: hay líneas dentro del mosaico');
  // en el lado de arriba: los tramos inclinados no se cortan entre sí (donde se cruzan, la de debajo se interrumpe)
  const arr = Z.lineas.filter(([p, q, r, s]) => q < 10 - 1e-6 && s < 10 - 1e-6 && q > 9 + 1e-6 && s > 9 + 1e-6 && p >= 10 && r <= 30.4 && Math.abs(q - s) > 1e-6);
  const cruza = ([a1, b1, c1, d1], [a2, b2, c2, d2]) => { const D = (c1 - a1) * (d2 - b2) - (d1 - b1) * (c2 - a2); if (Math.abs(D) < 1e-9) return false; const t = ((a2 - a1) * (d2 - b2) - (b2 - b1) * (c2 - a2)) / D, u = ((a2 - a1) * (d1 - b1) - (b2 - b1) * (c1 - a1)) / D; return t > 1e-4 && t < 1 - 1e-4 && u > 1e-4 && u < 1 - 1e-4; };
  let cr = 0; for (let i = 0; i < arr.length; i++) for (let j = i + 1; j < arr.length; j++) if (cruza(arr[i], arr[j])) cr++;
  comp(arr.length > 40 && cr === 0, `lazo: ${cr} cruces de líneas en el lado de arriba (${arr.length} tramos)`);
  comp(Z.cruces >= 2, 'lazo: sin cruces');
}
// ---- Pauta
{
  const p = O.pauta(4, 30, 25, 33, 'inglesa'), u = p.des - p.asc;
  comp(cerca((p.ojo - p.asc) / u, 3 / 8) && cerca((p.base - p.ojo) / u, 2 / 8) && cerca((p.des - p.base) / u, 3 / 8), 'pauta inglesa: no es 3 : 2 : 3');
  const inc = p.lineas.filter(l => Math.abs(l[1] - l[3]) > 1e-6);
  comp(inc.length > 10 && inc.every(l => cerca(Math.atan2(l[1] - l[3], l[2] - l[0]) * 180 / Math.PI, 55, 1e-6)), 'pauta inglesa: la inclinación no es de 55°');
  comp(p.lineas.every(l => l[0] >= 4 && l[2] <= 25 + 1e-9 && Math.min(l[1], l[3]) >= 30 && Math.max(l[1], l[3]) <= 33), 'pauta: renglones fuera de la caja');
  const r = O.pauta(4, 30, 25, 33, 'recta'); comp(r.lineas.length === 4 && cerca(r.ojo - r.asc, r.base - r.ojo) && r.inclinacion === 90, 'pauta recta: no son tres partes iguales');
}
// ---- Medidas de control
{
  const K = O.control([5, 6, 25, 36], 15, 21, 5, 5);
  comp(JSON.stringify(K.cols.map(v => +v.toFixed(6))) === '[0,5,10,15,20]' && K.filas.length === 7, 'control: ejes de centros ' + K.cols);
  comp(cerca(K.diagonal, Math.hypot(20, 30)) && cerca(K.AB, 20) && cerca(K.AD, 30) && cerca(K.AC, Math.hypot(20, 30)), 'control: diagonal o distancias entre centros');
  comp(K.tolerancia === 0.1 && O.control([0, 0, 50, 70], 25, 35, 5, 5).tolerancia === 0.2, 'control: tolerancia');
  const S = O.control([5, 6, 25, 36], 15, 21, 0, 0); comp(S.puntos === null && !S.cols.length, 'control: sin red no debe dar ejes');
  const E = O.control([5, 6, 25, 36], 17.5, 21, 5, 5); comp(JSON.stringify(E.cols.map(v => +v.toFixed(6))) === '[2.5,7.5,12.5,17.5]', 'control: con el centro entre dos piezas ' + E.cols);
}
// ---- Grises
comp(O.gris(100) === '#ffffff' && O.gris(0) === '#000000' && /^#(7[5-9]|7[a-f])/.test(O.gris(50)) && O.gris(50).slice(1, 3) === O.gris(50).slice(5, 7), 'gris: ' + O.gris(50));
console.log(`Obra compuesta (geometría): ${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
