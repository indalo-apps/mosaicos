/* ===== Motor común de las colecciones Estrellas y Rosetas: pantallas (© 2026 Carlos Moreno Otto) =====
   Sale de Rosetas 1.16 (3.1). Cada página define antes COLECCION: nombre, clave de guardado, patrones y textos.
   Los patrones con red de repetición (rep) tienen seis etapas, en el orden del trabajo en papel (3.10): Tu papel, Trazar, Teselar (con papel vegetal), Calcar (al papel de acuarela), Pintar y Obra;
   los sueltos (rosetones, sin rep), cinco: las mismas sin Teselar (Calcar, 4 · Pintar, 5 · Obra). */
(function () {
  const COL = window.COLECCION;
  // …y, si es aquí, con los pasos del libro (el alicatado tal como lo traza Mosaicos; comun/libro.js)
  const deLibro = pat => COL.trazarLibro ? COL.trazarLibro(pat.id) : null;
  const $ = id => document.getElementById(id), main = $('principal');
  // 8.0 · Pantallas sencillas (motor-8-sencilla.js): cuatro pasos, sin pestañas a la vista y un solo «Más». Es lo que sale si no se
  // elige otra cosa; con «completa» en Ajustes (o en las pruebas de antes de la 8.0) todo sigue como en la 7.3.
  const VISTA_K = 'mosaicos-vista';
  const SENC = (() => { try { return (window.MOSAICOS_VISTA || localStorage.getItem(VISTA_K)) !== 'completa'; } catch (e) { return true; } })();   // window.MOSAICOS_VISTA: lo ponen las pruebas (pruebas/vista-completa.js)
  document.documentElement.classList.toggle('v8', SENC);
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  const EST = store.get(COL.clave, {}); EST.p = EST.p || {};
  // 8.2 · Con las pantallas sencillas, Pintar queda hecho con «Terminado», no por haber tocado un color. Una vez: los dibujos ya pintados conservan su ✓
  if (SENC && !EST.m82) { for (const s of Object.values(EST.p)) if (s && s.colores && Object.keys(s.colores).length && JSON.stringify(s.colores) !== s.colorAuto) (s.hechoEt = s.hechoEt || {}).colorear = 1; EST.m82 = 1; }
  // 7.1.1 · Dos ventanas de la misma colección no se pisan: antes de guardar se recoge lo que otra ventana haya guardado, dibujo a dibujo.
  // SABIDO: cómo estaba cada parte la última vez que esta ventana la leyó o la guardó; lo que aquí no ha cambiado se toma de lo guardado.
  const crudo = () => { try { return localStorage.getItem(COL.clave); } catch (e) { return null; } };
  const partesDe = E => { const o = {}; for (const k of Object.keys(E)) if (k !== 'p') o['x/' + k] = JSON.stringify(E[k]); for (const k of Object.keys(E.p || {})) o['p/' + k] = JSON.stringify(E.p[k]); return o; };
  let SABIDO_S = crudo(), SABIDO = {}, viejo = false; try { SABIDO = partesDe(JSON.parse(SABIDO_S || '{}') || {}); } catch (e) { }
  function recoger() {
    const s = crudo(); if (s === SABIDO_S || !s) return;
    let G; try { G = JSON.parse(s); } catch (e) { return; } if (!G || typeof G !== 'object') return;
    const g = partesDe(G), mio = partesDe(EST);
    for (const c of new Set([...Object.keys(g), ...Object.keys(SABIDO)])) {
      if (g[c] === SABIDO[c] || mio[c] !== SABIDO[c]) continue;   // no ha cambiado allí o ha cambiado aquí
      const k = c.slice(2);
      // el dibujo abierto se cambia por dentro (la pantalla tiene cogido este objeto) y se vuelve a pintar al volver a la ventana
      if (c === 'p/' + ACTIVO && EST.p[k] && g[c] !== undefined) { const o = EST.p[k]; for (const q of Object.keys(o)) delete o[q]; Object.assign(o, JSON.parse(g[c])); viejo = true; continue; }
      const D = c[0] === 'p' ? EST.p : EST; if (g[c] === undefined) delete D[k]; else D[k] = JSON.parse(g[c]);
    }
  }
  // Al volver a esta ventana: si el dibujo abierto se cambió en otra (y aquí no), se abre de nuevo con lo último
  function ponerseAlDia() {
    if (viejo) { viejo = false; location.reload(); return; }
    const s = crudo(); if (s === SABIDO_S || !s || !ACTIVO || !location.hash.startsWith('#e/' + ACTIVO + '/')) return;
    let G; try { G = partesDe(JSON.parse(s)); } catch (e) { return; }
    const c = 'p/' + ACTIVO; if (G[c] !== undefined && G[c] !== SABIDO[c] && partesDe(EST)[c] === SABIDO[c]) location.reload();
  }
  addEventListener('focus', ponerseAlDia); addEventListener('pageshow', ponerseAlDia);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') ponerseAlDia(); });
  // 3.90 · La marca de acuarela y «Mis pinturas» son de la caja de pinturas, para toda la app (Ajustes), no de cada colección
  if (typeof CAJA !== 'undefined') CAJA.enlazar(EST);
  // 3.42 · «Mi primera obra» (portada): la obra se abre en la pestaña «Paso a paso»
  // 3.51 · …y como obra para colgar (la hoja, el corte y el marco mandan), para que no ofrezca «Hacer una obra para colgar» dentro de la propia obra
  let caminoObra1 = /[?&]camino\b/.test(location.search);
  if (/[?&]camino\b/.test(location.search)) { EST.pestObra = 'camino'; try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { } }
  // Resumen para la portada de Mosaicos (3.2): el último dibujo abierto y lo hecho en cada colección, con su nombre,
  // para «Seguir donde lo dejaste» y «Mis dibujos» de todas las colecciones juntas
  const RESUMEN = 'mosaicos-colecciones-v1';
  const leerResumen = () => { try { const r = JSON.parse(localStorage.getItem(RESUMEN) || '{}'); return r && typeof r === 'object' ? r : {}; } catch (e) { return {}; } };
  function resumir(ultimo) {
    const R = leerResumen(); R.dib = R.dib || {};
    // 6.7 · Cada dibujo lleva las etapas hechas (et) y cuántas tiene (n): «Mis dibujos» cuenta lo mismo que las etapas.
    // Antes solo miraba trazada, pintado y en papel, y el «Hecho» del pie de Trazar no lo apuntaba (salía «Todavía no has trazado…»).
    R.dib[COL.pagina] = PATS.filter(p => EST.p[p.id]).map(p => { const s = EST.p[p.id], HE0 = etapasHechas(p), HE = Object.assign({}, HE0, { papel: HE0.papel || HE0.cricut }), L = listaEtapas(p).map(([k]) => k).filter(k => k !== 'cricut'), et = L.filter(k => HE[k]); return { id: p.id, nombre: p.nombre, col: HE.pintado, traz: HE.trazar, pap: HE.papel, et, n: L.length, sig: (L.slice(Math.max(...L.map((k, i) => HE[k] ? i : -1)) + 1).find(k => !HE[k])) || L.find(k => !HE[k]) || (SENC ? 'colorear' : 'obra'),   /* la que sigue a la última hecha */ ...(s.versiones && s.versiones.length ? { ver: s.versiones.length + 1 } : {}) }; }).filter(x => x.col || x.et.some(k => k !== 'proyecto') || (EST.p[x.id].hechoEt || {}).proyecto || x.ver);   // 6.3: y cuántas versiones tiene
    clearTimeout(resumir.t); resumir.t = setTimeout(guardarMini, 1500);
    if (ultimo) R.ultimo = Object.assign({ pag: COL.pagina, coleccion: COL.nombre, t: Date.now() }, ultimo);
    try { localStorage.setItem(RESUMEN, JSON.stringify(R)); } catch (e) { }
  }
  const guardar = () => { anotarPuntos(); recoger(); store.set(COL.clave, EST); if (crudo() !== SABIDO_S) { SABIDO_S = crudo(); try { SABIDO = partesDe(JSON.parse(SABIDO_S || '{}')); } catch (e) { } } resumir(); };
  // 4.0 · Los colores se guardan también por un punto de dentro de cada pieza pintada (st.ptos: { número: [x, y] }). Si una versión
  // nueva calcula las piezas de otra forma (más, menos o en otro orden, como pasó en Fez y Sultán Hasán), al abrir el dibujo cada
  // color vuelve a la pieza que contiene su punto. Así no hace falta una migración a medida para cada patrón.
  const CARAS_YA = new Map(), REVISADO = new Set(); let ACTIVO = null;
  const carasDe = id => { if (!CARAS_YA.has(id)) { try { CARAS_YA.set(id, CARAS.calcular(porId(id)).caras); } catch (e) { CARAS_YA.set(id, null); } } return CARAS_YA.get(id); };
  const r4 = x => Math.round(x * 1e4) / 1e4;
  function anotarPuntos() {
    const id = ACTIVO, st = id && EST.p[id]; if (!st || !REVISADO.has(id)) return;
    const col = st.colores || {}, K = Object.keys(col); if (!K.length) { delete st.ptos; return; }
    const C = carasDe(id); if (!C) return; const P = st.ptos || (st.ptos = {});
    for (const k of Object.keys(P)) if (col[k] == null) delete P[k];
    for (const k of K) if (!P[k] && C[+k]) { const q = CARAS.puntoDentro(C[+k].v, C[+k].c); P[k] = [r4(q.x), r4(q.y)]; }
  }
  function porPuntos(id, st) {
    if (!String(location.hash).startsWith('#e/' + id + '/')) return st;   // solo con el dibujo abierto (en las listas no se calculan piezas)
    ACTIVO = id; if (REVISADO.has(id)) return st; REVISADO.add(id);
    const P = st.ptos, col = st.colores || {}; if (!P || !Object.keys(col).length) return st;
    const C = carasDe(id); if (!C) return st;
    const dentro = (i, q) => C[i] && CARAS.dentroPoli(C[i].v, q);
    if (Object.entries(P).every(([k, [x, y]]) => dentro(+k, { x, y }))) return st;   // las piezas no han cambiado
    const nuevos = {}, ptos = {};
    for (const [k, c] of Object.entries(col)) {
      const pt = P[k]; if (!pt) continue;
      const q = { x: pt[0], y: pt[1] }, j = C.findIndex(cr => CARAS.dentroPoli(cr.v, q));
      if (j >= 0) { nuevos[j] = c; ptos[j] = pt; }
    }
    if (st.colorAuto === JSON.stringify(col)) st.colorAuto = JSON.stringify(nuevos);
    st.colores = nuevos; st.ptos = ptos; setTimeout(guardar, 0);
    return st;
  }
  const PATS = window.PATS = COL.patrones;
  const porId = id => PATS.find(p => p.id === id);
  const suelto = p => !p.rep;
  // Lo guardado con el motor de Estrellas (3.0 y antes): columnas × filas de Teselar y los colores de las losetas,
  // que antes se partían por el borde de la loseta y ahora son las figuras enteras (cada color va a la figura que lo tenía)
  function migrar(id, st) {
    const pat = porId(id); if (!pat || !pat.viejo || st.carasV2) return st;
    if (pat.carasLoseta) { st.carasV2 = true; if (st.tes && !st.tsC) { st.tsC = st.tes.c; st.tsF = st.tes.r; } guardar(); return st; }
    st.carasV2 = true;
    if (st.tes && !st.tsC) { st.tsC = st.tes.c; st.tsF = st.tes.r; }
    const viejos = st.colores || {};
    if (Object.keys(viejos).length) {
      try {
        const V = CARAS1.calcular(pat.viejo).caras, { caras } = CARAS.calcular(pat), D = CARAS.desplazamientos(pat, 4), nuevos = {};
        caras.forEach((c, i) => { for (const d of D) { const q = GEO.add(c.c, d), j = V.findIndex(x => CARAS.dentroPoli(x.v, q)); if (j >= 0) { if (viejos[j] != null) nuevos[i] = viejos[j]; break; } } });
        st.coloresV1 = viejos; st.colores = nuevos;
      } catch (e) { st.coloresV1 = viejos; st.colores = {}; }
    }
    guardar(); return st;
  }
  // En Fez se cierran los cruces: cada pieza nueva hereda el color del recinto antiguo que la cubría.
  // 3.83 · Otra vez (carasFez2): los tramos que acaban en el borde del hexágono ya lo parten, y algunas piezas se dividen en dos.
  function heredar(st, antiguas, id = 'fez') {
    const colores = st.colores || {};
    if (!Object.keys(colores).length) return;
    const { caras } = CARAS.calcular(porId(id)), nuevos = {};
    caras.forEach((c, i) => {
      const q = CARAS.puntoDentro(c.v, c.c), j = antiguas.findIndex(a => CARAS.dentroPoli(a.v, q));
      if (colores[j] != null) nuevos[i] = colores[j];
    });
    if (st.colorAuto === JSON.stringify(colores)) st.colorAuto = JSON.stringify(nuevos);
    st.colores = nuevos;
  }
  function migrarFez(st) {
    if (st.carasFez && st.carasFez2) return st;
    const pat = porId('fez');
    if (!st.carasFez) heredar(st, CARAS1.calcular(pat, 1e-7, false).caras);
    else heredar(st, CARAS1.calcular(pat, undefined, false).caras);
    st.carasFez = st.carasFez2 = true;
    guardar();
    return st;
  }
  // 3.84 · Sultán Hasán: las piezas se calculan con la tolerancia que piden sus extremos (antes salían seis triángulos de nada y seis piezas
  // que eran dos mitades fundidas). Cada pieza nueva hereda el color de la que la cubría. Si algún número de pieza guardado pasa de 42 es que
  // se pintó con la 3.83 (49 piezas); si no, con la 3.82 o antes (43, sin partir los tramos).
  function migrarHasan(st) {
    if (st.carasHasan) return st;
    const pat = porId('cairo-hasan'), nums = Object.keys(st.colores || {}).map(Number);
    if (nums.length) heredar(st, CARAS1.calcular(pat, 1e-7, nums.some(n => n > 42)).caras, 'cairo-hasan');
    st.carasHasan = true;
    guardar();
    return st;
  }
  // 3.14 · Los alicatados del motor común toman los colores que ya tenías en Mosaicos (laceria-estado-v2), una vez:
  // cada pieza, el color de su tipo; y la cinta y el contorno
  function deMosaicos(id, st) {
    if (!COL.deMosaicos || st.deMosaicos) return st; st.deMosaicos = true;
    const pat = porId(id); let g = null; try { g = (JSON.parse(localStorage.getItem('laceria-estado-v2') || '{}').p || {})[id]; } catch (e) { }
    // Solo si en Mosaicos se pintó algo (no los colores de partida del alicatado)
    const igual = (a, b) => String(a || '').toLowerCase() === String(b || '').toLowerCase(), D = pat && pat.defPal;
    const dePartida = g && D && Array.isArray(g.cols) && g.cols.every((c, i) => igual(c, D.cols[i])) && igual(g.ribbon, D.ribbon) && (!g.outline || !D.outline || igual(g.outline, D.outline));
    if (pat && g && Array.isArray(g.cols) && !dePartida && !Object.keys(st.colores || {}).length) {
      const { caras } = CARAS.calcular(pat); st.colores = {}; caras.forEach((c, i) => { if (g.cols[c.g]) st.colores[i] = g.cols[c.g]; });
      if (pat.cinta && (g.ribbon || g.outline)) st.cintaUsr = { rib: g.ribbon, out: g.outline, tipos: pat.cintas ? pat.cintaIdx.map(k => g.cols[k] || g.ribbon) : null };
    }
    setTimeout(guardar, 0); return st;
  }
  const PP = id => {
    const st = EST.p[id] ? migrar(id, EST.p[id]) : (EST.p[id] = { paso: 0, colores: {}, lineas: 'tinta', carasV2: true });
    return porPuntos(id, deMosaicos(id, COL.pagina === 'estrellas.html' ? (id === 'fez' ? migrarFez(st) : id === 'cairo-hasan' ? migrarHasan(st) : st) : st));
  };
  const DIF = ['', 'Fácil', 'Media', 'Difícil'], PUN = ['', '●○○', '●●○', '●●●'];
  // Lo común de las apps de dibujo (src/dibujo, el kit de dibujo)
  const { REDUCIR, TACTIL, esc, cm, anunciar, f, el, tintaFinal, fijar } = DIBUJO;
  // Las letras de un paso: en Rosetas solo se ven en ese paso; en Estrellas, también en los siguientes
  const capasDe = (pasos, i, o) => DIBUJO.capasDe(pasos, i, Object.assign({ rotulosAntes: !!COL.rotulosAntes }, o));
  window[COL.global] = { ocupado: () => false };

  // ---------- Dibujo en SVG ----------
  const vb = h => `${f(-h)} ${f(-h)} ${f(2 * h)} ${f(2 * h)}`;
  const VB = vb(1.17);
  const vistaDe = p => suelto(p) ? 1.17 : p.vista;
  // Borde de un rosetón suelto: la circunferencia (o el hexágono, si el libro lo dibuja así)
  const bordeSVG = (p, attrs) => p.borde && p.borde.length ? `<polygon points="${p.borde.map(q => f(q.x) + ',' + f(-q.y)).join(' ')}" ${attrs}/>` : `<circle cx="0" cy="0" r="1" ${attrs}/>`;
  // Mosaico: la tinta de la pieza repetida alrededor (solo lo que cae en la vista de ±h)
  const dentro = (q, h) => Math.abs(q.x) <= h && Math.abs(q.y) <= h;
  // 3.52 · Lo que se aleja del centro una figura de la pieza de referencia (el paralelogramo de v1 y v2): con piezas reflejadas
  // de bloque alargado (Bayt Kritliya, 4 × 2), sin esto quedaban huecos en el borde de las miniaturas
  const alcRep = pat => { const r = pat.rep; if (!r || !r.v1 || !r.v2) return 0; return Math.max(GEO.len(GEO.add(r.v1, r.v2)), GEO.len(GEO.sub(r.v1, r.v2))) / 2; };
  const cajaVe = (c, h) => c[1] >= -h && c[0] <= h && c[3] >= -h && c[2] <= h;
  // Giro del mosaico (1.12): grados en sentido contrario a las agujas del reloj; vale para Teselar, Colorear y la plantilla del mosaico
  // 3.22 · «Empezar por la obra»: con st.plan === 'obra', la hoja, el corte y el tamaño de la pieza salen de la obra (obraGeo) en todas las etapas
  const planObra = pat => PP(pat.id).plan === 'obra';
  const giroDe = pat => { const g = +PP(pat.id).giroMos || 0; return ((g % 360) + 540) % 360 - 180; };
  const girar = (p, g) => { if (!g) return p; const c = Math.cos(g * GEO.R), s = Math.sin(g * GEO.R); return GEO.P(c * p.x - s * p.y, s * p.x + c * p.y); };
  const gGiro = (g, x) => g ? `<g transform="rotate(${+(-g).toFixed(4)})">${x}</g>` : x;
  // Otra forma con la que se repite el mosaico (3.7), de dos piezas: el rectángulo, si las filas van al tresbolillo
  // (así se repite en filas y columnas rectas), o el cuadrado (o rombo) en punta, si la red es de filas y columnas
  function formaDoble(pat) {
    if (!pat.rep || pat.rep.copias) return null;
    const { v1, v2 } = pat.rep, d = GEO.dot(v1, v2), k = GEO.crs(v1, v2);
    const ij = t => [Math.round(GEO.crs(t, v2) / k), Math.round(GEO.crs(v1, t) / k)];
    const rect = (a, w, par) => ({ tipo: 'rect', A: a, B: w, en: t => ij(t)[par] % 2 === 0, celda: c => [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([x, y]) => GEO.add(c, GEO.add(GEO.mul(a, x / 2), GEO.mul(w, y / 2)))),
      nombre: 'El rectángulo (dos piezas)', uno: 'Un rectángulo', plural: 'rectángulos',
      texto: 'Un rectángulo con una pieza entera en el centro y un cuarto de otras cuatro en las esquinas: cabe lo mismo que en dos piezas y se repite desplazándolo en filas y columnas rectas, sin tresbolillo. Es la forma más cómoda para encajar el mosaico en una hoja.' });
    if (Math.abs(d) < 1e-9) {
      const cu = Math.abs(GEO.len(v1) - GEO.len(v2)) < 1e-9, n = cu ? 'cuadrado en punta' : 'rombo';
      return { tipo: 'punta', A: GEO.add(v1, v2), B: GEO.sub(v1, v2), en: t => { const [i, j] = ij(t); return (i + j) % 2 === 0; }, celda: c => [GEO.add(c, v1), GEO.add(c, v2), GEO.sub(c, v1), GEO.sub(c, v2)],
        nombre: `El ${n} (dos piezas)`, uno: `Un ${n}`, plural: cu ? 'cuadrados en punta' : 'rombos',
        texto: `${cu ? 'Un cuadrado girado 45°' : 'Un rombo'}, con una pieza entera en el centro y un cuarto de las cuatro vecinas en las puntas: cabe lo mismo que en dos piezas y se repite desplazándolo en diagonal, sin girarlo. Sirve para componer el mosaico en punta.` };
    }
    if (Math.abs(2 * d - GEO.dot(v1, v1)) < 1e-9) return rect(v1, GEO.sub(GEO.mul(v2, 2), v1), 1);
    if (Math.abs(2 * d - GEO.dot(v2, v2)) < 1e-9) return rect(v2, GEO.sub(GEO.mul(v1, 2), v2), 0);
    return null;
  }
  // «¿Por qué se hace así?» (3.7): el del paso, si lo tiene escrito; si no, la razón general de ese tipo de paso
  function porqueDe(pat, i) {
    const p = pat.pasos[i] || {};
    if (p.porque) return p.porque;
    if (p.rep) return '';
    if (p.fin) return suelto(pat) ? '' : 'Las líneas llegan al borde de la pieza en puntos que casan con los de la pieza de al lado: por eso, al repetirla, el dibujo sigue de una a otra sin cortes.';
    if (p.inicio || i === 0) return 'Todo el dibujo sale de esta primera figura y de sus divisiones: cada línea de después va de un cruce a otro. Si las partes no salen iguales, el error se arrastra hasta el final; por eso conviene hacer este paso con calma.';
    if (p.tinta && p.tinta.length) return pat.pasos.slice(0, i).some(q => q.tinta && q.tinta.length)
      ? 'Se repasa otro grupo de tramos, siempre de cruce a cruce: así las puntas acaban justo donde deben y no hay que borrar tinta.'
      : 'Las líneas de lápiz son solo un andamio: el dibujo son los tramos que se repasan. Se repasa por grupos para no perderse entre tantas líneas.';
    if (p.compas && p.compas.length) return 'El compás lleva una medida de un sitio a otro sin usar los números de la regla: la abertura se toma del propio dibujo, y así el trazado vale igual para cualquier tamaño de papel.';
    if (p.cons && p.cons.length) return 'Cada línea pasa por dos cruces que ya están dibujados: no hay que medir ningún ángulo ni ninguna distancia. Los cruces nuevos que deja servirán para los pasos siguientes.';
    return '';
  }
  // «Comprueba antes de seguir» (3.7): lo que se puede mirar con la regla o el compás antes de pasar de paso.
  // La simetría se calcula: se dice solo si todo el lápiz trazado hasta ese paso queda igual al girarlo o reflejarlo.
  function sobre(e, q) {
    const seg = (a, b) => { const d = GEO.sub(b, a), L2 = GEO.dot(d, d) || 1, u = Math.max(0, Math.min(1, GEO.dot(GEO.sub(q, a), d) / L2)); return GEO.dist(q, GEO.add(a, GEO.mul(d, u))) < 1e-5; };
    if (e.t === 'l') return seg(e.a, e.b);
    if (e.t === 'p') return e.v.some((a, k) => (k < e.v.length - 1 || e.z) && seg(a, e.v[(k + 1) % e.v.length]));
    if (e.t === 'c' || e.t === 'k') return Math.abs(GEO.dist(q, e.c) - e.r) < 1e-5;
    return false;
  }
  function muestras(e) {
    const en = (a, b) => [0.2, 0.5, 0.8].map(u => GEO.add(a, GEO.mul(GEO.sub(b, a), u)));
    if (e.t === 'l') return en(e.a, e.b);
    if (e.t === 'p') return e.v.flatMap((a, k) => k < e.v.length - 1 || e.z ? en(a, e.v[(k + 1) % e.v.length]) : []);
    if (e.t === 'c') return [10, 130, 250].map(a => GEO.add(e.c, GEO.pol(e.r, a)));
    if (e.t === 'k') return [0.2, 0.5, 0.8].map(u => GEO.add(e.c, GEO.pol(e.r, e.a1 + (e.a2 - e.a1) * u)));
    return [];
  }
  function simetriaLapiz(pat, i) {
    const E = pat.pasos.slice(0, i + 1).flatMap(p => p.cons || []).filter(e => 'lpc'.includes(e.t) || e.t === 'k');
    if (E.some(e => e.t === 'k')) return null;                      // con arcos sueltos no se asegura
    const pts = E.flatMap(muestras); if (pts.length < 6) return null;
    const vale = m => pts.every(q => { const w = CARAS.aplica(m, q); return E.some(e => sobre(e, w)); });
    const giro = [12, 8, 6, 4, 3, 2].find(n => vale(MODULOS.giro(360 / n)));
    const esp = vale(MODULOS.espejo(90)) ? 'vertical' : vale(MODULOS.espejo(0)) ? 'horizontal' : null;
    return giro || esp ? { giro, esp } : null;
  }
  // 6.2 · Cruces rasantes: en cada cruce marcado del paso (los cuadraditos), el mejor ángulo entre las líneas que pasan por él.
  // Por debajo de 20°, un error pequeño del lápiz mueve mucho el punto (más o menos × 1 / sen θ).
  function rasantes(pat, i) {
    const p = pat.pasos[i] || {}; if (!p.cuadros || !p.cuadros.length || (p.tinta && p.tinta.length)) return null;
    const E = pat.pasos.slice(0, i + 1).flatMap(x => [...(x.cons || []), ...(x.compas || [])]).filter(e => e && 'lpck'.includes(e.t));
    const dir = (e, q) => {
      if (e.t === 'l') return GEO.sub(e.b, e.a);
      if (e.t === 'c' || e.t === 'k') { const r = GEO.sub(q, e.c); return GEO.P(-r.y, r.x); }
      for (let k = 0; k < e.v.length - (e.z ? 0 : 1); k++) { const a = e.v[k], b = e.v[(k + 1) % e.v.length]; if (sobre({ t: 'l', a, b }, q)) return GEO.sub(b, a); }
      return null;
    };
    let n = 0, peor = 90;
    for (const c of p.cuadros) {
      const q = c && c.x != null ? c : c && c.p; if (!q) continue;
      const A = E.filter(e => sobre(e, q)).map(e => dir(e, q)).filter(Boolean).map(d => Math.atan2(d.y, d.x));
      if (A.length < 2) continue;
      let mej = 0; for (const a of A) for (const b of A) { let t = Math.abs(a - b) % Math.PI; t = Math.min(t, Math.PI - t) * 180 / Math.PI; if (t > mej) mej = t; }
      if (mej > 0.5 && mej < 20) { n++; peor = Math.min(peor, mej); }
    }
    return n ? { n, peor } : null;
  }
  if (typeof window !== 'undefined') window.rasantesDe = rasantes;
  function comprobarDe(pat, i) {
    const p = pat.pasos[i] || {}, L = [];
    if (p.fin || p.rep) return L;
    const hayTinta = p.tinta && p.tinta.length, ultTinta = hayTinta && !pat.pasos.slice(i + 1).some(q => q.tinta && q.tinta.length);
    if (p.inicio || i === 0) L.push('Con el compás, comprueba que las partes de la circunferencia son iguales: la misma abertura debe caber justa de una marca a la siguiente, todo alrededor.');
    if (!hayTinta && i > 0 && p.cuadros && p.cuadros.length) L.push(`${p.compas && p.compas.length ? 'El arco o la circunferencia pasa' : 'Cada línea pasa'} justo por el centro de los cruces marcados (los cuadraditos). Si no, repasa el paso anterior antes de seguir.`);
    if (p.compas && p.compas.length && !hayTinta) L.push('No cambies la abertura del compás hasta acabar el paso.');
    { const R = rasantes(pat, i); if (R) { const g = Math.round(R.peor), x = Math.round(1 / Math.sin(R.peor * Math.PI / 180)); L.push(tx(`Cuidado: ${R.n === 1 ? 'uno de los cruces marcados es rasante' : R.n + ' de los cruces marcados son rasantes'}: las líneas se cortan a solo ${g}°. Ahí un error pequeño del lápiz mueve el punto unas ${x} veces más: afila la mina, traza muy fino y pincha el compás justo en el cruce.`, `Careful: ${R.n === 1 ? 'one of the marked crossings is shallow' : R.n + ' of the marked crossings are shallow'}: the lines meet at only ${g}°. There a small pencil error moves the point about ${x} times as much: sharpen the lead, draw very thin and set the compass exactly on the crossing.`)); } }
    if (!hayTinta && i > 0) {
      const S = simetriaLapiz(pat, i), FR = { 12: 'un doceavo de vuelta', 8: 'un octavo de vuelta', 6: 'un sexto de vuelta', 4: 'un cuarto de vuelta', 3: 'un tercio de vuelta', 2: 'media vuelta' };
      if (S && S.giro) L.push(`Gira el papel ${FR[S.giro]}: todo lo trazado a lápiz hasta aquí debe verse igual.`);
      else if (S && S.esp) L.push(`Dobla el papel (o míralo) por la línea ${S.esp} del centro: las dos mitades de lo trazado deben casar.`);
    }
    if (hayTinta) L.push('Cada tramo de rotulador empieza y acaba en un cruce, nunca a mitad de una línea.');
    if (ultTinta) L.push('Antes de borrar el lápiz, compara con el compás dos puntas iguales del dibujo: deben medir lo mismo.');
    return L;
  }
  const cajaPts = pts => { const xs = pts.map(p => p.x), ys = pts.map(p => p.y); return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; };
  // Control «Girar el mosaico»: de 15° en 15° y un cuarto de vuelta de golpe
  const controlGiro = id => `<div class="ex-rep giro" id="${id}">
      <div><span id="${id}-l">Girar el mosaico</span><div class="paso"><button data-g="-15" aria-label="Girar 15° a la izquierda">−</button><output id="${id}-v" aria-labelledby="${id}-l" aria-live="polite"></output><button data-g="15" aria-label="Girar 15° a la derecha">+</button><button data-g="90" class="g90">↻ 90°</button><button data-g="0">Recto</button></div></div>
    </div>`;
  const textoGiro = g => g ? `${Math.abs(g)}° a la ${g > 0 ? 'izquierda' : 'derecha'}` : 'recto';
  function enlazarGiro(id, pat, alCambiar) {
    const st = PP(pat.id), pon = () => { $(id + '-v').textContent = giroDe(pat) ? giroDe(pat) * -1 + '°' : '0°'; };
    $(id).onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; const d = +b.dataset.g; st.giroMos = d === 0 ? 0 : giroDe(pat) - d; st.giroMos = ((st.giroMos % 360) + 540) % 360 - 180; guardar(); pon(); alCambiar(); };
    pon();
  }
  // 3.38 · Rectas de una vista en un solo trazo (en vez de un <line> cada una)
  const segR = (rr, p1, p2) => { rr.push('M' + f(p1.x) + ' ' + f(-p1.y) + 'L' + f(p2.x) + ' ' + f(-p2.y)); };
  const pathR = (rr, cls) => rr.length ? `<path class="${cls}" d="${rr.join('')}"/>` : '';
  function mosaico(pat, h, o) {
    o = o || {};
    const segs = CARAS.motivo(pat), bs = CARAS.bordes(pat), D = CARAS.desplazamientos(pat, h * 1.5 + 1.5 + alcRep(pat)), M = GEO.mapE;
    if (o.giro) h *= Math.SQRT2;
    h += o.pad || 0;
    let t = '', b = ''; const lados = new Set(), rectas = {};
    for (const d of D) {
      const mueve = q => GEO.add(q, d), ve = segs.filter(([a, c]) => cajaVe([Math.min(a.x, c.x) + d.x, Math.max(a.x, c.x) + d.x, Math.min(a.y, c.y) + d.y, Math.max(a.y, c.y) + d.y], h));
      if (!ve.length) continue;
      const cls = o.resaltar && (d.x || d.y) ? 't1' + (o.anim ? ' nuevo' : '') : 't0', ex = o.anim && cls !== 't0' && !REDUCIR.matches ? ' pathLength="1"' : '';
      // 3.38 · Las rectas, en un solo trazo por clase (antes un <line> cada una: con una obra grande eran más de cien mil y Safari cerraba la página)
      for (const [a, c] of ve) {
        if (ex) { t += el(GEO.seg(mueve(a), mueve(c)), cls, ex); continue; }
        const p1 = mueve(a), p2 = mueve(c); (rectas[cls] = rectas[cls] || []).push('M' + f(p1.x) + ' ' + f(-p1.y) + 'L' + f(p2.x) + ' ' + f(-p2.y));
      }
      if (o.bordes) bs.forEach(x => x.v.forEach((p, k) => {
        // cada lado, una sola vez y siempre en el mismo sentido: así dos losetas vecinas no pisan sus rayas (3.8)
        let p1 = mueve(p), p2 = mueve(x.v[(k + 1) % x.v.length]); if (p1.x > p2.x + 1e-9 || (Math.abs(p1.x - p2.x) <= 1e-9 && p1.y > p2.y)) [p1, p2] = [p2, p1];
        const kk = f(p1.x) + ',' + f(p1.y) + ',' + f(p2.x) + ',' + f(p2.y); if (!lados.has(kk)) { lados.add(kk); b += el(GEO.seg(p1, p2), 'borde'); }
      }));
    }
    return b + Object.keys(rectas).map(k => `<path class="${k}" d="${rectas[k].join('')}"/>`).join('') + t;
  }
  // 7.2.2 · Los dobleces de la cinta, en ángulo vivo como en el libro (antes, redondeados por fuera y en punta por dentro): cada línea va por su
  // lado, así que en cada doblez se añade un trazo con sus dos brazos, y los trazos acaban a escuadra (--cap y --jun, en coleccion.css)
  const VIVA = ';--cap:butt;--jun:miter', doblesCache = new WeakMap(), vivaDe = pat => pat.cruces && pat.cruces.length ? VIVA : '';
  function dobleces(pat) {
    if (doblesCache.has(pat)) return doblesCache.get(pat);
    const { v1, v2 } = pat.rep, k = q => q.x.toFixed(5) + ',' + q.y.toFixed(5), N = new Map(), largo = 2 * (pat.cinta.w + 2 * (pat.cinta.o || 0));
    for (const e of pat.pasos[0].tinta || []) for (const [a0, b0] of CARAS.segsDe(e)) for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) {
      const d = GEO.add(GEO.mul(v1, i), GEO.mul(v2, j)), a = GEO.add(a0, d), b = GEO.add(b0, d);
      for (const [p, q] of [[a, b], [b, a]]) { const u = GEO.sub(q, p), L = GEO.len(u); if (L < 1e-6) continue; const c = k(GEO.P(p.x + 0, p.y + 0)).replace(/-0\.00000/g, '0.00000'); (N.get(c) || N.set(c, { p, u: [] }).get(c)).u.push({ v: GEO.mul(u, 1 / L), L, ct: e.ct }); }
    }
    // dónde cae p en la pieza (de −½ a ½, sin repetir el borde)
    const S = GEO.crs(v1, v2), dentro = p => [GEO.crs(p, v2) / S, GEO.crs(v1, p) / S].every(t => t >= -0.5 - 1e-6 && t < 0.5 - 1e-6), out = [];
    for (const { p, u } of N.values()) {
      if (!dentro(p)) continue;
      const R = u.filter((x, i) => u.findIndex(y => GEO.dist(x.v, y.v) < 1e-4) === i); if (R.length !== 2 || Math.abs(GEO.crs(R[0].v, R[1].v)) < 1e-4) continue;
      const [a, b] = R.map(x => GEO.add(p, GEO.mul(x.v, Math.min(x.L, largo)))); out.push({ v: [a, p, b], ct: R[0].ct });
    }
    doblesCache.set(pat, out); return out;
  }
  // ct: solo los de ese color de cinta (-1, los que no tienen)
  function doblecesSVG(pat, D, ve, ct) {
    let s = ''; if (vivaDe(pat)) for (const d of D) for (const x of dobleces(pat)) { if (ct != null && (x.ct == null ? -1 : x.ct) !== ct) continue; const p = GEO.add(x.v[1], d); if (ve && !ve(p)) continue; s += 'M' + x.v.map(q => f(q.x + d.x) + ' ' + f(-(q.y + d.y))).join('L'); }
    return s ? `<path class="t0" d="${s}"/>` : '';
  }
  function capas(pat, i, o) { return capasDe(pat.pasos, i, o); }
  const nombrePieza = pat => ({ 'hexágono': 'el hexágono', cuadrado: 'el cuadrado', 'rectángulo': 'el rectángulo' }[pat.pieza] || 'la pieza');
  const miniCache = {};
  // Miniatura de líneas (se pinta al momento; la portada de color la usa siempre)
  function miniLineas(pat) {
    if (!miniCache[pat.id] && suelto(pat)) miniCache[pat.id] = `<svg class="dib" viewBox="${VB}" aria-hidden="true" style="--d-tinta:currentColor">${bordeSVG(pat, 'fill="none" stroke="var(--line)" stroke-width="1" vector-effect="non-scaling-stroke"')}${tintaFinal(pat).replace(/class="t0"/g, 'class="t0" style="stroke-width:1.6"')}</svg>`;
    // 4.3.3 · pat.miniR: cuánto mosaico se ve en la miniatura (1,6 por defecto). En las piezas con muchas líneas (Doce del imán Bujari,
    // Doce y seis de Al-Rifa'i, Cuatro del Magreb) 1,6 daba una mancha; con menos se reconoce la estrella del centro.
    // pat.miniC: centro del icono (en coordenadas del dibujo, y hacia abajo como en el SVG), para que caiga en una estrella.
    const mr = pat.miniR || 1.6, mc = pat.miniC || [0, 0], vbm = `${f(mc[0] - mr)} ${f(mc[1] - mr)} ${f(2 * mr)} ${f(2 * mr)}`;
    if (!miniCache[pat.id]) miniCache[pat.id] = `<svg class="dib" viewBox="${vbm}" aria-hidden="true" style="--d-tinta:currentColor">${mosaico(pat, mr + Math.hypot(mc[0], mc[1])).replace(/class="t0"/g, 'class="t0" style="stroke-width:1.4"')}</svg>`;
    return miniCache[pat.id];
  }
  // Miniatura rellena (3.8): las piezas se rellenan por familias en claro y oscuro (la familia de piezas más grandes, clara; las demás,
  // cada vez más oscuras), para que el patrón se lea sin depender del color; los alicatados, con los colores de su zócalo y un solo módulo.
  const llenaCache = {};
  const areaCara = c => Math.abs(c.v.reduce((a, p, k) => { const q = c.v[(k + 1) % c.v.length]; return a + p.x * q.y - q.x * p.y; }, 0)) / 2;
  function miniLlena(pat) {
    if (llenaCache[pat.id]) return llenaCache[pat.id];
    const { caras } = CARAS.calcular(pat), pal = pat.propias && pat.propias[0], PG = pal && pal.porGrupo;
    const A = {}; caras.forEach(c => { const g = c.g || 0; A[g] = Math.max(A[g] || 0, areaCara(c)); });
    const tono = {}; Object.keys(A).sort((a, b) => A[b] - A[a]).forEach((g, k) => tono[g] = k % 4);
    const rell = c => PG ? `fill="${PG[c.g || 0] || PG[0]}"` : `class="mf${tono[c.g || 0]}"`;
    const camino = (c, d) => `<path ${rell(c)} d="M${c.v.map(p => f(p.x + d.x) + ' ' + f(-(p.y + d.y))).join('L')}Z"/>`;
    let r;
    if (suelto(pat)) r = { vb: VB, cuerpo: caras.map(c => camino(c, { x: 0, y: 0 })).join('') + bordeSVG(pat, 'fill="none" stroke="var(--line)" stroke-width="1" vector-effect="non-scaling-stroke"') + tintaFinal(pat).replace(/class="t0"/g, 'class="t0" style="stroke-width:1.5"') };
    else {
      // 4.4: también la miniatura pintada respeta pat.miniR y pat.miniC (4.3.3), como la de líneas
      const mr = pat.cinta ? 1 : (pat.miniR || 1.6), mc = pat.miniC || [0, 0], h = mr + Math.hypot(mc[0], mc[1]), D = CARAS.desplazamientos(pat, h * 1.5 + 1.5 + alcRep(pat)); let o = '';
      for (const d of D) for (const c of caras) if (cajaVe([c.caja[0] + d.x, c.caja[1] + d.x, c.caja[2] + d.y, c.caja[3] + d.y], h)) o += camino(c, d);
      const m = mosaico(pat, h) + (pat.cinta ? doblecesSVG(pat, D) : '');
      if (pat.cinta) o += (pat.cinta.o ? `<g class="cinta-g" style="--d-tinta:${pal ? pal.contorno : '#1f1d1a'};--cw:${f(pat.cinta.w + 2 * pat.cinta.o)}${vivaDe(pat)}">${m}</g>` : '') + `<g class="cinta-g" style="--d-tinta:${pal ? pal.cinta : '#ffffff'};--cw:${f(pat.cinta.w)}${vivaDe(pat)}">${m}</g>`;
      else o += m.replace(/class="t0"/g, 'class="t0" style="stroke-width:1.2"');
      r = { vb: (pat.miniR || pat.miniC) && !pat.cinta ? `${f(mc[0] - mr)} ${f(mc[1] - mr)} ${f(2 * mr)} ${f(2 * mr)}` : vb(mr), cuerpo: o };
    }
    return llenaCache[pat.id] = r;
  }
  // 6.7 · Miniatura con tus colores para «Mis dibujos» de la portada: solo las piezas, rellenas con tus colores y con un borde fino
  // (sin estilos de esta página, para que se vea igual en index.html). Se guarda aparte (mosaicos-minis-v1), la del último dibujo tocado.
  const MINIS = 'mosaicos-minis-v1';
  function guardarMini() {
    const id = ACTIVO, pat = id && porId(id), st = pat && EST.p[id]; if (!st) return;
    let M = {}; try { M = JSON.parse(localStorage.getItem(MINIS) || '{}') || {}; } catch (e) { }
    const k = COL.pagina + '|' + id, col = st.colores || {};
    if (!Object.keys(col).length || JSON.stringify(col) === st.colorAuto) { if (M[k]) { delete M[k]; try { localStorage.setItem(MINIS, JSON.stringify(M)); } catch (e) { } } return; }
    try {
      const { caras } = CARAS.calcular(pat), pap = '#f6f1e7', rell = i => col[i] || pap;
      const camino = (c, i, d) => `<path fill="${rell(i)}" d="M${c.v.map(p => f(p.x + d.x) + ' ' + f(-(p.y + d.y))).join('L')}Z"/>`;
      let o = '', v;
      if (suelto(pat)) { o = caras.map((c, i) => camino(c, i, { x: 0, y: 0 })).join(''); v = VB; }
      else {
        const mr = pat.miniR || 1.6, mc = pat.miniC || [0, 0], h = mr + Math.hypot(mc[0], mc[1]), D = CARAS.desplazamientos(pat, h * 1.5 + 1.5 + alcRep(pat));
        for (const d of D) caras.forEach((c, i) => { if (cajaVe([c.caja[0] + d.x, c.caja[1] + d.x, c.caja[2] + d.y, c.caja[3] + d.y], h)) o += camino(c, i, d); });
        v = `${f(mc[0] - mr)} ${f(mc[1] - mr)} ${f(2 * mr)} ${f(2 * mr)}`;
      }
      const svg = `<svg viewBox="${v}" aria-hidden="true" focusable="false"><g stroke="#2b2722" stroke-width="1" vector-effect="non-scaling-stroke" stroke-linejoin="round">${o.replace(/<path /g, '<path vector-effect="non-scaling-stroke" ')}</g></svg>`;
      if (svg.length > 60000) return;   // las muy grandes, con el icono de la colección
      M[k] = svg; const K = Object.keys(M); if (K.length > 24) delete M[K[0]];
      localStorage.setItem(MINIS, JSON.stringify(M));
    } catch (e) { }
  }
  // 3.51: en Estrellas y Rosetas (COL.miniTinta) la miniatura es «tinta sobre papel»: solo las líneas, finas y oscuras, sin relleno
  function mini(pat) {
    if (COL.miniTinta) return miniLineas(pat).replace('class="dib"', 'class="dib mini-tinta"').replace(/stroke-width:1\.[46]/g, 'stroke-width:1.35');
    const m = llenaCache[pat.id];
    return m ? `<svg class="dib" viewBox="${m.vb}" aria-hidden="true" style="--d-tinta:currentColor">${m.cuerpo}</svg>` : miniLineas(pat).replace('class="dib"', `class="dib" data-mini="${pat.id}"`);
  }
  // Las miniaturas salen primero en líneas y se rellenan después, de una en una, para no parar la lista
  function llenarMinis() {
    const cola = [...main.querySelectorAll('svg[data-mini]')];
    const sig = () => {
      const s = cola.shift(); if (!s) return;
      if (s.isConnected) { try { const m = miniLlena(porId(s.dataset.mini)); s.setAttribute('viewBox', m.vb); s.innerHTML = m.cuerpo; } catch (e) { } s.removeAttribute('data-mini'); }
      setTimeout(sig, 0);
    };
    setTimeout(sig, 30);
  }

  // ---------- Cabecera y rutas ----------
  const cab = $('cab');
  try { new ResizeObserver(() => document.documentElement.style.setProperty('--cab', cab.offsetHeight + 'px')).observe(cab); } catch (e) { }
  function cabecera(volver) {
    $('volver').hidden = !volver; $('marca').hidden = !!volver; $('a-col').hidden = !!volver; if ($('btn-casa')) $('btn-casa').hidden = !volver;
    if (volver) { $('volver-t').textContent = volver.t; $('volver-sr').textContent = ''; $('volver').setAttribute('aria-label', 'Volver a ' + volver.t); $('volver').onclick = () => { if (volver.url) location.href = volver.url; else location.hash = volver.h; }; }
  }
  function ruta() {
    // 3.27: también con el nombre que se ve en la pestaña (calcar, pintar, tu-papel); una dirección que no existe ya no abre la lista antigua
    const ALIAS = { calcar: 'papel', pintar: 'colorear', 'tu-papel': 'proyecto', papelTu: 'proyecto', trazado: 'trazar', teselado: 'teselar' };
    const h0 = location.hash.replace(/^#/, ''), h = h0.replace(/^(e\/[\w-]+\/)([\w-]+)$/, (x, a, b) => a + (ALIAS[b] || b));
    if (h !== h0) { history.replaceState(null, '', '#' + h); }
    let m = h.match(/^e\/([\w-]+)(?:\/(proyecto|trazar|teselar|colorear|papel|cricut|obra))?$/);   // 7.0: «cricut» es una etapa
    if (!m) { const m2 = h.match(/^e\/([\w-]+)/); if (m2 && porId(m2[1])) { history.replaceState(null, '', '#e/' + m2[1] + '/' + entrada(porId(m2[1]))); m = [h, m2[1], entrada(porId(m2[1]))]; } }
    if (COL.inicioExterno && /^e\//.test(h) && !(m && porId(m[1]))) { location.replace(COL.inicioExterno()); return; }
    if (m && porId(m[1])) verEstrella(porId(m[1]), m[2] === 'teselar' && suelto(porId(m[1])) ? 'trazar' : m[2] || 'trazar'); else verInicio();
    DIBUJO.encendida.aplicar();
    const h1 = main.querySelector('h1'); if (h1) { h1.tabIndex = -1; if (ruta.antes) h1.focus({ preventScroll: true }); }
    ruta.antes = true;
  }
  addEventListener('hashchange', () => { window.scrollTo(0, 0); ruta(); });

  // ---------- Inicio ----------
  function hechos(id) {
    const p = EST.p[id] || {}, o = [];
    if (p.trazada) o.push('✓ Trazada'); if (pintado(id)) o.push('✓ Coloreada'); if (p.enPapel) o.push('✓ En papel');
    return o.length ? `<span class="hechos">${o.map(x => `<span>${x}</span>`).join('')}</span>` : '';
  }
  const pintado = id => { const p = EST.p[id]; return !!(p && p.colores && Object.keys(p.colores).length); };
  // 6.7 · Las listas de Estrellas y Rosetas con la misma barra de abajo que la portada (Colecciones · Mis dibujos · Aprender ·
  // Herramientas); la de los alicatados ya es la de la portada (index.html#alicatados o #alhambra), y alicatados.html lleva allí
  const BARRA_COL = "<nav class=\"barra-inf\" id=\"barra-inf-col\" aria-label=\"Apartados de Mosaicos\"><a href=\"index.html#inicio\" data-ap=\"inicio\" aria-current=\"page\"><svg viewBox=\"0 0 24 24\" width=\"26\" height=\"26\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><rect x=\"3.5\" y=\"3.5\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"13.5\" y=\"3.5\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"3.5\" y=\"13.5\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"13.5\" y=\"13.5\" width=\"7\" height=\"7\" rx=\"1\"/></svg><span>Colecciones</span></a><a href=\"index.html#mis\" data-ap=\"mis\"><svg viewBox=\"0 0 24 24\" width=\"26\" height=\"26\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><rect x=\"3.5\" y=\"4.5\" width=\"17\" height=\"15\" rx=\"1.5\"/><path d=\"M3.5 16l5-5 4 4 3-3 5 5\"/><circle cx=\"15.5\" cy=\"9\" r=\"1.6\"/></svg><span>Mis dibujos</span></a><a href=\"index.html#aprende\" data-ap=\"aprende\"><svg viewBox=\"0 0 24 24\" width=\"26\" height=\"26\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><circle cx=\"12\" cy=\"12\" r=\"8\"/><path d=\"M12 4v8l5.5 3\"/><path d=\"M12 12 6.5 15\"/></svg><span>Aprender</span></a><a href=\"index.html#herramientas\" data-ap=\"herramientas\"><svg viewBox=\"0 0 24 24\" width=\"26\" height=\"26\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M4 20 15 9\"/><path d=\"M14 4.5a4 4 0 0 0 5.5 5.5L17 12.5 11.5 7z\"/><path d=\"M6.5 4v5M4 6.5h5\"/></svg><span>Herramientas</span></a></nav>";
  function barraCol(si) {
    let b = $('barra-inf-col'); if (si && !b) { document.body.insertAdjacentHTML('beforeend', BARRA_COL); b = $('barra-inf-col'); }
    if (b) b.hidden = !si; document.body.classList.toggle('con-barra', !!si);
  }
  function verInicio() {
    if (COL.deMosaicos) { location.replace(EST.libro == 2 ? 'index.html#alhambra' : 'index.html#alicatados'); return; }
    barraCol(true);
    cabecera(null); document.title = COL.nombre + ' · Mosaicos'; pantalla = null; if (SENC) sencSale();
    const u = EST.ultimo && porId(EST.ultimo.id);
    const ETAPA = SENC ? { proyecto: 'Empezar', trazar: 'Trazar', teselar: 'Repetir la pieza', papel: 'Pasar al papel', cricut: 'Pasar al papel', colorear: 'Pintar', obra: 'Fotos y acabado' } : { proyecto: 'Tu papel', trazar: 'Trazar', teselar: 'Repetir la pieza', papel: 'Calcar', colorear: 'Pintar', obra: 'Obra' };
    // Con libros (Estrellas): selector de libro y, en el segundo, los dibujos por niveles
    const LB = COL.libros, libro = LB ? (LB[EST.libro] ? +EST.libro : +Object.keys(LB)[0]) : 0;
    const lista = LB ? PATS.filter(p => (p.libro || 1) === libro) : PATS, L = LB ? LB[libro] : COL;
    const grupos = LB && L.niveles ? [1, 2, 3].map(nv => [`Nivel ${nv} · ${DIF[nv]}`, lista.filter(p => p.nivel === nv)]).filter(g => g[1].length) : [[L.h2, EST.ordenLista === 'facil' ? [...lista].sort((a, b) => (a.nivel || a.dificultad || 2) - (b.nivel || b.dificultad || 2)) : lista]];   // 6.7: «De fácil a difícil», como en la portada
    const portada = (!LB && COL.portada && porId(COL.portada)) || lista[0];
    const dif = p => p.nivel ? `<span><span aria-hidden="true">${PUN[p.nivel]}</span> Nivel ${p.nivel} · ${DIF[p.nivel]}</span>` : `<span><span aria-hidden="true">${PUN[p.dificultad]}</span> ${DIF[p.dificultad]}</span>`;
    const forma = p => suelto(p) ? (p.libro === 2 ? 'Rosetón suelto' : `Círculo en ${p.div} partes`) : COL.piezaTxt(p);
    main.innerHTML = `
      <section class="banda"><h1>${esc(COL.titulo || COL.nombre)}</h1><p>${esc(L.corto || L.texto)}</p></section>
      ${u ? `<a class="seguir" href="#e/${u.id}/${EST.ultimo.etapa}">${mini(u)}<span><small>Lo último que abriste aquí</small><b>${esc(u.nombre)}</b> · ${ETAPA[EST.ultimo.etapa] || 'Trazar'}${EST.ultimo.etapa === 'trazar' && PP(u.id).paso ? `, paso ${PP(u.id).paso} de ${u.pasos.length + (u.cintaTrazado && PP(u.id).acabado === 'lazo' ? 2 : 0)}` : ''}</span></a>` : ''}
      ${LB ? `<div class="libros-sel mt" role="group" aria-label="Libro">${Object.keys(LB).map(Number).map(k => `<button data-libro="${k}" aria-pressed="${k === libro}"><span class="lb-n">${LB[k].boton}</span><span class="lb-c">${PATS.filter(p => (p.libro || 1) === k).length} patrones</span></button>`).join('')}</div>` : ''}
      <div class="ops vista-lista" role="group" aria-label="${tx('Ver la lista como', 'Show the list as')}"><button data-vl="lista" aria-pressed="${EST.vistaLista !== 'cuadricula'}">☰ ${tx('Lista', 'List')}</button><button data-vl="cuadricula" aria-pressed="${EST.vistaLista === 'cuadricula'}">▦ ${tx('Cuadrícula', 'Grid')}</button></div>${grupos.length === 1 ? `<div class="ops vista-lista" role="group" aria-label="${tx('Orden', 'Order')}"><button data-ord="libro" aria-pressed="${EST.ordenLista !== 'facil'}">${tx('Orden del libro', 'Book order')}</button><button data-ord="facil" aria-pressed="${EST.ordenLista === 'facil'}">${tx('De fácil a difícil', 'Easy to hard')}</button></div>` : ''}
      ${grupos.map(([tit, gr]) => `<h2${COL.deMosaicos && grupos.length === 1 ? ' class="sr-only"' : ''}>${tit}</h2>
      <ul class="galeria${EST.vistaLista === 'cuadricula' ? ' cuadricula' : ''}">${gr.map(p => `<li><a class="tarjeta" href="#e/${p.id}/${entrada(p)}">${mini(p)}<span><b>${esc(p.nombre)}</b><span class="lugar">${esc(p.lugar)}, ${esc(p.ciudad)}</span>
        <span class="datos">${p.nivel || p.dificultad ? dif(p) : `<span>${esc(forma(p))}</span>`}${p.cintaTrazado ? '<span class="tambien-lazo"><svg class="ic-l" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="9" cy="12" r="5.5"/><path d="M13.2 8.4A5.5 5.5 0 1 1 13.2 15.6"/></svg> También en lazo</span>' : ''}</span>${hechos(p.id)}</span></a></li>`).join('')}</ul>`).join('')}
      ${COL.notaLista ? COL.notaLista(libro, lista) : ''}
      ${typeof HANKIN !== 'undefined' ? `<section class="consejos hk-sec"><h2>Explorar: el ángulo de las estrellas</h2><p class="sobre-col">Con una red de polígonos y un solo ángulo salen familias enteras de estrellas (método de Hankin). Mueve el ángulo y mira cómo se abren o se afilan. En «Tu estrella» eliges las puntas y te la llevas al papel.</p><div class="ops"><button id="btn-hankin">⭐ Explorar el ángulo</button><button id="btn-tu-estrella">✏️ Crea tu estrella</button></div></section>` : ''}
      <section class="consejos"><h2>Antes de empezar</h2>${L.corto ? `<p class="sobre-col">${esc(L.texto)}</p>` : ''}<ul>${COL.consejos(libro)}</ul></section>`;
    // 3.94 · Lista o cuadrícula (como en Zapatos): en cuadrícula, solo el dibujo y el nombre, dos o tres por fila
    main.querySelectorAll('[data-ord]').forEach(b => b.onclick = () => { EST.ordenLista = b.dataset.ord; guardar(); verInicio(); const n = main.querySelector(`[data-ord="${b.dataset.ord}"]`); if (n) n.focus(); });
    main.querySelectorAll('[data-vl]').forEach(b => b.onclick = () => {
      EST.vistaLista = b.dataset.vl; guardar();
      main.querySelectorAll('[data-vl]').forEach(x => x.setAttribute('aria-pressed', x === b));
      main.querySelectorAll('.galeria').forEach(g => g.classList.toggle('cuadricula', b.dataset.vl === 'cuadricula'));
    });
    if ($('btn-hankin')) $('btn-hankin').onclick = () => HANKIN.abrir();
    if ($('btn-tu-estrella')) $('btn-tu-estrella').onclick = () => HANKIN.abrir('tu');
    llenarMinis();
    main.querySelectorAll('[data-libro]').forEach(b => b.onclick = () => { EST.libro = +b.dataset.libro; guardar(); verInicio(); main.querySelector(`[data-libro="${EST.libro}"]`).focus(); });
  }

  // Construcciones de «Aprender a trazar» (Mosaicos) que conviene repasar para este patrón, según cómo se divide su circunferencia
  const REPASO = { 'tri-hex': 'Triángulo y hexágono inscritos', 'cuad-oct-circ': 'Cuadrado y octógono a partir de la circunferencia', 'pent-dec': 'Pentágono y decágono a partir de la circunferencia' };
  function repasoDe(pat) {
    if (COL.deMosaicos) return '';
    const d = pat.div, id = [5, 10].includes(d) ? 'pent-dec' : [4, 8, 16].includes(d) ? 'cuad-oct-circ' : [3, 6, 12].includes(d) ? 'tri-hex' : pat.pieza === 'cuadrado' ? 'cuad-oct-circ' : /hex|tri|rombo/.test(pat.pieza || '') ? 'tri-hex' : null;
    return `<p class="repaso muted" style="margin:10px 0 0">Para repasar en «Aprender a trazar»: ${id ? `<a href="index.html#c/${id}">${REPASO[id]}</a> · ` : ''}<a href="index.html#c/estrellas">Polígonos estrellados y estrellas</a> · <a href="index.html#glosario">Glosario</a></p>`;
  }
  // Al abrir un dibujo desde la lista: «Empezar» si aún no se ha empezado; si no, Trazar (o Teselar en los alicatados, que trazan en Mosaicos)
  // 3.51 · La primera vez, por el dibujo (Trazar), no por las medidas: «Empezar» queda para la obra o para Calcar
  // 6.0 · La primera vez, «1 · Empezar» (allí se decide todo); luego, Trazar (o Empezar si la obra aún no tiene medidas)
  const entrada = p => { const q = EST.p[p.id]; return !q || (q.plan === 'obra' && !q.tam) ? 'proyecto' : 'trazar'; };   // un dibujo ya empezado (con algo guardado) sigue por Trazar
  // ---------- Un patrón ----------
  let pantalla = null, volverObra = null, porEtapas = false;   // porEtapas: se ha cambiado de etapa con los botones de arriba (entonces no sale «Volver a Obra»)
  // 5.4 · La descripción del patrón: abierta la primera vez; luego, plegada en «Sobre este patrón» (se recuerda si se abre)
  function introTrazar(pat) {
    const L = deLibro(pat), t = pat.intro ? esc(pat.intro) : L ? (L.resumen || L.intro) /* 5.0: el texto del libro; 5.4: sin «Es el alicatado de las páginas…», que ya dice la cabecera */ : '';
    if (!t) return '';
    const s = EST.p[pat.id] = EST.p[pat.id] || {}, primera = !s.introVista; s.introVista = 1;
    return primera ? `<p class="intro">${t}</p>` : `<details class="intro-pl" id="intro-pl"${EST.introPlegada === false ? ' open' : ''}><summary>${tx('Sobre este patrón', 'About this pattern')}</summary><p class="intro">${t}</p></details>`;
  }
  // 5.4 · «Quiero dibujar» también en la ficha de cada patrón (la misma lista que el buscador y «Mis dibujos» de la portada)
  const QUIERO_P = { k: 'mosaicos-quiero-v1',
    L() { try { const g = JSON.parse(localStorage.getItem(this.k) || '[]'); return Array.isArray(g) ? g.filter(x => typeof x === 'string') : []; } catch (e) { return []; } },
    tiene(h) { return this.L().includes(h); },
    cambia(h) { const L = this.L(), i = L.indexOf(h); if (i < 0) L.push(h); else L.splice(i, 1); try { localStorage.setItem(this.k, JSON.stringify(L)); } catch (e) { } return i < 0; } };
  const hQuiero = pat => COL.deMosaicos ? '#a/' + pat.id : COL.pagina + '#e/' + pat.id;
  // El marcapáginas, como en el buscador: solo el icono (relleno si está apartado), con su nombre para el lector de pantalla
  const quieroHTML = on => `<svg class="ic-q" viewBox="0 0 24 24" width="24" height="24" fill="${on ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 3h10v18l-5-4-5 4z"/></svg>`;
  const botonQuiero = pat => { const on = QUIERO_P.tiene(hQuiero(pat)); return `<button type="button" class="quiero-pat" id="quiero-pat" aria-pressed="${on}" aria-label="${tx('Quiero dibujar', 'Want to draw')}: ${esc(pat.nombre)}" title="${tx('Quiero dibujar', 'Want to draw')}">${quieroHTML(on)}</button>`; };
  // 3.34 · Con la obra, una línea bajo las etapas dice en cuál estás y cuál sigue; sin ella, un enlace para empezar una obra para colgar
  function progresoObra(pat, etapa, ET) {
    const pr = $('prog'); if (!pr) return;
    const i = ET.findIndex(([k]) => k === etapa), sig = ET[i + 1], nom = { proyecto: tx('Tu papel', 'Your paper'), trazar: tx('Trazar', 'Draw'), teselar: tx('Repetir la pieza', 'Repeat the tile'), papel: tx('Calcar', 'Transfer'), colorear: tx('Pintar', 'Paint'), obra: tx('Obra', 'Artwork') };
    if (SENC && planObra(pat) && i < 0) { pr.textContent = tx('Tu obra para colgar', 'Your artwork to hang') + ' · ' + nombreEtapa(etapa, pat); return; }   // 8.0: Cricut, «Repetir la pieza» y Enmarcar no están entre los cuatro pasos
    if (planObra(pat) && etapa === 'cricut') { pr.textContent = tx('Tu obra para colgar · Cricut, en lugar de Calcar (opcional)', 'Your artwork to hang · Cricut, instead of Transfer (optional)'); return; }
    if (planObra(pat)) { const nET = ET.filter(([k]) => k !== 'cricut').length, ns = sig && (SENC ? sig[1] : nom[sig[0]] || sig[1]); pr.textContent = tx(`Tu obra para colgar · etapa ${numEtapa(ET, etapa)} de ${nET}` + (sig ? ` · siguiente: ${ns}` : ' · es la última'), `Your artwork to hang · stage ${numEtapa(ET, etapa)} of ${nET}` + (sig ? ` · next: ${ns}` : ' · the last one')); return; }
    pr.hidden = true; return;   // 6.0: sin enlace «¿Quieres un cuadro para colgar?» en cada etapa: se elige en «1 · Empezar» (y lo recuerda Terminar)
    pr.innerHTML = `${esc(tx('¿Quieres un cuadro para colgar?', 'Want a work to hang?'))} <a href="#e/${pat.id}/proyecto" id="prog-obra">${esc(tx('Hacer una obra para colgar ›', 'Make an artwork to hang ›'))}</a>`;
    $('prog-obra').onclick = e => { e.preventDefault(); abrirPlanObra(pat); };
  }
  // 3.35 · Etapas ya hechas (llevan ✓ en lugar del número): papel elegido, trazado completo, dibujado en papel y pintado con colores tuyos.
  // En los alicatados, el trazado y «ya lo he dibujado» se apuntan en Mosaicos (mosaicos-hecho-v1).
  // 6.0: Empezar … Terminar (pieza) o Enmarcar (obra). Una sola lista para la página, el pie y «Mis dibujos»
  // 7.0 · Las mismas seis etapas en las cuatro colecciones: Empezar · Trazar · Calcar · Cricut · Pintar · Terminar. Teselar ya solo
  // explicaba (desde la 6.6 no tiene mandos): pasa a ser «Repetir la pieza», dentro de Trazar. La Cricut sale de Calcar y es una etapa:
  // es otra manera de hacer el dibujo, no un método de calcar.
  // 7.3 · La Cricut es otra manera de hacer Calcar: su pestaña no lleva número (lleva «o») y no cuenta para el progreso.
  // Las numeradas son cinco: Empezar · Trazar · Calcar · Pintar · Terminar. En la cuenta, Calcar vale también si se hizo con la Cricut.
  const numEtapa = (ET, k) => k === 'cricut' ? tx('o', 'or') : String(ET.filter(([x]) => x !== 'cricut').findIndex(([x]) => x === k) + 1);
  // 8.0 · Con las pantallas sencillas, cuatro pasos: Empezar · Trazar · Pasar al papel (calcar o Cricut) · Pintar. Terminar (o Enmarcar)
  // sigue existiendo, fuera del camino: se llega por «Más».
  function listaEtapas(pat) { return (SENC ? ['proyecto', 'trazar', 'papel', 'colorear'] : ['proyecto', 'trazar', 'papel', 'cricut', 'colorear', 'obra']).map(k => [k, nombrePaso(k, pat)]); }
  function etapasHechas(pat) {
    const s = EST.p[pat.id] || {}, he = s.hechoEt || {}; let t = !!s.trazada || !!he.trazar, pp = !!s.enPapel || !!he.papel;
    if (COL.deMosaicos) { try { const h = (JSON.parse(localStorage.getItem('mosaicos-hecho-v1') || '{}') || {})[pat.id] || {}; t = t || !!h.t; pp = pp || !!h.p; } catch (e) { } }
    const pintado = (!!(s.colores && Object.keys(s.colores).length) && JSON.stringify(s.colores) !== s.colorAuto) || !!he.colorear;
    return { proyecto: !!(s.tam || s.radioMos || s.plan) || !!he.proyecto, trazar: t, teselar: t, cricut: !!he.cricut, papel: pp, colorear: SENC ? !!he.colorear : pintado, pintado, obra: !!he.obra };
  }
  // 7.0 · Trazar en dos partes: dibujar la pieza (los pasos) y repetirla (lo que antes era la etapa Teselar)
  function subTrazar(pat, etapa) {
    if (suelto(pat) || (etapa !== 'trazar' && etapa !== 'teselar')) return '';
    return `<div class="ops sub-trazar" id="sub-trazar" role="group" aria-label="${tx('Partes de Trazar', 'Parts of Draw')}">${[['trazar', tx('Dibujar la pieza', 'Draw the tile')], ['teselar', tx('Repetir la pieza', 'Repeat the tile')]].map(([k, t]) => `<button type="button" data-sub="${k}" aria-pressed="${k === etapa}">${t}</button>`).join('')}</div>`;
  }
  // 6.7 · Trazar en el iPhone: con un paso abierto, sin la ficha ni la frase de la etapa, el texto justo debajo del dibujo
  // y una barra fija abajo «‹ Anterior · 10 de 20 · Siguiente ›», siempre en el mismo sitio
  const MOVIL_V = matchMedia('(max-width:760px) and (orientation:portrait)');
  const barraFija = () => document.documentElement.classList.contains('tz-en-paso') && MOVIL_V.matches;
  function enPaso(v, cuenta) { document.documentElement.classList.toggle('tz-en-paso', !!v); const n = $('nav-n'); if (n) n.textContent = v ? cuenta : ''; }
  function verEstrella(pat, etapa) {
    enPaso(false); barraCol(false); if (etapa !== 'colorear') coPintar = null;
    if (caminoObra1) { caminoObra1 = false; if (!planObra(pat)) ponerPlan(pat, 'obra');
      if (SENC && etapa === 'obra') { etapa = 'proyecto'; try { history.replaceState(null, '', '#e/' + pat.id + '/proyecto'); } catch (e) { } } }   // 8.1: con las pantallas sencillas, «Mi primera obra» empieza por el primer paso (Enmarcar ya no es un paso)
    // 3.16: la flecha lleva a la colección del dibujo (en los alicatados, a la de Mosaicos: Alcázar o Alhambra), como en Trazar
    let desdeRecorrido = false; try { desdeRecorrido = COL.deMosaicos && sessionStorage.getItem('mosaicos-recorrido') === pat.id; } catch (e) { }
    const mapa = origenMapa(pat.id);
    cabecera(mapa ? { t: tx('Mapa', 'Map'), url: 'index.html' + mapa } : desdeRecorrido ? { t: tx('Recorrido para empezar', 'Getting started'), url: './#recorrido' } : COL.volverA ? COL.volverA(pat) : { t: COL.nombre, h: '#inicio' }); document.title = pat.nombre + ' · ' + (COL.deMosaicos ? 'Mosaicos' : COL.nombre);
    EST.ultimo = { id: pat.id, etapa }; if (COL.libros) EST.libro = pat.libro || 1; guardar();
    resumir({ h: '#e/' + pat.id + '/' + etapa, nombre: pat.nombre, etapa });
    // Orden del trabajo en papel (3.10): elegir la hoja, trazar, teselar con papel vegetal, calcar al papel de acuarela y pintar
    // 5.4 · Si se llega a otra etapa desde Obra (sus botones «Ir ›» o «Planificar el cuadro»), arriba sale «‹ Volver a Obra»
    if (etapa === 'obra' || porEtapas || (pantalla && pantalla !== etapa && pantalla !== 'obra')) volverObra = null; else if (pantalla === 'obra') volverObra = pat.id;
    const ET = listaEtapas(pat), etSel = etapa === 'teselar' ? 'trazar' : SENC && etapa === 'cricut' ? 'papel' : etapa;   // 7.0: «Repetir la pieza» (teselar) es parte de Trazar; 8.0: la Cricut, de «Pasar al papel»
    if (etapa === 'proyecto') { const q = EST.p[pat.id] = EST.p[pat.id] || {}; q.empezado = 1; }
    const HE = etapasHechas(pat); if (SENC) HE.papel = HE.papel || HE.cricut;
    main.innerHTML = `
      <div class="ficha">${mini(pat)}<div><h1>${esc(pat.nombre)}</h1><div class="ficha-fila"><a class="mapa" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(pat.lugar + ', ' + pat.ciudad)}" target="_blank" rel="noopener"><span class="pin" aria-hidden="true"><svg class="ic-l" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg></span><span><u>${esc(pat.lugar)}, ${esc(pat.ciudad)}</u> · ${esc(COL.fechaFicha(pat))}<span class="sr-only"> (${tx('ver en Google Maps', 'see on Google Maps')})</span></span></a></div></div>${botonQuiero(pat)}</div>
      <div class="etapas" role="tablist" aria-label="Etapas">${ET.map(([k, t], i) => `<button role="tab" id="et-${k}" aria-controls="etapa" aria-selected="${k === etSel}" tabindex="${k === etSel ? 0 : -1}" data-et="${k}"${HE[k] ? ' class="hecha"' : ''}><span class="n${k === 'cricut' ? ' n-o' : ''}" aria-hidden="true">${HE[k] ? '✓' : numEtapa(ET, k)}</span>${t}${HE[k] ? `<span class="sr-only"> (${tx('hecha', 'done')})</span>` : ''}</button>`).join('')}</div>
      ${etapa === 'trazar' ? introTrazar(pat) : ''}
      ${planObra(pat) ? '<p class="muted prog" id="prog" role="status"></p>' : ''}
      ${subTrazar(pat, etapa)}<div id="etapa" role="tabpanel" aria-labelledby="et-${etSel}"></div>
      ${planObra(pat) ? '' : '<p class="muted prog prog-pie" id="prog"></p>'}`;
    /* 8.0: con las pantallas sencillas, a Terminar se vuelve por «Más» */ if (volverObra === pat.id && etapa !== 'obra' && !SENC) { main.querySelector('.etapas').insertAdjacentHTML('afterend', `<p class="volver-obra"><button type="button" class="btn-pill" id="volver-obra">‹ ${esc(tx('Volver a', 'Back to') + ' ' + nombreEtapa('obra', pat))}</button></p>`); $('volver-obra').onclick = () => { history.replaceState(null, '', '#e/' + pat.id + '/obra'); verEstrella(pat, 'obra'); main.querySelector('[aria-selected="true"]').focus(); }; }
    { const iq = $('intro-pl'); if (iq) iq.addEventListener('toggle', () => { EST.introPlegada = !iq.open; guardar(); }); }
    { const bq = $('quiero-pat'); if (bq) bq.onclick = () => { const on = QUIERO_P.cambia(hQuiero(pat)); bq.setAttribute('aria-pressed', on); bq.innerHTML = quieroHTML(on); anunciar(on ? tx('Apartado en «Quiero dibujar».', 'Set aside in “Want to draw”.') : tx('Quitado de «Quiero dibujar».', 'Removed from “Want to draw”.')); }; }
    progresoObra(pat, etapa, ET); // 3.92: «Empezar de cero» ya no va bajo las etapas (está en «Empezar › Más»)
    // Alicatados (adaptador): Trazar sigue en Mosaicos, con los pasos del libro
    main.querySelectorAll('[data-et]').forEach(b => b.onclick = () => { if (b.dataset.et !== etSel || (SENC && etapa !== etSel)) { const dest = sencDestino(pat, b.dataset.et); history.replaceState(null, '', '#e/' + pat.id + '/' + dest); porEtapas = true; try { verEstrella(pat, dest); } finally { porEtapas = false; } main.querySelector('[aria-selected="true"]').focus(); } });
    main.querySelector('.etapas').addEventListener('keydown', e => { const B = [...main.querySelectorAll('[data-et]')], i = B.indexOf(document.activeElement); if (i < 0) return; const j = { ArrowRight: (i + 1) % B.length, ArrowLeft: (i + B.length - 1) % B.length, Home: 0, End: B.length - 1 }[e.key]; if (j == null) return; e.preventDefault(); B[j].focus(); });
    pantalla = etapa; llenarMinis();
    if (etapa === 'trazar') { if (deLibro(pat)) trazarLibro(pat, deLibro(pat)); else trazar(pat); } else if (etapa === 'teselar') teselar(pat); else if (etapa === 'colorear') colorear(pat); else if (etapa === 'obra') obra(pat, 'obra'); else if (etapa === 'proyecto') proyecto(pat); else papel(pat, 'calcar');   // «cricut» también: Calcar con solo lo de la máquina
    { const lzf = $('etapa').querySelector('.lienzo.fijo:not(#lz)'); if (lzf) fijar(lzf); }   // 3.27: el dibujo queda arriba en el móvil también en Tu papel, Calcar y Obra
    if (etapa === 'teselar' && planObra(pat)) obraEnTeselar(pat);
    if (etapa === 'colorear') obraEnPintar(pat);   // 6.3: también con una pieza (la prueba de valores, en Pintar › Más)
    // 3.14 · Fotos de tu papel, por etapas (también en «Mis dibujos» de la portada)
    // 7.3 · Las fotos, en un solo sitio: Terminar (o Enmarcar). Allí se dice de qué etapa es cada una.
    if (typeof FOTOS !== 'undefined' && etapa === 'obra') { const fo = { pag: COL.pagina, id: pat.id, nombre: pat.nombre, etapa }, pf = $('etapa').querySelector('.panel') || $('etapa'); pf.insertAdjacentHTML('beforeend', FOTOS.tarjeta(fo)); FOTOS.enlazar(fo, pf); }
    ordenarEtapa(pat, etapa, ET);
    { const st = $('sub-trazar'); if (st) st.onclick = e => { const b = e.target.closest('[data-sub]'); if (!b || b.dataset.sub === etapa) return; history.replaceState(null, '', '#e/' + pat.id + '/' + b.dataset.sub); verEstrella(pat, b.dataset.sub); const n = $('sub-trazar').querySelector(`[data-sub="${b.dataset.sub}"]`); if (n) n.focus(); }; }
    document.documentElement.style.setProperty('--pp-alto', '0px'); pestanas(etapa, pat); mapaExportar(pat, etapa);
    plegar(etapa); rematarEtapa(pat, etapa, ET, etSel);
    if (SENC) sencEtapa(pat, etapa);
  }
  // 3.40 · Pintar en pestañas, debajo del dibujo fijo (antes, unas 6 pantallas de tarjetas una debajo de otra).
  // 3.41 · También Calcar y Obra. Cada tarjeta va a la pestaña del primer selector que encaja con ella (ella misma o algo de
  // dentro); las que no encajan, a la pestaña «resto». Las tarjetas sin título de la etapa (el resumen de Calcar) y el aviso
  // de las paletas (#col-msg) quedan encima de las pestañas, a la vista desde todas. Se recuerda la última de cada etapa
  // (EST.pestPintar, EST.pestPapel, EST.pestObra). Las tarjetas de la otra etapa del papel (data-m distinto) no se tocan.
  // 3.88 · Todo lo que se guarda como archivo (PDF, PNG, JPG, SVG) va en una pestaña «Exportar», la última de cada etapa que guarda algo
  // (Calcar, Pintar, Obra y Tu papel con el plan de obra; con una pieza, Tu papel no exporta nada). Al final de ella, «Exportar desde otras etapas» lleva a la pestaña Exportar de las demás.
  const EXP = sel => ['exportar', 'Exportar', 'Export', sel];
  const PESTANAS = {
    colorear: { clave: 'pestPintar', aria: ['Partes de Pintar', 'Parts of Paint'], resto: 'plan', arriba: '#col-msg',
      // 3.81 · Tres pestañas, por lo que se hace: elegir los colores, retocar pieza a pieza y llevarlo al papel (las claves no cambian)
      // 6.0 · «En papel» pasa a «Acuarela» y el resto (afinar los colores y guardar la imagen) a «Más»: sin «Exportar» aquí
      t: [['paletas', 'Colores', 'Colours', '#paletas'], ['pincel', 'Retocar', 'Touch up', '#muestras'], ['plan', 'Acuarela', 'Watercolour', '#cartas, #tarj-mezcla, #tarj-pincel, #tarj-tandas, #tarj-orden, #tarj-pintar, #tarj-zellige, #tarj-oro'], ['mas', 'Afinar', 'Fine-tune', '#va-tarj, #tarj-afinar, #tarj-img']] },   // 6.3: la prueba de valores, aquí (antes en Terminar › Verla)
    // 5.7 · Calcar en tres pestañas, en el orden del trabajo: la plantilla (con la mesa de luz arriba), cómo calcar (método y orden) y
    // comprobar (la foto de tu papel y las medidas). El paquete de Etsy, el certificado, el estarcido y el vídeo pasan a Obra › Exportar.
    // 6.4 · Primero el método (con su botón: la mesa de luz o el PDF de su plantilla), luego la plantilla y al final comprobar
    // (medidas de control con la regla, la foto de tu papel y tus fotos). «Medidas para dibujarla» se queda en Empezar.
    papel: { clave: 'pestPapel', aria: ['Partes de Calcar', 'Parts of Trace'], resto: 'calcar', modo: 'calcar',
      oculto: '#cri-tarj, #marca-tarj',   // 7.0: lo de la Cricut va en su etapa
      t: [['calcar', 'Método', 'Method', '#cm-metodo, #lin-acu, #ord-tarj'], ['plantilla', 'Plantilla', 'Template', '#pq'], ['comprobar', 'Comprobar', 'Check', '#ctl-tarj, #cmp-tarj']] },
    // 7.0 · La etapa Cricut: la máquina, el marcapáginas calado y las fotos (lo de calcar a mano queda oculto)
    cricut: { clave: 'pestCricut', aria: ['Partes de Cricut', 'Parts of Cricut'], resto: 'cricut', modo: 'calcar', oculto: '#cm-metodo, #lin-acu, #ord-tarj, #pq, #ctl-tarj, #cmp-tarj',
      t: [['cricut', 'Tu Cricut', 'Your Cricut', '#cri-tarj'], ['marca', 'Marcapáginas', 'Bookmark', '#marca-tarj']] },
    // 3.54 · Las tres etapas que faltaban, como Pintar, Calcar y Obra. Tu papel cambia de pestañas según el plan (una pieza o una obra)
    proyecto: { clave: 'pestProyecto', aria: ['Partes de Tu papel', 'Parts of Your paper'], resto: 'papel', modo: 'proyecto',
      t: [['papel', 'Decidir', 'Decide', '#plan-tarj, #acabado-emp, #pp, #pt, #pp-sig'], ['medidas', 'Medidas', 'Measurements', '#lista'], ['mas', 'Versiones', 'Versions', '#cero-tarj']] },
    proyectoObra: { clave: 'pestProyectoObra', aria: ['Partes de Tu papel', 'Parts of Your paper'], resto: 'diseno', modo: 'proyecto',
      t: [['diseno', 'Decidir', 'Decide', '#plan-tarj, #acabado-emp, #mr-tarj, #ob-p, #fo-tarj, #ob-corte, #ob-marco, #ro-tarj'], ['medidas', 'Medidas', 'Measurements', '#ob-lista, #co-tarj, #ob-pasos'], ['ver', 'Verla', 'See it', '#pa-tarj, #va-tarj'], ['mas', 'Imprimir y versiones', 'Print and versions', '#fin-tarj, #cero-tarj']] },
    teselar: { clave: 'pestTeselar', aria: ['Partes de Teselar', 'Parts of Tessellate'], resto: 'mosaico',
      t: [['mosaico', 'Mosaico', 'Mosaic', '#ts-obra, #ts-form'], ['porque', 'Por qué así', 'Why this way', '#tarj-porque, #tarj-piezas'], ['cebolla', 'Papel vegetal', 'Tracing paper', '#tarj-cebolla']] },
    // Trazar: el paso (con sus botones) es la primera pestaña, y siempre se empieza en ella; el selector de pasos y el dibujo fijo siguen como antes
    trazar: { clave: 'pestTrazar', aria: ['Partes de Trazar', 'Parts of Draw'], resto: 'paso', olvida: true,
      t: [['paso', 'Paso a paso', 'Step by step', '#paso-t, #med-paso'], ['leer', 'Cómo leerlo', 'How to read it', '#ley-t']] },
    // 3.93 · Obra en cuatro pestañas, en una fila. El diseño (marco, hoja, corte, forma, banda) y las medidas de la obra están solo en
    // «1 · Empezar» (antes, repetidos aquí en «Diseño» y «Medidas»): sus tarjetas se quedan ocultas («oculto») y «Tu obra» o la
    // «Propuesta de cuadro», arriba de «Paso a paso», llevan allí.
    obra: { clave: 'pestObra', aria: ['Partes de la obra', 'Parts of the work'], resto: 'camino',
      oculto: '#mr-tarj, #ob-p, #fo-tarj, #ob-corte, #ob-marco, #ro-tarj, #ob-pasos, #ob-lista, #co-tarj, #va-tarj',
      t: [['camino', 'Material', 'Materials', '#ob-propuesta, #ob-res, #cm-tarj, #mt-tarj'], ['ver', 'Verla', 'See it', '#pa-tarj'], ['exponer', 'Exponer', 'Display', '#ob-pres, a[href$="#saber"], #fotos-tarj, #diario-tarj'], EXP('#ob-pdf, #ct-pdf, #etsy-tarj, #cert-tarj, #est-tarj, #vid-tarj')] },
    // 6.0 · Terminar (una pieza): sus fotos, verla y exportar; la cartela y el marco son de una obra (Enmarcar)
    obraPieza: { clave: 'pestTerminar', aria: ['Partes de Terminar', 'Parts of Finish'], resto: 'fotos',
      oculto: '#mr-tarj, #ob-p, #fo-tarj, #ob-corte, #ob-marco, #ro-tarj, #ob-pasos, #ob-lista, #co-tarj, #cm-tarj, #mt-tarj, #va-tarj',
      t: [['fotos', 'Fotos', 'Photos', '#ob-propuesta, #fotos-tarj, #ob-res, #diario-tarj'], ['ver', 'Verla', 'See it', '#pa-tarj, #ob-pres, a[href$="#saber"]'], EXP('#ob-pdf, #ct-pdf, #etsy-tarj, #cert-tarj, #est-tarj, #vid-tarj')] }
  };
  // 3.88 · Qué se exporta en cada etapa, con un botón que abre su pestaña Exportar (Tu papel no sale: lo suyo está también en Calcar u Obra)
  const MAPA_EXP = [
    ['papel', 'pestPapel', SENC ? ['Pasar al papel · Plantilla', 'Move to paper · Template'] : ['Calcar', 'Transfer'], ['Plantilla a tamaño real (PDF) y corte láser (SVG)', 'Full-size template (PDF) and laser cutting (SVG)'], 'plantilla'],
    ['cricut', 'pestCricut', SENC ? ['Pasar al papel · Con la Cricut', 'Move to paper · With the Cricut'] : ['Cricut', 'Cricut'], ['El SVG para Design Space, la prueba de escala y el marcapáginas calado', 'The SVG for Design Space, the scale test and the cut-out bookmark'], 'cricut'],
    ['colorear', 'pestPintar', SENC ? ['Pintar · Afinar', 'Paint · Fine-tune'] : ['Pintar', 'Paint'], SENC ? ['Imagen con tus colores (PNG o JPG)', 'Image in your colours (PNG or JPG)'] : ['Imagen con tus colores (PNG o JPG), en «Afinar»', 'Image in your colours (PNG or JPG), in «Fine-tune»'], 'mas'],
    ['obra', 'pestObra', ['Terminar o Enmarcar', 'Finish or Frame'], ['Plantilla de la obra y obra terminada (PDF), imagen (PNG o JPG), cartela y ficha (PDF), paquete para vender en Etsy (ZIP), certificado, estarcido y vídeo', 'Artwork template and finished work (PDF), image (PNG or JPG), label and sheet (PDF), pack to sell on Etsy (ZIP), certificate, stencils and video']]];
  function mapaExportar(pat, etapa) {
    const pn = $('pp-exportar'); if (!pn || pn.querySelector('#exp-mapa')) return;
    const L = MAPA_EXP.filter(([k]) => k !== etapa);
    { const a = MAPA_EXP.find(([k]) => k === etapa); if (a) pn.insertAdjacentHTML('afterbegin', `<p class="exp-aqui">${tx('Desde aquí', 'From here')}: ${esc(tx(...a[3]))}. <a href="#exp-mapa">${SENC ? tx('Lo demás, en otros pasos ↓', 'The rest, in other steps ↓') : tx('Lo demás, en otras etapas ↓', 'The rest, in other stages ↓')}</a></p>`); }
    pn.insertAdjacentHTML('beforeend', `<section class="tarj" id="exp-mapa"><h2 style="margin-top:0">${SENC ? tx('Exportar desde otros pasos', 'Export from other steps') : tx('Exportar desde otras etapas', 'Export from other stages')}</h2>
            <ul class="exp-mapa">${L.map(([k, , n, q]) => `<li><button type="button" data-exp="${k}"><b>${tx(...n)} ›</b><span>${tx(...q)}</span></button></li>`).join('')}</ul></section>`);
    pn.querySelectorAll('[data-exp]').forEach(b => b.onclick = () => {
      const [k, clave, , , pest] = MAPA_EXP.find(x => x[0] === b.dataset.exp); EST[clave] = pest || 'exportar'; guardar();
      history.replaceState(null, '', '#e/' + pat.id + '/' + k); verEstrella(pat, k);
      const t = $('pp-t-' + (pest || 'exportar')); if (t) { t.focus(); t.scrollIntoView({ block: 'nearest' }); }
    });
  }
  function pestanas(etapa, pat) {
    const D = PESTANAS[etapa === 'proyecto' && pat && planObra(pat) ? 'proyectoObra' : etapa === 'obra' && pat && !planObra(pat) ? 'obraPieza' : etapa], panel = $('etapa').querySelector('.panel'); if (!D || !panel || panel.querySelector(':scope > .pp-pest')) return;
    const DE = Object.fromEntries(D.t.map(([k]) => [k, []])), arriba = [], oculto = [];
    panel.querySelectorAll(':scope > section.tarj').forEach(x => {
      if (D.modo && x.dataset.m && x.dataset.m !== D.modo) return;
      if (D.oculto && (x.matches(D.oculto) || x.querySelector(D.oculto))) { oculto.push(x); return; }
      const encaja = D.t.find(([, , , sel]) => x.matches(sel) || x.querySelector(sel));
      if (!encaja && !x.querySelector(':scope > h2, :scope > h3, :scope > details > summary')) { DE[D.t[0][0]].push(x); x.dataset.arriba = 1; return; } // 3.92: antes iban encima de las pestañas
      const t = D.t.find(([, , , sel]) => x.matches(sel) || x.querySelector(sel)); DE[t ? t[0] : D.resto].push(x);
    });
    // Dentro de cada pestaña, en el orden de sus selectores (en Calcar, la plantilla antes que el marcapáginas)
    for (const [k, , , sel] of D.t) { const L = sel.split(',').map(x => x.trim()), pos = x => { const i = L.findIndex(q => x.matches(q) || x.querySelector(q)); return i < 0 ? L.length : i; }; DE[k] = DE[k].map((x, n) => [x, x.dataset.arriba ? -1 : pos(x), n]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(a => a[0]); }
    // El título «Paletas» de la tarjeta repite el de su pestaña: queda solo para el lector de pantalla
    if (etapa === 'colorear') { const h = $('paletas') && $('paletas').closest('section.tarj').querySelector(':scope > h2'); if (h) h.classList.add('sr-only'); }
    let act = !D.olvida && D.t.some(t => t[0] === EST[D.clave]) ? EST[D.clave] : D.t[0][0];
    const barra = document.createElement('div');
    barra.className = 'pp-pest'; barra.setAttribute('role', 'tablist'); barra.setAttribute('aria-label', tx(...D.aria));
    barra.style.setProperty('--n', D.t.length);
    barra.innerHTML = D.t.map(([k, es, en]) => `<button role="tab" id="pp-t-${k}" data-pp="${k}" aria-controls="pp-${k}" aria-selected="${k === act}" tabindex="${k === act ? 0 : -1}">${tx(es, en)}</button>`).join('');
    const msg = D.arriba && panel.querySelector(D.arriba); if (msg) msg.classList.add('pp-msg');
    const primera = panel.firstElementChild; arriba.forEach(x => panel.insertBefore(x, primera));
    const ant = arriba.length ? arriba[arriba.length - 1] : null; if (ant) ant.after(barra); else panel.prepend(barra);
    if (msg) barra.after(msg);
    let ult = msg || barra;
    for (const [k] of D.t) {
      const d = document.createElement('div'); d.className = 'pp-panel'; d.id = 'pp-' + k; d.setAttribute('role', 'tabpanel'); d.setAttribute('aria-labelledby', 'pp-t-' + k); d.hidden = k !== act;
      DE[k].forEach(x => d.appendChild(x)); ult.after(d); ult = d;
    }
    if (oculto.length) { const d = document.createElement('div'); d.className = 'pp-oculto'; d.hidden = true; oculto.forEach(x => d.appendChild(x)); ult.after(d); }
    setTimeout(() => document.dispatchEvent(new CustomEvent('mosaicos-pestana', { detail: { etapa, k: act } })), 0);
    // Lo que se queda pegado arriba no tapa el elemento con el foco (WCAG 2.4.11): la barra se suma al margen de desplazamiento
    { const alto = () => document.documentElement.style.setProperty('--pp-alto', (barra.isConnected && getComputedStyle(barra).position === 'sticky' ? barra.offsetHeight + 8 : 0) + 'px');
      try { new ResizeObserver(alto).observe(barra); } catch (e) { } alto(); }
    const BT = [...barra.querySelectorAll('[data-pp]')];
    const ir = (k, foco, quieto) => {
      act = k; if (!D.olvida) { EST[D.clave] = k; guardar(); }
      BT.forEach(b => { const si = b.dataset.pp === k; b.setAttribute('aria-selected', si); b.tabIndex = si ? 0 : -1; if (si && foco) b.focus(); });
      D.t.forEach(([x]) => { $('pp-' + x).hidden = x !== k; });
      document.dispatchEvent(new CustomEvent('mosaicos-pestana', { detail: { etapa, k } }));   // 6.6: la Cricut cambia el dibujo de la izquierda
      if (msg && msg.dataset.inicial) { msg.textContent = ''; delete msg.dataset.inicial; }   // 6.2: el consejo de la primera paleta no sigue en las demás pestañas
      if (quieto) return;   // al tocar una pieza no se mueve la página: se está mirando el dibujo
      // Si la barra ha subido por encima de lo que se ve, se vuelve a ella (en el móvil queda pegada bajo el dibujo)
      // (y si lo de dentro empieza por encima de la barra, se sube hasta su principio)
      document.dispatchEvent(new Event('dibujo-quieto'));   // 7.0: al subir hasta la pestaña, el dibujo encogido no se agranda y la tapa
      const r = barra.getBoundingClientRect(), t = $('pp-' + k).getBoundingClientRect().top;
      if (r.top < 0 || r.top > innerHeight) barra.scrollIntoView({ block: 'nearest' });
      else if (t < r.bottom) scrollBy(0, t - r.bottom - 10);
    };
    barra.onclick = e => { const b = e.target.closest('[data-pp]'); if (b && b.dataset.pp !== act) ir(b.dataset.pp, false); };
    barra.onkeydown = e => {
      const i = BT.findIndex(b => b.dataset.pp === act), n = BT.length;
      const j = { ArrowRight: i + 1, ArrowLeft: i - 1 + n, Home: 0, End: n - 1 }[e.key]; if (j == null) return;
      e.preventDefault(); ir(BT[j % n].dataset.pp, true);
    };
    // Pintar: al tocar una pieza del dibujo se está retocando: se pasa a Pincel, donde están sus colores y los avisos de las vecinas
    // 6.3 · Ya no: al tocar una pieza sale la bandeja de colores junto al dibujo (kit 1.26) y se sigue en la pestaña en la que estabas
  }
  // 3.17 · Tarjetas que se pliegan (Calcar y Pintar eran de 6 a 8 pantallas): se abren al tocar el título y se recuerda
  const PLEGAR = { teselar: ['Por qué así', 'Why this way', 'Repetir con papel vegetal', 'Repeating with tracing paper'], proyecto: ['Tu hoja de acuarela', 'Your watercolour sheet', 'Formato y composición', 'Format and composition', 'Banda para rotular', 'Lettering band', 'Medidas de control', 'Control measurements', 'Empezar de cero', 'Start from scratch'], papel: ['Marcapáginas calado', 'Compara tu dibujo'], colorear: ['Al pintar con acuarela', 'When painting with watercolour', 'Aspecto de zellige', 'Zellige look', 'El oro', 'Gold'], obra: ['Paquete para vender (Etsy)', 'Pack to sell (Etsy)', 'Certificado de autenticidad', 'Certificate of authenticity', 'Plantillas de estarcido por colores', 'Stencils by colour', 'Vídeo de cómo se dibuja', 'Video of how it is drawn', 'Formato y composición', 'Format and composition', 'Dónde se corta el patrón', 'Where the pattern is cut', 'El marco', 'The border', 'Banda para rotular', 'Lettering band', 'Acabar y exponer', 'Cartela de la obra', 'Artwork label'], '*': ['Tu dibujo en fotos'] };
  if (SENC) PLEGAR.papel.push('Las líneas bajo la acuarela', 'The lines under the watercolour', 'Orden para calcar', 'Order for tracing');   // 8.1: «Lo calco» era la pantalla más larga (2,8 pantallas en el iPad)
  function plegar(etapa) {
    const tit = [...(PLEGAR[etapa] || []), ...PLEGAR['*']], ab = EST.abiertas || (EST.abiertas = {});
    $('etapa').querySelectorAll('section.tarj').forEach(sec => {
      const h = sec.querySelector(':scope > h2, :scope > h3'); if (!h || sec.querySelector(':scope > details.plegable')) return;
      const t = h.textContent.replace(/^[^\p{L}]+/u, '').trim(), k = tit.find(x => t.startsWith(x)); if (!k) return;
      const d = document.createElement('details'), sm = document.createElement('summary');
      d.className = 'plegable'; h.style.margin = '0'; sm.appendChild(h); d.appendChild(sm);
      while (sec.firstChild) d.appendChild(sec.firstChild);
      d.insertBefore(sm, d.firstChild); sec.appendChild(d); d.open = !!ab[k];
      d.addEventListener('toggle', () => { ab[k] = d.open; guardar(); });
      // 3.35 · al abrir una con el dedo se cierran las demás de la etapa: una sola abierta cada vez
      sm.addEventListener('click', () => { if (!d.open) $('etapa').querySelectorAll('details.plegable[open]').forEach(o => { if (o !== d && !o.contains(d) && !o.classList.contains('maq')) o.open = false; }); });
    });
  }

  // Pantalla encendida mientras se traza (kit de dibujo), si se ha pedido
  DIBUJO.encendida.iniciar({ quiere: () => pantalla === 'trazar' && EST.encendida !== false && location.hash.indexOf('#e/') === 0 });
