  // ===== 6.3 · Pantallas más cortas e iguales (análisis de la 6.2, puntos 9 y 13 a 17) y versiones de un dibujo (punto 21) =====
  // Se aplica al final de cada etapa (verEstrella → rematarEtapa → pulirEtapa), sobre lo que ya han puesto las demás partes.
  function pulirEtapa(pat, etapa) {
    if (etapa === 'colorear') plegarExplicaciones();
    if (etapa === 'trazar') introDebajo();
    if (etapa === 'teselar') teselarCorto();
    if (etapa === 'proyecto') { tarjetaRep(pat); if (planObra(pat)) ajustarObra(pat); else ajustarEmpezar(pat); versiones(pat); pintarRep(pat); }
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
  // Empezar en un papel (7.2): el papel (también los de la Cricut) y las repeticiones. En «Ajustar»: el acabado, el papel y la línea,
  // el margen, el tamaño exacto de la pieza, el giro, los bordes y la hoja de acuarela
  function ajustarEmpezar(pat) {
    const pn = $('pp-papel'), pap = $('pp') && $('pp').closest('section'); if (!pn || !pap || $('aj-emp')) return;
    const de = (id, s) => { const x = $(id); return x && x.closest(s); }, tam = de('pt', 'section') || de('pz', 'section');
    const suelta = (...X) => { const L = X.filter(Boolean); if (!L.length) return null; const s = document.createElement('div'); s.className = 'aj-g'; L.forEach(x => s.appendChild(x)); return s; };
    const plan = $('plan-tarj'), rep = $('rep-tarj'), hoja = [...pn.querySelectorAll(':scope > section.tarj')].find(x => /Tu hoja de acuarela|Your watercolour sheet/.test(x.textContent.slice(0, 60)));
    if (plan) { plan.after(pap); pap.classList.add('emp-sigue'); const h = pap.querySelector('h2'); if (h) h.classList.add('sr-only'); } if (rep) pap.after(rep);
    const giro = $('pt-giro'), sm = $('pt-sm') && $('pt-sm').closest('.ops'), smT = sm && sm.previousElementSibling;
    const d = plegarAjustes('aj-emp', 'ajEmpezar', x => (rep || pap).after(x), [$('acabado-emp'), $('tinta-emp'), suelta(de('pm', 'label')), tam, suelta($('pt-bordes-f'), giro, smT && smT.tagName === 'P' ? smT : null, sm), hoja]);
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

  // ===== 7.2 · Empezar: el tamaño (papel o marco) y las repeticiones; lo demás, puesto y plegado en «Ajustar» =====
  // «¿Cuántas repeticiones?»: en un papel, un mosaico justo de n × n o «Llenar el papel»; en un marco, cuántas a lo ancho (las de alto
  // salen del marco). Cada opción lleva su dibujo y lo que mide la pieza. Las estrellas sueltas no se repiten: no sale.
  const repPieza = (pat, R) => { const L = ladosPieza(pat).map(l => l * R), n = v => nCm(+v.toFixed(1)); return COL.sinRadio ? (L.length > 1 ? `${n(L[0])} × ${n(L[L.length - 1])} cm` : `${n(L[0])} cm`) : tx(`radio ${n(R)} cm`, `radius ${n(R)} cm`); };
  // Hace algo como si el tamaño elegido fuera otro (para dibujar las opciones), sin guardarlo
  const conTam = (pat, t, hacer) => { const st = PP(pat.id), a = st.tam, r = st.radioMos; st.tam = t; delete st.radioMos; try { return hacer(); } finally { if (a) st.tam = a; else delete st.tam; if (r != null) st.radioMos = r; } };
  const REP_MINI = new Map();
  const repGuarda = (k, f) => { if (REP_MINI.has(k)) return REP_MINI.get(k); if (REP_MINI.size > 80) REP_MINI.clear(); const v = f(); REP_MINI.set(k, v); return v; };
  function miniPapel(pat, M) {
    return repGuarda(JSON.stringify([pat.id, giroDe(pat), M.w, M.h, M.m, M.R, M.t.modo === 'mos' ? [M.t.v, M.t.f] : 0, M.obra ? [M.corte, M.corte.forma, M.obra.c0, M.obra.marco, M.obra.rot] : 0, papelDe(pat), lineaDe(pat)]), () => {
      const T = mosaicoPapel(pat, M, M.R), g = Math.max(M.w, M.h) / 110;
      return `<svg viewBox="0 0 ${M.w} ${M.h}" aria-hidden="true"><rect width="${M.w}" height="${M.h}" fill="${PAPELES_COL[papelDe(pat)][2]}"/><path d="${T.tinta.map(([a, b]) => `M${a.x.toFixed(2)} ${a.y.toFixed(2)}L${b.x.toFixed(2)} ${b.y.toFixed(2)}`).join('')}" fill="none" stroke="${LINEAS_COL[lineaDe(pat)][2]}" stroke-width="${(M.obra ? g * .7 : g).toFixed(3)}" stroke-linecap="round"/>${(T.marco || []).length ? `<path d="${T.marco.map(([a, b, c, d]) => `M${a.toFixed(2)} ${b.toFixed(2)}L${c.toFixed(2)} ${d.toFixed(2)}`).join('')}" fill="none" stroke="${LINEAS_COL[lineaDe(pat)][2]}" stroke-width="${(g * 1.3).toFixed(3)}"/>` : ''}</svg>`;
    });
  }
  function tarjetaRep(pat) {
    if ($('rep-tarj') || suelto(pat)) return; const ob = planObra(pat); if (ob && !periodos(pat).Tx) return;
    const ref = ob ? $('mr-tarj') : $('pp') && $('pp').closest('section'); if (!ref) return;
    const s = document.createElement('section'); s.className = 'tarj'; s.id = 'rep-tarj';
    s.innerHTML = `<h2 style="margin-top:0" id="rep-h">${tx('¿Cuántas repeticiones?', 'How many repeats?')}</h2><div class="rep-ops" id="rep-ops"></div>
      <div class="rep-ancho" id="rep-ancho"><span id="rep-ancho-l">${tx('Piezas a lo ancho', 'Pieces across')}</span><button type="button" class="cm-b" id="rep-menos" aria-label="${tx('Menos piezas a lo ancho', 'Fewer pieces across')}">−</button><b id="rep-n" aria-live="polite"></b><button type="button" class="cm-b" id="rep-mas" aria-label="${tx('Más piezas a lo ancho', 'More pieces across')}">+</button></div>`;
    ref.after(s);
    const st = PP(pat.id);
    if (ob) {
      const poner = n => { const o = obraSt(pat); o.nMano = true; o.n = Math.max(1, Math.min(40, n)); delete o.r; guardar(); ponerCampo('ob-n', o.n); if (repintarEmpezar) repintarEmpezar(); };
      $('rep-ops').onclick = e => { const b = e.target.closest('[data-rn]'); if (b) poner(+b.dataset.rn); };
      $('rep-menos').onclick = () => poner(+obraSt(pat).n - 1); $('rep-mas').onclick = () => poner(+obraSt(pat).n + 1);
      return;
    }
    // Los botones 1 × 1 … 4 × 4 son los que estaban en «Otras formas de elegirlo» (mismo sitio donde se guardan)
    const pn = $('pn'), pl = $('pn-l'); if (pl) pl.remove(); pn.classList.remove('ops'); pn.setAttribute('aria-labelledby', 'rep-h');
    pn.querySelectorAll('[data-n]').forEach(b => { b.innerHTML = `<span class="rep-dib"></span><b>${b.dataset.n} × ${b.dataset.n}</b> <small></small>`; });
    $('rep-ops').append(pn); $('rep-ops').insertAdjacentHTML('beforeend', `<button type="button" id="rep-llenar" aria-pressed="false"><span class="rep-dib"></span><b>${tx('Llenar el papel', 'Fill the sheet')}</b> <small></small></button>`);
    for (const id of ['pt-txt', 'pt-aviso']) if ($(id)) s.append($(id));
    const columnas = v => { st.tam = { modo: 'columnas', v: Math.max(1, Math.min(40, v)) }; delete st.radioMos; guardar(); if (repintarEmpezar) repintarEmpezar(); };
    const caben = () => { const M = medidasPieza(pat); return (M.w - 2 * M.m) / (M.R * red(pat).sx); };
    $('rep-llenar').onclick = () => { const M = medidasPieza(pat); if (M.t.modo === 'mos') columnas(nDe(M.t)); };
    $('rep-menos').onclick = () => columnas(Math.ceil(caben() - 1e-6) - 1); $('rep-mas').onclick = () => columnas(Math.floor(caben() + 1e-6) + 1);
  }
  let repReloj = 0, repTurno = 0;
  // Lo elegido se marca en seguida; los dibujos, un poco después (al arrastrar el tamaño no se rehacen a cada paso)
  // 7.3 · El aviso de «la red es muy menuda» salía en el paso 1 de Trazar, una etapa después de decidir el tamaño: ahora, también aquí
  function avisoRed(pat) {
    const t = $('rep-tarj'); if (!t) return; let a = $('rep-red'), u = 0;
    try { const P = deLibro(pat), D = P && REDES[P.id]; if (D && pat.cinta) { const M = medidas(pat); if (M.ok) u = (P.k || 1) * M.R * pat.cinta.k; } } catch (e) { u = 0; }
    if (!(u > 0 && u < 1)) { if (a) a.remove(); return; }
    if (!a) { a = document.createElement('p'); a.className = 'aviso'; a.id = 'rep-red'; t.append(a); }
    const c = String(+u.toFixed(2)); a.textContent = tx(`Con este tamaño, la red de «Trazar» mide ${c.replace('.', ',')} cm: es muy menuda y cuesta que salga exacta. Elige menos repeticiones o un papel mayor.`, `At this size the grid in «Draw» measures ${c} cm: it is very small and hard to draw accurately. Choose fewer repeats or a larger sheet.`);
  }
  function pintarRep(pat) {
    if (!$('rep-tarj')) return; avisoRed(pat);
    if (!planObra(pat)) { const M = medidasPieza(pat), mos = M.t.modo === 'mos'; $('rep-llenar').setAttribute('aria-pressed', String(!mos)); $('rep-ancho').hidden = mos || !M.ok; $('rep-n').textContent = String(Math.max(1, M.cols)); $('rep-menos').disabled = M.cols <= 1; }
    else { const o = obraSt(pat); $('rep-n').textContent = String(o.n); $('rep-menos').disabled = o.n <= 1; $('rep-ops').querySelectorAll('[data-rn]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.rn === +o.n))); }
    clearTimeout(repReloj); repReloj = setTimeout(() => { if ($('rep-tarj') && $('etapa').contains($('rep-tarj'))) dibujarRep(pat); }, $('rep-ops').querySelector('svg') ? 140 : 0);
  }
  function dibujarRep(pat) {
    const poner = (b, dib, tit, pie) => { const d = b.querySelector('.rep-dib'); if (d.innerHTML !== dib) d.innerHTML = dib; b.querySelector('b').textContent = tit; b.querySelector('small').textContent = pie; b.removeAttribute('aria-label'); };
    if (!planObra(pat)) {
      if (!$('pn')) return; const M = medidasPieza(pat), mos = M.t.modo === 'mos'; if (!M.ok) return;
      $('pn').querySelectorAll('[data-n]').forEach(b => { const n = +b.dataset.n, t = mos && nDe(M.t) === n ? M.t : { modo: 'mos', v: n, f: 1 };
        conTam(pat, t, () => { const X = medidasPieza(pat); poner(b, miniPapel(pat, X), `${n} × ${filasRap(pat, n)}`, repPieza(pat, X.R)); }); });
      const F = mos ? conTam(pat, { modo: 'columnas', v: nDe(M.t) }, () => medidasPieza(pat)) : M; poner($('rep-llenar'), miniPapel(pat, F), tx('Llenar el papel', 'Fill the sheet'), repPieza(pat, F.R));
      return;
    }
    const o = obraSt(pat), N = [1, 2, 3, 4]; if (+o.n > 4) N.push(+o.n);
    const L = N.map(n => [n, obraGeo(pat, { n })]).filter(([n, G]) => G.ok && (!G.falta || n === +o.n)), foco = document.activeElement && document.activeElement.dataset.rn;
    $('rep-ops').setAttribute('role', 'group'); $('rep-ops').setAttribute('aria-labelledby', 'rep-h');
    const claves = L.map(x => x[0]).join(); if ($('rep-ops').dataset.n !== claves) { $('rep-ops').dataset.n = claves; $('rep-ops').innerHTML = L.map(([n]) => `<button type="button" data-rn="${n}" aria-pressed="${n === +o.n}"><span class="rep-dib"></span><b></b> <small></small></button>`).join(''); }
    const tit = G => G.sim ? `${nCm(G.cols)} × ${nCm(G.filas)}` : '', medidasN = n => { const a = o.n; o.n = n; try { return medidasObra(pat); } finally { o.n = a; } };
    L.forEach(([n, G]) => { const b = $('rep-ops').querySelector(`[data-rn="${n}"]`); b.querySelector('b').textContent = tit(G) || tx(`${n} a lo ancho`, `${n} across`); b.querySelector('small').textContent = repPieza(pat, G.R); });
    // Los dibujos, de uno en uno: en los patrones con muchas piezas (Rueda de ocho sesgada, Ruedas de dieciséis) la pantalla no se para
    const turno = ++repTurno, sig = i => { if (turno !== repTurno || i >= L.length) return; const [n] = L[i], b = $('rep-ops') && $('rep-ops').querySelector(`[data-rn="${n}"]`); if (!b) return; const d = b.querySelector('.rep-dib'), v = miniPapel(pat, medidasN(n)); if (d.innerHTML !== v) d.innerHTML = v; setTimeout(() => sig(i + 1), 0); };
    sig(0);
    if (foco) { const b = $('rep-ops').querySelector(`[data-rn="${foco}"]`); if (b && document.activeElement !== b) b.focus({ preventScroll: true }); }
  }
  // En un marco: a la vista, el marco y las repeticiones; en «Ajustar», el acabado, el papel y la línea, las otras obras, la hoja, la forma,
  // el corte, la cenefa y la banda (7.2: antes, cuatro pasos con sus propios «Siguiente»)
  function ajustarObra(pat) {
    const pn = $('pp-diseno'), mr = $('mr-tarj'); if (!pn || !mr || $('aj-obra')) return;
    let todo = false; try { todo = localStorage.getItem('mosaicos-obra-todo') === '1'; } catch (e) { }   // quien tenía «los cuatro pasos juntos» lo encuentra abierto
    if (todo && EST.ajObra == null) EST.ajObra = true;
    const otras = document.createElement('div'); otras.className = 'aj-g'; otras.append($('mk-otras')); { const v = $('mr-ver'); if (v) otras.append(v.closest('.ops'), $('mr-txt'), $('mr-lista')); }
    const fuera = new Set([$('plan-tarj'), mr, $('rep-tarj'), $('acabado-emp'), $('tinta-emp')]), resto = [...pn.querySelectorAll(':scope > section.tarj')].filter(x => !fuera.has(x));
    $('plan-tarj').after(mr); if ($('rep-tarj')) mr.after($('rep-tarj'));
    const d = plegarAjustes('aj-obra', 'ajObra', x => ($('rep-tarj') || mr).after(x), [$('acabado-emp'), $('tinta-emp'), otras, ...resto]);
    d.addEventListener('toggle', () => { if (d.open && verPropuestas) verPropuestas(); });
    const res = () => { const r = $('aj-obra-r'); if (!r) return; const st = PP(pat.id), G = obraGeo(pat), en = s => tx(s, enT(s)).toLowerCase();
      r.textContent = [$('acabado-emp') ? (st.acabado === 'lazo' ? tx('lazo', 'interlace') : tx('alicatado', 'tilework')) : '', OBRA_MARCO[G.marco] ? tx('borde: ', 'border: ') + en(OBRA_MARCO[G.marco][0]) : '', tx(`papel ${PAPELES_COL[papelDe(pat)][0].toLowerCase()}`, `${PAPELES_COL[papelDe(pat)][1].toLowerCase()} paper`), tx(`línea en ${LINEAS_COL[lineaDe(pat)][0].toLowerCase()}`, `${LINEAS_COL[lineaDe(pat)][1].toLowerCase()} line`)].filter(Boolean).join(' · '); };
    res(); ['click', 'input', 'change'].forEach(t => pn.addEventListener(t, () => setTimeout(res, 0)));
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
