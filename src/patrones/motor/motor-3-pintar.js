/* ===== Motor común · parte 3 de 5: tandas de pintura, plantilla numerada y 5 · Pintar (4.0) =====
   El motor es una sola función (de la parte 1 a la 5): este archivo no se puede leer suelto. herramientas/construir.js
   junta las cinco partes, en orden, en comun/motor.js. Antes estaba todo en src/patrones/app.js (364 KB). */
  // ---------- 3.11 · Tandas de pintura y plantilla numerada ----------
  // Nombre de un color: la pintura de la carta elegida (si hay) o el nombre en su paleta
  function nombreColor(h) {
    const ag = ACUARELA.nombreAguada(EST.carta, h); if (ag) return ag;   // 3.36: las aguadas de una sola pintura
    const r = CARTAS[EST.carta] && ACUARELA.pintura(EST.carta, h); if (r) return (r[1] ? '' : '≈ ') + ACUARELA.nombre(r[0]);
    return ACUARELA.nombreLibre(h, PALETAS.flatMap(P => P.c));   // 3.21: nunca solo «color» (salía con los colores de «Otro color» o de versiones viejas)
  }
  // Los colores usados, de claro a oscuro, con su número (el mismo en las tandas y en la plantilla numerada)
  function leyenda(colores) {
    const M = new Map(); Object.values(colores || {}).forEach(h => { if (h) M.set(h.toLowerCase(), h); });
    return [...M.values()].sort((a, b) => ACUARELA.claridad(b) - ACUARELA.claridad(a)).map((h, k) => ({ n: k + 1, h, nombre: nombreColor(h) }));
  }
  // Tandas: color a color, de claro a oscuro; dentro de un color, las piezas que se tocan van a tandas distintas.
  // pv: piezas vecinas de cada una. «propia»: las copias de esa pieza se tocan entre sí (hay que pintarlas alternas).
  function tandasDe(colores, pv) {
    const o = [];
    for (const L of leyenda(colores)) {
      const piezas = Object.keys(colores).map(Number).filter(i => colores[i] && colores[i].toLowerCase() === L.h.toLowerCase()), grupos = [];
      for (const i of piezas) { const g = grupos.find(G => G.every(j => !(pv[i] || []).includes(j))); if (g) g.push(i); else grupos.push([i]); }
      grupos.forEach((g, k) => o.push({ ...L, piezas: g, parte: grupos.length > 1 ? k + 1 : 0, propia: g.some(i => (pv[i] || []).includes(i)) }));
    }
    return o;
  }
  let tandaVer = -1, cintaSet = new Set();   // 3.27: las piezas que son la cinta (o las juntas): su tanda dice «la cinta», como el orden para pintar
  function pintarTandas(st, pv) {
    const ol = $('tandas'); if (!ol) return;
    const T = tandasDe(st.colores, pv); if (tandaVer >= T.length) tandaVer = -1;
    $('tarj-tandas').hidden = !T.length;
    // 3.81 · Una sola lista: las tandas llevan también la parte del dibujo de cada color (la que daba «Orden para pintar», que ya no sale aparte)
    const ord = $('tarj-orden'), pct = h => { const li = ord && ord.querySelector(`li[data-h="${h.toLowerCase()}"]`); return li ? li.dataset.pct : ''; };
    if (ord && T.length) ord.hidden = true;
    ol.innerHTML = T.map((t, k) => `<li><button data-t="${k}" aria-pressed="${k === tandaVer}"><b>Tanda ${k + 1}</b> · ${t.n}. ${esc(t.nombre)}${t.parte ? ` (parte ${t.parte})` : ''}${t.parte <= 1 && pct(t.h) ? ` · ${pct(t.h)} % del dibujo` : ''} · ${/^cintas?\b/i.test(t.nombre) || (t.piezas.length && t.piezas.every(i => cintaSet.has(i))) ? 'la cinta' : t.piezas.length === 1 ? '1 pieza distinta' : t.piezas.length + ' piezas distintas'}${t.propia ? ' · sus copias se tocan: píntalas alternas' : ''}</button></li>`).join('');
    ol.onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; const k = +b.dataset.t; tandaVer = tandaVer === k ? -1 : k; pintarTandas(st, pv); const f = ol.querySelector(`[data-t="${k}"]`); if (f) f.focus(); };
    // En el dibujo: las piezas de la tanda elegida, enteras; las demás, apagadas (no depende del color)
    const S = tandaVer >= 0 ? new Set(T[tandaVer].piezas) : null;
    document.querySelectorAll('#dib .cara[data-i]').forEach(x => x.classList.toggle('fuera-tanda', !!S && !S.has(+x.dataset.i)));
    $('tanda-msg').textContent = S ? `En el dibujo, solo la tanda ${tandaVer + 1}; las demás piezas salen apagadas. Vuelve a tocarla para verlo todo.` : '';
  }
  const TXT_TANDAS = `<section class="tarj" id="tarj-tandas" hidden><h2 style="margin-top:0">Tandas de pintura</h2>
            <p style="margin-top:0">El orden para pintar: una tanda, dejar secar y la siguiente. Van de claro a oscuro y, dentro de cada tanda, ninguna pieza toca a otra, así que el color no se corre. Toca una para verla en el dibujo.</p>
            <ol class="tandas" id="tandas"></ol>
            <p class="muted" id="tanda-msg" role="status" aria-live="polite" style="margin:6px 0 0"></p>
          </section>`;
  // Números para la plantilla numerada: el número del color en el centro de cada pieza pintada, en cm del papel
  const dentroPoli = (p, v) => { let d = false; for (let i = 0, j = v.length - 1; i < v.length; j = i++) if ((v[i].y > p.y) !== (v[j].y > p.y) && p.x < (v[j].x - v[i].x) * (p.y - v[i].y) / (v[j].y - v[i].y) + v[i].x) d = !d; return d; };
  const centroDe = v => GEO.P(v.reduce((s, q) => s + q.x, 0) / v.length, v.reduce((s, q) => s + q.y, 0) / v.length);
  // Recorta un polígono (en cm) al rectángulo [x0, x1, y0, y1] (Sutherland-Hodgman)
  function cortaPoli(v, C) {
    const [x0, x1, y0, y1] = C;
    for (const [k, lim, s] of [['x', x0, 1], ['x', x1, -1], ['y', y0, 1], ['y', y1, -1]]) {
      const o = [];
      v.forEach((a, i) => { const b = v[(i + 1) % v.length], da = s * (a[k] - lim), db = s * (b[k] - lim); if (da >= 0) o.push(a); if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); o.push(GEO.P(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)); } });
      v = o; if (!v.length) break;
    }
    return C.forma && v.length ? OBRAF.cortar(v, C.forma) : v;   // 3.24: y por la forma del corte (tondo, octógono, arco)
  }
  // 3.23 · La obra: cada pieza se corta por el rectángulo y el número va en el centro del trozo que queda (si el trozo es demasiado pequeño, no lleva)
  const areaCm = v => Math.abs(v.reduce((s, p, i) => { const q = v[(i + 1) % v.length]; return s + p.x * q.y - q.x * p.y; }, 0) / 2);
  function centroTrozo(v) {
    const a2 = v.reduce((s, p, i) => { const q = v[(i + 1) % v.length]; return s + p.x * q.y - q.x * p.y; }, 0);
    if (Math.abs(a2) < 1e-9) return centroDe(v);
    let cx = 0, cy = 0; v.forEach((p, i) => { const q = v[(i + 1) % v.length], k = p.x * q.y - q.x * p.y; cx += (p.x + q.x) * k; cy += (p.y + q.y) * k; });
    const c = GEO.P(cx / (3 * a2), cy / (3 * a2)); if (dentroPoli(c, v)) return c;
    const m = centroDe(v); if (dentroPoli(m, v)) return m;
    let mejor = v[0], dm = Infinity; v.forEach(p => { const d = Math.hypot(p.x - c.x, p.y - c.y); if (d < dm) { dm = d; mejor = p; } });
    return GEO.P((mejor.x * 3 + c.x) / 4, (mejor.y * 3 + c.y) / 4);
  }
  const MIN_TROZO = 0.35;   // cm²: por debajo no cabe un número legible
  function obraNumeros(o, M) {
    const sal = [];
    for (const q of o) {
      const poli = cortaPoli(q.poli, M.corte); if (poli.length < 3 || areaCm(poli) < MIN_TROZO) continue;
      const c = centroTrozo(poli); sal.push({ ...q, poli, x: c.x, y: c.y, pt: Math.max(5, Math.min(q.pt, Math.sqrt(areaCm(poli)) * 3)) });
    }
    return sal;
  }
  function numerosPapel(pat, M) {
    const st = PP(pat.id), { caras } = CARAS.calcular(pat), Ley = leyenda(st.colores), num = new Map(Ley.map(e => [e.h.toLowerCase(), e.n])), o = [];
    const tam = v => { const a = Math.abs(v.reduce((s, p, i) => { const q = v[(i + 1) % v.length]; return s + p.x * q.y - q.x * p.y; }, 0) / 2); return Math.max(5, Math.min(10, Math.sqrt(a) * M.R * 3)); };
    const poner = (i, c, v, poli) => { const h = st.colores[i]; if (h) o.push({ x: c.x, y: c.y, n: num.get(h.toLowerCase()), pt: tam(v), h, poli }); };
    if (suelto(pat)) { caras.forEach((c, i) => { const q = centroDe(c.v); poner(i, GEO.P(M.cx + q.x * M.R, M.cy - q.y * M.R), c.v, c.v.map(p => GEO.P(M.cx + p.x * M.R, M.cy - p.y * M.R))); }); return { nums: o, ley: Ley }; }
    const g = giroDe(pat), Rm = M.R;
    let aCm, D, vale;
    if (M.obra) {
      // 3.22 · La obra: sin girar, con el punto elegido en el centro de la hoja; solo las piezas con el centro dentro del corte
      const G = M.obra, [x0, x1, y0, y1] = M.corte;
      aCm = q => GEO.P(G.cx + (q.x - G.c0.x) * Rm, G.cy - (q.y - G.c0.y) * Rm);
      D = CARAS.desplazamientos(pat, Math.hypot(G.hw, G.hh) / Rm + Math.hypot(G.c0.x, G.c0.y) + 2);
      // 3.23: entran también las piezas cortadas por el borde cuyo centro queda fuera del corte, si queda de ellas un trozo que quepa un número
      vale = (q, c) => c.x > x0 - 6 * Rm && c.x < x1 + 6 * Rm && c.y > y0 - 6 * Rm && c.y < y1 + 6 * Rm;
    } else if (M.t.modo === 'mos') {
      const Bq = bloqueNxN(pat, nDe(M.t)), [a0, a1, b0, b1] = Bq.caja, mx = (a0 + a1) / 2, my = (b0 + b1) / 2, B = CARAS.bordes(pat);
      const { lista } = piezasMosaico(pat, nDe(M.t), filasRap(pat, nDe(M.t))), polis = lista.map(t => B[t.k].v.map(q => GEO.add(q, t.d)));
      aCm = q => { q = girar(q, g); return GEO.P(M.w / 2 + (q.x - mx) * Rm, M.h / 2 - (q.y - my) * Rm); };
      D = CARAS.desplazamientos(pat, Math.hypot(a1 - a0, b1 - b0) + Math.hypot(mx, my) + 2); vale = (q) => polis.some(v => dentroPoli(q, v));
    } else {
      aCm = q => { q = girar(q, g); return GEO.P(M.w / 2 + q.x * Rm, M.h / 2 - q.y * Rm); };
      D = CARAS.desplazamientos(pat, Math.hypot(M.w, M.h) / 2 / Rm + 2);
      vale = (q, c) => c.x > M.m + 0.2 && c.x < M.w - M.m - 0.2 && c.y > M.m + 0.2 && c.y < M.h - M.m - 0.2;
    }
    for (const d of D) caras.forEach((c, i) => { const q = GEO.add(centroDe(c.v), d), cc = aCm(q); if (vale(q, cc)) poner(i, cc, c.v, c.v.map(p => aCm(GEO.add(p, d)))); });
    if (M.obra) return { nums: obraNumeros(o, M), ley: Ley };
    return { nums: o, ley: Ley };
  }
  // En Calcar: con «Numerada para pintar», qué es y la leyenda de colores (o aviso si aún no está pintado)
  function numeradaUI(pat, M, que) {
    const nota = $('pnum'), ul = $('pnum-ley'); if (!nota) return; const si = que === 'numerada'; nota.hidden = !si; ul.hidden = !si; if ($('pnum-g')) $('pnum-g').hidden = !si; if (!si) return;
    const L = leyenda(PP(pat.id).colores);
    nota.textContent = L.length ? 'Las líneas finales en gris claro, para calcarlas, y en cada pieza el número de su color. La leyenda va en el margen de abajo del PDF; los números siguen el orden para pintar (de claro a oscuro).' + (CARTAS[EST.carta] ? '' : ' Si eliges una marca de acuarela en Pintar, salen los nombres de sus pinturas.') : 'Aún no has pintado el dibujo: elige los colores en «Pintar» y aquí saldrá cada pieza con el número de su color.';
    ul.innerHTML = L.map(e => `<li><i style="background:${e.h}" aria-hidden="true"></i><span><b>${e.n}</b> · ${esc(e.nombre)}</span></li>`).join('');
  }
  // 3.14 · «En grises»: cada pieza de la plantilla numerada, rellena con la claridad (L*) de su color, para ver el claro y el oscuro en el papel
  const grisDe = h => Math.max(0, Math.min(1, ACUARELA.claridad(h) / 100));
  function rellenosPDF(doc, N) { if (!EST.numGris) return; N.nums.forEach(q => q.poli && doc.relleno(q.poli, grisDe(q.h).toFixed(3))); }
  const numG = q => EST.numGris && grisDe(q.h) < 0.5 ? 1 : 0.2;
  const rellenosVista = (N, s) => EST.numGris ? N.nums.filter(q => q.poli).map(q => { const v = Math.round(grisDe(q.h) * 255); return `<path d="M${q.poli.map(p => f(p.x * s) + ' ' + f(p.y * s)).join('L')}Z" fill="rgb(${v},${v},${v})"/>`; }).join('') : '';
  const numVista = (q, s) => `<text x="${f(q.x * s)}" y="${f(q.y * s)}" font-size="${f(Math.max(4, q.pt * s / 28.35 * 0.9))}"${EST.numGris && grisDe(q.h) < 0.5 ? ' fill="#fff"' : ''}>${q.n}</text>`;
  const leyTxt = e => `${e.n} · ${e.nombre.replace(/^≈ /, '≈')}`;
  // La leyenda en el PDF, en el margen de abajo (en columnas si hacen falta)
  function leyendaPDF(doc, M, ley) {
    if (!ley.length) return;
    // A la derecha de la raya de 5 cm (que va abajo a la izquierda, de 1 a 7 cm)
    const mb = M.abajo != null ? M.abajo : M.m, fila = 0.38, y0 = M.h - mb + 0.5, filas = Math.max(1, Math.floor((mb - 0.5) / fila)), cols = Math.ceil(ley.length / filas), x0 = 8, ancho = (M.w - x0 - 0.5) / Math.max(1, cols);
    ley.forEach((e, k) => doc.texto(x0 + Math.floor(k / filas) * ancho, y0 + (k % filas) * fila, leyTxt(e), 7, 0.15));
  }
  // 5 · Pintar (3.10): lo de Colorear del kit y, debajo, cómo pintarlo en acuarela; ya no hay «Siguiente: en papel»
  // 3.14 · Cuánta mezcla preparar de cada color: su superficie en tu papel (según «Tu papel» y el tamaño de la pieza)
  // por lo que suele empapar una aguada en papel de acuarela de 300 g (de 0,01 a 0,02 ml por cm²). Es una orientación.
  const areaPoli = v => Math.abs(v.reduce((a, p, i) => { const q = v[(i + 1) % v.length]; return a + p.x * q.y - q.x * p.y; }, 0) / 2);
  function mezclaDe(pat, st) {
    const Ley = leyenda(st.colores); if (!Ley.length) return null;
    const { caras } = CARAS.calcular(pat), M = medidas(pat), R = M.R, A = caras.map(c => c.A != null ? Math.abs(c.A) : areaPoli(c.v)), tot = A.reduce((a, b) => a + b, 0);
    let papel;
    if (suelto(pat)) papel = tot * R * R;
    else if (M.obra) papel = M.obra.area * M.obra.hojas;   // 3.22: la superficie del mosaico de la obra (3.24: con su forma y todas sus hojas)
    else if (M.t && M.t.modo === 'mos') papel = bloqueNxN(pat, nDe(M.t)).piezas * areaPoli(pat.borde.v) * R * R;
    else papel = Math.max(0, (M.w - 2 * M.m) * (M.h - 2 * M.m));
    return Ley.map(e => { const a = caras.reduce((s2, c, i) => s2 + (String(st.colores[i] || '').toLowerCase() === e.h.toLowerCase() ? A[i] : 0), 0) / (suelto(pat) ? 1 : tot) * (suelto(pat) ? R * R : papel); return Object.assign({ cm2: a }, e); });
  }
  const ml = v => v < 1 ? 'menos de 1 ml' : `${String(Math.round(v * 10) / 10).replace('.', ',')} ml`;
  function pintarMezcla(pat, st) {
    const el = $('mezcla'); if (!el) return; const L = mezclaDe(pat, st);
    $('tarj-mezcla').hidden = !L;
    if (!L) return;
    // 3.36 · Con una carta elegida, con qué pinturas se hace cada color (las tuyas, si has marcado «Mis pinturas»): una sola con más o menos agua, o dos mezcladas
    const K = CARTAS[EST.carta] ? EST.carta : '', M = new Set((((EST.mias || {})[K]) || []).map(h => String(h).toLowerCase()));
    $('mezcla-como').textContent = K ? `Debajo de cada color, cómo sacarlo con ${M.size >= 2 ? 'tus pinturas de ' : 'las pinturas de '}${CARTAS[K].nombre}: una sola con más o menos agua o, si no llega, dos mezcladas (≈ si se queda algo lejos). Está calculado con los colores de la carta en pantalla: prueba la mezcla en un papel aparte antes de pintar.` : 'Elige una carta de acuarela (más arriba) y aquí saldrá también con qué pinturas hacer cada color.';
    el.innerHTML = L.map(e => `<li><i style="background:${e.h}" aria-hidden="true"></i><span><b>${e.n}</b> · ${esc(e.nombre)}: ${Math.round(e.cm2)} cm² · prepara ${ml(e.cm2 * 0.02 * 1.3)}${e.cm2 * 0.02 * 1.3 >= 5 ? ` (unas ${Math.ceil(e.cm2 * 0.02 * 1.3 / 5)} cucharaditas)` : ''}${K ? `<span class="receta">${(r => !r ? '' : r.t === 'papel' ? 'No se pinta: es el blanco del papel' : r.t === 'una' && r.d < 1 ? `Sin mezclar: la pintura sola, ${r.agua}` : `Mezcla: ${esc(ACUARELA.recetaTxt(r))}`)(ACUARELA.receta(K, e.h, M))}</span>` : ''}</span></li>`).join('');
  }
  function consejosPintar(st, pv, pat) {
    const ap = $('a-papel'); if (ap) ap.hidden = true;
    const panel = $('etapa').querySelector('.panel') || $('etapa');
    panel.insertAdjacentHTML('beforeend', `<section class="tarj" id="tarj-pintar"><h2 style="margin-top:0">Al pintar con acuarela</h2>
            <ul class="consejos-l" style="margin-bottom:0">
              <li>Primero los colores claros y al final los oscuros (las «Tandas de pintura» te dicen cuál va antes).</li>
              <li>No pintes a la vez dos piezas que se tocan: mientras están húmedas, el color pasa de una a otra. Pinta piezas separadas, deja secar y sigue con las de al lado.</li>
              <li>Prepara de una vez la mezcla de cada color para toda su superficie: si se acaba a mitad, cuesta volver a acertar el mismo tono.</li>
              <li>Prueba cada color en un trozo del mismo papel: al secar queda más claro.</li>
              <li>Quita la cinta cuando todo esté seco, despacio y tirando hacia fuera del dibujo.</li>
            </ul>
            <div class="ops mt"><button id="pn-ant">‹ Calcar</button></div>
          </section>
          <section class="tarj" id="tarj-mezcla" hidden><h2 style="margin-top:0">Cuánta mezcla preparar</h2>
            <p class="muted" style="margin-top:0">Para tu papel y el tamaño de pieza que elegiste: la superficie de cada color y cuánta mezcla líquida conviene preparar de una vez (lo que empapa una aguada en papel de 300 g, más un 30 % de reserva). Es una orientación: con papel más fino o capas más secas hace falta menos.</p>
            <p class="muted" id="mezcla-como" style="margin-top:0"></p>
            <ul class="orden-pintar" id="mezcla"></ul>
          </section>`);
    if (pat) { pintarMezcla(pat, st); $('etapa').addEventListener('click', () => setTimeout(() => pintarMezcla(pat, st), 0)); }
    $('pn-ant').onclick = () => { location.replace(location.hash.replace(/\/colorear$/, '/papel')); };
    $('tarj-pintar').insertAdjacentHTML('beforebegin', TXT_TANDAS);
    tandaVer = -1; pintarTandas(st, pv);
  }
  // ---------- 5 · Pintar (antes Colorear; la etapa entera es del kit de dibujo; «Otro color» activado) ----------
  // Colorear un rosetón suelto: sus piezas dentro de la circunferencia (como en Estrellas)
  function colorearSuelto(pat) {
    const st = PP(pat.id), { caras, ngrupos } = CARAS.calcular(pat), PVs = VECINAS.deLados(caras);
    cintaSet = new Set();
    const svg = (cols, lin, sel) => svgSuelto(pat, cols, lin, sel);
    const api = DIBUJO.colorear({
      masOpciones: cintaUI(pat),
      cont: $('etapa'), st, prefs: EST, guardar, caras, ngrupos, nombre: pat.nombre,
      app: { nombre: COL.nombre, web: COL.web },
      textos: { todo: 'toda la estrella', pinta: 'Pinta la estrella', pintada: 'Estrella pintada' },
      aria: `Dibujo para colorear: ${caras.length} piezas. Toca una pieza para pintarla con el color elegido. Con el teclado, flechas para elegir pieza e Intro para pintarla.`,
      svg, vb: () => VB,
      imagen: () => ({ cuerpo: svg(st.colores, st.lineas, -1), vb: VB, trazo: 0.012, nombre: `estrella-${pat.id}.png` }),
      otroColor: !!COL.otroColor, alPintar: () => pintarTandas(st, PVs)
    });
    cintaEnlazar(pat, st, () => api.pintar());
    consejosPintar(st, PVs, pat); empezarConColor(st); botonGrises();
  }
  // El rosetón suelto coloreado (también para «6 · Obra», 3.21)
  function svgSuelto(pat, cols, lin, sel) {
    const L = LINEAS[lin] || LINEAS.tinta, { caras } = CARAS.calcular(pat);
    const pieza = (i, c) => `<path class="cara${i === sel ? ' sel aqui' : ''}" data-i="${i}" d="M${c.v.map(p => f(p.x) + ' ' + f(-p.y)).join('L')}Z" fill="${cols[i] || '#fffdf8'}"/>`;
    // 3.71 · Con «Lazo» elegido: las piezas de colores y, encima, la cinta entrelazada (color de la cinta y de su contorno)
    const lazo = lazoSuelto(pat) ? (() => { const { rib, out } = cintaColores(pat, cols, L), ancho = Math.max(.045, (PP(pat.id).anchoCinta ?? ANCHO_CINTA.inicial) / 100); return `<g class="lazo-pintado" pointer-events="none" style="--d-tinta:${out};--d-fondo:${rib}">${dibujarCinta(geoCinta(pat), ancho, true, true)}</g>`; })() : '';
    return `<rect x="-1.17" y="-1.17" width="2.34" height="2.34" fill="none"/>` + caras.map((c, i) => pieza(i, c)).join('') + (lazo || `<g style="--d-tinta:${L[1]}">${tintaFinal(pat)}</g>`) + (pat.marco === 'hexagono' ? '' : bordeSVG(pat, `fill="none" stroke="${L[1]}" stroke-width="1.5" vector-effect="non-scaling-stroke"`));
  }
  function colorear(pat) {
    if (suelto(pat)) return colorearSuelto(pat);
    const st = PP(pat.id), { caras, ngrupos } = CARAS.calcular(pat), H = pat.vistaRep;
    cintaSet = new Set(caras.map((c, i) => /^(cinta|juntas?)\b/i.test(pat.nombres && pat.nombres[c.g] || '') ? i : -1).filter(i => i >= 0));
    // Si todas las piezas son iguales, al principio manda «que no se toquen dos del mismo color» (si no, saldría de un solo color)
    if (ngrupos === 1 && !st.regla) st.regla = 'vecinas';
    // Teclado: las flechas llevan a la pieza de al lado en esa dirección (una copia concreta, la «aquí»)
    const centro = c => GEO.P(c.v.reduce((s, p) => s + p.x, 0) / c.v.length, c.v.reduce((s, p) => s + p.y, 0) / c.v.length);
    const CO = corteObra(pat), CEN = caras.map(centro), Rc = !CO && recorte(pat), DV = CARAS.desplazamientos(pat, (CO ? CO.h : H) * 1.5 + 1.5 + alcRep(pat));
    // Con el recorte en rombo, solo se va a las figuras de dentro
    const gC = CO ? 0 : giroDe(pat), cajaR = Rc && (gC ? cajaPts(Rc.lista.flatMap(t => t.v.map(q => girar(q, gC)))) : Rc.caja);
    const kR = (i, d) => i + '|' + f(d.x) + ',' + f(d.y), SR = Rc && new Set(Rc.lista.map(t => kR(t.i, t.d))), dentroR = (i, d) => CO ? dentroPoli(GEO.add(CEN[i], d), CO.v) : !Rc || SR.has(kR(i, d));
    const DVR = Rc ? [...new Map(Rc.lista.map(t => [f(t.d.x) + ',' + f(t.d.y), t.d])).values()] : DV;
    const kO = CO && [CO.caja[0] - 0.05, CO.caja[1] + 0.05, CO.caja[2] - 0.05, CO.caja[3] + 0.05], vbP = h => CO ? vbCaja(kO) : Rc ? vbCaja(cajaR) : vb(h);
    const medio = CO ? GEO.P((CO.caja[0] + CO.caja[1]) / 2, (CO.caja[2] + CO.caja[3]) / 2) : Rc ? GEO.P((Rc.caja[0] + Rc.caja[1]) / 2, (Rc.caja[2] + Rc.caja[3]) / 2) : GEO.P(0, 0), HR = Rc || CO ? 1e9 : H;
    const nav = {
      inicio() { let m = 1e9, s = -1, a = null; for (const d of DVR) CEN.forEach((c, i) => { if (!dentroR(i, d)) return; const r = Math.hypot(c.x + d.x - medio.x, c.y + d.y - medio.y); if (r < m) { m = r; s = i; a = d; } }); return [s, a]; },
      vecina(sel, aqui, [dx, dy]) {
        // en pantalla la y va hacia abajo: con «abajo» se busca una y menor
        // con el mosaico girado, las direcciones son las de la pantalla: se comparan los centros ya girados
        const yo = girar(GEO.add(CEN[sel], aqui), gC); let mejor = null, d0 = 1e9;
        for (const d of DVR) CEN.forEach((c, i) => {
          const q = girar(GEO.add(c, d), gC), x = q.x, y = q.y; if (Math.abs(x) > HR || Math.abs(y) > HR || !dentroR(i, d) || (i === sel && Math.abs(d.x - aqui.x) < 1e-6 && Math.abs(d.y - aqui.y) < 1e-6)) return;
          const ex = x - yo.x, ey = -(y - yo.y), a = ex * dx + ey * dy; if (a <= 1e-6) return;
          const lat = Math.abs(ex * dy - ey * dx); if (lat > a * 1.2) return;
          const s = a + 2 * lat; if (s < d0) { d0 = s; mejor = [i, d]; }
        });
        return mejor;
      }
    };
    const nRefl = MODULOS.reflejadas(pat).filter(Boolean).length, PVm = caras.every(c => c.vec) ? caras.map(c => c.vec) : undefined;
    const api = DIBUJO.colorear({
      masOpciones: cintaUI(pat) + (nRefl ? `<label class="fila" style="margin-bottom:8px"><input type="checkbox" id="refl-osc"> Reflejos un poco más oscuros: las ${nRefl} piezas que son la imagen en un espejo de otra (como en algunos alicatados)</label>` : ''),
      cont: $('etapa'), st, prefs: EST, guardar, caras, ngrupos, nombre: pat.nombre,
      app: { nombre: COL.nombre, web: COL.web },
      textos: { todo: 'el mosaico entero', pinta: 'Pinta el mosaico', pintada: 'Mosaico pintado' },
      aria: `${CO ? `Mosaico para colorear con la forma de tu obra (${CO.nombre}). ` : ''}Mosaico para colorear${Rc ? `, recortado (${FORMAS_R[corte(pat).forma].split(':')[0].toLowerCase()}) con ${Rc.centros.length === 1 ? 'una roseta' : Rc.centros.length + ' rosetas'}` : ''}: ${caras.length} piezas distintas, que se repiten. Toca una pieza para pintarla con el color elegido; se pinta en todas sus copias. Con el teclado, flechas para ir a la pieza de al lado e Intro para pintarla.`,
      svg: (cols, lin, sel, aqui) => svgColor(pat, cols, lin, sel, 0, aqui),
      vb: () => vbP(H),
      imagen: () => ({ cuerpo: svgColor(pat, st.colores, st.lineas, -1, H), vb: vbP(H), nombre: `mosaico-${pat.id}.png` }),
      nav, otroColor: !!COL.otroColor, vecinas: PVm, alPintar: () => pintarTandas(st, PVm || VECINAS.deLados(caras)), propias: pat.propias, tituloPropias: 'Colores del alicatado', tituloOriginal: 'Como el original', tituloVariantes: 'Variantes de este alicatado', reserva: cintaDoble(pat),
      mini: cols => `<svg viewBox="${vbP(H * 0.7)}" aria-hidden="true" focusable="false">${svgColor(pat, cols, st.lineas, -1, H * 0.7)}</svg>`
    });
    cintaEnlazar(pat, st, () => api.pintar());
    if (nRefl) { $('refl-osc').checked = !!st.reflOscuro; $('refl-osc').onchange = e => { st.reflOscuro = e.target.checked; guardar(); api.pintar(); }; }
    consejosPintar(st, PVm || VECINAS.deLados(caras), pat); empezarConColor(st); botonGrises();
  }
  // 3.17 · «En grises» como botón junto al dibujo (además de la casilla), y se recuerda: el claro y el oscuro mandan al pintar
  function botonGrises() {
    const c = $('grises'), d = $('desh'); if (!c || !d || $('ver-gris')) return;
    d.insertAdjacentHTML('afterend', '<button class="redondo" id="ver-gris" aria-pressed="false" aria-label="En grises: ver el claro y el oscuro"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor"/></svg></button>');
    const b = $('ver-gris'), poner = v => { c.checked = v; c.dispatchEvent(new Event('change')); b.setAttribute('aria-pressed', v); EST.verGris = v; guardar(); };
    b.onclick = () => poner(!c.checked);
    c.addEventListener('change', () => { b.setAttribute('aria-pressed', c.checked); if (EST.verGris !== c.checked) { EST.verGris = c.checked; guardar(); } });
    if (EST.verGris) poner(true);
  }
  // 3.17 · La primera vez, Pintar no empieza en blanco: con la primera paleta (la del original o la histórica), como consejo de partida
  function empezarConColor(st) {
    if (st.colorInicial || Object.keys(st.colores || {}).length) return;
    const b = document.querySelector('#paletas button[data-p]'); if (!b) return;
    st.colorInicial = true; b.click(); st.colorAuto = JSON.stringify(st.colores); guardar();
    const n = (b.querySelector('.pal-n, b, strong') || b).textContent.trim().split('\n')[0], m = $('col-msg');
    if (m) m.textContent = `Empieza con los colores de «${n}». Toca otra paleta, o una pieza, para cambiarlos.`;
  }
