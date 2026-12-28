/* ===== Motor común · parte 2 de 5: 1 · Trazar y 2 · Teselar (4.0) =====
   El motor es una sola función (de la parte 1 a la 5): este archivo no se puede leer suelto. herramientas/construir.js
   junta las cinco partes, en orden, en comun/motor.js. Antes estaba todo en src/patrones/app.js (364 KB). */
  // ---------- 1 · Trazar ----------
  const ACABADO_CINTA = {
    ancho: 'Con el dibujo a lápiz o calcado, usa las líneas interiores como ejes. Traza un borde a cada lado, a la misma distancia del eje, y une los bordes en cada doblez.',
    lazo: 'En cada equis, deja continuos los dos bordes de la cinta que va por encima. Borra el tramo de la cinta de abajo que queda entre esos bordes. Sigue cada cinta alternando por encima y por debajo, y borra al final los ejes de lápiz.'
  };
  const ANCHO_CINTA = { min: 1, max: 4, paso: .5, inicial: 2 };
  const INTERIOR_CINTA = .6;
  const controlAnchoCinta = () => `<div class="ancho-cinta" id="ancho-cinta" hidden>
    <div><label for="ancho-cinta-r">Ancho de la cinta</label><span id="ancho-cinta-v"></span></div>
    <input type="range" id="ancho-cinta-r" min="${ANCHO_CINTA.min}" max="${ANCHO_CINTA.max}" step="${ANCHO_CINTA.paso}" value="${ANCHO_CINTA.inicial}">
  </div>`;
  // 3.72 · En las losetas la vista es más ancha que la de un rosetón (vistaRep frente a 1,17): la cinta crece en la misma proporción
  const escalaCinta = pat => pat.rep ? pat.vistaRep / 1.17 : 1;
  const numeroCinta = n => new Intl.NumberFormat(document.documentElement.lang, { maximumFractionDigits: 2 }).format(n);
  const medidaCinta = (ancho, R) => `${numeroCinta(ancho * R * 10)} mm`;
  function enlazarAnchoCinta(st, cambia) {
    const r = $('ancho-cinta-r');
    r.value = st.anchoCinta ?? ANCHO_CINTA.inicial;
    r.oninput = cambia;
    r.onchange = () => { st.anchoCinta = r.valueAsNumber; guardar(); };
    return r;
  }
  function mostrarAnchoCinta(r, M) {
    const pct = numeroCinta(r.valueAsNumber);
    const proporcion = tx(`${pct} % del radio`, `${pct}% of the radius`);
    const papel = M.ok && !M.rep ? tx(`${medidaCinta(r.valueAsNumber / 100, M.R)} en tu papel`, `${medidaCinta(r.valueAsNumber / 100, M.R)} on your paper`) : '';
    const texto = papel ? `${proporcion} · ${papel}` : proporcion;
    $('ancho-cinta-v').textContent = texto;
    r.setAttribute('aria-valuetext', texto);
  }
  function puentesCinta(cintas, ancho) {
    return cintas.flatMap(c => c.cruces.filter(p => p.encima).map(({ p, d, seno }) => {
      const largo = ancho * (1 + Math.sqrt(Math.max(0, 1 - seno * seno))) / (2 * seno);
      const tramo = longitud => {
        const v = GEO.mul(d, longitud);
        return [GEO.sub(p, v), GEO.add(p, v)];
      };
      // El relleno sobresale un poco y hace que el puente empalme sin una raya transversal.
      return [tramo(largo), tramo(largo + .002)];
    }));
  }
  function prolongarEje(eje, ancho) {
    // Los extremos sobresalen del hexágono para que el recorte siga todo su borde.
    const prolongar = (p, vecino) => GEO.add(p, GEO.mul(GEO.sub(p, vecino), 2 * ancho / GEO.dist(p, vecino)));
    const ultimo = eje.length - 1;
    return [prolongar(eje[0], eje[1]), ...eje.slice(1, ultimo), prolongar(eje[ultimo], eje[ultimo - 1])];
  }
  let nCinta = 0;
  // 3.71 · Pintar con lazo: en las estrellas sueltas, si se eligió «Lazo» en El objetivo, la cinta entrelazada se dibuja
  // encima de las piezas de colores, con el color de la cinta y el del contorno que se elijan en Pintar.
  const geoCintaPat = new Map();
  const geoCinta = pat => { if (!geoCintaPat.has(pat.id)) geoCintaPat.set(pat.id, pat.cintaTrazado(CARAS.calcular(pat).caras)); return geoCintaPat.get(pat.id); };
  const lazoSuelto = pat => !pat.cinta && !!pat.cintaTrazado && PP(pat.id).acabado === 'lazo';
  // 3.69 · Los lazos cerrados no se prolongan: su eje ya vuelve al punto de partida
  const ejeDe = (c, ancho) => c.cerrada ? c.eje : prolongarEje(c.eje, ancho);
  function dibujarCinta({ borde, cintas }, ancho, lazo, papel = false) {
    const idLimite = 'cinta-limite-' + ++nCinta;
    const interior = ancho * INTERIOR_CINTA;
    const ejes = cintas.map(c => el(GEO.poli(ejeDe(c, ancho)), '')).join('');
    const bordes = s => `<g stroke="var(--d-tinta)" stroke-width="${f(ancho)}">${s}</g>`;
    const relleno = s => `<g stroke="var(--d-fondo)" stroke-width="${f(interior)}">${s}</g>`;
    const cruces = lazo ? puentesCinta(cintas, ancho).map(([a, b]) => bordes(el(GEO.seg(...a), '')) + relleno(el(GEO.seg(...b), ''))).join('') :
      `<g stroke="var(--d-act)" stroke-width=".0025" stroke-dasharray=".009 .008">${ejes}</g>`;
    return `<defs><clipPath id="${idLimite}">${el(borde, '')}</clipPath></defs>
      ${papel ? '' : el(borde, '', ' fill="color-mix(in srgb, var(--d-act) 12%, var(--d-fondo))"')}
      <g clip-path="url(#${idLimite})" fill="none" stroke-linejoin="round"><g class="cinta-ejes">${bordes(ejes)}${relleno(ejes)}</g><g class="cinta-cruces">${cruces}</g></g>${el(borde, 't0')}`;
  }

  function trazar(pat) {
    const st = PP(pat.id), N = pat.pasos.length;
    // 3.69 · Acabado elegido en «El objetivo»: alicatado (piezas de colores) o lazo (cinta entrelazada).
    // Con lazo, el trazado lleva dos pasos más: dar ancho a la cinta y entrelazarla.
    const conLazo = !!pat.cintaTrazado;
    let acabado = conLazo && st.acabado === 'lazo' ? 'lazo' : 'alicatado', cinta;
    const NT = () => N + (acabado === 'lazo' ? 2 : 0);
    const modoCinta = q => acabado === 'lazo' && q > N ? (q === N + 1 ? 'ancho' : 'lazo') : null;
    let pos = Math.min(st.paso || 0, NT()), lapiz = st.lapiz !== false, dv = -1, lin = 0;   // lin: la línea del paso, con «Línea a línea» (7.1)
    const nLin = () => dv < 0 && pos > 0 && pos <= N ? hayLineas(pat, pos - 1) : 0;
    const geometriaCinta = () => cinta ||= pat.cintaTrazado(CARAS.calcular(pat).caras);
    const DV = pat.division || [];
    $('etapa').innerHTML = `
      <div class="cz cz-trazado">
        <div class="lienzo fijo" id="lz"><svg class="dib" id="dib" viewBox="${vb(vistaDe(pat))}" role="img"></svg></div>
        <div class="panel">
          <section class="tarj" aria-labelledby="paso-t">
            <div class="cuenta"><h2 id="paso-t" tabindex="-1" style="margin:0"></h2><span id="paso-n"></span></div>
            <div class="puntos" id="puntos" aria-hidden="true">${'<i></i>'.repeat(N + 1)}</div>
            ${conLazo ? `<fieldset class="acabado-sel" id="acabado-sel" hidden><legend>¿Cómo la quieres terminar?</legend>
              <div class="acabado-ops">${[['alicatado', 'Alicatado', 'Piezas de colores'], ['lazo', 'Lazo', 'Cinta entrelazada']].map(([v, t, d]) =>
                `<button type="button" data-acabado="${v}"><svg class="dib" viewBox="-1.08 -1.08 2.16 2.16" aria-hidden="true">${v === 'lazo' ? dibujarCinta(geometriaCinta(), .07, true) : bordeSVG(pat, 'fill="none" stroke="var(--d-cons)" stroke-width="1" vector-effect="non-scaling-stroke"') + tintaFinal(pat)}</svg><span><b>${t}</b><small>${d}</small></span></button>`).join('')}</div>
            </fieldset>${controlAnchoCinta()}` : ''}
            <p class="texto-paso" id="paso-txt" aria-live="polite"></p>${LL_HTML()}
            <div class="nav"><button id="ant">‹ Anterior</button><span class="nav-n" id="nav-n" aria-hidden="true"></span><button class="prim" id="sig">Siguiente ›</button></div>
            <div class="comprueba mt" id="comprueba" hidden></div>
            <details class="porque mt" id="porque" hidden><summary>¿Por qué se hace así?</summary><p id="porque-txt" style="margin:6px 0 0"></p></details>
            <button id="como-div" class="mt" style="width:100%" hidden>📐 Cómo dividir la circunferencia${{ 8: ' en ocho partes', 10: ' en diez partes', 12: ' en doce partes' }[pat.div] || ''}</button>
            ${pat.div ? `<details class="mt div-exacta"><summary>${FAMILIAS.division(pat.div).exacta ? '✅' : '≈'} ¿Se divide en ${pat.div} partes de forma exacta?</summary><p style="margin:6px 0 0">${FAMILIAS.division(pat.div).texto}</p><p class="muted" style="margin:6px 0 0">Con compás y regla salen exactas 3, 4, 5, 6, 8, 10, 12, 15, 16, 17, 20… partes; nunca 7, 9, 11, 13 o 14.</p></details>` : ''}
            ${TACTIL ? '<p class="muted" style="margin:8px 0 0">También puedes deslizar el dibujo a un lado o al otro.</p>' : ''}
            <div class="ops mt"><button type="button" id="tz-todos" aria-haspopup="dialog">${tx('Todos los pasos', 'All the steps')}</button><button type="button" class="tz-taller-b" id="tz-taller"><svg class="ic-taller" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>Dibujo a pantalla completa</button></div>
            ${TACTIL ? '<p class="muted" style="margin:4px 0 0">Con el móvil en horizontal se abre solo; toca el dibujo para pasar de paso.</p>' : ''}
            ${repasoDe(pat)}
          </section>
          <section class="tarj" id="ley-t"><details class="ley-pleg"><summary>Cómo leer el dibujo</summary>
            <ul class="leyenda">
              <li><svg viewBox="0 0 34 16" aria-hidden="true"><line x1="0" y1="8" x2="34" y2="8" stroke="var(--d-cons)" stroke-width="1"/></svg>Líneas de lápiz ya trazadas (finas y grises)</li>
              <li><svg viewBox="0 0 34 16" aria-hidden="true"><line x1="0" y1="8" x2="34" y2="8" stroke="var(--d-tinta)" stroke-width="3"/></svg>Tramos ya repasados con rotulador (gruesos)</li>
              <li><svg viewBox="0 0 34 16" aria-hidden="true"><line x1="0" y1="8" x2="34" y2="8" stroke="var(--d-act)" stroke-width="4"/></svg>Lo de este paso (en azul y más grueso)</li>
              <li><svg viewBox="0 0 34 16" aria-hidden="true"><rect x="10" y="1" width="14" height="14" fill="none" stroke="var(--d-marca)" stroke-width="2"/></svg>Cruce importante por donde pasa la línea</li>
              <li><svg viewBox="0 0 34 16" aria-hidden="true"><circle cx="17" cy="8" r="7" fill="none" stroke="var(--d-marca)" stroke-width="2"/><circle cx="17" cy="8" r="2" fill="var(--d-marca)"/></svg>Dónde pinchar el compás</li>
              <li><svg viewBox="0 0 34 16" aria-hidden="true"><rect x="12" y="3" width="10" height="10" fill="var(--d-marca)"/></svg>Dónde empieza o acaba un tramo de rotulador</li>
              ${suelto(pat) ? '' : '<li><svg viewBox="0 0 34 16" aria-hidden="true"><line x1="0" y1="8" x2="34" y2="8" stroke="var(--d-marca)" stroke-width="1.5" stroke-dasharray="4 3"/></svg>Borde de la pieza que se repite (a rayas)</li>'}
            </ul></details>
            <label class="fila mt"><input type="checkbox" id="ver-med"> Medidas en cm sobre el dibujo (para tu papel)</label>
            <label class="fila"><input type="checkbox" id="ver-pts"> ${tx('Números en los puntos que se unen', 'Numbers on the points to join')}</label>
            <label class="fila mt" id="fila-lapiz" hidden><input type="checkbox" id="ver-lapiz"> Ver las líneas de lápiz</label>
            <label class="fila" id="fila-hecho" hidden><input type="checkbox" id="hecho-papel"> ${tr('Lo he dibujado (Trazar hecha)', 'I have drawn it (Draw done)')}</label>
            ${DIBUJO.encendida.html}
          </section>
          <section class="tarj" id="med-paso" hidden></section>
        </div>
      </div>`;
    const dib = $('dib'), lz = $('lz'); fijar(lz); DIBUJO.zoomable(lz);
    $('ver-lapiz').checked = lapiz;
    let verMed = st.medDib !== false; $('ver-med').checked = verMed; $('ver-med').onchange = e => { verMed = st.medDib = e.target.checked; guardar(); pintar(false); };
    $('ver-pts').checked = EST.numPuntos !== false; $('ver-pts').onchange = e => { EST.numPuntos = e.target.checked; guardar(); pintar(false); };
    $('ll-on').onclick = () => { EST.lineaALinea = !EST.lineaALinea; lin = 0; guardar(); pintar(false); };
    DIBUJO.encendida.casilla($('encendida'), { valor: () => EST.encendida !== false, poner: v => { EST.encendida = v; guardar(); } });
    $('ver-lapiz').onchange = e => { lapiz = st.lapiz = e.target.checked; guardar(); pintar(false); };
    $('hecho-papel').checked = !!st.trazada || !!(st.hechoEt && st.hechoEt.trazar); $('hecho-papel').onchange = e => marcarTrazada(e.target.checked);   // 6.7: es el «Hecho» de Trazar (antes marcaba Calcar)
    const selectorAcabado = $('acabado-sel');
    const anchoCinta = conLazo && enlazarAnchoCinta(st, () => pintarCinta(modoCinta(pos) || 'lazo'));
    if (selectorAcabado) selectorAcabado.onclick = e => {
      const boton = e.target.closest('[data-acabado]');
      if (!boton) return;
      acabado = st.acabado = boton.dataset.acabado;
      // Con lazo, Calcar abre con la plantilla de la cinta; con alicatado, deja la que hubiera salvo la de cinta
      if (acabado === 'lazo' && !pat.rep) { st.plantilla = 'cinta'; EST.pestPapel = 'plantilla'; } else if (st.plantilla === 'cinta') st.plantilla = 'dibujo';
      guardar(); pintar(false);
    };
    function pintarCinta(modo) {
      if (pos > N) mostrarAnchoCinta(anchoCinta, pat.rep ? { ok: false } : medidas(pat));
      dib.innerHTML = dibujarCinta(geometriaCinta(), anchoCinta.valueAsNumber / 100 * escalaCinta(pat), modo === 'lazo');
    }
    function pintarDivision(anim) {
      const p = DV[dv];
      dib.setAttribute('viewBox', vb(vistaDe(pat)));
      dib.innerHTML = capasDe(DV, dv, { anim });
      dib.setAttribute('aria-label', `Cómo dividir la circunferencia, paso ${dv + 1} de ${DV.length}: ${p.txt}`);
      $('paso-t').textContent = `Dividir · ${dv + 1}`; $('paso-n').textContent = `${dv + 1} de ${DV.length}`;
      $('paso-txt').textContent = p.txt; $('porque').hidden = true; $('comprueba').hidden = true;
      $('puntos').innerHTML = '<i></i>'.repeat(DV.length); $('puntos').querySelectorAll('i').forEach((x, k) => x.className = k === dv ? 'a' : k < dv ? 'y' : '');
      $('ant').disabled = false; $('ant').textContent = dv === 0 ? '‹ Volver al paso 1' : '‹ Anterior';
      $('sig').textContent = dv === DV.length - 1 ? 'Volver al paso 1 ›' : 'Siguiente ›';
      $('como-div').hidden = true; ponerLL(0); $('fila-lapiz').hidden = true; $('fila-hecho').hidden = true; $('med-paso').hidden = true;
      if (selectorAcabado) { selectorAcabado.hidden = true; $('ancho-cinta').hidden = true; }
    }
    function pintar(anim) {
      if (dv >= 0) return pintarDivision(anim);
      $('ant').textContent = '‹ Anterior';
      if ($('puntos').children.length !== NT() + 1) $('puntos').innerHTML = '<i></i>'.repeat(NT() + 1);
      $('como-div').hidden = !(pos === 1 && DV.length);
      const mc = modoCinta(pos), objetivo = pos === 0, p = mc ? pat.pasos[N - 1] : pat.pasos[pos - 1] || {};
      const fin = !!p.fin && (acabado !== 'lazo' || pos === NT()), finLineas = !!p.fin && !fin;
      const sl = suelto(pat);
      const instruccionCinta = mc && ACABADO_CINTA[mc];
      dib.setAttribute('viewBox', vb(sl ? (objetivo || fin || EST.numPuntos === false ? 1.17 : VISTA_NUM) : objetivo || p.rep ? pat.vistaRep : pat.vista));
      const nL = nLin(), porLinea = nL && EST.lineaALinea; lin = porLinea ? Math.min(lin, nL - 1) : 0;
      const Mm = verMed && !objetivo && !p.rep && !fin && !finLineas && !mc ? medidas(pat) : null, k = Math.min(pos, N);
      dib.innerHTML = objetivo && sl ? bordeSVG(pat, 'fill="none" stroke="var(--d-cons)" stroke-width="1" vector-effect="non-scaling-stroke"') + tintaFinal(pat) : objetivo ? mosaico(pat, pat.vistaRep, { bordes: true }) : p.rep ? mosaico(pat, pat.vistaRep, { bordes: true, resaltar: true, anim }) : porLinea ? capasLinea(pat, k - 1, lin, anim, EST.numPuntos !== false, sl ? VISTA_NUM : pat.vista) : capas(pat, k - 1, { anim, lapiz: fin || finLineas ? lapiz : true }) + (nL && EST.numPuntos !== false ? numerosSvg(lineasPaso(pat, k - 1).P, null, sl ? VISTA_NUM : pat.vista) : '') + (fin && !sl ? el(pat.borde, 'borde') : '') + (Mm && Mm.ok ? rotulosMedidas(pat, k - 1, Mm) : '');
      dib.setAttribute('aria-label', objetivo ? (sl ? `${pat.nombre} terminada: el objetivo` : `${pat.nombre}: el objetivo, la pieza repetida formando el mosaico`) : `Paso ${pos} de ${NT()}: ${p.txt}`);
      $('paso-t').textContent = objetivo ? '★ El objetivo' : fin ? '✓ Terminado' : `Paso ${pos}`;
      $('paso-n').textContent = objetivo ? `${NT()} pasos` : `${pos} de ${NT()}` + (porLinea ? tx(` · línea ${lin + 1} de ${nL}`, ` · line ${lin + 1} of ${nL}`) : '');
      ponerLL(nL, lin, porLinea ? lineasPaso(pat, pos - 1).L[lin].txt : '');
      enPaso(!objetivo || dv >= 0, dv >= 0 ? `${dv + 1} de ${DV.length}` : porLinea ? tx(`Línea ${lin + 1} de ${nL}`, `Line ${lin + 1} of ${nL}`) : `${pos} de ${NT()}`);   // 6.7: barra fija abajo en el iPhone
      $('paso-txt').textContent = objetivo && sl ? 'Así queda la estrella terminada. Ten a mano compás, regla, lápiz y un rotulador, y pulsa «Empezar».' : objetivo ? `Así queda el mosaico: ${nombrePieza(pat)} marcado a rayas es la pieza que vas a dibujar; luego se repite. Ten a mano compás, regla, lápiz, un rotulador y papel vegetal, y pulsa «Empezar».` : p.txt;
      if (selectorAcabado) {
        selectorAcabado.hidden = true;   // 6.0: se elige en «1 · Empezar»; aquí solo se recuerda
        { let n = $('acabado-nota'); if (!n) { $('paso-txt').insertAdjacentHTML('afterend', '<p class="muted acabado-nota" id="acabado-nota"></p>'); n = $('acabado-nota'); } n.hidden = !objetivo; n.textContent = (acabado === 'lazo' ? 'Se terminará como lazo (cinta entrelazada).' : 'Se terminará como alicatado (piezas de colores).') + ' Se cambia en «Empezar».'; }
        $('ancho-cinta').hidden = !mc;
        selectorAcabado.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.acabado === acabado));
      }
      if (finLineas) $('paso-txt').textContent = 'Las líneas están terminadas. Ahora vas a convertirlas en una cinta: en el paso siguiente le das ancho y en el último la entrelazas.';
      if (mc) {
        pintarCinta(mc);
        dib.setAttribute('aria-label', mc === 'lazo' ? `${pat.nombre} con cintas que pasan por encima y por debajo` : `${pat.nombre} con los bordes de las cintas y sus ejes a rayas`);
        $('paso-txt').textContent = instruccionCinta;
        if (mc === 'ancho') $('paso-t').textContent = `Paso ${pos} · Dar ancho`;
      }
      if (objetivo && acabado === 'lazo') {
        // En El objetivo, una cinta algo más ancha que la de partida, para que se vea bien el entrelazado
        dib.innerHTML = dibujarCinta(geometriaCinta(), Math.max(.045, anchoCinta.valueAsNumber / 100) * escalaCinta(pat), true);
        dib.setAttribute('aria-label', `${pat.nombre} terminada como lazo: el objetivo`);
        $('paso-txt').textContent = 'Así queda terminada como lazo: una cinta que pasa por encima y por debajo en cada cruce. Primero trazas las líneas; al final les das ancho y las entrelazas. Ten a mano compás, regla, lápiz y un rotulador, y pulsa «Empezar».';
      }
      // 3.22 · Si se empieza por la obra, el objetivo es la obra: la hoja, el corte y el marco elegidos en «Empezar»
      if (objetivo && acabado !== 'lazo' && planObra(pat)) { const G = obraGeo(pat); if (G.ok) { const S = obraSVG(pat, G, true); dib.setAttribute('viewBox', S.vb); dib.innerHTML = S.cuerpo;
        dib.setAttribute('aria-label', `${pat.nombre}: el objetivo, tu obra en una hoja de ${nCm(G.W)} × ${nCm(G.H)} cm`);
        $('paso-txt').textContent = (sl ? `Así quedará tu obra, en una hoja de ${nCm(G.W)} × ${nCm(G.H)} cm.` : `Así quedará tu obra: ${nCm(G.cols)} × ${nCm(G.filas)} repeticiones en una hoja de ${nCm(G.W)} × ${nCm(G.H)} cm.`) + ` Se traza con una ${tamTxt(pat, G.R, 'pieza de radio ')}.` + ' Ten a mano compás, regla, lápiz, un rotulador y papel vegetal, y pulsa «Empezar».'; } }
      $('puntos').querySelectorAll('i').forEach((x, k) => x.className = k === pos ? 'a' : k < pos ? 'y' : '');
      const pq = objetivo || mc ? '' : porqueDe(pat, pos - 1), ck = objetivo || mc ? [] : comprobarDe(pat, pos - 1);
      $('porque').hidden = !pq; $('porque').open = false; $('porque-txt').textContent = pq;
      $('comprueba').hidden = !ck.length; $('comprueba').innerHTML = ck.length ? '<p class="ok-t"><b>✓ Comprueba antes de seguir</b></p><ul>' + ck.map(t => `<li>${t}</li>`).join('') + '</ul>' : '';
      $('ant').disabled = pos === 0;
      // 8.1 · Con las pantallas sencillas: el botón verde no se llama como el paso 1 («Empezar») y el último paso lleva a «Pasar al papel»
      $('sig').textContent = objetivo ? (SENC ? tx('Ver el paso 1 ›', 'See step 1 ›') : 'Empezar ›') : fin ? (SENC ? tx('Siguiente: Pasar al papel ›', 'Next: Move to paper ›') : sl ? 'Siguiente: calcar ›' : 'Siguiente: repetir la pieza ›') : 'Siguiente ›';
      if (SENC && objetivo) { const pt = $('paso-txt'); pt.textContent = pt.textContent.replace('pulsa «Empezar».', 'pulsa «Ver el paso 1».'); }
      $('fila-lapiz').hidden = !(fin || finLineas) || !!mc; $('fila-hecho').hidden = !fin;
      if (SENC) { sencRepNota(pat, fin && !sl && !mc); sencUltimo(fin); }
      // Medidas en cm de este paso, para el papel y el tamaño de pieza elegidos en «Empezar»
      const m = mc ? '' : tarjetaMedidas(pat, pos - 1);
      $('med-paso').hidden = !m; $('med-paso').innerHTML = m;
      // 6.7 · Ya no se marca solo al llegar al último paso: lo marca «Lo he dibujado» (o el «Hecho» del pie)
      st.paso = pos; guardar();
    }
    const ir = (d, foco) => {
      if (dv >= 0) { dv += d; if (dv < 0 || dv >= DV.length) { dv = -1; pintar(false); } else pintar(d > 0); verTexto(foco); return; }
      { const n = EST.lineaALinea ? nLin() : 0; if (n && lin + d >= 0 && lin + d < n) { lin += d; pintar(d > 0); return; } }   // 7.1: con «Línea a línea», primero las líneas del paso
      if (d > 0 && pos === NT()) {
        if (acabado === 'lazo' && !pat.rep) {
          st.plantilla = 'cinta';
          EST.pestPapel = 'plantilla';
          guardar();
        }
        if (SENC) sencHecho(pat, 'trazar', true); location.replace('#e/' + pat.id + '/' + (SENC ? sencDestino(pat, 'papel') : suelto(pat) ? 'papel' : 'teselar')); return;
      }
      const n = Math.max(0, Math.min(NT(), pos + d)); if (n === pos) return; pos = n; lin = d < 0 ? 1e9 : 0; pintar(d > 0);
      verTexto(foco);
    };
    // 7.0 · «Todos los pasos»: las miniaturas de los pasos en una hoja; al tocar una, se va a ese paso (antes, «Anterior» 17 veces)
    $('tz-todos').onclick = () => {
      { const v = $('dlg-pasos'); if (v) v.remove(); }
      const L = pat.pasos.map((q, i) => { let c = ''; try { c = q.rep ? mosaico(pat, pat.vistaRep, { bordes: true }) : capas(pat, i, { lapiz: true }); } catch (e) { } return `<li><button type="button" data-ir="${i + 1}"${i + 1 === pos ? ' aria-current="step"' : ''}><svg class="dib" viewBox="${vb(q.rep ? pat.vistaRep : suelto(pat) ? 1.17 : pat.vista)}" aria-hidden="true">${c}</svg><span>${i + 1}</span><span class="sr-only">: ${esc(q.txt || '')}</span></button></li>`; }).join('');
      document.body.insertAdjacentHTML('beforeend', `<div class="dlg" id="dlg-pasos" role="dialog" aria-modal="true" aria-labelledby="dp-t"><div class="hoja hoja-ancha"><button class="x" id="dp-x" aria-label="${tx('Cerrar', 'Close')}">✕</button><h2 id="dp-t">${tx('Todos los pasos', 'All the steps')}</h2>
        <ul class="todos-pasos"><li><button type="button" data-ir="0"${pos === 0 ? ' aria-current="step"' : ''}><span class="tp-obj" aria-hidden="true">★</span><span>${tx('Objetivo', 'Goal')}</span></button></li>${L}</ul></div></div>`);
      const d = $('dlg-pasos'), cerrar = () => { d.remove(); $('tz-todos').focus(); };
      $('dp-x').onclick = cerrar; d.addEventListener('click', e => { const b = e.target.closest('[data-ir]'); if (b) { d.remove(); dv = -1; lin = 0; pos = +b.dataset.ir; pintar(false); verTexto(true); return; } if (e.target === d) cerrar(); });
      d.addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });
      (d.querySelector('[aria-current="step"]') || d.querySelector('[data-ir]')).focus();
    };
    // Que el paso nuevo quede a la vista (bajo el dibujo fijo). 5.5 · Con «Anterior/Siguiente» encima del título, lo que se deja a la
    // vista son los botones: antes se bajaba hasta el título y los botones quedaban tapados por el dibujo fijo y la barra de pestañas.
    const verTexto = foco => requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!$('sig') || !$('paso-t') && !$('steph')) return;   // ya no se está en Trazar
      const t = $('paso-t'), nav = $('sig').parentNode, n = nav.getBoundingClientRect(), bajo = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const x = $('paso-txt') && $('paso-txt').getBoundingClientRect();
      if (barraFija()) { const r = t.getBoundingClientRect(); if (r.top < bajo - 1 || r.top > bajo + 40) t.scrollIntoView({ block: 'start', behavior: REDUCIR.matches ? 'auto' : 'smooth' }); }   // 6.7: el título del paso, justo bajo el dibujo
      else if (n.top < bajo - 1 || n.bottom > innerHeight || (x && Math.min(x.bottom, x.top + 60) > innerHeight)) nav.scrollIntoView({ block: 'start', behavior: REDUCIR.matches ? 'auto' : 'smooth' });
      if (foco) t.focus({ preventScroll: true });
    }));
    $('ant').onclick = () => ir(-1); $('sig').onclick = () => ir(1);
    $('como-div').onclick = () => { dv = 0; pintar(true); verTexto(true); };
    let x0 = null, y0 = null;
    lz.addEventListener('touchstart', e => { if (e.touches.length === 1) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; } else x0 = null; }, { passive: true });
    lz.addEventListener('touchend', e => { if (x0 == null || lz.classList.contains('ampliado')) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) ir(dx < 0 ? 1 : -1); }, { passive: true });
    teclas = e => { if (pantalla !== 'trazar' || document.querySelector('.dlg:not([hidden])') || (document.activeElement && document.activeElement.closest && document.activeElement.closest('[role=tablist]')) || /INPUT|SELECT|TEXTAREA/.test((document.activeElement || {}).tagName)) return; if (e.key === 'ArrowRight') { ir(1); e.preventDefault(); } else if (e.key === 'ArrowLeft') { ir(-1); e.preventDefault(); } };
    pintar(false);
    TALLER_TZ.enlazar({ dibujo: () => $('dib'), titulo: () => $('paso-t'), cuenta: () => $('paso-n'), texto: () => $('paso-txt'), ant: () => $('ant'), sig: () => $('sig') });   // 5.5
  }
  let teclas = null; addEventListener('keydown', e => teclas && teclas(e));

  // ---------- 2 · Teselar: la pieza repetida, columnas × filas ----------
  // Mosaicos rápidos (1.13): 1 × 1, 2 × 2, 3 × 3 y 4 × 4 piezas, en Teselar y en «En papel»
  const RAPIDO = [1, 2, 3, 4];
  // Si las filas van al tresbolillo (cada una avanza media pieza), «n × n» pone las filas que lo hacen tan alto como ancho
  // 7.2: lo elegido en «¿Cuántas repeticiones?» (tam.f) es n × n de verdad; los dibujos guardados antes conservan sus filas
  const filasRap = (pat, n) => { const t = PP(pat.id).tam; if (t && t.modo === 'mos' && t.f) return n; const r = piezasMosaico(pat, 1, 1), k = r.sx / r.sy; return k > 1.3 ? Math.round(n * k) : n; };
  // Cada pieza del mosaico es una copia (la pieza o su reflejo) desplazada. Se eligen las que tienen el centro dentro de
  // un rectángulo de columnas × filas, con el paso horizontal y vertical de la red de la pieza.
  function piezasMosaico(pat, cols, filas) {
    const M = CARAS.copias(pat), B = CARAS.bordes(pat), D = CARAS.desplazamientos(pat, 3 * Math.max(cols, filas) * GEO.len(pat.rep.v1) + 6);
    const cen = b => { const v = b.v; return GEO.P(v.reduce((s, p) => s + p.x, 0) / v.length, v.reduce((s, p) => s + p.y, 0) / v.length); };
    const todas = []; for (const d of D) M.forEach((m, k) => { const c = GEO.add(cen(B[k]), d); todas.push({ d, k, c }); });
    const c0 = cen(B[0]), rel = todas.map(t => ({ ...t, x: t.c.x - c0.x, y: t.c.y - c0.y }));
    const pos = v => v > 1e-6;
    const sx = Math.min(...rel.filter(t => Math.abs(t.y) < 1e-6 && pos(t.x)).map(t => t.x));
    const sy = Math.min(...rel.filter(t => pos(t.y)).map(t => t.y));
    const e = 1e-6, lista = rel.filter(t => t.x > -sx / 2 - e && t.x < (cols - 0.5) * sx - e && t.y > -e && t.y < filas * sy - e);
    return { lista, sx, sy };
  }
  // Forma del mosaico: «piezas» (columnas × filas de piezas enteras) o «rombo» (rosetas en rombo, recortado por las figuras)
  // 3.14 · Formas recortadas por las figuras: rombo de rosetas, cenefa (una fila), medallón y hexágono (solo en red hexagonal)
  const FORMAS_R = { rombo: 'Rosetas en rombo', cenefa: 'Cenefa: una fila de rosetas', medallon: 'Medallón: un círculo de rosetas', hexagono: 'Hexágono de rosetas' };
  const formaVale = (pat, fo) => !!FORMAS_R[fo] && !pat.sinRombo && (fo !== 'hexagono' || RECORTE.hexagonal(pat));
  const corte = pat => { const c = PP(pat.id).corte; return c && formaVale(pat, c.forma) ? { forma: c.forma, a: c.a || 2, b: c.b || 2, vuelta: !!c.vuelta } : null; };
  const recorteDe = (pat, c) => c.forma === 'rombo' ? RECORTE.calcular(pat, c.a, c.b, c.vuelta) : RECORTE.forma(pat, c.forma, c.a, c.vuelta);
  const recorte = pat => { const c = corte(pat); return c ? recorteDe(pat, c) : null; };
  // 3.29 · Si se empieza por la obra: su corte (la forma y el tamaño elegidos en «Empezar»), en las unidades del patrón y con la y hacia arriba.
  // Teselar y Pintar enseñan el mosaico con esa forma, colocado como en la obra; sin giro, como la obra
  function corteObra(pat) {
    if (suelto(pat)) return null;
    // 6.6: con una pieza, el papel de «Empezar»; salvo si en Teselar se eligió a propósito una forma de rosetas (rombo, cenefa,
    // medallón o hexágono), que Pintar y la imagen siguen enseñando así, como antes
    if (!planObra(pat)) return PP(pat.id).tsObra === false && corte(pat) ? null : cortePapel(pat);
    const G = obraGeo(pat); if (!G.ok) return null;
    const aP = p => GEO.P(G.c0.x + (p.x - G.cx) / G.R, G.c0.y - (p.y - G.cy) / G.R);
    const F = G.forma || [GEO.P(G.cx - G.hw, G.cy - G.hh), GEO.P(G.cx + G.hw, G.cy - G.hh), GEO.P(G.cx + G.hw, G.cy + G.hh), GEO.P(G.cx - G.hw, G.cy + G.hh)];
    const v = F.map(aP), caja = cajaPts(v);
    return { v, polys: [v], g: 0, contorno: true, dentro: p => dentroPoli(p, v), caja, h: Math.max(...caja.map(Math.abs)) + 1, tipo: G.tipo, nombre: OBRA_FORMA[G.tipo] || 'Rectángulo', G };
  }
  // 6.6 · Un solo dibujo: con una pieza, Teselar, Pintar y Terminar enseñan lo mismo que la vista de «Empezar»: la zona de dibujo
  // del papel (dentro del margen), o solo las n × n piezas si se eligió «Que quepa justo un mosaico de n × n», con el mismo giro.
  // polys: los polígonos que se ven, ya girados (en las unidades del patrón, con la y hacia arriba); dentro(p): un punto del patrón sin girar.
  function cortePapel(pat, aunConLazo, Mh) {   // Mh (8.2.3): las medidas de otra hoja (las del paquete de Etsy)
    if (!aunConLazo && lazoSuelto(pat)) return null;   // 6.6.1: la vista de Empezar sí la pide con lazo   // la loseta con lazo de Estrellas se pinta con su vista de siempre
    const M = Mh || medidasPieza(pat); if (!M.ok || !(M.R > 0)) return null;
    const g = giroDe(pat), R = M.R;
    let polys, contorno = true, nombre;
    if (M.t.modo === 'mos') {
      const n = nDe(M.t), { lista } = piezasMosaico(pat, n, filasRap(pat, n)), B = CARAS.bordes(pat);
      polys = lista.map(t => B[t.k].v.map(q => girar(GEO.add(q, t.d), g))); contorno = false; nombre = `${n} × ${n}`;
    } else {
      const hw = (M.w / 2 - M.m) / R, hh = (M.h / 2 - M.m) / R; if (!(hw > 0 && hh > 0)) return null;
      polys = [[GEO.P(-hw, -hh), GEO.P(hw, -hh), GEO.P(hw, hh), GEO.P(-hw, hh)]]; nombre = `${String(+M.w.toFixed(1)).replace('.', ',')} × ${String(+M.h.toFixed(1)).replace('.', ',')} cm`;
    }
    const pts = polys.flat(), caja = cajaPts(pts);
    return { pieza: true, polys, v: polys[0], g, contorno, M, caja, h: Math.max(...pts.map(p => Math.hypot(p.x, p.y))) + 1, tipo: 'papel', nombre,
      dentro: p => { const q = girar(p, g); return polys.some(P => dentroPoli(q, P)); } };
  }
  let nClipObra = 0;
  const contornoObra = CO => { const pts = CO.v.map(p => f(p.x) + ',' + f(-p.y)).join(' ');
    return `<g class="obra-corte" aria-hidden="true" pointer-events="none"><polygon points="${pts}" fill="none" stroke="${CO.bordeCol ? CO.bordeCol[0] : 'var(--d-fondo,#fffdf8)'}" stroke-width="6" vector-effect="non-scaling-stroke" stroke-linejoin="round"/><polygon points="${pts}" fill="none" stroke="${CO.bordeCol ? CO.bordeCol[1] : 'var(--ink,#222)'}" stroke-width="${CO.pieza ? 1.5 : 3}" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></g>`; };
  const clipObra = (CO, x) => { const id = 'obra-clip-' + (++nClipObra); return `<defs><clipPath id="${id}">${(CO.polys || [CO.v]).map(P => `<polygon points="${P.map(p => f(p.x) + ',' + f(-p.y)).join(' ')}"/>`).join('')}</clipPath></defs><g clip-path="url(#${id})">${x}</g>${CO.contorno === false ? '' : contornoObra(CO)}`; };
  const vbCaja = (k, m) => { m = m == null ? 0.06 * Math.max(k[1] - k[0], k[3] - k[2]) : m; return `${f(k[0] - m)} ${f(-k[3] - m)} ${f(k[1] - k[0] + 2 * m)} ${f(k[3] - k[2] + 2 * m)}`; };
  // 3.99 · Las piezas y sus nombres (alicatados): se toca una pieza del mosaico, o su nombre, y se marcan todas las de ese tipo.
  // Los nombres son los de cada alicatado (pat.nombres); las definiciones, las del glosario. La marca es por claridad
  // (pieza oscura sobre claras) y el nombre elegido lleva ✓ y borde grueso: nada depende solo del color.
  const DEF_PIEZA = [
    [/\bsino\b/i, 'Sino', 'En una rueda de lazo, la estrella central de la que parte todo el dibujo.'],
    [/\bzafates?\b/i, 'Zafate', 'En una rueda de lazo, cada pieza hexagonal que rodea al sino.', /pentágono/i],
    [/\balmendrilla/i, 'Almendrilla', 'En una rueda de lazo, pieza con forma de rombo entre los zafates y el sino.'],
    [/\bcandilejo/i, 'Candilejo', 'En una rueda de lazo, cada estrella de cinco puntas que rodea a los zafates.'],
    [/\balfard[oó]n/i, 'Alfardón', 'Pieza de azulejo con forma de hexágono alargado.', /estrella/i]];   // el cuarto: si el nombre dice otra forma, no se pone la definición general
  function piezasNombres(pat) {
    const nada = { html: '', iniciar() { } };
    if (!pat.nombres || !pat.claseDe || suelto(pat)) return nada;
    const { caras } = CARAS.calcular(pat), cuenta = pat.nombres.map((_, g) => caras.filter(c => c.g === g).length), G = pat.nombres.map((_, g) => g).filter(g => cuenta[g]);
    if (G.length < 2) return nada;
    const html = `<section class="tarj" id="tarj-piezas"><h2 style="margin-top:0">Las piezas y sus nombres</h2>
            <p style="margin-top:0">Toca una pieza del dibujo, o uno de los nombres, y se marcan en oscuro todas las de ese tipo.</p>
            <svg class="pz-dib" id="pz-dib" role="img" aria-label="El mosaico con sus piezas. Toca una pieza para ver cómo se llama; con el teclado, usa los botones de los nombres."></svg>
            <div id="pz-info" role="status" aria-live="polite"><p class="muted" style="margin:8px 0 0">Aún no has elegido ninguna pieza.</p></div>
            <div class="pz-nombres" role="group" aria-label="Nombres de las piezas">${G.map(g => `<button type="button" data-g="${g}" aria-pressed="false">${pat.nombres[g]}</button>`).join('')}</div>
            <p class="muted" style="margin-bottom:0">Los nombres siguen el alicatado original; por eso algunos llevan su color. Cada pieza recortada de un alicatado se llama alicer.</p>
          </section>`;
    function iniciar() {
      const svg = $('pz-dib'); if (!svg) return;
      const h = pat.vistaRep, g = giroDe(pat), hv = g ? h * Math.SQRT2 : h, D = CARAS.desplazamientos(pat, h * 1.5 + 1.5 + alcRep(pat)); let o = '';
      for (const d of D) caras.forEach(c => {
        if (!cuenta[c.g] || !cajaVe([c.caja[0] + d.x, c.caja[1] + d.x, c.caja[2] + d.y, c.caja[3] + d.y], hv)) return;
        o += `<path data-g="${c.g}" d="M${c.v.map(p => f(p.x + d.x) + ' ' + f(-(p.y + d.y))).join('L')}Z"/>`;
      });
      svg.setAttribute('viewBox', vb(h)); svg.innerHTML = gGiro(g, o);
      const info = $('pz-info'), caja = $('etapa').querySelector('.pz-nombres');
      const elegir = k => {
        svg.querySelectorAll('path').forEach(p => p.classList.toggle('es', +p.dataset.g === k));
        caja.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.g === k));
        const n = pat.nombres[k], def = DEF_PIEZA.find(x => x[0].test(n) && !(x[3] && x[3].test(n)));
        info.innerHTML = `<p style="margin:8px 0 0"><b>${n}</b> · <span>${cuenta[k]} en cada trozo que se repite</span></p>` + (def ? `<p class="muted" style="margin:4px 0 0"><b>${def[1]}.</b> <span>${def[2]}</span></p>` : '');
      };
      svg.addEventListener('click', e => { const p = e.target.closest('path[data-g]'); if (p) elegir(+p.dataset.g); });
      caja.addEventListener('click', e => { const b = e.target.closest('button[data-g]'); if (b) elegir(+b.dataset.g); });
    }
    return { html, iniciar };
  }
  function teselar(pat) {
    const st = PP(pat.id), refl = !!pat.rep.copias, FAM = FAMILIAS.de(pat);
    // Si las filas van al tresbolillo (medio paso), se empieza con las filas que hacen el dibujo más o menos cuadrado
    const red = piezasMosaico(pat, 1, 1);
    let cols = st.tsC || (red.sy > red.sx * 1.3 ? Math.min(8, Math.round(3 * red.sy / red.sx)) : 3) /* 3.17: piezas altas → más columnas, que el mosaico salga cuadrado y no una tira estrecha */, filas = st.tsF || Math.max(3, Math.min(10, Math.round(3 * red.sx / red.sy))), marcar = st.tsM !== false, simet = !!st.tsSim;
    const c0 = corte(pat) || { forma: 'piezas', a: 2, b: 2, vuelta: false };
    const CO = planObra(pat) ? corteObra(pat) : cortePapel(pat);
    // 6.6 · Con una pieza, el mosaico es el de tu papel de «Empezar» (las columnas, las filas y el giro se deciden allí)
    let forma = CO && (st.tsObra !== false || (CO.pieza && c0.forma === 'piezas')) ? 'obra' : c0.forma, ra = c0.a, rb = c0.b, vuelta = c0.vuelta;
    const guardarCorte = () => { if (CO) st.tsObra = forma === 'obra'; if (forma !== 'obra') st.corte = { forma, a: ra, b: rb, vuelta }; guardar(); };
    // Módulo (1.11): la pieza del pack, el bloque (se repite sin girar ni reflejar) o el módulo mínimo
    const MD = MODULOS.de(pat), DB = MD.bloque ? null : formaDoble(pat), opciones = ['pieza', ...(MD.bloque ? ['bloque'] : []), ...(DB ? ['doble'] : []), ...(MD.minimo ? ['minimo'] : [])];
    let modulo = opciones.includes(st.modulo) ? st.modulo : 'pieza';
    const NOMBRE_MOD = { pieza: 'La pieza ' + COL.dePieza, bloque: MD.bloque && !refl ? 'El cuadrado en punta (bloque)' : 'La pieza y su reflejo (bloque)', doble: DB ? DB.nombre : '', minimo: MD.minimo ? `El módulo mínimo (${MD.minimo.frac === 2 ? 'media pieza' : '1/' + MD.minimo.frac + ' de la pieza'})` : '' };
    const notaMod = !MD.minimo ? 'Esta pieza no tiene simetrías por dentro (ni espejos ni giros): ella misma es el módulo mínimo.' : !MD.bloque ? 'Aquí la pieza ya se repite sin girarla ni darle la vuelta: es también el bloque.' : '';
    // «Cómo se forma» (1.15): el módulo y sus copias, una a una, hasta llenar la pieza (o la pieza y su reflejo, en Samarcanda)
    const FM = MODULOS.formacion(pat), NF = FM.ops.length;
    const PZ = piezasNombres(pat);
    let ver = st.tsVer === 'formar' ? 'formar' : 'mosaico', nf = Math.max(1, Math.min(NF, st.tsN || 1)), reloj = null;
    $('etapa').innerHTML = `
      <div class="cz">
        <div class="lienzo fijo" id="lz"><svg class="dib" id="dib" role="img"></svg></div>
        <div class="panel">
          <section class="tarj"><h2 style="margin-top:0">Repetir la pieza</h2>
            <p>${refl ? `Esta pieza se repite <b>reflejada</b>: la de al lado es su imagen en un espejo (das la vuelta al papel vegetal). La pieza y su reflejo, juntas, se repiten desplazándolas, sin girarlas.` : `La pieza se repite <b>desplazándola</b>, sin girarla ni darle la vuelta (por traslación).`} Así cubre la pared sin dejar huecos: eso es teselar. Las líneas pasan de una pieza a la siguiente.</p>
            <fieldset class="ts-forma"><legend>Ver</legend>
              <label class="fila"><input type="radio" name="ts-ver" value="mosaico"> El mosaico</label>
              <label class="fila"><input type="radio" name="ts-ver" value="formar"> Cómo se forma ${FM.que} con ${FM.unidad}</label>
            </fieldset>
            <div id="ts-form">
              <p class="muted" style="margin:0 0 8px">${MD.minimo ? `El módulo es ${MD.minimo.frac === 2 ? 'media pieza' : `1/${MD.minimo.frac} de la pieza`}. Cálcalo en papel vegetal y, copia a copia, gíralo o dale la vuelta alrededor del centro de la pieza (la cruz) hasta llenarla. En «Calcar» tienes su plantilla.` : `Esta pieza no tiene simetrías por dentro: ella misma es el módulo mínimo. Junto a su reflejo forma el bloque, que se repite desplazándolo.`}</p>
              <div class="ex-rep"><div><span id="ts-nl">Copias</span><div class="paso"><button data-nf="-1" aria-label="Una copia menos">−</button><output id="ts-n" aria-labelledby="ts-nl" aria-live="polite"></output><button data-nf="1" aria-label="Una copia más">+</button></div></div></div>
              <div class="ops mt"><button id="ts-play">▶ Ver todas, una a una</button><button id="ts-otra">Empezar de nuevo</button></div>
              <p id="ts-paso" aria-live="polite" style="margin:8px 0 0"></p>
            </div>
            <div id="ts-mos">
              <fieldset class="ts-forma"${pat.sinRombo ? ' hidden' : ''}><legend>Forma del mosaico</legend>
                ${CO ? `<label class="fila"><input type="radio" name="ts-forma" value="obra"> ${CO.pieza ? tx(`Tu papel de «Empezar» (${CO.nombre})`, `Your paper from «Start» (${CO.nombre.replace(',', '.')})`) : `Con la forma de tu obra (${CO.nombre})`}</label>` : ''}
                ${CO ? '' : '<label class="fila"><input type="radio" name="ts-forma" value="piezas"> Piezas en filas y columnas</label>'}
                ${pat.sinRombo ? '' : `<label class="fila"><input type="radio" name="ts-forma" value="rombo"> Rosetas en rombo (recortado por las figuras)</label>
                <label class="fila"><input type="radio" name="ts-forma" value="cenefa"> Cenefa: una fila de rosetas, para un borde</label>
                <label class="fila"><input type="radio" name="ts-forma" value="medallon"> Medallón: un círculo de rosetas</label>
                ${RECORTE.hexagonal(pat) ? '<label class="fila"><input type="radio" name="ts-forma" value="hexagono"> Hexágono de rosetas</label>' : ''}`}
              </fieldset>
              <p class="muted" id="ts-obra-txt" style="margin:0 0 8px" hidden>${CO && CO.pieza ? tx(`Es el mismo mosaico de tu papel de «Empezar», con su tamaño de pieza y su giro${CO.contorno === false ? '' : ': las piezas que corta el margen se ven claritas por fuera'}. ${pat.sinRombo ? '' : 'Si eliges una forma de rosetas, Pintar y la imagen salen también así (la plantilla de Calcar sigue siendo tu papel). '}`, `It is the same mosaic as your paper from «Start», with its tile size and rotation${CO.contorno === false ? '' : ': the tiles cut by the margin show faintly outside'}. ${pat.sinRombo ? '' : 'If you choose a rosette shape, Paint and the image show it that way too (the Trace template is still your paper). '}`) : 'Así queda el mosaico en tu obra, con su forma y su tamaño de «Empezar»: las piezas que corta el borde se ven claritas por fuera. El giro no cuenta aquí, como en la obra. '}<a href="#e/${pat.id}/proyecto">${tx('Cambiarlo en «Empezar»', 'Change it in «Start»')}</a></p>
              <div id="ts-piezas">
                <div class="ex-rep">
                  <div><span id="ts-cl">Columnas</span><div class="paso"><button data-ts="c" data-d="-1" aria-label="Una columna menos">−</button><output id="ts-c" aria-labelledby="ts-cl" aria-live="polite"></output><button data-ts="c" data-d="1" aria-label="Una columna más">+</button></div></div>
                  <div><span id="ts-rl">Filas</span><div class="paso"><button data-ts="r" data-d="-1" aria-label="Una fila menos">−</button><output id="ts-r" aria-labelledby="ts-rl" aria-live="polite"></output><button data-ts="r" data-d="1" aria-label="Una fila más">+</button></div></div>
                </div>
                <p style="margin:8px 0 4px" id="ts-rap-l">Rápido</p>
                <div class="ops" role="group" aria-labelledby="ts-rap-l" id="ts-rap">${RAPIDO.map(n => `<button data-n="${n}" aria-label="${n} × ${n}: ${n} ${n === 1 ? 'columna' : 'columnas'} y ${filasRap(pat, n)} ${filasRap(pat, n) === 1 ? 'fila' : 'filas'}">${n} × ${n}</button>`).join('')}</div>
                ${filasRap(pat, 2) !== 2 ? `<p class="muted" style="margin:4px 0 0">Aquí las filas van al tresbolillo (cada una avanza media pieza): «2 × 2» pone 2 columnas y ${filasRap(pat, 2)} filas, para que salga tan alto como ancho.</p>` : ''}
              </div>
              <div id="ts-rombo">
                <p class="muted" style="margin:0 0 8px">Como en los cuadros: se eligen rosetas (en rombo, en fila, en círculo o en hexágono) y se dibujan solo las figuras que las rodean. El borde va por las líneas del dibujo. Colorear y la imagen salen también así.</p>
                <div class="ex-rep">
                  <div><span id="ts-al">Rosetas a la izquierda</span><div class="paso"><button data-rb="a" data-d="-1" aria-label="Una roseta menos a la izquierda">−</button><output id="ts-a" aria-labelledby="ts-al" aria-live="polite"></output><button data-rb="a" data-d="1" aria-label="Una roseta más a la izquierda">+</button></div></div>
                  <div id="ts-bdiv"><span id="ts-bl">Rosetas a la derecha</span><div class="paso"><button data-rb="b" data-d="-1" aria-label="Una roseta menos a la derecha">−</button><output id="ts-b" aria-labelledby="ts-bl" aria-live="polite"></output><button data-rb="b" data-d="1" aria-label="Una roseta más a la derecha">+</button></div></div>
                </div>
                <label class="fila mt"><input type="checkbox" id="ts-vuelta"> Una vuelta más de figuras alrededor</label>
              </div>
              <fieldset class="ts-forma mt" id="ts-mod"><legend>Módulo</legend>
                ${opciones.map(o => `<label class="fila"><input type="radio" name="ts-mod" value="${o}"> ${NOMBRE_MOD[o]}</label>`).join('')}
              </fieldset>
              <p class="muted" id="ts-mod-txt" style="margin:0 0 8px"></p>
              <label class="fila"><input type="checkbox" id="ts-marcar"> Marcar las piezas</label>
              <label class="fila"><input type="checkbox" id="ts-sim"> Ver las simetrías (espejos y centros de giro)</label>
              <label class="fila"><input type="checkbox" id="ts-red"> Ver la red (${FAM.red}): ${FAM.rayas}</label>
              <ul class="ts-ley" id="ts-ley"></ul>
              <p class="muted" id="ts-sim-txt" style="margin:8px 0 0" hidden></p>
              <div class="ops mt"><button id="ts-juego" aria-pressed="false">🎯 Juego: encuentra los espejos y los giros</button></div>
              <div id="ts-juego-p" hidden><p style="margin:8px 0 4px">Toca el dibujo donde creas que hay un <b>espejo</b> (una línea que lo parte en dos mitades iguales) o un <b>centro de giro</b> (un punto alrededor del que puedes girarlo y queda igual).</p>
                <p class="muted" id="ts-juego-msg" role="status" aria-live="polite" style="margin:0"></p>
                <div class="ops mt"><button id="ts-juego-ver">Ver lo que me falta</button><button id="ts-juego-otra">Empezar otra vez</button></div></div>
            </div>
            <p class="muted" id="ts-cuenta" aria-live="polite" style="margin:8px 0 0"></p>
            <div class="ops mt"><button id="ts-ant">‹ Trazar</button><button class="prim" id="ts-sig">Siguiente: calcar ›</button></div>
          </section>
          <section class="tarj" id="tarj-porque"><h2 style="margin-top:0">¿Por qué así? · ${FAM.titulo}</h2>
            <p class="muted" style="margin-top:0">${FAM.red.charAt(0).toUpperCase() + FAM.red.slice(1)}</p>
            <p style="margin-bottom:0">${FAM.porque}</p>
          </section>
          ${PZ.html}
          <section class="tarj" id="tarj-cebolla"><h2 style="margin-top:0">Repetir con papel vegetal</h2>
            <p style="margin-top:0">En el papel se tesela calcando: no hace falta trazar cada pieza con el compás.</p>
            <ol class="consejos-l">
              <li>Traza una pieza en papel normal y repásala con rotulador fino.</li>
              <li>Pon encima el papel vegetal, sujétalo con cinta y calca la pieza con sus marcas: una cruz en cada esquina y otra en el centro.</li>
              <li>Para la pieza de al lado, mueve el papel vegetal hasta que tu pieza quede debajo de ese sitio, con las cruces de las esquinas sobre las ya calcadas, y calca otra vez.${refl ? ' Aquí la de al lado va reflejada: calca una vez la pieza y su reflejo, y repite ese par.' : ''}</li>
              <li>Empieza por la pieza del centro y ve hacia fuera: así el error no se acumula en un lado.</li>
              ${MD.minimo ? '<li>Con el módulo es igual, pero girando el papel vegetal alrededor de la cruz del centro (sujeto con un alfiler) o dándole la vuelta, como en «Cómo se forma».</li>' : ''}
            </ol>
            <p class="muted" style="margin-bottom:0">${SENC ? tx('Las plantillas del módulo y del mosaico, con las marcas para calcar, están en «Pasar al papel», en «Más» › «Plantilla».', 'The templates of the module and the mosaic, with the tracing marks, are in «Move to paper», in «More» › «Template».') : 'Las plantillas del módulo y del mosaico, con las marcas para calcar, están en «Calcar».'}</p>
          </section>
        </div>
      </div>`;
    const dib = $('dib'); fijar($('lz')); DIBUJO.zoomable($('lz')); PZ.iniciar();
    const defsRayado = s => '<defs><pattern id="ts-rayado" patternUnits="userSpaceOnUse" width="' + f(s / 14) + '" height="' + f(s / 14) + '" patternTransform="rotate(45)"><rect width="' + f(s / 28) + '" height="' + f(s / 14) + '" fill="var(--d-marca)" fill-opacity=".22"/></pattern></defs>';
    const ponerVB = (pts, g) => { const [x0, x1, y0, y1] = cajaPts(pts.map(q => girar(q, g))), m = 0.08 * Math.max(x1 - x0, y1 - y0); dib.setAttribute('viewBox', `${f(x0 - m)} ${f(-y1 - m)} ${f(x1 - x0 + 2 * m)} ${f(y1 - y0 + 2 * m)}`); };
    // Las marcas de pieza, bloque o módulo de una lista de piezas {d, k, x, y}
    function marcas(lista, sinCaja) {
      const B = CARAS.bordes(pat), M = CARAS.copias(pat);
      const cenB0 = GEO.P(B[0].v.reduce((a, q) => a + q.x, 0) / B[0].v.length, B[0].v.reduce((a, q) => a + q.y, 0) / B[0].v.length);
      const cajaL = sinCaja ? null : cajaPts(lista.flatMap(t => B[t.k].v.map(q => GEO.add(q, t.d))));
      let bordes = '', finas = '', nU = 0, nR = 0;
      // 3.27: la pieza resaltada es la del centro del mosaico (se empieza por ella al trazar y al calcar), no la de la esquina
      const cenL = lista.length ? GEO.P(lista.reduce((a, u) => a + u.d.x, 0) / lista.length, lista.reduce((a, u) => a + u.d.y, 0) / lista.length) : GEO.P(0, 0);
      const central = lista.filter(u => u.k === 0).reduce((m, u) => !m || GEO.dist(u.d, cenL) < GEO.dist(m.d, cenL) - 1e-9 ? u : m, null);
      const en0 = t => t === central, hay0 = d => lista.some(u => u.k === 0 && GEO.dist(u.d, d) < 1e-6);
      lista.forEach(t => {
        const bv = B[t.k].v.map(q => GEO.add(q, t.d));
        if (modulo === 'pieza') {
          const espejo = refl && t.k === 1 && Math.abs(t.y) < 1e-6 && t.x > 0 && t.x < 1.01 * Math.min(...lista.filter(u => u.x > 1e-6 && Math.abs(u.y) < 1e-6).map(u => u.x));
          bordes += el(GEO.poli(bv, true), en0(t) ? 'ts-pieza' : espejo ? 'ts-espejo' : 'borde');
          return;
        }
        // Con bloque o módulo, la pieza del pack queda con línea fina
        finas += el(GEO.poli(bv, true), 'ts-fina');
        if (modulo === 'doble') {
          // Rectángulo o cuadrado en punta de dos piezas: uno sí y otro no, centrado en la pieza; solo los que caben enteros
          if (!DB.en(t.d)) return;
          const w = DB.celda(GEO.add(cenB0, t.d));
          if (cajaL && w.some(q => q.x < cajaL[0] - 1e-6 || q.x > cajaL[1] + 1e-6 || q.y < cajaL[2] - 1e-6 || q.y > cajaL[3] + 1e-6)) return;
          nU++; bordes += el(GEO.poli(w, true), nU === 1 ? 'ts-pieza' : 'borde');   // resaltado, el primero que cabe entero
          return;
        }
        if (modulo === 'minimo') MD.minimo.ops.forEach((op, j) => {
          const m = MODULOS.comp(M[t.k], op), w = MD.minimo.v.map(q => GEO.add(CARAS.aplica(m, q), t.d)), r = MODULOS.det(m) < 0;
          nU++; if (r) nR++;
          bordes += el(GEO.poli(w, true), en0(t) && j === 0 ? 'ts-pieza' : r ? 'ts-espejo' : 'borde');
        });
        else if (refl) {
          // La pieza y su reflejo forman un bloque; un reflejo sin su pieza (en el borde del mosaico) va solo
          if (t.k === 0) { nU++; bordes += el(GEO.poli(MD.bloque.v.map(q => GEO.add(q, t.d)), true), en0(t) ? 'ts-pieza' : 'borde'); }
          else if (!hay0(t.d)) bordes += el(GEO.poli(bv, true), 'borde');
        } else { nU++; bordes += el(GEO.poli(MD.bloque.v.map(q => GEO.add(q, t.d)), true), en0(t) ? 'ts-pieza' : 'borde'); }
      });
      // 3.16: bajo cada borde, una banda clara: la red se distingue de las líneas negras por la claridad, no solo por el rojo
      const halo = bordes.replace(/class="(?:borde|ts-pieza|ts-espejo)"/g, 'class="ts-halo"');
      return { svg: finas + halo + bordes, nU, nR };
    }
    // Simetrías (1.15): espejos (raya y punto) y centros de giro (óvalo, triángulo, cuadrado o hexágono según el giro)
    const FORMA_C = { 2: 'óvalo: media vuelta', 3: 'triángulo: un tercio de vuelta', 4: 'cuadrado: un cuarto de vuelta', 6: 'hexágono: un sexto de vuelta' };
    function simetrias(caja, s) {
      const S = MODULOS.simetrias(pat, caja);
      const marca = c => c.n === 2 ? `<ellipse class="ts-cgiro" cx="${f(c.p.x)}" cy="${f(-c.p.y)}" rx="${f(s)}" ry="${f(s * 0.55)}"/>` : `<polygon class="ts-cgiro" points="${[...Array(c.n)].map((_, k) => { const a = 2 * Math.PI * k / c.n + Math.PI / 2; return f(c.p.x + s * Math.cos(a)) + ',' + f(-(c.p.y + s * Math.sin(a))); }).join(' ')}"/>`;
      return { svg: S.espejos.map(e => el(GEO.seg(e.a, e.b), 'ts-sim')).join('') + S.centros.map(marca).join(''), S };
    }
    function textoSim(S) {
      const dirs = new Set(S.espejos.map(e => Math.round(e.ang) % 180)).size, ords = [...new Set(S.centros.map(c => c.n))].sort();
      return `${dirs ? `Espejos en ${dirs === 1 ? 'una dirección' : dirs + ' direcciones'}` : 'Sin espejos'}${ords.length ? `; centros de giro de ${ords.map(n => ({ 2: 'media vuelta', 3: 'un tercio', 4: 'un cuarto', 6: 'un sexto' })[n] || '1/' + n).join(', ')}` : '; sin centros de giro'}. Al doblar el papel por un espejo, las dos mitades casan; al girar el papel alrededor de un centro, el dibujo queda igual.`;
    }
    function leyenda(S) {
      const sv = (r, extra) => `<svg viewBox="0 0 34 16" aria-hidden="true">${extra || ''}${r}</svg>`;
      const lleno = '<rect x="3" y="2" width="28" height="12" fill="var(--d-marca)" fill-opacity=".15" stroke="var(--d-marca)" stroke-width="2.5"/>';
      const rayado = '<rect x="3" y="2" width="28" height="12" fill="url(#ts-ley-r)" stroke="var(--d-marca)" stroke-width="2.5" stroke-dasharray="2 3"/>', defR = '<defs><pattern id="ts-ley-r" patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(45)"><rect width="2.5" height="5" fill="var(--d-marca)" fill-opacity=".45"/></pattern></defs>';
      const rayas = '<rect x="3" y="2" width="28" height="12" fill="none" stroke="var(--d-marca)" stroke-width="1.5" stroke-dasharray="5 4"/>', fina = '<rect x="3" y="2" width="28" height="12" fill="none" stroke="var(--d-marca)" stroke-width="1" stroke-opacity=".55"/>';
      const ley = !marcar ? [] : modulo === 'pieza' ? [[lleno, 'La pieza que has dibujado'], ...(refl ? [[rayado, 'Su reflejo (rayado y a puntos)', defR]] : []), [rayas, 'Las demás piezas (a rayas)']]
        : modulo === 'minimo' ? [[lleno, 'El módulo'], [rayado, 'Sus copias reflejadas (rayado y a puntos)', defR], [rayas, 'Las demás copias (a rayas)'], [fina, 'Borde de la pieza ' + COL.dePieza + ' (línea fina)']]
        : modulo === 'doble' ? [[lleno, DB.uno], [rayas, 'Los demás (a rayas)'], [fina, 'Borde de la pieza ' + COL.dePieza + ' (línea fina)']]
        : [[lleno, 'Un bloque'], [rayas, 'Los demás bloques (a rayas)'], [fina, 'Borde de la pieza ' + COL.dePieza + ' (línea fina)']];
      if (S) {
        if (S.espejos.length) ley.push(['<line x1="1" y1="8" x2="33" y2="8" stroke="var(--ink)" stroke-width="2.5" stroke-dasharray="7 3 2 3"/>', 'Espejo (raya y punto)']);
        [...new Set(S.centros.map(c => c.n))].sort().forEach(n => ley.push([n === 2 ? '<ellipse cx="17" cy="8" rx="7" ry="4" fill="var(--d-marca)" stroke="var(--card)" stroke-width="1.5"/>' : `<polygon points="${[...Array(n)].map((_, k) => { const a = 2 * Math.PI * k / n - Math.PI / 2; return (17 + 7 * Math.cos(a)).toFixed(1) + ',' + (8 + 7 * Math.sin(a)).toFixed(1); }).join(' ')}" fill="var(--d-marca)" stroke="var(--card)" stroke-width="1.5"/>`, 'Centro de giro, ' + (FORMA_C[n] || n)]));
      }
      $('ts-ley').innerHTML = ley.map(([r, t, d]) => `<li>${sv(r, d)}${t}</li>`).join('');
      $('ts-ley').hidden = !ley.length;
      $('ts-sim-txt').hidden = !S; if (S) $('ts-sim-txt').textContent = textoSim(S);
    }
    function pintarRombo() {
      const R = recorteDe(pat, { forma, a: ra, b: rb, vuelta }), g = giroDe(pat), k = R.caja;
      // Rótulos de los botones según la forma
      const unaFila = forma === 'cenefa', vueltas = forma === 'medallon' || forma === 'hexagono';
      $('ts-bdiv').hidden = unaFila || vueltas;
      $('ts-al').textContent = unaFila ? 'Rosetas en la fila' : vueltas ? 'Vueltas de rosetas' : 'Rosetas a la izquierda';
      $('ts-rombo').querySelector('[data-rb="a"][data-d="-1"]').setAttribute('aria-label', unaFila ? 'Una roseta menos en la fila' : vueltas ? 'Una vuelta menos' : 'Una roseta menos a la izquierda');
      $('ts-rombo').querySelector('[data-rb="a"][data-d="1"]').setAttribute('aria-label', unaFila ? 'Una roseta más en la fila' : vueltas ? 'Una vuelta más' : 'Una roseta más a la izquierda');
      dib.setAttribute('viewBox', vbCaja(g ? cajaPts(R.lista.flatMap(t => t.v.map(q => girar(q, g)))) : k));
      // Las piezas que tocan el rombo, para marcarlas recortadas por sus figuras (1.15)
      const B = CARAS.bordes(pat), C = CARAS.copias(pat), Rr = Math.hypot(Math.max(Math.abs(k[0]), Math.abs(k[1])), Math.max(Math.abs(k[2]), Math.abs(k[3]))) + 2 * Math.max(GEO.len(pat.rep.v1), GEO.len(pat.rep.v2));
      const cen = b => GEO.P(b.v.reduce((s, p) => s + p.x, 0) / b.v.length, b.v.reduce((s, p) => s + p.y, 0) / b.v.length), q0 = cen(B[0]), lista = [];
      for (const d of CARAS.desplazamientos(pat, Rr)) C.forEach((m, kk) => {
        const v = B[kk].v.map(q => GEO.add(q, d)), [x0, x1, y0, y1] = cajaPts(v);
        if (x1 < k[0] || x0 > k[1] || y1 < k[2] || y0 > k[3]) return;
        const c = GEO.add(cen(B[kk]), d); lista.push({ d, k: kk, x: c.x - q0.x, y: c.y - q0.y });
      });
      const mk = marcar ? marcas(lista, true) : { svg: '', nU: 0, nR: 0 }, s = 0.025 * Math.max(k[1] - k[0], k[3] - k[2]), sim = simet ? simetrias(k, s) : null;
      const clip = `<clipPath id="ts-clip">${R.lista.map(t => `<path d="M${t.v.map(p => f(p.x) + ' ' + f(-p.y)).join('L')}Z"/>`).join('')}</clipPath>`;
      cajaV = k; dib.innerHTML = defsRayado(red.sx).replace('</defs>', clip + '</defs>') + gGiro(g, R.lista.map(t => el(GEO.poli(t.v, true), 't0')).join('') + `<g clip-path="url(#ts-clip)">${mk.svg}${sim ? sim.svg : ''}${redSvg(k)}${juegoSvg(k)}</g>`);
      const n = R.centros.length, modTxt = !marcar || modulo === 'pieza' ? '' : modulo === 'minimo' ? `${mk.nU} módulos (${mk.nR} reflejados)` : modulo === 'doble' ? `${mk.nU} ${DB.plural} enteros` : `${mk.nU} bloques`;
      dib.setAttribute('aria-label', `${pat.nombre}: ${n === 1 ? 'una roseta' : (forma === 'rombo' ? `${n} rosetas en rombo, ${ra} por ${rb}` : `${n} rosetas en ${FORMAS_R[forma].split(':')[0].toLowerCase()}`)}, recortadas por el contorno de sus figuras${vuelta ? ', con una vuelta más alrededor' : ''}${marcar ? `; marcadas ${modulo === 'pieza' ? 'las piezas' : modulo === 'minimo' ? 'los módulos' : modulo === 'doble' ? 'los ' + DB.plural : 'los bloques'}, recortadas` : ''}${sim ? '; con las simetrías: ' + textoSim(sim.S) : ''}${g ? `; girado ${textoGiro(g)}` : ''}.`);
      $('ts-a').textContent = ra; $('ts-b').textContent = rb;
      $('ts-cuenta').textContent = `${n === 1 ? '1 roseta' : n + ' rosetas'} y ${R.lista.length} figuras.${modTxt ? ` Se ven trozos de ${modTxt.replace(/^\d+ /, '')}.` : ''}`;
      leyenda(sim && sim.S);
    }
    // 3.29 · El mosaico con la forma de la obra: las piezas que toca el corte, enteras y claritas, y por dentro del corte con su tinta y sus marcas
    function pintarObra() {
      const k = CO.caja, g = CO.g || 0, B = CARAS.bordes(pat), C = CARAS.copias(pat), base = CARAS.tintaDe(pat), Rr = CO.h + 2 * Math.max(GEO.len(pat.rep.v1), GEO.len(pat.rep.v2));
      const cen = b => GEO.P(b.v.reduce((s, p) => s + p.x, 0) / b.v.length, b.v.reduce((s, p) => s + p.y, 0) / b.v.length), q0 = cen(B[0]), lista = [];
      let o = '', enteras = 0, cortadas = 0; const rr = [], dentroG = q => CO.polys.some(P => dentroPoli(q, P));
      for (const d of CARAS.desplazamientos(pat, Rr)) C.forEach((m, kk) => {
        const v = B[kk].v.map(q => girar(GEO.add(q, d), g)), [x0, x1, y0, y1] = cajaPts(v);
        if (x1 < k[0] || x0 > k[1] || y1 < k[2] || y0 > k[3]) return;
        // 6.6 · Con tu papel: cuántas piezas quedan enteras y cuántas corta el margen
        let ve = true;   // con tu papel, solo se marcan (y se cuentan) las piezas que se ven
        if (CO.pieza) { const cv = cen({ v }), enC = v.map(q => dentroG(GEO.P(q.x + (cv.x - q.x) * 1e-4, q.y + (cv.y - q.y) * 1e-4))); if (enC.every(Boolean)) enteras++; else if (enC.some(Boolean) || dentroG(cv)) cortadas++; else ve = false; }
        const c = GEO.add(cen(B[kk]), d); if (ve) lista.push({ d, k: kk, x: c.x - q0.x, y: c.y - q0.y });
        const mueve = q => GEO.add(CARAS.aplica(m, q), d); for (const [a, b] of base) segR(rr, mueve(a), mueve(b));
      });
      o += pathR(rr, 't0');
      const kU = g ? cajaPts(CO.polys.flat().map(q => girar(q, -g))) : k;   // la caja en el patrón sin girar (simetrías, red y juego)
      const mk = marcar ? marcas(lista, true) : { svg: '', nU: 0, nR: 0 }, s = 0.025 * Math.max(k[1] - k[0], k[3] - k[2]), sim = simet ? simetrias(kU, s) : null;
      const kk = [k[0] - 0.4 * red.sx, k[1] + 0.4 * red.sx, k[2] - 0.4 * red.sy, k[3] + 0.4 * red.sy];
      dib.setAttribute('viewBox', vbCaja(kk, 0));
      cajaV = kU; dib.innerHTML = defsRayado(red.sx) + `<g opacity=".2" aria-hidden="true">${gGiro(g, o)}</g>` + clipObra(CO, gGiro(g, o + mk.svg + (sim ? sim.svg : '') + redSvg(kU) + juegoSvg(kU)));
      if (CO.pieza) {
        const tx2 = tx(`${enteras === 1 ? '1 pieza entera' : enteras + ' piezas enteras'}${cortadas ? ` y ${cortadas === 1 ? '1 cortada' : cortadas + ' cortadas'} por el margen` : ''}`, `${enteras === 1 ? '1 whole tile' : enteras + ' whole tiles'}${cortadas ? ` and ${cortadas === 1 ? '1 cut' : cortadas + ' cut'} by the margin` : ''}`);
        dib.setAttribute('aria-label', tx(`${pat.nombre}: el mosaico de tu papel de «Empezar» (${CO.nombre}), con ${tx2}${g ? `; girado ${textoGiro(g)}` : ''}.`, `${pat.nombre}: the mosaic of your paper from «Start», with ${tx2}${g ? `; rotated ${Math.abs(g)}°` : ''}.`) + (sim ? ' ' + textoSim(sim.S) : ''));
        const modP = !marcar || modulo === 'pieza' ? '' : modulo === 'minimo' ? `${mk.nU} módulos (${mk.nR} reflejados)` : modulo === 'doble' ? `${mk.nU} ${DB.plural} enteros` : `${mk.nU} bloques`;
        $('ts-cuenta').textContent = modP ? tx(`${modP} en ${lista.length} piezas (tu papel lleva ${tx2}).`, `${modP} in ${lista.length} tiles (your paper has ${tx2}).`) : tx(`Tu papel lleva ${tx2}.`, `Your paper has ${tx2}.`);
        leyenda(sim && sim.S); return;
      }
      const N = obraPiezas(pat, CO.G), modTxt = !marcar || modulo === 'pieza' ? '' : modulo === 'minimo' ? `${mk.nU} módulos (${mk.nR} reflejados)` : modulo === 'doble' ? `${mk.nU} ${DB.plural} enteros` : `${mk.nU} bloques`;
      dib.setAttribute('aria-label', `${pat.nombre}: el mosaico con la forma de tu obra (${CO.nombre}). Tu obra lleva ${piezasTxt(N)}.${sim ? ' ' + textoSim(sim.S) : ''}`);
      $('ts-cuenta').textContent = `Tu obra lleva ${piezasTxt(N)}.${modTxt ? ` Se ven trozos de ${modTxt.replace(/^\d+ /, '')}.` : ''}`;
      leyenda(sim && sim.S);
    }
    function pintarFormar() {
      const g = giroDe(pat), dets = FM.ops.map(o => MODULOS.det(o) < 0);
      let o = el(GEO.poli(FM.marco, true), 'ts-fina'), t = '', b = '';
      for (let j = 0; j < nf; j++) {
        const m = FM.ops[j], w = FM.v.map(q => CARAS.aplica(m, q)), act = j === nf - 1;
        t += FM.tinta.map(([a, c]) => el(GEO.seg(CARAS.aplica(m, a), CARAS.aplica(m, c)), act ? 't1' : 't0')).join('');
        b += el(GEO.poli(w, true), act ? 'ts-pieza' : dets[j] ? 'ts-espejo' : 'borde');
        if (act && dets[j]) b += `<path d="M${w.map(p => f(p.x) + ' ' + f(-p.y)).join('L')}Z" fill="url(#ts-rayado)" stroke="none"/>`;
      }
      // El centro de la pieza, alrededor del que se gira (una cruz)
      const s = 0.06 * Math.max(...FM.marco.map(p => Math.hypot(p.x, p.y)));
      const cruz = `<path class="ts-centro" d="M${f(-s)} 0H${f(s)}M0 ${f(-s)}V${f(s)}"/>`;
      ponerVB(FM.marco, g);
      dib.innerHTML = defsRayado(red.sx) + gGiro(g, o + b + t + cruz);
      $('ts-n').textContent = `${nf} de ${NF}`;
      const desc = MODULOS.describe(FM.ops[nf - 1]), nr = dets.slice(0, nf).filter(Boolean).length;
      $('ts-paso').textContent = nf === 1 ? `${FM.unidad.charAt(0).toUpperCase() + FM.unidad.slice(1)}, como está (relleno y con borde grueso).` : `Copia ${nf}: ${desc}.${nf === NF ? ` Ya está: con ${NF} copias (${nr} dadas la vuelta) se forma ${FM.que}.` : ''}`;
      $('ts-cuenta').textContent = `${nf} de ${NF} copias de ${FM.unidad}${nr ? `, ${nr} reflejadas (rayadas)` : ''}.`;
      dib.setAttribute('aria-label', `${pat.nombre}: cómo se forma ${FM.que}. ${$('ts-paso').textContent}${g ? ` Girado ${textoGiro(g)}.` : ''}`);
      $('ts-play').textContent = reloj ? '⏸ Parar' : '▶ Ver todas, una a una';
      $('ts-form').querySelector('[data-nf="-1"]').disabled = nf <= 1; $('ts-form').querySelector('[data-nf="1"]').disabled = nf >= NF;
    }
    function pintar() {
      $('ts-form').hidden = ver !== 'formar'; $('ts-mos').hidden = ver === 'formar';
      if (ver === 'formar') return pintarFormar();
      $('ts-piezas').hidden = forma !== 'piezas'; $('ts-rombo').hidden = forma === 'piezas' || forma === 'obra'; $('ts-obra-txt').hidden = forma !== 'obra';
      $('ts-mod-txt').textContent = modulo === 'pieza' ? notaMod : modulo === 'doble' ? DB.texto : MD[modulo].texto;
      if (forma === 'obra') return pintarObra();
      if (forma !== 'piezas') return pintarRombo();
      const { lista } = piezasMosaico(pat, cols, filas), B = CARAS.bordes(pat), M = CARAS.copias(pat), base = CARAS.tintaDe(pat);
      let o = '', pts = []; const rr = [];
      lista.forEach(t => {
        const mueve = q => GEO.add(CARAS.aplica(M[t.k], q), t.d);
        for (const [a, b] of base) segR(rr, mueve(a), mueve(b));
        pts.push(...B[t.k].v.map(q => GEO.add(q, t.d)));
      });
      o += pathR(rr, 't0');
      const mk = marcar ? marcas(lista) : { svg: '', nU: 0, nR: 0 }, caja = cajaPts(pts), sim = simet ? simetrias(caja, red.sx / 22) : null;
      const gi = giroDe(pat); ponerVB(pts, gi);
      cajaV = caja; dib.innerHTML = defsRayado(red.sx) + gGiro(gi, o + mk.svg + (sim ? sim.svg : '') + redSvg(caja) + juegoSvg(caja));
      const piezasTxt = `${lista.length} piezas${refl ? ` (${lista.filter(t => t.k === 0).length} sin reflejar y ${lista.filter(t => t.k !== 0).length} reflejadas)` : ''}`;
      const modTxt = !marcar || modulo === 'pieza' ? '' : modulo === 'minimo' ? `${mk.nU} módulos (${mk.nR} reflejados)` : modulo === 'doble' ? `${mk.nU} ${DB.plural} enteros` : `${mk.nU} bloques`;
      dib.setAttribute('aria-label', `${pat.nombre}: ${lista.length} piezas repetidas, ${cols} columnas por ${filas} filas${refl ? ', alternando la pieza y su reflejo' : ''}${modTxt ? `; marcados ${modTxt}` : ''}${sim ? '; con las simetrías: ' + textoSim(sim.S) : ''}${gi ? `; girado ${textoGiro(gi)}` : ''}.`);
      $('ts-c').textContent = cols; $('ts-r').textContent = filas;
      $('ts-rap').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === cols && filas === filasRap(pat, cols)));
      $('ts-cuenta').textContent = modTxt ? `${modTxt} en ${piezasTxt}.` : `${piezasTxt}.`;
      leyenda(sim && sim.S);
    }
    // 3.14 · La red de rosetas (cuadrícula o triángulos), con rayas por los centros, y el juego de los espejos y los giros
    let verRed = !!st.tsRed, cajaV = null;
    const juego = { on: false, hall: new Set() };
    function redSvg(k) {
      if (!verRed) return '';
      const R = RECORTE.red(pat), hex = RECORTE.hexagonal(pat), m = R.min * 1.2, dentro = p => p.x >= k[0] - m && p.x <= k[1] + m && p.y >= k[2] - m && p.y <= k[3] + m;
      const n = Math.ceil(Math.hypot(k[1] - k[0], k[3] - k[2]) / R.min) + 2, cx = (k[0] + k[1]) / 2, cy = (k[2] + k[3]) / 2;
      // el nudo de la red más cercano al centro de lo que se ve
      let best = R.c0, bd = Infinity; for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const p = GEO.add(R.c0, GEO.add(GEO.mul(R.a, i), GEO.mul(R.b, j))), d = Math.hypot(p.x - cx, p.y - cy); if (d < bd) { bd = d; best = p; } }
      const dirs = hex ? [R.a, R.b, GEO.sub(R.b, R.a)] : [R.a, R.b]; let t = '', nudos = '';
      for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
        const p = GEO.add(best, GEO.add(GEO.mul(R.a, i), GEO.mul(R.b, j))); if (!dentro(p)) continue;
        nudos += `<circle class="ts-nudo" cx="${f(p.x)}" cy="${f(-p.y)}" r="${f(R.min * 0.07)}"/>`;
        for (const d of dirs) { const q = GEO.add(p, d); if (dentro(q)) t += `<line class="ts-redl" x1="${f(p.x)}" y1="${f(-p.y)}" x2="${f(q.x)}" y2="${f(-q.y)}"/>`; }
      }
      return `<g class="ts-red" aria-hidden="true">${t}${nudos}</g>`;
    }
    const juegoSim = k => MODULOS.simetrias(pat, k);
    const claveC = c => 'c' + c.p.x.toFixed(4) + ',' + c.p.y.toFixed(4), claveE = e => 'e' + e.a.x.toFixed(4) + ',' + e.a.y.toFixed(4) + ',' + e.b.x.toFixed(4) + ',' + e.b.y.toFixed(4);
    function juegoSvg(k) {
      if (!juego.on) return '';
      const S = juegoSim(k), s = 0.025 * Math.max(k[1] - k[0], k[3] - k[2]), todo = juego.ver;
      const marca = c => c.n === 2 ? `<ellipse class="ts-cgiro" cx="${f(c.p.x)}" cy="${f(-c.p.y)}" rx="${f(s)}" ry="${f(s * 0.55)}"/>` : `<polygon class="ts-cgiro" points="${[...Array(c.n)].map((_, q) => { const a = 2 * Math.PI * q / c.n + Math.PI / 2; return f(c.p.x + s * Math.cos(a)) + ',' + f(-(c.p.y + s * Math.sin(a))); }).join(' ')}"/>`;
      return `<g class="ts-juego">${S.espejos.filter(e => todo || juego.hall.has(claveE(e))).map(e => el(GEO.seg(e.a, e.b), juego.hall.has(claveE(e)) ? 'ts-sim' : 'ts-sim ts-falta')).join('')}${S.centros.filter(c => todo || juego.hall.has(claveC(c))).map(c => marca(c).replace('class="ts-cgiro"', `class="ts-cgiro${juego.hall.has(claveC(c)) ? '' : ' ts-falta'}"`)).join('')}</g>`;
    }
    function juegoCuenta() {
      const S = juegoSim(cajaV), nc = S.centros.filter(c => juego.hall.has(claveC(c))).length, ne = S.espejos.filter(e => juego.hall.has(claveE(e))).length;
      return `Llevas ${nc} de ${S.centros.length} centros de giro y ${ne} de ${S.espejos.length} espejos de lo que se ve.`;
    }
    function juegoToque(ev) {
      if (!juego.on || !cajaV) return;
      const gEl = dib.querySelector(':scope > g[transform^="rotate"]') || dib, M = gEl.getScreenCTM(); if (!M) return;
      const pt = dib.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; const r = pt.matrixTransform(M.inverse()), q = GEO.P(r.x, -r.y);
      const S = juegoSim(cajaV), tol = 0.035 * Math.max(cajaV[1] - cajaV[0], cajaV[3] - cajaV[2]);
      const c = S.centros.map(c => [c, GEO.dist(c.p, q)]).sort((a, b) => a[1] - b[1])[0];
      const dSeg = e => { const d = GEO.sub(e.b, e.a), L = GEO.len(d), t = Math.max(0, Math.min(1, GEO.dot(GEO.sub(q, e.a), d) / (L * L))); return GEO.dist(q, GEO.add(e.a, GEO.mul(d, t))); };
      const e = S.espejos.map(e => [e, dSeg(e)]).sort((a, b) => a[1] - b[1])[0];
      let msg;
      if (c && c[1] < tol && (!e || c[1] <= e[1] + tol * 0.3)) { const k = claveC(c[0]), ya = juego.hall.has(k); juego.hall.add(k); msg = (ya ? 'Ese ya lo tenías: ' : '¡Sí! ') + `centro de giro de ${FAMILIAS.FRAC[c[0].n] || '1/' + c[0].n + ' de vuelta'}.`; }
      else if (e && e[1] < tol) { const k = claveE(e[0]), ya = juego.hall.has(k); juego.hall.add(k); msg = (ya ? 'Ese ya lo tenías: ' : '¡Sí! ') + 'es un espejo: a un lado y a otro, el dibujo es igual pero dado la vuelta.'; }
      else msg = 'Ahí no hay ni espejo ni centro de giro. Prueba en el centro de una estrella o a lo largo de una línea que la parta en dos mitades iguales.';
      $('ts-juego-msg').textContent = msg + ' ' + juegoCuenta(); pintar();
    }
    dib.addEventListener('click', juegoToque);
    $('ts-red').checked = verRed; $('ts-red').onchange = e => { verRed = st.tsRed = e.target.checked; guardar(); pintar(); };
    $('ts-juego').onclick = () => { juego.on = !juego.on; juego.ver = false; $('ts-juego').setAttribute('aria-pressed', juego.on); $('ts-juego-p').hidden = !juego.on; if (juego.on && simet) { simet = st.tsSim = false; $('ts-sim').checked = false; guardar(); } pintar(); if (juego.on) $('ts-juego-msg').textContent = juegoCuenta(); };
    $('ts-juego-ver').onclick = () => { juego.ver = true; pintar(); $('ts-juego-msg').textContent = 'Lo que te faltaba sale a rayas finas. ' + juegoCuenta(); };
    $('ts-juego-otra').onclick = () => { juego.hall.clear(); juego.ver = false; pintar(); $('ts-juego-msg').textContent = juegoCuenta(); };
    const parar = () => { if (reloj) { clearInterval(reloj); reloj = null; } };
    $('etapa').querySelectorAll('[name="ts-ver"]').forEach(r => { r.checked = r.value === ver; r.onchange = () => { parar(); ver = st.tsVer = r.value; guardar(); pintar(); }; });
    $('ts-form').querySelector('.ex-rep').onclick = e => { const b = e.target.closest('[data-nf]'); if (!b) return; parar(); nf = st.tsN = Math.max(1, Math.min(NF, nf + +b.dataset.nf)); guardar(); pintar(); };
    $('ts-otra').onclick = () => { parar(); nf = st.tsN = 1; guardar(); pintar(); };
    $('ts-play').onclick = () => {
      if (reloj) { parar(); pintar(); return; }
      if (nf >= NF) nf = 1;
      reloj = setInterval(() => { if (!document.body.contains(dib) || ver !== 'formar') return parar(); if (nf >= NF) { parar(); } else { nf = st.tsN = nf + 1; guardar(); } pintar(); }, REDUCIR.matches ? 1400 : 800);
      pintar();
    };
    $('etapa').querySelectorAll('[name="ts-forma"]').forEach(r => { r.checked = r.value === forma; r.onchange = () => { forma = r.value; guardarCorte(); pintar(); }; });
    $('etapa').querySelectorAll('[name="ts-mod"]').forEach(r => { r.checked = r.value === modulo; r.onchange = () => { modulo = st.modulo = r.value; if (modulo !== 'pieza' && !marcar) { marcar = st.tsM = true; $('ts-marcar').checked = true; } guardar(); pintar(); }; });
    $('ts-marcar').checked = marcar; $('ts-marcar').onchange = e => { marcar = st.tsM = e.target.checked; guardar(); pintar(); };
    $('ts-sim').checked = simet; $('ts-sim').onchange = e => { simet = st.tsSim = e.target.checked; guardar(); pintar(); };
    $('ts-vuelta').checked = vuelta; $('ts-vuelta').onchange = e => { vuelta = e.target.checked; guardarCorte(); pintar(); };
    $('ts-piezas').querySelector('.ex-rep').onclick = e => { const b = e.target.closest('[data-ts]'); if (!b) return; const v = Math.max(1, Math.min(10, (b.dataset.ts === 'c' ? cols : filas) + +b.dataset.d)); if (b.dataset.ts === 'c') cols = st.tsC = v; else filas = st.tsF = v; guardar(); pintar(); };
    $('ts-rap').onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; const n = +b.dataset.n; cols = st.tsC = n; filas = st.tsF = filasRap(pat, n); guardar(); pintar(); };
    $('ts-rombo').querySelector('.ex-rep').onclick = e => { const b = e.target.closest('[data-rb]'); if (!b) return; const v = Math.max(1, Math.min(6, (b.dataset.rb === 'a' ? ra : rb) + +b.dataset.d)); if (b.dataset.rb === 'a') ra = v; else rb = v; guardarCorte(); pintar(); };
    $('ts-ant').onclick = () => { parar(); location.replace('#e/' + pat.id + '/trazar'); };
    $('ts-sig').onclick = () => { parar(); location.replace('#e/' + pat.id + '/papel'); };
    pintar();
  }
  // El mosaico para colorear: cada pieza se dibuja en todas sus copias (todas llevan el mismo número y se pintan a la vez)
  // Reflejos más oscuros (1.15): las piezas que son la imagen en un espejo de otra salen un 22 % más oscuras (misma tinta, menos luz)
  const oscurecer = hex => { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return hex; const n = parseInt(m[1], 16), k = 0.78; return '#' + [16, 8, 0].map(b => Math.round(((n >> b) & 255) * k).toString(16).padStart(2, '0')).join(''); };
  const colorDe = (pat, cols, i) => { const c = cols[i]; if (!c) return hojaCol(pat) || '#fffdf8'; return PP(pat.id).reflOscuro && MODULOS.reflejadas(pat)[i] ? oscurecer(c) : c; };
  // 3.14 · Colores de la cinta: los que elijas en Pintar; si no, los de la paleta del alicatado que esté puesta; si no, cinta blanca
  function palDe(pat, cols) { const { caras } = CARAS.calcular(pat); return (pat.propias || []).find(p => caras.every((c, i) => String(cols[i] || '').toLowerCase() === String(p.porGrupo[c.g] || '').toLowerCase())); }
  function cintaColores(pat, cols, L) {
    L = L || lineaPintar(pat, PP(pat.id).lineas); const pal = palDe(pat, cols), u = PP(pat.id).cintaUsr || {};
    // 3.36: con una paleta que no es del alicatado, la cinta (o las juntas) lleva el color que le toca con esa paleta (st.junta, del kit)
    const deEmp = L[1] !== LINEAS.tinta[1] && lineaDe(pat) !== 'tinta' ? L[1] : '';   // 7.1: la línea elegida en Empezar manda sobre la de la paleta (las juntas, o el contorno de la cinta)
    const jun = PP(pat.id).junta, rib = u.rib || (deEmp && pat.cinta && !pat.cinta.o ? deEmp : pal ? pal.cinta : /^#[0-9a-f]{6}$/i.test(jun || '') ? jun : !pat.cinta || pat.cinta.o ? '#ffffff' : L[1]), out = u.out || deEmp || (pal ? pal.contorno : L[1]);
    const tipos = (pat.cintas || []).map((_, k) => (u.tipos && u.tipos[k]) || (u.rib ? u.rib : pal && pal.cintas ? pal.cintas[k] : rib));
    return { rib, out, tipos };
  }
  // En Pintar: elegir el color de la cinta, del contorno y de cada tipo de cinta
  function cintaUI(pat) {
    if (lazoSuelto(pat)) return `<fieldset class="cinta-col" id="cinta-col"><legend>Cinta</legend>
      <label class="fila cinta-c"><input type="color" id="cc-rib"> Color de la cinta</label>
      <label class="fila cinta-c"><input type="color" id="cc-out"> Color del contorno</label>
      <div class="ops"><button id="cc-pal">Cinta blanca</button></div><p class="muted" id="cc-aviso" role="status" aria-live="polite" style="margin:6px 0 0"></p></fieldset>`;
    if (!pat.cinta) return '';
    const jun = pat.tipoLibro === 'mosaico', fila = (id, t) => `<label class="fila cinta-c"><input type="color" id="${id}"> ${t}</label>`;
    return `<fieldset class="cinta-col" id="cinta-col"><legend>${jun ? 'Juntas' : 'Cinta'}</legend>
      ${fila('cc-rib', jun ? 'Color de las juntas' : (pat.cintas ? 'Color de todas las cintas' : 'Color de la cinta'))}
      ${pat.cinta.o ? fila('cc-out', 'Color del contorno') : ''}
      ${(pat.cintas || []).map((n, k) => fila('cc-t' + k, esc(n))).join('')}
      <div class="ops"><button id="cc-pal">Como la paleta</button></div><p class="muted" id="cc-aviso" role="status" aria-live="polite" style="margin:6px 0 0"></p></fieldset>`;
  }
  function cintaEnlazar(pat, st, repintar) {
    if ((!pat.cinta && !lazoSuelto(pat)) || !$('cc-rib')) return;
    const poner = () => { if (!$('cc-rib')) return; /* 3.88: si un botón de la pestaña ha cambiado de etapa, ya no está */ const C = cintaColores(pat, st.colores); $('cc-rib').value = C.rib; if ($('cc-out')) $('cc-out').value = C.out; C.tipos.forEach((t, k) => { if ($('cc-t' + k)) $('cc-t' + k).value = t; });
      // 3.15 · El consejo de color de Mosaicos (3.5): las piezas que se confunden con la cinta por claridad (L* a menos de 15)
      // 3.33: con los colores del propio alicatado (sin tocar) no se avisa: son los del monumento. Con varias cintas (Damas 36),
      // cada pieza se compara con el color de cada tipo de cinta, no con el de «todas las cintas», que entonces no se ve
      const { caras } = CARAS.calcular(pat), N = new Set(), u = st.cintaUsr || {};
      const propia = palDe(pat, st.colores) && !u.rib && !u.out && !(u.tipos && u.tipos.some(Boolean));
      const Lc = (pat.cintas && C.tipos.length ? C.tipos : [C.rib]).map(h => ACUARELA.claridad(h));
      if (!propia) caras.forEach((c, i) => { const h = st.colores[i], nm = pat.nombres && pat.nombres[c.g] || ''; if (/^(cinta|juntas?)\b/i.test(nm)) return; /* 3.27: la propia cinta no se compara consigo misma */ if (h && Lc.some(l => Math.abs(ACUARELA.claridad(h) - l) < 15)) N.add((pat.nombres && pat.nombres[c.g] || 'pieza').replace(/ \(.*\)$/, '')); });
      $('cc-aviso').textContent = N.size ? `⚠️ Se confunden con ${pat.tipoLibro === 'mosaico' ? 'las juntas' : 'la cinta'} (casi la misma claridad): ${[...N].join(', ')}. Cambia una de las dos por un color más claro o más oscuro.` : ''; };
    const cambia = () => { guardar(); repintar(); poner(); };
    $('cc-rib').oninput = e => { st.cintaUsr = Object.assign({}, st.cintaUsr, { rib: e.target.value, tipos: null }); cambia(); };
    if ($('cc-out')) $('cc-out').oninput = e => { st.cintaUsr = Object.assign({}, st.cintaUsr, { out: e.target.value }); cambia(); };
    (pat.cintas || []).forEach((_, k) => { $('cc-t' + k).oninput = e => { const T = cintaColores(pat, st.colores).tipos.slice(); T[k] = e.target.value; st.cintaUsr = Object.assign({}, st.cintaUsr, { tipos: T }); cambia(); }; });
    $('cc-pal').onclick = () => { delete st.cintaUsr; cambia(); };
    // Al tocar una paleta del alicatado, la cinta vuelve a ser la de la paleta
    $('etapa').addEventListener('click', e => { if (e.target.closest('[data-p]') && palDe(pat, st.colores)) { delete st.cintaUsr; setTimeout(() => { guardar(); repintar(); poner(); }, 0); } else setTimeout(poner, 0); });
    poner();
  }
  // red (3.21, «6 · Obra»): el mosaico entero, sin el recorte ni el giro de Teselar
  let coPintar = null;   // 6.7: en Pintar, con un papel enorme, solo el centro (lo pone colorear; las imágenes que se guardan, enteras)
  // 7.1 · Con papel crema o negro, la hoja entera alrededor del mosaico (en las unidades del patrón): [x0, x1, y0, y1] o null
  const hojaDe = (pat, CO) => { const M = CO && CO.M; if (!M || !hojaCol(pat)) return null; const cx = (CO.caja[0] + CO.caja[1]) / 2, cy = (CO.caja[2] + CO.caja[3]) / 2, a = M.w / M.R / 2, b = M.h / M.R / 2; return [cx - a, cx + a, cy - b, cy + b]; };
  function svgColor(pat, cols, lin, sel, h, aqui, red) {
    const CO = !red && (coPintar && coPintar.id === pat.id ? coPintar.CO : corteObra(pat));   // 3.29 · con la forma de la obra
    h = CO ? CO.h : h || pat.vistaRep;
    const { caras } = CARAS.calcular(pat), L = lineaPintar(pat, lin), Rc = !red && !CO && recorte(pat), g = red ? 0 : CO ? CO.g : giroDe(pat), hv = g ? h * Math.SQRT2 : h;
    const hjC = !red && CO && CO.M && hojaCol(pat), fin = x => CO ? clipObra(hjC ? Object.assign({}, CO, { bordeCol: [hjC, L[1]] }) : CO, x) : x;
    // Recortado en rombo (Teselar): solo las figuras de dentro, y sus contornos como líneas
    if (Rc) {
      const mismo = d => aqui && Math.abs(aqui.x - d.x) < 1e-6 && Math.abs(aqui.y - d.y) < 1e-6;
      return gGiro(g, Rc.lista.map(t => `<path class="cara${t.i === sel ? (mismo(t.d) ? ' sel aqui' : ' sel') : ''}" data-i="${t.i}" d="M${t.v.map(p => f(p.x) + ' ' + f(-p.y)).join('L')}Z" fill="${colorDe(pat, cols, t.i)}"/>`).join('')
        + `<g style="--d-tinta:${L[1]}">${Rc.lista.map(t => el(GEO.poli(t.v, true), 't0')).join('')}</g>`);
    }
    const D = CARAS.desplazamientos(pat, h * 1.5 + 1.5 + alcRep(pat)), fondo = `<rect x="${f(-h)}" y="${f(-h)}" width="${f(2 * h)}" height="${f(2 * h)}" fill="none"/>` + (k => k ? `<rect class="hoja-col" x="${f(k[0])}" y="${f(-k[3])}" width="${f(k[1] - k[0])}" height="${f(k[3] - k[2])}" fill="${hojaCol(pat)}"/>` : '')(!red && hojaDe(pat, CO));
    let o = '';
    for (const d of D) caras.forEach((c, i) => {
      if (!cajaVe([c.caja[0] + d.x, c.caja[1] + d.x, c.caja[2] + d.y, c.caja[3] + d.y], hv)) return;
      o += `<path class="cara${i === sel ? (aqui && Math.abs(aqui.x - d.x) < 1e-6 && Math.abs(aqui.y - d.y) < 1e-6 ? ' sel aqui' : ' sel') : ''}" data-i="${i}" d="M${c.v.map(p => f(p.x + d.x) + ' ' + f(-(p.y + d.y))).join('L')}Z" fill="${colorDe(pat, cols, i)}"/>`;
    });
    // Alicatados (adaptador): las líneas son el eje de la cinta (o de las juntas); se dibujan con su ancho, primero el contorno
    // y encima la cinta. Los colores, los de la paleta del alicatado que esté puesta; si no, cinta blanca con el contorno de «Líneas».
    if (pat.cinta) {
      // 3.33: la cinta llega tan lejos como las piezas (antes se quedaba corta en los bordes del mosaico: Damas 37, la Barca)
      const padC = Math.max(...caras.map(c => Math.max(c.caja[1] - c.caja[0], c.caja[3] - c.caja[2])));
      const { rib, out, tipos } = cintaColores(pat, cols, L), dob = ct => doblecesSVG(pat, D, p => cajaVe([p.x, p.x, p.y, p.y], hv + padC), ct), m = mosaico(pat, h, { giro: !!g, pad: padC }) + dob();
      // 3.14 · Cintas de varios colores (Damas 36): cada tipo de cinta con su color
      const varias = tipos.length && tipos.some(t => t.toLowerCase() !== rib.toLowerCase());
      const mDe = k => mosaico(Object.assign({}, pat, { pasos: pat.pasos.map(p => Object.assign({}, p, { tinta: (p.tinta || []).filter(e => (e.ct == null ? -1 : e.ct) === k) })) }), h, { giro: !!g, pad: padC }) + dob(k);
      const ribDe = k => k == null || k < 0 || !varias ? rib : tipos[k] || rib;
      // Entrelazado (3.8): en cada cruce se vuelve a dibujar un trozo de la cinta que pasa por encima, con su contorno
      let puentes = '';
      if (pat.cruces && pat.cruces.length) {
        // 7.2.1 · Los mismos cruces que en la hoja y en la Cricut (zonasCruce, motor-4): primero las zonas, cada una de su color, y encima los
        // bordes. Antes, un trazo recto algo más largo que el cruce: en las esquinas de Damas 36 quedaban picos y bordes a medias.
        // 3.38 · Un solo trazo por color (antes un <line> por cruce: decenas de miles en una obra grande)
        const capas = new Map(), pon = (k, Q, d) => { if (!capas.has(k)) capas.set(k, []); capas.get(k).push('M' + Q.map(q => f(q.x + d.x) + ' ' + f(-(q.y + d.y))).join('L') + 'Z'); }, bordes = [];
        for (const d of D) for (const c of zonasCruce(pat)) {
          const p = GEO.add(c.p, d); if (!cajaVe([p.x, p.x, p.y, p.y], hv + padC)) continue;
          for (const Q of c.zona) pon(ribDe(c.c), Q, d);
          for (const Q of c.bordes) bordes.push('M' + Q.map(q => f(q.x + d.x) + ' ' + f(-(q.y + d.y))).join('L') + 'Z');
        }
        puentes = [...capas].map(([col, v]) => `<path class="puente" d="${v.join('')}" fill="${col}"/>`).join('') + (bordes.length ? `<path class="puente" d="${bordes.join('')}" fill="${out}"/>` : '');
      }
      return fondo + fin(gGiro(g, o + (pat.cinta.o ? `<g class="cinta-g" style="--d-tinta:${out};--cw:${f(pat.cinta.w + 2 * pat.cinta.o)}${vivaDe(pat)}">${m}</g>` : '') + (varias ? [-1, ...tipos.map((_, k) => k)].map(k => `<g class="cinta-g" style="--d-tinta:${ribDe(k)};--cw:${f(pat.cinta.w)}${vivaDe(pat)}">${mDe(k)}</g>`).join('') : `<g class="cinta-g" style="--d-tinta:${rib};--cw:${f(pat.cinta.w)}${vivaDe(pat)}">${m}</g>`) + (puentes ? `<g class="puentes" pointer-events="none">${puentes}</g>` : '')));
    }
    // 3.72 · Con «Lazo» elegido en una loseta: las piezas de colores y encima la cinta entrelazada (solo en la vista normal)
    if (lazoSuelto(pat) && !CO && !g && !red && h <= pat.vistaRep + 1e-9) {
      const { rib, out } = cintaColores(pat, cols, L), ancho = Math.max(.045, (PP(pat.id).anchoCinta ?? ANCHO_CINTA.inicial) / 100) * escalaCinta(pat);
      return fondo + o + `<g class="lazo-pintado" pointer-events="none" style="--d-tinta:${out};--d-fondo:${rib}">${dibujarCinta(geoCinta(pat), ancho, true, true)}</g>`;
    }
    // 8.2.3 · Con un marco, también: la cinta de la obra, cortada por ella
    if (lazoSuelto(pat) && CO && CO.caja && !red) {
      const { rib, out } = cintaColores(pat, cols, L), ancho = Math.max(.045, (PP(pat.id).anchoCinta ?? ANCHO_CINTA.inicial) / 100) * escalaCinta(pat);
      return fondo + fin(gGiro(g, o) + `<g class="lazo-pintado" pointer-events="none" style="--d-tinta:${out};--d-fondo:${rib}">${dibujarCinta(cintaEnCaja(pat, CO.g || 0, ...CO.caja), ancho, true, true)}</g>`);
    }
    return fondo + fin(gGiro(g, o + `<g style="--d-tinta:${L[1]}">${mosaico(pat, h, { giro: !!g })}</g>`));
  }
