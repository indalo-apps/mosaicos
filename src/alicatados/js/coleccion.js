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
  const PRUEBA = ['zaguan', 'toledanos', 'cenador6', 'munecas17', 'cubos', 'alargadas', 'alfardones', 'octogonos', 'zaguan2', 'felipe', 'barca', 'arrayanes', 'taca', 'reyes28', 'reyes29', 'jambas31', 'damas36', 'damas37', 'mexuar'];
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
  // El lazo de 8 (3.8): Mosaicos lo guarda ya dibujado (D_LAZO: piezas, cintas y cruces de una zona grande).
  // Se pasa a un alicatado como los demás: las líneas de un periodo de 24 × 24 (los tramos de las cintas, llevados al periodo)
  // y la clase de cada pieza, la de la pieza dibujada que cae en el mismo sitio.
  function lazo8() {
    if (typeof D_LAZO === 'undefined' || typeof NAMES === 'undefined') return null;
    const W = 24, H = 24, mod = (v, n) => ((v % n) + n) % n, segs = [];
    for (const [cl, p] of D_LAZO.S) { const n = p.length / 2, t = cl ? n : n - 1;
      for (let i = 0; i < t; i++) { const j = (i + 1) % n, x0 = p[2 * i], y0 = p[2 * i + 1], x1 = p[2 * j], y1 = p[2 * j + 1], fx = Math.floor((x0 + x1) / 2 / W) * W, fy = Math.floor((y0 + y1) / 2 / H) * H; segs.push([x0 - fx, y0 - fy, x1 - fx, y1 - fy]); } }
    const lineas = MOTOR.fundir(segs);
    const cen = D_LAZO.F.map(([k, pts]) => { const c = MOTOR.centro(pts.reduce((a, v, i) => (i % 2 ? a[a.length - 1].push(v) : a.push([v]), a), [])); return [k, mod(c[0], W), mod(c[1], H)]; });
    const toro = (a, n) => Math.min(mod(a, n), n - mod(a, n));
    const clase = (P, c) => { let mejor = null, d0 = 0.2; for (const [k, x, y] of cen) { const d = Math.hypot(toro(x - c[0], W), toro(y - c[1], H)); if (d < d0) { d0 = d; mejor = k; } } return mejor; };
    return { id: 'lazo8', nombre: 'Lazo de 8', lugar: 'Patio de las Muñecas', pags: '133 a 136', tipo: 'cinta', W, H, lineas: () => lineas, clase, nombres: NAMES, paletas: PRESETS, rw: 0.62, ow: 0.07 };
  }
  // Qué cinta pasa por encima en cada cruce de un periodo, de modo que el entrelazado se repita igual en todas las piezas.
  // Cada cruce tiene dos cabos (por su dirección); a lo largo de una cinta, los cruces seguidos alternan encima y debajo,
  // y en un cruce un cabo va encima y el otro debajo. Se resuelve sobre el periodo (los cruces iguales de otras piezas son el mismo);
  // cada grupo de cintas enlazadas empieza como en Mosaicos (su cruce más cercano al centro). Si no hay solución que se repita
  // con la pieza (3.10), se copia lo que hace Mosaicos en el periodo central.
  function entrelazado(m, prep, cx, cy) {
    const W = m.W, H = m.H, Z = MOTOR.zona(m, prep, cx - 2.5 * W, cy - 2.5 * H, cx + 2.5 * W, cy + 2.5 * H);
    const mod = (v, n) => ((v % n) + n) % n, toro = (v, n) => Math.min(mod(v, n), n - mod(v, n));
    const esCruce = new Set(Z.O.map(c => c[0].toFixed(3) + ',' + c[1].toFixed(3)));
    const nodos = [], nodo = (x, y, ang, ux, uy) => { let i = nodos.findIndex(n => n.ang === ang && toro(n.x - x, W) < 1e-3 && toro(n.y - y, H) < 1e-3); if (i < 0) { i = nodos.length; nodos.push({ x, y, ang, ux, uy, v: [] }); } else if (Math.hypot(x - cx, y - cy) < Math.hypot(nodos[i].x - cx, nodos[i].y - cy)) { nodos[i].x = x; nodos[i].y = y; } return i; };
    const une = (i, j) => { if (i === j) return; nodos[i].v.push(j); nodos[j].v.push(i); };
    for (const [cl, pts] of Z.S) {
      const n = pts.length / 2, P = k => [pts[2 * mod(k, n)], pts[2 * mod(k, n) + 1]], occ = [];
      for (let k = 0; k < n; k++) { if ((!cl && (k === 0 || k === n - 1)) || !esCruce.has(pts[2 * k].toFixed(3) + ',' + pts[2 * k + 1].toFixed(3))) continue;
        const A = P(k - 1), B = P(k + 1), L = Math.hypot(B[0] - A[0], B[1] - A[1]), ang = Math.round(mod(Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI, 180) * 4) % 720; occ.push(nodo(pts[2 * k], pts[2 * k + 1], ang, (B[0] - A[0]) / L, (B[1] - A[1]) / L)); }
      for (let k = 0; k + 1 < occ.length; k++) une(occ[k], occ[k + 1]);
      if (cl && occ.length > 1) une(occ[occ.length - 1], occ[0]);
    }
    // los dos cabos de cada cruce
    const pareja = new Array(nodos.length).fill(-1);
    nodos.forEach((a, i) => nodos.forEach((b, j) => { if (j > i && toro(a.x - b.x, W) < 1e-3 && toro(a.y - b.y, H) < 1e-3) { une(i, j); pareja[i] = j; pareja[j] = i; } }));
    const val = new Array(nodos.length).fill(-1), orden = nodos.map((_, i) => i).sort((p, q) => Math.hypot(nodos[p].x - cx, nodos[p].y - cy) - Math.hypot(nodos[q].x - cx, nodos[q].y - cy));
    const encimaM = n => { const o = Z.O.find(c => Math.hypot(c[0] - n.x, c[1] - n.y) < 1e-3); if (!o) return 0; return Math.abs(o[2] * n.uy - o[3] * n.ux) < 1e-2 ? 1 : 0; };
    let choque = false;
    for (const s0 of orden) { if (choque) break; if (val[s0] >= 0) continue; val[s0] = encimaM(nodos[s0]); const cola = [s0];
      while (cola.length && !choque) { const x = cola.pop(); for (const y of nodos[x].v) { if (val[y] < 0) { val[y] = 1 - val[x]; cola.push(y); } else if (val[y] === val[x]) { choque = true; break; } } } }
    // 3.10: si no hay un entrelazado que alterne del todo y se repita con la pieza (Arrayanes y Damas 36: tres cintas se cruzan
    // en un mismo punto), cada cruce del periodo toma lo que hace Mosaicos en el cruce más cercano al centro.
    // Se repite igual en todas las piezas; en unos pocos cruces dos seguidos van por el mismo lado, como en Mosaicos.
    if (choque) nodos.forEach((n, i) => val[i] = encimaM(n));
    const out = [];
    nodos.forEach((n, i) => { if (val[i] !== 1 || pareja[i] < 0) return; const q = nodos[pareja[i]];
      out.push({ x: cx - W / 2 + mod(n.x - (cx - W / 2), W), y: cy - H / 2 + mod(n.y - (cy - H / 2), H), dx: n.ux, dy: n.uy, sn: Math.abs(n.ux * q.uy - n.uy * q.ux) }); });
    return out;
  }
  // La clase de una pieza: la de la pieza de Mosaicos que contiene su centro (llevado a la celda de partida)
  function claseDesde(piezas, w, h) {
    const dentro = (v, q) => { let s = false; for (let i = 0, j = v.length - 1; i < v.length; j = i++) if ((v[i].y > q.y) !== (v[j].y > q.y) && q.x < (v[j].x - v[i].x) * (q.y - v[i].y) / (v[j].y - v[i].y) + v[i].x) s = !s; return s; };
    return c => { for (const dx of [0, -w, w]) for (const dy of [0, -h, h]) { const q = G.P(c.x + dx, c.y + dy), p = piezas.find(x => dentro(x.v, q)); if (p) return p.cl; } return 0; };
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
    // 3.14 · Cintas de varios colores (Damas 36): cada tramo lleva su tipo (ct: 0, 1… en m.cintas), como en Mosaicos
    const tipoCinta = s => m.cinta && m.cintas ? m.cintas.indexOf(m.cinta(s)) : -1;
    const tinta = todas.map(recorte).filter(Boolean).map(s => { const t = tipoCinta(s); return t >= 0 ? { t: 'l', a: a(s[0], s[1]), b: a(s[2], s[3]), ct: t } : { t: 'l', a: a(s[0], s[1]), b: a(s[2], s[3]) }; });
    const w = W * k, h = H * k;
    const piezas = prep.piezas.map(([cl, P]) => ({ cl, v: P.map(q => a(q[0], q[1])) }));
    const claseDe = claseDesde(piezas, w, h);
    const nombres = m.nombres.slice();
    // El entrelazado (3.8): en cada cruce, qué cinta pasa por encima (punto, dirección de la de encima y seno del ángulo del cruce).
    // Lo decide el motor de Mosaicos, alternando a lo largo de cada cinta; aquí, los cruces de un periodo.
    const cruces = m.tipo !== 'mosaico' && m.entrelazar !== false ? entrelazado(m, prep, cx, cy).map(c => { const o = { p: a(c.x, c.y), d: G.P(c.dx, -c.dy), sn: c.sn }, e = 0.01 * Math.max(W, H), t = tipoCinta([c.x - c.dx * e, c.y - c.dy * e, c.x + c.dx * e, c.y + c.dy * e]); if (t >= 0) o.c = t; return o; }) : [];
    const propias = Object.entries(m.paletas).filter(([n]) => n !== 'Para colorear').map(([n, p], k) => ({ n: n === 'Alcázar' ? 'Como en el Alcázar' : n === 'Alhambra' ? 'Como en la Alhambra' : n, d: n === 'Alcázar' || n === 'Alhambra' ? 'Los colores del zócalo, cada pieza con el suyo.' : '', ...(k === 0 && (n === 'Alcázar' || n === 'Alhambra') ? { original: true } : {}), porGrupo: p.cols.slice(0, nombres.length), cinta: p.ribbon, contorno: p.outline || p.ribbon, ...(m.cintas ? { cintas: m.cintas.map(i => p.cols[i] || p.ribbon) } : {}), c: [...new Set(p.cols.slice(0, nombres.length))].map(h => [nombres[p.cols.indexOf(h)].replace(/ \(.*\)$/, ''), h]) }));
    return {
      id: m.id, n: m.pags || m.num, nombre: m.nombre, lugar: m.lugar, ciudad: m.coleccion === 'alhambra' ? 'Granada' : 'Sevilla', fecha: m.coleccion === 'alhambra' ? `n.º ${m.num}` + (m.pags ? ` · págs. ${m.pags}` : '') : 'págs. ' + m.pags, libro: m.coleccion === 'alhambra' ? 2 : 1,
      pasos: [{ txt: 'El alicatado terminado', cons: [], tinta, fin: true }],
      borde: { t: 'p', v: [G.P(-w / 2, -h / 2), G.P(w / 2, -h / 2), G.P(w / 2, h / 2), G.P(-w / 2, h / 2)], z: true },
      rep: { v1: G.P(w, 0), v2: G.P(0, h) }, pieza: W === H ? 'cuadrado' : 'rectángulo', dificultad: 1,
      vista: +(Math.max(w, h) / 2 * 1.12).toFixed(3), vistaRep: +(Math.max(w, h) * 0.95).toFixed(3),
      nombres, claseDe, propias, sinRombo: true, mosaicos: m, cinta: { w: m.rw * k, o: (m.ow || 0) * k, k }, cruces, defPal: (d => ({ cols: d.cols.slice(), ribbon: d.ribbon, outline: d.outline || '' }))(Object.values(m.paletas)[0]), ...(m.cintas ? { cintas: m.cintas.map(i => m.nombres[i]), cintaIdx: m.cintas.slice() } : {}), centroLibro: [cx, cy], piezasLibro: piezas, tipoLibro: m.tipo || 'cinta'
    };
  }
  const calcular = () => { const L = lazo8(); return (L ? [convertir(L)] : []).concat(PRUEBA.map(id => convertir(PATRONES.P[id]))); };
  // 3.10: en la página, la geometría viene ya calculada al publicar (herramientas/precalcular.js → precalculado.js);
  // los puntos van como "x,y" y la clase de cada pieza se rehace con las piezas del libro
  const PT = /^-?\d[\d.e-]*,-?\d[\d.e-]*$/;
  const revivir = v => typeof v === 'string' && PT.test(v) ? (i => G.P(+v.slice(0, i), +v.slice(i + 1)))(v.indexOf(',')) : Array.isArray(v) ? v.map(revivir) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, revivir(x)])) : v;
  const desdePre = L => L.map(d => { const p = revivir(d); p.claseDe = claseDesde(p.piezasLibro, p.rep.v1.x, p.rep.v2.y); return p; });
  const todos = () => typeof ALICATADOS_PRE !== 'undefined' && !(typeof process !== 'undefined' && process.env && process.env.ALIC_VIVO) ? desdePre(ALICATADOS_PRE) : calcular();
  return { convertir, todos, calcular, PRUEBA, lazo8 };
})();
if (typeof module !== 'undefined') module.exports = ALICATADOS_COL;
if (typeof window !== 'undefined') window.COLECCION = {
  nombre: 'Alicatados', pagina: 'alicatados.html', icono: 'icon.svg', global: 'ALICATADOS', clave: 'alicatados-v1', web: 'indalo-apps.github.io/mosaicos/alicatados.html',
  patrones: ALICATADOS_COL.todos(),
  libros: { 1: { boton: 'Real Alcázar', h2: 'Alicatados del Real Alcázar de Sevilla', corto: 'Teselar, colorear y pasar al papel los alicatados del Real Alcázar.', texto: 'Los alicatados del Real Alcázar con las etapas Tu papel, Teselar, Calcar, Pintar y Obra. Trazar sigue los pasos del libro.' }, 2: { boton: 'Alhambra', h2: 'Alicatados de la Alhambra', corto: 'Teselar, colorear y pasar al papel los alicatados de la Alhambra.', texto: 'Los alicatados de la Alhambra con las etapas Tu papel, Teselar, Calcar, Pintar y Obra. Trazar sigue los pasos del libro.' } },
  texto: 'Las etapas Tu papel, Teselar, Calcar y Pintar de los alicatados del Real Alcázar y la Alhambra. El trazado sigue en Mosaicos, con los pasos del libro.',
  // 5.0 · Trazar en el motor común, con los pasos del libro (LIBRO, comun/libro.js). Los que aún no han pasado siguen en index.html.
  trazarExterno: id => TRAZAR_AQUI.includes(id) ? null : `index.html#a/${id}/trazado`,
  trazarLibro: id => TRAZAR_AQUI.includes(id) && typeof LIBRO !== 'undefined' ? LIBRO.PATS[id] || null : null,
  // 3.27: sin dibujo (o con uno que no existe), a la portada de Mosaicos: la lista antigua de esta página ya no se usa
  inicioExterno: () => 'index.html#inicio',   // un dibujo que no existe
  volverA: p => p.libro === 2 ? { t: 'Alhambra', url: 'index.html#alhambra' } : { t: 'Alcázar', url: 'index.html#alicatados' },
  piezaTxt: p => `Pieza: ${p.pieza}`, fechaLista: p => p.fecha, fechaFicha: p => p.fecha,
  credito: p => `Mosaicos (${p.libro === 2 ? 'La Alhambra con regla y compás' : 'El Real Alcázar de Sevilla con regla y compás'}, ${p.fecha})`,
  autor: null, radioDef: 5, sinRadio: true, deMosaicos: true, dePieza: 'del libro', otroColor: true, rotulosAntes: true,
  consejos: () => `<li><b>Los alicatados de Mosaicos,</b> con las etapas Tu papel, Teselar, Calcar, Pintar y Obra: módulo mínimo, simetrías, mosaicos rápidos, la plantilla del mosaico y la obra para colgar.</li>
        <li><b>Trazar</b> sigue los pasos del libro.</li>`
};
