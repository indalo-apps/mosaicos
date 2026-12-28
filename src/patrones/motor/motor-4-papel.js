/* ===== Motor común · parte 4 de 5: 4 · En papel, 1 · Tu papel y 4 · Calcar (4.0) =====
   El motor es una sola función (de la parte 1 a la 5): este archivo no se puede leer suelto. herramientas/construir.js
   junta las cinco partes, en orden, en comun/motor.js. Antes estaba todo en src/patrones/app.js (364 KB). */
  // ---------- 4 · En papel (el papel, la plantilla y las hojas A4 son del kit de dibujo) ----------
  const papelElegido = () => DIBUJO.papelElegido(EST);
  // Lados distintos del borde de la pieza (en radios), de menor a mayor
  const ladosPieza = pat => [...new Set(pat.borde.v.map((p, i) => GEO.dist(p, pat.borde.v[(i + 1) % pat.borde.v.length]).toFixed(6)))].map(Number).sort((a, b) => a - b);
  // 3.14 · En las piezas sin circunferencia (alicatados, rectangulares) no se habla de radio: se dan sus lados
  const tamTxt = (pat, R, de = 'radio de la pieza ') => { if (!COL.sinRadio) return de + cm(R); const L = ladosPieza(pat); return 'pieza de ' + (L.length > 1 ? `${cm(L[0] * R).replace(' cm', '')} × ${cm(L[L.length - 1] * R)}` : cm(L[0] * R) + ' de lado'); };
  const nombreLado = (pat, i, n) => n > 1 ? `Lado ${i ? 'largo' : 'corto'} de la pieza (${pat.pieza})` : `Lado de la pieza (${pat.pieza})`;
  // Paso horizontal (sx) y vertical (sy) de la red de la pieza, en radios: los mismos que en Teselar
  const RED = {}, red = pat => RED[pat.id] || (RED[pat.id] = piezasMosaico(pat, 1, 1));
  // Tamaño de la pieza: por el radio (cm), por el lado (cm), por las columnas que caben a lo ancho o la más grande que quepa
  const MODOS = { radio: 'Radio', lado: 'Lado', columnas: 'Columnas', hoja: 'La más grande' };
  const radioDe = pat => pat.radio || COL.radioDef || 5;
  const tamPieza = pat => { const st = PP(pat.id), t = st.tam; return t && (MODOS[t.modo] || t.modo === 'mos') ? t : { modo: 'radio', v: +st.radioMos || radioDe(pat) }; };
  function medidas(pat) { return planObra(pat) ? medidasObra(pat) : medidasPieza(pat); }
  // 3.22 · Las medidas cuando se empieza por la obra: la hoja de la obra, el corte y la pieza que sale de sus repeticiones.
  // cx, cy: dónde va el centro de la primera pieza; corte: el rectángulo del mosaico; abajo: lo que queda libre bajo el marco
  function medidasObra(pat) {
    const G = obraGeo(pat), P = { p: 'medida', o: 'v', w: G.W, h: G.H, m: G.aire };
    if (!G.ok) return { w: G.W, h: G.H, m: G.aire, R: 1, Rmax: 0, t: { modo: 'obra', v: 0 }, cabe: false, cols: 0, filas: 0, ok: false, cx: G.cx, cy: G.cy, P };
    const sl = suelto(pat), R = G.R, F = obraMarco(pat, G).fuera, Rmax = sl ? R : Math.min(G.W, G.H) / 2 / pat.vista, { sx, sy } = sl ? { sx: 1, sy: 1 } : red(pat);
    return { w: G.W, h: G.H, m: G.aire, R, Rmax, t: { modo: 'obra', v: R }, cabe: R <= Rmax + 1e-9, cols: sl ? 0 : Math.floor(2 * G.hw / (R * sx) + 1e-9), filas: sl ? 0 : Math.floor(2 * G.hh / (R * sy) + 1e-9), ok: true,
      cx: G.cx - G.c0.x * R, cy: G.cy + G.c0.y * R, P, obra: G, corte: Object.assign([G.cx - G.hw, G.cx + G.hw, G.cy - G.hh, G.cy + G.hh], { forma: G.forma || null }), abajo: G.H - F[3] };
  }
  function medidasPieza(pat) {
    const P = papelElegido(), { w, h, m } = DIBUJO.tamPapel(P), uw = Math.max(0, w - 2 * m), uh = Math.max(0, h - 2 * m);
    // Rosetón suelto: la circunferencia más grande que cabe dentro de los márgenes (con un poco de aire)
    if (suelto(pat)) { const R = Math.max(0, Math.min(uw, uh) / 2 / 1.1); return { w, h, m, R, Rmax: R, t: { modo: 'radio', v: R }, cabe: true, cols: 0, filas: 0, ok: R > 0.5, cx: w / 2, cy: h / 2, P }; }
    const Rmax = Math.min(uw, uh) / 2 / pat.vista;
    // Sin elegir nada: el radio de Samira Mian, o menos si así no cabe la pieza en el papel
    // … y si el autor no propone radio (Estrellas, alicatados), el mayor radio en medios centímetros con el que cabe un mosaico de 2 × 2
    const R22 = pat.radio ? 0 : (c => Math.min(uw / (c[1] - c[0]), uh / (c[3] - c[2])))(bloqueNxN(pat, 2).caja);
    const t = PP(pat.id).tam || PP(pat.id).radioMos ? tamPieza(pat) : { modo: 'radio', v: Math.max(0.5, pat.radio ? Math.min(radioDe(pat), Math.floor(Rmax * 2) / 2) : Math.floor(R22 * 2 + 1e-9) / 2), auto: true };
    const v = +t.v || 0, { sx, sy } = red(pat);
    // Piezas sin circunferencia de partida (alicatados): se elige por el lado, no por el radio
    if (COL.sinRadio && t.modo === 'radio') { t.modo = 'lado'; t.v = +(v * ladosPieza(pat)[0]).toFixed(2); return medidasCon(pat, t, w, h, m, uw, uh, Rmax, P, sx, sy); }
    return medidasCon(pat, t, w, h, m, uw, uh, Rmax, P, sx, sy);
  }
  function medidasCon(pat, t, w, h, m, uw, uh, Rmax, P, sx, sy) {
    const v = +t.v || 0;
    let R = t.modo === 'lado' ? v / ladosPieza(pat)[0] : t.modo === 'columnas' ? uw / (Math.max(1, Math.round(v)) * sx) : t.modo === 'hoja' ? Rmax : t.modo === 'mos' ? (c => Math.min(uw / (c[1] - c[0]), uh / (c[3] - c[2])))(bloqueNxN(pat, nDe(t)).caja) : v;
    if (!(R > 0)) R = radioDe(pat);
    R = Math.min(60, Math.max(0.3, R));
    return { w, h, m, R, Rmax, t, cabe: R <= Rmax + 1e-9, cols: Math.floor(uw / (R * sx) + 1e-9), filas: Math.floor(uh / (R * sy) + 1e-9), ok: Rmax > 0.3 && uw > 1 && uh > 1, cx: w / 2, cy: h / 2, P };
  }
  const nombrePapel = M => DIBUJO.nombrePapel(M.P, M.w, M.h);
  // 3.16 · Los alicatados se trazan en Mosaicos (index.html): se le pasa la escala elegida aquí en «Empezar»
  // (k: cm por unidad del alicatado de Mosaicos; el adaptador pasa el periodo a lado mayor 2, factor pat.cinta.k)
  function enviarTrazar(pat, M) {
    if (!COL.deMosaicos || !pat.cinta || !M || !M.ok) return;
    try { const K = 'mosaicos-papel-trazar', o = JSON.parse(localStorage.getItem(K) || '{}'), L = ladosPieza(pat).map(l => +(l * M.R).toFixed(4));   // 8.2: sin redondear antes (12,845 pasaba a 12,85 y Trazar decía 12,9 donde Empezar dice 12,8)
      const v = { k: +(M.R * pat.cinta.k).toFixed(5), p: M.P.p, o: M.P.o, w: +M.w.toFixed(1), h: +M.h.toFixed(1), l: [L[0], L[L.length - 1]] };
      if (M.obra) { v.cx = +M.cx.toFixed(1); v.cy = +M.cy.toFixed(1); }
      if (JSON.stringify(o[pat.id]) !== JSON.stringify(v)) { o[pat.id] = v; localStorage.setItem(K, JSON.stringify(o)); } } catch (e) { }
  }
  // Recorta el tramo a-b al rectángulo [x0,x1]×[y0,y1] (Liang-Barsky); null si queda fuera
  function recortar(a, b, x0, x1, y0, y1) {
    let t0 = 0, t1 = 1; const dx = b.x - a.x, dy = b.y - a.y;
    for (const [p, q] of [[-dx, a.x - x0], [dx, x1 - a.x], [-dy, a.y - y0], [dy, y1 - a.y]]) {
      if (Math.abs(p) < 1e-12) { if (q < 0) return null; continue; }
      const r = q / p; if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
    }
    return [GEO.P(a.x + dx * t0, a.y + dy * t0), GEO.P(a.x + dx * t1, a.y + dy * t1)];
  }
  // 3.24 · Lo mismo contra el corte de la obra: su caja y, si no es un rectángulo, su forma
  const recortarEn = (a, b, C) => { const r = recortar(a, b, C[0], C[1], C[2], C[3]); return !r ? [] : C.forma ? OBRAF.segmentos(r[0], r[1], C.forma) : [r]; };   // 3.26: una lista (con entrantes puede haber varios tramos)
  // Tramos del mosaico en cm sobre el papel (tinta y bordes de las piezas), dentro del margen
  // Mosaico de n × n piezas (las mismas que en Teselar), en radios y ya girado: tinta, bordes y su caja
  const BLQ = {};
  function bloqueNxN(pat, n) {
    const g = giroDe(pat), k = pat.id + '|' + n + '|' + filasRap(pat, n) + '|' + g; if (BLQ[k]) return BLQ[k];
    const { lista } = piezasMosaico(pat, n, filasRap(pat, n)), B = CARAS.bordes(pat), Mc = CARAS.copias(pat), base = CARAS.tintaDe(pat), tinta = [], bordes = [], pts = [];
    lista.forEach(t => {
      const mueve = q => girar(GEO.add(CARAS.aplica(Mc[t.k], q), t.d), g);
      base.forEach(([a, b]) => tinta.push([mueve(a), mueve(b)]));
      const bv = B[t.k].v.map(q => girar(GEO.add(q, t.d), g)); pts.push(...bv);
      bv.forEach((q, i) => bordes.push([q, bv[(i + 1) % bv.length]]));
    });
    const centros = lista.map(t => girar(GEO.add(GEO.mul(B[t.k].v.reduce((s, q) => GEO.add(s, q), GEO.P(0, 0)), 1 / B[t.k].v.length), t.d), g));
    return (BLQ[k] = { tinta, bordes, caja: cajaPts(pts), piezas: lista.length, centros });
  }
  // Dónde pinchar el compás: el centro de cada pieza del mosaico de n × n, en cm desde los bordes del papel (por filas)
  function centrosPapel(Bq, M) {
    const [a0, a1, b0, b1] = Bq.caja, mx = (a0 + a1) / 2, my = (b0 + b1) / 2, filas = [];
    for (const q of Bq.centros) { const x = M.w / 2 + (q.x - mx) * M.R, y = M.h / 2 - (q.y - my) * M.R; let f = filas.find(r => Math.abs(r.y - y) < 0.05); if (!f) filas.push(f = { y, xs: [] }); f.xs.push(x); }
    filas.sort((a, b) => a.y - b.y);
    return filas.map((f, i) => [`${i ? 'Centros' : 'Dónde pinchar el compás (centro de cada pieza)'}: a ${cm(f.y)} del borde de arriba`, f.xs.sort((a, b) => a - b).map(x => cm(x).replace(' cm', '')).join(' · ') + ' cm del borde izquierdo']);
  }
  const nDe = t => Math.max(1, Math.min(RAPIDO[RAPIDO.length - 1], Math.round(+t.v || 1)));
  // 5.7 · Zoom dinámico del tamaño de la pieza en «En papel»: escala logarítmica entre la pieza más pequeña razonable
  // (una décima de la más grande, y nunca menos de 3 mm) y la más grande que cabe entera en el papel
  const ZOOM = 1000;
  const zoomLim = M => { const hi = Math.max(0.6, M.Rmax || 0); return [Math.max(0.3, hi / 10), hi]; };
  const zoomPos = M => { const [lo, hi] = zoomLim(M), r = Math.min(hi, Math.max(lo, M.R)); return Math.round(Math.log(r / lo) / Math.log(hi / lo) * ZOOM); };
  const zoomR = (M, pos) => { const [lo, hi] = zoomLim(M); return lo * Math.pow(hi / lo, Math.min(ZOOM, Math.max(0, pos)) / ZOOM); };
  function mosaicoPapel(pat, M, Rm) {
    if (M.obra) {
      // 3.22 · La obra: el patrón sin girar, con el punto elegido en el centro de la hoja, cortado por su rectángulo; y las líneas del marco
      const G = M.obra, [x0, x1, y0, y1] = M.corte, aCm = q => GEO.P(G.cx + (q.x - G.c0.x) * Rm, G.cy - (q.y - G.c0.y) * Rm), alc = Math.hypot(G.hw, G.hh) / Rm + Math.hypot(G.c0.x, G.c0.y) + 2;
      const D = CARAS.desplazamientos(pat, alc), tinta = [], bordes = [], base = CARAS.motivo(pat), bv = CARAS.bordes(pat).flatMap(CARAS.segsDe);
      for (const d of D) {
        for (const [a, b] of base) tinta.push(...recortarEn(aCm(GEO.add(a, d)), aCm(GEO.add(b, d)), M.corte));
        for (const [a, b] of bv) bordes.push(...recortarEn(aCm(GEO.add(a, d)), aCm(GEO.add(b, d)), M.corte));
      }
      const dentroP = c => c.x > x0 + 1e-6 && c.x < x1 - 1e-6 && c.y > y0 + 1e-6 && c.y < y1 - 1e-6 && (!M.corte.forma || OBRAF.dentro(c, M.corte.forma));
      const vs = D.flatMap(d => CARAS.bordes(pat).flatMap(b => b.v.map(q => GEO.add(q, d))));
      return { tinta, bordes, marco: obraMarco(pat, G).lineas, ...guiasDe(pat, vs, alc, q => q, aCm, dentroP) };
    }
    if (M.t.modo === 'mos') {
      // Solo las n × n piezas, centradas en el papel
      const Bq = bloqueNxN(pat, nDe(M.t)), [a0, a1, b0, b1] = Bq.caja, mx = (a0 + a1) / 2, my = (b0 + b1) / 2;
      const aCm = q => GEO.P(M.w / 2 + (q.x - mx) * Rm, M.h / 2 - (q.y - my) * Rm), cm2 = ([a, b]) => [aCm(a), aCm(b)];
      const g = giroDe(pat), wx = (a1 - a0) / 2 * Rm + 1e-6, wy = (b1 - b0) / 2 * Rm + 1e-6, okB = c => Math.abs(c.x - M.w / 2) <= wx && Math.abs(c.y - M.h / 2) <= wy;
      return { tinta: Bq.tinta.map(cm2), bordes: Bq.bordes.map(cm2), ...guiasDe(pat, Bq.bordes.flatMap(r => r), Math.hypot(a1 - a0, b1 - b0) + Math.hypot(mx, my) + 2, q => girar(q, g), aCm, okB) };
    }
    const x0 = M.m, x1 = M.w - M.m, y0 = M.m, y1 = M.h - M.m, cx = M.w / 2, cy = M.h / 2;
    const g = giroDe(pat), aCm = q => { q = girar(q, g); return GEO.P(cx + q.x * Rm, cy - q.y * Rm); }, D = CARAS.desplazamientos(pat, Math.hypot(M.w, M.h) / 2 / Rm + 2);
    const tinta = [], bordes = [], base = CARAS.motivo(pat), bv = CARAS.bordes(pat).flatMap(CARAS.segsDe);
    for (const d of D) {
      for (const [a, b] of base) { const r = recortar(aCm(GEO.add(a, d)), aCm(GEO.add(b, d)), x0, x1, y0, y1); if (r) tinta.push(r); }
      for (const [a, b] of bv) { const r = recortar(aCm(GEO.add(a, d)), aCm(GEO.add(b, d)), x0, x1, y0, y1); if (r) bordes.push(r); }
    }
    const dentroP = c => c.x > x0 + 1e-6 && c.x < x1 - 1e-6 && c.y > y0 + 1e-6 && c.y < y1 - 1e-6;
    const vs = D.flatMap(d => CARAS.bordes(pat).flatMap(b => b.v.map(q => GEO.add(q, d))));
    return { tinta, bordes, ...guiasDe(pat, vs, Math.hypot(M.w, M.h) / 2 / Rm + 2, q => q, aCm, dentroP) };
  }
  // Marcas para calcar (1.15): una cruz pequeña en cada esquina de pieza y un círculo con cruz en el centro de cada roseta.
  // vs: esquinas de pieza; mapa: lo que se hace a un centro de roseta antes de pasarlo a cm; aCm: a cm del papel; ok: si un punto (en cm) va
  function guiasDe(pat, vs, alcance, mapa, aCm, ok) {
    const vistas = new Map(); vs.forEach(q => vistas.set(q.x.toFixed(4) + ',' + q.y.toFixed(4), q));
    const esquinas = [...vistas.values()].map(aCm).filter(ok), rosetas = [];
    const R = RECORTE.red(pat), n = Math.ceil(alcance / Math.min(GEO.len(R.a), GEO.len(R.b))) + 2;
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const c = aCm(mapa(GEO.add(R.c0, GEO.add(GEO.mul(R.a, i), GEO.mul(R.b, j))))); if (ok(c)) rosetas.push(c); }
    return { esquinas, rosetas };
  }
  // Dibuja las marcas para calcar (en cm del papel) con las funciones de línea y círculo que se le den
  function pintarGuias(T, linea, circulo) {
    for (const p of T.esquinas || []) { linea(p.x - 0.25, p.y, p.x + 0.25, p.y); linea(p.x, p.y - 0.25, p.x, p.y + 0.25); }
    for (const p of T.rosetas || []) { circulo(p.x, p.y, 0.22); linea(p.x - 0.4, p.y, p.x + 0.4, p.y); linea(p.x, p.y - 0.4, p.x, p.y + 0.4); }
  }
  // Distancia (en radios) del punto p a la esquina más cercana de su lado de la pieza; null si p no está en el borde
  function enBorde(pat, p) {
    if (suelto(pat)) return null;
    const v = pat.borde.v;
    for (let i = 0; i < v.length; i++) {
      const a = v[i], b = v[(i + 1) % v.length], ab = GEO.sub(b, a), L = GEO.len(ab), u = GEO.dot(GEO.sub(p, a), ab) / L / L;
      if (u < -1e-6 || u > 1 + 1e-6 || GEO.dist(p, GEO.add(a, GEO.mul(ab, u))) > 1e-5) continue;
      return Math.min(u, 1 - u) * L;
    }
    return null;
  }
  const mismo = (p, q) => GEO.dist(p, q) < 1e-6;
  const esLado = (pat, e) => e.t === 'l' && !suelto(pat) && pat.borde.v.some((a, i) => { const b = pat.borde.v[(i + 1) % pat.borde.v.length]; return (mismo(e.a, a) && mismo(e.b, b)) || (mismo(e.a, b) && mismo(e.b, a)); });
  const radiosDe = p => (p.cons || []).filter(e => e.t === 'c' || e.t === 'k').map(e => e.r);
  const lista = vs => { const s = [...new Set(vs.filter(x => x >= 0.05).sort((a, b) => a - b).map(x => x.toFixed(1).replace('.', ',')))]; return s.length ? s.join(' · ') + '\u00a0cm' : ''; };
  // Medidas en cm de un paso (paso 1 = k 0): [qué, cuánto]. Sale en Trazar y en «En papel».
  function medidasDe(pat, k, M) {
    const p = pat.pasos[k] || {}, o = [], cons = p.cons || [];
    if (k === 0) return [['Radio de la circunferencia', cm(M.R)]];
    // Abertura del compás (circunferencias, arcos y marcas de este paso)
    let antes = null; for (let j = k - 1; j >= 0 && antes === null; j--) { const r = radiosDe(pat.pasos[j]); if (r.length) antes = r[r.length - 1]; }
    [...new Set(radiosDe(p).map(r => r.toFixed(6)))].map(Number).forEach(r => o.push([Math.abs(r - (antes ?? -9)) < 1e-6 ? 'Abertura del compás (la misma)' : 'Abertura del compás', cm(r * M.R)]));
    // Lados de la pieza, si se dibujan en este paso
    const ls = cons.filter(e => esLado(pat, e)), yaLados = pat.pasos.slice(0, k).some(q => (q.cons || []).filter(e => esLado(pat, e)).length >= 2);
    if (ls.length >= 2 && !yaLados) { const L = ladosPieza(pat); L.forEach((l, i) => o.push([nombreLado(pat, i, L.length), cm(l * M.R)])); }
    // Líneas que van de lado a lado: dónde cortan los lados, medido desde la esquina más cercana
    const ds = cons.filter(e => e.t === 'l' && !esLado(pat, e)).flatMap(e => { const a = enBorde(pat, e.a), b = enBorde(pat, e.b); return a === null || b === null ? [] : [a, b]; }).map(d => d * M.R);
    const t = lista(ds); if (t) o.push(['Marcas en los lados, desde la esquina más cercana', t]);
    return o;
  }
  // El papel con la circunferencia de partida en su sitio (paso 1 de Trazar)
  function figuraPartida(M) {
    const s = 130 / Math.max(M.w, M.h), W = M.w * s, H = M.h * s, cx = M.cx * s, cy = M.cy * s, R = M.R * s, mm = M.m * s, f2 = v => +v.toFixed(1);
    return `<div class="papel-vista mt"><svg viewBox="-3 -3 ${f2(W + 6)} ${f2(H + 6)}" width="${f2(W + 6)}" height="${f2(H + 6)}" role="img" aria-label="Dónde va la circunferencia en tu papel: en el centro, con radio ${cm(M.R)}${M.cabe ? '' : '; la pieza no cabe entera'}">
      <rect width="${f2(W)}" height="${f2(H)}" fill="#fff" stroke="#8a8478"/><rect x="${f2(mm)}" y="${f2(mm)}" width="${f2(Math.max(0, W - 2 * mm))}" height="${f2(Math.max(0, H - 2 * mm))}" fill="none" stroke="#b9b2a5" stroke-dasharray="3 2"/>
      <circle cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(R)}" fill="none" stroke="#1f1d1a" stroke-width="1.2"/><path d="M${f2(cx - 4)} ${f2(cy)}h8M${f2(cx)} ${f2(cy - 4)}v8" stroke="#a8742a" stroke-width="1.2"/>
      <line x1="0" y1="${f2(cy)}" x2="${f2(cx - 5)}" y2="${f2(cy)}" stroke="#a8742a" stroke-dasharray="2 2"/><line x1="${f2(cx)}" y1="0" x2="${f2(cx)}" y2="${f2(cy - 5)}" stroke="#a8742a" stroke-dasharray="2 2"/></svg></div>`;
  }
  // Medidas rotuladas sobre el dibujo de Trazar (1.15): el radio de cada circunferencia o arco del paso, con su abertura en cm,
  // y los lados de la pieza la primera vez que se trazan. Coordenadas del dibujo (radios); el texto, en cm de tu papel.
  function rotulosMedidas(pat, k, M) {
    const p = pat.pasos[k] || {}, cons = p.cons || [], fs = 0.055 * vistaDe(pat), o = [], vistos = new Set();
    const txt = (q, t, ang) => `<text class="med" x="${f(q.x)}" y="${f(-q.y)}" style="font-size:${f(fs)}px;stroke-width:${f(fs * 0.28)}px" text-anchor="middle" dominant-baseline="middle"${ang ? ` transform="rotate(${f(ang)} ${f(q.x)} ${f(-q.y)})"` : ''}>${t}</text>`;
    let n = 0;
    cons.filter(e => e.t === 'c' || e.t === 'k').forEach(e => {
      const key = e.c.x.toFixed(4) + ',' + e.c.y.toFixed(4) + ',' + e.r.toFixed(4); if (vistos.has(key) || e.r < 0.03) return; vistos.add(key);
      // Ángulo de la raya del radio: en un arco, su mitad; en una circunferencia, a 45° (y luego girando para no taparse)
      const a = e.t === 'k' ? (e.a1 + e.a2) / 2 : 45 + 35 * n++, q = GEO.add(e.c, GEO.pol(e.r, a)), m = GEO.mul(GEO.add(e.c, q), 0.5);
      const off = GEO.pol(fs * 0.9, a + 90), ang = ((-a % 180) + 180) % 180, rot = ang > 90 ? ang - 180 : ang;
      const rk = e.r.toFixed(4), dicho = vistos.has('r' + rk); vistos.add('r' + rk);
      o.push(el(GEO.seg(e.c, q), 'med-l') + (dicho ? '' : txt(GEO.add(m, off), cm(e.r * M.R), rot)));
    });
    const ls = cons.filter(e => esLado(pat, e)), yaLados = pat.pasos.slice(0, k).some(q => (q.cons || []).filter(e => esLado(pat, e)).length >= 2);
    if (ls.length >= 2 && !yaLados) {
      const v = pat.borde.v, hechos = new Set();
      v.forEach((a, i) => {
        const b = v[(i + 1) % v.length], L = GEO.dist(a, b).toFixed(4); if (hechos.has(L)) return; hechos.add(L);
        const m = GEO.mul(GEO.add(a, b), 0.5), fuera = GEO.mul(m, 1 + 1.6 * fs / Math.max(GEO.len(m), 1e-6)), ang = Math.atan2(b.y - a.y, b.x - a.x) / GEO.R, r = ((-ang % 180) + 180) % 180;
        o.push(txt(fuera, cm(GEO.dist(a, b) * M.R), r > 90 ? r - 180 : r));
      });
    }
    return o.length ? `<g class="medidas-dib" aria-hidden="true">${o.join('')}</g>` : '';
  }
  // Tarjeta «Medidas en tu papel» de cada paso de Trazar
  function tarjetaMedidas(pat, k) {
    if (k < 0) return '';
    const M = medidas(pat); if (!M.ok) return '';
    const L = medidasDe(pat, k, M); if (!L.length) return '';
    if (k === 0) L.push(['Centro: desde el borde izquierdo', cm(M.cx)], ['Centro: desde el borde de arriba', cm(M.cy)]);
    return `<h3 style="margin-top:0">Medidas en tu papel</h3><p class="muted" style="margin:0">${nombrePapel(M)}, pieza de radio ${cm(M.R)}.</p>
      ${M.cabe ? '' : `<p class="aviso">⚠️ La pieza entera no cabe en este papel: como mucho, radio ${cm(M.Rmax)}.</p>`}
      <ul class="medidas">${L.map(([a, b]) => `<li><span>${a}</span><b${/·/.test(b) ? ' class="largo"' : ''}>${b}</b></li>`).join('')}</ul>${k === 0 ? figuraPartida(M) : ''}
      <p style="margin:8px 0 0"><a href="#e/${pat.id}/proyecto">Cambiar el papel o el tamaño de la pieza ›</a></p>`;
  }
  // Aberturas del compás de cada paso de un rosetón suelto (las circunferencias y arcos, salvo la de partida)
  function compases(pat) {
    const o = [];
    pat.pasos.forEach((p, k) => { if (k === 0) return; const rs = [...new Set((p.cons || []).concat(p.tinta || []).filter(e => e.t === 'c' || e.t === 'k').map(e => e.r.toFixed(6)))]; rs.forEach(r => o.push([k + 1, +r])); });
    return o;
  }
  // ---------- 1 · Tu papel y 4 · Calcar (3.10) ----------
  // Las dos salen de la misma pantalla de papel: «Empezar» enseña la hoja y el tamaño de la pieza (se decide antes de trazar);
  // «Calcar», las medidas, las plantillas y cómo pasar el dibujo al papel de acuarela.
  const TXT_HOJA = `<section class="tarj" data-m="proyecto"><h2 style="margin-top:0">Tu hoja de acuarela</h2>
            <p style="margin-top:0">Empieza por la hoja en la que vas a pintar. Con ella, la app calcula el tamaño de la pieza para que el mosaico quepa, y con esas medidas trazas, teselas y calcas.</p>
            <ul class="consejos-l">
              <li>Papel de acuarela de 300 g; el de grano fino (satinado) deja las líneas más limpias.</li>
              <li>Deja al menos 2 cm de margen: la cinta de carrocero que sujeta la hoja tapa 1,5 o 2 cm de cada borde.</li>
              <li>En hojas de A3 o mayores, o con aguadas grandes, el papel suelto se ondula: usa un bloc encolado por los cuatro lados o tensa la hoja. Para tensarla, mójala entera con una esponja o bajo el grifo, déjala escurrir un minuto, pégala a un tablero con cinta engomada (la de papel que se moja, no la de carrocero) por los cuatro lados y deja que seque en horizontal: al secar queda tirante y plana. Córtala del tablero cuando la obra esté terminada y seca.</li>
              <li>Para aprender, una pieza grande (${COL.sinRadio ? '6 cm de lado o más; «La más grande» da la mayor que cabe en tu hoja' : '5 cm de radio o más'}): los errores del compás se notan menos.</li>
            </ul>
            <div class="ops mt"><button class="prim" id="pp-sig">Siguiente: trazar ›</button></div>
          </section>`;
  const txtCalcar = pat => `<section class="tarj" data-m="calcar"><p id="cc-res" style="margin:0"></p><p style="margin:6px 0 0"><a href="#e/${pat.id}/proyecto">Cambiar el papel o el tamaño de la pieza ›</a></p></section>`;
  // 5.7 · Calcar: cómo vas a calcar (cada método con su plantilla y su botón), el orden para calcar con casillas y, abajo de
  // todas las pestañas, «‹ Teselar · Siguiente: pintar ›» (antes, solo en la pestaña «Al papel»)
  // 6.4 · [clave, icono, nombre, texto, acción del botón, texto del botón, plantilla que le va]. Elegir el método pone su plantilla.
  // «Papel oscuro» (nuevo): papel negro con rotulador dorado, plateado o blanco, donde ni la pantalla ni la ventana se ven a través.
  const METODOS = [
    ['pantalla', '💡', ['En la pantalla', 'On the screen'], ['Pon la hoja (papel normal o vegetal) sobre la pantalla y calca lo que se ve; mejor en un iPad, donde cabe más. La app parte el dibujo, te dice dónde casar la hoja, apaga la luz para ver lo calcado y te lleva paso a paso.', 'Lay the sheet (plain or tracing paper) on the screen and trace what you see; an iPad works best, as more fits. The app splits the drawing, tells you where to line up the sheet, turns the light off so you can see your tracing and takes you step by step.'], 'luz', ['💡 Calcar en la pantalla', '💡 Trace on the screen'], 'calcar'],
    ['ventana', '🔆', ['A contraluz', 'Against the light'], ['Imprime la plantilla «Para contraluz» (líneas negras y gruesas), pégala con cinta en una ventana con luz de día, pon encima tu hoja de acuarela y calca. Con papel de 300 g se ve poco: hazlo con mucha luz, a mediodía.', 'Print the “Against the light” template (thick black lines), tape it to a window in daylight, put your watercolour sheet on top and trace. Little shows through 300 g paper: do it in strong light, at midday.'], 'contraluz', ['📄 Plantilla para contraluz (PDF)', '📄 Against-the-light template (PDF)'], 'contraluz'],
    ['grafito', '✏️', ['Grafito por detrás', 'Graphite on the back'], ['Imprime la plantilla «Para calcar». Ennegrece el revés con un lápiz blando (2B a 4B), ponla sobre la hoja y repasa las líneas con un lápiz duro (2H).', 'Print the “For tracing” template. Blacken the back with a soft pencil (2B to 4B), lay it on the sheet and go over the lines with a hard pencil (2H).'], 'calcar', ['📄 Plantilla para calcar (PDF)', '📄 Tracing template (PDF)'], 'calcar'],
    ['transferencia', '📄', ['Papel de transferencia', 'Transfer paper'], ['Pon papel de transferencia de grafito entre la plantilla «Para calcar» y la hoja, y repasa con un lápiz duro o un punzón. No uses papel carbón de oficina: su tinta no se borra.', 'Put graphite transfer paper between the “For tracing” template and the sheet, and go over it with a hard pencil or a stylus. Do not use office carbon paper: its ink does not rub out.'], 'calcar', ['📄 Plantilla para calcar (PDF)', '📄 Tracing template (PDF)'], 'calcar'],
    ['oscuro', '★', ['Papel oscuro', 'Dark paper'], ['Para papel negro o muy oscuro (con rotulador dorado, plateado o blanco), donde ni la pantalla ni la ventana se ven a través. Frota el revés de la plantilla «Para calcar» con tiza o pastel blanco (o pon papel de transferencia blanco debajo), ponla encima y repasa con un lápiz duro. El polvo blanco que sobre se quita con un pincel seco. Con Cricut, el SVG para rotulador con un rotulador metalizado.', 'For black or very dark paper (with a gold, silver or white pen), where neither the screen nor a window shows through. Rub the back of the “For tracing” template with white chalk or pastel (or put white transfer paper underneath), lay it on top and go over it with a hard pencil. Brush off the leftover white dust with a dry brush. With a Cricut, the SVG for a pen with a metallic pen.'], 'calcar', ['📄 Plantilla para calcar (PDF)', '📄 Tracing template (PDF)'], 'calcar'],
    ['cricut', '✒️', ['Con Cricut', 'With a Cricut'], ['La máquina dibuja el mosaico con rotulador o con foil en tu postal, tarjeta o marcapáginas; luego lo pintas a mano. En la etapa «Cricut» ves cómo queda en la base y descargas el SVG con los pasos de Design Space.', 'The machine draws the pattern with a pen or foil on your postcard, card or bookmark; then you paint it by hand. In the “Cricut” stage you see it on the mat and download the SVG with the Design Space steps.'], 'cricut', ['Ir a la pestaña «Cricut» ›', 'Go to the “Cricut” tab ›'], '']];
  // 6.4 · El orden para calcar, según el método: casillas, el mapa de las zonas de tu hoja (con plantilla impresa) o las partes de la mesa de luz
  const ORD = {
    o1: ['Sujeta la hoja con cinta de carrocero (y la plantilla encima).', 'Fix the sheet with masking tape (and the template on top).'],
    o2: ['Primero, las cruces de registro y las esquinas del margen: con ellas vuelves a casar la plantilla si se mueve.', 'First the registration crosses and the margin corners: with them you can line the template up again if it moves.'],
    o3: ['Las rectas largas, con regla, para que no se tuerzan.', 'The long straight lines, with a ruler, so they stay straight.'],
    o4: SENC ? ['Repasa los cruces y compruébalo en «Más» › «Comprobar».', 'Go over the crossings and check it in “More” › “Check”.'] : ['Repasa los cruces y compruébalo en «Comprobar».', 'Check the crossings and check it in “Check”.'],
    n1: ['Frota el revés de la plantilla con tiza o pastel blanco (o pon papel de transferencia blanco debajo).', 'Rub the back of the template with white chalk or pastel (or put white transfer paper underneath).'],
    p1: ['La primera vez, ajusta la escala en «Escala y consejos» (con una regla o una tarjeta).', 'The first time, set the scale in “Scale and tips” (with a ruler or a card).'],
    p2: ['Sujeta la hoja sobre la pantalla con cinta de carrocero y bloquea los toques antes de calcar.', 'Fix the sheet on the screen with masking tape and lock touches before tracing.'],
    p3: ['Calca todo el dibujo en la pantalla.', 'Trace the whole drawing on the screen.'],
    c1: ['En la pestaña «Cricut», elige la hoja y descarga el SVG; súbelo a Design Space y comprueba que mide lo que dice la app.', 'In the “Cricut” tab, pick the sheet and download the SVG; upload it to Design Space and check it measures what the app says.'],
    c2: ['En Design Space, cambia la capa del dibujo a Rotulador (o Foil): si no, la máquina corta. Luego Adjuntar.', 'In Design Space, set the drawing layer to Pen (or Foil): otherwise the machine cuts. Then Attach.'],
    c3: ['Haz antes una prueba en papel normal.', 'Do a test on plain paper first.']};
  const ZONAS = [['z0', ['Centro', 'Centre'], ['La zona del centro: la pieza del centro y sus vecinas', 'The centre: the middle piece and its neighbours']], ['z1', ['Arriba, izquierda', 'Top left'], ['El cuarto de arriba a la izquierda', 'The top left quarter']], ['z2', ['Arriba, derecha', 'Top right'], ['El cuarto de arriba a la derecha', 'The top right quarter']], ['z3', ['Abajo, izquierda', 'Bottom left'], ['El cuarto de abajo a la izquierda', 'The bottom left quarter']], ['z4', ['Abajo, derecha', 'Bottom right'], ['El cuarto de abajo a la derecha', 'The bottom right quarter']]];
  const ordenDe = m => m === 'pantalla' ? ['p1', 'p2', 'mesa', 'o3', 'o4'] : m === 'cricut' ? ['c1', 'c2', 'c3', 'o4'] : m === 'oscuro' ? ['o1', 'n1', 'o2', 'zonas', 'o3', 'o4'] : ['o1', 'o2', 'zonas', 'o3', 'o4'];
  const txtMetodo = pat => `<section class="tarj" data-m="calcar" id="cm-metodo"><h2 style="margin-top:0">${tx('¿Cómo vas a calcar?', 'How will you trace it?')}</h2>
            <div class="ops" role="group" aria-label="${tx('Cómo vas a calcar', 'How you will trace it')}" id="cm-m">${METODOS.map(([k, ic, n]) => `<button data-v="${k}" aria-pressed="false">${ic} ${tx(...n)}</button>`).join('')}</div>
            <p id="cm-txt" style="margin:10px 0 0"></p>
            <div class="ops mt" id="cm-ops"><button class="prim" id="cm-ir"></button><button id="cm-pl">${tx('Ver y ajustar la plantilla ›', 'See and adjust the template ›')}</button></div>
            <p class="muted" id="cm-msg" role="status" style="margin:6px 0 0"></p>
          </section>
          <section class="tarj" data-m="calcar" id="ord-tarj"><h2 style="margin-top:0">${tx('Orden para calcar', 'Order for tracing')}</h2>
            <p class="muted" style="margin:0" id="ord-n" aria-live="polite"></p>
            <div id="ord-c"></div>
            <p class="muted" style="margin:8px 0 0">${tx('Al calcar, aprieta poco (el surco recoge pigmento y queda una raya oscura) y deja poco grafito: bajo la acuarela ya no se borra. Aclara lo que sobre con goma moldeable antes de pintar.', 'When tracing, press lightly (the groove catches pigment and leaves a dark line) and leave little graphite: under watercolour it no longer rubs out. Lighten what is left over with a kneaded eraser before painting.')}</p>
            <div class="aviso mt" id="ord-fin" hidden><p style="margin:0">${tx('Has terminado de calcar.', 'You have finished tracing.')}</p><div class="ops mt"><button class="prim" id="ord-ok">✓ ${tx('Hecho · Comprobar ›', 'Done · Check ›')}</button></div></div>
            <div class="ops mt"><button id="ord-borrar">${tx('Empezar de nuevo', 'Start again')}</button></div>
          </section>`;
  // 6.1 · Qué hacer con las líneas antes de pintar: [clave, nombre, nombre en inglés, cómo, cómo en inglés, cómo queda, cómo queda en inglés]
  const LINEAS_ACU = [
    ['borrar', 'Borrarlas casi del todo', 'Rub them out almost completely', 'Calca con mina HB o 2H y, antes de pintar, pasa la goma moldeable a toquecitos hasta que apenas se vean. Lo que quede, la acuarela lo fija.', 'Trace with an HB or 2H lead and, before painting, dab with a kneaded eraser until they are barely visible. Whatever remains is fixed by the watercolour.', 'queda limpio, como un azulejo', 'it looks clean, like a tile'],
    ['soluble', 'Lápiz de mina dura o soluble', 'Hard or water-soluble pencil', 'Calca con una mina dura (2H o 3H), que deja poco grafito, o con un lápiz de acuarela gris claro, que se disuelve al pintar y se pierde dentro del color.', 'Trace with a hard lead (2H or 3H), which leaves little graphite, or with a light grey watercolour pencil, which dissolves when you paint and melts into the colour.', 'las líneas casi desaparecen bajo el color', 'the lines almost vanish under the colour'],
    ['tinta', 'Pasarlas a tinta impermeable', 'Ink them in waterproof ink', 'Repasa lo calcado con un rotulador calibrado resistente al agua (0,1 a 0,3 mm), borra el lápiz y espera al menos una hora antes de pintar.', 'Go over the tracing with a waterproof fineliner (0.1 to 0.3 mm), erase the pencil and wait at least an hour before painting.', 'las líneas quedan a la vista, como un dibujo', 'the lines stay visible, like a drawing']];
  // 6.4 · Ya elegido, en una línea con «Cambiar»
  const txtLineas = () => `<section class="tarj" data-m="calcar" id="lin-acu"><h2 style="margin-top:0">${tx('Las líneas bajo la acuarela', 'The lines under the watercolour')}</h2>
            <p id="lin-acu-res" style="margin:0" hidden><span id="lin-acu-r"></span> <button id="lin-acu-c">${tx('Cambiar', 'Change')}</button></p>
            <div id="lin-acu-e"><p style="margin-top:0">${tx('Decídelo antes de calcar: el grafito se ve bajo los colores claros (sobre todo los amarillos) y, una vez pintado encima, ya no se borra.', 'Decide before tracing: graphite shows through light colours (yellows above all) and, once painted over, it can no longer be rubbed out.')}</p>
            <div class="ops" role="group" aria-label="${tx('Qué hacer con las líneas', 'What to do with the lines')}" id="lin-acu-m">${LINEAS_ACU.map(([k, a, b]) => `<button data-v="${k}" aria-pressed="false">${tx(a, b)}</button>`).join('')}</div>
            <p id="lin-acu-t" style="margin:10px 0 0"></p></div>
          </section>`;
  const TXT_NAV = () => `<div class="ops mt cc-nav" data-m="calcar"><button id="cc-ant"></button><button class="prim" id="cc-sig">${tx('Siguiente: pintar ›', 'Next: paint ›')}</button></div>`;
  // 6.4 · Medidas de control: para comprobar con la regla antes de pintar (de la caja de lo que se dibuja, en cm del papel)
  const txtControl = () => `<section class="tarj" data-m="calcar" id="ctl-tarj"><h2 style="margin-top:0">${tx('Medidas de control', 'Control measurements')}</h2>
            <p class="muted" style="margin:0">${tx('Mídelas con la regla en tu hoja calcada. Si alguna se separa más de 2 mm, repasa esa zona antes de pintar.', 'Measure them with a ruler on your traced sheet. If any is more than 2 mm off, go over that area again before painting.')}</p>
            <ul class="ord-l" id="ctl-l"></ul><p class="muted" id="ctl-n" style="margin:0"></p></section>`;
  function etapaPapel(pat, modo, H) {
    const e = $('etapa'), panel = e.querySelector('.panel');
    // Las tarjetas del papel: cada una a su etapa. 6.4: «Medidas para dibujarla» solo en Empezar (son de Trazar); en Calcar, las de control
    [['pp', 'proyecto'], ['pt', 'proyecto'], ['mp-a', 'calcar'], ['pq', 'calcar'], ['lista', 'proyecto']] /* 3.17: las medidas (y dónde va la pieza en la hoja) también en «Empezar», antes de trazar; el marcapáginas, solo en Calcar */.forEach(([id, m]) => { const x = $(id); if (x) x.closest('section').dataset.m = m; });
    panel.insertAdjacentHTML('afterbegin', txtCalcar(pat)); panel.insertAdjacentHTML('beforeend', TXT_HOJA + txtMetodo(pat) + txtLineas() + txtControl() + txtCricut(pat)); panel.insertAdjacentHTML('beforeend', TXT_NAV());
    panel.querySelectorAll('[data-m]').forEach(x => { x.hidden = x.dataset.m !== modo; });
    $('pp-sig').onclick = () => location.replace('#e/' + pat.id + '/trazar');
    const ant = suelto(pat) ? 'trazar' : 'teselar';
    $('cc-ant').textContent = '‹ ' + (ant === 'trazar' ? 'Trazar' : 'Teselar');
    $('cc-ant').onclick = () => location.replace('#e/' + pat.id + '/' + ant);
    $('cc-sig').onclick = () => { location.replace('#e/' + pat.id + '/colorear'); };
    // 6.4 · «Calcar en la pantalla», solo en la tarjeta del método (antes también arriba de la plantilla)
    { const luz = document.querySelector('.cc-luz'); if (luz) $('cm-txt').after(luz); }
    if (modo !== 'calcar') return;
    enlazarCricut(pat);   // 6.5 · la pestaña «Cricut»
    const pestana = k => { const b = document.querySelector(`[data-pp="${k}"]`); if (b) { b.click(); b.scrollIntoView && b.scrollIntoView({ block: 'nearest' }); } };
    // El método: su texto y su botón (que hace lo mismo que los de la plantilla, a través de H) y su plantilla
    const ML = METODOS;   // 6.5: también en las estrellas sueltas (su pestaña «Cricut»)
    const metodo = () => ML.find(x => x[0] === EST.metodoCalcar) || (papelDe(pat) === 'negro' && ML.find(x => x[0] === 'oscuro')) || ML[0];   // 7.0: con papel negro en Empezar, «Papel oscuro»
    const verM = () => {
      const m = metodo(), luz = document.querySelector('.cc-luz');
      $('cm-m').querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === m[0])));
      $('cm-txt').textContent = tx(...m[3]); $('cm-ir').textContent = tx(...m[5]); $('cm-ir').dataset.a = m[4];
      if (luz) luz.hidden = m[0] !== 'pantalla';
      $('cm-ir').hidden = !!luz && m[0] === 'pantalla'; $('cm-pl').hidden = m[0] === 'cricut';
    };
    $('cm-m').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; EST.metodoCalcar = b.dataset.v; guardar(); verM(); verO(); const m = metodo(); if (m[6] && H && H.elegir) H.elegir(m[6]); };
    $('cm-ir').onclick = async () => { const a = $('cm-ir').dataset.a; $('cm-msg').textContent = ''; if (a === 'cricut') { const pt = PATS.find(x => location.hash.startsWith('#e/' + x.id + '/')); if (pt) { history.replaceState(null, '', '#e/' + pt.id + '/cricut'); verEstrella(pt, 'cricut'); scrollTo(0, 0); } return; }   /* 7.0: la Cricut es su etapa */ if (H && H[a]) { const r = await H[a](); if (typeof r === 'string') $('cm-msg').textContent = r; } };
    $('cm-pl').onclick = () => pestana('plantilla');
    verM();
    // 6.1 · Las líneas bajo la acuarela: la elección se recuerda (también sale en Pintar). 6.4: ya elegida, en una línea
    let cambiarL = false;
    const verL = () => { const l = LINEAS_ACU.find(x => x[0] === EST.lineasAcu); $('lin-acu-m').querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', String(!!l && b.dataset.v === l[0]))); $('lin-acu-t').textContent = l ? `${tx(l[3], l[4])} ${tx('Así', 'This way')} ${tx(l[5], l[6])}.` : tx('Elige una de las tres: la app te la recordará al pintar.', 'Choose one of the three: the app will remind you when painting.');
      const una = !!l && !cambiarL; $('lin-acu-res').hidden = !una; $('lin-acu-e').hidden = una; if (l) $('lin-acu-r').textContent = `${tx(l[1], l[2])}: ${tx(l[5], l[6])}.`; };
    $('lin-acu-m').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; EST.lineasAcu = b.dataset.v; cambiarL = false; guardar(); verL(); $('lin-acu-c').focus(); };
    $('lin-acu-c').onclick = () => { cambiarL = true; verL(); const b = $('lin-acu-m').querySelector('[aria-pressed="true"]'); if (b) b.focus(); };
    verL();
    // El orden para calcar (por dibujo), según el método
    const st = PP(pat.id);
    const verO = () => {
      const m = metodo()[0], h = new Set(st.ordCalcar || []), M0 = medidas(pat);
      let html = '<ul class="ord-l" id="ord-l">', total = 0, hechos = 0;
      const casilla = k => { total++; if (h.has(k)) hechos++; return `<li><label class="fila"><input type="checkbox" data-o="${k}"${h.has(k) ? ' checked' : ''}> ${tx(...ORD[k])}</label></li>`; };
      for (const x of ordenDe(m)) {
        if (x === 'zonas') {
          const r = M0.ok ? `${+(M0.w).toFixed(2)} / ${+(M0.h).toFixed(2)}` : '21 / 29.7';
          html += `</ul><p style="margin:8px 0 4px">${tx('Tu hoja, por zonas: toca cada una al terminarla (primero el centro y luego los cuartos, de dentro hacia fuera).', 'Your sheet, by areas: tap each one when it is done (the centre first, then the quarters, from the inside out).')}</p>
            <div class="ord-mapa" id="ord-mapa" style="aspect-ratio:${r}" role="group" aria-label="${tx('Zonas de tu hoja', 'Areas of your sheet')}">${ZONAS.map(([k, n, l]) => `<button type="button" class="oz oz-${k}" data-o="${k}" aria-pressed="${h.has(k)}" aria-label="${esc(tx(...l))}${h.has(k) ? tx(', hecha', ', done') : ''}">${h.has(k) ? '✓ ' : ''}${tx(...n)}</button>`).join('')}</div><ul class="ord-l">`;
          total += ZONAS.length; hechos += ZONAS.filter(z => h.has(z[0])).length;
        } else if (x === 'mesa') {
          const p = H && H.progreso ? H.progreso() : null;
          if (!p || p.total <= 1) html += casilla('p3');
          else { total++; const ok = p.hechas >= p.total; if (ok) hechos++; html += `<li class="ord-mesa"><span>${ok ? '✓ ' : ''}${tx(`Partes calcadas en la pantalla: ${p.hechas} de ${p.total}`, `Parts traced on the screen: ${p.hechas} of ${p.total}`)}</span> <button type="button" id="ord-mesa">💡 ${ok ? tx('Abrir la pantalla', 'Open the screen') : tx('Seguir calcando', 'Carry on tracing')}</button></li>`; }
        } else html += casilla(x);
      }
      $('ord-c').innerHTML = html + '</ul>';
      $('ord-n').textContent = tx(`${hechos} de ${total} hechos.`, `${hechos} of ${total} done.`);
      const ph = $('pie-hecho'); $('ord-fin').hidden = !(total && hechos === total) || !!(ph ? ph.checked : st.enPapel);
    };
    const cambiar = (k, si) => { const h = new Set(st.ordCalcar || []); if (si) h.add(k); else h.delete(k); st.ordCalcar = [...h]; guardar(); verO(); };
    $('ord-c').onchange = e => { const c = e.target.closest('input[data-o]'); if (c) cambiar(c.dataset.o, c.checked); };
    $('ord-c').onclick = e => { const b = e.target.closest('button[data-o]'); if (b) { const k = b.dataset.o; cambiar(k, b.getAttribute('aria-pressed') !== 'true'); const n = $('ord-c').querySelector(`button[data-o="${k}"]`); if (n) n.focus(); return; } if (e.target.closest('#ord-mesa') && H && H.luz) H.luz(); };
    $('ord-borrar').onclick = () => { st.ordCalcar = []; guardar(); verO(); };
    // Un solo avance: al terminar el orden, «Hecho» del pie y a «Comprobar»
    $('ord-ok').onclick = () => { const ph = $('pie-hecho'); if (ph && !ph.checked) { ph.checked = true; ph.dispatchEvent(new Event('change', { bubbles: true })); } else { st.enPapel = true; guardar(); } $('ord-fin').hidden = true; pestana('comprobar'); };
    if (H) { H.refrescar = verO; H.comprobar = () => { verO(); pestana('comprobar'); }; }
    verO();
    // Medidas de control (de las líneas finales de la plantilla, en cm del papel)
    const verC = () => {
      const M = medidas(pat), L = $('ctl-l'); if (!L) return;
      const c = M.ok && H && H.caja ? H.caja() : null;
      if (!c) { L.innerHTML = `<li>${tx('El margen es demasiado grande para este papel.', 'The margin is too large for this paper.')}</li>`; return; }
      const f = v => String(Math.round(v * 10) / 10).replace('.', tx(',', '.')) + ' cm', w = c.x1 - c.x0, hh = c.y1 - c.y0, hc = new Set(st.ctlCalcar || []);
      const F = [['c1', tx('Ancho del dibujo', 'Width of the drawing'), f(w)], ['c2', tx('Alto del dibujo', 'Height of the drawing'), f(hh)], ['c3', tx('Diagonal, de esquina a esquina del dibujo', 'Diagonal, corner to corner of the drawing'), f(Math.hypot(w, hh))],
        ['c4', tx('Del borde izquierdo de la hoja al dibujo', 'From the left edge of the sheet to the drawing'), f(c.x0)], ['c5', tx('Del borde de arriba al dibujo', 'From the top edge to the drawing'), f(c.y0)], ['c6', tx('Del dibujo al borde derecho', 'From the drawing to the right edge'), f(M.w - c.x1)], ['c7', tx('Del dibujo al borde de abajo', 'From the drawing to the bottom edge'), f(M.h - c.y1)]];
      L.innerHTML = F.map(([k, a, b]) => `<li><label class="fila"><input type="checkbox" data-c="${k}"${hc.has(k) ? ' checked' : ''}> <span>${a}: <b>${b}</b></span></label></li>`).join('');
      $('ctl-n').textContent = tx(`${F.filter(x => hc.has(x[0])).length} de ${F.length} comprobadas.`, `${F.filter(x => hc.has(x[0])).length} of ${F.length} checked.`);
    };
    $('ctl-l').onchange = e => { const c = e.target.closest('[data-c]'); if (!c) return; const h = new Set(st.ctlCalcar || []); if (c.checked) h.add(c.dataset.c); else h.delete(c.dataset.c); st.ctlCalcar = [...h]; guardar(); verC(); const n = $('ctl-l').querySelector(`[data-c="${c.dataset.c}"]`); if (n) n.focus(); };
    if (H) H.control = verC;
    verC();
  }
  // 5.7 · Las plantillas principales, en una fila arriba («Para calcar», «Lámina final», «Para contraluz»); las demás, plegadas
  // en «Más plantillas». 6.4: orden nuevo de la tarjeta: plantilla principal, sus opciones (las de la plantilla elegida, el grosor
  // de la línea y el espejo), el PDF, el corrector de la impresora y, al final, «Más plantillas». «Calcar en la pantalla» va a
  // la tarjeta del método.
  const GROSOR = { fina: [0.3, 'Fina · 0,3 mm', 'Fine · 0.3 mm'], media: [0.5, 'Media · 0,5 mm', 'Medium · 0.5 mm'], gruesa: [0.8, 'Gruesa · 0,8 mm', 'Thick · 0.8 mm'] };
  const grosorCalcar = () => (GROSOR[EST.grosorCalcar] || GROSOR.media)[0];
  function plantillasPrincipales(L) {
    const pq = $('pq'), sec = pq.closest('section'), h2 = sec.querySelector('h2'), ops = $('pdf').parentElement, nota = h2.nextElementSibling;
    const extras = []; for (let x = pq.nextElementSibling; x && x !== ops; x = x.nextElementSibling) extras.push(x);
    h2.insertAdjacentHTML('afterend', `<div class="ops cc-luz"><button class="grande" id="pdf-luz">💡 ${tx('Calcar en la pantalla', 'Trace on the screen')}</button></div><div class="ops" role="group" aria-label="${tx('Plantilla', 'Template')}" id="pq-m">${L.map(([k, t]) => `<button data-v="${k}" aria-pressed="false">${t}</button>`).join('')}</div>`);
    let ult = $('pq-m'); extras.forEach(x => { ult.after(x); ult = x; });
    ult.insertAdjacentHTML('afterend', `<div id="cc-opc"><div id="gr-f"><p style="margin:12px 0 4px" id="gr-h">${tx('Grosor de la línea', 'Line thickness')}</p><div class="ops" role="group" aria-labelledby="gr-h" id="gr-l">${Object.entries(GROSOR).map(([k, [, es, en]]) => `<button data-v="${k}" aria-pressed="false">${tx(es, en)}</button>`).join('')}</div></div>
            <label class="fila mt"><input type="checkbox" id="pq-esp"> ${tx('En espejo, para los métodos que le dan la vuelta (transferencia por calor, grafito por delante)', 'Mirrored, for methods that flip it (heat transfer, graphite on the front)')}</label></div>`);
    ult = $('cc-opc'); ult.after(nota); nota.style.marginTop = '12px'; nota.after(ops);
    { let a = ops; const a4 = $('a4-nota'), ms = $('pdf-msg'); if (a4) { a.after(a4); a = a4; } if (ms) { a.after(ms); a = ms; } a.insertAdjacentHTML('afterend', txtImpresora()); }
    $('imp-f').insertAdjacentHTML('afterend', `<details class="pq-mas" id="pq-mas"><summary>${tx('Más plantillas', 'More templates')}</summary></details>`);
    $('pq-mas').appendChild(pq);
    // La vista del papel en grande (para mirar la plantilla de cerca)
    ops.insertAdjacentHTML('beforeend', `<button id="vz-abrir">🔍 ${tx('Ver la plantilla en grande', 'See the template larger')}</button>`);
    $('vz-abrir').onclick = () => verGrande();
    const verG = () => $('gr-l').querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === (GROSOR[EST.grosorCalcar] ? EST.grosorCalcar : 'media'))));
    $('gr-l').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; EST.grosorCalcar = b.dataset.v; guardar(); verG(); };
    verG();
    enlazarImpresora();
  }
  // 6.4 · El corrector de la impresora: lo que mide la raya de 5 cm impresa → el porcentaje con que imprimir
  const txtImpresora = () => `<div class="imp-f" id="imp-f"><p style="margin:12px 0 4px" id="imp-h">${tx('¿Cuánto mide la raya de 5 cm impresa?', 'How long is the printed 5 cm line?')}</p>
            <div class="ops"><button id="imp-m" aria-label="${tx('Menos', 'Less')}">−</button><input type="number" id="imp-v" inputmode="decimal" min="40" max="60" step="0.5" aria-labelledby="imp-h" style="width:6.5em"> <span>mm</span><button id="imp-p" aria-label="${tx('Más', 'More')}">+</button></div>
            <p class="muted" id="imp-t" role="status" style="margin:4px 0 0"></p></div>`;
  function enlazarImpresora() {
    const v = $('imp-v'), dec = x => String(x).replace('.', tx(',', '.'));
    const ver = () => { const mm = +EST.rayaImp || 50; v.value = mm; const p = Math.round(5000 / mm * 10) / 10;
      $('imp-t').textContent = Math.abs(mm - 50) < 0.25 ? tx('Mide 50 mm: tu impresora imprime a tamaño real.', 'It is 50 mm: your printer prints at full size.') : tx(`Mide ${dec(mm)} mm: imprime al ${dec(p)} % (en «Escala» o «Tamaño personalizado» de la ventana de imprimir). Así la plantilla sale a tamaño real.`, `It is ${dec(mm)} mm: print at ${dec(p)} % (“Scale” or “Custom size” in the print window). The template will then be full size.`); };
    const poner = mm => { if (!(mm >= 40 && mm <= 60)) return; EST.rayaImp = Math.round(mm * 2) / 2; guardar(); ver(); };
    v.onchange = () => poner(parseFloat(String(v.value).replace(',', '.')));
    $('imp-m').onclick = () => poner((+EST.rayaImp || 50) - 0.5); $('imp-p').onclick = () => poner((+EST.rayaImp || 50) + 0.5);
    ver();
  }
  // 6.4 · Un documento en espejo (de izquierda a derecha); los textos no se dan la vuelta
  function espejoDoc(doc, w) {
    const X = x => w - x, P = p => ({ x: w - p.x, y: p.y });
    return new Proxy(doc, { get(o, k) {
      if (k === 'linea') return (x1, y1, x2, y2, ...r) => o.linea(X(x1), y1, X(x2), y2, ...r);
      if (k === 'circulo') return (cx, cy, ...r) => o.circulo(X(cx), cy, ...r);
      if (k === 'relleno') return (pts, ...r) => o.relleno((pts || []).map(P), ...r);
      if (k === 'trazo') return (pts, ...r) => o.trazo((pts || []).map(P), ...r);
      if (k === 'conRecorte') return (pts, f) => o.conRecorte((pts || []).map(P), f);
      const v = o[k]; return typeof v === 'function' ? v.bind(o) : v;
    } });
  }
  // 6.4 · Los alicatados en la mesa de luz paso a paso: las rectas por direcciones (para calcarlas con la regla sin girarla)
  function familiasDir(segs) {
    const F = new Map(); let tot = 0;
    for (const [a, b] of segs) { const L = Math.hypot(b.x - a.x, b.y - a.y); if (L < 1e-6) continue; tot += L; let g = Math.atan2(-(b.y - a.y), b.x - a.x) * 180 / Math.PI; g = ((g % 180) + 180) % 180; const k = Math.round(g / 3) % 60; const f = F.get(k) || { a: 0, L: 0, s: [] }; f.a += g * L; f.L += L; f.s.push([a, b]); F.set(k, f); }
    // Juntar las familias vecinas (3° de diferencia) y quedarse con las que pesan
    const ks = [...F.keys()].sort((x, y) => x - y), G = [];
    for (const k of ks) { const f = F.get(k), u = G[G.length - 1]; if (u && k - u.k <= 1) { u.a += f.a; u.L += f.L; u.s.push(...f.s); u.k = k; } else G.push({ k, a: f.a, L: f.L, s: f.s.slice() }); }
    if (G.length > 1 && G[0].k === 0 && G[G.length - 1].k >= 59) { const u = G.pop(), f = G[0]; f.a += u.a - 180 * u.L; f.L += u.L; f.s.push(...u.s); }
    const pesan = G.filter(f => f.L >= tot * 0.08), resto = G.filter(f => f.L < tot * 0.08);
    const R = pesan.map(f => ({ ang: ((f.a / f.L) % 180 + 180) % 180, s: f.s, L: f.L })).sort((x, y) => y.L - x.L);
    if (resto.length) R.push({ ang: null, s: resto.flatMap(f => f.s), L: 0 });
    return R.length >= 2 && R.length <= 7 ? R : null;
  }
  const nombreDir = a => a === null ? tx('las demás líneas', 'the other lines') : (a < 3 || a > 177) ? tx('las rectas horizontales de la hoja', 'the horizontal lines of the sheet') : Math.abs(a - 90) < 3 ? tx('las rectas verticales de la hoja', 'the vertical lines of the sheet') : tx(`las rectas inclinadas a ${Math.round(a)}°`, `the lines slanted at ${Math.round(a)}°`);
  function verGrande() {
    const svg = $('vista') && $('vista').querySelector('svg'); if (!svg) return;
    const ant = document.activeElement, cap = document.createElement('div');
    cap.className = 'vz'; cap.setAttribute('role', 'dialog'); cap.setAttribute('aria-modal', 'true'); cap.setAttribute('aria-label', tx('La plantilla en grande', 'The template, larger'));
    cap.innerHTML = `<div class="vz-b"><button type="button" id="vz-x">✕ ${tx('Cerrar', 'Close')}</button><button type="button" id="vz-m" aria-label="${tx('Más pequeña', 'Smaller')}">−</button><span id="vz-v" aria-live="polite"></span><button type="button" id="vz-p" aria-label="${tx('Más grande', 'Larger')}">+</button></div><div class="vz-z" id="vz-z" tabindex="0"></div>`;
    document.body.appendChild(cap); document.documentElement.classList.add('ml-abierta');
    const c = svg.cloneNode(true); c.removeAttribute('width'); c.removeAttribute('height'); c.removeAttribute('id'); cap.querySelector('#vz-z').appendChild(c);
    let z = 1; const poner = () => { c.style.width = (z * 100) + '%'; cap.querySelector('#vz-v').textContent = `× ${z}`; };
    cap.querySelector('#vz-m').onclick = () => { z = Math.max(1, z - 1); poner(); }; cap.querySelector('#vz-p').onclick = () => { z = Math.min(6, z + 1); poner(); };
    const cerrar = () => { document.removeEventListener('keydown', tecla, true); cap.remove(); document.documentElement.classList.remove('ml-abierta'); if (ant && ant.focus) ant.focus(); };
    const tecla = e => { if (e.key === 'Escape') { e.preventDefault(); cerrar(); } else if (e.key === '+' || e.key === '=') { z = Math.min(6, z + 1); poner(); } else if (e.key === '-') { z = Math.max(1, z - 1); poner(); } };
    cap.querySelector('#vz-x').onclick = cerrar; document.addEventListener('keydown', tecla, true);
    poner(); cap.querySelector('#vz-x').focus();
  }
  // 5.7 · Cruces de registro en el margen (cada 5 cm) y escuadras en las esquinas del margen: para casar la plantilla con la hoja
  function registro(doc, M) {
    if (M.m < 0.8 || doc.caja) return;   // 6.4: en la mesa de luz no (tiene sus cruces y así la zona del dibujo no crece hasta el margen)
    const c = (x, y) => { doc.linea(x - 0.35, y, x + 0.35, y, 0, 0.3); doc.linea(x, y - 0.35, x, y + 0.35, 0, 0.3); }, mm = M.m / 2;
    for (let x = 5; x < M.w - 1; x += 5) { c(x, mm); c(x, M.h - mm); }
    for (let y = 5; y < M.h - 1; y += 5) { c(mm, y); c(M.w - mm, y); }
    const L = 0.8, e = 0.15;
    for (const [x, y, a, b] of [[M.m, M.m, 1, 1], [M.w - M.m, M.m, -1, 1], [M.w - M.m, M.h - M.m, -1, -1], [M.m, M.h - M.m, 1, -1]]) { doc.linea(x - a * e, y - b * e, x - a * e + a * L, y - b * e, 0, 0.35); doc.linea(x - a * e, y - b * e, x - a * e, y - b * e + b * L, 0, 0.35); }
  }
  // 5.7 · Para la mesa de luz paso a paso: dónde va cada copia de la pieza en el papel (cm) y el rectángulo que la recorta
  function copiasPapel(pat, M, hoja) {
    const X = (cx, cy) => q => GEO.P(cx + q.x * M.R, cy - q.y * M.R);
    if (!hoja || suelto(pat) || !pat.rep) return { f: [X(M.cx, M.cy)], clip: [M.m, M.m, M.w - M.m, M.h - M.m] };
    const Mc = CARAS.copias(pat), f = [];
    if (M.obra) {
      const G = M.obra, Rm = M.R, aCm = q => GEO.P(G.cx + (q.x - G.c0.x) * Rm, G.cy - (q.y - G.c0.y) * Rm), alc = Math.hypot(G.hw, G.hh) / Rm + Math.hypot(G.c0.x, G.c0.y) + 2;
      for (const d of CARAS.desplazamientos(pat, alc)) for (const m of Mc) f.push(q => aCm(GEO.add(CARAS.aplica(m, q), d)));
      return { f, clip: [M.corte[0], M.corte[2], M.corte[1], M.corte[3]] };
    }
    const g = giroDe(pat);
    if (M.t.modo === 'mos') {
      const n = nDe(M.t), Bq = bloqueNxN(pat, n), [a0, a1, b0, b1] = Bq.caja, mx = (a0 + a1) / 2, my = (b0 + b1) / 2, aCm = q => GEO.P(M.w / 2 + (q.x - mx) * M.R, M.h / 2 - (q.y - my) * M.R);
      for (const t of piezasMosaico(pat, n, filasRap(pat, n)).lista) f.push(q => aCm(girar(GEO.add(CARAS.aplica(Mc[t.k], q), t.d), g)));
      return { f, clip: [M.m, M.m, M.w - M.m, M.h - M.m] };
    }
    const cx = M.w / 2, cy = M.h / 2, aCm = q => { q = girar(q, g); return GEO.P(cx + q.x * M.R, cy - q.y * M.R); };
    for (const d of CARAS.desplazamientos(pat, Math.hypot(M.w, M.h) / 2 / M.R + 2)) for (const m of Mc) f.push(q => aCm(GEO.add(CARAS.aplica(m, q), d)));
    return { f, clip: [M.m, M.m, M.w - M.m, M.h - M.m] };
  }
  // Un documento que recorta lo que se dibuja a un rectángulo (las circunferencias que se salen, a trozos)
  function docRecortado(doc, [x0, y0, x1, y1]) {
    const lin = (a, b, g, w, r) => { const q = recortar(GEO.P(a.x, a.y), GEO.P(b.x, b.y), x0, x1, y0, y1); if (q) doc.linea(q[0].x, q[0].y, q[1].x, q[1].y, g, w, r); };
    return {
      linea: (ax, ay, bx, by, g, w, r) => lin({ x: ax, y: ay }, { x: bx, y: by }, g, w, r),
      circulo: (cx, cy, rr, g, w, ra) => {
        if (cx - rr >= x0 && cx + rr <= x1 && cy - rr >= y0 && cy + rr <= y1) return doc.circulo(cx, cy, rr, g, w, ra);
        if (cx + rr < x0 || cx - rr > x1 || cy + rr < y0 || cy - rr > y1) return;
        const n = 64; for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, b = (i + 1) / n * 2 * Math.PI; lin({ x: cx + rr * Math.cos(a), y: cy + rr * Math.sin(a) }, { x: cx + rr * Math.cos(b), y: cy + rr * Math.sin(b) }, g, w, ra); }
      }
    };
  }
  // Los pasos para la mesa de luz: en el paso k, los anteriores en gris fino y el de ahora en negro; al final, solo las líneas finales
  function pasosMesa(pat, M, hoja, finales) {
    const ps = (pat.pasos || []).filter(p => (p.cons || []).some(e => e.t !== 'x') || (p.tinta || []).length);
    if (ps.length < 2) return null;
    const C = copiasPapel(pat, M, hoja);
    const titulo = (p, i) => { const t = String(p.txt || '').split(/(?<=\.)\s/)[0]; return tx(`Paso ${i + 1}`, `Step ${i + 1}`) + (t ? ': ' + (t.length > 90 ? t.slice(0, 88) + '…' : t) : ''); };
    const titulos = ps.map(titulo).concat([tx('Las líneas finales', 'The final lines')]);
    const dibujar = (doc, k, est) => {
      if (k >= ps.length) return finales(doc);
      const D = docRecortado(doc, C.clip), ok = f => { const c = f(GEO.P(0, 0)); return c.x > C.clip[0] - 3 * M.R && c.x < C.clip[2] + 3 * M.R && c.y > C.clip[1] - 3 * M.R && c.y < C.clip[3] + 3 * M.R; };
      const F = C.f.filter(ok);
      const poner = (e, g, w) => F.forEach(f => DIBUJO.poner(D, e, q => f(q).x, q => f(q).y, M.R, g, w));
      if (doc.estilo) doc.estilo({ grueso: 1, negro: false });
      for (let j = 0; j < k; j++) [...(ps[j].cons || []), ...(ps[j].tinta || [])].forEach(e => poner(e, 0.62, 0.2));
      if (doc.estilo) doc.estilo(est);
      (ps[k].cons || []).forEach(e => poner(e, 0, 0.3)); (ps[k].tinta || []).forEach(e => poner(e, 0, 0.45));
    };
    return { titulos, dibujar };
  }

  // El resumen de arriba en «Calcar»: el papel y el tamaño elegidos en «Empezar»
  function resumenCalcar(pat, M) {
    if (!$('cc-res')) return;
    $('cc-res').innerHTML = M.ok ? `<b>${DIBUJO.nombrePapel(M.P, M.w, M.h).replace(/^./, c => c.toUpperCase())}</b>, margen ${cm(M.m)} · ${COL.sinRadio ? tamTxt(pat, M.R) : (suelto(pat) ? 'circunferencia de ' : 'pieza de ') + cm(M.R) + ' de radio'}` : 'El margen es demasiado grande para este papel.';
  }
  function cintaEnPapel(doc, { borde, cintas }, ancho, { cx, cy, R }, lazo = true) {
    const puntos = ps => ps.map(p => GEO.P(cx + p.x * R, cy - p.y * R));
    const limite = puntos(borde.v), ejes = cintas.map(c => puntos(ejeDe(c, ancho)));
    const mm = ancho * R * 10, gris = lazo ? .1 : .55;
    doc.conRecorte(limite, () => {
      ejes.forEach(e => doc.trazo(e, gris, mm));
      ejes.forEach(e => doc.trazo(e, 1, mm * INTERIOR_CINTA));
      if (lazo) for (const [a, b] of puentesCinta(cintas, ancho)) {
        doc.trazo(puntos(a), gris, mm);
        doc.trazo(puntos(b), 1, mm * INTERIOR_CINTA);
      }
    });
    doc.trazo([...limite, limite[0]], gris, .25);
  }
  // En papel de un rosetón suelto: la circunferencia de partida centrada, la más grande que cabe (como en Estrellas)
  // 6.6 · Los papeles de la Cricut, en «Empezar» (antes, la pestaña Cricut tenía sus propios formatos y su propio mosaico):
  // ponen tu papel a esa medida, con su margen, y todas las etapas (también la Cricut) parten de él
  const PAPELES_CRI = [['postal', 10.5, 14.8, 0.8, ['Postal 10,5 × 14,8', 'Postcard 10.5 × 14.8']], ['tarjeta', 10.8, 13.9, 0.8, ['Tarjeta 10,8 × 13,9', 'Card 10.8 × 13.9']], ['marca', 6, 20, 0.5, ['Marcapáginas 6 × 20', 'Bookmark 6 × 20']]];
  const ponerPapelCricut = (k, alCambiar) => { const c = PAPELES_CRI.find(x => x[0] === k); if (!c) return; EST.papel = Object.assign(papelElegido(), { p: 'medida', o: 'v', w: c[1], h: c[2], m: c[3] }); guardar();
    for (const [id, v] of [['pw', c[1]], ['ph', c[2]], ['pm', c[3]]]) if ($(id)) $(id).value = v; if (alCambiar) alCambiar(); };
  function papelesCricut(alCambiar) {
    const pp = $('pp'), sec = pp && pp.closest('section'); if (!sec || $('pp-cri')) return;
    sec.insertAdjacentHTML('beforeend', `<p style="margin:12px 0 4px" id="pp-cri-l">${tx('Para la Cricut', 'For the Cricut')}</p><div class="ops" role="group" aria-labelledby="pp-cri-l" id="pp-cri">${PAPELES_CRI.map(([k, , , , n]) => `<button type="button" data-cri="${k}">${tx(...n)}</button>`).join('')}</div>`);
    $('pp-cri').onclick = e => { const b = e.target.closest('[data-cri]'); if (b) ponerPapelCricut(b.dataset.cri, alCambiar); };
  }
  const marcarPapelesCricut = Q => { const P = $('pp-cri'); if (!P) return; P.querySelectorAll('[data-cri]').forEach(b => { const c = PAPELES_CRI.find(x => x[0] === b.dataset.cri); b.setAttribute('aria-pressed', String(Q.p === 'medida' && Math.abs(+Q.w - c[1]) < 1e-6 && Math.abs(+Q.h - c[2]) < 1e-6)); }); };
  function papelSuelto(pat, modo) {
    const st = PP(pat.id);
    const plantillas = [['inicio', 'Circunferencia dividida (paso 1)'], ['lapiz', 'Todas las líneas de lápiz'], ['dibujo', 'Dibujo terminado en gris'], ['numerada', 'Numerada para pintar'], ['contraluz', tx('Para contraluz', 'Against the light')]];
    if (pat.cintaTrazado && !pat.rep) plantillas.push(['cinta', 'Cinta entrelazada']);
    $('etapa').innerHTML = `
      <div class="cz">
        <div class="panel" style="order:2">
          ${DIBUJO.tarjetaPapel('')}
          <section class="tarj"><h2 style="margin-top:0">Medidas para dibujarla</h2><ul class="medidas" id="lista"></ul></section>
          ${DIBUJO.tarjetaPlantilla(plantillas, '', (pat.cintaTrazado && !pat.rep ? controlAnchoCinta() : '') + '<p class="muted" id="pnum" style="margin:8px 0 0" hidden></p><ul class="orden-pintar" id="pnum-ley" hidden></ul>' + '<label class="fila mt" id="pnum-g" hidden><input type="checkbox" id="pnum-gris"> En grises: cada pieza con la claridad de su color (para ver el claro y el oscuro)</label><div id="pnum-j" class="mt" hidden><p style="margin:0 0 4px" id="pnum-j-h">Junta entre piezas</p><div class="ops" role="group" aria-labelledby="pnum-j-h" id="pnum-junta"><button data-j="0">Sin junta</button><button data-j="0.5">0,5 mm</button><button data-j="1">1 mm</button></div><p class="muted" style="margin:4px 0 0">Cada pieza se dibuja un poco hacia dentro: entre dos piezas queda una tira de papel blanco, como la llaga del alicatado, y una pieza húmeda no se corre a la de al lado.</p></div>')}
        </div>
        <div class="lienzo fijo" style="order:1"><div class="papel-vista" id="vista"></div></div>
      </div>`;
    plantillasPrincipales([['dibujo', tx('Para calcar', 'For tracing')], ['contraluz', tx('Para contraluz', 'Against the light')]]);
    const H = {};
    etapaPapel(pat, modo, H);
    const queDe = () => plantillas.some(([v]) => v === st.plantilla) ? st.plantilla : pat.cintaTrazado && !pat.rep && st.acabado === 'lazo' ? 'cinta' : 'dibujo';
    let que = queDe(), cinta;   // 5.7: de partida, «Para calcar» (antes, la circunferencia dividida)
    repintarEmpezar = modo === 'proyecto' ? () => { que = queDe(); pintar(); } : null;   // 6.6.1: al elegir alicatado o lazo en Empezar
    $('pq-m').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { que = st.plantilla = b.dataset.v; guardar(); pintar(); } };
    const anchoCinta = pat.cintaTrazado && !pat.rep && enlazarAnchoCinta(st, pintar);
    const ancho = () => anchoCinta.valueAsNumber / 100;
    const lazoN = () => conLazoPapel(pat, true);   // 8.2.2: la numerada, con la cinta
    const geometriaCinta = () => cinta ||= pat.cintaTrazado(CARAS.calcular(pat).caras);
    $('hecho').checked = !!st.enPapel; $('hecho').onchange = e => { st.enPapel = e.target.checked; guardar(); };
    DIBUJO.enlazarPapel(EST, guardar, () => pintar());
    papelesCricut(() => pintar());
    $('pnum-gris').checked = !!EST.numGris; $('pnum-gris').onchange = e => { EST.numGris = e.target.checked; guardar(); pintar(); }; $('pnum-junta').onclick = e => { const b = e.target.closest('[data-j]'); if (!b) return; EST.junta = +b.dataset.j; guardar(); pintar(); };
    $('pq').onclick = e => { const b = e.target.closest('button'); if (b) { que = st.plantilla = b.dataset.v; guardar(); pintar(); } };
    function pintar() {
      if (!$('pq-m') || !$('vista')) return;   // 6.4: si ya se ha cambiado de página, nada
      const M = medidas(pat), Q = M.P, ok = M.ok;
      DIBUJO.pintarPapel(Q); marcarPapelesCricut(Q); resumenCalcar(pat, M);
      $('pq').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === que)); numeradaUI(pat, M, que);
      $('pq-m').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === que))); if (!['dibujo', 'contraluz'].includes(que)) $('pq-mas').open = true;
      $('gr-f').hidden = !['dibujo', 'contraluz'].includes(que);
      if (anchoCinta) {
        $('ancho-cinta').hidden = que !== 'cinta';
        if (que === 'cinta') mostrarAnchoCinta(anchoCinta, M);
      }
      const filas = [['Papel', `${cm(M.w).replace(' cm', '')} × ${cm(M.h)}`], ['Radio de la circunferencia de partida', cm(M.R)], ['Centro: desde el borde izquierdo', cm(M.cx)], ['Centro: desde el borde de arriba', cm(M.cy)],
        ...(pat.marco === 'hexagono' ? [['Lado del hexágono del borde (igual al radio)', cm(M.R)]] : []), ...compases(pat).map(([k, r]) => [`Paso ${k}: abertura del compás`, cm(r * M.R)])];
      $('lista').innerHTML = ok ? filas.map(([a, b]) => `<li><span>${a}</span><b>${b}</b></li>`).join('') : '<li>El margen es demasiado grande para este papel.</li>';
      $('pdf').disabled = !ok; DIBUJO.avisoA4(M, ok);
      const esCinta = que === 'cinta';
      const g = !ok ? '' : esCinta ? dibujarCinta(geometriaCinta(), ancho(), true, true) : (que === 'numerada' && (lazoN() || juntaCm()) && numerosPapel(pat, M).nums.length ? '' : capasPapel(pat, que === 'numerada' ? 'dibujo' : que));
      const vista = esCinta ? tx(`Plantilla de cinta entrelazada, ancho ${medidaCinta(ancho(), M.R)}`, `Interlaced band template, ${medidaCinta(ancho(), M.R)} wide`) : `Vista del papel ${Q.p === 'medida' ? 'a medida' : Q.p} y la circunferencia de partida de radio ${cm(M.R)}`;
      $('vista').innerHTML = DIBUJO.vistaPapel(M, vista, s => !ok ? '' :
        (que === 'numerada' ? (N0 => rellenosVista(N0, s) + (lazoN() ? rectasVista(lineasLazo(pat, M), s) : juntaVista(N0, s)) + `<g font-family="sans-serif" text-anchor="middle" dominant-baseline="central" fill="#1f1d1a">${N0.nums.map(q => numVista(q, s)).join('')}</g>`)(numerosPapel(pat, M, lazoN())) : '') +
        (M.obra ? ((L4) => L4.length ? `<path d="${L4.map(([a, b, c, d]) => `M${(a * s).toFixed(2)} ${(b * s).toFixed(2)}L${(c * s).toFixed(2)} ${(d * s).toFixed(2)}`).join('')}" fill="none" stroke="#1f1d1a" stroke-width="1"/>` : '')(obraMarco(pat, M.obra).lineas) : '') +
        `<g transform="translate(${M.cx * s} ${M.cy * s}) scale(${M.R * s})" style="--d-cons:#a39d91;--d-tinta:#1f1d1a;--d-fondo:#fff" class="dib">${g}</g>` +
        (esCinta ? '' : `<path d="M${M.cx * s - 4} ${M.cy * s}h8M${M.cx * s} ${M.cy * s - 4}v8" stroke="#a8742a" stroke-width="1.2"/>` + DIBUJO.radioEnVista(M.cx * s, M.cy * s, M.R * s, `R ${cm(M.R)}`)));
    }
    const dibujar = (doc, M) => {
      const ps = pat.pasos, X = p => M.cx + p.x * M.R, Y = p => M.cy - p.y * M.R, poner = (e, g, w) => DIBUJO.poner(doc, e, X, Y, M.R, g, w);
      if (que === 'inicio') (ps[0].cons || []).forEach(e => poner(e, 0.45, 0.25));
      else if (que === 'lapiz') ps.forEach(p => (p.cons || []).forEach(e => poner(e, 0.6, 0.2)));
      else if (que === 'numerada') { const N = numerosPapel(pat, M, lazoN()); rellenosPDF(doc, N); if (lazoN()) lazoAlDoc(doc, pat, M, EST.numGris ? 0.1 : 0.55, 0.2); else if (!juntaPDF(doc, N)) ps.forEach(p => (p.tinta || []).forEach(e => poner(e, EST.numGris ? 0.1 : 0.55, 0.2))); N.nums.forEach(q => doc.texto(q.x - 0.0098 * q.pt * String(q.n).length, q.y + 0.0123 * q.pt, String(q.n), q.pt, numG(q))); leyendaPDF(doc, M, N.ley); return; }
      else if (que === 'cinta') cintaEnPapel(doc, geometriaCinta(), ancho(), M);
      else if (que === 'contraluz') { ps.forEach(p => (p.tinta || []).forEach(e => poner(e, 0, grosorCalcar() + 0.1))); registro(doc, M); }
      else if (que === 'dibujo') { (ps[0].cons || []).forEach(e => poner(e, 0.8, 0.15)); ps.forEach(p => (p.tinta || []).forEach(e => poner(e, 0, grosorCalcar()))); registro(doc, M); }   // 6.4: «Para calcar», en negro y con cruces de registro
      else { (ps[0].cons || []).forEach(e => poner(e, 0.8, 0.15)); ps.forEach(p => (p.tinta || []).forEach(e => poner(e, 0.6, 0.35))); }
      if (que !== 'cinta') { doc.linea(M.cx - 0.3, M.cy, M.cx + 0.3, M.cy, 0, 0.3); doc.linea(M.cx, M.cy - 0.3, M.cx, M.cy + 0.3, 0, 0.3); }
      // 3.23 · La estrella suelta de una obra: también el marco elegido en «Empezar»
      if (M.obra) marcoAlPDF(doc, pat, M.obra, 0.35, 0.3);
    };
    const titulo = M => que === 'cinta' ? `${pat.nombre} · Cinta entrelazada · ${medidaCinta(ancho(), M.R)}` : `${pat.nombre}${que === 'contraluz' ? tx(' · para contraluz', ' · against the light') : ''} · radio ${cm(M.R)} · ${COL.credito(pat)}`;
    const nombre = M => `estrella-${pat.id}-${que === 'cinta' ? 'cinta-' : que === 'contraluz' ? 'contraluz-' : ''}${M.P.p}`;
    const dib = M => doc => dibujar(st.espejo ? espejoDoc(doc, M.w) : doc, M), esp = () => st.espejo ? '-espejo' : '';   // 6.4: en espejo si se pide
    $('pdf').onclick = async () => { const M = medidas(pat); $('pdf-msg').textContent = await DIBUJO.entregar(DIBUJO.pdfPapel(M, dib(M), titulo(M)), `${nombre(M)}${esp()}.pdf`); };
    $('pdf-a4').onclick = async () => { const M = medidas(pat); $('pdf-msg').textContent = await DIBUJO.entregar(DIBUJO.pdfA4(M, dib(M), titulo(M)), `${nombre(M)}-hojas-A4${esp()}.pdf`); };
    $('pq-esp').checked = !!st.espejo; $('pq-esp').onchange = e => { st.espejo = e.target.checked; guardar(); };
    // 3.42 · También en los rosetones sueltos: calcar en la pantalla y la hoja de práctica
    $('pdf').parentElement.insertAdjacentHTML('beforeend', `<button id="pdf-pr">✏️ ${tx('Hoja de práctica (A4)', 'Practice sheet (A4)')}</button>`);
    // 5.7 · La mesa de luz: con «Solo las líneas finales» y paso a paso (de las líneas de construcción a las finales)
    const finalesS = (d, M) => { pat.pasos.forEach(p => (p.tinta || []).forEach(e => DIBUJO.poner(d, e, q => M.cx + q.x * M.R, q => M.cy - q.y * M.R, M.R, 0, 0.45))); if (M.obra) marcoAlPDF(d, pat, M.obra, 0.35, 0.3); };
    const luz = () => { const M = medidas(pat); if (!M.ok) return; const fin = d => finalesS(d, M); TERMINAR.mesaLuz({ id: idMesa(M), titulo: titulo(M), w: M.w, h: M.h, dibujar: d => dibujar(d, M), finales: que === 'cinta' ? null : fin, pasos: que === 'cinta' ? null : pasosMesa(pat, M, false, fin), alCerrar: () => H.refrescar && H.refrescar(), alTerminar: () => H.comprobar && H.comprobar() }); };
    const idMesa = M => `${pat.id}-${que}-${M.P.p}`;
    H.progreso = () => { const M = medidas(pat); return M.ok ? TERMINAR.progreso(idMesa(M)) : null; };
    H.caja = () => { const M = medidas(pat); if (!M.ok) return null; const d = TERMINAR.docSVG(M.w, M.h); finalesS(d, M); return d.caja(); };
    H.elegir = v => { const q = v === 'contraluz' ? 'contraluz' : 'dibujo'; if (que === q) return; que = st.plantilla = q; guardar(); pintar(); };
    $('pdf-luz').onclick = luz;
    H.luz = luz;
    H.contraluz = async () => { que = st.plantilla = 'contraluz'; guardar(); pintar(); const M = medidas(pat); if (!M.ok) return tx('El margen es demasiado grande para este papel.', 'The margin is too large for this paper.'); return DIBUJO.entregar(DIBUJO.pdfPapel(M, dib(M), titulo(M)), `${nombre(M)}${esp()}.pdf`); };
    H.calcar = async () => { que = st.plantilla = 'dibujo'; guardar(); pintar(); const M = medidas(pat); if (!M.ok) return tx('El margen es demasiado grande para este papel.', 'The margin is too large for this paper.'); return DIBUJO.entregar(DIBUJO.pdfPapel(M, dib(M), titulo(M)), `${nombre(M)}${esp()}.pdf`); };
    $('pdf-pr').onclick = async () => {
      const esCinta = que === 'cinta';
      const hoja = esCinta ? practicaCinta(pat, geometriaCinta(), ancho()) : hojaPractica(pat);
      $('pdf-msg').textContent = await DIBUJO.entregar(hoja, `practica-${pat.id}${esCinta ? '-cinta' : ''}.pdf`);
    };
    pintar();
    if (H.refrescar) H.refrescar(); if (H.control) H.control();
    if (modo !== 'proyecto' && typeof COMPARAR !== 'undefined') { const pn = $('etapa').querySelector('.panel') || $('etapa'); pn.insertAdjacentHTML('beforeend', COMPARAR.tarjeta());
      COMPARAR.enlazar({ get w() { return medidas(pat).w; }, get h() { return medidas(pat).h; }, segs: () => { const M = medidas(pat), X = q => GEO.P(M.cx + q.x * M.R, M.cy - q.y * M.R); return pat.pasos.flatMap(p => (p.tinta || []).flatMap(e => CARAS.segsDe(e))).map(([a, b]) => [X(a), X(b)]); } }); }
  }
  // 6.6.1 · El lazo en la vista de «Empezar». Al elegir «Lazo» en «¿Cómo la quieres terminar?», la hoja enseña la cinta
  // entrelazada sobre tu papel, con el mismo margen, tamaño y giro (antes, siempre las líneas del alicatado, y sin repintar).
  // Alicatados de cinta doble: lo que dibuja la Cricut (los dos bordes de la cinta, entrelazados). Mosaicos con cintaTrazado
  // (Rosetas y losetas): la cinta de Trazar, calculada sobre las piezas de la zona de dibujo. En cm del papel o null.
  let repintarEmpezar = null;
  const lazoCache = new Map();
  // La cinta de un mosaico que se repite, calculada sobre las piezas de una caja (en radios, con el mosaico girado g grados)
  function cintaEnCaja(pat, g, x0, x1, y0, y1) {
    const clave = [pat.id, g, x0, x1, y0, y1].map(v => typeof v === 'number' ? v.toFixed(5) : v).join('|');
    let geo = lazoCache.get(clave);
    if (!geo) {
      const { caras } = CARAS.calcular(pat), D = CARAS.desplazamientos(pat, Math.hypot(x1 - x0, y1 - y0) / 2 + Math.hypot(x0 + x1, y0 + y1) / 2 + 2), piezas = [];
      for (const d of D) for (const c of caras) {
        const v = c.v.map(q => girar(GEO.add(q, d), g)), k = cajaPts(v); if (k[1] < x0 || k[0] > x1 || k[3] < y0 || k[2] > y1) continue;
        const Q = recortarPol(v.map(q => [q.x, q.y]), x0, y0, x1, y1); if (Q.length >= 3 && Math.abs(areaPol(Q)) > 1e-9) piezas.push({ v: Q.map(([x, y]) => GEO.P(x, y)) });
      }
      geo = CINTAS.cintasDe(piezas, GEO.poli([GEO.P(x0, y0), GEO.P(x1, y0), GEO.P(x1, y1), GEO.P(x0, y1)], true));
      if (lazoCache.size > 12) lazoCache.clear(); lazoCache.set(clave, geo);
    }
    return geo;
  }
  // 8.2.1 · La cinta de un mosaico que se repite y no la lleva en el libro (Rosetas y losetas) puesta en la hoja o en la obra: la
  // geometría, su ancho, dónde cae el origen (cm), y los polígonos que la recortan (cm) si no llena un rectángulo. O null
  function cintaHoja(pat, M) {
    const R = M.R, ancho = Math.max(.045, (PP(pat.id).anchoCinta ?? ANCHO_CINTA.inicial) / 100) * escalaCinta(pat);
    if (M.obra) {
      const G = M.obra, geo = cintaEnCaja(pat, 0, G.c0.x - G.hw / R, G.c0.x + G.hw / R, G.c0.y - G.hh / R, G.c0.y + G.hh / R);
      return { geo, ancho, R, cx: G.cx - G.c0.x * R, cy: G.cy + G.c0.y * R, clips: G.forma ? [G.forma.map(p => GEO.P(p.x, p.y))] : null };
    }
    const CO = cortePapel(pat, true, M); if (!CO) return null;
    // La zona de dibujo, centrada en el papel (con «n × n», solo esas piezas)
    const [x0, x1, y0, y1] = cajaPts(CO.polys.flat()), cx = M.w / 2 - (x0 + x1) / 2 * R, cy = M.h / 2 + (y0 + y1) / 2 * R;
    const area = CO.polys.reduce((t, P) => t + Math.abs(areaPol(P.map(q => [q.x, q.y]))), 0), llena = Math.abs(area - (x1 - x0) * (y1 - y0)) < 1e-6;
    return { geo: cintaEnCaja(pat, CO.g, x0, x1, y0, y1), ancho, R, cx, cy, clips: llena ? null : CO.polys.map(P => P.map(q => GEO.P(cx + q.x * R, cy - q.y * R))) };
  }
  // sueltas: también las estrellas sueltas (en su plantilla el lazo va aparte, como «Cinta entrelazada»; en la numerada y en la Cricut, no)
  const conLazoPapel = (pat, sueltas) => PP(pat.id).acabado === 'lazo' && (suelto(pat) ? !!(sueltas && pat.cintaTrazado) : cintaDoble(pat) || !!(pat.rep && pat.cintaTrazado));
  const rectasVista = (L, s, grueso = .9) => `<path class="lazo-papel" d="${L.map(([a, b, c, d]) => `M${(a * s).toFixed(2)} ${(b * s).toFixed(2)}L${(c * s).toFixed(2)} ${(d * s).toFixed(2)}`).join('')}" fill="none" stroke="#1f1d1a" stroke-linecap="round" stroke-linejoin="round" stroke-width="${grueso}"/>`;
  function lazoEnPapel(pat, M, s, grueso = .9, rectas = false) {   // rectas: solo las líneas, sin tapar lo de debajo (la numerada)
    if (!conLazoPapel(pat) || !M.ok) return null;
    if (rectas || cintaDoble(pat)) { const L = lineasLazo(pat, M); return L.length ? rectasVista(L, s, grueso) : null; }
    const C = cintaHoja(pat, M); if (!C) return null;
    const fN = v => (+v).toFixed(4);
    const cuerpo = `<g class="dib lazo-papel" transform="translate(${fN(C.cx * s)} ${fN(C.cy * s)}) scale(${fN(C.R * s)})" style="--d-cons:#a39d91;--d-tinta:#1f1d1a;--d-fondo:#fff;--d-act:#1f1d1a">${dibujarCinta(C.geo, C.ancho, true, true)}</g>`;
    if (!C.clips) return cuerpo;
    const id = 'lazo-papel-' + ++nCinta;
    return `<defs><clipPath id="${id}">${C.clips.map(P => `<polygon points="${P.map(q => fN(q.x * s) + ',' + fN(q.y * s)).join(' ')}"/>`).join('')}</clipPath></defs><g clip-path="url(#${id})">${cuerpo}</g>`;
  }
  // 8.2.2 · Los dos bordes de cada cinta como rectas sueltas (para el PDF, la mesa de luz y la Cricut, que no sabe tapar): cada borde
  // va por el centro de la línea que se ve, en ángulo vivo, y en cada cruce se quita lo que queda debajo de la otra cinta.
  // En las unidades del patrón: [[ax, ay, bx, by], …]
  const bordesCache = new WeakMap();
  function bordesCinta(geo, ancho) {
    const ya = bordesCache.get(geo); if (ya && ya.ancho === ancho) return ya.L;
    const h = ancho * (1 + INTERIOR_CINTA) / 4, L = [], P = GEO.P, sum = GEO.add, por = GEO.mul, resta = GEO.sub;
    // El trozo de a-b (en 0…1) dentro de un polígono convexo, o null
    const dentro = (a, b, K) => {
      let ar = 0; K.forEach((p, i) => { ar += GEO.crs(p, K[(i + 1) % K.length]); }); if (Math.abs(ar) < 1e-14) return null;
      const sg = Math.sign(ar), d = resta(b, a); let t0 = 0, t1 = 1;
      for (let i = 0; i < K.length; i++) { const u = resta(K[(i + 1) % K.length], K[i]), l = GEO.len(u); if (l < 1e-12) continue; const n0 = sg * GEO.crs(u, resta(a, K[i])) / l, dn = sg * GEO.crs(u, d) / l;
        if (Math.abs(dn) < 1e-12) { if (n0 < 1e-9) return null; continue; } const t = -n0 / dn; if (dn > 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t); if (t1 - t0 < 1e-9) return null; }
      return [t0, t1];
    };
    const quitar = (I, q) => I.flatMap(([u, v]) => q[1] <= u || q[0] >= v ? [[u, v]] : [...(q[0] - u > 1e-9 ? [[u, q[0]]] : []), ...(v - q[1] > 1e-9 ? [[q[1], v]] : [])]);
    const tiras = geo.cintas.map(c => {
      const E = ejeDe(c, ancho).filter((p, i, v) => !i || GEO.dist(p, v[i - 1]) > 1e-9), n = E.length - 1, S = [];
      for (let i = 0; i < n; i++) { const d = por(resta(E[i + 1], E[i]), 1 / GEO.dist(E[i], E[i + 1])); S.push({ a: E[i], b: E[i + 1], d, n: P(-d.y, d.x) }); }
      const sig = i => i + 1 < n ? i + 1 : c.cerrada ? 0 : -1, ant = i => i > 0 ? i - 1 : c.cerrada ? n - 1 : -1;
      // la esquina del borde (lado m = ±1) entre dos tramos seguidos, a h del eje de los dos
      const esq = (p, u, v, m) => { const k = 1 + GEO.dot(u.n, v.n); return k < 1e-3 ? sum(p, por(u.n, m * h)) : sum(p, por(sum(u.n, v.n), m * h / k)); };
      // lo que tapa cada tramo: su banda y la cuña de fuera del doblez del final (un poco más estrechas con mm < 1, para no quitarse a sí mismo)
      const tapa = (i, mm) => { const s = S[i], w = h * mm, B = [[sum(s.a, por(s.n, w)), sum(s.b, por(s.n, w)), sum(s.b, por(s.n, -w)), sum(s.a, por(s.n, -w))]], k = sig(i);
        if (k >= 0) { const v = S[k], g = GEO.crs(s.d, v.d); if (Math.abs(g) > 1e-6) { const m = g > 0 ? -1 : 1, e = esq(s.b, s, v, m); B.push([s.b, sum(s.b, por(s.n, m * w)), sum(s.b, por(resta(e, s.b), mm)), sum(s.b, por(v.n, m * w))]); } } return B; };
      return { c, S, n, sig, ant, esq, tapa };
    });
    // En cada cruce, quién pasa por encima
    const sobre = new Map(); geo.cintas.forEach((c, k) => c.cruces.forEach(q => { if (q.encima) sobre.set(q.p, k); }));
    const cerca = (p, s) => { const t = Math.max(0, Math.min(1, GEO.dot(resta(p, s.a), s.d) / GEO.dist(s.a, s.b))); return GEO.dist(p, sum(s.a, por(resta(s.b, s.a), t))); };
    for (const T of tiras) {
      const bajo = T.c.cruces.filter(q => !q.encima && sobre.has(q.p)).map(q => { const O = tiras[sobre.get(q.p)], sn = Math.max(.1, q.seno || 1), lim = h * Math.sqrt(2 + 2 * Math.sqrt(Math.max(0, 1 - sn * sn))) / sn + h;
        // si una cinta se cruza consigo misma, la de encima es solo el tramo que no va en la dirección de esta
        return { p: q.p, lim, K: O.S.flatMap((s, i) => cerca(q.p, s) < lim && !(O === T && Math.abs(GEO.crs(s.d, q.d)) < 1e-4) ? O.tapa(i, 1) : []) }; });
      T.S.forEach((s, i) => { const u = T.ant(i), v = T.sig(i);
        const B = bajo.filter(q => cerca(q.p, s) < q.lim);
        for (const m of [1, -1]) {
          const a = u >= 0 ? T.esq(s.a, T.S[u], s, m) : sum(s.a, por(s.n, m * h)), b = v >= 0 ? T.esq(s.b, s, T.S[v], m) : sum(s.b, por(s.n, m * h)), l = GEO.dist(a, b); if (l < 1e-9) continue;
          let I = [[0, 1]];
          // lo que cae dentro de la propia cinta (dobleces seguidos más cortos que el ancho)
          for (let k = 1, x = u, y = v; k <= 3; k++) { for (const z of [x, y]) if (z >= 0 && z !== i) for (const K of T.tapa(z, .999)) { const q = dentro(a, b, K); if (q) I = quitar(I, q); } x = x >= 0 ? T.ant(x) : -1; y = y >= 0 ? T.sig(y) : -1; }
          for (const q of B) for (const K of q.K) { const w = dentro(a, b, K); if (w && GEO.dist(q.p, sum(a, por(resta(b, a), (w[0] + w[1]) / 2))) < q.lim) I = quitar(I, w); }
          for (const [t0, t1] of I) { if ((t1 - t0) * l < h * .02) continue; const p = sum(a, por(resta(b, a), t0)), q = sum(a, por(resta(b, a), t1)); L.push([p.x, p.y, q.x, q.y]); }
        } });
    }
    bordesCache.set(geo, { ancho, L }); return L;
  }
  // La estrella suelta con su cinta: la geometría, el ancho elegido y dónde va en el papel
  const cintaSuelta = (pat, M) => { const geo = geoCinta(pat); return { geo, ancho: (PP(pat.id).anchoCinta ?? ANCHO_CINTA.inicial) / 100, R: M.R, cx: M.cx, cy: M.cy, clips: [geo.borde.v.map(p => GEO.P(M.cx + p.x * M.R, M.cy - p.y * M.R))], suelta: true }; };
  // Las rectas del lazo de la hoja, en cm: [[x1, y1, x2, y2], …], recortadas al dibujo y con su borde
  function lineasLazo(pat, M) {
    if (cintaDoble(pat)) return lineasCinta(pat, M, true);
    const C = suelto(pat) ? cintaSuelta(pat, M) : cintaHoja(pat, M); if (!C) return [];
    const X = x => C.cx + x * C.R, Y = y => C.cy - y * C.R, B = C.geo.borde.v.map(p => [X(p.x), Y(p.y)]), L = bordesCinta(C.geo, C.ancho).map(([a, b, c, d]) => [X(a), Y(b), X(c), Y(d)]);
    const antihor = v => areaPol(v) < 0 ? v.slice().reverse() : v, out = [];
    const forma = M.obra && M.corte.forma;
    if (forma) L.forEach(([a, b, c, d]) => recortarEn(GEO.P(a, b), GEO.P(c, d), M.corte).forEach(([p, q]) => out.push([p.x, p.y, q.x, q.y])));
    else { const Ks = (C.clips && !C.suelta ? C.clips.map(P => antihor(P.map(p => [p.x, p.y]))) : [antihor(B)]); L.forEach(([a, b, c, d]) => { out.push(...tramoEnPiezas([a, b], [c, d], Ks)); }); }
    if (C.suelta || (!M.obra && !C.clips)) B.forEach((p, i) => { const q = B[(i + 1) % B.length]; out.push([p[0], p[1], q[0], q[1]]); });
    return out;
  }
  // 8.2.3 · Lo que ocupa el dibujo, en polígonos (cm): para dar color a la cinta por debajo de las piezas
  const zonaLazo = (pat, M) => { if (suelto(pat)) return cintaSuelta(pat, M).clips; const c = M.obra ? (M.corte.forma ? [M.corte.forma] : null) : cintaHoja(pat, M).clips; if (c) return c;
    const k = M.obra ? null : cortePapel(pat, true, M).caja, a = k && (k[1] - k[0]) / 2 * M.R, b = k && (k[3] - k[2]) / 2 * M.R, [x0, x1, y0, y1] = M.obra ? M.corte : [M.w / 2 - a, M.w / 2 + a, M.h / 2 - b, M.h / 2 + b];
    return [[GEO.P(x0, y0), GEO.P(x1, y0), GEO.P(x1, y1), GEO.P(x0, y1)]]; };
  // Lo que mide la cinta de borde a borde, en cm
  const anchoLazoCm = (pat, M) => M.R * (cintaDoble(pat) ? pat.cinta.w + 2 * (pat.cinta.o || 0) : (suelto(pat) ? cintaSuelta(pat, M).ancho : Math.max(.045, (PP(pat.id).anchoCinta ?? ANCHO_CINTA.inicial) / 100) * escalaCinta(pat)) * (1 + INTERIOR_CINTA) / 2);
  // El color de la cinta si es uno solo; '' si cada cinta lleva el suyo (Damas 36)
  const colorCinta = pat => { const c = cintaColores(pat, PP(pat.id).colores || {}, lineaPintar(pat, PP(pat.id).lineas)); return c.tipos.some(t => t.toLowerCase() !== c.rib.toLowerCase()) ? '' : c.rib; };
  // La cinta con sus colores escritos (en una imagen no valen las variables de la página)
  const cintaPintada = (pat, geo, ancho) => { const { rib, out } = cintaColores(pat, PP(pat.id).colores || {}, lineaPintar(pat, PP(pat.id).lineas)); return dibujarCinta(geo, ancho, true, true).replace(/var\(--d-fondo[^)]*\)/g, rib).replace(/var\(--d-(?:tinta|act)[^)]*\)/g, out); };
  // 8.2.1 · El mismo lazo en un documento (el PDF y la mesa de luz): gl, el gris; wl, el grosor en mm
  const lazoAlDoc = (doc, pat, M, gl = 0, wl = 0.35) => lineasLazo(pat, M).forEach(([a, b, c, d]) => doc.linea(a, b, c, d, gl, wl));
  function papel(pat, modo) {
    if (suelto(pat)) return papelSuelto(pat, modo);
    const st = PP(pat.id), MDp = MODULOS.de(pat);
    $('etapa').innerHTML = `
      <div class="cz">
        <div class="panel" style="order:2">
          ${DIBUJO.tarjetaPapel()}
          <section class="tarj"><h2 style="margin-top:0">Tamaño de la pieza</h2>
            <div id="pz-f" class="zoom-tam"><p style="margin:0 0 4px" id="pz-l">Acerca y aleja la pieza</p>
              <div class="fila-zoom"><button id="pz-menos" aria-label="− Pieza más pequeña">−</button><input type="range" id="pz" min="0" max="${ZOOM}" step="1" aria-labelledby="pz-l"><button id="pz-mas" aria-label="+ Pieza más grande">+</button></div>
              <p class="muted" style="margin:4px 0 0">Arrastra y mira la vista: con piezas más pequeñas caben más. En el iPhone y el iPad también puedes pellizcar la vista con dos dedos.</p></div>
            <label class="campo mt" id="pv-f"><span id="pv-l"></span><input type="number" id="pv" inputmode="decimal"></label>
            <p id="pt-txt" style="margin:8px 0 0"></p>
            <div class="aviso" id="pt-aviso" hidden><p style="margin:0" id="pt-aviso-t"></p><div class="ops mt"><button id="pt-max">Usar la más grande que quepa</button></div></div>
            <label class="fila mt" id="pt-bordes-f"><input type="checkbox" id="pt-bordes"> ${tx('Mostrar el borde de las piezas (a trazos)', 'Show the edge of the pieces (dashed)')}</label>
            <details class="pt-otras mt" id="pt-otras"><summary>Otras formas de elegirlo</summary>
              <p style="margin:8px 0 4px">Elegir por</p><div class="ops" role="group" aria-label="Elegir el tamaño de la pieza por" id="pt">${Object.entries(MODOS).filter(([k]) => !(COL.sinRadio && k === 'radio')).map(([k, n]) => `<button data-v="${k}">${n}</button>`).join('')}</div>
              <p style="margin:12px 0 4px" id="pn-l">Que quepa justo un mosaico de</p><div class="ops" role="group" aria-labelledby="pn-l" id="pn">${RAPIDO.map(n => `<button data-n="${n}" aria-label="${n} × ${n} piezas">${n} × ${n}</button>`).join('')}</div>
            </details>
            ${controlGiro('pt-giro')}
            ${pat.radio && COL.autor ? `<p class="muted" style="margin:8px 0 0">${COL.autor} propone un radio de ${String(pat.radio).replace('.', ',')} cm para un mosaico en A3.</p>
            <div class="ops mt"><button id="pt-sm">Usar el radio de ${COL.autor}</button></div>` : ''}
          </section>
          <section class="tarj"><h2 style="margin-top:0">Medidas para dibujarla</h2><ul class="medidas" id="lista"></ul></section>
          ${pat.rep ? `<section class="tarj" id="marca-tarj"><h2 style="margin-top:0">🔖 Marcapáginas calado (Cricut)</h2>
            <p class="muted" style="margin:0">Un marcapáginas de 4,5 × 15 cm con el mosaico calado, listo para Cricut Design Space (Subir › Subir imagen) u otra cortadora. Córtalo en cartulina de 200 a 300 g: cada hueco es una pieza y el papel que queda es la cinta, unida al marco. Arriba lleva un agujero para la borla.</p>
            <p style="margin:10px 0 4px">Tamaño del dibujo</p><div class="ops" id="mp-a" role="group" aria-label="Tamaño del dibujo"><button data-v="0.5">Grande · ½ pieza</button><button data-v="1">Normal · 1 pieza</button><button data-v="2">Pequeño · 2 piezas</button></div>
            <p style="margin:10px 0 4px">Ancho de la cinta de papel</p><div class="ops" id="mp-c" role="group" aria-label="Ancho de la cinta de papel"><button data-v="1.2">Fina · 0,12 cm</button><button data-v="1.5">Normal · 0,15 cm</button><button data-v="2">Gruesa · 0,2 cm</button></div>
            <div class="marca-fila"><div id="mp-vista" class="marca-caja"></div><p class="muted" id="mp-info" style="margin:0"></p></div>
            <div class="ops mt"><button id="mp-svg">🔖 Descargar el marcapáginas (SVG)</button></div><p class="muted" id="mp-msg" role="status" style="margin:6px 0 0"></p></section>` : ''}
          ${DIBUJO.tarjetaPlantilla([['lapiz', 'Líneas de lápiz de la pieza'], ['dibujo', 'Pieza terminada en gris'], ...(MDp.minimo ? [['modulo', 'Módulo para calcar']] : []), ['mosaico', 'Mosaico repetido'], ['numerada', 'Numerada para pintar'], ['contraluz', tx('Para contraluz', 'Against the light')]], '', '<p class="muted" id="pnum" style="margin:8px 0 0" hidden></p><ul class="orden-pintar" id="pnum-ley" hidden></ul>' + '<label class="fila mt" id="pnum-g" hidden><input type="checkbox" id="pnum-gris"> En grises: cada pieza con la claridad de su color (para ver el claro y el oscuro)</label><div id="pnum-j" class="mt" hidden><p style="margin:0 0 4px" id="pnum-j-h">Junta entre piezas</p><div class="ops" role="group" aria-labelledby="pnum-j-h" id="pnum-junta"><button data-j="0">Sin junta</button><button data-j="0.5">0,5 mm</button><button data-j="1">1 mm</button></div><p class="muted" style="margin:4px 0 0">Cada pieza se dibuja un poco hacia dentro: entre dos piezas queda una tira de papel blanco, como la llaga del alicatado, y una pieza húmeda no se corre a la de al lado.</p></div>' + '<div id="pmos"><div class="ops mt" role="group" aria-label="Línea de la plantilla" id="lam-l"><button data-v="">Con guías</button><button data-v="suave">Lámina: gris suave</button><button data-v="negra">Lámina: negra</button></div><label class="fila"><input type="checkbox" id="lam-lista"> Añadir la lista de pinturas (abajo)</label><p class="muted" id="pmos-t" style="margin:8px 0 0">La plantilla llena tu hoja con la pieza repetida, del tamaño elegido; el borde de cada pieza va a rayas finas.</p><label class="fila mt"><input type="checkbox" id="pt-guias"> Marcas para calcar: una cruz en cada esquina de pieza y un círculo en el centro de cada ' + (COL.deMosaicos ? 'pieza mayor' : 'roseta') + '</label>' + '<details class="plegable maq" id="maq"><summary><h3 style="margin:0">' + tx('Corte láser y SVG del papel entero', 'Laser cutting and SVG of the whole paper') + '</h3></summary><p class="muted" style="margin:8px 0 0">' + (SENC ? tx('Para tu Cricut (postal, tarjeta, marcapáginas, rotulador o foil), mejor «Con la Cricut», en «Pasar al papel».', 'For your Cricut (postcard, card, bookmark, pen or foil), better «With the Cricut», in «Move to paper».') : tx('Para tu Cricut (postal, tarjeta, marcapáginas, rotulador o foil), mejor la pestaña «Cricut».', 'For your Cricut (postcard, card, bookmark, pen or foil), better use the “Cricut” tab.')) + '</p><div class="ops mt"><button id="svg-rot">✒️ SVG para rotulador (Cricut)</button><button id="svg-las">✂️ Corte láser: piezas</button><button id="svg-cel">✂️ Corte láser: celosía</button></div><p class="muted" style="margin:6px 0 0">Solo las líneas del mosaico, a tamaño real, para que una Cricut u otra máquina las dibuje con rotulador en tu papel; luego lo pintas a mano. Cada línea va una sola vez y lleva un marco por el margen. Corte láser (en rojo, línea fina): «piezas» corta cada pieza por sus líneas; «celosía» deja la cinta y el marco y calca los huecos de las piezas (cinta de ' + (pat.cinta && pat.cinta.w ? 'su ancho' : '0,2 cm') + ').' + (cintaDoble(pat) ? ' Salen los dos bordes de cada cinta, como en el alicatado.</p><label class="fila mt"><input type="checkbox" id="rot-eje"> Solo el eje de la cinta (una línea por cinta)</label>' : '</p>') + '</details></div><p class="muted" id="pmod" style="margin:8px 0 0" hidden>' + (MDp.minimo ? `El módulo es ${MDp.minimo.frac === 2 ? 'media pieza' : `1/${MDp.minimo.frac} de la pieza`}, a tamaño real, con el borde de la pieza a puntos y una cruz en su centro. Cálcalo en papel vegetal y, copia a copia, gíralo o dale la vuelta alrededor de la cruz hasta llenar la pieza (en Teselar › «Cómo se forma» ves en qué orden).` : '') + '</p>')}
        </div>
        <div class="lienzo fijo" style="order:1"><div class="papel-vista" id="vista"></div></div>
      </div>`;
    plantillasPrincipales([['calcar', tx('Para calcar', 'For tracing')], ['lamina', tx('Lámina final', 'Final sheet')], ['contraluz', tx('Para contraluz', 'Against the light')]]);
    const H = {};
    etapaPapel(pat, modo, H);
    let que = ['lapiz', 'dibujo', 'mosaico', 'numerada', 'contraluz', ...(MDp.minimo ? ['modulo'] : [])].includes(st.plantilla) ? st.plantilla : 'mosaico';
    // 5.7 · Las tres plantillas principales: «Para calcar» (el mosaico con guías), «Lámina final» (el mosaico sin guías, en gris suave o negro) y «Para contraluz»
    const principal = () => que === 'contraluz' ? 'contraluz' : que === 'mosaico' ? (st.lamLinea ? 'lamina' : 'calcar') : '';
    const ponerPrincipal = v => { if (v === 'contraluz') que = 'contraluz'; else { que = 'mosaico'; if (v === 'lamina') st.lamLinea = st.lamLinea || 'suave'; else delete st.lamLinea; } st.plantilla = que; guardar(); if (typeof lamPintar === 'function') lamPintar(); pintar(); };
    $('pq-m').onclick = e => { const b = e.target.closest('[data-v]'); if (b) ponerPrincipal(b.dataset.v); };
    // Tamaño de la pieza: al cambiar de modo, el valor nuevo da la misma pieza que había
    const LADOS = ladosPieza(pat);
    const ponerTam = (modo, v) => { st.tam = { modo, v }; delete st.radioMos; guardar(); };
    const valorEn = (modo, M) => modo === 'radio' ? +M.R.toFixed(1) : modo === 'lado' ? +(M.R * LADOS[0]).toFixed(1) : modo === 'columnas' ? Math.max(1, M.cols) : 0;
    const campoTam = () => {
      const M = medidas(pat), t = M.t, col = t.modo === 'columnas'; if (M.obra || t.modo === 'obra') return;   // 3.22: con la obra, el tamaño de la pieza no se elige aquí
      $('pv-f').hidden = t.modo === 'hoja' || t.modo === 'mos';
      $('pv-l').textContent = t.modo === 'radio' ? 'Radio de la circunferencia (cm)' : t.modo === 'lado' ? (LADOS.length > 1 ? `Lado corto del ${pat.pieza} (cm)` : `Lado del ${pat.pieza} (cm)`) : 'Piezas a lo ancho del papel (columnas)';
      Object.assign($('pv'), col ? { min: 1, max: 40, step: 1 } : { min: 0.5, max: 60, step: 0.1 });
      $('pv').value = t.modo === 'hoja' ? '' : col ? Math.max(1, Math.round(+t.v || 1)) : +(+t.v || valorEn(t.modo, M)).toFixed(1);
    };
    $('pt').onclick = e => { const b = e.target.closest('button'); if (!b) return; const M = medidas(pat); ponerTam(b.dataset.v, valorEn(b.dataset.v, M)); campoTam(); pintar(); };
    $('pv').oninput = e => { const v = parseFloat(String(e.target.value).replace(',', '.')); if (!isNaN(v) && v > 0) { ponerTam(medidas(pat).t.modo, v); pintar(); } };
    $('pn').onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; ponerTam('mos', +b.dataset.n); st.tam.f = 1; que = st.plantilla = 'mosaico'; guardar(); campoTam(); pintar(); };
    // 5.7 · Zoom dinámico: un deslizador (y pellizcar la vista) cambia el tamaño de la pieza poco a poco, de la más pequeña
    // razonable a la más grande que cabe entera; guarda el tamaño por el radio (o por el lado, en los alicatados)
    let zoomPend = 0, pinza = null;
    const ponerR = R => {
      const M = medidas(pat), [lo, hi] = zoomLim(M), r = Math.min(hi, Math.max(lo, R)), lado = COL.sinRadio || M.t.modo === 'lado';
      const a1 = x => r > hi - 0.1 ? Math.floor(x * 10 + 1e-9) / 10 : Math.round(x * 10) / 10;   // en el máximo, hacia abajo: que siga cabiendo entera
      ponerTam(lado ? 'lado' : 'radio', a1(lado ? r * LADOS[0] : r));
      if (!zoomPend) zoomPend = requestAnimationFrame(() => { zoomPend = 0; campoTam(); pintar(); });
    };
    $('pz').oninput = e => ponerR(zoomR(medidas(pat), +e.target.value));
    $('pz-menos').onclick = () => ponerR(medidas(pat).R / 1.12);
    $('pz-mas').onclick = () => ponerR(medidas(pat).R * 1.12);
    const vz = $('vista'), dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY), zoomOk = () => { const M = medidas(pat); return M.ok && !M.obra; };
    vz.style.touchAction = 'pan-x pan-y';   // dos dedos sobre la vista: el zoom de la pieza, no el de la página
    vz.addEventListener('touchstart', e => { if (e.touches.length === 2 && zoomOk()) { pinza = { d: dist(e.touches) || 1, R: medidas(pat).R }; e.preventDefault(); } }, { passive: false });
    vz.addEventListener('touchmove', e => { if (pinza && e.touches.length === 2) { e.preventDefault(); ponerR(pinza.R * dist(e.touches) / pinza.d); } }, { passive: false });
    vz.addEventListener('touchend', e => { if (e.touches.length < 2) pinza = null; });
    vz.addEventListener('gesturestart', e => { if (zoomOk()) e.preventDefault(); });
    vz.addEventListener('wheel', e => { if (!e.ctrlKey || !zoomOk()) return; e.preventDefault(); ponerR(medidas(pat).R * Math.exp(-e.deltaY / 150)); }, { passive: false });   // pellizcar en el trackpad del Mac
    $('pt-max').onclick = () => { ponerTam('hoja', 0); campoTam(); pintar(); $('pt').querySelector('[data-v="hoja"]').focus(); };
    if ($('pt-sm')) $('pt-sm').onclick = () => { ponerTam('radio', pat.radio); campoTam(); pintar(); };
    campoTam();
    $('hecho').checked = !!st.enPapel; $('hecho').onchange = e => { st.enPapel = e.target.checked; guardar(); };
    DIBUJO.enlazarPapel(EST, guardar, () => pintar());
    papelesCricut(() => pintar());
    $('pnum-gris').checked = !!EST.numGris; $('pnum-gris').onchange = e => { EST.numGris = e.target.checked; guardar(); pintar(); }; $('pnum-junta').onclick = e => { const b = e.target.closest('[data-j]'); if (!b) return; EST.junta = +b.dataset.j; guardar(); pintar(); };
    $('pq').onclick = e => { const b = e.target.closest('button'); if (b) { que = st.plantilla = b.dataset.v; guardar(); pintar(); } };
    enlazarGiro('pt-giro', pat, () => pintar());
    // 6.6.2 · El borde de las piezas (a trazos) se puede quitar de la vista y de la plantilla; de partida sale, como antes
    const conLazo = () => conLazoPapel(pat) && (que === 'mosaico' || que === 'contraluz' || que === 'numerada');   // 8.2.1: con «Lazo», la plantilla lleva la cinta entrelazada, sin el borde de las piezas
    const conBordes = () => !st.sinBordes && !conLazo();
    $('pt-bordes').checked = !st.sinBordes; $('pt-bordes').onchange = e => { if (e.target.checked) delete st.sinBordes; else st.sinBordes = true; guardar(); pintar(); };
    $('pt-guias').checked = st.guias === true;   // 6.4: de partida, sin marcas (para el compás, no para calcar)
    $('pt-guias').onchange = e => { st.guias = e.target.checked; guardar(); pintar(); };
    function pintar() {
      if (!$('pq-m') || !$('vista')) return;   // 6.4: si ya se ha cambiado de página (un pintado pendiente), nada
      const M = medidas(pat), Q = M.P;
      DIBUJO.pintarPapel(Q); marcarPapelesCricut(Q); resumenCalcar(pat, M); enviarTrazar(pat, M);
      if (document.activeElement !== $('pv')) campoTam();   // 6.6: al cambiar el papel, el campo del tamaño de la pieza se pone al día (antes, hasta recargar)
      $('pq').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === que));
      $('pq-m').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === principal()))); if (!principal()) $('pq-mas').open = true;
      $('pmos').hidden = que !== 'mosaico';
      // 5.7 · Las opciones de la lámina solo con «Lámina final»; las marcas para calcar, solo con «Para calcar»
      { $('gr-f').hidden = !['calcar', 'contraluz'].includes(principal()); const lam = principal() === 'lamina'; $('lam-l').hidden = !lam; const bg = $('lam-l').querySelector('[data-v=""]'); if (bg) bg.hidden = true; $('lam-lista').closest('label').hidden = !lam; $('pt-guias').closest('label').hidden = lam; } $('pmod').hidden = que !== 'modulo'; numeradaUI(pat, M, que);
      if ($('pt-giro')) $('pt-giro').hidden = !!M.obra;
      $('pmos-t').textContent = M.obra ? `La plantilla lleva tu obra a tamaño real: el patrón cortado como en «Empezar» y las líneas de su marco${conBordes() ? '; el borde de cada pieza va a rayas finas' : ''}. Los SVG para Cricut y corte láser llevan también el corte de la obra y su marco.` : M.t.modo === 'mos' ? `La plantilla lleva solo ${(n => n === 1 ? 'la pieza' : `las ${n} piezas`)(bloqueNxN(pat, nDe(M.t)).piezas)} del mosaico de ${nDe(M.t)} × ${nDe(M.t)}, centradas en tu hoja${conBordes() ? '; el borde de cada pieza va a rayas finas' : ''}.` : `La plantilla llena tu hoja con la pieza repetida, del tamaño elegido${conBordes() ? '; el borde de cada pieza va a rayas finas' : ''}.`;
      const mos = que === 'mosaico' || que === 'numerada' || que === 'contraluz', Rd = M.R, ok = M.ok;
      $('pt').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === M.t.modo));
      const nn = M.t.modo === 'mos' ? nDe(M.t) : 0, Bq = nn && bloqueNxN(pat, nn), tamB = Bq ? [(Bq.caja[1] - Bq.caja[0]) * M.R, (Bq.caja[3] - Bq.caja[2]) * M.R] : null;
      $('pn').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === nn));
      $('pt-txt').textContent = !ok ? '' : enObra() ? (() => { const c = x => cm(x).replace(',', '.'), pc = n => n === 1 ? '1 piece' : n + ' pieces';
        return `${nn ? `${nn} × ${nn} mosaic (${pc(Bq.piezas)}): ${c(tamB[0]).replace(' cm', '')} × ${c(tamB[1])}. ` : ''}${COL.sinRadio ? 'Piece: ' : `Radius ${c(M.R)} · `}${LADOS.map((l, i) => (LADOS.length > 1 ? (i ? 'long side ' : 'short side ') : 'side ') + c(l * M.R)).join(' · ')}. ${nn && modo === 'proyecto' ? '' : M.cols && M.filas ? `About ${M.cols} ${M.cols === 1 ? 'column' : 'columns'} and ${M.filas} ${M.filas === 1 ? 'row' : 'rows'} of pieces fit on your paper.${que === 'mosaico' && conBordes() ? ' In the preview, the edge of each piece is a thick dashed line.' : ''}` : 'Not even one whole piece fits on your paper.'}`; })()
        : `${nn ? `Mosaico de ${nn} × ${nn} (${Bq.piezas === 1 ? '1 pieza' : Bq.piezas + ' piezas'}): ${cm(tamB[0]).replace(' cm', '')} × ${cm(tamB[1])}. ` : ''}${COL.sinRadio ? 'Pieza de ' : `Radio ${cm(M.R)} · `}${LADOS.map((l, i) => (LADOS.length > 1 ? (i ? 'lado largo ' : 'lado corto ') : 'lado ') + cm(l * M.R)).join(' · ')}. ${nn && modo === 'proyecto' ? '' : M.cols && M.filas ? `En tu papel caben unas ${M.cols} ${M.cols === 1 ? 'columna' : 'columnas'} y ${M.filas} ${M.filas === 1 ? 'fila' : 'filas'} de piezas.${que === 'mosaico' && conBordes() ? ' En la vista, el borde de cada pieza va a rayas gruesas.' : ''}` : 'En tu papel no cabe ni una pieza entera.'}`;
      if (modo === 'proyecto') pintarRep(pat);
      $('pz-f').hidden = !ok || !!M.obra;
      if (ok && !M.obra) {
        const z = $('pz'), pos = zoomPos(M), [lo, hi] = zoomLim(M);
        if (document.activeElement !== z || Math.abs(+z.value - pos) > 20) z.value = pos;
        z.setAttribute('aria-valuetext', `${tamTxt(pat, M.R, COL.sinRadio ? '' : 'radio ')}${M.cols && M.filas ? tx(` · caben ${M.cols} × ${M.filas} piezas`, ` · ${M.cols} × ${M.filas} pieces fit`) : ''}`);
        const tol = (COL.sinRadio || M.t.modo === 'lado' ? 0.1 / LADOS[0] : 0.1) + 1e-6; $('pz-menos').disabled = M.R <= lo + tol; $('pz-mas').disabled = M.R >= hi - tol;
      }
      $('pt-aviso').hidden = !ok || M.cabe;
      $('pt-aviso-t').textContent = tx(`⚠️ La pieza entera no cabe en este papel: como mucho, ${tamTxt(pat, M.Rmax, 'radio ')}. La plantilla del mosaico sí se puede hacer.`, `⚠️ The whole piece does not fit on this paper: at most, ${repPieza(pat, M.Rmax)}. The mosaic template can still be made.`);
      $('lista').innerHTML = ok ? [
        ['Papel', `${cm(M.w).replace(' cm', '')} × ${cm(M.h)}`],
        ...(mos && nn ? [[`Mosaico de ${nn} × ${nn}`, `${cm(tamB[0]).replace(' cm', '')} × ${cm(tamB[1])}`], ['Mosaico: desde el borde izquierdo', cm((M.w - tamB[0]) / 2)], ['Mosaico: desde el borde de arriba', cm((M.h - tamB[1]) / 2)]] : []),
        ...(mos && nn ? centrosPapel(Bq, M) : []),
        ...(M.obra ? obraFilas(pat, M.obra).filas.slice(1) : []),
        ...(mos && !nn && !giroDe(pat) && !M.obra ? [[COL.sinRadio ? 'La pieza del centro, en el centro del papel' : 'Dónde pinchar el compás: la pieza del centro, en el centro del papel', `${cm(M.cx)} del borde izquierdo · ${cm(M.cy)} del de arriba`], ['De una pieza a la siguiente', `${cm(red(pat).sx * M.R)} a lo ancho · ${cm(red(pat).sy * M.R)} a lo alto${Math.abs(pat.rep.v2.x) > 1e-6 && Math.abs(pat.rep.v1.y) < 1e-6 ? ' (las filas alternas, corridas media pieza)' : ''}`]] : []),
        ...(COL.sinRadio ? [] : [[mos ? 'Radio de la circunferencia de cada pieza' : 'Radio de la circunferencia de partida', cm(Rd)]]),
        ...(mos ? [] : [['Centro: desde el borde izquierdo', cm(M.cx)], ['Centro: desde el borde de arriba', cm(M.cy)]]),
        ...LADOS.map((l, i) => [nombreLado(pat, i, LADOS.length), cm(l * Rd)]),
        ...pat.pasos.flatMap((p, k) => k ? medidasDe(pat, k, M).filter(([a]) => !/^Lado/.test(a)).map(([a, b]) => [`Paso ${k + 1}: ${a.charAt(0).toLowerCase() + a.slice(1)}`, b]) : [])
      ].map(([a, b]) => `<li><span>${a}</span><b${/·/.test(b) ? ' class="largo"' : ''}>${b}</b></li>`).join('') : '<li>El margen es demasiado grande para este papel.</li>';
      const puede = ok && (mos || M.cabe);
      $('pdf').disabled = !puede; DIBUJO.avisoA4(M, puede);
      // Vista del papel a escala
      const g = ok && !mos ? capasPapel(pat, que) : '';
      $('pt-bordes-f').hidden = conLazo();
      const lazoV = ok && (modo === 'proyecto' || conLazo()) ? lazoEnPapel(pat, M, 300 / Math.max(M.w, M.h), que === 'contraluz' && modo !== 'proyecto' ? 1.7 : .9, modo !== 'proyecto' && que === 'numerada') : null;   // 6.6.1: «Lazo», elegido en Empezar. 8.2.1: también en «Pasar al papel»
      if (lazoV) { $('vista').innerHTML = DIBUJO.vistaPapel(M, `Vista del papel ${Q.p === 'medida' ? 'a medida' : Q.p}, terminado como lazo: la cinta entrelazada, que pasa por encima y por debajo en cada cruce; ${tamTxt(pat, Rd, 'radio de cada pieza ')}`, s => {
        let x = ''; const li = (a, b, c, d) => { x += `M${f(a * s)} ${f(b * s)}L${f(c * s)} ${f(d * s)}`; }, trz = at => { const r = x ? `<path d="${x}" fill="none" ${at}/>` : ''; x = ''; return r; };
        let gu = ''; if (modo !== 'proyecto' && que === 'mosaico' && st.guias === true && !st.lamLinea) { let ci = ''; pintarGuias(mosaicoPapel(pat, M, Rd), li, (x, y, r) => { ci += `<circle cx="${f(x * s)}" cy="${f(y * s)}" r="${f(r * s)}"/>`; }); gu = `<g class="guias" fill="none" stroke="#a8742a" stroke-width="1" opacity=".85">${trz('')}${ci}</g>`; }
        if (M.obra) obraMarco(pat, M.obra).lineas.forEach(l => li(...l));
        const N0 = modo !== 'proyecto' && que === 'numerada' ? numerosPapel(pat, M, true, true) : null;   // 8.2.2: la numerada, con la cinta sin número
        return (N0 ? rellenosVista(N0, s) : '') + lazoV + gu + (N0 ? `<g font-family="sans-serif" text-anchor="middle" dominant-baseline="central" fill="#1f1d1a">${N0.nums.map(q => numVista(q, s)).join('')}</g>` : '') + trz('stroke="#1f1d1a" stroke-width="1"'); }); return; }
      $('vista').innerHTML = DIBUJO.vistaPapel(M, `Vista del papel ${Q.p === 'medida' ? 'a medida' : Q.p}, ${mos ? `con ${nn ? `un mosaico de ${nn} × ${nn} (${Bq.piezas === 1 ? '1 pieza' : Bq.piezas + ' piezas'})` : M.obra ? 'tu obra' : 'el mosaico repetido'}${giroDe(pat) && !M.obra ? `, girado ${textoGiro(giroDe(pat))}` : ''}; ${tamTxt(pat, Rd, 'radio de cada pieza ')}` : COL.sinRadio ? `con la ${tamTxt(pat, M.R)}` : `con la circunferencia de radio ${cm(M.R)}`}`, s => {
        const cx = M.cx * s, cy = M.cy * s, R = M.R * s;
        if (ok && mos) {
          const T = mosaicoPapel(pat, M, Rd), mc = ((L4) => L4.length ? `<path d="${L4.map(([a, b, c, d]) => `M${f(a * s)} ${f(b * s)}L${f(c * s)} ${f(d * s)}`).join('')}" fill="none" stroke="#1f1d1a" stroke-width="1"/>` : '')(T.marco || []), lnP = (rs, at) => rs.length ? `<path d="${rs.map(r => `M${f(r[0].x * s)} ${f(r[0].y * s)}L${f(r[1].x * s)} ${f(r[1].y * s)}`).join('')}" fill="none" ${at}/>` : '', ln = (r, a) => `<line x1="${f(r[0].x * s)}" y1="${f(r[0].y * s)}" x2="${f(r[1].x * s)}" y2="${f(r[1].y * s)}" ${a}/>`;
          let gu = ''; if (st.guias === true) pintarGuias(T, (a, b, c, d) => { gu += `<line x1="${f(a * s)}" y1="${f(b * s)}" x2="${f(c * s)}" y2="${f(d * s)}"/>`; }, (x, y, r) => { gu += `<circle cx="${f(x * s)}" cy="${f(y * s)}" r="${f(r * s)}"/>`; });
          if (que === 'contraluz') return lnP(T.tinta, 'stroke="#000" stroke-width="1.7" stroke-linecap="round"') + mc;
          if (que === 'numerada') { const N0 = numerosPapel(pat, M, false, true), J = juntaVista(N0, s); return rellenosVista(N0, s) + (J || lnP(T.tinta, 'stroke="#1f1d1a" stroke-width=".8" stroke-linecap="round"')) + `<g font-family="sans-serif" text-anchor="middle" dominant-baseline="central" fill="#1f1d1a">${N0.nums.map(q => numVista(q, s)).join('')}</g>` + mc; }
          // 3.17: el borde de cada pieza, grueso y a trazos (se distingue por grosor, no por color); las cruces, finas y por debajo
          return (gu ? `<g class="guias" fill="none" stroke="#a8742a" stroke-width="1" opacity=".85">${gu}</g>` : '') + lnP(T.tinta, 'stroke="#1f1d1a" stroke-width=".8" stroke-linecap="round"') + (conBordes() ? T.bordes : []).map(r => ln(r, 'class="borde-pieza" stroke="#57514a" stroke-width="2.2" stroke-dasharray="6 3.5" stroke-linecap="butt"')).join('') + mc;
        }
        if (!ok) return '';
        return `<g transform="translate(${cx} ${cy}) scale(${R})" style="--d-cons:#a39d91;--d-tinta:#1f1d1a" class="dib">${g}</g>
        <path d="M${cx - 6} ${cy}h12M${cx} ${cy - 6}v12" stroke="#a8742a" stroke-width="1.5"/>` + DIBUJO.radioEnVista(cx, cy, R, `R ${cm(M.R)}`);
      });
    }
    repintarEmpezar = modo === 'proyecto' ? pintar : null;   // 6.6.1: al elegir alicatado o lazo en Empezar, la vista se vuelve a pintar
    // La plantilla, en cm del papel: el mosaico repetido o la pieza en el centro
    function dibujar(doc, M) {
      if (que === 'numerada') {
        // Solo las líneas finales, en gris claro, y el número del color en cada pieza; la leyenda en el margen de abajo
        const T = mosaicoPapel(pat, M, M.R), N = numerosPapel(pat, M, conLazo(), true);
        rellenosPDF(doc, N);
        if (conLazo()) lazoAlDoc(doc, pat, M, EST.numGris ? 0.1 : 0.55, 0.2);
        else if (!juntaPDF(doc, N)) T.tinta.forEach(([a, b]) => doc.linea(a.x, a.y, b.x, b.y, EST.numGris ? 0.1 : 0.55, 0.2));
        N.nums.forEach(q => doc.texto(q.x - 0.0098 * q.pt * String(q.n).length, q.y + 0.0123 * q.pt, String(q.n), q.pt, numG(q)));
        (T.marco || []).forEach(([a, b, c, d]) => doc.linea(a, b, c, d, 0.35, 0.3));
        leyendaPDF(doc, M, N.ley);
        return;
      }
      if (que === 'contraluz') {
        // 5.7 · Para contraluz: solo las líneas finales, negras y gruesas, el marco, y las cruces de registro en el margen
        const T = mosaicoPapel(pat, M, M.R);
        if (conLazo()) lazoAlDoc(doc, pat, M, 0, grosorCalcar() + 0.1); else T.tinta.forEach(([a, b]) => doc.linea(a.x, a.y, b.x, b.y, 0, grosorCalcar() + 0.1));
        (T.marco || []).forEach(([a, b, c, d]) => doc.linea(a, b, c, d, 0, 0.5));
        registro(doc, M);
        return;
      }
      if (que === 'mosaico') {
        const T = mosaicoPapel(pat, M, M.R);
        if (conBordes()) T.bordes.forEach(([a, b]) => doc.linea(a.x, a.y, b.x, b.y, 0.75, 0.15, [1.5, 1.5]));   // 6.6.2: si no se quitó en Empezar
        // 3.14 · Lámina para pintar: línea negra o gris suave (casi desaparece bajo la acuarela) y, si hay colores, la lista de pinturas
        // 6.4 · «Para calcar»: las líneas en negro, con el grosor elegido; las marcas (si se piden), en gris claro y finas, y las cruces de registro
        const gl = st.lamLinea === 'negra' ? 0 : st.lamLinea === 'suave' ? 0.7 : 0, wl = st.lamLinea === 'suave' ? 0.2 : st.lamLinea ? 0.35 : grosorCalcar();
        if (conLazo()) lazoAlDoc(doc, pat, M, gl, wl);
        if (st.guias === true && !st.lamLinea) pintarGuias(T, (a, b, c, d) => doc.linea(a, b, c, d, 0.65, 0.15), (x, y, r) => doc.circulo(x, y, r, 0.65, 0.15));
        if (!conLazo()) T.tinta.forEach(([a, b]) => doc.linea(a.x, a.y, b.x, b.y, gl, wl));
        if (st.lamLista) leyendaPDF(doc, M, leyenda(st.colores));
        if (!st.lamLinea) registro(doc, M);
        (T.marco || []).forEach(([a, b, c, d]) => doc.linea(a, b, c, d, gl, wl));
        return;
      }
      if (que === 'modulo') {
        // El módulo a tamaño real, con la pieza a puntos y la cruz del centro (alrededor de la que se gira)
        const X = p => M.cx + p.x * M.R, Y = p => M.cy - p.y * M.R, FMp = MODULOS.formacion(pat), mv = MDp.minimo.v;
        CARAS.segsDe(pat.borde).forEach(([a, b]) => doc.linea(X(a), Y(a), X(b), Y(b), 0.75, 0.15, [0.4, 1]));
        mv.forEach((a, i) => { const b = mv[(i + 1) % mv.length]; doc.linea(X(a), Y(a), X(b), Y(b), 0.45, 0.25, [1.5, 1]); });
        FMp.tinta.forEach(([a, b]) => doc.linea(X(a), Y(a), X(b), Y(b), 0, 0.4));
        doc.linea(M.cx - 0.5, M.cy, M.cx + 0.5, M.cy, 0, 0.3); doc.linea(M.cx, M.cy - 0.5, M.cx, M.cy + 0.5, 0, 0.3);
        doc.texto(M.cx + 0.6, M.cy + 0.9, 'centro de la pieza', 8, 0.3);
        doc.texto(M.m + 0.2, M.m + 0.6, `Módulo: ${MDp.minimo.frac === 2 ? 'media pieza' : `1/${MDp.minimo.frac} de la pieza`} (${MDp.minimo.ops.length} copias forman la pieza).`, 9, 0.25);
        doc.texto(M.m + 0.2, M.m + 1.1, 'Cálcalo y gíralo o dale la vuelta alrededor de la cruz.', 9, 0.25);
        return;
      }
      const X = p => M.cx + p.x * M.R, Y = p => M.cy - p.y * M.R, poner = (e, g, w) => DIBUJO.poner(doc, e, X, Y, M.R, g, w), ps = pat.pasos;
      if (que === 'lapiz') ps.forEach(p => (p.cons || []).forEach(e => poner(e, 0.6, 0.2)));
      else { (ps[0].cons || []).forEach(e => poner(e, 0.8, 0.15)); CARAS.segsDe(pat.borde).forEach(([a, b]) => doc.linea(X(a), Y(a), X(b), Y(b), 0.6, 0.15, [1.5, 1.5])); ps.forEach(p => (p.tinta || []).forEach(e => poner(e, 0.6, 0.35))); }
      doc.linea(M.cx - 0.3, M.cy, M.cx + 0.3, M.cy, 0, 0.3); doc.linea(M.cx, M.cy - 0.3, M.cx, M.cy + 0.3, 0, 0.3);
    }
    const titulo = M => que === 'contraluz' ? `${pat.nombre} · ${tx('para contraluz', 'against the light')}, ${tamTxt(pat, M.R)} · ${COL.credito(pat)}` : que === 'numerada' ? `${pat.nombre} · numerada para pintar, ${tamTxt(pat, M.R)} · ${COL.credito(pat)}` : que === 'modulo' ? `${pat.nombre} · módulo para calcar, ${tamTxt(pat, M.R)} · ${COL.credito(pat)}` : que === 'mosaico' ? `${pat.nombre} · ${conLazo() ? tx('lazo', 'interlace') : 'mosaico'}${M.t.modo === 'mos' ? ` de ${nDe(M.t)} × ${nDe(M.t)}` : ''}, ${tamTxt(pat, M.R)} · ${COL.credito(pat)}` : `${pat.nombre} · radio ${cm(M.R)} · ${COL.credito(pat)}`;
    const nombre = M => `${que === 'contraluz' ? 'contraluz' : que === 'numerada' ? 'numerada' : que === 'modulo' ? 'modulo' : que === 'mosaico' ? (conLazo() ? 'lazo' : 'mosaico') + (M.t.modo === 'mos' ? `-${nDe(M.t)}x${nDe(M.t)}` : '') : 'pieza'}-${pat.id}-${M.P.p}`;
    const hacer = async a4 => {
      const M = medidas(pat);
      if (que !== 'mosaico' && que !== 'numerada' && que !== 'contraluz' && !M.cabe) { $('pdf-msg').textContent = 'La pieza no cabe en este papel.'; return; }
      $('pdf-msg').textContent = await DIBUJO.entregar((a4 ? DIBUJO.pdfA4 : DIBUJO.pdfPapel)(M, doc => dibujar(st.espejo ? espejoDoc(doc, M.w) : doc, M), titulo(M)), `${nombre(M)}${a4 ? '-hojas-A4' : ''}${st.espejo ? '-espejo' : ''}.pdf`);
    };
    $('pdf').onclick = () => hacer(false); $('pdf-a4').onclick = () => hacer(true);
    // 3.42 · La misma plantilla en la pantalla, a tamaño real (mesa de luz), y una hoja A4 para practicar antes de la buena
    $('pdf').parentElement.insertAdjacentHTML('beforeend', `<button id="pdf-pr">✏️ ${tx('Hoja de práctica (A4)', 'Practice sheet (A4)')}</button>`);
    // 5.7 · La mesa de luz con «Solo las líneas finales» y paso a paso (en la hoja: cada paso en todas las piezas)
    const hojaQ = () => que === 'mosaico' || que === 'numerada' || que === 'contraluz';
    const finalesM = (d, M) => { if (hojaQ()) { const T = mosaicoPapel(pat, M, M.R); if (conLazo()) lazoAlDoc(d, pat, M, 0, 0.45); else T.tinta.forEach(([a, b]) => d.linea(a.x, a.y, b.x, b.y, 0, 0.45)); (T.marco || []).forEach(([a, b, c, e]) => d.linea(a, b, c, e, 0, 0.4)); } else pat.pasos.forEach(p => (p.tinta || []).forEach(e => DIBUJO.poner(d, e, q => M.cx + q.x * M.R, q => M.cy - q.y * M.R, M.R, 0, 0.45))); };
    const luz = () => { const M = medidas(pat); if (!hojaQ() && !M.cabe) { $('pdf-msg').textContent = tx('La pieza no cabe en este papel.', 'The piece does not fit on this paper.'); return tx('La pieza no cabe en este papel.', 'The piece does not fit on this paper.'); } if (!M.ok) return; const fin = d => finalesM(d, M); TERMINAR.mesaLuz({ id: idMesa(M), titulo: titulo(M), w: M.w, h: M.h, dibujar: d => dibujar(d, M), finales: que === 'modulo' ? null : fin, pasos: que === 'modulo' ? null : pasosMesa(pat, M, hojaQ(), fin) || pasosRed(M, fin), zonas: zonasMesa(M), alCerrar: () => H.refrescar && H.refrescar(), alTerminar: () => H.comprobar && H.comprobar() }); };
    // 6.4 · Zonas de n × n piezas alrededor de la pieza del centro (en el mosaico que llena la hoja, sin girar)
    const zonasMesa = M => { if (!hojaQ() || M.obra || M.t.modo === 'mos' || giroDe(pat)) return null; const r = red(pat), sx = r.sx * M.R, sy = r.sy * M.R, Z = [];
      for (const n of [1, 3, 5]) { const w = n * sx, h = n * sy; if (w > M.w - 2 * M.m + 0.01 || h > M.h - 2 * M.m + 0.01) break; Z.push({ nombre: n === 1 ? tx('Una pieza', 'One piece') : tx(`Un bloque de ${n} × ${n} piezas`, `A block of ${n} × ${n} pieces`), caja: { x0: M.cx - w / 2, y0: M.cy - h / 2, x1: M.cx + w / 2, y1: M.cy + h / 2 } }); }
      return Z.length ? Z : null; };
    // Sin pasos con compás (los alicatados, que se trazan con los del libro en Trazar): primero la red de las piezas y luego las líneas finales
    // 6.4 · Y entre medias, las rectas de una dirección cada vez (con la regla, sin girarla), si el dibujo las tiene
    // 8.2.1: con «Lazo» en un alicatado de cinta doble, esas rectas son los dos bordes de la cinta
    const rectasHoja = (M, T) => conLazo() ? lineasLazo(pat, M).map(([a, b, c, d]) => [GEO.P(a, b), GEO.P(c, d)]) : T.tinta;
    const pasosRed = (M, fin) => { if (!hojaQ()) return null; const T = mosaicoPapel(pat, M, M.R), FD = familiasDir(rectasHoja(M, T)) || [];
      const titulos = [tx('Paso 1: la red de las piezas (sus bordes), a lápiz y muy suave', 'Step 1: the grid of pieces (their edges), in light pencil'), ...FD.map((f, i) => tx(`Paso ${i + 2}: ${nombreDir(f.ang)}${f.ang === null ? '' : ', con la regla sin girarla'}`, `Step ${i + 2}: ${nombreDir(f.ang)}${f.ang === null ? '' : ', with the ruler without turning it'}`)), tx('Las líneas finales', 'The final lines')];
      return { titulos, dibujar: (d, k, est) => {
        if (k === 0) { T.bordes.forEach(([a, b]) => d.linea(a.x, a.y, b.x, b.y, 0, 0.3)); return; }
        if (d.estilo) d.estilo({ grueso: 1, negro: false }); T.bordes.forEach(([a, b]) => d.linea(a.x, a.y, b.x, b.y, 0.62, 0.2));
        if (k > FD.length) { if (d.estilo) d.estilo(est); fin(d); return; }
        for (let j = 0; j < k - 1; j++) FD[j].s.forEach(([a, b]) => d.linea(a.x, a.y, b.x, b.y, 0.62, 0.2));
        if (d.estilo) d.estilo(est); FD[k - 1].s.forEach(([a, b]) => d.linea(a.x, a.y, b.x, b.y, 0, 0.45)); } }; };
    $('pdf-luz').onclick = luz;
    H.luz = luz;
    const bajar = async v => { ponerPrincipal(v); const M = medidas(pat); if (!M.ok) return tx('El margen es demasiado grande para este papel.', 'The margin is too large for this paper.'); return DIBUJO.entregar(DIBUJO.pdfPapel(M, doc => dibujar(st.espejo ? espejoDoc(doc, M.w) : doc, M), titulo(M)), `${nombre(M)}${st.espejo ? '-espejo' : ''}.pdf`); };
    // 6.4 · Elegir el método pone su plantilla; lo que lleva calcado la mesa de luz; la caja de lo dibujado (medidas de control)
    H.elegir = v => { if (v === 'calcar' && principal() === 'calcar') return; if (v === 'contraluz' && que === 'contraluz') return; ponerPrincipal(v); };
    const idMesa = M => `${pat.id}-${que}${conLazo() ? '-lazo' : ''}-${M.P.p}`;
    H.progreso = () => { const M = medidas(pat); return M.ok ? TERMINAR.progreso(idMesa(M)) : null; };
    H.caja = () => { const M = medidas(pat); if (!M.ok) return null; const d = TERMINAR.docSVG(M.w, M.h); finalesM(d, M); return d.caja(); };
    $('pq-esp').checked = !!st.espejo; $('pq-esp').onchange = e => { st.espejo = e.target.checked; guardar(); };
    H.contraluz = () => bajar('contraluz'); H.calcar = () => bajar('calcar');
    H.svg = () => $('svg-rot').click();
    $('pdf-pr').onclick = async () => { $('pdf-msg').textContent = await DIBUJO.entregar(hojaPractica(pat), `practica-${pat.id}.pdf`); };
    // Rotulador para Cricut (3.8): el mosaico de la plantilla, solo líneas, en mm y con el tamaño del papel
    $('svg-rot').onclick = async () => {
      const M = medidas(pat); if (!M.ok) { $('pdf-msg').textContent = 'El margen es demasiado grande para este papel.'; return; }
      $('pdf-msg').textContent = await DIBUJO.entregar(new Blob([svgRotulador(pat, M, !!st.rotEje)], { type: 'image/svg+xml' }), `rotulador-${pat.id}-${M.P.p}.svg`);
    };
    // 3.14 · Lámina y corte láser (como en Mosaicos)
    const lamPintar = () => $('lam-l').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === (st.lamLinea || '')));
    $('lam-l').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; st.lamLinea = b.dataset.v || undefined; guardar(); lamPintar(); pintar(); };
    $('lam-lista').checked = !!st.lamLista; $('lam-lista').onchange = e => { st.lamLista = e.target.checked; guardar(); };
    lamPintar();
    for (const [id, modo] of [['svg-las', 'piezas'], ['svg-cel', 'celosia']]) $(id).onclick = async () => {
      const M = medidas(pat); if (!M.ok) { $('pdf-msg').textContent = 'El margen es demasiado grande para este papel.'; return; }
      $('pdf-msg').textContent = await DIBUJO.entregar(new Blob([svgLaser(pat, M, modo)], { type: 'image/svg+xml' }), `laser-${modo}-${pat.id}-${M.P.p}.svg`);
    };
    if ($('rot-eje')) { $('rot-eje').checked = !!st.rotEje; $('rot-eje').onchange = e => { st.rotEje = e.target.checked; guardar(); }; }
    // Marcapáginas (3.10)
    if ($('marca-tarj')) {
      const mpA = () => +(st.mpa || 1), mpC = () => +(st.mpc || 1.5);
      const pintarMarca = () => {
        for (const [id, v] of [['mp-a', mpA()], ['mp-c', mpC()]]) $(id).querySelectorAll('button').forEach(b => { const on = +b.dataset.v === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
        const R = svgMarca(pat, mpA(), mpC(), true); $('mp-vista').innerHTML = R.svg;
        $('mp-info').textContent = (R.n < 20 ? '⚠️ Con este tamaño las piezas salen demasiado pequeñas para cortarlas: elige «Grande». ' : '') + `4,5 × 15 cm · ${R.n} huecos para cortar · cinta de ${String(+(mpC() / 10).toFixed(2)).replace('.', ',')} cm. Los huecos demasiado pequeños o estrechos para la cuchilla no se cortan.`;
      };
      $('mp-a').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; st.mpa = b.dataset.v; guardar(); pintarMarca(); };
      $('mp-c').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; st.mpc = b.dataset.v; guardar(); pintarMarca(); };
      $('mp-svg').onclick = async () => { $('mp-msg').textContent = await DIBUJO.entregar(new Blob([svgMarca(pat, mpA(), mpC(), false).svg], { type: 'image/svg+xml' }), `marcapaginas-${pat.id}.svg`); };
      pintarMarca();
    }
    pintar();
    if (H.refrescar) H.refrescar(); if (H.control) H.control();
    // 3.14 · Compara tu dibujo (en Calcar): la foto del papel contra las líneas del mosaico de la plantilla
    if (modo !== 'proyecto' && typeof COMPARAR !== 'undefined') { const pn = $('etapa').querySelector('.panel') || $('etapa'); pn.insertAdjacentHTML('beforeend', COMPARAR.tarjeta());
      COMPARAR.enlazar({ get w() { return medidas(pat).w; }, get h() { return medidas(pat).h; }, segs: () => { const M = medidas(pat); return rectasHoja(M, mosaicoPapel(pat, M, M.R)); } }); }
  }
  // ---- 4.0 · Paquete para vender (Etsy): un ZIP con la lámina en A4 y Carta, la numerada (si hay colores), los SVG para Cricut y
  // corte láser, el marcapáginas, dos imágenes para el anuncio (2000 px) y un LEEME con instrucciones y licencia en castellano e inglés.
  // Usa el tamaño de pieza elegido en Calcar; con el plan de obra, la hoja de la obra (un solo papel).
  const ETSY_FIRMA = 'Estudio Otto · Almería';
  const ETSY_PAPELES = [['A4', 'A4', 21, 29.7], ['Carta', 'US Letter', 21.59, 27.94]];
  const etsyFirma = () => (String(EST.etsyFirma == null ? ETSY_FIRMA : EST.etsyFirma).trim() || ETSY_FIRMA).slice(0, 60);
  function tarjetaEtsy(pat) {
    const lic = EST.etsyLic === 'comercial' ? 'comercial' : 'personal';
    return `<section class="tarj" id="etsy-tarj"><h2 style="margin-top:0">${tx('Paquete para vender (Etsy)', 'Pack to sell (Etsy)')}</h2>
            <p class="muted" style="margin:0">${tx('Un archivo ZIP listo para venderlo como descarga digital: la lámina para pintar en A4 y en Carta (EE. UU.), la numerada si ya has elegido colores, los SVG para Cricut y corte láser, el marcapáginas, dos imágenes de 2000 px para el anuncio y un LEEME con las instrucciones y la licencia, en castellano e inglés. Lleva la pieza del tamaño elegido arriba.', 'A ZIP file ready to sell as a digital download: the colouring sheet in A4 and US Letter, the paint-by-number sheet if you have chosen colours, the SVG files for Cricut and laser cutting, the bookmark, two 2000 px images for the listing and a README with instructions and licence, in Spanish and English. It uses the piece size chosen above.')}</p>
            <label class="campo mt"><span>${tx('Firma (va en las láminas y en el LEEME)', 'Signature (on the sheets and the README)')}</span><input type="text" id="etsy-firma" maxlength="60" autocomplete="off" value="${esc(etsyFirma())}"></label>
            <p style="margin:12px 0 4px" id="etsy-lic-l">${tx('Licencia para el comprador', 'Licence for the buyer')}</p>
            <div class="ops" role="group" aria-labelledby="etsy-lic-l" id="etsy-lic"><button data-v="personal" aria-pressed="${lic === 'personal'}">${tx('Solo uso personal', 'Personal use only')}</button><button data-v="comercial" aria-pressed="${lic === 'comercial'}">${tx('Personal y venta de objetos hechos a mano', 'Personal and sale of handmade items')}</button></div>
            <p class="muted" style="margin:10px 0 0">⚖️ ${tx('Antes de ponerlo a la venta, comprueba que puedes vender este diseño. Origen:', 'Before you list it, check that you may sell this design. Source:')} <span translate="no">${esc(COL.credito(pat))}</span>.</p>
            <div class="ops mt"><button class="prim" id="etsy-zip">${tx('Descargar el paquete (ZIP)', 'Download the pack (ZIP)')}</button></div>
            <p class="muted" id="etsy-msg" role="status" style="margin:6px 0 0"></p></section>`;
  }
  // El papel del paquete: la pieza del tamaño elegido, en una hoja de w × h cm con 1,5 cm de margen y el mosaico repetido llenándola
  function etsyMedidas(pat, M0, w, h) {
    if (suelto(pat)) { const m = 1.5, R = (Math.min(w, h) - 2 * m) / 2 / 1.1; return { w, h, m, R, Rmax: R, t: { modo: 'radio', v: R }, cabe: true, cols: 0, filas: 0, ok: true, cx: w / 2, cy: h / 2, P: { p: 'medida', o: 'v', w, h, m } }; }   // 8.2.3: una estrella suelta, lo más grande que cabe
    const m = 1.5, uw = w - 2 * m, uh = h - 2 * m, { sx, sy } = red(pat);
    return medidasCon(pat, { modo: 'radio', v: M0.R }, w, h, m, uw, uh, Math.min(uw, uh) / 2 / pat.vista, { p: 'medida', o: 'v', w, h, m }, sx, sy);
  }
  // 8.2.3 · Las líneas finales de la hoja o de la obra, en cm, sin el marco: con «Lazo», los dos bordes de la cinta. También en las estrellas sueltas
  function lineasFinales(pat, M) {
    if (conLazoPapel(pat, true)) return lineasLazo(pat, M);
    if (!suelto(pat)) return mosaicoPapel(pat, M, M.R).tinta.map(([a, b]) => [a.x, a.y, b.x, b.y]);
    const d = docLineas(); pat.pasos.forEach(p => (p.tinta || []).forEach(e => DIBUJO.poner(d, e, q => M.cx + q.x * M.R, q => M.cy - q.y * M.R, M.R, 0, 0.3)));
    return d.L.concat(d.C.flatMap(([x, y, r]) => Array.from({ length: 144 }, (_, i) => [i, i + 1].flatMap(k => [x + r * Math.cos(k * Math.PI / 72), y + r * Math.sin(k * Math.PI / 72)]))));
  }
  const marcoFinal = (pat, M) => M.obra ? obraMarco(pat, M.obra).lineas : [];
  // La celosía de una estrella suelta: cada pieza encogida 1 mm y un aro alrededor
  const svgCelosiaSuelta = (pat, M) => { const mm = v => (v * 10).toFixed(2), a = v => 'M' + v.map(([x, y]) => mm(x) + ',' + mm(y)).join('L') + 'Z', en = (v, k = 1) => { const q = v.map(p => [M.cx + p.x * M.R * k, M.cy - p.y * M.R * k]); return areaPol(q) < 0 ? q.reverse() : q; }, { caras } = CARAS.calcular(pat);
    const pts = caras.flatMap(c => c.v), rm = Math.max(...pts.map(p => Math.hypot(p.x, p.y))), fuera = pat.marco === 'hexagono' && pat.cintaTrazado ? geoCinta(pat).borde.v : Array.from({ length: 144 }, (_, i) => GEO.P(rm * Math.cos(i * Math.PI / 72), rm * Math.sin(i * Math.PI / 72)));
    return SVG_PIE(M, pat, mm, [a(en(fuera, 1 + 0.2 / M.R)), ...caras.flatMap(c => encogerPartes(en(c.v), 0.1)).filter(q => q.length > 2 && Math.abs(areaPol(q)) >= 0.01).map(a)], 'Corte láser · celosía · ', EST_LAS); };
  // La lámina para pintar: solo las líneas finales del mosaico, en gris, con su marco (como la plantilla «Mosaico repetido» sin guías)
  const etsyLamina = (pat, M, titulo) => DIBUJO.pdfPapel(M, doc => { [...lineasFinales(pat, M), ...marcoFinal(pat, M)].forEach(([a, b, c, d]) => doc.linea(a, b, c, d, 0.35, 0.3)); }, titulo);
  // La numerada para pintar: líneas en gris claro, el número del color en cada pieza y la leyenda abajo
  const etsyNumerada = (pat, M, titulo) => DIBUJO.pdfPapel(M, doc => {
    const lz = conLazoPapel(pat, true), N = numerosPapel(pat, M, lz, true); rellenosPDF(doc, N);
    if (lz || !juntaPDF(doc, N)) lineasFinales(pat, M).forEach(([a, b, c, d]) => doc.linea(a, b, c, d, EST.numGris ? 0.1 : 0.55, 0.2));
    N.nums.forEach(q => doc.texto(q.x - 0.0098 * q.pt * String(q.n).length, q.y + 0.0123 * q.pt, String(q.n), q.pt, numG(q)));
    marcoFinal(pat, M).forEach(([a, b, c, d]) => doc.linea(a, b, c, d, 0.35, 0.3)); leyendaPDF(doc, M, N.ley);
  }, titulo);
  // Las imágenes del anuncio: la lámina con tus colores (o solo las líneas, si aún no hay colores), entera y en un cuadrado del centro
  function etsyImagenes(pat, M) {
    const st = PP(pat.id), hay = leyenda(st.colores).length > 0, [x0, x1, y0, y1] = zonaCorte(M);
    const lado = Math.min(x1 - x0, y1 - y0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, lz = conLazoPapel(pat, true);
    // 8.2.3 · Con «Lazo» y colores: la obra, como en Terminar; una hoja, las piezas con la cinta encima, de su color
    if (lz && hay) {
      const G = M.obra, R = M.R, S = G && obraSVG(pat, G, true, { suf: 'et' }), C = !G && !suelto(pat) && cortePapel(pat, true, M), k = C && C.caja, h = k && Math.max(...k.map(Math.abs)), Z = !G && zonaLazo(pat, M);
      const H = !G && !suelto(pat) && !cintaDoble(pat) && cintaHoja(pat, M), ox = suelto(pat) ? M.cx : k ? M.w / 2 - (k[0] + k[1]) / 2 * R : 0, oy = suelto(pat) ? M.cy : k ? M.h / 2 + (k[2] + k[3]) / 2 * R : 0;
      const dib = G ? '' : suelto(pat) ? svgSuelto(pat, st.colores, st.lineas, -1) : gGiro(C.g, svgColor(pat, st.colores, st.lineas, -1, h, null, true)) + (H ? cintaPintada(pat, H.geo, H.ancho) : '');
      const cuerpo = G ? S.cuerpo : `<defs><clipPath id="etsy-c">${Z.map(P => `<polygon points="${P.map(p => f(p.x) + ',' + f(p.y)).join(' ')}"/>`).join('')}</clipPath></defs><g clip-path="url(#etsy-c)"><g transform="translate(${ox.toFixed(4)} ${oy.toFixed(4)}) scale(${R.toFixed(5)})">${dib}</g></g>`;
      const vb = (a, b, w, v) => G ? [S.x0 + a / R, S.y0 + b / R, w / R, v / R].map(q => q.toFixed(4)).join(' ') : [a, b, w, v].map(q => q.toFixed(4)).join(' '), op = { trazo: G ? S.trazo : 0.045 / R };
      return { hay, entera: DIBUJO.imagen(cuerpo, vb(0, 0, M.w, M.h), op), cuadrada: DIBUJO.imagen(cuerpo, vb(cx - lado / 2, cy - lado / 2, lado, lado), op) };
    }
    let pz = '';
    if (hay) { const N = numerosPapel(pat, M.obra ? M : Object.assign({}, M, { m: -4 * M.R })); pz = N.nums.filter(q => q.poli).map(q => `<path d="M${q.poli.map(p => f(p.x) + ' ' + f(p.y)).join('L')}Z" fill="${q.h}" stroke="${q.h}" stroke-width="0.02"/>`).join(''); }
    const ln = [...lineasFinales(pat, M), ...marcoFinal(pat, M)].map(([a, b, c, d]) => `M${f(a)} ${f(b)}L${f(c)} ${f(d)}`).join('');
    const cuerpo = `<defs><clipPath id="etsy-c"><rect x="${f(x0)}" y="${f(y0)}" width="${f(x1 - x0)}" height="${f(y1 - y0)}"/></clipPath></defs><g clip-path="url(#etsy-c)">${pz}</g><path d="${ln}" fill="none" stroke="#1f1d1a" stroke-width="${hay ? 0.045 : 0.035}" stroke-linecap="round" stroke-linejoin="round"/>`;
    return { hay, entera: DIBUJO.imagen(cuerpo, `0 0 ${f(M.w)} ${f(M.h)}`), cuadrada: DIBUJO.imagen(cuerpo, `${f(cx - lado / 2)} ${f(cy - lado / 2)} ${f(lado)} ${f(lado)}`) };
  }
  function etsyLeeme(pat, M, arch, o) {
    const pieza = tamTxt(pat, M.R), lic = o.lic === 'comercial', año = new Date().getFullYear();
    return [`${pat.nombre} — ${COL.nombre}`, o.firma, '',
      'CONTENIDO', ...arch.map(a => `- ${a[0]}: ${a[1]}`), '',
      'CONTENTS', ...arch.map(a => `- ${a[0]}: ${a[2]}`), '',
      `CÓMO IMPRIMIR: imprime los PDF al 100 % («Tamaño real»), sin «Ajustar a la página». Comprueba la medida con la raya de 5 cm del pie. La lámina lleva el mosaico a tamaño real (${pieza}). Para acuarela, imprime en papel de 200 g o más si tu impresora lo admite, o calca la lámina.`,
      `HOW TO PRINT: print the PDF files at 100% ("Actual size"), not "Fit to page". Check the scale with the 5 cm ruler at the bottom. The sheet shows the pattern at full size (${pieza.replace('radio de la pieza', 'piece radius').replace('pieza de', 'piece').replace('de lado', 'side')}). For watercolour, print on 200 gsm paper or heavier if your printer allows it, or trace the sheet.`, '',
      'CRICUT: en Design Space, Subir › Subir imagen › elige el SVG. Para dibujar con rotulador, pon las capas en «Dibujar». Para cortar, usa el SVG de corte. Los SVG ya están a tamaño real (en mm): no cambies su tamaño.',
      'CRICUT: in Design Space, Upload › Upload image › choose the SVG. To draw with a pen, set the layers to "Draw". To cut, use the cutting SVG. The SVG files are already at full size (in mm): do not resize them.', '',
      'CORTE LÁSER: el SVG de corte va en rojo, con línea de 0,1 mm, en milímetros. Prueba antes en un trozo del material.',
      'LASER CUTTING: the cutting SVG is in red, with a 0.1 mm line, in millimetres. Test on a scrap of the material first.', '',
      'LICENCIA', lic
        ? 'Puedes usar estos archivos para ti y vender los objetos que hagas a mano con ellos (impresos, pintados, cortados o grabados). No puedes revender, compartir ni distribuir los archivos, ni completos ni modificados, en digital.'
        : 'Solo para uso personal. No puedes revender, compartir ni distribuir los archivos, ni completos ni modificados, ni vender lo que hagas con ellos.',
      'LICENCE', lic
        ? 'You may use these files for yourself and sell the items you make by hand with them (printed, painted, cut or engraved). You may not resell, share or distribute the files, whole or modified, in digital form.'
        : 'Personal use only. You may not resell, share or distribute the files, whole or modified, or sell what you make with them.', '',
      `Origen del diseño / Design source: ${COL.credito(pat)}.`,
      `© ${año} ${o.firma}.`, ''].join('\r\n');
  }
  async function paqueteEtsy(pat) {
    const M0 = medidas(pat); if (!M0.ok) throw new Error(tx('El margen es demasiado grande para este papel.', 'The margin is too large for this paper.'));
    const o = { firma: etsyFirma(), lic: EST.etsyLic === 'comercial' ? 'comercial' : 'personal' }, st = PP(pat.id), hay = leyenda(st.colores).length > 0;
    const titulo = `${pat.nombre} · ${o.firma}`, out = [], arch = [], poner = (nombre, datos, es, en) => { out.push({ nombre, datos }); arch.push([nombre, es, en]); };
    const papeles = M0.obra ? [['obra', 'tu obra', 'your artwork', M0]] : ETSY_PAPELES.map(([k, es, w, h]) => [k, es, k === 'A4' ? 'A4' : 'US Letter', etsyMedidas(pat, M0, w, h)]);
    for (const [k, es, en, M] of papeles) poner(`lamina-${k}.pdf`, etsyLamina(pat, M, titulo), `lámina para pintar, ${es}`, `colouring sheet, ${en}`);
    if (hay) for (const [k, es, en, M] of papeles) poner(`numerada-${k}.pdf`, etsyNumerada(pat, M, titulo), `numerada para pintar con su leyenda de colores, ${es}`, `paint-by-number sheet with its colour key, ${en}`);
    const M = papeles[0][3];
    poner(`cricut-rotulador-${papeles[0][0]}.svg`, suelto(pat) ? (mm => SVG_PIE(M, pat, mm, [...lineasFinales(pat, M), ...marcoFinal(pat, M)].map(([a, b, c, d]) => `M${mm(a)},${mm(b)}L${mm(c)},${mm(d)}`), '', EST_ROT))(v => (v * 10).toFixed(2)) : svgRotulador(pat, M, false), 'líneas para dibujar con rotulador (Cricut), a tamaño real', 'lines to draw with a pen (Cricut), full size');
    poner(`corte-laser-celosia-${papeles[0][0]}.svg`, suelto(pat) ? svgCelosiaSuelta(pat, M) : svgLaser(pat, M, 'celosia'), 'celosía para corte láser o Cricut, a tamaño real', 'lattice for laser or Cricut cutting, full size');
    if (pat.rep) poner('marcapaginas.svg', svgMarca(pat, 1, 1.5, false).svg, 'marcapáginas calado de 4,5 × 15 cm (Cricut)', 'cut-out bookmark, 4.5 × 15 cm (Cricut)');
    const I = etsyImagenes(pat, M);
    poner('anuncio-entera.png', await I.entera, `imagen de la lámina para el anuncio (2000 px)${I.hay ? ', con los colores' : ''}`, `listing image of the sheet (2000 px)${I.hay ? ', in colour' : ''}`);
    poner('anuncio-cuadrada.png', await I.cuadrada, 'imagen cuadrada para la miniatura del anuncio (2000 × 2000 px)', 'square image for the listing thumbnail (2000 × 2000 px)');
    out.unshift({ nombre: 'LEEME-README.txt', datos: etsyLeeme(pat, M, arch, o) });
    return { blob: await ZIP.crear(out), n: out.length };
  }
  function enlazarEtsy(pat) {
    if (!$('etsy-tarj')) return;
    $('etsy-firma').onchange = e => { EST.etsyFirma = e.target.value; guardar(); };
    $('etsy-lic').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; EST.etsyLic = b.dataset.v; guardar(); $('etsy-lic').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
    $('etsy-zip').onclick = async () => {
      const b = $('etsy-zip'), msg = $('etsy-msg'); EST.etsyFirma = $('etsy-firma').value; guardar();
      b.disabled = true; msg.textContent = tx('Preparando el paquete…', 'Preparing the pack…');
      try { const R = await paqueteEtsy(pat); msg.textContent = await DIBUJO.entregar(R.blob, `etsy-${pat.id}.zip`); }
      catch (e) { msg.textContent = (e && e.message && /margen|margin/.test(e.message)) ? e.message : tx('No se ha podido preparar el paquete.', 'The pack could not be prepared.'); }
      finally { b.disabled = false; }
    };
  }
  // ---- 4.8 · Tres exportaciones nuevas en Calcar › Exportar: certificado de autenticidad (PDF A5), plantillas de estarcido
  // por colores (un SVG por color, en un ZIP) y vídeo vertical de cómo se dibuja (paso a paso, grabado en el navegador).
  const hoyISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const fechaTxt = iso => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return m ? `${+m[3]}-${+m[2]}-${m[1]}` : ''; };
  const slugN = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'color';
  const conVideo = pat => !COL.deMosaicos && Array.isArray(pat.pasos) && pat.pasos.some(p => (p.cons || []).length || (p.tinta || []).length);
  function tarjetasNuevas(pat) {
    const c = PP(pat.id).cert || {}, pu = String(EST.estP || '1.5');
    return `<section class="tarj" id="cert-tarj"><h2 style="margin-top:0">${tx('Certificado de autenticidad', 'Certificate of authenticity')}</h2>
            <p class="muted" style="margin:0">${tx('Un PDF en A5 para acompañar la obra original: la miniatura con tus colores, el título, el número, la técnica, las medidas del papel, la fecha y el origen del diseño. Lleva un círculo de 4,1 cm para el sello en seco y una línea para tu firma.', 'An A5 PDF to go with the original artwork: the thumbnail in your colours, the title, the number, the medium, the paper size, the date and the design source. It has a 4.1 cm circle for the embossed seal and a line for your signature.')}</p>
            <label class="campo mt"><span>${tx('Título de la obra', 'Title of the artwork')}</span><input type="text" id="cert-tit" maxlength="70" autocomplete="off" value="${esc(c.tit || pat.nombre)}"></label>
            <div class="ob-dos"><label class="campo"><span>${tx('Número', 'Number')}</span><input type="number" id="cert-n" min="1" max="9999" inputmode="numeric" value="${esc(c.n || '')}"></label>
            <label class="campo"><span>${tx('De (tirada, opcional)', 'Of (edition, optional)')}</span><input type="number" id="cert-de" min="1" max="9999" inputmode="numeric" value="${esc(c.de || '')}"></label></div>
            <label class="campo"><span>${tx('Técnica', 'Medium')}</span><input type="text" id="cert-tec" maxlength="60" autocomplete="off" value="${esc(c.tec || tx('Acuarela y tinta sobre papel', 'Watercolour and ink on paper'))}"></label>
            <label class="campo"><span>${tx('Fecha', 'Date')}</span><input type="date" id="cert-f" value="${esc(c.f || hoyISO())}"></label>
            <p class="muted" style="margin:8px 0 0">${tx('Firma: la del paquete para Etsy', 'Signature: the one in the Etsy pack')} (<span id="cert-firma" translate="no">${esc(etsyFirma())}</span>).</p>
            <div class="ops mt"><button class="prim" id="cert-pdf">${tx('Descargar el certificado (PDF)', 'Download the certificate (PDF)')}</button></div>
            <p class="muted" id="cert-msg" role="status" style="margin:6px 0 0"></p></section>
          <section class="tarj" id="est-tarj"><h2 style="margin-top:0">${tx('Plantillas de estarcido por colores', 'Stencils by colour')}</h2>
            <p class="muted" style="margin:0">${tx('Una plantilla por color, a tamaño real, para cortarla con la Cricut en acetato, vinilo o cartulina y pintar con esponja o brocha de estarcir en una pared, una caja o una tela. Cada pieza se encoge un poco para dejar un puente que sujeta la plantilla. Las cuatro marcas redondas de las esquinas son iguales en todas: sirven para colocarlas en el mismo sitio.', 'One stencil per colour, at full size, to cut with a Cricut in acetate, vinyl or card and paint with a sponge or stencil brush on a wall, a box or fabric. Each piece shrinks a little to leave a bridge that holds the stencil together. The four round marks in the corners are the same on every stencil: use them to line them up.')}</p>
            <p style="margin:12px 0 4px" id="est-p-l">${tx('Ancho del puente', 'Bridge width')}</p>
            <div class="ops" role="group" aria-labelledby="est-p-l" id="est-p">${['1', '1.5', '2'].map(v => `<button data-v="${v}" aria-pressed="${v === pu}">${v.replace('.', ',')} mm</button>`).join('')}</div>
            <p class="muted" id="est-info" style="margin:8px 0 0"></p>
            <div class="ops mt"><button class="prim" id="est-zip">${tx('Descargar las plantillas (ZIP)', 'Download the stencils (ZIP)')}</button></div>
            <p class="muted" id="est-msg" role="status" style="margin:6px 0 0"></p></section>
          ${conVideo(pat) ? `<section class="tarj" id="vid-tarj"><h2 style="margin-top:0">${tx('Vídeo de cómo se dibuja', 'Video of how it is drawn')}</h2>
            <p class="muted" style="margin:0">${tx('Un vídeo vertical (1080 × 1920) de unos 20 segundos: el dibujo se traza solo, paso a paso, primero a lápiz y luego a tinta, se pinta con tus colores y termina con tu firma. Para Instagram, TikTok o la ficha de Etsy. Se graba en el momento: deja la app abierta hasta que termine.', 'A vertical video (1080 × 1920) of about 20 seconds: the drawing draws itself, step by step, first in pencil and then in ink, is painted in your colours and ends with your signature. For Instagram, TikTok or the Etsy listing. It is recorded live: keep the app open until it finishes.')}</p>
            <div class="ops mt"><button class="prim" id="vid-grabar">${tx('Grabar el vídeo', 'Record the video')}</button></div>
            <p class="muted" id="vid-msg" role="status" style="margin:6px 0 0"></p></section>` : ''}`;
  }
  // La hoja del papel elegido, en pequeño, dentro de la caja (bx, by, lado) de otra página: los colores y las líneas finales
  function miniaturaPDF(doc, pat, M, bx, by, lado) {
    const s = Math.min(lado / M.w, lado / M.h), ox = bx + (lado - M.w * s) / 2, oy = by + (lado - M.h * s) / 2, P = q => ({ x: ox + q.x * s, y: oy + q.y * s });
    const [x0, x1, y0, y1] = zonaCorte(M), lz = conLazoPapel(pat, true), N = numerosPapel(pat, M, lz, lz);
    doc.linea(ox, oy, ox + M.w * s, oy, 0.75, 0.15); doc.linea(ox + M.w * s, oy, ox + M.w * s, oy + M.h * s, 0.75, 0.15); doc.linea(ox + M.w * s, oy + M.h * s, ox, oy + M.h * s, 0.75, 0.15); doc.linea(ox, oy + M.h * s, ox, oy, 0.75, 0.15);
    const caja = [P({ x: x0, y: y0 }), P({ x: x1, y: y0 }), P({ x: x1, y: y1 }), P({ x: x0, y: y1 })];
    doc.conRecorte(caja, () => {
      const cc = lz && N.nums.length ? colorCinta(pat) : ''; if (cc) zonaLazo(pat, M).forEach(v => doc.rellenoColor(v.map(P), cc));
      N.nums.forEach(q => q.poli && doc.rellenoColor(q.poli.map(P), q.h));
      if (lz) { [...lineasLazo(pat, M), ...(suelto(pat) ? [] : marcoFinal(pat, M))].forEach(([a, b, c, d]) => { const A = P({ x: a, y: b }), B = P({ x: c, y: d }); doc.linea(A.x, A.y, B.x, B.y, 0.12, 0.05); }); }
      else if (suelto(pat)) { const X = p => ox + (M.cx + p.x * M.R) * s, Y = p => oy + (M.cy - p.y * M.R) * s; pat.pasos.forEach(p => (p.tinta || []).forEach(e => DIBUJO.poner(doc, e, X, Y, M.R * s, 0.12, 0.15))); }
      else { const T = mosaicoPapel(pat, M, M.R); T.tinta.forEach(([a, b]) => { const A = P(a), B = P(b); doc.linea(A.x, A.y, B.x, B.y, 0.12, 0.15); }); (T.marco || []).forEach(([a, b, c, d]) => { const A = P({ x: a, y: b }), B = P({ x: c, y: d }); doc.linea(A.x, A.y, B.x, B.y, 0.12, 0.15); }); }
    });
  }
  function certificadoPDF(pat, o) {
    const M = medidas(pat); if (!M.ok) throw new Error(tx('El margen es demasiado grande para este papel.', 'The margin is too large for this paper.'));
    const W = 14.8, H = 21, doc = PDFS.pagina(W, H), ancho = (t, pt) => String(t).length * pt * 0.52 / 28.35, centro = (t, y, pt, g) => doc.texto((W - ancho(t, pt)) / 2, y, t, pt, g, true);
    const rect = (x, y, w, h, g, ww) => { doc.linea(x, y, x + w, y, g, ww); doc.linea(x + w, y, x + w, y + h, g, ww); doc.linea(x + w, y + h, x, y + h, g, ww); doc.linea(x, y + h, x, y, g, ww); };
    rect(0.7, 0.7, W - 1.4, H - 1.4, 0.2, 0.5); rect(0.9, 0.9, W - 1.8, H - 1.8, 0.45, 0.15);
    centro('CERTIFICADO DE AUTENTICIDAD', 2.0, 14, 0.1); centro('Certificate of authenticity', 2.55, 9, 0.4);
    miniaturaPDF(doc, pat, M, (W - 5.4) / 2, 3.1, 5.4);
    const num = o.n ? (o.de ? `nº ${o.n} de ${o.de} · no. ${o.n} of ${o.de}` : `nº ${o.n} · no. ${o.n}`) : 'Obra única · One of a kind';
    const filas = [['Obra · Artwork', o.tit], ['Número · Number', num], ['Técnica · Medium', o.tec], ['Medidas del papel · Paper size', `${String(+M.w.toFixed(1)).replace('.', ',')} × ${String(+M.h.toFixed(1)).replace('.', ',')} cm`],
      ['Diseño basado en · Design after', COL.credito(pat)], ['Fecha · Date', fechaTxt(o.f)], ['Autor · Artist', o.firma]];
    let y = 8.95; const corta = (t, n) => t.length > n ? t.slice(0, n - 1) + '…' : t;
    for (const [k, v] of filas) { doc.texto(1.8, y, k, 7, 0.45, true); doc.texto(1.8, y + 0.42, corta(String(v || '—'), 62), 10, 0.1, true); y += 0.86; }
    doc.circulo(3.9, 17.55, 2.05, 0.55, 0.2, [1, 1]); doc.texto(3.9 - ancho('Sello en seco', 7) / 2, 17.5, 'Sello en seco', 7, 0.55, true); doc.texto(3.9 - ancho('Embossed seal', 7) / 2, 17.85, 'Embossed seal', 7, 0.55, true);
    doc.linea(7.4, 18.3, 13.2, 18.3, 0.3, 0.25); doc.texto(7.4, 18.75, 'Firma · Signature', 7, 0.45, true);
    centro('Acompaña a la obra original descrita arriba. · It accompanies the original artwork above.', 19.9, 6, 0.5);
    return doc.blob();
  }
  // Plantillas de estarcido: las piezas de cada color, ya en el papel, encogidas medio puente y recortadas a la zona del dibujo
  function plantillasEstarcido(pat, puenteMm) {
    const M = medidas(pat); if (!M.ok) throw new Error(tx('El margen es demasiado grande para este papel.', 'The margin is too large for this paper.'));
    // 8.2.3 · Con «Lazo», el hueco de cada pieza es lo que deja ver la cinta, y la cinta hace de puente (se encoge más solo si es más estrecha que el puente)
    const lz = conLazoPapel(pat, true), an = lz ? anchoLazoCm(pat, M) : 0;
    const N = numerosPapel(pat, M, lz, lz), C = zonaCorte(M), [x0, x1, y0, y1] = C, Fm = C.forma, mm = v => (v * 10).toFixed(2), d = Math.max(0, (puenteMm / 10 - an) / 2), grupos = new Map();
    for (const q of N.nums) { if (!q.poli) continue; const k = q.h.toLowerCase(); if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push(q.poli.map(p => [p.x, p.y])); }
    const r = Math.min(0.15, Math.max(0.08, M.m / 4)), mk = Math.max(r + 0.1, Math.min(M.m / 2, 0.6)), marcas = [[mk, mk], [M.w - mk, mk], [M.w - mk, M.h - mk], [mk, M.h - mk]]
      .map(([x, y]) => `M${mm(x + r)},${mm(y)}A${mm(r)},${mm(r)} 0 1 0 ${mm(x - r)},${mm(y)}A${mm(r)},${mm(r)} 0 1 0 ${mm(x + r)},${mm(y)}Z`).join('');
    const out = [];
    for (const L of N.ley) {
      const polis = grupos.get(L.h.toLowerCase()) || [], d0 = [];
      for (const P of polis) { for (const I of lz ? (d > 1e-6 ? encogerPartes(areaPol(P) < 0 ? P.slice().reverse() : P, d) : [P]) : [encogerPol(P, d)]) { if (!I) continue; const Q0 = recortarPol(I, x0, y0, x1, y1); if (Q0.length < 3) continue;
        for (const Q of Fm ? OBRAF.cortarTodos(Q0.map(([x, y]) => ({ x, y })), Fm).map(v => v.map(p => [p.x, p.y])) : [Q0]) if (Q.length > 2 && Math.abs(areaPol(Q)) > 0.0004) d0.push('M' + Q.map(([x, y]) => mm(x) + ',' + mm(y)).join('L') + 'Z'); } }
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${mm(M.w)}mm" height="${mm(M.h)}mm" viewBox="0 0 ${mm(M.w)} ${mm(M.h)}"><title>${esc(`${L.n} · ${L.nombre} · ${pat.nombre} · Mosaicos`)}</title><path d="M0,0H${mm(M.w)}V${mm(M.h)}H0Z${marcas}${d0.join('')}" fill="none" stroke="#000000" stroke-width="0.1" stroke-linejoin="round"/></svg>`;
      out.push({ L, n: d0.length, nombre: `estarcido-${L.n}-${slugN(L.nombre.replace(/^≈ /, ''))}.svg`, svg });
    }
    return { M, out, lazo: lz };
  }
  function leemeEstarcido(pat, R, puenteMm) {
    const pz = `${String(+R.M.w.toFixed(1)).replace('.', ',')} × ${String(+R.M.h.toFixed(1)).replace('.', ',')} cm`;
    const cinta = R.lazo ? ['LA CINTA: las plantillas dejan sin pintar la cinta entrelazada. Queda del color del fondo; sus bordes, con los cruces, se repasan a mano con la lámina delante.', 'THE STRAP: the stencils leave the woven strap unpainted. It stays the colour of the background; go over its edges and crossings by hand with the sheet in front of you.', ''] : [];
    return [`${pat.nombre} — ${COL.nombre}`, etsyFirma(), '', 'PLANTILLAS (de claro a oscuro: pinta en este orden)', ...R.out.map(e => `- ${e.nombre}: color ${e.L.n}, ${e.L.nombre} (${e.n} huecos)`), '',
      'STENCILS (light to dark: paint in this order)', ...R.out.map(e => `- ${e.nombre}: colour ${e.L.n} (${e.n} openings)`), '', ...cinta,
      `CÓMO CORTARLAS: en Cricut Design Space, Subir › Subir imagen › elige el SVG, sin cambiar su tamaño (ya va en mm, hoja de ${pz}). Corta en acetato para plantillas, vinilo o cartulina de 200 g. Puente de ${String(puenteMm).replace('.', ',')} mm entre piezas del mismo color.`,
      `HOW TO CUT: in Cricut Design Space, Upload › Upload image › choose the SVG, without resizing it (it is already in mm, sheet ${pz.replace(',', '.')}). Cut in stencil acetate, vinyl or 200 gsm card. ${puenteMm} mm bridge between pieces of the same colour.`, '',
      'CÓMO PINTAR: fija la primera plantilla con cinta de pintor y marca con lápiz los cuatro círculos de las esquinas. Pinta con esponja o brocha de estarcir casi seca, a toques. Deja secar y coloca la siguiente sobre las mismas marcas. Los huecos que dejan los puentes se repasan a pincel al final o se dejan como junta, como en el alicatado.',
      'HOW TO PAINT: fix the first stencil with painter\'s tape and mark the four corner circles in pencil. Dab with a sponge or an almost dry stencil brush. Let it dry and place the next one on the same marks. Touch up the bridge gaps with a brush at the end, or leave them as grout lines, as in tilework.', '',
      `Origen del diseño / Design source: ${COL.credito(pat)}.`, ''].join('\r\n');
  }
  // Vídeo: el dibujo se traza solo en un lienzo de 1080 × 1920, que se graba con MediaRecorder (MP4 si el navegador lo sabe hacer; si no, WebM)
  function tipoVideo() {
    if (typeof MediaRecorder === 'undefined' || !HTMLCanvasElement.prototype.captureStream) return null;
    return ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(t => { try { return MediaRecorder.isTypeSupported(t); } catch (e) { return false; } }) || null;
  }
  function grabarVideo(pat, avance, durTotal) {
    const tipo = tipoVideo(); if (!tipo) return Promise.reject(new Error('sin'));
    const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
    const st = PP(pat.id), ps = pat.pasos.filter(p => (p.cons || []).length || (p.tinta || []).length), caras = CARAS.calcular(pat).caras, hay = caras.some((c, i) => st.colores && st.colores[i]);
    // La caja del dibujo, en unidades del patrón
    let bx0 = Infinity, bx1 = -Infinity, by0 = Infinity, by1 = -Infinity; const ver = p => { bx0 = Math.min(bx0, p.x); bx1 = Math.max(bx1, p.x); by0 = Math.min(by0, p.y); by1 = Math.max(by1, p.y); };
    ps.forEach(p => [...(p.cons || []), ...(p.tinta || [])].forEach(e => { if (e.t === 'l') { ver(e.a); ver(e.b); } else if (e.t === 'c' || e.t === 'k') { ver(GEO.P(e.c.x - e.r, e.c.y - e.r)); ver(GEO.P(e.c.x + e.r, e.c.y + e.r)); } else if (e.v) e.v.forEach(ver); }));
    if (!isFinite(bx0)) { bx0 = by0 = -1; bx1 = by1 = 1; }
    const S = Math.min(940 / (bx1 - bx0), 1040 / (by1 - by0)), cx = (bx0 + bx1) / 2, cy = (by0 + by1) / 2, X = p => W / 2 + (p.x - cx) * S, Y = p => 960 - (p.y - cy) * S;
    const fuente = (getComputedStyle(document.body).fontFamily || 'serif');
    // Un elemento, dibujado hasta la fracción t (0 a 1)
    const trazar = (e, t) => {
      if (t <= 0 || e.t === 'x') return; t = Math.min(1, t); g.beginPath();
      if (e.t === 'l') { g.moveTo(X(e.a), Y(e.a)); g.lineTo(X(e.a) + (X(e.b) - X(e.a)) * t, Y(e.a) + (Y(e.b) - Y(e.a)) * t); }
      else if (e.t === 'c') g.arc(X(e.c), Y(e.c), e.r * S, 0, -2 * Math.PI * t, true);
      else if (e.t === 'k') { const n = Math.max(2, Math.ceil(48 * t)); for (let i = 0; i <= n; i++) { const a = e.a1 + (e.a2 - e.a1) * t * i / n, q = GEO.add(e.c, GEO.pol(e.r, a)); i ? g.lineTo(X(q), Y(q)) : g.moveTo(X(q), Y(q)); } }
      else if (e.v) { const v = e.z ? [...e.v, e.v[0]] : e.v, L = v.length - 1, k = t * L; g.moveTo(X(v[0]), Y(v[0])); for (let i = 1; i <= Math.ceil(k); i++) { const a = v[i - 1], b = v[i], u = Math.min(1, k - (i - 1)); g.lineTo(X(a) + (X(b) - X(a)) * u, Y(a) + (Y(b) - Y(a)) * u); } }
      g.stroke();
    };
    const total = durTotal || 20, fin = 3.2, lz = conLazoPapel(pat, true) && !cintaDoble(pat), pintura = hay || lz ? 2.2 : 0, porPaso = Math.max(0.35, (total - fin - pintura - 1) / Math.max(1, ps.length)), tDib = 1 + ps.length * porPaso, tPin = tDib + pintura, tFin = tPin + fin;
    const firma = etsyFirma(), titulo = pat.nombre;
    const texto = (t, x, y, px, col, alin = 'center', peso = '') => { g.fillStyle = col; g.font = `${peso} ${px}px ${fuente}`; g.textAlign = alin; g.fillText(t, x, y); };
    const cuadro = s => {
      g.fillStyle = '#f7f3ea'; g.fillRect(0, 0, W, H); g.lineCap = 'round'; g.lineJoin = 'round';
      texto(titulo.length > 34 ? titulo.slice(0, 33) + '…' : titulo, W / 2, 250, 64, '#1f1d1a', 'center', '600'); texto(COL.credito(pat).slice(0, 60), W / 2, 320, 32, '#6b655c');
      const i = Math.min(ps.length, Math.floor(Math.max(0, s - 1) / porPaso));
      // Color: las caras se van llenando al final
      g.save(); g.beginPath(); g.rect(X(GEO.P(bx0, 0)), Y(GEO.P(0, by1)), (bx1 - bx0) * S, (by1 - by0) * S); g.clip();
      // 8.2.3 · En las piezas que se repiten, las de alrededor también, recortadas por la pieza (antes asomaban trozos por un lado y faltaban por el otro)
      const vecinas = suelto(pat) || !pat.rep ? [GEO.P(0, 0)] : CARAS.desplazamientos(pat, 3), recV = !suelto(pat) && pat.rep && pat.borde && pat.borde.v;
      if (hay && s > tDib) { g.save(); if (recV) { g.beginPath(); recV.forEach((q, j) => j ? g.lineTo(X(q), Y(q)) : g.moveTo(X(q), Y(q))); g.closePath(); g.clip(); } g.globalAlpha = Math.min(1, (s - tDib) / Math.max(0.1, pintura * 0.8)); caras.forEach((c, k) => { const h = st.colores[k]; if (!h) return; g.fillStyle = h; g.beginPath(); for (const w of vecinas) { c.v.forEach((q, j) => { const p = GEO.add(q, w); j ? g.lineTo(X(p), Y(p)) : g.moveTo(X(p), Y(p)); }); g.closePath(); } g.fill(); }); g.globalAlpha = 1; g.restore(); }
      ps.forEach((p, k) => {
        const t0 = 1 + k * porPaso, u = (s - t0) / porPaso; if (u <= 0) return;
        const cons = p.cons || [], tin = p.tinta || [], todos = cons.length + tin.length;
        // Las líneas de lápiz se borran poco a poco al pintar; la tinta queda
        const fadeL = s > tDib ? Math.max(0.15, 1 - (s - tDib) / 1.5) : 1;
        g.strokeStyle = `rgba(120,113,103,${0.55 * fadeL})`; g.lineWidth = 2.2; cons.forEach((e, j) => trazar(e, (u - j / todos * 0.7) / Math.max(0.3, 1 / todos)));
        g.strokeStyle = '#1f1d1a'; g.lineWidth = 5.5; tin.forEach((e, j) => trazar(e, (u - (cons.length + j) / todos * 0.7) / Math.max(0.3, 1 / todos)));
      });
      // 8.2.3 · Con «Lazo», al final las líneas pasan a ser la cinta entrelazada
      if (lz && s > tDib) {
        const geo = geoCinta(pat), an = suelto(pat) ? cintaSuelta(pat, {}).ancho : Math.max(.045, (st.anchoCinta ?? ANCHO_CINTA.inicial) / 100) * escalaCinta(pat), v = suelto(pat) ? geo.borde.v : pat.borde.v;
        g.save(); g.beginPath(); v.forEach((q, j) => j ? g.lineTo(X(q), Y(q)) : g.moveTo(X(q), Y(q))); g.closePath(); g.clip(); g.globalAlpha = Math.min(1, (s - tDib) / Math.max(0.1, pintura * 0.8)); g.lineCap = 'butt'; g.lineJoin = 'miter';
        g.strokeStyle = colorCinta(pat) || '#ffffff'; g.lineWidth = Math.max(8, an * S * .8); g.beginPath(); geo.cintas.forEach(c => { const E = ejeDe(c, an); E.forEach((q, j) => j ? g.lineTo(X(q), Y(q)) : g.moveTo(X(q), Y(q))); if (c.cerrada) g.closePath(); }); g.stroke();
        g.strokeStyle = '#1f1d1a'; g.lineCap = 'round'; g.lineWidth = 4; g.beginPath(); bordesCinta(geo, an).forEach(([a, b, c, d]) => { g.moveTo(X({ x: a }), Y({ y: b })); g.lineTo(X({ x: c }), Y({ y: d })); }); g.stroke(); g.restore();
      }
      g.restore();
      if (s < tDib) texto(s < 1 ? '' : tx(`Paso ${Math.min(ps.length, i + 1)} de ${ps.length}`, `Step ${Math.min(ps.length, i + 1)} of ${ps.length}`), W / 2, 1640, 40, '#6b655c');
      if (s > tPin) { const a = Math.min(1, (s - tPin) / 0.6); g.globalAlpha = a; texto(firma, W / 2, 1650, 54, '#1f1d1a', 'center', '600'); texto(tx('Dibujado con regla y compás', 'Drawn with ruler and compass'), W / 2, 1720, 34, '#6b655c'); g.globalAlpha = 1; }
    };
    return new Promise((ok, mal) => {
      const flujo = cv.captureStream(30), rec = new MediaRecorder(flujo, { mimeType: tipo, videoBitsPerSecond: 6e6 }), trozos = [];
      rec.ondataavailable = e => { if (e.data && e.data.size) trozos.push(e.data); };
      rec.onstop = () => ok({ blob: new Blob(trozos, { type: tipo.split(';')[0] }), ext: /mp4/.test(tipo) ? 'mp4' : 'webm' });
      rec.onerror = e => mal(e.error || new Error('rec'));
      cuadro(0); rec.start(500); const t0 = performance.now();
      const paso = () => { const s = (performance.now() - t0) / 1000; cuadro(Math.min(s, tFin)); avance(Math.min(1, s / tFin)); if (s < tFin) setTimeout(paso, 1000 / 30); else setTimeout(() => rec.stop(), 150); };
      paso();
    });
  }
  function enlazarNuevas(pat) {
    if (!$('cert-tarj')) return;
    const st = PP(pat.id), leer = () => ({ tit: $('cert-tit').value.trim() || pat.nombre, n: $('cert-n').value.trim(), de: $('cert-de').value.trim(), tec: $('cert-tec').value.trim(), f: $('cert-f').value || hoyISO() });
    ['cert-tit', 'cert-n', 'cert-de', 'cert-tec', 'cert-f'].forEach(id => $(id).onchange = () => { st.cert = leer(); guardar(); });
    $('cert-pdf').onclick = async () => {
      const o = leer(); st.cert = o; guardar(); o.firma = etsyFirma(); $('cert-firma').textContent = o.firma;
      try { $('cert-msg').textContent = await DIBUJO.entregar(certificadoPDF(pat, o), `certificado-${pat.id}${o.n ? '-' + o.n : ''}.pdf`); }
      catch (e) { $('cert-msg').textContent = e && e.message && /margen|margin/.test(e.message) ? e.message : tx('No se ha podido crear el certificado.', 'The certificate could not be made.'); }
    };
    const puente = () => +(EST.estP || 1.5);
    const infoEst = () => { const L = leyenda(st.colores); $('est-zip').disabled = !L.length;
      $('est-info').textContent = L.length ? tx(`${L.length} ${L.length === 1 ? 'plantilla' : 'plantillas'}, una por color, del tamaño de tu papel en «Empezar». Se pintan de claro a oscuro: ${L.map(e => `${e.n} · ${e.nombre}`).join('; ')}.`, `${L.length} ${L.length === 1 ? 'stencil' : 'stencils'}, one per colour, the size of your paper in "Your paper". Paint them light to dark: ${L.map(e => `${e.n} · ${e.nombre}`).join('; ')}.`) : tx('Aún no has pintado el dibujo: elige los colores en «Pintar» y aquí saldrá una plantilla por color.', 'You have not painted the drawing yet: choose the colours in «Paint» and you will get one stencil per colour here.'); };
    $('est-p').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; EST.estP = b.dataset.v; guardar(); $('est-p').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
    $('est-zip').onclick = async () => {
      const b = $('est-zip'), msg = $('est-msg'); b.disabled = true; msg.textContent = tx('Preparando las plantillas…', 'Preparing the stencils…');
      try { const R = plantillasEstarcido(pat, puente()); if (!R.out.length) throw new Error(tx('Aún no has pintado el dibujo.', 'You have not painted the drawing yet.'));
        const blob = await ZIP.crear([{ nombre: 'LEEME-README.txt', datos: leemeEstarcido(pat, R, puente()) }, ...R.out.map(e => ({ nombre: e.nombre, datos: e.svg }))]);
        msg.textContent = await DIBUJO.entregar(blob, `estarcido-${pat.id}.zip`); }
      catch (e) { msg.textContent = e && e.message && /margen|margin|pintado|painted/.test(e.message) ? e.message : tx('No se han podido preparar las plantillas.', 'The stencils could not be prepared.'); }
      finally { infoEst(); }
    };
    infoEst();
    if ($('vid-grabar')) {
      if (!tipoVideo()) { $('vid-grabar').disabled = true; $('vid-msg').textContent = tx('Este navegador no sabe grabar vídeo. Prueba con Safari en el iPhone o con Chrome.', 'This browser cannot record video. Try Safari on iPhone or Chrome.'); return; }
      $('vid-grabar').onclick = async () => {
        const b = $('vid-grabar'), msg = $('vid-msg'); b.disabled = true; let ult = -1;
        try { const R = await grabarVideo(pat, p => { const k = Math.floor(p * 10); if (k !== ult) { ult = k; msg.textContent = tx(`Grabando el vídeo… ${k * 10} %`, `Recording the video… ${k * 10}%`); } }, window.MOSAICOS_VIDEO_S);
          msg.textContent = await DIBUJO.entregar(R.blob, `video-${pat.id}.${R.ext}`); }
        catch (e) { msg.textContent = tx('No se ha podido grabar el vídeo.', 'The video could not be recorded.'); }
        finally { b.disabled = false; }
      };
    }
  }
  // ---- 3.10: polígonos para Cricut (rotulador con los dos bordes de la cinta y marcapáginas calado), como en Mosaicos ----
  const areaPol = P => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
  function recortarPol(P, x0, y0, x1, y1) { // Sutherland–Hodgman contra un rectángulo
    const lados = [[p => p[0] >= x0, (a, b) => [x0, a[1] + (x0 - a[0]) / (b[0] - a[0]) * (b[1] - a[1])]], [p => p[0] <= x1, (a, b) => [x1, a[1] + (x1 - a[0]) / (b[0] - a[0]) * (b[1] - a[1])]],
      [p => p[1] >= y0, (a, b) => [a[0] + (y0 - a[1]) / (b[1] - a[1]) * (b[0] - a[0]), y0]], [p => p[1] <= y1, (a, b) => [a[0] + (y1 - a[1]) / (b[1] - a[1]) * (b[0] - a[0]), y1]]];
    let out = P;
    for (const [dentro, corte] of lados) { const inp = out; out = []; if (!inp.length) break;
      for (let i = 0; i < inp.length; i++) { const cur = inp[i], prev = inp[(i + inp.length - 1) % inp.length];
        if (dentro(cur)) { if (!dentro(prev)) out.push(corte(prev, cur)); out.push(cur); } else if (dentro(prev)) out.push(corte(prev, cur)); } }
    return out;
  }
  function encogerPol(P0, d) { // cada lado, d hacia dentro; null si la pieza desaparece o se da la vuelta
    const P = P0.filter((p, i) => { const q = P0[(i + 1) % P0.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]) > 1e-9; });
    const sg = Math.sign(areaPol(P)), n = P.length, L = [];
    for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); L.push([[a[0] - dy / l * sg * d, a[1] + dx / l * sg * d], [dx, dy]]); }
    const Q = [];
    for (let i = 0; i < n; i++) { const [p1, v1] = L[(i + n - 1) % n], [p2, v2] = L[i], cr = v1[0] * v2[1] - v1[1] * v2[0];
      if (Math.abs(cr) < 1e-9 * Math.hypot(...v1) * Math.hypot(...v2)) { Q.push(p2); continue; }
      const t = ((p2[0] - p1[0]) * v2[1] - (p2[1] - p1[1]) * v2[0]) / cr; Q.push([p1[0] + v1[0] * t, p1[1] + v1[1] * t]); }
    if (Math.sign(areaPol(Q)) !== sg) return null;
    for (let i = 0; i < n; i++) { const a = Q[i], b = Q[(i + 1) % n], v = L[i][1]; if ((b[0] - a[0]) * v[0] + (b[1] - a[1]) * v[1] <= 0) return null; }
    return Q;
  }
  // 7.0.1 · Una pieza encogida puede cruzarse consigo misma: si tiene un cuello más estrecho que la cinta (Patio de Felipe: dos dobleces
  // punta con punta, a 1,2 cintas), al encogerla el cuello se da la vuelta y sus bordes se atraviesan (un nudo de líneas donde las
  // dos cintas se tocan). Se parte por donde se cruza y se quedan los trozos que siguen del derecho: el cuello se cierra y la pieza
  // queda en dos, como al recortar la cinta de verdad.
  function partesPol(Q, sg) {
    const out = [], pila = [Q], cruce = (a, b, c, d) => { const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], den = r[0] * s[1] - r[1] * s[0]; if (Math.abs(den) < 1e-14) return null;
      const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den; return t > 1e-9 && t < 1 - 1e-9 && u > 1e-9 && u < 1 - 1e-9 ? [a[0] + r[0] * t, a[1] + r[1] * t] : null; };
    let vueltas = 0;
    while (pila.length && vueltas++ < 50) { const P = pila.pop(), n = P.length; let hecho = false;
      for (let i = 0; i < n && !hecho; i++) for (let j = i + 2; j < n && !hecho; j++) { if (i === 0 && j === n - 1) continue;
        const X = cruce(P[i], P[(i + 1) % n], P[j], P[(j + 1) % n]); if (!X) continue;
        pila.push([X, ...P.slice(i + 1, j + 1)], [X, ...P.slice(j + 1), ...P.slice(0, i + 1)]); hecho = true; }
      if (!hecho && n >= 3 && Math.sign(areaPol(P)) === sg && Math.abs(areaPol(P)) > 1e-10) out.push(P); }
    return out;
  }
  function encogerPartes(P, d) { const I = encogerPol(P, d); if (!I) return []; return partesPol(I, Math.sign(areaPol(P))); }
  // Las piezas para colorear del mosaico, ya en el papel: aMm lleva un punto del patrón al papel; ok dice qué copias entran
  function piezasEn(pat, aMm, alcance, ok) {
    const { caras } = CARAS.calcular(pat), out = [];
    for (const dd of CARAS.desplazamientos(pat, alcance)) for (const c of caras) { const ce = c.v.reduce((a, q) => GEO.add(a, q), GEO.P(0, 0)), cc = GEO.P(ce.x / c.v.length + dd.x, ce.y / c.v.length + dd.y);
      if (ok && !ok(cc)) continue; out.push(c.v.map(q => aMm(GEO.add(q, dd)))); }
    return out;
  }
  const cintaDoble = pat => !!(pat.cinta && pat.cinta.w > 0 && pat.tipoLibro && pat.tipoLibro !== 'mosaico');
  // El SVG para rotulador: cada tramo una sola vez (los repetidos entre piezas vecinas se quitan), recortado al margen, y el marco.
  // 3.10: en los alicatados de cinta, los dos bordes de la cinta (cada pieza encogida media cinta), como en Mosaicos
  // 3.23 · Dónde se dibuja o se corta: el margen del papel o, con la obra, el rectángulo del mosaico y las líneas de su marco
  const zonaCorte = M => M.obra ? M.corte : [M.m, M.w - M.m, M.m, M.h - M.m];
  const marcoSVG = (M, pat, mm) => M.obra
    ? obraMarco(pat, M.obra).lineas.map(([a, b, c, d]) => `M${mm(a)},${mm(b)}L${mm(c)},${mm(d)}`)
    : [`M${mm(M.m)},${mm(M.m)}H${mm(M.w - M.m)}V${mm(M.h - M.m)}H${mm(M.m)}Z`];
  // El papel con la obra sin girar y el punto elegido en el centro de la hoja (como mosaicoPapel); y hasta dónde hay que repetir
  const aCmObra = (M, Rm) => { const G = M.obra; return q => [G.cx + (q.x - G.c0.x) * Rm, G.cy - (q.y - G.c0.y) * Rm]; };
  const alcanceObra = (M, Rm) => Math.hypot(M.obra.hw, M.obra.hh) / Rm + Math.hypot(M.obra.c0.x, M.obra.c0.y) + 2;
  const SVG_PIE = (M, pat, mm, d, txt, estilo) => `<svg xmlns="http://www.w3.org/2000/svg" width="${mm(M.w)}mm" height="${mm(M.h)}mm" viewBox="0 0 ${mm(M.w)} ${mm(M.h)}"><title>${txt}${pat.nombre} · ${COL.nombre} · Mosaicos</title><path d="${d.join('')}" fill="none" ${estilo}/></svg>`;
  const EST_ROT = 'stroke="#222222" stroke-width="0.3" stroke-linecap="round" stroke-linejoin="round"', EST_LAS = 'stroke="#ff0000" stroke-width="0.1" stroke-linejoin="round"';
  // El SVG para rotulador: cada tramo una sola vez (los repetidos entre piezas vecinas se quitan), recortado al margen (o al corte de la obra), y el marco.
  // 3.10: en los alicatados de cinta, los dos bordes de la cinta (cada pieza encogida media cinta), como en Mosaicos
  function svgRotulador(pat, M, eje) {
    if (!eje && (cintaDoble(pat) || conLazoPapel(pat))) return svgRotuladorCinta(pat, M);
    const T = mosaicoPapel(pat, M, M.R), mm = v => (v * 10).toFixed(2), [x0, x1, y0, y1] = zonaCorte(M), vistos = new Set(), d = [];
    const C = zonaCorte(M), recorta = (a, b) => recortarEn(a, b, C);
    for (const [a0, b0] of T.tinta) for (const [a, b] of recorta(a0, b0)) { const ka = mm(a.x) + ',' + mm(a.y), kb = mm(b.x) + ',' + mm(b.y); if (ka === kb) continue;
      const k = ka < kb ? ka + ' ' + kb : kb + ' ' + ka; if (vistos.has(k)) continue; vistos.add(k); d.push(`M${ka}L${kb}`); }
    d.push(...marcoSVG(M, pat, mm));
    return SVG_PIE(M, pat, mm, d, '', EST_ROT);
  }
  function svgRotuladorCinta(pat, M) {
    const mm = v => (v * 10).toFixed(2), d = (conLazoPapel(pat) ? lineasLazo(pat, M) : lineasCinta(pat, M)).map(([a, b, c, e]) => `M${mm(a)},${mm(b)}L${mm(c)},${mm(e)}`);
    d.push(...marcoSVG(M, pat, mm));
    return SVG_PIE(M, pat, mm, d, '', EST_ROT);
  }
  // 3.86 · Los dos bordes de cada cinta (cada pieza encogida media cinta), en cm del papel y sin el marco: para el rotulador y la obra terminada
  // 3.91 · entrelazar: además, en cada cruce, los dos bordes de la cinta que va por encima (como en la vista). Sin ellos, el cruce
  // quedaba abierto y en el PDF de la obra terminada no se veía qué cinta pasa por encima (Damas 37).
  // 6.5.1 · El bloque de n × n piezas de la plantilla, en cm del papel: un polígono por pieza (las mismas que dibuja mosaicoPapel).
  // Las cintas se recortan a estas piezas: antes se cogían enteras las figuras con el centro dentro y las que cruzan el borde
  // de la pieza (estrellas de las esquinas, alfardones) salían por fuera o faltaban, y la vista de Cricut parecía otro dibujo (Damas 37).
  function bloqueCm(pat, n, aCm) {
    const { lista } = piezasMosaico(pat, n, filasRap(pat, n)), B = CARAS.bordes(pat);
    return lista.map(t => { let v = B[t.k].v.map(q => aCm(GEO.add(q, t.d))); if (areaPol(v) < 0) v = v.slice().reverse(); return v; });
  }
  // Recorta un polígono a otro convexo (Sutherland–Hodgman); los dos en [x, y] y el convexo en sentido antihorario
  function recortarConvexo(P, K) {
    let out = P;
    for (let i = 0; i < K.length && out.length; i++) {
      const a = K[i], b = K[(i + 1) % K.length], lado = p => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
      const corte = (p, q) => { const s = lado(p), t = lado(q), u = s / (s - t); return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; };
      const inp = out; out = [];
      for (let j = 0; j < inp.length; j++) { const cur = inp[j], prev = inp[(j + inp.length - 1) % inp.length], dc = lado(cur) >= -1e-9, dp = lado(prev) >= -1e-9;
        if (dc) { if (!dp) out.push(corte(prev, cur)); out.push(cur); } else if (dp) out.push(corte(prev, cur)); }
    }
    return out;
  }
  // ¿Está el tramo a-b sobre un lado del polígono? (el corte con el borde de la pieza no se dibuja)
  const sobreLado = (a, b, K) => K.some((p, i) => { const q = K[(i + 1) % K.length], vx = q[0] - p[0], vy = q[1] - p[1], l = Math.hypot(vx, vy) || 1, d = r => Math.abs((r[0] - p[0]) * vy - (r[1] - p[1]) * vx) / l; return d(a) < 1e-6 && d(b) < 1e-6; });
  // Un tramo recortado a varias piezas convexas (las partes de dentro de cada una)
  function tramoEnPiezas(a, b, Ks) {
    const out = [];
    for (const K of Ks) {
      let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
      for (let i = 0; i < K.length && t0 <= t1; i++) { const p = K[i], q = K[(i + 1) % K.length], nx = -(q[1] - p[1]), ny = q[0] - p[0], num = nx * (a[0] - p[0]) + ny * (a[1] - p[1]), den = nx * dx + ny * dy;
        if (Math.abs(den) < 1e-12) { if (num < 0) t1 = -1; continue; } const t = -num / den; if (den > 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t); }
      if (t1 - t0 > 1e-9) out.push([a[0] + dx * t0, a[1] + dy * t0, a[0] + dx * t1, a[1] + dy * t1]);
    }
    return out;
  }
  const esConvexo = K => { let sg = 0; for (let i = 0; i < K.length; i++) { const a = K[i], b = K[(i + 1) % K.length], c = K[(i + 2) % K.length], z = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]); if (Math.abs(z) < 1e-12) continue; if (sg && Math.sign(z) !== sg) return false; sg = Math.sign(z); } return true; };
  function lineasCinta(pat, M, entrelazar) {
    const [x0, x1, y0, y1] = zonaCorte(M), e = 1e-6, d = [], Rm = M.R, Fm = zonaCorte(M).forma, encogidas = [];
    const g = giroDe(pat), cx = M.w / 2, cy = M.h / 2;
    let aCm = q => { q = girar(q, g); return [cx + q.x * Rm, cy - q.y * Rm]; }, ok = null, alc = Math.hypot(M.w, M.h) / 2 / Rm + 2, Ks = null;
    if (M.obra) { aCm = aCmObra(M, Rm); alc = alcanceObra(M, Rm); }
    else if (M.t.modo === 'mos') { // solo las n × n piezas, centradas en el papel, como la plantilla
      const n = nDe(M.t), Bq = bloqueNxN(pat, n), [a0, a1, b0, b1] = Bq.caja, mx = (a0 + a1) / 2, my = (b0 + b1) / 2;
      aCm = q => { q = girar(q, g); return [cx + (q.x - mx) * Rm, cy - (q.y - my) * Rm]; };
      Ks = bloqueCm(pat, n, aCm); if (!Ks.every(esConvexo)) Ks = null;   // 6.5.1: cada cinta, recortada a las piezas de la plantilla
      alc = Math.hypot(a1 - a0, b1 - b0) / 2 + Math.hypot(mx, my) + 2;
      const dentro = (v, c) => { let s2 = false; for (let i = 0, j = v.length - 1; i < v.length; j = i++) if ((v[i][1] > c[1]) !== (v[j][1] > c[1]) && c[0] < (v[j][0] - v[i][0]) * (c[1] - v[i][1]) / (v[j][1] - v[i][1]) + v[i][0]) s2 = !s2; return s2; };
      const B = bloqueCm(pat, n, aCm);
      if (!Ks) ok = c => { const q = aCm(c); return B.some(v => dentro(v, q)); };
    }
    const media = (pat.cinta.w + 2 * (pat.cinta.o || 0)) / 2 * Rm;
    const pon = (a, b) => { if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-4) d.push([a[0], a[1], b[0], b[1]]); };
    for (const P of piezasEn(pat, aCm, alc, ok)) for (const I of encogerPartes(P, media)) {
      encogidas.push(I);
      if (Ks) {   // 6.5.1: dentro de cada pieza del bloque; los cortes con su borde no se dibujan
        for (const K of Ks) { const Q = recortarPol(recortarConvexo(I, K), x0, y0, x1, y1); if (Q.length < 3 || Math.abs(areaPol(Q)) < 1e-8) continue;
          for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length], enBorde = sobreLado(a, b, K) || (Math.abs(a[0] - b[0]) < e && (Math.abs(a[0] - x0) < e || Math.abs(a[0] - x1) < e)) || (Math.abs(a[1] - b[1]) < e && (Math.abs(a[1] - y0) < e || Math.abs(a[1] - y1) < e)); if (!enBorde) pon(a, b); } }
        continue;
      }
      const Q0 = recortarPol(I, x0, y0, x1, y1); if (Q0.length < 3) continue;
      for (const Q of Fm ? OBRAF.cortarTodos(Q0.map(([x, y]) => ({ x, y })), Fm).map(v => v.map(p => [p.x, p.y])) : [Q0]) {   // 3.26: con entrantes, varios trozos
      for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length];
        const enBorde = (Fm && OBRAF.enLado({ x: a[0], y: a[1] }, { x: b[0], y: b[1] }, Fm)) || (Math.abs(a[0] - b[0]) < e && (Math.abs(a[0] - x0) < e || Math.abs(a[0] - x1) < e)) || (Math.abs(a[1] - b[1]) < e && (Math.abs(a[1] - y0) < e || Math.abs(a[1] - y1) < e));
        if (!enBorde) pon(a, b); } } }
    if (entrelazar && pat.cruces && pat.cruces.length) {
      const P2 = puentesCintaPapel(pat, aCm, alc, encogidas, 2 * media, zonaCorte(M));
            if (Ks) for (const [a, b, c, f] of P2) d.push(...tramoEnPiezas([a, b], [c, f], Ks)); else d.push(...P2);
      const oc = sinSolapes(ocultarDebajo(pat, aCm, alc, d, 2 * media)); d.length = 0; d.push(...oc);   // 7.0.1
    }
    return d;
  }
  // Los bordes de la cinta de encima en cada cruce, en cm del papel: cada borde va de una pieza encogida a la del otro lado
  // de la cinta de abajo, por la recta del borde.
  // 7.0.1 · El puente acaba donde la recta del borde toca de verdad una pieza encogida, por lejos que esté. Antes se buscaba solo una
  // esquina a menos de la anchura de la cinta de abajo: en Damas 36, en las esquinas de la pieza, las cintas se cruzan justo donde
  // la otra dobla, el hueco es más largo, y el borde de la cinta de encima se quedaba a medias (bordes sueltos, cintas cortadas).
  // 7.0.1 · Los cruces de la cinta, listos para el papel: { p, d (la de encima), v (la de abajo), sn }. La de abajo es la otra línea
  // del dibujo que pasa por el cruce. Y si tres cintas se cruzan casi en el mismo sitio y cada una va por encima de la siguiente en
  // círculo (Damas 36, en las cuatro esquinas de la pieza), eso no se puede dibujar: las tres zonas de cruce se pisan y quedaba un
  // agujero sin bordes. Se da la vuelta al cruce más recto del círculo, y las tres cintas quedan una encima de otra.
  const crucesCache = new WeakMap();
  function crucesCinta(pat) {
    if (crucesCache.has(pat)) return crucesCache.get(pat);
    const T = (pat.pasos[0] && pat.pasos[0].tinta || []).flatMap(e => CARAS.segsDe(e).map(([a, b]) => [a, b, e.ct])), { v1, v2 } = pat.rep, W = pat.cinta ? pat.cinta.w + 2 * (pat.cinta.o || 0) : 0;
    const desp = (i, j) => GEO.add(GEO.mul(v1, i), GEO.mul(v2, j));
    const C = pat.cruces.map(c => { let mejor = null, propia = null;
      for (const [a0, b0, ct] of T) for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) {
        const dd = desp(i, j), a = GEO.add(a0, dd), u = GEO.sub(GEO.add(b0, dd), a), L = GEO.len(u); if (!(L > 1e-9)) continue;
        const r = GEO.sub(c.p, a), t = GEO.dot(r, u) / (L * L); if (Math.abs(GEO.crs(u, r)) / L > 1e-4 || t < -1e-4 || t > 1 + 1e-4) continue;
        const v = GEO.mul(u, 1 / L), sv = Math.abs(GEO.crs(v, c.d)); if (sv < 0.01) propia = { ct }; if (sv > 0.05 && (!mejor || sv > mejor.s)) mejor = { v, s: sv, ct };
      }
      return { p: c.p, d: c.d, v: mejor && mejor.v, sn: c.sn, c: propia ? propia.ct : c.c, cv: mejor && mejor.ct };   // c, cv: el color de la de encima y el de la de abajo. 7.2.1: el de su propia línea (el que venía con el cruce, c.c, era a veces el de la otra: en Pintar, la cinta azul se volvía verde al pasar por encima)
    });
    if (W > 0) {
      // la recta de una cinta, como clave: su ángulo (entre 0 y π) y su distancia al origen
      const R = [], recta = (q, u) => { let a = Math.atan2(u.y, u.x); if (a < 0) a += Math.PI; if (a > Math.PI - 1e-6) a -= Math.PI; const o = q.y * Math.cos(a) - q.x * Math.sin(a);
        const n = R.findIndex(r => Math.abs(r[0] - a) < 1e-4 && Math.abs(r[1] - o) < 1e-5); if (n >= 0) return n; R.push([a, o]); return R.length - 1; };
      const I = []; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) C.forEach((c, k) => { if (c.v) I.push({ k, p: GEO.add(c.p, desp(i, j)) }); });
      const visto = new Array(I.length).fill(false);
      for (let s = 0; s < I.length; s++) { if (visto[s]) continue; const g = [s]; visto[s] = true;
        for (let m = 0; m < g.length; m++) for (let t = 0; t < I.length; t++) if (!visto[t] && GEO.dist(I[g[m]].p, I[t].p) < 1.5 * W) { visto[t] = true; g.push(t); }
        if (g.length < 3) continue;
        // tres cruces a menos de 1,5 anchos uno de otro, entre tres cintas, y cada una por encima de la siguiente
        for (let vuelta = 0, cambio = true; cambio && vuelta < 10; vuelta++) { cambio = false;
          for (let x = 0; x < g.length && !cambio; x++) for (let y = x + 1; y < g.length && !cambio; y++) for (let z = y + 1; z < g.length && !cambio; z++) {
            const t = [g[x], g[y], g[z]]; if (GEO.dist(I[t[0]].p, I[t[1]].p) >= 1.5 * W || GEO.dist(I[t[0]].p, I[t[2]].p) >= 1.5 * W || GEO.dist(I[t[1]].p, I[t[2]].p) >= 1.5 * W) continue;
            const e = t.map(n => { const c = C[I[n].k]; return { k: I[n].k, a: recta(I[n].p, c.d), b: recta(I[n].p, c.v) }; });
            if (new Set(e.flatMap(q => [q.a, q.b])).size !== 3) continue;
            const sig = new Map(e.map(q => [q.a, q.b])); if (sig.size !== 3) continue;   // cada cinta va por encima de una distinta: un círculo
            const m = e.reduce((m, q) => (C[q.k].sn > C[m.k].sn + 1e-9 || (Math.abs(C[q.k].sn - C[m.k].sn) <= 1e-9 && q.k < m.k)) ? q : m);
            const c = C[m.k]; C[m.k] = { ...c, d: c.v, v: c.d, c: c.cv, cv: c.c }; cambio = true;
          }
        }
      }
    }
    crucesCache.set(pat, C); return C;
  }
  // 7.2.1 · Lo que se pinta en cada cruce (svgColor: Pintar, la obra y sus imágenes), en las unidades del patrón: la zona justa donde se pisan
  // las dos cintas y los dos bordes de la de encima, sin lo que tapa otro cruce que pase por encima de ella. Así sale igual que la hoja aunque
  // las cintas se tapen en círculo (el molinillo de las esquinas de Damas 36), que por capas no se puede pintar.
  const zonasCache = new WeakMap();
  function zonasCruce(pat) {
    if (zonasCache.has(pat)) return zonasCache.get(pat);
    const C = crucesCinta(pat), { v1, v2 } = pat.rep, o = pat.cinta.o || 0, w = pat.cinta.w, W = w + 2 * o, P = GEO.P, sum = GEO.add, por = GEO.mul;
    const pol = (c, h0, h1, mas) => { const v = c.v || P(-c.d.y, c.d.x), sn = GEO.crs(c.d, v), S = (W / 2 + mas) / Math.abs(sn), q = (s, h) => sum(c.p, sum(por(c.d, s * S), por(v, h / sn))); return [q(-1, h0), q(1, h0), q(1, h1), q(-1, h1)]; };
    // Un polígono convexo menos otro convexo: los trozos convexos que quedan
    const menos = (A, K) => { let ar = 0; K.forEach((p, i) => { ar += GEO.crs(p, K[(i + 1) % K.length]); }); const k = ar < 0 ? [...K].reverse() : K, out = []; let R = A;
      const parte = (Q, a, b, sg) => { const O = [], h = q => sg * GEO.crs(GEO.sub(b, a), GEO.sub(q, a)); Q.forEach((p, i) => { const q = Q[(i + 1) % Q.length], x = h(p), y = h(q); if (x >= 0) O.push(p); if ((x > 0 && y < 0) || (x < 0 && y > 0)) O.push(sum(p, por(GEO.sub(q, p), x / (x - y)))); }); return O; };
      const area = Q => Math.abs(Q.reduce((s, p, i) => s + GEO.crs(p, Q[(i + 1) % Q.length]), 0)) / 2;
      for (let i = 0; i < k.length && R.length > 2; i++) { const a = k[i], b = k[(i + 1) % k.length], F = parte(R, a, b, -1); if (F.length > 2 && area(F) > 1e-9) out.push(F); R = parte(R, a, b, 1); }
      return R.length > 2 && area(R) > 1e-9 ? out : [A]; };
    const L = [-1, 0, 1].flatMap(i => [-1, 0, 1].flatMap(j => C.filter(c => c.v).map(c => ({ ...c, p: sum(c.p, sum(por(v1, i), por(v2, j))) }))));
    const Z = C.map(c => {
      // los cruces donde otra cinta pasa por encima de la que aquí va encima
      const enc = L.filter(x => GEO.dist(x.p, c.p) < 6 * W && GEO.dist(x.p, c.p) > 1e-6 && Math.abs(GEO.crs(x.v, c.d)) < 1e-4 && Math.abs(GEO.crs(c.d, GEO.sub(x.p, c.p))) < 1e-4);
      const quita = (Q, mas) => enc.reduce((T, x) => T.flatMap(q => menos(q, pol(x, -W / 2 - mas, W / 2 + mas, mas))), [Q]), e = W * 0.006;
      return { p: c.p, c: c.c, zona: quita(pol(c, -W / 2, W / 2, e), -e), bordes: o ? [pol(c, -W / 2, -w / 2, e), pol(c, w / 2, W / 2, e)].flatMap(b => quita(b, 0)) : [] };
    });
    zonasCache.set(pat, Z); return Z;
  }
  // 7.0.1 · Los tramos que se pisan sobre la misma recta se juntan en uno (dos puentes seguidos cuando dos cruces se tocan: la Cricut
  // pasaba dos veces por el mismo sitio). Los que solo se tocan por un extremo se dejan como están.
  function sinSolapes(d) {
    const grupos = new Map(), out = [];
    for (const s of d) { const dx = s[2] - s[0], dy = s[3] - s[1], L = Math.hypot(dx, dy); if (!(L > 0)) continue;
      let a = Math.atan2(dy, dx); if (a < 0) a += Math.PI; if (a > Math.PI - 1e-7) a -= Math.PI;
      const ux = Math.cos(a), uy = Math.sin(a), o = s[1] * ux - s[0] * uy, k = a.toFixed(4) + '|' + o.toFixed(4);
      if (!grupos.has(k)) grupos.set(k, { ux, uy, o, I: [] });
      const t1 = s[0] * ux + s[1] * uy, t2 = s[2] * ux + s[3] * uy; grupos.get(k).I.push([Math.min(t1, t2), Math.max(t1, t2), s]); }
    for (const { ux, uy, I } of grupos.values()) {
      I.sort((p, q) => p[0] - q[0]); let cur = null;
      const sale = c => out.push(c.n === 1 ? c.s : [c.p0[0], c.p0[1], c.p0[0] + ux * (c.b - c.a), c.p0[1] + uy * (c.b - c.a)]);
      for (const [a, b, s] of I) {
        if (cur && a < cur.b - 1e-6) { if (b > cur.b) cur.b = b; cur.n++; continue; }
        if (cur) sale(cur);
        const p0 = (s[0] * ux + s[1] * uy) <= (s[2] * ux + s[3] * uy) ? [s[0], s[1]] : [s[2], s[3]];
        cur = { a, b, s, n: 1, p0 };
      }
      if (cur) sale(cur);
    }
    return out;
  }
  // 7.0.1 · En cada cruce, los bordes de la cinta de abajo no se ven dentro de la cinta de encima. Con los cruces separados ya salía así;
  // hace falta cuando dos cruces se tocan (Damas 36, en las esquinas de la pieza: tres cintas casi por el mismo sitio), donde el puente
  // de un cruce se metía por debajo de la cinta del cruce de al lado.
  function ocultarDebajo(pat, aCm, alc, d, W) {
    const CC = crucesCinta(pat), celda = W * 3, rej = new Map(), k = (i, j) => i + ',' + j;
    d.forEach((s, n) => { const x0 = Math.min(s[0], s[2]), x1 = Math.max(s[0], s[2]), y0 = Math.min(s[1], s[3]), y1 = Math.max(s[1], s[3]);
      for (let i = Math.floor(x0 / celda); i <= Math.floor(x1 / celda); i++) for (let j = Math.floor(y0 / celda); j <= Math.floor(y1 / celda); j++) { const kk = k(i, j); if (!rej.has(kk)) rej.set(kk, []); rej.get(kk).push(n); } });
    const cortes = new Map();   // n → intervalos [a, b] (en el parámetro del tramo) que se quitan
    for (const dd of CARAS.desplazamientos(pat, alc)) CC.forEach(c => { if (!c.v) return;
      const q = GEO.add(c.p, dd), [px, py] = aCm(q), un = v => { const [a, b] = aCm(GEO.add(q, v)), l = Math.hypot(a - px, b - py); return [(a - px) / l, (b - py) / l]; };
      const u = un(c.d), v = un(c.v), nu = [-u[1], u[0]], nv = [-v[1], v[0]], i0 = Math.floor(px / celda), j0 = Math.floor(py / celda), vistos = new Set();
      for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (const n of rej.get(k(i0 + a, j0 + b)) || []) { if (vistos.has(n)) continue; vistos.add(n);
        const s = d[n], dx = s[2] - s[0], dy = s[3] - s[1], L = Math.hypot(dx, dy); if (!(L > 0)) continue;
        if (Math.abs(dx * v[1] - dy * v[0]) / L > 1e-3) continue;   // un borde de la cinta de abajo va paralelo a ella…
        const h = (s[0] - px) * nv[0] + (s[1] - py) * nv[1]; if (Math.abs(Math.abs(h) - W / 2) > 1e-4) continue;   // …a media cinta de su eje
        const h0 = (s[0] - px) * nu[0] + (s[1] - py) * nu[1], dh = dx * nu[0] + dy * nu[1]; if (Math.abs(dh) < 1e-12) continue;
        const t1 = (-W / 2 - h0) / dh, t2 = (W / 2 - h0) / dh, lo = Math.max(0, Math.min(t1, t2)), hi = Math.min(1, Math.max(t1, t2));
        if (hi - lo > 1e-9) { if (!cortes.has(n)) cortes.set(n, []); cortes.get(n).push([lo, hi]); } }
    });
    const out = [];
    d.forEach((s, n) => { const C = cortes.get(n); if (!C) return out.push(s);
      let partes = [[0, 1]]; for (const [lo, hi] of C) partes = partes.flatMap(([a, b]) => hi <= a || lo >= b ? [[a, b]] : [[a, lo], [hi, b]].filter(([x, y]) => y - x > 1e-9));
      const dx = s[2] - s[0], dy = s[3] - s[1]; for (const [a, b] of partes) if (Math.hypot(dx, dy) * (b - a) > 1e-4) out.push([s[0] + dx * a, s[1] + dy * a, s[0] + dx * b, s[1] + dy * b]); });
    return out;
  }
  function puentesCintaPapel(pat, aCm, alc, encogidas, W, C) {
    const celda = W * 4, rej = new Map(), clave = (i, j) => i + ',' + j, out = [];
    encogidas.forEach((Q, n) => { let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const [x, y] of Q) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      for (let i = Math.floor(x0 / celda); i <= Math.floor(x1 / celda); i++) for (let j = Math.floor(y0 / celda); j <= Math.floor(y1 / celda); j++) { const k = clave(i, j); if (!rej.has(k)) rej.set(k, []); rej.get(k).push(n); } });
    const cerca = (x, y, r) => { const n = Math.ceil(r / celda), i0 = Math.floor(x / celda), j0 = Math.floor(y / celda), s = new Set(); for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) for (const k of rej.get(clave(i0 + a, j0 + b)) || []) s.add(k); return [...s].map(k => encogidas[k]); };
    // Dónde toca la recta o + t·u a las piezas: el primer t > 0 y el último t < 0 (null si no toca ninguna hasta tmax)
    const toques = (ox, oy, ux, uy, Ps, tmax) => { let tn = null, tp = null; const nx = -uy, ny = ux, E = 1e-4;
      const anota = t => { if (Math.abs(t) > tmax || Math.abs(t) < 1e-6) return; if (t > 0 && (tp == null || t < tp)) tp = t; if (t < 0 && (tn == null || t > tn)) tn = t; };
      for (const Q of Ps) for (let i = 0; i < Q.length; i++) { const p = Q[i], q = Q[(i + 1) % Q.length], hp = (p[0] - ox) * nx + (p[1] - oy) * ny, hq = (q[0] - ox) * nx + (q[1] - oy) * ny;
        if (Math.abs(hp) < 1e-4 && Math.abs(hq) < 1e-4) { anota((p[0] - ox) * ux + (p[1] - oy) * uy); anota((q[0] - ox) * ux + (q[1] - oy) * uy); continue; }
        if ((hp > E && hq > E) || (hp < -E && hq < -E)) continue;
        const f = hp / (hp - hq), x = p[0] + (q[0] - p[0]) * f, y = p[1] + (q[1] - p[1]) * f; anota((x - ox) * ux + (y - oy) * uy); }
      return { tn, tp }; };
    for (const dd of CARAS.desplazamientos(pat, alc)) for (const c of crucesCinta(pat)) {
      const q = GEO.add(c.p, dd), [px, py] = aCm(q), [qx, qy] = aCm(GEO.add(q, c.d)), l0 = Math.hypot(qx - px, qy - py); if (!(l0 > 0)) continue;
      const ux = (qx - px) / l0, uy = (qy - py) / l0, nx = -uy, ny = ux, sn = Math.max(0.05, Math.abs(c.sn || 1)), Lm = W * (1 + Math.sqrt(Math.max(0, 1 - sn * sn))) / (2 * sn) * 1.02;
      const tmax = Math.max(3 * W, 2 * Lm), Ps = cerca(px, py, tmax + W); if (!Ps.length) continue;
      for (const s of [-1, 1]) {
        const ox = px + nx * s * W / 2, oy = py + ny * s * W / 2; let { tn, tp } = toques(ox, oy, ux, uy, Ps, tmax);
        if (tn == null && tp == null) continue;   // ninguna pieza toca este cruce: queda fuera del dibujo
        if (tn == null) tn = -Lm; if (tp == null) tp = Lm;
        for (const r of recortarEn(GEO.P(ox + ux * tn, oy + uy * tn), GEO.P(ox + ux * tp, oy + uy * tp), C)) if (Math.hypot(r[1].x - r[0].x, r[1].y - r[0].y) > 1e-4) out.push([r[0].x, r[0].y, r[1].x, r[1].y]);
      }
    }
    return out;
  }
  // 3.14 · Corte láser, como en Mosaicos: «piezas» (cada línea del mosaico una vez, más el marco) o «celosía» (el marco y los huecos
  // de las piezas encogidas media cinta: queda la cinta de una pieza). En rojo y línea fina, lo que suelen pedir las cortadoras.
  // 3.23: con la obra, el corte es el rectángulo del mosaico y el marco el elegido en «Empezar».
  function svgLaser(pat, M, modo) {
    const rojo = t => t.replace(/stroke="#222222" stroke-width="0\.3"/, 'stroke="#ff0000" stroke-width="0.1"');
    if (modo === 'piezas') return rojo(svgRotulador(pat, M, true)).replace('<title>', '<title>Corte láser · piezas · ');
    const mm = v => (v * 10).toFixed(2), [x0, x1, y0, y1] = zonaCorte(M), Rm = M.R, g = giroDe(pat), cx = M.w / 2, cy = M.h / 2;
    let aCm = q => { q = girar(q, g); return [cx + q.x * Rm, cy - q.y * Rm]; }, ok = null, alc = Math.hypot(M.w, M.h) / 2 / Rm + 2, Ks = null;
    if (M.obra) { aCm = aCmObra(M, Rm); alc = alcanceObra(M, Rm); }
    else if (M.t.modo === 'mos') {
      const n = nDe(M.t), Bq = bloqueNxN(pat, n), [a0, a1, b0, b1] = Bq.caja, mx = (a0 + a1) / 2, my = (b0 + b1) / 2, { lista } = piezasMosaico(pat, n, filasRap(pat, n)), B = CARAS.bordes(pat);
      aCm = q => { q = girar(q, g); return [cx + (q.x - mx) * Rm, cy - (q.y - my) * Rm]; };
      Ks = bloqueCm(pat, n, aCm); if (!Ks.every(esConvexo)) Ks = null; else alc = Math.hypot(a1 - a0, b1 - b0) / 2 + Math.hypot(mx, my) + 2;   // 6.5.1
      const polis = lista.map(t => B[t.k].v.map(q => GEO.add(q, t.d)));
      if (!Ks) ok = c => polis.some(v => dentroPoli(c, v));
    }
    const media = pat.cinta && pat.cinta.w ? (pat.cinta.w + 2 * (pat.cinta.o || 0)) / 2 * Rm : 0.1, d = [...marcoSVG(M, pat, mm)], Fl = zonaCorte(M).forma && OBRAF.crecer(zonaCorte(M).forma, -media);
    for (const P of piezasEn(pat, aCm, alc, ok)) for (const I of encogerPartes(P, media)) {   // 7.0.1: en trozos si se cruza
      if (Ks) { for (const K of Ks) { const Q = recortarPol(recortarConvexo(I, K), x0 + media, y0 + media, x1 - media, y1 - media); if (Q.length >= 3 && Math.abs(areaPol(Q)) >= 0.01) d.push('M' + Q.map(p => mm(p[0]) + ',' + mm(p[1])).join('L') + 'Z'); } continue; }
      const Q0 = recortarPol(I, x0 + media, y0 + media, x1 - media, y1 - media); if (Q0.length < 3) continue;
      for (const Q of Fl ? OBRAF.cortarTodos(Q0.map(([x, y]) => ({ x, y })), Fl).map(v => v.map(p => [p.x, p.y])) : [Q0]) {   // 3.26: con entrantes, varios huecos
        if (Q.length < 3 || Math.abs(areaPol(Q)) < 0.01) continue;
        d.push('M' + Q.map(p => mm(p[0]) + ',' + mm(p[1])).join('L') + 'Z');
      }
    }
    return SVG_PIE(M, pat, mm, d, 'Corte láser · celosía · ', EST_LAS);
  }
  // Marcapáginas calado para Cricut (3.10, como el de Mosaicos 2.23): 4,5 × 15 cm, marco, cabecera maciza con agujero para la borla
  // y el mosaico calado: cada hueco es una pieza encogida media cinta, así que el papel que queda es la cinta, unida al marco.
  // El centro de la pieza (el punto de más simetría) va en el centro de la zona calada.
  const MP = { W: 45, H: 150, marco: 3.5, cab: 20, radio: 3, borla: 2.5, minArea: 4, minAncho: 0.8 };
  function huecosMarca(pat, a, cinta) {
    const x0 = MP.marco, x1 = MP.W - MP.marco, y0 = MP.cab, y1 = MP.H - MP.marco, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const U = Math.abs(pat.rep.v1.x) > 1e-9 ? Math.abs(pat.rep.v1.x) : GEO.len(pat.rep.v1), u = (x1 - x0) / (U * a);
    const out = [];
    for (const P of piezasEn(pat, q => [cx + q.x * u, cy - q.y * u], Math.hypot(x1 - x0, y1 - y0) / 2 / u + 2)) {
      if (P.every(p => p[0] <= x0) || P.every(p => p[0] >= x1) || P.every(p => p[1] <= y0) || P.every(p => p[1] >= y1)) continue;
      for (const I of encogerPartes(P, cinta / 2)) {   // 7.0.1: en trozos si se cruza
      const Q = recortarPol(I, x0, y0, x1, y1); if (Q.length < 3) continue;
      const A = Math.abs(areaPol(Q)); let per = 0; for (let k = 0; k < Q.length; k++) { const p = Q[k], q = Q[(k + 1) % Q.length]; per += Math.hypot(q[0] - p[0], q[1] - p[1]); }
      if (A < MP.minArea || A / (per / 2) < MP.minAncho) continue; // huecos que la cuchilla no corta bien
      out.push(Q); }
    }
    return out;
  }
  function svgMarca(pat, a, cinta, vista) {
    const H = huecosMarca(pat, a, cinta), { W, radio: r } = MP, L = MP.H, cx = W / 2, cy = MP.cab / 2, b = MP.borla, f = v => (+v).toFixed(3).replace(/\.?0+$/, '');
    let d = `M${r},0H${W - r}A${r},${r} 0 0 1 ${W},${r}V${L - r}A${r},${r} 0 0 1 ${W - r},${L}H${r}A${r},${r} 0 0 1 0,${L - r}V${r}A${r},${r} 0 0 1 ${r},0Z`;
    d += `M${cx - b},${cy}A${b},${b} 0 1 0 ${cx + b},${cy}A${b},${b} 0 1 0 ${cx - b},${cy}Z`;
    for (const Q of H) d += 'M' + Q.map(p => f(p[0]) + ',' + f(p[1])).join('L') + 'Z';
    const tam = vista ? 'class="marca-vista" role="img" aria-label="Vista del marcapáginas"' : `width="${W}mm" height="${L}mm"`;
    return { n: H.length, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${L}" ${tam}><title>${pat.nombre} · marcapáginas · Mosaicos</title><path d="${d}" fill="${vista ? 'currentColor' : '#1f3a5f'}" fill-rule="evenodd"/></svg>` };
  }
  function capasPapel(pat, que) {
    const ps = pat.pasos, ch = s => s.replace(/class="t0"/g, 'class="t0" style="stroke-width:1.2"');
    if (que === 'modulo') { const F = MODULOS.formacion(pat); return el(pat.borde, 'ts-fina') + el(GEO.poli(F.v, true), 'borde') + ch(F.tinta.map(([a, b]) => el(GEO.seg(a, b), 't0')).join('')); }
    if (que === 'inicio') return (ps[0].cons || []).map(e => el(e, 'c0')).join('');
    if (que === 'lapiz') return ps.flatMap(p => (p.cons || []).filter(e => e.t !== 'x').map(e => el(e, 'c0'))).join('');
    return (ps[0].cons || []).map(e => el(e, 'c0')).join('') + (suelto(pat) ? '' : el(pat.borde, 'borde')) + ch(tintaFinal(pat));
  }
