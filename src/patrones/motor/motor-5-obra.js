/* ===== Motor común · parte 5 de 5: 6 · Obra, cartela, acabado y exportar (4.0) =====
   El motor es una sola función (de la parte 1 a la 5): este archivo no se puede leer suelto. herramientas/construir.js
   junta las cinco partes, en orden, en comun/motor.js. Antes estaba todo en src/patrones/app.js (364 KB). */
  // ---------- 6 · Obra (3.21): componer la obra para exponerla, su cartela y el acabado ----------
  // El patrón se corta por un rectángulo centrado en una pieza (o entre dos). Con «Por los centros», el rectángulo mide justo
  // medias repeticiones, así que cada borde pasa por centros de piezas y los bordes opuestos quedan iguales. Alrededor va un
  // marco (filete, cinta, cenefa ajedrezada o dientes de sierra) y el aire hasta el borde de la hoja, que en parte tapará el paspartú.
  const OBRA_TAM = [['A4', 21, 29.7, 'A4'], ['A3', 29.7, 42, 'A3'], ['h3141', 31, 41, 'Hoja 31 × 41'], ['h3651', 36, 51, 'Hoja 36 × 51'], ['m4050', 40, 50, 'Marco 40 × 50'], ['m5070', 50, 70, 'Marco 50 × 70'], ['h5676', 56, 76, 'Pliego 56 × 76'], ['medida', 0, 0, 'A medida']];
  const OBRA_MARCO = { nada: ['Sin marco', 0], filete: ['Filete', 0], cinta: ['Cinta', 0.6], doble: ['Cinta y filete', 1], ajedrez: ['Cenefa ajedrezada', 1], sierra: ['Dientes de sierra', 1], lazo: ['Cinta entrelazada', 1] };
  // 3.24 · La forma del corte, la composición (panel o zócalo con almenillas), la banda para rotular y las obras de varias hojas
  // 3.27: los polígonos juntos y los tres arcos juntos; «Arco» pasa a «Arco de medio punto»
  const OBRA_FORMA = { rect: 'Rectángulo', cuadrado: 'Cuadrado', rombo: 'Rombo', triangulo: 'Triángulo', hexagono: 'Hexágono', octogono: 'Octógono', dodecagono: 'Dodecágono', tondo: 'Tondo', estrella8: 'Estrella de ocho', arco: 'Arco de medio punto', apuntado: 'Arco apuntado', herradura: 'Arco de herradura' };
  const ROT_SEP = 0.5, MOLDURA = 2, SEP_HOJAS = 6;
  // 3.37 · Marcos de IKEA (fichas de ikea.com/es comprobadas el 5-12-2026). La medida del nombre es la lámina sin paspartú, es decir, el
  // hueco del marco por dentro; por fuera mide de 1 a 7 cm más según la serie. v: la ventana del paspartú que trae (ancho × alto, en
  // vertical), igual en todas las series de ese tamaño; null si no lo trae (FISKBO, HÄCKHAGTORN e YLLEVAD no traen paspartú, y los de
  // varias fotos traen uno de varias ventanas). Los de 10 × 15 y 13 × 18 no van: su ventana (9 × 14 cm) no da para un mosaico.
  const MARCOS_IKEA = [
    ['20x25', 20, 25, [12, 17]], ['21x30', 21, 30, [12, 17]], ['30x40', 30, 40, [20, 29]], ['40x50', 40, 50, [29, 39]], ['50x70', 50, 70, [39, 49]],
    ['61x91', 61, 91, [49, 69]], ['70x100', 70, 100, [49, 69]],
    ['25x25', 25, 25, [12, 12]], ['32x32', 32, 32, [19, 19]], ['35x35', 35, 35, [24, 24]], ['50x50', 50, 50, [29, 29]],
    ['55x28', 55, 28, null], ['46x61', 46, 61, null]];
  // Los marcos de tienda que se proponen con un paspartú a medida: los de IKEA de una sola lámina, del menor al mayor
  const MARCOS_TIENDA = MARCOS_IKEA.filter(m => m[1] <= m[2] && m[0] !== '46x61').map(m => [m[1], m[2]]).sort((a, b) => a[0] * a[1] - b[0] * b[1]);
  const MK_SOLAPE = 3, MK_BLANCO = 1.5;   // la hoja entra 3 cm por debajo del paspartú de IKEA, y por la ventana se ven 1,5 cm de papel blanco
  // De lo elegido ({ t, o, pas, w, h }) salen el marco en su orientación (w × h por dentro, v la ventana), la hoja W × H y el aire
  function mkDatos(mk) {
    if (!mk || !mk.t) return null;
    let w, h, v = null;
    if (mk.t === 'otro') { w = +mk.w; h = +mk.h; if (!(w >= 17 && h >= 17 && w <= 205 && h <= 205)) return null; }
    else {
      const m = MARCOS_IKEA.find(x => x[0] === mk.t); if (!m) return null; [w, h] = [m[1], m[2]]; v = m[3] ? [...m[3]] : null;
      if ((mk.o === 'h' && w < h) || (mk.o === 'v' && w > h)) { [w, h] = [h, w]; if (v) v.reverse(); }
    }
    const pas = mk.pas === 'ikea' && v ? 'ikea' : mk.pas === 'propio' ? 'propio' : 'sin';
    let W, H, aire;
    if (pas === 'ikea') { W = v[0] + 2 * MK_SOLAPE; H = v[1] + 2 * MK_SOLAPE; aire = MK_BLANCO + MK_SOLAPE; }
    else if (pas === 'propio') { W = w - 5; H = h - 5; aire = 5; }   // como «Ya tengo el marco»: paspartú de 6 cm y 5 cm de aire
    else { W = w; H = h; aire = Math.max(2.5, Math.round(Math.min(w, h) * 0.1 * 2) / 2); }   // sin paspartú, el papel blanco hace de paspartú
    return { t: mk.t, o: w > h ? 'h' : 'v', w, h, v, pas, W, H, aire, cuadrado: w === h, mk: { t: mk.t, o: mk.o, pas, w: mk.w, h: mk.h } };
  }
  // El marco elegido vale para esta obra si la hoja y el aire siguen siendo los que salieron de él (si luego se cambian a mano, ya no)
  const mkDe = G => { const K = G && G.o && mkDatos(G.o.mk); return K && G.hojas === 1 && Math.abs(K.W - G.W) < 0.06 && Math.abs(K.H - G.H) < 0.06 && Math.abs(K.aire - G.aire) < 0.06 ? K : null; };
  const mkNombre = K => K.t === 'otro' ? tx(`tu marco de ${nCm(K.w)} × ${nCm(K.h)} cm`, `your ${nCm(K.w)} × ${nCm(K.h)} cm frame`) : tx(`marco IKEA de ${K.w} × ${K.h} cm`, `IKEA ${K.w} × ${K.h} cm frame`);
  const enObra = () => typeof INGLES !== 'undefined' && !!INGLES, tx = (es, en) => renumEt(enObra() ? en : es);
  // 5.8.2 · Los rosetones sueltos no tienen Teselar: sus pestañas son 3 · Calcar, 4 · Pintar y 5 · Obra. Los textos de Obra
  // nombran las etapas con el número de las losetas («5 · Pintar»); renumEt los corrige para el patrón abierto.
  let obraSl = false;
  function renumEt(s) { return obraSl && typeof s === 'string' ? s.replace(/(^|«|“|>)([4-6]) · (Calcar|Pintar|Obra|Trace|Transfer|Paint|Artwork)\b/g, (m, a, n, w) => a + (n - 1) + ' · ' + w) : s; }
  const enT = s => enObra() && INGLES.t ? INGLES.t(s) : s;   // 3.24: un nombre suelto (un color, un tamaño de hoja) dentro de una frase ya en inglés
  const nCm = v => { const s = String(+(+v).toFixed(1)); return enObra() ? s : s.replace('.', ','); };   // 3.24: en inglés, con punto
  const nCm2 = v => { const s = String(+(+v).toFixed(2)); return enObra() ? s : s.replace('.', ','); };   // 5.8.2: medidas pequeñas en cm (antes, en mm)
  const OBRA_DEF = { p: 'A3', o: 'v', w: 40, h: 50, aire: 5, marco: 'cinta', centro: 'pieza', corte: 'simetrico', n: 0, forma: 'rect', comp: 'panel', rot: 'no', rotH: 3, pauta: 'inglesa', hojas: 1, hoja: 0 };
  const obraSt = pat => { const st = PP(pat.id), o = st.obra || (st.obra = {}); for (const k in OBRA_DEF) if (o[k] == null) o[k] = OBRA_DEF[k]; return o; };
  // Las traslaciones más cortas en horizontal (Tx) y en vertical (Ty), en unidades del patrón; 0 si la red no tiene
  const PER = {};
  function periodos(pat) {
    if (PER[pat.id]) return PER[pat.id];
    let Tx = 0, Ty = 0;
    if (!suelto(pat)) for (const d of CARAS.desplazamientos(pat, 8 * Math.max(GEO.len(pat.rep.v1), GEO.len(pat.rep.v2 || pat.rep.v1)) + 4)) {
      if (Math.abs(d.y) < 1e-6 && d.x > 1e-6 && (!Tx || d.x < Tx)) Tx = d.x;
      if (Math.abs(d.x) < 1e-6 && d.y > 1e-6 && (!Ty || d.y < Ty)) Ty = d.y;
    }
    return (PER[pat.id] = { Tx, Ty });
  }
  // 3.23 · «Ya tengo el marco»: de lo que mide el marco por dentro sale la hoja (con paspartú de 6 cm y 5 cm de aire, como en obraPaspartu),
  // y se ordenan los patrones de la colección por lo bien que llenan el hueco con el corte por los centros y la pieza a una medida cómoda
  const MARCO_AIRE = 5, MARCO_PASPARTU = 6;
  const hojaDeMarco = (ew, eh) => [ew - 5, eh - 5];   // obraPaspartu: marco por dentro = hoja + 5 (aire 5, cinta 0,6)
  function ajustesMarco(W, H, aire) {
    if (aire == null) aire = MARCO_AIRE;
    const banda = OBRA_MARCO.cinta[1], aw = W - 2 * aire - 2 * banda, ah = H - 2 * aire - 2 * banda, out = [];
    if (aw < 2 || ah < 2) return out;
    for (const p of PATS) {
      if (suelto(p)) continue;
      const { Tx, Ty } = periodos(p); if (!Tx || !Ty) continue;
      const u = COL.sinRadio ? ladosPieza(p)[0] : 1; let mejor = null;
      for (let n = 1; n <= 40; n++) {
        const v0 = aw / (n * Tx) * u; if (v0 < 3 || v0 > 7.5) continue;   // la pieza, entre 3 y 7,5 cm
        const v = v0 >= 2.5 ? Math.floor(v0 * 2 + 1e-6) / 2 : Math.floor(v0 * 10 + 1e-6) / 10, r = v / u, ux = Tx * r / 2, uy = Ty * r / 2;
        const usW = 2 * ux * Math.floor(aw / 2 / ux + 1e-6), usH = 2 * uy * Math.floor(ah / 2 / uy + 1e-6); if (usW < 1 || usH < 1) continue;
        const c = { pat: p, n, lado: v, sobra: +((aw - usW) + (ah - usH)).toFixed(1) }; c.nota = c.sobra + 0.5 * Math.abs(v - 4.5);   // lo que sobra, y una pieza cómoda (cerca de 4,5 cm)
        if (!mejor || c.nota < mejor.nota - 1e-6) mejor = c;
      }
      if (mejor) out.push(mejor);
    }
    return out.sort((a, b) => a.nota - b.nota || a.pat.nombre.localeCompare(b.pat.nombre)).slice(0, 8);
  }
  // 3.24 · extra: otros ajustes solo para este cálculo (comparar dos hojas). La forma del corte (G.tipo; G.forma es su polígono si no es
  // un rectángulo), el zócalo (almenillas sobre el marco), la banda para rotular (encima o debajo) y la hoja que se hace de un díptico o tríptico.
  const OBRA_GEO = (pat, extra) => obraGeo(pat, extra);
  function obraGeo(pat, extra) {
    const o = extra ? Object.assign({}, obraSt(pat), extra) : obraSt(pat), T = OBRA_TAM.find(t => t[0] === o.p) || OBRA_TAM[1];
    const lo = o.emp ? 2 : 10;   // 6.6: con tu papel de «Empezar» (Terminar con una pieza), también los papeles pequeños de la Cricut
    let [W, H] = o.p === 'medida' ? [Math.max(lo, Math.min(200, +o.w || 40)), Math.max(lo, Math.min(200, +o.h || 50))] : [T[1], T[2]];
    if (o.p !== 'medida' && o.o === 'h') [W, H] = [H, W];
    const sl = suelto(pat), tipo = !sl && OBRA_FORMA[o.forma] ? o.forma : 'rect', recta = tipo === 'rect' || tipo === 'cuadrado';
    const aire = Math.max(0, Math.min(+o.aire || 0, Math.min(W, H) / 2 - 2)), pedido = OBRA_MARCO[o.marco] ? o.marco : 'cinta';
    const marco = !recta && /^(ajedrez|sierra|lazo)$/.test(pedido) ? 'cinta' : pedido, banda = OBRA_MARCO[marco][1];   // las cenefas, solo en los formatos rectos
    const zoc = recta && !sl && o.comp === 'zocalo', rot = recta && (o.rot === 'abajo' || o.rot === 'arriba') ? o.rot : 'no';
    const rotH = rot === 'no' ? 0 : Math.max(1.5, Math.min(12, +o.rotH || 3)), rotE = rotH ? rotH + ROT_SEP : 0;
    const hojas = recta && !sl ? Math.max(1, Math.min(3, Math.round(+o.hojas || 1))) : 1, hoja = Math.max(0, Math.min(hojas - 1, Math.round(+o.hoja || 0)));
    const aw = W - 2 * aire - 2 * banda, ah = H - 2 * aire - 2 * banda - rotE - (zoc ? 1.8 : 0);
    const G = { W, H, aire, marco, pedido, banda, cx: W / 2, cy: H / 2, o, tipo, recta, zoc, rot, rotH, hojas, hoja, alm: 0, forma: null, ok: aw >= 2 && ah >= 2 };
    if (!G.ok) return G;
    // De arriba abajo: la banda para rotular (si va encima), las almenillas, el marco con el mosaico y la banda (si va debajo); todo centrado en la hoja
    const colocar = (hw, hh) => { G.alm = zoc ? OBRAF.altoAlmenas(2 * hw + 2 * banda) : 0; G.cy = (H - (G.alm + 2 * hh + 2 * banda + rotE)) / 2 + (rot === 'arriba' ? rotE : 0) + G.alm + banda + hh; };
    if (sl) { let R = Math.min(aw, ah) / 2 / 1.17; if (o.medio && R >= 2.5) R = Math.floor(R * 2 + 1e-6) / 2;   /* 3.22: a medio centímetro */ colocar(1.17 * R, 1.17 * R); return Object.assign(G, { R, hw: 1.17 * R, hh: 1.17 * R, c0: GEO.P(0, 0), sim: true, area: 5.4756 * R * R }); }
    const { Tx, Ty } = periodos(pat), n = Math.max(0, Math.min(40, Math.round(+o.n || 0)));
    let R = n && Tx ? aw / (n * Tx) : !Tx && +o.r > 0 ? +o.r / (COL.sinRadio ? ladosPieza(pat)[0] : 1) : medidasPieza(pat).R;
    // 3.22 · A una medida cómoda: el radio (o el lado corto) baja al medio centímetro, o al milímetro si la pieza es pequeña; lo que sobra va al aire
    if (n && Tx && o.medio) { const u = COL.sinRadio ? ladosPieza(pat)[0] : 1, v = R * u, r = (v >= 2.5 ? Math.floor(v * 2 + 1e-6) / 2 : Math.floor(v * 10 + 1e-6) / 10) / u; if (r * u >= 0.3) R = r; }
    const sx = Tx * R / 2, sy = Ty * R / 2, quiere = o.corte === 'simetrico' && Tx && Ty;
    let hw = aw / 2, hh = ah / 2, sim = false, falta = false, c0y = 0;
    if (tipo === 'rect') {
      if (quiere) { const nx = Math.floor(hw / sx + 1e-6), ny = Math.floor(hh / sy + 1e-6); if (nx >= 1 && ny >= 1) { hw = nx * sx; hh = ny * sy; sim = true; } else falta = true; }
    } else if (tipo === 'arco') {
      // Media circunferencia sobre un rectángulo: al menos medio radio de pared bajo el arranque; el centro de una pieza, en el centro del arco
      if (hw > ah / 1.5) hw = ah / 1.5;
      let bajo = ah - hw;
      if (quiere) { const nx = Math.floor(hw / sx + 1e-6), m = nx >= 1 ? Math.floor((ah - nx * sx) / sy + 1e-6) : 0; if (nx >= 1 && m >= 1) { hw = nx * sx; bajo = m * sy; sim = true; } else falta = true; }
      hh = (hw + bajo) / 2; c0y = (hw - hh) / R;
    } else if (tipo === 'apuntado') {
      // 3.26 · Arco apuntado equilátero (flecha = ancho · √3 / 2) sobre su parte recta; el centro de una pieza, en el centro del arranque
      const k3 = Math.sqrt(3);
      if (hw > ah / (k3 + 0.5)) hw = ah / (k3 + 0.5);
      let bajo = ah - hw * k3;
      if (quiere) { const nx = Math.floor(hw / sx + 1e-6), m = nx >= 1 ? Math.floor((ah - nx * sx * k3) / sy + 1e-6) : 0; if (nx >= 1 && m >= 1) { hw = nx * sx; bajo = m * sy; sim = true; } else falta = true; }
      hh = (hw * k3 + bajo) / 2; c0y = (hw * k3 - hh) / R;
    } else if (tipo === 'herradura') {
      // 3.26 · Herradura: la circunferencia baja medio radio por debajo de su centro (donde se pincha el compás, en el centro de una pieza)
      // y siguen las jambas; al menos un radio de su centro hasta abajo
      if (hw > ah / 2) hw = ah / 2;
      let bajo = ah - hw;
      if (quiere) { const nx = Math.floor(hw / sx + 1e-6), m = nx >= 1 ? Math.floor((ah - nx * sx) / sy + 1e-6) : 0; if (nx >= 1 && m * sy >= nx * sx * 0.75) { hw = nx * sx; bajo = m * sy; sim = true; } else falta = true; }
      hh = (hw + bajo) / 2; c0y = (hw - hh) / R;
    } else if (tipo === 'hexagono') {
      // 3.26 · Con la punta arriba: de punta a punta, 2 / √3 veces el ancho. Con el corte por los centros, los lados verticales pasan por centros
      hw = Math.min(hw, hh * Math.sqrt(3) / 2);
      if (quiere) { const nx = Math.floor(hw / sx + 1e-6); if (nx >= 1) { hw = nx * sx; sim = true; } else falta = true; }
      hh = hw * 2 / Math.sqrt(3);
    } else if (tipo === 'rombo') {
      // 3.25 · Los cuatro vértices, en el centro de cada lado de la caja; con el corte por los centros, los cuatro caen en centros de piezas
      if (quiere) { const nx = Math.floor(hw / sx + 1e-6), ny = Math.floor(hh / sy + 1e-6); if (nx >= 1 && ny >= 1) { hw = nx * sx; hh = ny * sy; sim = true; } else falta = true; }
    } else if (tipo === 'triangulo') {
      // 3.25 · Equilátero, con la punta arriba; el centro del triángulo (a un tercio de la altura) cae en el centro de una pieza.
      // Con el corte por los centros, el lado mide un número entero de repeticiones medias
      hw = Math.min(hw, ah / Math.sqrt(3));
      if (quiere) { const nx = Math.floor(hw / sx + 1e-6); if (nx >= 1) { hw = nx * sx; sim = true; } else falta = true; }
      hh = hw * Math.sqrt(3) / 2; c0y = hh / 3 / R;
    } else {
      hw = hh = Math.min(aw, ah) / 2;
      if (quiere) { const nx = Math.floor(hw / sx + 1e-6); if (nx >= 1) { hw = hh = nx * sx; sim = true; } else falta = true; }
    }
    colocar(hw, hh);
    const forma = tipo === 'tondo' ? OBRAF.circulo(G.cx, G.cy, hw) : tipo === 'octogono' ? OBRAF.octogono(G.cx, G.cy, hw) : tipo === 'arco' ? OBRAF.arco(G.cx, G.cy, hw, hh) : tipo === 'rombo' ? OBRAF.rombo(G.cx, G.cy, hw, hh) : tipo === 'triangulo' ? OBRAF.triangulo(G.cx, G.cy, hw, hh) : tipo === 'hexagono' ? OBRAF.hexagono(G.cx, G.cy, hh) : tipo === 'dodecagono' ? OBRAF.dodecagono(G.cx, G.cy, hw) : tipo === 'estrella8' ? OBRAF.estrella8(G.cx, G.cy, hw) : tipo === 'apuntado' ? OBRAF.apuntado(G.cx, G.cy, hw, hh) : tipo === 'herradura' ? OBRAF.herradura(G.cx, G.cy, hw, hh) : null;
    const base = o.centro === 'entre' && Tx ? GEO.P(Tx / 2, 0) : GEO.P(0, 0), dx = hoja * 2 * hw / R, c0 = GEO.P(base.x + (Tx ? dx - Math.round(dx / Tx) * Tx : dx), base.y + c0y);   // cada hoja sigue donde acaba la anterior (quitando repeticiones enteras, que no cambian nada)
    return Object.assign(G, { R, hw, hh, c0, sim, falta, sinRed: !(Tx && Ty), cols: Tx ? 2 * hw / (Tx * R) : 0, filas: Ty ? 2 * hh / (Ty * R) : 0, forma, area: forma ? OBRAF.area(forma) : 4 * hw * hh,
      simV: !sy || Math.abs(hh / sy - Math.round(hh / sy)) < 1e-6 });
  }
  // El marco, en cm de la hoja: líneas [x1, y1, x2, y2], rellenos {v: [[x, y]…], c} y el rectángulo de fuera
  function obraMarcoBase(pat, G) {
    const st = PP(pat.id), L = LINEAS[st.lineas] || LINEAS.tinta, x0 = G.cx - G.hw, x1 = G.cx + G.hw, y0 = G.cy - G.hh, y1 = G.cy + G.hh;
    const rect = (a, b, c, d) => [[a, b, c, b], [c, b, c, d], [c, d, a, d], [a, d, a, b]];
    const usados = Object.values(st.colores || {}).filter(h => /^#[0-9a-f]{6}$/i.test(h || ''));
    const oscuro = usados.length ? usados.reduce((m, h) => ACUARELA.claridad(h) < ACUARELA.claridad(m) ? h : m) : L[1];
    const claro = pat.cinta ? cintaColores(pat, st.colores || {}, L).rib : '#fffdf8';
    const r = { lineas: [], rellenos: [], fuera: [x0, y0, x1, y1], tinta: L[1], oscuro, claro };
    if (G.marco === 'nada') return r;
    if (G.forma) {
      // 3.24 · Tondo, octógono y arco: el filete, la cinta o la cinta y el filete siguen la forma
      const lin = F => F.map((p, i) => { const q = F[(i + 1) % F.length]; return [p.x, p.y, q.x, q.y]; }), xy = F => F.map(p => [p.x, p.y]);
      r.lineas.push(...lin(G.forma));
      if (G.marco === 'cinta' || G.marco === 'doble') {
        const E = OBRAF.crecer(G.forma, 0.6), a = xy(E), b = xy(G.forma), U = G.marco === 'doble' ? OBRAF.crecer(G.forma, 1) : E;
        r.rellenos.push({ v: [...a, a[0], ...b, b[0]], c: claro, par: true }); r.lineas.push(...lin(E)); if (U !== E) r.lineas.push(...lin(U));
        const K = OBRAF.caja(U); r.fuera = [K[0], K[1], K[2], K[3]];
      }
      return r;
    }
    r.lineas.push(...rect(x0, y0, x1, y1));
    if (G.marco === 'cinta' || G.marco === 'doble') {
      const b = 0.6; r.rellenos.push({ v: [[x0 - b, y0 - b], [x1 + b, y0 - b], [x1 + b, y1 + b], [x0 - b, y1 + b], [x0 - b, y0 - b], [x0, y0], [x0, y1], [x1, y1], [x1, y0], [x0, y0]], c: claro, par: true });
      r.lineas.push(...rect(x0 - b, y0 - b, x1 + b, y1 + b)); r.fuera = [x0 - b, y0 - b, x1 + b, y1 + b];
      if (G.marco === 'doble') { const d = 1; r.lineas.push(...rect(x0 - d, y0 - d, x1 + d, y1 + d)); r.fuera = [x0 - d, y0 - d, x1 + d, y1 + d]; }
    } else if (G.marco === 'ajedrez') {
      // Dos filas de cuadros alrededor; un número impar de cuadros por lado, para que las cuatro esquinas sean iguales
      const s = 0.5, lado = l => { let k = Math.max(1, Math.round(l / s)); if ((k + 4) % 2 === 0) k += l / s > k ? 1 : -1; k = Math.max(1, k); return { k, d: l / k }; };
      const X = lado(x1 - x0), Y = lado(y1 - y0), ox = x0 - 2 * X.d, oy = y0 - 2 * Y.d, nx = X.k + 4, ny = Y.k + 4;
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
        if (!(i < 2 || i >= nx - 2 || j < 2 || j >= ny - 2)) continue;
        const a = ox + i * X.d, b = oy + j * Y.d; r.rellenos.push({ v: [[a, b], [a + X.d, b], [a + X.d, b + Y.d], [a, b + Y.d]], c: (i + j) % 2 ? claro : oscuro });
      }
      const ex = ox + nx * X.d, ey = oy + ny * Y.d;
      r.lineas.push(...rect(ox, oy, ex, ey), ...rect(ox + X.d, oy + Y.d, ex - X.d, ey - Y.d));
      for (let i = 1; i < nx; i++) { const a = ox + i * X.d; r.lineas.push([a, oy, a, oy + 2 * Y.d], [a, ey - 2 * Y.d, a, ey]); }
      for (let j = 1; j < ny; j++) { const b = oy + j * Y.d; r.lineas.push([ox, b, ox + 2 * X.d, b], [ex - 2 * X.d, b, ex, b]); }
      r.fuera = [ox, oy, ex, ey];
    } else if (G.marco === 'sierra') {
      // 3.23 · Dientes de sierra: una banda de 1 cm con triángulos oscuros que miran al mosaico (base fuera, punta en el corte); entre ellos queda el papel.
      // Un número par de dientes por lado, para que las cuatro esquinas sean iguales
      const d = 1, lado = l => { let k = Math.max(2, Math.round(l / d)); if (k % 2) k += l / d > k ? 1 : -1; k = Math.max(2, k); return { k, w: l / k }; };
      const X = lado(x1 - x0), Y = lado(y1 - y0), ox = x0 - d, oy = y0 - d, ex = x1 + d, ey = y1 + d, L = r.lineas, T = r.rellenos;
      L.push(...rect(ox, oy, ex, ey), [x0, oy, x0, y0], [x1, oy, x1, y0], [x0, y1, x0, ey], [x1, y1, x1, ey], [ox, y0, x0, y0], [x1, y0, ex, y0], [ox, y1, x0, y1], [x1, y1, ex, y1]);
      const diente = (a, b, c, e, f, g) => { T.push({ v: [[a, b], [c, e], [f, g]], c: oscuro }); L.push([a, b, f, g], [f, g, c, e]); };
      for (let i = 0; i < X.k; i++) { const a = x0 + i * X.w, c = a + X.w, m = (a + c) / 2; diente(a, oy, c, oy, m, y0); diente(a, ey, c, ey, m, y1); }
      for (let j = 0; j < Y.k; j++) { const b = y0 + j * Y.w, e = b + Y.w, m = (b + e) / 2; diente(ox, b, ox, e, x0, m); diente(ex, b, ex, e, x1, m); }
      r.fuera = [ox, oy, ex, ey];
    } else if (G.marco === 'lazo') {
      // 3.24 · Cinta entrelazada: dos cintas del color de la cinta (o del papel) que se cruzan sobre el color más oscuro del dibujo
      const Z = OBRAF.lazo(x0, y0, x1, y1, 1); r.lineas.length = 0; r.lineas.push(...Z.lineas);
      r.rellenos.push(...Z.rellenos.map(q => ({ v: q.v, c: q.c === 'o' ? oscuro : claro }))); r.fuera = Z.fuera;
    }
    return r;
  }
  // 3.24 · Sobre el marco, el remate de almenillas (zócalo); encima o debajo, la caja de la banda para rotular con sus renglones (pauta)
  function obraMarco(pat, G) {
    const r = obraMarcoBase(pat, G); if (!G.recta) return r;
    if (G.zoc) { const [a, b, c, d] = r.fuera, A = OBRAF.almenas(a, c, b); r.rellenos.push(...A.rellenos.map(q => ({ v: q.v, c: r.oscuro }))); r.lineas.push(...A.lineas); r.almenas = A; r.fuera = [a, b - A.alto, c, d]; }
    if (G.rot !== 'no') {
      const [a, b, c, d] = r.fuera, y0 = G.rot === 'abajo' ? d + ROT_SEP : b - ROT_SEP - G.rotH, y1 = y0 + G.rotH;
      r.caja = [a, y0, c, y1]; r.lineas.push([a, y0, c, y0], [c, y0, c, y1], [c, y1, a, y1], [a, y1, a, y0]);
      r.pauta = OBRAF.pauta(a, y0, c, y1, G.o.pauta); r.fuera = [a, Math.min(b, y0), c, Math.max(d, y1)];
    }
    return r;
  }
  // Las líneas del marco y, más finos y en gris, los renglones de la banda, a un PDF
  function marcoAlPDF(doc, pat, G, g, w) {
    const F = obraMarco(pat, G); F.lineas.forEach(([a, b, c, d]) => doc.linea(a, b, c, d, g, w));
    if (F.pauta) F.pauta.lineas.forEach(([a, b, c, d]) => doc.linea(a, b, c, d, 0.6, 0.12));
  }
  // Paspartú: la ventana deja 1,5 cm de papel blanco alrededor del marco (menos si hay poco aire; la cinta de carrocero tapa unos 2 cm)
  // 3.37 · Con un marco de IKEA elegido: con su paspartú, la ventana es la del paspartú de IKEA, centrada en la hoja; sin paspartú, se ve
  // toda la hoja menos el medio centímetro que tapa el marco por cada lado
  function obraPaspartu(G, F) {
    const [a, b, c, d] = F.fuera, K = mkDe(G);
    if (K && K.pas === 'ikea') {
      const [vw, vh] = K.v, vx = (G.W - vw) / 2, vy = (G.H - vh) / 2, e = Math.max(0, Math.min(a - vx, b - vy, vx + vw - c, vy + vh - d));
      return { e, vw, vh, vx, vy, ew: K.w, eh: K.h, tienda: [K.w, K.h], K, corto: false, redonda: false };
    }
    if (K && K.pas === 'sin') return { e: G.aire - 0.5, vw: G.W - 1, vh: G.H - 1, vx: 0.5, vy: 0.5, ew: K.w, eh: K.h, tienda: [K.w, K.h], K, corto: false, redonda: false };
    const e = Math.max(0.3, Math.min(1.5, G.aire - 2)), vw = c - a + 2 * e, vh = d - b + 2 * e, pw = 6;
    const ew = vw + 2 * pw, eh = vh + 2 * pw, m = K ? [K.w, K.h] : MARCOS_TIENDA.map(([p, q]) => G.W > G.H ? [q, p] : [p, q]).find(([p, q]) => p >= ew - 0.5 && q >= eh - 0.5);
    return { e, vw, vh, ew, eh, tienda: m, K, corto: G.aire < 2.5, redonda: G.tipo === 'tondo' };
  }
  // op.limpio (3.85): sin el rectángulo de la hoja (para la obra terminada en PDF)
  // op.suf: sufijo del id del recorte (para poner varias vistas en la misma página)
  // op.acabado (7.1.2): lo elegido en «¿Cómo la quieres terminar?» (Empezar): alicatado, las líneas que se trazan; lazo, la cinta entrelazada
  function obraSVG(pat, G, img, op) {
    op = op || {};
    const st = PP(pat.id), R = G.R, X0 = G.c0.x - G.cx / R, Y0 = -G.c0.y - G.cy / R, k = v => (+v).toFixed(4);
    const hv = Math.max(G.hw, G.hh) / R + Math.hypot(G.c0.x, G.c0.y) + 0.8;
    const sinCinta = op.acabado && !suelto(pat) && cintaDoble(pat) && st.acabado !== 'lazo';
    const cont = suelto(pat) ? svgSuelto(pat, st.colores || {}, st.lineas, -1) : svgColor(sinCinta ? Object.assign({}, pat, { cinta: null }) : pat, st.colores || {}, st.lineas, -1, hv, null, true) + lazoObra(pat, G);   // 8.2.3: también en Terminar y en la imagen que se guarda
    const F = obraMarco(pat, G), id = (img ? 'obra-ci' : 'obra-cv') + (op.suf || ''), P = obraPaspartu(G, F);
    const poli = q => `<path d="M${q.v.map(([x, y]) => k(x) + ' ' + k(y)).join('L')}Z" fill="${q.c}"${q.par ? ' fill-rule="evenodd"' : ''}/>`;
    const lin = ([a, b, c, d]) => `<line x1="${k(a)}" y1="${k(b)}" x2="${k(c)}" y2="${k(d)}"/>`;
    const [a, b, c, d] = F.fuera, vx = P.vx != null ? P.vx : (a + c) / 2 - P.vw / 2, vy = P.vy != null ? P.vy : (b + d) / 2 - P.vh / 2, raya = 'fill="none" stroke="#7a756b" stroke-width="0.05" stroke-dasharray="0.4 0.3"';
    let extra = '';
    if (!img) {
      extra = (P.redonda ? `<circle cx="${k((a + c) / 2)}" cy="${k((b + d) / 2)}" r="${k(P.vw / 2)}" ${raya}/>` : `<rect x="${k(vx)}" y="${k(vy)}" width="${k(P.vw)}" height="${k(P.vh)}" ${raya}/>`)
        + `<text x="${k(P.redonda ? (a + c) / 2 : vx + P.vw - 0.3)}" y="${k(d + Math.min(P.e, 1.2) * 0.75 + 0.2)}" font-size="0.55" text-anchor="${P.redonda ? 'middle' : 'end'}" fill="#7a756b" font-style="italic">${esc(tx('firma', 'signature'))}</text>`;
      if (F.pauta) extra += `<g stroke="#8d877b" stroke-width="0.03">${F.pauta.lineas.map(lin).join('')}</g>`;
    }
    // El rótulo escrito (si lo hay), sobre el renglón de base, a un tamaño que quepa en la banda
    const rotulo = F.pauta && G.o.rotTxt ? (() => { const tam = Math.min(F.pauta.altoOjo * 2.2, (F.caja[2] - F.caja[0] - 1) / Math.max(1, String(G.o.rotTxt).length) * 2.1); return `<text x="${k((F.caja[0] + F.caja[2]) / 2)}" y="${k(F.pauta.base)}" font-size="${k(tam)}" text-anchor="middle" font-style="italic" font-family="Georgia, 'Times New Roman', serif" fill="${F.tinta}" translate="no">${esc(G.o.rotTxt)}</text>`; })() : '';
    const corte = G.forma ? `<polygon points="${G.forma.map(p => k(X0 + p.x / R) + ',' + k(Y0 + p.y / R)).join(' ')}"/>` : `<rect x="${k(G.c0.x - G.hw / R)}" y="${k(-G.c0.y - G.hh / R)}" width="${k(2 * G.hw / R)}" height="${k(2 * G.hh / R)}"/>`;
    return { vb: `${k(X0)} ${k(Y0)} ${k(G.W / R)} ${k(G.H / R)}`, trazo: 0.06 / R, P, F, R, x0: X0, y0: Y0, vent: [vx, vy, P.vw, P.vh],
      cuerpo: (op.limpio ? '' : `<g transform="translate(${k(X0)} ${k(Y0)}) scale(${k(1 / R)})"><rect width="${k(G.W)}" height="${k(G.H)}" fill="#fffdf8" stroke="#9a958a" stroke-width="0.06"/></g>`)
        + `<defs><clipPath id="${id}">${corte}</clipPath></defs>`
        + `<g clip-path="url(#${id})">${cont}</g>`
        + `<g transform="translate(${k(X0)} ${k(Y0)}) scale(${k(1 / R)})">${F.rellenos.map(poli).join('')}<g stroke="${F.tinta}" stroke-width="0.05" stroke-linecap="square">${F.lineas.map(lin).join('')}</g>${rotulo}${extra}</g>` };
  }
  // 7.1.2 · La obra terminada como lazo en los mosaicos que se repiten y no llevan cinta en el libro (Rosetas y losetas): la misma cinta que
  // enseña Empezar con una pieza (motor-4, lazoEnPapel), calculada sobre las piezas de dentro del corte. '' si no toca.
  function lazoObra(pat, G) {
    if (PP(pat.id).acabado !== 'lazo' || !pat.rep || !pat.cintaTrazado || pat.cinta) return '';
    const R = G.R, geo = cintaEnCaja(pat, 0, G.c0.x - G.hw / R, G.c0.x + G.hw / R, G.c0.y - G.hh / R, G.c0.y + G.hh / R);
    return `<g class="lazo-obra">${cintaPintada(pat, geo, Math.max(.045, (PP(pat.id).anchoCinta ?? ANCHO_CINTA.inicial) / 100) * escalaCinta(pat))}</g>`;
  }
  // La plantilla a tamaño real (cm de la hoja): las líneas del patrón cortadas por el rectángulo, y el marco
  function obraDibujar(pat, G, doc, gl = 0.35, wl = 0.3) {
    const R = G.R, C = Object.assign([G.cx - G.hw, G.cx + G.hw, G.cy - G.hh, G.cy + G.hh], { forma: G.forma });
    // 8.2.3 · Con «Lazo», los dos bordes de la cinta
    if (conLazoPapel(pat, true)) lazoAlDoc(doc, pat, { obra: G, R, w: G.W, h: G.H, m: G.aire, t: { modo: 'obra', v: R }, cx: G.cx - G.c0.x * R, cy: G.cy + G.c0.y * R, corte: C }, gl, wl);
    else if (suelto(pat)) { const X = p => G.cx + p.x * R, Y = p => G.cy - p.y * R; pat.pasos.forEach(p => (p.tinta || []).forEach(e => DIBUJO.poner(doc, e, X, Y, R, gl, wl))); }
    else {
      const aCm = q => GEO.P(G.cx + (q.x - G.c0.x) * R, G.cy - (q.y - G.c0.y) * R), base = CARAS.motivo(pat);
      for (const d of CARAS.desplazamientos(pat, Math.hypot(G.hw, G.hh) / R + Math.hypot(G.c0.x, G.c0.y) + 2))
        for (const [a, b] of base) for (const r of recortarEn(aCm(GEO.add(a, d)), aCm(GEO.add(b, d)), C)) doc.linea(r[0].x, r[0].y, r[1].x, r[1].y, gl, wl);
    }
    marcoAlPDF(doc, pat, G, gl, wl);
  }
  const medObra = G => `${nCm(G.H)} × ${nCm(G.W)} cm`;   // alto × ancho, como en las cartelas
  function obraFilas(pat, G) {
    const F = obraMarco(pat, G), P = obraPaspartu(G, F), [a, b, c, d] = F.fuera, sl = suelto(pat), ys = G.cy - G.hh + G.hw;
    const filas = [['Hoja (ancho × alto)', `${nCm(G.W)} × ${nCm(G.H)} cm`],
      ['El mosaico (ancho × alto)', `${nCm(2 * G.hw)} × ${nCm(2 * G.hh)} cm`]];
    // 3.24 · Lo que hace falta para dibujar cada forma
    if (G.tipo === 'tondo') filas.push([tx('Tondo: dónde pinchar el compás y su radio', 'Tondo: where to place the compass, and its radius'), tx(`a ${nCm(G.cx)} cm del borde izquierdo y ${nCm(G.cy)} cm del de arriba · radio de ${nCm(G.hw)} cm`, `${nCm(G.cx)} cm from the left edge and ${nCm(G.cy)} cm from the top · radius ${nCm(G.hw)} cm`)]);
    else if (G.tipo === 'octogono') filas.push([tx('Octógono: su centro y su lado', 'Octagon: its centre and its side'), tx(`centro a ${nCm(G.cx)} cm del borde izquierdo y ${nCm(G.cy)} cm del de arriba · lado de ${nCm(2 * G.hw * Math.tan(Math.PI / 8))} cm · de lado a lado, ${nCm(2 * G.hw)} cm`, `centre ${nCm(G.cx)} cm from the left edge and ${nCm(G.cy)} cm from the top · side ${nCm(2 * G.hw * Math.tan(Math.PI / 8))} cm · ${nCm(2 * G.hw)} cm across flats`)]);
    else if (G.tipo === 'arco') filas.push([tx('Arco: dónde pinchar el compás y su radio', 'Arch: where to place the compass, and its radius'), tx(`a ${nCm(G.cx)} cm del borde izquierdo y ${nCm(ys)} cm del de arriba · radio de ${nCm(G.hw)} cm · bajo el arranque, ${nCm(2 * G.hh - G.hw)} cm de alto`, `${nCm(G.cx)} cm from the left edge and ${nCm(ys)} cm from the top · radius ${nCm(G.hw)} cm · ${nCm(2 * G.hh - G.hw)} cm high below the springing line`)]);
    else if (G.tipo === 'hexagono') filas.push([tx('Hexágono: dónde pinchar el compás y su radio', 'Hexagon: where to place the compass, and its radius'), tx(`a ${nCm(G.cx)} cm del borde izquierdo y ${nCm(G.cy)} cm del de arriba · radio de ${nCm(G.hh)} cm, que es también su lado: con el compás abierto así, se marcan las seis puntas sobre la circunferencia empezando por la de arriba · de lado a lado, ${nCm(2 * G.hw)} cm`, `${nCm(G.cx)} cm from the left edge and ${nCm(G.cy)} cm from the top · radius ${nCm(G.hh)} cm, which is also its side: with the compass at that opening, step the six corners round the circle starting at the top · ${nCm(2 * G.hw)} cm across flats`)]);
    else if (G.tipo === 'dodecagono') filas.push([tx('Dodecágono: su centro y su lado', 'Dodecagon: its centre and its side'), tx(`centro a ${nCm(G.cx)} cm del borde izquierdo y ${nCm(G.cy)} cm del de arriba · lado de ${nCm(2 * G.hw * Math.tan(Math.PI / 12))} cm · de lado a lado, ${nCm(2 * G.hw)} cm · circunferencia que pasa por los vértices, de radio ${nCm(G.hw / Math.cos(Math.PI / 12))} cm`, `centre ${nCm(G.cx)} cm from the left edge and ${nCm(G.cy)} cm from the top · side ${nCm(2 * G.hw * Math.tan(Math.PI / 12))} cm · ${nCm(2 * G.hw)} cm across flats · circle through the corners, radius ${nCm(G.hw / Math.cos(Math.PI / 12))} cm`)]);
    else if (G.tipo === 'estrella8') filas.push([tx('Estrella de ocho: su centro y sus dos cuadrados', 'Eight-pointed star: its centre and its two squares'), tx(`centro a ${nCm(G.cx)} cm del borde izquierdo y ${nCm(G.cy)} cm del de arriba · circunferencia de radio ${nCm(G.hw)} cm; en ella, dos cuadrados de ${nCm(G.hw * Math.SQRT2)} cm de lado, uno con las puntas arriba, abajo y a los lados y el otro girado 45°`, `centre ${nCm(G.cx)} cm from the left edge and ${nCm(G.cy)} cm from the top · circle of radius ${nCm(G.hw)} cm; in it, two squares of side ${nCm(G.hw * Math.SQRT2)} cm, one with its points up, down and to the sides and the other turned 45°`)]);
    else if (G.tipo === 'apuntado') { const ya = G.cy - G.hh + G.hw * Math.sqrt(3); filas.push([tx('Arco apuntado: dónde pinchar el compás y su radio', 'Pointed arch: where to place the compass, and its radius'), tx(`en los dos arranques, a ${nCm(G.cx - G.hw)} y ${nCm(G.cx + G.hw)} cm del borde izquierdo y ${nCm(ya)} cm del de arriba · radio de ${nCm(2 * G.hw)} cm (el ancho del arco): cada arco va de un arranque a la clave · bajo el arranque, ${nCm(2 * G.hh - G.hw * Math.sqrt(3))} cm de alto`, `at the two springing points, ${nCm(G.cx - G.hw)} and ${nCm(G.cx + G.hw)} cm from the left edge and ${nCm(ya)} cm from the top · radius ${nCm(2 * G.hw)} cm (the width of the arch): each arc runs from one springing point to the apex · ${nCm(2 * G.hh - G.hw * Math.sqrt(3))} cm high below the springing line`)]); }
    else if (G.tipo === 'herradura') { const yc = G.cy - G.hh + G.hw; filas.push([tx('Arco de herradura: dónde pinchar el compás y su radio', 'Horseshoe arch: where to place the compass, and its radius'), tx(`a ${nCm(G.cx)} cm del borde izquierdo y ${nCm(yc)} cm del de arriba · radio de ${nCm(G.hw)} cm · el arco baja ${nCm(G.hw / 2)} cm por debajo del centro, donde empiezan las jambas, separadas ${nCm(2 * G.hw * Math.cos(OBRAF.HERR))} cm · de ahí hasta abajo, ${nCm(2 * G.hh - 1.5 * G.hw)} cm`, `${nCm(G.cx)} cm from the left edge and ${nCm(yc)} cm from the top · radius ${nCm(G.hw)} cm · the arc runs ${nCm(G.hw / 2)} cm below the centre, where the jambs start, ${nCm(2 * G.hw * Math.cos(OBRAF.HERR))} cm apart · from there to the bottom, ${nCm(2 * G.hh - 1.5 * G.hw)} cm`)]); }
    else if (G.tipo === 'rombo') filas.push([tx('Rombo: sus cuatro vértices', 'Rhombus: its four corners'), tx(`arriba y abajo, a ${nCm(G.cx)} cm del borde izquierdo y a ${nCm(G.cy - G.hh)} y ${nCm(G.cy + G.hh)} cm del de arriba · a los lados, a ${nCm(G.cy)} cm del de arriba y a ${nCm(G.cx - G.hw)} y ${nCm(G.cx + G.hw)} cm del izquierdo · lado de ${nCm(Math.hypot(G.hw, G.hh))} cm`, `top and bottom, ${nCm(G.cx)} cm from the left edge and ${nCm(G.cy - G.hh)} and ${nCm(G.cy + G.hh)} cm from the top · at the sides, ${nCm(G.cy)} cm from the top and ${nCm(G.cx - G.hw)} and ${nCm(G.cx + G.hw)} cm from the left · side ${nCm(Math.hypot(G.hw, G.hh))} cm`)]);
    else if (G.tipo === 'triangulo') filas.push([tx('Triángulo: su base y su punta', 'Triangle: its base and its apex'), tx(`base a ${nCm(G.cy + G.hh)} cm del borde de arriba, de ${nCm(G.cx - G.hw)} a ${nCm(G.cx + G.hw)} cm del izquierdo · lado de ${nCm(2 * G.hw)} cm · punta a ${nCm(G.cx)} cm del izquierdo y ${nCm(G.cy - G.hh)} cm del de arriba · su centro, a ${nCm(G.cy + G.hh / 3)} cm del de arriba`, `base ${nCm(G.cy + G.hh)} cm from the top edge, from ${nCm(G.cx - G.hw)} to ${nCm(G.cx + G.hw)} cm from the left · side ${nCm(2 * G.hw)} cm · apex ${nCm(G.cx)} cm from the left and ${nCm(G.cy - G.hh)} cm from the top · its centre, ${nCm(G.cy + G.hh / 3)} cm from the top`)]);
    else filas.push(['Esquina de arriba a la izquierda del mosaico', `${nCm(G.cx - G.hw)} cm del borde izquierdo · ${nCm(G.cy - G.hh)} cm del de arriba`]);
    if (!sl) filas.push(['En el centro de la hoja', G.o.centro === 'entre' ? 'el punto entre dos piezas' : 'el centro de una pieza'], ...(G.sinRed ? [] : [['Repeticiones (a lo ancho × a lo alto)', `${nCm(G.cols)} × ${nCm(G.filas)}`]]), ['Tamaño de la pieza', tamTxt(pat, G.R, 'radio ')]);
    if (G.hojas > 1) filas.push([tx('Obra en varias hojas', 'Work on several sheets'), tx(`hoja ${G.hoja + 1} de ${G.hojas}`, `sheet ${G.hoja + 1} of ${G.hojas}`)]);
    if (G.marco !== 'nada' && G.marco !== 'filete') filas.push(['Marco por fuera (ancho × alto)', `${nCm(c - a)} × ${nCm(d - b)} cm`]);
    if (F.almenas) filas.push([tx('Remate de almenillas', 'Stepped-merlon cresting'), tx(`${F.almenas.k} almenas de ${nCm(6 * F.almenas.s)} cm de ancho y ${nCm(F.almenas.alto)} cm de alto · escalones de ${nCm2(F.almenas.s)} cm`, `${F.almenas.k} merlons ${nCm(6 * F.almenas.s)} cm wide and ${nCm(F.almenas.alto)} cm high · steps of ${nCm2(F.almenas.s)} cm`)]);
    if (F.caja) filas.push([tx('Banda para rotular (ancho × alto)', 'Lettering band (width × height)'), tx(`${nCm(F.caja[2] - F.caja[0])} × ${nCm(G.rotH)} cm · empieza a ${nCm(F.caja[1])} cm del borde de arriba`, `${nCm(F.caja[2] - F.caja[0])} × ${nCm(G.rotH)} cm · starts ${nCm(F.caja[1])} cm from the top edge`)],
      [tx('Renglones, desde arriba de la banda', 'Guidelines, from the top of the band'), tx(`ascendentes ${nCm2((F.pauta.asc - F.caja[1]))} cm · ojo ${nCm2((F.pauta.ojo - F.caja[1]))} cm · base ${nCm2((F.pauta.base - F.caja[1]))} cm · descendentes ${nCm2((F.pauta.des - F.caja[1]))} cm`, `ascenders ${nCm2((F.pauta.asc - F.caja[1]))} cm · waist ${nCm2((F.pauta.ojo - F.caja[1]))} cm · baseline ${nCm2((F.pauta.base - F.caja[1]))} cm · descenders ${nCm2((F.pauta.des - F.caja[1]))} cm`)]);
    filas.push(['Aire hasta el borde de la hoja', Math.abs(b - (G.H - d)) < 0.05 ? `${nCm(a)} cm a los lados · ${nCm(b)} cm arriba y abajo` : tx(`${nCm(a)} cm a los lados · ${nCm(b)} cm arriba · ${nCm(G.H - d)} cm abajo`, `${nCm(a)} cm at the sides · ${nCm(b)} cm at the top · ${nCm(G.H - d)} cm at the bottom`)]);
    return { filas, P };
  }
  // 3.24 · Medidas de control: los ejes de centros desde la esquina del mosaico y las distancias entre los centros más alejados
  function obraControl(pat, G) {
    const { Tx, Ty } = suelto(pat) ? { Tx: 0, Ty: 0 } : periodos(pat), x0 = G.cx - G.hw, y0 = G.cy - G.hh, x1 = G.cx + G.hw, y1 = G.cy + G.hh, ox = G.cx - G.c0.x * G.R, oy = G.cy + G.c0.y * G.R, px = Tx * G.R, py = Ty * G.R;
    // Los ejes, cada media repetición (ahí hay centros de piezas: por eso el corte «por los centros» va por ellos)
    const K = OBRAF.control([x0, y0, x1, y1], ox, oy, px / 2, py / 2), curva = /^(tondo|octogono|rombo|triangulo|hexagono|dodecagono|estrella8|herradura)$/.test(G.tipo);
    // Las cruces A-D, en centros iguales al del origen; en el arco, en su parte recta; en el tondo y el octógono no hay esquinas donde ponerlas
    const Q = curva ? { puntos: null } : OBRAF.control([x0, G.tipo === 'arco' ? y0 + G.hw : G.tipo === 'apuntado' ? y0 + G.hw * Math.sqrt(3) : y0, x1, y1], ox, oy, px, py);
    Object.assign(K, { puntos: Q.puntos, AB: Q.AB, AD: Q.AD, AC: Q.AC, centro: curva });
    if (curva) { const lado = (v, h) => [...new Set(v.map(c => +Math.abs(c - h).toFixed(3)))].sort((a, b) => a - b); K.cols = lado(K.cols, G.hw); K.filas = lado(K.filas, G.tipo === 'triangulo' ? 4 * G.hh / 3 : G.tipo === 'herradura' ? G.hw : G.hh); }   // en el triángulo, desde su centro (a un tercio de la altura)
    return K;
  }
  // 7.1.2 · Las cruces A-D, con sus distancias, en un dibujo propio dentro de «Medidas de control» (antes salían en la vista de la obra,
  // también al elegir el marco, y no se entendía para qué eran). El mosaico va flojo, de fondo.
  function controlDibujo(pat, G, K) {
    const S = obraSVG(pat, G, true, { suf: 'co', acabado: true }), k = v => (+v).toFixed(3), [a, b, c, d] = S.F.fuera, t = Math.max(c - a, d - b) * 0.048, m = t * 1.2, w = c - a + 2 * m, h = d - b + 2 * m;
    const { A, B, C, D } = K.puntos, ln = (p, q, r) => `<line x1="${k(p[0])}" y1="${k(p[1])}" x2="${k(q[0])}" y2="${k(q[1])}" stroke="#8a5c1c" stroke-width="${k(t * 0.09)}"${r ? ` stroke-dasharray="${k(t * 0.5)} ${k(t * 0.3)}"` : ''}/>`;
    const tx1 = (x, y, s, g) => `<text x="${k(x)}" y="${k(y)}" font-size="${k(t)}" font-weight="700" text-anchor="middle" dominant-baseline="central" fill="#5c3b0c" stroke="#fffdf8" stroke-width="${k(t * 0.35)}" stroke-linejoin="round" paint-order="stroke"${g ? ` transform="rotate(${g} ${k(x)} ${k(y)})"` : ''}>${esc(s)}</text>`;
    const cruz = ([x, y]) => `<path d="M${k(x - t * 0.5)} ${k(y)}h${k(t)}M${k(x)} ${k(y - t * 0.5)}v${k(t)}" stroke="#5c3b0c" stroke-width="${k(t * 0.16)}" fill="none"/>`;
    const med = (p, q, f) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f], di = med(A, C, 0.5);
    return `<svg class="co-dib" viewBox="${k(a - m)} ${k(b - m)} ${k(w)} ${k(h)}" role="img" aria-label="${esc(tx(`Dónde medir: los centros A, B, C y D de las cuatro esquinas. De A a B, ${nCm(K.AB)} cm; de A a D, ${nCm(K.AD)} cm; en diagonal, ${nCm(K.AC)} cm.`, `Where to measure: the centres A, B, C and D at the four corners. From A to B, ${nCm(K.AB)} cm; from A to D, ${nCm(K.AD)} cm; diagonally, ${nCm(K.AC)} cm.`))}">
              <image x="${k(S.vent[0])}" y="${k(S.vent[1])}" width="${k(S.vent[2])}" height="${k(S.vent[3])}" opacity=".35" preserveAspectRatio="none" href="${obraDato(S)}"/>
              ${ln(A, B)}${ln(A, D)}${ln(B, C)}${ln(D, C)}${ln(A, C, true)}${ln(B, D, true)}${[A, B, C, D].map(cruz).join('')}
              ${[['A', A, -1, -1], ['B', B, 1, -1], ['C', C, 1, 1], ['D', D, -1, 1]].map(([n, p, i, j]) => tx1(p[0] + i * t * 0.75, p[1] + j * t * 0.75, n)).join('')}
              ${tx1((A[0] + B[0]) / 2, A[1], `${nCm(K.AB)} cm`)}${tx1(A[0], (A[1] + D[1]) / 2, `${nCm(K.AD)} cm`, -90)}${tx1(di[0], di[1], `${nCm(K.AC)} cm`)}</svg>`;
  }
  function controlHTML(pat, G) {
    const K = obraControl(pat, G), n2 = v => String(+(+v).toFixed(2)).replace('.', ','), L = [], tol = K.tolerancia * 10;
    const serie = v => v.length <= 14 ? v.map(nCm).join(' · ') + ' cm' : tx(`${nCm(v[0])} · ${nCm(v[1])} · ${nCm(v[2])} … ${nCm(v[v.length - 1])} cm (${v.length} ejes, cada ${n2(v[1] - v[0])} cm)`, `${nCm(v[0])} · ${nCm(v[1])} · ${nCm(v[2])} … ${nCm(v[v.length - 1])} cm (${v.length} axes, every ${n2(v[1] - v[0])} cm)`);
    if (G.tipo === 'tondo') L.push([tx('Diámetro, medido en cuatro direcciones', 'Diameter, measured in four directions'), `${nCm(2 * G.hw)} cm`]);
    else if (G.tipo === 'octogono') L.push([tx('De lado a lado opuesto (las cuatro medidas)', 'Across opposite sides (all four)'), `${nCm(2 * G.hw)} cm`], [tx('De vértice a vértice opuesto', 'Across opposite corners'), `${nCm(2 * G.hw / Math.cos(Math.PI / 8))} cm`]);
    else if (G.tipo === 'arco') L.push([tx('Ancho, abajo y en el arranque del arco', 'Width, at the bottom and at the springing line'), `${nCm(2 * G.hw)} cm`], [tx('Las dos diagonales de la parte recta', 'The two diagonals of the straight part'), `${nCm(Math.hypot(2 * G.hw, 2 * G.hh - G.hw))} cm`], [tx('Alto total, por el centro', 'Total height, through the centre'), `${nCm(2 * G.hh)} cm`]);
    else if (G.tipo === 'hexagono') L.push([tx('De lado a lado opuesto (las tres medidas)', 'Across opposite sides (all three)'), `${nCm(2 * G.hw)} cm`], [tx('De punta a punta opuesta (las tres medidas)', 'Across opposite corners (all three)'), `${nCm(2 * G.hh)} cm`]);
    else if (G.tipo === 'dodecagono') L.push([tx('De lado a lado opuesto (las seis medidas)', 'Across opposite sides (all six)'), `${nCm(2 * G.hw)} cm`], [tx('De vértice a vértice opuesto', 'Across opposite corners'), `${nCm(2 * G.hw / Math.cos(Math.PI / 12))} cm`]);
    else if (G.tipo === 'estrella8') L.push([tx('De punta a punta opuesta (las cuatro medidas)', 'Across opposite points (all four)'), `${nCm(2 * G.hw)} cm`], [tx('Lado de cada cuadrado', 'Side of each square'), `${nCm(G.hw * Math.SQRT2)} cm`]);
    else if (G.tipo === 'apuntado') L.push([tx('Ancho, abajo y en el arranque del arco', 'Width, at the bottom and at the springing line'), `${nCm(2 * G.hw)} cm`], [tx('De cada arranque a la clave', 'From each springing point to the apex'), `${nCm(2 * G.hw)} cm`], [tx('Alto total, por el centro', 'Total height, through the centre'), `${nCm(2 * G.hh)} cm`]);
    else if (G.tipo === 'herradura') L.push([tx('Diámetro del arco (lo más ancho)', 'Diameter of the arch (widest point)'), `${nCm(2 * G.hw)} cm`], [tx('Entre las jambas', 'Between the jambs'), `${nCm(2 * G.hw * Math.cos(OBRAF.HERR))} cm`], [tx('Alto total, por el centro', 'Total height, through the centre'), `${nCm(2 * G.hh)} cm`]);
    else if (G.tipo === 'rombo') L.push([tx('Los cuatro lados', 'The four sides'), tx(`${nCm(Math.hypot(G.hw, G.hh))} cm cada uno`, `${nCm(Math.hypot(G.hw, G.hh))} cm each`)], [tx('Diagonales: la horizontal y la vertical', 'Diagonals: horizontal and vertical'), `${nCm(2 * G.hw)} cm · ${nCm(2 * G.hh)} cm`]);
    else if (G.tipo === 'triangulo') L.push([tx('Los tres lados', 'The three sides'), tx(`${nCm(2 * G.hw)} cm cada uno`, `${nCm(2 * G.hw)} cm each`)], [tx('Alto, de la base a la punta', 'Height, from the base to the apex'), `${nCm(2 * G.hh)} cm`]);
    else L.push([tx('Las dos diagonales del mosaico', 'The two diagonals of the mosaic'), tx(`${nCm(K.diagonal)} cm cada una`, `${nCm(K.diagonal)} cm each`)]);
    if (K.cols.length >= 2) L.push([K.centro ? tx('Ejes verticales de centros, a cada lado del centro', 'Vertical axes of centres, on each side of the centre') : tx('Ejes verticales de centros, desde el borde izquierdo del mosaico', 'Vertical axes of centres, from the left edge of the mosaic'), serie(K.cols)]);
    if (K.filas.length >= 2) L.push([K.centro ? tx('Ejes horizontales de centros, por encima y por debajo del centro', 'Horizontal axes of centres, above and below the centre') : tx('Ejes horizontales de centros, desde el borde de arriba del mosaico', 'Horizontal axes of centres, from the top edge of the mosaic'), serie(K.filas)]);
    if (K.puntos) L.push([tx('Entre los centros más alejados (las cruces de este dibujo)', 'Between the farthest centres (the crosses in this drawing)'), tx(`A–B ${nCm(K.AB)} cm · A–D ${nCm(K.AD)} cm · A–C y B–D ${nCm(K.AC)} cm`, `A–B ${nCm(K.AB)} cm · A–D ${nCm(K.AD)} cm · A–C and B–D ${nCm(K.AC)} cm`)]);
    return { K, html: (K.puntos ? controlDibujo(pat, G, K) : '') + `<ul class="medidas">${L.map(([p, q]) => `<li><span>${esc(p)}</span><b class="largo">${esc(q)}</b></li>`).join('')}</ul>
            <ul class="ob-lista mt"><li>${esc(tx('Marca todos los ejes desde el mismo borde, con la regla apoyada una sola vez: si mides de pieza en pieza, el error se va sumando.', 'Mark every axis from the same edge, laying the ruler down once: if you measure from piece to piece, the error adds up.'))}</li>
            <li>${esc(K.centro ? tx(`Antes de entintar, mide de borde a borde en varias direcciones: ha de salir lo mismo, con ${nCm2(tol / 10)} cm de margen como mucho.`, `Before inking, measure from edge to edge in several directions: it must come out the same, within ${nCm2(tol / 10)} cm at most.`) : tx(`Antes de entintar, mide las diagonales${K.puntos ? ' y A–C y B–D' : ''}: han de salir iguales, con ${nCm2(tol / 10)} cm de margen como mucho.`, `Before inking, measure the diagonals${K.puntos ? ' and A–C and B–D' : ''}: they must come out equal, within ${nCm2(tol / 10)} cm at most.`))}</li>
            <li>${esc(tx(`Si no cierra por menos de ${nCm2(tol / 10)} cm, reparte la diferencia entre varias piezas. Si es más, no la arrastres: busca el eje que se ha ido, bórralo y vuelve a marcarlo desde el borde.`, `If it is off by less than ${nCm2(tol / 10)} cm, spread the difference over several pieces. If it is more, do not carry it along: find the axis that has drifted, rub it out and mark it again from the edge.`))}</li></ul>` };
  }
  // 3.24 · Verla colgada: la obra con su paspartú y su marco en una pared a escala (techo a 250 cm), sobre un sofá de 190 cm y junto a una
  // persona de 170 cm. El centro del cuadro, a 150 cm del suelo; sobre el sofá, el borde de abajo a 20 cm del respaldo. L: una o dos obras [G, …]
  // La obra como imagen suelta (un SVG en una dirección data:), recortada a la ventana del paspartú y, si se pide, en grises.
  // Las vistas pequeñas (la pared y la prueba de valores) van así, para no llenar la página de miles de piezas.
  // 3.38 · Para las vistas pequeñas: coordenadas con dos decimales y, si aun así pesa mucho, sin el relleno de las piezas (en 100 píxeles no se ve)
  function aligerar(svg) {
    const redondea = (n, sinRepetir) => { svg = svg.replace(/ d="([^"]*)"/g, (m, d) => { d = d.replace(n, '$1'); return ' d="' + (sinRepetir ? [...new Set(d.split('M'))].join('M') : d) + '"'; }); };
    redondea(/(-?\d+\.\d\d)\d*/g, false);
    if (svg.length > 2500000) redondea(/(-?\d+\.\d)\d*/g, true);   // una sola cifra decimal y sin trazos repetidos
    if (svg.length > 1200000) svg = svg.replace(/<path class="cara"[^>]*\/>/g, '');
    if (svg.length > 1200000 && (svg.match(/<g class="cinta-g"/g) || []).length > 1) svg = svg.replace(/<g class="cinta-g"[^>]*>.*?<\/g>/, '');   // el contorno de la cinta, que repite su trazado
    return svg;
  }
  function obraDato(S, gris, mini) {
    const [vx, vy, vw, vh] = S.vent, vb = [S.x0 + vx / S.R, S.y0 + vy / S.R, vw / S.R, vh / S.R].map(v => v.toFixed(4)).join(' ');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"><style>.t0{fill:none;stroke:var(--d-tinta,#1f1d1a);stroke-width:${(S.trazo * 0.8).toFixed(5)};stroke-linejoin:round;stroke-linecap:round}.cinta-g .t0{stroke-width:var(--cw);stroke-linecap:var(--cap,round);stroke-linejoin:var(--jun,round);stroke-miterlimit:12}.cara{stroke:none}</style>${S.cuerpo}</svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(mini ? aligerar(gris ? enGris(svg) : svg) : gris ? enGris(svg) : svg);
  }
  const pasTxt = (P, es) => !P.K || P.K.pas === 'propio' ? (es ? `con paspartú de ${MARCO_PASPARTU} cm` : `with a ${MARCO_PASPARTU} cm mat`) : P.K.pas === 'ikea' ? (es ? 'con el paspartú del marco IKEA' : 'with the IKEA frame’s mat') : (es ? 'sin paspartú' : 'without a mat');
  function paredSVG(pat, L) {
    const SUELO = 250, ALTO = 262, k = v => (+v).toFixed(2), grupos = L.map((G, gi) => {
      const S = obraSVG(pat, G, true, { suf: 'p' + gi, acabado: true }), P = S.P, w = P.ew + 2 * MOLDURA, h = P.eh + 2 * MOLDURA, tot = G.hojas * w + (G.hojas - 1) * SEP_HOJAS;
      return { G, S, P, w, h, tot, ancho: Math.max(300, tot + 120) };
    });
    let x = 0, cuerpo = '';
    grupos.forEach((g, gi) => {
      const cx = x + g.ancho / 2; let top = SUELO - 150 - g.h / 2; if (top + g.h > SUELO - 105) top = SUELO - 105 - g.h; if (top < 6) top = 6;
      const sx = cx - 95, sy = SUELO - 85;
      // el sofá (190 × 85) y la persona (170 cm), en gris
      cuerpo += `<g fill="#b9b2a4" stroke="#8d877b" stroke-width="0.8"><rect x="${k(sx)}" y="${k(sy)}" width="190" height="45" rx="8"/><rect x="${k(sx - 8)}" y="${k(sy + 22)}" width="22" height="55" rx="8"/><rect x="${k(sx + 176)}" y="${k(sy + 22)}" width="22" height="55" rx="8"/><rect x="${k(sx + 10)}" y="${k(sy + 40)}" width="170" height="34" rx="8"/><rect x="${k(sx + 12)}" y="${k(SUELO - 11)}" width="8" height="11"/><rect x="${k(sx + 170)}" y="${k(SUELO - 11)}" width="8" height="11"/></g>`;
      const px = cx + Math.max(g.tot / 2, 103) + 30;
      cuerpo += `<g fill="#8d877b"><circle cx="${k(px)}" cy="${k(SUELO - 159)}" r="11"/><path d="M${k(px - 19)} ${k(SUELO - 144)}q19 -8 38 0l4 62h-9l-3 -30v112h-10v-70h-2v70h-10v-112l-3 30h-9z"/></g>`;
      const [, , vw, vh] = g.S.vent, wy = top + MOLDURA + (g.P.eh - vh) / 2, igual = g.G.hojas === 1 || g.G.sim;   // con el corte por los centros, todas las hojas son la misma
      for (let i = 0; i < g.G.hojas; i++) {
        const fx = cx - g.tot / 2 + i * (g.w + SEP_HOJAS), wx = fx + MOLDURA + (g.P.ew - vw) / 2, cid = 'pared-c' + gi + '-' + i;
        const S = igual || i === g.G.hoja ? g.S : obraSVG(pat, obraGeo(pat, Object.assign({}, g.G.o, { hoja: i })), true, { suf: 'p' + gi + 'h' + i, acabado: true });
        // 4.1 · El cuadro, más real: sombra difusa en la pared, canto claro y labio oscuro en la moldura y bisel blanco en la ventana del paspartú
        cuerpo += (i ? '' : `<g id="pared-g${gi}">`) + `<rect x="${k(fx + 1)}" y="${k(top + 2.4)}" width="${k(g.w)}" height="${k(g.h)}" fill="#000" opacity="0.3" filter="url(#pared-som)"/><rect x="${k(fx)}" y="${k(top)}" width="${k(g.w)}" height="${k(g.h)}" fill="#33302b"/><path d="M${k(fx + 0.15)} ${k(top + g.h - 0.15)}V${k(top + 0.15)}H${k(fx + g.w - 0.15)}" fill="none" stroke="#7a746a" stroke-width="0.3"/><rect x="${k(fx + MOLDURA)}" y="${k(top + MOLDURA)}" width="${k(g.P.ew)}" height="${k(g.P.eh)}" fill="#f4f0e6"/><rect x="${k(fx + MOLDURA - 0.2)}" y="${k(top + MOLDURA - 0.2)}" width="${k(g.P.ew + 0.4)}" height="${k(g.P.eh + 0.4)}" fill="none" stroke="#1b1917" stroke-width="0.4"/><path d="M${k(fx + MOLDURA)} ${k(top + MOLDURA + g.P.eh)}V${k(top + MOLDURA)}H${k(fx + MOLDURA + g.P.ew)}" fill="none" stroke="#000" stroke-width="0.5" opacity="0.1"/>`
          + (g.P.redonda ? `<defs><clipPath id="${cid}"><circle cx="${k(wx + vw / 2)}" cy="${k(wy + vh / 2)}" r="${k(vw / 2)}"/></clipPath></defs>` : '')
          + (igual && i ? `<use href="#pared-i${gi}" x="${k(i * (g.w + SEP_HOJAS))}"${g.P.redonda ? ` clip-path="url(#${cid})"` : ''}/>` : `<image class="ob-cuadro"${igual ? ` id="pared-i${gi}"` : ''} x="${k(wx)}" y="${k(wy)}" width="${k(vw)}" height="${k(vh)}" preserveAspectRatio="none" href="${obraDato(S)}"${g.P.redonda ? ` clip-path="url(#${cid})"` : ''}/>`)
          + (g.P.redonda ? `<circle cx="${k(wx + vw / 2)}" cy="${k(wy + vh / 2)}" r="${k(vw / 2)}" fill="none" stroke="#b9b2a4" stroke-width="0.3"/>` : `<rect class="ob-ventana" x="${k(wx)}" y="${k(wy)}" width="${k(vw)}" height="${k(vh)}" fill="none" stroke="#b9b2a4" stroke-width="0.3"/>`)
          + (g.P.ew - vw < 0.8 ? '' : g.P.redonda ? `<circle cx="${k(wx + vw / 2)}" cy="${k(wy + vh / 2)}" r="${k(vw / 2 + 0.22)}" fill="none" stroke="#fffdf8" stroke-width="0.3"/>` : `<rect x="${k(wx - 0.22)}" y="${k(wy - 0.22)}" width="${k(vw + 0.44)}" height="${k(vh + 0.44)}" fill="none" stroke="#fffdf8" stroke-width="0.3"/><path d="M${k(wx + 0.1)} ${k(wy + vh)}V${k(wy + 0.1)}H${k(wx + vw)}" fill="none" stroke="#000" stroke-width="0.2" opacity="0.2"/>`);
      }
      cuerpo += '</g>'; g.cx = cx;
      if (gi) cuerpo += `<line x1="${k(x)}" y1="0" x2="${k(x)}" y2="${ALTO}" stroke="#8d877b" stroke-width="0.8" stroke-dasharray="5 4"/>`;
      g.top = top; x += g.ancho;
    });
    // 4.1 · «De cerca»: el mismo cuadro de la pared (con <use>, sin repetir la imagen), ampliado
    const g0 = grupos[0], mg = Math.max(5, 0.1 * Math.max(g0.tot, g0.h)), cerca = `<figure class="ob-cerca"><svg viewBox="${k(g0.cx - g0.tot / 2 - mg)} ${k(g0.top - mg)} ${k(g0.tot + 2 * mg)} ${k(g0.h + 2 * mg + 2)}" role="img" aria-label="${esc(tx('El cuadro enmarcado, de cerca', 'The framed work, up close'))}"><rect x="-999" y="-999" width="9999" height="9999" fill="#ebe6da"/><use href="#pared-g0"/></svg><figcaption>${esc(tx('De cerca: la moldura, el paspartú y la obra.', 'Up close: the moulding, the mat and the work.'))}</figcaption></figure>`;
    return { grupos, cerca, svg: `<svg class="ob-pared" viewBox="0 0 ${k(x)} ${ALTO}" role="img" aria-label="${esc(tx(`La obra colgada en una pared, sobre un sofá de 190 cm y junto a una persona de 170 cm${L.length > 1 ? '; a la derecha, la otra hoja' : ''}`, `The work hung on a wall, above a 190 cm sofa and next to a 170 cm tall person${L.length > 1 ? '; on the right, the other sheet' : ''}`))}"><defs><filter id="pared-som" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur stdDeviation="1.8"/></filter></defs><rect width="${k(x)}" height="${SUELO}" fill="#ebe6da"/><rect y="${SUELO}" width="${k(x)}" height="${ALTO - SUELO}" fill="#c9bfab"/><rect y="${SUELO - 9}" width="${k(x)}" height="9" fill="#f7f4ec" stroke="#b9b2a4" stroke-width="0.4"/>${cuerpo}</svg>` };
  }
  // 3.24 · Prueba de valores: la obra en sus colores y en grises (cada color, el gris de su claridad), la escala de claro a oscuro
  // y las piezas vecinas que se confunden por tener casi la misma claridad
  const VALOR_MIN = 12;
  const enGris = s => s.replace(/#[0-9a-f]{6}\b/gi, h => OBRAF.gris(ACUARELA.claridad(h)));
  function valoresObra(pat) {
    const st = PP(pat.id), cols = st.colores || {}, { caras } = CARAS.calcular(pat), PV = caras.every(c => c.vec) ? caras.map(c => c.vec) : VECINAS.deLados(caras), PAPEL = '#fffdf8';
    const de = i => (/^#[0-9a-f]{6}$/i.test(cols[i] || '') ? cols[i] : PAPEL).toLowerCase(), pares = new Map();
    caras.forEach((_, i) => (PV[i] || []).forEach(j => { if (j <= i) return; const a = de(i), b = de(j); if (a === b) return; const d = Math.abs(ACUARELA.claridad(a) - ACUARELA.claridad(b)); if (d < VALOR_MIN) pares.set([a, b].sort().join(), { a, b, d }); }));
    const nombre = h => h === PAPEL ? tx('el blanco del papel', 'the white of the paper') : enT(nombreColor(h));
    const escala = [...new Set([PAPEL, ...caras.map((_, i) => de(i))])].map(h => ({ h, L: ACUARELA.claridad(h), nombre: nombre(h) })).sort((a, b) => b.L - a.L);
    return { pintado: Object.keys(cols).length > 0, escala, pares: [...pares.values()].sort((a, b) => a.d - b.d).map(p => ({ ...p, na: nombre(p.a), nb: nombre(p.b) })), rango: escala.length ? escala[0].L - escala[escala.length - 1].L : 0 };
  }
  function valoresHTML(pat, G) {
    const V = valoresObra(pat);
    if (!V.pintado) return `<p class="muted" style="margin:0">${esc(tx('Aún no has elegido colores. Elígelos en «Pintar» y vuelve: aquí verás la obra entera en grises, para comprobar que el dibujo se sostiene por el claro y el oscuro.', 'You have not chosen colours yet. Choose them in “Paint” and come back: here you will see the whole work in greys, to check that the design holds through light and dark.'))}</p>`;
    const S = obraSVG(pat, G, true, { suf: 'v' }), una = (gris, lab) => `<figure><img class="ob-mini" alt="${esc(lab)}" src="${obraDato(S, gris)}"><figcaption>${esc(lab)}</figcaption></figure>`;
    const cab = `<div class="ob-valores">${una(false, tx('La obra con tus colores', 'The work in your colours'))}${una(true, tx('La obra en grises', 'The work in greys'))}</div>`;
    const esc2 = `<ol class="ob-escala" aria-label="${esc(tx('Escala de valores, del más claro al más oscuro', 'Value scale, from lightest to darkest'))}">${V.escala.map(e => `<li><span class="ob-muestra" style="background:${e.h}"></span><span class="ob-muestra" style="background:${OBRAF.gris(e.L)}"></span><span>${esc(e.nombre)}</span><b>${Math.round(e.L)}</b></li>`).join('')}</ol>`;
    const avisos = V.pares.length
      ? `<p style="margin:10px 0 4px"><b>${esc(tx('⚠️ Piezas vecinas con casi la misma claridad:', '⚠️ Neighbouring pieces with almost the same lightness:'))}</b></p><ul class="ob-lista" id="ob-val-pares">${V.pares.slice(0, 6).map(p => `<li>${esc(tx(`«${p.na}» y «${p.nb}» (diferencia de ${Math.round(p.d)})`, `“${p.na}” and “${p.nb}” (difference of ${Math.round(p.d)})`))}</li>`).join('')}</ul><p class="muted" style="margin:6px 0 0">${esc(tx('De lejos, o en una foto en blanco y negro, se verán como una sola mancha. Aclara una u oscurece la otra en «Pintar».', 'From a distance, or in a black-and-white photo, they will read as a single patch. Lighten one or darken the other in “Paint”.'))}</p>`
      : `<p style="margin:10px 0 0" id="ob-val-bien">${esc(tx(`✓ Todas las piezas vecinas se distinguen por su claridad (al menos ${VALOR_MIN} puntos de diferencia).`, `✓ All neighbouring pieces can be told apart by lightness (at least ${VALOR_MIN} points of difference).`))}</p>`;
    const rango = `<p class="muted" style="margin:6px 0 0">${esc(tx(`Los números son la claridad de cada color, de 0 (negro) a 100 (blanco). Del más claro al más oscuro hay ${Math.round(V.rango)} puntos${V.rango < 40 ? ': es poco contraste, de lejos la obra quedará plana' : ''}.`, `The numbers are the lightness of each colour, from 0 (black) to 100 (white). From the lightest to the darkest there are ${Math.round(V.rango)} points${V.rango < 40 ? ': that is little contrast, from a distance the work will look flat' : ''}.`))}</p>`;
    return cab + esc2 + avisos + rango;
  }
  // 3.22 · «1 · Empezar» empieza preguntando qué se va a hacer: una pieza para aprender (el papel y el tamaño de la pieza, como hasta ahora)
  // o una obra para colgar (la hoja, el corte y el marco: de ahí sale el tamaño de la pieza para todas las etapas)
  function ponerPlan(pat, v) {
    const st = PP(pat.id);
    if (v === 'obra') {
      const o = obraSt(pat);
      // La primera vez: las repeticiones que dan la pieza más parecida a la que había, y la pieza a una medida cómoda
      if (o.medio == null) o.medio = true;
      if (!o.n && !suelto(pat)) { const { Tx } = periodos(pat), G = obraGeo(pat); if (Tx && G.ok) o.n = Math.max(1, Math.min(40, Math.round((G.W - 2 * G.aire - 2 * G.banda) / (Tx * medidasPieza(pat).R)))); }
      st.plan = 'obra';
    } else delete st.plan;
    guardar();
  }
  function abrirPlanObra(pat, pest = 'diseno') {
    if (!planObra(pat)) ponerPlan(pat, 'obra');
    EST.pestProyectoObra = pest;
    history.replaceState(null, '', '#e/' + pat.id + '/proyecto');
    verEstrella(pat, 'proyecto');
    $('pp-t-' + pest).focus();
  }
  function proyecto(pat) {
    const ob = planObra(pat);
    if (ob) obra(pat, 'proyecto'); else papel(pat, 'proyecto');
    ($('etapa').querySelector('.panel') || $('etapa')).insertAdjacentHTML('afterbegin', `<section class="tarj" id="plan-tarj"><h2 style="margin-top:0" id="plan-h">${tx('¿De qué tamaño?', 'What size?')}</h2>
            <div class="ops" role="group" aria-labelledby="plan-h" id="plan"><button data-v="pieza" aria-pressed="${!ob}">${tx('En un papel', 'On a sheet')}</button><button data-v="obra" aria-pressed="${ob}">${tx('En un marco', 'In a frame')}</button></div>
            ${ob ? '<p id="ob-res" style="margin:8px 0 0"></p>' : ''}</section>`);
    $('plan').onclick = e => {
      const b = e.target.closest('button');
      if (!b || (b.dataset.v === 'obra') === ob) return;
      ponerPlan(pat, b.dataset.v);
      if (ob) EST.pestProyecto = 'papel';
      else EST.pestProyectoObra = 'diseno';
      verEstrella(pat, 'proyecto');
      document.querySelector('#plan [aria-pressed="true"]').focus();
    };
    if (ob) resumenObra(obraGeo(pat));
    tarjetaCero(pat, ob);
  }
  // 3.43 · «Empezar de cero» (al final de «1 · Empezar»): deja este dibujo como la primera vez (el papel, la obra, el trazado,
  // los colores, los trazos a mano, el paso de Trazar y el «Paso a paso»). Pide un segundo toque y se puede deshacer.
  // No toca los demás dibujos, las fotos guardadas ni la escala de la mesa de luz.
  // 3.54 · Tras volver a pintar la etapa, si lo que debe recibir el foco está en una pestaña que no se ve, se abre esa pestaña
  const verPestanaDe = el => { const pn = el && el.closest('.pp-panel[hidden]'), bt = pn && document.querySelector('[data-pp="' + pn.id.slice(3) + '"]'); if (bt) bt.click(); };
  // 3.79 · Si «Empezar de cero» se tocó en Trazar (index.html), lo anterior viene guardado en esta sesión: aquí sale «Deshacer»
  let ultimoCero = (() => { try { const u = JSON.parse(sessionStorage.getItem('mosaicos-cero-previo') || 'null'); sessionStorage.removeItem('mosaicos-cero-previo'); return u && u.id ? { id: u.id, previo: { p: u.p, ls: u.ls || {} }, etapa: 'trazar' } : null; } catch (e) { return null; } })(); // { id, previo, etapa }: lo que había antes, para «Deshacer"
  function clavesCero(id) {
    const ls = ['laceria-estado-v2', 'laceria-practica-v1', 'mosaicos-hecho-v1', 'mosaicos-papel-trazar'];
    if (COL.deMosaicos) { ls.push(id === 'lazo8' ? 'laceria-paso' : 'laceria-paso-' + id, 'laceria-paso-' + id + '-B'); if (id === 'lazo8') ls.push('laceria-estado-v1'); }
    return ls;
  }
  function borrarDibujo(pat) {
    const id = pat.id, previo = { p: EST.p[id] ? JSON.stringify(EST.p[id]) : null, ls: {} };
    for (const k of clavesCero(id)) { try { previo.ls[k] = localStorage.getItem(k); } catch (e) { previo.ls[k] = null; } }
    const quitar = (k, fn) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); if (v && typeof v === 'object') { fn(v); localStorage.setItem(k, JSON.stringify(v)); } } catch (e) { } };
    quitar('mosaicos-papel-trazar', v => { delete v[id]; });
    if (COL.deMosaicos) {
      // Los alicatados guardan también en Trazar (index.html): sus colores, los trazos a mano, el paso y «ya lo he trazado»
      quitar('laceria-estado-v2', v => { if (v.p) delete v.p[id]; });
      quitar('laceria-practica-v1', v => { delete v[id]; delete v[id + '-B']; });
      quitar('mosaicos-hecho-v1', v => { delete v[id]; });
      clavesCero(id).filter(k => /^laceria-(paso|estado-v1)/.test(k)).forEach(k => { try { localStorage.removeItem(k); } catch (e) { } });
    }
    delete EST.p[id]; guardar();
    return previo;
  }
  function recuperarDibujo(pat, previo) {
    for (const [k, v] of Object.entries(previo.ls)) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } }
    if (previo.p) EST.p[pat.id] = JSON.parse(previo.p); else delete EST.p[pat.id];
    guardar();
  }
  function tarjetaCero(pat, ob) {
    const hecho = ultimoCero && ultimoCero.id === pat.id, btxt = '↺ ' + (ob ? tx('Empezar esta obra de cero', 'Start this work from scratch') : tx('Empezar este dibujo de cero', 'Start this drawing from scratch'));
    ($('etapa').querySelector('.panel') || $('etapa')).insertAdjacentHTML('beforeend', `<section class="tarj" id="cero-tarj"><h2 style="margin-top:0">${tx('Empezar de cero', 'Start from scratch')}</h2>
            <p class="muted" style="margin:0 0 8px">${ob ? tx('Deja esta obra como la primera vez: el papel, la obra, el trazado, los colores, los trazos a mano y el «Paso a paso». No toca los demás dibujos, tus fotos ni el ajuste de la mesa de luz.', 'Puts this work back to how it was the first time: the paper, the artwork, the drawing, the colours, the hand strokes and the «Step by step». It does not touch your other drawings, your photos or the light box setting.') : tx('Deja este dibujo como la primera vez: el papel, la obra, el trazado, los colores, los trazos a mano y el «Paso a paso». No toca los demás dibujos, tus fotos ni el ajuste de la mesa de luz.', 'Puts this drawing back to how it was the first time: the paper, the artwork, the drawing, the colours, the hand strokes and the «Step by step». It does not touch your other drawings, your photos or the light box setting.')}</p>
            <div class="ops"><button type="button" id="cero">${btxt}</button>${hecho ? `<button type="button" id="cero-des">↶ ${tx('Deshacer', 'Undo')}</button>` : ''}</div>
            <p class="muted" id="cero-msg" role="status" style="margin:8px 0 0">${hecho ? tx('Hecho: está como la primera vez. Si te has equivocado, toca «Deshacer».', 'Done: it is back to how it was the first time. If that was a mistake, tap «Undo».') : ''}</p></section>`);
    const b = $('cero'); let armado = 0, reloj = null;
    const desarmar = () => { armado = 0; b.classList.remove('peligro'); b.textContent = btxt; };
    b.onclick = () => {
      if (Date.now() - armado > 4000) {
        armado = Date.now(); b.classList.add('peligro'); b.textContent = tx('¿Borrarlo todo? Toca otra vez', 'Clear everything? Tap again');
        anunciar(tx('¿Borrarlo todo? Toca otra vez para empezar de cero.', 'Clear everything? Tap again to start from scratch.')); clearTimeout(reloj); reloj = setTimeout(desarmar, 4000); return;
      }
      clearTimeout(reloj); ultimoCero = { id: pat.id, previo: borrarDibujo(pat) };
      verEstrella(pat, 'proyecto');
      const d = $('cero-des'); if (d) { verPestanaDe(d); d.focus(); anunciar($('cero-msg').textContent); }
    };
    const d = $('cero-des');
    if (d) d.onclick = () => {
      const u = ultimoCero; ultimoCero = null; if (!u || u.id !== pat.id) return;
      recuperarDibujo(pat, u.previo); verEstrella(pat, 'proyecto');
      const m = $('cero-msg'); if (m) { m.textContent = tx('Recuperado: está como antes.', 'Restored: it is as it was before.'); anunciar(m.textContent); }
      const c = $('cero'); if (c) { verPestanaDe(c); c.focus(); }
    };
  }
  // 3.79 · «Empezar de cero» siempre a la vista: un botón bajo las etapas, en todas las etapas (antes solo estaba en «Empezar › Más»).
  // Hace lo mismo que la ficha de «Empezar» (dos toques y «Deshacer») y vuelve a «Empezar» como la primera vez; «Deshacer» vuelve a la etapa donde estabas.
  function filaCero(pat, etapa) {
    const barra = main.querySelector('.etapas'); if (!barra) return;
    const hecho = ultimoCero && ultimoCero.id === pat.id, txt = '↺ ' + tx('Empezar de cero', 'Start from scratch');
    barra.insertAdjacentHTML('afterend', `<div class="cero-fila" id="cero-fila"><button type="button" id="cero-ya" class="cero-ya">${txt}</button>${hecho ? `<button type="button" id="cero-des-ya">↶ ${tx('Deshacer', 'Undo')}</button><span class="muted" id="cero-msg-ya" role="status">${tx('Hecho: está como la primera vez.', 'Done: it is back to how it was the first time.')}</span>` : '<span class="sr-only" id="cero-msg-ya" role="status"></span>'}</div>`);
    const b = $('cero-ya'); let armado = 0, reloj = null;
    const desarmar = () => { armado = 0; b.classList.remove('peligro'); b.textContent = txt; };
    b.onclick = () => {
      if (Date.now() - armado > 4000) {
        armado = Date.now(); b.classList.add('peligro'); b.textContent = tx('¿Borrarlo todo? Toca otra vez', 'Clear everything? Tap again');
        anunciar(tx('¿Borrarlo todo? Toca otra vez para empezar de cero.', 'Clear everything? Tap again to start from scratch.')); clearTimeout(reloj); reloj = setTimeout(desarmar, 4000); return;
      }
      clearTimeout(reloj); ultimoCero = { id: pat.id, previo: borrarDibujo(pat), etapa };
      history.replaceState(null, '', '#e/' + pat.id + '/proyecto'); verEstrella(pat, 'proyecto');
      const d = $('cero-des-ya'); if (d) { d.focus(); anunciar($('cero-msg-ya').textContent); }
    };
    const d = $('cero-des-ya');
    if (d) d.onclick = () => {
      const u = ultimoCero; ultimoCero = null; if (!u || u.id !== pat.id) return;
      recuperarDibujo(pat, u.previo);
      const et = u.etapa || 'proyecto';
      history.replaceState(null, '', '#e/' + pat.id + '/' + et); verEstrella(pat, et);
      const m = $('cero-msg-ya'); if (m) { m.textContent = tx('Recuperado: está como antes.', 'Restored: it is as it was before.'); anunciar(m.textContent); }
      const c = $('cero-ya'); if (c) c.focus();
    };
  }
  // Las piezas de la obra: cuántas quedan enteras dentro del corte y cuántas las corta el borde
  function obraPiezas(pat, G) {
    const R = G.R, e = 1e-4, x0 = G.cx - G.hw, x1 = G.cx + G.hw, y0 = G.cy - G.hh, y1 = G.cy + G.hh, B = CARAS.bordes(pat), cen = GEO.P(G.cx, G.cy);
    const aCm = q => GEO.P(G.cx + (q.x - G.c0.x) * R, G.cy - (q.y - G.c0.y) * R);
    let enteras = 0, cortadas = 0;
    for (const d of CARAS.desplazamientos(pat, Math.hypot(G.hw, G.hh) / R + Math.hypot(G.c0.x, G.c0.y) + 2)) for (const b of B) {
      const v = b.v.map(q => aCm(GEO.add(q, d)));
      // 3.24 · Con tondo, octógono o arco: por lo que queda de la pieza dentro de la forma
      if (G.forma) { if (!v.some(p => p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1) && !dentroPoli(cen, v)) continue; const A = areaCm(v), q = OBRAF.cortarTodos(v, G.forma).reduce((s, w) => s + areaCm(w), 0); if (q > A - 1e-6) enteras++; else if (q > 1e-4) cortadas++; continue; }
      if (v.every(p => p.x >= x0 - e && p.x <= x1 + e && p.y >= y0 - e && p.y <= y1 + e)) { enteras++; continue; }
      if (v.some((a, i) => { const r = recortar(a, v[(i + 1) % v.length], x0 + e, x1 - e, y0 + e, y1 - e); return r && GEO.dist(r[0], r[1]) > 1e-3; }) || dentroPoli(cen, v)) cortadas++;
    }
    return { enteras, cortadas };
  }
  const piezasTxt = N => `${N.enteras === 1 ? '1 pieza entera' : N.enteras + ' piezas enteras'} y ${N.cortadas === 1 ? '1 cortada' : N.cortadas + ' cortadas'} por el borde`;
  // En Teselar, si se empieza por la obra: cuántas piezas lleva y un botón para verlas
  function obraEnTeselar(pat) {
    const G = obraGeo(pat), panel = $('etapa').querySelector('.panel'); if (!G.ok || !panel || suelto(pat)) return;
    const N = obraPiezas(pat, G), { sx, sy } = red(pat), nn = v => Math.max(1, Math.min(10, Math.ceil(v - 1e-6))), c = nn(2 * G.hw / (sx * G.R)), fl = nn(2 * G.hh / (sy * G.R));
    panel.insertAdjacentHTML('afterbegin', `<section class="tarj" id="ts-obra"><h2 style="margin-top:0">Para tu obra</h2>
            <p style="margin:0">Tu obra lleva ${piezasTxt(N)}.</p>
            <p class="muted" style="margin:6px 0 0">Tesela desde el centro de la hoja hacia fuera. Las piezas del borde se trazan enteras en el papel vegetal y se cortan al calcar.</p>
            <div class="ops mt"><button id="ts-obra-b">Ver un mosaico de ${c} × ${fl} piezas</button></div></section>`);
    $('ts-obra-b').onclick = () => { const st = PP(pat.id); st.tsC = c; st.tsF = fl; st.tsObra = false; guardar(); verEstrella(pat, 'teselar'); const x = $('ts-obra-b'); if (x) x.focus(); };
  }
  // 3.24 · En Pintar, si se empieza por la obra: la prueba de valores de la obra entera (se rehace al tocar el botón, con los colores de ese momento)
  function obraEnPintar(pat) {
    const G = obraGeo(pat), panel = $('etapa').querySelector('.panel') || $('etapa'); if (!G.ok || !panel) return;
    const html = `<section class="tarj" id="va-tarj"><h2 style="margin-top:0">${planObra(pat) ? tx('Prueba de valores de tu obra', 'Value check of your work') : tx('Prueba de valores', 'Value check')}</h2>
            <p class="muted" style="margin:0 0 8px">${tx('Antes de pintar la hoja buena, mira la obra entera en grises: si el dibujo se entiende así, se entenderá de lejos.', 'Before painting the good sheet, look at the whole work in greys: if the design reads like this, it will read from a distance.')}</p>
            <div class="ops"><button id="va-ver">${tx('Ver la prueba de valores', 'See the value check')}</button></div><div id="va-cuerpo" class="mt" role="status"></div></section>`;
    // 3.34 · Justo después de las paletas, donde se eligen los colores (antes iba al final de la página)
    const p0 = panel.querySelector(':scope > section.tarj'); if (p0) p0.insertAdjacentHTML('afterend', html); else panel.insertAdjacentHTML('afterbegin', html);
    $('va-ver').onclick = () => { $('va-cuerpo').innerHTML = valoresHTML(pat, obraGeo(pat)); };
  }
  const tamBi = (pat, R) => !enObra() ? tamTxt(pat, R, 'pieza de radio ') : !COL.sinRadio ? 'piece radius ' + nCm(R) + ' cm' : (() => { const L = ladosPieza(pat); return 'piece of ' + (L.length > 1 ? `${nCm(L[0] * R)} × ${nCm(L[L.length - 1] * R)} cm` : nCm(L[0] * R) + ' cm side'); })();
  // 3.37 · Las propuestas para un marco: varias formas (con y sin título debajo); en cada una, las repeticiones que dejan la pieza
  // a una medida cómoda (cerca de 4,5 cm) llenando lo más posible
  function propuestasMarco(pat, K) {
    const sl = suelto(pat), rotH = Math.max(2, Math.min(6, Math.round(Math.min(K.W, K.H) * 0.09 * 2) / 2));
    const base = { p: 'medida', o: 'v', w: K.W, h: K.H, aire: K.aire, marco: 'cinta', corte: 'simetrico', centro: 'pieza', medio: true, hojas: 1, hoja: 0, comp: 'panel', rot: 'no', rotH, mk: K.mk };
    const tit = tx('con el título debajo', 'with the title below');
    const L = sl ? [['rect', 'no', tx('La estrella sola', 'The star on its own')], ['rect', 'abajo', tx('La estrella ' + tit, 'The star ' + tit)]]
      : K.cuadrado ? [['cuadrado', 'no', tx('Cuadrado: llena el marco', 'Square: fills the frame')], ['rect', 'abajo', tx('Rectángulo ' + tit, 'Rectangle ' + tit)], ['tondo', 'no', tx('Círculo (tondo)', 'Circle (tondo)')], ['octogono', 'no', tx('Octógono', 'Octagon')], ['estrella8', 'no', tx('Estrella de ocho', 'Eight-pointed star')]]
      : [['rect', 'no', K.o === 'h' ? tx('Horizontal: llena el marco', 'Landscape: fills the frame') : tx('Vertical: llena el marco', 'Portrait: fills the frame')], ['rect', 'abajo', (K.o === 'h' ? tx('Horizontal ', 'Landscape ') : tx('Vertical ', 'Portrait ')) + tit], ['cuadrado', 'no', tx('Un cuadrado centrado', 'A centred square')], ['cuadrado', 'abajo', tx('Cuadrado ' + tit, 'Square ' + tit)], ['herradura', 'no', tx('Arco de herradura', 'Horseshoe arch')], ['tondo', 'no', tx('Círculo (tondo)', 'Circle (tondo)')]];
    const pieza = R => COL.sinRadio ? ladosPieza(pat)[0] * R : R, out = [];
    for (const [forma, rot, nombre] of L) {
      const ex = Object.assign({}, base, { forma, rot });
      if (sl || !periodos(pat).Tx) { const G = obraGeo(pat, Object.assign(ex, { n: sl ? 0 : 1 })); if (G.ok) out.push({ nombre, ex, G }); continue; }
      const C = [];
      for (let n = 1; n <= 40; n++) {
        const G = obraGeo(pat, Object.assign({}, ex, { n })); if (!G.ok) continue; const v = pieza(G.R); if (v < 1.5) break; if (v > 9 || G.falta) continue;
        C.push({ n, G, v, area: 4 * G.hw * G.hh });
      }
      if (!C.length) continue;
      const amax = Math.max(...C.map(c => c.area));
      C.forEach(c => { c.nota = 0.5 * Math.abs(c.v - 4.5) + (c.v < 3 || c.v > 7.5 ? 3 : 0) + 10 * (1 - c.area / amax); });
      const m = C.sort((a, b) => a.nota - b.nota)[0]; out.push({ nombre, ex: Object.assign(ex, { n: m.n }), G: m.G });
    }
    return out;
  }
  // Pone un valor en un campo; en un menú que no lo tiene, lo añade
  function ponerCampo(id, v) { const i = $(id); if (!i) return; if (i.tagName === 'SELECT' && ![...i.options].some(x => x.value === String(v))) i.add(new Option(String(v).replace('.', ','), String(v)), [...i.options].find(x => +x.value > +v) || null); i.value = String(v); }
  let verPropuestas = null, soltarMarco = null;
  function marcoIkea(pat, modo, o) {
    const sl = suelto(pat), sel = o.mkSel || (o.mkSel = o.mk ? Object.assign({}, o.mk) : {}), GR = ['mk-t', 'mk-t2', 'mk-t3'];
    const num = id => parseFloat(String($(id).value).replace(',', '.'));
    if (sel.t === 'otro') { $('mr-w').value = sel.w || ''; $('mr-h').value = sel.h || ''; }
    let K = null, P = [];
    // 7.2.1 · En Empezar solo se marca el marco que de verdad da la hoja. Quedaba marcado uno elegido antes de la 7.2 (sin tocar «Usar esta») o
    // seguido de otra hoja en «Ajustar»: 20 × 25 marcado y la hoja, un A3
    const soltarMk = () => { const q = mkDatos(sel), G = obraGeo(pat); if (modo !== 'proyecto' || !q || (Math.abs(q.W - G.W) < 0.06 && Math.abs(q.H - G.H) < 0.06)) return false; for (const k of Object.keys(sel)) delete sel[k]; guardar(); return true; };
    soltarMk(); soltarMarco = () => { if (soltarMk()) pintarMk(); };
    const pintarMk = previo => {   // previo: después viene «aplicar», que lo vuelve a pintar
      GR.forEach(g => $(g).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === sel.t))));
      const m = MARCOS_IKEA.find(x => x[0] === sel.t), conPas = !!(m && m[3]);
      if (sel.t && !sel.pas) sel.pas = conPas ? 'ikea' : 'sin';
      if (sel.pas === 'ikea' && !conPas) sel.pas = 'sin';
      $('mk-otro').hidden = sel.t !== 'otro';
      K = mkDatos(sel); $('mk-op').hidden = !K; $('mk-otras').hidden = !K;
      if ($('mr-ver')) $('mr-ver').closest('.ops').hidden = !K && sel.t !== 'otro';
      if (!K) { $('mk-props').innerHTML = ''; return; }
      $('mk-or').hidden = K.cuadrado || sel.t === 'otro';
      $('mk-o').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === K.o)));
      $('mk-pas').querySelectorAll('button').forEach(b => { b.hidden = b.dataset.v === 'ikea' && !conPas; b.setAttribute('aria-pressed', String(b.dataset.v === K.pas)); });
      $('mk-txt').textContent = K.pas === 'ikea' ? tx(`Hoja de acuarela de ${nCm(K.W)} × ${nCm(K.H)} cm: se ve por la ventana del paspartú de IKEA (${K.v[0]} × ${K.v[1]} cm) y entra ${MK_SOLAPE} cm por debajo para sujetarla. Es lo más fácil: el paspartú viene con el marco.`, `A ${nCm(K.W)} × ${nCm(K.H)} cm watercolour sheet: it shows through the IKEA mat’s window (${K.v[0]} × ${K.v[1]} cm) and goes ${MK_SOLAPE} cm under it to hold it. The easiest way: the mat comes with the frame.`)
        : K.pas === 'sin' ? tx(`Hoja de ${nCm(K.W)} × ${nCm(K.H)} cm, lo que mide el marco por dentro. El borde blanco del papel (${nCm(K.aire)} cm) hace de paspartú.`, `A ${nCm(K.W)} × ${nCm(K.H)} cm sheet, the size of the frame inside. The white edge of the paper (${nCm(K.aire)} cm) acts as the mat.`)
        : tx(`Hoja de ${nCm(K.W)} × ${nCm(K.H)} cm, con un paspartú de 6 cm que hay que cortar o encargar (de ${nCm(K.w)} × ${nCm(K.h)} cm por fuera).`, `A ${nCm(K.W)} × ${nCm(K.H)} cm sheet, with a 6 cm mat to cut or order (${nCm(K.w)} × ${nCm(K.h)} cm outside).`);
      P = propuestasMarco(pat, K);
      // 7.2 · Los dibujos de las otras obras se hacen al abrir «Ajustar» (con muchas piezas tardan)
      if (modo === 'proyecto') { const aj = $('aj-obra'); if (previo || !(aj && aj.open)) { $('mk-props').innerHTML = ''; return; } }
      const actual = o.mk && mkDatos(o.mk);
      $('mk-props').innerHTML = P.length ? P.map((q, i) => {
        const S = obraSVG(pat, q.G, true, { suf: 'mk' + i }), G = q.G, rep = !sl && G.sim ? tx(` · ${nCm(G.cols)} × ${nCm(G.filas)} repeticiones`, ` · ${nCm(G.cols)} × ${nCm(G.filas)} repeats`) : '';
        const usada = actual && actual.t === K.t && actual.pas === K.pas && actual.o === K.o && o.forma === q.ex.forma && o.rot === q.ex.rot && +o.n === +q.ex.n && Math.abs(+o.w - K.W) < 0.06 && Math.abs(+o.h - K.H) < 0.06;
        return `<li><img class="ob-mini" alt="${esc(q.nombre)}" src="${obraDato(S, false, true)}"><div><b>${esc(q.nombre)}</b><span>${esc(tamBi(pat, G.R) + rep)}</span><button data-i="${i}"${usada ? ' aria-pressed="true"' : ''}>${esc(usada ? tx('Es la que tienes', 'It’s the one you have') : tx('Usar esta', 'Use this one'))}</button></div></li>`;
      }).join('') : `<li>${esc(tx('Con este marco no sale ninguna obra: elige uno mayor o quita el paspartú.', 'No work fits this frame: choose a bigger one or drop the mat.'))}</li>`;
    };
    // 7.2 · En Empezar, el marco vale en cuanto se elige (antes, solo al tocar «Usar esta»): la hoja y el aire salen de él y se conservan la
    // forma, la cenefa y, si las has elegido tú, las repeticiones
    const aplicar = () => {
      if (modo !== 'proyecto' || !K) return; const q = P.find(x => x.ex.forma === o.forma && x.ex.rot === o.rot) || P[0]; if (!q) return;
      Object.assign(o, { p: 'medida', o: 'v', w: K.W, h: K.H, aire: K.aire, mk: K.mk, medio: true }); delete o.r;
      if (!sl) { const G = o.nMano && obraGeo(pat); if (!G || !G.ok || G.falta) o.n = q.ex.n; }
      guardar(); for (const [id, k] of [['ob-w', 'w'], ['ob-h', 'h'], ['ob-aire', 'aire'], ['ob-n', 'n']]) ponerCampo(id, o[k]);
      if (repintarEmpezar) repintarEmpezar(); pintarMk();
    };
    verPropuestas = modo === 'proyecto' ? () => pintarMk() : null;
    const elegir = (k, v) => { sel[k] = v; if (k === 't') { delete sel.pas; if (v !== 'otro') delete sel.o; } guardar(); pintarMk(true); aplicar(); };
    GR.forEach(g => { $(g).onclick = e => { const b = e.target.closest('button'); if (b) elegir('t', b.dataset.v); }; });
    $('mk-o').onclick = e => { const b = e.target.closest('button'); if (b) elegir('o', b.dataset.v); };
    $('mk-pas').onclick = e => { const b = e.target.closest('button'); if (b) elegir('pas', b.dataset.v); };
    ['mr-w', 'mr-h'].forEach(id => { $(id).oninput = () => { sel.w = num('mr-w'); sel.h = num('mr-h'); guardar(); pintarMk(true); aplicar(); }; });
    // Usar una propuesta (o un patrón de la lista): la obra toma la hoja, el aire, la forma y las repeticiones, y se vuelve a pintar la página
    const usar = (pid, ex) => {
      const q = PP(pid); q.obra = Object.assign({}, OBRA_DEF, q.obra || {}, ex, { mkSel: Object.assign({}, sel) }); delete q.obra.r; q.plan = 'obra'; guardar();
      if (pid !== pat.id) { location.hash = '#e/' + pid + '/proyecto'; return; }
      if (modo === 'proyecto') verEstrella(pat, 'proyecto'); else { obra(pat, modo); if (modo === 'obra') { pestanas(modo, pat); plegar(modo); } }   // 3.41: la obra se vuelve a pintar entera: sus pestañas también
      const v = $('ob-vista'); if (v && v.scrollIntoView) v.scrollIntoView({ block: 'nearest' });
      if ($('mk-msg')) $('mk-msg').textContent = tx('Hecho: la obra ya tiene esas medidas.', 'Done: the work now has those measurements.');
    };
    $('mk-props').onclick = e => { const b = e.target.closest('button[data-i]'); if (b && P[+b.dataset.i]) usar(pat.id, P[+b.dataset.i].ex); };
    if ($('mr-ver')) $('mr-ver').onclick = () => {
      const t = $('mr-txt'), ul = $('mr-lista'); ul.innerHTML = ''; t.hidden = false;
      if (sel.t === 'otro') { sel.w = num('mr-w'); sel.h = num('mr-h'); pintarMk(); }
      if (!K) { t.textContent = sel.t === 'otro' ? 'Escribe el ancho y el alto del marco por dentro, en centímetros (de 17 a 205).' : tx('Elige primero el marco.', 'Choose the frame first.'); return; }
      const L = ajustesMarco(K.W, K.H, K.aire);
      if (!L.length) { t.textContent = tx(`Con una hoja de ${nCm(K.W)} × ${nCm(K.H)} cm no sale ningún patrón con la pieza entre 3 y 7,5 cm.`, `With a ${nCm(K.W)} × ${nCm(K.H)} cm sheet no pattern comes out with a piece between 3 and 7.5 cm.`); return; }
      t.textContent = tx(`La hoja ha de medir ${nCm(K.W)} × ${nCm(K.H)} cm. De los que mejor llenan el hueco a los que menos:`, `The sheet should measure ${nCm(K.W)} × ${nCm(K.H)} cm. From the best fit to the worst:`);
      ul.innerHTML = L.map((c, i) => `<li><b>${esc(c.pat.nombre)}</b> <span>${esc(tx(`${COL.sinRadio ? 'lado corto de la pieza' : 'pieza de radio'} ${nCm(c.lado)} cm, ${c.n} repeticiones${c.sobra < 0.05 ? ', sin sobrante' : `, sobran ${nCm(c.sobra)} cm de aire`}`, `${COL.sinRadio ? 'short side of the piece' : 'piece radius'} ${nCm(c.lado)} cm, ${c.n} repetitions${c.sobra < 0.05 ? ', nothing left over' : `, ${nCm(c.sobra)} cm of extra margin`}`))}</span> <button data-i="${i}">${esc(tx('Usar este patrón', 'Use this pattern'))}</button></li>`).join('');
      ul.onclick = e => { const b = e.target.closest('button[data-i]'); if (!b) return; const c = L[+b.dataset.i];
        usar(c.pat.id, { p: 'medida', w: K.W, h: K.H, aire: K.aire, marco: 'cinta', corte: 'simetrico', centro: 'pieza', n: c.n, medio: true, forma: 'rect', rot: 'no', hojas: 1, hoja: 0, mk: K.mk }); };
    };
    pintarMk();
  }
  // 3.42 · Hoja de práctica: la pieza terminada en pequeño (cabe en 8 cm) y, al lado, el mismo hueco con el centro y el borde
  function hojaPractica(pat) {
    const R = 3.8 / (pat.vista || 1), ps = pat.pasos || [];
    const en = (cx, cy) => [p => cx + p.x * R, p => cy - p.y * R];
    return TERMINAR.practica({ titulo: `${pat.nombre} · ${COL.credito(pat)}`, medida: tamTxt(pat, R),
      modelo: (doc, cx, cy) => { const [X, Y] = en(cx, cy); ps.forEach(p => (p.tinta || []).forEach(e => DIBUJO.poner(doc, e, X, Y, R, 0.1, 0.3))); },
      guia: (doc, cx, cy) => { const [X, Y] = en(cx, cy); if (pat.borde) CARAS.segsDe(pat.borde).forEach(([a, b]) => doc.linea(X(a), Y(a), X(b), Y(b), 0.75, 0.15, [1.5, 1.5])); } });
  }
  function practicaCinta(pat, cinta, ancho) {
    const R = 3.8;
    const medida = medidaCinta(ancho, R);
    return TERMINAR.practica({
      titulo: `${pat.nombre} · Cinta entrelazada`,
      instrucciones: tx(`A la izquierda, el modelo. A la derecha, repasa las guías grises y deja un hueco donde pasa la cinta de abajo. Ancho en esta hoja: ${medida}.`,
        `On the left, the model. On the right, trace the grey guides and leave a gap where the band passes underneath. Width on this sheet: ${medida}.`),
      modelo: (doc, cx, cy) => cintaEnPapel(doc, cinta, ancho, { cx, cy, R }),
      guia: (doc, cx, cy) => cintaEnPapel(doc, cinta, ancho, { cx, cy, R }, false)
    });
  }
  // 3.42 · «Mi obra, paso a paso»: los doce pasos de una obra terminada, con lo que suele tardar cada uno en esta obra
  const CAMINO = [
    ['marco', 'Elige el marco y la obra', 'Choose the frame and the work', SENC ? 'En «Empezar»: el marco, la hoja y el corte.' : 'En «Empezar › Decidir»: el marco, la hoja y el corte.', SENC ? 'In «Start»: the frame, the sheet and the cut.' : 'In «Start › Decide»: the frame, the sheet and the cut.', ['proyecto', 'diseno']],
    ['compra', 'Compra lo que necesitas', 'Buy what you need', 'La lista está debajo; compártela.', 'The list is below; share it.', null],
    ['practica', 'Practica en papel barato', 'Practise on cheap paper', SENC ? '«Hoja de práctica», en «Pasar al papel», «Más» › «Plantilla»: tres intentos pequeños.' : '«Hoja de práctica» en «Calcar › Plantilla»: tres intentos pequeños.', SENC ? '«Practice sheet», in «Move to paper», «More» › «Template»: three small tries.' : '«Practice sheet» in «Trace › Template»: three small tries.', ['papel', 'plantilla']],
    ['trazar', 'Traza a lápiz en la hoja buena', 'Draw in pencil on the good sheet', SENC ? 'Con regla y compás («Trazar») o calcando la plantilla («Pasar al papel»).' : 'Con regla y compás («Trazar») o calcando la plantilla («Calcar»).', SENC ? 'With ruler and compass («Draw») or tracing the template («Move to paper»).' : 'With ruler and compass («Draw») or tracing the template («Trace»).', ['trazar']],
    ['control', 'Comprueba que el dibujo cierra', 'Check that the drawing closes', SENC ? '«Medidas de control», en «Empezar», «Más» › «Medidas», antes de entintar.' : '«Medidas de control», en «Empezar › Medidas», antes de entintar.', SENC ? '«Control measurements», in «Start», «More» › «Measurements», before inking.' : '«Control measurements», in «Start › Measurements», before inking.', ['proyecto', 'medidas']],
    ['tinta', 'Entinta y deja secar', 'Ink it and let it dry', 'Rotulador pigmentado o plumilla; una hora de secado.', 'Pigment pen or dip pen; one hour to dry.', null],
    ['limpiar', 'Quita el lápiz', 'Remove the pencil', 'Goma moldeable, a toques y sin frotar.', 'Kneaded eraser, dabbing, without rubbing.', null],
    ['pintar', 'Pinta por tandas, de claro a oscuro', 'Paint in rounds, light to dark', SENC ? 'Las tandas están en «Pintar», «Más» › «Acuarela».' : 'Las tandas están en «Pintar › Acuarela».', SENC ? 'The rounds are in «Paint», «More» › «Watercolour».' : 'The rounds are in «Paint › Watercolour».', ['colorear', 'plan']],
    ['aplanar', 'Aplana y deja secar un día', 'Flatten it and let it dry for a day', 'Bajo peso, entre papeles secantes.', 'Under weight, between blotting papers.', null],
    ['firmar', 'Firma y pon tu sello', 'Sign it and add your seal', 'A lápiz, abajo a la derecha dentro de la ventana del paspartú; el sello en seco, si lo usas, en la esquina.', 'In pencil, bottom right inside the mat window; the embossed seal, if you use one, in the corner.', null],
    ['cartela', 'Imprime la cartela', 'Print the label', SENC ? '«Cartela de la obra», en «Más» › «Exportar».' : '«Cartela de la obra», en «Exportar».', SENC ? '«Label for the work», in «More» › «Export».' : '«Label for the work», in «Export».', ['obra', 'exportar']],
    ['enmarcar', 'Enmarca, cuelga y hazle una foto', 'Frame it, hang it and take a photo', 'Bisagras de papel japonés, nunca celo; la foto, en «Tu dibujo en fotos».', 'Japanese paper hinges, never sticky tape; the photo, in «Your drawing in photos».', ['obra', 'exponer']]
  ];
  // 8.1 · En inglés, los nombres de las acuarelas de la lista de material («≈ Siena tostada, con poca agua») también se traducen
  const nomEn = n => { const m = /^(≈ )?(.*)$/.exec(String(n)); return (m[1] || '') + (typeof INGLES !== 'undefined' && INGLES ? INGLES.t(m[2]) : m[2]); };
  const durTxt = m => { m = m > 180 ? Math.round(m / 30) * 30 : Math.max(5, Math.round(m / 5) * 5); const h = Math.floor(m / 60), r = m % 60; return '≈ ' + (h ? `${h} h` + (r ? ` ${r} min` : '') : `${r} min`); };
  function irA(pat, et, pest) {
    const CL = { colorear: 'pestPintar', papel: 'pestPapel', obra: 'pestObra' };
    if (pest && CL[et]) { EST[CL[et]] = pest; guardar(); }
    if (et === 'obra' && pest) { const b = $('pp-t-' + pest); if (b) { b.click(); b.focus(); return; } }
    location.replace('#e/' + pat.id + '/' + et);
  }
  function caminoObra(pat, G) {
    if (!$('cm-lista')) { if ($('mt-cuerpo')) materialesObra(pat, G); return; }   // 6.0
    const st = PP(pat.id), hecho = st.camino = st.camino || {}, sl = suelto(pat);
    // Cuánto trabajo es: piezas de la obra (las cortadas, media) × huecos de cada pieza
    let piezas = 1; if (!sl) { try { const N = obraPiezas(pat, G); piezas = Math.max(1, N.enteras + N.cortadas / 2); } catch (e) { } }
    let huecos = 8; try { huecos = Math.max(1, CARAS.calcular(pat).caras.length); } catch (e) { }
    const F = piezas * huecos * (G.hojas || 1);
    const MIN = { marco: 10, compra: 0, practica: 45, trazar: 20 + piezas * 4 * (G.hojas || 1), control: 10, tinta: 15 + F * 0.35, limpiar: 10, pintar: 20 + F * 0.6, aplanar: 0, firmar: 5, cartela: 10, enmarcar: 20 };
    const n = CAMINO.filter(c => hecho[c[0]]).length;
    $('cm-prog').textContent = n === CAMINO.length ? tx('¡Obra terminada! Los doce pasos hechos.', 'Work finished! All twelve steps done.') : tx(`${n} de ${CAMINO.length} pasos hechos · el trabajo de mesa de esta obra: ${durTxt(Object.values(MIN).reduce((a, b) => a + b, 0))}, en varias sesiones`, `${n} of ${CAMINO.length} steps done · the hands-on work for this work: ${durTxt(Object.values(MIN).reduce((a, b) => a + b, 0))}, over several sessions`);
    $('cm-barra').max = CAMINO.length; $('cm-barra').value = n;
    const sig = CAMINO.findIndex(c => !hecho[c[0]]);
    const fases = { marco: tx('Preparación', 'Preparation'), trazar: tx('Dibujo y color', 'Drawing and colour'), aplanar: tx('Acabado y montaje', 'Finishing and framing') };
    $('cm-lista').innerHTML = CAMINO.map(([k, es, en, des, desEn, ir], i) => { const si = !!hecho[k], m = MIN[k], extra = k === 'aplanar' ? tx('1 día', '1 day') : k === 'tinta' ? durTxt(m) + tx(' + 1 h de secado', ' + 1 h to dry') : m ? durTxt(m) : '';
      const texto = tx(des, desEn);
      return `<li class="cm-paso${si ? ' hecho' : ''}${i === sig ? ' ahora' : ''}">${fases[k] ? `<span class="cm-fase">${fases[k]}</span>` : ''}<label class="fila"><input type="checkbox" data-cm="${k}"${si ? ' checked' : ''}> <span><b>${esc(tx(es, en))}</b>${i === sig ? ` <span class="cm-ahora">${tx('· ahora', '· now')}</span>` : ''}${si ? `<span class="sr-only"> (${tx('hecho', 'done')})</span>` : ''}<span class="muted cm-desc">${esc(texto)}</span>${extra ? `<span class="cm-tiempo">${esc(extra)}</span>` : ''}</span></label>${ir ? `<button type="button" class="cm-ir" data-ir="${i}" aria-label="${esc(tx('Ir a: ', 'Go to: ') + tx(es, en))}">${tx('Ir', 'Go')} ›</button>` : ''}</li>`; }).join('');
    // 5.5 · Abierto solo el paso que toca; los demás, en una línea (los hechos con ✓). «Ver todos los pasos con detalle» los abre todos
    { const b = $('cm-todo'), todo = !!EST.cmTodo; $('cm-lista').classList.toggle('todo', todo); b.setAttribute('aria-pressed', todo); b.textContent = todo ? tx('Ver solo el paso que toca', 'Show only the current step') : tx('Ver todos los pasos con detalle', 'Show every step in full');
      b.onclick = () => { EST.cmTodo = !EST.cmTodo; guardar(); caminoObra(pat, G); $('cm-todo').focus(); }; }
    $('cm-lista').onchange = e => { const c = e.target.closest('[data-cm]'); if (!c) return; if (c.checked) hecho[c.dataset.cm] = new Date().toISOString().slice(0, 10); else delete hecho[c.dataset.cm]; guardar(); caminoObra(pat, G); const v = $('cm-lista').querySelector(`[data-cm="${c.dataset.cm}"]`); if (v) v.focus(); };
    $('cm-lista').onclick = e => {
      const b = e.target.closest('[data-ir]');
      if (!b) return;
      const [k, , , , , ir] = CAMINO[+b.dataset.ir];
      if (ir[0] === 'proyecto') abrirPlanObra(pat, ir[1]);
      else irA(pat, ir[0], ir[1]);
    };
    materialesObra(pat, G);
  }
  // 3.42 · Lo que hay que comprar para esta obra, en grupos; también como texto para compartir
  function materialesObra(pat, G) {
    const st = PP(pat.id), { P } = obraFilas(pat, G), K = P && P.K, lado = Math.max(G.W, G.H);
    const hoja = G.o && G.o.p !== 'medida' ? (OBRA_TAM.find(q => q[0] === G.o.p) || [])[3] : '';
    const compra = OBRA_TAM.filter(q => q[1] && ((q[1] >= G.W - 0.01 && q[2] >= G.H - 0.01) || (q[2] >= G.W - 0.01 && q[1] >= G.H - 0.01))).sort((a, b) => a[1] * a[2] - b[1] * b[2])[0];
    const ley = leyenda(st.colores || {}), mez = (() => { try { return mezclaDe(pat, st); } catch (e) { return null; } })(), pint = DIBUJO.pinturasDe(st, EST);
    const radioGrande = G.R * (pat.vista || 1) > 12;
    const grupos = [
      [tx('Papel y marco', 'Paper and frame'), [
        tx(`Papel de acuarela de 300 g/m², 100 % algodón y grano fino: una hoja de ${nCm(G.W)} × ${nCm(G.H)} cm${hoja ? ` (${hoja})` : compra ? ` (córtala de una «${compra[3]}»)` : ' (de un pliego mayor)'}${G.hojas > 1 ? `, ${G.hojas} hojas` : ''}, y algo más para probar colores.`, `Watercolour paper, 300 gsm, 100 % cotton, hot-pressed: a ${nCm(G.W)} × ${nCm(G.H)} cm sheet${hoja ? ` (${hoja})` : compra ? ` (cut from a «${compra[3]}»)` : ' (from a larger sheet)'}${G.hojas > 1 ? `, ${G.hojas} sheets` : ''}, plus some to test colours.`),
        K ? tx(`El marco: ${mkNombre(K)}${G.hojas > 1 ? ` (${G.hojas})` : ''}.`, `The frame: ${mkNombre(K)}${G.hojas > 1 ? ` (${G.hojas})` : ''}.`) : P && P.tienda ? tx(`Un marco de ${P.tienda[0]} × ${P.tienda[1]} cm y un paspartú con ventana de ${nCm(P.vw)} × ${nCm(P.vh)} cm.`, `A ${P.tienda[0]} × ${P.tienda[1]} cm frame and a mat with a ${nCm(P.vw)} × ${nCm(P.vh)} cm window.`) : tx('Un marco a medida (las medidas, en «Exponer › Presentarla»).', 'A made-to-measure frame (sizes in «Display › Present it»).'),
        tx('Papel para la hoja de práctica (vale el de impresora).', 'Paper for the practice sheet (printer paper will do).')]],
      [tx('Para trazar', 'To draw'), [
        tx('Lápices 2H (construcción) y HB, y sacapuntas.', '2H (construction) and HB pencils, and a sharpener.'),
        radioGrande ? tx('Compás con alargadera o compás de barra: hay circunferencias de más de 12 cm de radio.', 'Compass with an extension bar or a beam compass: some circles are over 12 cm in radius.') : tx('Compás con bigotera (que no se abra solo).', 'A screw-adjust compass (so it does not slip open).'),
        lado > 30 ? tx(`Regla de 60 cm y escuadra y cartabón (la hoja mide ${nCm(lado)} cm de lado).`, `A 60 cm ruler and set squares (the sheet is ${nCm(lado)} cm on its long side).`) : tx('Regla de 30 cm y escuadra y cartabón.', 'A 30 cm ruler and set squares.'),
        tx('Cinta de carrocero (para sujetar la hoja y la plantilla) y goma moldeable.', 'Masking tape (to hold the sheet and the template) and a kneaded eraser.')]],
      [tx('Para entintar', 'To ink'), [
        G.R < 2.5 ? tx('Rotulador de tinta pigmentada resistente al agua de 0,1 y 0,3 mm (piezas pequeñas).', 'Waterproof pigment pens, 0.1 and 0.3 mm (small pieces).') : tx('Rotulador de tinta pigmentada resistente al agua de 0,3 y 0,5 mm, o plumilla y tinta china.', 'Waterproof pigment pens, 0.3 and 0.5 mm, or a dip pen and Indian ink.')]],
      [tx('Para pintar', 'To paint'), [
        pint ? tx(`Pinturas: ${pint}.`, `Paints: ${pint}.`) : ley.length ? tx(`Acuarelas de estos colores: ${ley.map(e => e.nombre).join(', ')}.`, `Watercolours in these colours: ${ley.map(e => nomEn(e.nombre)).join(', ')}.`) : tx('Acuarelas: elige antes los colores en «Pintar» y aquí saldrán.', 'Watercolours: choose the colours in «Paint» first and they will show here.'),
        mez && mez.length ? tx(`Mezcla que preparar: ${mez.map(e => `${e.nombre} ${ml(e.cm2 * 0.02 * 1.3)}`).join('; ')}.`, `Mix to prepare: ${mez.map(e => `${nomEn(e.nombre)} ${ml(e.cm2 * 0.02 * 1.3).replace(',', '.')}`).join('; ')}.`) : '',
        tx('Pinceles redondos n.º 2 y n.º 6, dos vasos de agua, paleta y papel de cocina.', 'Round brushes no. 2 and no. 6, two water jars, a palette and kitchen paper.')].filter(Boolean)],
      [tx('Para acabar', 'To finish'), [
        tx('Papel japonés o cinta de conservación para las bisagras (nunca celo).', 'Japanese paper or conservation tape for the hinges (never sticky tape).'),
        tx('Papel secante o de cocina y algo plano y pesado para aplanar.', 'Blotting or kitchen paper and something flat and heavy to flatten it.'),
        tx('Cartulina o papel de 200 g para la cartela.', '200 gsm card or paper for the label.')]]
    ];
    $('mt-cuerpo').innerHTML = grupos.map(([h, L]) => `<h3 class="mt-h">${esc(h)}</h3><ul class="ob-lista">${L.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('');
    const texto = `${tx('Para la obra', 'For the work')} «${pat.nombre}» (${nCm(G.W)} × ${nCm(G.H)} cm)\n\n` + grupos.map(([h, L]) => `${h}:\n` + L.map(x => '• ' + x).join('\n')).join('\n\n');
    $('mt-comp').onclick = async () => { $('mt-msg').textContent = await DIBUJO.compartirTexto(tx('Lo que necesitas', 'What you need'), texto); };
  }
  function resumenObra(G) {
    const res = $('ob-res');
    if (!res) return;
    const hoja = `${nCm(G.W)} × ${nCm(G.H)} cm`, mosaico = `${nCm(2 * G.hw)} × ${nCm(2 * G.hh)} cm`;
    res.textContent = G.ok ? tx(`Hoja de ${hoja} · mosaico de ${mosaico} · ${OBRA_MARCO[G.marco][0].toLowerCase()}`, `Sheet: ${hoja} · mosaic: ${mosaico} · ${enT(OBRA_MARCO[G.marco][0]).toLowerCase()}`) : '';
  }
  // 6.6 · Terminar con una pieza: la hoja es tu papel de «Empezar» (antes, la de la obra de partida: A3), sin cortar ni marco
  const geoEmpezar = pat => { const M = medidasPieza(pat); return { p: 'medida', o: 'v', w: M.w, h: M.h, aire: M.m, n: 0, corte: 'llenar', marco: 'nada', forma: 'rect', comp: 'panel', hojas: 1, hoja: 0, rot: 'no', medio: false, emp: 1 }; };
  function obra(pat, modo) {
    repintarEmpezar = modo === 'proyecto' ? () => pintar() : null;   // 7.1.2: la vista de la obra también cambia al elegir alicatado o lazo (antes, los botones no hacían nada)
    const st = PP(pat.id), o = obraSt(pat), sl = suelto(pat), pro = modo === 'proyecto', po = planObra(pat), cfg = pro || !po;
    const obraGeo = (p, extra) => !po && !pro ? OBRA_GEO(p, Object.assign(geoEmpezar(p), extra || {})) : OBRA_GEO(p, extra);
    obraSl = sl;
    const btn = (id, L, lab) => `<div class="ops" role="group" aria-label="${lab}" id="${id}">${L.map(([v, t]) => `<button data-v="${v}">${t}</button>`).join('')}</div>`;
    // 3.37 · «Tu marco»: se elige el marco de IKEA (o se escribe otro) y el paspartú, y la app calcula la hoja y propone varias obras
    const mkB = L => L.map(m => [m[0], m[0].replace('x', ' × ')]);
    const MK = `          <section class="tarj" id="mr-tarj"><h2 style="margin-top:0">🖼 ${tx('Tu marco', 'Your frame')}</h2>
            <p class="muted" style="margin:0 0 8px">${tx('La medida del nombre del marco de IKEA, en cm: lo que cabe por dentro sin paspartú. La app calcula la hoja.', 'The size in the IKEA frame’s name, in cm: what fits inside without the mat. The app works out the sheet.')}</p>
            <p style="margin:0 0 4px">${tx('Rectangulares', 'Rectangular')}</p>${btn('mk-t', mkB(MARCOS_IKEA.slice(0, 7)), tx('Marcos rectangulares', 'Rectangular frames'))}
            <p style="margin:12px 0 4px">${tx('Cuadrados', 'Square')}</p>${btn('mk-t2', mkB(MARCOS_IKEA.slice(7, 11)), tx('Marcos cuadrados', 'Square frames'))}
            <p style="margin:12px 0 4px">${tx('De varias fotos (sin su paspartú) u otro', 'Multi-photo (without their mat) or another')}</p>${btn('mk-t3', [...mkB(MARCOS_IKEA.slice(11)), ['otro', tx('Otro marco', 'Another frame')]], tx('Otros marcos', 'Other frames'))}
            <div class="ob-dos mt" id="mk-otro" hidden><label class="campo"><span>${tx('Marco por dentro: ancho (cm)', 'Frame inside: width (cm)')}</span><input type="number" id="mr-w" inputmode="decimal" min="17" max="205" step="0.5"></label><label class="campo"><span>${tx('Marco por dentro: alto (cm)', 'Frame inside: height (cm)')}</span><input type="number" id="mr-h" inputmode="decimal" min="17" max="205" step="0.5"></label></div>
            <div id="mk-op" hidden>
              <div id="mk-or"><p style="margin:12px 0 4px">${tx('Cómo lo cuelgas', 'How you hang it')}</p>${btn('mk-o', [['v', tx('Vertical', 'Portrait')], ['h', tx('Horizontal', 'Landscape')]], tx('Cómo lo cuelgas', 'How you hang it'))}</div>
              <p style="margin:12px 0 4px">${tx('Paspartú', 'Mat')}</p>${btn('mk-pas', [['ikea', tx('El que trae el marco', 'The one it comes with')], ['sin', tx('Sin paspartú', 'No mat')], ['propio', tx('Uno a medida de 6 cm', 'A custom 6 cm one')]], tx('Paspartú', 'Mat'))}
              <p id="mk-txt" style="margin:8px 0 0"></p>
            </div>
            <div id="mk-otras" hidden><h3 style="margin:14px 0 6px;font-size:1rem">${pro ? tx('Otras obras para este marco', 'Other works for this frame') : tx('Elige tu obra', 'Choose your work')}</h3>
              <ul class="mk-props" id="mk-props"></ul>
              <p class="muted" id="mk-msg" role="status" style="margin:6px 0 0"></p>
            </div>
            ${sl ? '' : `<div class="ops mt"><button id="mr-ver">${tx('Ver qué patrones de la colección llenan mejor este marco', 'See which patterns in the collection fill this frame best')}</button></div>
            <p id="mr-txt" role="status" style="margin:8px 0 0" hidden></p><ol class="ob-lista" id="mr-lista"></ol>`}
          </section>
`;
    const CFG = `          <section class="tarj"><h2 style="margin-top:0">${pro ? tx('Hoja de la obra', 'Artwork sheet') : tx('Hoja de la propuesta', 'Proposed sheet')}</h2>
            <p class="muted" style="margin:0 0 8px">Para colgarla, el patrón no se corta donde acaba el papel: se decide dónde se corta, se cierra con un marco y se deja aire alrededor. Los tamaños «Hoja» y «Pliego» son de blocs y pliegos de acuarela; los de «Marco», de marcos de tienda.</p>
            ${btn('ob-p', OBRA_TAM.map(t => [t[0], t[3]]), 'Tamaño de la hoja')}
            <div class="mt" id="ob-or">${btn('ob-o', [['v', 'Vertical'], ['h', 'Horizontal']], 'Orientación')}</div>
            <div class="ob-dos mt" id="ob-med" hidden><label class="campo"><span>Ancho (cm)</span><input type="number" id="ob-w" inputmode="decimal" min="10" max="200" step="0.5"></label><label class="campo"><span>Alto (cm)</span><input type="number" id="ob-h" inputmode="decimal" min="10" max="200" step="0.5"></label></div>
            <label class="campo mt"><span>Aire hasta el borde de la hoja</span><select id="ob-aire">${[...Array(41).keys()].map(k => k / 2).map(v => `<option value="${v}">${String(v).replace('.', ',')} cm</option>`).join('')}</select></label>
            <p class="muted" style="margin:6px 0 0">Deja al menos 2,5 cm: la cinta de carrocero tapa unos 2 cm y el paspartú tiene que montar sobre el papel.</p>
          </section>
          ${sl ? '' : `<section class="tarj" id="fo-tarj"><h2 style="margin-top:0">${tx('Formato y composición', 'Format and composition')}</h2>
            <p class="muted" style="margin:0 0 8px">${tx('El mosaico puede cortarse en rectángulo, en cuadrado, en círculo (tondo), en octógono, en rombo, en triángulo, en hexágono, en dodecágono, en estrella de ocho o en arco (de medio punto, apuntado o de herradura). Con esas formas, el marco sigue la forma.', 'The mosaic can be cut as a rectangle, a square, a circle (tondo), an octagon, a rhombus, a triangle, a hexagon, a dodecagon, an eight-pointed star or an arch (round, pointed or horseshoe). With those shapes, the frame follows the shape.')}</p>
            ${btn('ob-forma', Object.entries(OBRA_FORMA).map(([v, n]) => [v, tx(n, { rect: 'Rectangle', cuadrado: 'Square', tondo: 'Tondo', octogono: 'Octagon', arco: 'Round arch', rombo: 'Rhombus', triangulo: 'Triangle', hexagono: 'Hexagon', dodecagono: 'Dodecagon', estrella8: 'Eight-pointed star', apuntado: 'Pointed arch', herradura: 'Horseshoe arch' }[v])]), tx('Forma del corte', 'Shape of the cut'))}
            <div id="fo-recta"><p style="margin:12px 0 4px">${tx('Composición', 'Composition')}</p>${btn('ob-comp', [['panel', tx('Panel', 'Panel')], ['zocalo', tx('Zócalo con almenillas', 'Dado with stepped merlons')]], tx('Composición', 'Composition'))}
            <p style="margin:12px 0 4px">${tx('Hojas', 'Sheets')}</p>${btn('ob-hojas', [['1', tx('Una', 'One')], ['2', tx('Díptico', 'Diptych')], ['3', tx('Tríptico', 'Triptych')]], tx('Hojas', 'Sheets'))}
            <div id="fo-hoja" hidden><p style="margin:12px 0 4px">${tx('La hoja que estás haciendo', 'The sheet you are making')}</p>${btn('ob-hoja', [['0', '1'], ['1', '2'], ['2', '3']], tx('La hoja que estás haciendo', 'The sheet you are making'))}</div></div>
            <p id="fo-txt" style="margin:8px 0 0"></p>
          </section>
          <section class="tarj"><h2 style="margin-top:0">Dónde se corta el patrón</h2>
            <p class="muted" style="margin:0 0 8px">En los zócalos, el alicatado no se corta al azar: se corta por un eje de simetría, de modo que los bordes opuestos quedan iguales, y se cierra con una cinta o una cenefa.</p>
            <p style="margin:0 0 4px" id="ob-c-l">El corte</p>${btn('ob-corte', [['simetrico', 'Por los centros (bordes iguales)'], ['llenar', 'Llenar el hueco']], 'El corte')}
            <p style="margin:12px 0 4px">En el centro de la hoja</p>${btn('ob-centro', [['pieza', 'Una pieza'], ['entre', 'Entre dos piezas']], 'En el centro de la hoja')}
            <label class="campo mt"><span>Repeticiones a lo ancho</span><select id="ob-n">${[...Array(po ? 40 : 41).keys()].map(k => po ? k + 1 : k).map(k => `<option value="${k}">${k === 0 ? '0 · la pieza de «Empezar»' : k}</option>`).join('')}</select></label>
            <label class="fila mt"><input type="checkbox" id="ob-medio"> Ajustar la pieza a una medida cómoda (medios centímetros)</label>
            <label class="campo mt" id="ob-r-f" hidden><span>${COL.sinRadio ? 'Lado corto de la pieza (cm)' : 'Radio de la pieza (cm)'}</span><input type="number" id="ob-r" inputmode="decimal" min="0.5" max="60" step="0.1"></label>
            <p id="ob-txt" style="margin:8px 0 0"></p>
          </section>`}
          <section class="tarj"><h2 style="margin-top:0">El marco</h2>
            ${btn('ob-marco', Object.entries(OBRA_MARCO).map(([v, [t]]) => [v, t]), 'El marco')}
            <p class="muted" id="ob-marco-txt" style="margin:8px 0 0"></p>
          </section>
          <section class="tarj" id="ro-tarj"><h2 style="margin-top:0">${tx('Banda para rotular', 'Lettering band')}</h2>
            <p class="muted" style="margin:0 0 8px">${tx('Un espacio reservado, del ancho del marco, para un título o un lema escrito a plumilla. La plantilla lleva los renglones; en la obra se trazan a lápiz muy suave y se borran al acabar.', 'A reserved space, as wide as the frame, for a title or a motto written with a dip pen. The template carries the guidelines; on the work they are drawn very lightly in pencil and rubbed out at the end.')}</p>
            ${btn('ob-rot', [['no', tx('Sin banda', 'No band')], ['abajo', tx('Debajo', 'Below')], ['arriba', tx('Encima', 'Above')]], tx('Banda para rotular', 'Lettering band'))}
            <div id="ro-op" hidden>
              <label class="campo mt"><span>${tx('Alto de la banda (cm)', 'Height of the band (cm)')}</span><input type="number" id="ob-roth" inputmode="decimal" min="1.5" max="12" step="0.5"></label>
              <p style="margin:12px 0 4px">${tx('Renglones', 'Guidelines')}</p>${btn('ob-pauta', [['inglesa', tx('Inglesa (55°)', 'Copperplate (55°)')], ['recta', tx('Recta', 'Upright')]], tx('Renglones', 'Guidelines'))}
              <label class="campo mt"><span>${tx('Texto (para verlo en la vista)', 'Text (to see it in the view)')}</span><input type="text" id="ob-rottxt" autocomplete="off" maxlength="80"></label>
              <p class="muted" id="ro-txt" style="margin:8px 0 0"></p>
            </div>
            <p class="muted" id="ro-no" style="margin:8px 0 0" hidden>${tx('La banda para rotular va con el rectángulo y el cuadrado.', 'The lettering band goes with the rectangle and the square.')}</p>
          </section>`;
    // 3.24 · Para decidir antes de empezar y no equivocarse al dibujar: la obra colgada, las medidas de control y la prueba de valores
    const VER = `          <section class="tarj" id="pa-tarj"><h2 style="margin-top:0">${tx('Verla colgada', 'See it hung')}</h2>
            <div id="pa-vista"></div>
            <ul class="ob-lista mt" id="pa-txt"></ul>
            <p style="margin:12px 0 4px">${tx('Comparar con otra hoja', 'Compare with another sheet')}</p>${btn('ob-cmp', [['', tx('No comparar', 'Do not compare')], ...OBRA_TAM.filter(t => t[0] !== 'medida').map(t => [t[0], t[3]])], tx('Comparar con otra hoja', 'Compare with another sheet'))}
          </section>
          <section class="tarj" id="co-tarj"><h2 style="margin-top:0">${tx('Medidas de control', 'Control measurements')}</h2>
            <p class="muted" style="margin:0 0 8px">${tx('En una hoja grande, el error de cada pieza se suma a la siguiente. Con estas medidas se comprueba, antes de entintar, que el dibujo cierra.', 'On a large sheet, the error of each piece adds to the next. These measurements let you check, before inking, that the drawing closes.')}</p>
            <div id="co-cuerpo"></div>
          </section>`;
    const VAL = `          <section class="tarj" id="va-tarj"><h2 style="margin-top:0">${tx('Prueba de valores', 'Value check')}</h2>
            <p class="muted" style="margin:0 0 8px">${tx('Si el dibujo se entiende en grises, se entenderá de lejos y con cualquier luz: el claro y el oscuro mandan más que el color.', 'If the design reads in greys, it will read from a distance and in any light: light and dark matter more than hue.')}</p>
            <div id="va-cuerpo"></div>
          </section>`;
    const RES = `          <section class="tarj"><h2 style="margin-top:0">Tu obra</h2><p id="ob-res" style="margin:0"></p>
            <div class="ops mt"><button id="ob-editar">${tx('Diseño: marco, hoja y corte ›', 'Design: frame, sheet and cut ›')}</button><button id="ob-medidas">${tx('Medidas ›', 'Measurements ›')}</button></div>
            <p class="muted" style="margin:6px 0 0">${tx('Se cambian en «Empezar».', 'You change them in «Start».')}</p></section>`;
    const PUENTE = `          <section class="tarj" id="ob-propuesta" aria-label="${tx('Propuesta de cuadro', 'Artwork proposal')}">
            <p style="margin:0 0 8px"><strong>${tx('Propuesta de cuadro', 'Artwork proposal')}</strong><br>${tx('Esta vista tiene su propia hoja. Tu papel de práctica conserva sus medidas.', 'This preview has its own sheet. Your practice paper keeps its measurements.')}</p>
            <div class="ops"><button class="prim" id="ob-plan">${tx('Planificar el cuadro en «Empezar»', 'Plan the artwork in «Start»')}</button></div></section>`;
    const PASOS = `          <section class="tarj"><h2 style="margin-top:0">Cómo se hace esta obra</h2><ul class="ob-lista" id="ob-pasos"></ul>
            <div class="ops mt"><button class="prim" id="ob-sig">Siguiente: trazar ›</button></div></section>
          <section class="tarj" id="fin-tarj"><h2 style="margin-top:0">${tx('Imprimirla directamente', 'Print it directly')}</h2>
            <p class="muted" style="margin:0 0 8px">${tx('Si no la vas a dibujar a mano: las líneas de la obra a tamaño real, listas para pintar a la acuarela, sin título, sin regla y sin pie. Imprímela al 100 % en una hoja de su medida. Si quieres que la línea casi desaparezca bajo la acuarela, elige «Gris suave».', 'If you are not drawing it by hand: the lines of the work at full size, ready to paint in watercolour, with no title, ruler or footer. Print it at 100 % on a sheet of its size. If you want the line to almost vanish under the watercolour, choose «Soft grey».')}</p>
            <div class="ops"><button id="ob-fin">🖼 ${tx('Obra terminada (PDF)', 'Finished work (PDF)')}</button></div>
            <p class="mt" style="margin-bottom:4px" id="ob-tono-l">${tx('Tono de la línea en «Obra terminada»', 'Line tone in “Finished work”')}</p><div class="ops" role="group" aria-labelledby="ob-tono-l" id="ob-tono"><button data-v="">${tx('Gris', 'Grey')}</button><button data-v="negra">${tx('Negra', 'Black')}</button><button data-v="suave">${tx('Gris suave', 'Soft grey')}</button></div>
            <p class="muted" id="ob-msg" role="status" style="margin:6px 0 0"></p></section>`;
    const FIN = `          <section class="tarj"><h2 style="margin-top:0">Plantilla e imagen de la obra</h2>
            <p class="muted" style="margin:0 0 8px">La plantilla es un PDF a tamaño real con el patrón ya cortado y el marco: imprímelo al 100 % y cálcalo a la hoja buena, como en «${SENC ? 'Pasar al papel' : 'Calcar'}». La imagen lleva tus colores de «Pintar».</p>
            <p class="muted" style="margin:0 0 8px">${tx('«Obra terminada» son solo las líneas de la obra, a tamaño real, para pintarla a la acuarela: sin título, sin regla y sin pie. Imprímela al 100 % en una hoja de su medida Elige debajo el tono de la línea; «Gris suave» casi desaparece bajo la acuarela.', '«Finished work» is just the lines of the work, at full size, to paint in watercolour: no title, no ruler and no footer. Print it at 100 % on a sheet of its size Choose the line tone below; «Soft grey» almost vanishes under the watercolour.')}</p>
            <div class="ops"><button id="ob-pdf">📄 Plantilla de la obra (PDF)</button><button id="ob-a4" hidden>📄 En hojas A4</button><button id="ob-fin">🖼 ${tx('Obra terminada (PDF)', 'Finished work (PDF)')}</button><button id="ob-img">🖼 Guardar la imagen</button><button id="ob-luz">💡 ${tx('Calcar en la pantalla', 'Trace on the screen')}</button></div>
            <p class="mt" style="margin-bottom:4px" id="ob-tono-l">${tx('Tono de la línea en «Obra terminada»', 'Line tone in “Finished work”')}</p><div class="ops" role="group" aria-labelledby="ob-tono-l" id="ob-tono"><button data-v="">${tx('Gris', 'Grey')}</button><button data-v="negra">${tx('Negra', 'Black')}</button><button data-v="suave">${tx('Gris suave', 'Soft grey')}</button></div>
            ${DIBUJO.imgOpcionesHTML('ob-imgop')}
            <p class="muted" id="ob-msg" role="status" style="margin:6px 0 0"></p>
          </section>
          <section class="tarj"><h2 style="margin-top:0">Presentarla</h2><ul class="medidas" id="ob-pres"></ul>
            <p class="muted" id="ob-pres-txt" style="margin:8px 0 0"></p></section>
          <section class="tarj"><h2 style="margin-top:0">🏷 Cartela de la obra</h2>
            <p class="muted" style="margin:0 0 8px">La etiqueta que va en la pared junto al cuadro. Se imprime en un A4 al 100 % y se recorta por las marcas.</p>
            <label class="campo"><span>Título</span><input type="text" id="ct-titulo" autocomplete="off"></label>
            <label class="campo mt"><span>Autor o autora</span><input type="text" id="ct-autor" autocomplete="name"></label>
            <div class="ob-dos mt"><label class="campo"><span>Año</span><input type="text" id="ct-anio" inputmode="numeric"></label><label class="campo"><span>Medidas (alto × ancho)</span><input type="text" id="ct-med"></label></div>
            <label class="campo mt"><span>Técnica</span><input type="text" id="ct-tec"></label>
            <label class="campo mt"><span>Pinturas</span><textarea id="ct-pint" rows="2" aria-describedby="ct-pint-n"></textarea></label>
            <p class="muted" id="ct-pint-n" style="margin:4px 0 0">Las pinturas con las que has pintado el dibujo (las pone la app si elegiste una carta de acuarela en «Pintar»). Salen en la cartela y en la ficha; si lo dejas vacío, no salen.</p>
            <label class="campo mt"><span>Sobre el patrón (para la ficha)</span><textarea id="ct-texto" rows="4"></textarea></label>
            <div class="ops mt"><button id="ct-pdf">🏷 Cartela (10 × 6,5 cm)</button><button id="ct-ficha">📄 Ficha A5 con la construcción</button><button id="ct-rehacer">Volver a los textos de la app</button></div>
            <p class="muted" id="ct-msg" role="status" style="margin:6px 0 0"></p>
          </section>
          <section class="tarj"><h2 style="margin-top:0">Acabar y exponer</h2>
            <ul class="ob-lista">
              <li><b>Las líneas:</b> repásalas con rotulador de tinta pigmentada resistente al agua y a la luz (0,1 a 0,3 mm), o con plumilla y tinta china, y deja secar antes de la acuarela.</li>
              <li><b>El oro:</b> en pintura, al final; en pan de oro, antes que los colores de alrededor, porque la mixtión se pega a la pintura.</li>
              <li><b>Limpiar:</b> con todo seco, quita el grafito que sobre con goma moldeable, a toques y sin frotar.</li>
              <li><b>Aplanar:</b> si la hoja se ha ondulado, humedece un poco el revés y déjala un día bajo peso, entre papeles secantes.</li>
              <li><b>Firmar:</b> a lápiz, en el aire de abajo a la derecha, fuera del marco y dentro de la ventana del paspartú. Detrás, el título, el año, la técnica y el papel.</li>
              <li><b>Enmarcar:</b> paspartú y cartón de conservación (sin ácido), la hoja sujeta con bisagras de papel japonés, nunca con celo, y cristal con filtro UV que no toque el papel.</li>
              <li><b>La luz:</b> la acuarela se aclara con el sol. Elige pinturas de solidez alta (ASTM I o II; +++ en Van Gogh; AA o A en Winsor &amp; Newton) y cuélgala lejos del sol directo.</li>
            </ul>
            <p style="margin:8px 0 0"><a href="index.html#saber">Más en «Saber más › Acabar, enmarcar y exponer»</a></p>
          </section>`;
    // 3.42 · Mi obra, paso a paso (con lo que suele tardar) y lo que hay que comprar
    // 6.0 · Los doce pasos ya no van en una lista aquí: salen arriba, en cada etapa los suyos (motor-6, pasosObraArriba)
    const CAM = pro ? '' : `          <section class="tarj" id="mt-tarj"><h2 style="margin-top:0">${tx('Lo que necesitas', 'What you need')}</h2>
            <p class="muted" style="margin:0 0 8px">${tx('Sale de tu obra: el tamaño de la hoja, el marco, la pieza y los colores de «Pintar». Compártela para llevarla a la tienda o pedirla.', 'It comes from your work: the sheet size, the frame, the piece and the colours from «Paint». Share it to take to the shop or to order it.')}</p>
            <div id="mt-cuerpo"></div>
            <div class="ops mt"><button id="mt-comp">${tx('Compartir la lista', 'Share the list')}</button></div><p class="muted" id="mt-msg" role="status" style="margin:6px 0 0"></p>
          </section>
`;
    $('etapa').innerHTML = renumEt(`
      <div class="cz">
        <div class="panel" style="order:2">
${po ? '' : PUENTE}${CAM}${cfg ? MK + CFG : RES}
          <section class="tarj"${po && !pro ? ' hidden' : ''}><h2 style="margin-top:0">Medidas para dibujarla</h2><ul class="medidas" id="ob-lista"></ul></section>
${VER}${pro && !Object.keys(st.colores || {}).length ? '' : VAL}
${pro ? PASOS : FIN}
        </div>
        <div class="lienzo fijo" style="order:1"><button type="button" class="redondo ob-ampliar" id="ob-ampliar" aria-pressed="false" aria-label="${tx('Ver la obra más grande', 'Show the artwork larger')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-6.5 6.5M4 20l6.5-6.5"/></svg></button><div class="papel-vista" id="ob-vista"></div><p class="muted ob-ley" id="ob-ley"></p></div>
      </div>`);
    { const bA = $('ob-ampliar'); if (bA) bA.onclick = () => { const lz = bA.parentElement, v = !lz.classList.contains('ob-grande'); lz.classList.toggle('ob-grande', v); bA.setAttribute('aria-pressed', String(v)); bA.setAttribute('aria-label', v ? tx('Volver al tamaño normal', 'Back to normal size') : tx('Ver la obra más grande', 'Show the artwork larger')); if (v && lz.scrollIntoView) lz.scrollIntoView({ block: 'start' }); }; }
    const marcar = (id, v) => $(id) && $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === String(v))));
    const MARCO_TXT = { nada: 'El patrón llega hasta el corte, sin nada alrededor.', filete: 'Una línea de tinta por el corte: lo mínimo para que el borde no quede deshilachado.', cinta: 'Una cinta de 0,6 cm alrededor, del color de la cinta del lazo (o del papel): como si el lazo cerrara el panel.', doble: 'La cinta y, a 0,4 cm, un filete fino: un marco más rico, como en los zócalos.', ajedrez: 'Dos filas de cuadros de unos 0,5 cm, el oscuro del color más oscuro de tu dibujo. Las cuatro esquinas quedan iguales.', sierra: 'Una banda de 1 cm con triángulos del color más oscuro de tu dibujo, de punta hacia el mosaico, de unos 1 cm de ancho. Las cuatro esquinas quedan iguales.', lazo: tx('Una banda de 1 cm con dos cintas que se cruzan, una vez por encima y otra por debajo, sobre el color más oscuro de tu dibujo. En cada esquina, un cuadro con un rombo.', 'A 1 cm band with two ribbons that cross, once over and once under, on the darkest colour of your drawing. In each corner, a square with a lozenge.') };
    function pintar() {
      const G = obraGeo(pat);
      marcar('ob-p', o.p); marcar('ob-o', o.o); marcar('ob-corte', o.corte); marcar('ob-centro', o.centro); marcar('ob-marco', G.marco);
      marcar('ob-forma', G.tipo); marcar('ob-comp', G.zoc ? 'zocalo' : 'panel'); marcar('ob-hojas', G.hojas); marcar('ob-hoja', G.hoja); marcar('ob-rot', G.rot); marcar('ob-pauta', o.pauta === 'recta' ? 'recta' : 'inglesa'); marcar('ob-cmp', o.cmp || '');
      if ($('ob-or')) { $('ob-or').hidden = o.p === 'medida'; $('ob-med').hidden = o.p !== 'medida'; $('ob-marco-txt').textContent = MARCO_TXT[G.marco] + (G.marco !== G.pedido ? ' ' + tx('Con esta forma no se puede llevar una cenefa alrededor: se pone la cinta.', 'With this shape a patterned border cannot go around: the ribbon is used.') : ''); }
      if ($('fo-recta')) { $('fo-recta').hidden = !G.recta; $('fo-hoja').hidden = G.hojas < 2; $('ob-hoja').querySelectorAll('button').forEach(b => b.hidden = +b.dataset.v >= G.hojas); }
      if ($('ro-op')) { $('ro-op').hidden = G.rot === 'no'; $('ro-no').hidden = G.recta; $('ob-rot').hidden = !G.recta; }
      for (const i of ['pa-tarj', 'co-tarj', 'va-tarj']) if ($(i)) $(i).hidden = !G.ok || (i === 'pa-tarj' && po && !pro);   // 3.34: «Verla colgada» se decide en «1 · Empezar»
      const BOT = ['ob-pdf', 'ob-a4', 'ob-fin', 'ob-img', 'ct-pdf', 'ct-ficha', 'ob-sig'].map(i => $(i)).filter(Boolean);
      if (!G.ok) { $('ob-vista').innerHTML = ''; $('ob-lista').innerHTML = '<li>Con tanto aire no queda sitio para el mosaico: baja el aire o elige una hoja mayor.</li>'; if ($('ob-pres')) { $('ob-pres').innerHTML = ''; $('ob-pres-txt').textContent = ''; } $('ob-ley').textContent = ''; if ($('ob-pasos')) $('ob-pasos').innerHTML = ''; if ($('ob-res')) $('ob-res').textContent = ''; BOT.forEach(b => b.disabled = true); return; }
      BOT.forEach(b => b.disabled = false);
      if ($('ob-luz')) $('ob-luz').disabled = false;
      const S = obraSVG(pat, G, false, { acabado: pro });
      const tituloVista = po ? tx('Vista de la obra', 'Artwork preview') : tx('Propuesta de cuadro', 'Artwork proposal');
      const hoja = `${nCm(G.W)} × ${nCm(G.H)} cm`;
      const vbN = String(S.vb).trim().split(/[\s,]+/).map(Number), asp = vbN[2] > 0 && vbN[3] > 0 ? `${vbN[2].toFixed(3)} / ${vbN[3].toFixed(3)}` : '1'; // 5.2: con la forma de la hoja (antes, cuadrada: la hoja salía pequeña)
      if (!po && !pro) {
        // 6.2 · Terminar con una pieza (sin obra): la vista es tu dibujo pintado, no una propuesta de cuadro
        // 6.6: tu papel de «Empezar», como en Pintar (antes, un trozo del mosaico sin papel)
        const Hp = pat.vistaRep || 1.17, COp = !sl && corteObra(pat), cuerpoP = sl ? svgSuelto(pat, st.colores || {}, st.lineas, -1) : svgColor(pat, st.colores || {}, st.lineas, -1, Hp, null, !COp);
        $('ob-vista').innerHTML = `<svg class="dib ob-dib ob-pieza" viewBox="${sl ? VB : COp ? vbCaja([COp.caja[0] - 0.05, COp.caja[1] + 0.05, COp.caja[2] - 0.05, COp.caja[3] + 0.05]) : vb(Hp)}" role="img" aria-label="${esc(tx('Tu dibujo', 'Your drawing') + ': ' + pat.nombre)}">${cuerpoP}</svg>`;
        $('ob-ley').textContent = Object.keys(st.colores || {}).length ? tx('Tu dibujo, con los colores de Pintar.', 'Your drawing, with the colours from Paint.') : tx('Aún no has pintado: el dibujo saldrá con tus colores de «Pintar».', 'Not painted yet: the drawing will show your colours from «Paint».')   /* 8.1: sin número (decía «5 · Pintar») */;
      } else {
      $('ob-vista').innerHTML = `<svg class="dib ob-dib" style="aspect-ratio:${asp}" viewBox="${S.vb}" role="img" aria-label="${esc(`${tituloVista}: ${pat.nombre} · ${hoja}`)}">${S.cuerpo}</svg>`;
      $('ob-ley').textContent = (po ? '' : `${tituloVista} · ${hoja}. `) + (Object.keys(st.colores || {}).length ? '' : 'Aún no has pintado: la vista saldrá con tus colores de «Pintar». ') + 'A rayas, la ventana del paspartú; en cursiva, dónde firmar.' + (pro && !sl && cintaDoble(pat) && st.acabado !== 'lazo' ? ' ' + tx('Con «Alicatado» se ven las líneas que vas a trazar; en Pintar, cada cinta lleva su ancho y su color.', 'With «Tilework» you see the lines you will draw; in Paint, each strap has its width and colour.') : '');
      }
      if ($('ob-r-f')) $('ob-r-f').hidden = !(po && G.sinRed);
      if ($('ob-medio')) $('ob-medio').closest('label').hidden = !!G.sinRed || !(+o.n > 0);
      if (!sl && $('ob-txt')) $('ob-txt').textContent = G.sinRed ? 'La red de este patrón no tiene repeticiones en horizontal y en vertical: se llena el hueco.' : G.falta ? 'Con esta pieza no cabe ni media repetición: sube las repeticiones a lo ancho o elige una hoja mayor. Mientras, se llena el hueco.' : G.sim ? `Cada borde pasa por centros de piezas: ${nCm(G.cols)} repeticiones a lo ancho y ${nCm(G.filas)} a lo alto. Lo que sobra va al aire.` : 'El patrón llena todo el hueco y se corta donde caiga: los bordes pueden quedar distintos.';
      const { filas, P } = obraFilas(pat, G);
      $('ob-lista').innerHTML = filas.map(([a, b]) => `<li><span>${esc(a)}</span><b class="largo">${esc(b || '')}</b></li>`).join('');
      if ($('ob-pres')) {
        const K = P.K, li = L => L.map(([a, b]) => `<li><span>${esc(a)}</span><b>${esc(b)}</b></li>`).join('');
        if (K && K.pas === 'ikea') {
          $('ob-pres').innerHTML = li([[tx('Marco', 'Frame'), mkNombre(K)], [tx('Paspartú', 'Mat'), tx(`el que trae el marco: ventana de ${K.v[0]} × ${K.v[1]} cm`, `the one that comes with it: ${K.v[0]} × ${K.v[1]} cm window`)], [tx('Hoja de acuarela', 'Watercolour sheet'), `${nCm(G.W)} × ${nCm(G.H)} cm`]]);
          $('ob-pres-txt').textContent = tx(`La hoja entra ${MK_SOLAPE} cm por debajo del paspartú: sujétala por detrás con dos bisagras de papel japonés (o cinta de conservación) arriba, nunca con celo, y por la ventana se ven ${nCm(P.e)} cm de papel blanco alrededor del marco. Comprueba en la ficha de IKEA que tu modelo trae paspartú: FISKBO, HÄCKHAGTORN e YLLEVAD no lo traen.`, `The sheet goes ${MK_SOLAPE} cm under the mat: hinge it at the back along the top with Japanese paper (or conservation tape), never with sticky tape; the window shows ${nCm(P.e)} cm of white paper around the border. Check on the IKEA page that your model comes with a mat: FISKBO, HÄCKHAGTORN and YLLEVAD don’t.`);
        } else if (K && K.pas === 'sin') {
          $('ob-pres').innerHTML = li([[tx('Marco', 'Frame'), mkNombre(K)], [tx('Paspartú', 'Mat'), tx('ninguno: el borde blanco del papel hace de paspartú', 'none: the white edge of the paper acts as the mat')], [tx('Hoja de acuarela', 'Watercolour sheet'), `${nCm(G.W)} × ${nCm(G.H)} cm`]]);
          $('ob-pres-txt').textContent = tx(`La hoja ocupa todo el marco por dentro; el marco tapa unos 0,5 cm por cada lado, así que se ven ${nCm(P.e)} cm de papel blanco alrededor. Si el marco trae paspartú, guárdalo: aquí no se usa.`, `The sheet fills the whole frame; the frame covers about 0.5 cm on each side, so ${nCm(P.e)} cm of white paper shows around it. If the frame comes with a mat, keep it aside: it is not used here.`);
        } else {
          $('ob-pres').innerHTML = [['Ventana del paspartú (ancho × alto)', `${nCm(P.vw)} × ${nCm(P.vh)} cm`], ['Con un paspartú de 6 cm, el marco por dentro', `${nCm(P.ew)} × ${nCm(P.eh)} cm`], [K ? tx('Marco', 'Frame') : tx('Marco de IKEA que vale', 'IKEA frame that fits'), K ? mkNombre(K) : P.tienda ? `${P.tienda[0]} × ${P.tienda[1]} cm` : tx('a medida', 'made to measure')]].map(([a, b]) => `<li><span>${a}</span><b>${b}</b></li>`).join('');
          $('ob-pres-txt').textContent = (P.redonda ? tx('Para el tondo, pide el paspartú con la ventana redonda, de ese diámetro. ', 'For the tondo, ask for a mat with a round window of that diameter. ') : '') + (P.corto ? '⚠️ Con menos de 2,5 cm de aire, el paspartú tapará el borde del marco o las marcas de la cinta de carrocero. ' : '') + tx(`La ventana deja ${nCm(P.e)} cm de papel blanco alrededor del marco. El paspartú de 6 cm se corta o se encarga a medida: el que traen los marcos de IKEA tiene otra ventana. Si el marco es mayor, ensancha el paspartú: mejor un poco más ancho abajo que arriba.`, `The window leaves ${nCm(P.e)} cm of white paper around the border. The 6 cm mat is cut or ordered to measure: the one IKEA frames come with has a different window. If the frame is bigger, widen the mat: better a little wider at the bottom than at the top.`);
        }
      }
      const M = { w: G.W, h: G.H, m: Math.max(1, Math.min(G.aire, 2)) }; if ($('ob-a4')) $('ob-a4').hidden = DIBUJO.cabeEnA4(M);
      if ($('ct-med') && !$('ct-med').dataset.mano) $('ct-med').value = medObra(G);
      resumenObra(G); if (pro) pintarRep(pat);
      if (po) enviarTrazar(pat, medidas(pat));
      // 3.24 · La forma y la composición, la banda, la obra colgada, las medidas de control y la prueba de valores
      if ($('fo-txt')) $('fo-txt').textContent = [
        G.tipo === 'cuadrado' && G.sim && !G.simV ? tx('En este patrón, las repeticiones a lo alto no miden lo mismo que a lo ancho: los bordes de los lados pasan por centros de piezas; los de arriba y abajo, no.', 'In this pattern the vertical repeats do not measure the same as the horizontal ones: the side edges pass through piece centres; the top and bottom edges do not.') : '',
        G.tipo === 'tondo' ? tx('El círculo pasa por centros de piezas en la horizontal. Para el paspartú, pide una ventana redonda.', 'The circle passes through piece centres on the horizontal. For the mat, ask for a round window.') : '',
        G.tipo === 'octogono' ? tx('Los lados de la izquierda y la derecha pasan por centros de piezas; los ocho lados miden lo mismo.', 'The left and right sides pass through piece centres; all eight sides measure the same.') : '',
        G.tipo === 'rombo' ? tx('Los vértices van en el centro de cada lado de la caja; en una hoja cuadrada, el rombo es un cuadrado de pie sobre una punta.', 'The corners sit at the middle of each side of the box; on a square sheet the rhombus is a square standing on one corner.') + (G.sim ? ' ' + tx('Los cuatro vértices caen en centros de piezas.', 'All four corners fall on piece centres.') : '') : '',
        G.tipo === 'hexagono' ? tx('Hexágono con la punta arriba: su centro, en el centro de una pieza. Va muy bien con los patrones de seis y de doce.', 'Hexagon, point up: its centre on a piece centre. It suits six- and twelve-fold patterns.') + (G.sim ? ' ' + tx('Los lados de la izquierda y la derecha pasan por centros de piezas.', 'The left and right sides pass through piece centres.') : '') : '',
        G.tipo === 'dodecagono' ? tx('Los doce lados miden lo mismo; su centro, en el centro de una pieza. Va muy bien con las ruedas de doce.', 'All twelve sides measure the same; its centre on a piece centre. It suits twelve-fold wheels.') : '',
        G.tipo === 'estrella8' ? tx('Dos cuadrados cruzados, con una punta arriba: el sello de ocho de la lacería. Su centro, en el centro de una pieza.', 'Two crossed squares, one point up: the eight-pointed seal of strapwork. Its centre on a piece centre.') : '',
        G.tipo === 'apuntado' ? tx('Arco apuntado equilátero: cada arco tiene de radio el ancho del arco y se traza desde el arranque contrario. El centro de una pieza cae en el centro del arranque.', 'Equilateral pointed arch: each arc has the width of the arch as its radius and is drawn from the opposite springing point. A piece centre falls on the middle of the springing line.') : '',
        G.tipo === 'herradura' ? tx('Arco de herradura, como los de Córdoba y del Alcázar: la circunferencia sigue medio radio por debajo de su centro y las jambas quedan más juntas que lo ancho del arco. El centro de una pieza cae donde se pincha el compás.', 'Horseshoe arch, as in Córdoba and the Alcázar: the circle carries on half a radius below its centre and the jambs stand closer than the arch is wide. A piece centre falls where the compass is placed.') : '',
        G.tipo === 'triangulo' ? tx('Triángulo equilátero con la punta arriba. El centro de una pieza cae en el centro del triángulo, a un tercio de su altura.', 'Equilateral triangle, apex up. A piece centre falls on the centre of the triangle, a third of the way up.') : '',
        G.tipo === 'arco' ? tx('El centro de una pieza cae en el centro del arco, donde se pincha el compás; debajo queda la parte recta.', 'A piece centre falls on the centre of the arch, where the compass is placed; the straight part stays below.') : '',
        G.zoc ? tx('Como en los zócalos del Alcázar y la Alhambra: el paño de alicatado, la cinta que lo cierra y, encima, el remate de almenillas escalonadas, una oscura y otra del color del papel.', 'As in the dados of the Alcázar and the Alhambra: the tile panel, the ribbon that closes it and, on top, the cresting of stepped merlons, one dark and one in the colour of the paper.') : '',
        G.hojas > 1 ? (G.sim ? tx(`Con el corte por los centros, las ${G.hojas} hojas salen iguales y el patrón sigue de una a otra sin saltos: se dibuja ${G.hojas} veces con las mismas medidas.`, `With the cut through the centres, the ${G.hojas} sheets come out the same and the pattern runs from one to the next without a break: it is drawn ${G.hojas} times with the same measurements.`) : tx(`El patrón sigue de una hoja a la siguiente. Elige la hoja que estás haciendo: las medidas y las plantillas son las de esa hoja.`, `The pattern runs from one sheet to the next. Choose the sheet you are making: the measurements and templates are those of that sheet.`)) : ''].filter(Boolean).join(' ');
      if ($('ro-txt') && G.rot !== 'no') { const F = obraMarco(pat, G); $('ro-txt').textContent = o.pauta === 'recta' ? tx(`Tres renglones iguales, sin inclinación. El ojo de la letra mide ${nCm2(F.pauta.altoOjo)} cm.`, `Three equal guideline bands, upright. The x-height is ${nCm2(F.pauta.altoOjo)} cm.`) : tx(`Renglones de letra inglesa: ascendentes, ojo y descendentes en proporción 3 : 2 : 3, con líneas de inclinación de 55° cada centímetro. El ojo de la letra mide ${nCm2(F.pauta.altoOjo)} cm.`, `Copperplate guidelines: ascenders, x-height and descenders in the ratio 3 : 2 : 3, with 55° slant lines every centimetre. The x-height is ${nCm2(F.pauta.altoOjo)} cm.`); }
      const CT = controlHTML(pat, G); if ($('co-cuerpo')) $('co-cuerpo').innerHTML = CT.html;
      if ($('pa-vista')) {
        const G2 = o.cmp && o.cmp !== o.p ? obraGeo(pat, { p: o.cmp }) : null, PR = paredSVG(pat, G2 && G2.ok ? [G, G2] : [G]);
        $('pa-vista').innerHTML = PR.svg + PR.cerca;
        const linea = (g, i) => { const T = OBRA_TAM.find(q => q[0] === g.G.o.p), nom = !planObra(pat) && g.G.o.p === 'medida' ? tx('Tu dibujo', 'Your drawing') : g.G.o.p === 'medida' ? tx('hoja a medida', 'custom sheet') : enT(T[3]); return `<li><b>${esc(PR.grupos.length > 1 ? (i ? tx('A la derecha', 'On the right') : tx('A la izquierda', 'On the left')) + ' · ' + nom : nom)}:</b> <span>${esc(tx(`colgada mide ${nCm(g.tot)} × ${nCm(g.h)} cm${g.G.hojas > 1 ? ` (${g.G.hojas} cuadros de ${nCm(g.w)} cm, con ${SEP_HOJAS} cm entre ellos)` : ''}, ${pasTxt(g.P, true)} y moldura de ${MOLDURA} cm; ${tamBi(pat, g.G.R)}.`, `hung it measures ${nCm(g.tot)} × ${nCm(g.h)} cm${g.G.hojas > 1 ? ` (${g.G.hojas} frames of ${nCm(g.w)} cm, ${SEP_HOJAS} cm apart)` : ''}, ${pasTxt(g.P, false)} and a ${MOLDURA} cm moulding; ${tamBi(pat, g.G.R)}.`))}</span></li>`; };
        $('pa-txt').innerHTML = PR.grupos.map(linea).join('') + `<li>${esc(tx('La pared mide 250 cm de alto; el sofá, 190 cm de ancho; la persona, 170 cm. El centro del cuadro va a unos 150 cm del suelo, la altura de los ojos; sobre un sofá, el borde de abajo a unos 20 cm del respaldo.', 'The wall is 250 cm high; the sofa, 190 cm wide; the person, 170 cm tall. The centre of the picture goes about 150 cm from the floor, at eye level; above a sofa, the bottom edge about 20 cm above the back.'))}</li>`;
        $('ob-cmp').querySelectorAll('button').forEach(b => b.hidden = b.dataset.v === o.p);
      }
      if ($('va-cuerpo')) $('va-cuerpo').innerHTML = valoresHTML(pat, G);
      if ($('cm-lista') || $('mt-cuerpo')) caminoObra(pat, G);
      // Cómo se hace esta obra: lo que sale de ella para cada etapa
      if ($('ob-pasos')) {
        const Mo = medidasObra(pat), L = [];
        L.push(['Trazar', `Se traza con una ${tamTxt(pat, G.R, 'pieza de radio ')}.`, sl ? `El centro va a ${cm(Mo.cx)} del borde izquierdo y ${cm(Mo.cy)} del de arriba.` : `El centro de la primera pieza va a ${cm(Mo.cx)} del borde izquierdo y ${cm(Mo.cy)} del de arriba.`]);
        if (!sl) { const rd = red(pat); L.push(['Repetir la pieza', `Tu obra lleva ${piezasTxt(obraPiezas(pat, G))}.`, `De una pieza a la siguiente hay ${cm(rd.sx * G.R)} a lo ancho y ${cm(rd.sy * G.R)} a lo alto.`]); }
        L.push(['Calcar', sl ? 'Las plantillas llevan la circunferencia en su sitio en tu hoja, a tamaño real.' : 'La plantilla «Mosaico repetido» trae la obra a tamaño real, con el corte y el marco.', DIBUJO.cabeEnA4(M) ? '' : 'Como la hoja no cabe en un A4, sale en hojas A4 para pegar.']);
        L.push(['Pintar', sl ? '«Cuánta mezcla preparar» y la plantilla numerada cuentan tu obra.' : `El mosaico mide ${Math.round(G.area * G.hojas)} cm².`, sl ? '' : '«Cuánta mezcla preparar» y la plantilla numerada cuentan la obra entera.']);
        L.push(['Obra', 'El paspartú, el marco de tienda y la cartela.', '']);
        $('ob-pasos').innerHTML = renumEt(L.map(([a, b, c]) => `<li><b>${a}:</b> <span>${esc(b)}</span>${c ? ` <span>${esc(c)}</span>` : ''}</li>`).join(''));
      }
    }
    const cambiar = (k, v) => { if (k === 'n' && po && !(v >= 1)) { v = 1; if ($('ob-n')) $('ob-n').value = '1'; } if (k === 'hojas' || k === 'hoja') v = +v; if (k === 'hojas') o.hoja = 0; o[k] = v; guardar(); pintar(); if (soltarMarco && ['p', 'o', 'w', 'h'].includes(k)) soltarMarco(); };
    if ($('ob-medio')) { $('ob-medio').checked = !!o.medio; $('ob-medio').onchange = e => cambiar('medio', e.target.checked); }
    if ($('ob-r')) { $('ob-r').value = o.r > 0 ? String(o.r) : ''; $('ob-r').onchange = e => { const v = parseFloat(String(e.target.value).replace(',', '.')); if (v > 0) cambiar('r', Math.min(60, v)); }; }
    if ($('ob-plan')) $('ob-plan').onclick = () => abrirPlanObra(pat);
    if ($('ob-editar')) $('ob-editar').onclick = e => { e.preventDefault(); abrirPlanObra(pat); };
    if ($('ob-medidas')) $('ob-medidas').onclick = () => abrirPlanObra(pat, 'medidas');
    [['ob-p', 'p'], ['ob-o', 'o'], ['ob-corte', 'corte'], ['ob-centro', 'centro'], ['ob-marco', 'marco'], ['ob-forma', 'forma'], ['ob-comp', 'comp'], ['ob-rot', 'rot'], ['ob-pauta', 'pauta'], ['ob-cmp', 'cmp'], ['ob-hojas', 'hojas'], ['ob-hoja', 'hoja']].forEach(([id, k]) => { if ($(id)) $(id).onclick = e => { const b = e.target.closest('button'); if (b) cambiar(k, b.dataset.v); }; });
    if ($('ob-rottxt')) { $('ob-rottxt').value = o.rotTxt || ''; $('ob-rottxt').oninput = e => cambiar('rotTxt', e.target.value.slice(0, 80)); }
    [['ob-w', 'w'], ['ob-h', 'h'], ['ob-aire', 'aire'], ['ob-n', 'n'], ['ob-roth', 'rotH']].forEach(([id, k]) => { const i = $(id); if (!i) return; if (i.tagName === 'SELECT' && ![...i.options].some(op => op.value === String(o[k]))) { const op = new Option(id === 'ob-aire' ? String(o[k]).replace('.', ',') + ' cm' : String(o[k]), String(o[k])); const sig = [...i.options].find(x => +x.value > +o[k]); i.add(op, sig || null); }  /* 3.28: un valor guardado que no está en el menú se añade en su sitio */ i.value = String(o[k]); i.onchange = () => { const v = parseFloat(String(i.value).replace(',', '.')); if (isFinite(v) && v >= 0) cambiar(k, v); else i.value = String(o[k]); }; });
    soltarMarco = null; if ($('mr-tarj')) marcoIkea(pat, modo, o);
    // 3.86 · La obra terminada en PDF, para pintarla a la acuarela: solo las líneas finales de la obra (vectoriales), cortadas y con su marco,
    // en una página del tamaño de la hoja y sin nada más (ni título, ni regla, ni pie, ni borde de la hoja). El tono de la línea, el de la
    // lámina para pintar de «4 · Calcar» (gris por defecto, negra o suave). Está en «6 · Obra» y en «1 · Empezar» (plan de obra).
    // 3.87 · El tono de la línea, junto al botón (el mismo st.lamLinea que la lámina de Calcar)
    if ($('ob-tono')) {
      const marcaTono = () => $('ob-tono').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === (PP(pat.id).lamLinea || ''))));
      marcaTono(); $('ob-tono').onclick = e => { const b = e.target.closest('button'); if (!b) return; const s = PP(pat.id); if (b.dataset.v) s.lamLinea = b.dataset.v; else delete s.lamLinea; guardar(); marcaTono(); };
    }
    if ($('ob-fin')) $('ob-fin').onclick = async () => {
      const G = obraGeo(pat); if (!G.ok) return;
      const st = PP(pat.id), gl = st.lamLinea === 'negra' ? 0 : st.lamLinea === 'suave' ? 0.7 : 0.35, wl = st.lamLinea === 'suave' ? 0.2 : 0.35;
      const doc = PDFS.pagina(G.W, G.H);
      if (cintaDoble(pat)) { lineasCinta(pat, po ? medidasObra(pat) : medidasPieza(pat), true).forEach(([a, b, c, d]) => doc.linea(a, b, c, d, gl, wl)); marcoAlPDF(doc, pat, G, gl, wl); }   // alicatado de cinta: los dos bordes de la cinta
      else obraDibujar(pat, G, doc, gl, wl);
      $('ob-msg').textContent = await DIBUJO.entregar(doc.blob(), `obra-terminada-${pat.id}-${nCm(G.W).replace(',', '.')}x${nCm(G.H).replace(',', '.')}.pdf`);
    };
    if (pro) { $('ob-sig').onclick = () => location.replace('#e/' + pat.id + '/trazar'); pintar(); return; }
    const archivo = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').toLowerCase();
    const pdf = async a4 => {
      const G = obraGeo(pat); if (!G.ok) return; const M = { w: G.W, h: G.H, m: Math.max(1, Math.min(G.aire, 2)) };
      const tit = `${pat.nombre} · obra de ${nCm(G.W)} × ${nCm(G.H)} cm · ${COL.credito(pat)}`;
      $('ob-msg').textContent = await DIBUJO.entregar((a4 ? DIBUJO.pdfA4 : DIBUJO.pdfPapel)(M, doc => obraDibujar(pat, G, doc), tit), `obra-${pat.id}-${nCm(G.W).replace(',', '.')}x${nCm(G.H).replace(',', '.')}${a4 ? '-hojas-A4' : ''}.pdf`);
    };
    $('ob-pdf').onclick = () => pdf(false); $('ob-a4').onclick = () => pdf(true);
    $('ob-luz').onclick = () => { const G = obraGeo(pat); if (!G.ok) return; TERMINAR.mesaLuz({ id: `${pat.id}-obra`, titulo: `${pat.nombre} · ${tx('obra de', 'work of')} ${nCm(G.W)} × ${nCm(G.H)} cm`, w: G.W, h: G.H, dibujar: d => obraDibujar(pat, G, d) }); };
    const obImgOp = DIBUJO.imgOpciones('ob-imgop');
    $('ob-img').onclick = async () => {
      const G = obraGeo(pat); if (!G.ok) return;
      try { const fm = obImgOp(), S = obraSVG(pat, G, true), b = await DIBUJO.imagen(S.cuerpo, S.vb, { trazo: S.trazo, jpg: fm.jpg, transparente: fm.transparente }); $('ob-msg').textContent = await DIBUJO.entregar(b, `obra-${pat.id}.${fm.ext}`); } catch (e) { $('ob-msg').textContent = 'No se ha podido crear la imagen.'; }
    };
    // ---- Cartela: lo de la app por defecto; lo escrito a mano se guarda (el autor, para todas las obras)
    const cred = String(COL.credito(pat)), fuente = (cred.match(/\((.*)\)$/) || [, cred])[1];
    const fam = sl ? null : FAMILIAS.de(pat);
    const textoApp = () => tx(`Patrón de ${pat.lugar} (${pat.ciudad})${COL.fechaObra ? ', ' + COL.fechaObra(pat) : ''}.${fam ? ' ' + fam.titulo + '.' : ''} Trazado a mano con regla y compás y pintado a la acuarela. Fuente: ${fuente}.`,
      `Pattern from ${pat.lugar} (${pat.ciudad})${COL.fechaObra ? ', ' + COL.fechaObra(pat) : ''}. Drawn by hand with ruler and compass and painted in watercolour. Source: ${fuente}.`);
    const C = st.cartela = Object.assign({}, st.cartela || {});
    const valores = () => ({ titulo: C.titulo || pat.nombre, autor: EST.autorObra || '', anio: C.anio || String(new Date().getFullYear()), med: C.med || '', tec: C.tec || tx('Acuarela y tinta sobre papel de 300 g', 'Watercolour and ink on 300 gsm paper'), pint: C.pint != null ? C.pint : DIBUJO.pinturasDe(st, EST), texto: C.texto || textoApp() });
    const llenar = () => { const v = valores(); $('ct-titulo').value = v.titulo; $('ct-autor').value = v.autor; $('ct-anio').value = v.anio; $('ct-tec').value = v.tec; $('ct-pint').value = v.pint; $('ct-texto').value = v.texto; if (v.med) { $('ct-med').value = v.med; $('ct-med').dataset.mano = '1'; } else delete $('ct-med').dataset.mano; };
    [['ct-titulo', 'titulo'], ['ct-anio', 'anio'], ['ct-tec', 'tec'], ['ct-texto', 'texto'], ['ct-med', 'med']].forEach(([id, k]) => { $(id).onchange = () => { C[k] = $(id).value.trim(); if (k === 'med') { if (C.med) $(id).dataset.mano = '1'; else delete $(id).dataset.mano; } st.cartela = C; guardar(); if (k === 'med' && !C.med) pintar(); }; });
    $('ct-pint').onchange = () => { C.pint = $('ct-pint').value.trim(); st.cartela = C; guardar(); };   // 3.36: vacío a propósito = sin pinturas en la cartela
    $('ct-autor').onchange = () => { EST.autorObra = $('ct-autor').value.trim(); guardar(); };
    $('ct-rehacer').onclick = () => { for (const k of ['titulo', 'anio', 'tec', 'texto', 'med', 'pint']) delete C[k]; st.cartela = C; guardar(); llenar(); pintar(); $('ct-msg').textContent = 'Textos de la app puestos de nuevo (el autor se queda).'; };
    const leer = () => ({ titulo: $('ct-titulo').value.trim() || pat.nombre, autor: $('ct-autor').value.trim(), anio: $('ct-anio').value.trim(), med: $('ct-med').value.trim(), tec: $('ct-tec').value.trim(), pint: $('ct-pint').value.trim(), texto: $('ct-texto').value.trim() });
    $('ct-pdf').onclick = async () => { const G = obraGeo(pat); $('ct-msg').textContent = await DIBUJO.entregar(cartelaPDF(pat, G, leer(), false), `cartela-${pat.id}.pdf`); };
    $('ct-ficha').onclick = async () => { const G = obraGeo(pat); $('ct-msg').textContent = await DIBUJO.entregar(cartelaPDF(pat, G, leer(), true), `ficha-${pat.id}.pdf`); };
    // 5.7 · Lo que se hace con la obra terminada (antes, en Calcar › Exportar): paquete para Etsy, certificado, estarcido y vídeo
    if (!pro) { ($('etapa').querySelector('.panel') || $('etapa')).insertAdjacentHTML('beforeend', tarjetaEtsy(pat) + tarjetasNuevas(pat)); enlazarEtsy(pat); enlazarNuevas(pat); }
    llenar(); pintar();
  }
  // Texto en líneas de hasta w cm (Helvetica: unas 0,5 veces el cuerpo por letra)
  function partir(t, w, pt) {
    const max = Math.max(8, Math.floor(w / (pt * 0.5 / 28.35))), o = [];
    for (const par of String(t || '').split(/\n+/)) { let l = ''; for (const p of par.split(/\s+/).filter(Boolean)) { if (l && (l + ' ' + p).length > max) { o.push(l); l = p; } else l = l ? l + ' ' + p : p; } if (l) o.push(l); }
    return o;
  }
  // La cartela (10 × 6,5 cm) o la ficha A5, centrada en un A4 con marcas de corte
  function cartelaPDF(pat, G, c, ficha) {
    const doc = PDFS.pagina(21, 29.7), w = ficha ? 14.8 : 10, h = ficha ? 21 : 6.5, x0 = (21 - w) / 2, y0 = ficha ? 4.35 : 3, m = ficha ? 1.2 : 0.7, ww = w - 2 * m;
    for (const [x, y, dx, dy] of [[x0, y0, -1, -1], [x0 + w, y0, 1, -1], [x0, y0 + h, -1, 1], [x0 + w, y0 + h, 1, 1]]) { doc.linea(x + dx * 0.2, y, x + dx * 1, y, 0, 0.15); doc.linea(x, y + dy * 0.2, x, y + dy * 1, 0, 0.15); }
    doc.texto(x0, y0 - 1.4, ficha ? 'Ficha A5: imprime al 100 % y recorta por las marcas.' : 'Cartela: imprime al 100 % y recorta por las marcas.', 7, 0.5);
    let y = y0 + m + 0.45;
    for (const l of partir(c.titulo, ww, ficha ? 16 : 12)) { doc.texto(x0 + m, y, l, ficha ? 16 : 12, 0, true); y += ficha ? 0.7 : 0.5; }
    y += 0.1;
    const lin = (t, pt, g) => { for (const l of partir(t, ww, pt)) { doc.texto(x0 + m, y, l, pt, g, true); y += pt * 0.045; } };   // lo escrito en la cartela va tal cual (kit 1.9)
    if (c.autor || c.anio) lin([c.autor, c.anio].filter(Boolean).join(', '), ficha ? 11 : 9, 0.1);
    if (c.tec) lin(c.tec, ficha ? 10 : 8, 0.3);
    if (c.med) lin(c.med, ficha ? 10 : 8, 0.3);
    // 3.36: las pinturas; en la cartela, tres líneas como mucho
    if (c.pint) { const pt = ficha ? 9 : 7, P = partir(tx('Pinturas: ', 'Paints: ') + c.pint, ww, pt), n = ficha ? P.length : Math.min(3, P.length); P.slice(0, n).forEach((l, i) => { doc.texto(x0 + m, y, i === n - 1 && n < P.length ? l.replace(/[ ,.;:]*\S*$/, '…') : l, pt, 0.3, true); y += pt * 0.045; }); }
    if (!ficha) { if (c.texto) { y += 0.15; lin(partir(c.texto, 999, 7).join(' ').split('. ')[0].replace(/\.?$/, '.'), 7, 0.4); } return doc.blob(); }
    y += 0.4; doc.linea(x0 + m, y, x0 + w - m, y, 0.6, 0.15); y += 0.6;
    if (c.texto) { lin(c.texto, 9, 0.2); y += 0.3; }
    // La construcción: la pieza con sus líneas de compás (gris) y el dibujo final (negro), lo más grande que quepa
    const sitio = y0 + h - m - 0.5 - y; if (sitio < 3) return doc.blob();
    // Se recorta a la caja de la pieza (o del rosetón), para que no asomen trozos de las vecinas
    const ps = pat.pasos || [], bv = !suelto(pat) && pat.borde && pat.borde.v, K = bv ? cajaPts(bv) : [-1.17, 1.17, -1.17, 1.17];
    const Rc = Math.min(ww / (K[1] - K[0]), sitio / (K[3] - K[2])), cx = x0 + w / 2 - (K[0] + K[1]) / 2 * Rc, cy = y + sitio / 2 + (K[2] + K[3]) / 2 * Rc;
    const X = p => cx + p.x * Rc, Y = p => cy - p.y * Rc, poner = (e, g, wl) => DIBUJO.poner(doc, e, X, Y, Rc, g, wl);
    doc.recortar(cx + K[0] * Rc - 0.05, cy - K[3] * Rc - 0.05, (K[1] - K[0]) * Rc + 0.1, (K[3] - K[2]) * Rc + 0.1, 0, 0);
    if (ps.length && !COL.deMosaicos) { ps.forEach(p => (p.cons || []).forEach(e => poner(e, 0.75, 0.12))); ps.forEach(p => (p.tinta || []).forEach(e => poner(e, 0, 0.3))); }
    else CARAS.motivo(pat).forEach(([a, b]) => doc.linea(X(a), Y(a), X(b), Y(b), 0, 0.3));
    doc.finRecorte();
    if (bv) CARAS.segsDe(pat.borde).forEach(([a, b]) => doc.linea(X(a), Y(a), X(b), Y(b), 0.55, 0.15, [1, 1]));
    doc.texto(x0 + m, y0 + h - m, ps.length && !COL.deMosaicos ? 'La construcción: en gris, las líneas de compás; en negro, el dibujo; a puntos, la pieza que se repite.' : 'El dibujo de la pieza que se repite (a puntos, su borde).', 7, 0.45);
    return doc.blob();
  }

  window[COL.global].ocupado = () => false;
  window[COL.global].ruta = ruta;
  ruta.antes = false; ruta();
})();
