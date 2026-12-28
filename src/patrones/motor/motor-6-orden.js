  // ===== 6.0 · Orden de las etapas =====
  // Todas las etapas con el mismo esqueleto: el dibujo a la izquierda (arriba en el móvil); a la derecha, una frase con lo que se
  // hace en la etapa, la acción principal, como mucho cuatro pestañas y el pie común «‹ Anterior · ☐ Hecho · Siguiente ›».
  // Las decisiones van todas en «1 · Empezar» (pieza u obra, papel, alicatado o lazo y, en una obra, el marco). La última etapa
  // es «Terminar» con una pieza y «Enmarcar» con una obra; los doce pasos de la obra salen arriba, en cada etapa los suyos.
  const NOMBRE_ET = { proyecto: ['Empezar', 'Start'], trazar: ['Trazar', 'Draw'], teselar: ['Repetir la pieza', 'Repeat the tile'], papel: ['Calcar', 'Transfer'], cricut: ['Cricut', 'Cricut'], colorear: ['Pintar', 'Paint'] };
  // 8.0 · El nombre que se lee en los pasos de arriba y en el pie: con las pantallas sencillas, el tercero es «Pasar al papel»
  // (dentro se elige calcar o la Cricut). En los demás textos, Calcar y Cricut conservan su nombre.
  const nombrePaso = (k, pat) => SENC && k === 'papel' ? tx('Pasar al papel', 'Move to paper') : nombreEtapa(k, pat);
  const nombreEtapa = (k, pat) => k === 'obra' ? (pat && planObra(pat) ? tx('Enmarcar', 'Frame') : tx('Terminar', 'Finish')) : tx(...NOMBRE_ET[k]);
  const QUE_HACES = {
    proyecto: ['Elige el tamaño y las repeticiones. Lo demás ya está puesto; cámbialo solo si quieres.', 'Choose the size and the repeats. The rest is already set; change it only if you like.'],
    trazar: ['Dibuja el patrón con regla y compás, paso a paso.', 'Draw the pattern with ruler and compass, step by step.'],
    teselar: ['Si has dibujado una sola pieza, repítela con papel vegetal hasta formar el mosaico. Si has trazado ya la hoja entera, no hace falta.', 'If you drew a single tile, repeat it with tracing paper until it forms the mosaic. If you already drew the whole sheet, there is no need.'],
    papel: ['Pasa el dibujo a la hoja buena: elige cómo calcarlo y sigue su orden. Si lo trazaste ya en la hoja buena, sáltate esta etapa.', 'Move the drawing to the good sheet: choose how to trace it and follow its order. If you drew it straight onto the good sheet, skip this stage.'],
    cricut: ['En lugar de calcar: la máquina lo dibuja en una postal, una tarjeta o un marcapáginas. Es opcional y no cuenta entre las etapas; si no usas Cricut, sáltala.', 'Instead of transferring by hand: the machine draws it on a postcard, card or bookmark. It is optional and is not counted among the stages; if you have no Cricut, skip it.'],
    colorear: ['Elige los colores y pinta.', 'Choose the colours and paint.'],
    terminar: ['Hazle una foto, guárdala y, si quieres, compártela.', 'Take a photo of it, save it and share it if you like.'],
    enmarcar: ['Compra el material, enmarca la obra, prepara su cartela y cuélgala.', 'Buy the materials, frame the work, make its label and hang it.']
  };
  // En qué etapa se hace cada uno de los doce pasos de la obra (CAMINO, en motor-5)
  const CAMINO_ET = { marco: 'proyecto', compra: 'proyecto', practica: 'papel', trazar: 'trazar', control: 'trazar', tinta: 'papel', limpiar: 'papel', pintar: 'colorear', aplanar: 'colorear', firmar: 'obra', cartela: 'obra', enmarcar: 'obra' };
  const hechoEt = (pat, k) => { const s = EST.p[pat.id] || {}; return !!(s.hechoEt && s.hechoEt[k]); };
  function queHaces(pat, etapa) {
    const panel = $('etapa').querySelector('.panel'); if (!panel || panel.querySelector(':scope > .que-haces')) return;
    const k = etapa === 'obra' ? (planObra(pat) ? 'enmarcar' : 'terminar') : etapa;
    if (SENC && (etapa === 'papel' || etapa === 'cricut')) return;   // 8.0: lo dice la pregunta «¿Cómo lo pasas a la hoja buena?»
    panel.insertAdjacentHTML('afterbegin', `<p class="que-haces" id="que-haces">${esc(tx(...QUE_HACES[k]))}</p>`);
  }
  // Los botones de avanzar que tenía cada etapa (cada uno distinto) se quedan ocultos: los sustituye el pie común
  function navViejas() {
    ['cc-nav', 'ts-ant', 'ts-sig', 'pp-sig', 'ob-sig', 'a-papel'].forEach(id => { const e = id === 'cc-nav' ? $('etapa').querySelector('.cc-nav') : $(id); if (e) { e.hidden = true; e.classList.add('nav-vieja'); } });
    // Calcar: «Lo he dibujado en papel» pasa a ser el «Hecho» del pie
    const h = $('hecho'), f = h && h.closest('label'); if (f) { f.hidden = true; f.classList.add('nav-vieja'); }
    const ap = $('a-papel'), op = ap && ap.parentElement; if (op && ![...op.children].some(x => !x.hidden)) op.hidden = true;
  }
  // 6.7 · «Lo he dibujado» del último paso de Trazar y el «Hecho» del pie son la misma casilla
  function marcarTrazada(v) { const ph = $('pie-hecho'); if (ph && ph.checked !== v) { ph.checked = v; ph.dispatchEvent(new Event('change', { bubbles: true })); } }
  function pieEtapa(pat, etapa, ET) {
    // 7.0 · La Cricut es opcional: de Calcar se sigue a Pintar (a la Cricut se llega por su etapa); desde ella, a Pintar o a Calcar
    const ETp = SENC ? (etapa === 'obra' ? ET.concat([['obra', nombreEtapa('obra', pat)]]) : ET) : etapa === 'cricut' ? ET : ET.filter(([k]) => k !== 'cricut');   // 8.0: Terminar va detrás de Pintar, aunque no esté entre los pasos
    const i = ETp.findIndex(([k]) => k === etapa), ant = ETp[i - 1], sig = ETp[i + 1], s = EST.p[pat.id] = EST.p[pat.id] || {};
    const marcado = etapa === 'papel' ? !!s.enPapel || hechoEt(pat, 'papel') : etapa === 'trazar' ? !!s.trazada || hechoEt(pat, 'trazar') : hechoEt(pat, etapa);
    const nav = document.createElement('nav');
    nav.className = 'pie-etapa' + (ant ? '' : ' sin-ant'); nav.id = 'pie-etapa';   // 7.3: sin «Anterior» (Empezar), el botón de seguir ocupa su hueco
     nav.setAttribute('aria-label', tx('Etapas: anterior y siguiente', 'Stages: previous and next'));
    // 6.2 · En el móvil se lee el nombre de la etapa («‹ Empezar», «Teselar ›»), para no confundirlo con «‹ Anterior» de los pasos de Trazar
    nav.innerHTML = `${ant ? `<button type="button" id="pie-ant" data-ir="${ant[0]}">‹ <span class="pie-pal">${esc(tx('Anterior', 'Back'))}: </span><span class="pie-nom">${esc(nombrePaso(ant[0], pat))}</span></button>` : ''}
      <label class="fila pie-hecho"><input type="checkbox" id="pie-hecho"${marcado ? ' checked' : ''}> ${esc(tx('Hecho', 'Done'))}<span class="sr-only">: ${esc(SENC ? nombrePaso(etapa === 'cricut' ? 'papel' : etapa === 'teselar' ? 'trazar' : etapa, pat) : nombreEtapa(etapa, pat))}</span></label>
      ${sig ? `<button type="button" class="prim" id="pie-sig" data-ir="${sig[0]}">${etapa === 'proyecto' ? `<span class="pie-nom">${esc(tx('Empezar a trazar', 'Start drawing'))}</span>` : `<span class="pie-pal">${esc(tx('Siguiente', 'Next'))}: </span><span class="pie-nom">${esc(nombrePaso(sig[0], pat))}</span>`} ›</button>` : SENC && etapa === 'colorear' ? `<button type="button" class="prim" id="pie-fin" aria-pressed="${marcado}">${esc(tx('Terminado', 'Finished'))}</button>` : parecido(pat) ? `<button type="button" class="prim" id="pie-otro"><span class="pie-pal">${esc(tx('Siguiente', 'Next'))}: </span><span class="pie-nom">${esc(tx('Otro patrón', 'Another pattern'))}</span> ›</button>` : '<span></span>'}`;
    $('etapa').after(nav);
    { const o = $('pie-otro'); if (o) o.onclick = () => irParecido(pat); }   // 6.3 · la última etapa no se queda sin «Siguiente»
    nav.onclick = e => { const b = e.target.closest('[data-ir]'); if (!b) return;
      if (etapa === 'proyecto' && b.id === 'pie-sig') { s.hechoEt = s.hechoEt || {}; s.hechoEt.proyecto = 1; guardar(); }   // 7.3: «Empezar a trazar» deja Empezar hecha, se haya tocado algo o no
      if (SENC && b.id === 'pie-sig') sencHecho(pat, etapa, true);   // 8.2: «Siguiente» deja hecho el paso (la casilla «Hecho» ya no se ve)
      const dest = sencDestino(pat, b.dataset.ir);
      history.replaceState(null, '', '#e/' + pat.id + '/' + dest); verEstrella(pat, dest); scrollTo(0, 0); const t = $('et-' + b.dataset.ir); if (t) t.focus({ preventScroll: true }); };
    $('pie-hecho').onchange = e => {
      const v = e.target.checked; s.hechoEt = s.hechoEt || {}; if (v) s.hechoEt[etapa] = 1; else delete s.hechoEt[etapa];
      if (etapa === 'papel') { s.enPapel = v; const h = $('hecho'); if (h) h.checked = v; }
      if (etapa === 'trazar') { if (v) s.trazada = true; else delete s.trazada; const hp = $('hecho-papel'); if (hp) hp.checked = v; }
      if (COL.deMosaicos && (etapa === 'trazar' || etapa === 'papel')) { try { const HK = 'mosaicos-hecho-v1', H = JSON.parse(localStorage.getItem(HK) || '{}') || {}, k = etapa === 'trazar' ? 't' : 'p'; H[pat.id] = H[pat.id] || {}; if (v) H[pat.id][k] = true; else delete H[pat.id][k]; localStorage.setItem(HK, JSON.stringify(H)); } catch (e) { } }
      guardar();
      const b = $('et-' + etapa); if (b) { const n = b.querySelector('.n'); if (n) n.textContent = v ? '✓' : numEtapa(ET, etapa); b.classList.toggle('hecha', v); }
      { const f = $('pie-fin'); if (f) f.setAttribute('aria-pressed', v); }
      anunciar(v ? tx(`«${nombreEtapa(etapa, pat)}» hecha.`, `«${nombreEtapa(etapa, pat)}» done.`) : tx(`«${nombreEtapa(etapa, pat)}» sin hacer.`, `«${nombreEtapa(etapa, pat)}» not done.`));
    };
  }
  // ===== 7.0 · Papel y línea, en Empezar (punto 19) =====
  // El color del papel (blanco, crema o negro) y de la línea (lápiz, tinta, dorado o blanco) se deciden una vez; la vista del papel,
  // Calcar (el método «Papel oscuro»), la Cricut (papel oscuro y rotulador metalizado) y Pintar (el papel sin pintar y las líneas) lo obedecen.
  const PAPELES_COL = { blanco: ['Blanco', 'White', '#ffffff'], crema: ['Crema', 'Cream', '#f3ead6'], negro: ['Negro', 'Black', '#1c1b1a'] };
  const LINEAS_COL = { lapiz: ['Lápiz', 'Pencil', '#8a857c'], tinta: ['Tinta', 'Ink', '#1f1d1a'], dorado: ['Dorado', 'Gold', '#c9a44a'], blanco: ['Blanco', 'White', '#f4f1ea'] };
  const papelDe = pat => { const s = EST.p[pat.id] || {}; return PAPELES_COL[s.papelColor] ? s.papelColor : 'blanco'; };
  const lineaDe = pat => { const s = EST.p[pat.id] || {}; return LINEAS_COL[s.lineaColor] ? s.lineaColor : (papelDe(pat) === 'negro' ? 'dorado' : 'tinta'); };
  // 7.1 · Pintar y Terminar también obedecen a la línea y al papel de Empezar. La línea: si en Pintar no se han elegido otras
  // («Líneas»), la de Empezar; el papel: la hoja de su color alrededor del dibujo y las piezas sin pintar.
  const lineaPintar = (pat, lin) => { const li = lineaDe(pat); return (!lin || lin === 'tinta') && li !== 'tinta' ? [LINEAS_COL[li][0], LINEAS_COL[li][2]] : LINEAS[lin] || LINEAS.tinta; };
  const hojaCol = pat => papelDe(pat) === 'blanco' ? '' : PAPELES_COL[papelDe(pat)][2];
  function aplicarPapelTinta(pat) {
    const pa = papelDe(pat), li = lineaDe(pat);
    ['vista', 'cri-vista', 'lz', 'ob-vista'].forEach(id => { const e = $(id); if (!e) return;
      e.classList.remove('papel-blanco', 'papel-crema', 'papel-negro', 'linea-lapiz', 'linea-tinta', 'linea-dorado', 'linea-blanco');
      e.classList.add('papel-' + pa, 'linea-' + li); e.style.setProperty('--papel-col', PAPELES_COL[pa][2]); e.style.setProperty('--linea-col', LINEAS_COL[li][2]); });
  }
  function papelTintaEmpezar(pat) {
    if ($('tinta-emp')) return; const ref = $('acabado-emp') || $('plan-tarj'); if (!ref) return;
    const fila = (id, et, M, v) => `<p style="margin:10px 0 4px" id="${id}-l">${et}</p><div class="ops" role="group" aria-labelledby="${id}-l" id="${id}">${Object.entries(M).map(([k, [es, en, c]]) => `<button type="button" data-v="${k}" aria-pressed="${k === v}"><i class="muestra-col" style="background:${c}" aria-hidden="true"></i>${tx(es, en)}</button>`).join('')}</div>`;
    ref.insertAdjacentHTML('afterend', `<section class="tarj" id="tinta-emp"><h2 style="margin-top:0">${tx('Papel y línea', 'Paper and line')}</h2>
      ${fila('pap-col', tx('Color del papel', 'Paper colour'), PAPELES_COL, papelDe(pat))}${fila('lin-col', tx('Color de la línea', 'Line colour'), LINEAS_COL, lineaDe(pat))}
      <p class="muted" id="tinta-msg" style="margin:8px 0 0"></p></section>`);
    const msg = () => { const pa = papelDe(pat), li = lineaDe(pat); $('tinta-msg').textContent = pa === 'negro' ? (li === 'tinta' || li === 'lapiz' ? tx('En papel negro, la tinta y el lápiz casi no se ven: mejor dorado o blanco.', 'On black paper, ink and pencil hardly show: gold or white is better.') : tx('Calcar usará el método «Papel oscuro» y la Cricut, el rotulador metalizado.', 'Transfer will use the «Dark paper» method and the Cricut, the metallic marker.')) : li === 'blanco' ? tx('La línea blanca solo se ve en papel oscuro.', 'A white line only shows on dark paper.') : ''; };
    const poner = (k, v) => { const st = EST.p[pat.id] = EST.p[pat.id] || {}; st[k] = v; guardar(); $(k === 'papelColor' ? 'pap-col' : 'lin-col').querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
      if (k === 'papelColor') $('lin-col').querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === lineaDe(pat))));
      { const li = lineaDe(pat); if (li === 'dorado' || li === 'blanco') try { const kc = 'mosaicos-cricut-v1', o = JSON.parse(localStorage.getItem(kc) || '{}') || {}; if (!o.h || o.h === 'r04') { o.h = 'r10'; localStorage.setItem(kc, JSON.stringify(o)); } } catch (e) { } }   // la Cricut, con el rotulador metalizado
      aplicarPapelTinta(pat); msg(); anunciar(tx('Papel ', 'Paper ') + tx(...PAPELES_COL[papelDe(pat)].slice(0, 2)).toLowerCase() + tx(', línea ', ', line ') + tx(...LINEAS_COL[lineaDe(pat)].slice(0, 2)).toLowerCase() + '.'); };
    $('pap-col').onclick = e => { const b = e.target.closest('[data-v]'); if (b) poner('papelColor', b.dataset.v); };
    $('lin-col').onclick = e => { const b = e.target.closest('[data-v]'); if (b) poner('lineaColor', b.dataset.v); };
    msg();
  }
  // Pintar: a la vista solo las paletas, «Barajar» y «Borrar colores»; lo demás («Afinar los colores» y guardar la imagen), en «Más»
  function pintarEnMas() {
    const h = $('h-afinar'), pal = $('paletas'), sec = pal && pal.closest('section.tarj'); if (!h || !sec || $('tarj-afinar')) return;
    const nueva = document.createElement('section'); nueva.className = 'tarj'; nueva.id = 'tarj-afinar';
    nueva.innerHTML = `<h3 style="margin-top:0" class="kit-afinar-t" id="h-afinar">${tx('Afinar los colores', 'Fine-tune the colours')}</h3>`;
    let x = h.nextElementSibling; h.remove();
    while (x) { const y = x.nextElementSibling; nueva.appendChild(x); x = y; }
    sec.after(nueva);
  }
  // Empezar: «¿Cómo la quieres terminar?» (alicatado o lazo), antes en «El objetivo» de Trazar
  function acabadoEnEmpezar(pat) {
    const soloCricut = !pat.cintaTrazado && !suelto(pat) && cintaDoble(pat);   // 6.6: también en los alicatados de cinta doble (la Cricut dibuja el lazo)
    if ((!pat.cintaTrazado && !soloCricut) || $('acabado-emp')) return;
    const st = PP(pat.id), ac = st.acabado === 'lazo' ? 'lazo' : 'alicatado';
    const plan = $('plan-tarj'); if (!plan) return;
    plan.insertAdjacentHTML('afterend', `<section class="tarj" id="acabado-emp"><h2 style="margin-top:0" id="acabado-h">${tx('¿Cómo la quieres terminar?', 'How do you want to finish it?')}</h2>
            <div class="ops" role="group" aria-labelledby="acabado-h" id="acabado-ops">${[['alicatado', tx('Alicatado', 'Tilework'), tx('piezas de colores', 'coloured pieces')], ['lazo', tx('Lazo', 'Interlace'), tx('cinta entrelazada', 'woven strap')]].map(([v, t, d]) => `<button type="button" data-acabado="${v}" aria-pressed="${v === ac}">${t}<span class="muted"> · ${d}</span></button>`).join('')}</div>
            <p class="muted" style="margin:8px 0 0">${soloCricut ? tx('Con lazo, la plantilla para calcar y la Cricut llevan los dos bordes de la cinta, entrelazados en los cruces.', 'With interlace, the tracing template and the Cricut carry both edges of the strap, woven at the crossings.') : tx('Con lazo, Trazar lleva dos pasos más: dar ancho a la cinta y entrelazarla.', 'With interlace, Draw has two more steps: giving the strap its width and weaving it.')}</p></section>`);
    $('acabado-ops').onclick = e => {
      const b = e.target.closest('[data-acabado]'); if (!b) return;
      st.acabado = b.dataset.acabado;
      if (st.acabado === 'lazo' && !pat.rep) { st.plantilla = 'cinta'; EST.pestPapel = 'plantilla'; } else if (st.plantilla === 'cinta') st.plantilla = 'dibujo';
      guardar(); $('acabado-ops').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      anunciar(st.acabado === 'lazo' ? tx('Se terminará como lazo.', 'It will be finished as interlace.') : tx('Se terminará como alicatado.', 'It will be finished as tilework.'));
      if (repintarEmpezar) repintarEmpezar();   // 6.6.1: la vista del papel enseña lo elegido (antes, hasta recargar o nunca)
    };
  }
  // Con una obra: arriba, los doce pasos (cuántos van) y, debajo, los de esta etapa para marcarlos aquí mismo
  function pasosObraArriba(pat, etapa) {
    const pr = $('prog'); if (!pr || !planObra(pat)) return;
    const st = PP(pat.id), hecho = st.camino = st.camino || {};
    const pinta = () => {
      const n = CAMINO.filter(c => hecho[c[0]]).length, aqui = CAMINO.filter(c => CAMINO_ET[c[0]] === etapa), sig = CAMINO.find(c => !hecho[c[0]]);
      // 6.3 · Plegada en una línea («Tu obra · 1 de 12 ▾»): ocupaba unos 180 px encima del dibujo en cada etapa. Se recuerda abierta o cerrada.
      const ab = pr.querySelector('details') ? pr.querySelector('details').open : !!EST.obArribaAb;
      pr.innerHTML = `<details class="ob-arriba-d"${ab ? ' open' : ''}><summary><span class="ob-arriba-t" id="ob-arriba-t">${esc(n === CAMINO.length ? (SENC ? tx('¡Obra terminada! Las doce tareas hechas.', 'Work finished! All twelve tasks done.') : tx('¡Obra terminada! Los doce pasos hechos.', 'Work finished! All twelve steps done.')) : (SENC ? tx(`Tu obra: ${n} de ${CAMINO.length} tareas hechas`, `Your work: ${n} of ${CAMINO.length} tasks done`) : tx(`Tu obra: ${n} de ${CAMINO.length} pasos hechos`, `Your work: ${n} of ${CAMINO.length} steps done`)) + (sig ? tx(` · ahora: ${sig[1]}`, ` · now: ${sig[2]}`) : ''))}</span>
        <progress max="${CAMINO.length}" value="${n}" aria-labelledby="ob-arriba-t"></progress></summary>
        ${aqui.length ? `<ul class="ob-arriba-l" aria-label="${esc(SENC ? tx('Tareas de la obra en este paso', 'Tasks of the work in this step') : tx('Pasos de la obra en esta etapa', 'Steps of the work in this stage'))}">${aqui.map(c => `<li><label class="fila"><input type="checkbox" data-cm="${c[0]}"${hecho[c[0]] ? ' checked' : ''}> <span><b>${esc(tx(c[1], c[2]))}</b> <span class="muted">${esc(tx(c[3], c[4]))}</span></span></label></li>`).join('')}</ul>` : ''}</details>`;
      pr.querySelector('details').addEventListener('toggle', e => { if (EST.obArribaAb !== e.target.open) { EST.obArribaAb = e.target.open; guardar(); } });
    };
    pr.classList.add('ob-arriba'); pr.removeAttribute('role'); pinta();
    pr.onchange = e => { const c = e.target.closest('[data-cm]'); if (!c) return; if (c.checked) hecho[c.dataset.cm] = new Date().toISOString().slice(0, 10); else delete hecho[c.dataset.cm]; guardar(); pinta(); const v = pr.querySelector(`[data-cm="${c.dataset.cm}"]`); if (v) v.focus(); anunciar($('ob-arriba-t').textContent); };
  }
  // Terminar (una pieza): en vez de la «Propuesta de cuadro», una línea para pasar a una obra (se elige en «1 · Empezar»)
  function terminarPieza(pat) {
    const pu = $('ob-propuesta'); if (!pu) return;
    pu.innerHTML = `<p style="margin:0">${SENC ? tx('¿Quieres hacer un cuadro con este patrón? Elige «En un marco» en «Empezar»: en «Más», «Terminar» pasará a ser «Enmarcar».', 'Want to make a framed work with this pattern? Choose «In a frame» in «Start»: in «More», «Finish» will become «Frame».') : tx('¿Quieres hacer un cuadro con este patrón? Elige «En un marco» en «Empezar»: esta etapa pasará a ser «Enmarcar».', 'Want to make a framed work with this pattern? Choose «In a frame» in «Start»: this stage will become «Frame».')}</p>
            <div class="ops mt"><button type="button" id="ob-plan">${tx('Hacer una obra para colgar', 'Make an artwork to hang')} ›</button></div>`;
    $('ob-plan').onclick = () => abrirPlanObra(pat);
  }
  function ordenarEtapa(pat, etapa, ET) {
    if (etapa === 'colorear') pintarEnMas();
    if (etapa === 'proyecto') { acabadoEnEmpezar(pat); papelTintaEmpezar(pat); }
    if (etapa === 'obra' && !planObra(pat)) terminarPieza(pat);
    if (etapa === 'obra') diario(pat);
    if (etapa === 'teselar') grupoEnTeselar(pat);
    // 6.2 · Teselar: si en el dibujo solo está el zoom, el dibujo va centrado y el zoom abajo (antes, una franja vacía a la izquierda)
    { const lz = $('lz'); if (lz) lz.classList.toggle('lz-centro', etapa === 'teselar' && [...lz.children].every(k => k.id === 'dib' || k.classList.contains('zoom-ui') || k.classList.contains('enc-b'))); }   // el #lz puede seguir al cambiar de etapa
  }

  // ===== 6.2 · Grupo de simetría del dibujo (de los 17 del plano) y qué le pasa al terminarlo como lazo =====
  // Se sacan todas las isometrías del dibujo de líneas (traslaciones × copias de la pieza × simetrías de la pieza, las mismas que
  // usa «Ver las simetrías») y se clasifica por el giro mayor, los espejos, los deslizamientos y si los centros caen en espejos.
  const GRUPO_TXT = {
    p1: ['solo traslaciones', 'translations only'], p2: ['medias vueltas, sin espejos', 'half turns, no mirrors'],
    pm: ['espejos paralelos', 'parallel mirrors'], pg: ['deslizamientos paralelos, sin espejos', 'parallel glides, no mirrors'],
    cm: ['espejos y deslizamientos paralelos', 'parallel mirrors and glides'], pmm: ['espejos en dos direcciones; las medias vueltas, sobre ellos', 'mirrors in two directions; half turns on them'],
    pmg: ['espejos en una dirección y medias vueltas fuera de ellos', 'mirrors in one direction and half turns off them'], pgg: ['deslizamientos en dos direcciones, sin espejos', 'glides in two directions, no mirrors'],
    cmm: ['espejos en dos direcciones y medias vueltas fuera de ellos', 'mirrors in two directions and half turns off them'],
    p4: ['cuartos de vuelta, sin espejos', 'quarter turns, no mirrors'], p4m: ['cuartos de vuelta sobre los espejos', 'quarter turns on the mirrors'], p4g: ['cuartos de vuelta fuera de los espejos', 'quarter turns off the mirrors'],
    p3: ['tercios de vuelta, sin espejos', 'third turns, no mirrors'], p3m1: ['tercios de vuelta, todos sobre espejos', 'third turns, all on mirrors'], p31m: ['tercios de vuelta, algunos fuera de los espejos', 'third turns, some off the mirrors'],
    p6: ['sextos de vuelta, sin espejos', 'sixth turns, no mirrors'], p6m: ['sextos de vuelta con espejos', 'sixth turns with mirrors']
  };
  // Como lazo, un espejo cambiaría el «encima» por el «debajo» en los cruces: se pierden los espejos y quedan los giros
  const LAZO_DE = { p1: 'p1', p2: 'p2', pm: 'p1 o pg', pg: 'pg', cm: 'p1 o pg', pmm: 'p2 o pgg', pmg: 'p2 o pgg', pgg: 'pgg', cmm: 'p2 o pgg', p4: 'p4', p4m: 'p4 o p4g', p4g: 'p4 o p4g', p3: 'p3', p3m1: 'p3', p31m: 'p3', p6: 'p6', p6m: 'p6' };
  function grupoPlano(pat) {
    if (!pat || !pat.rep || typeof CARAS === 'undefined') return null;
    try {
      // Las simetrías se buscan en el dibujo de líneas ya repetido (no solo en las de la pieza: una pieza rectangular de un
      // patrón hexagonal no muestra sus giros de un sexto). Las líneas, en cubos de una rejilla para buscar deprisa.
      const v1 = pat.rep.v1, v2 = pat.rep.v2, L = Math.max(GEO.len(v1), GEO.len(v2)), base = CARAS.motivo(pat);
      const D = CARAS.desplazamientos(pat, 3 * L + 2), h = L / 6, cub = new Map(), K = (i, j) => i + ',' + j;
      for (const d of D) for (const [a0, b0] of base) {
        const a = GEO.add(a0, d), b = GEO.add(b0, d), s = [a, b];
        for (let i = Math.floor((Math.min(a.x, b.x) - 1e-6) / h); i <= Math.floor((Math.max(a.x, b.x) + 1e-6) / h); i++) for (let j = Math.floor((Math.min(a.y, b.y) - 1e-6) / h); j <= Math.floor((Math.max(a.y, b.y) + 1e-6) / h); j++) { const k = K(i, j); if (!cub.has(k)) cub.set(k, []); cub.get(k).push(s); }
      }
      const enLinea = q => { const L2 = cub.get(K(Math.floor(q.x / h), Math.floor(q.y / h))) || []; return L2.some(([a, b]) => { const d = GEO.sub(b, a), l2 = GEO.dot(d, d) || 1, u = Math.max(0, Math.min(1, GEO.dot(GEO.sub(q, a), d) / l2)); return GEO.dist(q, GEO.add(a, GEO.mul(d, u))) < 1e-5; }); };
      const mues = base.flatMap(([a, b]) => [0.13, 0.5, 0.87].map(k => GEO.add(a, GEO.mul(GEO.sub(b, a), k))));
      const vale = f => mues.every(q => enLinea(f(q)));
      const rot = (c, g) => { const cs = Math.cos(g), sn = Math.sin(g); return q => { const x = q.x - c.x, y = q.y - c.y; return GEO.P(c.x + cs * x - sn * y, c.y + sn * x + cs * y); }; };
      const ref = (c, a, t) => { const c2 = Math.cos(2 * a), s2 = Math.sin(2 * a), u = GEO.P(Math.cos(a), Math.sin(a)); return q => { const x = q.x - c.x, y = q.y - c.y; return GEO.P(c.x + c2 * x + s2 * y + u.x * t, c.y + s2 * x - c2 * y + u.y * t); }; };
      // Puntos candidatos: extremos y mitades de las líneas de la pieza (los centros de giro caen ahí) y el centro
      const cand = new Map(), pon = q => { const k = q.x.toFixed(4) + ',' + q.y.toFixed(4); if (!cand.has(k)) cand.set(k, q); };
      const cerca = D.filter(d => GEO.len(d) <= 1.2 * L + 1e-9), dentro = q => Math.abs(q.x) <= L * 0.75 + 1e-9 && Math.abs(q.y) <= L * 0.75 + 1e-9;
      pon(GEO.P(0, 0)); for (const d of cerca) base.forEach(([a0, b0]) => { const a = GEO.add(a0, d), b = GEO.add(b0, d); [a, b, GEO.mul(GEO.add(a, b), 0.5)].forEach(q => dentro(q) && pon(q)); });
      const C = [...cand.values()];
      const centros = [];
      for (const c of C) { const n = [6, 4, 3, 2].find(n => vale(rot(c, 2 * Math.PI / n))); if (n) centros.push({ p: c, n }); }
      const esp = [], desl = [];
      const pasos = [v1, v2, GEO.add(v1, v2), GEO.sub(v1, v2)].map(w => GEO.mul(w, 0.5));
      for (let k = 0; k < 12; k++) {
        const a = k * Math.PI / 12, u = GEO.P(Math.cos(a), Math.sin(a));
        const tes = pasos.filter(w => Math.abs(GEO.crs(u, w)) < 1e-6).map(w => GEO.dot(w, u));
        for (const c of C) {
          if (esp.some(e => Math.abs(e.a - a) < 1e-9 && Math.abs(GEO.crs(e.u, GEO.sub(c, e.p))) < 1e-6)) continue;
          if (vale(ref(c, a, 0))) { esp.push({ a, u, p: c }); continue; }
          if (!desl.length && tes.some(t => vale(ref(c, a, t)))) desl.push({ a, u, p: c });
        }
      }
      const N = centros.reduce((x, c) => Math.max(x, c.n), 1), dirs = new Set(esp.map(e => Math.round(e.a * 12 / Math.PI) % 12)).size;
      const sobreEsp = p => esp.some(e => Math.abs(GEO.crs(e.u, GEO.sub(p, e.p))) < 1e-6);
      const todos = n => centros.filter(c => c.n === n).every(c => sobreEsp(c.p));
      const hayD = desl.length > 0;
      let g;
      if (N === 6) g = esp.length ? 'p6m' : 'p6';
      else if (N === 4) g = !esp.length ? 'p4' : todos(4) ? 'p4m' : 'p4g';
      else if (N === 3) g = !esp.length ? 'p3' : todos(3) ? 'p3m1' : 'p31m';
      else if (N === 2) g = !esp.length ? (hayD ? 'pgg' : 'p2') : dirs === 1 ? 'pmg' : todos(2) ? 'pmm' : 'cmm';
      else g = !esp.length ? (hayD ? 'pg' : 'p1') : (hayD ? 'cm' : 'pm');
      return { g, lazo: LAZO_DE[g], txt: GRUPO_TXT[g] };
    } catch (e) { return null; }
  }
  if (typeof window !== 'undefined') window.grupoPlano = grupoPlano;
  function grupoEnTeselar(pat) {
    const G = grupoPlano(pat); if (!G || $('ts-grupo')) return;
    const h = [...$('etapa').querySelectorAll('section.tarj h2')].find(x => /^(Repetir la pieza|Repeat the tile|Teselar|Tessellate|Tile)/.test(x.textContent.trim())), p0 = h && h.nextElementSibling; if (!p0) return;
    const lazo = pat.cintaTrazado || pat.cinta || (pat.cintas && pat.cintas.length);
    p0.insertAdjacentHTML('afterend', `<p class="ts-grupo" id="ts-grupo"><b>${tx('Grupo de simetría', 'Symmetry group')}: <span class="gr-n">${G.g}</span></b> · ${esc(tx(...G.txt))}.${lazo && G.lazo !== G.g ? ` ${tx(`Terminado como lazo: <b>${G.lazo}</b>, porque un espejo cambiaría el «encima» por el «debajo» en los cruces.`, `Finished as interlace: <b>${G.lazo.replace(' o ', ' or ')}</b>, because a mirror would swap «over» and «under» at the crossings.`)}` : ''} <span class="muted">${tx('Es uno de los 17 grupos del plano; el Teselador los tiene todos.', 'It is one of the 17 plane groups; the Tessellator has them all.')}</span></p>`);
  }
  // ===== 6.3 · Cronómetro del dibujo y diario de obras terminadas =====
  // El tiempo se guarda por dibujo (EST.p[id].tiempo = { ms, desde, ses }): «desde» es la hora en que se puso en marcha, así que
  // sigue contando aunque se cambie de etapa o se cierre la app. El diario (mosaicos-diario-v1) es uno para toda la app: entra en
  // la copia de seguridad y sale en «Mis dibujos» de la portada, con la última foto del dibujo.
  const DIARIO = 'mosaicos-diario-v1';
  const tiempoDe = pat => { const s = EST.p[pat.id] = EST.p[pat.id] || {}; return s.tiempo = s.tiempo || { ms: 0, desde: 0, ses: 0 }; };
  const tiempoMs = T => T.ms + (T.desde ? Math.max(0, Date.now() - T.desde) : 0);
  const durCrono = ms => { const m = Math.round(ms / 60000), h = Math.floor(m / 60); return h ? tx(`${h} h ${m % 60} min`, `${h} h ${m % 60} min`) : tx(`${m} min`, `${m} min`); };
  let cronoInt = null;
  addEventListener('hashchange', () => { if (!/^#e\//.test(location.hash)) { const c = document.getElementById('crono'); if (c) c.remove(); } });
  function cronometro(pat, etapa) {
    // 6.3 · El reloj va en la cabecera, junto a la casa, como un botón pequeño con el tiempo (antes, una fila entera en cada etapa)
    { const v = $('crono'); if (v) v.remove(); }
    if (!['trazar', 'teselar', 'papel', 'cricut', 'colorear', 'obra'].includes(etapa)) return;
    const ancla = $('btn-casa') || $('btn-glo') || $('btn-ajustes'); if (!ancla) return;
    const ICO = '<svg class="crono-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="13" r="7.5"/><path d="M12 9v4.2l2.6 1.6M9.5 2.8h5"/></svg>';
    ancla.insertAdjacentHTML('beforebegin', `<div class="crono" id="crono"><button type="button" class="crono-b" id="crono-b" aria-pressed="false" aria-describedby="crono-t">${ICO}<span class="crono-n" id="crono-n"></span></button><span class="sr-only" id="crono-t" aria-live="off"></span></div>`);
    const pinta = () => {
      const T = tiempoDe(pat), b = $('crono-b'); if (!b) { clearInterval(cronoInt); cronoInt = null; return; }
      b.setAttribute('aria-pressed', String(!!T.desde));
      const ms = tiempoMs(T);
      b.setAttribute('aria-label', T.desde ? tx('Parar el reloj', 'Stop the clock') : tx('Contar el tiempo', 'Time my work'));
      b.title = b.getAttribute('aria-label');
      $('crono-n').textContent = ms >= 60000 ? durCrono(ms) : T.desde ? '0 min' : '';
      $('crono-t').textContent = ms >= 60000 ? tx(`${durCrono(ms)} en este dibujo${T.ses ? ` · ${T.ses} ${T.ses === 1 ? 'sesión' : 'sesiones'}` : ''}`, `${durCrono(ms)} on this drawing${T.ses ? ` · ${T.ses} ${T.ses === 1 ? 'session' : 'sessions'}` : ''}`) : (T.desde ? tx('contando…', 'timing…') : '');
    };
    $('crono-b').onclick = () => {
      const T = tiempoDe(pat);
      if (T.desde) { T.ms = tiempoMs(T); T.desde = 0; T.ses = (T.ses || 0) + 1; anunciar(tx(`Reloj parado: ${durCrono(T.ms)} en total.`, `Clock stopped: ${durCrono(T.ms)} in total.`)); }
      else { T.desde = Date.now(); anunciar(tx('El reloj cuenta. Púlsalo otra vez al dejarlo.', 'The clock is running. Tap again when you stop.')); }
      guardar(); pinta();
    };
    clearInterval(cronoInt); cronoInt = setInterval(pinta, 20000); pinta();
  }
  const leerDiario = () => { try { const L = JSON.parse(localStorage.getItem(DIARIO) || '[]'); return Array.isArray(L) ? L : []; } catch (e) { return []; } };
  function diario(pat) {
    const pf = $('etapa').querySelector('.panel') || $('etapa'); if ($('diario-tarj')) return;
    const st = PP(pat.id), M = medidas(pat), papel = M && M.ok !== false && M.P ? DIBUJO.nombrePapel(M.P, M.w, M.h) : '', mios = leerDiario().filter(x => x.pag === COL.pagina && x.id === pat.id);
    pf.insertAdjacentHTML('beforeend', `<section class="tarj" id="diario-tarj"><h2 style="margin-top:0">📔 ${tx('Diario de obras', 'Artwork diary')}</h2>
            <p class="muted" style="margin-top:0">${tx('Al terminar, guarda aquí la ficha de la obra: la fecha, el papel, la paleta y el tiempo. Sale en «Mis dibujos», con la última foto que le hayas hecho.', 'When you finish, save the artwork record here: date, paper, palette and time. It appears in «My drawings», with the latest photo you took of it.')}</p>
            <ul class="diario-res" id="diario-res"></ul>
            <label class="campo"><span>${tx('Nota (opcional)', 'Note (optional)')}</span><input type="text" id="diario-nota" maxlength="200" autocomplete="off"></label>
            <label class="fila mt"><input type="checkbox" id="diario-sello"> ${tx('Lleva el sello del estudio', 'It bears the studio stamp')}</label>
            <div class="ops mt"><button type="button" class="prim" id="diario-g">📔 ${tx('Guardar en el diario', 'Save to the diary')}</button></div>
            <p class="msg" id="diario-msg" role="status" aria-live="polite">${mios.length ? tx(`Ya hay ${mios.length} ${mios.length === 1 ? 'entrada' : 'entradas'} de este dibujo en el diario.`, `This drawing already has ${mios.length} ${mios.length === 1 ? 'entry' : 'entries'} in the diary.`) : ''}</p></section>`);
    const ficha = () => { const T = tiempoDe(pat), ms = tiempoMs(T); return { papel, paleta: st.palN || '', ms }; };
    const res = () => { const f = ficha(); $('diario-res').innerHTML = [[tx('Papel', 'Paper'), f.papel || '—'], [tx('Paleta', 'Palette'), f.paleta || tx('sin pintar', 'not painted')], [tx('Tiempo', 'Time'), f.ms >= 60000 ? durCrono(f.ms) : (SENC ? tx('sin contar (para contarlo, pulsa «Contar el tiempo» en «Más»)', 'not timed (to time it, tap «Time my work» in «More»)') : tx('sin contar (para contarlo, toca el reloj de arriba)', 'not timed (to time it, tap the clock at the top)'))]].map(([a, b]) => `<li><span>${esc(a)}</span> <b>${esc(b)}</b></li>`).join(''); };
    res();
    $('diario-g').onclick = () => {
      const T = tiempoDe(pat); if (T.desde) { T.ms = tiempoMs(T); T.desde = 0; T.ses = (T.ses || 0) + 1; guardar(); }
      const f = ficha(), L = leerDiario();
      L.unshift(Object.assign({ t: Date.now(), pag: COL.pagina, id: pat.id, nombre: pat.nombre, col: COL.nombre, obra: !!planObra(pat), nota: $('diario-nota').value.trim(), sello: $('diario-sello').checked }, f));
      try { localStorage.setItem(DIARIO, JSON.stringify(L.slice(0, 300))); $('diario-msg').textContent = tx('Guardado en el diario. Lo ves en «Mis dibujos».', 'Saved to the diary. You can see it in «My drawings».'); $('diario-nota').value = ''; }
      catch (e) { $('diario-msg').textContent = tx('No se ha podido guardar (¿memoria llena?).', 'Could not save (storage full?).'); res(); return; }
      res(); obraTerminada(pat, L[0]);
    };
  }
  // 6.3 · «Otro patrón parecido»: de la misma colección y libro, con la misma dificultad si se puede; el siguiente en la lista
  function parecido(pat) {
    const L = PATS.filter(p => (p.libro || 1) === (pat.libro || 1)), i = L.findIndex(p => p.id === pat.id); if (L.length < 2) return null;
    const nivel = p => p.nivel || p.dificultad || 0, orden = [...L.slice(i + 1), ...L.slice(0, Math.max(0, i))];
    return orden.find(p => nivel(p) === nivel(pat)) || orden[0] || null;
  }
  function irParecido(pat) { const q = parecido(pat); if (!q) return; location.hash = '#e/' + q.id + '/' + entrada(q); }
  // 6.3 · Al guardar en el diario, Terminar acaba: «Obra terminada» con la última foto, el sello, el tiempo y otro patrón para seguir
  async function obraTerminada(pat, d) {
    const sec = $('diario-tarj'); if (!sec || !d) return;
    const q = parecido(pat), fe = new Date(d.t).toLocaleDateString(tx('es-ES', 'en-GB'), { day: 'numeric', month: 'long', year: 'numeric' });
    let foto = null; try { if (typeof FOTOS !== 'undefined') { const F = await FOTOS.lista({ pag: COL.pagina, id: pat.id }); foto = F.length ? F[F.length - 1] : null; } } catch (e) { }
    let fin = $('fin-obra'); if (!fin) { sec.insertAdjacentHTML('beforebegin', '<section class="tarj fin-obra" id="fin-obra" tabindex="-1"></section>'); fin = $('fin-obra'); }
    fin.innerHTML = `<h2 style="margin-top:0">${tx('Obra terminada', 'Work finished')}</h2>
            ${foto ? `<img class="fin-foto" src="${URL.createObjectURL(foto.blob)}" alt="${esc(tx('Tu foto de', 'Your photo of') + ' ' + pat.nombre)}">` : `<p class="muted" style="margin:0 0 8px">${tx('Sin foto todavía: hazle una en «Tu dibujo en fotos».', 'No photo yet: take one in «Your drawing in photos».')}</p>`}
            <ul class="diario-res">${[[tx('Fecha', 'Date'), fe], [tx('Tiempo', 'Time'), d.ms >= 60000 ? durCrono(d.ms) : tx('sin contar', 'not timed')], [tx('Papel', 'Paper'), d.papel || '—'], [tx('Paleta', 'Palette'), d.paleta || '—'], [tx('Sello del estudio', 'Studio stamp'), d.sello ? tx('Sí', 'Yes') : tx('No', 'No')]].map(([a, b]) => `<li><span>${esc(a)}</span> <b>${esc(b)}</b></li>`).join('')}</ul>
            ${d.nota ? `<p style="margin:8px 0 0">${esc(d.nota)}</p>` : ''}
            <div class="ops mt">${q ? `<button type="button" class="prim" id="fin-otro">${tx('Otro patrón parecido', 'Another similar pattern')}: ${esc(q.nombre)} ›</button>` : ''}<a class="btn" href="index.html#mis">${tx('Ver en «Mis dibujos»', 'See in «My drawings»')}</a></div>`;
    const b = $('fin-otro'); if (b) b.onclick = () => irParecido(pat);
    fin.focus({ preventScroll: true }); fin.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  // ===== 6.7 · Descargas: todos los archivos del dibujo en un solo sitio =====
  // Un botón en la cabecera abre la lista, agrupada por para qué sirve. Cada archivo se sigue haciendo en su etapa (con sus opciones);
  // al tocarlo, la app va a esa etapa y pestaña y deja el botón a la vista, marcado.
  const DESCARGAS = () => [
    [tx('Para calcar', 'To trace'), [['papel', 'pestPapel', 'plantilla', '#pdf', tx('Plantilla a tamaño real (PDF)', 'Full-size template (PDF)')], ['papel', 'pestPapel', 'plantilla', '#pdf-pr', tx('Hoja de práctica (A4)', 'Practice sheet (A4)')], ['papel', 'pestPapel', 'plantilla', '#svg-las', tx('Corte láser del papel entero (SVG)', 'Laser cut of the whole sheet (SVG)')]]],
    [tx('Para la Cricut', 'For the Cricut'), [['cricut', 'pestCricut', 'cricut', '#cri-svg', tx('SVG para Design Space', 'SVG for Design Space')], ['cricut', 'pestCricut', 'cricut', '#cri-prueba', tx('Prueba de escala (5 cm)', 'Scale test (5 cm)')], ['cricut', 'pestCricut', 'marca', '#marca-tarj', tx('Marcapáginas calado', 'Cut-out bookmark')]]],
    [tx('Para trabajar sin la pantalla', 'To work without the screen'), [['*cuaderno', '', '', '', tx('Cuaderno del dibujo: lo decidido, los pasos y la paleta (A4, para imprimir o guardar en PDF)', 'Drawing notebook: choices, steps and palette (A4, to print or save as PDF)')]]],
    [tx('Para pintar', 'To paint'), [['colorear', 'pestPintar', 'mas', '#tarj-img', tx('Imagen con tus colores (PNG o JPG)', 'Image in your colours (PNG or JPG)')]]],
    [tx('Para enmarcar', 'To frame'), [['obra', 'pestObra', 'exportar', '#ob-pdf', tx('Plantilla de la obra (PDF)', 'Artwork template (PDF)')], ['obra', 'pestObra', 'exportar', '#ob-fin', tx('Obra terminada, solo las líneas (PDF)', 'Finished work, lines only (PDF)')], ['obra', 'pestObra', 'exportar', 'h2:Cartela', tx('Cartela y ficha de la obra (PDF)', 'Label and sheet (PDF)')]]],
    [tx('Para vender', 'To sell'), [['obra', 'pestObra', 'exportar', '#etsy-tarj', tx('Paquete para Etsy (ZIP)', 'Etsy pack (ZIP)')], ['obra', 'pestObra', 'exportar', '#cert-tarj', tx('Certificado de autenticidad (PDF)', 'Certificate of authenticity (PDF)')], ['obra', 'pestObra', 'exportar', '#est-tarj', tx('Plantillas de estarcido (ZIP)', 'Stencils (ZIP)')]]]];
  // ===== 7.0 · Cuaderno del dibujo (punto 21): lo decidido en Empezar, los pasos en miniatura con su texto y la paleta, en hojas A4
  // para trabajar sin la pantalla. Se abre como una página para imprimir; «Guardar como PDF» del diálogo de imprimir lo deja en PDF.
  function cuaderno(pat) {
    const st = PP(pat.id), M = medidasPieza(pat), L = deLibro(pat), N = [];
    const fil = (a, b) => b ? `<li><span>${esc(a)}</span><b>${esc(b)}</b></li>` : '';
    const cmWH = (w, h) => `${String(+w.toFixed(1)).replace('.', ',')} × ${String(+h.toFixed(1)).replace('.', ',')} cm`;
    const decide = [fil(tx('Papel', 'Paper'), M && M.ok ? `${nombrePapel(M)} · ${cmWH(M.w, M.h)}` : ''), fil(tx('Margen', 'Margin'), M && M.ok ? cm(M.m) : ''),
      fil(tx('Pieza', 'Tile'), M && M.ok ? tamTxt(pat, M.R, tx('radio de la pieza ', 'tile radius ')) : ''), fil(tx('Terminada como', 'Finished as'), pat.cintaTrazado || cintaDoble(pat) ? (st.acabado === 'lazo' ? tx('lazo (cinta entrelazada)', 'interlace') : tx('alicatado', 'tilework')) : ''),
      fil(tx('Papel y línea', 'Paper and line'), tx(...PAPELES_COL[papelDe(pat)].slice(0, 2)) + ' · ' + tx(...LINEAS_COL[lineaDe(pat)].slice(0, 2)).toLowerCase())].join('');
    if (L && L.id !== 'lazo8') { const PS = L.pasos || []; PS.forEach((q, i) => { let svg = ''; try { svg = LIBRO.PATRONES.dibujarPaso(L, i + 1, LIBRO.renderLazo, PS); } catch (e) { } N.push([i + 1, q.h, q.t, svg]); }); }
    else if (!L && pat.pasos) pat.pasos.forEach((q, i) => { let c = ''; try { c = q.rep ? mosaico(pat, pat.vistaRep, { bordes: true, resaltar: true }) : capas(pat, i, { lapiz: true }); } catch (e) { } N.push([i + 1, q.h || tx(`Paso ${i + 1}`, `Step ${i + 1}`), q.txt, c ? `<svg class="dib" viewBox="${vb(q.rep ? pat.vistaRep : suelto(pat) ? 1.17 : pat.vista)}" aria-hidden="true">${c}</svg>` : '']); });
    const cols = [...new Set(Object.values(st.colores || {}))].filter(Boolean);
    const pal = cols.map(h => { let n = ''; try { n = ACUARELA.nombreLibre ? ACUARELA.nombreLibre(h, cols) : ''; } catch (e) { } return `<li><i style="background:${h}"></i><span>${esc(n || h)}</span><b>${tx('claridad', 'value')} ${ACUARELA.n9 ? ACUARELA.n9(h) : ''}</b></li>`; }).join('');
    { const v = $('cuaderno'); if (v) v.remove(); }
    document.body.insertAdjacentHTML('beforeend', `<div class="cuaderno" id="cuaderno" role="dialog" aria-modal="true" aria-labelledby="cq-t">
      <div class="cq-barra"><button type="button" class="prim" id="cq-imp">${tx('Imprimir o guardar en PDF', 'Print or save as PDF')}</button><button type="button" id="cq-x">${tx('Cerrar', 'Close')}</button></div>
      <article class="cq-hoja"><h1 id="cq-t">${esc(pat.nombre)}</h1><p class="cq-sub">${esc(COL.nombre)} · ${esc(pat.lugar)}, ${esc(pat.ciudad)} · ${tx('Cuaderno del dibujo', 'Drawing notebook')}</p>
        <section><h2>${tx('Lo decidido en Empezar', 'What you chose in Start')}</h2><ul class="medidas cq-med">${decide}</ul></section>
        ${pal ? `<section><h2>${tx('Tu paleta', 'Your palette')}</h2><ul class="cq-pal">${pal}</ul></section>` : ''}
        <section><h2>${tx('Los pasos', 'The steps')}</h2>${N.length ? `<ol class="cq-pasos">${N.map(([n, h, t, svg]) => `<li class="cq-paso"><div class="cq-dib">${svg}</div><div><b>${n} · ${esc(h || '')}</b><p>${esc(t || '')}</p></div></li>`).join('')}</ol>` : `<p class="muted">${tx('Este dibujo no tiene pasos con dibujo para el cuaderno.', 'This drawing has no illustrated steps for the notebook.')}</p>`}</section>
        <p class="cq-pie">Mosaicos · © 2026 Carlos Moreno Otto</p></article></div>`);
    const c = $('cuaderno'), cerrar = () => { document.body.classList.remove('cq-imprimir'); c.remove(); const b = $('desc-b'); if (b) b.focus(); };
    $('cq-x').onclick = cerrar; $('cq-imp').onclick = () => { document.body.classList.add('cq-imprimir'); window.print(); setTimeout(() => document.body.classList.remove('cq-imprimir'), 500); }; c.addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });
    $('cq-imp').focus();
  }
  function buscarDesc(sel) {
    if (sel.startsWith('h2:')) { const t = sel.slice(3); return [...document.querySelectorAll('#etapa h2, #etapa summary')].find(h => h.textContent.includes(t)); }
    return $(sel.slice(1));
  }
  function descargas(pat) {
    { const v = $('desc-b'); if (v) v.remove(); }
    const ancla = $('crono') || $('btn-casa') || $('btn-glo') || $('btn-ajustes'); if (!ancla) return;
    ancla.insertAdjacentHTML('beforebegin', `<button type="button" class="redondo desc-b" id="desc-b" aria-haspopup="dialog" aria-label="${tx('Descargas', 'Downloads')}" title="${tx('Descargas', 'Downloads')}"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/></svg></button>`);
    $('desc-b').onclick = () => {
      let d = $('dlg-desc'); if (d) d.remove();
      document.body.insertAdjacentHTML('beforeend', `<div class="dlg" id="dlg-desc" role="dialog" aria-modal="true" aria-labelledby="desc-t"><div class="hoja"><button class="x" id="desc-x" aria-label="${tx('Cerrar', 'Close')}">✕</button>
        <h2 id="desc-t">${tx('Descargas', 'Downloads')}</h2><p class="muted" style="margin-top:0">${tx('Todos los archivos de este dibujo. Al tocar uno, vas a su sitio, con sus opciones.', 'All the files of this drawing. Tap one to go to its place, with its options.')}</p>
        ${DESCARGAS().map(([g, L]) => `<h3>${esc(g)}</h3><ul class="desc-l">${L.map((x, i) => `<li><button type="button" data-desc="${esc(JSON.stringify(x.slice(0, 4)))}"><span>${esc(x[4])}</span><span aria-hidden="true">›</span></button></li>`).join('')}</ul>`).join('')}</div></div>`);
      d = $('dlg-desc'); const cerrar = () => { d.remove(); const b = (SENC && $('v8-mas')) || $('desc-b'); if (b) b.focus(); };
      $('desc-x').onclick = cerrar; d.addEventListener('click', e => { if (e.target === d) cerrar(); });
      d.addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });
      d.querySelectorAll('[data-desc]').forEach(b => b.onclick = () => {
        const [et, clave, pest, sel] = JSON.parse(b.dataset.desc); d.remove();
        if (et === '*cuaderno') { cuaderno(pat); return; }
        EST[clave] = pest; if (et === 'obra') EST.pestTerminar = pest; guardar();   /* Terminar (una pieza) guarda su pestaña aparte */
        history.replaceState(null, '', '#e/' + pat.id + '/' + et); verEstrella(pat, et);
        requestAnimationFrame(() => { const t = buscarDesc(sel); if (!t) return; const det = t.closest('details'); if (det) det.open = true;
          t.scrollIntoView({ block: 'center', behavior: REDUCIR.matches ? 'auto' : 'smooth' }); t.classList.add('desc-marca'); setTimeout(() => t.classList.remove('desc-marca'), 2600);
          const f = t.matches('button, a') ? t : t.querySelector('button, summary'); if (f) f.focus({ preventScroll: true }); });
      });
      d.querySelector('[data-desc]').focus();
    };
  }
  function rematarEtapa(pat, etapa, ET, etSel) {
    queHaces(pat, etapa === 'teselar' ? 'teselar' : etapa); navViejas(); pieEtapa(pat, etSel || etapa, ET); pasosObraArriba(pat, etapa); cronometro(pat, etapa); descargas(pat); pulirEtapa(pat, etapa);
    // 6.2 · Terminar (una pieza): «Tu dibujo en fotos» es lo que pide la etapa: abierto y antes de la invitación a la obra
    aplicarPapelTinta(pat);   // 7.0
    if (etapa === 'obra' && !planObra(pat)) { const ft = $('fotos-tarj'), d = ft && ft.querySelector('details.plegable'), pu = $('ob-propuesta'); if (d) d.open = true; if (ft && pu && pu.parentElement === ft.parentElement) ft.after(pu); }
  }
