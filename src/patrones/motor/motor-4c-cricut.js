  // ===== 6.5 · Cricut: un módulo propio en Calcar (pestaña «Cricut») =====
  // Parte del motor (va detrás de motor-4-papel.js, dentro de la misma función): no se puede leer suelto.
  // Sale del «análisis de Cricut (6.4)». Antes, lo de Cricut estaba repartido (Método, «Más plantillas › Con máquina», marcapáginas
  // y Exportar) y el SVG salía del tamaño del papel elegido (A5 como poco), que no cabe en una Cricut Joy (11,4 cm de ancho).
  // Ahora: tu máquina, sus bases y tus herramientas (se guardan una vez para todas las colecciones); un formato real (postal,
  // tarjeta, marcapáginas o a medida); qué hace la máquina (rotulador, foil y, si se quiere, cortar el contorno); la vista sobre la
  // base al grosor de la punta; y el SVG con las rectas enteras, los trazos en orden y las capas con nombre.
  const CRI_CLAVE = 'mosaicos-cricut-v1';
  // Máquinas: ancho máximo (cm) y sus bases [clave, ancho, largo, nombre]
  const CRI_MAQ = {
    joy: { n: 'Cricut Joy', ancho: 11.4, bases: [['std', 11.4, 16.5, ['Base de 11,4 × 16,5 cm', '11.4 × 16.5 cm mat']], ['larga', 11.4, 30.5, ['Base larga de 11,4 × 30,5 cm', 'Long 11.4 × 30.5 cm mat']], ['tarjetas', 11.4, 15.9, ['Base para tarjetas (11,4 × 15,9 cm)', 'Card mat (11.4 × 15.9 cm)']]] },
    xtra: { n: 'Cricut Joy Xtra', ancho: 21.6, bases: [['std', 21.6, 30.5, ['Base de 21,6 × 30,5 cm', '21.6 × 30.5 cm mat']], ['tarjetas', 21.6, 30.5, ['Base para tarjetas', 'Card mat']]] },
    grande: { n: 'Cricut Explore o Maker', ancho: 29, bases: [['std', 30.5, 30.5, ['Base de 30,5 × 30,5 cm', '30.5 × 30.5 cm mat']], ['larga', 30.5, 61, ['Base de 30,5 × 61 cm', '30.5 × 61 cm mat']]] }
  };
  // Herramientas: [clave, punta (mm), nombre, capa]
  const CRI_HERR = [
    ['r04', 0.4, ['Rotulador fino 0,4 mm', 'Fine pen 0.4 mm'], 'rotulador'],
    ['r10', 1.0, ['Rotulador metalizado 1,0 mm (oro, plata, cobre)', 'Metallic marker 1.0 mm (gold, silver, copper)'], 'rotulador'],
    ['foil', 0.5, ['Foil (herramienta de foil de la Joy)', 'Foil (Cricut Joy foil transfer tool)'], 'foil']];
  // Formatos: [clave, ancho, alto, margen, base que hace falta, nombre, papel oscuro]
  // 6.5.2 · «Tu papel de Empezar»: la misma hoja, el mismo tamaño de pieza y el mismo dibujo que la plantilla de Calcar.
  // Antes, la pestaña partía de una postal con 2 × 2 piezas y la vista no se parecía a la plantilla de la izquierda.
  const CRI_FMT = [
    ['papel', 0, 0, 0, '', ['Tu papel de Empezar', 'Your paper from Start'], false],
    ['postal', 10.5, 14.8, 0.8, 'std', ['Postal 10,5 × 14,8 cm', 'Postcard 10.5 × 14.8 cm'], true],
    ['tarjeta', 10.8, 13.9, 0.8, 'tarjetas', ['Tarjeta con inserto 10,8 × 13,9 cm', 'Insert card 10.8 × 13.9 cm'], false],
    ['marca', 6, 20, 0.5, 'larga', ['Marcapáginas 6 × 20 cm', 'Bookmark 6 × 20 cm'], false],
    ['medida', 0, 0, 0.6, '', ['A medida', 'Custom size'], false]];
  // Qué va en el papel: el mosaico entero o unas pocas piezas
  const CRI_TAM = [['mos', 1, ['Una pieza', 'One piece']], ['mos', 2, ['2 × 2', '2 × 2']], ['mos', 3, ['3 × 3', '3 × 3']], ['columnas', 2, ['Llenar: 2 a lo ancho', 'Fill: 2 across']], ['columnas', 3, ['Llenar: 3 a lo ancho', 'Fill: 3 across']], ['columnas', 4, ['Llenar: 4 a lo ancho', 'Fill: 4 across']], ['columnas', 6, ['Llenar: 6 a lo ancho', 'Fill: 6 across']]];
  const CRI_CORTE = [['', ['Sin cortar', 'No cut']], ['rect', ['Rectángulo de esquinas redondas', 'Rounded rectangle']], ['circulo', ['Círculo', 'Circle']], ['octogono', ['Octógono', 'Octagon']]];
  function criLeer() {
    let o = {}; try { o = JSON.parse(localStorage.getItem(CRI_CLAVE) || '{}') || {}; } catch (e) { }
    return Object.assign({ maq: 'joy', bases: { std: 1 }, herr: { r04: 1 }, h: 'r04', f: 'postal', tam: 'mos|2', marco: 1, hoja: 1, corte: '', mw: 8, mh: 8, lazo: 1 }, o);
  }
  const criGuardar = o => { try { localStorage.setItem(CRI_CLAVE, JSON.stringify(o)); } catch (e) { } };
  const n1 = v => String(+(+v).toFixed(1)).replace('.', tx(',', '.'));
  const cmTxt = (w, h) => `${n1(w)} × ${n1(h)} cm`;
  // El formato elegido, con su tamaño (los «a medida», con lo que haya escrito)
  // 6.6 · Solo tu papel de «Empezar»: los formatos de la Cricut (postal, tarjeta, marcapáginas) se eligen allí, como un papel más
  function criFormato(o, pat) {
    if (pat) { const M = medidas(pat), tarj = Math.abs(M.w - 10.8) < 1e-6 && Math.abs(M.h - 13.9) < 1e-6; return { k: 'papel', w: M.w, h: M.h, m: M.m, base: tarj ? 'tarjetas' : '', nombre: tx(`Tu papel de Empezar ${cmTxt(M.w, M.h)}`, `Your paper from Start ${cmTxt(M.w, M.h)}`), oscuro: !!o.oscuro, M }; }
    if (o.f === 'papel' && pat) { const M = medidas(pat); return { k: 'papel', w: M.w, h: M.h, m: M.m, base: '', nombre: tx(`Tu papel de Empezar ${cmTxt(M.w, M.h)}`, `Your paper from Start ${cmTxt(M.w, M.h)}`), oscuro: false, M }; }
    const F = CRI_FMT.find(f => f[0] === o.f) || CRI_FMT[1];
    const w = F[0] === 'medida' ? Math.min(60, Math.max(2, +o.mw || 8)) : F[1], h = F[0] === 'medida' ? Math.min(120, Math.max(2, +o.mh || 8)) : F[2];
    return { k: F[0], w, h, m: F[3], base: F[4], nombre: tx(...F[5]), oscuro: F[6] };
  }
  // ¿En qué base cabe? La más pequeña de las que tiene la máquina (y si la tienes)
  function criBase(o, Fm) {
    const Q = CRI_MAQ[o.maq] || CRI_MAQ.joy, ok = ([, bw, bl]) => Fm.w <= bw + 1e-6 && Fm.h <= bl + 1e-6;
    if (Fm.w > Q.ancho + 1e-6) return { cabe: false, ancho: Q.ancho };
    const pref = Q.bases.find(b => b[0] === Fm.base && ok(b)), L = pref ? [pref] : Q.bases.filter(b => b[0] !== 'tarjetas' && ok(b)).sort((a, b) => a[2] - b[2]);
    if (!L.length) return { cabe: true, sinBase: true, ancho: Q.ancho };
    const b = L[0]; return { cabe: true, b, tienes: !!(o.bases || {})[b[0]] };
  }
  // Las medidas de la plantilla para el formato: como las de «Tu papel», con la hoja del formato y el tamaño elegido
  function criMedidas(pat, o) {
    const Fm = criFormato(o, pat);
    if (Fm.M) return { M: Fm.M, Fm };   // 6.5.2: exactamente las medidas de la plantilla (también la obra)
    const w = Fm.w, h = Fm.h, m = Fm.m, uw = Math.max(0, w - 2 * m), uh = Math.max(0, h - 2 * m), P = { p: 'medida', o: 'v', w, h, m };
    if (suelto(pat)) { const R = Math.max(0, Math.min(uw, uh) / 2 / 1.1); return { M: { w, h, m, R, Rmax: R, t: { modo: 'radio', v: R }, cabe: true, ok: R > 0.3, cx: w / 2, cy: h / 2, P }, Fm }; }
    const [modo, v] = String(o.tam || 'mos|2').split('|'), { sx, sy } = red(pat), Rmax = Math.min(uw, uh) / 2 / pat.vista;
    return { M: medidasCon(pat, { modo, v: +v || 1 }, w, h, m, uw, uh, Rmax, P, sx, sy), Fm };
  }
  // Un «documento» que solo apunta las líneas y las circunferencias (para la tinta de las estrellas sueltas y la cinta)
  function docLineas() {
    const L = [], C = [];
    return { L, C, w: 0, h: 0, nuevaPagina() { }, recortar() { }, finRecorte() { }, texto() { }, relleno() { }, rellenoColor() { },
      linea(x1, y1, x2, y2) { L.push([x1, y1, x2, y2]); }, circulo(cx, cy, r) { C.push([cx, cy, r]); },
      trazo(pts) { for (let i = 0; i + 1 < pts.length; i++) L.push([pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y]); }, conRecorte(p, f) { f(); } };
  }
  // Las líneas que dibuja la máquina, en cm del papel: [x1, y1, x2, y2] y circunferencias [cx, cy, r]
  function criLineas(pat, M, o) {
    const lazo = PP(pat.id).acabado === 'lazo';   // 6.6: el lazo se elige en «Empezar» (¿Cómo la quieres terminar?)
    if (suelto(pat)) {
      const d = docLineas();
      pat.pasos.forEach(p => (p.tinta || []).forEach(e => DIBUJO.poner(d, e, q => M.cx + q.x * M.R, q => M.cy - q.y * M.R, M.R, 0, 0.3)));
      return { L: d.L, C: d.C };
    }
    if (lazo && cintaDoble(pat)) return { L: lineasCinta(pat, M, true), C: [] };   // 6.5: con los cruces entrelazados (como en la obra terminada)
    const T = mosaicoPapel(pat, M, M.R), L = T.tinta.map(([a, b]) => [a.x, a.y, b.x, b.y]);
    return { L, C: [] };
  }
  // ---- Rectas enteras y trazos en orden ----
  // 1) Las rectas partidas en tramos se juntan (y los tramos repetidos desaparecen): la máquina baja el rotulador una vez por recta.
  // 2) Los tramos que se tocan se encadenan en un solo trazo. 3) Los trazos se ordenan por cercanía, empezando arriba a la izquierda.
  function criEncadenar(L) {
    const G = new Map(), out = [];
    for (const [x1, y1, x2, y2] of L) {
      let dx = x2 - x1, dy = y2 - y1; const l = Math.hypot(dx, dy); if (!(l > 2e-4)) continue; dx /= l; dy /= l;
      if (dx < -1e-9 || (Math.abs(dx) < 1e-9 && dy < 0)) { dx = -dx; dy = -dy; }
      const ka = Math.round(Math.atan2(dy, dx) * 2000), kd = Math.round((-x1 * dy + y1 * dx) * 400), k = ka + '|' + kd;
      if (!G.has(k)) G.set(k, { dx, dy, ox: x1 - dx * (x1 * dx + y1 * dy), oy: y1 - dy * (x1 * dx + y1 * dy), I: [] });
      const g = G.get(k), t1 = x1 * g.dx + y1 * g.dy, t2 = x2 * g.dx + y2 * g.dy; g.I.push([Math.min(t1, t2), Math.max(t1, t2)]);
    }
    for (const g of G.values()) {
      g.I.sort((a, b) => a[0] - b[0]); let a = null;
      for (const I of g.I) { if (a && I[0] <= a[1] + 0.002) a[1] = Math.max(a[1], I[1]); else { if (a) out.push(a.map(t => [g.ox + g.dx * t, g.oy + g.dy * t])); a = I.slice(); } }
      if (a) out.push(a.map(t => [g.ox + g.dx * t, g.oy + g.dy * t]));
    }
    // Encadenar: un grafo con los extremos (a 0,05 mm) y caminos que empiezan por los extremos sueltos
    const key = p => Math.round(p[0] * 200) + ',' + Math.round(p[1] * 200), N = new Map(), usado = new Array(out.length).fill(false);
    out.forEach((s, i) => s.forEach(p => { const q = key(p); if (!N.has(q)) N.set(q, []); N.get(q).push(i); }));
    const trazos = [], libres = n => (N.get(n) || []).filter(i => !usado[i]);
    const caminar = n0 => {
      const pts = []; let n = n0;
      for (;;) { const L2 = libres(n); if (!L2.length) break; const i = L2[0]; usado[i] = true; const s = out[i], ini = key(s[0]) === n;
        if (!pts.length) pts.push(ini ? s[0] : s[1]); pts.push(ini ? s[1] : s[0]); n = key(ini ? s[1] : s[0]); }
      if (pts.length > 1) trazos.push(pts);
    };
    for (const [n, L2] of N) if (L2.length % 2) caminar(n);
    for (const [n] of N) while (libres(n).length) caminar(n);
    return trazos;
  }
  function criOrdenar(trazos, C) {
    const items = trazos.map(p => ({ p })).concat(C.map(c => ({ c }))), hecho = new Array(items.length).fill(false), orden = [];
    let x = 0, y = 0, viaje = 0;
    for (let n = 0; n < items.length; n++) {
      let mj = -1, md = Infinity, rev = false;
      for (let j = 0; j < items.length; j++) { if (hecho[j]) continue; const it = items[j];
        if (it.c) { const d = Math.hypot(it.c[0] + it.c[2] - x, it.c[1] - y); if (d < md) { md = d; mj = j; rev = false; } continue; }
        const a = it.p[0], b = it.p[it.p.length - 1], da = Math.hypot(a[0] - x, a[1] - y), db = Math.hypot(b[0] - x, b[1] - y);
        if (da < md) { md = da; mj = j; rev = false; } if (db < md) { md = db; mj = j; rev = true; } }
      hecho[mj] = true; if (n) viaje += md; const it = items[mj];
      if (it.c) { orden.push({ c: it.c }); x = it.c[0] + it.c[2]; y = it.c[1]; }
      else { const p = rev ? it.p.slice().reverse() : it.p; orden.push({ p }); [x, y] = p[p.length - 1]; }
    }
    return { orden, viaje };
  }
  // ¿Dónde se juntan dos líneas con esta punta? Dos rectas casi paralelas, sin tocarse, a menos de una punta y media
  function criJuntas(segs, puntaCm) {
    const lim = puntaCm * 1.5, celda = 0.5, R = new Map(), sitios = [];
    segs.forEach((s, i) => { const [a, b] = s, x0 = Math.floor(Math.min(a[0], b[0]) / celda), x1 = Math.floor(Math.max(a[0], b[0]) / celda), y0 = Math.floor(Math.min(a[1], b[1]) / celda), y1 = Math.floor(Math.max(a[1], b[1]) / celda);
      for (let gx = x0; gx <= x1; gx++) for (let gy = y0; gy <= y1; gy++) { const k = gx + ',' + gy; if (!R.has(k)) R.set(k, []); R.get(k).push(i); } });
    const visto = new Set(), dPS = (p, a, b) => { const vx = b[0] - a[0], vy = b[1] - a[1], l2 = vx * vx + vy * vy, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / l2)); return Math.hypot(a[0] + vx * t - p[0], a[1] + vy * t - p[1]); };
    for (const L of R.values()) for (let u = 0; u < L.length; u++) for (let v = u + 1; v < L.length; v++) {
      const i = Math.min(L[u], L[v]), j = Math.max(L[u], L[v]), k = i + ',' + j; if (visto.has(k)) continue; visto.add(k);
      const [a, b] = segs[i], [c, d] = segs[j], u1 = [b[0] - a[0], b[1] - a[1]], u2 = [d[0] - c[0], d[1] - c[1]], l1 = Math.hypot(...u1), l2 = Math.hypot(...u2);
      if (l1 < lim || l2 < lim) continue;
      if (Math.abs(u1[0] * u2[1] - u1[1] * u2[0]) / (l1 * l2) > 0.17) continue;   // más de 10°: se cruzan, no se juntan
      const dist = Math.min(dPS(c, a, b), dPS(d, a, b), dPS(a, c, d), dPS(b, c, d)); if (dist < 1e-4 || dist >= lim) continue;
      // solo si van uno junto al otro un buen trecho (no si solo se acercan por una punta)
      const ux = u1[0] / l1, uy = u1[1] / l1, t = q => (q[0] - a[0]) * ux + (q[1] - a[1]) * uy, s0 = Math.max(0, Math.min(t(c), t(d))), s1 = Math.min(l1, Math.max(t(c), t(d)));
      if (s1 - s0 < Math.max(0.2, lim)) continue;
      sitios.push([(a[0] + b[0] + c[0] + d[0]) / 4, (a[1] + b[1] + c[1] + d[1]) / 4, dist]);
    }
    return sitios;
  }
  // El contorno para cortar (en cm del papel)
  function criContorno(Fm, corte) {
    const w = Fm.w, h = Fm.h, f = v => (v * 10).toFixed(2);
    if (corte === 'circulo') { const r = Math.min(w, h) / 2, cx = w / 2, cy = h / 2; return `M${f(cx + r)},${f(cy)}A${f(r)},${f(r)} 0 1 1 ${f(cx - r)},${f(cy)}A${f(r)},${f(r)} 0 1 1 ${f(cx + r)},${f(cy)}Z`; }
    if (corte === 'octogono') { const r = Math.min(w, h) / 2 / Math.cos(Math.PI / 8), cx = w / 2, cy = h / 2; return 'M' + [...Array(8)].map((_, i) => { const a = Math.PI / 8 + i * Math.PI / 4; return f(cx + r * Math.cos(a)) + ',' + f(cy + r * Math.sin(a)); }).join('L') + 'Z'; }
    if (corte === 'rect') { const r = Math.min(0.5, w / 6, h / 6); return `M${f(r)},0H${f(w - r)}A${f(r)},${f(r)} 0 0 1 ${f(w)},${f(r)}V${f(h - r)}A${f(r)},${f(r)} 0 0 1 ${f(w - r)},${f(h)}H${f(r)}A${f(r)},${f(r)} 0 0 1 0,${f(h - r)}V${f(r)}A${f(r)},${f(r)} 0 0 1 ${f(r)},0Z`; }
    return '';
  }
  // Todo lo que hace falta para la vista y el archivo
  function criCalcular(pat, o) {
    const { M, Fm } = criMedidas(pat, o), herr = CRI_HERR.find(x => x[0] === o.h) || CRI_HERR[0], puntaCm = herr[1] / 10;
    if (!M.ok) return { M, Fm, herr, ok: false };
    const { L, C } = criLineas(pat, M, o), crudo = L.length + C.length;
    if (o.f !== 'papel' && o.marco && !suelto(pat) && M.t.modo !== 'mos') { const x0 = M.m, x1 = M.w - M.m, y0 = M.m, y1 = M.h - M.m; L.push([x0, y0, x1, y0], [x1, y0, x1, y1], [x1, y1, x0, y1], [x0, y1, x0, y0]); }
    const trazos = criEncadenar(L), { orden, viaje } = criOrdenar(trazos, C), segs = trazos.flatMap(p => p.slice(1).map((q, i) => [p[i], q]));
    let tinta = 0; segs.forEach(([a, b]) => { tinta += Math.hypot(b[0] - a[0], b[1] - a[1]); }); C.forEach(c => { tinta += 2 * Math.PI * c[2]; });
    const rectas = new Set(segs.map(([a, b]) => { let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy); dx /= l; dy /= l; if (dx < 0) { dx = -dx; dy = -dy; } return Math.round(Math.atan2(dy, dx) * 2000) + '|' + Math.round((-a[0] * dy + a[1] * dx) * 400); })).size;
    const caja = segs.length || C.length ? (() => { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; segs.forEach(s => s.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); })); C.forEach(([x, y, r]) => { x0 = Math.min(x0, x - r); y0 = Math.min(y0, y - r); x1 = Math.max(x1, x + r); y1 = Math.max(y1, y + r); }); return [x0, y0, x1, y1]; })() : null;
    return { M, Fm, herr, ok: true, L, orden, viaje, tinta, crudo, trazos: orden.length, rectas, juntas: criJuntas(segs, puntaCm), caja, base: criBase(o, Fm) };
  }
  const criD = (it, f) => it.c ? (([cx, cy, r]) => `M${f(cx + r)},${f(cy)}A${f(r)},${f(r)} 0 1 1 ${f(cx - r)},${f(cy)}A${f(r)},${f(r)} 0 1 1 ${f(cx + r)},${f(cy)}`)(it.c) : 'M' + it.p.map(([x, y]) => f(x) + ',' + f(y)).join('L');
  // El SVG para Design Space: en milímetros, una capa por operación, con nombre
  function criSVG(pat, o, K) {
    const f = v => (v * 10).toFixed(2), W = f(K.Fm.w), H = f(K.Fm.h), cap = K.herr[3], pmm = K.herr[1];
    const capas = [];
    if (o.hoja) capas.push(`<g id="0-hoja-no-se-dibuja"><title>0 · ${tx('Borde de la hoja: solo para colocarla, no se dibuja', 'Sheet edge: only to position it, not drawn')}</title><path d="M0,0H${W}V${H}H0Z" fill="none" stroke="#b8b8b8" stroke-width="0.2" stroke-linejoin="round"/></g>`);
    capas.push(`<g id="1-${cap === 'foil' ? 'foil' : 'dibujar-rotulador'}"><title>1 · ${cap === 'foil' ? tx('Foil', 'Foil') : tx('Dibujar con rotulador', 'Draw with a pen')}</title><path d="${K.orden.map(it => criD(it, f)).join('')}" fill="none" stroke="${cap === 'foil' ? '#b08d2e' : '#1f3a5f'}" stroke-width="${pmm}" stroke-linecap="round" stroke-linejoin="round"/></g>`);
    const ct = criContorno(K.Fm, o.corte); if (ct) capas.push(`<g id="2-cortar"><title>2 · ${tx('Cortar', 'Cut')}</title><path d="${ct}" fill="none" stroke="#000000" stroke-width="0.2" stroke-linejoin="round"/></g>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}"><title>${esc(`${pat.nombre} · ${COL.nombre} · Mosaicos · ${cmTxt(K.Fm.w, K.Fm.h)} · ${(CRI_MAQ[o.maq] || CRI_MAQ.joy).n}`)}</title>${capas.join('')}</svg>`;
  }
  // La vista: la base de la máquina, la hoja encima (arriba a la izquierda) y las líneas al grosor de la punta
  function criVista(K, o, hasta) {
    const b = K.base && K.base.b, BW = b ? b[1] : Math.max(K.Fm.w + 0.6, 11.4), BL = b ? b[2] : K.Fm.h + 1, pad = 0.4, s = 10;
    const oscuro = K.Fm.oscuro, linea = oscuro ? '#e7c766' : '#1f2a44', papel = oscuro ? '#141414' : '#ffffff', f = v => (v * s).toFixed(2), ox = pad, oy = pad;
    const n = hasta == null ? K.orden.length : hasta, rej = [];
    for (let x = 1; x < BW; x++) rej.push(`M${f(x)},0V${f(BL)}`); for (let y = 1; y < BL; y++) rej.push(`M0,${f(y)}H${f(BW)}`);
    const d = K.orden.slice(0, n).map(it => criD(it, v => (v * s).toFixed(2))).join('');
    const juntas = (K.juntas || []).slice(0, 60).map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.25)}" fill="none" stroke="${oscuro ? '#ffffff' : '#000000'}" stroke-width="1.2" stroke-dasharray="2 2"/>`).join('');
    const ct = criContorno(K.Fm, o.corte).replace(/-?\d+(\.\d+)?/g, m => (+m * s / 10).toFixed(2));
    return `<svg viewBox="${-ox * s} ${-oy * s} ${(BW + 2 * pad) * s} ${(BL + 2 * pad) * s}" role="img" aria-label="${esc(tx(`Vista de la base: la hoja de ${cmTxt(K.Fm.w, K.Fm.h)} arriba a la izquierda y ${K.trazos} trazos`, `Mat view: the ${cmTxt(K.Fm.w, K.Fm.h)} sheet at the top left and ${K.trazos} strokes`))}" class="cri-svg">
      <rect x="0" y="0" width="${f(BW)}" height="${f(BL)}" rx="6" fill="var(--suave, #eef2ee)" stroke="var(--line, #888)" stroke-width="1.5"/>
      <path d="${rej.join('')}" stroke="var(--line, #999)" stroke-width="0.5" opacity=".5"/>
      <rect x="0" y="0" width="${f(K.Fm.w)}" height="${f(K.Fm.h)}" fill="${papel}" stroke="var(--texto, #222)" stroke-width="1"/>
      ${ct ? `<path d="${ct}" fill="none" stroke="${oscuro ? '#ffffff' : '#000000'}" stroke-width="1" stroke-dasharray="5 3"/>` : ''}
      <path d="${d}" fill="none" stroke="${linea}" stroke-width="${(K.herr[1] / 10 * s).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>${juntas}</svg>`;
  }
  // Los pasos en Design Space, según la herramienta y si hay corte
  function criPasos(K, o) {
    const foil = K.herr[3] === 'foil', b = K.base && K.base.b, med = cmTxt(K.Fm.w, K.Fm.h);
    const P = [
      ['sub', tx('Design Space › Nuevo proyecto › Subir › Subir imagen › elige el SVG › Subir. Luego insértalo en el lienzo.', 'Design Space › New project › Upload › Upload image › choose the SVG › Upload. Then insert it on the canvas.')],
      ['med', tx(`Comprueba que mide ${med} (con «Mostrar las medidas» o en Tamaño). Si no, cierra el candado y escribe el ancho: ${n1(K.Fm.w)} cm.`, `Check it measures ${med} (Size). If not, lock the ratio and type the width: ${n1(K.Fm.w)} cm.`)],
      ['op', foil ? tx('Desagrupa y elige la capa «1 · Foil»: Operación › Foil › Fino. El foil se hace desde Design Space en el ordenador.', 'Ungroup and pick the “1 · Foil” layer: Operation › Foil › Fine. Foil is done from Design Space on a computer.')
        : tx('Desagrupa y elige la capa «1 · Dibujar con rotulador»: Operación › Rotulador (Dibujar) y el color de tu rotulador. Si no lo cambias, la máquina CORTA la hoja por todas las líneas.', 'Ungroup and pick the “1 · Draw with a pen” layer: Operation › Pen (Draw) and your pen colour. If you do not change it, the machine CUTS the sheet along every line.')],
      ...(o.hoja ? [['hoja', tx('Capa «0 · Borde de la hoja»: Operación › Rotulador, en otro color. Cuando la máquina pida ese color, quita el rotulador y pulsa Ir: lo recorre en el aire y sirve para colocar la hoja.', 'The “0 · Sheet edge” layer: Operation › Pen, in another colour. When the machine asks for that colour, take the pen out and press Go: it traces it in the air and helps place the sheet.')]] : []),
      ...(o.corte ? [['cor', tx('La capa «2 · Cortar» se queda en Corte básico.', 'The “2 · Cut” layer stays as Basic cut.')]] : []),
      ['adj', tx('Selecciona todo › Adjuntar: así nada se mueve de su sitio.', 'Select all › Attach: so nothing moves.')],
      ['base', b ? tx(`Hacer › En base › ${tx(...b[3])}. En la vista de la base, arrastra el dibujo a la esquina de arriba a la izquierda y pon la hoja en esa misma esquina de la base.`, `Make › On Mat › ${tx(...b[3])}. In the mat preview, drag the design to the top left corner and put the sheet in that same corner of the mat.`) : tx('Hacer › Sin base (material Smart) o en la base que te pida.', 'Make › Without mat (Smart material) or on the mat it asks for.')],
      ...(foil ? [['hoj', tx('Pega la hoja de foil (la cara de color hacia arriba) sobre el papel con cinta por los cuatro lados, sin tapar el dibujo. Material: el de tu papel (cartulina gruesa para 300 g o más).', 'Tape the foil sheet (colour side up) over the paper on all four sides, without covering the design. Material: your paper (heavy cardstock for 300 gsm or more).')]] : [['mat', tx('Material: cartulina gruesa (papel de acuarela de 300 g o más). Solo cuenta si hay corte.', 'Material: heavy cardstock (300 gsm watercolour paper or more). It only matters if there is a cut.')]]),
      ['prb', tx('La primera vez, haz una prueba en papel normal.', 'The first time, do a test on plain paper.')]];
    return P;
  }
  // La pestaña «Cricut»
  function txtCricut(pat) {
    const o = criLeer(), Q = CRI_MAQ[o.maq] || CRI_MAQ.joy;
    const fmt = CRI_FMT.map(([k, , , , , n]) => `<button data-v="${k}">${tx(...n)}</button>`).join('');
    const tam0 = suelto(pat) ? '' : `<p style="margin:12px 0 4px" id="cri-tam-l">${tx('Cuánto mosaico', 'How much pattern')}</p><div class="ops" role="group" aria-labelledby="cri-tam-l" id="cri-tam">${CRI_TAM.map(([m, v, n]) => `<button data-v="${m}|${v}">${tx(...n)}</button>`).join('')}</div>
      <label class="fila mt"><input type="checkbox" id="cri-marco"> ${tx('Con marco por el margen (al llenar la hoja)', 'With a frame along the margin (when filling the sheet)')}</label>`;
    const lazo0 = !suelto(pat) && cintaDoble(pat) ? `<label class="fila mt"><input type="checkbox" id="cri-lazo"> ${tx('Lazo: los dos bordes de la cinta, entrelazados', 'Interlace: both edges of the band, woven')}</label>` : '';
    return `<section class="tarj" data-m="calcar" id="cri-tarj"><h2 style="margin-top:0">${tx('Con tu Cricut', 'With your Cricut')}</h2>
        <div class="aviso cri-nocabe" id="cri-nocabe" role="status" hidden></div>
        <p class="muted" id="cri-que" style="margin:0">${tx('La máquina dibuja el mosaico con rotulador o con foil en una postal, una tarjeta o un marcapáginas, del tamaño justo para tu base; luego lo pintas a mano. El archivo lleva las rectas enteras, los trazos en orden y una capa por operación.', 'The machine draws the pattern with a pen or foil on a postcard, a card or a bookmark, sized for your mat; then you paint it by hand. The file has whole straight lines, strokes in order and one layer per operation.')}</p>
        <details class="plegable mt" id="cri-mia"><summary><h3 style="margin:0">${tx('Tu Cricut', 'Your Cricut')}: <span id="cri-mia-r"></span></h3></summary>
          <p style="margin:10px 0 4px" id="cri-maq-l">${tx('Máquina', 'Machine')}</p><div class="ops" role="group" aria-labelledby="cri-maq-l" id="cri-maq">${Object.entries(CRI_MAQ).map(([k, q]) => `<button data-v="${k}">${q.n}</button>`).join('')}</div>
          <p style="margin:10px 0 4px">${tx('Bases que tienes', 'Mats you have')}</p><div id="cri-bases"></div>
          <p style="margin:10px 0 4px">${tx('Herramientas que tienes', 'Tools you have')}</p><div id="cri-herrs">${CRI_HERR.map(([k, , n]) => `<label class="fila"><input type="checkbox" data-h="${k}"> ${tx(...n)}</label>`).join('')}</div>
          <p class="muted" style="margin:6px 0 0">${tx('Se guarda para todos los patrones.', 'Saved for every pattern.')}</p></details>
        <ul class="medidas mt" id="cri-tu"><li><span>${tx('Tu papel', 'Your paper')}</span><b id="cri-papel"></b></li><li id="cri-lazo-f"><span>${tx('Acabado', 'Finish')}</span><b id="cri-lazo-t"></b></li></ul>
        <p class="muted" style="margin:6px 0 0">${tx('El papel, el tamaño de la pieza, el giro y si va con lazo se deciden en «Empezar»: aquí sale el mismo dibujo.', 'The paper, the tile size, the rotation and the interlace are chosen in «Start»: the same drawing shows here.')} <a href="#e/${pat.id}/proyecto">${tx('Cambiarlo en «Empezar»', 'Change it in «Start»')}</a></p>
        <label class="fila mt"><input type="checkbox" id="cri-osc"> ${tx('Papel negro u oscuro', 'Black or dark paper')}</label>
        <p style="margin:12px 0 4px" id="cri-h-l">${tx('Con qué', 'With what')}</p><div class="ops" role="group" aria-labelledby="cri-h-l" id="cri-h">${CRI_HERR.map(([k, , n]) => `<button data-v="${k}">${tx(...n)}</button>`).join('')}</div>
        <p style="margin:12px 0 4px" id="cri-c-l">${tx('Cortar el contorno', 'Cut the outline')}</p><div class="ops" role="group" aria-labelledby="cri-c-l" id="cri-c">${CRI_CORTE.map(([k, n]) => `<button data-v="${k}">${tx(...n)}</button>`).join('')}</div>
        <label class="fila mt"><input type="checkbox" id="cri-hoja"> ${tx('Con el borde de la hoja, para colocarla (no se dibuja)', 'With the sheet edge, to place it (not drawn)')}</label>
        <p class="muted" id="cri-izq-t" style="margin:10px 0 0">${tx('El dibujo de la izquierda es lo que hace la máquina: tu hoja sobre la base, al grosor de la punta.', 'The drawing on the left is what the machine does: your sheet on the mat, at the width of the tip.')}</p>
        <p class="cri-medida" id="cri-medida" role="status"></p>
        <ul class="medidas" id="cri-datos"></ul>
        <p class="aviso" id="cri-aviso" role="status" hidden></p>
        <div class="ops mt"><button class="prim" id="cri-svg">${tx('Descargar el SVG para Design Space', 'Download the SVG for Design Space')}</button><button id="cri-orden">${tx('Ver el orden de los trazos', 'Show the stroke order')}</button><button id="cri-prueba">${tx('Prueba de escala (5 cm)', 'Scale test (5 cm)')}</button></div>
        <p class="muted" id="cri-msg" role="status" style="margin:6px 0 0"></p>
        <details class="aj-d mt" id="cri-pasos-d"><summary id="cri-pasos-h"><span>${tx('Los pasos en Design Space', 'The steps in Design Space')} <small id="cri-pasos-n"></small></span></summary><ol class="cri-pasos" id="cri-pasos"></ol></details>
      </section>`;
  }
  const CRI_PRUEBA = `<svg xmlns="http://www.w3.org/2000/svg" width="50mm" height="50mm" viewBox="0 0 50 50"><title>Mosaicos · prueba de escala para Cricut · el cuadrado mide 5 × 5 cm</title><g id="0-contorno-5cm"><path d="M0,0H50V50H0Z" fill="none" stroke="#000000" stroke-width="0.2"/></g><g id="1-dibujo"><path d="M5,5L45,5M5,9L9,9M9,9L13,9M13,9L17,9M17,9L21,9M21,9L25,9M25,9L29,9M29,9L33,9M33,9L37,9M37,9L41,9M41,9L45,9M6,15L6,23M6.5,15L6.5,23M14,15L14,23M14.75,15L14.75,23M22,15L22,23M23,15L23,23M30,15L30,23M31.5,15L31.5,23M38,15L38,23M40,15L40,23M34,37L25,46L16,37L25,28ZM31.36,43.36L18.64,43.36L18.64,30.64L31.36,30.64Z" fill="none" stroke="#1f3a5f" stroke-width="0.4" stroke-linecap="round"/></g></svg>`;
  // 6.6 · Un solo dibujo: en la pestaña Cricut, el dibujo grande de la izquierda es el de la máquina (antes salía pequeño, abajo,
  // y a la izquierda seguía la plantilla de Calcar). Se cambia al abrir y al cerrar la pestaña (evento «mosaicos-pestana»).
  function criLienzo() {
    const v = $('vista'); if (!v) return;
    let c = $('cri-vista'); if (!c) { v.insertAdjacentHTML('afterend', '<div class="cri-vista cri-izq" id="cri-vista" hidden></div>'); c = $('cri-vista'); }
    const p = $('pp-cricut'), on = !!$('cri-tarj') && (p ? !p.hidden : false) && !!$('et-cricut') && $('et-cricut').getAttribute('aria-selected') === 'true';   // 7.0: en su etapa
    c.hidden = !on; v.hidden = on;
    { const n = $('cri-nocabe'); if (n) n.hidden = !(on && n.dataset.no); }   // 7.1: va encima del dibujo, fuera de la pestaña
  }
  document.addEventListener('mosaicos-pestana', criLienzo);
  function enlazarCricut(pat) {
    if (!$('cri-tarj')) return;
    const o = criLeer(), st = PP(pat.id);
    o.f = 'papel';   // 6.6: siempre tu papel de «Empezar»
    { const cz = $('etapa').querySelector('.cz'); if (cz) cz.before($('cri-nocabe')); }   // 7.1: el aviso, antes del dibujo (en el iPhone quedaba a más de una pantalla)
    ajustarCricut();
    criLienzo();
    const marcar = (id, v) => $(id) && $(id).querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
    let K = null, anim = 0;
    const pasosHechos = () => (st.criPasos = st.criPasos || {});
    function pintar() {
      clearInterval(anim); anim = 0;
      const Q = CRI_MAQ[o.maq] || CRI_MAQ.joy;
      marcar('cri-maq', o.maq); marcar('cri-h', o.h); marcar('cri-c', o.corte);
      $('cri-bases').innerHTML = Q.bases.map(([k, , , n]) => `<label class="fila"><input type="checkbox" data-b="${k}"${(o.bases || {})[k] ? ' checked' : ''}> ${tx(...n)}</label>`).join('');
      $('cri-herrs').querySelectorAll('[data-h]').forEach(x => { x.checked = !!(o.herr || {})[x.dataset.h]; });
      $('cri-mia-r').textContent = `${Q.n} · ${CRI_HERR.filter(h => (o.herr || {})[h[0]]).map(h => tx(...h[2]).split(' (')[0]).join(', ') || tx('sin herramientas marcadas', 'no tools ticked')}`;
      $('cri-hoja').checked = !!o.hoja; $('cri-osc').checked = !!o.oscuro;
      { const M0 = medidas(pat), conLazo = !suelto(pat) && cintaDoble(pat); $('cri-papel').textContent = `${nombrePapel(M0)} · ${tamTxt(pat, M0.R, tx('radio de la pieza ', 'tile radius '))}`.replace(/^papel de /, ''); $('cri-lazo-f').hidden = !conLazo; if (conLazo) $('cri-lazo-t').textContent = st.acabado === 'lazo' ? tx('Lazo: los dos bordes de la cinta, entrelazados', 'Interlace: both edges of the strap, woven') : tx('Alicatado: el eje de la cinta', 'Tilework: the axis of the strap'); }
      { o.oscuro = papelDe(pat) === 'negro' ? 1 : 0;   // 7.0: el papel, de Empezar (la herramienta se cambia allí al elegir línea dorada o blanca)
        const f = $('cri-osc') && $('cri-osc').closest('label'); if (f) f.hidden = true; }
      K = criCalcular(pat, o);
      const avisos = [];
      if (!K.ok) { $('cri-vista').innerHTML = ''; criLienzo(); $('cri-medida').textContent = tx('El margen es demasiado grande para esta hoja.', 'The margin is too large for this sheet.'); $('cri-datos').innerHTML = ''; $('cri-svg').disabled = true; $('cri-aviso').hidden = true; return; }
      $('cri-svg').disabled = false;
      window.MOSAICOS_CRI = { L: K.L, orden: K.orden };   // para las pruebas: las líneas antes y después de juntarlas
      $('cri-vista').innerHTML = criVista(K, o); criLienzo();
      $('cri-medida').innerHTML = `${tx('En Design Space debe medir', 'In Design Space it must measure')} <b>${cmTxt(K.Fm.w, K.Fm.h)}</b>`;
      const pieza = suelto(pat) ? tx(`Radio de la estrella: ${n1(K.M.R)} cm`, `Star radius: ${n1(K.M.R)} cm`) : COL.sinRadio ? tx(`Lado de la pieza: ${n1(K.M.R * ladosPieza(pat)[0])} cm`, `Tile side: ${n1(K.M.R * ladosPieza(pat)[0])} cm`) : tx(`Radio de la pieza: ${n1(K.M.R)} cm`, `Tile radius: ${n1(K.M.R)} cm`);
      $('cri-datos').innerHTML = [[tx('Hoja', 'Sheet'), `${K.Fm.nombre.replace(/ \d.*$/, '')} · ${cmTxt(K.Fm.w, K.Fm.h)}`], [tx('Pieza', 'Tile'), pieza],
        [tx('Trazos (veces que baja la punta)', 'Strokes (times the tip goes down)'), `${K.trazos}${K.crudo > K.trazos ? tx(` (sin juntar serían ${K.crudo})`, ` (${K.crudo} without joining)`) : ''}`],
        [tx('Línea dibujada', 'Line drawn'), `${n1(K.tinta / 100)} m`], [tx('Base', 'Mat'), K.base.cabe ? K.base.b ? tx(...K.base.b[3]) : tx('Sin base (material Smart)', 'No mat (Smart material)') : '—']]
        .map(([a, b]) => `<li><span>${a}</span><b>${b}</b></li>`).join('');
      // 6.7 · Si tu papel no cabe, el aviso va arriba, con los papeles de la Cricut; sin «Debe medir», datos ni pasos (que daban por bueno
      // un A4 en la Joy) y la descarga queda como «Descargar de todos modos»
      const noCabe = !K.base.cabe;
      $('cri-nocabe').dataset.no = noCabe ? '1' : ''; criLienzo();
      $('cri-nocabe').innerHTML = noCabe ? `<span>${esc(tx(`Tu papel de «Empezar» (${cmTxt(K.Fm.w, K.Fm.h)}) no cabe en tu Cricut: dibuja como mucho ${n1(K.base.ancho)} cm de ancho. Elige un papel:`, `Your paper from «Start» (${cmTxt(K.Fm.w, K.Fm.h)}) does not fit your Cricut: it draws at most ${n1(K.base.ancho)} cm wide. Choose a paper:`))}</span><span class="ops mt" id="cri-pp" role="group" aria-label="${tx('Papeles para la Cricut', 'Papers for the Cricut')}">${PAPELES_CRI.map(([k, , , , n]) => `<button type="button" data-cri="${k}">${tx(...n).replace(/ (?=\d)/, '<br>').replace(/ × /, '&nbsp;×&nbsp;')}</button>`).join('')}</span>` : '';
      ['cri-medida', 'cri-datos', 'cri-pasos-d'].forEach(id => { const e = $(id); if (e) e.hidden = noCabe; });
      $('cri-svg').classList.toggle('prim', !noCabe); $('cri-svg').textContent = noCabe ? tx('Descargar de todos modos', 'Download anyway') : tx('Descargar el SVG para Design Space', 'Download the SVG for Design Space');
      if (!noCabe && K.base.b && !K.base.tienes) avisos.push(tx(`Para esto hace falta la ${tx(...K.base.b[3]).replace(/^Base/, 'base')}, que no tienes marcada en «Tu Cricut».`, `This needs the ${tx(...K.base.b[3])}, which is not ticked in “Your Cricut”.`));
      if (!(o.herr || {})[K.herr[0]]) avisos.push(tx('Esa herramienta no la tienes marcada en «Tu Cricut».', 'That tool is not ticked in “Your Cricut”.'));
      if (K.herr[3] === 'foil' && K.caja && (K.caja[2] - K.caja[0] > 9.1 || K.caja[3] - K.caja[1] > 14.2)) avisos.push(tx('El dibujo pasa de 9 × 14 cm: no cabe bajo una hoja de foil de 10,1 × 15,2 cm con su cinta. En «Empezar», elige un margen mayor o una hoja más pequeña.', 'The design is over 9 × 14 cm: it does not fit under a 10.1 × 15.2 cm foil sheet with its tape. In «Start», choose a wider margin or a smaller sheet.'));
      if (K.Fm.oscuro && K.herr[0] === 'r04') avisos.push(tx('En papel negro, un rotulador fino negro, marrón o gris no se ve: usa foil o un rotulador metalizado.', 'On black paper a fine black, brown or grey pen does not show: use foil or a metallic marker.'));
      if (K.juntas.length) avisos.push(tx(`En ${K.juntas.length} ${K.juntas.length === 1 ? 'sitio' : 'sitios'} (con un círculo a trazos en la vista) dos líneas quedan a menos de una punta y media (${n1(K.herr[1] * 1.5)} mm): se juntarán. En «Empezar», haz las piezas más grandes.`, `In ${K.juntas.length} ${K.juntas.length === 1 ? 'place' : 'places'} (dashed circle in the view) two lines are closer than one and a half tips (${n1(K.herr[1] * 1.5)} mm): they will merge. Use fewer, larger tiles.`));
      $('cri-aviso').hidden = !avisos.length; $('cri-aviso').innerHTML = avisos.map(a => `<span>${esc(a)}</span>`).join('<br>') + '';
      if ($('cri-pp')) $('cri-pp').onclick = e => { const b = e.target.closest('[data-cri]'); if (b) { ponerPapelCricut(b.dataset.cri); history.replaceState(null, '', '#e/' + pat.id + '/cricut'); verEstrella(pat, 'cricut'); const t = $('cri-svg'); if (t) t.focus(); } };
      const H = pasosHechos();
      $('cri-pasos').innerHTML = criPasos(K, o).map(([k, t]) => `<li><label class="fila"><input type="checkbox" data-p="${k}"${H[k] ? ' checked' : ''}> ${esc(t)}</label></li>`).join(''); cuentaPasos();
      { const r = $('aj-cri-r'); if (r) r.textContent = [Q.n, tx(...CRI_CORTE.find(x => x[0] === o.corte)?.[1] || ['', '']), o.hoja ? tx('con el borde de la hoja', 'with the sheet edge') : ''].filter(Boolean).join(' · '); }
    }
    const cambio = () => { criGuardar(o); pintar(); };
    const cuentaPasos = () => { const X = [...$('cri-pasos').querySelectorAll('input')]; $('cri-pasos-n').textContent = X.length ? tx(`${X.filter(x => x.checked).length} de ${X.length} hechos`, `${X.filter(x => x.checked).length} of ${X.length} done`) : ''; };
    $('cri-maq').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { o.maq = b.dataset.v; cambio(); } };
    $('cri-bases').onchange = e => { const x = e.target.closest('[data-b]'); if (x) { o.bases = Object.assign({}, o.bases, { [x.dataset.b]: x.checked ? 1 : 0 }); cambio(); } };
    $('cri-herrs').onchange = e => { const x = e.target.closest('[data-h]'); if (x) { o.herr = Object.assign({}, o.herr, { [x.dataset.h]: x.checked ? 1 : 0 }); cambio(); } };
    $('cri-osc').onchange = e => { o.oscuro = e.target.checked ? 1 : 0; if (o.oscuro && o.h === 'r04' && (o.herr || {}).foil) o.h = 'foil'; cambio(); };
    $('cri-h').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { o.h = b.dataset.v; cambio(); } };
    $('cri-c').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { o.corte = b.dataset.v; cambio(); } };
    $('cri-hoja').onchange = e => { o.hoja = e.target.checked ? 1 : 0; cambio(); };
    $('cri-pasos').onchange = e => { const x = e.target.closest('[data-p]'); if (x) { pasosHechos()[x.dataset.p] = x.checked ? 1 : 0; guardar(); cuentaPasos(); } };
    $('cri-svg').onclick = async () => {
      if (!K || !K.ok) return;
      const nombre = `cricut-${o.maq}-${K.herr[3] === 'foil' ? 'foil' : 'rotulador'}-${pat.id}-${K.Fm.k === 'medida' || K.Fm.k === 'papel' ? `${n1(K.Fm.w).replace(',', '.')}x${n1(K.Fm.h).replace(',', '.')}` : K.Fm.k}.svg`;
      $('cri-msg').textContent = await DIBUJO.entregar(new Blob([criSVG(pat, o, K)], { type: 'image/svg+xml' }), nombre);
    };
    $('cri-prueba').onclick = async () => { $('cri-msg').textContent = await DIBUJO.entregar(new Blob([CRI_PRUEBA], { type: 'image/svg+xml' }), 'cricut-prueba-de-escala-5cm.svg'); };
    $('cri-orden').onclick = () => {
      if (!K || !K.ok) return; clearInterval(anim);
      if (REDUCIR.matches) { anunciar(tx(`${K.trazos} trazos, de arriba a la izquierda hacia el final.`, `${K.trazos} strokes, from the top left to the end.`)); return; }
      let n = 0; const paso = Math.max(1, Math.ceil(K.orden.length / 120));
      anim = setInterval(() => { n += paso; if (!$('cri-vista')) { clearInterval(anim); return; } $('cri-vista').innerHTML = criVista(K, o, Math.min(n, K.orden.length)); if (n >= K.orden.length) { clearInterval(anim); anim = 0; } }, 50);
    };
    pintar();
  }
  // ---- Fuera de Calcar: un acceso visible en la ficha de cada patrón (#e/<id>/cricut abre Calcar en su pestaña) ----
  const enlaceCricut = pat => `<a class="btn-pill cri-pill" href="#e/${pat.id}/cricut"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="7" width="18" height="10" rx="2"/><path d="M12 7v6l-2 3M7 17v3M17 17v3"/></svg><span class="cri-t">${tx('Cricut', 'Cricut')}</span></a>`;
