  // ---------- 5.0 · Trazar con los pasos del libro (alicatados) ----------
  // Los alicatados se trazan como en el libro: una cuadrícula o unas guías, remarcar, las piezas y los colores. Esos pasos no son
  // líneas de compás como los de Estrellas y Rosetas, así que no se rehacen: el motor común los enseña tal cual, con el mismo
  // dibujo que index.html (LIBRO, en comun/libro.js), y pone alrededor lo de esta página: cabecera, etapas, Empezar, fotos,
  // «Mantener la pantalla encendida» y el paso a Teselar. P es el alicatado tal como lo guarda Mosaicos (pasos, paletas, cintas).
  function trazarLibro(pat, P) {
    // Felipe y Mexuar se trazan de dos maneras (P.pasosB): con compás o con cuadrícula. La elección y el paso de cada una
    // se guardan como en index.html (laceria-metodo-<id>, laceria-paso-<id> y laceria-paso-<id>-B)
    const st = PP(pat.id), hayB = !!P.pasosB;
    const leerMet = () => { try { return hayB && localStorage.getItem('laceria-metodo-' + pat.id) === 'B'; } catch (e) { return false; } };
    let metB = leerMet(), PS = metB ? P.pasosB : P.pasos, N = PS.length;
    const claveP = () => 'laceria-paso-' + pat.id + (metB ? '-B' : '');
    const leerPos = () => { let v = metB ? st.pasoB : st.paso; if (v == null) { try { const x = localStorage.getItem(claveP()); if (x !== null) v = +x; } catch (e) { } } return Math.min(Math.max(+v || 0, 0), N); };
    LIBRO.datos(P);   // la geometría de lacería (piezas y cintas), antes de dibujar cualquier paso
    // Lo que se llevaba trazado en index.html (laceria-paso-<id>) sigue donde estaba
    let pos = leerPos(), vistaObj = 'mosaico', tinta = false, lin = 0, nL = 0;   // lin, nL: la línea del paso y cuántas hay, con «Línea a línea» (7.1)
    const HK = 'mosaicos-hecho-v1';
    const hecho = (k, v) => { try { const H = JSON.parse(localStorage.getItem(HK) || '{}') || {}; H[pat.id] = H[pat.id] || {}; if (v) H[pat.id][k] = true; else delete H[pat.id][k]; localStorage.setItem(HK, JSON.stringify(H)); } catch (e) { } };
    const hechoDe = k => { try { return !!((JSON.parse(localStorage.getItem(HK) || '{}') || {})[pat.id] || {})[k]; } catch (e) { return false; } };
    const linea = (w, c, d) => `<svg viewBox="0 0 34 12" aria-hidden="true"><line x1="1" y1="6" x2="33" y2="6" stroke="${c}" stroke-width="${w}"${d ? ' stroke-dasharray="4 3"' : ''}/></svg>`;
    $('etapa').innerHTML = `
      <div class="cz cz-trazado cz-libro">
        <div class="lienzo fijo" id="lz"><div id="tzsvg" role="img"></div>
          <div class="vista-obj" id="vista-obj" role="group" aria-label="${tr('Qué ver del objetivo', 'What to see of the goal')}" hidden><button type="button" data-vo="mosaico">${tr('Mosaico', 'Tiling')}</button><button type="button" data-vo="modulo">${tr('Módulo', 'Module')}</button></div>
          <p class="leyenda-paso" id="leyenda-paso" hidden><span class="lp-prev" aria-hidden="true"></span>${tr('Lo ya trazado', 'Already drawn')} <span class="lp-act" aria-hidden="true"></span>${tr('Este paso', 'This step')}</p></div>
        <div class="panel">
          <section class="tarj" aria-labelledby="steph">
            ${hayB ? `<div class="ops metodo" id="metodo" role="group" aria-label="${tr('Método de trazado', 'Drawing method')}"><button type="button" data-met="A">📐 ${tr('Con compás', 'With compass')}</button><button type="button" data-met="B">▦ ${tr('Con cuadrícula', 'With a grid')}</button></div>` : ''}
            <!-- 5.4: «Anterior / Empezar» arriba, como en Estrellas y Rosetas (antes, bajo el texto del paso y fuera de la pantalla en el iPhone) -->
            <div class="nav"><button id="ant">‹ ${tr('Anterior', 'Previous')}</button><span class="nav-n" id="nav-n" aria-hidden="true"></span><button class="prim" id="sig"></button></div>
            <p class="dots-tit" id="dots-tit">${tr('Pasos del trazado', 'Drawing steps')}</p><div class="dots" id="dots" role="group" aria-labelledby="dots-tit"></div>
            <div aria-live="polite" aria-atomic="true"><p class="cuenta" id="stepn"></p><h2 id="steph" tabindex="-1"></h2><p class="texto-paso" id="stept"></p><p class="tip muted" id="stepc"></p></div>${LL_HTML()}<div id="red-sitio"></div>
            <div class="comprueba mt" id="stepok" hidden></div>
            <div class="ops mt" id="tinta-ops"><button type="button" id="tinta-on" aria-pressed="false">🖋 ${tr('Entintar', 'Inking')}</button></div>
            <div class="tinta-panel mt" id="tinta-panel" hidden></div>
            ${TACTIL ? `<p class="muted" style="margin:8px 0 0">${tr('También puedes deslizar el dibujo a un lado o al otro.', 'You can also swipe the drawing left or right.')}</p>` : ''}
            <div class="ops mt"><button type="button" class="tz-taller-b" id="tz-taller"><svg class="ic-taller" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>${tr('Dibujo a pantalla completa', 'Full-screen drawing')}</button></div>
            ${TACTIL ? `<p class="muted" style="margin:4px 0 0">${tr('Con el móvil en horizontal se abre solo; toca el dibujo para pasar de paso.', 'Turn the phone sideways and it opens by itself; tap the drawing for the next step.')}</p>` : ''}
          </section>
          <section class="tarj" id="med-paso" hidden></section>
          <section class="tarj"><details class="ley-pleg"><summary>${tr('Cómo leer el dibujo', 'How to read the drawing')}</summary>
            <ul class="leyenda">
              <li>${linea(3.2, '#1f55d6')}${tr('Lo de este paso (en azul y más grueso)', 'What this step adds (blue and thicker)')}</li>
              <li>${linea(1.2, '#8d897f')}${tr('Líneas de pasos anteriores (finas y grises)', 'Lines from earlier steps (thin and grey)')}</li>
              <li>${linea(1.2, '#8d897f', 1)}${tr('Circunferencias, arcos y líneas auxiliares (a rayas)', 'Circles, arcs and helper lines (dashed)')}</li>
              <li>${linea(2.2, '#1b1b1b')}${tr('Líneas definitivas del dibujo (negras)', 'Final lines of the drawing (black)')}</li>
            </ul></details>
            <label class="fila mt" id="fila-hecho" hidden><input type="checkbox" id="hecho-papel"> ${tr('Lo he dibujado (Trazar hecha)', 'I have drawn it (Draw done)')}</label>
            ${DIBUJO.encendida.html}
          </section>
        </div>
      </div>`;
    const caja = $('tzsvg'), lz = $('lz'); fijar(lz); DIBUJO.zoomable(lz);
    DIBUJO.encendida.casilla($('encendida'), { valor: () => EST.encendida !== false, poner: v => { EST.encendida = v; guardar(); } });
    $('hecho-papel').checked = !!st.trazada || !!(st.hechoEt && st.hechoEt.trazar) || hechoDe('t');
    $('hecho-papel').onchange = e => { hecho('t', e.target.checked); marcarTrazada(e.target.checked); };   // 6.7: es el «Hecho» de Trazar (antes marcaba Calcar)
    if (hayB) $('metodo').onclick = e => { const b = e.target.closest('[data-met]'); if (!b || (b.dataset.met === 'B') === metB) return;
      metB = b.dataset.met === 'B'; try { localStorage.setItem('laceria-metodo-' + pat.id, b.dataset.met); } catch (err) { }
      PS = metB ? P.pasosB : P.pasos; N = PS.length; pos = leerPos(); lin = 0; pintar(false); b.focus(); };
    $('ll-on').onclick = () => { EST.lineaALinea = !EST.lineaALinea; lin = 0; guardar(); pintar(false); };
    $('vista-obj').onclick = e => { const b = e.target.closest('[data-vo]'); if (!b) return; vistaObj = b.dataset.vo; pintar(false); b.focus(); };

    // ---- El dibujo de cada paso: el de index.html (PATRONES.dibujarPaso), con el paso actual en azul y lo anterior en gris
    function marcarPaso(raiz) {
      const pinta = (sel, fn) => raiz.querySelectorAll(sel).forEach(g => [g, ...g.querySelectorAll('*')].forEach(e => { const s = e.getAttribute('stroke'); if (!s || s === 'none') return; const fl = e.getAttribute('fill'); if (fl && fl !== 'none' && e.tagName !== 'g') return; fn(e); }));
      pinta('.previo', e => e.setAttribute('stroke', '#a7a196'));
      pinta('.actual', e => { e.setAttribute('stroke', '#1d4ed8'); const w = parseFloat(e.getAttribute('stroke-width')); if (w) e.setAttribute('stroke-width', +(w * 1.5).toFixed(3)); });
      $('leyenda-paso').hidden = !(raiz.querySelector('.previo') && raiz.querySelector('.actual'));
    }
    function objetivoSvg() {
      const mod = vistaObj === 'modulo', pal = Object.values(P.paletas)[0], [vx, vy, vw, vh] = P.vistas[mod ? 'mod' : '2x2'];
      let s = LIBRO.renderLazo(LIBRO.datos(P), { x0: vx, y0: vy, w: vw, h: vh, cols: pal.cols, over: {}, ribbon: pal.ribbon, outline: pal.outline, rw: P.rw, ow: P.ow, interlace: P.tipo !== 'mosaico' }).replace('<svg ', '<svg style="pointer-events:none" ')
      // 5.4 · El mosaico llena el cuadro del dibujo (antes, apaisado, dejaba dos bandas vacías arriba y abajo); el módulo se ve entero
      if (!mod) s = s.replace('preserveAspectRatio="xMidYMid meet"', 'preserveAspectRatio="xMidYMid slice"');
      // «Módulo»: la pieza mínima que se repite, grande, con su contorno a rayas
      if (mod) { const i = s.lastIndexOf('</svg>'); s = s.slice(0, i) + `<rect x="0" y="0" width="${vw + 2 * vx}" height="${vh + 2 * vy}" fill="none" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4" vector-effect="non-scaling-stroke"/>` + s.slice(i); }
      return `<div class="fade">${s}</div>`;
    }
    function ponerDibujo(svg, anim) {
      // Si el dibujo nuevo entra con fundido, el anterior se queda debajo (quieto) hasta que termina
      const viejo = caja.querySelector(':scope>.capas>.nuevo') || caja;
      if (anim && /^<div class="fade">/.test(svg) && caja.innerHTML) {
        const v = viejo.innerHTML.replace(/ class="([^"]*)"/g, (m, c) => { const k = c.split(/\s+/).filter(x => x && !['draw', 'fade', 'dib'].includes(x)).join(' '); return k ? ` class="${k}"` : ''; });
        caja.innerHTML = `<div class="capas"><div class="viejo" aria-hidden="true">${v}</div><div class="nuevo">${svg}</div></div>`;
        clearTimeout(ponerDibujo.t); ponerDibujo.t = setTimeout(() => { const x = caja.querySelector('.capas>.viejo'); if (x) x.remove(); }, 1000);
      } else caja.innerHTML = REDUCIR.matches || !anim ? svg.replace(/^<div class="fade">/, '<div>') : svg;
      const raiz = caja.querySelector(':scope>.capas>.nuevo') || caja, sv = raiz.querySelector('svg');
      if (sv) sv.classList.add('dib');   // la lupa (DIBUJO.zoomable) amplía el svg.dib
      return raiz;
    }

    // ---- El dibujo de un paso y el de Entintar. El Lazo de 8 tiene los suyos (layers y su cinta ya dibujada), como en index.html
    const BLANCO = { cols: Array(9).fill('#ffffff'), ribbon: '#ffffff', outline: '#222222', rw: 0.62, ow: 0.08 };
    function pasoSvg(n) {
      if (P.id !== 'lazo8') return LIBRO.PATRONES.dibujarPaso(P, n, LIBRO.renderLazo, PS);
      if (n <= 6) return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3.5 -4.5 31 31.5" width="100%"><rect x="-2.5" y="-2.5" width="29" height="29" fill="#fffefa"/><defs><clipPath id="tzclip"><rect x="-2.5" y="-2.5" width="29" height="29"/></clipPath></defs>${LIBRO.layers(n)}</svg>`;
      const o = { x0: -2.5, y0: -2.5, w: 29, h: 29, ...BLANCO, interlace: n >= 8, frame: true };
      if (n === 9) { const a = P.paletas['Alcázar']; o.cols = a.cols; o.ribbon = a.ribbon; o.outline = a.outline; }
      return `<div class="fade">${LIBRO.renderLazo(LIBRO.D_LAZO, o).replace('<svg ', '<svg style="pointer-events:none" ')}</div>`;
    }
    function tintaSvg() {
      if (P.id !== 'lazo8') return LIBRO.PATRONES.dibujarTinta(P, LIBRO.renderLazo, PS);
      const o = { x0: -2.5, y0: -2.5, w: 29, h: 29, ...BLANCO, outline: '#111111', ow: 0.11, interlace: true, frame: true };
      const g = LIBRO.PATRONES.lapiz(LIBRO.layers(3).replace(/ clip-path="[^"]*"/g, ''), 1);
      return LIBRO.renderLazo(LIBRO.D_LAZO, o).replace('<svg ', '<svg style="pointer-events:none" ').replace(/<\/svg>\s*$/, `<defs><clipPath id="tzclip3"><rect x="-2.5" y="-2.5" width="29" height="29"/></clipPath></defs><g class="tinta-lapiz" stroke-dasharray="0.22 0.16" clip-path="url(#tzclip3)">${g}</g></svg>`);
    }

    // ---- Medidas en tu papel (las de index.html: BASE y MEDPASO, en cm, con la pieza elegida en «1 · Empezar»)
    const num = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toLocaleString(EN ? 'en' : 'es', { minimumFractionDigits: 0, maximumFractionDigits: d });
    const cmTxt = c => { const q = Math.abs(c * 20 - Math.round(c * 20)) < 1e-6 && Math.abs(c * 10 - Math.round(c * 10)) > 1e-6; return num(c, q ? 2 : 1) + ' cm'; };
    const papelX = () => { try { const X = (JSON.parse(localStorage.getItem('mosaicos-papel-trazar') || '{}'))[pat.id]; return X && X.k > 0 ? X : null; } catch (e) { return null; } };
    const descX = X => (X.p === 'medida' ? tr(`papel de ${num(X.w)} × ${num(X.h)} cm`, `${num(X.w)} × ${num(X.h)} cm paper`) : `${X.p} ${X.o === 'h' ? tr('horizontal', 'landscape') : tr('vertical', 'portrait')}`) + ' · ' + (Math.abs(X.l[0] - X.l[1]) < 0.01 ? tr(`pieza de ${num(+X.l[0].toFixed(1))} cm de lado`, `${num(+X.l[0].toFixed(1))} cm tile`) : tr(`pieza de ${num(+X.l[0].toFixed(1))} × ${num(+X.l[1].toFixed(1))} cm`, `${num(+X.l[0].toFixed(1))} × ${num(+X.l[1].toFixed(1))} cm tile`));
    function medidasPaso() {
      const el = $('med-paso'), X = papelX(), ir = `<p class="mp-mas"><button type="button" class="enlace" id="mp-cambiar">${X ? tr('Cambiar en «Empezar»', 'Change it in «Start»') : tr('Elegir el papel en «Empezar»', 'Choose the paper in «Start»')}</button></p>`;
      // 5.5 · Sin papel elegido, una sola línea (antes, título, párrafo y enlace: unos 150 px debajo de cada paso)
      if (!X) { el.innerHTML = `<p class="mp-una"><span><b>${tr('Tu papel', 'Your paper')}</b> <span class="muted">· ${tr('aún sin elegir: elígelo para ver las medidas en cm', 'not chosen yet: choose it to see the sizes in cm')}</span></span><button type="button" class="enlace" id="mp-cambiar">${tr('Elegir ›', 'Choose ›')}</button></p>`; el.hidden = false; $('mp-cambiar').onclick = () => location.replace('#e/' + pat.id + '/proyecto'); return; }
      else {
        const k = P.k || 1, G = P.G || {}, cmv = v => cmTxt(v === 'rw' ? P.rw * X.k : typeof v === 'string' && v.startsWith('G.') ? (v === 'G.s2' ? 2 * G.s : G[v.slice(2)]) * k * X.k : v * k * X.k), base = (LIBRO.BASE[P.id] || []).map(([a, b, v]) => [tr(a, b), cmv(v)]);
        const propio = !metB && pos > 0 && LIBRO.MEDPASO[P.id] && LIBRO.MEDPASO[P.id][pos];
        let L = propio ? propio.map(([a, b, v]) => [tr(a, b), cmv(v)]) : pos === 0 ? base : base.slice(0, 1);
        if (pos === 0 && X.w && X.h) L = L.concat([[X.cx != null ? tr('La primera pieza de tu obra', 'The first piece of your artwork') : tr('La pieza del centro, en el centro de tu hoja', 'The middle piece, in the middle of your sheet'), tr(`${cmTxt(+(X.cx != null ? X.cx : X.w / 2).toFixed(1))} del borde izquierdo · ${cmTxt(+(X.cy != null ? X.cy : X.h / 2).toFixed(1))} del de arriba`, `${cmTxt(+(X.cx != null ? X.cx : X.w / 2).toFixed(1))} from the left edge · ${cmTxt(+(X.cy != null ? X.cy : X.h / 2).toFixed(1))} from the top`)]]);
        if (pos > 0 && !propio) { const M = P.modulo, A = M && M.tipo === 'hex' ? [2 * M.R * Math.sqrt(3) / 2, 0] : M ? [M.m, 0] : [P.W, 0], B = M && M.tipo === 'hex' ? [M.R * Math.sqrt(3) / 2, 1.5 * M.R] : M ? [0, M.m] : [0, P.H], a = Math.hypot(...A) * X.k, b = Math.hypot(...B) * X.k;
          L = L.concat([M && M.tipo === 'hex' ? [tr('De un centro al siguiente', 'From one centre to the next'), tr(`${cmTxt(a)}, en seis direcciones (cada 60°)`, `${cmTxt(a)}, in six directions (every 60°)`)]
            : [tr('De un centro al siguiente', 'From one centre to the next'), Math.abs(a - b) < 0.005 ? tr(`${cmTxt(a)}, a los lados y arriba y abajo`, `${cmTxt(a)}, sideways and up and down`) : tr(`${cmTxt(a)} a los lados y ${cmTxt(b)} arriba y abajo`, `${cmTxt(a)} sideways and ${cmTxt(b)} up and down`)]]);
          // 8.2 · El módulo (lo del libro) y la pieza (lo que se repite en tu papel) no siempre son lo mismo: aquí se dice
          const am = M && M.tipo === 'hex' ? 1.5 * Math.sqrt(3) * M.R * M.R : M ? M.m * M.m : 0, nm = am ? X.l[0] * X.l[1] / (am * X.k * X.k) : 0;
          if (nm > 1.5 && Math.abs(nm - Math.round(nm)) < 0.03 && /m[óo]dul/i.test(PS[pos - 1].h + PS[pos - 1].t)) L.push([tr('La pieza de tu papel', 'The tile on your paper'), tr(`${Math.round(nm)} módulos`, `${Math.round(nm)} modules`)]); }
        el.innerHTML = `<h3 style="margin-top:0">${tr('Tu papel', 'Your paper')} <span class="muted">· ${esc(descX(X))}</span></h3><ul>` + L.map(([t, v]) => `<li>${t}: <b>${v}</b></li>`).join('') + '</ul>' + ir;
      }
      el.hidden = false;
      $('mp-cambiar').onclick = () => location.replace('#e/' + pat.id + '/proyecto');
    }

    // ---- «Comprueba antes de seguir» y «Entintar» (los de index.html)
    function comprobar() {
      const el = $('stepok'); if (pos === 0) { el.hidden = true; return; }
      const X = papelX(), ancho = X && P.tipo === 'cinta' ? cmTxt(P.rw * X.k) : null, L = LIBRO.comprobaciones(P, pos, PS, metB, ancho);
      el.hidden = !L.length;
      el.innerHTML = L.length ? `<p class="ok-t">${typeof icono === 'function' ? icono('hecho') : '✓ '}<b>${tr('Comprueba antes de seguir', 'Check before you go on')}</b></p><ul>` + L.map(t => `<li>${t}</li>`).join('') + '</ul>' : '';
    }
    function verTinta() {
      tinta = true; lz.classList.add('paso'); const cinta = P.tipo === 'cinta', X = papelX(), ancho = X && cinta ? cmTxt(P.rw * X.k) : null;
      ponerDibujo(`<div class="fade">${tintaSvg()}</div>`, false);
      caja.setAttribute('aria-label', tr('Qué se repasa con tinta: el dibujo final, en trazo grueso; el lápiz de la construcción, fino y a rayas', 'What to ink: the final drawing in a thick line; the construction pencil, thin and dashed'));
      $('leyenda-paso').hidden = true; $('vista-obj').hidden = true;
      const m = (d, w) => `<svg class="tinta-m" viewBox="0 0 34 10" width="34" height="10" aria-hidden="true" focusable="false"><line x1="2" y1="5" x2="32" y2="5" stroke="currentColor" stroke-width="${w}" stroke-linecap="round"${d ? ' stroke-dasharray="4 3"' : ''}/></svg>`;
      const L = [tr('Repasa con tinta solo las líneas gruesas y continuas: son el dibujo definitivo.', 'Go over only the thick, solid lines in ink: they are the final drawing.'),
        cinta ? tr('En cada cruce, la cinta que pasa por debajo se corta a los dos lados de la que pasa por encima: levanta la pluma al llegar y sigue al otro lado.', 'At every crossing, the strap that goes under stops on both sides of the one that goes over: lift the pen when you reach it and carry on at the other side.') + (ancho ? tr(` La cinta mide ${ancho} de ancho en tu papel.`, ` The strap is ${ancho} wide on your paper.`) : '')
          : tr('Repasa cada pieza entera, de vértice a vértice: todas quedan cerradas.', 'Go over each whole piece, from vertex to vertex: they all end up closed.'),
        tr('Deja secar la tinta y borra el lápiz: la cuadrícula, las circunferencias y las líneas prolongadas.', 'Let the ink dry and rub out the pencil: the grid, the circles and the extended lines.')];
      $('tinta-panel').innerHTML = `<p class="tinta-ley"><span>${m(false, 3.2)}${tr('Con tinta', 'In ink')}</span><span>${m(true, 1.2)}${tr('Lápiz: se borra', 'Pencil: rub it out')}</span></p><ol>` + L.map(t => `<li>${t}</li>`).join('') + `</ol><div class="ops"><button type="button" id="tinta-off">${tr('Volver al paso', 'Back to the step')}</button></div>`;
      $('tinta-panel').hidden = false; $('tinta-on').setAttribute('aria-pressed', 'true');
      $('tinta-off').onclick = () => { pintar(false); $('tinta-on').focus(); };
    }
    $('tinta-on').onclick = () => { if (tinta) pintar(false); else verTinta(); };

    // ---- Un paso
    function pintar(anim) {
      tinta = false; $('tinta-panel').hidden = true; $('tinta-on').setAttribute('aria-pressed', 'false');
      const obj = pos === 0, s = obj ? null : PS[pos - 1], fin = pos === N;
      const h = obj ? tr('El objetivo', 'The goal') : s.h;
      const t = obj ? (vistaObj === 'modulo' ? tr('Este es el módulo: la parte más pequeña que se repite (su contorno va a rayas). Dibujando solo esta parte y repitiéndola, sale todo el mosaico. Pulsa «Empezar» para ver el primer paso.', 'This is the module: the smallest part that repeats (its outline is dashed). Draw only this part and repeat it, and the whole tiling appears. Tap “Start” to see the first step.')
        : tr(`Este es el mosaico que vas a dibujar, con los colores ${P.coleccion === 'alhambra' ? 'de la Alhambra' : 'del Alcázar'}. Pulsa «Empezar» para ver el primer paso. Puedes dibujarlo en un borrador, para calcarlo después, o directamente en la hoja buena.`, `This is the mosaic you are going to draw, in the ${P.coleccion === 'alhambra' ? 'Alhambra' : 'Alcázar'} colors. Tap “Start” to see the first step. You can draw it on a rough sheet, to transfer it later, or straight onto the good sheet.`)) : s.t;
      $('stepn').textContent = obj ? tr('Antes de empezar', 'Before you start') : tr(`Paso ${pos} de ${N}`, `Step ${pos} of ${N}`);
      enPaso(!obj, `${pos} ${tr('de', 'of')} ${N}`);   // 6.7: barra fija abajo en el iPhone
      $('steph').textContent = h; $('stept').textContent = SENC && obj ? t.replace('Pulsa «Empezar»', 'Pulsa «Ver el paso 1»').replace('Tap “Start”', 'Tap “See step 1”') : t;   /* 8.1: el botón verde ya no se llama «Empezar» */ $('stepc').textContent = obj ? '' : s.c || ''; $('stepc').hidden = obj || !s.c;
      lz.classList.toggle('paso', !obj);   // 5.5 · los pasos, con el marco a la forma del dibujo (el objetivo llena su cuadro)
      const raiz = ponerDibujo(obj ? objetivoSvg() : pasoSvg(pos), anim);
      marcarPaso(raiz);
      // 7.1 · Línea a línea (no en la red de partida, que lleva «Cómo hacer la red»)
      const X = papelX(), red = pos === 1 ? redHTML(pat, P, metB) : '', L = obj || red ? [] : lineasLibro(raiz), porLinea = !!(L.length && EST.lineaALinea);
      nL = L.length; lin = porLinea ? Math.min(lin, nL - 1) : 0; if (porLinea) verLineaLibro(raiz, L, lin);
      ponerLL(nL, lin, porLinea ? descLineaLibro(raiz, L[lin], X ? X.k : 0) : ''); if (porLinea) enPaso(true, tr(`Línea ${lin + 1} de ${nL}`, `Line ${lin + 1} of ${nL}`)); $('red-sitio').innerHTML = red;
      if (porLinea) $('stepn').textContent += tr(` · línea ${lin + 1} de ${nL}`, ` · line ${lin + 1} of ${nL}`);
      caja.setAttribute('aria-label', obj ? h : tr(`Dibujo del paso ${pos}: ${h}`, `Drawing for step ${pos}: ${h}`));
      $('vista-obj').hidden = !obj; $('vista-obj').querySelectorAll('[data-vo]').forEach(b => { b.classList.toggle('on', b.dataset.vo === vistaObj); b.setAttribute('aria-pressed', b.dataset.vo === vistaObj); });
      $('tinta-ops').hidden = obj;
      $('dots').innerHTML = `<button type="button" data-step="0" title="${esc(tr('El objetivo', 'The goal'))}" aria-label="${esc(tr('El objetivo', 'The goal'))}"${obj ? ' class="on" aria-current="step"' : ''}>★</button>` + PS.map((q, i) => `<button type="button" data-step="${i + 1}" title="${esc(q.h)}" aria-label="${esc(tr('Paso', 'Step') + ' ' + (i + 1) + ': ' + q.h)}"${i + 1 === pos ? ' class="on" aria-current="step"' : ''}>${i + 1}</button>`).join('');
      if (hayB) $('metodo').querySelectorAll('[data-met]').forEach(b => { const on = (b.dataset.met === 'B') === metB; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      { const ds = $('dots'), on = ds.querySelector('.on'); if (on && ds.scrollWidth > ds.clientWidth) ds.scrollLeft = on.offsetLeft - ds.offsetLeft - (ds.clientWidth - on.offsetWidth) / 2; }
      $('ant').disabled = obj;
      // 8.1 · Con las pantallas sencillas: el botón verde no se llama como el paso 1 («Empezar») y el último paso lleva a «Pasar al papel»
      $('sig').textContent = obj ? (SENC ? tr('Ver el paso 1 ›', 'See step 1 ›') : tr('Empezar ›', 'Start ›')) : fin ? (SENC ? tr('Siguiente: Pasar al papel ›', 'Next: Move to paper ›') : tr('Siguiente: repetir la pieza ›', 'Next: repeat the tile ›')) : tr('Siguiente ›', 'Next ›');
      $('fila-hecho').hidden = !fin;
      if (SENC) { sencRepNota(pat, fin); sencUltimo(fin); }
      comprobar(); medidasPaso();
      // 6.7 · Ya no se marca solo al llegar al último paso
      if (metB) st.pasoB = pos; else st.paso = pos; guardar();
      try { localStorage.setItem(claveP(), pos); } catch (e) { }
    }
    // Tras el cambio de paso el dibujo fijo puede cambiar de alto (--fijo se pone al medirlo): se mira dos fotogramas después.
    // 5.5 · Lo que se deja a la vista es «‹ Anterior / Siguiente ›» (desde la 5.4 van encima de los pasos): antes se bajaba hasta
    // «Pasos del trazado» y los botones quedaban debajo de la barra fija «Paso a paso · Cómo leerlo · Fotos». scroll-padding-top
    // ya suma la cabecera, el dibujo fijo y esa barra.
    const verTexto = foco => requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!$('sig') || !$('paso-t') && !$('steph')) return;   // ya no se está en Trazar
      const t = $('steph'), nav = $('sig').parentNode, x = $('stept').getBoundingClientRect(), n = nav.getBoundingClientRect();
      const bajo = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      if (barraFija()) { const tt = $('dots') || t, r = tt.getBoundingClientRect(); if (r.top < bajo - 1 || r.top > bajo + 40) tt.scrollIntoView({ block: 'start', behavior: REDUCIR.matches ? 'auto' : 'smooth' }); }   // 6.7: los puntos de los pasos y el título, justo bajo el dibujo
      else if (n.top < bajo - 1 || n.bottom > innerHeight || Math.min(x.bottom, x.top + 60) > innerHeight) nav.scrollIntoView({ block: 'start', behavior: REDUCIR.matches ? 'auto' : 'smooth' });
      if (foco) t.focus({ preventScroll: true });
    }));
    const ir = (n, foco, directo) => {
      if (!directo && !tinta && EST.lineaALinea && nL && Math.abs(n - pos) === 1 && lin + n - pos >= 0 && lin + n - pos < nL) { lin += n - pos; pintar(false); return; }
      if (n > N) { if (SENC) sencHecho(pat, 'trazar', true); location.replace('#e/' + pat.id + '/' + (SENC ? sencDestino(pat, 'papel') : 'teselar')); return; }
      n = Math.max(0, Math.min(N, n)); if (n === pos && !tinta) return; const adelante = n > pos; pos = n; lin = adelante || directo ? 0 : 1e9; pintar(adelante); verTexto(foco);
    };
    $('ant').onclick = () => ir(pos - 1); $('sig').onclick = () => ir(pos + 1);
    $('dots').onclick = e => { const b = e.target.closest('[data-step]'); if (b) ir(+b.dataset.step, true, true); };
    let x0 = null, y0 = null;
    lz.addEventListener('touchstart', e => { if (e.touches.length === 1) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; } else x0 = null; }, { passive: true });
    lz.addEventListener('touchend', e => { if (x0 == null || lz.classList.contains('ampliado')) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) ir(pos + (dx < 0 ? 1 : -1)); }, { passive: true });
    teclas = e => { if (pantalla !== 'trazar' || document.querySelector('.dlg:not([hidden])') || (document.activeElement && document.activeElement.closest && document.activeElement.closest('[role=tablist]')) || /INPUT|SELECT|TEXTAREA/.test((document.activeElement || {}).tagName)) return; if (e.key === 'ArrowRight') { ir(pos + 1); e.preventDefault(); } else if (e.key === 'ArrowLeft') { ir(pos - 1); e.preventDefault(); } };
    pintar(false);
    TALLER_TZ.enlazar({ dibujo: () => caja, titulo: () => $('steph'), cuenta: () => $('stepn'), texto: () => $('stept'), ant: () => $('ant'), sig: () => $('sig') });   // 5.5
  }
