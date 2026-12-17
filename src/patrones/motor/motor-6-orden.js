  // ===== 6.0 · Orden de las etapas =====
  // Todas las etapas con el mismo esqueleto: el dibujo a la izquierda (arriba en el móvil); a la derecha, una frase con lo que se
  // hace en la etapa, la acción principal, como mucho cuatro pestañas y el pie común «‹ Anterior · ☐ Hecho · Siguiente ›».
  // Las decisiones van todas en «1 · Empezar» (pieza u obra, papel, alicatado o lazo y, en una obra, el marco). La última etapa
  // es «Terminar» con una pieza y «Enmarcar» con una obra; los doce pasos de la obra salen arriba, en cada etapa los suyos.
  const NOMBRE_ET = { proyecto: ['Empezar', 'Start'], trazar: ['Trazar', 'Draw'], teselar: ['Teselar', 'Tile'], papel: ['Calcar', 'Transfer'], colorear: ['Pintar', 'Paint'] };
  const nombreEtapa = (k, pat) => k === 'obra' ? (pat && planObra(pat) ? tx('Enmarcar', 'Frame') : tx('Terminar', 'Finish')) : tx(...NOMBRE_ET[k]);
  const QUE_HACES = {
    proyecto: ['Decide qué vas a hacer, en qué papel y cómo la vas a terminar. Las demás etapas usan lo que elijas aquí.', 'Decide what you will make, on which paper and how you will finish it. The other stages use what you choose here.'],
    trazar: ['Dibuja el patrón con regla y compás, paso a paso.', 'Draw the pattern with ruler and compass, step by step.'],
    teselar: ['Repite la pieza con papel vegetal hasta formar el mosaico.', 'Repeat the piece with tracing paper until it forms the mosaic.'],
    papel: ['Pasa el dibujo a la hoja buena: imprime la plantilla y cálcala.', 'Move the drawing to the good sheet: print the template and trace it.'],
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
    panel.insertAdjacentHTML('afterbegin', `<p class="que-haces" id="que-haces">${esc(tx(...QUE_HACES[k]))}</p>`);
  }
  // Los botones de avanzar que tenía cada etapa (cada uno distinto) se quedan ocultos: los sustituye el pie común
  function navViejas() {
    ['cc-nav', 'ts-ant', 'ts-sig', 'pp-sig', 'ob-sig', 'a-papel'].forEach(id => { const e = id === 'cc-nav' ? $('etapa').querySelector('.cc-nav') : $(id); if (e) { e.hidden = true; e.classList.add('nav-vieja'); } });
    // Calcar: «Lo he dibujado en papel» pasa a ser el «Hecho» del pie
    const h = $('hecho'), f = h && h.closest('label'); if (f) { f.hidden = true; f.classList.add('nav-vieja'); }
    const ap = $('a-papel'), op = ap && ap.parentElement; if (op && ![...op.children].some(x => !x.hidden)) op.hidden = true;
  }
  function pieEtapa(pat, etapa, ET) {
    const i = ET.findIndex(([k]) => k === etapa), ant = ET[i - 1], sig = ET[i + 1], s = EST.p[pat.id] = EST.p[pat.id] || {};
    const marcado = etapa === 'papel' ? !!s.enPapel || hechoEt(pat, 'papel') : etapa === 'trazar' ? !!s.trazada || hechoEt(pat, 'trazar') : hechoEt(pat, etapa);
    const nav = document.createElement('nav');
    nav.className = 'pie-etapa'; nav.id = 'pie-etapa'; nav.setAttribute('aria-label', tx('Etapas: anterior y siguiente', 'Stages: previous and next'));
    nav.innerHTML = `${ant ? `<button type="button" id="pie-ant" data-ir="${ant[0]}">‹ ${esc(tx('Anterior', 'Back'))}<span class="pie-nom">: ${esc(nombreEtapa(ant[0], pat))}</span></button>` : '<span></span>'}
      <label class="fila pie-hecho"><input type="checkbox" id="pie-hecho"${marcado ? ' checked' : ''}> ${esc(tx('Hecho', 'Done'))}<span class="sr-only">: ${esc(nombreEtapa(etapa, pat))}</span></label>
      ${sig ? `<button type="button" class="prim" id="pie-sig" data-ir="${sig[0]}">${esc(tx('Siguiente', 'Next'))}<span class="pie-nom">: ${esc(nombreEtapa(sig[0], pat))}</span> ›</button>` : '<span></span>'}`;
    $('etapa').after(nav);
    nav.onclick = e => { const b = e.target.closest('[data-ir]'); if (!b) return; history.replaceState(null, '', '#e/' + pat.id + '/' + b.dataset.ir); verEstrella(pat, b.dataset.ir); scrollTo(0, 0); const t = $('et-' + b.dataset.ir); if (t) t.focus({ preventScroll: true }); };
    $('pie-hecho').onchange = e => {
      const v = e.target.checked; s.hechoEt = s.hechoEt || {}; if (v) s.hechoEt[etapa] = 1; else delete s.hechoEt[etapa];
      if (etapa === 'papel') { s.enPapel = v; const h = $('hecho'); if (h) h.checked = v; }
      if (etapa === 'trazar' && !v) delete s.trazada;
      guardar();
      const b = $('et-' + etapa); if (b) { const n = b.querySelector('.n'); if (n) n.textContent = v ? '✓' : String(i + 1); b.classList.toggle('hecha', v); }
      anunciar(v ? tx(`«${nombreEtapa(etapa, pat)}» hecha.`, `«${nombreEtapa(etapa, pat)}» done.`) : tx(`«${nombreEtapa(etapa, pat)}» sin hacer.`, `«${nombreEtapa(etapa, pat)}» not done.`));
    };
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
    if (!pat.cintaTrazado || $('acabado-emp')) return;
    const st = PP(pat.id), ac = st.acabado === 'lazo' ? 'lazo' : 'alicatado';
    const plan = $('plan-tarj'); if (!plan) return;
    plan.insertAdjacentHTML('afterend', `<section class="tarj" id="acabado-emp"><h2 style="margin-top:0" id="acabado-h">${tx('¿Cómo la quieres terminar?', 'How do you want to finish it?')}</h2>
            <div class="ops" role="group" aria-labelledby="acabado-h" id="acabado-ops">${[['alicatado', tx('Alicatado', 'Tilework'), tx('piezas de colores', 'coloured pieces')], ['lazo', tx('Lazo', 'Interlace'), tx('cinta entrelazada', 'woven strap')]].map(([v, t, d]) => `<button type="button" data-acabado="${v}" aria-pressed="${v === ac}">${t}<span class="muted"> · ${d}</span></button>`).join('')}</div>
            <p class="muted" style="margin:8px 0 0">${tx('Con lazo, Trazar lleva dos pasos más: dar ancho a la cinta y entrelazarla.', 'With interlace, Draw has two more steps: giving the strap its width and weaving it.')}</p></section>`);
    $('acabado-ops').onclick = e => {
      const b = e.target.closest('[data-acabado]'); if (!b) return;
      st.acabado = b.dataset.acabado;
      if (st.acabado === 'lazo' && !pat.rep) { st.plantilla = 'cinta'; EST.pestPapel = 'plantilla'; } else if (st.plantilla === 'cinta') st.plantilla = 'dibujo';
      guardar(); $('acabado-ops').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      anunciar(st.acabado === 'lazo' ? tx('Se terminará como lazo.', 'It will be finished as interlace.') : tx('Se terminará como alicatado.', 'It will be finished as tilework.'));
    };
  }
  // Con una obra: arriba, los doce pasos (cuántos van) y, debajo, los de esta etapa para marcarlos aquí mismo
  function pasosObraArriba(pat, etapa) {
    const pr = $('prog'); if (!pr || !planObra(pat)) return;
    const st = PP(pat.id), hecho = st.camino = st.camino || {};
    const pinta = () => {
      const n = CAMINO.filter(c => hecho[c[0]]).length, aqui = CAMINO.filter(c => CAMINO_ET[c[0]] === etapa), sig = CAMINO.find(c => !hecho[c[0]]);
      pr.innerHTML = `<span class="ob-arriba-t" id="ob-arriba-t">${esc(n === CAMINO.length ? tx('¡Obra terminada! Los doce pasos hechos.', 'Work finished! All twelve steps done.') : tx(`Tu obra: ${n} de ${CAMINO.length} pasos hechos`, `Your work: ${n} of ${CAMINO.length} steps done`) + (sig ? tx(` · ahora: ${sig[1]}`, ` · now: ${sig[2]}`) : ''))}</span>
        <progress max="${CAMINO.length}" value="${n}" aria-labelledby="ob-arriba-t"></progress>
        ${aqui.length ? `<ul class="ob-arriba-l" aria-label="${esc(tx('Pasos de la obra en esta etapa', 'Steps of the work in this stage'))}">${aqui.map(c => `<li><label class="fila"><input type="checkbox" data-cm="${c[0]}"${hecho[c[0]] ? ' checked' : ''}> <span><b>${esc(tx(c[1], c[2]))}</b> <span class="muted">${esc(tx(c[3], c[4]))}</span></span></label></li>`).join('')}</ul>` : ''}`;
    };
    pr.classList.add('ob-arriba'); pr.removeAttribute('role'); pinta();
    pr.onchange = e => { const c = e.target.closest('[data-cm]'); if (!c) return; if (c.checked) hecho[c.dataset.cm] = new Date().toISOString().slice(0, 10); else delete hecho[c.dataset.cm]; guardar(); pinta(); const v = pr.querySelector(`[data-cm="${c.dataset.cm}"]`); if (v) v.focus(); anunciar($('ob-arriba-t').textContent); };
  }
  // Terminar (una pieza): en vez de la «Propuesta de cuadro», una línea para pasar a una obra (se elige en «1 · Empezar»)
  function terminarPieza(pat) {
    const pu = $('ob-propuesta'); if (!pu) return;
    pu.innerHTML = `<p style="margin:0">${tx('¿Quieres hacer un cuadro con este patrón? Elige «Una obra para colgar» en «1 · Empezar»: esta etapa pasará a ser «Enmarcar».', 'Want to make a framed work with this pattern? Choose «An artwork to hang» in «1 · Start»: this stage will become «Frame».')}</p>
            <div class="ops mt"><button type="button" id="ob-plan">${tx('Hacer una obra para colgar', 'Make an artwork to hang')} ›</button></div>`;
    $('ob-plan').onclick = () => abrirPlanObra(pat);
  }
  function ordenarEtapa(pat, etapa, ET) {
    if (etapa === 'colorear') pintarEnMas();
    if (etapa === 'proyecto') acabadoEnEmpezar(pat);
    if (etapa === 'obra' && !planObra(pat)) terminarPieza(pat);
  }
  function rematarEtapa(pat, etapa, ET) {
    queHaces(pat, etapa); navViejas(); pieEtapa(pat, etapa, ET); pasosObraArriba(pat, etapa);
  }
