  // ===== 8.0 · Pantallas sencillas: una pantalla, una cosa =====
  // Carlos (25-12-2026): «veo todo muy desordenado y caótico», dentro de un patrón. No se quita ninguna función: cambia dónde está.
  //  · Cuatro pasos arriba: Empezar · Trazar · Pasar al papel · Pintar (listaEtapas, en motor-1). Calcar y Cricut son las dos
  //    respuestas a una pregunta del tercero («¿Cómo lo pasas a la hoja buena?»), con una tercera: «Ya está en la hoja buena».
  //  · Las pestañas de cada etapa no se ven (.pp-pest oculta): se abre siempre la primera y las demás se piden en «Más».
  //    Al abrir una, arriba sale «‹ Volver» con su nombre.
  //  · Terminar (o Enmarcar) y «Repetir la pieza» quedan fuera del camino: en «Más», y también con su «‹ Volver».
  //  · En la cabecera, un solo botón «Más» (con su nombre) en lugar de descargas, reloj, casa, glosario y ajustes: los abre él.
  // Es una capa sobre las etapas de siempre: no cambia lo que se guarda (solo añade «paso3» a cada dibujo) y con
  // «Pantallas completas» en Ajustes (localStorage «mosaicos-vista» = «completa») todo vuelve a ser como en la 7.3.
  const SENC_PEST = ['pestPintar', 'pestPapel', 'pestCricut', 'pestProyecto', 'pestProyectoObra', 'pestTeselar', 'pestObra', 'pestTerminar'];
  // Al cambiar de paso con los botones de arriba o con el pie se empieza por lo principal de cada etapa, no por la última pestaña abierta
  const sencOlvida = () => { SENC_PEST.forEach(k => { if (EST[k] != null) EST[k] = null; }); };
  if (SENC) sencOlvida();
  // A dónde lleva «Pasar al papel»: a la Cricut si es lo que se eligió la última vez en este dibujo
  function sencDestino(pat, k) {
    if (!SENC) return k;
    sencOlvida();
    return k === 'papel' && (EST.p[pat.id] || {}).paso3 === 'cricut' ? 'cricut' : k;
  }
  let sencAhora = null, sencDesde = 'colorear';
  function sencSale() { sencAhora = null; document.documentElement.classList.remove('v8-pat'); const b = $('v8-mas'); if (b) b.hidden = true; }
  addEventListener('hashchange', () => { if (SENC && !/^#e\//.test(location.hash)) sencSale(); });
  const sencIr = (pat, et) => { history.replaceState(null, '', '#e/' + pat.id + '/' + et); verEstrella(pat, et); };
  const sencPanel = () => { const e = $('etapa'); return e && e.querySelector('.panel'); };
  const sencTabs = () => { const p = sencPanel(); return p ? [...p.querySelectorAll(':scope > .pp-pest [data-pp]')] : []; };
  const SENC_ICO = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg>';

  function sencEtapa(pat, etapa) {
    sencAhora = { pat, etapa }; document.documentElement.classList.add('v8-pat');
    if (['proyecto', 'trazar', 'papel', 'cricut', 'colorear'].includes(etapa)) sencDesde = etapa;
    // El botón «Más» de la cabecera (uno para las tres páginas: se pone aquí, no en cada plantilla)
    let b = $('v8-mas');
    if (!b) { const ancla = $('btn-ajustes'); if (ancla) { ancla.insertAdjacentHTML('afterend', `<button type="button" class="v8-mas" id="v8-mas" aria-haspopup="dialog">${SENC_ICO}<span>${tx('Más', 'More')}</span></button>`); b = $('v8-mas'); } }
    if (b) { b.hidden = false; b.onclick = () => sencMas(); }
    if (etapa === 'papel' || etapa === 'cricut') sencComo(pat, etapa);
    if (etapa === 'proyecto') sencEmpezar(pat);
    if (etapa === 'trazar') sencTrazar();
    { const f = $('pie-fin'), ph = $('pie-hecho'); if (f && ph) f.onclick = () => { ph.checked = !ph.checked; ph.dispatchEvent(new Event('change', { bubbles: true })); if (ph.checked) { sencTodoHecho(pat); sencFin(pat); } else { const a = $('v8-fin'); if (a) a.remove(); } }; }
    // 8.1 · Con marco, la barra «Tu obra: n de 12 tareas» va en la columna de los mandos: encima del dibujo le quitaba 60 px de alto
    { const pr = $('prog'), pn = sencPanel(); if (pr && pn && pr.classList.contains('ob-arriba') && pr.parentNode !== pn) pn.prepend(pr); }
    sencFuera(); sencMedir();
  }
  document.addEventListener('mosaicos-pestana', () => { if (SENC && sencAhora) { sencFuera(); sencMedir(); } });

  // «‹ Volver» y el nombre de lo que se mira, cuando no es lo principal del paso: otra pestaña, «Repetir la pieza» o Terminar
  function sencFuera() {
    const panel = sencPanel(); if (!panel || !sencAhora) return;
    const { pat, etapa } = sencAhora, T = sencTabs(), act = T.find(x => x.getAttribute('aria-selected') === 'true'), prim = T[0];
    const enSec = !!(act && prim && act !== prim), fuera = etapa === 'teselar' ? 'trazar' : etapa === 'obra' ? sencDesde : null;
    const viejo = $('v8-fuera'), teniaFoco = viejo && viejo.contains(document.activeElement); if (viejo) viejo.remove();
    panel.classList.toggle('v8-sec', enSec);
    const et = $('etapa');
    if (!enSec && !fuera) { if (et && !$(et.getAttribute('aria-labelledby'))) et.setAttribute('aria-labelledby', 'et-' + (etapa === 'cricut' ? 'papel' : etapa)); return; }
    const tit = fuera ? nombreEtapa(etapa, pat) + (act && T.length > 1 ? ' · ' + act.textContent : '') : act.textContent;
    const vuelve = nombrePaso((fuera || etapa) === 'cricut' ? 'papel' : (fuera || etapa), pat);   /* 8.1: el nombre del paso («Pasar al papel»), no «Calcar» ni «Cricut» */
    panel.insertAdjacentHTML('afterbegin', `<div class="v8-fuera" id="v8-fuera"><button type="button" class="v8-volver" id="v8-volver"><span aria-hidden="true">‹</span><span class="sr-only">${tx('Volver a', 'Back to')} </span>${esc(vuelve)}</button><h2 id="v8-fuera-t" tabindex="-1">${esc(tit)}</h2></div>`);
    if (fuera && et) et.setAttribute('aria-labelledby', 'v8-fuera-t');
    $('v8-volver').onclick = () => {
      if (fuera) { sencOlvida(); sencIr(pat, fuera); const s = main.querySelector('.etapas [aria-selected="true"]'); if (s) s.focus({ preventScroll: true }); scrollTo(0, 0); }
      else { prim.click(); const m = $('v8-mas'); if (m) m.focus({ preventScroll: true }); }
    };
    if (teniaFoco) $('v8-volver').focus({ preventScroll: true });
  }

  // ===== 8.1 · Arreglos de la auditoría de la 8.0 =====
  // «Terminado» deja hechos los cuatro pasos: quien llega hasta ahí con «Siguiente» (que no marca nada) veía «Dibujo terminado» aquí
  // y «2 de 4 · Sigue: Trazar» en «Mis dibujos». Al desmarcarlo solo se desmarca Pintar.
  function sencTodoHecho(pat) { ['proyecto', 'trazar', 'papel'].forEach(k => sencHecho(pat, k, true)); }
  // 8.2 · Un paso, hecho o sin hacer, en todos los sitios donde se apunta. Lo pone «Siguiente» al dejar el paso (antes solo Empezar se marcaba
  // así y «Mis dibujos» decía «2 de 4 · Sigue: Trazar» tras recorrerlo todo); se quita, o se pone a mano, en «Más».
  const sencPasoDe = k => k === 'teselar' ? 'trazar' : k === 'cricut' ? 'papel' : k;
  function sencHecho(pat, k, v) {
    k = sencPasoDe(k); if (!['proyecto', 'trazar', 'papel', 'colorear'].includes(k)) return;
    const s = EST.p[pat.id] = EST.p[pat.id] || {}; s.hechoEt = s.hechoEt || {}; if (v) s.hechoEt[k] = 1; else delete s.hechoEt[k];
    if (k === 'papel') { s.enPapel = !!v; if (!v) delete s.hechoEt.cricut; } if (k === 'trazar') { if (v) s.trazada = true; else delete s.trazada; }
    if (COL.deMosaicos && (k === 'trazar' || k === 'papel')) try { const HK = 'mosaicos-hecho-v1', H = JSON.parse(localStorage.getItem(HK) || '{}') || {}, q = k === 'trazar' ? 't' : 'p'; H[pat.id] = H[pat.id] || {}; if (v) H[pat.id][q] = true; else delete H[pat.id][q]; localStorage.setItem(HK, JSON.stringify(H)); } catch (e) { }
    guardar();
    const b = $('et-' + k), n = b && b.querySelector('.n'); if (b) { b.classList.toggle('hecha', !!v); if (n) n.textContent = v ? '✓' : numEtapa(listaEtapas(pat), k); }
    const ph = $('pie-hecho'); if (ph && sencAhora && sencPasoDe(sencAhora.etapa) === k) ph.checked = !!v;
  }
  // Trazar: «Pantalla completa», junto al dibujo (estaba al final del texto, fuera de la vista) y las medidas del paso, dentro del paso
  function sencTrazar() {
    const b = $('tz-taller'), lz = $('lz'), m = $('med-paso'), ck = $('stepok') || $('comprueba');
    if (b && lz) { b.classList.add('v8-tz'); b.setAttribute('aria-label', tx('Pantalla completa', 'Full screen')); const s = b.querySelector('svg'); b.innerHTML = (s ? s.outerHTML : '') + `<span>${tx('Pantalla completa', 'Full screen')}</span>`; lz.appendChild(b); }
    if (m && ck) { m.classList.add('v8-med'); ck.before(m); }
  }
  // Mientras quedan pasos del trazado, el botón del pie (que sale de Trazar) no es verde: solo lo es «Siguiente ›». En el último, solo queda el del pie
  function sencUltimo(fin) { document.documentElement.classList.toggle('v8-quedan', !fin); document.documentElement.classList.toggle('v8-ultimo', !!fin); if (sencAhora) requestAnimationFrame(sencMedir); }
  // Pintar: el consejo de los primeros colores se va al cambiarlos; «Contraste», solo si los colores del dibujo son casi iguales de claros
  function sencPintado(st) {
    if (!SENC) return; const m = $('col-msg'); if (m && m.dataset.inicial && JSON.stringify(st.colores) !== st.colorAuto) { m.textContent = ''; delete m.dataset.inicial; }
    const b = $('ver-con'), d = $('dib'); if (!b || !d) return;
    const L = [...new Set(Object.values(st.colores || {}))].map(h => ACUARELA.claridad(h)), poco = L.length > 1 && Math.max(...L) - Math.min(...L) < 22;
    b.hidden = !poco; if (!poco && b.getAttribute('aria-pressed') === 'true') { b.setAttribute('aria-pressed', 'false'); d.classList.remove('v8-con'); }
  }
  function sencPintar(st) {
    // Los botones redondos, con su nombre (donde cabe)
    for (const [id, t] of [['desh', tx('Deshacer', 'Undo')], ['ver-gris', tx('En grises', 'Greyscale')], ['ver-num', tx('Números', 'Numbers')]]) { const b = $(id); if (b && !b.querySelector('.rd-t')) { b.classList.add('con-t'); b.insertAdjacentHTML('beforeend', `<span class="rd-t" aria-hidden="true">${t}</span>`); } }
    const n = $('ver-num');
    if (n && !$('ver-con')) { n.insertAdjacentHTML('afterend', `<button type="button" class="redondo con-t" id="ver-con" aria-pressed="false" aria-label="${tx('Contraste: separar en la pantalla los tonos parecidos', 'Contrast: tell similar tones apart on the screen')}" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18 12 5l8 13Z"/><path d="M12 5v13h8Z" fill="currentColor"/></svg><span class="rd-t" aria-hidden="true">${tx('Contraste', 'Contrast')}</span></button>`);
      $('ver-con').onclick = () => { const b = $('ver-con'), v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(v)); $('dib').classList.toggle('v8-con', v); anunciar(v ? tx('Con más contraste, solo en la pantalla: los colores no cambian.', 'More contrast, on the screen only: the colours do not change.') : tx('Contraste normal.', 'Normal contrast.')); }; }
    // Lo de pintar de verdad, a la vista (estaba solo en «Más»)
    const pal = $('paletas'), sec = pal && pal.closest('section.tarj');
    if (sec && !$('v8-acu')) { sec.insertAdjacentHTML('beforebegin', `<button type="button" class="v8-acu" id="v8-acu"><span><b>${tx('Pintarlo con acuarela', 'Paint it in watercolour')}</b><small>${tx('Cuánta mezcla, qué pincel y en qué orden', 'How much mix, which brush and in what order')}</small></span><span aria-hidden="true">›</span></button>`);
      $('v8-acu').onclick = () => { const x = $('pp-t-plan'); if (!x) return; x.click(); const v = $('v8-volver'); if (v) v.focus({ preventScroll: true }); scrollTo(0, 0); }; }
    sencPintado(st);
  }
  // El último paso de Trazar lleva a «Pasar al papel»; «Repetir la pieza» (que está en «Más») se ofrece debajo, para quien dibujó una sola
  function sencRepNota(pat, ver) {
    const f = $('fila-hecho'), v = $('v8-rep'); if (!ver || !f || suelto(pat)) { if (v) v.remove(); return; }
    if (v) return;
    f.insertAdjacentHTML('afterend', `<div class="v8-rep" id="v8-rep"><p class="muted">${tx('¿Has dibujado una sola pieza? Antes de seguir, repítela con papel vegetal.', 'Did you draw a single tile? Before going on, repeat it with tracing paper.')}</p><div class="ops"><button type="button" id="v8-rep-b">${esc(nombreEtapa('teselar', pat))} ›</button></div></div>`);
    $('v8-rep-b').onclick = () => { sencIr(pat, 'teselar'); const x = $('v8-volver'); if (x) x.focus({ preventScroll: true }); scrollTo(0, 0); };
  }
  // El pie fijo no tapa nada:
  //  · su alto va a --v8-pie (scroll-padding-bottom): el foco del teclado y lo que se trae a la vista quedan por encima de él;
  //  · en dos columnas (iPad apaisado y ordenador), si el dibujo de la izquierda no cabe entre su sitio y el pie, se encoge lo justo
  //    (--v8-libre). Antes, al abrir Empezar o «Pasar al papel», el pie tapaba la quinta parte de abajo de la hoja.
  function sencMedir() {
    const R = document.documentElement, pie = $('pie-etapa'), fijo = !!pie && getComputedStyle(pie).position === 'sticky';
    R.style.setProperty('--v8-pie', (fijo ? pie.offsetHeight : 0) + 'px');
    R.classList.remove('v8-libre');
    const cz = main.querySelector('.cz'), lz = cz && cz.querySelector(':scope > .lienzo'); if (!fijo || !lz || R.classList.contains('con-taller')) return;
    if (getComputedStyle(cz).gridTemplateColumns.split(' ').length < 2) return;   // una sola columna (iPhone, iPad vertical): el dibujo va arriba, encogido
    const S = [...lz.querySelectorAll('svg')].filter(x => x.checkVisibility()).sort((a, b) => b.getBoundingClientRect().height * b.getBoundingClientRect().width - a.getBoundingClientRect().height * a.getBoundingClientRect().width)[0]; if (!S) return;
    const alto = S.getBoundingClientRect().height, sobra = cz.getBoundingClientRect().top + scrollY + lz.offsetHeight - (innerHeight - pie.offsetHeight - 8);
    if (sobra <= 0 || alto - sobra < 260) return;   // cabe (o quedaría demasiado pequeño)
    R.style.setProperty('--v8-libre', Math.floor(alto - sobra) + 'px'); R.classList.add('v8-libre');
  }
  { let t = 0; addEventListener('resize', () => { if (!SENC || !sencAhora) return; clearTimeout(t); t = setTimeout(sencMedir, 120); }); }
  // Pintar en dos columnas: la bandeja «Elige el color para esta pieza» sale debajo del dibujo y el pie la tapaba (se tocaba una
  // pieza y parecía que no pasaba nada). Al abrirse, la página sube lo justo para que se vea entera, con el «+» de ampliar.
  document.addEventListener('click', e => {
    if (!SENC || !sencAhora || !e.composedPath().some(n => n.classList && n.classList.contains('lienzo'))) return;   /* composedPath: al pintar, el dibujo se rehace y la pieza tocada ya no cuelga de la página */
    setTimeout(() => { const b = $('bandeja'), pie = $('pie-etapa'); if (!b || b.hidden || !pie || getComputedStyle(pie).position !== 'sticky') return;
      const lz = b.closest('.lienzo') || b, S = $('dib');
      // 8.2: con el aviso de la pieza de al lado la bandeja crece: si el dibujo y ella no caben entre la cabecera y el pie, el dibujo se encoge lo justo
      { const cz = lz.parentElement, dos = cz && getComputedStyle(cz).gridTemplateColumns.split(' ').length > 1, top = parseFloat(getComputedStyle(lz).top) || 0, de = lz.offsetHeight - (pie.getBoundingClientRect().top - 6 - top);
        if (dos && S && de > 0) { const h = S.getBoundingClientRect().height - de; if (h > 220) { document.documentElement.style.setProperty('--v8-libre', Math.floor(h) + 'px'); document.documentElement.classList.add('v8-libre'); } } }
      const bajo = Math.max(b.getBoundingClientRect().bottom, lz.getBoundingClientRect().bottom) - (pie.getBoundingClientRect().top - 6);
      if (bajo > 0) scrollBy({ top: Math.ceil(bajo), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }, 30);
  });

  // Pasar al papel: una pregunta con tres respuestas. Calcar y Cricut son las etapas de siempre; «Ya está» deja el paso hecho.
  function sencComo(pat, etapa) {
    const panel = sencPanel(); if (!panel || $('v8-como')) return;
    const s = EST.p[pat.id] = EST.p[pat.id] || {}, sel = etapa === 'cricut' ? 'cricut' : s.paso3 === 'hecho' ? 'hecho' : 'calco';
    const R = [['hecho', tx('Ya está en la hoja buena', 'It is already on the good sheet'), tx('Lo tracé directamente en ella.', 'I drew it straight onto it.')],
      ['calco', tx('Lo calco', 'I trace it'), tx('Con la plantilla o en la pantalla.', 'With the template or on the screen.')],
      ['cricut', tx('Con la Cricut', 'With the Cricut'), tx('La máquina lo dibuja por mí.', 'The machine draws it for me.')]];
    const ancla = panel.querySelector(':scope > .pp-pest') || panel.firstElementChild;
    const html = `<section class="tarj v8-como" id="v8-como"><h2 id="v8-como-h">${tx('¿Cómo lo pasas a la hoja buena?', 'How do you move it to the good sheet?')}</h2>
      <div class="v8-como-ops" role="group" aria-labelledby="v8-como-h">${R.map(([k, t, d]) => `<button type="button" data-como="${k}" aria-pressed="${k === sel}"><b>${esc(t)}</b><small>${esc(d)}</small></button>`).join('')}</div>
      ${sel === 'hecho' ? `<p class="v8-ya-t" id="v8-ya-t">${tx('No hay nada que hacer en este paso: sigue con «Pintar».', 'There is nothing to do in this step: go on to «Paint».')}</p>` : ''}</section>`;
    if (ancla) ancla.insertAdjacentHTML('beforebegin', html); else panel.insertAdjacentHTML('afterbegin', html);
    panel.classList.toggle('v8-ya', sel === 'hecho');
    $('v8-como').querySelectorAll('[data-como]').forEach(b => b.onclick = () => {
      const k = b.dataset.como; if (k === sel) return;
      s.paso3 = k; guardar(); sencOlvida(); sencIr(pat, k === 'cricut' ? 'cricut' : 'papel');
      if (k === 'hecho') { const ph = $('pie-hecho'); if (ph && !ph.checked) { ph.checked = true; ph.dispatchEvent(new Event('change', { bubbles: true })); } }
      const n = document.querySelector(`#v8-como [data-como="${k}"]`); if (n) n.focus({ preventScroll: true });
    });
  }

  // Empezar: los tamaños de la Cricut pasan a «Ajustar» (en el paso «Pasar al papel», la Cricut los vuelve a ofrecer si el papel no cabe)
  function sencEmpezar(pat) {
    const aj = $('aj-emp'), l = $('pp-cri-l'), o = $('pp-cri');
    if (aj && o && !aj.contains(o)) {
      const d = document.createElement('div'); d.className = 'aj-g v8-cri'; if (l) d.appendChild(l); d.appendChild(o);
      const su = aj.querySelector(':scope > summary'); if (su) su.after(d); else aj.prepend(d);
    }
    // 8.2 · A la vista, solo las repeticiones y «Llenar el papel», con una frase que dice en qué se diferencian. «Piezas a lo ancho» pasa a «Ajustar»
    const caja = aj || $('aj-obra'), ra = $('rep-ancho'), rt = $('rep-tarj');
    if (caja && ra && !caja.contains(ra)) { const su = caja.querySelector(':scope > summary'), d = document.createElement('div'); d.className = 'aj-g'; d.id = 'v8-ancho'; d.appendChild(ra); su.after(d); }
    if (aj && rt && !$('v8-rep-t')) $('rep-ops').insertAdjacentHTML('afterend', `<p class="muted" id="v8-rep-t">${tx('«2 × 2» es un mosaico justo, con las piezas enteras y papel alrededor. «Llenar el papel» sigue hasta el margen y corta las piezas del borde.', '«2 × 2» is an exact mosaic, with whole tiles and paper around it. «Fill the sheet» goes on to the margin and cuts the tiles at the edge.')}</p>`);
    // Alicatado o lazo es una decisión grande: a la vista cuando cambia el trazado (en los alicatados solo cambia la Cricut, y se queda en «Ajustar»)
    const ac = $('acabado-emp'); if (ac && caja && caja.contains(ac) && pat.cintaTrazado) caja.before(ac);
    // «Ajustar», por apartados: abierto medía más de tres pantallas
    if (aj && !aj.querySelector('.v8-ap')) {
      const G = [[tx('Alicatado o lazo', 'Tilework or interlace'), x => x.id === 'acabado-emp'], [tx('Papel y línea', 'Paper and line'), x => x.id === 'tinta-emp'], [tx('Tamaño de la pieza y margen', 'Tile size and margin'), x => x.id === 'v8-ancho' || !!x.querySelector('#pt, #pz, #pm') || x.matches('#pt, #pz')], [tx('Girar y bordes', 'Turn and edges'), x => !!x.querySelector('#pt-giro, #pt-bordes-f')], [tx('Tamaños para la Cricut', 'Sizes for the Cricut'), x => x.classList.contains('v8-cri')]];
      for (const [t, f] of G) { const L = [...aj.children].filter(x => x.tagName !== 'SUMMARY' && !x.classList.contains('v8-ap') && f(x)); if (!L.length) continue;
        const d = document.createElement('details'); d.className = 'v8-ap'; d.innerHTML = `<summary>${esc(t)}</summary>`; L.forEach(x => d.appendChild(x)); aj.appendChild(d); }
      { const h = [...aj.children].find(x => x.tagName === 'SECTION'); if (h) aj.appendChild(h); }   // la hoja de acuarela (ya plegada), al final
    }
  }

  // Al pulsar «Terminado»: el dibujo queda hecho, y se dice dónde está lo que antes era la etapa Terminar
  function sencFin(pat) {
    const pie = $('pie-etapa'); if (!pie) return; { const a = $('v8-fin'); if (a) a.remove(); }
    const D = PESTANAS[planObra(pat) ? 'obra' : 'obraPieza'], foto = D.t.some(([k]) => k === 'fotos') ? 'fotos' : 'exponer';
    pie.insertAdjacentHTML('beforebegin', `<div class="aviso v8-fin" id="v8-fin" role="status"><p><b>${tx('Dibujo terminado.', 'Drawing finished.')}</b> ${tx('Queda en «Mis dibujos». La foto, el diario y exportar están en «Más», arriba.', 'It stays in «My drawings». The photo, the log and exporting are in «More», at the top.')}</p>
      <div class="ops mt"><button type="button" id="v8-fin-foto">${tx('Hacerle una foto', 'Take a photo of it')} ›</button>${parecido(pat) ? `<button type="button" id="v8-fin-otro">${tx('Otro patrón', 'Another pattern')} ›</button>` : ''}</div></div>`);
    $('v8-fin-foto').onclick = () => { EST[D.clave] = foto; guardar(); sencIr(pat, 'obra'); scrollTo(0, 0); const v = $('v8-volver'); if (v) v.focus({ preventScroll: true }); };
    { const o = $('v8-fin-otro'); if (o) o.onclick = () => irParecido(pat); }
    $('v8-fin').scrollIntoView({ block: 'nearest' });
  }

  // «Más»: todo lo que no es lo principal del paso, en un solo sitio y con su nombre
  const SENC_NOM = { fotos: ['Fotos y diario de obras', 'Photos and work log'], ver: ['Verla colgada', 'See it on the wall'] };
  // 8.2 · «Retocar», «Acuarela» y «Afinar» no decían qué hacen
  const SENC_PES = { pincel: ['Retocar pieza a pieza', 'Touch up piece by piece'], plan: ['Acuarela: mezcla, pincel y orden', 'Watercolour: mix, brush and order'], mas: ['Afinar los colores y guardar la imagen', 'Fine-tune the colours and save the image'] };
  function sencMas() {
    if (!sencAhora) return; const { pat, etapa } = sencAhora;
    { const v = $('dlg-mas'); if (v) v.remove(); }
    const T = sencTabs(), act = T.find(x => x.getAttribute('aria-selected') === 'true'), G = [], F = [];
    const fila = (t, f) => { F.push(f); return `<li><button type="button" data-mas="${F.length - 1}"><span>${esc(t)}</span><span aria-hidden="true">›</span></button></li>`; };
    // 1 · De este paso: las otras pestañas de la etapa (y, en Trazar, «Repetir la pieza»)
    { const L = T.filter(x => x !== act).map(x => fila(etapa === 'proyecto' && x.dataset.pp === 'ver' ? tx('Prueba de valores', 'Value check') : SENC_PES[x.dataset.pp] && etapa === 'colorear' ? tx(...SENC_PES[x.dataset.pp]) : x.textContent, () => {   /* 8.1: con marco, «Verla» de Empezar se confundía con «Verla colgada» de Enmarcar */ x.click(); const v = $('v8-volver') || $('v8-mas'); if (v) v.focus({ preventScroll: true }); scrollTo(0, 0); }));
      if (etapa === 'trazar' && !suelto(pat)) L.push(fila(nombreEtapa('teselar', pat), () => { sencIr(pat, 'teselar'); const v = $('v8-volver'); if (v) v.focus({ preventScroll: true }); scrollTo(0, 0); }));
      { const k = sencPasoDe(etapa), HE = etapasHechas(pat), ya = k === 'papel' ? HE.papel || HE.cricut : HE[k];   // 8.2: lo que hacía la casilla «Hecho» del pie
        if (['proyecto', 'trazar', 'papel'].includes(k)) L.push(fila(ya ? tx('Quitar la marca de hecho', 'Remove the done mark') : tx('Marcar este paso como hecho', 'Mark this step as done'), () => { sencHecho(pat, k, !ya); anunciar(ya ? tx('Paso sin hacer.', 'Step not done.') : tx('Paso hecho.', 'Step done.')); const m = $('v8-mas'); if (m) m.focus(); })); }
      if (L.length) G.push([tx('De este paso', 'In this step') + ' · ' + nombrePaso(etapa === 'cricut' ? 'papel' : etapa === 'teselar' ? 'trazar' : etapa, pat), L]); }
    // 2 · Terminar o Enmarcar: sus pestañas, una a una
    if (etapa !== 'obra') { const D = PESTANAS[planObra(pat) ? 'obra' : 'obraPieza'];
      G.push([nombreEtapa('obra', pat), D.t.map(([k, es, en]) => fila(SENC_NOM[k] ? tx(...SENC_NOM[k]) : tx(es, en), () => { EST[D.clave] = k; guardar(); sencIr(pat, 'obra'); const v = $('v8-volver'); if (v) v.focus({ preventScroll: true }); scrollTo(0, 0); }))]); }
    // 3 · De este dibujo: las descargas y el reloj (los botones de siempre, que aquí no se ven)
    { const L = [], de = $('desc-b'), cr = $('crono-b');
      if (de) L.push(fila(tx('Descargas', 'Downloads'), () => { const m = $('v8-mas'); if (m) m.focus(); de.click(); }));
      if (cr) L.push(fila(cr.getAttribute('aria-label') + ($('crono-n').textContent ? ' · ' + $('crono-n').textContent : ''), () => { cr.click(); const m = $('v8-mas'); if (m) m.focus(); }));
      if (L.length) G.push([tx('De este dibujo', 'This drawing'), L]); }
    // 4 · De la app
    { const L = [], gl = $('btn-glo'), aj = $('btn-ajustes'), ca = $('btn-casa');
      if (gl) L.push(fila(tx('Glosario', 'Glossary'), () => { try { const h = main.querySelector('h1'); sessionStorage.setItem('mosaicos-vuelve', JSON.stringify({ h: location.pathname.split('/').pop() + location.hash, n: h ? h.textContent.trim() : pat.nombre })); } catch (e) { } location.href = gl.href; }));   /* 8.1: al cerrar el glosario se vuelve a este dibujo */
      if (aj) L.push(fila(tx('Ajustes', 'Settings'), () => { const m = $('v8-mas'); if (m) m.focus(); aj.click(); }));
      if (ca && !ca.hidden) L.push(fila(tx('Ir al inicio', 'Go to the start'), () => { location.href = ca.href; }));
      if (L.length) G.push([tx('De la app', 'The app'), L]); }
    document.body.insertAdjacentHTML('beforeend', `<div class="dlg dlg-mas" id="dlg-mas" role="dialog" aria-modal="true" aria-labelledby="mas-t"><div class="hoja"><button class="x" id="mas-x" aria-label="${tx('Cerrar', 'Close')}">✕</button>
      <h2 id="mas-t">${tx('Más', 'More')}</h2>${G.map(([g, L]) => `<h3>${esc(g)}</h3><ul class="desc-l">${L.join('')}</ul>`).join('')}</div></div>`);
    const d = $('dlg-mas'), cerrar = () => { d.remove(); const m = $('v8-mas'); if (m) m.focus(); };
    $('mas-x').onclick = cerrar; d.addEventListener('click', e => { if (e.target === d) cerrar(); });
    d.addEventListener('keydown', e => {
      if (e.key === 'Escape') { cerrar(); return; }
      if (e.key !== 'Tab') return;   // el foco no sale de la ventana
      const B = [...d.querySelectorAll('button')], i = B.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); B[B.length - 1].focus(); } else if (!e.shiftKey && i === B.length - 1) { e.preventDefault(); B[0].focus(); }
    });
    d.querySelectorAll('[data-mas]').forEach(x => x.onclick = () => { const f = F[+x.dataset.mas]; d.remove(); f(); });
    (d.querySelector('[data-mas]') || $('mas-x')).focus();
  }

  // Ajustes › Apariencia: pantallas sencillas (lo normal) o completas (como hasta la 7.3). Se pone aquí para las tres páginas.
  // (con setTimeout: «tx» se define más abajo, en motor-5)
  setTimeout(() => { const dl = $('dlg-ajustes'), g = dl && dl.querySelector('.grupo');
    if (g && !$('v8-op')) {
      g.insertAdjacentHTML('beforeend', `<p class="mt" id="v8-op-l">${tx('Pantallas de los patrones', 'Pattern screens')}</p><div class="ops" id="v8-op" role="group" aria-labelledby="v8-op-l"><button type="button" data-vista="sencilla" aria-pressed="${SENC}">${tx('Sencillas', 'Simple')}</button><button type="button" data-vista="completa" aria-pressed="${!SENC}">${tx('Completas', 'Full')}</button></div>
        <p class="muted" style="margin:6px 0 0">${tx('Sencillas: cuatro pasos y lo demás en «Más». Completas: todas las etapas y pestañas a la vista, como hasta la versión 7.3. No cambia nada de lo guardado.', 'Simple: four steps and the rest in «More». Full: every stage and tab in view, as up to version 7.3. Nothing you saved changes.')}</p>`);
      $('v8-op').onclick = e => { const b = e.target.closest('[data-vista]'); if (!b || (b.dataset.vista === 'sencilla') === SENC) return;
        try { if (b.dataset.vista === 'completa') localStorage.setItem(VISTA_K, 'completa'); else localStorage.removeItem(VISTA_K); } catch (x) { }
        location.reload(); };
    } }, 0);
