/* ===== Alicatados · el adaptador al motor común (src/patrones) · © 2026 Carlos Moreno Otto =====
   Prueba con el Zaguán (3.3). Los alicatados de Mosaicos siguen trazándose en index.html, con los pasos del libro;
   aquí se traducen al formato común de patrón para que Teselar, Colorear y En papel sean los de Estrellas y Rosetas:
   - el periodo W × H de Mosaicos (y hacia abajo) pasa a una pieza rectangular centrada (y hacia arriba), con el lado mayor = 2
   - las líneas del periodo (MOTOR.preparar: aristas) son la tinta; la red de repetición, (W, 0) y (0, H)
   - cada pieza para colorear toma la clase de Mosaicos («Cuadrado negro», «Cinta»…) de la pieza donde cae su centro
   - las paletas del alicatado (los colores del zócalo) se aplican tal cual, cada clase con su color. */
const ALICATADOS_COL = (function () {
  const G = GEO;
  // Los alicatados que ya pasan por el adaptador
  const PRUEBA = ['zaguan', 'toledanos', 'cenador6', 'munecas17', 'cubos', 'alargadas', 'alfardones', 'octogonos', 'zaguan2', 'felipe', 'barca', 'arrayanes', 'taca', 'reyes28', 'reyes29', 'jambas31', 'damas36', 'damas37'];
  // El centro de la pieza: un punto del periodo con la mayor simetría de las líneas (giro de 6, 4, 3 o 2 y, si puede ser, espejo),
  // para que el módulo mínimo y las simetrías salgan como en Estrellas y Rosetas (el periodo del libro empieza en una esquina)
  function centrar(m, todas) {
    const W = m.W, H = m.H, cerca = todas.filter(s => Math.min(s[0], s[2]) < 2 * W && Math.max(s[0], s[2]) > -W && Math.min(s[1], s[3]) < 2 * H && Math.max(s[1], s[3]) > -H);
    const caja = cerca.map(s => [Math.min(s[0], s[2]) - 1e-6, Math.max(s[0], s[2]) + 1e-6, Math.min(s[1], s[3]) - 1e-6, Math.max(s[1], s[3]) + 1e-6]);
    const en = (x, y) => cerca.some((s, i) => { const c = caja[i]; if (x < c[0] || x > c[1] || y < c[2] || y > c[3]) return false; const dx = s[2] - s[0], dy = s[3] - s[1], L = Math.hypot(dx, dy); return Math.abs(dx * (y - s[1]) - dy * (x - s[0])) / L < 1e-6; });
    const muestra = cerca.filter(s => (s[0] + s[2]) / 2 >= 0 && (s[0] + s[2]) / 2 < W && (s[1] + s[3]) / 2 >= 0 && (s[1] + s[3]) / 2 < H).flatMap(s => [0.21, 0.5, 0.79].map(t => [s[0] + (s[2] - s[0]) * t, s[1] + (s[3] - s[1]) * t]));
    const gira = (cx, cy, n) => { const a = 2 * Math.PI / n, co = Math.cos(a), si = Math.sin(a); return muestra.every(([x, y]) => en(cx + co * (x - cx) - si * (y - cy), cy + si * (x - cx) + co * (y - cy))); };
    const espejo = (cx, cy) => [0, 45, 90, 135, 30, 60, 120, 150].some(g => { const a = 2 * g * Math.PI / 180, co = Math.cos(a), si = Math.sin(a); return muestra.every(([x, y]) => en(cx + co * (x - cx) + si * (y - cy), cy + si * (x - cx) - co * (y - cy))); });
    const cand = [];
    for (const s of cerca) for (const [x, y] of [[s[0], s[1]], [s[2], s[3]], [(s[0] + s[2]) / 2, (s[1] + s[3]) / 2]]) if (x >= -1e-6 && x < W - 1e-6 && y >= -1e-6 && y < H - 1e-6 && !cand.some(c => Math.hypot(c[0] - x, c[1] - y) < 1e-6)) cand.push([x, y]);
    for (const P of MOTOR.preparar(m).piezas) { const c = MOTOR.centro(P[1]); if (c[0] >= 0 && c[0] < W && c[1] >= 0 && c[1] < H) cand.push(c); }
    let mejor = [W / 2, H / 2], nota = -1;
    for (const [x, y] of cand) for (const n of [6, 4, 3, 2]) { if (n * 2 + 1 <= nota) break; if (gira(x, y, n)) { const v = n * 2 + (espejo(x, y) ? 1 : 0); if (v > nota) { nota = v; mejor = [x, y]; } break; } }
    return mejor;
  }
  function convertir(m) {
    const W = m.W, H = m.H, k = 2 / Math.max(W, H);
    const todas = MOTOR.cortar(MOTOR.fundir(MOTOR.teselar(m.lineas(), W, H, -2, 2, -2, 2)));
    const [cx, cy] = centrar(m, todas), ox = cx - W / 2, oy = cy - H / 2;     // el periodo se corre para que su centro sea (cx, cy)
    const a = (x, y) => G.P((x - ox - W / 2) * k, -(y - oy - H / 2) * k);  // Mosaicos → formato común
    const prep = MOTOR.preparar(m);
    // Las líneas, recortadas al periodo corrido (como la tinta de una pieza: no sale de su borde)
    const recorte = s0 => { const s = [s0[0] - ox, s0[1] - oy, s0[2] - ox, s0[3] - oy]; let t0 = 0, t1 = 1; const dx = s[2] - s[0], dy = s[3] - s[1];
      for (const [p, q] of [[-dx, s[0]], [dx, W - s[0]], [-dy, s[1]], [dy, H - s[1]]]) { if (Math.abs(p) < 1e-12) { if (q < -1e-9) return null; continue; } const r = q / p; if (p < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r); }
      return t1 - t0 > 1e-9 ? [s[0] + dx * t0 + ox, s[1] + dy * t0 + oy, s[0] + dx * t1 + ox, s[1] + dy * t1 + oy] : null; };
    const tinta = todas.map(recorte).filter(Boolean).map(s => ({ t: 'l', a: a(s[0], s[1]), b: a(s[2], s[3]) }));
    const w = W * k, h = H * k;
    const piezas = prep.piezas.map(([cl, P]) => ({ cl, v: P.map(q => a(q[0], q[1])) }));
    const dentro = (v, q) => { let s = false; for (let i = 0, j = v.length - 1; i < v.length; j = i++) if ((v[i].y > q.y) !== (v[j].y > q.y) && q.x < (v[j].x - v[i].x) * (q.y - v[i].y) / (v[j].y - v[i].y) + v[i].x) s = !s; return s; };
    // La clase de una pieza: la de la pieza de Mosaicos que contiene su centro (llevado a la celda de partida)
    const claseDe = c => { for (const dx of [0, -w, w]) for (const dy of [0, -h, h]) { const q = G.P(c.x + dx, c.y + dy), p = piezas.find(x => dentro(x.v, q)); if (p) return p.cl; } return 0; };
    const nombres = m.nombres.slice();
    const propias = Object.entries(m.paletas).filter(([n]) => n !== 'Para colorear').map(([n, p]) => ({ n: n === 'Alcázar' ? 'Como en el Alcázar' : n, d: n === 'Alcázar' ? 'Los colores del zócalo, cada pieza con el suyo.' : '', porGrupo: p.cols.slice(0, nombres.length), cinta: p.ribbon, contorno: p.outline || p.ribbon, c: [...new Set(p.cols.slice(0, nombres.length))].map(h => [nombres[p.cols.indexOf(h)].replace(/ \(.*\)$/, ''), h]) }));
    return {
      id: m.id, n: m.pags, nombre: m.nombre, lugar: m.lugar, ciudad: m.coleccion === 'alhambra' ? 'Granada' : 'Sevilla', fecha: 'págs. ' + m.pags, libro: m.coleccion === 'alhambra' ? 2 : 1,
      pasos: [{ txt: 'El alicatado terminado', cons: [], tinta, fin: true }],
      borde: { t: 'p', v: [G.P(-w / 2, -h / 2), G.P(w / 2, -h / 2), G.P(w / 2, h / 2), G.P(-w / 2, h / 2)], z: true },
      rep: { v1: G.P(w, 0), v2: G.P(0, h) }, pieza: W === H ? 'cuadrado' : 'rectángulo', dificultad: 1,
      vista: +(Math.max(w, h) / 2 * 1.12).toFixed(3), vistaRep: +(Math.max(w, h) * 0.95).toFixed(3),
      nombres, claseDe, propias, sinRombo: true, mosaicos: m, cinta: { w: m.rw * k, o: (m.ow || 0) * k }
    };
  }
  const todos = () => PRUEBA.map(id => convertir(PATRONES.P[id]));
  return { convertir, todos, PRUEBA };
})();
if (typeof module !== 'undefined') module.exports = ALICATADOS_COL;
if (typeof window !== 'undefined') window.COLECCION = {
  nombre: 'Alicatados', pagina: 'alicatados.html', icono: 'icon.svg', global: 'ALICATADOS', clave: 'alicatados-v1', web: 'indalo-apps.github.io/mosaicos/alicatados.html',
  patrones: ALICATADOS_COL.todos(),
  libros: { 1: { boton: 'Real Alcázar', h2: 'Alicatados del Real Alcázar de Sevilla', texto: 'Los alicatados del Real Alcázar con el Teselar, el Colorear y el En papel de Estrellas y Rosetas. El trazado sigue en Mosaicos, con los pasos del libro.' }, 2: { boton: 'Alhambra', h2: 'Alicatados de la Alhambra', texto: 'Los alicatados de la Alhambra con el Teselar, el Colorear y el En papel de Estrellas y Rosetas. El trazado sigue en Mosaicos, con los pasos del libro.' } },
  texto: 'Prueba del Teselar, Colorear y En papel nuevos con los alicatados del Real Alcázar. El trazado sigue en Mosaicos, con los pasos del libro.',
  trazarExterno: id => `index.html#a/${id}/trazado`,
  piezaTxt: p => `Pieza: ${p.pieza}`, fechaLista: p => p.fecha, fechaFicha: p => p.fecha,
  credito: p => `Mosaicos (${p.libro === 2 ? 'La Alhambra con regla y compás' : 'El Real Alcázar de Sevilla con regla y compás'}, págs. ${p.mosaicos.pags})`,
  autor: null, radioDef: 5, sinRadio: true, dePieza: 'del libro', otroColor: true, rotulosAntes: true,
  consejos: () => `<li><b>Los mismos alicatados de Mosaicos,</b> con el Teselar, el Colorear y el En papel de Estrellas y Rosetas: módulo mínimo, simetrías, mosaicos rápidos y la plantilla del mosaico.</li>
        <li><b>Trazar</b> te lleva a Mosaicos, con los pasos del libro.</li>`
};
