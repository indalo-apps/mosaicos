// El entrelazado de los alicatados en el motor común (3.8) y el lazo de 8 por el adaptador.
// Uso: node pruebas/alicatados/cruces.js
const vm = require('vm'), fs = require('fs'), path = require('path'), S = path.join(__dirname, '../../src/');
globalThis.EN = false;
globalThis.GEO = require(S + 'dibujo/geometria.js');
for (const f of ['js/motor.js', 'js/patrones.js', 'js/lazo8-dibujo.js', 'js/lazo8.js']) vm.runInThisContext(fs.readFileSync(S + f, 'utf8') + '\n;globalThis.MOTOR = typeof MOTOR !== "undefined" ? MOTOR : globalThis.MOTOR; globalThis.PATRONES = typeof PATRONES !== "undefined" ? PATRONES : globalThis.PATRONES;');
const COL = require(S + 'alicatados/js/coleccion.js'), PAT = COL.todos(), G = GEO;
let ok = 0, mal = 0; const comprobar = (c, m) => c ? ok++ : (mal++, console.log('✗ ' + m));
comprobar(PAT[0].id === 'lazo8' && PAT.length === 19, 'Falta el lazo de 8 (o algún alicatado): ' + PAT.length);
const L8 = PAT[0];
comprobar(L8.nombres.length === 9 && L8.propias.length >= 5, 'Lazo de 8: nombres o paletas');
let conCruces = 0;
for (const p of PAT) {
  // 3.10: Arrayanes y Damas 36 también salen entrelazados (copian lo que hace Mosaicos en el periodo central)
  const DIFICILES = ['arrayanes', 'damas36'], m = p.mosaicos, cinta = m.tipo !== 'mosaico' && m.entrelazar !== false;
  comprobar(cinta ? p.cruces.length > 0 : p.cruces.length === 0, `${p.id}: ${p.cruces.length} cruces, ${cinta ? 'y es de cinta' : 'y es de juntas'}`);
  if (!p.cruces.length) continue; conCruces++;
  const T = p.pasos[0].tinta, w = p.rep.v1.x, h = p.rep.v2.y;
  const sobre = (q, d) => T.some(e => { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { const a = G.P(e.a.x + dx, e.a.y + dy), b = G.P(e.b.x + dx, e.b.y + dy), u = G.sub(b, a), L = G.len(u); if (Math.abs(G.crs(u, G.sub(q, a))) / L < 1e-4 && G.dot(G.sub(q, a), u) / (L * L) > -1e-4 && G.dot(G.sub(q, a), u) / (L * L) < 1 + 1e-4 && (!d || Math.abs(G.crs(u, d)) / L < 1e-3)) return true; } return false; });
  for (const c of p.cruces) {
    comprobar(Math.abs(G.len(c.d) - 1) < 1e-3 && c.sn > 0.2 && c.sn <= 1 + 1e-9, `${p.id}: cruce mal formado`);
    comprobar(sobre(c.p, c.d), `${p.id}: la cinta de encima no sigue una línea del dibujo en (${c.p.x.toFixed(3)}, ${c.p.y.toFixed(3)})`);
    comprobar(Math.abs(c.p.x) <= w / 2 + 1e-6 && Math.abs(c.p.y) <= h / 2 + 1e-6, `${p.id}: cruce fuera de la pieza`);
  }
  // No hay dos cruces en el mismo sitio y la alternancia es la misma al calcularla en otra zona (se repite con la pieza)
  comprobar(p.cruces.every((c, i) => p.cruces.every((e, j) => i === j || G.dist(c.p, e.p) > 1e-4)), `${p.id}: cruces repetidos`);
  // Cada cruce del dibujo de Mosaicos tiene su cruce aquí (los mismos sitios), aunque Mosaicos empiece la alternancia por otro lado
  const prep = MOTOR.preparar(m), Z = MOTOR.zona(m, prep, 2 * m.W, 3 * m.H, 6 * m.W, 7 * m.H).O, k = 2 / Math.max(m.W, m.H);
  let sin = 0, vistos = 0;
  for (const [x, y] of Z) { if (x < 3 * m.W || x > 5 * m.W || y < 4 * m.H || y > 6 * m.H) continue; vistos++;
    if (!p.cruces.some(c => { const ex = ((x - p.centroLibro[0]) * k - c.p.x) / w, ey = (-(y - p.centroLibro[1]) * k - c.p.y) / h; return Math.abs(ex - Math.round(ex)) < 2e-3 && Math.abs(ey - Math.round(ey)) < 2e-3; })) sin++; }
  comprobar(vistos > 0 && sin === 0, `${p.id}: ${sin} de ${vistos} cruces de Mosaicos no están en la pieza`);
  // Alterna: a lo largo de cada línea recta del dibujo, dos cruces seguidos no van los dos por encima ni los dos por debajo
  const todos = []; for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) for (const c of p.cruces) todos.push({ p: G.P(c.p.x + dx, c.p.y + dy), d: c.d });
  let malAlt = 0, pares = 0;
  for (const e of T) { const u = G.sub(e.b, e.a), L = G.len(u), en = todos.filter(c => Math.abs(G.crs(u, G.sub(c.p, e.a))) / L < 1e-4 && G.dot(G.sub(c.p, e.a), u) / (L * L) > 1e-4 && G.dot(G.sub(c.p, e.a), u) / (L * L) < 1 - 1e-4).sort((c1, c2) => G.dot(G.sub(c1.p, e.a), u) - G.dot(G.sub(c2.p, e.a), u));
    for (let i = 0; i + 1 < en.length; i++) { pares++; const e1 = Math.abs(G.crs(en[i].d, u)) / L < 1e-3, e2 = Math.abs(G.crs(en[i + 1].d, u)) / L < 1e-3; if (e1 === e2) malAlt++; } }
  // en los dos difíciles (tres cintas por un mismo punto) no puede alternar del todo: como mucho un 10 %
  comprobar(DIFICILES.includes(p.id) ? malAlt <= 0.1 * pares : malAlt === 0, `${p.id}: ${malAlt} de ${pares} parejas de cruces seguidos no alternan`);
  if (DIFICILES.includes(p.id)) console.log(`  ${p.id}: ${malAlt} de ${pares} parejas de cruces seguidos no alternan`);
}
comprobar(conCruces >= 5, 'Pocos alicatados con entrelazado: ' + conCruces);
console.log(`Cruces: ${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
