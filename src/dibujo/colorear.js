/* ===== Kit de dibujo · la etapa Colorear (© 2026 Carlos Moreno Otto) =====
   Paletas en grupos que pintan todo el dibujo (y cambian los colores de sitio), retocar pieza a pieza, cartas de acuarela,
   «Con qué pintar» y la lista de la compra, color de las líneas, deshacer, teclado, zoom, guardar la imagen y, si la app
   lo quiere, «Otro color» con miniaturas para comparar.
   DIBUJO.colorear(o) pinta la etapa en o.cont. Lo que pone la app:
     st, prefs, guardar   estado del dibujo (colores, paleta, giro, color, igual, lineas), estado general (carta) y guardar()
     caras, ngrupos       las piezas para colorear ({ v, g, A }) y cuántos grupos de piezas iguales hay
     nombre, app          nombre del dibujo y { nombre, web } de la app (para la lista de la compra)
     textos               { todo: 'toda la estrella', pinta: 'Pinta la estrella', pintada: 'Estrella pintada' }
     aria                 descripción del dibujo para el lector de pantalla
     svg(cols, lineas, sel, aqui), vb()   el dibujo coloreado y su viewBox
     imagen()             { cuerpo, vb, nombre, trazo } para «Guardar imagen»
     papel                enlace de «Siguiente: en papel»
     nav                  (opcional) { inicio(), vecina(sel, aqui, [dx, dy]) } para ir con las flechas a la pieza de al lado
     vecinas              (opcional) vecinas[i]: piezas que tocan la i, también en otras copias del mosaico (si no, por lados iguales)
     otroColor, mini(cols) (opcional) el botón «Otro color» y la miniatura de cada opción
     masOpciones, alPintar (opcional) html al principio de «Líneas del dibujo» y lo que hacer cada vez que se repinta
     propias, tituloPropias (opcional, kit 1.2) paletas del dibujo, { n, d, c, porGrupo }: cada grupo de piezas lleva su color
                          tal cual (los colores del alicatado original); salen las primeras, en su propio grupo
   Piezas vecinas (kit 1.1): las paletas dicen si cumplen «dos piezas que se tocan no llevan el mismo color» y reparten
   sus colores sin choques; «Completar» añade los colores que faltan; al retocar, Permitir / Avisar / No dejar (prefs.vecinas),
   pincel con los colores que chocan tachados, «Ver choques» y «Arreglar choques». Ver vecinas.js.
   Kit 1.10 (Mosaicos 3.36): paletas de una sola pintura (aguadas), «Mis pinturas» (las que ya tienes de la carta),
   color dominante y acento, comparar dos paletas con la parte de cada color, el color de la cinta o de las juntas de
   cada paleta (st.junta), y las paletas del dibujo en dos grupos: la del original (original: true) y sus variantes.
     tituloOriginal       (opcional) título del grupo de la paleta del original
     reserva              (opcional) true: el color de la cinta de la paleta no se reparte entre las piezas (si quedan bastantes)
   Kit 1.15 (Mosaicos 3.81): Pintar más claro. Un solo botón «Barajar» (los colores de la paleta, de sitio); «Colores al azar»,
   las miniaturas, los grises, dominante y acento, comparar y las líneas van plegados bajo «Afinar»; «✓ Cumple» solo sale si
   alguna paleta no cumple; la regla de las vecinas, en «Más opciones» del pincel; «Guardar imagen», en su tarjeta (#tarj-img);
   las paletas retiradas («oculta») no se enseñan y dejan su sitio a la que queda («en»).
   Kit 1.17 (Mosaicos 3.89): «Otro color» pasa a ser «Variaciones», con su botón junto a «Barajar». Tres vistas: «Con esta
   paleta» (los repartos de la paleta y combinaciones al azar), «Con otras paletas» (lo de antes) y «Guardadas» (st.favs,
   hasta 12 por dibujo). Cada miniatura dice su contraste (claridad de los dos colores que más ocupan: alto, medio o bajo,
   con barras de distinta altura); «Fijar el color de las piezas más grandes» y «Ver en grises» dentro de la ventana.
   Kit 1.18 (Mosaicos 3.90): la marca y «Mis pinturas» son de la caja de pinturas (caja.js, Ajustes), para toda la app;
   prefs.carta y prefs.mias la leen y la escriben. En «En papel», el resumen de la caja con «Cambiar mi caja de pinturas».
   Paleta «Con mis pinturas» (la primera, con una marca y 2 pinturas o más): el blanco del papel y las tuyas que más se
   distinguen en claridad; «Otras de mis pinturas» (st.miasSem) elige otras. En Retocar, «Solo mis pinturas» (prefs.pincelMias)
   y en cada color del pincel su número de claridad (1, muy clara; 9, muy oscura). Si dos piezas vecinas quedan con la misma
   claridad, se avisa. «Hoja de pruebas» (PDF A4): los colores del dibujo y tus pinturas, con casillas para probarlas en papel.
   Devuelve { pintar, deseleccionar }. */
DIBUJO.colorear = function (o) {
  const EN_ = () => typeof INGLES !== 'undefined' && !!INGLES;   // kit 1.25
  const $ = id => document.getElementById(id), { esc, anunciar } = DIBUJO;
  // Paletas propias del dibujo (kit 1.2): se quitan las del dibujo anterior y se ponen las de este, al final de PALETAS
  const DEL_DIBUJO = ['propias', 'original'], delDibujo = p => DEL_DIBUJO.includes(p.g);
  for (let i = PALETAS.length - 1; i >= 0; i--) if (delDibujo(PALETAS[i])) PALETAS.splice(i, 1);
  for (let i = GRUPOS_PAL.length - 1; i >= 0; i--) if (DEL_DIBUJO.includes(GRUPOS_PAL[i][0])) GRUPOS_PAL.splice(i, 1);
  const N_KIT = PALETAS.length;
  if (o.propias && o.propias.length) {
    // kit 1.10: primero la paleta del original (si la hay), luego sus variantes; los índices siguen el orden de o.propias
    PALETAS.push(...o.propias.map(p => Object.assign({ g: p.original ? 'original' : 'propias' }, p)));
    if (o.propias.some(p => !p.original)) GRUPOS_PAL.unshift(['propias', o.propias.some(p => p.original) ? (o.tituloVariantes || 'Variantes') : (o.tituloPropias || 'Colores del original')]);
    if (o.propias.some(p => p.original)) GRUPOS_PAL.unshift(['original', o.tituloOriginal || 'Como el original']);
  }
  const st = o.st, prefs = o.prefs, caras = o.caras, ng = Math.max(1, o.ngrupos || 1), T = o.textos;
  st.colores = st.colores || {};
  // kit 1.10: la paleta se guarda también por su nombre (st.palN): las del dibujo van detrás de las del kit y cambian de
  // número cuando el kit añade paletas (en la 1.10, las de una sola pintura)
  // (kit 1.11: y las de época, que van justo después de las de una sola pintura)
  { const U0 = PALETAS.findIndex(p => p.una), nU = PALETAS.filter(p => p.una).length + PALETAS.filter(p => p.g === 'epoca').length + PALETAS.filter(p => p.mias).length;   // kit 1.18: y «Con mis pinturas»
    if (st.palN == null && U0 >= 0 && st.paleta >= U0 && st.paleta + nU < PALETAS.length) st.paleta += nU;
    else if (st.palN != null && !(PALETAS[st.paleta] && PALETAS[st.paleta].n === st.palN)) { let k = PALETAS.findIndex(p => p.n === st.palN && !p.oculta); if (k < 0) k = PALETAS.findIndex(p => (p.ant || []).includes(st.palN) && !p.oculta); if (k < 0) k = PALETAS.findIndex(p => p.n === st.palN || (p.ant || []).includes(st.palN)); if (k >= 0) st.paleta = k; }
    // kit 1.15: una paleta retirada deja su sitio a la que queda en su lugar (los colores del dibujo no se tocan)
    { const P = PALETAS[st.paleta]; if (P && P.oculta) { const k = PALETAS.findIndex(p => p.n === P.en && !p.oculta); if (k >= 0) st.paleta = k; } } }
  let pal = PALETAS[st.paleta] ? st.paleta : Math.max(0, PALETAS.findIndex(p => !p.oculta)), sel = -1, aqui = null, deshacer = [];
  if (PALETAS[st.paleta]) st.palN = PALETAS[st.paleta].n;
  const ponPal = p => { pal = st.paleta = p; st.palN = PALETAS[p].n; };
  st.extra = st.extra || {}; st.regla = st.regla === 'vecinas' ? 'vecinas' : 'familia';
  const PV = o.vecinas || VECINAS.deLados(caras);
  // Colores parecidos: con poca diferencia de claridad (L* < 15) no se distinguen bien en el papel
  const parecido = (a, b) => a !== b && Math.abs(ACUARELA.claridad(a) - ACUARELA.claridad(b)) < 15;
  const UC = {}, U = () => UC[st.regla] || (UC[st.regla] = VECINAS.unidades(caras, PV, st.regla));
  const MC = {}, minimo = () => MC[st.regla] || (MC[st.regla] = VECINAS.minimo(U()));
  const modo = () => ['permitir', 'avisar', 'no'].includes(prefs.vecinas) ? prefs.vecinas : 'avisar';
  let marca = new Set(), cambio = new Set(), verChoques = false, toque = null, pend = -1;   // kit 1.26: toque = la copia tocada ({ i, n }); pend = pieza que espera color en la bandeja
  const carta = () => (typeof CAJA !== 'undefined' ? CAJA.carta() : CARTAS[prefs.carta] ? prefs.carta : '');
  // kit 1.10 · Paletas de una sola pintura: sin carta, sus aguadas; con una carta, las de su pintura oscura más parecida
  const UNA = {}, pintUna = p => { const k = carta() + '|' + p; return UNA[k] || (UNA[k] = ACUARELA.oscura(carta(), PALETAS[p].una)); };
  const cDe = p => { const P = PALETAS[p]; if (P.mias) return cMias(); if (!P.una || !carta()) return P.c; const c = pintUna(p); return ACUARELA.aguadas(ACUARELA.nombre(c), c[3]); };
  const nomPal = p => PALETAS[p].una && carta() ? pintUna(p)[1] : PALETAS[p].n;
  // La pintura de un color: [pintura, exacta]. Una aguada es de su pintura; el blanco del papel no lleva pintura
  const pint = h => { const a = ACUARELA.aguada(h); return a ? (a.papel ? null : ACUARELA.pintura(carta(), a.base)) : ACUARELA.pintura(carta(), h); };
  const aPintura = h => { if (ACUARELA.aguada(h)) return h.toLowerCase(); const r = ACUARELA.pintura(carta(), h); return r ? r[0][3].toLowerCase() : h; };
  // kit 1.10 · Mis pinturas: las que ya tienes de la carta elegida (prefs.mias[carta], para todos los dibujos)
  const mias = () => typeof CAJA !== 'undefined' ? CAJA.mias(carta()) : new Set(((prefs.mias || {})[carta()] || []).map(h => String(h).toLowerCase()));
  // kit 1.18 · Tus pinturas (sin los blancos: el blanco es el del papel), de claro a oscuro
  const misPint = () => { const M = mias(); return carta() ? ACUARELA.ordenada(carta()).filter(c => M.has(c[3].toLowerCase()) && ACUARELA.claridad(c[3]) < 93) : []; };
  // La paleta «Con mis pinturas»: el blanco del papel y las tuyas que más se distinguen en claridad (con st.miasSem, otras)
  function cMias() {
    const L = misPint(), papel = ['Blanco del papel', ACUARELA.PAPEL]; if (!L.length) return [papel];
    const k = Math.min(L.length, Math.max(minimo().k - 1, 3)), sem = st.miasSem || 0;
    let x = 11 + sem * 7919; const azar = () => (x = (x * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 3; i++) azar();
    const cl = c => ACUARELA.claridad(c[3]), Lp = ACUARELA.claridad(ACUARELA.PAPEL);
    const el = [sem ? L[Math.floor(azar() * L.length)] : L[L.length - 1]];
    while (el.length < k) {
      let m = null, d0 = -1;
      for (const c of L) { if (el.includes(c)) continue; const d = Math.min(Lp - cl(c), ...el.map(e => Math.abs(cl(e) - cl(c)))) + (sem ? azar() * 14 : 0); if (d > d0) { d0 = d; m = c; } }
      if (!m) break; el.push(m);
    }
    return [papel].concat(el.sort((a, b) => cl(b) - cl(a)).map(c => [ACUARELA.nombre(c), c[3].toLowerCase()]));
  }
  const esMias = p => !!(PALETAS[p] && PALETAS[p].mias);
  // Las cachés de cada paleta llevan, en la de «Con mis pinturas», las pinturas y st.miasSem
  const kp = p => esMias(p) ? p + ':' + (st.miasSem || 0) + ':' + [...mias()].join() : p;
  // Colores del pincel: los de la paleta o, con una marca elegida, toda su carta de claro a oscuro (con una sola pintura, sus aguadas)
  // kit 1.18: con «Solo mis pinturas» (y alguna marcada), el blanco del papel y las tuyas
  const pincelMias = () => !!carta() && prefs.pincelMias !== false && misPint().length > 0 && !PALETAS[pal].una;
  const pincel = () => pincelMias() ? [['Blanco del papel', ACUARELA.PAPEL]].concat(misPint().map(c => [ACUARELA.nombre(c), c[3].toLowerCase()])) : carta() && !PALETAS[pal].una ? ACUARELA.ordenada(carta()).map(c => [ACUARELA.nombre(c), c[3].toLowerCase()]) : cDe(pal).concat(st.extra[pal] || []);
  let col = st.color || cDe(pal)[1][1];
  const igual = () => st.igual !== false;
  const tira = c => `<span class="pal-tira" aria-hidden="true">${c.map(x => `<i style="background:${x[1]}"></i>`).join('')}</span>`;
  const grupos = GRUPOS_PAL.filter(([g]) => PALETAS.some(p => p.g === g && !p.oculta)).map((x, i) => [x, x[0] === 'mias' ? -3 : o.propias && o.propias.length && x[0] === 'libros' ? -1 : DEL_DIBUJO.includes(x[0]) ? -2 : i]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  o.cont.innerHTML = `
      <div class="cz">
        <div class="lienzo fijo" id="lz"><svg class="dib" id="dib" viewBox="${o.vb()}" role="application" tabindex="0" aria-label="${esc(o.aria)}" aria-describedby="col-estado"></svg>
          <div class="sobre"><button class="redondo" id="desh" aria-label="Deshacer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg></button></div>
          <div class="bandeja" id="bandeja" hidden><p class="bandeja-t" id="bandeja-t"></p><div class="bandeja-av" id="bandeja-av" hidden><p id="bandeja-avt"></p><button type="button" id="bandeja-arr">${EN_() ? 'Fix clashes' : 'Arreglar choques'}</button></div><div class="bandeja-c" role="group" aria-labelledby="bandeja-t" id="bandeja-c"></div><button type="button" class="bandeja-x" id="bandeja-x" aria-label="${EN_() ? 'Close the colours' : 'Cerrar los colores'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div></div>
        <div class="panel">
          <section class="tarj"><h2 style="margin-top:0">Paletas</h2>
            <p class="muted" style="margin:0 0 6px">Toca una paleta para pintar ${T.todo}.</p>
            <p class="vec-nota" id="vec-nota" style="margin:0 0 6px" hidden></p>
            <div id="regla" hidden><p style="margin:0 0 4px" id="h-regla"></p><div class="ops" role="group" aria-labelledby="h-regla"><button data-r="familia">Cada familia, de un color</button><button data-r="vecinas">Que no se toquen</button></div></div>
            <label class="fila" id="fila-solo" hidden><input type="checkbox" id="solo"> Solo las que no juntan dos piezas del mismo color</label>
            <label class="fila" id="fila-mias" hidden><input type="checkbox" id="mias-solo"> Solo las paletas que salen con mis pinturas</label>
            <p class="muted" id="mias-nota" style="margin:0 0 6px" hidden>Ninguna paleta sale solo con las pinturas que has marcado: se enseñan todas, con las que faltan en cada una.</p>
            <div id="paletas"></div>
            <p class="muted mt" id="pal-nota" aria-live="polite" style="margin-bottom:0"></p>
            <div class="ops mt" id="pal-arreglo" hidden><button id="completar"></button><button id="quitar-extra">Quitar los colores añadidos</button></div>
            <div class="ops mt"><button id="girar">🎲 Barajar</button><button id="otras-mias" hidden>🎨 Otras de mis pinturas</button>${o.otroColor ? '<button id="otro">🔀 Variaciones</button>' : ''}<button id="borrar">Borrar colores</button></div>
            <h3 class="kit-afinar-t" id="h-afinar">Afinar los colores</h3>
            <details class="mt kit-mas kit-afinar"><summary>Consejos para elegir los colores</summary><ol class="consejos-color">
              <li>Empieza con un fondo claro, un color dominante y un acento, y repite el dominante siempre en las mismas piezas para que se lea el ritmo del patrón.</li>
              <li>Usa de 3 a 5 colores: la riqueza la pone la geometría.</li>
              <li>Que el color siga la simetría: cada familia de piezas, siempre del mismo color.</li>
              <li>Dos piezas que se tocan no van del mismo color (la regla del alicatado).</li>
              <li>Deja la cinta del lazo en blanco o muy clara.</li>
              <li>Mejor contraste de claro y oscuro que de color: si se lee en blanco y negro, funciona.</li>
              <li>Con acuarela, pinta primero los huecos más oscuros y reserva la cinta con el blanco del papel (o con líquido de enmascarar si es muy fina). El oro, al final.</li>
              <li>Al tocar una paleta, su primer color va a las piezas más grandes y dos piezas que se tocan no llevan el mismo color. «Barajar» (o volver a tocar la paleta) cambia esos mismos colores de sitio.</li></ol></details>
            <details class="mt kit-mas kit-afinar" id="mas-probar"><summary>🧪 Más maneras de probar</summary>
              <div class="ops"><button id="probar">Colores al azar</button></div>
              <p class="muted" style="margin:4px 0 0">«Colores al azar» usa solo algunos colores de la paleta, repartidos de otra manera.</p>
              <label class="fila mt"><input type="checkbox" id="grises"> Ver en claro y oscuro (en grises)</label>
              <p class="muted" style="margin:4px 0 0">Si dos piezas que se tocan se confunden en gris, también se confundirán en el papel: cambia una por un color más claro o más oscuro.</p></details>
            <details class="mt kit-mas kit-afinar" id="dya"><summary>🎯 Color dominante y acento</summary>
              <p class="muted" style="margin:0 0 6px">Elige qué color manda (irá a la mayor parte del dibujo) y cuál es el acento (solo a las piezas más pequeñas). Los demás se reparten entre el resto.</p>
              <div class="kit-dos"><label class="kit-campo"><span>Dominante</span><select id="dya-d"></select></label><label class="kit-campo"><span>Acento</span><select id="dya-a"></select></label></div>
              <div class="ops mt"><button id="dya-ok">Repartir así</button></div><p class="msg" id="dya-msg" role="status" aria-live="polite"></p></details>
            <details class="mt kit-mas kit-afinar" id="cmp2"><summary>🪞 Comparar dos paletas</summary>
              <p class="muted" style="margin:0 0 6px">El mismo dibujo con dos paletas, una al lado de la otra. Debajo, la parte del dibujo que lleva cada color, de claro a oscuro.</p>
              <div class="cmp2" id="cmp2-caja"></div><p class="msg" id="cmp2-msg" role="status" aria-live="polite"></p></details>
            <details class="mt kit-mas kit-afinar" id="lin-d"><summary>✒️ Líneas del dibujo</summary>
              ${o.masOpciones || ''}
              <p style="margin:0 0 4px">Líneas</p><div class="ops" role="group" aria-label="Color de las líneas" id="lineas">${Object.entries(LINEAS).map(([k, v]) => `<button data-l="${k}">${v[0]}</button>`).join('')}</div></details>
          </section>
          <section class="tarj"><h3 style="margin-top:0">Retocar pieza a pieza</h3>
            <p class="muted" id="col-estado" aria-live="polite" style="margin:0 0 8px"></p>
            <div class="muestras" role="group" aria-label="Colores del pincel" id="muestras"></div>
            <p class="muted" id="h-toque" style="margin:6px 0 0">Toca una pieza para pintarla del color elegido; tócala otra vez para quitarle el color.</p>
            <p class="muted" id="h-cl" style="margin:6px 0 0">El número de cada color es su claridad: 1, muy clara; 9, muy oscura.</p>
            <label class="fila mt" id="fila-pmias" hidden><input type="checkbox" id="pincel-mias"> Solo mis pinturas</label>
            <label class="fila mt"><input type="checkbox" id="igual"> Pintar a la vez todas las piezas iguales<span id="igual-nota"></span></label>
            <div class="ops mt"><button id="ver-choques" aria-pressed="false">Ver choques</button><button id="arreglar">🩹 Arreglar choques</button></div>
            <p class="msg" id="vec-msg" role="status" aria-live="polite"></p>
            <details class="mt kit-mas kit-afinar" id="vec-d"><summary>Más opciones</summary>
              <p style="margin:0 0 4px" id="h-vec">Si dos piezas que se tocan quedan del mismo color:</p>
              <div class="ops" role="group" aria-labelledby="h-vec" id="vec-modo"><button data-m="permitir">Permitir</button><button data-m="avisar">Avisar</button><button data-m="no">No dejar</button></div></details>
          </section>
          <section class="tarj"><h3 style="margin-top:0" id="h-carta">Carta de acuarela</h3>
            <div class="ops" role="group" aria-labelledby="h-carta" id="cartas"><button data-cv="">Ninguna</button>${Object.entries(CARTAS).map(([k, v]) => `<button data-cv="${k}">${v.nombre}${k === 'wn' ? ' (W&amp;N)' : ''}</button>`).join('')}</div>
            <p class="muted mt" style="margin-bottom:0">Elige la marca con la que vas a pintar: los colores del dibujo pasan a sus pinturas, con el nombre y la referencia de cada una, y el pincel muestra su carta. En pantalla los colores son aproximados.</p>
            <div class="caja-res mt" id="mias-d" hidden><p style="margin:0 0 6px"><b id="mias-s">🎨 Mis pinturas</b> · <span id="mias-r"></span></p>
              <p class="muted" style="margin:0 0 6px">Tu caja de pinturas vale para todos los dibujos: se cambia en Ajustes. Cada paleta dice si sale con tus pinturas, la lista de la compra lleva solo las que te faltan y las mezclas se calculan con las tuyas.</p>
              <div class="ops"><button id="caja-ir">🎨 Cambiar mi caja de pinturas</button><button id="mias-dib">Marcar las de este dibujo</button></div></div>
            <div class="ops mt"><button id="hoja-pr">🧪 Hoja de muestras (PDF)</button></div>
            <p class="muted" style="margin:4px 0 0">Una hoja A4 para pintar en tu mismo papel antes de empezar: cada color con el número de la plantilla numerada, una casilla sola, otra junto a su vecina y un renglón para apuntar la receta que funcionó. Al final, tus pinturas.</p>
            <p class="msg" id="hoja-msg" role="status" aria-live="polite"></p>
            <div id="con-que" hidden><h4 class="mt" style="margin-bottom:4px">Con qué pintar</h4><p class="muted" id="carta-marca" style="margin:0 0 6px"></p><ul class="pinturas" id="lista-pint"></ul>
              <p class="muted" style="margin:0 0 6px">Debajo de cada pintura, su pigmento (el código de la etiqueta, como PB29), si es transparente u opaca, si granula y si mancha el papel (no se puede corregir). Sale del nombre de la pintura: confírmalo en la etiqueta del tubo. Las mezclas prefieren pinturas de un solo pigmento, que ensucian menos.</p>
              <div class="ops"><button id="compra">🛒 Lista de la compra</button></div></div>
          </section>
          <section class="tarj" id="tarj-orden" hidden><h3 style="margin-top:0">Orden para pintar</h3>
            <p class="muted" style="margin:0 0 6px">De claro a oscuro, con la parte del dibujo que lleva cada color. Con acuarela, deja secar cada color antes del siguiente.</p>
            <ol class="orden-pintar" id="orden"></ol></section>
          <section class="tarj" id="tarj-img"><h3 style="margin-top:0">Guardar imagen</h3>
            ${DIBUJO.imgOpcionesHTML('img-op')}
            <div class="ops mt"><button id="bajar">⬇️ Guardar imagen</button><button class="prim" id="a-papel">Siguiente: en papel ›</button></div>
            <p class="msg" id="col-msg" role="status" aria-live="polite"></p>
          </section>
        </div>
      </div>`;
  // kit 1.10: con una carta, se guardan también las pinturas usadas (para la cartela de la obra)
  const guardar = () => { st.pinturas = carta() ? { carta: carta(), l: lista().map(e => (e.exacta ? '' : '≈ ') + ACUARELA.nombre(e.c)) } : null; o.guardar(); };
  const dib = $('dib'), lz = $('lz'); DIBUJO.fijar(lz); DIBUJO.zoomable(lz);
  $('grises').onchange = e => dib.classList.toggle('grises', e.target.checked);   // kit 1.3: el dibujo en grises, para juzgar el claro y el oscuro
  $('igual').checked = igual(); $('igual').onchange = e => { st.igual = e.target.checked; guardar(); };
  // kit 1.29 · En las paletas del dibujo los nombres son los de sus piezas («Zafate»): como nombre de un color confunden. Se da el del color
  const COLS_NOM = PALETAS.filter(p => !delDibujo(p)).flatMap(p => p.c);
  const nomCol = (n, h) => delDibujo(PALETAS[pal]) && PALETAS[pal].c.some(x => x[1] === h && x[0] === n) ? ACUARELA.nombreLibre(h, COLS_NOM) : n;
  const nombreDe = hex => {
    const a = ACUARELA.nombreAguada(carta(), hex); if (a) return a;
    const r = ACUARELA.pintura(carta(), hex); if (r) return (r[1] ? '' : '≈ ') + ACUARELA.nombre(r[0]);
    return ACUARELA.nombreLibre(hex, (delDibujo(PALETAS[pal]) ? [] : PALETAS[pal].c).concat(COLS_NOM));   // kit 1.9: exacto, ≈ el más parecido o su descripción, nunca solo «color»
  };
  // Pinturas que usa el coloreado: [pintura, exacta, piezas]
  function lista() {
    const M = new Map();
    for (const h of Object.values(st.colores)) { const r = pint(h); if (!r) continue; const e = M.get(r[0][3]) || { c: r[0], exacta: true, n: 0 }; e.n++; if (!r[1]) e.exacta = false; M.set(r[0][3], e); }
    const T = mias(); return [...M.values()].map(e => Object.assign(e, { tengo: T.has(e.c[3].toLowerCase()) })).sort((a, b) => b.n - a.n);
  }
  function muestras() {
    $('paletas').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.p === pal && Object.keys(st.colores).length > 0));
    const P = pincel(); if (!P.some(x => x[1] === col)) col = st.color = P[Math.min(1, P.length - 1)][1];
    const caja = $('muestras'), sc = caja.scrollTop;
    caja.classList.toggle('carta', !!carta() && !PALETAS[pal].una);
    caja.setAttribute('aria-label', carta() && !PALETAS[pal].una ? 'Colores de la carta ' + CARTAS[carta()].nombre : 'Colores de la paleta ' + nomPal(pal));
    // kit 1.18: cada color con su número de claridad (1, muy clara; 9, muy oscura), que no depende de ver el color;
    // el nombre accesible sale del contenido («Ultramar, claridad 7»), sin aria-label (así coincide con lo que se ve)
    caja.innerHTML = P.map(([n, h]) => { const x = sel >= 0 && choca(sel, h), v = ACUARELA.n9(h); return `<button data-c="${h}" aria-pressed="${h === col}"${x ? ' class="choca"' : ''}><i style="background:${h}"></i><span>${esc(nomCol(n, h))}</span><b class="cl"><small class="sr-only">, claridad </small>${v}</b>${x ? '<small class="sr-only"> (choca con una pieza vecina)</small>' : ''}</button>`; }).join('');
    caja.scrollTop = sc; bandeja(P);
    $('lineas').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === (st.lineas || 'tinta')));
    $('cartas').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.cv === carta()));
    $('vec-modo').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === modo()));
    $('regla').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === st.regla));
    $('ver-choques').hidden = modo() === 'permitir'; $('ver-choques').setAttribute('aria-pressed', verChoques && modo() !== 'permitir');
    $('igual-nota').textContent = st.regla === 'vecinas' && U().juntas.length ? ' (las que no se tocan)' : '';
    $('otras-mias').hidden = !esMias(pal) || misPint().length <= 3;
    $('fila-pmias').hidden = !(carta() && misPint().length && !PALETAS[pal].una); $('pincel-mias').checked = prefs.pincelMias !== false;
    notaPaleta(); llenarDya(); pintarMias();
  }
  function pintar() {
    if (!$('tarj-orden')) return;   // kit 1.28: un aviso que llega tarde, ya en otra etapa
    dib.setAttribute('viewBox', o.vb());
    dib.innerHTML = o.svg(st.colores, st.lineas, sel, aqui); const n = Object.keys(st.colores).length;
    // Orden para pintar: los colores usados, de claro a oscuro, con su parte de la superficie y cuántas piezas distintas llevan
    { const area = c => c.A != null ? c.A : Math.abs(c.v.reduce((s, p, i) => { const q = c.v[(i + 1) % c.v.length]; return s + p.x * q.y - q.x * p.y; }, 0) / 2);
      const tot = caras.reduce((s, c) => s + area(c), 0), por = new Map();
      caras.forEach((c, i) => { const h = st.colores[i]; if (!h) return; const k = h.toLowerCase(), e = por.get(k) || { h, a: 0, n: 0 }; e.a += area(c); e.n++; por.set(k, e); });
      const L = [...por.values()].sort((a, b) => ACUARELA.claridad(b.h) - ACUARELA.claridad(a.h)), pct = a => Math.max(1, Math.round(100 * a / tot));
      $('tarj-orden').hidden = !L.length;
      $('orden').innerHTML = L.map(e => `<li data-h="${e.h.toLowerCase()}" data-pct="${pct(e.a)}"><i style="background:${e.h}" aria-hidden="true"></i><span><b>${esc(nombreDe(e.h))}</b> · ${pct(e.a)} % del dibujo · ${/^cintas?\b/i.test(nombreDe(e.h)) ? 'la cinta entera (si es del color del papel, no se pinta: se deja en blanco)' : e.n === 1 ? '1 pieza distinta' : e.n + ' piezas distintas'}</span></li>`).join('')
        + (n < caras.length && L.length ? `<li class="sin"><i aria-hidden="true"></i><span>Sin pintar (el blanco del papel) · ${pct(tot - L.reduce((s, e) => s + e.a, 0))} % del dibujo</span></li>` : ''); }
    const todas = verChoques && modo() !== 'permitir' ? new Set(VECINAS.choques(st.colores, PV).flat()) : new Set();
    // Marcas encima de la pieza: un trazo blanco ancho y otro oscuro a rayas (choque) o a puntos (cambiada), que se ven sobre cualquier color
    const marcar = (x, c) => { for (const k of [c, 'm-claro']) { const a = x.cloneNode(); a.removeAttribute('data-i'); a.removeAttribute('style'); a.setAttribute('class', k); a.setAttribute('fill', 'none'); a.setAttribute('aria-hidden', 'true'); x.after(a); } };
    // kit 1.26 · Al tocar con el dedo, el choque se marca solo en la copia tocada (antes, en todas las copias de las piezas que chocan); el resto, con «Ver choques»
    const solo = toque && marca.size ? (E => E[toque.n] || E[0])(dib.querySelectorAll(`.cara[data-i="${toque.i}"]`)) : null;
    if (solo) { solo.classList.add('choque'); marcar(solo, 'm-choque'); }
    if (pend >= 0) dib.querySelectorAll(`.cara[data-i="${pend}"]`).forEach((x, k) => { if (!toque || k === toque.n) x.classList.add('sel', 'aqui'); });
    if ((marca.size && !solo) || cambio.size || todas.size) dib.querySelectorAll('.cara[data-i]').forEach(x => { const i = +x.dataset.i; if ((marca.has(i) && !solo) || todas.has(i)) { x.classList.add('choque'); marcar(x, 'm-choque'); } else if (cambio.has(i)) { x.classList.add('cambiada'); marcar(x, 'm-cambio'); } });
    if (verChoques && modo() !== 'permitir') { const L = VECINAS.choques(st.colores, PV), k = L.length, f = inevitables(L); $('vec-msg').textContent = k ? `${k === 1 ? 'Hay 1 sitio' : `Hay ${k} sitios`} con dos piezas vecinas del mismo color (borde grueso a rayas).${f ? ` ${f === k ? (k === 1 ? 'Es' : 'Son') : `${f} de ellos son`} piezas iguales que se tocan: para evitarlos, elige la regla «Que no se toquen».` : ''}` : 'No hay piezas vecinas del mismo color.'; }
    $('col-estado').textContent = `Pincel: ${nombreDe(col)}. ${n ? `Pintadas ${n} de ${caras.length} piezas.` : 'Aún no has pintado ninguna pieza.'}`; $('desh').disabled = !deshacer.length;
    $('con-que').hidden = !carta();
    if (carta()) {
      const K = CARTAS[carta()], L = lista();
      $('carta-marca').textContent = `${K.marca === K.nombre ? K.nombre : K.nombre + ' (' + K.marca + ')'} · ${K.colores.length} colores. ≈ quiere decir que es la pintura más parecida.`;
      $('lista-pint').innerHTML = L.length ? L.map(e => `<li><i style="background:${e.c[3]}" aria-hidden="true"></i><span>${e.exacta ? '' : '≈ '}<b>${esc(ACUARELA.nombre(e.c))}</b> · ${e.n} ${e.n === 1 ? 'pieza' : 'piezas'}${mias().size ? (e.tengo ? ' · ✓ la tienes' : ' · ☐ te falta') : ''}${(t => t ? `<small class="pig">${esc(t)}</small>` : '')(ACUARELA.pigmentoTxt(e.c, EN_()))}</span></li>`).join('') : `<li class="muted">${T.pinta} y aquí saldrán las pinturas que usas.</li>`;
      $('compra').disabled = !L.length;
    }
    avisoBandeja(); contorno();
    if (o.alPintar) o.alPintar();
  }
  const recordar = () => { deshacer.push(JSON.stringify(st.colores)); if (deshacer.length > 40) deshacer.shift(); };
  // Lo que se pinta a la vez al tocar la pieza i: ella sola o, con «todas las iguales», su familia (o el trozo de familia que no se toca)
  const aLaVez = i => igual() ? U().piezas[U().de[i]] : [i];
  // Piezas vecinas que quedarían del mismo color si se pinta la i con el color c
  function chocaCon(i, c) {
    const A = aLaVez(i), en = new Set(A), L = new Set();
    for (const k of A) for (const j of PV[k]) if (!en.has(j) && st.colores[j] === c) { L.add(j); L.add(k); }
    return L;
  }
  const choca = (i, c) => chocaCon(i, c).size > 0;
  // Choques entre piezas que se pintan a la vez (con la regla de la familia, piezas iguales que se tocan)
  const inevitables = L => igual() ? L.filter(([i, j]) => U().de[i] === U().de[j]).length : 0;
  // kit 1.13 · Tocar una pieza ya pintada del color del pincel le quita el color (y otro toque la vuelve a pintar)
  const quitarPieza = i => { recordar(); marca = new Set(); cambio = new Set(); st.giro = null; aLaVez(i).forEach(k => { delete st.colores[k]; }); $('vec-msg').textContent = verChoques ? $('vec-msg').textContent : ''; guardar(); pintar(); return true; };
  const yaPintada = i => (st.colores[i] || '').toLowerCase() === (col || '').toLowerCase();
  function pintarPieza(i) {
    if (yaPintada(i)) return quitarPieza(i);
    const L = modo() === 'permitir' ? new Set() : chocaCon(i, col);
    if (L.size && modo() === 'no') {
      sel = i; aqui = null; marca = L; cambio = new Set();
      $('vec-msg').textContent = `No se ha pintado: tocaría una pieza vecina pintada de ${nombreDe(col)}. Elige otro color (los que chocan salen tachados) o cambia a «Avisar».`;
      muestras(); pintar(); anunciar($('vec-msg').textContent); return false;
    }
    recordar(); marca = L; cambio = new Set();
    st.giro = null; aLaVez(i).forEach(k => { st.colores[k] = col; });
    // kit 1.18: si no choca de color pero sí de claridad (mismo número), también se avisa: en el papel se confundirán
    const v = ACUARELA.n9(col), igualCl = L.size ? null : (() => { const A = aLaVez(i), en = new Set(A); for (const k of A) for (const j of PV[k]) { const c = st.colores[j]; if (!en.has(j) && c && c.toLowerCase() !== col.toLowerCase() && ACUARELA.n9(c) === v) return c; } return null; })();
    $('vec-msg').textContent = L.size ? `Ojo: la pieza toca otra pintada de ${nombreDe(col)} (borde grueso a rayas). Puedes dejarla así, deshacer o pulsar «Arreglar choques».` : igualCl ? `Ojo: la pieza toca otra de ${nombreDe(igualCl)}, con la misma claridad (${v}). En el papel se confundirán: elige un color más claro o más oscuro.` : (verChoques ? $('vec-msg').textContent : '');
    guardar(); pintar(); if (L.size || igualCl) anunciar($('vec-msg').textContent); return true;
  }

  // ---- Repartir los colores de una paleta sin que dos piezas que se tocan lleven el mismo (vecinas.js) ----
  const colsPal = p => cDe(p).concat(st.extra[p] || []);
  // kit 1.10 · El color de la cinta o de las juntas con cada paleta: el que diga JUNTAS_PAL o su color más claro
  const juntaPal = p => { const P = PALETAS[p]; if (P.porGrupo) return null; const j = (typeof JUNTAS_PAL !== 'undefined' && !P.una && JUNTAS_PAL[P.n]) || [...cDe(p)].sort((x, y) => ACUARELA.claridad(y[1]) - ACUARELA.claridad(x[1]))[0][1]; return aPintura(j); };
  const ponJunta = p => { const j = p == null ? null : juntaPal(p); if (j) st.junta = j; else delete st.junta; };
  const unicos = p => {
    const c = [...new Set(colsPal(p).map(x => aPintura(x[1])))];
    // Con «reserva», el color de la cinta no va a las piezas (si quedan colores bastantes para que no se toquen dos iguales)
    if (o.reserva && !PALETAS[p].porGrupo) { const j = juntaPal(p), r = c.filter(x => x !== j); if (r.length >= Math.max(2, minimo().k)) return r; }
    return c;
  };
  // Las pinturas de una paleta y cuántas faltan entre las tuyas (los blancos no cuentan: son el blanco del papel)
  const pintsPal = p => [...new Set(colsPal(p).filter(x => ACUARELA.claridad(x[1]) < 93).map(x => pint(x[1])).filter(Boolean).map(r => r[0][3].toLowerCase()))];
  const FM = {}, faltanMias = p => { const M = mias(); if (!M.size) return 0; const k = [carta(), kp(p), JSON.stringify(st.extra[p] || []), M.size, [...M].join()].join('|'); return FM[k] != null ? FM[k] : (FM[k] = pintsPal(p).filter(h => !M.has(h)).length); };
  // Paletas que no se enseñan: las del kit que se llaman como una del dibujo (manda la del dibujo, con cada pieza en su color)
  // y, con una carta, las de una sola pintura que caen en la misma pintura que otra anterior
  const visible = i => { const P = PALETAS[i]; if (P.oculta) return false; if (P.mias) return misPint().length >= 2; if (!delDibujo(P) && PALETAS.some(q => delDibujo(q) && q.n === P.n)) return false; if (P.una && carta()) { const h = pintUna(i)[3]; for (let k = 0; k < i; k++) if (PALETAS[k].una && pintUna(k)[3] === h) return false; } return true; };
  const VIS = () => PALETAS.map((x, i) => i).filter(visible);
  // Reparto voraz por unidades (si la búsqueda no encuentra uno sin choques): el color menos usado entre los que no tienen las vecinas
  function voraz(c) {
    const u = U(), porU = [], usos = c.map(() => 0), orden = [...Array(u.n).keys()].sort((a, b) => u.area[b] - u.area[a]);
    for (const n of orden) {
      const cerca = new Set([...u.ady[n]].filter(m => porU[m] !== undefined).map(m => c.indexOf(porU[m])));
      let i = c.findIndex((x, j) => !cerca.has(j) && usos[j] === Math.min(...usos.filter((v, m) => !cerca.has(m))));
      if (i < 0) i = usos.indexOf(Math.min(...usos));
      porU[n] = c[i]; usos[i]++;
    }
    return porU;
  }
  const reparto = (c, estricto) => VECINAS.repartir(U(), c, { parecido, estricto });
  // Cómo queda cada paleta con este patrón: cumple, cumple con colores parecidos o le faltan colores
  const EC = {};
  function estado(p) {
    const k = [st.regla, carta(), kp(p), JSON.stringify(st.extra[p] || [])].join('|'); if (EC[k]) return EC[k];
    const c = unicos(p), m = minimo().k;
    let e;
    if (c.length < m) e = { t: 'faltan', n: m - c.length };
    else if (reparto(c, true)) e = { t: 'cumple' };
    else if (reparto(c, false)) e = { t: 'parecidos' };
    else e = { t: 'faltan', n: 1 };
    e.sobran = c.length - m; return (EC[k] = e);
  }
  const colores = porU => { const r = {}; caras.forEach((x, n) => r[n] = porU[U().de[n]]); return r; };
  const repartir = c => { const e = c.length >= minimo().k && (reparto(c, true) || reparto(c, false)); return e || voraz(c); };
  const conPaleta = p => colores(repartos(p)[0]);
  // Los colores de cada pieza con una paleta (las del dibujo, cada grupo de piezas con el suyo)
  const colsDe = p => { const PG = PALETAS[p].porGrupo; if (!PG) return conPaleta(p); const r = {}; caras.forEach((x, k) => r[k] = aPintura(PG[x.g] || PG[0])); return r; };
  // La parte del dibujo de cada color, de claro a oscuro: [{ h, a, n, pct }]
  const areaCara = c => c.A != null ? Math.abs(c.A) : Math.abs(c.v.reduce((s, p, i) => { const q = c.v[(i + 1) % c.v.length]; return s + p.x * q.y - q.x * p.y; }, 0) / 2);
  function partes(cols) {
    const tot = caras.reduce((s, c) => s + areaCara(c), 0) || 1, por = new Map();
    caras.forEach((c, i) => { const h = cols[i]; if (!h) return; const k = h.toLowerCase(), e = por.get(k) || { h, a: 0, n: 0 }; e.a += areaCara(c); e.n++; por.set(k, e); });
    return [...por.values()].sort((a, b) => ACUARELA.claridad(b.h) - ACUARELA.claridad(a.h)).map(e => Object.assign(e, { pct: Math.max(1, Math.round(100 * e.a / tot)) }));
  }
  // Los repartos distintos de los colores de una paleta: primero en el orden de la paleta, luego alternando claros y oscuros,
  // los giros de ese orden y unos cuantos órdenes más (siempre los mismos). Se quitan los que se verían igual.
  const REP = {};
  function repartos(p) {
    const clave = [st.regla, carta(), kp(p), JSON.stringify(st.extra[p] || [])].join('|'); if (REP[clave]) return REP[clave];
    const base = unicos(p), cl = [...base].sort((a, b) => ACUARELA.claridad(b) - ACUARELA.claridad(a)), e = estado(p);
    const alt = []; for (let i = 0, j = cl.length - 1; i <= j; i++, j--) { alt.push(cl[i]); if (i !== j) alt.push(cl[j]); }
    let s = 7 + p * 131; const azar = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const giros = alt.map((_, i) => alt.slice(i).concat(alt.slice(0, i))), mas = [];
    for (let i = 0; i < 12; i++) mas.push(base.map(x => [azar(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]));
    const una = c => (e.t === 'cumple' && reparto(c, true)) || (e.t !== 'faltan' && reparto(c, false)) || voraz(c);
    const vistos = new Set(), L = [];
    for (const a of [base].concat(giros, mas)) { const g = una(a), k = g.join(); if (!vistos.has(k)) { vistos.add(k); L.push(g); } }
    return (REP[clave] = L);
  }
  // ---- La lista de paletas, con lo que cumple cada una ----
  const ESTADO = { cumple: '✓ Cumple', parecidos: '✓ Cumple, pero con colores muy parecidos' };
  const textoEstado = e => ESTADO[e.t] || `✗ ${e.n === 1 ? 'Falta 1 color' : `Faltan ${e.n} colores`}`;
  const rango = e => ({ cumple: 0, parecidos: 1 }[e.t] ?? 2);
  function listaPaletas() {
    const solo = prefs.soloCumplen && PALETAS.some((x, i) => estado(i).t === 'faltan');
    const conMias = !!carta() && mias().size > 0, haySalen = conMias && VIS().some(i => !faltanMias(i)), soloM = conMias && prefs.soloMias && haySalen;
    // kit 1.7 (Mosaicos 3.16): a la vista, solo las cuatro primeras paletas; las demás, en «Ver más paletas», para que Pintar no sea tan largo
    const hayPeros = VIS().some(i => estado(i).t !== 'cumple');   // kit 1.15: si todas cumplen, «✓ Cumple» no dice nada y no sale
    const VISTAS = 4, abierto = $('mas-pal') ? $('mas-pal').open : false; let vistas = 0, resto = 0;
    const bloques = grupos.map(([g, t], k) => {
      const l = VIS().filter(i => PALETAS[i].g === g && !(solo && estado(i).t === 'faltan') && !(soloM && faltanMias(i)))
        .sort((a, b) => (conMias ? (faltanMias(a) > 0) - (faltanMias(b) > 0) : 0) || rango(estado(a)) - rango(estado(b)) || estado(a).sobran - estado(b).sobran || a - b);
      const boton = i => { const e = estado(i), f = conMias ? faltanMias(i) : 0; return `<button data-p="${i}"${e.t === 'faltan' ? ' class="corta"' : ''}><span class="pal-n">${esc(nomPal(i))}</span>${tira(colsPal(i))}${hayPeros ? `<span class="pal-est">${textoEstado(e)}</span>` : ''}${conMias ? `<span class="pal-est">${f ? (f === 1 ? '✗ Te falta 1 pintura' : `✗ Te faltan ${f} pinturas`) : '🎨 Sale con tus pinturas'}</span>` : ''}</button>`; };
      const grupo = (L, id, suf) => L.length ? `<p class="grupo-pal" id="gp-${k}${suf}">${t}</p><div class="paletas" role="group" aria-labelledby="gp-${k}${suf}">${L.map(boton).join('')}</div>` : '';
      const n = Math.max(0, Math.min(l.length, VISTAS - vistas)); vistas += n; resto += l.length - n;
      return [grupo(l.slice(0, n), k, ''), grupo(l.slice(n), k, 'm')];
    });
    const abrir = abierto;
    $('paletas').innerHTML = bloques.map(b => b[0]).join('') + (resto ? `<details class="mas-pal" id="mas-pal"${abrir ? ' open' : ''}><summary>Ver más paletas (${resto})</summary>${bloques.map(b => b[1]).join('')}</details>` : '');
    const hay = PALETAS.some((x, i) => estado(i).t === 'faltan');
    $('fila-solo').hidden = !hay; $('solo').checked = !!prefs.soloCumplen;
    $('fila-mias').hidden = !conMias; $('mias-solo').checked = !!prefs.soloMias; $('mias-nota').hidden = !(conMias && prefs.soloMias && !haySalen);
    const m = minimo(), u = U(), fam = UC.familia || VECINAS.unidades(caras, PV, 'familia');
    $('vec-nota').hidden = !(m.k > 2 || u.copia || hayPeros);   // kit 1.15: con dos colores cumplen todas: no hace falta decirlo
    $('vec-nota').textContent = `Para que dos piezas que se tocan no lleven el mismo color hacen falta ${m.exacto ? 'al menos' : 'unos'} ${m.k} ${m.k === 1 ? 'color' : 'colores'}.`
      + (u.copia ? ' Alguna pieza toca su propia copia: ahí siempre habrá dos vecinas del mismo color.' : '');
    $('regla').hidden = !fam.juntas.length;
    if (fam.juntas.length) $('h-regla').textContent = `En este patrón hay piezas iguales que se tocan entre sí (${fam.juntas.length === 1 ? '1 familia' : fam.juntas.length + ' familias'}). ¿Qué regla manda? Con «Cada familia, de un color», esas piezas llevan el mismo color aunque se toquen; con «Que no se toquen», la familia se parte y hacen falta más colores.`;
  }
  function notaPaleta() {
    const P = PALETAS[pal], e = estado(pal), ex = (st.extra[pal] || []).length;
    $('pal-nota').textContent = (e.t === 'cumple' && !ex ? '' : `${nomPal(pal)}: ${textoEstado(e).replace(/^[✓✗] /, '').toLowerCase()} con este patrón (${unicos(pal).length} colores${ex ? `, ${ex} ${ex === 1 ? 'añadido' : 'añadidos'}` : ''}). `) + (P.d || '');
    $('pal-arreglo').hidden = e.t === 'cumple' && !ex;
    $('completar').hidden = e.t === 'cumple'; $('completar').textContent = e.t === 'faltan' ? '＋ Completar la paleta' : '＋ Añadir un color que se distinga';
    $('quitar-extra').hidden = !ex;
  }
  // Completar: añade, de la carta elegida o de otras paletas (primero las de su grupo), el color que más se distingue en claridad
  function completar() {
    const g = PALETAS[pal].g, pool = carta() ? ACUARELA.ordenada(carta()).map(c => [ACUARELA.nombre(c), c[3].toLowerCase()]) : PALETAS.filter(x => x.g === g).concat(PALETAS.filter(x => x.g !== g)).flatMap(x => x.c);
    const extra = (st.extra[pal] || []).slice(); let n = 0;
    while (n < 6 && estado(pal).t !== 'cumple') {
      const ya = new Set(colsPal(pal).map(x => aPintura(x[1]))); let mejor = null, d0 = -1;
      for (const [nm, h] of pool) { const c = aPintura(h); if (ya.has(c)) continue; const d = Math.min(...[...ya].map(x => Math.abs(ACUARELA.claridad(x) - ACUARELA.claridad(c)))); if (d > d0) { d0 = d; mejor = [nm, h]; } }
      if (!mejor) break; extra.push(mejor); st.extra[pal] = extra.slice(); n++;
      if (estado(pal).t === 'parecidos' && unicos(pal).length >= minimo().k + 2) break;
    }
    return n;
  }
  const pulsada = () => Object.keys(st.colores).length > 0 && st.giro != null;
  function girar(n) {
    if (PALETAS[pal].porGrupo) { const PG = PALETAS[pal].porGrupo; st.giro = 0; recordar(); st.colores = {}; caras.forEach((x, k) => st.colores[k] = aPintura(PG[x.g] || PG[0])); ponJunta(null); guardar(); muestras(); pintar(); barajable(false); return 1; }
    const L = repartos(pal); st.giro = ((n % L.length) + L.length) % L.length;
    recordar(); st.colores = colores(L[st.giro]); ponJunta(pal); guardar(); muestras(); pintar();
    barajable(L.length >= 2);
    return L.length;
  }
  // Combinación al azar: pocos colores de la paleta repartidos por grupos de piezas; así aparecen figuras nuevas
  // Con «Avisar» o «No dejar», sin choques: al menos los colores que hacen falta, en un orden al azar
  function alAzar() {
    const P = unicos(pal).sort(() => Math.random() - .5);
    if (modo() !== 'permitir') { const m = minimo().k, n = Math.min(P.length, Math.max(m, 2 + Math.floor(Math.random() * 3))); return colores(repartir(P.slice(0, n))); }
    const n = Math.min(P.length, 2 + Math.floor(Math.random() * 3)), el = P.slice(0, n), porG = []; for (let g = 0; g < ng; g++) porG[g] = el[Math.floor(Math.random() * n)];
    if (ng >= 2 && new Set(porG).size < 2) porG[0] = el.find(x => x !== porG[1]) || porG[0];
    const r = {}; caras.forEach((x, k) => r[k] = porG[x.g]); return r;
  }
  const elegir = p => { ponPal(p); col = st.color = aPintura(cDe(pal)[1][1]); marca = new Set(); cambio = new Set(); girar(0); };
  $('paletas').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const p = +b.dataset.p;
    if (p === pal && pulsada()) { const t = girar(st.giro + 1); anunciar(`Colores de ${nomPal(pal)} cambiados de sitio: combinación ${st.giro + 1} de ${t}`); return; }
    elegir(p);
    const est = estado(pal); anunciar(`${T.pintada} con la paleta ${nomPal(pal)}. ${textoEstado(est).replace(/^[✓✗] /, '')}. Puedes deshacerlo.`);
  };
  // Kit 1.23 (Mosaicos 5.4): «Barajar» se oculta cuando no hay nada que barajar (paletas con un color fijo por pieza, como las
  // del zócalo, o con un solo color), en lugar de salir en gris sin decir por qué
  function barajable(si) { const g = $('girar'); g.disabled = !si; g.hidden = !si; }
  $('girar').onclick = () => { const t = girar(pulsada() ? st.giro + 1 : 0); $('col-msg').textContent = `${nomPal(pal)}: combinación ${st.giro + 1} de ${t}.`; };
  // kit 1.18 · «Otras de mis pinturas»: la paleta «Con mis pinturas» con otras de tu caja
  $('otras-mias').onclick = () => { st.miasSem = (st.miasSem || 0) + 1; girar(0); const c = cDe(pal).slice(1).map(x => x[0]); $('col-msg').textContent = `Con mis pinturas: ${c.join(', ')}.`; anunciar($('col-msg').textContent); };
  $('pincel-mias').onchange = e => { prefs.pincelMias = e.target.checked; guardar(); muestras(); };
  $('probar').onclick = () => { recordar(); st.giro = null; st.colores = alAzar(); ponJunta(pal); guardar(); muestras(); pintar(); $('col-msg').textContent = `Una combinación al azar con los colores de ${nomPal(pal)}.`; };
  $('muestras').onclick = e => { const b = e.target.closest('button'); if (!b) return; col = st.color = b.dataset.c; guardar(); muestras(); pintar(); };
  $('lineas').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.lineas = b.dataset.l; guardar(); muestras(); pintar(); };
  // kit 1.18: la marca es de la caja (Ajustes); al cambiarla aquí o allí, los colores del dibujo pasan a sus pinturas
  let yo = false;
  const enCaja = f => { yo = true; try { f(); } finally { yo = false; } };
  $('cartas').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; enCaja(() => { prefs.carta = b.dataset.cv; }); cambiarCarta();
  };
  function cambiarCarta() {
    if (carta()) { recordar(); for (const k in st.colores) st.colores[k] = aPintura(st.colores[k]); col = st.color = aPintura(col); if (st.junta) st.junta = aPintura(st.junta); anunciar(`Colores pasados a la carta ${CARTAS[carta()].nombre}.`); }
    guardar(); listaPaletas();
    // Con una paleta de una sola pintura puesta, sus aguadas pasan a ser las de la pintura de la carta nueva
    if (PALETAS[pal].una && pulsada()) { deshacer.pop(); girar(st.giro); } else { muestras(); pintar(); }
  }
  // Cambios de la caja hechos en Ajustes (o en otra página): se repinta lo que depende de ella
  const alCambiarCaja = e => {
    if (!document.body.contains(dib)) { window.removeEventListener('mosaicos-caja', alCambiarCaja); return; }
    if (yo) return; const d = e.detail || {};
    if (d.carta !== d.antes) { cambiarCarta(); return; }
    listaPaletas(); muestras(); pintar();
  };
  window.addEventListener('mosaicos-caja', alCambiarCaja);
  // ---- kit 1.18 · Hoja de pruebas (PDF A4): cada color del dibujo y cada pintura tuya, con tres casillas para probarlos en papel ----
  function hojaPruebas() {
    const E = (es, en) => EN_() ? en : es;
    const W = 21, H = 29.7, m = 1.5, doc = PDFS.pagina(W, H), k = carta(), K = CARTAS[k], M = mias();
    let y = m + 0.4, cols = [];
    const rect = (x, y0, w, h, g = 0.35, ww = 0.3) => { doc.linea(x, y0, x + w, y0, g, ww); doc.linea(x + w, y0, x + w, y0 + h, g, ww); doc.linea(x + w, y0 + h, x, y0 + h, g, ww); doc.linea(x, y0 + h, x, y0, g, ww); };
    const caja4 = (x, y0, w, h) => [{ x, y: y0 }, { x: x + w, y: y0 }, { x: x + w, y: y0 + h }, { x, y: y0 + h }];
    // Parte un texto en renglones de unos «n» caracteres
    const partir = (t, n) => { const o = []; let l = ''; for (const w of String(t).split(' ')) { if (l && (l + ' ' + w).length > n) { o.push(l); l = w; } else l = l ? l + ' ' + w : w; } if (l) o.push(l); return o; };
    const BX = 9.4, BW = 3.2, BH = 1.7;
    const cabeza = () => { cols.forEach((t, i) => doc.texto(BX + i * (BW + 0.35), y, t, 7, 0.4, true)); y += 0.3; };
    const nueva = alto => { if (y + alto > H - m) { doc.nuevaPagina(); y = m + 0.4; cabeza(); } };
    doc.texto(m, y, `${E('Hoja de muestras', 'Swatch sheet')} · ${o.nombre}`, 13, 0.1, true); y += 0.6;
    doc.texto(m, y, (K ? `${K.nombre}${K.marca !== K.nombre ? ' (' + K.marca + ')' : ''} · ` : '') + E('Píntala en el mismo papel de la obra, deja secar y compara: al secar, la acuarela queda más clara.', 'Paint it on the same paper as the work, let it dry and compare: watercolour dries lighter.'), 7.5, 0.35, true); y += 0.4;
    doc.texto(m, y, E('El número de cada color es el de la plantilla numerada. «Junto a su vecina»: pinta primero la vecina en la mitad izquierda y, ya seca, este color tocándola.', 'Each colour number is the one on the numbered template. «Next to its neighbour»: first paint the neighbour on the left half and, once dry, this colour touching it.'), 7.5, 0.35, true); y += 0.7;
    // vec: número de la vecina (casilla partida en dos); receta: renglón para apuntar la que funcionó
    const fila = (n, titulo, sub, h, vec, receta) => {
      const alto = BH + (receta ? 0.5 : 0);
      nueva(alto + 0.4);
      doc.rellenoColor(caja4(m, y, 0.9, 0.9), h); rect(m, y, 0.9, 0.9, 0.5, 0.2);
      doc.texto(m + 1.15, y + 0.35, `${n}. ${titulo}`.slice(0, 52), 9, 0.1, true);
      partir(sub, 58).slice(0, 3).forEach((t, i) => doc.texto(m + 1.15, y + 0.8 + i * 0.36, t, 7, 0.35, true));
      cols.forEach((t, i) => {
        const x = BX + i * (BW + 0.35); rect(x, y, BW, BH);
        if (vec && i === cols.length - 1) { doc.linea(x + BW / 2, y, x + BW / 2, y + BH, 0.55, 0.15, [1.5, 1.2]); doc.texto(x + 0.12, y + BH - 0.15, String(vec), 7, 0.5, true); doc.texto(x + BW / 2 + 0.12, y + BH - 0.15, String(n), 7, 0.5, true); }
      });
      if (receta) { doc.texto(m, y + BH + 0.3, E('Receta que funcionó:', 'Recipe that worked:'), 7.5, 0.3, true); doc.linea(m + 3.1, y + BH + 0.33, W - m, y + BH + 0.33, 0.5, 0.15); }
      y += alto + 0.35;
    };
    const T = partes(st.colores), num = new Map(T.map((e, i) => [e.h.toLowerCase(), i + 1]));
    // La vecina más frecuente de cada color (la que más veces toca sus piezas)
    const vecina = h => { const c = new Map(); h = h.toLowerCase(); caras.forEach((_, i) => { if (String(st.colores[i] || '').toLowerCase() !== h) return; for (const j of PV[i] || []) { const x = String(st.colores[j] || '').toLowerCase(); if (x && x !== h) c.set(x, (c.get(x) || 0) + 1); } }); let b = null; for (const [x, v] of c) if (!b || v > b[1]) b = [x, v]; return b ? num.get(b[0]) : null; };
    const P = T.filter(e => !(ACUARELA.aguada(e.h) || {}).papel && ACUARELA.claridad(e.h) < 97);
    cols = [E('sola, mucha agua', 'alone, lots of water'), E('sola, poca agua', 'alone, little water'), E('junto a su vecina', 'next to its neighbour')];
    doc.texto(m, y, E('Los colores de este dibujo, de claro a oscuro', 'The colours of this drawing, light to dark'), 10.5, 0.15, true); y += 0.5; cabeza();
    if (!P.length) { doc.texto(m, y + 0.3, E('Aún no has pintado el dibujo: elige los colores en «Pintar» y vuelve a sacar la hoja.', 'You have not painted the drawing yet: choose the colours in «Paint» and make the sheet again.'), 8, 0.35, true); y += 0.9; }
    P.forEach(e => {
      const rc = k ? ACUARELA.receta(k, e.h, M) : null; let r = rc ? ACUARELA.recetaTxt(rc) : ''; if (r && typeof INGLES !== 'undefined' && INGLES) r = INGLES.t(r);
      const pg = rc && rc.a ? [rc.a, rc.b].filter(Boolean).map(c => ACUARELA.pigmentoTxt(c, EN_())).filter(Boolean).join(' / ') : '';
      const v = vecina(e.h);
      fila(num.get(e.h.toLowerCase()), nombreDe(e.h), `${E('Claridad', 'Lightness')} ${ACUARELA.n9(e.h)} · ${e.pct} % ${E('del dibujo', 'of the drawing')}${v ? ` · ${E('vecina', 'neighbour')}: ${E('n.º', 'no.')} ${v}` : ''}${r ? ' · ' + r : ''}${pg ? ' · ' + pg : ''}`, e.h, v, true);
    });
    const Mp = misPint();
    if (Mp.length) {
      cols = [E('mucha agua', 'lots of water'), E('media agua', 'some water'), E('poca agua', 'little water')];
      y += 0.3; nueva(2.6); doc.texto(m, y, E(`Tus pinturas (${Mp.length}), de claro a oscuro`, `Your paints (${Mp.length}), light to dark`), 10.5, 0.15, true); y += 0.5; cabeza();
      Mp.forEach((c, i) => fila(i + 1, ACUARELA.nombre(c), `${E('Claridad', 'Lightness')} ${ACUARELA.n9(c[3])}${(t => t ? ' · ' + t : '')(ACUARELA.pigmentoTxt(c, EN_()))}`, c[3]));
    }
    return doc.blob();
  }
  $('hoja-pr').onclick = async () => {
    $('hoja-msg').textContent = 'Preparando la hoja…';
    try { $('hoja-msg').textContent = await DIBUJO.entregar(hojaPruebas(), `hoja-de-muestras-${String(o.nombre || 'dibujo').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.pdf`); }
    catch (e) { $('hoja-msg').textContent = 'No se ha podido preparar la hoja.'; }
  };
  // Lista de la compra: se comparte (móvil) o se copia, con casillas para ir marcando
  $('compra').onclick = async () => {
    const K = CARTAS[carta()], L = lista();
    // kit 1.10: con «Mis pinturas», solo las que faltan; las que ya tienes van aparte, al final
    const hay = mias().size > 0, F = hay ? L.filter(e => !e.tengo) : L, Y = hay ? L.filter(e => e.tengo) : [];
    const t = `🛒 Lista de la compra · ${o.app.nombre}\n${o.nombre}\n${K.marca === K.nombre ? K.nombre : K.nombre + ' (' + K.marca + ')'} · acuarela · ${F.length} ${F.length === 1 ? 'tubo' : 'tubos'}\n\n` +
      (F.length ? F.map(e => `☐ ${ACUARELA.nombre(e.c)}${e.exacta ? '' : ' (≈)'} — ${e.n} ${e.n === 1 ? 'pieza' : 'piezas'}`).join('\n') : 'Ya tienes todas las pinturas de este dibujo.') +
      (Y.length ? `\n\nYa tienes: ${Y.map(e => ACUARELA.nombre(e.c)).join(', ')}` : '') + `\n\nColores aproximados · ${o.app.web}`;
    $('col-msg').textContent = await DIBUJO.compartirTexto('Lista de la compra', t);
  };
  // ---- Variaciones (kit 1.17, antes «Otro color»): el mismo dibujo pintado de varias maneras, para comparar y elegir ----
  if (o.otroColor) {
    let OPC = [], vista = 'esta', vistas = new Set();
    st.favs = Array.isArray(st.favs) ? st.favs : [];
    const clave = c => caras.map((x, k) => (c[k] || '').toLowerCase()).join();
    const sinChoques = c => modo() === 'permitir' || !VECINAS.choques(c, PV).some(([i, j]) => U().de[i] !== U().de[j]);
    // Contraste: diferencia de claridad entre los dos colores que más ocupan (≥ 40 alto, ≥ 20 medio)
    const contraste = c => { const P = partes(c).sort((a, b) => b.a - a.a); if (P.length < 2) return 1; const d = Math.abs(ACUARELA.claridad(P[0].h) - ACUARELA.claridad(P[1].h)); return d >= 40 ? 3 : d >= 20 ? 2 : 1; };
    const NIV = ['bajo', 'medio', 'alto'];
    // Las piezas más grandes: el grupo de piezas iguales que más ocupa, y su color ahora
    const grande = () => { const A = {}; caras.forEach(x => A[x.g] = (A[x.g] || 0) + areaCara(x)); const g = +Object.keys(A).sort((a, b) => A[b] - A[a])[0];
      const N = {}; caras.forEach((x, k) => { if (x.g === g && st.colores[k]) N[st.colores[k]] = (N[st.colores[k]] || 0) + 1; }); const h = Object.keys(N).sort((a, b) => N[b] - N[a])[0]; return h ? { g, h } : null; };
    const fijar = c => { const F = $('var-fijar').checked && grande(); if (!F) return c; const r = { ...c }; caras.forEach((x, k) => { if (x.g === F.g) r[k] = F.h; }); return r; };
    const deEsta = nuevas => {
      if (!nuevas) vistas = new Set([clave(st.colores)]);
      const L = [], R = repartos(pal).map(colores);
      const meter = c => { c = fijar(c); const k = clave(c); if (vistas.has(k) || !sinChoques(c)) return; vistas.add(k); L.push({ n: 'Variación ' + (L.length + 1), cols: c, azar: true }); };
      for (const c of R) { if (L.length >= 8) break; meter(c); }
      for (let t = 0; t < 200 && L.length < 8; t++) meter(alAzar());
      if (!L.length && nuevas) return deEsta(false);   // ya se han visto todas: se vuelve a empezar
      return L;
    };
    const opciones = nuevas => {
      if (vista === 'otras') OPC = [{ n: 'El tuyo', cols: { ...st.colores } }, ...VIS().map(i => ({ n: nomPal(i), cols: colsDe(i), p: i })).filter(x => sinChoques(x.cols))];
      else if (vista === 'fav') OPC = st.favs.map((f, i) => ({ n: 'Guardada ' + (i + 1), cols: { ...f }, fav: i }));
      else OPC = [{ n: 'El tuyo', cols: { ...st.colores } }, ...deEsta(nuevas)];
      if (vista === 'otras') { OPC = OPC.filter(x => !x.azar); for (let i = 1; i <= 4; i++) OPC.push({ n: 'Combinación ' + i, cols: alAzar(), azar: true }); }
      const ahora = clave(st.colores);
      $('cmp-grid').innerHTML = OPC.map((x, i) => { const c = contraste(x.cols); return `<button class="cmp-op" data-i="${i}" aria-pressed="${clave(x.cols) === ahora}">${o.mini(x.cols)}<small>${esc(x.n)}</small><span class="var-con" data-n="${c}"><i aria-hidden="true"></i><i aria-hidden="true"></i><i aria-hidden="true"></i>Contraste ${NIV[c - 1]}</span></button>`; }).join('')
        || '<p class="muted" style="grid-column:1/-1;margin:0">Aún no has guardado ninguna. Toca una variación y luego «Guardar la elegida».</p>';
      $('var-modo').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === vista));
      $('var-n').textContent = st.favs.length ? ` (${st.favs.length})` : '';
      $('cmp-otras').hidden = vista === 'fav'; $('var-fijar-f').hidden = vista !== 'esta';
      $('var-fijar').disabled = !grande();
      $('cmp-sub').textContent = vista === 'esta' ? `Los colores de la paleta ${nomPal(pal)}${carta() ? ', pasados a la carta ' + CARTAS[carta()].nombre : ''}, repartidos de otras maneras.` : vista === 'otras' ? 'Cada paleta, con su primer reparto, y cuatro combinaciones al azar.' : 'Las que has guardado de este dibujo.';
      botonGuardar();
    };
    const botonGuardar = () => { const k = clave(st.colores), i = st.favs.findIndex(f => clave(f) === k), b = $('var-guardar');
      if (vista === 'fav') { b.textContent = 'Quitar de guardadas'; b.disabled = i < 0; } else { b.textContent = i >= 0 ? '★ Guardada' : '☆ Guardar la elegida'; b.disabled = i >= 0 || !Object.keys(st.colores).length || st.favs.length >= 12; } };
    const grisV = v => { $('var-gris').checked = $('grises').checked = v; $('cmp-grid').classList.toggle('grises', v); dib.classList.toggle('grises', v); };
    $('otro').onclick = () => { $('var-msg').textContent = ''; grisV($('grises').checked); opciones(false); abrirDlg('dlg-comparar'); };
    $('cmp-otras').onclick = () => opciones(true);
    $('var-modo').onclick = e => { const b = e.target.closest('button'); if (!b) return; vista = b.dataset.v; $('var-msg').textContent = ''; opciones(false); };
    $('var-fijar').onchange = () => { opciones(false); $('var-msg').textContent = $('var-fijar').checked ? 'Las piezas más grandes se quedan con su color; cambia lo demás.' : ''; };
    $('var-gris').onchange = e => grisV(e.target.checked);
    $('var-guardar').onclick = () => {
      const k = clave(st.colores);
      if (vista === 'fav') { const i = st.favs.findIndex(f => clave(f) === k); if (i < 0) return; st.favs.splice(i, 1); guardar(); opciones(false); $('var-msg').textContent = 'Quitada de guardadas.'; return; }
      st.favs.push({ ...st.colores }); guardar(); botonGuardar(); $('var-n').textContent = ` (${st.favs.length})`; $('var-msg').textContent = 'Guardada. La verás en «Guardadas».';
    };
    $('cmp-x').onclick = $('cmp-cerrar').onclick = () => cerrarDlg('dlg-comparar');
    $('cmp-grid').onclick = e => {
      const b = e.target.closest('.cmp-op'); if (!b) return; const x = OPC[+b.dataset.i];
      recordar(); st.giro = null; st.colores = { ...x.cols }; if (x.p != null) ponJunta(x.p); else if (x.azar) ponJunta(pal); guardar(); muestras(); pintar();
      $('cmp-grid').querySelectorAll('.cmp-op').forEach(y => y.setAttribute('aria-pressed', y === b));
      botonGuardar(); $('var-msg').textContent = '';
      anunciar(`Elegida: ${x.n}.`);
    };
  }
  // ---- Piezas vecinas: regla, solo las que cumplen, completar, modo, ver y arreglar choques ----
  $('regla').onclick = e => {
    const b = e.target.closest('button'); if (!b || b.dataset.r === st.regla) return; st.regla = b.dataset.r; guardar();
    listaPaletas(); if (pulsada()) girar(0); else { muestras(); pintar(); }
    anunciar(st.regla === 'vecinas' ? `Las piezas iguales que se tocan van de distinto color. Hacen falta ${minimo().k} colores.` : 'Cada familia de piezas, de un color.');
  };
  $('solo').onchange = e => { prefs.soloCumplen = e.target.checked; guardar(); listaPaletas(); muestras(); };
  $('completar').onclick = () => {
    const n = completar(); guardar(); listaPaletas(); girar(0);
    $('col-msg').textContent = n ? `Añadidos a ${nomPal(pal)}: ${st.extra[pal].slice(-n).map(x => x[0]).join(', ')}. ${textoEstado(estado(pal)).replace(/^[✓✗] /, '')}.` : 'No hay más colores que añadir.';
    anunciar($('col-msg').textContent);
  };
  $('quitar-extra').onclick = () => { delete st.extra[pal]; guardar(); listaPaletas(); girar(0); $('col-msg').textContent = `${nomPal(pal)}: quitados los colores añadidos.`; };
  $('vec-modo').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; prefs.vecinas = b.dataset.m; guardar(); marca = new Set();
    $('vec-msg').textContent = { permitir: 'Puedes pintar dos piezas vecinas del mismo color sin avisos.', avisar: 'Si pintas una pieza del color de una vecina, se marca y se avisa.', no: 'No se pinta una pieza del color de una vecina.' }[modo()];
    muestras(); pintar();
  };
  $('ver-choques').onclick = () => { verChoques = !verChoques; if (!verChoques) $('vec-msg').textContent = ''; muestras(); pintar(); if (verChoques) anunciar($('vec-msg').textContent); };
  $('arreglar').onclick = () => {
    if (!VECINAS.choques(st.colores, PV).length) { $('vec-msg').textContent = 'No hay piezas vecinas del mismo color: no hay nada que arreglar.'; anunciar($('vec-msg').textContent); return; }
    const r = VECINAS.arreglar(st.colores, PV, i => igual() ? U().de[i] : 'p' + i, unicos(pal), parecido);
    recordar(); st.giro = null; st.colores = r.cols; marca = new Set(r.quedan.flat()); cambio = new Set(r.cambiados); guardar(); muestras(); pintar();
    const nc = new Set(r.cambiados).size, q = r.quedan.length;
    const f = inevitables(r.quedan);
    $('vec-msg').textContent = (nc ? `${nc === 1 ? 'Cambiada 1 pieza' : `Cambiadas ${nc} piezas`} (borde de puntos). ` : 'No se ha cambiado ninguna pieza. ') + (q ? `${q === 1 ? 'Queda 1 choque' : `Quedan ${q} choques`} (borde grueso a rayas): ${f === q ? 'son piezas iguales que se tocan y se pintan a la vez; elige la regla «Que no se toquen» o quita «Pintar a la vez todas las piezas iguales»' : 'faltan colores; prueba «Completar la paleta»'}.` : 'Ya no hay piezas vecinas del mismo color.') + (nc ? ' Puedes deshacerlo.' : '');
    anunciar($('vec-msg').textContent);
  };
  // ---- kit 1.10 · Mis pinturas (kit 1.18: se marcan en Ajustes › Mi caja de pinturas; aquí, el resumen) ----
  function pintarMias() {
    const k = carta(); $('mias-d').hidden = !k; if (!k) return;
    const M = mias(), K = CARTAS[k];
    $('mias-r').textContent = M.size ? `${M.size} de ${K.colores.length} de ${K.nombre}` : `ninguna marcada de ${K.nombre}`;
    $('mias-dib').disabled = !lista().some(e => !e.tengo);
  }
  const ponMias = L => { enCaja(() => { prefs.mias = Object.assign({}, prefs.mias, { [carta()]: [...new Set(L)] }); }); guardar(); listaPaletas(); muestras(); pintar(); };
  $('mias-dib').onclick = () => { const M = mias(); lista().forEach(e => M.add(e.c[3].toLowerCase())); ponMias([...M]); anunciar('Marcadas las pinturas de este dibujo.'); };
  $('caja-ir').onclick = () => {
    if (typeof abrirDlg !== 'function' || !$('aj-caja')) return;
    abrirDlg('dlg-ajustes'); const g = $('aj-caja'), dt = g.closest('details'); if (dt) dt.open = true; g.closest('.grupo').scrollIntoView({ block: 'start' });   // 6.7: Ajustes plegado
    const b = g.querySelector('#caja-cartas button[aria-pressed="true"]') || g.querySelector('button'); if (b) b.focus();
  };
  $('mias-solo').onchange = e => { prefs.soloMias = e.target.checked; guardar(); listaPaletas(); muestras(); };
  // ---- kit 1.10 · Color dominante y acento: el dominante, a la mayor parte del dibujo; el acento, solo a lo más pequeño ----
  function llenarDya() {
    const fijo = !!PALETAS[pal].porGrupo, c = fijo ? [] : unicos(pal);
    $('dya').hidden = fijo || c.length < 3 || U().n < 3; if ($('dya').hidden) return;
    let [d, a] = st.dya || []; if (!c.includes(d)) d = c[Math.min(1, c.length - 1)]; if (!c.includes(a) || a === d) a = [...c].reverse().find(x => x !== d);
    st.dya = [d, a];
    const op = v => c.map(h => `<option value="${h}"${h === v ? ' selected' : ''}>${esc(nombreDe(h))}</option>`).join('');
    $('dya-d').innerHTML = op(d); $('dya-a').innerHTML = op(a);
  }
  function dominar(d, a) {
    const u = U(), base = unicos(pal), resto = base.filter(x => x !== d && x !== a), e = estado(pal);
    const una = c => (e.t === 'cumple' && reparto(c, true)) || (e.t !== 'faltan' && reparto(c, false)) || voraz(c);
    const AU = u.piezas.map(l => l.reduce((s, i) => s + areaCara(caras[i]), 0)), tot = AU.reduce((s, x) => s + x, 0) || 1;
    const areaDe = (g, c) => g.reduce((s, x, n) => s + (x === c ? AU[n] : 0), 0);
    const ordenes = [resto]; for (let i = 1; i < resto.length; i++) ordenes.push(resto.slice(i).concat(resto.slice(0, i))); if (resto.length > 2) ordenes.push([...resto].reverse());
    let g = null, m = -1e9;
    for (const r of ordenes) for (const c of [[d, ...r, a], [d, a, ...r]]) { const x = una(c), v = areaDe(x, d) - 2 * areaDe(x, a); if (v > m) { m = v; g = x.slice(); } }
    const libre = (n, c) => ![...u.ady[n]].some(k => g[k] === c), usos = c => g.filter(x => x === c).length;
    const deMenor = [...g.keys()].sort((x, y) => AU[x] - AU[y]);
    // El acento se queda solo en su unidad más pequeña (si no ha salido, en la más pequeña que pueda llevarlo)
    const A = deMenor.filter(n => g[n] === a);
    if (!A.length) { const n = deMenor.find(n => g[n] !== d && usos(g[n]) > 1 && libre(n, a)); if (n != null) g[n] = a; }
    else A.slice(1).forEach(n => { const c = [d, ...resto].filter(c => libre(n, c)).sort((x, y) => (x === d ? -1 : y === d ? 1 : areaDe(g, x) - areaDe(g, y)))[0]; if (c) g[n] = c; });
    // El dominante pasa a las unidades más grandes que no lo tocan, hasta la mitad del dibujo, sin dejar ningún color sin usar
    for (const n of [...deMenor].reverse()) { if (areaDe(g, d) / tot >= 0.5) break; if (g[n] === d || g[n] === a || usos(g[n]) < 2 || !libre(n, d)) continue; g[n] = d; }
    return { g, pd: Math.round(100 * areaDe(g, d) / tot), pa: Math.round(100 * areaDe(g, a) / tot) };
  }
  $('dya-d').onchange = $('dya-a').onchange = () => { st.dya = [$('dya-d').value, $('dya-a').value]; };
  $('dya-ok').onclick = () => {
    const d = $('dya-d').value, a = $('dya-a').value;
    if (d === a) { $('dya-msg').textContent = 'Elige dos colores distintos para el dominante y el acento.'; anunciar($('dya-msg').textContent); return; }
    st.dya = [d, a]; const r = dominar(d, a);
    recordar(); st.giro = null; marca = new Set(); cambio = new Set(); st.colores = colores(r.g); ponJunta(pal); guardar(); muestras(); pintar();
    $('dya-msg').textContent = `Dominante: ${nombreDe(d)}, ${r.pd} % del dibujo. Acento: ${nombreDe(a)}, ${r.pa} %. Puedes deshacerlo.`; anunciar($('dya-msg').textContent);
  };
  // ---- kit 1.10 · Comparar dos paletas: el mismo dibujo con cada una y la parte de cada color ----
  const barra = P => `<div class="prop-barra" role="img" aria-label="Parte del dibujo de cada color: ${esc(P.map(e => `${nombreDe(e.h)} ${e.pct} %`).join(', '))}">${P.map(e => `<i style="flex:${e.a.toFixed(4)};background:${e.h}"></i>`).join('')}</div>`;
  function comparar2() {
    if (!$('cmp2') || !$('cmp2').open) return;   // kit 1.28: el «toggle» puede llegar ya en otra etapa
    const V = VIS(); let [a, b] = st.cmp2 || []; if (!V.includes(a)) a = V.includes(pal) ? pal : V[0];
    if (!V.includes(b) || b === a) { b = V.find(i => i !== a && estado(i).t !== 'faltan'); if (b == null) b = V.find(i => i !== a); }
    st.cmp2 = [a, b];
    const lado = (p, k) => {
      const cols = colsDe(p), P = partes(cols), L = 'AB'[k];
      return `<div class="cmp2-l"><label class="kit-campo"><span>Paleta ${L}</span><select data-k="${k}">${V.map(i => `<option value="${i}"${i === p ? ' selected' : ''}>${esc(nomPal(i))}</option>`).join('')}</select></label>
        <div class="cmp2-v"><svg class="dib" viewBox="${o.vb()}" aria-hidden="true" focusable="false">${o.svg(cols, st.lineas, -1)}</svg></div>
        ${barra(P)}<ul class="prop-l">${P.map(e => `<li><i style="background:${e.h}" aria-hidden="true"></i><span>${esc(nombreDe(e.h))} · ${e.pct} %</span></li>`).join('')}</ul>
        <button data-q="${p}">Quedarme con la ${L}</button></div>`;
    };
    $('cmp2-caja').innerHTML = lado(a, 0) + (b != null ? lado(b, 1) : '');
  }
  $('cmp2').addEventListener('toggle', comparar2);
  $('cmp2-caja').onchange = e => { const x = e.target.closest('select'); if (!x) return; st.cmp2[+x.dataset.k] = +x.value; if (st.cmp2[0] === st.cmp2[1]) st.cmp2[1 - +x.dataset.k] = null; comparar2(); };
  $('cmp2-caja').onclick = e => { const b = e.target.closest('button[data-q]'); if (!b) return; elegir(+b.dataset.q); $('cmp2-msg').textContent = `${T.pintada} con la paleta ${nomPal(pal)}. Puedes deshacerlo.`; anunciar($('cmp2-msg').textContent); };
  // ---- Teclado: con «nav», las flechas llevan a la pieza de al lado; si no, a la siguiente o la anterior ----
  const decir = () => anunciar(`Pieza ${sel + 1} de ${caras.length}${st.colores[sel] ? ', pintada de ' + nombreDe(st.colores[sel]) : ', sin pintar'}`);
  // kit 1.26 · Bandeja de colores junto al dibujo: el primer toque abre la bandeja y espera el color (no se pinta con uno que no
  // has elegido); con la bandeja abierta, cada toque pinta con el color marcado en ella. Se cierra con ✕.
  function bandeja(P) {
    const b = $('bandeja'); if (!b) return; P = P || pincel();
    $('bandeja-t').textContent = pend >= 0 ? (EN_() ? 'Choose the colour for this piece' : 'Elige el color para esta pieza') : (EN_() ? `Brush: ${nombreDe(col)} · tap the pieces to paint them` : `Pincel: ${nombreDe(col)} · toca las piezas para pintarlas`);
    $('bandeja-c').innerHTML = P.map(([n, h]) => `<button type="button" data-c="${h}" aria-pressed="${pend < 0 && h === col}"><span class="bc-m"><i style="background:${h}"></i></span><span class="bc-n">${esc(nomCol(n, h))}</span><b class="cl"><small class="sr-only">, claridad </small>${ACUARELA.n9(h)}</b></button>`).join('');
  }
  // kit 1.29 · El aviso de «toca otra del mismo color» sale también en la bandeja: en las pantallas sencillas el de Retocar no se ve
  function avisoBandeja() {
    const a = $('bandeja-av'); if (!a) return; const t = $('vec-msg').textContent, choq = marca.size > 0, si = !verChoques && /^(Ojo|No se ha pintado)/.test(t);
    a.hidden = !si; $('bandeja-arr').hidden = !choq; if (!si) return;
    $('bandeja-avt').textContent = /^No/.test(t) ? t : choq ? (EN_() ? `Careful: a piece next to it is the same colour (${nombreDe(col)}).` : `Ojo: al lado hay otra pieza del mismo color (${nombreDe(col)}).`) : (EN_() ? 'Careful: a piece next to it is just as light or dark. They will look alike on paper.' : 'Ojo: al lado hay otra pieza igual de clara o de oscura. En el papel se confundirán.');
  }
  // kit 1.29 · La pieza tocada, con un contorno grueso por encima de todo (la cinta y las líneas tapaban el suyo)
  function contorno() {
    if (pend < 0) return; const C = [...dib.querySelectorAll(`.cara[data-i="${pend}"]`)], x = toque && toque.i === pend ? C[toque.n] || C[0] : C[0]; if (!x) return;
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'cont-sel'); g.setAttribute('aria-hidden', 'true'); dib.appendChild(g);
    try { const m = g.getCTM().inverse().multiply(x.getCTM()); g.setAttribute('transform', `matrix(${[m.a, m.b, m.c, m.d, m.e, m.f].join(' ')})`); } catch (e) { }
    for (const c of ['cs-osc', 'cs-cla']) { const a = x.cloneNode(); a.removeAttribute('data-i'); a.removeAttribute('style'); a.setAttribute('class', c); a.setAttribute('fill', 'none'); g.appendChild(a); }
  }
  const cerrarBandeja = () => { const b = $('bandeja'); if (!b || b.hidden) return; b.hidden = true; pend = -1; toque = null; pintar(); };
  if ($('bandeja')) {
    $('bandeja-c').onclick = e => {
      const b = e.target.closest('[data-c]'); if (!b) return; col = st.color = b.dataset.c; guardar();
      const k = pend; pend = -1; muestras(); if (k >= 0 && !yaPintada(k)) { sel = -1; aqui = null; pintarPieza(k); } else { sel = -1; aqui = null; bandeja(); pintar(); }   // si ya es de ese color, se queda (no se le quita)
      anunciar((EN_() ? 'Brush: ' : 'Pincel: ') + nombreDe(col));
    };
    $('bandeja-x').onclick = cerrarBandeja; $('bandeja-arr').onclick = () => { $('arreglar').click(); anunciar($('vec-msg').textContent); const x = $('bandeja-x'); if (x) x.focus({ preventScroll: true }); };
  }
  dib.addEventListener('click', e => {
    const p = e.target.closest('.cara'); if (!p || p.dataset.i == null) return;
    const i = +p.dataset.i; toque = { i, n: [...dib.querySelectorAll(`.cara[data-i="${i}"]`)].indexOf(p) };
    const bj = $('bandeja');
    if (bj && bj.hidden) { pend = i; marca = new Set(); bj.hidden = false; bandeja(); pintar(); anunciar(EN_() ? 'Choose the colour for this piece from the colours below the drawing.' : 'Elige el color para esta pieza en los colores de debajo del dibujo.'); const f = bj.querySelector('[data-c]'); if (f && !matchMedia('(pointer: coarse)').matches) f.focus(); return; }
    if (pend >= 0) { pend = i; bandeja(); pintar(); return; }
    sel = -1; aqui = null; pintarPieza(i);
  });
  dib.addEventListener('keydown', e => {
    toque = null;
    const dir = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
    if (dir) {
      e.preventDefault();
      if (o.nav) { if (sel < 0) [sel, aqui] = o.nav.inicio(); else { const v = o.nav.vecina(sel, aqui, dir); if (!v) { anunciar('No hay más piezas en esa dirección.'); return; } [sel, aqui] = v; } }
      else sel = sel < 0 ? 0 : (sel + (dir[0] + dir[1] > 0 ? 1 : -1) + caras.length) % caras.length;
      pintar(); decir();
    } else if ((e.key === 'Enter' || e.key === ' ') && sel >= 0) { e.preventDefault(); const k = sel; const q = yaPintada(sel); if (pintarPieza(sel) && !marca.size) anunciar(q ? `Pieza ${k + 1}: quitado el color` : `Pieza ${k + 1} pintada de ${nombreDe(col)}`); }
  });
  dib.addEventListener('blur', () => { if (sel >= 0) { sel = -1; aqui = null; pintar(); } });
  $('desh').onclick = () => { if (!deshacer.length) return; st.giro = null; st.colores = JSON.parse(deshacer.pop()); marca = new Set(); cambio = new Set(); guardar(); muestras(); pintar(); };
  $('borrar').onclick = () => { recordar(); st.giro = null; st.colores = {}; ponJunta(null); marca = new Set(); cambio = new Set(); guardar(); muestras(); pintar(); };
  const imgOp = DIBUJO.imgOpciones('img-op');
  $('bajar').onclick = async () => {
    $('col-msg').textContent = 'Preparando la imagen…';
    try { const im = o.imagen(); if ($('grises').checked) im.cuerpo = `<filter id="kit-gris"><feColorMatrix type="saturate" values="0"/></filter><g filter="url(#kit-gris)">${im.cuerpo}</g>`;   // en grises, si así se está viendo
      const fm = imgOp(), b = await DIBUJO.imagen(im.cuerpo, im.vb, { trazo: im.trazo, jpg: fm.jpg, transparente: fm.transparente }); $('col-msg').textContent = await DIBUJO.entregar(b, im.nombre.replace(/\.png$/i, '.' + fm.ext)); } catch (e) { $('col-msg').textContent = 'No se ha podido crear la imagen.'; }
  };
  $('a-papel').onclick = () => { location.hash = o.papel; };
  listaPaletas(); barajable(U().n >= 2); muestras(); pintar();
  return { pintar, deseleccionar() { sel = -1; aqui = null; } };
};
// kit 1.10 · Las pinturas con las que está pintado un dibujo, en una línea (para la cartela): «Van Gogh: 506 · Ultramar oscuro, …»
DIBUJO.pinturasDe = function (st, prefs) {
  let P = st && st.pinturas;
  if (!(P && CARTAS[P.carta] && P.l && P.l.length) && prefs && CARTAS[prefs.carta] && st && st.colores) {
    const M = new Map();
    for (const h of Object.values(st.colores)) { const a = ACUARELA.aguada(h); if (a && a.papel) continue; const r = ACUARELA.pintura(prefs.carta, a ? a.base : h); if (!r) continue; const e = M.get(r[0][3]) || { c: r[0], n: 0, x: true }; e.n++; if (!r[1]) e.x = false; M.set(r[0][3], e); }
    P = { carta: prefs.carta, l: [...M.values()].sort((a, b) => b.n - a.n).map(e => (e.x ? '' : '≈ ') + ACUARELA.nombre(e.c)) };
  }
  return P && CARTAS[P.carta] && P.l && P.l.length ? `${CARTAS[P.carta].nombre}: ${P.l.join(', ')}` : '';
};
