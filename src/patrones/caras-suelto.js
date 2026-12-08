/* ===== Piezas para colorear de un patrón suelto (rosetón, sin repetir; antes CARAS de Estrellas): las caras que forman las líneas de rotulador (y el borde) =====
   Se parten todas las líneas en sus cruces, se hace un grafo plano y se recorren sus caras.
   Las piezas iguales (misma área, perímetro y número de lados) se agrupan para pintarlas a la vez. */
const CARAS1 = (function () {
  const G = GEO, cache = {};
  function segmentos(pat) {
    const S = [], add = (a, b) => { if (G.dist(a, b) > 1e-9) S.push([a, b]); };
    pat.pasos.forEach(p => (p.tinta || []).forEach(e => {
      if (e.t === 'l') add(e.a, e.b);
      else if (e.t === 'k') { const n = 24, q = i => G.add(e.c, G.pol(e.r, e.a1 + (e.a2 - e.a1) * i / n)); for (let i = 0; i < n; i++) add(q(i), q(i + 1)); }
      else if (e.t === 'p') for (let i = 0; i < e.v.length - (e.z ? 0 : 1); i++) add(e.v[i], e.v[(i + 1) % e.v.length]);
    }));
    if (pat.borde) pat.borde.forEach((q, i) => add(q, pat.borde[(i + 1) % pat.borde.length]));
    else if (pat.marco !== 'hexagono') for (let k = 0; k < 720; k++) add(G.cp(k / 2), G.cp((k + 1) / 2));
    return S;
  }
  // 3.84 · Tolerancia de los vértices: la del patrón si la trae; si no, 3 veces el mayor desajuste entre un extremo de tinta y otra línea
  // (los números de las tablas están redondeados a seis decimales y los extremos no encajan del todo: Fez, Sultán Hasán), con mínimo 1e-7.
  // Un extremo a más de 1e-4 de cualquier línea es un extremo suelto del dibujo y no cuenta.
  function toleranciaAuto(pat) {
    const S = segmentos(pat), dseg = (p, [a, b]) => { const d = G.sub(b, a), L2 = G.dot(d, d); const t = Math.max(0, Math.min(1, G.dot(G.sub(p, a), d) / L2)); return G.dist(p, G.add(a, G.mul(d, t))); };
    let mx = 0;
    S.forEach(([a, b], i) => [a, b].forEach(p => { let m = Infinity; for (let j = 0; j < S.length; j++) if (j !== i) { m = Math.min(m, dseg(p, S[j])); if (m < 1e-9) return; } if (m < 1e-4 && m > mx) mx = m; }));
    return Math.max(1e-7, 3 * mx);
  }
  const tolAuto = new Map();
  const tolDe = pat => pat.toleranciaVertices || (tolAuto.has(pat.id) ? tolAuto.get(pat.id) : (tolAuto.set(pat.id, toleranciaAuto(pat)), tolAuto.get(pat.id)));
  // ajustar = false: sin partir los tramos en los extremos que se quedan cortos (como antes de la 3.83, para pasar los colores guardados)
  function calcular(pat, tolerancia = tolDe(pat), ajustar = true) {
    const clave = pat.id + '|' + tolerancia + (ajustar ? '' : '|sin');
    if (cache[clave]) return cache[clave];
    const S = segmentos(pat), E = 1e-9;
    // Vértices con tolerancia, en una rejilla de 1e-5
    const pts = [], rej = new Map();
    const id = p => {
      const gx = Math.round(p.x * 1e5), gy = Math.round(p.y * 1e5);
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (const i of rej.get((gx + dx) + ',' + (gy + dy)) || []) if (G.dist(pts[i], p) < tolerancia) return i;
      const i = pts.length; pts.push(p); const k = gx + ',' + gy; (rej.get(k) || rej.set(k, []).get(k)).push(i); return i;
    };
    const aristas = new Set(), vec = new Map();
    for (let i = 0; i < S.length; i++) {
      const [a, b] = S[i], d = G.sub(b, a), ts = [0, 1], L2 = G.dot(d, d), fijos = new Map();
      for (let j = 0; j < S.length; j++) {
        if (i === j) continue;
        const [c, f] = S[j], e = G.sub(f, c), den = G.crs(d, e), w = G.sub(c, a);
        // 3.83 · Un tramo que acaba sobre otro (redondeado a seis decimales, se queda a menos de una millonésima): se parte
        // el otro justo en ese extremo, para que las dos piezas de cada lado no salgan como una sola (Fez: el borde del hexágono)
        if (ajustar) for (const q of [c, f]) {
          const tq = G.dot(G.sub(q, a), d) / L2;
          if (tq > E && tq < 1 - E && Math.abs(G.crs(G.sub(q, a), d)) / Math.sqrt(L2) < 1e-6) { ts.push(tq); fijos.set(tq, q); }
        }
        if (Math.abs(den) < 1e-12) {
          if (Math.abs(G.crs(w, d)) / Math.sqrt(L2) < 1e-9) for (const q of [c, f]) { const t = G.dot(G.sub(q, a), d) / L2; if (t > E && t < 1 - E) ts.push(t); }
          continue;
        }
        const t = G.crs(w, e) / den, u = G.crs(w, d) / den;
        if (t > -1e-9 && t < 1 + 1e-9 && u > -1e-9 && u < 1 + 1e-9) ts.push(Math.min(1, Math.max(0, t)));
      }
      ts.sort((x, y) => x - y);
      for (let k = 0; k < ts.length - 1; k++) {
        if (ts[k + 1] - ts[k] < 1e-9) continue;
        const en = x => fijos.get(x) || G.add(a, G.mul(d, x));
        const u = id(en(ts[k])), v = id(en(ts[k + 1]));
        if (u === v) continue;
        const key = u < v ? u + '-' + v : v + '-' + u; if (aristas.has(key)) continue; aristas.add(key);
        (vec.get(u) || vec.set(u, []).get(u)).push(v); (vec.get(v) || vec.set(v, []).get(v)).push(u);
      }
    }
    const ang = (u, v) => Math.atan2(pts[v].y - pts[u].y, pts[v].x - pts[u].x);
    for (const [u, l] of vec) l.sort((p, q) => ang(u, p) - ang(u, q));
    const visto = new Set(), caras = [];
    for (const [u0, l0] of vec) for (const v0 of l0) {
      if (visto.has(u0 + '>' + v0)) continue;
      const ciclo = []; let u = u0, v = v0, guard = 0;
      while (!visto.has(u + '>' + v) && guard++ < 100000) {
        visto.add(u + '>' + v); ciclo.push(u);
        const l = vec.get(v), i = l.indexOf(u), w = l[(i - 1 + l.length) % l.length];
        u = v; v = w;
      }
      let A = 0, per = 0;
      for (let k = 0; k < ciclo.length; k++) { const p = pts[ciclo[k]], q = pts[ciclo[(k + 1) % ciclo.length]]; A += G.crs(p, q) / 2; per += G.dist(p, q); }
      if (A > 1e-7) caras.push({ v: ciclo.map(i => pts[i]), A, per });
    }
    // Quitar vértices en línea recta (para contar lados) y agrupar piezas iguales
    const grupos = new Map();
    caras.forEach(c => {
      const v = c.v, lados = v.filter((p, i) => { const a = v[(i - 1 + v.length) % v.length], b = v[(i + 1) % v.length]; return Math.abs(G.crs(G.sub(p, a), G.sub(b, p))) > 1e-5 * G.dist(p, a) * G.dist(b, p); }).length;
      c.lados = lados; c.c = v.reduce((m, p) => G.add(m, G.mul(p, 1 / v.length)), G.P(0, 0));
      const xs = v.map(p => p.x), ys = v.map(p => p.y); c.caja = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      const k = c.A.toFixed(4) + '|' + c.per.toFixed(3) + '|' + Math.min(lados, 99);
      if (!grupos.has(k)) grupos.set(k, grupos.size); c.g = grupos.get(k);
    });
    // 3.72 · Trozos de la misma pieza que el marco corta de distinta manera (Fez): `juntar` es una lista de familias, cada una con
    // las piezas [lados, área] que van juntas; todas pasan al grupo de la primera. Si alguna no aparece, no se junta (la prueba vigila que con la tolerancia normal sí).
    if (pat.juntar) {
      const junto = new Map();
      for (const fam of pat.juntar) {
        const gs = fam.map(([n, a]) => (caras.find(x => x.lados === n && Math.abs(x.A - a) < 2e-5) || {}).g);
        if (gs.every(g => g !== undefined)) gs.forEach(g => junto.set(g, gs[0]));   // con otra tolerancia (colores antiguos) puede no salir: se deja como está
      }
      caras.forEach(c => { if (junto.has(c.g)) c.g = junto.get(c.g); });
      const nuevos = new Map(); caras.forEach(c => { if (!nuevos.has(c.g)) nuevos.set(c.g, nuevos.size); });
      caras.forEach(c => c.g = nuevos.get(c.g));
      grupos.clear(); nuevos.forEach((v, k) => grupos.set(k, v));
    }
    // Orden para el teclado: del centro hacia fuera y en el sentido de las agujas del reloj desde arriba
    caras.forEach(c => { c.r = G.len(c.c); c.th = (Math.PI / 2 - Math.atan2(c.c.y, c.c.x) + 4 * Math.PI) % (2 * Math.PI); });
    caras.sort((a, b) => Math.round(a.r * 40) - Math.round(b.r * 40) || a.th - b.th);
    // Piezas todas iguales y colores por vueltas (la Alhambra: tres colores, las piezas opuestas iguales, como los alicatados nazaríes)
    let ng = grupos.size;
    if (pat.colores && ng === 1) { caras.forEach((c, i) => c.g = i % pat.colores); ng = pat.colores; }
    const res = { caras, ngrupos: ng };
    cache[clave] = res; return res;
  }
  return { calcular, tolerancia: tolDe };
})();
if (typeof module !== 'undefined') module.exports = CARAS1;
