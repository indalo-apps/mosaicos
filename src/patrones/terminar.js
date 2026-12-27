/* ===== Mosaicos · para terminar la obra (3.42) · © 2026 Carlos Moreno Otto =====
   - TERMINAR.docSVG(w, h): un «documento» con la misma forma que los de PDFS (linea, circulo, relleno, texto…) que, en vez de
     un PDF, guarda un dibujo SVG en centímetros. Así la plantilla que se imprime y la que se ve en la pantalla son la misma.
   - TERMINAR.mesaLuz(o): la plantilla a tamaño real en la pantalla (iPad o móvil) para calcarla con el papel encima, con la
     pantalla encendida, la escala ajustada con una regla y el toque bloqueado mientras se calca.
   - TERMINAR.practica(o): una hoja A4 de práctica, con el modelo pequeño a la izquierda y el mismo hueco vacío a la derecha.
   No depende del motor de cada colección: quien lo llama le da la función que dibuja. */
const TERMINAR = (function () {
  const EN = () => document.documentElement.lang === 'en';
  const t = (es, en) => (EN() ? en : es);
  const gris = g => { const v = Math.round(Math.max(0, Math.min(1, +g || 0)) * 255); return `rgb(${v},${v},${v})`; };
  const n2 = v => (+v).toFixed(3).replace(/\.?0+$/, '');
  const escX = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let recorteSVG = 0;

  // ---------- El documento que guarda SVG (cm). Los grosores de PDFS van en mm y las rayas en mm ----------
  function docSVG(w, h) {
    const P = []; let ox = 0, oy = 0, grueso = 1, negro = false;
    // 5.6 · Para la mesa de luz: la caja de lo dibujado (sin textos) y las rectas horizontales y verticales (por donde partir)
    const C = [Infinity, Infinity, -Infinity, -Infinity], E = [];
    const ver = (x, y) => { x += ox; y += oy; if (x < C[0]) C[0] = x; if (y < C[1]) C[1] = y; if (x > C[2]) C[2] = x; if (y > C[3]) C[3] = y; };
    // 6.4 · Solo las líneas oscuras (las del dibujo) van en negro y con el grosor elegido; las guías, finas y en gris
    const tr = (g, wmm, rayas) => { const osc = (+g || 0) < 0.5; return `stroke="${negro && osc ? '#000' : gris(g)}" stroke-width="${n2(Math.max(0.01, (wmm || 0.25) / 10 * (osc ? grueso : 1)))}"${rayas ? ` stroke-dasharray="${rayas.map(v => n2(v / 10)).join(' ')}"` : ''}`; };
    return {
      w, h,
      nuevaPagina() { }, recortar(x, y, ww, hh, dx, dy) { ox = dx; oy = dy; }, finRecorte() { ox = 0; oy = 0; },
      linea(x1, y1, x2, y2, g = 0, wmm = 0.25, rayas) { ver(x1, y1); ver(x2, y2);
        if (Math.abs(x1 - x2) < 1e-3 && Math.abs(y1 - y2) > 0.3) E.push(['x', x1 + ox, Math.abs(y1 - y2)]); else if (Math.abs(y1 - y2) < 1e-3 && Math.abs(x1 - x2) > 0.3) E.push(['y', y1 + oy, Math.abs(x1 - x2)]);
        P.push(`<line x1="${n2(x1 + ox)}" y1="${n2(y1 + oy)}" x2="${n2(x2 + ox)}" y2="${n2(y2 + oy)}" ${tr(g, wmm, rayas)}/>`); },
      trazo(pts, g, wmm) { pts.forEach(p => ver(p.x, p.y));
        P.push(`<polyline points="${pts.map(p => n2(p.x + ox) + ',' + n2(p.y + oy)).join(' ')}" fill="none" stroke="${gris(g)}" stroke-width="${n2(wmm / 10)}" stroke-linejoin="round"/>`);
      },
      conRecorte(pts, dibujar) {
        const id = 'papel-recorte-' + ++recorteSVG;
        P.push(`<defs><clipPath id="${id}"><polygon points="${pts.map(p => n2(p.x + ox) + ',' + n2(p.y + oy)).join(' ')}"/></clipPath></defs><g clip-path="url(#${id})">`);
        dibujar();
        P.push('</g>');
      },
      circulo(cx, cy, r, g = 0, wmm = 0.25, rayas) { ver(cx - r, cy - r); ver(cx + r, cy + r); P.push(`<circle cx="${n2(cx + ox)}" cy="${n2(cy + oy)}" r="${n2(r)}" fill="none" ${tr(g, wmm, rayas)}/>`); },
      relleno(pts, g) { if (pts && pts.length > 2) { pts.forEach(q => ver(q.x, q.y)); P.push(`<path d="M${pts.map(q => n2(q.x + ox) + ' ' + n2(q.y + oy)).join('L')}Z" fill="${gris(g)}" stroke="none"/>`); } },
      texto(x, y, s, pt = 9, g = 0.25) { P.push(`<text x="${n2(x + ox)}" y="${n2(y + oy)}" font-size="${n2(pt * 2.54 / 72)}" fill="${gris(g)}" font-family="'Alegreya Sans', system-ui, sans-serif">${escX(s)}</text>`); },
      blob() { return null; },
      // Para la mesa de luz: líneas más gruesas y en negro, que se vean bien a través del papel
      estilo(o) { grueso = o.grueso || 1; negro = !!o.negro; },
      cuerpo() { return P.join(''); },
      caja() { return C[0] <= C[2] ? { x0: C[0], y0: C[1], x1: C[2], y1: C[3] } : null; },
      ejes() { return E; },
      svg() { return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n2(w)} ${n2(h)}" width="${n2(w)}cm" height="${n2(h)}cm">${P.join('')}</svg>`; }
    };
  }

  // ---------- Escala de la pantalla: píxeles por centímetro, ajustados con una regla ----------
  const CLAVE = 'mosaicos-mesa-v1';
  const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE) || '{}') || {}; } catch (e) { return {}; } };
  const guardarM = o => { try { localStorage.setItem(CLAVE, JSON.stringify(Object.assign(leer(), o))); } catch (e) { } };
  // Sin ajustar: una estimación por el tipo de pantalla (los navegadores dicen 96 px por pulgada aunque no sea verdad)
  // 5.6 · Los px CSS por cm de cada familia: iPad 132 por pulgada, iPad mini 163, iPhone de 3x 153, iPhone de 2x 163
  function estimar() {
    const tactil = matchMedia('(pointer: coarse)').matches, corto = Math.min(screen.width, screen.height);
    if (tactil && corto >= 700) return corto < 760 ? 64.17 : 51.97;   // 744 de ancho: iPad mini 6 y 7 (el mini 5, de 768 como el iPad de 9,7, se toma por iPad: se afina eligiéndolo)
    if (tactil) return (window.devicePixelRatio || 2) >= 3 ? 60.37 : 64.17;
    return 96 / 2.54;
  }
  const pxcm = () => +leer().pxcm || estimar();

  // ---------- Pantalla encendida ----------
  let candado = null;
  async function encender(si) {
    try { if (si && 'wakeLock' in navigator && !candado) { candado = await navigator.wakeLock.request('screen'); candado.addEventListener('release', () => { candado = null; }); } else if (!si && candado) { await candado.release(); candado = null; } } catch (e) { candado = null; }
  }

  // ---------- Mesa de luz ----------
  // o: { titulo, w, h (cm del papel), dibujar(doc), id (para recordar las partes hechas) }
  // 5.6 · Pensada sobre todo para el iPad: solo la zona del dibujo, pantalla completa, partes elegidas por la app (girando el
  // dibujo si salen menos), cortes por las rectas del dibujo, mapa de partes con las hechas, franja para casar la hoja,
  // marcas de las esquinas, escala por modelo, consejos y un botón que apaga la luz para ver lo que llevas calcado.
  const SOLAPE = 1;   // cm que se repiten entre una parte y la siguiente: ahí se casa la hoja con lo ya calcado
  const MODELOS = [['ipad', 51.97, 'iPad, iPad Air o iPad Pro', 'iPad, iPad Air or iPad Pro'], ['mini', 64.17, 'iPad mini', 'iPad mini'],
    ['iphone', 60.37, 'iPhone 12 o posterior', 'iPhone 12 or later'], ['iphone2', 64.17, 'iPhone SE, 11 o XR', 'iPhone SE, 11 or XR']];
  // 6.4 · Grosor de la línea en tres niveles: [multiplicador, texto]; las líneas finales van a 0,45 mm × el multiplicador
  const LINEA = { fina: [1.1, 'fina · 0,5 mm', 'fine · 0.5 mm'], media: [1.8, 'media · 0,8 mm', 'medium · 0.8 mm'], gruesa: [2.7, 'gruesa · 1,2 mm', 'thick · 1.2 mm'] };
  // 6.4 · Lo que lleva calcado una plantilla en la mesa de luz (por su id): { hechas, total } o null
  function progreso(id) {
    const p = (leer().partes || {})[String(id).slice(0, 80)]; if (!p || !p.firma) return null;
    const m = /^(\d+)x(\d+)/.exec(p.firma); return { hechas: (p.hechas || []).length, total: m ? +m[1] * +m[2] : 0 };
  }
  const esTableta = () => matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) >= 700;
  // Dónde partir un largo L en n trozos de como mucho m cm: en trozos iguales, pero llevando cada corte a una recta del dibujo
  // (borde de pieza) si hay una cerca y los trozos siguen cabiendo
  function cortes(L, m, rectas) {
    const n = L <= m + SOLAPE ? 1 : Math.ceil(L / m), c = [0];
    for (let i = 1; i < n; i++) {
      const ideal = i * L / n, ant = c[i - 1], max = ant + m, min = Math.max(ant + 0.5, L - (n - i) * m), tol = Math.min(m * 0.25, L / n * 0.3);
      let mejor = null, pm = 0;
      for (const [v, largo] of rectas) { if (v < min || v > max || Math.abs(v - ideal) > tol) continue; const p = largo / (1 + Math.abs(v - ideal)); if (p > pm) { pm = p; mejor = v; } }
      c.push(mejor === null ? Math.min(max, Math.max(min, ideal)) : mejor);
    }
    c.push(L);
    return c;
  }
  // Rectas del dibujo a lo largo de un eje: [posición, largo total], sumando las que caen en el mismo sitio
  function rectas(ejes, eje, desde) {
    const m = new Map();
    for (const [e, v, l] of ejes) if (e === eje) { const k = Math.round((v - desde) * 100) / 100; m.set(k, (m.get(k) || 0) + l); }
    return [...m].filter(([, l]) => l > 2);
  }
  function mesaLuz(o) {
    const ant = document.activeElement, st = leer(), clave = String(o.id || o.titulo).slice(0, 80);
    let linea = LINEA[st.linea] ? st.linea : st.grueso === false ? 'fina' : 'media', bloq = false, cal = !st.pxcm || !st.vistoConsejos, luz = true, sinBarra = false, rotar = null;
    // 5.7 · «Solo las líneas finales» (sin guías), paso a paso (de la construcción a las líneas finales) y «solo el centro» (una pantalla)
    // 6.4 · De partida, solo las líneas finales (las guías, si se piden, finas y grises); «Solo una zona» de n × n piezas (o.zonas)
    let finales = !!o.finales && st.finales !== false, porPasos = false, soloCentro = false, zonaP = null, tarjeta = !!st.tarjeta, modelo = st.modelo || null;
    // Sin aparato guardado: el que corresponde a la estimación (dos aparatos tienen la misma medida: se elige por el tipo de pantalla)
    if (!modelo) { const e = +st.pxcm || estimar(), tab = esTableta(); const m = MODELOS.find(([id, v]) => Math.abs(v - e) < 0.05 && (tab ? /^(ipad|mini)$/ : /^iphone/).test(id)); modelo = m ? m[0] : null; }
    const estilo = () => ({ grueso: LINEA[linea][0], negro: true }), txtLinea = () => t(`Línea ${LINEA[linea][1]}`, `Line ${LINEA[linea][2]}`);
    const cap = document.createElement('div');
    cap.className = 'ml'; cap.setAttribute('role', 'dialog'); cap.setAttribute('aria-modal', 'true'); cap.setAttribute('aria-label', t('Mesa de luz', 'Light table'));
    const fsOk = !!(cap.requestFullscreen || cap.webkitRequestFullscreen);
    cap.innerHTML = `
      <div class="ml-zona" id="ml-zona" tabindex="0" aria-label="${escX(t('Plantilla a tamaño real. Toca para enseñar u ocultar los botones', 'Full-size template. Tap to show or hide the buttons'))}"><div class="ml-hoja" id="ml-hoja"></div><div class="ml-oscuro" id="ml-osc" hidden></div></div>
      <div class="ml-barra" id="ml-barra">
        <button type="button" class="ml-b" id="ml-x">✕ ${t('Cerrar', 'Close')}</button>
        <button type="button" class="ml-b" id="ml-bloq" aria-pressed="false">🔒 ${t('Bloquear', 'Lock')}</button>
        <button type="button" class="ml-b" id="ml-luz" aria-pressed="false">🌗 ${t('Ver tu calco', 'See your tracing')}</button>
        <button type="button" class="ml-b" id="ml-mapa">▦ ${t('Partes', 'Parts')}</button>
        <button type="button" class="ml-b" id="ml-hecha" aria-pressed="false">✓ ${t('Parte hecha', 'Part done')}</button>
        <button type="button" class="ml-b" id="ml-op" aria-expanded="false" aria-controls="ml-opc">⚙ ${t('Opciones', 'Options')}</button>
        <div class="ml-opc" id="ml-opc" hidden>
        ${o.pasos ? `<button type="button" class="ml-b" id="ml-pas" aria-pressed="false">👣 ${t('Paso a paso', 'Step by step')}</button>` : ''}
        ${o.finales ? `<button type="button" class="ml-b" id="ml-fin" aria-pressed="${finales}">${t('Solo las líneas finales', 'Final lines only')}</button>` : ''}
        <button type="button" class="ml-b" id="ml-gr"></button>
        <button type="button" class="ml-b" id="ml-rot" aria-pressed="false">↻ ${t('Girar el dibujo', 'Turn the drawing')}</button>
        ${fsOk ? `<button type="button" class="ml-b" id="ml-fs" aria-pressed="false">⛶ ${t('Pantalla completa', 'Full screen')}</button>` : ''}
        <button type="button" class="ml-b" id="ml-cal">📏 ${t('Escala y consejos', 'Scale and tips')}</button>
        </div>
        <p class="ml-pos" id="ml-pos" aria-live="polite"></p>
      </div>
      <div class="ml-mover" id="ml-mover">
        <button type="button" class="ml-b" data-m="izq" aria-label="${t('Parte de la izquierda', 'Part to the left')}">◀</button>
        <button type="button" class="ml-b" data-m="arr" aria-label="${t('Parte de arriba', 'Part above')}">▲</button>
        <button type="button" class="ml-b" data-m="aba" aria-label="${t('Parte de abajo', 'Part below')}">▼</button>
        <button type="button" class="ml-b" data-m="der" aria-label="${t('Parte de la derecha', 'Part to the right')}">▶</button>
      </div>
      ${o.pasos ? `<div class="ml-pasos" id="ml-pasos" hidden><button type="button" class="ml-b" id="ml-pa" aria-label="${t('Paso anterior', 'Previous step')}">‹</button><p id="ml-pt" aria-live="polite"></p><button type="button" class="ml-b" id="ml-ps" aria-label="${t('Paso siguiente', 'Next step')}">›</button></div>` : ''}
      <div class="ml-tapa" id="ml-tapa" hidden><div class="ml-tapa-b"><button type="button" class="ml-b" id="ml-luz2" aria-pressed="false">🌗 ${t('Ver tu calco', 'See your tracing')}</button><button type="button" class="ml-b ml-des" id="ml-des">🔓 ${t('Mantén pulsado para desbloquear', 'Press and hold to unlock')}</button></div></div>
      <div class="ml-cal" id="ml-mapap" hidden><div class="ml-cal-in">
        <h2>${t('Partes del dibujo', 'Parts of the drawing')}</h2>
        <p id="ml-mapa-t"></p>
        <div class="ml-rejilla" id="ml-rej" role="group" aria-label="${t('Partes', 'Parts')}"></div>
        <div class="ml-cal-b" role="group" aria-label="${t('Qué calcar', 'What to trace')}" id="ml-zon"><button type="button" class="ml-b" data-z="todo" aria-pressed="true">${t('Todo el dibujo', 'The whole drawing')}</button><button type="button" class="ml-b" data-z="centro" aria-pressed="false">${t('Solo el centro (una pantalla), para practicar', 'Only the centre (one screen), to practise')}</button>${(o.zonas || []).map((z, i) => `<button type="button" class="ml-b" data-z="${i}" aria-pressed="false">${escX(t('Solo', 'Only'))} ${escX(z.nombre.charAt(0).toLowerCase() + z.nombre.slice(1))}, ${escX(t('para practicar', 'to practise'))}</button>`).join('')}</div>
        <p class="ml-nota" id="ml-esq"></p>
        <div class="ml-cal-b"><button type="button" class="ml-b" id="ml-borrar">${t('Quitar las ✓', 'Clear the ✓')}</button><button type="button" class="ml-b ml-prim" id="ml-mapa-ok">${t('Volver al dibujo', 'Back to the drawing')}</button></div>
      </div></div>
      <div class="ml-cal" id="ml-acab" hidden><div class="ml-cal-in">
        <h2>${t('Calcado entero', 'All traced')}</h2>
        <p id="ml-acab-t"></p>
        <div class="ml-cal-b"><button type="button" class="ml-b" id="ml-acab-seg">${t('Seguir aquí', 'Stay here')}</button><button type="button" class="ml-b ml-prim" id="ml-acab-ok">${t('Comprobar ›', 'Check ›')}</button></div>
      </div></div>
      <div class="ml-cal" id="ml-calp" hidden>
        <div class="ml-cal-in">
          <h2>${t('Antes de calcar', 'Before you trace')}</h2>
          <h3>${t('1 · La escala', '1 · The scale')}</h3>
          <p>${t('Elige tu aparato. Para afinar, usa una regla o una tarjeta (bancaria, de transporte o el carné: todas miden 8,56 × 5,4 cm) y toca − y + hasta que la medida de la pantalla sea la misma. Se guarda para la próxima vez.', 'Choose your device. To fine-tune, use a ruler or a card (bank card, travel card or ID: all are 8.56 × 5.4 cm) and tap − and + until the shape on the screen matches. It is kept for next time.')}</p>
          <div class="ml-cal-b" id="ml-mod" role="group" aria-label="${t('Tu aparato', 'Your device')}">${MODELOS.map(([id, , es, en]) => `<button type="button" class="ml-b" data-mod="${id}" aria-pressed="false">${t(es, en)}</button>`).join('')}</div>
          <div class="ml-cal-b" id="ml-con" role="group" aria-label="${t('Afinar con', 'Fine-tune with')}" style="margin-top:12px"><button type="button" class="ml-b" data-c="regla" aria-pressed="${!tarjeta}">📏 ${t('Con una regla', 'With a ruler')}</button><button type="button" class="ml-b" data-c="tarjeta" aria-pressed="${tarjeta}">💳 ${t('Con una tarjeta', 'With a card')}</button></div>
          <div class="ml-regla"><div class="ml-barra5" id="ml-b5"></div><div class="ml-tarj" id="ml-tj" hidden></div><p class="ml-nota" id="ml-cn" style="margin:6px 0 0"></p></div>
          <div class="ml-cal-b"><button type="button" class="ml-b" id="ml-m10" aria-label="${t('Mucho más corta', 'Much shorter')}">−−</button><button type="button" class="ml-b" id="ml-m1" aria-label="${t('Más corta', 'Shorter')}">−</button><span id="ml-v" aria-live="polite"></span><button type="button" class="ml-b" id="ml-p1" aria-label="${t('Más larga', 'Longer')}">+</button><button type="button" class="ml-b" id="ml-p10" aria-label="${t('Mucho más larga', 'Much longer')}">++</button></div>
          <h3>${t('2 · Consejos', '2 · Tips')}</h3>
          <ul class="ml-cons">${(esTableta() ? [
            t('<b>Acceso guiado</b> (Ajustes › Accesibilidad › Acceso guiado; se enciende con tres clics en el botón superior o en el de inicio): así la palma no abre el Centro de control ni te saca de la app.', '<b>Guided Access</b> (Settings › Accessibility › Guided Access; turn it on with a triple click of the top or Home button): your palm will not open Control Center or leave the app.'),
            t('Brillo al máximo, y <b>True Tone</b> y <b>Night Shift</b> apagados (Ajustes › Pantalla y brillo): la luz sale más blanca.', 'Brightness all the way up, and <b>True Tone</b> and <b>Night Shift</b> off (Settings › Display & Brightness): the light is whiter.'),
            t('Bloquea la rotación en el Centro de control: si el iPad gira, cambian las partes.', 'Lock the rotation in Control Center: if the iPad turns, the parts change.'),
            t('Abre Mosaicos desde la pantalla de inicio: se ve más dibujo y la escala se guarda en la app.', 'Open Mosaics from the Home Screen: more of the drawing fits and the scale is kept in the app.')
          ] : [
            t('Brillo al máximo y la rotación bloqueada en el Centro de control.', 'Brightness all the way up and rotation locked in Control Center.'),
            t('En el móvil caben pocos centímetros: para una hoja grande, mejor un iPad, una ventana o las hojas A4.', 'Only a few centimetres fit on a phone: for a large sheet, an iPad, a window or the A4 sheets work better.')
          ]).concat([
            t('Sujeta la hoja con cinta de carrocero, o pon algo de peso en una esquina, para que no se mueva.', 'Hold the sheet with masking tape, or put a weight on a corner, so it does not move.'),
            t('Mejor papel normal o vegetal: con el de acuarela de 300 g se ve poco; para ese, la ventana.', 'Plain or tracing paper works best: with 300 g watercolour paper you see little; for that, use a window.'),
            t('<b>🌗 Ver tu calco</b> apaga la luz para ver lo que llevas hecho; otro toque la vuelve a encender.', '<b>🌗 See your tracing</b> turns the light off so you can see what you have drawn; tap again to turn it back on.')
          ]).map(x => `<li>${x}</li>`).join('')}</ul>
          <button type="button" class="ml-b ml-prim" id="ml-ok">${t('Listo', 'Done')}</button>
        </div>
      </div>`;
    document.body.appendChild(cap); document.documentElement.classList.add('ml-abierta');
    const $ = id => cap.querySelector('#' + id), zona = $('ml-zona'), hoja = $('ml-hoja');
    let k = pxcm();
    // El dibujo se hace una vez: su caja (más medio centímetro) es lo que se enseña, sin el margen del papel
    const d = docSVG(o.w, o.h); d.estilo(estilo()); o.dibujar(d);
    const cj = d.caja(), PAD = 0.6;
    const Zt = cj ? { x0: Math.max(0, cj.x0 - PAD), y0: Math.max(0, cj.y0 - PAD), x1: Math.min(o.w, cj.x1 + PAD), y1: Math.min(o.h, cj.y1 + PAD) } : { x0: 0, y0: 0, x1: o.w, y1: o.h };
    let Z = Zt, ZW = Z.x1 - Z.x0, ZH = Z.y1 - Z.y0;
    const EJ = d.ejes();
    let cuerpo = d.cuerpo(), paso = 0;
    // Lo que se ve: la plantilla, solo las líneas finales o el paso de ahora (la zona y las partes no cambian)
    const rehacer = () => {
      const est = estilo(), d2 = docSVG(o.w, o.h); d2.estilo(est);
      if (porPasos) o.pasos.dibujar(d2, paso, est); else if (finales) o.finales(d2); else o.dibujar(d2);
      cuerpo = d2.cuerpo();
    };
    // Lo que hay que partir, en cm de la vista: el dibujo tal cual o girado 90° (u = Z.y1 - y, v = x - Z.x0)
    const tam = r => r ? [ZH, ZW] : [ZW, ZH];
    const plan = (r, vw, vh) => { const [U, V] = tam(r), RU = r ? rectas(EJ, 'y', Z.y0).map(([v, l]) => [ZH - v, l]) : rectas(EJ, 'x', Z.x0), RV = r ? rectas(EJ, 'x', Z.x0) : rectas(EJ, 'y', Z.y0);
      const cu = cortes(U, Math.max(1, vw - SOLAPE), RU), cv = cortes(V, Math.max(1, vh - SOLAPE), RV); return { r, U, V, cu, cv, nu: cu.length - 1, nv: cv.length - 1 }; };
    let alto0 = 0, P = null, cur = [0, 0], partes = Object.assign({ hechas: [] }, (st.partes || {})[clave]);
    const guardarPartes = () => { const todo = leer().partes || {}; todo[clave] = partes; const ks = Object.keys(todo); if (ks.length > 40) delete todo[ks[0]]; guardarM({ partes: todo }); };
    const vista = () => [zona.clientWidth / k, zona.clientHeight / k];
    const inicio = (i, c) => (i ? c[i] - SOLAPE : 0);
    function calcular(mantener) {
      const [vw, vh] = vista();
      // Solo el centro: lo que cabe en una pantalla, alrededor del centro del dibujo (una sola parte)
      if (zonaP === 'centro') { const cx = (Zt.x0 + Zt.x1) / 2, cy = (Zt.y0 + Zt.y1) / 2, w = Math.min(Zt.x1 - Zt.x0, vw - 0.2), h = Math.min(Zt.y1 - Zt.y0, vh - 0.2); Z = { x0: cx - w / 2, y0: cy - h / 2, x1: cx + w / 2, y1: cy + h / 2 }; }
      else if (zonaP !== null) { const c = o.zonas[zonaP].caja; Z = { x0: Math.max(0, c.x0 - 0.3), y0: Math.max(0, c.y0 - 0.3), x1: Math.min(o.w, c.x1 + 0.3), y1: Math.min(o.h, c.y1 + 0.3) }; }
      else Z = Zt;
      soloCentro = zonaP !== null;
      ZW = Z.x1 - Z.x0; ZH = Z.y1 - Z.y0;
      const A = plan(false, vw, vh), B = plan(true, vw, vh);
      const r = zonaP === 'centro' ? false : rotar !== null ? rotar : (partes.rotMano ? !!partes.rot : B.nu * B.nv < A.nu * A.nv);   // girado a mano: se respeta; si no, lo que dé menos partes
      // Mantener el sitio (al girar el aparato o cambiar la ventana): el centro de lo que se veía, en cm del papel
      let centro = null;
      if (mantener && P) { const u = (P.cu[cur[0]] + P.cu[cur[0] + 1]) / 2, v = (P.cv[cur[1]] + P.cv[cur[1] + 1]) / 2; centro = P.r ? { x: Z.x0 + v, y: Z.y1 - u } : { x: Z.x0 + u, y: Z.y0 + v }; }
      P = r ? B : A; P.otro = { gira: plan(r, vh, vw) };
      const firma = `${P.nu}x${P.nv}r${+P.r}${soloCentro ? 'c' : ''}`;
      if (!soloCentro && partes.firma !== firma) { if (partes.firma) partes.hechas = []; partes.firma = firma; partes.rot = P.r; }
      if (centro) { const u = P.r ? Z.y1 - centro.y : centro.x - Z.x0, v = P.r ? centro.x - Z.x0 : centro.y - Z.y0; cur = [Math.max(0, P.cu.findIndex((c, i) => i < P.nu && u <= P.cu[i + 1])), Math.max(0, P.cv.findIndex((c, i) => i < P.nv && v <= P.cv[i + 1]))]; }
      else if (soloCentro) cur = [Math.floor((P.nu - 1) / 2), Math.floor((P.nv - 1) / 2)];
      else if (partes.ult && partes.firma === firma) cur = partes.ult.slice();
      else cur = [Math.floor((P.nu - 1) / 2), Math.floor((P.nv - 1) / 2)];   // la primera vez, la parte del centro: por ahí se empieza
      cur = [Math.min(cur[0], P.nu - 1), Math.min(cur[1], P.nv - 1)];
      $('ml-rot').setAttribute('aria-pressed', String(P.r));
      pintar();
    }
    const nombre = (i, j) => `${j + 1}.${i + 1}`;
    function pintar() {
      const [vw, vh] = vista(), { U, V, cu, cv } = P, [i, j] = cur;
      const TW = Math.max(U, inicio(P.nu - 1, cu) + vw), TV = Math.max(V, inicio(P.nv - 1, cv) + vh);
      const tr = P.r ? `matrix(0 1 -1 0 ${n2(Z.y1)} ${n2(-Z.x0)})` : `translate(${n2(-Z.x0)} ${n2(-Z.y0)})`;
      // Cruces de registro cada 5 cm del papel (en el dibujo; también se calcan)
      let reg = '';
      for (let x = 5; x < o.w; x += 5) for (let y = 5; y < o.h; y += 5) if (x > Z.x0 && x < Z.x1 && y > Z.y0 && y < Z.y1) reg += `<path d="M${x - 0.3} ${y}h0.6M${x} ${y - 0.3}v0.6" stroke="#b3261e" stroke-width="0.03"/>`;
      // La franja que se repite (casar la hoja aquí), el final de la parte y las marcas de las esquinas del dibujo
      const banda = (x, y, w, h) => `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" fill="url(#ml-rayas)" stroke="#555" stroke-width="0.03" stroke-dasharray="0.25 0.15"><title>${escX(t('Casa aquí la hoja con lo ya calcado', 'Line up the sheet with what you have traced here'))}</title></rect>`;
      let sobre = '';
      if (i > 0) sobre += banda(cu[i] - SOLAPE, inicio(j, cv), SOLAPE, Math.min(vh, TV), true);
      if (j > 0) sobre += banda(inicio(i, cu), cv[j] - SOLAPE, Math.min(vw, TW), SOLAPE, false);
      const fin = [];
      if (i < P.nu - 1) fin.push(`M${n2(cu[i + 1])} ${n2(inicio(j, cv))}v${n2(vh)}`);
      if (j < P.nv - 1) fin.push(`M${n2(inicio(i, cu))} ${n2(cv[j + 1])}h${n2(vw)}`);
      if (fin.length) sobre += `<path d="${fin.join('')}" stroke="#555" stroke-width="0.04" stroke-dasharray="0.5 0.3" fill="none"/>`;
      const L = 1.2, esq = [[0, 0, 1, 1], [U, 0, -1, 1], [U, V, -1, -1], [0, V, 1, -1]].map(([x, y, a, b]) => `M${n2(x + a * L)} ${n2(y)}H${n2(x)}V${n2(y + b * L)}`).join('');
      hoja.innerHTML = `<svg viewBox="0 0 ${n2(TW)} ${n2(TV)}" width="${Math.round(TW * k)}" height="${Math.round(TV * k)}" role="img" aria-label="${escX(o.titulo)}">
        <defs><pattern id="ml-rayas" width="0.35" height="0.35" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="0.35" height="0.35" fill="#fff" fill-opacity="0"/><path d="M0 0v0.35" stroke="#999" stroke-width="0.06"/></pattern></defs>
        <g transform="${tr}">${reg}${cuerpo}</g>${sobre}<path d="${esq}" fill="none" stroke="#000" stroke-width="0.12"/></svg>`;
      hoja.dataset.zona = `${ZW.toFixed(2)}x${ZH.toFixed(2)}`;
      // 8.2 · Si el dibujo cabe entero y sobra sitio, empieza debajo de los botones (antes tapaban su borde de arriba hasta «Bloquear»). No se mueve al bloquear.
      const bj = $('ml-barra'), op = $('ml-opc').hidden; $('ml-opc').hidden = true; const hb = sinBarra ? alto0 : bj.offsetHeight || alto0; $('ml-opc').hidden = op; alto0 = hb;
      const baja = P.nu * P.nv === 1 && V * k + hb + 4 <= zona.clientHeight ? hb + 4 : 0;
      hoja.style.transform = `translate(${-Math.round(inicio(i, cu) * k)}px, ${baja - Math.round(inicio(j, cv) * k)}px)`;
      const hecha = partes.hechas.includes(nombre(i, j)), n = P.nu * P.nv;
      $('ml-hecha').setAttribute('aria-pressed', String(hecha));
      $('ml-hecha').hidden = n <= 1 || soloCentro;
      const gira = P.otro.gira.nu * P.otro.gira.nv;
      $('ml-pos').textContent = (n > 1 ? t(`Parte ${nombre(i, j)} de ${n} (${P.nv} × ${P.nu})${hecha ? ' · ✓ hecha' : ''} · ${partes.hechas.length} de ${n} hechas`, `Part ${nombre(i, j)} of ${n} (${P.nv} × ${P.nu})${hecha ? ' · ✓ done' : ''} · ${partes.hechas.length} of ${n} done`) : t('El dibujo cabe entero', 'The whole drawing fits')) +
        (i > 0 || j > 0 ? t(' · Casa la hoja con lo ya calcado en la franja a rayas', ' · Line up the sheet with your tracing on the hatched strip') : '') +
        (gira < n ? t(` · Gira la pantalla: ${gira === 1 ? 'cabe entero' : gira + ' partes'}`, ` · Turn the screen: ${gira === 1 ? 'it all fits' : gira + ' parts'}`) : '');
      $('ml-mover').hidden = n <= 1 || sinBarra;
      cap.querySelectorAll('#ml-mover [data-m]').forEach(b => { const m = b.dataset.m; b.disabled = m === 'izq' ? i === 0 : m === 'der' ? i === P.nu - 1 : m === 'arr' ? j === 0 : j === P.nv - 1; });
      if (!soloCentro) { partes.ult = cur.slice(); guardarPartes(); }
      if (o.pasos) { $('ml-pasos').hidden = !porPasos || sinBarra; $('ml-pt').textContent = t(`${paso + 1} de ${o.pasos.titulos.length} · `, `${paso + 1} of ${o.pasos.titulos.length} · `) + o.pasos.titulos[paso]; $('ml-pa').disabled = paso === 0; $('ml-ps').disabled = paso === o.pasos.titulos.length - 1; }
      if (soloCentro) $('ml-pos').textContent = (zonaP === 'centro' ? t('Solo el centro, para practicar', 'Only the centre, to practise') : `${o.zonas[zonaP].nombre}, ${t('para practicar', 'to practise')}`) + (n > 1 ? t(` · parte ${nombre(i, j)} de ${n}`, ` · part ${nombre(i, j)} of ${n}`) : '') + t(' (en «Partes», «Todo el dibujo» vuelve a todo)', ' (in “Parts”, “The whole drawing” goes back to all of it)');
    }
    const ir = (i, j) => { cur = [Math.max(0, Math.min(P.nu - 1, i)), Math.max(0, Math.min(P.nv - 1, j))]; pintar(); };
    $('ml-mover').onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; const m = b.dataset.m, [i, j] = cur; ir(i + (m === 'der') - (m === 'izq'), j + (m === 'aba') - (m === 'arr')); };
    // Parte hecha: se marca y, si quedan, pasa a la siguiente sin hacer (por filas)
    $('ml-hecha').onclick = () => {
      const nm = nombre(...cur), h = partes.hechas;
      if (h.includes(nm)) { h.splice(h.indexOf(nm), 1); pintar(); return; }
      h.push(nm);
      const todas = []; for (let j = 0; j < P.nv; j++) for (let i = 0; i < P.nu; i++) todas.push([i, j]);
      const k0 = todas.findIndex(([i, j]) => i === cur[0] && j === cur[1]), sig = [...todas.slice(k0 + 1), ...todas.slice(0, k0)].find(([i, j]) => !h.includes(nombre(i, j)));
      if (sig) ir(...sig); else { pintar(); acabado(true); }
    };
    const acabado = si => { $('ml-acab').hidden = !si; if (si) { const n = P.nu * P.nv; $('ml-acab-t').textContent = t(`Has marcado las ${n} partes. Quita la hoja con cuidado y compruébala antes de pintar.`, `You have marked all ${n} parts. Lift the sheet carefully and check it before painting.`); $('ml-acab-ok').focus(); } else $('ml-hecha').focus(); };
    $('ml-acab-seg').onclick = () => acabado(false);
    $('ml-acab-ok').onclick = () => { cerrar(); if (o.alTerminar) o.alTerminar(); };
    // El mapa de partes
    const verMapa = si => {
      $('ml-mapap').hidden = !si;
      if (!si) { $('ml-mapa').focus(); return; }
      const n = P.nu * P.nv;
      $('ml-mapa-t').textContent = t(`El dibujo (${String(Math.round(ZW * 10) / 10).replace('.', ',')} × ${String(Math.round(ZH * 10) / 10).replace('.', ',')} cm) va en ${n} ${n === 1 ? 'parte' : 'partes'}${P.r ? ', girado 90°' : ''}. Toca una para ir a ella. Entre una y otra se repite ${SOLAPE} cm (a rayas) para casar la hoja.`, `The drawing (${(Math.round(ZW * 10) / 10)} × ${(Math.round(ZH * 10) / 10)} cm) goes in ${n} ${n === 1 ? 'part' : 'parts'}${P.r ? ', turned 90°' : ''}. Tap one to go to it. ${SOLAPE} cm (hatched) is repeated between parts to line up the sheet.`);
      const rej = $('ml-rej'); rej.style.gridTemplateColumns = `repeat(${P.nu}, minmax(44px, ${Math.round(260 / P.nu)}px))`;
      let h = ''; for (let j = 0; j < P.nv; j++) for (let i = 0; i < P.nu; i++) { const nm = nombre(i, j), hecha = partes.hechas.includes(nm), aqui = i === cur[0] && j === cur[1];
        h += `<button type="button" class="ml-b ml-parte${hecha ? ' hecha' : ''}" data-i="${i}" data-j="${j}" aria-pressed="${aqui}" aria-label="${t('Parte', 'Part')} ${nm}${hecha ? t(', hecha', ', done') : ''}${aqui ? t(', aquí', ', here') : ''}">${nm}${hecha ? ' ✓' : ''}${aqui ? ' ●' : ''}</button>`; }
      rej.innerHTML = h;
      // Dónde va la hoja: la marca de la esquina de arriba a la izquierda de la pantalla, medida desde los bordes de tu hoja
      const cm = v => String(Math.round(v * 10) / 10).replace('.', ',');
      $('ml-esq').innerHTML = P.r ? t(`Para colocar la hoja: el dibujo va girado. La marca ⌜ de la esquina de arriba a la izquierda es la esquina de abajo a la izquierda de tu dibujo: a ${cm(Z.x0)} cm del borde izquierdo de la hoja y ${cm(o.h - Z.y1)} cm del de abajo.`, `To place the sheet: the drawing is turned. The ⌜ mark at the top left is the bottom left corner of your drawing: ${cm(Z.x0)} cm from the left edge of the sheet and ${cm(o.h - Z.y1)} cm from the bottom.`)
        : t(`Para colocar la hoja: la marca ⌜ de la esquina de arriba a la izquierda del dibujo va a ${cm(Z.x0)} cm del borde izquierdo de tu hoja y ${cm(Z.y0)} cm del de arriba.`, `To place the sheet: the ⌜ mark at the top left of the drawing goes ${cm(Z.x0)} cm from the left edge of your sheet and ${cm(Z.y0)} cm from the top.`);
      ($('ml-rej').querySelector('[aria-pressed="true"]') || $('ml-mapa-ok')).focus();
    };
    $('ml-mapa').onclick = () => verMapa(true); $('ml-mapa-ok').onclick = () => verMapa(false);
    $('ml-rej').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; ir(+b.dataset.i, +b.dataset.j); verMapa(false); };
    $('ml-borrar').onclick = () => { partes.hechas = []; pintar(); verMapa(true); };
    // Luz: apagada, se ve el papel con lo calcado; encendida, la plantilla
    const ponerLuz = si => { luz = si; $('ml-osc').hidden = si; ['ml-luz', 'ml-luz2'].forEach(id => $(id).setAttribute('aria-pressed', String(!si))); };
    $('ml-luz').onclick = () => ponerLuz(!luz); $('ml-luz2').onclick = () => ponerLuz(!luz);
    // Bloquear: una tapa transparente recoge los toques (la mano y el lápiz no mueven nada); se quita manteniendo pulsado
    const bloquear = si => { bloq = si; $('ml-tapa').hidden = !si; $('ml-bloq').setAttribute('aria-pressed', String(si)); cap.classList.toggle('ml-bloq', si); if (si) $('ml-des').focus(); else $('ml-bloq').focus(); };
    $('ml-bloq').onclick = () => bloquear(true);
    let tm = null; const soltar = () => { clearTimeout(tm); tm = null; };
    $('ml-des').addEventListener('pointerdown', e => { e.preventDefault(); soltar(); tm = setTimeout(() => bloquear(false), 900); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => $('ml-des').addEventListener(ev, soltar));
    $('ml-des').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bloquear(false); } });   // con teclado, sin esperar
    $('ml-tapa').addEventListener('touchmove', e => e.preventDefault(), { passive: false });
    zona.addEventListener('touchmove', e => e.preventDefault(), { passive: false });   // el dibujo no se arrastra: se va de parte en parte
    // Tocar el dibujo enseña u oculta los botones (las partes no cambian: los botones van encima)
    let toque = null;
    zona.addEventListener('pointerdown', e => { toque = [e.clientX, e.clientY]; });
    zona.addEventListener('pointerup', e => { if (toque && Math.hypot(e.clientX - toque[0], e.clientY - toque[1]) < 10) { sinBarra = !sinBarra; cap.classList.toggle('ml-sinbarra', sinBarra); $('ml-mover').hidden = sinBarra || P.nu * P.nv <= 1; if (o.pasos) $('ml-pasos').hidden = !porPasos || sinBarra; } toque = null; });
    const verGr = () => { $('ml-gr').textContent = txtLinea(); };
    $('ml-gr').onclick = () => { const L = Object.keys(LINEA); linea = L[(L.indexOf(linea) + 1) % L.length]; guardarM({ linea }); verGr(); rehacer(); pintar(); };
    verGr();
    const opciones = si => { $('ml-opc').hidden = !si; $('ml-op').setAttribute('aria-expanded', String(si)); };
    $('ml-op').onclick = () => opciones($('ml-opc').hidden);
    if (o.finales) $('ml-fin').onclick = () => { finales = !finales; guardarM({ finales }); $('ml-fin').setAttribute('aria-pressed', String(finales)); rehacer(); pintar(); };
    const verPasos = si => { porPasos = si; $('ml-pas').setAttribute('aria-pressed', String(si)); rehacer(); pintar(); };
    const irPaso = k => { if (!porPasos) return; paso = Math.max(0, Math.min(o.pasos.titulos.length - 1, k)); partes.paso = paso; rehacer(); pintar(); };
    if (o.pasos) { paso = Math.min(+partes.paso || 0, o.pasos.titulos.length - 1); $('ml-pas').onclick = () => verPasos(!porPasos); $('ml-pa').onclick = () => irPaso(paso - 1); $('ml-ps').onclick = () => irPaso(paso + 1); }
    $('ml-zon').onclick = e => { const b = e.target.closest('[data-z]'); if (!b) return; zonaP = b.dataset.z === 'todo' ? null : b.dataset.z === 'centro' ? 'centro' : +b.dataset.z; cap.querySelectorAll('#ml-zon [data-z]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); calcular(false); verMapa(true); };
    $('ml-rot').onclick = () => { rotar = !P.r; partes.rot = rotar; partes.rotMano = true; calcular(true); };
    // Pantalla completa (en el iPad quita las barras de Safari: cabe más dibujo)
    const enFs = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
    const fs = si => { try { if (si && !enFs()) (cap.requestFullscreen || cap.webkitRequestFullscreen).call(cap); else if (!si && enFs()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) { } };
    if (fsOk) $('ml-fs').onclick = () => fs(!enFs());
    const alFs = () => { if (fsOk) $('ml-fs').setAttribute('aria-pressed', String(enFs())); };
    // Escala por modelo o con regla
    const verCal = () => { $('ml-b5').style.width = Math.round(5 * k) + 'px'; $('ml-tj').style.width = Math.round(8.56 * k) + 'px'; $('ml-tj').style.height = Math.round(5.398 * k) + 'px';
      $('ml-b5').hidden = tarjeta; $('ml-tj').hidden = !tarjeta; $('ml-cn').textContent = tarjeta ? t('Pon la tarjeta sobre el rectángulo, en la esquina de arriba a la izquierda, y ajusta hasta que mida lo mismo.', 'Put the card on the rectangle, in the top left corner, and adjust until they match.') : t('Pon la regla junto a la barra negra: tiene que medir 5 cm.', 'Put the ruler along the black bar: it must be 5 cm.');
      cap.querySelectorAll('#ml-con [data-c]').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.c === 'tarjeta') === tarjeta))); $('ml-v').textContent = `${String(Math.round(k * 10) / 10).replace('.', ',')} px/cm`; cap.querySelectorAll('[data-mod]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mod === modelo && Math.abs(MODELOS.find(m => m[0] === b.dataset.mod)[1] - k) < 0.05))); };
    const abrirCal = si => { cal = si; $('ml-calp').hidden = !si; if (si) { verCal(); $('ml-ok').focus(); } else { guardarM({ pxcm: +k.toFixed(2), vistoConsejos: true, modelo }); calcular(true); $('ml-cal').focus(); } };
    $('ml-con').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; tarjeta = b.dataset.c === 'tarjeta'; guardarM({ tarjeta }); verCal(); };
    $('ml-mod').onclick = e => { const b = e.target.closest('[data-mod]'); if (!b) return; modelo = b.dataset.mod; k = MODELOS.find(m => m[0] === b.dataset.mod)[1]; verCal(); };
    [['ml-m10', -1], ['ml-m1', -0.1], ['ml-p1', 0.1], ['ml-p10', 1]].forEach(([id, dd]) => { $(id).onclick = () => { k = Math.max(15, Math.min(200, k + dd)); verCal(); }; });
    $('ml-cal').onclick = () => abrirCal(true); $('ml-ok').onclick = () => abrirCal(false);
    const cambio = () => { if (P) calcular(true); };
    const cerrar = () => { fs(false); encender(false); document.removeEventListener('keydown', tecla, true); document.removeEventListener('visibilitychange', vis); removeEventListener('resize', cambio); document.removeEventListener('fullscreenchange', alFs); document.removeEventListener('webkitfullscreenchange', alFs); cap.remove(); document.documentElement.classList.remove('ml-abierta'); if (ant && ant.focus) ant.focus(); if (o.alCerrar) o.alCerrar(); };
    const tecla = e => {
      if (e.key === 'Escape') { e.preventDefault(); if (!$('ml-acab').hidden) acabado(false); else if (cal) abrirCal(false); else if (!$('ml-mapap').hidden) verMapa(false); else if (bloq) bloquear(false); else cerrar(); return; }
      if (e.key === 'Tab') { const F = [...cap.querySelectorAll('button:not([hidden]), [tabindex="0"]')].filter(x => x.offsetParent !== null && !x.closest('[hidden]') && !x.disabled); if (!F.length) return; const i = F.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); F[F.length - 1].focus(); } else if (!e.shiftKey && i === F.length - 1) { e.preventDefault(); F[0].focus(); } return; }
      if (cal || !$('ml-mapap').hidden || !$('ml-acab').hidden || /^(INPUT|TEXTAREA)$/.test((e.target || {}).tagName || '')) return;
      // Teclado (Magic Keyboard): flechas, de parte en parte; L, la luz; B, bloquear
      const fl = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (fl && !bloq) { e.preventDefault(); ir(cur[0] + fl[0], cur[1] + fl[1]); }
      else if (e.key === 'l' || e.key === 'L') { e.preventDefault(); ponerLuz(!luz); }
      else if (o.pasos && porPasos && (e.key === ']' || e.key === 'PageDown')) { e.preventDefault(); irPaso(paso + 1); }
      else if (o.pasos && porPasos && (e.key === '[' || e.key === 'PageUp')) { e.preventDefault(); irPaso(paso - 1); }
      else if ((e.key === 'b' || e.key === 'B') && !bloq) { e.preventDefault(); bloquear(true); }
    };
    const vis = () => { if (document.visibilityState === 'visible') encender(true); };
    $('ml-x').onclick = cerrar;
    document.addEventListener('keydown', tecla, true); document.addEventListener('visibilitychange', vis); addEventListener('resize', cambio);
    document.addEventListener('fullscreenchange', alFs); document.addEventListener('webkitfullscreenchange', alFs);
    if (esTableta() && fsOk) fs(true);   // en el iPad, a pantalla completa desde el principio (el toque de «Calcar en la pantalla» lo permite)
    if (finales) rehacer();
    encender(true); calcular(false);
    if (cal) abrirCal(true); else $('ml-x').focus();
    return { cerrar, partes: () => P && { nu: P.nu, nv: P.nv, r: P.r, cu: P.cu, cv: P.cv, cur: cur.slice(), zona: Z } };
  }

  // ---------- Hoja de práctica (A4) ----------
  // o: { titulo, medida (texto del tamaño), modelo(doc, cx, cy), guia(doc, cx, cy) } · el modelo cabe en un cuadro de 8 cm
  function practica(o) {
    const doc = PDFS.pagina(21, 29.7), L = 8, cxI = 5.75, cxD = 15.25, y0 = 3.4, paso = 8.6;
    // Texto en renglones (la letra de PDFS no mide: unos 0,19 cm por carácter a 10 pt)
    const renglones = (s, pt) => { const max = Math.floor(18 / (0.019 * pt)), L = []; let r = ''; for (const w of String(s).split(' ')) { if ((r + ' ' + w).trim().length > max) { L.push(r); r = w; } else r = (r + ' ' + w).trim(); } if (r) L.push(r); return L; };
    let y = 1.3;
    renglones(t('Hoja de práctica · ', 'Practice sheet · ') + o.titulo, 10).slice(0, 2).forEach(r => { doc.texto(1.5, y, r, 10, 0.1); y += 0.45; });
    const instrucciones = o.instrucciones || t(`A la izquierda, el modelo; a la derecha, trázalo tú con regla y compás (${o.medida}). En papel barato: tres intentos antes de la hoja buena.`, `On the left, the model; on the right, draw it yourself with ruler and compass (${o.medida}). On cheap paper: three tries before the good sheet.`);
    renglones(instrucciones, 8).slice(0, 2).forEach(r => { doc.texto(1.5, y, r, 8, 0.3); y += 0.38; });
    for (let i = 0; i < 3; i++) {
      const cy = y0 + L / 2 + i * paso;
      [cxI, cxD].forEach(cx => { const a = cx - L / 2, b = cy - L / 2; doc.linea(a, b, a + L, b, 0.8, 0.15, [1, 1]); doc.linea(a, b + L, a + L, b + L, 0.8, 0.15, [1, 1]); doc.linea(a, b, a, b + L, 0.8, 0.15, [1, 1]); doc.linea(a + L, b, a + L, b + L, 0.8, 0.15, [1, 1]); });
      o.modelo(doc, cxI, cy);
      if (o.guia) o.guia(doc, cxD, cy);
      doc.linea(cxD - 0.3, cy, cxD + 0.3, cy, 0, 0.3); doc.linea(cxD, cy - 0.3, cxD, cy + 0.3, 0, 0.3);
      doc.texto(cxI - L / 2, cy - L / 2 - 0.2, t('Modelo', 'Model'), 7, 0.45);
      doc.texto(cxD - L / 2, cy - L / 2 - 0.2, t(`Intento ${i + 1}`, `Try ${i + 1}`), 7, 0.45);
    }
    if (typeof DIBUJO !== 'undefined') DIBUJO.raya5(doc, { w: 21, h: 29.7, m: 1.5 });
    return doc.blob();
  }

  return { docSVG, mesaLuz, practica, pxcm, estimar, progreso };
})();
