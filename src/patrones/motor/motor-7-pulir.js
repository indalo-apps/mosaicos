  // ===== 6.3 · Pantallas más cortas e iguales (análisis de la 6.2, puntos 9 y 13 a 17) y versiones de un dibujo (punto 21) =====
  // Se aplica al final de cada etapa (verEstrella → rematarEtapa → pulirEtapa), sobre lo que ya han puesto las demás partes.
  function pulirEtapa(pat, etapa) {
    if (etapa === 'colorear') plegarExplicaciones();
    if (etapa === 'trazar') introDebajo();
    if (etapa === 'teselar') teselarCorto();
    if (etapa === 'proyecto') { if (planObra(pat)) obraPorPasos(pat); else ajustarEmpezar(pat); versiones(pat); }
    pasosCm(); pegada();
  }
  // 7.1 · «Ajustar»: a la vista solo lo que casi siempre se decide; lo demás, plegado y con lo elegido en su título
  function plegarAjustes(id, clave, antes, L) {
    const d = document.createElement('details'); d.className = 'tarj aj-d'; d.id = id; d.open = !!EST[clave];
    d.innerHTML = `<summary><span>${tx('Ajustar', 'Adjust')} <small id="${id}-r"></small></span></summary>`;
    antes(d); L.filter(Boolean).forEach(x => d.appendChild(x));
    d.addEventListener('toggle', () => { if (EST[clave] !== d.open) { EST[clave] = d.open; guardar(); } });
    return d;
  }
  // Empezar con una pieza: qué vas a hacer, el tamaño del papel y el de la pieza. En «Ajustar»: el acabado, el papel y la línea,
  // el margen, los papeles de la Cricut, el giro, los bordes y las otras formas de elegir el tamaño
  function ajustarEmpezar(pat) {
    const pn = $('pp-papel'), pap = $('pp') && $('pp').closest('section'); if (!pn || !pap || $('aj-emp')) return;
    const de = (id, s) => { const x = $(id); return x && x.closest(s); }, tam = de('pt', 'section') || de('pz', 'section');
    const suelta = (...X) => { const L = X.filter(Boolean); if (!L.length) return null; const s = document.createElement('div'); s.className = 'aj-g'; L.forEach(x => s.appendChild(x)); return s; };
    const plan = $('plan-tarj'); if (plan) plan.after(pap); if (tam) pap.after(tam);
    const giro = $('pt-giro'), sm = $('pt-sm') && $('pt-sm').closest('.ops'), smT = sm && sm.previousElementSibling;
    const d = plegarAjustes('aj-emp', 'ajEmpezar', x => (tam || pap).after(x), [$('acabado-emp'), $('tinta-emp'), suelta(de('pm', 'label'), $('pp-cri-l'), $('pp-cri')), suelta($('pt-bordes-f'), giro, smT && smT.tagName === 'P' ? smT : null, sm, $('pt-otras'))]);
    const res = () => { const r = $('aj-emp-r'); if (!r) return; const st = PP(pat.id), M = medidas(pat), ac = $('acabado-emp') ? (st.acabado === 'lazo' ? tx('lazo', 'interlace') : tx('alicatado', 'tilework')) : '';
      r.textContent = [ac, tx(`papel ${PAPELES_COL[papelDe(pat)][0].toLowerCase()}`, `${PAPELES_COL[papelDe(pat)][1].toLowerCase()} paper`), tx(`línea en ${LINEAS_COL[lineaDe(pat)][0].toLowerCase()}`, `${LINEAS_COL[lineaDe(pat)][1].toLowerCase()} line`), tx(`margen ${cm(M.m)}`, `${cm(M.m).replace(',', '.')} margin`), giro && giroDe(pat) ? tx(`girado ${Math.abs(giroDe(pat))}°`, `turned ${Math.abs(giroDe(pat))}°`) : ''].filter(Boolean).join(' · '); };
    res(); ['click', 'input', 'change'].forEach(t => pn.addEventListener(t, () => setTimeout(res, 0)));
  }
  // Cricut: con qué, la medida y el archivo; en «Ajustar», la máquina, el corte, el borde de la hoja y los datos
  function ajustarCricut() {
    const t = $('cri-tarj'); if (!t || $('aj-cri')) return;
    const L = [$('cri-que'), $('cri-mia'), $('cri-c-l'), $('cri-c'), $('cri-hoja').closest('label'), $('cri-izq-t'), $('cri-datos')], d = plegarAjustes('aj-cri', 'ajCricut', x => $('cri-pasos-d').before(x), L); d.classList.remove('tarj'); d.classList.add('mt');
  }
  // 4 · Las pestañas pegadas bajo el dibujo llevan una franja del color del fondo detrás de las esquinas del dibujo
  // (así no asoma el texto de debajo); solo cuando están pegadas, para no tapar lo de encima al principio
  function pegada() {
    const f = () => { const b = document.querySelector('.pp-pest'); if (!b) return; const cs = getComputedStyle(b); b.classList.toggle('pegada', cs.position === 'sticky' && Math.abs(b.getBoundingClientRect().top - parseFloat(cs.top)) < 1.5); };
    if (!window.mosaicosPegada) { window.mosaicosPegada = f; addEventListener('scroll', f, { passive: true }); addEventListener('resize', f); }
    f();
  }

  // 9 · Pintar › Acuarela: los párrafos largos que explican cómo se calcula, plegados (la lista de cada color queda a la vista)
  function plegarExplicaciones() {
    const pn = $('pp-plan'); if (!pn || pn.querySelector('details.expl')) return;
    pn.querySelectorAll('section.tarj').forEach(sec => {
      const calc = /^(tarj-mezcla|tarj-pincel|tarj-tandas)$/.test(sec.id);
      let grupo = null;
      [...sec.children].forEach(x => {
        const largo = x.tagName === 'P' && !x.id && !x.hidden && x.textContent.trim().length > 140;
        if (!largo) { grupo = null; return; }
        if (!grupo) {
          grupo = document.createElement('details'); grupo.className = 'expl';
          grupo.innerHTML = `<summary>${calc ? tx('Cómo se calcula', 'How it is worked out') : tx('Para qué sirve', 'What it is for')}</summary>`;
          x.before(grupo);
        }
        grupo.appendChild(x);
      });
    });
  }

  // 13 · Trazar: la descripción del patrón, debajo (antes, encima del dibujo: «Empezar ›» quedaba fuera de la primera pantalla)
  function introDebajo() {
    { const d = $('intro-pl'), p = $('pp-paso'); if (d && p) { p.appendChild(d); return; } }   // 7.1: también plegada (ocupaba una fila encima del dibujo)
    const it = document.querySelector('main > p.intro'), pn = $('pp-paso'); if (!it || !pn) return;
    const sec = document.createElement('section'); sec.className = 'tarj intro-tarj'; sec.id = 'intro-tarj';
    sec.innerHTML = `<h3 style="margin-top:0">${tx('Sobre este patrón', 'About this pattern')}</h3>`;
    it.style.margin = '0'; sec.appendChild(it); pn.appendChild(sec);
  }

  // 14 · Teselar: el grupo de simetría, en «Por qué así»; «Rápido» en la misma línea; las casillas y el juego, en «Más opciones»
  function teselarCorto() {
    const g = $('ts-grupo'), pq = $('pp-porque');
    if (g && pq && !$('tarj-grupo')) { const s = document.createElement('section'); s.className = 'tarj'; s.id = 'tarj-grupo'; s.innerHTML = `<h2 style="margin-top:0">${tx('Su grupo de simetría', 'Its symmetry group')}</h2>`; g.style.margin = '0'; s.appendChild(g); pq.prepend(s); }
    const rl = $('ts-rap-l'), rp = $('ts-rap');
    if (rl && rp && !rl.closest('.ts-rap-fila')) { const f = document.createElement('div'); f.className = 'ts-rap-fila'; rl.before(f); f.append(rl, rp); rl.textContent = rl.textContent.replace(/:?\s*$/, ':'); }
    const mk = $('ts-marcar'); if (!mk || $('ts-mas')) return;
    const d = document.createElement('details'); d.className = 'ts-mas mt'; d.id = 'ts-mas'; d.open = !!EST.tsMas;
    d.innerHTML = `<summary>${tx('Más opciones: marcar las piezas, simetrías, red y juego', 'More options: mark the pieces, symmetries, grid and game')}</summary>`;
    const L = [mk.closest('label'), $('ts-sim') && $('ts-sim').closest('label'), $('ts-red') && $('ts-red').closest('label'), $('ts-ley'), $('ts-sim-txt'), $('ts-juego') && $('ts-juego').parentElement, $('ts-juego-p')].filter(Boolean);
    L[0].before(d); L.forEach(x => d.appendChild(x));
    // Si alguna casilla está encendida, se abre (así se ve por qué el dibujo lleva marcas)
    if ([$('ts-sim'), $('ts-red')].some(x => x && x.checked)) d.open = true;
    d.addEventListener('toggle', () => { EST.tsMas = d.open; guardar(); });
  }

  // 15 · Empezar con una obra: cuatro pasos cortos con «Siguiente» (marco, hoja, corte y cenefa, resumen), en vez de una página de 5 pantallas
  const PASOS_OBRA = [['marco', 'Marco', 'Frame', '#plan-tarj, #acabado-emp, #mr-tarj'], ['hoja', 'Hoja', 'Sheet', '#ob-p, #fo-tarj'], ['corte', 'Corte y cenefa', 'Cut and border', '#ob-corte, #ob-marco, #ro-tarj'], ['resumen', 'Resumen', 'Summary', '#ob-pasos']];
  function obraPorPasos(pat) {
    const pn = $('pp-diseno'); if (!pn || $('po-nav')) return;
    let todo = false; try { todo = localStorage.getItem('mosaicos-obra-todo') === '1'; } catch (e) { }
    const sw = `<p class="po-todo"><button type="button" class="btn-enlace" id="po-todo">${todo ? tx('Ir paso a paso', 'Go step by step') : tx('Ver los cuatro pasos juntos', 'See the four steps together')}</button></p>`;
    const alternar = () => { try { localStorage.setItem('mosaicos-obra-todo', todo ? '0' : '1'); } catch (e) { } verEstrella(pat, 'proyecto'); const b = $('po-todo'); if (b) b.focus(); };
    if (todo) { pn.insertAdjacentHTML('afterbegin', sw.replace('id="po-todo"', 'id="po-todo" data-x="1"')); $('po-todo').onclick = alternar; return; }
    const S = [...pn.querySelectorAll(':scope > section.tarj')]; if (S.length < 3) return;
    let k = 0; const de = S.map(x => { const j = PASOS_OBRA.findIndex(([, , , sel]) => x.matches(sel) || x.querySelector(sel)); if (j >= 0) k = j; return k; });
    const st = PP(pat.id); let act = Math.max(0, Math.min(3, st.pasoObra || 0));
    pn.insertAdjacentHTML('afterbegin', `<ol class="po-nav" id="po-nav" aria-label="${esc(tx('Pasos para decidir la obra', 'Steps to decide the work'))}">${PASOS_OBRA.map(([c, es, en], i) => `<li><button type="button" data-po="${i}"><span class="po-n" aria-hidden="true">${i + 1}</span> ${esc(tx(es, en))}</button></li>`).join('')}</ol>`);
    pn.insertAdjacentHTML('beforeend', sw + `<div class="po-pie" id="po-pie"><button type="button" id="po-ant">‹ <span></span></button><span class="muted" id="po-cuenta" aria-live="polite"></span><button type="button" class="prim" id="po-sig"><span></span> ›</button></div>`);
    const nom = i => tx(PASOS_OBRA[i][1], PASOS_OBRA[i][2]);
    const ir = (i, foco) => {
      act = i; st.pasoObra = i; guardar();
      S.forEach((x, n) => x.classList.toggle('po-fuera', de[n] !== i));
      pn.querySelectorAll('[data-po]').forEach(b => { const si = +b.dataset.po === i; b.setAttribute('aria-current', si ? 'step' : 'false'); b.classList.toggle('hecho', +b.dataset.po < i); });
      const a = $('po-ant'), s = $('po-sig');
      a.hidden = i === 0; a.querySelector('span').textContent = i ? nom(i - 1) : '';
      s.hidden = i === 3; s.querySelector('span').textContent = i < 3 ? tx('Siguiente: ', 'Next: ') + nom(i + 1) : '';
      $('po-cuenta').textContent = tx(`Paso ${i + 1} de 4`, `Step ${i + 1} of 4`);
      if (foco) { const t = $('po-nav'); t.scrollIntoView({ block: 'nearest' }); const b = t.querySelector(`[data-po="${i}"]`); if (b) b.focus({ preventScroll: true }); }
    };
    $('po-nav').onclick = e => { const b = e.target.closest('[data-po]'); if (b) ir(+b.dataset.po, true); };
    $('po-ant').onclick = () => ir(Math.max(0, act - 1), true);
    $('po-sig').onclick = () => ir(Math.min(3, act + 1), true);
    $('po-todo').onclick = alternar;
    window.pasoObra = i => ir(i, false);   // para las pruebas y el modo taller
    ir(act, false);
  }

  // 16 · Medidas: «− valor +» con «cm» en lugar de una caja de texto a todo lo ancho
  function pasosCm() {
    const et = $('etapa'); if (!et) return;
    et.querySelectorAll('label.campo > input[type=number], label.campo > span + input[type=number]').forEach(inp => {
      // Solo las medidas en cm sueltas (margen, lado o radio de la pieza, alto de la banda…); las de dos en una fila (ancho y alto) se quedan como están
      if (inp.closest('.cm-paso') || inp.closest('.ob-dos, .campos, .kit-dos')) return;
      const lab = inp.closest('label'), txt = (lab.textContent || '').trim(), cm = /\(cm\)|\bcm\b/i.test(txt) || /^(pm|pv)$/.test(inp.id);
      if (!cm) return;
      const w = document.createElement('span'); w.className = 'cm-paso'; inp.before(w);
      const sp = lab.querySelector(':scope > span:not(.cm-paso)'); if (sp && !sp.id) sp.id = 'cm-l-' + (inp.id || Math.random().toString(36).slice(2));
      const boton = (d, s) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'cm-b'; b.textContent = s; b.setAttribute('aria-label', d < 0 ? tx('Menos', 'Less') : tx('Más', 'More')); if (sp) b.setAttribute('aria-describedby', sp.id); b.onclick = () => mover(d); return b; };
      const mover = d => {
        const st0 = parseFloat(inp.step) || 1, paso = cm && st0 < 0.5 ? 0.5 : st0;
        let v = parseFloat(String(inp.value).replace(',', '.')); if (isNaN(v)) v = parseFloat(inp.min) || 0;
        v = Math.round((v + d * paso) / paso) * paso;
        if (inp.min !== '' && !isNaN(+inp.min)) v = Math.max(+inp.min, v); if (inp.max !== '' && !isNaN(+inp.max)) v = Math.min(+inp.max, v);
        inp.value = +v.toFixed(2); inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true }));
      };
      w.append(boton(-1, '−'), inp, boton(1, '+'));
      if (cm) w.insertAdjacentHTML('beforeend', '<span class="cm-u" aria-hidden="true">cm</span>');
    });
  }

  // 21 · Versiones de un dibujo: duplicarlo para probar otros colores o tamaños sin perder el primero (series, trípticos)
  // Se guardan dentro del propio dibujo (EST.p[id].versiones = [{ n, t, d }]); al abrir una, la actual pasa a la lista.
  function versiones(pat) {
    const pm = $('pp-mas'); if (!pm || $('ver-tarj')) return;
    const st = PP(pat.id), V = st.versiones = st.versiones || [];
    const copia = () => { const o = JSON.parse(JSON.stringify(EST.p[pat.id])); delete o.versiones; return o; };
    const nombre = () => st.verNombre || tx('Versión 1', 'Version 1');
    pm.insertAdjacentHTML('afterbegin', `<section class="tarj" id="ver-tarj"><h2 style="margin-top:0">${tx('Versiones de este dibujo', 'Versions of this drawing')}</h2>
            <p class="muted" style="margin:0 0 8px">${tx('Duplica el dibujo para probar otros colores, otro papel u otro tamaño sin perder este. Cada versión guarda sus colores, su papel y su obra.', 'Duplicate the drawing to try other colours, paper or size without losing this one. Each version keeps its colours, paper and work.')}</p>
            <p style="margin:0 0 8px">${tx('Ahora', 'Now')}: <b id="ver-act"></b></p>
            <ul class="ver-lista" id="ver-lista"></ul>
            <div class="ops"><button type="button" id="ver-dup">${tx('Duplicar este dibujo', 'Duplicate this drawing')}</button></div>
            <p class="msg" id="ver-msg" role="status" aria-live="polite"></p></section>`);
    const fe = t => new Date(t).toLocaleDateString(tx('es-ES', 'en-GB'), { day: 'numeric', month: 'short' });
    const pinta = () => {
      $('ver-act').textContent = nombre();
      $('ver-lista').innerHTML = V.map((v, i) => `<li><span><b>${esc(v.n)}</b> <span class="muted">· ${fe(v.t)}${v.d && v.d.palN ? ' · ' + esc(v.d.palN) : ''}</span></span><span class="ops"><button type="button" data-va="${i}">${tx('Abrir', 'Open')}<span class="sr-only"> ${esc(v.n)}</span></button><button type="button" data-vb="${i}">${tx('Borrar', 'Delete')}<span class="sr-only"> ${esc(v.n)}</span></button></span></li>`).join('');
      $('ver-lista').hidden = !V.length;
    };
    pinta();
    $('ver-dup').onclick = () => {
      if (V.length >= 12) { $('ver-msg').textContent = tx('Como mucho 13 versiones por dibujo: borra alguna.', 'At most 13 versions per drawing: delete one.'); return; }
      V.push({ n: nombre(), t: Date.now(), d: copia() });
      const usados = new Set([...V.map(v => v.n)]); let k = V.length + 1; while (usados.has(tx(`Versión ${k}`, `Version ${k}`))) k++;
      st.verNombre = tx(`Versión ${k}`, `Version ${k}`); guardar(); pinta();
      $('ver-msg').textContent = tx(`Hecho: ahora trabajas en la «${st.verNombre}», una copia. La anterior está en la lista.`, `Done: you are now working on «${st.verNombre}», a copy. The previous one is in the list.`);
      anunciar($('ver-msg').textContent);
    };
    $('ver-lista').onclick = e => {
      const a = e.target.closest('[data-va]'), b = e.target.closest('[data-vb]');
      if (b) { const v = V[+b.dataset.vb]; if (!confirm(tx(`¿Borrar la «${v.n}»? No se puede deshacer.`, `Delete «${v.n}»? This cannot be undone.`))) return; V.splice(+b.dataset.vb, 1); guardar(); pinta(); $('ver-msg').textContent = tx(`Borrada la «${v.n}».`, `«${v.n}» deleted.`); return; }
      if (!a) return;
      const i = +a.dataset.va, v = V[i], actual = { n: nombre(), t: Date.now(), d: copia() };
      V.splice(i, 1, actual);
      EST.p[pat.id] = Object.assign(JSON.parse(JSON.stringify(v.d)), { versiones: V, verNombre: v.n });
      EST.pestProyecto = EST.pestProyectoObra = 'mas'; guardar(); verEstrella(pat, 'proyecto');
      const m = $('ver-msg'); if (m) { m.textContent = tx(`Abierta la «${v.n}».`, `«${v.n}» opened.`); anunciar(m.textContent); }
    };
  }
