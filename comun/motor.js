/* Mosaicos · comun/motor.js · © 2026 Carlos Moreno Otto. Se construye desde src/ (patrones/terminar.js, patrones/taller-trazar.js, patrones/motor/motor-1-base.js, patrones/motor/motor-2-trazar-teselar.js, patrones/motor/motor-2b-libro.js, patrones/motor/motor-2c-ayudas.js, patrones/motor/motor-3-pintar.js, patrones/motor/motor-4-papel.js, patrones/motor/motor-4c-cricut.js, patrones/motor/motor-6-orden.js, patrones/motor/motor-7-pulir.js, patrones/motor/motor-8-sencilla.js, patrones/motor/motor-5-obra.js): no se edita a mano. */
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
// 5.5 · Modo taller de Trazar: el dibujo del paso a pantalla completa, para dibujar con el móvil apoyado en la mesa.
// Se abre solo al girar el móvil (horizontal y pantalla baja) en Trazar, o con «Dibujo a pantalla completa». Toca el dibujo para
// pasar al paso siguiente; «‹» y «›» grandes a los lados. No dibuja nada propio: copia el dibujo y el título del paso de Trazar
// (Estrellas, Rosetas y los alicatados) y pulsa sus botones «Anterior» y «Siguiente», así que va siempre igual que Trazar.
const TALLER_TZ = (() => {
  const tr = (es, en) => (typeof EN !== 'undefined' && EN) || /^en/i.test(document.documentElement.lang) ? en : es;
  const GIRADO = matchMedia('(orientation: landscape) and (max-height: 520px) and (pointer: coarse)');
  let o = null, capa = null, mirar = null, cerradoAMano = false;
  function copiar() {
    if (!capa || !o) return;
    const raiz = o.dibujo(), dst = capa.querySelector('.tt-dib');
    // el dibujo puede ser el propio <svg> (Estrellas, Rosetas) o una caja con él dentro; con fundido hay dos capas y la nueva va al final
    const todos = raiz.tagName.toLowerCase() === 'svg' ? [raiz] : [...raiz.querySelectorAll(':scope>svg, :scope>div>svg, .nuevo svg')], ultimo = todos[todos.length - 1];
    dst.innerHTML = ultimo ? ultimo.outerHTML : '';
    const s = dst.querySelector('svg'); if (s) { s.removeAttribute('width'); s.removeAttribute('height'); s.style.cssText = 'width:100%;height:100%;pointer-events:none'; s.setAttribute('preserveAspectRatio', 'xMidYMid meet'); s.setAttribute('aria-hidden', 'true'); }
    const t = (o.titulo() || {}).textContent || '', c = (o.cuenta() || {}).textContent || '';
    // Estrellas y Rosetas: el título es «Paso 3» y la cuenta «3 de 7» → «Paso 3 de 7»
    capa.querySelector('.tt-tit').textContent = /^(Paso|Step) \d+$/.test(t.trim()) && /\d/.test(c) ? t.trim().split(' ')[0] + ' ' + c.trim() : (c ? c + ' · ' : '') + t;
    capa.querySelector('.tt-dib').setAttribute('aria-label', tr('Dibujo: ', 'Drawing: ') + t + '. ' + tr('Toca para pasar al paso siguiente.', 'Tap to go to the next step.'));
    const a = o.ant(), sg = o.sig(), porLinea = /l[íi]nea \d+ de|line \d+ of/i.test(c);
    // 8.2 · Lo que hay que hacer y la medida, también aquí; y, línea a línea, se dice «línea», no «paso»
    { const ll = document.getElementById('ll-txt'), tt = porLinea && ll ? ll.textContent : ((o.texto && o.texto()) || {}).textContent || '', mp = document.getElementById('med-paso');
      const med = mp && !mp.hidden && /\d/.test(c) ? [...mp.querySelectorAll('ul li')].slice(0, 3).map(li => li.textContent.replace(/\s+/g, ' ').trim()) : [];
      capa.querySelector('.tt-inst').textContent = tt; const m = capa.querySelector('.tt-med'); m.textContent = med.join(' · '); m.hidden = !med.length;
      capa.querySelector('.tt-ayuda').textContent = porLinea ? tr('Toca el dibujo para pasar a la línea siguiente', 'Tap the drawing for the next line') : tr('Toca el dibujo para pasar al paso siguiente', 'Tap the drawing for the next step'); }
    capa.querySelector('.tt-ant').disabled = !a || a.disabled;
    setTimeout(() => leer(false), 250);
    capa.querySelector('.tt-sig').textContent = '›'; capa.querySelector('.tt-sig').setAttribute('aria-label', (sg && sg.textContent.replace('›', '').trim()) || tr('Siguiente', 'Next'));
  }
  // 6.2 · Leer el paso en voz alta (con las manos ocupadas): se recuerda en este dispositivo
  const VOZ = 'mosaicos-voz-v1';
  const vozOn = () => { try { return localStorage.getItem(VOZ) === '1'; } catch (e) { return false; } };
  let dicho = '';
  function leer(forzar) {
    if (!capa || !('speechSynthesis' in window) || !vozOn() || !o) return;
    const t = o.titulo(), tit = (t && t.textContent || '').trim();
    let txt = ''; for (let n = t && t.nextElementSibling; n; n = n.nextElementSibling) if (n.tagName === 'P' && n.textContent.trim()) { txt = n.textContent.trim(); break; }
    const todo = [capa.querySelector('.tt-tit').textContent || tit, txt].filter(Boolean).join('. ');
    if (!forzar && todo === dicho) return; dicho = todo;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(todo); u.lang = tr('es-ES', 'en-GB'); speechSynthesis.speak(u); } catch (e) { }
  }
  function abrir(aMano) {
    if (capa || !o || !document.body.contains(o.dibujo())) return;
    capa = document.createElement('div'); capa.className = 'taller-tz'; capa.setAttribute('role', 'dialog'); capa.setAttribute('aria-modal', 'true'); capa.setAttribute('aria-label', tr('Dibujo a pantalla completa', 'Full-screen drawing'));
    capa.innerHTML = `<div class="tt-cab"><p class="tt-tit" aria-live="polite"></p><button type="button" class="tt-x" aria-label="${tr('Cerrar la pantalla completa', 'Close full screen')}">✕</button></div>
      <button type="button" class="tt-ant tt-flecha" aria-label="${tr('Anterior', 'Previous')}">‹</button><div class="tt-dib" role="button" tabindex="0"></div><button type="button" class="tt-sig tt-flecha">›</button>
      <div class="tt-txt"><p class="tt-inst"></p><p class="tt-med" hidden></p></div>
      <p class="tt-ayuda">${tr('Toca el dibujo para pasar al paso siguiente', 'Tap the drawing for the next step')}</p>
      ${'speechSynthesis' in window ? `<button type="button" class="tt-voz" aria-pressed="${vozOn()}">🔊 ${tr('Leer en voz alta', 'Read aloud')}</button>` : ''}`;
    document.body.appendChild(capa); document.documentElement.classList.add('con-taller');
    const ir = d => { const b = d > 0 ? o.sig() : o.ant(); if (b && !b.disabled) b.click(); };
    capa.querySelector('.tt-x').onclick = () => { cerradoAMano = true; cerrar(); };
    capa.querySelector('.tt-ant').onclick = () => ir(-1); capa.querySelector('.tt-sig').onclick = () => ir(1);
    const dib = capa.querySelector('.tt-dib'); let x0 = null;
    dib.addEventListener('pointerdown', e => { x0 = e.clientX; });
    dib.addEventListener('pointerup', e => { const dx = x0 == null ? 0 : e.clientX - x0; x0 = null; ir(Math.abs(dx) > 50 && dx > 0 ? -1 : 1); });
    dib.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ir(1); } });
    capa.addEventListener('keydown', e => { if (e.key === 'Escape') { cerradoAMano = true; cerrar(); } });
    mirar = new MutationObserver(() => requestAnimationFrame(copiar)); mirar.observe(o.dibujo(), { childList: true, subtree: true, attributes: true });
    [o.titulo(), o.sig(), o.ant()].forEach(e => e && mirar.observe(e, { childList: true, characterData: true, subtree: true, attributes: true }));
    { const bv = capa.querySelector('.tt-voz'); if (bv) bv.onclick = e => { e.stopPropagation(); const v = !vozOn(); try { localStorage.setItem(VOZ, v ? '1' : '0'); } catch (x) { } bv.setAttribute('aria-pressed', String(v)); if (v) leer(true); else try { speechSynthesis.cancel(); } catch (x) { } }; }
    capa.tabIndex = -1; copiar(); (aMano ? capa.querySelector('.tt-x') : capa).focus({ preventScroll: true });
  }
  function cerrar() { if (mirar) mirar.disconnect(); mirar = null; dicho = ''; try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) { } if (capa) { capa.remove(); capa = null; document.documentElement.classList.remove('con-taller'); const b = document.getElementById('tz-taller'); if (b && document.body.contains(b)) b.focus({ preventScroll: true }); } }
  // o: { dibujo, titulo, cuenta, ant, sig } (funciones que devuelven el elemento de Trazar en ese momento)
  function enlazar(op) {
    cerrar(); o = op; cerradoAMano = false;
    const b = document.getElementById('tz-taller'); if (b) b.onclick = () => abrir(true);
    if (GIRADO.matches) abrir(false);
  }
  GIRADO.addEventListener && GIRADO.addEventListener('change', () => { if (GIRADO.matches) { if (!cerradoAMano) abrir(false); } else { cerradoAMano = false; cerrar(); } });
  addEventListener('hashchange', () => { cerrar(); o = null; });
  return { enlazar, abrir, cerrar, abierto: () => !!capa };
})();
/* ===== Motor común de las colecciones Estrellas y Rosetas: pantallas (© 2026 Carlos Moreno Otto) =====
   Sale de Rosetas 1.16 (3.1). Cada página define antes COLECCION: nombre, clave de guardado, patrones y textos.
   Los patrones con red de repetición (rep) tienen seis etapas, en el orden del trabajo en papel (3.10): Tu papel, Trazar, Teselar (con papel vegetal), Calcar (al papel de acuarela), Pintar y Obra;
   los sueltos (rosetones, sin rep), cinco: las mismas sin Teselar (Calcar, 4 · Pintar, 5 · Obra). */
(function () {
  const COL = window.COLECCION;
  // …y, si es aquí, con los pasos del libro (el alicatado tal como lo traza Mosaicos; comun/libro.js)
  const deLibro = pat => COL.trazarLibro ? COL.trazarLibro(pat.id) : null;
  const $ = id => document.getElementById(id), main = $('principal');
  // 8.0 · Pantallas sencillas (motor-8-sencilla.js): cuatro pasos, sin pestañas a la vista y un solo «Más». Es lo que sale si no se
  // elige otra cosa; con «completa» en Ajustes (o en las pruebas de antes de la 8.0) todo sigue como en la 7.3.
  const VISTA_K = 'mosaicos-vista';
  const SENC = (() => { try { return (window.MOSAICOS_VISTA || localStorage.getItem(VISTA_K)) !== 'completa'; } catch (e) { return true; } })();   // window.MOSAICOS_VISTA: lo ponen las pruebas (pruebas/vista-completa.js)
  document.documentElement.classList.toggle('v8', SENC);
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  const EST = store.get(COL.clave, {}); EST.p = EST.p || {};
  // 8.2 · Con las pantallas sencillas, Pintar queda hecho con «Terminado», no por haber tocado un color. Una vez: los dibujos ya pintados conservan su ✓
  if (SENC && !EST.m82) { for (const s of Object.values(EST.p)) if (s && s.colores && Object.keys(s.colores).length && JSON.stringify(s.colores) !== s.colorAuto) (s.hechoEt = s.hechoEt || {}).colorear = 1; EST.m82 = 1; }
  // 7.1.1 · Dos ventanas de la misma colección no se pisan: antes de guardar se recoge lo que otra ventana haya guardado, dibujo a dibujo.
  // SABIDO: cómo estaba cada parte la última vez que esta ventana la leyó o la guardó; lo que aquí no ha cambiado se toma de lo guardado.
  const crudo = () => { try { return localStorage.getItem(COL.clave); } catch (e) { return null; } };
  const partesDe = E => { const o = {}; for (const k of Object.keys(E)) if (k !== 'p') o['x/' + k] = JSON.stringify(E[k]); for (const k of Object.keys(E.p || {})) o['p/' + k] = JSON.stringify(E.p[k]); return o; };
  let SABIDO_S = crudo(), SABIDO = {}, viejo = false; try { SABIDO = partesDe(JSON.parse(SABIDO_S || '{}') || {}); } catch (e) { }
  function recoger() {
    const s = crudo(); if (s === SABIDO_S || !s) return;
    let G; try { G = JSON.parse(s); } catch (e) { return; } if (!G || typeof G !== 'object') return;
    const g = partesDe(G), mio = partesDe(EST);
    for (const c of new Set([...Object.keys(g), ...Object.keys(SABIDO)])) {
      if (g[c] === SABIDO[c] || mio[c] !== SABIDO[c]) continue;   // no ha cambiado allí o ha cambiado aquí
      const k = c.slice(2);
      // el dibujo abierto se cambia por dentro (la pantalla tiene cogido este objeto) y se vuelve a pintar al volver a la ventana
      if (c === 'p/' + ACTIVO && EST.p[k] && g[c] !== undefined) { const o = EST.p[k]; for (const q of Object.keys(o)) delete o[q]; Object.assign(o, JSON.parse(g[c])); viejo = true; continue; }
      const D = c[0] === 'p' ? EST.p : EST; if (g[c] === undefined) delete D[k]; else D[k] = JSON.parse(g[c]);
    }
  }
  // Al volver a esta ventana: si el dibujo abierto se cambió en otra (y aquí no), se abre de nuevo con lo último
  function ponerseAlDia() {
    if (viejo) { viejo = false; location.reload(); return; }
    const s = crudo(); if (s === SABIDO_S || !s || !ACTIVO || !location.hash.startsWith('#e/' + ACTIVO + '/')) return;
    let G; try { G = partesDe(JSON.parse(s)); } catch (e) { return; }
    const c = 'p/' + ACTIVO; if (G[c] !== undefined && G[c] !== SABIDO[c] && partesDe(EST)[c] === SABIDO[c]) location.reload();
  }
  addEventListener('focus', ponerseAlDia); addEventListener('pageshow', ponerseAlDia);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') ponerseAlDia(); });
  // 3.90 · La marca de acuarela y «Mis pinturas» son de la caja de pinturas, para toda la app (Ajustes), no de cada colección
  if (typeof CAJA !== 'undefined') CAJA.enlazar(EST);
  // 3.42 · «Mi primera obra» (portada): la obra se abre en la pestaña «Paso a paso»
  // 3.51 · …y como obra para colgar (la hoja, el corte y el marco mandan), para que no ofrezca «Hacer una obra para colgar» dentro de la propia obra
  let caminoObra1 = /[?&]camino\b/.test(location.search);
  if (/[?&]camino\b/.test(location.search)) { EST.pestObra = 'camino'; try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { } }
  // Resumen para la portada de Mosaicos (3.2): el último dibujo abierto y lo hecho en cada colección, con su nombre,
  // para «Seguir donde lo dejaste» y «Mis dibujos» de todas las colecciones juntas
  const RESUMEN = 'mosaicos-colecciones-v1';
  const leerResumen = () => { try { const r = JSON.parse(localStorage.getItem(RESUMEN) || '{}'); return r && typeof r === 'object' ? r : {}; } catch (e) { return {}; } };
  function resumir(ultimo) {
    const R = leerResumen(); R.dib = R.dib || {};
    // 6.7 · Cada dibujo lleva las etapas hechas (et) y cuántas tiene (n): «Mis dibujos» cuenta lo mismo que las etapas.
    // Antes solo miraba trazada, pintado y en papel, y el «Hecho» del pie de Trazar no lo apuntaba (salía «Todavía no has trazado…»).
    R.dib[COL.pagina] = PATS.filter(p => EST.p[p.id]).map(p => { const s = EST.p[p.id], HE0 = etapasHechas(p), HE = Object.assign({}, HE0, { papel: HE0.papel || HE0.cricut }), L = listaEtapas(p).map(([k]) => k).filter(k => k !== 'cricut'), et = L.filter(k => HE[k]); return { id: p.id, nombre: p.nombre, col: HE.pintado, traz: HE.trazar, pap: HE.papel, et, n: L.length, sig: (L.slice(Math.max(...L.map((k, i) => HE[k] ? i : -1)) + 1).find(k => !HE[k])) || L.find(k => !HE[k]) || (SENC ? 'colorear' : 'obra'),   /* la que sigue a la última hecha */ ...(s.versiones && s.versiones.length ? { ver: s.versiones.length + 1 } : {}) }; }).filter(x => x.col || x.et.some(k => k !== 'proyecto') || (EST.p[x.id].hechoEt || {}).proyecto || x.ver);   // 6.3: y cuántas versiones tiene
    clearTimeout(resumir.t); resumir.t = setTimeout(guardarMini, 1500);
    if (ultimo) R.ultimo = Object.assign({ pag: COL.pagina, coleccion: COL.nombre, t: Date.now() }, ultimo);
    try { localStorage.setItem(RESUMEN, JSON.stringify(R)); } catch (e) { }
  }
  const guardar = () => { anotarPuntos(); recoger(); store.set(COL.clave, EST); if (crudo() !== SABIDO_S) { SABIDO_S = crudo(); try { SABIDO = partesDe(JSON.parse(SABIDO_S || '{}')); } catch (e) { } } resumir(); };
  // 4.0 · Los colores se guardan también por un punto de dentro de cada pieza pintada (st.ptos: { número: [x, y] }). Si una versión
  // nueva calcula las piezas de otra forma (más, menos o en otro orden, como pasó en Fez y Sultán Hasán), al abrir el dibujo cada
  // color vuelve a la pieza que contiene su punto. Así no hace falta una migración a medida para cada patrón.
  const CARAS_YA = new Map(), REVISADO = new Set(); let ACTIVO = null;
  const carasDe = id => { if (!CARAS_YA.has(id)) { try { CARAS_YA.set(id, CARAS.calcular(porId(id)).caras); } catch (e) { CARAS_YA.set(id, null); } } return CARAS_YA.get(id); };
  const r4 = x => Math.round(x * 1e4) / 1e4;
  function anotarPuntos() {
    const id = ACTIVO, st = id && EST.p[id]; if (!st || !REVISADO.has(id)) return;
    const col = st.colores || {}, K = Object.keys(col); if (!K.length) { delete st.ptos; return; }
    const C = carasDe(id); if (!C) return; const P = st.ptos || (st.ptos = {});
    for (const k of Object.keys(P)) if (col[k] == null) delete P[k];
    for (const k of K) if (!P[k] && C[+k]) { const q = CARAS.puntoDentro(C[+k].v, C[+k].c); P[k] = [r4(q.x), r4(q.y)]; }
  }
  function porPuntos(id, st) {
    if (!String(location.hash).startsWith('#e/' + id + '/')) return st;   // solo con el dibujo abierto (en las listas no se calculan piezas)
    ACTIVO = id; if (REVISADO.has(id)) return st; REVISADO.add(id);
    const P = st.ptos, col = st.colores || {}; if (!P || !Object.keys(col).length) return st;
    const C = carasDe(id); if (!C) return st;
    const dentro = (i, q) => C[i] && CARAS.dentroPoli(C[i].v, q);
    if (Object.entries(P).every(([k, [x, y]]) => dentro(+k, { x, y }))) return st;   // las piezas no han cambiado
    const nuevos = {}, ptos = {};
    for (const [k, c] of Object.entries(col)) {
      const pt = P[k]; if (!pt) continue;
      const q = { x: pt[0], y: pt[1] }, j = C.findIndex(cr => CARAS.dentroPoli(cr.v, q));
      if (j >= 0) { nuevos[j] = c; ptos[j] = pt; }
    }
    if (st.colorAuto === JSON.stringify(col)) st.colorAuto = JSON.stringify(nuevos);
    st.colores = nuevos; st.ptos = ptos; setTimeout(guardar, 0);
    return st;
  }
  const PATS = window.PATS = COL.patrones;
  const porId = id => PATS.find(p => p.id === id);
  const suelto = p => !p.rep;
  // Lo guardado con el motor de Estrellas (3.0 y antes): columnas × filas de Teselar y los colores de las losetas,
  // que antes se partían por el borde de la loseta y ahora son las figuras enteras (cada color va a la figura que lo tenía)
  function migrar(id, st) {
    const pat = porId(id); if (!pat || !pat.viejo || st.carasV2) return st;
    if (pat.carasLoseta) { st.carasV2 = true; if (st.tes && !st.tsC) { st.tsC = st.tes.c; st.tsF = st.tes.r; } guardar(); return st; }
    st.carasV2 = true;
    if (st.tes && !st.tsC) { st.tsC = st.tes.c; st.tsF = st.tes.r; }
    const viejos = st.colores || {};
    if (Object.keys(viejos).length) {
      try {
        const V = CARAS1.calcular(pat.viejo).caras, { caras } = CARAS.calcular(pat), D = CARAS.desplazamientos(pat, 4), nuevos = {};
        caras.forEach((c, i) => { for (const d of D) { const q = GEO.add(c.c, d), j = V.findIndex(x => CARAS.dentroPoli(x.v, q)); if (j >= 0) { if (viejos[j] != null) nuevos[i] = viejos[j]; break; } } });
        st.coloresV1 = viejos; st.colores = nuevos;
      } catch (e) { st.coloresV1 = viejos; st.colores = {}; }
    }
    guardar(); return st;
  }
  // En Fez se cierran los cruces: cada pieza nueva hereda el color del recinto antiguo que la cubría.
  // 3.83 · Otra vez (carasFez2): los tramos que acaban en el borde del hexágono ya lo parten, y algunas piezas se dividen en dos.
  function heredar(st, antiguas, id = 'fez') {
    const colores = st.colores || {};
    if (!Object.keys(colores).length) return;
    const { caras } = CARAS.calcular(porId(id)), nuevos = {};
    caras.forEach((c, i) => {
      const q = CARAS.puntoDentro(c.v, c.c), j = antiguas.findIndex(a => CARAS.dentroPoli(a.v, q));
      if (colores[j] != null) nuevos[i] = colores[j];
    });
    if (st.colorAuto === JSON.stringify(colores)) st.colorAuto = JSON.stringify(nuevos);
    st.colores = nuevos;
  }
  function migrarFez(st) {
    if (st.carasFez && st.carasFez2) return st;
    const pat = porId('fez');
    if (!st.carasFez) heredar(st, CARAS1.calcular(pat, 1e-7, false).caras);
    else heredar(st, CARAS1.calcular(pat, undefined, false).caras);
    st.carasFez = st.carasFez2 = true;
    guardar();
    return st;
  }
  // 3.84 · Sultán Hasán: las piezas se calculan con la tolerancia que piden sus extremos (antes salían seis triángulos de nada y seis piezas
  // que eran dos mitades fundidas). Cada pieza nueva hereda el color de la que la cubría. Si algún número de pieza guardado pasa de 42 es que
  // se pintó con la 3.83 (49 piezas); si no, con la 3.82 o antes (43, sin partir los tramos).
  function migrarHasan(st) {
    if (st.carasHasan) return st;
    const pat = porId('cairo-hasan'), nums = Object.keys(st.colores || {}).map(Number);
    if (nums.length) heredar(st, CARAS1.calcular(pat, 1e-7, nums.some(n => n > 42)).caras, 'cairo-hasan');
    st.carasHasan = true;
    guardar();
    return st;
  }
  // 3.14 · Los alicatados del motor común toman los colores que ya tenías en Mosaicos (laceria-estado-v2), una vez:
  // cada pieza, el color de su tipo; y la cinta y el contorno
  function deMosaicos(id, st) {
    if (!COL.deMosaicos || st.deMosaicos) return st; st.deMosaicos = true;
    const pat = porId(id); let g = null; try { g = (JSON.parse(localStorage.getItem('laceria-estado-v2') || '{}').p || {})[id]; } catch (e) { }
    // Solo si en Mosaicos se pintó algo (no los colores de partida del alicatado)
    const igual = (a, b) => String(a || '').toLowerCase() === String(b || '').toLowerCase(), D = pat && pat.defPal;
    const dePartida = g && D && Array.isArray(g.cols) && g.cols.every((c, i) => igual(c, D.cols[i])) && igual(g.ribbon, D.ribbon) && (!g.outline || !D.outline || igual(g.outline, D.outline));
    if (pat && g && Array.isArray(g.cols) && !dePartida && !Object.keys(st.colores || {}).length) {
      const { caras } = CARAS.calcular(pat); st.colores = {}; caras.forEach((c, i) => { if (g.cols[c.g]) st.colores[i] = g.cols[c.g]; });
      if (pat.cinta && (g.ribbon || g.outline)) st.cintaUsr = { rib: g.ribbon, out: g.outline, tipos: pat.cintas ? pat.cintaIdx.map(k => g.cols[k] || g.ribbon) : null };
    }
    setTimeout(guardar, 0); return st;
  }
  const PP = id => {
    const st = EST.p[id] ? migrar(id, EST.p[id]) : (EST.p[id] = { paso: 0, colores: {}, lineas: 'tinta', carasV2: true });
    return porPuntos(id, deMosaicos(id, COL.pagina === 'estrellas.html' ? (id === 'fez' ? migrarFez(st) : id === 'cairo-hasan' ? migrarHasan(st) : st) : st));
  };
  const DIF = ['', 'Fácil', 'Media', 'Difícil'], PUN = ['', '●○○', '●●○', '●●●'];
  // Lo común de las apps de dibujo (src/dibujo, el kit de dibujo)
  const { REDUCIR, TACTIL, esc, cm, anunciar, f, el, tintaFinal, fijar } = DIBUJO;
  // Las letras de un paso: en Rosetas solo se ven en ese paso; en Estrellas, también en los siguientes
  const capasDe = (pasos, i, o) => DIBUJO.capasDe(pasos, i, Object.assign({ rotulosAntes: !!COL.rotulosAntes }, o));
  window[COL.global] = { ocupado: () => false };

  // ---------- Dibujo en SVG ----------
  const vb = h => `${f(-h)} ${f(-h)} ${f(2 * h)} ${f(2 * h)}`;
  const VB = vb(1.17);
  const vistaDe = p => suelto(p) ? 1.17 : p.vista;
  // Borde de un rosetón suelto: la circunferencia (o el hexágono, si el libro lo dibuja así)
  const bordeSVG = (p, attrs) => p.borde && p.borde.length ? `<polygon points="${p.borde.map(q => f(q.x) + ',' + f(-q.y)).join(' ')}" ${attrs}/>` : `<circle cx="0" cy="0" r="1" ${attrs}/>`;
  // Mosaico: la tinta de la pieza repetida alrededor (solo lo que cae en la vista de ±h)
  const dentro = (q, h) => Math.abs(q.x) <= h && Math.abs(q.y) <= h;
  // 3.52 · Lo que se aleja del centro una figura de la pieza de referencia (el paralelogramo de v1 y v2): con piezas reflejadas
  // de bloque alargado (Bayt Kritliya, 4 × 2), sin esto quedaban huecos en el borde de las miniaturas
  const alcRep = pat => { const r = pat.rep; if (!r || !r.v1 || !r.v2) return 0; return Math.max(GEO.len(GEO.add(r.v1, r.v2)), GEO.len(GEO.sub(r.v1, r.v2))) / 2; };
  const cajaVe = (c, h) => c[1] >= -h && c[0] <= h && c[3] >= -h && c[2] <= h;
  // Giro del mosaico (1.12): grados en sentido contrario a las agujas del reloj; vale para Teselar, Colorear y la plantilla del mosaico
  // 3.22 · «Empezar por la obra»: con st.plan === 'obra', la hoja, el corte y el tamaño de la pieza salen de la obra (obraGeo) en todas las etapas
  const planObra = pat => PP(pat.id).plan === 'obra';
  const giroDe = pat => { const g = +PP(pat.id).giroMos || 0; return ((g % 360) + 540) % 360 - 180; };
  const girar = (p, g) => { if (!g) return p; const c = Math.cos(g * GEO.R), s = Math.sin(g * GEO.R); return GEO.P(c * p.x - s * p.y, s * p.x + c * p.y); };
  const gGiro = (g, x) => g ? `<g transform="rotate(${+(-g).toFixed(4)})">${x}</g>` : x;
  // Otra forma con la que se repite el mosaico (3.7), de dos piezas: el rectángulo, si las filas van al tresbolillo
  // (así se repite en filas y columnas rectas), o el cuadrado (o rombo) en punta, si la red es de filas y columnas
  function formaDoble(pat) {
    if (!pat.rep || pat.rep.copias) return null;
    const { v1, v2 } = pat.rep, d = GEO.dot(v1, v2), k = GEO.crs(v1, v2);
    const ij = t => [Math.round(GEO.crs(t, v2) / k), Math.round(GEO.crs(v1, t) / k)];
    const rect = (a, w, par) => ({ tipo: 'rect', A: a, B: w, en: t => ij(t)[par] % 2 === 0, celda: c => [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([x, y]) => GEO.add(c, GEO.add(GEO.mul(a, x / 2), GEO.mul(w, y / 2)))),
      nombre: 'El rectángulo (dos piezas)', uno: 'Un rectángulo', plural: 'rectángulos',
      texto: 'Un rectángulo con una pieza entera en el centro y un cuarto de otras cuatro en las esquinas: cabe lo mismo que en dos piezas y se repite desplazándolo en filas y columnas rectas, sin tresbolillo. Es la forma más cómoda para encajar el mosaico en una hoja.' });
    if (Math.abs(d) < 1e-9) {
      const cu = Math.abs(GEO.len(v1) - GEO.len(v2)) < 1e-9, n = cu ? 'cuadrado en punta' : 'rombo';
      return { tipo: 'punta', A: GEO.add(v1, v2), B: GEO.sub(v1, v2), en: t => { const [i, j] = ij(t); return (i + j) % 2 === 0; }, celda: c => [GEO.add(c, v1), GEO.add(c, v2), GEO.sub(c, v1), GEO.sub(c, v2)],
        nombre: `El ${n} (dos piezas)`, uno: `Un ${n}`, plural: cu ? 'cuadrados en punta' : 'rombos',
        texto: `${cu ? 'Un cuadrado girado 45°' : 'Un rombo'}, con una pieza entera en el centro y un cuarto de las cuatro vecinas en las puntas: cabe lo mismo que en dos piezas y se repite desplazándolo en diagonal, sin girarlo. Sirve para componer el mosaico en punta.` };
    }
    if (Math.abs(2 * d - GEO.dot(v1, v1)) < 1e-9) return rect(v1, GEO.sub(GEO.mul(v2, 2), v1), 1);
    if (Math.abs(2 * d - GEO.dot(v2, v2)) < 1e-9) return rect(v2, GEO.sub(GEO.mul(v1, 2), v2), 0);
    return null;
  }
  // «¿Por qué se hace así?» (3.7): el del paso, si lo tiene escrito; si no, la razón general de ese tipo de paso
  function porqueDe(pat, i) {
    const p = pat.pasos[i] || {};
    if (p.porque) return p.porque;
    if (p.rep) return '';
    if (p.fin) return suelto(pat) ? '' : 'Las líneas llegan al borde de la pieza en puntos que casan con los de la pieza de al lado: por eso, al repetirla, el dibujo sigue de una a otra sin cortes.';
    if (p.inicio || i === 0) return 'Todo el dibujo sale de esta primera figura y de sus divisiones: cada línea de después va de un cruce a otro. Si las partes no salen iguales, el error se arrastra hasta el final; por eso conviene hacer este paso con calma.';
    if (p.tinta && p.tinta.length) return pat.pasos.slice(0, i).some(q => q.tinta && q.tinta.length)
      ? 'Se repasa otro grupo de tramos, siempre de cruce a cruce: así las puntas acaban justo donde deben y no hay que borrar tinta.'
      : 'Las líneas de lápiz son solo un andamio: el dibujo son los tramos que se repasan. Se repasa por grupos para no perderse entre tantas líneas.';
    if (p.compas && p.compas.length) return 'El compás lleva una medida de un sitio a otro sin usar los números de la regla: la abertura se toma del propio dibujo, y así el trazado vale igual para cualquier tamaño de papel.';
    if (p.cons && p.cons.length) return 'Cada línea pasa por dos cruces que ya están dibujados: no hay que medir ningún ángulo ni ninguna distancia. Los cruces nuevos que deja servirán para los pasos siguientes.';
    return '';
  }
  // «Comprueba antes de seguir» (3.7): lo que se puede mirar con la regla o el compás antes de pasar de paso.
  // La simetría se calcula: se dice solo si todo el lápiz trazado hasta ese paso queda igual al girarlo o reflejarlo.
  function sobre(e, q) {
    const seg = (a, b) => { const d = GEO.sub(b, a), L2 = GEO.dot(d, d) || 1, u = Math.max(0, Math.min(1, GEO.dot(GEO.sub(q, a), d) / L2)); return GEO.dist(q, GEO.add(a, GEO.mul(d, u))) < 1e-5; };
    if (e.t === 'l') return seg(e.a, e.b);
    if (e.t === 'p') return e.v.some((a, k) => (k < e.v.length - 1 || e.z) && seg(a, e.v[(k + 1) % e.v.length]));
    if (e.t === 'c' || e.t === 'k') return Math.abs(GEO.dist(q, e.c) - e.r) < 1e-5;
    return false;
  }
  function muestras(e) {
    const en = (a, b) => [0.2, 0.5, 0.8].map(u => GEO.add(a, GEO.mul(GEO.sub(b, a), u)));
    if (e.t === 'l') return en(e.a, e.b);
    if (e.t === 'p') return e.v.flatMap((a, k) => k < e.v.length - 1 || e.z ? en(a, e.v[(k + 1) % e.v.length]) : []);
    if (e.t === 'c') return [10, 130, 250].map(a => GEO.add(e.c, GEO.pol(e.r, a)));
    if (e.t === 'k') return [0.2, 0.5, 0.8].map(u => GEO.add(e.c, GEO.pol(e.r, e.a1 + (e.a2 - e.a1) * u)));
    return [];
  }
  function simetriaLapiz(pat, i) {
    const E = pat.pasos.slice(0, i + 1).flatMap(p => p.cons || []).filter(e => 'lpc'.includes(e.t) || e.t === 'k');
    if (E.some(e => e.t === 'k')) return null;                      // con arcos sueltos no se asegura
    const pts = E.flatMap(muestras); if (pts.length < 6) return null;
    const vale = m => pts.every(q => { const w = CARAS.aplica(m, q); return E.some(e => sobre(e, w)); });
    const giro = [12, 8, 6, 4, 3, 2].find(n => vale(MODULOS.giro(360 / n)));
    const esp = vale(MODULOS.espejo(90)) ? 'vertical' : vale(MODULOS.espejo(0)) ? 'horizontal' : null;
    return giro || esp ? { giro, esp } : null;
  }
  // 6.2 · Cruces rasantes: en cada cruce marcado del paso (los cuadraditos), el mejor ángulo entre las líneas que pasan por él.
  // Por debajo de 20°, un error pequeño del lápiz mueve mucho el punto (más o menos × 1 / sen θ).
  function rasantes(pat, i) {
    const p = pat.pasos[i] || {}; if (!p.cuadros || !p.cuadros.length || (p.tinta && p.tinta.length)) return null;
    const E = pat.pasos.slice(0, i + 1).flatMap(x => [...(x.cons || []), ...(x.compas || [])]).filter(e => e && 'lpck'.includes(e.t));
    const dir = (e, q) => {
      if (e.t === 'l') return GEO.sub(e.b, e.a);
      if (e.t === 'c' || e.t === 'k') { const r = GEO.sub(q, e.c); return GEO.P(-r.y, r.x); }
      for (let k = 0; k < e.v.length - (e.z ? 0 : 1); k++) { const a = e.v[k], b = e.v[(k + 1) % e.v.length]; if (sobre({ t: 'l', a, b }, q)) return GEO.sub(b, a); }
      return null;
    };
    let n = 0, peor = 90;
    for (const c of p.cuadros) {
      const q = c && c.x != null ? c : c && c.p; if (!q) continue;
      const A = E.filter(e => sobre(e, q)).map(e => dir(e, q)).filter(Boolean).map(d => Math.atan2(d.y, d.x));
      if (A.length < 2) continue;
      let mej = 0; for (const a of A) for (const b of A) { let t = Math.abs(a - b) % Math.PI; t = Math.min(t, Math.PI - t) * 180 / Math.PI; if (t > mej) mej = t; }
      if (mej > 0.5 && mej < 20) { n++; peor = Math.min(peor, mej); }
    }
    return n ? { n, peor } : null;
  }
  if (typeof window !== 'undefined') window.rasantesDe = rasantes;
  function comprobarDe(pat, i) {
    const p = pat.pasos[i] || {}, L = [];
    if (p.fin || p.rep) return L;
    const hayTinta = p.tinta && p.tinta.length, ultTinta = hayTinta && !pat.pasos.slice(i + 1).some(q => q.tinta && q.tinta.length);
    if (p.inicio || i === 0) L.push('Con el compás, comprueba que las partes de la circunferencia son iguales: la misma abertura debe caber justa de una marca a la siguiente, todo alrededor.');
    if (!hayTinta && i > 0 && p.cuadros && p.cuadros.length) L.push(`${p.compas && p.compas.length ? 'El arco o la circunferencia pasa' : 'Cada línea pasa'} justo por el centro de los cruces marcados (los cuadraditos). Si no, repasa el paso anterior antes de seguir.`);
    if (p.compas && p.compas.length && !hayTinta) L.push('No cambies la abertura del compás hasta acabar el paso.');
    { const R = rasantes(pat, i); if (R) { const g = Math.round(R.peor), x = Math.round(1 / Math.sin(R.peor * Math.PI / 180)); L.push(tx(`Cuidado: ${R.n === 1 ? 'uno de los cruces marcados es rasante' : R.n + ' de los cruces marcados son rasantes'}: las líneas se cortan a solo ${g}°. Ahí un error pequeño del lápiz mueve el punto unas ${x} veces más: afila la mina, traza muy fino y pincha el compás justo en el cruce.`, `Careful: ${R.n === 1 ? 'one of the marked crossings is shallow' : R.n + ' of the marked crossings are shallow'}: the lines meet at only ${g}°. There a small pencil error moves the point about ${x} times as much: sharpen the lead, draw very thin and set the compass exactly on the crossing.`)); } }
    if (!hayTinta && i > 0) {
      const S = simetriaLapiz(pat, i), FR = { 12: 'un doceavo de vuelta', 8: 'un octavo de vuelta', 6: 'un sexto de vuelta', 4: 'un cuarto de vuelta', 3: 'un tercio de vuelta', 2: 'media vuelta' };
      if (S && S.giro) L.push(`Gira el papel ${FR[S.giro]}: todo lo trazado a lápiz hasta aquí debe verse igual.`);
      else if (S && S.esp) L.push(`Dobla el papel (o míralo) por la línea ${S.esp} del centro: las dos mitades de lo trazado deben casar.`);
    }
    if (hayTinta) L.push('Cada tramo de rotulador empieza y acaba en un cruce, nunca a mitad de una línea.');
    if (ultTinta) L.push('Antes de borrar el lápiz, compara con el compás dos puntas iguales del dibujo: deben medir lo mismo.');
    return L;
  }
  const cajaPts = pts => { const xs = pts.map(p => p.x), ys = pts.map(p => p.y); return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; };
  // Control «Girar el mosaico»: de 15° en 15° y un cuarto de vuelta de golpe
  const controlGiro = id => `<div class="ex-rep giro" id="${id}">
      <div><span id="${id}-l">Girar el mosaico</span><div class="paso"><button data-g="-15" aria-label="Girar 15° a la izquierda">−</button><output id="${id}-v" aria-labelledby="${id}-l" aria-live="polite"></output><button data-g="15" aria-label="Girar 15° a la derecha">+</button><button data-g="90" class="g90">↻ 90°</button><button data-g="0">Recto</button></div></div>
    </div>`;
  const textoGiro = g => g ? `${Math.abs(g)}° a la ${g > 0 ? 'izquierda' : 'derecha'}` : 'recto';
  function enlazarGiro(id, pat, alCambiar) {
    const st = PP(pat.id), pon = () => { $(id + '-v').textContent = giroDe(pat) ? giroDe(pat) * -1 + '°' : '0°'; };
    $(id).onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; const d = +b.dataset.g; st.giroMos = d === 0 ? 0 : giroDe(pat) - d; st.giroMos = ((st.giroMos % 360) + 540) % 360 - 180; guardar(); pon(); alCambiar(); };
    pon();
  }
  // 3.38 · Rectas de una vista en un solo trazo (en vez de un <line> cada una)
  const segR = (rr, p1, p2) => { rr.push('M' + f(p1.x) + ' ' + f(-p1.y) + 'L' + f(p2.x) + ' ' + f(-p2.y)); };
  const pathR = (rr, cls) => rr.length ? `<path class="${cls}" d="${rr.join('')}"/>` : '';
  function mosaico(pat, h, o) {
    o = o || {};
    const segs = CARAS.motivo(pat), bs = CARAS.bordes(pat), D = CARAS.desplazamientos(pat, h * 1.5 + 1.5 + alcRep(pat)), M = GEO.mapE;
    if (o.giro) h *= Math.SQRT2;
    h += o.pad || 0;
    let t = '', b = ''; const lados = new Set(), rectas = {};
    for (const d of D) {
      const mueve = q => GEO.add(q, d), ve = segs.filter(([a, c]) => cajaVe([Math.min(a.x, c.x) + d.x, Math.max(a.x, c.x) + d.x, Math.min(a.y, c.y) + d.y, Math.max(a.y, c.y) + d.y], h));
      if (!ve.length) continue;
      const cls = o.resaltar && (d.x || d.y) ? 't1' + (o.anim ? ' nuevo' : '') : 't0', ex = o.anim && cls !== 't0' && !REDUCIR.matches ? ' pathLength="1"' : '';
      // 3.38 · Las rectas, en un solo trazo por clase (antes un <line> cada una: con una obra grande eran más de cien mil y Safari cerraba la página)
      for (const [a, c] of ve) {
        if (ex) { t += el(GEO.seg(mueve(a), mueve(c)), cls, ex); continue; }
        const p1 = mueve(a), p2 = mueve(c); (rectas[cls] = rectas[cls] || []).push('M' + f(p1.x) + ' ' + f(-p1.y) + 'L' + f(p2.x) + ' ' + f(-p2.y));
      }
      if (o.bordes) bs.forEach(x => x.v.forEach((p, k) => {
        // cada lado, una sola vez y siempre en el mismo sentido: así dos losetas vecinas no pisan sus rayas (3.8)
        let p1 = mueve(p), p2 = mueve(x.v[(k + 1) % x.v.length]); if (p1.x > p2.x + 1e-9 || (Math.abs(p1.x - p2.x) <= 1e-9 && p1.y > p2.y)) [p1, p2] = [p2, p1];
        const kk = f(p1.x) + ',' + f(p1.y) + ',' + f(p2.x) + ',' + f(p2.y); if (!lados.has(kk)) { lados.add(kk); b += el(GEO.seg(p1, p2), 'borde'); }
      }));
    }
    return b + Object.keys(rectas).map(k => `<path class="${k}" d="${rectas[k].join('')}"/>`).join('') + t;
  }
  // 7.2.2 · Los dobleces de la cinta, en ángulo vivo como en el libro (antes, redondeados por fuera y en punta por dentro): cada línea va por su
  // lado, así que en cada doblez se añade un trazo con sus dos brazos, y los trazos acaban a escuadra (--cap y --jun, en coleccion.css)
  const VIVA = ';--cap:butt;--jun:miter', doblesCache = new WeakMap(), vivaDe = pat => pat.cruces && pat.cruces.length ? VIVA : '';
  function dobleces(pat) {
    if (doblesCache.has(pat)) return doblesCache.get(pat);
    const { v1, v2 } = pat.rep, k = q => q.x.toFixed(5) + ',' + q.y.toFixed(5), N = new Map(), largo = 2 * (pat.cinta.w + 2 * (pat.cinta.o || 0));
    for (const e of pat.pasos[0].tinta || []) for (const [a0, b0] of CARAS.segsDe(e)) for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) {
      const d = GEO.add(GEO.mul(v1, i), GEO.mul(v2, j)), a = GEO.add(a0, d), b = GEO.add(b0, d);
      for (const [p, q] of [[a, b], [b, a]]) { const u = GEO.sub(q, p), L = GEO.len(u); if (L < 1e-6) continue; const c = k(GEO.P(p.x + 0, p.y + 0)).replace(/-0\.00000/g, '0.00000'); (N.get(c) || N.set(c, { p, u: [] }).get(c)).u.push({ v: GEO.mul(u, 1 / L), L, ct: e.ct }); }
    }
    // dónde cae p en la pieza (de −½ a ½, sin repetir el borde)
    const S = GEO.crs(v1, v2), dentro = p => [GEO.crs(p, v2) / S, GEO.crs(v1, p) / S].every(t => t >= -0.5 - 1e-6 && t < 0.5 - 1e-6), out = [];
    for (const { p, u } of N.values()) {
      if (!dentro(p)) continue;
      const R = u.filter((x, i) => u.findIndex(y => GEO.dist(x.v, y.v) < 1e-4) === i); if (R.length !== 2 || Math.abs(GEO.crs(R[0].v, R[1].v)) < 1e-4) continue;
      const [a, b] = R.map(x => GEO.add(p, GEO.mul(x.v, Math.min(x.L, largo)))); out.push({ v: [a, p, b], ct: R[0].ct });
    }
    doblesCache.set(pat, out); return out;
  }
  // ct: solo los de ese color de cinta (-1, los que no tienen)
  function doblecesSVG(pat, D, ve, ct) {
    let s = ''; if (vivaDe(pat)) for (const d of D) for (const x of dobleces(pat)) { if (ct != null && (x.ct == null ? -1 : x.ct) !== ct) continue; const p = GEO.add(x.v[1], d); if (ve && !ve(p)) continue; s += 'M' + x.v.map(q => f(q.x + d.x) + ' ' + f(-(q.y + d.y))).join('L'); }
    return s ? `<path class="t0" d="${s}"/>` : '';
  }
  function capas(pat, i, o) { return capasDe(pat.pasos, i, o); }
  const nombrePieza = pat => ({ 'hexágono': 'el hexágono', cuadrado: 'el cuadrado', 'rectángulo': 'el rectángulo' }[pat.pieza] || 'la pieza');
  const miniCache = {};
  // Miniatura de líneas (se pinta al momento; la portada de color la usa siempre)
  function miniLineas(pat) {
    if (!miniCache[pat.id] && suelto(pat)) miniCache[pat.id] = `<svg class="dib" viewBox="${VB}" aria-hidden="true" style="--d-tinta:currentColor">${bordeSVG(pat, 'fill="none" stroke="var(--line)" stroke-width="1" vector-effect="non-scaling-stroke"')}${tintaFinal(pat).replace(/class="t0"/g, 'class="t0" style="stroke-width:1.6"')}</svg>`;
    // 4.3.3 · pat.miniR: cuánto mosaico se ve en la miniatura (1,6 por defecto). En las piezas con muchas líneas (Doce del imán Bujari,
    // Doce y seis de Al-Rifa'i, Cuatro del Magreb) 1,6 daba una mancha; con menos se reconoce la estrella del centro.
    // pat.miniC: centro del icono (en coordenadas del dibujo, y hacia abajo como en el SVG), para que caiga en una estrella.
    const mr = pat.miniR || 1.6, mc = pat.miniC || [0, 0], vbm = `${f(mc[0] - mr)} ${f(mc[1] - mr)} ${f(2 * mr)} ${f(2 * mr)}`;
    if (!miniCache[pat.id]) miniCache[pat.id] = `<svg class="dib" viewBox="${vbm}" aria-hidden="true" style="--d-tinta:currentColor">${mosaico(pat, mr + Math.hypot(mc[0], mc[1])).replace(/class="t0"/g, 'class="t0" style="stroke-width:1.4"')}</svg>`;
    return miniCache[pat.id];
  }
  // Miniatura rellena (3.8): las piezas se rellenan por familias en claro y oscuro (la familia de piezas más grandes, clara; las demás,
  // cada vez más oscuras), para que el patrón se lea sin depender del color; los alicatados, con los colores de su zócalo y un solo módulo.
  const llenaCache = {};
  const areaCara = c => Math.abs(c.v.reduce((a, p, k) => { const q = c.v[(k + 1) % c.v.length]; return a + p.x * q.y - q.x * p.y; }, 0)) / 2;
  function miniLlena(pat) {
    if (llenaCache[pat.id]) return llenaCache[pat.id];
    const { caras } = CARAS.calcular(pat), pal = pat.propias && pat.propias[0], PG = pal && pal.porGrupo;
    const A = {}; caras.forEach(c => { const g = c.g || 0; A[g] = Math.max(A[g] || 0, areaCara(c)); });
    const tono = {}; Object.keys(A).sort((a, b) => A[b] - A[a]).forEach((g, k) => tono[g] = k % 4);
    const rell = c => PG ? `fill="${PG[c.g || 0] || PG[0]}"` : `class="mf${tono[c.g || 0]}"`;
    const camino = (c, d) => `<path ${rell(c)} d="M${c.v.map(p => f(p.x + d.x) + ' ' + f(-(p.y + d.y))).join('L')}Z"/>`;
    let r;
    if (suelto(pat)) r = { vb: VB, cuerpo: caras.map(c => camino(c, { x: 0, y: 0 })).join('') + bordeSVG(pat, 'fill="none" stroke="var(--line)" stroke-width="1" vector-effect="non-scaling-stroke"') + tintaFinal(pat).replace(/class="t0"/g, 'class="t0" style="stroke-width:1.5"') };
    else {
      // 4.4: también la miniatura pintada respeta pat.miniR y pat.miniC (4.3.3), como la de líneas
      const mr = pat.cinta ? 1 : (pat.miniR || 1.6), mc = pat.miniC || [0, 0], h = mr + Math.hypot(mc[0], mc[1]), D = CARAS.desplazamientos(pat, h * 1.5 + 1.5 + alcRep(pat)); let o = '';
      for (const d of D) for (const c of caras) if (cajaVe([c.caja[0] + d.x, c.caja[1] + d.x, c.caja[2] + d.y, c.caja[3] + d.y], h)) o += camino(c, d);
      const m = mosaico(pat, h) + (pat.cinta ? doblecesSVG(pat, D) : '');
      if (pat.cinta) o += (pat.cinta.o ? `<g class="cinta-g" style="--d-tinta:${pal ? pal.contorno : '#1f1d1a'};--cw:${f(pat.cinta.w + 2 * pat.cinta.o)}${vivaDe(pat)}">${m}</g>` : '') + `<g class="cinta-g" style="--d-tinta:${pal ? pal.cinta : '#ffffff'};--cw:${f(pat.cinta.w)}${vivaDe(pat)}">${m}</g>`;
      else o += m.replace(/class="t0"/g, 'class="t0" style="stroke-width:1.2"');
      r = { vb: (pat.miniR || pat.miniC) && !pat.cinta ? `${f(mc[0] - mr)} ${f(mc[1] - mr)} ${f(2 * mr)} ${f(2 * mr)}` : vb(mr), cuerpo: o };
    }
    return llenaCache[pat.id] = r;
  }
  // 6.7 · Miniatura con tus colores para «Mis dibujos» de la portada: solo las piezas, rellenas con tus colores y con un borde fino
  // (sin estilos de esta página, para que se vea igual en index.html). Se guarda aparte (mosaicos-minis-v1), la del último dibujo tocado.
  const MINIS = 'mosaicos-minis-v1';
  function guardarMini() {
    const id = ACTIVO, pat = id && porId(id), st = pat && EST.p[id]; if (!st) return;
    let M = {}; try { M = JSON.parse(localStorage.getItem(MINIS) || '{}') || {}; } catch (e) { }
    const k = COL.pagina + '|' + id, col = st.colores || {};
    if (!Object.keys(col).length || JSON.stringify(col) === st.colorAuto) { if (M[k]) { delete M[k]; try { localStorage.setItem(MINIS, JSON.stringify(M)); } catch (e) { } } return; }
    try {
      const { caras } = CARAS.calcular(pat), pap = '#f6f1e7', rell = i => col[i] || pap;
      const camino = (c, i, d) => `<path fill="${rell(i)}" d="M${c.v.map(p => f(p.x + d.x) + ' ' + f(-(p.y + d.y))).join('L')}Z"/>`;
      let o = '', v;
      if (suelto(pat)) { o = caras.map((c, i) => camino(c, i, { x: 0, y: 0 })).join(''); v = VB; }
      else {
        const mr = pat.miniR || 1.6, mc = pat.miniC || [0, 0], h = mr + Math.hypot(mc[0], mc[1]), D = CARAS.desplazamientos(pat, h * 1.5 + 1.5 + alcRep(pat));
        for (const d of D) caras.forEach((c, i) => { if (cajaVe([c.caja[0] + d.x, c.caja[1] + d.x, c.caja[2] + d.y, c.caja[3] + d.y], h)) o += camino(c, i, d); });
        v = `${f(mc[0] - mr)} ${f(mc[1] - mr)} ${f(2 * mr)} ${f(2 * mr)}`;
      }
      const svg = `<svg viewBox="${v}" aria-hidden="true" focusable="false"><g stroke="#2b2722" stroke-width="1" vector-effect="non-scaling-stroke" stroke-linejoin="round">${o.replace(/<path /g, '<path vector-effect="non-scaling-stroke" ')}</g></svg>`;
      if (svg.length > 60000) return;   // las muy grandes, con el icono de la colección
      M[k] = svg; const K = Object.keys(M); if (K.length > 24) delete M[K[0]];
      localStorage.setItem(MINIS, JSON.stringify(M));
    } catch (e) { }
  }
  // 3.51: en Estrellas y Rosetas (COL.miniTinta) la miniatura es «tinta sobre papel»: solo las líneas, finas y oscuras, sin relleno
  function mini(pat) {
    if (COL.miniTinta) return miniLineas(pat).replace('class="dib"', 'class="dib mini-tinta"').replace(/stroke-width:1\.[46]/g, 'stroke-width:1.35');
    const m = llenaCache[pat.id];
    return m ? `<svg class="dib" viewBox="${m.vb}" aria-hidden="true" style="--d-tinta:currentColor">${m.cuerpo}</svg>` : miniLineas(pat).replace('class="dib"', `class="dib" data-mini="${pat.id}"`);
  }
  // Las miniaturas salen primero en líneas y se rellenan después, de una en una, para no parar la lista
  function llenarMinis() {
    const cola = [...main.querySelectorAll('svg[data-mini]')];
    const sig = () => {
      const s = cola.shift(); if (!s) return;
      if (s.isConnected) { try { const m = miniLlena(porId(s.dataset.mini)); s.setAttribute('viewBox', m.vb); s.innerHTML = m.cuerpo; } catch (e) { } s.removeAttribute('data-mini'); }
      setTimeout(sig, 0);
    };
    setTimeout(sig, 30);
  }

  // ---------- Cabecera y rutas ----------
  const cab = $('cab');
  try { new ResizeObserver(() => document.documentElement.style.setProperty('--cab', cab.offsetHeight + 'px')).observe(cab); } catch (e) { }
  function cabecera(volver) {
    $('volver').hidden = !volver; $('marca').hidden = !!volver; $('a-col').hidden = !!volver; if ($('btn-casa')) $('btn-casa').hidden = !volver;
    if (volver) { $('volver-t').textContent = volver.t; $('volver-sr').textContent = ''; $('volver').setAttribute('aria-label', 'Volver a ' + volver.t); $('volver').onclick = () => { if (volver.url) location.href = volver.url; else location.hash = volver.h; }; }
  }
  function ruta() {
    // 3.27: también con el nombre que se ve en la pestaña (calcar, pintar, tu-papel); una dirección que no existe ya no abre la lista antigua
    const ALIAS = { calcar: 'papel', pintar: 'colorear', 'tu-papel': 'proyecto', papelTu: 'proyecto', trazado: 'trazar', teselado: 'teselar' };
    const h0 = location.hash.replace(/^#/, ''), h = h0.replace(/^(e\/[\w-]+\/)([\w-]+)$/, (x, a, b) => a + (ALIAS[b] || b));
    if (h !== h0) { history.replaceState(null, '', '#' + h); }
    let m = h.match(/^e\/([\w-]+)(?:\/(proyecto|trazar|teselar|colorear|papel|cricut|obra))?$/);   // 7.0: «cricut» es una etapa
    if (!m) { const m2 = h.match(/^e\/([\w-]+)/); if (m2 && porId(m2[1])) { history.replaceState(null, '', '#e/' + m2[1] + '/' + entrada(porId(m2[1]))); m = [h, m2[1], entrada(porId(m2[1]))]; } }
    if (COL.inicioExterno && /^e\//.test(h) && !(m && porId(m[1]))) { location.replace(COL.inicioExterno()); return; }
    if (m && porId(m[1])) verEstrella(porId(m[1]), m[2] === 'teselar' && suelto(porId(m[1])) ? 'trazar' : m[2] || 'trazar'); else verInicio();
    DIBUJO.encendida.aplicar();
    const h1 = main.querySelector('h1'); if (h1) { h1.tabIndex = -1; if (ruta.antes) h1.focus({ preventScroll: true }); }
    ruta.antes = true;
  }
  addEventListener('hashchange', () => { window.scrollTo(0, 0); ruta(); });

  // ---------- Inicio ----------
  function hechos(id) {
    const p = EST.p[id] || {}, o = [];
    if (p.trazada) o.push('✓ Trazada'); if (pintado(id)) o.push('✓ Coloreada'); if (p.enPapel) o.push('✓ En papel');
    return o.length ? `<span class="hechos">${o.map(x => `<span>${x}</span>`).join('')}</span>` : '';
  }
  const pintado = id => { const p = EST.p[id]; return !!(p && p.colores && Object.keys(p.colores).length); };
  // 6.7 · Las listas de Estrellas y Rosetas con la misma barra de abajo que la portada (Colecciones · Mis dibujos · Aprender ·
  // Herramientas); la de los alicatados ya es la de la portada (index.html#alicatados o #alhambra), y alicatados.html lleva allí
  const BARRA_COL = "<nav class=\"barra-inf\" id=\"barra-inf-col\" aria-label=\"Apartados de Mosaicos\"><a href=\"index.html#inicio\" data-ap=\"inicio\" aria-current=\"page\"><svg viewBox=\"0 0 24 24\" width=\"26\" height=\"26\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><rect x=\"3.5\" y=\"3.5\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"13.5\" y=\"3.5\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"3.5\" y=\"13.5\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"13.5\" y=\"13.5\" width=\"7\" height=\"7\" rx=\"1\"/></svg><span>Colecciones</span></a><a href=\"index.html#mis\" data-ap=\"mis\"><svg viewBox=\"0 0 24 24\" width=\"26\" height=\"26\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><rect x=\"3.5\" y=\"4.5\" width=\"17\" height=\"15\" rx=\"1.5\"/><path d=\"M3.5 16l5-5 4 4 3-3 5 5\"/><circle cx=\"15.5\" cy=\"9\" r=\"1.6\"/></svg><span>Mis dibujos</span></a><a href=\"index.html#aprende\" data-ap=\"aprende\"><svg viewBox=\"0 0 24 24\" width=\"26\" height=\"26\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><circle cx=\"12\" cy=\"12\" r=\"8\"/><path d=\"M12 4v8l5.5 3\"/><path d=\"M12 12 6.5 15\"/></svg><span>Aprender</span></a><a href=\"index.html#herramientas\" data-ap=\"herramientas\"><svg viewBox=\"0 0 24 24\" width=\"26\" height=\"26\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M4 20 15 9\"/><path d=\"M14 4.5a4 4 0 0 0 5.5 5.5L17 12.5 11.5 7z\"/><path d=\"M6.5 4v5M4 6.5h5\"/></svg><span>Herramientas</span></a></nav>";
  function barraCol(si) {
    let b = $('barra-inf-col'); if (si && !b) { document.body.insertAdjacentHTML('beforeend', BARRA_COL); b = $('barra-inf-col'); }
    if (b) b.hidden = !si; document.body.classList.toggle('con-barra', !!si);
  }
  function verInicio() {
    if (COL.deMosaicos) { location.replace(EST.libro == 2 ? 'index.html#alhambra' : 'index.html#alicatados'); return; }
    barraCol(true);
    cabecera(null); document.title = COL.nombre + ' · Mosaicos'; pantalla = null; if (SENC) sencSale();
    const u = EST.ultimo && porId(EST.ultimo.id);
    const ETAPA = SENC ? { proyecto: 'Empezar', trazar: 'Trazar', teselar: 'Repetir la pieza', papel: 'Pasar al papel', cricut: 'Pasar al papel', colorear: 'Pintar', obra: 'Fotos y acabado' } : { proyecto: 'Tu papel', trazar: 'Trazar', teselar: 'Repetir la pieza', papel: 'Calcar', colorear: 'Pintar', obra: 'Obra' };
    // Con libros (Estrellas): selector de libro y, en el segundo, los dibujos por niveles
    const LB = COL.libros, libro = LB ? (LB[EST.libro] ? +EST.libro : +Object.keys(LB)[0]) : 0;
    const lista = LB ? PATS.filter(p => (p.libro || 1) === libro) : PATS, L = LB ? LB[libro] : COL;
    const grupos = LB && L.niveles ? [1, 2, 3].map(nv => [`Nivel ${nv} · ${DIF[nv]}`, lista.filter(p => p.nivel === nv)]).filter(g => g[1].length) : [[L.h2, EST.ordenLista === 'facil' ? [...lista].sort((a, b) => (a.nivel || a.dificultad || 2) - (b.nivel || b.dificultad || 2)) : lista]];   // 6.7: «De fácil a difícil», como en la portada
    const portada = (!LB && COL.portada && porId(COL.portada)) || lista[0];
    const dif = p => p.nivel ? `<span><span aria-hidden="true">${PUN[p.nivel]}</span> Nivel ${p.nivel} · ${DIF[p.nivel]}</span>` : `<span><span aria-hidden="true">${PUN[p.dificultad]}</span> ${DIF[p.dificultad]}</span>`;
    const forma = p => suelto(p) ? (p.libro === 2 ? 'Rosetón suelto' : `Círculo en ${p.div} partes`) : COL.piezaTxt(p);
    main.innerHTML = `
      <section class="banda"><h1>${esc(COL.titulo || COL.nombre)}</h1><p>${esc(L.corto || L.texto)}</p></section>
      ${u ? `<a class="seguir" href="#e/${u.id}/${EST.ultimo.etapa}">${mini(u)}<span><small>Lo último que abriste aquí</small><b>${esc(u.nombre)}</b> · ${ETAPA[EST.ultimo.etapa] || 'Trazar'}${EST.ultimo.etapa === 'trazar' && PP(u.id).paso ? `, paso ${PP(u.id).paso} de ${u.pasos.length + (u.cintaTrazado && PP(u.id).acabado === 'lazo' ? 2 : 0)}` : ''}</span></a>` : ''}
      ${LB ? `<div class="libros-sel mt" role="group" aria-label="Libro">${Object.keys(LB).map(Number).map(k => `<button data-libro="${k}" aria-pressed="${k === libro}"><span class="lb-n">${LB[k].boton}</span><span class="lb-c">${PATS.filter(p => (p.libro || 1) === k).length} patrones</span></button>`).join('')}</div>` : ''}
      <div class="ops vista-lista" role="group" aria-label="${tx('Ver la lista como', 'Show the list as')}"><button data-vl="lista" aria-pressed="${EST.vistaLista !== 'cuadricula'}">☰ ${tx('Lista', 'List')}</button><button data-vl="cuadricula" aria-pressed="${EST.vistaLista === 'cuadricula'}">▦ ${tx('Cuadrícula', 'Grid')}</button></div>${grupos.length === 1 ? `<div class="ops vista-lista" role="group" aria-label="${tx('Orden', 'Order')}"><button data-ord="libro" aria-pressed="${EST.ordenLista !== 'facil'}">${tx('Orden del libro', 'Book order')}</button><button data-ord="facil" aria-pressed="${EST.ordenLista === 'facil'}">${tx('De fácil a difícil', 'Easy to hard')}</button></div>` : ''}
      ${grupos.map(([tit, gr]) => `<h2${COL.deMosaicos && grupos.length === 1 ? ' class="sr-only"' : ''}>${tit}</h2>
      <ul class="galeria${EST.vistaLista === 'cuadricula' ? ' cuadricula' : ''}">${gr.map(p => `<li><a class="tarjeta" href="#e/${p.id}/${entrada(p)}">${mini(p)}<span><b>${esc(p.nombre)}</b><span class="lugar">${esc(p.lugar)}, ${esc(p.ciudad)}</span>
        <span class="datos">${p.nivel || p.dificultad ? dif(p) : `<span>${esc(forma(p))}</span>`}${p.cintaTrazado ? '<span class="tambien-lazo"><svg class="ic-l" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="9" cy="12" r="5.5"/><path d="M13.2 8.4A5.5 5.5 0 1 1 13.2 15.6"/></svg> También en lazo</span>' : ''}</span>${hechos(p.id)}</span></a></li>`).join('')}</ul>`).join('')}
      ${COL.notaLista ? COL.notaLista(libro, lista) : ''}
      ${typeof HANKIN !== 'undefined' ? `<section class="consejos hk-sec"><h2>Explorar: el ángulo de las estrellas</h2><p class="sobre-col">Con una red de polígonos y un solo ángulo salen familias enteras de estrellas (método de Hankin). Mueve el ángulo y mira cómo se abren o se afilan. En «Tu estrella» eliges las puntas y te la llevas al papel.</p><div class="ops"><button id="btn-hankin">⭐ Explorar el ángulo</button><button id="btn-tu-estrella">✏️ Crea tu estrella</button></div></section>` : ''}
      <section class="consejos"><h2>Antes de empezar</h2>${L.corto ? `<p class="sobre-col">${esc(L.texto)}</p>` : ''}<ul>${COL.consejos(libro)}</ul></section>`;
    // 3.94 · Lista o cuadrícula (como en Zapatos): en cuadrícula, solo el dibujo y el nombre, dos o tres por fila
    main.querySelectorAll('[data-ord]').forEach(b => b.onclick = () => { EST.ordenLista = b.dataset.ord; guardar(); verInicio(); const n = main.querySelector(`[data-ord="${b.dataset.ord}"]`); if (n) n.focus(); });
    main.querySelectorAll('[data-vl]').forEach(b => b.onclick = () => {
      EST.vistaLista = b.dataset.vl; guardar();
      main.querySelectorAll('[data-vl]').forEach(x => x.setAttribute('aria-pressed', x === b));
      main.querySelectorAll('.galeria').forEach(g => g.classList.toggle('cuadricula', b.dataset.vl === 'cuadricula'));
    });
    if ($('btn-hankin')) $('btn-hankin').onclick = () => HANKIN.abrir();
    if ($('btn-tu-estrella')) $('btn-tu-estrella').onclick = () => HANKIN.abrir('tu');
    llenarMinis();
    main.querySelectorAll('[data-libro]').forEach(b => b.onclick = () => { EST.libro = +b.dataset.libro; guardar(); verInicio(); main.querySelector(`[data-libro="${EST.libro}"]`).focus(); });
  }

  // Construcciones de «Aprender a trazar» (Mosaicos) que conviene repasar para este patrón, según cómo se divide su circunferencia
  const REPASO = { 'tri-hex': 'Triángulo y hexágono inscritos', 'cuad-oct-circ': 'Cuadrado y octógono a partir de la circunferencia', 'pent-dec': 'Pentágono y decágono a partir de la circunferencia' };
  function repasoDe(pat) {
    if (COL.deMosaicos) return '';
    const d = pat.div, id = [5, 10].includes(d) ? 'pent-dec' : [4, 8, 16].includes(d) ? 'cuad-oct-circ' : [3, 6, 12].includes(d) ? 'tri-hex' : pat.pieza === 'cuadrado' ? 'cuad-oct-circ' : /hex|tri|rombo/.test(pat.pieza || '') ? 'tri-hex' : null;
    return `<p class="repaso muted" style="margin:10px 0 0">Para repasar en «Aprender a trazar»: ${id ? `<a href="index.html#c/${id}">${REPASO[id]}</a> · ` : ''}<a href="index.html#c/estrellas">Polígonos estrellados y estrellas</a> · <a href="index.html#glosario">Glosario</a></p>`;
  }
  // Al abrir un dibujo desde la lista: «Empezar» si aún no se ha empezado; si no, Trazar (o Teselar en los alicatados, que trazan en Mosaicos)
  // 3.51 · La primera vez, por el dibujo (Trazar), no por las medidas: «Empezar» queda para la obra o para Calcar
  // 6.0 · La primera vez, «1 · Empezar» (allí se decide todo); luego, Trazar (o Empezar si la obra aún no tiene medidas)
  const entrada = p => { const q = EST.p[p.id]; return !q || (q.plan === 'obra' && !q.tam) ? 'proyecto' : 'trazar'; };   // un dibujo ya empezado (con algo guardado) sigue por Trazar
  // ---------- Un patrón ----------
  let pantalla = null, volverObra = null, porEtapas = false;   // porEtapas: se ha cambiado de etapa con los botones de arriba (entonces no sale «Volver a Obra»)
  // 5.4 · La descripción del patrón: abierta la primera vez; luego, plegada en «Sobre este patrón» (se recuerda si se abre)
  function introTrazar(pat) {
    const L = deLibro(pat), t = pat.intro ? esc(pat.intro) : L ? (L.resumen || L.intro) /* 5.0: el texto del libro; 5.4: sin «Es el alicatado de las páginas…», que ya dice la cabecera */ : '';
    if (!t) return '';
    const s = EST.p[pat.id] = EST.p[pat.id] || {}, primera = !s.introVista; s.introVista = 1;
    return primera ? `<p class="intro">${t}</p>` : `<details class="intro-pl" id="intro-pl"${EST.introPlegada === false ? ' open' : ''}><summary>${tx('Sobre este patrón', 'About this pattern')}</summary><p class="intro">${t}</p></details>`;
  }
  // 5.4 · «Quiero dibujar» también en la ficha de cada patrón (la misma lista que el buscador y «Mis dibujos» de la portada)
  const QUIERO_P = { k: 'mosaicos-quiero-v1',
    L() { try { const g = JSON.parse(localStorage.getItem(this.k) || '[]'); return Array.isArray(g) ? g.filter(x => typeof x === 'string') : []; } catch (e) { return []; } },
    tiene(h) { return this.L().includes(h); },
    cambia(h) { const L = this.L(), i = L.indexOf(h); if (i < 0) L.push(h); else L.splice(i, 1); try { localStorage.setItem(this.k, JSON.stringify(L)); } catch (e) { } return i < 0; } };
  const hQuiero = pat => COL.deMosaicos ? '#a/' + pat.id : COL.pagina + '#e/' + pat.id;
  // El marcapáginas, como en el buscador: solo el icono (relleno si está apartado), con su nombre para el lector de pantalla
  const quieroHTML = on => `<svg class="ic-q" viewBox="0 0 24 24" width="24" height="24" fill="${on ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 3h10v18l-5-4-5 4z"/></svg>`;
  const botonQuiero = pat => { const on = QUIERO_P.tiene(hQuiero(pat)); return `<button type="button" class="quiero-pat" id="quiero-pat" aria-pressed="${on}" aria-label="${tx('Quiero dibujar', 'Want to draw')}: ${esc(pat.nombre)}" title="${tx('Quiero dibujar', 'Want to draw')}">${quieroHTML(on)}</button>`; };
  // 3.34 · Con la obra, una línea bajo las etapas dice en cuál estás y cuál sigue; sin ella, un enlace para empezar una obra para colgar
  function progresoObra(pat, etapa, ET) {
    const pr = $('prog'); if (!pr) return;
    const i = ET.findIndex(([k]) => k === etapa), sig = ET[i + 1], nom = { proyecto: tx('Tu papel', 'Your paper'), trazar: tx('Trazar', 'Draw'), teselar: tx('Repetir la pieza', 'Repeat the tile'), papel: tx('Calcar', 'Transfer'), colorear: tx('Pintar', 'Paint'), obra: tx('Obra', 'Artwork') };
    if (SENC && planObra(pat) && i < 0) { pr.textContent = tx('Tu obra para colgar', 'Your artwork to hang') + ' · ' + nombreEtapa(etapa, pat); return; }   // 8.0: Cricut, «Repetir la pieza» y Enmarcar no están entre los cuatro pasos
    if (planObra(pat) && etapa === 'cricut') { pr.textContent = tx('Tu obra para colgar · Cricut, en lugar de Calcar (opcional)', 'Your artwork to hang · Cricut, instead of Transfer (optional)'); return; }
    if (planObra(pat)) { const nET = ET.filter(([k]) => k !== 'cricut').length, ns = sig && (SENC ? sig[1] : nom[sig[0]] || sig[1]); pr.textContent = tx(`Tu obra para colgar · etapa ${numEtapa(ET, etapa)} de ${nET}` + (sig ? ` · siguiente: ${ns}` : ' · es la última'), `Your artwork to hang · stage ${numEtapa(ET, etapa)} of ${nET}` + (sig ? ` · next: ${ns}` : ' · the last one')); return; }
    pr.hidden = true; return;   // 6.0: sin enlace «¿Quieres un cuadro para colgar?» en cada etapa: se elige en «1 · Empezar» (y lo recuerda Terminar)
    pr.innerHTML = `${esc(tx('¿Quieres un cuadro para colgar?', 'Want a work to hang?'))} <a href="#e/${pat.id}/proyecto" id="prog-obra">${esc(tx('Hacer una obra para colgar ›', 'Make an artwork to hang ›'))}</a>`;
    $('prog-obra').onclick = e => { e.preventDefault(); abrirPlanObra(pat); };
  }
  // 3.35 · Etapas ya hechas (llevan ✓ en lugar del número): papel elegido, trazado completo, dibujado en papel y pintado con colores tuyos.
  // En los alicatados, el trazado y «ya lo he dibujado» se apuntan en Mosaicos (mosaicos-hecho-v1).
  // 6.0: Empezar … Terminar (pieza) o Enmarcar (obra). Una sola lista para la página, el pie y «Mis dibujos»
  // 7.0 · Las mismas seis etapas en las cuatro colecciones: Empezar · Trazar · Calcar · Cricut · Pintar · Terminar. Teselar ya solo
  // explicaba (desde la 6.6 no tiene mandos): pasa a ser «Repetir la pieza», dentro de Trazar. La Cricut sale de Calcar y es una etapa:
  // es otra manera de hacer el dibujo, no un método de calcar.
  // 7.3 · La Cricut es otra manera de hacer Calcar: su pestaña no lleva número (lleva «o») y no cuenta para el progreso.
  // Las numeradas son cinco: Empezar · Trazar · Calcar · Pintar · Terminar. En la cuenta, Calcar vale también si se hizo con la Cricut.
  const numEtapa = (ET, k) => k === 'cricut' ? tx('o', 'or') : String(ET.filter(([x]) => x !== 'cricut').findIndex(([x]) => x === k) + 1);
  // 8.0 · Con las pantallas sencillas, cuatro pasos: Empezar · Trazar · Pasar al papel (calcar o Cricut) · Pintar. Terminar (o Enmarcar)
  // sigue existiendo, fuera del camino: se llega por «Más».
  function listaEtapas(pat) { return (SENC ? ['proyecto', 'trazar', 'papel', 'colorear'] : ['proyecto', 'trazar', 'papel', 'cricut', 'colorear', 'obra']).map(k => [k, nombrePaso(k, pat)]); }
  function etapasHechas(pat) {
    const s = EST.p[pat.id] || {}, he = s.hechoEt || {}; let t = !!s.trazada || !!he.trazar, pp = !!s.enPapel || !!he.papel;
    if (COL.deMosaicos) { try { const h = (JSON.parse(localStorage.getItem('mosaicos-hecho-v1') || '{}') || {})[pat.id] || {}; t = t || !!h.t; pp = pp || !!h.p; } catch (e) { } }
    const pintado = (!!(s.colores && Object.keys(s.colores).length) && JSON.stringify(s.colores) !== s.colorAuto) || !!he.colorear;
    return { proyecto: !!(s.tam || s.radioMos || s.plan) || !!he.proyecto, trazar: t, teselar: t, cricut: !!he.cricut, papel: pp, colorear: SENC ? !!he.colorear : pintado, pintado, obra: !!he.obra };
  }
  // 7.0 · Trazar en dos partes: dibujar la pieza (los pasos) y repetirla (lo que antes era la etapa Teselar)
  function subTrazar(pat, etapa) {
    if (suelto(pat) || (etapa !== 'trazar' && etapa !== 'teselar')) return '';
    return `<div class="ops sub-trazar" id="sub-trazar" role="group" aria-label="${tx('Partes de Trazar', 'Parts of Draw')}">${[['trazar', tx('Dibujar la pieza', 'Draw the tile')], ['teselar', tx('Repetir la pieza', 'Repeat the tile')]].map(([k, t]) => `<button type="button" data-sub="${k}" aria-pressed="${k === etapa}">${t}</button>`).join('')}</div>`;
  }
  // 6.7 · Trazar en el iPhone: con un paso abierto, sin la ficha ni la frase de la etapa, el texto justo debajo del dibujo
  // y una barra fija abajo «‹ Anterior · 10 de 20 · Siguiente ›», siempre en el mismo sitio
  const MOVIL_V = matchMedia('(max-width:760px) and (orientation:portrait)');
  const barraFija = () => document.documentElement.classList.contains('tz-en-paso') && MOVIL_V.matches;
  function enPaso(v, cuenta) { document.documentElement.classList.toggle('tz-en-paso', !!v); const n = $('nav-n'); if (n) n.textContent = v ? cuenta : ''; }
  function verEstrella(pat, etapa) {
    enPaso(false); barraCol(false); if (etapa !== 'colorear') coPintar = null;
    if (caminoObra1) { caminoObra1 = false; if (!planObra(pat)) ponerPlan(pat, 'obra');
      if (SENC && etapa === 'obra') { etapa = 'proyecto'; try { history.replaceState(null, '', '#e/' + pat.id + '/proyecto'); } catch (e) { } } }   // 8.1: con las pantallas sencillas, «Mi primera obra» empieza por el primer paso (Enmarcar ya no es un paso)
    // 3.16: la flecha lleva a la colección del dibujo (en los alicatados, a la de Mosaicos: Alcázar o Alhambra), como en Trazar
    let desdeRecorrido = false; try { desdeRecorrido = COL.deMosaicos && sessionStorage.getItem('mosaicos-recorrido') === pat.id; } catch (e) { }
    const mapa = origenMapa(pat.id);
    cabecera(mapa ? { t: tx('Mapa', 'Map'), url: 'index.html' + mapa } : desdeRecorrido ? { t: tx('Recorrido para empezar', 'Getting started'), url: './#recorrido' } : COL.volverA ? COL.volverA(pat) : { t: COL.nombre, h: '#inicio' }); document.title = pat.nombre + ' · ' + (COL.deMosaicos ? 'Mosaicos' : COL.nombre);
    EST.ultimo = { id: pat.id, etapa }; if (COL.libros) EST.libro = pat.libro || 1; guardar();
    resumir({ h: '#e/' + pat.id + '/' + etapa, nombre: pat.nombre, etapa });
    // Orden del trabajo en papel (3.10): elegir la hoja, trazar, teselar con papel vegetal, calcar al papel de acuarela y pintar
    // 5.4 · Si se llega a otra etapa desde Obra (sus botones «Ir ›» o «Planificar el cuadro»), arriba sale «‹ Volver a Obra»
    if (etapa === 'obra' || porEtapas || (pantalla && pantalla !== etapa && pantalla !== 'obra')) volverObra = null; else if (pantalla === 'obra') volverObra = pat.id;
    const ET = listaEtapas(pat), etSel = etapa === 'teselar' ? 'trazar' : SENC && etapa === 'cricut' ? 'papel' : etapa;   // 7.0: «Repetir la pieza» (teselar) es parte de Trazar; 8.0: la Cricut, de «Pasar al papel»
    if (etapa === 'proyecto') { const q = EST.p[pat.id] = EST.p[pat.id] || {}; q.empezado = 1; }
    const HE = etapasHechas(pat); if (SENC) HE.papel = HE.papel || HE.cricut;
    main.innerHTML = `
      <div class="ficha">${mini(pat)}<div><h1>${esc(pat.nombre)}</h1><div class="ficha-fila"><a class="mapa" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(pat.lugar + ', ' + pat.ciudad)}" target="_blank" rel="noopener"><span class="pin" aria-hidden="true"><svg class="ic-l" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg></span><span><u>${esc(pat.lugar)}, ${esc(pat.ciudad)}</u> · ${esc(COL.fechaFicha(pat))}<span class="sr-only"> (${tx('ver en Google Maps', 'see on Google Maps')})</span></span></a></div></div>${botonQuiero(pat)}</div>
      <div class="etapas" role="tablist" aria-label="Etapas">${ET.map(([k, t], i) => `<button role="tab" id="et-${k}" aria-controls="etapa" aria-selected="${k === etSel}" tabindex="${k === etSel ? 0 : -1}" data-et="${k}"${HE[k] ? ' class="hecha"' : ''}><span class="n${k === 'cricut' ? ' n-o' : ''}" aria-hidden="true">${HE[k] ? '✓' : numEtapa(ET, k)}</span>${t}${HE[k] ? `<span class="sr-only"> (${tx('hecha', 'done')})</span>` : ''}</button>`).join('')}</div>
      ${etapa === 'trazar' ? introTrazar(pat) : ''}
      ${planObra(pat) ? '<p class="muted prog" id="prog" role="status"></p>' : ''}
      ${subTrazar(pat, etapa)}<div id="etapa" role="tabpanel" aria-labelledby="et-${etSel}"></div>
      ${planObra(pat) ? '' : '<p class="muted prog prog-pie" id="prog"></p>'}`;
    /* 8.0: con las pantallas sencillas, a Terminar se vuelve por «Más» */ if (volverObra === pat.id && etapa !== 'obra' && !SENC) { main.querySelector('.etapas').insertAdjacentHTML('afterend', `<p class="volver-obra"><button type="button" class="btn-pill" id="volver-obra">‹ ${esc(tx('Volver a', 'Back to') + ' ' + nombreEtapa('obra', pat))}</button></p>`); $('volver-obra').onclick = () => { history.replaceState(null, '', '#e/' + pat.id + '/obra'); verEstrella(pat, 'obra'); main.querySelector('[aria-selected="true"]').focus(); }; }
    { const iq = $('intro-pl'); if (iq) iq.addEventListener('toggle', () => { EST.introPlegada = !iq.open; guardar(); }); }
    { const bq = $('quiero-pat'); if (bq) bq.onclick = () => { const on = QUIERO_P.cambia(hQuiero(pat)); bq.setAttribute('aria-pressed', on); bq.innerHTML = quieroHTML(on); anunciar(on ? tx('Apartado en «Quiero dibujar».', 'Set aside in “Want to draw”.') : tx('Quitado de «Quiero dibujar».', 'Removed from “Want to draw”.')); }; }
    progresoObra(pat, etapa, ET); // 3.92: «Empezar de cero» ya no va bajo las etapas (está en «Empezar › Más»)
    // Alicatados (adaptador): Trazar sigue en Mosaicos, con los pasos del libro
    main.querySelectorAll('[data-et]').forEach(b => b.onclick = () => { if (b.dataset.et !== etSel || (SENC && etapa !== etSel)) { const dest = sencDestino(pat, b.dataset.et); history.replaceState(null, '', '#e/' + pat.id + '/' + dest); porEtapas = true; try { verEstrella(pat, dest); } finally { porEtapas = false; } main.querySelector('[aria-selected="true"]').focus(); } });
    main.querySelector('.etapas').addEventListener('keydown', e => { const B = [...main.querySelectorAll('[data-et]')], i = B.indexOf(document.activeElement); if (i < 0) return; const j = { ArrowRight: (i + 1) % B.length, ArrowLeft: (i + B.length - 1) % B.length, Home: 0, End: B.length - 1 }[e.key]; if (j == null) return; e.preventDefault(); B[j].focus(); });
    pantalla = etapa; llenarMinis();
    if (etapa === 'trazar') { if (deLibro(pat)) trazarLibro(pat, deLibro(pat)); else trazar(pat); } else if (etapa === 'teselar') teselar(pat); else if (etapa === 'colorear') colorear(pat); else if (etapa === 'obra') obra(pat, 'obra'); else if (etapa === 'proyecto') proyecto(pat); else papel(pat, 'calcar');   // «cricut» también: Calcar con solo lo de la máquina
    { const lzf = $('etapa').querySelector('.lienzo.fijo:not(#lz)'); if (lzf) fijar(lzf); }   // 3.27: el dibujo queda arriba en el móvil también en Tu papel, Calcar y Obra
    if (etapa === 'teselar' && planObra(pat)) obraEnTeselar(pat);
    if (etapa === 'colorear') obraEnPintar(pat);   // 6.3: también con una pieza (la prueba de valores, en Pintar › Más)
    // 3.14 · Fotos de tu papel, por etapas (también en «Mis dibujos» de la portada)
    // 7.3 · Las fotos, en un solo sitio: Terminar (o Enmarcar). Allí se dice de qué etapa es cada una.
    if (typeof FOTOS !== 'undefined' && etapa === 'obra') { const fo = { pag: COL.pagina, id: pat.id, nombre: pat.nombre, etapa }, pf = $('etapa').querySelector('.panel') || $('etapa'); pf.insertAdjacentHTML('beforeend', FOTOS.tarjeta(fo)); FOTOS.enlazar(fo, pf); }
    ordenarEtapa(pat, etapa, ET);
    { const st = $('sub-trazar'); if (st) st.onclick = e => { const b = e.target.closest('[data-sub]'); if (!b || b.dataset.sub === etapa) return; history.replaceState(null, '', '#e/' + pat.id + '/' + b.dataset.sub); verEstrella(pat, b.dataset.sub); const n = $('sub-trazar').querySelector(`[data-sub="${b.dataset.sub}"]`); if (n) n.focus(); }; }
    document.documentElement.style.setProperty('--pp-alto', '0px'); pestanas(etapa, pat); mapaExportar(pat, etapa);
    plegar(etapa); rematarEtapa(pat, etapa, ET, etSel);
    if (SENC) sencEtapa(pat, etapa);
  }
  // 3.40 · Pintar en pestañas, debajo del dibujo fijo (antes, unas 6 pantallas de tarjetas una debajo de otra).
  // 3.41 · También Calcar y Obra. Cada tarjeta va a la pestaña del primer selector que encaja con ella (ella misma o algo de
  // dentro); las que no encajan, a la pestaña «resto». Las tarjetas sin título de la etapa (el resumen de Calcar) y el aviso
  // de las paletas (#col-msg) quedan encima de las pestañas, a la vista desde todas. Se recuerda la última de cada etapa
  // (EST.pestPintar, EST.pestPapel, EST.pestObra). Las tarjetas de la otra etapa del papel (data-m distinto) no se tocan.
  // 3.88 · Todo lo que se guarda como archivo (PDF, PNG, JPG, SVG) va en una pestaña «Exportar», la última de cada etapa que guarda algo
  // (Calcar, Pintar, Obra y Tu papel con el plan de obra; con una pieza, Tu papel no exporta nada). Al final de ella, «Exportar desde otras etapas» lleva a la pestaña Exportar de las demás.
  const EXP = sel => ['exportar', 'Exportar', 'Export', sel];
  const PESTANAS = {
    colorear: { clave: 'pestPintar', aria: ['Partes de Pintar', 'Parts of Paint'], resto: 'plan', arriba: '#col-msg',
      // 3.81 · Tres pestañas, por lo que se hace: elegir los colores, retocar pieza a pieza y llevarlo al papel (las claves no cambian)
      // 6.0 · «En papel» pasa a «Acuarela» y el resto (afinar los colores y guardar la imagen) a «Más»: sin «Exportar» aquí
      t: [['paletas', 'Colores', 'Colours', '#paletas'], ['pincel', 'Retocar', 'Touch up', '#muestras'], ['plan', 'Acuarela', 'Watercolour', '#cartas, #tarj-mezcla, #tarj-pincel, #tarj-tandas, #tarj-orden, #tarj-pintar, #tarj-zellige, #tarj-oro'], ['mas', 'Afinar', 'Fine-tune', '#va-tarj, #tarj-afinar, #tarj-img']] },   // 6.3: la prueba de valores, aquí (antes en Terminar › Verla)
    // 5.7 · Calcar en tres pestañas, en el orden del trabajo: la plantilla (con la mesa de luz arriba), cómo calcar (método y orden) y
    // comprobar (la foto de tu papel y las medidas). El paquete de Etsy, el certificado, el estarcido y el vídeo pasan a Obra › Exportar.
    // 6.4 · Primero el método (con su botón: la mesa de luz o el PDF de su plantilla), luego la plantilla y al final comprobar
    // (medidas de control con la regla, la foto de tu papel y tus fotos). «Medidas para dibujarla» se queda en Empezar.
    papel: { clave: 'pestPapel', aria: ['Partes de Calcar', 'Parts of Trace'], resto: 'calcar', modo: 'calcar',
      oculto: '#cri-tarj, #marca-tarj',   // 7.0: lo de la Cricut va en su etapa
      t: [['calcar', 'Método', 'Method', '#cm-metodo, #lin-acu, #ord-tarj'], ['plantilla', 'Plantilla', 'Template', '#pq'], ['comprobar', 'Comprobar', 'Check', '#ctl-tarj, #cmp-tarj']] },
    // 7.0 · La etapa Cricut: la máquina, el marcapáginas calado y las fotos (lo de calcar a mano queda oculto)
    cricut: { clave: 'pestCricut', aria: ['Partes de Cricut', 'Parts of Cricut'], resto: 'cricut', modo: 'calcar', oculto: '#cm-metodo, #lin-acu, #ord-tarj, #pq, #ctl-tarj, #cmp-tarj',
      t: [['cricut', 'Tu Cricut', 'Your Cricut', '#cri-tarj'], ['marca', 'Marcapáginas', 'Bookmark', '#marca-tarj']] },
    // 3.54 · Las tres etapas que faltaban, como Pintar, Calcar y Obra. Tu papel cambia de pestañas según el plan (una pieza o una obra)
    proyecto: { clave: 'pestProyecto', aria: ['Partes de Tu papel', 'Parts of Your paper'], resto: 'papel', modo: 'proyecto',
      t: [['papel', 'Decidir', 'Decide', '#plan-tarj, #acabado-emp, #pp, #pt, #pp-sig'], ['medidas', 'Medidas', 'Measurements', '#lista'], ['mas', 'Versiones', 'Versions', '#cero-tarj']] },
    proyectoObra: { clave: 'pestProyectoObra', aria: ['Partes de Tu papel', 'Parts of Your paper'], resto: 'diseno', modo: 'proyecto',
      t: [['diseno', 'Decidir', 'Decide', '#plan-tarj, #acabado-emp, #mr-tarj, #ob-p, #fo-tarj, #ob-corte, #ob-marco, #ro-tarj'], ['medidas', 'Medidas', 'Measurements', '#ob-lista, #co-tarj, #ob-pasos'], ['ver', 'Verla', 'See it', '#pa-tarj, #va-tarj'], ['mas', 'Imprimir y versiones', 'Print and versions', '#fin-tarj, #cero-tarj']] },
    teselar: { clave: 'pestTeselar', aria: ['Partes de Teselar', 'Parts of Tessellate'], resto: 'mosaico',
      t: [['mosaico', 'Mosaico', 'Mosaic', '#ts-obra, #ts-form'], ['porque', 'Por qué así', 'Why this way', '#tarj-porque, #tarj-piezas'], ['cebolla', 'Papel vegetal', 'Tracing paper', '#tarj-cebolla']] },
    // Trazar: el paso (con sus botones) es la primera pestaña, y siempre se empieza en ella; el selector de pasos y el dibujo fijo siguen como antes
    trazar: { clave: 'pestTrazar', aria: ['Partes de Trazar', 'Parts of Draw'], resto: 'paso', olvida: true,
      t: [['paso', 'Paso a paso', 'Step by step', '#paso-t, #med-paso'], ['leer', 'Cómo leerlo', 'How to read it', '#ley-t']] },
    // 3.93 · Obra en cuatro pestañas, en una fila. El diseño (marco, hoja, corte, forma, banda) y las medidas de la obra están solo en
    // «1 · Empezar» (antes, repetidos aquí en «Diseño» y «Medidas»): sus tarjetas se quedan ocultas («oculto») y «Tu obra» o la
    // «Propuesta de cuadro», arriba de «Paso a paso», llevan allí.
    obra: { clave: 'pestObra', aria: ['Partes de la obra', 'Parts of the work'], resto: 'camino',
      oculto: '#mr-tarj, #ob-p, #fo-tarj, #ob-corte, #ob-marco, #ro-tarj, #ob-pasos, #ob-lista, #co-tarj, #va-tarj',
      t: [['camino', 'Material', 'Materials', '#ob-propuesta, #ob-res, #cm-tarj, #mt-tarj'], ['ver', 'Verla', 'See it', '#pa-tarj'], ['exponer', 'Exponer', 'Display', '#ob-pres, a[href$="#saber"], #fotos-tarj, #diario-tarj'], EXP('#ob-pdf, #ct-pdf, #etsy-tarj, #cert-tarj, #est-tarj, #vid-tarj')] },
    // 6.0 · Terminar (una pieza): sus fotos, verla y exportar; la cartela y el marco son de una obra (Enmarcar)
    obraPieza: { clave: 'pestTerminar', aria: ['Partes de Terminar', 'Parts of Finish'], resto: 'fotos',
      oculto: '#mr-tarj, #ob-p, #fo-tarj, #ob-corte, #ob-marco, #ro-tarj, #ob-pasos, #ob-lista, #co-tarj, #cm-tarj, #mt-tarj, #va-tarj',
      t: [['fotos', 'Fotos', 'Photos', '#ob-propuesta, #fotos-tarj, #ob-res, #diario-tarj'], ['ver', 'Verla', 'See it', '#pa-tarj, #ob-pres, a[href$="#saber"]'], EXP('#ob-pdf, #ct-pdf, #etsy-tarj, #cert-tarj, #est-tarj, #vid-tarj')] }
  };
  // 3.88 · Qué se exporta en cada etapa, con un botón que abre su pestaña Exportar (Tu papel no sale: lo suyo está también en Calcar u Obra)
  const MAPA_EXP = [
    ['papel', 'pestPapel', SENC ? ['Pasar al papel · Plantilla', 'Move to paper · Template'] : ['Calcar', 'Transfer'], ['Plantilla a tamaño real (PDF) y corte láser (SVG)', 'Full-size template (PDF) and laser cutting (SVG)'], 'plantilla'],
    ['cricut', 'pestCricut', SENC ? ['Pasar al papel · Con la Cricut', 'Move to paper · With the Cricut'] : ['Cricut', 'Cricut'], ['El SVG para Design Space, la prueba de escala y el marcapáginas calado', 'The SVG for Design Space, the scale test and the cut-out bookmark'], 'cricut'],
    ['colorear', 'pestPintar', SENC ? ['Pintar · Afinar', 'Paint · Fine-tune'] : ['Pintar', 'Paint'], SENC ? ['Imagen con tus colores (PNG o JPG)', 'Image in your colours (PNG or JPG)'] : ['Imagen con tus colores (PNG o JPG), en «Afinar»', 'Image in your colours (PNG or JPG), in «Fine-tune»'], 'mas'],
    ['obra', 'pestObra', ['Terminar o Enmarcar', 'Finish or Frame'], ['Plantilla de la obra y obra terminada (PDF), imagen (PNG o JPG), cartela y ficha (PDF), paquete para vender en Etsy (ZIP), certificado, estarcido y vídeo', 'Artwork template and finished work (PDF), image (PNG or JPG), label and sheet (PDF), pack to sell on Etsy (ZIP), certificate, stencils and video']]];
  function mapaExportar(pat, etapa) {
    const pn = $('pp-exportar'); if (!pn || pn.querySelector('#exp-mapa')) return;
    const L = MAPA_EXP.filter(([k]) => k !== etapa);
    { const a = MAPA_EXP.find(([k]) => k === etapa); if (a) pn.insertAdjacentHTML('afterbegin', `<p class="exp-aqui">${tx('Desde aquí', 'From here')}: ${esc(tx(...a[3]))}. <a href="#exp-mapa">${SENC ? tx('Lo demás, en otros pasos ↓', 'The rest, in other steps ↓') : tx('Lo demás, en otras etapas ↓', 'The rest, in other stages ↓')}</a></p>`); }
    pn.insertAdjacentHTML('beforeend', `<section class="tarj" id="exp-mapa"><h2 style="margin-top:0">${SENC ? tx('Exportar desde otros pasos', 'Export from other steps') : tx('Exportar desde otras etapas', 'Export from other stages')}</h2>
            <ul class="exp-mapa">${L.map(([k, , n, q]) => `<li><button type="button" data-exp="${k}"><b>${tx(...n)} ›</b><span>${tx(...q)}</span></button></li>`).join('')}</ul></section>`);
    pn.querySelectorAll('[data-exp]').forEach(b => b.onclick = () => {
      const [k, clave, , , pest] = MAPA_EXP.find(x => x[0] === b.dataset.exp); EST[clave] = pest || 'exportar'; guardar();
      history.replaceState(null, '', '#e/' + pat.id + '/' + k); verEstrella(pat, k);
      const t = $('pp-t-' + (pest || 'exportar')); if (t) { t.focus(); t.scrollIntoView({ block: 'nearest' }); }
    });
  }
  function pestanas(etapa, pat) {
    const D = PESTANAS[etapa === 'proyecto' && pat && planObra(pat) ? 'proyectoObra' : etapa === 'obra' && pat && !planObra(pat) ? 'obraPieza' : etapa], panel = $('etapa').querySelector('.panel'); if (!D || !panel || panel.querySelector(':scope > .pp-pest')) return;
    const DE = Object.fromEntries(D.t.map(([k]) => [k, []])), arriba = [], oculto = [];
    panel.querySelectorAll(':scope > section.tarj').forEach(x => {
      if (D.modo && x.dataset.m && x.dataset.m !== D.modo) return;
      if (D.oculto && (x.matches(D.oculto) || x.querySelector(D.oculto))) { oculto.push(x); return; }
      const encaja = D.t.find(([, , , sel]) => x.matches(sel) || x.querySelector(sel));
      if (!encaja && !x.querySelector(':scope > h2, :scope > h3, :scope > details > summary')) { DE[D.t[0][0]].push(x); x.dataset.arriba = 1; return; } // 3.92: antes iban encima de las pestañas
      const t = D.t.find(([, , , sel]) => x.matches(sel) || x.querySelector(sel)); DE[t ? t[0] : D.resto].push(x);
    });
    // Dentro de cada pestaña, en el orden de sus selectores (en Calcar, la plantilla antes que el marcapáginas)
    for (const [k, , , sel] of D.t) { const L = sel.split(',').map(x => x.trim()), pos = x => { const i = L.findIndex(q => x.matches(q) || x.querySelector(q)); return i < 0 ? L.length : i; }; DE[k] = DE[k].map((x, n) => [x, x.dataset.arriba ? -1 : pos(x), n]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(a => a[0]); }
    // El título «Paletas» de la tarjeta repite el de su pestaña: queda solo para el lector de pantalla
    if (etapa === 'colorear') { const h = $('paletas') && $('paletas').closest('section.tarj').querySelector(':scope > h2'); if (h) h.classList.add('sr-only'); }
    let act = !D.olvida && D.t.some(t => t[0] === EST[D.clave]) ? EST[D.clave] : D.t[0][0];
    const barra = document.createElement('div');
    barra.className = 'pp-pest'; barra.setAttribute('role', 'tablist'); barra.setAttribute('aria-label', tx(...D.aria));
    barra.style.setProperty('--n', D.t.length);
    barra.innerHTML = D.t.map(([k, es, en]) => `<button role="tab" id="pp-t-${k}" data-pp="${k}" aria-controls="pp-${k}" aria-selected="${k === act}" tabindex="${k === act ? 0 : -1}">${tx(es, en)}</button>`).join('');
    const msg = D.arriba && panel.querySelector(D.arriba); if (msg) msg.classList.add('pp-msg');
    const primera = panel.firstElementChild; arriba.forEach(x => panel.insertBefore(x, primera));
    const ant = arriba.length ? arriba[arriba.length - 1] : null; if (ant) ant.after(barra); else panel.prepend(barra);
    if (msg) barra.after(msg);
    let ult = msg || barra;
    for (const [k] of D.t) {
      const d = document.createElement('div'); d.className = 'pp-panel'; d.id = 'pp-' + k; d.setAttribute('role', 'tabpanel'); d.setAttribute('aria-labelledby', 'pp-t-' + k); d.hidden = k !== act;
      DE[k].forEach(x => d.appendChild(x)); ult.after(d); ult = d;
    }
    if (oculto.length) { const d = document.createElement('div'); d.className = 'pp-oculto'; d.hidden = true; oculto.forEach(x => d.appendChild(x)); ult.after(d); }
    setTimeout(() => document.dispatchEvent(new CustomEvent('mosaicos-pestana', { detail: { etapa, k: act } })), 0);
    // Lo que se queda pegado arriba no tapa el elemento con el foco (WCAG 2.4.11): la barra se suma al margen de desplazamiento
    { const alto = () => document.documentElement.style.setProperty('--pp-alto', (barra.isConnected && getComputedStyle(barra).position === 'sticky' ? barra.offsetHeight + 8 : 0) + 'px');
      try { new ResizeObserver(alto).observe(barra); } catch (e) { } alto(); }
    const BT = [...barra.querySelectorAll('[data-pp]')];
    const ir = (k, foco, quieto) => {
      act = k; if (!D.olvida) { EST[D.clave] = k; guardar(); }
      BT.forEach(b => { const si = b.dataset.pp === k; b.setAttribute('aria-selected', si); b.tabIndex = si ? 0 : -1; if (si && foco) b.focus(); });
      D.t.forEach(([x]) => { $('pp-' + x).hidden = x !== k; });
      document.dispatchEvent(new CustomEvent('mosaicos-pestana', { detail: { etapa, k } }));   // 6.6: la Cricut cambia el dibujo de la izquierda
      if (msg && msg.dataset.inicial) { msg.textContent = ''; delete msg.dataset.inicial; }   // 6.2: el consejo de la primera paleta no sigue en las demás pestañas
      if (quieto) return;   // al tocar una pieza no se mueve la página: se está mirando el dibujo
      // Si la barra ha subido por encima de lo que se ve, se vuelve a ella (en el móvil queda pegada bajo el dibujo)
      // (y si lo de dentro empieza por encima de la barra, se sube hasta su principio)
      document.dispatchEvent(new Event('dibujo-quieto'));   // 7.0: al subir hasta la pestaña, el dibujo encogido no se agranda y la tapa
      const r = barra.getBoundingClientRect(), t = $('pp-' + k).getBoundingClientRect().top;
      if (r.top < 0 || r.top > innerHeight) barra.scrollIntoView({ block: 'nearest' });
      else if (t < r.bottom) scrollBy(0, t - r.bottom - 10);
    };
    barra.onclick = e => { const b = e.target.closest('[data-pp]'); if (b && b.dataset.pp !== act) ir(b.dataset.pp, false); };
    barra.onkeydown = e => {
      const i = BT.findIndex(b => b.dataset.pp === act), n = BT.length;
      const j = { ArrowRight: i + 1, ArrowLeft: i - 1 + n, Home: 0, End: n - 1 }[e.key]; if (j == null) return;
      e.preventDefault(); ir(BT[j % n].dataset.pp, true);
    };
    // Pintar: al tocar una pieza del dibujo se está retocando: se pasa a Pincel, donde están sus colores y los avisos de las vecinas
    // 6.3 · Ya no: al tocar una pieza sale la bandeja de colores junto al dibujo (kit 1.26) y se sigue en la pestaña en la que estabas
  }
  // 3.17 · Tarjetas que se pliegan (Calcar y Pintar eran de 6 a 8 pantallas): se abren al tocar el título y se recuerda
  const PLEGAR = { teselar: ['Por qué así', 'Why this way', 'Repetir con papel vegetal', 'Repeating with tracing paper'], proyecto: ['Tu hoja de acuarela', 'Your watercolour sheet', 'Formato y composición', 'Format and composition', 'Banda para rotular', 'Lettering band', 'Medidas de control', 'Control measurements', 'Empezar de cero', 'Start from scratch'], papel: ['Marcapáginas calado', 'Compara tu dibujo'], colorear: ['Al pintar con acuarela', 'When painting with watercolour', 'Aspecto de zellige', 'Zellige look', 'El oro', 'Gold'], obra: ['Paquete para vender (Etsy)', 'Pack to sell (Etsy)', 'Certificado de autenticidad', 'Certificate of authenticity', 'Plantillas de estarcido por colores', 'Stencils by colour', 'Vídeo de cómo se dibuja', 'Video of how it is drawn', 'Formato y composición', 'Format and composition', 'Dónde se corta el patrón', 'Where the pattern is cut', 'El marco', 'The border', 'Banda para rotular', 'Lettering band', 'Acabar y exponer', 'Cartela de la obra', 'Artwork label'], '*': ['Tu dibujo en fotos'] };
  if (SENC) PLEGAR.papel.push('Las líneas bajo la acuarela', 'The lines under the watercolour', 'Orden para calcar', 'Order for tracing');   // 8.1: «Lo calco» era la pantalla más larga (2,8 pantallas en el iPad)
  function plegar(etapa) {
    const tit = [...(PLEGAR[etapa] || []), ...PLEGAR['*']], ab = EST.abiertas || (EST.abiertas = {});
    $('etapa').querySelectorAll('section.tarj').forEach(sec => {
      const h = sec.querySelector(':scope > h2, :scope > h3'); if (!h || sec.querySelector(':scope > details.plegable')) return;
      const t = h.textContent.replace(/^[^\p{L}]+/u, '').trim(), k = tit.find(x => t.startsWith(x)); if (!k) return;
      const d = document.createElement('details'), sm = document.createElement('summary');
      d.className = 'plegable'; h.style.margin = '0'; sm.appendChild(h); d.appendChild(sm);
      while (sec.firstChild) d.appendChild(sec.firstChild);
      d.insertBefore(sm, d.firstChild); sec.appendChild(d); d.open = !!ab[k];
      d.addEventListener('toggle', () => { ab[k] = d.open; guardar(); });
      // 3.35 · al abrir una con el dedo se cierran las demás de la etapa: una sola abierta cada vez
      sm.addEventListener('click', () => { if (!d.open) $('etapa').querySelectorAll('details.plegable[open]').forEach(o => { if (o !== d && !o.contains(d) && !o.classList.contains('maq')) o.open = false; }); });
    });
  }

  // Pantalla encendida mientras se traza (kit de dibujo), si se ha pedido
  DIBUJO.encendida.iniciar({ quiere: () => pantalla === 'trazar' && EST.encendida !== false && location.hash.indexOf('#e/') === 0 });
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
  // ===== 7.1 · Ayudas para dibujar (análisis de Trazar de la 6.3, puntos 13, 14 y 21) =====
  // 1) «Línea a línea»: las líneas del paso, de una en una, con «Siguiente línea». Las que van con la misma posición de la regla
  //    (tramos alineados) cuentan como una. 2) Los puntos que se unen, numerados en el orden en que se usan.
  // 3) «Cómo hacer la red» de los alicatados, con las medidas de tu papel.
  const VISTA_NUM = 1.3;   // rosetones sueltos: algo más de aire alrededor para los números de la circunferencia
  const LL_MAX = 60;   // con más líneas, de una en una no ayuda (repasar un alicatado entero)
  const recta = (a, b) => { let t = Math.atan2(b.y - a.y, b.x - a.x); if (t < 0) t += Math.PI; if (t > Math.PI - 1e-4) t = 0; return [Math.round(t * 2e3), Math.round((a.x * Math.sin(t) - a.y * Math.cos(t)) * 500)]; };
  const mismaRecta = (r, s) => Math.abs(r[0] - s[0]) <= 1 && Math.abs(r[1] - s[1]) <= 1;
  // Las líneas de un paso de Estrellas y Rosetas: [{ tipo: 'cons' | 'tinta', e: [trozos], pts: [puntos], txt }]
  const llCache = new Map();
  function lineasPaso(pat, i) {
    const clave = pat.id + '|' + i; if (llCache.has(clave)) return llCache.get(clave);
    const p = pat.pasos[i] || {}, L = [], rot = [];
    if (!p.fin && !p.rep) for (const tipo of ['cons', 'tinta']) for (const e of p[tipo] || []) {
      if (e.t === 'x') { rot.push(e); continue; }
      if (e.t === 'c' || e.t === 'k') { L.push({ tipo, e: [e] }); continue; }
      const T = e.t === 'l' ? [[e.a, e.b]] : e.v.flatMap((a, k) => k < e.v.length - 1 || e.z ? [[a, e.v[(k + 1) % e.v.length]]] : []);
      for (const [a, b] of T) {
        if (GEO.dist(a, b) < 1e-6) continue;
        const r = recta(a, b), g = L.find(x => x.r && x.tipo === tipo && mismaRecta(x.r, r)), t = { t: 'l', a, b };
        if (g) g.e.push(t); else L.push({ tipo, r, e: [t], deFigura: e.t === 'p' });
      }
    }
    // Los puntos: los cruces marcados del paso que caen en la línea; en una figura (o al repasar), los extremos de cada tramo
    const P = [], num = q => { let k = P.findIndex(x => GEO.dist(x, q) < 1e-3); if (k < 0) { P.push(q); k = P.length - 1; } return k + 1; };
    const marcados = (p.cuadros || []).map(c => c && c.x != null ? c : c && c.p).filter(Boolean);
    for (const g of L) {
      g.n = [];
      if (!g.r) { const c = g.e[0].c; if ((p.compas || []).some(q => GEO.dist(q, c) < 1e-3)) { g.n = [num(c)]; g.txt = tx(`pincha el compás en el ${g.n[0]}`, `put the compass point on ${g.n[0]}`); } continue; }
      const u = GEO.sub(g.e[0].b, g.e[0].a), en = q => GEO.dot(q, u);
      if (g.tipo === 'cons' && marcados.length) {
        const M = marcados.filter(q => g.e.some(e => sobre(e, q))).sort((a, b) => en(a) - en(b)); g.n = M.map(num);
        g.txt = !g.n.length ? '' : g.n.length === 1 ? tx(`pasa por el ${g.n[0]}`, `it goes through ${g.n[0]}`) : g.n.length === 2 ? tx(`une el ${g.n[0]} con el ${g.n[1]}`, `join ${g.n[0]} and ${g.n[1]}`)
          : tx(`pasa por ${g.n.slice(0, -1).join(', ')} y ${g.n[g.n.length - 1]}`, `it goes through ${g.n.slice(0, -1).join(', ')} and ${g.n[g.n.length - 1]}`);
      } else if (g.tipo === 'tinta' || g.deFigura) {
        // Tramos seguidos de la misma recta: de punta a punta
        const S = g.e.map(e => en(e.a) <= en(e.b) ? [e.a, e.b] : [e.b, e.a]).sort((x, y) => en(x[0]) - en(y[0])), J = [];
        for (const s of S) { const z = J[J.length - 1]; if (z && en(s[0]) <= en(z[1]) + 1e-4) { if (en(s[1]) > en(z[1])) z[1] = s[1]; } else J.push(s.slice()); }
        const N = J.map(([a, b]) => [num(a), num(b)]); g.n = N.flat();
        const lista = f => N.map(f).join(tx(' y ', ' and '));
        g.txt = g.tipo === 'tinta' ? tx(`repasa ${lista(([a, b]) => `del ${a} al ${b}`)}`, `go over it ${lista(([a, b]) => `from ${a} to ${b}`)}`) : tx(`une ${lista(([a, b]) => `el ${a} con el ${b}`)}`, `join ${lista(([a, b]) => `${a} and ${b}`)}`);
      }
    }
    const r = { L, P, rot }; llCache.set(clave, r); return r;
  }
  const hayLineas = (pat, i) => { const n = lineasPaso(pat, i).L.length; return n > 1 && n <= LL_MAX ? n : 0; };
  // Los números, hacia fuera del dibujo (si no caben, hacia dentro), con el borde del papel alrededor para que se lean sobre las líneas
  function numerosSvg(P, cuales, h) {
    const k = Math.min(h, 1.5) / 1.17, t = 0.165 * k, L = P.map((q, i) => {
      const r = Math.hypot(q.x, q.y), u = r < 1e-6 ? GEO.P(-0.7, -0.7) : GEO.mul(q, 1 / r), pon = d => GEO.add(q, GEO.mul(u, d)), cabe = s => Math.abs(s.x) < h - t * .45 && Math.abs(s.y) < h - t * .45;
      let s = pon(t * .8); if (!cabe(s)) s = pon(-t * .8); return { i, s };
    }).filter(x => !cuales || cuales.includes(x.i + 1));
    // Todos a la vez solo si se pueden leer: como mucho 16 y sin pisarse
    if (!cuales && (L.length > 16 || L.some((a, i) => L.some((b, j) => j > i && GEO.dist(a.s, b.s) < t * 1.05)))) return '';
    return `<g class="num-pt" aria-hidden="true">${L.map(({ i, s }) => `<text x="${f(s.x)}" y="${f(-s.y + t * .34)}" font-size="${f(t)}" stroke-width="${f(t * .3)}">${i + 1}</text>`).join('')}</g>`;
  }
  // El dibujo del paso i con sus líneas hasta la j: las anteriores, ya hechas; la j, resaltada, con sus puntos
  function capasLinea(pat, i, j, anim, numeros, h) {
    const { L, P, rot } = lineasPaso(pat, i), p = pat.pasos[i], g = L[j], de = (X, t) => X.filter(x => x.tipo === t).flatMap(x => x.e), antes = L.slice(0, j);
    const pasos = pat.pasos.slice(0, i).concat({ cons: [...rot, ...de(antes, 'cons')], tinta: de(antes, 'tinta') }, { cons: de([g], 'cons'), tinta: de([g], 'tinta'),
      cuadros: (p.cuadros || []).filter(q => q && (!g.r || g.e.some(e => sobre(e, q.x != null ? q : q.p)))), compas: g.r ? [] : (p.compas || []).filter(q => GEO.dist(q, g.e[0].c) < 1e-3) });
    return capasDe(pasos, i + 1, { anim }) + (numeros ? numerosSvg(P, g.n, h) : '');
  }
  const LL_HTML = () => `<div class="ll" id="ll" hidden><button type="button" id="ll-on" aria-pressed="false">${tx('Línea a línea', 'Line by line')}</button><p id="ll-txt" aria-live="polite"></p></div>`;
  function ponerLL(n, j, txt) {
    const c = $('ll'); if (!c) return; c.hidden = !n; if (!n) return;
    const on = !!EST.lineaALinea; $('ll-on').setAttribute('aria-pressed', String(on));
    $('ll-txt').textContent = on ? tx(`Línea ${j + 1} de ${n}`, `Line ${j + 1} of ${n}`) + (txt ? ': ' + txt : '') + '.' : tx(`${n} líneas, de una en una.`, `${n} lines, one at a time.`);
  }

  // ---- Alicatados: las líneas del paso se sacan de su dibujo (el grupo «actual» del SVG del libro) ----
  function lineasLibro(raiz) {
    const sv = raiz.querySelector('svg'), hoja = sv && sv.querySelector(':scope > rect'); if (!hoja) return [];
    const c = hoja.getBoundingClientRect(), L = [];
    for (const g of raiz.querySelectorAll('.actual')) for (const e of g.querySelectorAll('line,path,circle,polygon,polyline,rect')) {
      const b = e.getBoundingClientRect(); if (b.right < c.left - .5 || b.left > c.right + .5 || b.bottom < c.top - .5 || b.top > c.bottom + .5) continue;   // lo que cae fuera de la hoja no cuenta
      if (e.tagName !== 'line') { L.push({ e: [e] }); continue; }
      const v = k => +e.getAttribute(k), a = GEO.P(v('x1'), v('y1')), d = GEO.P(v('x2'), v('y2')), u = GEO.dist(a, d); if (u < 1e-6) continue;
      const w = (sv.viewBox.baseVal.width || 24) / 2.4, r = recta(GEO.mul(a, 1 / w), GEO.mul(d, 1 / w)), y = L.find(x => x.r && x.pa === e.parentNode && mismaRecta(x.r, r));
      if (y) y.e.push(e); else L.push({ r, pa: e.parentNode, e: [e] });
    }
    return L.length > 1 && L.length <= LL_MAX ? L : [];
  }
  // 8.2 · Qué línea toca (antes, «Línea 3 de 7» y nada más): recta, circunferencia o arco, con su dirección o su radio y dónde queda
  function descLineaLibro(raiz, g, k) {
    try {
      const sv = raiz.querySelector('svg'), hoja = sv.querySelector(':scope > rect'), e = g.e[0], inv = sv.getScreenCTM().inverse(), m = inv.multiply(e.getScreenCTM()), h = hoja.getBBox();
      const P = (x, y) => { const q = new DOMPoint(x, y).matrixTransform(m); return GEO.P(q.x, q.y); }, C = GEO.P(h.x + h.width / 2, h.y + h.height / 2), esc = Math.hypot(m.a, m.b), v = a => +e.getAttribute(a);
      const c1 = u => { const t = String(+(u * k).toFixed(1)); return tx(t.replace('.', ','), t) + ' cm'; }, enC = d => d < h.width * .012;
      const partes = g.e.length > 1 ? tx(`; son ${g.e.length} tramos: no muevas la regla`, `; it has ${g.e.length} parts: keep the ruler still`) : '';
      if (e.tagName === 'line') {
        const a = P(v('x1'), v('y1')), b = P(v('x2'), v('y2')), an = Math.atan2(-(b.y - a.y), b.x - a.x) * 180 / Math.PI, t = Math.round(((an % 180) + 180) % 180) % 180, d = Math.abs(GEO.crs(GEO.sub(b, a), GEO.sub(C, a))) / (GEO.dist(a, b) || 1);
        const dir = t === 0 ? tx('recta horizontal', 'horizontal line') : t === 90 ? tx('recta vertical', 'vertical line') : tx(`recta inclinada ${t < 90 ? t : 180 - t}° ${t < 90 ? 'que sube hacia la derecha' : 'que baja hacia la derecha'}`, `line at ${t < 90 ? t : 180 - t}° ${t < 90 ? 'going up to the right' : 'going down to the right'}`);
        return dir + (enC(d) ? tx(', por el centro', ', through the centre') : k ? tx(`, a ${c1(d)} del centro`, `, ${c1(d)} from the centre`) : '') + partes;
      }
      if (e.tagName === 'circle' && v('r') * esc < h.width * .012) return tx('un punto marcado', 'a marked point');
      if (e.tagName === 'circle') { const q = P(v('cx'), v('cy')), d = GEO.dist(q, C); return tx('circunferencia', 'circle') + (k ? tx(` de ${c1(v('r') * esc)} de radio`, ` with a ${c1(v('r') * esc)} radius`) : '') + (enC(d) ? tx(', desde el centro', ', from the centre') : ''); }
      const A = e.tagName === 'path' && (e.getAttribute('d') || '').match(/A\s*([\d.]+)/);
      if (A) {
        // El centro del arco sale de tres de sus puntos: dónde se pincha el compás, visto desde el centro del dibujo
        const n = e.getTotalLength(), [p, q, s] = [0, .5, 1].map(u => { const z = e.getPointAtLength(n * u); return P(z.x, z.y); });
        const D = 2 * (p.x * (q.y - s.y) + q.x * (s.y - p.y) + s.x * (p.y - q.y)), n2 = z => z.x * z.x + z.y * z.y; let donde = '';
        if (Math.abs(D) > 1e-9) { const o = GEO.P((n2(p) * (q.y - s.y) + n2(q) * (s.y - p.y) + n2(s) * (p.y - q.y)) / D, (n2(p) * (s.x - q.x) + n2(q) * (p.x - s.x) + n2(s) * (q.x - p.x)) / D), d = GEO.dist(o, C);
          const x = Math.abs(o.x - C.x) < h.width * .012 ? '' : o.x > C.x ? tx('a la derecha', 'to the right') : tx('a la izquierda', 'to the left'), y = Math.abs(o.y - C.y) < h.width * .012 ? '' : o.y < C.y ? tx('arriba', 'above') : tx('abajo', 'below');
          donde = !x && !y ? tx('; pincha en el centro', '; compass on the centre') : tx(`; pincha ${[y, x].filter(Boolean).join(' y ')}`, `; compass ${[y, x].filter(Boolean).join(' and ')}`) + (k ? tx(`, a ${c1(d)} del centro`, `, ${c1(d)} from the centre`) : ''); }
        return tx('arco', 'arc') + (k ? tx(` de ${c1(+A[1] * esc)} de radio`, ` with a ${c1(+A[1] * esc)} radius`) : '') + donde;
      }
      return tx('el contorno marcado en azul', 'the outline marked in blue');
    } catch (x) { return ''; }
  }
  function verLineaLibro(raiz, L, j) {
    raiz.querySelectorAll('.draw').forEach(g => g.classList.remove('draw')); raiz.querySelectorAll('.fade').forEach(g => g.classList.remove('fade'));
    L.forEach((g, k) => g.e.forEach(e => { e.style.visibility = k > j ? 'hidden' : ''; if (k < j) { e.setAttribute('stroke', '#a7a196'); } else if (k === j) { e.setAttribute('stroke', '#1d4ed8'); const w = parseFloat(e.getAttribute('stroke-width') || getComputedStyle(e).strokeWidth); if (w) e.setAttribute('stroke-width', +(w * 1.7).toFixed(3)); } }));
  }

  // ---- «Cómo hacer la red» ----
  // cuad: cuadrícula (giro: girada 45°); tri: red de triángulos (eje de la familia de rectas de partida: v, vertical; h, horizontal);
  // mod: un cuadrado dividido en n × n. diag: diagonales que lleva la red de partida.
  const REDES = { lazo8: { t: 'cuad' }, zaguan: { t: 'cuad', giro: 1 }, toledanos: { t: 'tri', eje: 'v' }, cenador6: { t: 'tri', eje: 'h' }, munecas17: { t: 'mod', n: 3, diag: 2 }, cubos: { t: 'cuad', diag: 1 },
    alargadas: { t: 'cuad', diag: 2, circ: 1 }, alfardones: { t: 'cuad' }, octogonos: { t: 'cuad', diag: 2, circ: .5 }, zaguan2: { t: 'mod', n: 8 }, barca: { t: 'mod', n: 8 } };
  function redHTML(pat, P, metB) {
    const D = !metB && REDES[P.id]; if (!D || !pat.cinta) return '';
    const M = medidas(pat); if (!M.ok) return '';
    const u = (P.k || 1) * M.R * pat.cinta.k, c2 = v => tx(String(+v.toFixed(2)).replace('.', ','), String(+v.toFixed(2))), cm2 = v => c2(v) + ' cm';
    const serie = v => [1, 2, 3, 4].map(k => c2(k * v)).join(' · ') + '…', W = M.w - 2 * M.m, H = M.h - 2 * M.m, L = [], nn = (d, v) => Math.floor(d / 2 / v + 1e-6);
    const centro = tx(`Marca el centro de la hoja: a ${cm2(M.w / 2)} del borde izquierdo y a ${cm2(M.h / 2)} del de arriba. Empezando por él, los márgenes salen iguales.`, `Mark the centre of the sheet: ${cm2(M.w / 2)} from the left edge and ${cm2(M.h / 2)} from the top. Starting there, the margins come out even.`);
    if (D.t === 'mod') {
      L.push(tx(`Dibuja un cuadrado de ${cm2(D.n * u)} de lado. Comprueba que las dos diagonales miden lo mismo: ${cm2(D.n * u * Math.SQRT2)}.`, `Draw a square with ${cm2(D.n * u)} sides. Check that both diagonals measure the same: ${cm2(D.n * u * Math.SQRT2)}.`));
      L.push(tx(`Pon marcas en los cuatro lados cada ${cm2(u)}, sin mover la regla: ${serie(u)}`, `Put marks on the four sides every ${cm2(u)}, without moving the ruler: ${serie(u)}`));
      L.push(tx(`Une las marcas de enfrente: salen ${D.n} × ${D.n} cuadros.`, `Join opposite marks: you get ${D.n} × ${D.n} squares.`));
    } else if (D.t === 'tri') {
      const v = D.eje === 'v', alto = u * Math.sqrt(3) / 2;
      L.push(centro, v ? tx(`Traza por el centro una línea vertical y pon en ella marcas cada ${cm2(u)}, hacia arriba y hacia abajo, sin mover la regla: ${serie(u)} Caben ${nn(H, u)} a cada lado.`, `Draw a vertical line through the centre and put marks on it every ${cm2(u)}, up and down, without moving the ruler: ${serie(u)} ${nn(H, u)} fit on each side.`)
        : tx(`Traza por el centro una línea horizontal y pon en ella marcas cada ${cm2(u)}, a izquierda y derecha, sin mover la regla: ${serie(u)} Caben ${nn(W, u)} a cada lado.`, `Draw a horizontal line through the centre and put marks on it every ${cm2(u)}, left and right, without moving the ruler: ${serie(u)} ${nn(W, u)} fit on each side.`));
      L.push(tx(`Por cada marca, traza dos rectas a 60° de esa línea, una hacia cada lado, con el cartabón. Sin cartabón: abre el compás ${cm2(u)}, pincha en dos marcas seguidas y une cada marca con el cruce de los dos arcos.`, `Through each mark, draw two lines at 60° to that line, one each way, with the 30-60 set square. Without one: open the compass ${cm2(u)}, set it on two marks in a row and join each mark to where the arcs cross.`));
      L.push(tx(`Por los cruces, traza paralelas a la primera línea. Quedan a ${cm2(alto)} una de otra.`, `Through the crossings, draw parallels to the first line. They are ${cm2(alto)} apart.`));
    } else if (D.giro) {
      const d = u * Math.SQRT2;
      L.push(centro, tx(`Traza por el centro una línea horizontal y otra vertical. Pon marcas en las dos cada ${cm2(d)} (la diagonal de un cuadro), sin mover la regla: ${serie(d)}`, `Draw a horizontal and a vertical line through the centre. Put marks on both every ${cm2(d)} (the diagonal of a square), without moving the ruler: ${serie(d)}`));
      L.push(tx('Por cada marca, traza las dos rectas a 45° con la escuadra. Las de las dos líneas coinciden: si no, repasa las marcas.', 'Through each mark, draw both 45° lines with the set square. Those from the two lines match: if not, check the marks.'));
      L.push(tx(`Comprueba un cuadro: su lado mide ${cm2(u)}.`, `Check one square: its side measures ${cm2(u)}.`));
    } else {
      L.push(centro, tx(`Traza por el centro una línea horizontal y otra vertical. Pon marcas en las dos cada ${cm2(u)}, sin mover la regla: ${serie(u)} Caben ${nn(W, u)} a cada lado y ${nn(H, u)} hacia arriba y hacia abajo.`, `Draw a horizontal and a vertical line through the centre. Put marks on both every ${cm2(u)}, without moving the ruler: ${serie(u)} ${nn(W, u)} fit to each side and ${nn(H, u)} up and down.`));
      L.push(tx('Por cada marca, traza una paralela a la otra línea, con escuadra y cartabón.', 'Through each mark, draw a parallel to the other line, with two set squares.'));
    }
    if (D.diag) L.push(D.diag === 1 ? tx('Traza en cada cuadro la diagonal que baja de izquierda a derecha. Cada recta atraviesa muchos cuadros: trázala de una vez.', 'Draw in each square the diagonal going down from left to right. Each line crosses many squares: draw it in one go.') : tx('Traza las diagonales en las dos direcciones. Cada recta atraviesa muchos cuadros: trázala de una vez.', 'Draw the diagonals both ways. Each line crosses many squares: draw it in one go.'));
    if (D.circ) L.push(tx(`Abre el compás ${cm2(D.circ * u)} para las circunferencias y no cambies la abertura.`, `Open the compass ${cm2(D.circ * u)} for the circles and keep it at that opening.`));
    const fina = u < 1 ? `<p class="aviso">${tx(`Con ${cm2(u)} la red es muy menuda y cuesta que salga exacta. En «Empezar» puedes hacer la pieza más grande.`, `At ${cm2(u)} the grid is very small and hard to draw accurately. In «Start» you can make the tile larger.`)}</p>` : '';
    return `<details class="red-como mt" id="red-como" open><summary>${tx('Cómo hacer la red en tu papel', 'How to draw the grid on your paper')}</summary><p class="muted">${esc(nombrePapel(M))} · ${D.t === 'tri' ? tx(`triángulos de ${cm2(u)} de lado`, `triangles with ${cm2(u)} sides`) : tx(`cuadros de ${cm2(u)}`, `${cm2(u)} squares`)}</p>${fina}<ol>${L.map(t => `<li>${t}</li>`).join('')}</ol></details>`;
  }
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
    { const n = T.filter(t => mancha(t.h)).length, el = $('tandas-mancha'); if (el) el.textContent = !CARTAS[EST.carta] ? tx('Elige una marca de acuarela y aquí se avisará de los colores con pigmentos que manchan el papel.', 'Choose a watercolour brand and the colours with staining pigments will be flagged here.') : n ? tx('⚠ Los colores marcados llevan un pigmento que mancha el papel (como el ftalo): no se pueden levantar con agua. Píntalos con la mezcla ya probada y sin repasar; si dudas, déjalos para el final de su claridad.', '⚠ The marked colours contain a staining pigment (like phthalo): they cannot be lifted with water. Paint them with a tested mix and without going over; if in doubt, leave them for the end of their lightness.') : tx('Ningún color lleva pigmentos que manchen: si te equivocas, se puede levantar con un pincel húmedo y papel absorbente.', 'No colour has staining pigments: if you make a mistake, you can lift it with a damp brush and kitchen paper.'); }
    ol.innerHTML = T.map((t, k) => `<li><button data-t="${k}" aria-pressed="${k === tandaVer}"><b>Tanda ${k + 1}</b> · ${t.n}. ${esc(t.nombre)}${t.parte ? ` (parte ${t.parte})` : ''}${t.parte <= 1 && pct(t.h) ? ` · ${pct(t.h)} % del dibujo` : ''} · ${/^cintas?\b/i.test(t.nombre) || (t.piezas.length && t.piezas.every(i => cintaSet.has(i))) ? 'la cinta' : t.piezas.length === 1 ? '1 pieza distinta' : t.piezas.length + ' piezas distintas'}${t.propia ? ' · sus copias se tocan: píntalas alternas' : ''}${mancha(t.h) ? ` · ${tx('⚠ mancha: acierta a la primera', '⚠ staining: get it right first time')}` : ''}</button></li>`).join('');
    ol.onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; const k = +b.dataset.t; tandaVer = tandaVer === k ? -1 : k; pintarTandas(st, pv); const f = ol.querySelector(`[data-t="${k}"]`); if (f) f.focus(); };
    // En el dibujo: las piezas de la tanda elegida, enteras; las demás, apagadas (no depende del color)
    const S = tandaVer >= 0 ? new Set(T[tandaVer].piezas) : null;
    document.querySelectorAll('#dib .cara[data-i]').forEach(x => x.classList.toggle('fuera-tanda', !!S && !S.has(+x.dataset.i)));
    $('tanda-msg').textContent = S ? `En el dibujo, solo la tanda ${tandaVer + 1}; las demás piezas salen apagadas. Vuelve a tocarla para verlo todo.` : '';
    zelligeVista();
  }
  // 6.1 · La receta de un color con la marca elegida (o null) y si alguna de sus pinturas mancha el papel
  const recetaDe = h => { const K = CARTAS[EST.carta] ? EST.carta : ''; if (!K) return null; const M = new Set((((EST.mias || {})[K]) || []).map(x => String(x).toLowerCase())); return ACUARELA.receta(K, h, M); };
  const mancha = h => { const r = recetaDe(h); return !!(r && r.a && [r.a, r.b].some(c => c && ACUARELA.pigmento(c).m === 2)); };
  // 6.1 · Vista «zellige»: cada pieza del dibujo con un tono un poco distinto (más clara o más oscura), como el azulejo vidriado.
  // Solo en la pantalla; la imagen y las plantillas no cambian. Se varía la claridad, no el color.
  const variar = (h, d) => '#' + [1, 3, 5].map(i => { let v = parseInt(h.slice(i, i + 2), 16) / 255; v = d > 0 ? v + (1 - v) * d : v * (1 + d); return Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0'); }).join('');
  function zelligeVista() {
    document.querySelectorAll('#dib .cara').forEach((x, k) => {
      if (x.dataset.f0 == null) { if (!EST.zellige) return; x.dataset.f0 = x.getAttribute('fill') || ''; }
      const f = x.dataset.f0;
      if (!EST.zellige || !/^#[0-9a-f]{6}$/i.test(f) || f.toLowerCase() === ACUARELA.PAPEL) { x.setAttribute('fill', f); return; }
      const r = ((Math.sin((k + 1) * 12.9898) * 43758.5453) % 1 + 1) % 1; x.setAttribute('fill', variar(f, (r - 0.5) * 0.18));
    });
  }
  // 6.1 · Pincel para cada color: según el ancho real de sus piezas en tu papel (ancho ≈ 4 × área / perímetro, el del círculo que cabe dentro)
  const PINCELES = () => [[0.4, tx('0 o 1', '0 or 1')], [0.8, tx('2 o 4', '2 or 4')], [1.5, '6'], [3, tx('8 o 10', '8 or 10')], [1e9, tx('12 o un plano de 2,5 cm', '12 or a 1-inch flat')]];
  const pincelN = w => PINCELES().find(p => w < p[0])[1];
  const cm1 = v => tx(String(Math.round(v * 10) / 10).replace('.', ','), String(Math.round(v * 10) / 10));
  function pintarPincel(pat, st) {
    const el = $('pincel-l'); if (!el) return;
    const Ley = leyenda(st.colores); $('tarj-pincel').hidden = !Ley.length; if (!Ley.length) return;
    const { caras } = CARAS.calcular(pat), R = medidas(pat).R;
    const per = v => v.reduce((a, p, i) => { const q = v[(i + 1) % v.length]; return a + Math.hypot(q.x - p.x, q.y - p.y); }, 0);
    let grande = false, fina = false; const PIN = {};
    el.innerHTML = Ley.filter(e => !(ACUARELA.aguada(e.h) || {}).papel).map(e => {
      const W = [], A = [];
      caras.forEach((c, i) => { if (String(st.colores[i] || '').toLowerCase() !== e.h.toLowerCase()) return; const a = c.A != null ? Math.abs(c.A) : areaPoli(c.v); W.push(4 * a / per(c.v) * R); A.push(a * R * R); });
      if (!W.length) return '';
      const w0 = Math.min(...W), w1 = Math.max(...W), a1 = Math.max(...A), n0 = pincelN(w0), n1 = pincelN(w1), g = w1 >= 2.5 || a1 >= 6, fi = w0 < 0.4;
      grande = grande || g; fina = fina || fi;
      const anchos = Math.abs(w1 - w0) < 0.05 ? tx(`piezas de ${cm1(w0)} cm de ancho`, `pieces ${cm1(w0)} cm wide`) : tx(`piezas de ${cm1(w0)} a ${cm1(w1)} cm de ancho`, `pieces ${cm1(w0)} to ${cm1(w1)} cm wide`);
      const nn = n0 === n1 ? tx(`pincel nº ${n0}`, `brush no. ${n0}`) : tx(`nº ${n0} en las estrechas y nº ${n1} en las anchas`, `no. ${n0} for the narrow ones and no. ${n1} for the wide ones`);
      PIN[e.h.toLowerCase()] = `${anchos} → ${nn}${g ? tx(' · aguada plana', ' · flat wash') : ''}${fi ? tx(' · con la punta', ' · with the tip') : ''}`;
      return `<li><i style="background:${e.h}" aria-hidden="true"></i><span><b>${e.n}</b> · <span>${esc(e.nombre)}</span>: ${PIN[e.h.toLowerCase()]}</span></li>`;
    }).join('');
    $('pincel-grande').hidden = !grande; $('pincel-fina').hidden = !fina;
    // 6.2 · Una sola lista por color: el pincel va dentro de «Cuánta mezcla» (antes, otra tarjeta con los mismos colores)
    const mz = $('mezcla'), tm = $('tarj-mezcla');
    if (mz && tm) {
      mz.querySelectorAll('li[data-h]').forEach(li => { const q = li.querySelector('.pincel-en'); if (q) q.remove(); const t = PIN[li.dataset.h.toLowerCase()], sp = li.querySelector(':scope > span'); if (t && sp) sp.insertAdjacentHTML('beforeend', `<span class="pincel-en">🖌 ${tx('Pincel', 'Brush')}: ${t}</span>`); });
      ['pincel-grande', 'pincel-fina'].forEach(i => { const x = $(i); if (x && x.parentElement !== tm) tm.appendChild(x); });
      $('tarj-pincel').hidden = true;
    }
  }
  const TXT_TANDAS = `<section class="tarj" id="tarj-tandas" hidden><h2 style="margin-top:0">Tandas de pintura</h2>
            <p style="margin-top:0">El orden para pintar: una tanda, dejar secar y la siguiente. Van de claro a oscuro y, dentro de cada tanda, ninguna pieza toca a otra, así que el color no se corre. Toca una para verla en el dibujo.</p>
            <p class="muted" id="tandas-mancha" style="margin:0 0 6px"></p>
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
  // 8.2.2 · Dónde cabe el número en una pieza: en c, si ahí no toca las líneas; si no, en el punto más alejado de los bordes. [x, y, tamaño],
  // o null si ni el más pequeño (4 puntos) cabe sin pisar una línea
  function sitioNumero(v, c, pt) {
    const alto = p => p * 0.0353 * 0.42, lejos = p => { let d = Infinity; v.forEach((a, i) => { const b = v[(i + 1) % v.length], u = GEO.sub(b, a), l = GEO.dot(u, u) || 1, t = Math.max(0, Math.min(1, GEO.dot(GEO.sub(p, a), u) / l)); d = Math.min(d, GEO.dist(p, GEO.add(a, GEO.mul(u, t)))); }); return dentroPoli(p, v) ? d : -d; };
    if (lejos(c) >= alto(pt)) return [c.x, c.y, pt];
    let [x0, x1, y0, y1] = cajaPts(v), m = c, dm = lejos(c);
    for (let k = 0; k < 3; k++) { const w = (x1 - x0) / 12, h = (y1 - y0) / 12; for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) { const p = GEO.P(x0 + i * w, y0 + j * h), d = lejos(p); if (d > dm + 1e-9) { dm = d; m = p; } } [x0, x1, y0, y1] = [m.x - w, m.x + w, m.y - h, m.y + h]; }
    const t = Math.min(pt, dm / alto(1)); return t < 4 ? null : [m.x, m.y, t];
  }
  // lazo (8.2.2): cada pieza es lo que deja ver la cinta; el número va dentro de ese hueco, y si la cinta la tapa entera, sin número
  // corta (8.2.2, la numerada): las piezas del borde, cortadas por el dibujo; antes salían enteras por un lado y faltaban por el otro
  function numerosPapel(pat, M, lazo, corta) {
    const st = PP(pat.id), { caras } = CARAS.calcular(pat), Ley = leyenda(st.colores), num = new Map(Ley.map(e => [e.h.toLowerCase(), e.n])), o = [];
    const tam = v => { const a = Math.abs(v.reduce((s, p, i) => { const q = v[(i + 1) % v.length]; return s + p.x * q.y - q.x * p.y; }, 0) / 2); return Math.max(5, Math.min(10, Math.sqrt(a) * M.R * 3)); };
    const media = lazo ? (cintaDoble(pat) ? pat.cinta.w + 2 * (pat.cinta.o || 0) : Math.max(suelto(pat) ? 0 : .045, (st.anchoCinta ?? ANCHO_CINTA.inicial) / 100) * escalaCinta(pat) * (1 + INTERIOR_CINTA) / 2) / 2 * M.R : 0;
    const huecos = (i, c, v, poli) => { const h = st.colores[i]; if (!h) return; let P = poli.map(p => [p.x, p.y]); if (areaPol(P) < 0) P.reverse();
      const Q = encogerPartes(P, media).map(q => q.map(([x, y]) => GEO.P(x, y))).filter(q => q.length > 2 && areaCm(q) > 1e-4).sort((a, b) => areaCm(b) - areaCm(a));
      Q.forEach((q, k) => { const cc = dentroPoli(c, q) ? c : centroTrozo(q); o.push({ x: cc.x, y: cc.y, n: k ? '' : num.get(h.toLowerCase()), pt: Math.max(4, Math.min(tam(v), Math.sqrt(areaCm(q)) * 3)), h, poli: q }); }); };
    const poner = lazo ? huecos : (i, c, v, poli) => { const h = st.colores[i]; if (h) o.push({ x: c.x, y: c.y, n: num.get(h.toLowerCase()), pt: tam(v), h, poli }); };
    const situar = L => { L.forEach(q => { if (q.n === '' || !q.poli) return; const s = sitioNumero(q.poli, q, q.pt); if (s) [q.x, q.y, q.pt] = s; else q.n = ''; }); return L; };
    if (suelto(pat)) { caras.forEach((c, i) => { const q = centroDe(c.v); poner(i, GEO.P(M.cx + q.x * M.R, M.cy - q.y * M.R), c.v, c.v.map(p => GEO.P(M.cx + p.x * M.R, M.cy - p.y * M.R))); }); return { nums: lazo ? situar(o) : o, ley: Ley }; }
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
      D = CARAS.desplazamientos(pat, Math.hypot(a1 - a0, b1 - b0) + Math.hypot(mx, my) + 2); vale = corta ? (q, c) => Math.abs(c.x - M.w / 2) < (a1 - a0) / 2 * Rm + 2 * Rm && Math.abs(c.y - M.h / 2) < (b1 - b0) / 2 * Rm + 2 * Rm : (q) => polis.some(v => dentroPoli(q, v));
    } else {
      aCm = q => { q = girar(q, g); return GEO.P(M.w / 2 + q.x * Rm, M.h / 2 - q.y * Rm); };
      D = CARAS.desplazamientos(pat, Math.hypot(M.w, M.h) / 2 / Rm + 2);
      vale = corta ? (q, c) => c.x > M.m - 2 * Rm && c.x < M.w - M.m + 2 * Rm && c.y > M.m - 2 * Rm && c.y < M.h - M.m + 2 * Rm : (q, c) => c.x > M.m + 0.2 && c.x < M.w - M.m - 0.2 && c.y > M.m + 0.2 && c.y < M.h - M.m - 0.2;
    }
    for (const d of D) caras.forEach((c, i) => { const q = GEO.add(centroDe(c.v), d), cc = aCm(q); if (vale(q, cc)) poner(i, cc, c.v, c.v.map(p => aCm(GEO.add(p, d)))); });
    if (M.obra) return { nums: corta ? situar(obraNumeros(o, M)) : obraNumeros(o, M), ley: Ley };
    if (corta) {
      const xy = v => v.map(p => [p.x, p.y]), Kb = M.t.modo === 'mos' ? bloqueCm(pat, nDe(M.t), q => { const p = aCm(q); return [p.x, p.y]; }) : null, pts = Kb && Kb.flat();
      const C = Kb ? [Math.min(...pts.map(p => p[0])), Math.max(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[1]))] : [M.m, M.w - M.m, M.m, M.h - M.m];
      const llena = !Kb || Math.abs(Kb.reduce((t, K) => t + Math.abs(areaPol(K)), 0) - (C[1] - C[0]) * (C[3] - C[2])) < 1e-4 || !Kb.every(esConvexo), sal = [];
      for (const q of o) {
        if (q.poli.every(p => p.x > C[0] && p.x < C[1] && p.y > C[2] && p.y < C[3]) && llena) { sal.push(q); continue; }
        const T = llena ? [cortaPoli(q.poli, C)] : Kb.map(K => recortarConvexo(xy(q.poli), K).map(([x, y]) => GEO.P(x, y))), A = areaCm(q.poli);
        if (!llena && T.reduce((t, v) => t + (v.length > 2 ? areaCm(v) : 0), 0) > A * .999) { sal.push(q); continue; }   // 8.2.3: entre dos piezas del mosaico, pero entera: no se parte
        // el número, una vez, en el trozo mayor; en un trozo que no llega a 0,35 cm², solo si es la pieza casi entera
        T.filter(v => v.length > 2 && areaCm(v) > 1e-3).sort((a, b) => areaCm(b) - areaCm(a)).forEach((v, k) => { const a = areaCm(v), c = dentroPoli(q, v) ? q : centroTrozo(v), con = !k && (a >= MIN_TROZO || a > A * .95); sal.push({ ...q, poli: v, x: c.x, y: c.y, n: con ? q.n : '', pt: Math.max(4, Math.min(q.pt, Math.sqrt(a) * 3)) }); });
      }
      return { nums: situar(sal), ley: Ley };
    }
    return { nums: o, ley: Ley };
  }
  // En Calcar: con «Numerada para pintar», qué es y la leyenda de colores (o aviso si aún no está pintado)
  function numeradaUI(pat, M, que) {
    const nota = $('pnum'), ul = $('pnum-ley'); if (!nota) return; const si = que === 'numerada'; nota.hidden = !si; ul.hidden = !si; if ($('pnum-g')) $('pnum-g').hidden = !si; if ($('pnum-j')) { $('pnum-j').hidden = !si || conLazoPapel(pat, true); $('pnum-junta').querySelectorAll('[data-j]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.j === (+EST.junta || 0)))); } if (!si) return;
    const L = leyenda(PP(pat.id).colores);
    nota.textContent = L.length ? 'Las líneas finales en gris claro, para calcarlas, y en cada pieza el número de su color. La leyenda va en el margen de abajo del PDF; los números siguen el orden para pintar (de claro a oscuro).' + (conLazoPapel(pat, true) ? ' La cinta va sin número.' : '') + (CARTAS[EST.carta] ? '' : ' Si eliges una marca de acuarela en Pintar, salen los nombres de sus pinturas.') : 'Aún no has pintado el dibujo: elige los colores en «Pintar» y aquí saldrá cada pieza con el número de su color.';
    ul.innerHTML = L.map(e => `<li><i style="background:${e.h}" aria-hidden="true"></i><span><b>${e.n}</b> · ${esc(e.nombre)}</span></li>`).join('');
  }
  // 3.14 · «En grises»: cada pieza de la plantilla numerada, rellena con la claridad (L*) de su color, para ver el claro y el oscuro en el papel
  const grisDe = h => Math.max(0, Math.min(1, ACUARELA.claridad(h) / 100));
  function rellenosPDF(doc, N) { if (!EST.numGris) return; N.nums.forEach(q => q.poli && doc.relleno(q.poli, grisDe(q.h).toFixed(3))); }
  // 6.1 · Junta entre piezas en la numerada: cada pieza pintada, encogida media junta (en mm, EST.junta); entre dos queda el blanco del papel.
  // Con junta, no se dibujan las líneas finales (quedarían dentro de la tira blanca). Devuelven si han dibujado algo.
  const juntaCm = () => (+EST.junta || 0) / 10;
  const juntaPolis = N => { const d = juntaCm() / 2; if (!d) return []; return N.nums.filter(q => q.poli && q.poli.length > 2).map(q => encogerPol(q.poli.map(p => [p.x, p.y]), d)).filter(Boolean); };
  function juntaPDF(doc, N) { const L = juntaPolis(N); L.forEach(P => P.forEach((a, i) => { const b = P[(i + 1) % P.length]; doc.linea(a[0], a[1], b[0], b[1], EST.numGris ? 0.1 : 0.45, 0.18); })); return L.length > 0; }
  const juntaVista = (N, s) => { const L = juntaPolis(N); return L.length ? `<path d="${L.map(P => 'M' + P.map(p => f(p[0] * s) + ' ' + f(p[1] * s)).join('L') + 'Z').join('')}" fill="none" stroke="#1f1d1a" stroke-width=".7"/>` : ''; };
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
  // 3.14 · Cuánta mezcla preparar de cada color: su superficie en tu papel (según «Empezar» y el tamaño de la pieza)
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
  const INGLES_ON = () => typeof INGLES !== 'undefined' && !!INGLES;
  const ml = v => v < 1 ? 'menos de 1 ml' : `${String(Math.round(v * 10) / 10).replace('.', ',')} ml`;
  function pintarMezcla(pat, st) {
    const el = $('mezcla'); if (!el) return; const L = mezclaDe(pat, st);
    $('tarj-mezcla').hidden = !L;
    if (!L) return;
    // 3.36 · Con una carta elegida, con qué pinturas se hace cada color (las tuyas, si has marcado «Mis pinturas»): una sola con más o menos agua, o dos mezcladas
    const K = CARTAS[EST.carta] ? EST.carta : '', M = new Set((((EST.mias || {})[K]) || []).map(h => String(h).toLowerCase()));
    $('mezcla-como').textContent = K ? `Debajo de cada color, cómo sacarlo con ${M.size >= 2 ? 'tus pinturas de ' : 'las pinturas de '}${CARTAS[K].nombre}: una sola con más o menos agua o, si no llega, dos mezcladas (≈ si se queda algo lejos), mejor con pinturas de un solo pigmento. Debajo, el pigmento de cada pintura. Está calculado con los colores de la carta en pantalla: prueba la mezcla en un papel aparte antes de pintar.` : 'Elige una carta de acuarela (más arriba) y aquí saldrá también con qué pinturas hacer cada color.';
    el.innerHTML = L.map(e => `<li data-h="${e.h}"><i style="background:${e.h}" aria-hidden="true"></i><span><b>${e.n}</b> · ${esc(e.nombre)}: ${Math.round(e.cm2)} cm² · prepara ${ml(e.cm2 * 0.02 * 1.3)}${e.cm2 * 0.02 * 1.3 >= 5 ? ` (unas ${Math.ceil(e.cm2 * 0.02 * 1.3 / 5)} cucharaditas)` : ''}${K ? `<span class="receta">${(r => !r ? '' : r.t === 'papel' ? 'No se pinta: es el blanco del papel' : r.t === 'una' && r.d < 1 ? `Sin mezclar: la pintura sola, ${r.agua}` : `Mezcla: ${esc(ACUARELA.recetaTxt(r))}`)(ACUARELA.receta(K, e.h, M))}${(r => r && r.a ? [r.a, r.b].filter(Boolean).map(c => `<small class="pig">${esc(ACUARELA.nombre(c))}: ${esc(ACUARELA.pigmentoTxt(c, !!INGLES_ON()) || tx('sin datos del pigmento', 'no pigment data'))}</small>`).join('') : '')(ACUARELA.receta(K, e.h, M))}</span>` : ''}</span></li>`).join('');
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
          <section class="tarj" id="tarj-mezcla" hidden><h2 style="margin-top:0">Cuánta mezcla y qué pincel</h2>
            <p class="muted" style="margin-top:0">Para tu papel y el tamaño de pieza que elegiste: la superficie de cada color, cuánta mezcla líquida conviene preparar de una vez (lo que empapa una aguada en papel de 300 g, más un 30 % de reserva) y el pincel redondo según el ancho real de las piezas. Es una orientación: con papel más fino o capas más secas hace falta menos, y los números de pincel cambian algo de una marca a otra.</p>
            <p class="muted" id="mezcla-como" style="margin-top:0"></p>
            <ul class="orden-pintar" id="mezcla"></ul>
          </section>
          <section class="tarj" id="tarj-pincel" hidden><h2 style="margin-top:0">${tx('Pincel para cada color', 'Brush for each colour')}</h2>
            <p class="muted" style="margin-top:0">${tx('Según el ancho real de las piezas en tu papel. Pincel redondo; los números cambian algo de una marca a otra.', 'Based on the real width of the pieces on your paper. Round brush; sizes vary a little between brands.')}</p>
            <ul class="orden-pintar" id="pincel-l"></ul>
            <p id="pincel-grande" hidden><b>${tx('Aguada plana', 'Flat wash')}</b> · ${tx('En las piezas grandes, humedece primero la pieza con agua limpia, inclina el tablero 10 o 15°, carga bien el pincel y avanza de arriba abajo arrastrando la gota que se forma en el borde. No vuelvas a pasar por donde ya empieza a secar: deja marcas.', 'On large pieces, first dampen the piece with clean water, tilt the board 10 or 15°, load the brush well and work from top to bottom pulling along the bead that forms at the edge. Do not go back over areas that are starting to dry: they leave marks.')}</p>
            <p id="pincel-fina" hidden style="margin-bottom:0"><b>${tx('Con la punta', 'With the tip')}</b> · ${tx('En las piezas muy finas, el pincel casi seco y con buena punta: empieza en el centro de la pieza y lleva el color hacia las puntas, sin tocar los bordes al principio.', 'On very thin pieces, an almost dry brush with a good tip: start in the middle of the piece and take the colour out to the points, without touching the edges at first.')}</p>
          </section>
          <section class="tarj" id="tarj-zellige"><h2 style="margin-top:0">${tx('Aspecto de zellige', 'Zellige look')}</h2>
            <p style="margin-top:0">${tx('Un azulejo vidriado nunca es liso: cada pieza tiene su tono y un brillo. Para que tu acuarela se parezca, en lugar de aguadas planas e iguales:', 'A glazed tile is never flat: each piece has its own tone and a sheen. For your watercolour to look like it, instead of flat, identical washes:')}</p>
            <ul class="consejos-l">
              <li>${tx('Varía un poco el agua de pieza a pieza: unas algo más claras y otras algo más oscuras.', 'Vary the water a little from piece to piece: some a bit lighter and some a bit darker.')}</li>
              <li>${tx('Usa a propósito pigmentos que granulan (el ultramar imita muy bien el esmalte) y deja que se asienten sin tocarlos.', 'Use granulating pigments on purpose (ultramarine imitates glaze very well) and let them settle without touching them.')}</li>
              <li>${tx('Deja sin pintar un pequeño brillo en un borde de las piezas grandes, siempre en el mismo lado, como si la luz viniera de allí.', 'Leave a small unpainted highlight on one edge of the large pieces, always on the same side, as if the light came from there.')}</li>
            </ul>
            <label class="fila"><input type="checkbox" id="zl-ver"> ${tx('Ver el dibujo con el tono variado pieza a pieza', 'See the drawing with the tone varied piece by piece')}</label>
            <p class="muted" id="zl-gran" style="margin:6px 0 0"></p>
          </section>
          <section class="tarj" id="tarj-oro"><h2 style="margin-top:0">${tx('El oro', 'Gold')}</h2>
            <p style="margin-top:0">${tx('Siempre al final, con todo lo demás bien seco y un papel bajo la mano para no rozar lo pintado. Tres maneras, de menos a más brillo:', 'Always last, with everything else completely dry and a sheet of paper under your hand so you do not smudge the paint. Three ways, from least to most shine:')}</p>
            <ul class="consejos-l" style="margin-bottom:0">
              <li><b>${tx('Acuarela metálica', 'Metallic watercolour')}</b> · ${tx('se usa como la acuarela, con poca agua. Brilla poco y solo con la luz de lado: pruébala en la hoja de muestras.', 'used like watercolour, with little water. It shines only a little and only in raking light: try it on the swatch sheet.')}</li>
              <li><b>${tx('Gouache o tinta dorada', 'Gold gouache or ink')}</b> · ${tx('cubre más y se ve mejor sobre colores oscuros. Con pincel fino, en una o dos capas, dejando secar entre ellas.', 'covers better and shows up better on dark colours. With a fine brush, in one or two coats, letting it dry in between.')}</li>
              <li><b>${tx('Pan de oro con mixtión', 'Gold leaf with size')}</b> · ${tx('el brillo de verdad. Pinta la cinta con mixtión al agua, espera a que quede transparente y pegajosa (unos 15 o 20 minutos), apoya la hoja de oro, presiona con una brocha suave y quita lo que sobra cuando esté seco del todo. Mejor en cintas de 3 mm o más.', 'the real shine. Paint the strap with water-based size, wait until it turns clear and tacky (about 15 or 20 minutes), lay the gold leaf on it, press with a soft brush and brush away the excess once it is completely dry. Best on straps 3 mm wide or more.')}</li>
            </ul>
          </section>`);
    if (pat) { pintarMezcla(pat, st); pintarPincel(pat, st); $('etapa').addEventListener('click', () => setTimeout(() => { pintarMezcla(pat, st); pintarPincel(pat, st); pintarGran(); }, 0)); }
    // 6.1 · Zellige: la vista con el tono variado y las pinturas de tu marca que granulan
    { const zl = $('zl-ver'); zl.checked = !!EST.zellige; zl.onchange = () => { EST.zellige = zl.checked; guardar(); zelligeVista(); anunciar(zl.checked ? tx('Dibujo con el tono variado pieza a pieza.', 'Drawing with the tone varied piece by piece.') : tx('Dibujo con el tono liso.', 'Drawing with flat tone.')); };
      pintarGran(); }
    lineasEnPintar();
    $('pn-ant').onclick = () => { location.replace(location.hash.replace(/\/colorear$/, '/papel')); };
    $('tarj-pintar').insertAdjacentHTML('beforebegin', TXT_TANDAS);
    tandaVer = -1; pintarTandas(st, pv);
  }
  // 6.1 · Las pinturas de la marca elegida que granulan (se vuelve a mirar al cambiar de marca)
  function pintarGran() {
    const G = ACUARELA.granulan(EST.carta), gr = $('zl-gran'); if (!gr) return;
      gr.textContent = !CARTAS[EST.carta] ? tx('Elige una marca de acuarela y aquí saldrán sus pinturas que granulan.', 'Choose a watercolour brand and its granulating paints will be listed here.') : G.length ? tx(`Granulan en ${CARTAS[EST.carta].nombre}: `, `Granulating in ${CARTAS[EST.carta].nombre}: `) + G.slice(0, 12).map(c => ACUARELA.nombre(c)).join(', ') + (G.length > 12 ? tx(` y ${G.length - 12} más`, ` and ${G.length - 12} more`) : '') + '.' : tx('Ninguna pintura de esta marca granula, según su nombre.', 'No paint of this brand granulates, according to its name.');
  }
  // 6.1 · Las líneas elegidas en Calcar, recordadas al pintar
  function lineasEnPintar() {
    { const li = LINEAS_ACU.find(x => x[0] === EST.lineasAcu); if (li) $('tarj-pintar').querySelector('ul').insertAdjacentHTML('afterbegin', `<li>${tx('Tus líneas', 'Your lines')}: <b>${esc(tx(li[1], li[2]))}</b> · ${esc(tx(li[5], li[6]))}</li>`); }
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
    materia(pat, () => ({ cuerpo: svg(st.colores, st.lineas, -1), vb: VB, trazo: 0.012 }));
    cintaEnlazar(pat, st, () => api.pintar());
    consejosPintar(st, PVs, pat); empezarConColor(st); botonGrises(); botonNumeros();
  }
  // El rosetón suelto coloreado (también para «6 · Obra», 3.21)
  function svgSuelto(pat, cols, lin, sel) {
    const L = lineaPintar(pat, lin), hj = hojaCol(pat), { caras } = CARAS.calcular(pat);
    const pieza = (i, c) => `<path class="cara${i === sel ? ' sel aqui' : ''}" data-i="${i}" d="M${c.v.map(p => f(p.x) + ' ' + f(-p.y)).join('L')}Z" fill="${cols[i] || hj || '#fffdf8'}"/>`;
    // 3.71 · Con «Lazo» elegido: las piezas de colores y, encima, la cinta entrelazada (color de la cinta y de su contorno)
    const lazo = lazoSuelto(pat) ? (() => { const { rib, out } = cintaColores(pat, cols, L), ancho = Math.max(.045, (PP(pat.id).anchoCinta ?? ANCHO_CINTA.inicial) / 100); return `<g class="lazo-pintado" pointer-events="none" style="--d-tinta:${out};--d-fondo:${rib}">${dibujarCinta(geoCinta(pat), ancho, true, true)}</g>`; })() : '';
    return `<rect x="-1.17" y="-1.17" width="2.34" height="2.34" fill="${hj || 'none'}"/>` + caras.map((c, i) => pieza(i, c)).join('') + (lazo || `<g style="--d-tinta:${L[1]}">${tintaFinal(pat)}</g>`) + (pat.marco === 'hexagono' ? '' : bordeSVG(pat, `fill="none" stroke="${L[1]}" stroke-width="1.5" vector-effect="non-scaling-stroke"`));
  }
  const pintarEntero = new Set();   // 6.7: dibujos en los que se ha pedido «Ver el papel entero» en Pintar
  function colorear(pat) {
    if (suelto(pat)) return colorearSuelto(pat);
    const st = PP(pat.id), { caras, ngrupos } = CARAS.calcular(pat), H = pat.vistaRep;
    cintaSet = new Set(caras.map((c, i) => /^(cinta|juntas?)\b/i.test(pat.nombres && pat.nombres[c.g] || '') ? i : -1).filter(i => i >= 0));
    // Si todas las piezas son iguales, al principio manda «que no se toquen dos del mismo color» (si no, saldría de un solo color)
    if (ngrupos === 1 && !st.regla) st.regla = 'vecinas';
    // Teclado: las flechas llevan a la pieza de al lado en esa dirección (una copia concreta, la «aquí»)
    const centro = c => GEO.P(c.v.reduce((s, p) => s + p.x, 0) / c.v.length, c.v.reduce((s, p) => s + p.y, 0) / c.v.length);
    let CO = corteObra(pat); const CEN = caras.map(centro), Rc = !CO && recorte(pat);
    // 6.7 · Con un papel grande y piezas pequeñas (A3 con piezas de 1 cm: unas 60.000 formas), Pintar iba muy lento. Si pasan de
    // unas 6.000 formas, se pinta el centro de tu papel (las piezas son todas iguales: el color vale para todas) y se avisa,
    // con «Ver el papel entero» para quien lo quiera igualmente.
    let parte = null; coPintar = null;
    if (CO && CO.tipo === 'papel' && CO.M && CO.M.t && CO.M.t.modo !== 'mos' && !pintarEntero.has(pat.id)) {
      const D0 = CARAS.desplazamientos(pat, CO.h * 1.5 + 1.5 + alcRep(pat)), nCop = D0.filter(d => CO.dentro(d)).length, formas = nCop * caras.length, LIM = 6000;
      if (formas > LIM) {
        const k = Math.sqrt(LIM / formas), cx = (CO.caja[0] + CO.caja[1]) / 2, cy = (CO.caja[2] + CO.caja[3]) / 2;
        const pol = CO.polys.map(P => P.map(q => GEO.P(cx + (q.x - cx) * k, cy + (q.y - cy) * k))), pts = pol.flat(), g = CO.g;
        parte = { total: nCop, aqui: Math.round(nCop * k * k) };
        CO = Object.assign({}, CO, { polys: pol, v: pol[0], caja: cajaPts(pts), h: Math.max(...pts.map(p => Math.hypot(p.x, p.y))) + 1, dentro: p => { const q = girar(p, g); return pol.some(P => dentroPoli(q, P)); } });
        coPintar = { id: pat.id, CO };
      }
    }
    const DV = CARAS.desplazamientos(pat, (CO ? CO.h : H) * 1.5 + 1.5 + alcRep(pat));
    // Con el recorte en rombo, solo se va a las figuras de dentro
    const gC = CO ? CO.g : giroDe(pat), cajaR = Rc && (gC ? cajaPts(Rc.lista.flatMap(t => t.v.map(q => girar(q, gC)))) : Rc.caja);
    const kR = (i, d) => i + '|' + f(d.x) + ',' + f(d.y), SR = Rc && new Set(Rc.lista.map(t => kR(t.i, t.d))), dentroR = (i, d) => CO ? CO.dentro(GEO.add(CEN[i], d)) : !Rc || SR.has(kR(i, d));
    const DVR = Rc ? [...new Map(Rc.lista.map(t => [f(t.d.x) + ',' + f(t.d.y), t.d])).values()] : DV;
    const kH = !parte && CO && hojaDe(pat, CO), kO = CO && (kH || [CO.caja[0] - 0.05, CO.caja[1] + 0.05, CO.caja[2] - 0.05, CO.caja[3] + 0.05]), vbP = h => CO ? vbCaja(kO) : Rc ? vbCaja(cajaR) : vb(h);
    const medio = CO ? GEO.P((CO.caja[0] + CO.caja[1]) / 2, (CO.caja[2] + CO.caja[3]) / 2) : Rc ? GEO.P((cajaR[0] + cajaR[1]) / 2, (cajaR[2] + cajaR[3]) / 2) : GEO.P(0, 0), HR = Rc || CO ? 1e9 : H;
    const nav = {
      inicio() { let m = 1e9, s = -1, a = null; for (const d of DVR) CEN.forEach((c, i) => { if (!dentroR(i, d)) return; const q = girar(GEO.add(c, d), gC), r = Math.hypot(q.x - medio.x, q.y - medio.y); if (r < m) { m = r; s = i; a = d; } }); return [s, a]; },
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
      aria: `${CO ? (CO.pieza ? tx(`Tu papel de «Empezar» (${CO.nombre}). `, `Your paper from «Start». `) : `Mosaico para colorear con la forma de tu obra (${CO.nombre}). `) : ''}Mosaico para colorear${Rc ? `, recortado (${FORMAS_R[corte(pat).forma].split(':')[0].toLowerCase()}) con ${Rc.centros.length === 1 ? 'una roseta' : Rc.centros.length + ' rosetas'}` : ''}: ${caras.length} piezas distintas, que se repiten. Toca una pieza para pintarla con el color elegido; se pinta en todas sus copias. Con el teclado, flechas para ir a la pieza de al lado e Intro para pintarla.`,
      svg: (cols, lin, sel, aqui) => svgColor(pat, cols, lin, sel, 0, aqui),
      vb: () => vbP(H),
      imagen: () => ({ cuerpo: svgColor(pat, st.colores, st.lineas, -1, H), vb: vbP(H), nombre: `mosaico-${pat.id}.png` }),
      nav, otroColor: !!COL.otroColor, vecinas: PVm, alPintar: () => { pintarTandas(st, PVm || VECINAS.deLados(caras)); sencPintado(st); }, propias: pat.propias, tituloPropias: 'Colores del alicatado', tituloOriginal: 'Como el original', tituloVariantes: 'Variantes de este alicatado', reserva: cintaDoble(pat),
      mini: cols => `<svg viewBox="${vbP(H * 0.7)}" aria-hidden="true" focusable="false">${svgColor(pat, cols, st.lineas, -1, H * 0.7)}</svg>`
    });
    if (parte) { const pn = $('etapa').querySelector('.panel'); if (pn) { pn.insertAdjacentHTML('afterbegin', `<p class="aviso pt-parte" id="pt-parte">${tx(`Tu papel tiene unas ${parte.total} piezas: aquí se ve el centro (unas ${parte.aqui}), para que vaya rápido. Los colores valen para todas.`, `Your paper has about ${parte.total} tiles: the centre is shown here (about ${parte.aqui}) so it stays fast. The colours apply to all.`)} <button type="button" class="linkbtn" id="pt-entero">${tx('Ver el papel entero', 'Show the whole sheet')}</button></p>`); $('pt-entero').onclick = () => { pintarEntero.add(pat.id); verEstrella(pat, 'colorear'); }; } }
    materia(pat, () => { const g0 = coPintar; coPintar = null; try { return { cuerpo: svgColor(pat, st.colores, st.lineas, -1, H), vb: g0 ? vbCaja([corteObra(pat).caja[0] - 0.05, corteObra(pat).caja[1] + 0.05, corteObra(pat).caja[2] - 0.05, corteObra(pat).caja[3] + 0.05]) : vbP(H) }; } finally { coPintar = g0; } });   // 6.7: la imagen, del papel entero
    cintaEnlazar(pat, st, () => api.pintar());
    if (nRefl) { $('refl-osc').checked = !!st.reflOscuro; $('refl-osc').onchange = e => { st.reflOscuro = e.target.checked; guardar(); api.pintar(); }; }
    consejosPintar(st, PVm || VECINAS.deLados(caras), pat); empezarConColor(st); botonGrises(); botonNumeros(); ayudaRedondos(); if (SENC) sencPintar(st);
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
  // 5.2 · «Números»: encima de cada pieza pintada, la claridad de su color (1, muy clara; 9, muy oscura), la misma cifra que
  // llevan los colores de Retocar. Así se ve qué pieza lleva qué color sin tener que distinguirlos. Se recuerda (EST.verNum).
  function botonNumeros() {
    const g0 = $('ver-gris'), lz = $('lz'); if (!g0 || !lz || $('ver-num')) return;
    g0.insertAdjacentHTML('afterend', '<button class="redondo" id="ver-num" aria-pressed="false" aria-label="Números: la claridad de cada pieza, del 1 (muy clara) al 9 (muy oscura)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 8.5 8 7v10M13 9.2c.4-1.3 1.5-2.2 2.9-2.2 1.6 0 2.8 1.1 2.8 2.6 0 2.4-3.9 4-5.7 7.4h5.9"/></svg></button>');
    const b = $('ver-num'); let pend = 0;
    const NS = 'http://www.w3.org/2000/svg';
    const poner = () => {
      pend = 0; const s = lz.querySelector('svg.dib') || lz.querySelector('svg'); if (!s) return;
      const viejo = s.querySelector('#num-cl'); if (viejo) viejo.remove();
      if (!EST.verNum) return;
      const vb = (s.viewBox && s.viewBox.baseVal) || { width: 1, height: 1 }, g = document.createElementNS(NS, 'g');
      g.id = 'num-cl'; g.setAttribute('class', 'num-cl'); g.setAttribute('aria-hidden', 'true');
      let o = '';
      s.querySelectorAll('path.cara').forEach(p => {
        const f = p.getAttribute('fill'); if (!f || !/^#[0-9a-f]{6}$/i.test(f)) return;
        let r; try { r = p.getBBox(); } catch (e) { return; }
        if (!r.width || r.width > vb.width / 3 || r.height > vb.height / 3) return; // las cintas largas, no
        const m = p.getScreenCTM && p.getScreenCTM(), esc = m ? Math.hypot(m.a, m.b) : 1, lado = Math.min(r.width, r.height);
        if (lado * esc < 11 || Math.max(r.width, r.height) > lado * 2.6) return; // ni piezas diminutas en pantalla ni tramos de cinta (largos y estrechos) // piezas tan pequeñas en pantalla que la cifra no cabe: se amplía con +
        const n = ACUARELA.n9(f), fs = Math.min(lado * .62, 26 / esc), osc = n >= 5;
        o += `<text x="${(r.x + r.width / 2).toFixed(3)}" y="${(r.y + r.height / 2).toFixed(3)}" font-size="${fs.toFixed(3)}" stroke-width="${(fs * .22).toFixed(3)}" class="${osc ? 'n-osc' : 'n-cla'}">${n}</text>`;
      });
      g.innerHTML = o; s.appendChild(g);
    };
    const luego = () => { if (!pend) pend = requestAnimationFrame(poner); };
    new MutationObserver(L => { if (L.some(m => !(m.target.closest && m.target.closest('#num-cl')) && !(m.type === 'childList' && [...m.addedNodes, ...m.removedNodes].every(x => x.id === 'num-cl')))) luego(); })
      .observe(lz, { subtree: true, childList: true, attributes: true, attributeFilter: ['fill', 'viewBox', 'transform', 'style'] });
    const fijar = v => { EST.verNum = v; b.setAttribute('aria-pressed', v); guardar(); poner(); };
    b.onclick = () => fijar(!EST.verNum);
    if (EST.verNum) { b.setAttribute('aria-pressed', 'true'); luego(); }
  }
  // 5.3 · Qué hacen «En grises» y «Números»: en el iPhone no se ve el nombre de un botón redondo (solo lo lee VoiceOver).
  // Debajo del dibujo, una línea lo dice: mientras no se han usado nunca, los dos; luego, solo el que esté encendido.
  function ayudaRedondos() {
    // Va arriba del panel, no dentro del dibujo fijo: así el dibujo no crece y no tapa lo de debajo en el móvil
    const lz = $('lz'), bg = $('ver-gris'), bn = $('ver-num'), panel = lz && lz.parentElement && lz.parentElement.querySelector(':scope > .panel');
    if (!panel || !bg || !bn || $('ayuda-rd')) return;
    panel.insertAdjacentHTML('afterbegin', '<p class="ayuda-rd" id="ayuda-rd" aria-live="polite"></p>');
    const p = $('ayuda-rd');
    // El icono, aparte (aria-hidden), para que el texto se traduzca solo al cambiar de idioma (ingles.js)
    const G = i => `<span>${i ? '<svg class="rd-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor"/></svg> ' : ''}${tx('En grises: el claro y el oscuro de cada pieza, sin fiarte del color.', 'Greyscale: how light or dark each piece is, without relying on colour.')}</span>`,
      N = i => `<span>${i ? '<b aria-hidden="true">12 · </b>' : ''}${tx('Números: la claridad de cada pieza, del 1 (muy clara) al 9 (muy oscura).', 'Numbers: how light each piece is, from 1 (very light) to 9 (very dark).')}</span>`;
    // 6.3 · Ya no está siempre a la vista: la explicación sale al encender cada botón las dos primeras veces y se va sola a los 8 s
    const V = EST.rdVeces = EST.rdVeces || {}; let ult = { g: bg.getAttribute('aria-pressed') === 'true', n: !!EST.verNum }, quita = 0;
    const poner = () => {
      const g = bg.getAttribute('aria-pressed') === 'true', n = !!EST.verNum, L = [];
      if (g && !ult.g && (V.g || 0) < 2) { V.g = (V.g || 0) + 1; L.push(G(true)); }
      if (n && !ult.n && (V.n || 0) < 2) { V.n = (V.n || 0) + 1; L.push(N(true)); }
      ult = { g, n }; if (!L.length) return;
      guardar(); p.innerHTML = L.join(''); p.hidden = false;
      if (panel.firstElementChild !== p) panel.prepend(p);   // las pestañas de Pintar se ponen después: arriba de ellas
      clearTimeout(quita); quita = setTimeout(() => { p.hidden = true; }, 8000);
    };
    p.hidden = true;
    new MutationObserver(poner).observe(bg, { attributes: true, attributeFilter: ['aria-pressed'] });
    new MutationObserver(poner).observe(bn, { attributes: true, attributeFilter: ['aria-pressed'] });
  }
  // 3.17 · La primera vez, Pintar no empieza en blanco: con la primera paleta (la del original o la histórica), como consejo de partida
  function empezarConColor(st) {
    if (st.colorInicial || Object.keys(st.colores || {}).length) return;
    const b = document.querySelector('#paletas button[data-p]'); if (!b) return;
    st.colorInicial = true; b.click(); st.colorAuto = JSON.stringify(st.colores); guardar();
    const n = (b.querySelector('.pal-n, b, strong') || b).textContent.trim().split('\n')[0], m = $('col-msg');
    const chicas = document.querySelectorAll('#dib .cara').length > 150;   // 7.3: con muchas piezas son pequeñas para el dedo
    if (m) { m.textContent = `Empieza con los colores de «${n}». Toca una pieza para cambiar su color.` + (chicas ? ' Si son pequeñas, amplía antes el dibujo con «+».' : ''); m.dataset.inicial = '1'; }
  }
  // 4.3 · Visor de acabados: el dibujo de Pintar visto en cerámica, acuarela, papel, madera o color plano, con zoom,
  // pantalla completa y PNG. Usa el SVG limpio de exportación, sin selección ni guías.
  // 4.3.1 · El botón va en la pestaña Exportar (tarjeta «Guardar imagen»), no en medio de las paletas. Un solo nombre («Acabados»).
  // El nombre del dibujo va en el panel, no encima de la imagen. Lo que no depende de Brillo ni Relieve se calcula una vez por
  // acabado (campoV y campoB), así que mover los deslizadores es una pasada sencilla por la imagen. Recuerda el acabado y los mandos.
  const MAT = ['ceramica', 'acuarela', 'papel', 'madera', 'plano'];
  function materia(pat, imagen) {
    const bajar = $('bajar'); if (!bajar || !bajar.closest('#tarj-img') || $('ver-materia')) return; // junto a «Guardar imagen», en la pestaña Exportar
    const abrir = document.createElement('button');
    abrir.type = 'button';
    abrir.id = 'ver-materia';
    abrir.textContent = tx('Ver acabados', 'See finishes');
    bajar.after(abrir);
    abrir.onclick = async () => {
      if ($('materia')) return;
      const d = document.createElement('dialog');
      d.id = 'materia';
      d.setAttribute('aria-labelledby', 'mt-titulo');
      const nombres = [tx('Cerámica','Ceramic'), tx('Acuarela','Watercolour'), tx('Papel','Paper'), tx('Madera','Wood'), tx('Color plano','Flat colour')];
      const cerrar = tx('Cerrar','Close'), ampliar = tx('Pantalla completa','Full screen');
      const mem = EST.acabados || {}, clamp = (v, def) => Number.isFinite(+v) ? Math.max(0, Math.min(100, Math.round(+v))) : def;
      let tipo = MAT[mem.t] ? mem.t : 0;
      d.innerHTML = `<div class="mt-vista">
        <canvas role="img"></canvas>
        <button class="mt-ampliar" aria-label="${ampliar}" title="${ampliar}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15"/></svg></button>
        <div class="mt-zoom"><button aria-label="${tx('Alejar','Zoom out')}">−</button><button>100%</button><button aria-label="${tx('Acercar','Zoom in')}">+</button></div>
      </div>
      <section><button class="mt-cerrar" aria-label="${cerrar}">×</button>
        <h2 id="mt-titulo">${tx('Acabados','Finishes')}</h2>
        <p class="mt-nombre muted"></p>
        <div class="mt-lista" role="group" aria-labelledby="mt-titulo">${nombres.map((n,i)=>'<button data-mat="'+i+'" aria-pressed="'+(i===tipo)+'"><span>'+n+'</span></button>').join('')}</div>
        <label><span>${tx('Brillo','Gloss')}</span><input type="range" min="0" max="100" value="${clamp(mem.b, 54)}"><output aria-hidden="true"></output></label>
        <label><span>${tx('Relieve','Relief')}</span><input type="range" min="0" max="100" value="${clamp(mem.r, 62)}"><output aria-hidden="true"></output></label>
        <button class="prim mt-png" disabled>${tx('Guardar imagen','Save image')}</button>
        <div role="status"></div>
      </section>`;
      document.body.append(d);
      const q = s => d.querySelector(s), vista = q('.mt-vista'), canvas = q('canvas'), ctx = canvas.getContext('2d');
      const [brillo, relieve] = d.querySelectorAll('input'), [oBrillo, oRelieve] = d.querySelectorAll('output'), msg = q('[role=status]'), png = q('.mt-png'), full = q('.mt-ampliar');
      q('.mt-nombre').textContent = pat.nombre;
      canvas.setAttribute('aria-label',pat.nombre);
      let fuente, zoom = 1, x = 0, y = 0, drag, timer, frame, previa, base, salida, campoV, campoB, tipoCalc = -1, region;
      const mandos = () => { brillo.disabled = relieve.disabled = tipo === 4; oBrillo.textContent = brillo.value; oRelieve.textContent = relieve.value; };
      mandos();
      const mover = () => {
        const topeX = Math.max(0,(canvas.clientWidth*zoom-vista.clientWidth)/2);
        const topeY = Math.max(0,(canvas.clientHeight*zoom-vista.clientHeight)/2);
        x = Math.max(-topeX,Math.min(x,topeX)); y = Math.max(-topeY,Math.min(y,topeY));
        canvas.style.transform = 'translate('+x+'px,'+y+'px) scale('+zoom+')';
        q('.mt-zoom button:nth-child(2)').textContent = Math.round(100*zoom)+'%';
      };
      const ajustar = () => {
        const k = Math.min(vista.clientWidth/canvas.width,vista.clientHeight/canvas.height);
        canvas.style.width = canvas.width*k+'px'; canvas.style.height = canvas.height*k+'px'; mover();
      };
      const ro = new ResizeObserver(ajustar);
      const despertar = () => {
        clearTimeout(timer); d.classList.remove('mt-quieto');
        if(d.classList.contains('mt-total')) timer = setTimeout(()=>d.classList.add('mt-quieto'),2600);
      };
      const modo = v => {
        d.classList.toggle('mt-total',v);
        full.title = v ? tx('Volver al editor','Back to editor') : ampliar;
        full.setAttribute('aria-label', full.title);
        full.querySelector('path').setAttribute('d', v?'M3 9H9V3M15 3V9H21M21 15H15V21M9 21V15H3':'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15');
        despertar(); ajustar();
      };
      // Un diálogo modal no puede solicitar Fullscreen. Se amplía la raíz y el diálogo sigue en primer plano.
      let propio = false;
      const salir = () => {
        modo(false);
        if (propio && document.fullscreenElement) document.exitFullscreen().catch(()=>{});
        propio = false;
      };
      full.onclick = async () => {
        if(d.classList.contains('mt-total')) return salir();
        modo(true);
        if(!document.fullscreenElement && document.documentElement.requestFullscreen) {
          try { await document.documentElement.requestFullscreen(); propio = true;
            if(!d.open || !d.classList.contains('mt-total')) salir();
          } catch(e) { /* Safari y vistas incrustadas conservan el modo inmersivo CSS. */ }
        }
      };
      const cambio = () => { if(propio && !document.fullscreenElement){propio=false;modo(false);} };
      const fin = () => { if (d.open) d.close(); };
      // «Atrás» cierra el visor y se queda en Pintar: al abrir se apunta una entrada en el historial (misma dirección) y, al cerrar de otro modo, se retira.
      let entrada = false;
      try { history.pushState({ acabados: 1 }, ''); entrada = true; } catch (e) { }
      const atras = () => { entrada = false; fin(); };
      d.oncancel = e => { if(d.classList.contains('mt-total')){e.preventDefault();salir();} };
      d.onclose = () => {
        salir(); ro.disconnect(); clearTimeout(timer); cancelAnimationFrame(frame);
        document.removeEventListener('fullscreenchange',cambio);
        window.removeEventListener('hashchange',fin);
        window.removeEventListener('popstate',atras);
        if(fuente) fuente.close(); d.remove();
        if (entrada && history.state && history.state.acabados) { entrada = false; history.back(); }
        if (abrir.isConnected) abrir.focus();
      };
      document.addEventListener('fullscreenchange',cambio);
      window.addEventListener('hashchange',fin);
      window.addEventListener('popstate',atras);
      q('.mt-cerrar').onclick = fin;
      d.onpointermove = d.onpointerdown = despertar;
      d.onkeydown = e => { despertar();e.stopPropagation(); };
      d.querySelectorAll('.mt-zoom button').forEach((b,i)=>b.onclick=()=>{
        zoom = i===1 ? 1 : Math.max(1,Math.min(5,zoom*(i===0 ? .8 : 1.25)));mover();
      });
      canvas.onpointerdown = e => {drag=[e.clientX-x,e.clientY-y];canvas.setPointerCapture(e.pointerId);};
      canvas.onpointermove = e => { if(drag){x=e.clientX-drag[0];y=e.clientY-drag[1];mover();} };
      canvas.onlostpointercapture = () => {drag=null;};
      d.showModal(); ro.observe(vista);
      // Craquelado irregular de esmalte sobre un campo periódico de celdas de Voronoi.
      let grietas;
      function craquelado(){
        const mapa=new Int8Array(512*512);
        let s=19;
        const rnd=()=> (s=Math.imul(s,16807)>>>0)/4294967296;
        const puntos=Array.from({length:256},()=>[rnd()*32,rnd()*32]);
        for(let y=0;y<512;y++) for(let x=0;x<512;x++){
          const u=x+2*Math.sin(y*.09)+.6*Math.cos(y*.25),v=y+2*Math.cos(x*.1)+.4*Math.sin(x*.31);
          const a=Math.floor(u/32),b=Math.floor(v/32);
          let d1=Infinity,d2=Infinity;
          for(let j=b-1;j<=b+1;j++) for(let i=a-1;i<=a+1;i++){
            const p=puntos[(j&15)*16+(i&15)],r=(u-i*32-p[0])**2+(v-j*32-p[1])**2;
            if(r<d1){d2=d1;d1=r;}else if(r<d2)d2=r;
          }
          const t=Math.sqrt(d2)-Math.sqrt(d1);
          mapa[y*512+x]=t<1.1 ? -42 : t<2.1 ? 18 : 0;
        }
        return mapa;
      }
      // 4.6 · Cada pieza, su propio craquelado: se buscan las piezas (zonas del mismo color, unidas) y cada una toma el dibujo
      // de grietas desde otro sitio. Así las grietas no cruzan las juntas ni se ve que se repiten cada 512 px. El fondo
      // (una zona grande que toca el borde de la imagen) y las zonas muy pequeñas (líneas y bordes suavizados) van sin grietas.
      function regiones(){
        const w=canvas.width,h=canvas.height,n=w*h,a=base.data,lab=new Int32Array(n).fill(-1),pila=new Int32Array(n);
        const ox=[],oy=[],sin=[];let k=0,s=7;const rnd=()=>((s=Math.imul(s,48271)>>>0)%512);
        for(let p0=0;p0<n;p0++){ if(lab[p0]>=0) continue;
          const c=p0*4,r=a[c],g=a[c+1],b=a[c+2];let top=0,cuenta=0,toca=false;pila[top++]=p0;lab[p0]=k;
          while(top){const p=pila[--top];cuenta++;const x=p%w,y=(p-x)/w;if(x===0||y===0||x===w-1||y===h-1)toca=true;
            const v=[x>0?p-1:-1,x<w-1?p+1:-1,y>0?p-w:-1,y<h-1?p+w:-1];
            for(const q2 of v){ if(q2<0||lab[q2]>=0) continue; const d=q2*4; if(a[d]===r&&a[d+1]===g&&a[d+2]===b){lab[q2]=k;pila[top++]=q2;} } }
          ox.push(rnd());oy.push(rnd());sin.push(cuenta<64||(toca&&cuenta>n*.15)||a[c+3]===0);k++; }
        return {lab,ox,oy,sin};
      }
      // Ruido suave (sin dibujo que se repita) para las aguadas de la acuarela
      const azar2=(a,b)=>{let n=(Math.imul(a,374761393)+Math.imul(b,668265263))|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;};
      const liso=(u,v)=>{const a=Math.floor(u),b=Math.floor(v),fu=u-a,fv=v-b,su=fu*fu*(3-2*fu),sv=fv*fv*(3-2*fv),p=azar2(a,b),q2=azar2(a+1,b),r=azar2(a,b+1),s=azar2(a+1,b+1);return p+(q2-p)*su+(r-p)*sv+(p-q2-r+s)*su*sv;};
      // Lo que no depende de los mandos, una vez por acabado. campoV: relieve por píxel (×16); campoB: blanco por píxel (×1000).
      function preparar(){
        const w=canvas.width, h=canvas.height, n=w*h, paso=Math.max(1,Math.round(w/800)), l=previa;
        campoV=campoV||new Int16Array(n); campoB=campoB||new Uint8Array(n);
        if(!tipo && !grietas) grietas=craquelado();
        if(!tipo && !region) region=regiones();
        const f1=5/w, f2=13/w, f3=37/w;
        let seed=501;
        const azar=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5;
        for(let j=0,p=0;j<h;j++) {
          const veta=Math.sin(j*.14);
          for(let i=0;i<w;i++,p++){
            const r=azar(), onda=Math.sin(i*.032+j*.018)+Math.cos(j*.051-i*.009);
            // La diferencia de luminosidad entre vecinos produce un bisel en cada junta.
            const borde=i>=paso&&j>=paso&&i<w-paso&&j<h-paso ? (l[p-paso]-l[p+paso]+l[p-paso*w]-l[p+paso*w])*.42 : 0;
            let v=0, b=0;
            if(tipo===0){
              const reflejo=Math.max(0,Math.sin(i*.007+j*.011+onda*.15+r*.09));
              const z=region.lab[p], gr=region.sin[z]?0:grietas[((j+region.oy[z])&511)*512+((i+region.ox[z])&511)];
              v=borde+22*r+5*onda+gr; b=.025+.21*reflejo**14;
            } else if(tipo===1){
              const agua=(liso(i*f1,j*f1)-.5)*2.4+(liso(i*f2+7,j*f2+3)-.5)*1.2+(liso(i*f3+19,j*f3+11)-.5)*.6;
              b=.13+.055*agua; v=r*27+agua*6;
            } else if(tipo===2){
              v=r*39+veta*3;
            } else {
              v=r*20+11*Math.sin(j*.52+Math.sin(i*.023)+onda)+veta*6+borde*.4;
            }
            campoV[p]=v*16; campoB[p]=b*1000;
          }
        }
        tipoCalc=tipo;
      }
      function pintar() {
        if(!base || !d.open) return;
        if(tipo===4){ ctx.putImageData(base,0,0); return; }
        if(tipoCalc!==tipo) preparar();
        const luz=+brillo.value/100, alto=+relieve.value/1600, a=base.data, o=salida.data, n=campoV.length;
        // blanco = b0 + kb·campoB; el tono tiñe el papel y la madera
        const b0=tipo===1?luz*.18:tipo===2?luz*.17:tipo===3?luz*.12:0, kb=tipo===0?luz/1000:tipo===1?.001:0;
        const t0=tipo===3?1.04:1, t1=tipo===3?.95:tipo===2?.965:1, t2=tipo===3?.86:tipo===2?.93:1;
        for(let p=0,t=0;p<n;p++,t+=4){
          const bl=b0+kb*campoB[p], k=1-bl, s=255*bl+campoV[p]*alto;
          o[t]=(a[t]*k+s)*t0; o[t+1]=(a[t+1]*k+s)*t1; o[t+2]=(a[t+2]*k+s)*t2; o[t+3]=a[t+3];
        }
        ctx.putImageData(salida,0,0);
      }
      const actualizar=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(pintar);};
      const recordar=()=>{ EST.acabados={t:tipo,b:+brillo.value,r:+relieve.value}; guardar(); };
      d.querySelectorAll('[data-mat]').forEach((b,i)=>b.onclick=()=>{
        q('[aria-pressed=true]').setAttribute('aria-pressed','false'); b.setAttribute('aria-pressed','true');
        tipo=i; mandos(); recordar(); actualizar();
      });
      brillo.oninput=relieve.oninput=()=>{ mandos(); actualizar(); };
      brillo.onchange=relieve.onchange=recordar;
      png.onclick=async()=>{
        png.disabled=true;
        cancelAnimationFrame(frame); pintar();
        try {
          // 4.6: con grano (cerámica, acuarela, papel, madera) en JPG de calidad alta (un PNG pesaba unos 8 MB); el color plano, en PNG
          const jpg=tipo!==4, blob=await new Promise(ok=>canvas.toBlob(ok,jpg?'image/jpeg':'image/png',.92));
          if(!blob) throw Error();
          msg.textContent=await DIBUJO.entregar(blob,'mosaicos-'+pat.id+'-'+MAT[tipo]+(jpg?'.jpg':'.png'));
        } catch(e){msg.textContent=tx('No se pudo guardar.','Could not save.');}
        finally {png.disabled=false;}
      };
      try {
        msg.textContent=tx('Preparando la imagen…','Preparing image…');
        const im=imagen();
        const blob=await DIBUJO.imagen(im.cuerpo,im.vb,{trazo:im.trazo,px:2000});
        fuente=await createImageBitmap(blob);
        if(!d.open){fuente.close();return;}
        canvas.width=fuente.width;canvas.height=fuente.height;ajustar();
        ctx.drawImage(fuente,0,0);
        base=ctx.getImageData(0,0,canvas.width,canvas.height); salida=ctx.createImageData(canvas.width,canvas.height);
        const datos=base.data;
        previa=new Uint8Array(datos.length/4);
        for(let p=0;p<previa.length;p++) previa[p]=(datos[p*4]+2*datos[p*4+1]+datos[p*4+2])/4;
        pintar();png.disabled=false;msg.textContent='';
      } catch(e){msg.textContent=tx('No se pudo abrir la vista.','Could not open preview.');}
    };
  }
/* ===== Motor común · parte 4 de 5: 4 · En papel, 1 · Tu papel y 4 · Calcar (4.0) =====
   El motor es una sola función (de la parte 1 a la 5): este archivo no se puede leer suelto. herramientas/construir.js
   junta las cinco partes, en orden, en comun/motor.js. Antes estaba todo en src/patrones/app.js (364 KB). */
  // ---------- 4 · En papel (el papel, la plantilla y las hojas A4 son del kit de dibujo) ----------
  const papelElegido = () => DIBUJO.papelElegido(EST);
  // Lados distintos del borde de la pieza (en radios), de menor a mayor
  const ladosPieza = pat => [...new Set(pat.borde.v.map((p, i) => GEO.dist(p, pat.borde.v[(i + 1) % pat.borde.v.length]).toFixed(6)))].map(Number).sort((a, b) => a - b);
  // 3.14 · En las piezas sin circunferencia (alicatados, rectangulares) no se habla de radio: se dan sus lados
  const tamTxt = (pat, R, de = 'radio de la pieza ') => { if (!COL.sinRadio) return de + cm(R); const L = ladosPieza(pat); return 'pieza de ' + (L.length > 1 ? `${cm(L[0] * R).replace(' cm', '')} × ${cm(L[L.length - 1] * R)}` : cm(L[0] * R) + ' de lado'); };
  const nombreLado = (pat, i, n) => n > 1 ? `Lado ${i ? 'largo' : 'corto'} de la pieza (${pat.pieza})` : `Lado de la pieza (${pat.pieza})`;
  // Paso horizontal (sx) y vertical (sy) de la red de la pieza, en radios: los mismos que en Teselar
  const RED = {}, red = pat => RED[pat.id] || (RED[pat.id] = piezasMosaico(pat, 1, 1));
  // Tamaño de la pieza: por el radio (cm), por el lado (cm), por las columnas que caben a lo ancho o la más grande que quepa
  const MODOS = { radio: 'Radio', lado: 'Lado', columnas: 'Columnas', hoja: 'La más grande' };
  const radioDe = pat => pat.radio || COL.radioDef || 5;
  const tamPieza = pat => { const st = PP(pat.id), t = st.tam; return t && (MODOS[t.modo] || t.modo === 'mos') ? t : { modo: 'radio', v: +st.radioMos || radioDe(pat) }; };
  function medidas(pat) { return planObra(pat) ? medidasObra(pat) : medidasPieza(pat); }
  // 3.22 · Las medidas cuando se empieza por la obra: la hoja de la obra, el corte y la pieza que sale de sus repeticiones.
  // cx, cy: dónde va el centro de la primera pieza; corte: el rectángulo del mosaico; abajo: lo que queda libre bajo el marco
  function medidasObra(pat) {
    const G = obraGeo(pat), P = { p: 'medida', o: 'v', w: G.W, h: G.H, m: G.aire };
    if (!G.ok) return { w: G.W, h: G.H, m: G.aire, R: 1, Rmax: 0, t: { modo: 'obra', v: 0 }, cabe: false, cols: 0, filas: 0, ok: false, cx: G.cx, cy: G.cy, P };
    const sl = suelto(pat), R = G.R, F = obraMarco(pat, G).fuera, Rmax = sl ? R : Math.min(G.W, G.H) / 2 / pat.vista, { sx, sy } = sl ? { sx: 1, sy: 1 } : red(pat);
    return { w: G.W, h: G.H, m: G.aire, R, Rmax, t: { modo: 'obra', v: R }, cabe: R <= Rmax + 1e-9, cols: sl ? 0 : Math.floor(2 * G.hw / (R * sx) + 1e-9), filas: sl ? 0 : Math.floor(2 * G.hh / (R * sy) + 1e-9), ok: true,
      cx: G.cx - G.c0.x * R, cy: G.cy + G.c0.y * R, P, obra: G, corte: Object.assign([G.cx - G.hw, G.cx + G.hw, G.cy - G.hh, G.cy + G.hh], { forma: G.forma || null }), abajo: G.H - F[3] };
  }
  function medidasPieza(pat) {
    const P = papelElegido(), { w, h, m } = DIBUJO.tamPapel(P), uw = Math.max(0, w - 2 * m), uh = Math.max(0, h - 2 * m);
    // Rosetón suelto: la circunferencia más grande que cabe dentro de los márgenes (con un poco de aire)
    if (suelto(pat)) { const R = Math.max(0, Math.min(uw, uh) / 2 / 1.1); return { w, h, m, R, Rmax: R, t: { modo: 'radio', v: R }, cabe: true, cols: 0, filas: 0, ok: R > 0.5, cx: w / 2, cy: h / 2, P }; }
    const Rmax = Math.min(uw, uh) / 2 / pat.vista;
    // Sin elegir nada: el radio de Samira Mian, o menos si así no cabe la pieza en el papel
    // … y si el autor no propone radio (Estrellas, alicatados), el mayor radio en medios centímetros con el que cabe un mosaico de 2 × 2
    const R22 = pat.radio ? 0 : (c => Math.min(uw / (c[1] - c[0]), uh / (c[3] - c[2])))(bloqueNxN(pat, 2).caja);
    const t = PP(pat.id).tam || PP(pat.id).radioMos ? tamPieza(pat) : { modo: 'radio', v: Math.max(0.5, pat.radio ? Math.min(radioDe(pat), Math.floor(Rmax * 2) / 2) : Math.floor(R22 * 2 + 1e-9) / 2), auto: true };
    const v = +t.v || 0, { sx, sy } = red(pat);
    // Piezas sin circunferencia de partida (alicatados): se elige por el lado, no por el radio
    if (COL.sinRadio && t.modo === 'radio') { t.modo = 'lado'; t.v = +(v * ladosPieza(pat)[0]).toFixed(2); return medidasCon(pat, t, w, h, m, uw, uh, Rmax, P, sx, sy); }
    return medidasCon(pat, t, w, h, m, uw, uh, Rmax, P, sx, sy);
  }
  function medidasCon(pat, t, w, h, m, uw, uh, Rmax, P, sx, sy) {
    const v = +t.v || 0;
    let R = t.modo === 'lado' ? v / ladosPieza(pat)[0] : t.modo === 'columnas' ? uw / (Math.max(1, Math.round(v)) * sx) : t.modo === 'hoja' ? Rmax : t.modo === 'mos' ? (c => Math.min(uw / (c[1] - c[0]), uh / (c[3] - c[2])))(bloqueNxN(pat, nDe(t)).caja) : v;
    if (!(R > 0)) R = radioDe(pat);
    R = Math.min(60, Math.max(0.3, R));
    return { w, h, m, R, Rmax, t, cabe: R <= Rmax + 1e-9, cols: Math.floor(uw / (R * sx) + 1e-9), filas: Math.floor(uh / (R * sy) + 1e-9), ok: Rmax > 0.3 && uw > 1 && uh > 1, cx: w / 2, cy: h / 2, P };
  }
  const nombrePapel = M => DIBUJO.nombrePapel(M.P, M.w, M.h);
  // 3.16 · Los alicatados se trazan en Mosaicos (index.html): se le pasa la escala elegida aquí en «Empezar»
  // (k: cm por unidad del alicatado de Mosaicos; el adaptador pasa el periodo a lado mayor 2, factor pat.cinta.k)
  function enviarTrazar(pat, M) {
    if (!COL.deMosaicos || !pat.cinta || !M || !M.ok) return;
    try { const K = 'mosaicos-papel-trazar', o = JSON.parse(localStorage.getItem(K) || '{}'), L = ladosPieza(pat).map(l => +(l * M.R).toFixed(4));   // 8.2: sin redondear antes (12,845 pasaba a 12,85 y Trazar decía 12,9 donde Empezar dice 12,8)
      const v = { k: +(M.R * pat.cinta.k).toFixed(5), p: M.P.p, o: M.P.o, w: +M.w.toFixed(1), h: +M.h.toFixed(1), l: [L[0], L[L.length - 1]] };
      if (M.obra) { v.cx = +M.cx.toFixed(1); v.cy = +M.cy.toFixed(1); }
      if (JSON.stringify(o[pat.id]) !== JSON.stringify(v)) { o[pat.id] = v; localStorage.setItem(K, JSON.stringify(o)); } } catch (e) { }
  }
  // Recorta el tramo a-b al rectángulo [x0,x1]×[y0,y1] (Liang-Barsky); null si queda fuera
  function recortar(a, b, x0, x1, y0, y1) {
    let t0 = 0, t1 = 1; const dx = b.x - a.x, dy = b.y - a.y;
    for (const [p, q] of [[-dx, a.x - x0], [dx, x1 - a.x], [-dy, a.y - y0], [dy, y1 - a.y]]) {
      if (Math.abs(p) < 1e-12) { if (q < 0) return null; continue; }
      const r = q / p; if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
    }
    return [GEO.P(a.x + dx * t0, a.y + dy * t0), GEO.P(a.x + dx * t1, a.y + dy * t1)];
  }
  // 3.24 · Lo mismo contra el corte de la obra: su caja y, si no es un rectángulo, su forma
  const recortarEn = (a, b, C) => { const r = recortar(a, b, C[0], C[1], C[2], C[3]); return !r ? [] : C.forma ? OBRAF.segmentos(r[0], r[1], C.forma) : [r]; };   // 3.26: una lista (con entrantes puede haber varios tramos)
  // Tramos del mosaico en cm sobre el papel (tinta y bordes de las piezas), dentro del margen
  // Mosaico de n × n piezas (las mismas que en Teselar), en radios y ya girado: tinta, bordes y su caja
  const BLQ = {};
  function bloqueNxN(pat, n) {
    const g = giroDe(pat), k = pat.id + '|' + n + '|' + filasRap(pat, n) + '|' + g; if (BLQ[k]) return BLQ[k];
    const { lista } = piezasMosaico(pat, n, filasRap(pat, n)), B = CARAS.bordes(pat), Mc = CARAS.copias(pat), base = CARAS.tintaDe(pat), tinta = [], bordes = [], pts = [];
    lista.forEach(t => {
      const mueve = q => girar(GEO.add(CARAS.aplica(Mc[t.k], q), t.d), g);
      base.forEach(([a, b]) => tinta.push([mueve(a), mueve(b)]));
      const bv = B[t.k].v.map(q => girar(GEO.add(q, t.d), g)); pts.push(...bv);
      bv.forEach((q, i) => bordes.push([q, bv[(i + 1) % bv.length]]));
    });
    const centros = lista.map(t => girar(GEO.add(GEO.mul(B[t.k].v.reduce((s, q) => GEO.add(s, q), GEO.P(0, 0)), 1 / B[t.k].v.length), t.d), g));
    return (BLQ[k] = { tinta, bordes, caja: cajaPts(pts), piezas: lista.length, centros });
  }
  // Dónde pinchar el compás: el centro de cada pieza del mosaico de n × n, en cm desde los bordes del papel (por filas)
  function centrosPapel(Bq, M) {
    const [a0, a1, b0, b1] = Bq.caja, mx = (a0 + a1) / 2, my = (b0 + b1) / 2, filas = [];
    for (const q of Bq.centros) { const x = M.w / 2 + (q.x - mx) * M.R, y = M.h / 2 - (q.y - my) * M.R; let f = filas.find(r => Math.abs(r.y - y) < 0.05); if (!f) filas.push(f = { y, xs: [] }); f.xs.push(x); }
    filas.sort((a, b) => a.y - b.y);
    return filas.map((f, i) => [`${i ? 'Centros' : 'Dónde pinchar el compás (centro de cada pieza)'}: a ${cm(f.y)} del borde de arriba`, f.xs.sort((a, b) => a - b).map(x => cm(x).replace(' cm', '')).join(' · ') + ' cm del borde izquierdo']);
  }
  const nDe = t => Math.max(1, Math.min(RAPIDO[RAPIDO.length - 1], Math.round(+t.v || 1)));
  // 5.7 · Zoom dinámico del tamaño de la pieza en «En papel»: escala logarítmica entre la pieza más pequeña razonable
  // (una décima de la más grande, y nunca menos de 3 mm) y la más grande que cabe entera en el papel
  const ZOOM = 1000;
  const zoomLim = M => { const hi = Math.max(0.6, M.Rmax || 0); return [Math.max(0.3, hi / 10), hi]; };
  const zoomPos = M => { const [lo, hi] = zoomLim(M), r = Math.min(hi, Math.max(lo, M.R)); return Math.round(Math.log(r / lo) / Math.log(hi / lo) * ZOOM); };
  const zoomR = (M, pos) => { const [lo, hi] = zoomLim(M); return lo * Math.pow(hi / lo, Math.min(ZOOM, Math.max(0, pos)) / ZOOM); };
  function mosaicoPapel(pat, M, Rm) {
    if (M.obra) {
      // 3.22 · La obra: el patrón sin girar, con el punto elegido en el centro de la hoja, cortado por su rectángulo; y las líneas del marco
      const G = M.obra, [x0, x1, y0, y1] = M.corte, aCm = q => GEO.P(G.cx + (q.x - G.c0.x) * Rm, G.cy - (q.y - G.c0.y) * Rm), alc = Math.hypot(G.hw, G.hh) / Rm + Math.hypot(G.c0.x, G.c0.y) + 2;
      const D = CARAS.desplazamientos(pat, alc), tinta = [], bordes = [], base = CARAS.motivo(pat), bv = CARAS.bordes(pat).flatMap(CARAS.segsDe);
      for (const d of D) {
        for (const [a, b] of base) tinta.push(...recortarEn(aCm(GEO.add(a, d)), aCm(GEO.add(b, d)), M.corte));
        for (const [a, b] of bv) bordes.push(...recortarEn(aCm(GEO.add(a, d)), aCm(GEO.add(b, d)), M.corte));
      }
      const dentroP = c => c.x > x0 + 1e-6 && c.x < x1 - 1e-6 && c.y > y0 + 1e-6 && c.y < y1 - 1e-6 && (!M.corte.forma || OBRAF.dentro(c, M.corte.forma));
      const vs = D.flatMap(d => CARAS.bordes(pat).flatMap(b => b.v.map(q => GEO.add(q, d))));
      return { tinta, bordes, marco: obraMarco(pat, G).lineas, ...guiasDe(pat, vs, alc, q => q, aCm, dentroP) };
    }
    if (M.t.modo === 'mos') {
      // Solo las n × n piezas, centradas en el papel
      const Bq = bloqueNxN(pat, nDe(M.t)), [a0, a1, b0, b1] = Bq.caja, mx = (a0 + a1) / 2, my = (b0 + b1) / 2;
      const aCm = q => GEO.P(M.w / 2 + (q.x - mx) * Rm, M.h / 2 - (q.y - my) * Rm), cm2 = ([a, b]) => [aCm(a), aCm(b)];
      const g = giroDe(pat), wx = (a1 - a0) / 2 * Rm + 1e-6, wy = (b1 - b0) / 2 * Rm + 1e-6, okB = c => Math.abs(c.x - M.w / 2) <= wx && Math.abs(c.y - M.h / 2) <= wy;
      return { tinta: Bq.tinta.map(cm2), bordes: Bq.bordes.map(cm2), ...guiasDe(pat, Bq.bordes.flatMap(r => r), Math.hypot(a1 - a0, b1 - b0) + Math.hypot(mx, my) + 2, q => girar(q, g), aCm, okB) };
    }
    const x0 = M.m, x1 = M.w - M.m, y0 = M.m, y1 = M.h - M.m, cx = M.w / 2, cy = M.h / 2;
    const g = giroDe(pat), aCm = q => { q = girar(q, g); return GEO.P(cx + q.x * Rm, cy - q.y * Rm); }, D = CARAS.desplazamientos(pat, Math.hypot(M.w, M.h) / 2 / Rm + 2);
    const tinta = [], bordes = [], base = CARAS.motivo(pat), bv = CARAS.bordes(pat).flatMap(CARAS.segsDe);
    for (const d of D) {
      for (const [a, b] of base) { const r = recortar(aCm(GEO.add(a, d)), aCm(GEO.add(b, d)), x0, x1, y0, y1); if (r) tinta.push(r); }
      for (const [a, b] of bv) { const r = recortar(aCm(GEO.add(a, d)), aCm(GEO.add(b, d)), x0, x1, y0, y1); if (r) bordes.push(r); }
    }
    const dentroP = c => c.x > x0 + 1e-6 && c.x < x1 - 1e-6 && c.y > y0 + 1e-6 && c.y < y1 - 1e-6;
    const vs = D.flatMap(d => CARAS.bordes(pat).flatMap(b => b.v.map(q => GEO.add(q, d))));
    return { tinta, bordes, ...guiasDe(pat, vs, Math.hypot(M.w, M.h) / 2 / Rm + 2, q => q, aCm, dentroP) };
  }
  // Marcas para calcar (1.15): una cruz pequeña en cada esquina de pieza y un círculo con cruz en el centro de cada roseta.
  // vs: esquinas de pieza; mapa: lo que se hace a un centro de roseta antes de pasarlo a cm; aCm: a cm del papel; ok: si un punto (en cm) va
  function guiasDe(pat, vs, alcance, mapa, aCm, ok) {
    const vistas = new Map(); vs.forEach(q => vistas.set(q.x.toFixed(4) + ',' + q.y.toFixed(4), q));
    const esquinas = [...vistas.values()].map(aCm).filter(ok), rosetas = [];
    const R = RECORTE.red(pat), n = Math.ceil(alcance / Math.min(GEO.len(R.a), GEO.len(R.b))) + 2;
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const c = aCm(mapa(GEO.add(R.c0, GEO.add(GEO.mul(R.a, i), GEO.mul(R.b, j))))); if (ok(c)) rosetas.push(c); }
    return { esquinas, rosetas };
  }
  // Dibuja las marcas para calcar (en cm del papel) con las funciones de línea y círculo que se le den
  function pintarGuias(T, linea, circulo) {
    for (const p of T.esquinas || []) { linea(p.x - 0.25, p.y, p.x + 0.25, p.y); linea(p.x, p.y - 0.25, p.x, p.y + 0.25); }
    for (const p of T.rosetas || []) { circulo(p.x, p.y, 0.22); linea(p.x - 0.4, p.y, p.x + 0.4, p.y); linea(p.x, p.y - 0.4, p.x, p.y + 0.4); }
  }
  // Distancia (en radios) del punto p a la esquina más cercana de su lado de la pieza; null si p no está en el borde
  function enBorde(pat, p) {
    if (suelto(pat)) return null;
    const v = pat.borde.v;
    for (let i = 0; i < v.length; i++) {
      const a = v[i], b = v[(i + 1) % v.length], ab = GEO.sub(b, a), L = GEO.len(ab), u = GEO.dot(GEO.sub(p, a), ab) / L / L;
      if (u < -1e-6 || u > 1 + 1e-6 || GEO.dist(p, GEO.add(a, GEO.mul(ab, u))) > 1e-5) continue;
      return Math.min(u, 1 - u) * L;
    }
    return null;
  }
  const mismo = (p, q) => GEO.dist(p, q) < 1e-6;
  const esLado = (pat, e) => e.t === 'l' && !suelto(pat) && pat.borde.v.some((a, i) => { const b = pat.borde.v[(i + 1) % pat.borde.v.length]; return (mismo(e.a, a) && mismo(e.b, b)) || (mismo(e.a, b) && mismo(e.b, a)); });
  const radiosDe = p => (p.cons || []).filter(e => e.t === 'c' || e.t === 'k').map(e => e.r);
  const lista = vs => { const s = [...new Set(vs.filter(x => x >= 0.05).sort((a, b) => a - b).map(x => x.toFixed(1).replace('.', ',')))]; return s.length ? s.join(' · ') + '\u00a0cm' : ''; };
  // Medidas en cm de un paso (paso 1 = k 0): [qué, cuánto]. Sale en Trazar y en «En papel».
  function medidasDe(pat, k, M) {
    const p = pat.pasos[k] || {}, o = [], cons = p.cons || [];
    if (k === 0) return [['Radio de la circunferencia', cm(M.R)]];
    // Abertura del compás (circunferencias, arcos y marcas de este paso)
    let antes = null; for (let j = k - 1; j >= 0 && antes === null; j--) { const r = radiosDe(pat.pasos[j]); if (r.length) antes = r[r.length - 1]; }
    [...new Set(radiosDe(p).map(r => r.toFixed(6)))].map(Number).forEach(r => o.push([Math.abs(r - (antes ?? -9)) < 1e-6 ? 'Abertura del compás (la misma)' : 'Abertura del compás', cm(r * M.R)]));
    // Lados de la pieza, si se dibujan en este paso
    const ls = cons.filter(e => esLado(pat, e)), yaLados = pat.pasos.slice(0, k).some(q => (q.cons || []).filter(e => esLado(pat, e)).length >= 2);
    if (ls.length >= 2 && !yaLados) { const L = ladosPieza(pat); L.forEach((l, i) => o.push([nombreLado(pat, i, L.length), cm(l * M.R)])); }
    // Líneas que van de lado a lado: dónde cortan los lados, medido desde la esquina más cercana
    const ds = cons.filter(e => e.t === 'l' && !esLado(pat, e)).flatMap(e => { const a = enBorde(pat, e.a), b = enBorde(pat, e.b); return a === null || b === null ? [] : [a, b]; }).map(d => d * M.R);
    const t = lista(ds); if (t) o.push(['Marcas en los lados, desde la esquina más cercana', t]);
    return o;
  }
  // El papel con la circunferencia de partida en su sitio (paso 1 de Trazar)
  function figuraPartida(M) {
    const s = 130 / Math.max(M.w, M.h), W = M.w * s, H = M.h * s, cx = M.cx * s, cy = M.cy * s, R = M.R * s, mm = M.m * s, f2 = v => +v.toFixed(1);
    return `<div class="papel-vista mt"><svg viewBox="-3 -3 ${f2(W + 6)} ${f2(H + 6)}" width="${f2(W + 6)}" height="${f2(H + 6)}" role="img" aria-label="Dónde va la circunferencia en tu papel: en el centro, con radio ${cm(M.R)}${M.cabe ? '' : '; la pieza no cabe entera'}">
      <rect width="${f2(W)}" height="${f2(H)}" fill="#fff" stroke="#8a8478"/><rect x="${f2(mm)}" y="${f2(mm)}" width="${f2(Math.max(0, W - 2 * mm))}" height="${f2(Math.max(0, H - 2 * mm))}" fill="none" stroke="#b9b2a5" stroke-dasharray="3 2"/>
      <circle cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(R)}" fill="none" stroke="#1f1d1a" stroke-width="1.2"/><path d="M${f2(cx - 4)} ${f2(cy)}h8M${f2(cx)} ${f2(cy - 4)}v8" stroke="#a8742a" stroke-width="1.2"/>
      <line x1="0" y1="${f2(cy)}" x2="${f2(cx - 5)}" y2="${f2(cy)}" stroke="#a8742a" stroke-dasharray="2 2"/><line x1="${f2(cx)}" y1="0" x2="${f2(cx)}" y2="${f2(cy - 5)}" stroke="#a8742a" stroke-dasharray="2 2"/></svg></div>`;
  }
  // Medidas rotuladas sobre el dibujo de Trazar (1.15): el radio de cada circunferencia o arco del paso, con su abertura en cm,
  // y los lados de la pieza la primera vez que se trazan. Coordenadas del dibujo (radios); el texto, en cm de tu papel.
  function rotulosMedidas(pat, k, M) {
    const p = pat.pasos[k] || {}, cons = p.cons || [], fs = 0.055 * vistaDe(pat), o = [], vistos = new Set();
    const txt = (q, t, ang) => `<text class="med" x="${f(q.x)}" y="${f(-q.y)}" style="font-size:${f(fs)}px;stroke-width:${f(fs * 0.28)}px" text-anchor="middle" dominant-baseline="middle"${ang ? ` transform="rotate(${f(ang)} ${f(q.x)} ${f(-q.y)})"` : ''}>${t}</text>`;
    let n = 0;
    cons.filter(e => e.t === 'c' || e.t === 'k').forEach(e => {
      const key = e.c.x.toFixed(4) + ',' + e.c.y.toFixed(4) + ',' + e.r.toFixed(4); if (vistos.has(key) || e.r < 0.03) return; vistos.add(key);
      // Ángulo de la raya del radio: en un arco, su mitad; en una circunferencia, a 45° (y luego girando para no taparse)
      const a = e.t === 'k' ? (e.a1 + e.a2) / 2 : 45 + 35 * n++, q = GEO.add(e.c, GEO.pol(e.r, a)), m = GEO.mul(GEO.add(e.c, q), 0.5);
      const off = GEO.pol(fs * 0.9, a + 90), ang = ((-a % 180) + 180) % 180, rot = ang > 90 ? ang - 180 : ang;
      const rk = e.r.toFixed(4), dicho = vistos.has('r' + rk); vistos.add('r' + rk);
      o.push(el(GEO.seg(e.c, q), 'med-l') + (dicho ? '' : txt(GEO.add(m, off), cm(e.r * M.R), rot)));
    });
    const ls = cons.filter(e => esLado(pat, e)), yaLados = pat.pasos.slice(0, k).some(q => (q.cons || []).filter(e => esLado(pat, e)).length >= 2);
    if (ls.length >= 2 && !yaLados) {
      const v = pat.borde.v, hechos = new Set();
      v.forEach((a, i) => {
        const b = v[(i + 1) % v.length], L = GEO.dist(a, b).toFixed(4); if (hechos.has(L)) return; hechos.add(L);
        const m = GEO.mul(GEO.add(a, b), 0.5), fuera = GEO.mul(m, 1 + 1.6 * fs / Math.max(GEO.len(m), 1e-6)), ang = Math.atan2(b.y - a.y, b.x - a.x) / GEO.R, r = ((-ang % 180) + 180) % 180;
        o.push(txt(fuera, cm(GEO.dist(a, b) * M.R), r > 90 ? r - 180 : r));
      });
    }
    return o.length ? `<g class="medidas-dib" aria-hidden="true">${o.join('')}</g>` : '';
  }
  // Tarjeta «Medidas en tu papel» de cada paso de Trazar
  function tarjetaMedidas(pat, k) {
    if (k < 0) return '';
    const M = medidas(pat); if (!M.ok) return '';
    const L = medidasDe(pat, k, M); if (!L.length) return '';
    if (k === 0) L.push(['Centro: desde el borde izquierdo', cm(M.cx)], ['Centro: desde el borde de arriba', cm(M.cy)]);
    return `<h3 style="margin-top:0">Medidas en tu papel</h3><p class="muted" style="margin:0">${nombrePapel(M)}, pieza de radio ${cm(M.R)}.</p>
      ${M.cabe ? '' : `<p class="aviso">⚠️ La pieza entera no cabe en este papel: como mucho, radio ${cm(M.Rmax)}.</p>`}
      <ul class="medidas">${L.map(([a, b]) => `<li><span>${a}</span><b${/·/.test(b) ? ' class="largo"' : ''}>${b}</b></li>`).join('')}</ul>${k === 0 ? figuraPartida(M) : ''}
      <p style="margin:8px 0 0"><a href="#e/${pat.id}/proyecto">Cambiar el papel o el tamaño de la pieza ›</a></p>`;
  }
  // Aberturas del compás de cada paso de un rosetón suelto (las circunferencias y arcos, salvo la de partida)
  function compases(pat) {
    const o = [];
    pat.pasos.forEach((p, k) => { if (k === 0) return; const rs = [...new Set((p.cons || []).concat(p.tinta || []).filter(e => e.t === 'c' || e.t === 'k').map(e => e.r.toFixed(6)))]; rs.forEach(r => o.push([k + 1, +r])); });
    return o;
  }
  // ---------- 1 · Tu papel y 4 · Calcar (3.10) ----------
  // Las dos salen de la misma pantalla de papel: «Empezar» enseña la hoja y el tamaño de la pieza (se decide antes de trazar);
  // «Calcar», las medidas, las plantillas y cómo pasar el dibujo al papel de acuarela.
  const TXT_HOJA = `<section class="tarj" data-m="proyecto"><h2 style="margin-top:0">Tu hoja de acuarela</h2>
            <p style="margin-top:0">Empieza por la hoja en la que vas a pintar. Con ella, la app calcula el tamaño de la pieza para que el mosaico quepa, y con esas medidas trazas, teselas y calcas.</p>
            <ul class="consejos-l">
              <li>Papel de acuarela de 300 g; el de grano fino (satinado) deja las líneas más limpias.</li>
              <li>Deja al menos 2 cm de margen: la cinta de carrocero que sujeta la hoja tapa 1,5 o 2 cm de cada borde.</li>
              <li>En hojas de A3 o mayores, o con aguadas grandes, el papel suelto se ondula: usa un bloc encolado por los cuatro lados o tensa la hoja. Para tensarla, mójala entera con una esponja o bajo el grifo, déjala escurrir un minuto, pégala a un tablero con cinta engomada (la de papel que se moja, no la de carrocero) por los cuatro lados y deja que seque en horizontal: al secar queda tirante y plana. Córtala del tablero cuando la obra esté terminada y seca.</li>
              <li>Para aprender, una pieza grande (${COL.sinRadio ? '6 cm de lado o más; «La más grande» da la mayor que cabe en tu hoja' : '5 cm de radio o más'}): los errores del compás se notan menos.</li>
            </ul>
            <div class="ops mt"><button class="prim" id="pp-sig">Siguiente: trazar ›</button></div>
          </section>`;
  const txtCalcar = pat => `<section class="tarj" data-m="calcar"><p id="cc-res" style="margin:0"></p><p style="margin:6px 0 0"><a href="#e/${pat.id}/proyecto">Cambiar el papel o el tamaño de la pieza ›</a></p></section>`;
  // 5.7 · Calcar: cómo vas a calcar (cada método con su plantilla y su botón), el orden para calcar con casillas y, abajo de
  // todas las pestañas, «‹ Teselar · Siguiente: pintar ›» (antes, solo en la pestaña «Al papel»)
  // 6.4 · [clave, icono, nombre, texto, acción del botón, texto del botón, plantilla que le va]. Elegir el método pone su plantilla.
  // «Papel oscuro» (nuevo): papel negro con rotulador dorado, plateado o blanco, donde ni la pantalla ni la ventana se ven a través.
  const METODOS = [
    ['pantalla', '💡', ['En la pantalla', 'On the screen'], ['Pon la hoja (papel normal o vegetal) sobre la pantalla y calca lo que se ve; mejor en un iPad, donde cabe más. La app parte el dibujo, te dice dónde casar la hoja, apaga la luz para ver lo calcado y te lleva paso a paso.', 'Lay the sheet (plain or tracing paper) on the screen and trace what you see; an iPad works best, as more fits. The app splits the drawing, tells you where to line up the sheet, turns the light off so you can see your tracing and takes you step by step.'], 'luz', ['💡 Calcar en la pantalla', '💡 Trace on the screen'], 'calcar'],
    ['ventana', '🔆', ['A contraluz', 'Against the light'], ['Imprime la plantilla «Para contraluz» (líneas negras y gruesas), pégala con cinta en una ventana con luz de día, pon encima tu hoja de acuarela y calca. Con papel de 300 g se ve poco: hazlo con mucha luz, a mediodía.', 'Print the “Against the light” template (thick black lines), tape it to a window in daylight, put your watercolour sheet on top and trace. Little shows through 300 g paper: do it in strong light, at midday.'], 'contraluz', ['📄 Plantilla para contraluz (PDF)', '📄 Against-the-light template (PDF)'], 'contraluz'],
    ['grafito', '✏️', ['Grafito por detrás', 'Graphite on the back'], ['Imprime la plantilla «Para calcar». Ennegrece el revés con un lápiz blando (2B a 4B), ponla sobre la hoja y repasa las líneas con un lápiz duro (2H).', 'Print the “For tracing” template. Blacken the back with a soft pencil (2B to 4B), lay it on the sheet and go over the lines with a hard pencil (2H).'], 'calcar', ['📄 Plantilla para calcar (PDF)', '📄 Tracing template (PDF)'], 'calcar'],
    ['transferencia', '📄', ['Papel de transferencia', 'Transfer paper'], ['Pon papel de transferencia de grafito entre la plantilla «Para calcar» y la hoja, y repasa con un lápiz duro o un punzón. No uses papel carbón de oficina: su tinta no se borra.', 'Put graphite transfer paper between the “For tracing” template and the sheet, and go over it with a hard pencil or a stylus. Do not use office carbon paper: its ink does not rub out.'], 'calcar', ['📄 Plantilla para calcar (PDF)', '📄 Tracing template (PDF)'], 'calcar'],
    ['oscuro', '★', ['Papel oscuro', 'Dark paper'], ['Para papel negro o muy oscuro (con rotulador dorado, plateado o blanco), donde ni la pantalla ni la ventana se ven a través. Frota el revés de la plantilla «Para calcar» con tiza o pastel blanco (o pon papel de transferencia blanco debajo), ponla encima y repasa con un lápiz duro. El polvo blanco que sobre se quita con un pincel seco. Con Cricut, el SVG para rotulador con un rotulador metalizado.', 'For black or very dark paper (with a gold, silver or white pen), where neither the screen nor a window shows through. Rub the back of the “For tracing” template with white chalk or pastel (or put white transfer paper underneath), lay it on top and go over it with a hard pencil. Brush off the leftover white dust with a dry brush. With a Cricut, the SVG for a pen with a metallic pen.'], 'calcar', ['📄 Plantilla para calcar (PDF)', '📄 Tracing template (PDF)'], 'calcar'],
    ['cricut', '✒️', ['Con Cricut', 'With a Cricut'], ['La máquina dibuja el mosaico con rotulador o con foil en tu postal, tarjeta o marcapáginas; luego lo pintas a mano. En la etapa «Cricut» ves cómo queda en la base y descargas el SVG con los pasos de Design Space.', 'The machine draws the pattern with a pen or foil on your postcard, card or bookmark; then you paint it by hand. In the “Cricut” stage you see it on the mat and download the SVG with the Design Space steps.'], 'cricut', ['Ir a la pestaña «Cricut» ›', 'Go to the “Cricut” tab ›'], '']];
  // 6.4 · El orden para calcar, según el método: casillas, el mapa de las zonas de tu hoja (con plantilla impresa) o las partes de la mesa de luz
  const ORD = {
    o1: ['Sujeta la hoja con cinta de carrocero (y la plantilla encima).', 'Fix the sheet with masking tape (and the template on top).'],
    o2: ['Primero, las cruces de registro y las esquinas del margen: con ellas vuelves a casar la plantilla si se mueve.', 'First the registration crosses and the margin corners: with them you can line the template up again if it moves.'],
    o3: ['Las rectas largas, con regla, para que no se tuerzan.', 'The long straight lines, with a ruler, so they stay straight.'],
    o4: SENC ? ['Repasa los cruces y compruébalo en «Más» › «Comprobar».', 'Go over the crossings and check it in “More” › “Check”.'] : ['Repasa los cruces y compruébalo en «Comprobar».', 'Check the crossings and check it in “Check”.'],
    n1: ['Frota el revés de la plantilla con tiza o pastel blanco (o pon papel de transferencia blanco debajo).', 'Rub the back of the template with white chalk or pastel (or put white transfer paper underneath).'],
    p1: ['La primera vez, ajusta la escala en «Escala y consejos» (con una regla o una tarjeta).', 'The first time, set the scale in “Scale and tips” (with a ruler or a card).'],
    p2: ['Sujeta la hoja sobre la pantalla con cinta de carrocero y bloquea los toques antes de calcar.', 'Fix the sheet on the screen with masking tape and lock touches before tracing.'],
    p3: ['Calca todo el dibujo en la pantalla.', 'Trace the whole drawing on the screen.'],
    c1: ['En la pestaña «Cricut», elige la hoja y descarga el SVG; súbelo a Design Space y comprueba que mide lo que dice la app.', 'In the “Cricut” tab, pick the sheet and download the SVG; upload it to Design Space and check it measures what the app says.'],
    c2: ['En Design Space, cambia la capa del dibujo a Rotulador (o Foil): si no, la máquina corta. Luego Adjuntar.', 'In Design Space, set the drawing layer to Pen (or Foil): otherwise the machine cuts. Then Attach.'],
    c3: ['Haz antes una prueba en papel normal.', 'Do a test on plain paper first.']};
  const ZONAS = [['z0', ['Centro', 'Centre'], ['La zona del centro: la pieza del centro y sus vecinas', 'The centre: the middle piece and its neighbours']], ['z1', ['Arriba, izquierda', 'Top left'], ['El cuarto de arriba a la izquierda', 'The top left quarter']], ['z2', ['Arriba, derecha', 'Top right'], ['El cuarto de arriba a la derecha', 'The top right quarter']], ['z3', ['Abajo, izquierda', 'Bottom left'], ['El cuarto de abajo a la izquierda', 'The bottom left quarter']], ['z4', ['Abajo, derecha', 'Bottom right'], ['El cuarto de abajo a la derecha', 'The bottom right quarter']]];
  const ordenDe = m => m === 'pantalla' ? ['p1', 'p2', 'mesa', 'o3', 'o4'] : m === 'cricut' ? ['c1', 'c2', 'c3', 'o4'] : m === 'oscuro' ? ['o1', 'n1', 'o2', 'zonas', 'o3', 'o4'] : ['o1', 'o2', 'zonas', 'o3', 'o4'];
  const txtMetodo = pat => `<section class="tarj" data-m="calcar" id="cm-metodo"><h2 style="margin-top:0">${tx('¿Cómo vas a calcar?', 'How will you trace it?')}</h2>
            <div class="ops" role="group" aria-label="${tx('Cómo vas a calcar', 'How you will trace it')}" id="cm-m">${METODOS.map(([k, ic, n]) => `<button data-v="${k}" aria-pressed="false">${ic} ${tx(...n)}</button>`).join('')}</div>
            <p id="cm-txt" style="margin:10px 0 0"></p>
            <div class="ops mt" id="cm-ops"><button class="prim" id="cm-ir"></button><button id="cm-pl">${tx('Ver y ajustar la plantilla ›', 'See and adjust the template ›')}</button></div>
            <p class="muted" id="cm-msg" role="status" style="margin:6px 0 0"></p>
          </section>
          <section class="tarj" data-m="calcar" id="ord-tarj"><h2 style="margin-top:0">${tx('Orden para calcar', 'Order for tracing')}</h2>
            <p class="muted" style="margin:0" id="ord-n" aria-live="polite"></p>
            <div id="ord-c"></div>
            <p class="muted" style="margin:8px 0 0">${tx('Al calcar, aprieta poco (el surco recoge pigmento y queda una raya oscura) y deja poco grafito: bajo la acuarela ya no se borra. Aclara lo que sobre con goma moldeable antes de pintar.', 'When tracing, press lightly (the groove catches pigment and leaves a dark line) and leave little graphite: under watercolour it no longer rubs out. Lighten what is left over with a kneaded eraser before painting.')}</p>
            <div class="aviso mt" id="ord-fin" hidden><p style="margin:0">${tx('Has terminado de calcar.', 'You have finished tracing.')}</p><div class="ops mt"><button class="prim" id="ord-ok">✓ ${tx('Hecho · Comprobar ›', 'Done · Check ›')}</button></div></div>
            <div class="ops mt"><button id="ord-borrar">${tx('Empezar de nuevo', 'Start again')}</button></div>
          </section>`;
  // 6.1 · Qué hacer con las líneas antes de pintar: [clave, nombre, nombre en inglés, cómo, cómo en inglés, cómo queda, cómo queda en inglés]
  const LINEAS_ACU = [
    ['borrar', 'Borrarlas casi del todo', 'Rub them out almost completely', 'Calca con mina HB o 2H y, antes de pintar, pasa la goma moldeable a toquecitos hasta que apenas se vean. Lo que quede, la acuarela lo fija.', 'Trace with an HB or 2H lead and, before painting, dab with a kneaded eraser until they are barely visible. Whatever remains is fixed by the watercolour.', 'queda limpio, como un azulejo', 'it looks clean, like a tile'],
    ['soluble', 'Lápiz de mina dura o soluble', 'Hard or water-soluble pencil', 'Calca con una mina dura (2H o 3H), que deja poco grafito, o con un lápiz de acuarela gris claro, que se disuelve al pintar y se pierde dentro del color.', 'Trace with a hard lead (2H or 3H), which leaves little graphite, or with a light grey watercolour pencil, which dissolves when you paint and melts into the colour.', 'las líneas casi desaparecen bajo el color', 'the lines almost vanish under the colour'],
    ['tinta', 'Pasarlas a tinta impermeable', 'Ink them in waterproof ink', 'Repasa lo calcado con un rotulador calibrado resistente al agua (0,1 a 0,3 mm), borra el lápiz y espera al menos una hora antes de pintar.', 'Go over the tracing with a waterproof fineliner (0.1 to 0.3 mm), erase the pencil and wait at least an hour before painting.', 'las líneas quedan a la vista, como un dibujo', 'the lines stay visible, like a drawing']];
  // 6.4 · Ya elegido, en una línea con «Cambiar»
  const txtLineas = () => `<section class="tarj" data-m="calcar" id="lin-acu"><h2 style="margin-top:0">${tx('Las líneas bajo la acuarela', 'The lines under the watercolour')}</h2>
            <p id="lin-acu-res" style="margin:0" hidden><span id="lin-acu-r"></span> <button id="lin-acu-c">${tx('Cambiar', 'Change')}</button></p>
            <div id="lin-acu-e"><p style="margin-top:0">${tx('Decídelo antes de calcar: el grafito se ve bajo los colores claros (sobre todo los amarillos) y, una vez pintado encima, ya no se borra.', 'Decide before tracing: graphite shows through light colours (yellows above all) and, once painted over, it can no longer be rubbed out.')}</p>
            <div class="ops" role="group" aria-label="${tx('Qué hacer con las líneas', 'What to do with the lines')}" id="lin-acu-m">${LINEAS_ACU.map(([k, a, b]) => `<button data-v="${k}" aria-pressed="false">${tx(a, b)}</button>`).join('')}</div>
            <p id="lin-acu-t" style="margin:10px 0 0"></p></div>
          </section>`;
  const TXT_NAV = () => `<div class="ops mt cc-nav" data-m="calcar"><button id="cc-ant"></button><button class="prim" id="cc-sig">${tx('Siguiente: pintar ›', 'Next: paint ›')}</button></div>`;
  // 6.4 · Medidas de control: para comprobar con la regla antes de pintar (de la caja de lo que se dibuja, en cm del papel)
  const txtControl = () => `<section class="tarj" data-m="calcar" id="ctl-tarj"><h2 style="margin-top:0">${tx('Medidas de control', 'Control measurements')}</h2>
            <p class="muted" style="margin:0">${tx('Mídelas con la regla en tu hoja calcada. Si alguna se separa más de 2 mm, repasa esa zona antes de pintar.', 'Measure them with a ruler on your traced sheet. If any is more than 2 mm off, go over that area again before painting.')}</p>
            <ul class="ord-l" id="ctl-l"></ul><p class="muted" id="ctl-n" style="margin:0"></p></section>`;
  function etapaPapel(pat, modo, H) {
    const e = $('etapa'), panel = e.querySelector('.panel');
    // Las tarjetas del papel: cada una a su etapa. 6.4: «Medidas para dibujarla» solo en Empezar (son de Trazar); en Calcar, las de control
    [['pp', 'proyecto'], ['pt', 'proyecto'], ['mp-a', 'calcar'], ['pq', 'calcar'], ['lista', 'proyecto']] /* 3.17: las medidas (y dónde va la pieza en la hoja) también en «Empezar», antes de trazar; el marcapáginas, solo en Calcar */.forEach(([id, m]) => { const x = $(id); if (x) x.closest('section').dataset.m = m; });
    panel.insertAdjacentHTML('afterbegin', txtCalcar(pat)); panel.insertAdjacentHTML('beforeend', TXT_HOJA + txtMetodo(pat) + txtLineas() + txtControl() + txtCricut(pat)); panel.insertAdjacentHTML('beforeend', TXT_NAV());
    panel.querySelectorAll('[data-m]').forEach(x => { x.hidden = x.dataset.m !== modo; });
    $('pp-sig').onclick = () => location.replace('#e/' + pat.id + '/trazar');
    const ant = suelto(pat) ? 'trazar' : 'teselar';
    $('cc-ant').textContent = '‹ ' + (ant === 'trazar' ? 'Trazar' : 'Teselar');
    $('cc-ant').onclick = () => location.replace('#e/' + pat.id + '/' + ant);
    $('cc-sig').onclick = () => { location.replace('#e/' + pat.id + '/colorear'); };
    // 6.4 · «Calcar en la pantalla», solo en la tarjeta del método (antes también arriba de la plantilla)
    { const luz = document.querySelector('.cc-luz'); if (luz) $('cm-txt').after(luz); }
    if (modo !== 'calcar') return;
    enlazarCricut(pat);   // 6.5 · la pestaña «Cricut»
    const pestana = k => { const b = document.querySelector(`[data-pp="${k}"]`); if (b) { b.click(); b.scrollIntoView && b.scrollIntoView({ block: 'nearest' }); } };
    // El método: su texto y su botón (que hace lo mismo que los de la plantilla, a través de H) y su plantilla
    const ML = METODOS;   // 6.5: también en las estrellas sueltas (su pestaña «Cricut»)
    const metodo = () => ML.find(x => x[0] === EST.metodoCalcar) || (papelDe(pat) === 'negro' && ML.find(x => x[0] === 'oscuro')) || ML[0];   // 7.0: con papel negro en Empezar, «Papel oscuro»
    const verM = () => {
      const m = metodo(), luz = document.querySelector('.cc-luz');
      $('cm-m').querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === m[0])));
      $('cm-txt').textContent = tx(...m[3]); $('cm-ir').textContent = tx(...m[5]); $('cm-ir').dataset.a = m[4];
      if (luz) luz.hidden = m[0] !== 'pantalla';
      $('cm-ir').hidden = !!luz && m[0] === 'pantalla'; $('cm-pl').hidden = m[0] === 'cricut';
    };
    $('cm-m').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; EST.metodoCalcar = b.dataset.v; guardar(); verM(); verO(); const m = metodo(); if (m[6] && H && H.elegir) H.elegir(m[6]); };
    $('cm-ir').onclick = async () => { const a = $('cm-ir').dataset.a; $('cm-msg').textContent = ''; if (a === 'cricut') { const pt = PATS.find(x => location.hash.startsWith('#e/' + x.id + '/')); if (pt) { history.replaceState(null, '', '#e/' + pt.id + '/cricut'); verEstrella(pt, 'cricut'); scrollTo(0, 0); } return; }   /* 7.0: la Cricut es su etapa */ if (H && H[a]) { const r = await H[a](); if (typeof r === 'string') $('cm-msg').textContent = r; } };
    $('cm-pl').onclick = () => pestana('plantilla');
    verM();
    // 6.1 · Las líneas bajo la acuarela: la elección se recuerda (también sale en Pintar). 6.4: ya elegida, en una línea
    let cambiarL = false;
    const verL = () => { const l = LINEAS_ACU.find(x => x[0] === EST.lineasAcu); $('lin-acu-m').querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', String(!!l && b.dataset.v === l[0]))); $('lin-acu-t').textContent = l ? `${tx(l[3], l[4])} ${tx('Así', 'This way')} ${tx(l[5], l[6])}.` : tx('Elige una de las tres: la app te la recordará al pintar.', 'Choose one of the three: the app will remind you when painting.');
      const una = !!l && !cambiarL; $('lin-acu-res').hidden = !una; $('lin-acu-e').hidden = una; if (l) $('lin-acu-r').textContent = `${tx(l[1], l[2])}: ${tx(l[5], l[6])}.`; };
    $('lin-acu-m').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; EST.lineasAcu = b.dataset.v; cambiarL = false; guardar(); verL(); $('lin-acu-c').focus(); };
    $('lin-acu-c').onclick = () => { cambiarL = true; verL(); const b = $('lin-acu-m').querySelector('[aria-pressed="true"]'); if (b) b.focus(); };
    verL();
    // El orden para calcar (por dibujo), según el método
    const st = PP(pat.id);
    const verO = () => {
      const m = metodo()[0], h = new Set(st.ordCalcar || []), M0 = medidas(pat);
      let html = '<ul class="ord-l" id="ord-l">', total = 0, hechos = 0;
      const casilla = k => { total++; if (h.has(k)) hechos++; return `<li><label class="fila"><input type="checkbox" data-o="${k}"${h.has(k) ? ' checked' : ''}> ${tx(...ORD[k])}</label></li>`; };
      for (const x of ordenDe(m)) {
        if (x === 'zonas') {
          const r = M0.ok ? `${+(M0.w).toFixed(2)} / ${+(M0.h).toFixed(2)}` : '21 / 29.7';
          html += `</ul><p style="margin:8px 0 4px">${tx('Tu hoja, por zonas: toca cada una al terminarla (primero el centro y luego los cuartos, de dentro hacia fuera).', 'Your sheet, by areas: tap each one when it is done (the centre first, then the quarters, from the inside out).')}</p>
            <div class="ord-mapa" id="ord-mapa" style="aspect-ratio:${r}" role="group" aria-label="${tx('Zonas de tu hoja', 'Areas of your sheet')}">${ZONAS.map(([k, n, l]) => `<button type="button" class="oz oz-${k}" data-o="${k}" aria-pressed="${h.has(k)}" aria-label="${esc(tx(...l))}${h.has(k) ? tx(', hecha', ', done') : ''}">${h.has(k) ? '✓ ' : ''}${tx(...n)}</button>`).join('')}</div><ul class="ord-l">`;
          total += ZONAS.length; hechos += ZONAS.filter(z => h.has(z[0])).length;
        } else if (x === 'mesa') {
          const p = H && H.progreso ? H.progreso() : null;
          if (!p || p.total <= 1) html += casilla('p3');
          else { total++; const ok = p.hechas >= p.total; if (ok) hechos++; html += `<li class="ord-mesa"><span>${ok ? '✓ ' : ''}${tx(`Partes calcadas en la pantalla: ${p.hechas} de ${p.total}`, `Parts traced on the screen: ${p.hechas} of ${p.total}`)}</span> <button type="button" id="ord-mesa">💡 ${ok ? tx('Abrir la pantalla', 'Open the screen') : tx('Seguir calcando', 'Carry on tracing')}</button></li>`; }
        } else html += casilla(x);
      }
      $('ord-c').innerHTML = html + '</ul>';
      $('ord-n').textContent = tx(`${hechos} de ${total} hechos.`, `${hechos} of ${total} done.`);
      const ph = $('pie-hecho'); $('ord-fin').hidden = !(total && hechos === total) || !!(ph ? ph.checked : st.enPapel);
    };
    const cambiar = (k, si) => { const h = new Set(st.ordCalcar || []); if (si) h.add(k); else h.delete(k); st.ordCalcar = [...h]; guardar(); verO(); };
    $('ord-c').onchange = e => { const c = e.target.closest('input[data-o]'); if (c) cambiar(c.dataset.o, c.checked); };
    $('ord-c').onclick = e => { const b = e.target.closest('button[data-o]'); if (b) { const k = b.dataset.o; cambiar(k, b.getAttribute('aria-pressed') !== 'true'); const n = $('ord-c').querySelector(`button[data-o="${k}"]`); if (n) n.focus(); return; } if (e.target.closest('#ord-mesa') && H && H.luz) H.luz(); };
    $('ord-borrar').onclick = () => { st.ordCalcar = []; guardar(); verO(); };
    // Un solo avance: al terminar el orden, «Hecho» del pie y a «Comprobar»
    $('ord-ok').onclick = () => { const ph = $('pie-hecho'); if (ph && !ph.checked) { ph.checked = true; ph.dispatchEvent(new Event('change', { bubbles: true })); } else { st.enPapel = true; guardar(); } $('ord-fin').hidden = true; pestana('comprobar'); };
    if (H) { H.refrescar = verO; H.comprobar = () => { verO(); pestana('comprobar'); }; }
    verO();
    // Medidas de control (de las líneas finales de la plantilla, en cm del papel)
    const verC = () => {
      const M = medidas(pat), L = $('ctl-l'); if (!L) return;
      const c = M.ok && H && H.caja ? H.caja() : null;
      if (!c) { L.innerHTML = `<li>${tx('El margen es demasiado grande para este papel.', 'The margin is too large for this paper.')}</li>`; return; }
      const f = v => String(Math.round(v * 10) / 10).replace('.', tx(',', '.')) + ' cm', w = c.x1 - c.x0, hh = c.y1 - c.y0, hc = new Set(st.ctlCalcar || []);
      const F = [['c1', tx('Ancho del dibujo', 'Width of the drawing'), f(w)], ['c2', tx('Alto del dibujo', 'Height of the drawing'), f(hh)], ['c3', tx('Diagonal, de esquina a esquina del dibujo', 'Diagonal, corner to corner of the drawing'), f(Math.hypot(w, hh))],
        ['c4', tx('Del borde izquierdo de la hoja al dibujo', 'From the left edge of the sheet to the drawing'), f(c.x0)], ['c5', tx('Del borde de arriba al dibujo', 'From the top edge to the drawing'), f(c.y0)], ['c6', tx('Del dibujo al borde derecho', 'From the drawing to the right edge'), f(M.w - c.x1)], ['c7', tx('Del dibujo al borde de abajo', 'From the drawing to the bottom edge'), f(M.h - c.y1)]];
      L.innerHTML = F.map(([k, a, b]) => `<li><label class="fila"><input type="checkbox" data-c="${k}"${hc.has(k) ? ' checked' : ''}> <span>${a}: <b>${b}</b></span></label></li>`).join('');
      $('ctl-n').textContent = tx(`${F.filter(x => hc.has(x[0])).length} de ${F.length} comprobadas.`, `${F.filter(x => hc.has(x[0])).length} of ${F.length} checked.`);
    };
    $('ctl-l').onchange = e => { const c = e.target.closest('[data-c]'); if (!c) return; const h = new Set(st.ctlCalcar || []); if (c.checked) h.add(c.dataset.c); else h.delete(c.dataset.c); st.ctlCalcar = [...h]; guardar(); verC(); const n = $('ctl-l').querySelector(`[data-c="${c.dataset.c}"]`); if (n) n.focus(); };
    if (H) H.control = verC;
    verC();
  }
  // 5.7 · Las plantillas principales, en una fila arriba («Para calcar», «Lámina final», «Para contraluz»); las demás, plegadas
  // en «Más plantillas». 6.4: orden nuevo de la tarjeta: plantilla principal, sus opciones (las de la plantilla elegida, el grosor
  // de la línea y el espejo), el PDF, el corrector de la impresora y, al final, «Más plantillas». «Calcar en la pantalla» va a
  // la tarjeta del método.
  const GROSOR = { fina: [0.3, 'Fina · 0,3 mm', 'Fine · 0.3 mm'], media: [0.5, 'Media · 0,5 mm', 'Medium · 0.5 mm'], gruesa: [0.8, 'Gruesa · 0,8 mm', 'Thick · 0.8 mm'] };
  const grosorCalcar = () => (GROSOR[EST.grosorCalcar] || GROSOR.media)[0];
  function plantillasPrincipales(L) {
    const pq = $('pq'), sec = pq.closest('section'), h2 = sec.querySelector('h2'), ops = $('pdf').parentElement, nota = h2.nextElementSibling;
    const extras = []; for (let x = pq.nextElementSibling; x && x !== ops; x = x.nextElementSibling) extras.push(x);
    h2.insertAdjacentHTML('afterend', `<div class="ops cc-luz"><button class="grande" id="pdf-luz">💡 ${tx('Calcar en la pantalla', 'Trace on the screen')}</button></div><div class="ops" role="group" aria-label="${tx('Plantilla', 'Template')}" id="pq-m">${L.map(([k, t]) => `<button data-v="${k}" aria-pressed="false">${t}</button>`).join('')}</div>`);
    let ult = $('pq-m'); extras.forEach(x => { ult.after(x); ult = x; });
    ult.insertAdjacentHTML('afterend', `<div id="cc-opc"><div id="gr-f"><p style="margin:12px 0 4px" id="gr-h">${tx('Grosor de la línea', 'Line thickness')}</p><div class="ops" role="group" aria-labelledby="gr-h" id="gr-l">${Object.entries(GROSOR).map(([k, [, es, en]]) => `<button data-v="${k}" aria-pressed="false">${tx(es, en)}</button>`).join('')}</div></div>
            <label class="fila mt"><input type="checkbox" id="pq-esp"> ${tx('En espejo, para los métodos que le dan la vuelta (transferencia por calor, grafito por delante)', 'Mirrored, for methods that flip it (heat transfer, graphite on the front)')}</label></div>`);
    ult = $('cc-opc'); ult.after(nota); nota.style.marginTop = '12px'; nota.after(ops);
    { let a = ops; const a4 = $('a4-nota'), ms = $('pdf-msg'); if (a4) { a.after(a4); a = a4; } if (ms) { a.after(ms); a = ms; } a.insertAdjacentHTML('afterend', txtImpresora()); }
    $('imp-f').insertAdjacentHTML('afterend', `<details class="pq-mas" id="pq-mas"><summary>${tx('Más plantillas', 'More templates')}</summary></details>`);
    $('pq-mas').appendChild(pq);
    // La vista del papel en grande (para mirar la plantilla de cerca)
    ops.insertAdjacentHTML('beforeend', `<button id="vz-abrir">🔍 ${tx('Ver la plantilla en grande', 'See the template larger')}</button>`);
    $('vz-abrir').onclick = () => verGrande();
    const verG = () => $('gr-l').querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === (GROSOR[EST.grosorCalcar] ? EST.grosorCalcar : 'media'))));
    $('gr-l').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; EST.grosorCalcar = b.dataset.v; guardar(); verG(); };
    verG();
    enlazarImpresora();
  }
  // 6.4 · El corrector de la impresora: lo que mide la raya de 5 cm impresa → el porcentaje con que imprimir
  const txtImpresora = () => `<div class="imp-f" id="imp-f"><p style="margin:12px 0 4px" id="imp-h">${tx('¿Cuánto mide la raya de 5 cm impresa?', 'How long is the printed 5 cm line?')}</p>
            <div class="ops"><button id="imp-m" aria-label="${tx('Menos', 'Less')}">−</button><input type="number" id="imp-v" inputmode="decimal" min="40" max="60" step="0.5" aria-labelledby="imp-h" style="width:6.5em"> <span>mm</span><button id="imp-p" aria-label="${tx('Más', 'More')}">+</button></div>
            <p class="muted" id="imp-t" role="status" style="margin:4px 0 0"></p></div>`;
  function enlazarImpresora() {
    const v = $('imp-v'), dec = x => String(x).replace('.', tx(',', '.'));
    const ver = () => { const mm = +EST.rayaImp || 50; v.value = mm; const p = Math.round(5000 / mm * 10) / 10;
      $('imp-t').textContent = Math.abs(mm - 50) < 0.25 ? tx('Mide 50 mm: tu impresora imprime a tamaño real.', 'It is 50 mm: your printer prints at full size.') : tx(`Mide ${dec(mm)} mm: imprime al ${dec(p)} % (en «Escala» o «Tamaño personalizado» de la ventana de imprimir). Así la plantilla sale a tamaño real.`, `It is ${dec(mm)} mm: print at ${dec(p)} % (“Scale” or “Custom size” in the print window). The template will then be full size.`); };
    const poner = mm => { if (!(mm >= 40 && mm <= 60)) return; EST.rayaImp = Math.round(mm * 2) / 2; guardar(); ver(); };
    v.onchange = () => poner(parseFloat(String(v.value).replace(',', '.')));
    $('imp-m').onclick = () => poner((+EST.rayaImp || 50) - 0.5); $('imp-p').onclick = () => poner((+EST.rayaImp || 50) + 0.5);
    ver();
  }
  // 6.4 · Un documento en espejo (de izquierda a derecha); los textos no se dan la vuelta
  function espejoDoc(doc, w) {
    const X = x => w - x, P = p => ({ x: w - p.x, y: p.y });
    return new Proxy(doc, { get(o, k) {
      if (k === 'linea') return (x1, y1, x2, y2, ...r) => o.linea(X(x1), y1, X(x2), y2, ...r);
      if (k === 'circulo') return (cx, cy, ...r) => o.circulo(X(cx), cy, ...r);
      if (k === 'relleno') return (pts, ...r) => o.relleno((pts || []).map(P), ...r);
      if (k === 'trazo') return (pts, ...r) => o.trazo((pts || []).map(P), ...r);
      if (k === 'conRecorte') return (pts, f) => o.conRecorte((pts || []).map(P), f);
      const v = o[k]; return typeof v === 'function' ? v.bind(o) : v;
    } });
  }
  // 6.4 · Los alicatados en la mesa de luz paso a paso: las rectas por direcciones (para calcarlas con la regla sin girarla)
  function familiasDir(segs) {
    const F = new Map(); let tot = 0;
    for (const [a, b] of segs) { const L = Math.hypot(b.x - a.x, b.y - a.y); if (L < 1e-6) continue; tot += L; let g = Math.atan2(-(b.y - a.y), b.x - a.x) * 180 / Math.PI; g = ((g % 180) + 180) % 180; const k = Math.round(g / 3) % 60; const f = F.get(k) || { a: 0, L: 0, s: [] }; f.a += g * L; f.L += L; f.s.push([a, b]); F.set(k, f); }
    // Juntar las familias vecinas (3° de diferencia) y quedarse con las que pesan
    const ks = [...F.keys()].sort((x, y) => x - y), G = [];
    for (const k of ks) { const f = F.get(k), u = G[G.length - 1]; if (u && k - u.k <= 1) { u.a += f.a; u.L += f.L; u.s.push(...f.s); u.k = k; } else G.push({ k, a: f.a, L: f.L, s: f.s.slice() }); }
    if (G.length > 1 && G[0].k === 0 && G[G.length - 1].k >= 59) { const u = G.pop(), f = G[0]; f.a += u.a - 180 * u.L; f.L += u.L; f.s.push(...u.s); }
    const pesan = G.filter(f => f.L >= tot * 0.08), resto = G.filter(f => f.L < tot * 0.08);
    const R = pesan.map(f => ({ ang: ((f.a / f.L) % 180 + 180) % 180, s: f.s, L: f.L })).sort((x, y) => y.L - x.L);
    if (resto.length) R.push({ ang: null, s: resto.flatMap(f => f.s), L: 0 });
    return R.length >= 2 && R.length <= 7 ? R : null;
  }
  const nombreDir = a => a === null ? tx('las demás líneas', 'the other lines') : (a < 3 || a > 177) ? tx('las rectas horizontales de la hoja', 'the horizontal lines of the sheet') : Math.abs(a - 90) < 3 ? tx('las rectas verticales de la hoja', 'the vertical lines of the sheet') : tx(`las rectas inclinadas a ${Math.round(a)}°`, `the lines slanted at ${Math.round(a)}°`);
  function verGrande() {
    const svg = $('vista') && $('vista').querySelector('svg'); if (!svg) return;
    const ant = document.activeElement, cap = document.createElement('div');
    cap.className = 'vz'; cap.setAttribute('role', 'dialog'); cap.setAttribute('aria-modal', 'true'); cap.setAttribute('aria-label', tx('La plantilla en grande', 'The template, larger'));
    cap.innerHTML = `<div class="vz-b"><button type="button" id="vz-x">✕ ${tx('Cerrar', 'Close')}</button><button type="button" id="vz-m" aria-label="${tx('Más pequeña', 'Smaller')}">−</button><span id="vz-v" aria-live="polite"></span><button type="button" id="vz-p" aria-label="${tx('Más grande', 'Larger')}">+</button></div><div class="vz-z" id="vz-z" tabindex="0"></div>`;
    document.body.appendChild(cap); document.documentElement.classList.add('ml-abierta');
    const c = svg.cloneNode(true); c.removeAttribute('width'); c.removeAttribute('height'); c.removeAttribute('id'); cap.querySelector('#vz-z').appendChild(c);
    let z = 1; const poner = () => { c.style.width = (z * 100) + '%'; cap.querySelector('#vz-v').textContent = `× ${z}`; };
    cap.querySelector('#vz-m').onclick = () => { z = Math.max(1, z - 1); poner(); }; cap.querySelector('#vz-p').onclick = () => { z = Math.min(6, z + 1); poner(); };
    const cerrar = () => { document.removeEventListener('keydown', tecla, true); cap.remove(); document.documentElement.classList.remove('ml-abierta'); if (ant && ant.focus) ant.focus(); };
    const tecla = e => { if (e.key === 'Escape') { e.preventDefault(); cerrar(); } else if (e.key === '+' || e.key === '=') { z = Math.min(6, z + 1); poner(); } else if (e.key === '-') { z = Math.max(1, z - 1); poner(); } };
    cap.querySelector('#vz-x').onclick = cerrar; document.addEventListener('keydown', tecla, true);
    poner(); cap.querySelector('#vz-x').focus();
  }
  // 5.7 · Cruces de registro en el margen (cada 5 cm) y escuadras en las esquinas del margen: para casar la plantilla con la hoja
  function registro(doc, M) {
    if (M.m < 0.8 || doc.caja) return;   // 6.4: en la mesa de luz no (tiene sus cruces y así la zona del dibujo no crece hasta el margen)
    const c = (x, y) => { doc.linea(x - 0.35, y, x + 0.35, y, 0, 0.3); doc.linea(x, y - 0.35, x, y + 0.35, 0, 0.3); }, mm = M.m / 2;
    for (let x = 5; x < M.w - 1; x += 5) { c(x, mm); c(x, M.h - mm); }
    for (let y = 5; y < M.h - 1; y += 5) { c(mm, y); c(M.w - mm, y); }
    const L = 0.8, e = 0.15;
    for (const [x, y, a, b] of [[M.m, M.m, 1, 1], [M.w - M.m, M.m, -1, 1], [M.w - M.m, M.h - M.m, -1, -1], [M.m, M.h - M.m, 1, -1]]) { doc.linea(x - a * e, y - b * e, x - a * e + a * L, y - b * e, 0, 0.35); doc.linea(x - a * e, y - b * e, x - a * e, y - b * e + b * L, 0, 0.35); }
  }
  // 5.7 · Para la mesa de luz paso a paso: dónde va cada copia de la pieza en el papel (cm) y el rectángulo que la recorta
  function copiasPapel(pat, M, hoja) {
    const X = (cx, cy) => q => GEO.P(cx + q.x * M.R, cy - q.y * M.R);
    if (!hoja || suelto(pat) || !pat.rep) return { f: [X(M.cx, M.cy)], clip: [M.m, M.m, M.w - M.m, M.h - M.m] };
    const Mc = CARAS.copias(pat), f = [];
    if (M.obra) {
      const G = M.obra, Rm = M.R, aCm = q => GEO.P(G.cx + (q.x - G.c0.x) * Rm, G.cy - (q.y - G.c0.y) * Rm), alc = Math.hypot(G.hw, G.hh) / Rm + Math.hypot(G.c0.x, G.c0.y) + 2;
      for (const d of CARAS.desplazamientos(pat, alc)) for (const m of Mc) f.push(q => aCm(GEO.add(CARAS.aplica(m, q), d)));
      return { f, clip: [M.corte[0], M.corte[2], M.corte[1], M.corte[3]] };
    }
    const g = giroDe(pat);
    if (M.t.modo === 'mos') {
      const n = nDe(M.t), Bq = bloqueNxN(pat, n), [a0, a1, b0, b1] = Bq.caja, mx = (a0 + a1) / 2, my = (b0 + b1) / 2, aCm = q => GEO.P(M.w / 2 + (q.x - mx) * M.R, M.h / 2 - (q.y - my) * M.R);
      for (const t of piezasMosaico(pat, n, filasRap(pat, n)).lista) f.push(q => aCm(girar(GEO.add(CARAS.aplica(Mc[t.k], q), t.d), g)));
      return { f, clip: [M.m, M.m, M.w - M.m, M.h - M.m] };
    }
    const cx = M.w / 2, cy = M.h / 2, aCm = q => { q = girar(q, g); return GEO.P(cx + q.x * M.R, cy - q.y * M.R); };
    for (const d of CARAS.desplazamientos(pat, Math.hypot(M.w, M.h) / 2 / M.R + 2)) for (const m of Mc) f.push(q => aCm(GEO.add(CARAS.aplica(m, q), d)));
    return { f, clip: [M.m, M.m, M.w - M.m, M.h - M.m] };
  }
  // Un documento que recorta lo que se dibuja a un rectángulo (las circunferencias que se salen, a trozos)
  function docRecortado(doc, [x0, y0, x1, y1]) {
    const lin = (a, b, g, w, r) => { const q = recortar(GEO.P(a.x, a.y), GEO.P(b.x, b.y), x0, x1, y0, y1); if (q) doc.linea(q[0].x, q[0].y, q[1].x, q[1].y, g, w, r); };
    return {
      linea: (ax, ay, bx, by, g, w, r) => lin({ x: ax, y: ay }, { x: bx, y: by }, g, w, r),
      circulo: (cx, cy, rr, g, w, ra) => {
        if (cx - rr >= x0 && cx + rr <= x1 && cy - rr >= y0 && cy + rr <= y1) return doc.circulo(cx, cy, rr, g, w, ra);
        if (cx + rr < x0 || cx - rr > x1 || cy + rr < y0 || cy - rr > y1) return;
        const n = 64; for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, b = (i + 1) / n * 2 * Math.PI; lin({ x: cx + rr * Math.cos(a), y: cy + rr * Math.sin(a) }, { x: cx + rr * Math.cos(b), y: cy + rr * Math.sin(b) }, g, w, ra); }
      }
    };
  }
  // Los pasos para la mesa de luz: en el paso k, los anteriores en gris fino y el de ahora en negro; al final, solo las líneas finales
  function pasosMesa(pat, M, hoja, finales) {
    const ps = (pat.pasos || []).filter(p => (p.cons || []).some(e => e.t !== 'x') || (p.tinta || []).length);
    if (ps.length < 2) return null;
    const C = copiasPapel(pat, M, hoja);
    const titulo = (p, i) => { const t = String(p.txt || '').split(/(?<=\.)\s/)[0]; return tx(`Paso ${i + 1}`, `Step ${i + 1}`) + (t ? ': ' + (t.length > 90 ? t.slice(0, 88) + '…' : t) : ''); };
    const titulos = ps.map(titulo).concat([tx('Las líneas finales', 'The final lines')]);
    const dibujar = (doc, k, est) => {
      if (k >= ps.length) return finales(doc);
      const D = docRecortado(doc, C.clip), ok = f => { const c = f(GEO.P(0, 0)); return c.x > C.clip[0] - 3 * M.R && c.x < C.clip[2] + 3 * M.R && c.y > C.clip[1] - 3 * M.R && c.y < C.clip[3] + 3 * M.R; };
      const F = C.f.filter(ok);
      const poner = (e, g, w) => F.forEach(f => DIBUJO.poner(D, e, q => f(q).x, q => f(q).y, M.R, g, w));
      if (doc.estilo) doc.estilo({ grueso: 1, negro: false });
      for (let j = 0; j < k; j++) [...(ps[j].cons || []), ...(ps[j].tinta || [])].forEach(e => poner(e, 0.62, 0.2));
      if (doc.estilo) doc.estilo(est);
      (ps[k].cons || []).forEach(e => poner(e, 0, 0.3)); (ps[k].tinta || []).forEach(e => poner(e, 0, 0.45));
    };
    return { titulos, dibujar };
  }

  // El resumen de arriba en «Calcar»: el papel y el tamaño elegidos en «Empezar»
  function resumenCalcar(pat, M) {
    if (!$('cc-res')) return;
    $('cc-res').innerHTML = M.ok ? `<b>${DIBUJO.nombrePapel(M.P, M.w, M.h).replace(/^./, c => c.toUpperCase())}</b>, margen ${cm(M.m)} · ${COL.sinRadio ? tamTxt(pat, M.R) : (suelto(pat) ? 'circunferencia de ' : 'pieza de ') + cm(M.R) + ' de radio'}` : 'El margen es demasiado grande para este papel.';
  }
  function cintaEnPapel(doc, { borde, cintas }, ancho, { cx, cy, R }, lazo = true) {
    const puntos = ps => ps.map(p => GEO.P(cx + p.x * R, cy - p.y * R));
    const limite = puntos(borde.v), ejes = cintas.map(c => puntos(ejeDe(c, ancho)));
    const mm = ancho * R * 10, gris = lazo ? .1 : .55;
    doc.conRecorte(limite, () => {
      ejes.forEach(e => doc.trazo(e, gris, mm));
      ejes.forEach(e => doc.trazo(e, 1, mm * INTERIOR_CINTA));
      if (lazo) for (const [a, b] of puentesCinta(cintas, ancho)) {
        doc.trazo(puntos(a), gris, mm);
        doc.trazo(puntos(b), 1, mm * INTERIOR_CINTA);
      }
    });
    doc.trazo([...limite, limite[0]], gris, .25);
  }
  // En papel de un rosetón suelto: la circunferencia de partida centrada, la más grande que cabe (como en Estrellas)
  // 6.6 · Los papeles de la Cricut, en «Empezar» (antes, la pestaña Cricut tenía sus propios formatos y su propio mosaico):
  // ponen tu papel a esa medida, con su margen, y todas las etapas (también la Cricut) parten de él
  const PAPELES_CRI = [['postal', 10.5, 14.8, 0.8, ['Postal 10,5 × 14,8', 'Postcard 10.5 × 14.8']], ['tarjeta', 10.8, 13.9, 0.8, ['Tarjeta 10,8 × 13,9', 'Card 10.8 × 13.9']], ['marca', 6, 20, 0.5, ['Marcapáginas 6 × 20', 'Bookmark 6 × 20']]];
  const ponerPapelCricut = (k, alCambiar) => { const c = PAPELES_CRI.find(x => x[0] === k); if (!c) return; EST.papel = Object.assign(papelElegido(), { p: 'medida', o: 'v', w: c[1], h: c[2], m: c[3] }); guardar();
    for (const [id, v] of [['pw', c[1]], ['ph', c[2]], ['pm', c[3]]]) if ($(id)) $(id).value = v; if (alCambiar) alCambiar(); };
  function papelesCricut(alCambiar) {
    const pp = $('pp'), sec = pp && pp.closest('section'); if (!sec || $('pp-cri')) return;
    sec.insertAdjacentHTML('beforeend', `<p style="margin:12px 0 4px" id="pp-cri-l">${tx('Para la Cricut', 'For the Cricut')}</p><div class="ops" role="group" aria-labelledby="pp-cri-l" id="pp-cri">${PAPELES_CRI.map(([k, , , , n]) => `<button type="button" data-cri="${k}">${tx(...n)}</button>`).join('')}</div>`);
    $('pp-cri').onclick = e => { const b = e.target.closest('[data-cri]'); if (b) ponerPapelCricut(b.dataset.cri, alCambiar); };
  }
  const marcarPapelesCricut = Q => { const P = $('pp-cri'); if (!P) return; P.querySelectorAll('[data-cri]').forEach(b => { const c = PAPELES_CRI.find(x => x[0] === b.dataset.cri); b.setAttribute('aria-pressed', String(Q.p === 'medida' && Math.abs(+Q.w - c[1]) < 1e-6 && Math.abs(+Q.h - c[2]) < 1e-6)); }); };
  function papelSuelto(pat, modo) {
    const st = PP(pat.id);
    const plantillas = [['inicio', 'Circunferencia dividida (paso 1)'], ['lapiz', 'Todas las líneas de lápiz'], ['dibujo', 'Dibujo terminado en gris'], ['numerada', 'Numerada para pintar'], ['contraluz', tx('Para contraluz', 'Against the light')]];
    if (pat.cintaTrazado && !pat.rep) plantillas.push(['cinta', 'Cinta entrelazada']);
    $('etapa').innerHTML = `
      <div class="cz">
        <div class="panel" style="order:2">
          ${DIBUJO.tarjetaPapel('')}
          <section class="tarj"><h2 style="margin-top:0">Medidas para dibujarla</h2><ul class="medidas" id="lista"></ul></section>
          ${DIBUJO.tarjetaPlantilla(plantillas, '', (pat.cintaTrazado && !pat.rep ? controlAnchoCinta() : '') + '<p class="muted" id="pnum" style="margin:8px 0 0" hidden></p><ul class="orden-pintar" id="pnum-ley" hidden></ul>' + '<label class="fila mt" id="pnum-g" hidden><input type="checkbox" id="pnum-gris"> En grises: cada pieza con la claridad de su color (para ver el claro y el oscuro)</label><div id="pnum-j" class="mt" hidden><p style="margin:0 0 4px" id="pnum-j-h">Junta entre piezas</p><div class="ops" role="group" aria-labelledby="pnum-j-h" id="pnum-junta"><button data-j="0">Sin junta</button><button data-j="0.5">0,5 mm</button><button data-j="1">1 mm</button></div><p class="muted" style="margin:4px 0 0">Cada pieza se dibuja un poco hacia dentro: entre dos piezas queda una tira de papel blanco, como la llaga del alicatado, y una pieza húmeda no se corre a la de al lado.</p></div>')}
        </div>
        <div class="lienzo fijo" style="order:1"><div class="papel-vista" id="vista"></div></div>
      </div>`;
    plantillasPrincipales([['dibujo', tx('Para calcar', 'For tracing')], ['contraluz', tx('Para contraluz', 'Against the light')]]);
    const H = {};
    etapaPapel(pat, modo, H);
    const queDe = () => plantillas.some(([v]) => v === st.plantilla) ? st.plantilla : pat.cintaTrazado && !pat.rep && st.acabado === 'lazo' ? 'cinta' : 'dibujo';
    let que = queDe(), cinta;   // 5.7: de partida, «Para calcar» (antes, la circunferencia dividida)
    repintarEmpezar = modo === 'proyecto' ? () => { que = queDe(); pintar(); } : null;   // 6.6.1: al elegir alicatado o lazo en Empezar
    $('pq-m').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { que = st.plantilla = b.dataset.v; guardar(); pintar(); } };
    const anchoCinta = pat.cintaTrazado && !pat.rep && enlazarAnchoCinta(st, pintar);
    const ancho = () => anchoCinta.valueAsNumber / 100;
    const lazoN = () => conLazoPapel(pat, true);   // 8.2.2: la numerada, con la cinta
    const geometriaCinta = () => cinta ||= pat.cintaTrazado(CARAS.calcular(pat).caras);
    $('hecho').checked = !!st.enPapel; $('hecho').onchange = e => { st.enPapel = e.target.checked; guardar(); };
    DIBUJO.enlazarPapel(EST, guardar, () => pintar());
    papelesCricut(() => pintar());
    $('pnum-gris').checked = !!EST.numGris; $('pnum-gris').onchange = e => { EST.numGris = e.target.checked; guardar(); pintar(); }; $('pnum-junta').onclick = e => { const b = e.target.closest('[data-j]'); if (!b) return; EST.junta = +b.dataset.j; guardar(); pintar(); };
    $('pq').onclick = e => { const b = e.target.closest('button'); if (b) { que = st.plantilla = b.dataset.v; guardar(); pintar(); } };
    function pintar() {
      if (!$('pq-m') || !$('vista')) return;   // 6.4: si ya se ha cambiado de página, nada
      const M = medidas(pat), Q = M.P, ok = M.ok;
      DIBUJO.pintarPapel(Q); marcarPapelesCricut(Q); resumenCalcar(pat, M);
      $('pq').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === que)); numeradaUI(pat, M, que);
      $('pq-m').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === que))); if (!['dibujo', 'contraluz'].includes(que)) $('pq-mas').open = true;
      $('gr-f').hidden = !['dibujo', 'contraluz'].includes(que);
      if (anchoCinta) {
        $('ancho-cinta').hidden = que !== 'cinta';
        if (que === 'cinta') mostrarAnchoCinta(anchoCinta, M);
      }
      const filas = [['Papel', `${cm(M.w).replace(' cm', '')} × ${cm(M.h)}`], ['Radio de la circunferencia de partida', cm(M.R)], ['Centro: desde el borde izquierdo', cm(M.cx)], ['Centro: desde el borde de arriba', cm(M.cy)],
        ...(pat.marco === 'hexagono' ? [['Lado del hexágono del borde (igual al radio)', cm(M.R)]] : []), ...compases(pat).map(([k, r]) => [`Paso ${k}: abertura del compás`, cm(r * M.R)])];
      $('lista').innerHTML = ok ? filas.map(([a, b]) => `<li><span>${a}</span><b>${b}</b></li>`).join('') : '<li>El margen es demasiado grande para este papel.</li>';
      $('pdf').disabled = !ok; DIBUJO.avisoA4(M, ok);
      const esCinta = que === 'cinta';
      const g = !ok ? '' : esCinta ? dibujarCinta(geometriaCinta(), ancho(), true, true) : (que === 'numerada' && (lazoN() || juntaCm()) && numerosPapel(pat, M).nums.length ? '' : capasPapel(pat, que === 'numerada' ? 'dibujo' : que));
      const vista = esCinta ? tx(`Plantilla de cinta entrelazada, ancho ${medidaCinta(ancho(), M.R)}`, `Interlaced band template, ${medidaCinta(ancho(), M.R)} wide`) : `Vista del papel ${Q.p === 'medida' ? 'a medida' : Q.p} y la circunferencia de partida de radio ${cm(M.R)}`;
      $('vista').innerHTML = DIBUJO.vistaPapel(M, vista, s => !ok ? '' :
        (que === 'numerada' ? (N0 => rellenosVista(N0, s) + (lazoN() ? rectasVista(lineasLazo(pat, M), s) : juntaVista(N0, s)) + `<g font-family="sans-serif" text-anchor="middle" dominant-baseline="central" fill="#1f1d1a">${N0.nums.map(q => numVista(q, s)).join('')}</g>`)(numerosPapel(pat, M, lazoN())) : '') +
        (M.obra ? ((L4) => L4.length ? `<path d="${L4.map(([a, b, c, d]) => `M${(a * s).toFixed(2)} ${(b * s).toFixed(2)}L${(c * s).toFixed(2)} ${(d * s).toFixed(2)}`).join('')}" fill="none" stroke="#1f1d1a" stroke-width="1"/>` : '')(obraMarco(pat, M.obra).lineas) : '') +
        `<g transform="translate(${M.cx * s} ${M.cy * s}) scale(${M.R * s})" style="--d-cons:#a39d91;--d-tinta:#1f1d1a;--d-fondo:#fff" class="dib">${g}</g>` +
        (esCinta ? '' : `<path d="M${M.cx * s - 4} ${M.cy * s}h8M${M.cx * s} ${M.cy * s - 4}v8" stroke="#a8742a" stroke-width="1.2"/>` + DIBUJO.radioEnVista(M.cx * s, M.cy * s, M.R * s, `R ${cm(M.R)}`)));
    }
    const dibujar = (doc, M) => {
      const ps = pat.pasos, X = p => M.cx + p.x * M.R, Y = p => M.cy - p.y * M.R, poner = (e, g, w) => DIBUJO.poner(doc, e, X, Y, M.R, g, w);
      if (que === 'inicio') (ps[0].cons || []).forEach(e => poner(e, 0.45, 0.25));
      else if (que === 'lapiz') ps.forEach(p => (p.cons || []).forEach(e => poner(e, 0.6, 0.2)));
      else if (que === 'numerada') { const N = numerosPapel(pat, M, lazoN()); rellenosPDF(doc, N); if (lazoN()) lazoAlDoc(doc, pat, M, EST.numGris ? 0.1 : 0.55, 0.2); else if (!juntaPDF(doc, N)) ps.forEach(p => (p.tinta || []).forEach(e => poner(e, EST.numGris ? 0.1 : 0.55, 0.2))); N.nums.forEach(q => doc.texto(q.x - 0.0098 * q.pt * String(q.n).length, q.y + 0.0123 * q.pt, String(q.n), q.pt, numG(q))); leyendaPDF(doc, M, N.ley); return; }
      else if (que === 'cinta') cintaEnPapel(doc, geometriaCinta(), ancho(), M);
      else if (que === 'contraluz') { ps.forEach(p => (p.tinta || []).forEach(e => poner(e, 0, grosorCalcar() + 0.1))); registro(doc, M); }
      else if (que === 'dibujo') { (ps[0].cons || []).forEach(e => poner(e, 0.8, 0.15)); ps.forEach(p => (p.tinta || []).forEach(e => poner(e, 0, grosorCalcar()))); registro(doc, M); }   // 6.4: «Para calcar», en negro y con cruces de registro
      else { (ps[0].cons || []).forEach(e => poner(e, 0.8, 0.15)); ps.forEach(p => (p.tinta || []).forEach(e => poner(e, 0.6, 0.35))); }
      if (que !== 'cinta') { doc.linea(M.cx - 0.3, M.cy, M.cx + 0.3, M.cy, 0, 0.3); doc.linea(M.cx, M.cy - 0.3, M.cx, M.cy + 0.3, 0, 0.3); }
      // 3.23 · La estrella suelta de una obra: también el marco elegido en «Empezar»
      if (M.obra) marcoAlPDF(doc, pat, M.obra, 0.35, 0.3);
    };
    const titulo = M => que === 'cinta' ? `${pat.nombre} · Cinta entrelazada · ${medidaCinta(ancho(), M.R)}` : `${pat.nombre}${que === 'contraluz' ? tx(' · para contraluz', ' · against the light') : ''} · radio ${cm(M.R)} · ${COL.credito(pat)}`;
    const nombre = M => `estrella-${pat.id}-${que === 'cinta' ? 'cinta-' : que === 'contraluz' ? 'contraluz-' : ''}${M.P.p}`;
    const dib = M => doc => dibujar(st.espejo ? espejoDoc(doc, M.w) : doc, M), esp = () => st.espejo ? '-espejo' : '';   // 6.4: en espejo si se pide
    $('pdf').onclick = async () => { const M = medidas(pat); $('pdf-msg').textContent = await DIBUJO.entregar(DIBUJO.pdfPapel(M, dib(M), titulo(M)), `${nombre(M)}${esp()}.pdf`); };
    $('pdf-a4').onclick = async () => { const M = medidas(pat); $('pdf-msg').textContent = await DIBUJO.entregar(DIBUJO.pdfA4(M, dib(M), titulo(M)), `${nombre(M)}-hojas-A4${esp()}.pdf`); };
    $('pq-esp').checked = !!st.espejo; $('pq-esp').onchange = e => { st.espejo = e.target.checked; guardar(); };
    // 3.42 · También en los rosetones sueltos: calcar en la pantalla y la hoja de práctica
    $('pdf').parentElement.insertAdjacentHTML('beforeend', `<button id="pdf-pr">✏️ ${tx('Hoja de práctica (A4)', 'Practice sheet (A4)')}</button>`);
    // 5.7 · La mesa de luz: con «Solo las líneas finales» y paso a paso (de las líneas de construcción a las finales)
    const finalesS = (d, M) => { pat.pasos.forEach(p => (p.tinta || []).forEach(e => DIBUJO.poner(d, e, q => M.cx + q.x * M.R, q => M.cy - q.y * M.R, M.R, 0, 0.45))); if (M.obra) marcoAlPDF(d, pat, M.obra, 0.35, 0.3); };
    const luz = () => { const M = medidas(pat); if (!M.ok) return; const fin = d => finalesS(d, M); TERMINAR.mesaLuz({ id: idMesa(M), titulo: titulo(M), w: M.w, h: M.h, dibujar: d => dibujar(d, M), finales: que === 'cinta' ? null : fin, pasos: que === 'cinta' ? null : pasosMesa(pat, M, false, fin), alCerrar: () => H.refrescar && H.refrescar(), alTerminar: () => H.comprobar && H.comprobar() }); };
    const idMesa = M => `${pat.id}-${que}-${M.P.p}`;
    H.progreso = () => { const M = medidas(pat); return M.ok ? TERMINAR.progreso(idMesa(M)) : null; };
    H.caja = () => { const M = medidas(pat); if (!M.ok) return null; const d = TERMINAR.docSVG(M.w, M.h); finalesS(d, M); return d.caja(); };
    H.elegir = v => { const q = v === 'contraluz' ? 'contraluz' : 'dibujo'; if (que === q) return; que = st.plantilla = q; guardar(); pintar(); };
    $('pdf-luz').onclick = luz;
    H.luz = luz;
    H.contraluz = async () => { que = st.plantilla = 'contraluz'; guardar(); pintar(); const M = medidas(pat); if (!M.ok) return tx('El margen es demasiado grande para este papel.', 'The margin is too large for this paper.'); return DIBUJO.entregar(DIBUJO.pdfPapel(M, dib(M), titulo(M)), `${nombre(M)}${esp()}.pdf`); };
    H.calcar = async () => { que = st.plantilla = 'dibujo'; guardar(); pintar(); const M = medidas(pat); if (!M.ok) return tx('El margen es demasiado grande para este papel.', 'The margin is too large for this paper.'); return DIBUJO.entregar(DIBUJO.pdfPapel(M, dib(M), titulo(M)), `${nombre(M)}${esp()}.pdf`); };
    $('pdf-pr').onclick = async () => {
      const esCinta = que === 'cinta';
      const hoja = esCinta ? practicaCinta(pat, geometriaCinta(), ancho()) : hojaPractica(pat);
      $('pdf-msg').textContent = await DIBUJO.entregar(hoja, `practica-${pat.id}${esCinta ? '-cinta' : ''}.pdf`);
    };
    pintar();
    if (H.refrescar) H.refrescar(); if (H.control) H.control();
    if (modo !== 'proyecto' && typeof COMPARAR !== 'undefined') { const pn = $('etapa').querySelector('.panel') || $('etapa'); pn.insertAdjacentHTML('beforeend', COMPARAR.tarjeta());
      COMPARAR.enlazar({ get w() { return medidas(pat).w; }, get h() { return medidas(pat).h; }, segs: () => { const M = medidas(pat), X = q => GEO.P(M.cx + q.x * M.R, M.cy - q.y * M.R); return pat.pasos.flatMap(p => (p.tinta || []).flatMap(e => CARAS.segsDe(e))).map(([a, b]) => [X(a), X(b)]); } }); }
  }
  // 6.6.1 · El lazo en la vista de «Empezar». Al elegir «Lazo» en «¿Cómo la quieres terminar?», la hoja enseña la cinta
  // entrelazada sobre tu papel, con el mismo margen, tamaño y giro (antes, siempre las líneas del alicatado, y sin repintar).
  // Alicatados de cinta doble: lo que dibuja la Cricut (los dos bordes de la cinta, entrelazados). Mosaicos con cintaTrazado
  // (Rosetas y losetas): la cinta de Trazar, calculada sobre las piezas de la zona de dibujo. En cm del papel o null.
  let repintarEmpezar = null;
  const lazoCache = new Map();
  // La cinta de un mosaico que se repite, calculada sobre las piezas de una caja (en radios, con el mosaico girado g grados)
  function cintaEnCaja(pat, g, x0, x1, y0, y1) {
    const clave = [pat.id, g, x0, x1, y0, y1].map(v => typeof v === 'number' ? v.toFixed(5) : v).join('|');
    let geo = lazoCache.get(clave);
    if (!geo) {
      const { caras } = CARAS.calcular(pat), D = CARAS.desplazamientos(pat, Math.hypot(x1 - x0, y1 - y0) / 2 + Math.hypot(x0 + x1, y0 + y1) / 2 + 2), piezas = [];
      for (const d of D) for (const c of caras) {
        const v = c.v.map(q => girar(GEO.add(q, d), g)), k = cajaPts(v); if (k[1] < x0 || k[0] > x1 || k[3] < y0 || k[2] > y1) continue;
        const Q = recortarPol(v.map(q => [q.x, q.y]), x0, y0, x1, y1); if (Q.length >= 3 && Math.abs(areaPol(Q)) > 1e-9) piezas.push({ v: Q.map(([x, y]) => GEO.P(x, y)) });
      }
      geo = CINTAS.cintasDe(piezas, GEO.poli([GEO.P(x0, y0), GEO.P(x1, y0), GEO.P(x1, y1), GEO.P(x0, y1)], true));
      if (lazoCache.size > 12) lazoCache.clear(); lazoCache.set(clave, geo);
    }
    return geo;
  }
  // 8.2.1 · La cinta de un mosaico que se repite y no la lleva en el libro (Rosetas y losetas) puesta en la hoja o en la obra: la
  // geometría, su ancho, dónde cae el origen (cm), y los polígonos que la recortan (cm) si no llena un rectángulo. O null
  function cintaHoja(pat, M) {
    const R = M.R, ancho = Math.max(.045, (PP(pat.id).anchoCinta ?? ANCHO_CINTA.inicial) / 100) * escalaCinta(pat);
    if (M.obra) {
      const G = M.obra, geo = cintaEnCaja(pat, 0, G.c0.x - G.hw / R, G.c0.x + G.hw / R, G.c0.y - G.hh / R, G.c0.y + G.hh / R);
      return { geo, ancho, R, cx: G.cx - G.c0.x * R, cy: G.cy + G.c0.y * R, clips: G.forma ? [G.forma.map(p => GEO.P(p.x, p.y))] : null };
    }
    const CO = cortePapel(pat, true, M); if (!CO) return null;
    // La zona de dibujo, centrada en el papel (con «n × n», solo esas piezas)
    const [x0, x1, y0, y1] = cajaPts(CO.polys.flat()), cx = M.w / 2 - (x0 + x1) / 2 * R, cy = M.h / 2 + (y0 + y1) / 2 * R;
    const area = CO.polys.reduce((t, P) => t + Math.abs(areaPol(P.map(q => [q.x, q.y]))), 0), llena = Math.abs(area - (x1 - x0) * (y1 - y0)) < 1e-6;
    return { geo: cintaEnCaja(pat, CO.g, x0, x1, y0, y1), ancho, R, cx, cy, clips: llena ? null : CO.polys.map(P => P.map(q => GEO.P(cx + q.x * R, cy - q.y * R))) };
  }
  // sueltas: también las estrellas sueltas (en su plantilla el lazo va aparte, como «Cinta entrelazada»; en la numerada y en la Cricut, no)
  const conLazoPapel = (pat, sueltas) => PP(pat.id).acabado === 'lazo' && (suelto(pat) ? !!(sueltas && pat.cintaTrazado) : cintaDoble(pat) || !!(pat.rep && pat.cintaTrazado));
  const rectasVista = (L, s, grueso = .9) => `<path class="lazo-papel" d="${L.map(([a, b, c, d]) => `M${(a * s).toFixed(2)} ${(b * s).toFixed(2)}L${(c * s).toFixed(2)} ${(d * s).toFixed(2)}`).join('')}" fill="none" stroke="#1f1d1a" stroke-linecap="round" stroke-linejoin="round" stroke-width="${grueso}"/>`;
  function lazoEnPapel(pat, M, s, grueso = .9, rectas = false) {   // rectas: solo las líneas, sin tapar lo de debajo (la numerada)
    if (!conLazoPapel(pat) || !M.ok) return null;
    if (rectas || cintaDoble(pat)) { const L = lineasLazo(pat, M); return L.length ? rectasVista(L, s, grueso) : null; }
    const C = cintaHoja(pat, M); if (!C) return null;
    const fN = v => (+v).toFixed(4);
    const cuerpo = `<g class="dib lazo-papel" transform="translate(${fN(C.cx * s)} ${fN(C.cy * s)}) scale(${fN(C.R * s)})" style="--d-cons:#a39d91;--d-tinta:#1f1d1a;--d-fondo:#fff;--d-act:#1f1d1a">${dibujarCinta(C.geo, C.ancho, true, true)}</g>`;
    if (!C.clips) return cuerpo;
    const id = 'lazo-papel-' + ++nCinta;
    return `<defs><clipPath id="${id}">${C.clips.map(P => `<polygon points="${P.map(q => fN(q.x * s) + ',' + fN(q.y * s)).join(' ')}"/>`).join('')}</clipPath></defs><g clip-path="url(#${id})">${cuerpo}</g>`;
  }
  // 8.2.2 · Los dos bordes de cada cinta como rectas sueltas (para el PDF, la mesa de luz y la Cricut, que no sabe tapar): cada borde
  // va por el centro de la línea que se ve, en ángulo vivo, y en cada cruce se quita lo que queda debajo de la otra cinta.
  // En las unidades del patrón: [[ax, ay, bx, by], …]
  const bordesCache = new WeakMap();
  function bordesCinta(geo, ancho) {
    const ya = bordesCache.get(geo); if (ya && ya.ancho === ancho) return ya.L;
    const h = ancho * (1 + INTERIOR_CINTA) / 4, L = [], P = GEO.P, sum = GEO.add, por = GEO.mul, resta = GEO.sub;
    // El trozo de a-b (en 0…1) dentro de un polígono convexo, o null
    const dentro = (a, b, K) => {
      let ar = 0; K.forEach((p, i) => { ar += GEO.crs(p, K[(i + 1) % K.length]); }); if (Math.abs(ar) < 1e-14) return null;
      const sg = Math.sign(ar), d = resta(b, a); let t0 = 0, t1 = 1;
      for (let i = 0; i < K.length; i++) { const u = resta(K[(i + 1) % K.length], K[i]), l = GEO.len(u); if (l < 1e-12) continue; const n0 = sg * GEO.crs(u, resta(a, K[i])) / l, dn = sg * GEO.crs(u, d) / l;
        if (Math.abs(dn) < 1e-12) { if (n0 < 1e-9) return null; continue; } const t = -n0 / dn; if (dn > 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t); if (t1 - t0 < 1e-9) return null; }
      return [t0, t1];
    };
    const quitar = (I, q) => I.flatMap(([u, v]) => q[1] <= u || q[0] >= v ? [[u, v]] : [...(q[0] - u > 1e-9 ? [[u, q[0]]] : []), ...(v - q[1] > 1e-9 ? [[q[1], v]] : [])]);
    const tiras = geo.cintas.map(c => {
      const E = ejeDe(c, ancho).filter((p, i, v) => !i || GEO.dist(p, v[i - 1]) > 1e-9), n = E.length - 1, S = [];
      for (let i = 0; i < n; i++) { const d = por(resta(E[i + 1], E[i]), 1 / GEO.dist(E[i], E[i + 1])); S.push({ a: E[i], b: E[i + 1], d, n: P(-d.y, d.x) }); }
      const sig = i => i + 1 < n ? i + 1 : c.cerrada ? 0 : -1, ant = i => i > 0 ? i - 1 : c.cerrada ? n - 1 : -1;
      // la esquina del borde (lado m = ±1) entre dos tramos seguidos, a h del eje de los dos
      const esq = (p, u, v, m) => { const k = 1 + GEO.dot(u.n, v.n); return k < 1e-3 ? sum(p, por(u.n, m * h)) : sum(p, por(sum(u.n, v.n), m * h / k)); };
      // lo que tapa cada tramo: su banda y la cuña de fuera del doblez del final (un poco más estrechas con mm < 1, para no quitarse a sí mismo)
      const tapa = (i, mm) => { const s = S[i], w = h * mm, B = [[sum(s.a, por(s.n, w)), sum(s.b, por(s.n, w)), sum(s.b, por(s.n, -w)), sum(s.a, por(s.n, -w))]], k = sig(i);
        if (k >= 0) { const v = S[k], g = GEO.crs(s.d, v.d); if (Math.abs(g) > 1e-6) { const m = g > 0 ? -1 : 1, e = esq(s.b, s, v, m); B.push([s.b, sum(s.b, por(s.n, m * w)), sum(s.b, por(resta(e, s.b), mm)), sum(s.b, por(v.n, m * w))]); } } return B; };
      return { c, S, n, sig, ant, esq, tapa };
    });
    // En cada cruce, quién pasa por encima
    const sobre = new Map(); geo.cintas.forEach((c, k) => c.cruces.forEach(q => { if (q.encima) sobre.set(q.p, k); }));
    const cerca = (p, s) => { const t = Math.max(0, Math.min(1, GEO.dot(resta(p, s.a), s.d) / GEO.dist(s.a, s.b))); return GEO.dist(p, sum(s.a, por(resta(s.b, s.a), t))); };
    for (const T of tiras) {
      const bajo = T.c.cruces.filter(q => !q.encima && sobre.has(q.p)).map(q => { const O = tiras[sobre.get(q.p)], sn = Math.max(.1, q.seno || 1), lim = h * Math.sqrt(2 + 2 * Math.sqrt(Math.max(0, 1 - sn * sn))) / sn + h;
        // si una cinta se cruza consigo misma, la de encima es solo el tramo que no va en la dirección de esta
        return { p: q.p, lim, K: O.S.flatMap((s, i) => cerca(q.p, s) < lim && !(O === T && Math.abs(GEO.crs(s.d, q.d)) < 1e-4) ? O.tapa(i, 1) : []) }; });
      T.S.forEach((s, i) => { const u = T.ant(i), v = T.sig(i);
        const B = bajo.filter(q => cerca(q.p, s) < q.lim);
        for (const m of [1, -1]) {
          const a = u >= 0 ? T.esq(s.a, T.S[u], s, m) : sum(s.a, por(s.n, m * h)), b = v >= 0 ? T.esq(s.b, s, T.S[v], m) : sum(s.b, por(s.n, m * h)), l = GEO.dist(a, b); if (l < 1e-9) continue;
          let I = [[0, 1]];
          // lo que cae dentro de la propia cinta (dobleces seguidos más cortos que el ancho)
          for (let k = 1, x = u, y = v; k <= 3; k++) { for (const z of [x, y]) if (z >= 0 && z !== i) for (const K of T.tapa(z, .999)) { const q = dentro(a, b, K); if (q) I = quitar(I, q); } x = x >= 0 ? T.ant(x) : -1; y = y >= 0 ? T.sig(y) : -1; }
          for (const q of B) for (const K of q.K) { const w = dentro(a, b, K); if (w && GEO.dist(q.p, sum(a, por(resta(b, a), (w[0] + w[1]) / 2))) < q.lim) I = quitar(I, w); }
          for (const [t0, t1] of I) { if ((t1 - t0) * l < h * .02) continue; const p = sum(a, por(resta(b, a), t0)), q = sum(a, por(resta(b, a), t1)); L.push([p.x, p.y, q.x, q.y]); }
        } });
    }
    bordesCache.set(geo, { ancho, L }); return L;
  }
  // La estrella suelta con su cinta: la geometría, el ancho elegido y dónde va en el papel
  const cintaSuelta = (pat, M) => { const geo = geoCinta(pat); return { geo, ancho: (PP(pat.id).anchoCinta ?? ANCHO_CINTA.inicial) / 100, R: M.R, cx: M.cx, cy: M.cy, clips: [geo.borde.v.map(p => GEO.P(M.cx + p.x * M.R, M.cy - p.y * M.R))], suelta: true }; };
  // Las rectas del lazo de la hoja, en cm: [[x1, y1, x2, y2], …], recortadas al dibujo y con su borde
  function lineasLazo(pat, M) {
    if (cintaDoble(pat)) return lineasCinta(pat, M, true);
    const C = suelto(pat) ? cintaSuelta(pat, M) : cintaHoja(pat, M); if (!C) return [];
    const X = x => C.cx + x * C.R, Y = y => C.cy - y * C.R, B = C.geo.borde.v.map(p => [X(p.x), Y(p.y)]), L = bordesCinta(C.geo, C.ancho).map(([a, b, c, d]) => [X(a), Y(b), X(c), Y(d)]);
    const antihor = v => areaPol(v) < 0 ? v.slice().reverse() : v, out = [];
    const forma = M.obra && M.corte.forma;
    if (forma) L.forEach(([a, b, c, d]) => recortarEn(GEO.P(a, b), GEO.P(c, d), M.corte).forEach(([p, q]) => out.push([p.x, p.y, q.x, q.y])));
    else { const Ks = (C.clips && !C.suelta ? C.clips.map(P => antihor(P.map(p => [p.x, p.y]))) : [antihor(B)]); L.forEach(([a, b, c, d]) => { out.push(...tramoEnPiezas([a, b], [c, d], Ks)); }); }
    if (C.suelta || (!M.obra && !C.clips)) B.forEach((p, i) => { const q = B[(i + 1) % B.length]; out.push([p[0], p[1], q[0], q[1]]); });
    return out;
  }
  // 8.2.3 · Lo que ocupa el dibujo, en polígonos (cm): para dar color a la cinta por debajo de las piezas
  const zonaLazo = (pat, M) => { if (suelto(pat)) return cintaSuelta(pat, M).clips; const c = M.obra ? (M.corte.forma ? [M.corte.forma] : null) : cintaHoja(pat, M).clips; if (c) return c;
    const k = M.obra ? null : cortePapel(pat, true, M).caja, a = k && (k[1] - k[0]) / 2 * M.R, b = k && (k[3] - k[2]) / 2 * M.R, [x0, x1, y0, y1] = M.obra ? M.corte : [M.w / 2 - a, M.w / 2 + a, M.h / 2 - b, M.h / 2 + b];
    return [[GEO.P(x0, y0), GEO.P(x1, y0), GEO.P(x1, y1), GEO.P(x0, y1)]]; };
  // Lo que mide la cinta de borde a borde, en cm
  const anchoLazoCm = (pat, M) => M.R * (cintaDoble(pat) ? pat.cinta.w + 2 * (pat.cinta.o || 0) : (suelto(pat) ? cintaSuelta(pat, M).ancho : Math.max(.045, (PP(pat.id).anchoCinta ?? ANCHO_CINTA.inicial) / 100) * escalaCinta(pat)) * (1 + INTERIOR_CINTA) / 2);
  // El color de la cinta si es uno solo; '' si cada cinta lleva el suyo (Damas 36)
  const colorCinta = pat => { const c = cintaColores(pat, PP(pat.id).colores || {}, lineaPintar(pat, PP(pat.id).lineas)); return c.tipos.some(t => t.toLowerCase() !== c.rib.toLowerCase()) ? '' : c.rib; };
  // La cinta con sus colores escritos (en una imagen no valen las variables de la página)
  const cintaPintada = (pat, geo, ancho) => { const { rib, out } = cintaColores(pat, PP(pat.id).colores || {}, lineaPintar(pat, PP(pat.id).lineas)); return dibujarCinta(geo, ancho, true, true).replace(/var\(--d-fondo[^)]*\)/g, rib).replace(/var\(--d-(?:tinta|act)[^)]*\)/g, out); };
  // 8.2.1 · El mismo lazo en un documento (el PDF y la mesa de luz): gl, el gris; wl, el grosor en mm
  const lazoAlDoc = (doc, pat, M, gl = 0, wl = 0.35) => lineasLazo(pat, M).forEach(([a, b, c, d]) => doc.linea(a, b, c, d, gl, wl));
  function papel(pat, modo) {
    if (suelto(pat)) return papelSuelto(pat, modo);
    const st = PP(pat.id), MDp = MODULOS.de(pat);
    $('etapa').innerHTML = `
      <div class="cz">
        <div class="panel" style="order:2">
          ${DIBUJO.tarjetaPapel()}
          <section class="tarj"><h2 style="margin-top:0">Tamaño de la pieza</h2>
            <div id="pz-f" class="zoom-tam"><p style="margin:0 0 4px" id="pz-l">Acerca y aleja la pieza</p>
              <div class="fila-zoom"><button id="pz-menos" aria-label="− Pieza más pequeña">−</button><input type="range" id="pz" min="0" max="${ZOOM}" step="1" aria-labelledby="pz-l"><button id="pz-mas" aria-label="+ Pieza más grande">+</button></div>
              <p class="muted" style="margin:4px 0 0">Arrastra y mira la vista: con piezas más pequeñas caben más. En el iPhone y el iPad también puedes pellizcar la vista con dos dedos.</p></div>
            <label class="campo mt" id="pv-f"><span id="pv-l"></span><input type="number" id="pv" inputmode="decimal"></label>
            <p id="pt-txt" style="margin:8px 0 0"></p>
            <div class="aviso" id="pt-aviso" hidden><p style="margin:0" id="pt-aviso-t"></p><div class="ops mt"><button id="pt-max">Usar la más grande que quepa</button></div></div>
            <label class="fila mt" id="pt-bordes-f"><input type="checkbox" id="pt-bordes"> ${tx('Mostrar el borde de las piezas (a trazos)', 'Show the edge of the pieces (dashed)')}</label>
            <details class="pt-otras mt" id="pt-otras"><summary>Otras formas de elegirlo</summary>
              <p style="margin:8px 0 4px">Elegir por</p><div class="ops" role="group" aria-label="Elegir el tamaño de la pieza por" id="pt">${Object.entries(MODOS).filter(([k]) => !(COL.sinRadio && k === 'radio')).map(([k, n]) => `<button data-v="${k}">${n}</button>`).join('')}</div>
              <p style="margin:12px 0 4px" id="pn-l">Que quepa justo un mosaico de</p><div class="ops" role="group" aria-labelledby="pn-l" id="pn">${RAPIDO.map(n => `<button data-n="${n}" aria-label="${n} × ${n} piezas">${n} × ${n}</button>`).join('')}</div>
            </details>
            ${controlGiro('pt-giro')}
            ${pat.radio && COL.autor ? `<p class="muted" style="margin:8px 0 0">${COL.autor} propone un radio de ${String(pat.radio).replace('.', ',')} cm para un mosaico en A3.</p>
            <div class="ops mt"><button id="pt-sm">Usar el radio de ${COL.autor}</button></div>` : ''}
          </section>
          <section class="tarj"><h2 style="margin-top:0">Medidas para dibujarla</h2><ul class="medidas" id="lista"></ul></section>
          ${pat.rep ? `<section class="tarj" id="marca-tarj"><h2 style="margin-top:0">🔖 Marcapáginas calado (Cricut)</h2>
            <p class="muted" style="margin:0">Un marcapáginas de 4,5 × 15 cm con el mosaico calado, listo para Cricut Design Space (Subir › Subir imagen) u otra cortadora. Córtalo en cartulina de 200 a 300 g: cada hueco es una pieza y el papel que queda es la cinta, unida al marco. Arriba lleva un agujero para la borla.</p>
            <p style="margin:10px 0 4px">Tamaño del dibujo</p><div class="ops" id="mp-a" role="group" aria-label="Tamaño del dibujo"><button data-v="0.5">Grande · ½ pieza</button><button data-v="1">Normal · 1 pieza</button><button data-v="2">Pequeño · 2 piezas</button></div>
            <p style="margin:10px 0 4px">Ancho de la cinta de papel</p><div class="ops" id="mp-c" role="group" aria-label="Ancho de la cinta de papel"><button data-v="1.2">Fina · 0,12 cm</button><button data-v="1.5">Normal · 0,15 cm</button><button data-v="2">Gruesa · 0,2 cm</button></div>
            <div class="marca-fila"><div id="mp-vista" class="marca-caja"></div><p class="muted" id="mp-info" style="margin:0"></p></div>
            <div class="ops mt"><button id="mp-svg">🔖 Descargar el marcapáginas (SVG)</button></div><p class="muted" id="mp-msg" role="status" style="margin:6px 0 0"></p></section>` : ''}
          ${DIBUJO.tarjetaPlantilla([['lapiz', 'Líneas de lápiz de la pieza'], ['dibujo', 'Pieza terminada en gris'], ...(MDp.minimo ? [['modulo', 'Módulo para calcar']] : []), ['mosaico', 'Mosaico repetido'], ['numerada', 'Numerada para pintar'], ['contraluz', tx('Para contraluz', 'Against the light')]], '', '<p class="muted" id="pnum" style="margin:8px 0 0" hidden></p><ul class="orden-pintar" id="pnum-ley" hidden></ul>' + '<label class="fila mt" id="pnum-g" hidden><input type="checkbox" id="pnum-gris"> En grises: cada pieza con la claridad de su color (para ver el claro y el oscuro)</label><div id="pnum-j" class="mt" hidden><p style="margin:0 0 4px" id="pnum-j-h">Junta entre piezas</p><div class="ops" role="group" aria-labelledby="pnum-j-h" id="pnum-junta"><button data-j="0">Sin junta</button><button data-j="0.5">0,5 mm</button><button data-j="1">1 mm</button></div><p class="muted" style="margin:4px 0 0">Cada pieza se dibuja un poco hacia dentro: entre dos piezas queda una tira de papel blanco, como la llaga del alicatado, y una pieza húmeda no se corre a la de al lado.</p></div>' + '<div id="pmos"><div class="ops mt" role="group" aria-label="Línea de la plantilla" id="lam-l"><button data-v="">Con guías</button><button data-v="suave">Lámina: gris suave</button><button data-v="negra">Lámina: negra</button></div><label class="fila"><input type="checkbox" id="lam-lista"> Añadir la lista de pinturas (abajo)</label><p class="muted" id="pmos-t" style="margin:8px 0 0">La plantilla llena tu hoja con la pieza repetida, del tamaño elegido; el borde de cada pieza va a rayas finas.</p><label class="fila mt"><input type="checkbox" id="pt-guias"> Marcas para calcar: una cruz en cada esquina de pieza y un círculo en el centro de cada ' + (COL.deMosaicos ? 'pieza mayor' : 'roseta') + '</label>' + '<details class="plegable maq" id="maq"><summary><h3 style="margin:0">' + tx('Corte láser y SVG del papel entero', 'Laser cutting and SVG of the whole paper') + '</h3></summary><p class="muted" style="margin:8px 0 0">' + (SENC ? tx('Para tu Cricut (postal, tarjeta, marcapáginas, rotulador o foil), mejor «Con la Cricut», en «Pasar al papel».', 'For your Cricut (postcard, card, bookmark, pen or foil), better «With the Cricut», in «Move to paper».') : tx('Para tu Cricut (postal, tarjeta, marcapáginas, rotulador o foil), mejor la pestaña «Cricut».', 'For your Cricut (postcard, card, bookmark, pen or foil), better use the “Cricut” tab.')) + '</p><div class="ops mt"><button id="svg-rot">✒️ SVG para rotulador (Cricut)</button><button id="svg-las">✂️ Corte láser: piezas</button><button id="svg-cel">✂️ Corte láser: celosía</button></div><p class="muted" style="margin:6px 0 0">Solo las líneas del mosaico, a tamaño real, para que una Cricut u otra máquina las dibuje con rotulador en tu papel; luego lo pintas a mano. Cada línea va una sola vez y lleva un marco por el margen. Corte láser (en rojo, línea fina): «piezas» corta cada pieza por sus líneas; «celosía» deja la cinta y el marco y calca los huecos de las piezas (cinta de ' + (pat.cinta && pat.cinta.w ? 'su ancho' : '0,2 cm') + ').' + (cintaDoble(pat) ? ' Salen los dos bordes de cada cinta, como en el alicatado.</p><label class="fila mt"><input type="checkbox" id="rot-eje"> Solo el eje de la cinta (una línea por cinta)</label>' : '</p>') + '</details></div><p class="muted" id="pmod" style="margin:8px 0 0" hidden>' + (MDp.minimo ? `El módulo es ${MDp.minimo.frac === 2 ? 'media pieza' : `1/${MDp.minimo.frac} de la pieza`}, a tamaño real, con el borde de la pieza a puntos y una cruz en su centro. Cálcalo en papel vegetal y, copia a copia, gíralo o dale la vuelta alrededor de la cruz hasta llenar la pieza (en Teselar › «Cómo se forma» ves en qué orden).` : '') + '</p>')}
        </div>
        <div class="lienzo fijo" style="order:1"><div class="papel-vista" id="vista"></div></div>
      </div>`;
    plantillasPrincipales([['calcar', tx('Para calcar', 'For tracing')], ['lamina', tx('Lámina final', 'Final sheet')], ['contraluz', tx('Para contraluz', 'Against the light')]]);
    const H = {};
    etapaPapel(pat, modo, H);
    let que = ['lapiz', 'dibujo', 'mosaico', 'numerada', 'contraluz', ...(MDp.minimo ? ['modulo'] : [])].includes(st.plantilla) ? st.plantilla : 'mosaico';
    // 5.7 · Las tres plantillas principales: «Para calcar» (el mosaico con guías), «Lámina final» (el mosaico sin guías, en gris suave o negro) y «Para contraluz»
    const principal = () => que === 'contraluz' ? 'contraluz' : que === 'mosaico' ? (st.lamLinea ? 'lamina' : 'calcar') : '';
    const ponerPrincipal = v => { if (v === 'contraluz') que = 'contraluz'; else { que = 'mosaico'; if (v === 'lamina') st.lamLinea = st.lamLinea || 'suave'; else delete st.lamLinea; } st.plantilla = que; guardar(); if (typeof lamPintar === 'function') lamPintar(); pintar(); };
    $('pq-m').onclick = e => { const b = e.target.closest('[data-v]'); if (b) ponerPrincipal(b.dataset.v); };
    // Tamaño de la pieza: al cambiar de modo, el valor nuevo da la misma pieza que había
    const LADOS = ladosPieza(pat);
    const ponerTam = (modo, v) => { st.tam = { modo, v }; delete st.radioMos; guardar(); };
    const valorEn = (modo, M) => modo === 'radio' ? +M.R.toFixed(1) : modo === 'lado' ? +(M.R * LADOS[0]).toFixed(1) : modo === 'columnas' ? Math.max(1, M.cols) : 0;
    const campoTam = () => {
      const M = medidas(pat), t = M.t, col = t.modo === 'columnas'; if (M.obra || t.modo === 'obra') return;   // 3.22: con la obra, el tamaño de la pieza no se elige aquí
      $('pv-f').hidden = t.modo === 'hoja' || t.modo === 'mos';
      $('pv-l').textContent = t.modo === 'radio' ? 'Radio de la circunferencia (cm)' : t.modo === 'lado' ? (LADOS.length > 1 ? `Lado corto del ${pat.pieza} (cm)` : `Lado del ${pat.pieza} (cm)`) : 'Piezas a lo ancho del papel (columnas)';
      Object.assign($('pv'), col ? { min: 1, max: 40, step: 1 } : { min: 0.5, max: 60, step: 0.1 });
      $('pv').value = t.modo === 'hoja' ? '' : col ? Math.max(1, Math.round(+t.v || 1)) : +(+t.v || valorEn(t.modo, M)).toFixed(1);
    };
    $('pt').onclick = e => { const b = e.target.closest('button'); if (!b) return; const M = medidas(pat); ponerTam(b.dataset.v, valorEn(b.dataset.v, M)); campoTam(); pintar(); };
    $('pv').oninput = e => { const v = parseFloat(String(e.target.value).replace(',', '.')); if (!isNaN(v) && v > 0) { ponerTam(medidas(pat).t.modo, v); pintar(); } };
    $('pn').onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; ponerTam('mos', +b.dataset.n); st.tam.f = 1; que = st.plantilla = 'mosaico'; guardar(); campoTam(); pintar(); };
    // 5.7 · Zoom dinámico: un deslizador (y pellizcar la vista) cambia el tamaño de la pieza poco a poco, de la más pequeña
    // razonable a la más grande que cabe entera; guarda el tamaño por el radio (o por el lado, en los alicatados)
    let zoomPend = 0, pinza = null;
    const ponerR = R => {
      const M = medidas(pat), [lo, hi] = zoomLim(M), r = Math.min(hi, Math.max(lo, R)), lado = COL.sinRadio || M.t.modo === 'lado';
      const a1 = x => r > hi - 0.1 ? Math.floor(x * 10 + 1e-9) / 10 : Math.round(x * 10) / 10;   // en el máximo, hacia abajo: que siga cabiendo entera
      ponerTam(lado ? 'lado' : 'radio', a1(lado ? r * LADOS[0] : r));
      if (!zoomPend) zoomPend = requestAnimationFrame(() => { zoomPend = 0; campoTam(); pintar(); });
    };
    $('pz').oninput = e => ponerR(zoomR(medidas(pat), +e.target.value));
    $('pz-menos').onclick = () => ponerR(medidas(pat).R / 1.12);
    $('pz-mas').onclick = () => ponerR(medidas(pat).R * 1.12);
    const vz = $('vista'), dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY), zoomOk = () => { const M = medidas(pat); return M.ok && !M.obra; };
    vz.style.touchAction = 'pan-x pan-y';   // dos dedos sobre la vista: el zoom de la pieza, no el de la página
    vz.addEventListener('touchstart', e => { if (e.touches.length === 2 && zoomOk()) { pinza = { d: dist(e.touches) || 1, R: medidas(pat).R }; e.preventDefault(); } }, { passive: false });
    vz.addEventListener('touchmove', e => { if (pinza && e.touches.length === 2) { e.preventDefault(); ponerR(pinza.R * dist(e.touches) / pinza.d); } }, { passive: false });
    vz.addEventListener('touchend', e => { if (e.touches.length < 2) pinza = null; });
    vz.addEventListener('gesturestart', e => { if (zoomOk()) e.preventDefault(); });
    vz.addEventListener('wheel', e => { if (!e.ctrlKey || !zoomOk()) return; e.preventDefault(); ponerR(medidas(pat).R * Math.exp(-e.deltaY / 150)); }, { passive: false });   // pellizcar en el trackpad del Mac
    $('pt-max').onclick = () => { ponerTam('hoja', 0); campoTam(); pintar(); $('pt').querySelector('[data-v="hoja"]').focus(); };
    if ($('pt-sm')) $('pt-sm').onclick = () => { ponerTam('radio', pat.radio); campoTam(); pintar(); };
    campoTam();
    $('hecho').checked = !!st.enPapel; $('hecho').onchange = e => { st.enPapel = e.target.checked; guardar(); };
    DIBUJO.enlazarPapel(EST, guardar, () => pintar());
    papelesCricut(() => pintar());
    $('pnum-gris').checked = !!EST.numGris; $('pnum-gris').onchange = e => { EST.numGris = e.target.checked; guardar(); pintar(); }; $('pnum-junta').onclick = e => { const b = e.target.closest('[data-j]'); if (!b) return; EST.junta = +b.dataset.j; guardar(); pintar(); };
    $('pq').onclick = e => { const b = e.target.closest('button'); if (b) { que = st.plantilla = b.dataset.v; guardar(); pintar(); } };
    enlazarGiro('pt-giro', pat, () => pintar());
    // 6.6.2 · El borde de las piezas (a trazos) se puede quitar de la vista y de la plantilla; de partida sale, como antes
    const conLazo = () => conLazoPapel(pat) && (que === 'mosaico' || que === 'contraluz' || que === 'numerada');   // 8.2.1: con «Lazo», la plantilla lleva la cinta entrelazada, sin el borde de las piezas
    const conBordes = () => !st.sinBordes && !conLazo();
    $('pt-bordes').checked = !st.sinBordes; $('pt-bordes').onchange = e => { if (e.target.checked) delete st.sinBordes; else st.sinBordes = true; guardar(); pintar(); };
    $('pt-guias').checked = st.guias === true;   // 6.4: de partida, sin marcas (para el compás, no para calcar)
    $('pt-guias').onchange = e => { st.guias = e.target.checked; guardar(); pintar(); };
    function pintar() {
      if (!$('pq-m') || !$('vista')) return;   // 6.4: si ya se ha cambiado de página (un pintado pendiente), nada
      const M = medidas(pat), Q = M.P;
      DIBUJO.pintarPapel(Q); marcarPapelesCricut(Q); resumenCalcar(pat, M); enviarTrazar(pat, M);
      if (document.activeElement !== $('pv')) campoTam();   // 6.6: al cambiar el papel, el campo del tamaño de la pieza se pone al día (antes, hasta recargar)
      $('pq').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === que));
      $('pq-m').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === principal()))); if (!principal()) $('pq-mas').open = true;
      $('pmos').hidden = que !== 'mosaico';
      // 5.7 · Las opciones de la lámina solo con «Lámina final»; las marcas para calcar, solo con «Para calcar»
      { $('gr-f').hidden = !['calcar', 'contraluz'].includes(principal()); const lam = principal() === 'lamina'; $('lam-l').hidden = !lam; const bg = $('lam-l').querySelector('[data-v=""]'); if (bg) bg.hidden = true; $('lam-lista').closest('label').hidden = !lam; $('pt-guias').closest('label').hidden = lam; } $('pmod').hidden = que !== 'modulo'; numeradaUI(pat, M, que);
      if ($('pt-giro')) $('pt-giro').hidden = !!M.obra;
      $('pmos-t').textContent = M.obra ? `La plantilla lleva tu obra a tamaño real: el patrón cortado como en «Empezar» y las líneas de su marco${conBordes() ? '; el borde de cada pieza va a rayas finas' : ''}. Los SVG para Cricut y corte láser llevan también el corte de la obra y su marco.` : M.t.modo === 'mos' ? `La plantilla lleva solo ${(n => n === 1 ? 'la pieza' : `las ${n} piezas`)(bloqueNxN(pat, nDe(M.t)).piezas)} del mosaico de ${nDe(M.t)} × ${nDe(M.t)}, centradas en tu hoja${conBordes() ? '; el borde de cada pieza va a rayas finas' : ''}.` : `La plantilla llena tu hoja con la pieza repetida, del tamaño elegido${conBordes() ? '; el borde de cada pieza va a rayas finas' : ''}.`;
      const mos = que === 'mosaico' || que === 'numerada' || que === 'contraluz', Rd = M.R, ok = M.ok;
      $('pt').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === M.t.modo));
      const nn = M.t.modo === 'mos' ? nDe(M.t) : 0, Bq = nn && bloqueNxN(pat, nn), tamB = Bq ? [(Bq.caja[1] - Bq.caja[0]) * M.R, (Bq.caja[3] - Bq.caja[2]) * M.R] : null;
      $('pn').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === nn));
      $('pt-txt').textContent = !ok ? '' : enObra() ? (() => { const c = x => cm(x).replace(',', '.'), pc = n => n === 1 ? '1 piece' : n + ' pieces';
        return `${nn ? `${nn} × ${nn} mosaic (${pc(Bq.piezas)}): ${c(tamB[0]).replace(' cm', '')} × ${c(tamB[1])}. ` : ''}${COL.sinRadio ? 'Piece: ' : `Radius ${c(M.R)} · `}${LADOS.map((l, i) => (LADOS.length > 1 ? (i ? 'long side ' : 'short side ') : 'side ') + c(l * M.R)).join(' · ')}. ${nn && modo === 'proyecto' ? '' : M.cols && M.filas ? `About ${M.cols} ${M.cols === 1 ? 'column' : 'columns'} and ${M.filas} ${M.filas === 1 ? 'row' : 'rows'} of pieces fit on your paper.${que === 'mosaico' && conBordes() ? ' In the preview, the edge of each piece is a thick dashed line.' : ''}` : 'Not even one whole piece fits on your paper.'}`; })()
        : `${nn ? `Mosaico de ${nn} × ${nn} (${Bq.piezas === 1 ? '1 pieza' : Bq.piezas + ' piezas'}): ${cm(tamB[0]).replace(' cm', '')} × ${cm(tamB[1])}. ` : ''}${COL.sinRadio ? 'Pieza de ' : `Radio ${cm(M.R)} · `}${LADOS.map((l, i) => (LADOS.length > 1 ? (i ? 'lado largo ' : 'lado corto ') : 'lado ') + cm(l * M.R)).join(' · ')}. ${nn && modo === 'proyecto' ? '' : M.cols && M.filas ? `En tu papel caben unas ${M.cols} ${M.cols === 1 ? 'columna' : 'columnas'} y ${M.filas} ${M.filas === 1 ? 'fila' : 'filas'} de piezas.${que === 'mosaico' && conBordes() ? ' En la vista, el borde de cada pieza va a rayas gruesas.' : ''}` : 'En tu papel no cabe ni una pieza entera.'}`;
      if (modo === 'proyecto') pintarRep(pat);
      $('pz-f').hidden = !ok || !!M.obra;
      if (ok && !M.obra) {
        const z = $('pz'), pos = zoomPos(M), [lo, hi] = zoomLim(M);
        if (document.activeElement !== z || Math.abs(+z.value - pos) > 20) z.value = pos;
        z.setAttribute('aria-valuetext', `${tamTxt(pat, M.R, COL.sinRadio ? '' : 'radio ')}${M.cols && M.filas ? tx(` · caben ${M.cols} × ${M.filas} piezas`, ` · ${M.cols} × ${M.filas} pieces fit`) : ''}`);
        const tol = (COL.sinRadio || M.t.modo === 'lado' ? 0.1 / LADOS[0] : 0.1) + 1e-6; $('pz-menos').disabled = M.R <= lo + tol; $('pz-mas').disabled = M.R >= hi - tol;
      }
      $('pt-aviso').hidden = !ok || M.cabe;
      $('pt-aviso-t').textContent = tx(`⚠️ La pieza entera no cabe en este papel: como mucho, ${tamTxt(pat, M.Rmax, 'radio ')}. La plantilla del mosaico sí se puede hacer.`, `⚠️ The whole piece does not fit on this paper: at most, ${repPieza(pat, M.Rmax)}. The mosaic template can still be made.`);
      $('lista').innerHTML = ok ? [
        ['Papel', `${cm(M.w).replace(' cm', '')} × ${cm(M.h)}`],
        ...(mos && nn ? [[`Mosaico de ${nn} × ${nn}`, `${cm(tamB[0]).replace(' cm', '')} × ${cm(tamB[1])}`], ['Mosaico: desde el borde izquierdo', cm((M.w - tamB[0]) / 2)], ['Mosaico: desde el borde de arriba', cm((M.h - tamB[1]) / 2)]] : []),
        ...(mos && nn ? centrosPapel(Bq, M) : []),
        ...(M.obra ? obraFilas(pat, M.obra).filas.slice(1) : []),
        ...(mos && !nn && !giroDe(pat) && !M.obra ? [[COL.sinRadio ? 'La pieza del centro, en el centro del papel' : 'Dónde pinchar el compás: la pieza del centro, en el centro del papel', `${cm(M.cx)} del borde izquierdo · ${cm(M.cy)} del de arriba`], ['De una pieza a la siguiente', `${cm(red(pat).sx * M.R)} a lo ancho · ${cm(red(pat).sy * M.R)} a lo alto${Math.abs(pat.rep.v2.x) > 1e-6 && Math.abs(pat.rep.v1.y) < 1e-6 ? ' (las filas alternas, corridas media pieza)' : ''}`]] : []),
        ...(COL.sinRadio ? [] : [[mos ? 'Radio de la circunferencia de cada pieza' : 'Radio de la circunferencia de partida', cm(Rd)]]),
        ...(mos ? [] : [['Centro: desde el borde izquierdo', cm(M.cx)], ['Centro: desde el borde de arriba', cm(M.cy)]]),
        ...LADOS.map((l, i) => [nombreLado(pat, i, LADOS.length), cm(l * Rd)]),
        ...pat.pasos.flatMap((p, k) => k ? medidasDe(pat, k, M).filter(([a]) => !/^Lado/.test(a)).map(([a, b]) => [`Paso ${k + 1}: ${a.charAt(0).toLowerCase() + a.slice(1)}`, b]) : [])
      ].map(([a, b]) => `<li><span>${a}</span><b${/·/.test(b) ? ' class="largo"' : ''}>${b}</b></li>`).join('') : '<li>El margen es demasiado grande para este papel.</li>';
      const puede = ok && (mos || M.cabe);
      $('pdf').disabled = !puede; DIBUJO.avisoA4(M, puede);
      // Vista del papel a escala
      const g = ok && !mos ? capasPapel(pat, que) : '';
      $('pt-bordes-f').hidden = conLazo();
      const lazoV = ok && (modo === 'proyecto' || conLazo()) ? lazoEnPapel(pat, M, 300 / Math.max(M.w, M.h), que === 'contraluz' && modo !== 'proyecto' ? 1.7 : .9, modo !== 'proyecto' && que === 'numerada') : null;   // 6.6.1: «Lazo», elegido en Empezar. 8.2.1: también en «Pasar al papel»
      if (lazoV) { $('vista').innerHTML = DIBUJO.vistaPapel(M, `Vista del papel ${Q.p === 'medida' ? 'a medida' : Q.p}, terminado como lazo: la cinta entrelazada, que pasa por encima y por debajo en cada cruce; ${tamTxt(pat, Rd, 'radio de cada pieza ')}`, s => {
        let x = ''; const li = (a, b, c, d) => { x += `M${f(a * s)} ${f(b * s)}L${f(c * s)} ${f(d * s)}`; }, trz = at => { const r = x ? `<path d="${x}" fill="none" ${at}/>` : ''; x = ''; return r; };
        let gu = ''; if (modo !== 'proyecto' && que === 'mosaico' && st.guias === true && !st.lamLinea) { let ci = ''; pintarGuias(mosaicoPapel(pat, M, Rd), li, (x, y, r) => { ci += `<circle cx="${f(x * s)}" cy="${f(y * s)}" r="${f(r * s)}"/>`; }); gu = `<g class="guias" fill="none" stroke="#a8742a" stroke-width="1" opacity=".85">${trz('')}${ci}</g>`; }
        if (M.obra) obraMarco(pat, M.obra).lineas.forEach(l => li(...l));
        const N0 = modo !== 'proyecto' && que === 'numerada' ? numerosPapel(pat, M, true, true) : null;   // 8.2.2: la numerada, con la cinta sin número
        return (N0 ? rellenosVista(N0, s) : '') + lazoV + gu + (N0 ? `<g font-family="sans-serif" text-anchor="middle" dominant-baseline="central" fill="#1f1d1a">${N0.nums.map(q => numVista(q, s)).join('')}</g>` : '') + trz('stroke="#1f1d1a" stroke-width="1"'); }); return; }
      $('vista').innerHTML = DIBUJO.vistaPapel(M, `Vista del papel ${Q.p === 'medida' ? 'a medida' : Q.p}, ${mos ? `con ${nn ? `un mosaico de ${nn} × ${nn} (${Bq.piezas === 1 ? '1 pieza' : Bq.piezas + ' piezas'})` : M.obra ? 'tu obra' : 'el mosaico repetido'}${giroDe(pat) && !M.obra ? `, girado ${textoGiro(giroDe(pat))}` : ''}; ${tamTxt(pat, Rd, 'radio de cada pieza ')}` : COL.sinRadio ? `con la ${tamTxt(pat, M.R)}` : `con la circunferencia de radio ${cm(M.R)}`}`, s => {
        const cx = M.cx * s, cy = M.cy * s, R = M.R * s;
        if (ok && mos) {
          const T = mosaicoPapel(pat, M, Rd), mc = ((L4) => L4.length ? `<path d="${L4.map(([a, b, c, d]) => `M${f(a * s)} ${f(b * s)}L${f(c * s)} ${f(d * s)}`).join('')}" fill="none" stroke="#1f1d1a" stroke-width="1"/>` : '')(T.marco || []), lnP = (rs, at) => rs.length ? `<path d="${rs.map(r => `M${f(r[0].x * s)} ${f(r[0].y * s)}L${f(r[1].x * s)} ${f(r[1].y * s)}`).join('')}" fill="none" ${at}/>` : '', ln = (r, a) => `<line x1="${f(r[0].x * s)}" y1="${f(r[0].y * s)}" x2="${f(r[1].x * s)}" y2="${f(r[1].y * s)}" ${a}/>`;
          let gu = ''; if (st.guias === true) pintarGuias(T, (a, b, c, d) => { gu += `<line x1="${f(a * s)}" y1="${f(b * s)}" x2="${f(c * s)}" y2="${f(d * s)}"/>`; }, (x, y, r) => { gu += `<circle cx="${f(x * s)}" cy="${f(y * s)}" r="${f(r * s)}"/>`; });
          if (que === 'contraluz') return lnP(T.tinta, 'stroke="#000" stroke-width="1.7" stroke-linecap="round"') + mc;
          if (que === 'numerada') { const N0 = numerosPapel(pat, M, false, true), J = juntaVista(N0, s); return rellenosVista(N0, s) + (J || lnP(T.tinta, 'stroke="#1f1d1a" stroke-width=".8" stroke-linecap="round"')) + `<g font-family="sans-serif" text-anchor="middle" dominant-baseline="central" fill="#1f1d1a">${N0.nums.map(q => numVista(q, s)).join('')}</g>` + mc; }
          // 3.17: el borde de cada pieza, grueso y a trazos (se distingue por grosor, no por color); las cruces, finas y por debajo
          return (gu ? `<g class="guias" fill="none" stroke="#a8742a" stroke-width="1" opacity=".85">${gu}</g>` : '') + lnP(T.tinta, 'stroke="#1f1d1a" stroke-width=".8" stroke-linecap="round"') + (conBordes() ? T.bordes : []).map(r => ln(r, 'class="borde-pieza" stroke="#57514a" stroke-width="2.2" stroke-dasharray="6 3.5" stroke-linecap="butt"')).join('') + mc;
        }
        if (!ok) return '';
        return `<g transform="translate(${cx} ${cy}) scale(${R})" style="--d-cons:#a39d91;--d-tinta:#1f1d1a" class="dib">${g}</g>
        <path d="M${cx - 6} ${cy}h12M${cx} ${cy - 6}v12" stroke="#a8742a" stroke-width="1.5"/>` + DIBUJO.radioEnVista(cx, cy, R, `R ${cm(M.R)}`);
      });
    }
    repintarEmpezar = modo === 'proyecto' ? pintar : null;   // 6.6.1: al elegir alicatado o lazo en Empezar, la vista se vuelve a pintar
    // La plantilla, en cm del papel: el mosaico repetido o la pieza en el centro
    function dibujar(doc, M) {
      if (que === 'numerada') {
        // Solo las líneas finales, en gris claro, y el número del color en cada pieza; la leyenda en el margen de abajo
        const T = mosaicoPapel(pat, M, M.R), N = numerosPapel(pat, M, conLazo(), true);
        rellenosPDF(doc, N);
        if (conLazo()) lazoAlDoc(doc, pat, M, EST.numGris ? 0.1 : 0.55, 0.2);
        else if (!juntaPDF(doc, N)) T.tinta.forEach(([a, b]) => doc.linea(a.x, a.y, b.x, b.y, EST.numGris ? 0.1 : 0.55, 0.2));
        N.nums.forEach(q => doc.texto(q.x - 0.0098 * q.pt * String(q.n).length, q.y + 0.0123 * q.pt, String(q.n), q.pt, numG(q)));
        (T.marco || []).forEach(([a, b, c, d]) => doc.linea(a, b, c, d, 0.35, 0.3));
        leyendaPDF(doc, M, N.ley);
        return;
      }
      if (que === 'contraluz') {
        // 5.7 · Para contraluz: solo las líneas finales, negras y gruesas, el marco, y las cruces de registro en el margen
        const T = mosaicoPapel(pat, M, M.R);
        if (conLazo()) lazoAlDoc(doc, pat, M, 0, grosorCalcar() + 0.1); else T.tinta.forEach(([a, b]) => doc.linea(a.x, a.y, b.x, b.y, 0, grosorCalcar() + 0.1));
        (T.marco || []).forEach(([a, b, c, d]) => doc.linea(a, b, c, d, 0, 0.5));
        registro(doc, M);
        return;
      }
      if (que === 'mosaico') {
        const T = mosaicoPapel(pat, M, M.R);
        if (conBordes()) T.bordes.forEach(([a, b]) => doc.linea(a.x, a.y, b.x, b.y, 0.75, 0.15, [1.5, 1.5]));   // 6.6.2: si no se quitó en Empezar
        // 3.14 · Lámina para pintar: línea negra o gris suave (casi desaparece bajo la acuarela) y, si hay colores, la lista de pinturas
        // 6.4 · «Para calcar»: las líneas en negro, con el grosor elegido; las marcas (si se piden), en gris claro y finas, y las cruces de registro
        const gl = st.lamLinea === 'negra' ? 0 : st.lamLinea === 'suave' ? 0.7 : 0, wl = st.lamLinea === 'suave' ? 0.2 : st.lamLinea ? 0.35 : grosorCalcar();
        if (conLazo()) lazoAlDoc(doc, pat, M, gl, wl);
        if (st.guias === true && !st.lamLinea) pintarGuias(T, (a, b, c, d) => doc.linea(a, b, c, d, 0.65, 0.15), (x, y, r) => doc.circulo(x, y, r, 0.65, 0.15));
        if (!conLazo()) T.tinta.forEach(([a, b]) => doc.linea(a.x, a.y, b.x, b.y, gl, wl));
        if (st.lamLista) leyendaPDF(doc, M, leyenda(st.colores));
        if (!st.lamLinea) registro(doc, M);
        (T.marco || []).forEach(([a, b, c, d]) => doc.linea(a, b, c, d, gl, wl));
        return;
      }
      if (que === 'modulo') {
        // El módulo a tamaño real, con la pieza a puntos y la cruz del centro (alrededor de la que se gira)
        const X = p => M.cx + p.x * M.R, Y = p => M.cy - p.y * M.R, FMp = MODULOS.formacion(pat), mv = MDp.minimo.v;
        CARAS.segsDe(pat.borde).forEach(([a, b]) => doc.linea(X(a), Y(a), X(b), Y(b), 0.75, 0.15, [0.4, 1]));
        mv.forEach((a, i) => { const b = mv[(i + 1) % mv.length]; doc.linea(X(a), Y(a), X(b), Y(b), 0.45, 0.25, [1.5, 1]); });
        FMp.tinta.forEach(([a, b]) => doc.linea(X(a), Y(a), X(b), Y(b), 0, 0.4));
        doc.linea(M.cx - 0.5, M.cy, M.cx + 0.5, M.cy, 0, 0.3); doc.linea(M.cx, M.cy - 0.5, M.cx, M.cy + 0.5, 0, 0.3);
        doc.texto(M.cx + 0.6, M.cy + 0.9, 'centro de la pieza', 8, 0.3);
        doc.texto(M.m + 0.2, M.m + 0.6, `Módulo: ${MDp.minimo.frac === 2 ? 'media pieza' : `1/${MDp.minimo.frac} de la pieza`} (${MDp.minimo.ops.length} copias forman la pieza).`, 9, 0.25);
        doc.texto(M.m + 0.2, M.m + 1.1, 'Cálcalo y gíralo o dale la vuelta alrededor de la cruz.', 9, 0.25);
        return;
      }
      const X = p => M.cx + p.x * M.R, Y = p => M.cy - p.y * M.R, poner = (e, g, w) => DIBUJO.poner(doc, e, X, Y, M.R, g, w), ps = pat.pasos;
      if (que === 'lapiz') ps.forEach(p => (p.cons || []).forEach(e => poner(e, 0.6, 0.2)));
      else { (ps[0].cons || []).forEach(e => poner(e, 0.8, 0.15)); CARAS.segsDe(pat.borde).forEach(([a, b]) => doc.linea(X(a), Y(a), X(b), Y(b), 0.6, 0.15, [1.5, 1.5])); ps.forEach(p => (p.tinta || []).forEach(e => poner(e, 0.6, 0.35))); }
      doc.linea(M.cx - 0.3, M.cy, M.cx + 0.3, M.cy, 0, 0.3); doc.linea(M.cx, M.cy - 0.3, M.cx, M.cy + 0.3, 0, 0.3);
    }
    const titulo = M => que === 'contraluz' ? `${pat.nombre} · ${tx('para contraluz', 'against the light')}, ${tamTxt(pat, M.R)} · ${COL.credito(pat)}` : que === 'numerada' ? `${pat.nombre} · numerada para pintar, ${tamTxt(pat, M.R)} · ${COL.credito(pat)}` : que === 'modulo' ? `${pat.nombre} · módulo para calcar, ${tamTxt(pat, M.R)} · ${COL.credito(pat)}` : que === 'mosaico' ? `${pat.nombre} · ${conLazo() ? tx('lazo', 'interlace') : 'mosaico'}${M.t.modo === 'mos' ? ` de ${nDe(M.t)} × ${nDe(M.t)}` : ''}, ${tamTxt(pat, M.R)} · ${COL.credito(pat)}` : `${pat.nombre} · radio ${cm(M.R)} · ${COL.credito(pat)}`;
    const nombre = M => `${que === 'contraluz' ? 'contraluz' : que === 'numerada' ? 'numerada' : que === 'modulo' ? 'modulo' : que === 'mosaico' ? (conLazo() ? 'lazo' : 'mosaico') + (M.t.modo === 'mos' ? `-${nDe(M.t)}x${nDe(M.t)}` : '') : 'pieza'}-${pat.id}-${M.P.p}`;
    const hacer = async a4 => {
      const M = medidas(pat);
      if (que !== 'mosaico' && que !== 'numerada' && que !== 'contraluz' && !M.cabe) { $('pdf-msg').textContent = 'La pieza no cabe en este papel.'; return; }
      $('pdf-msg').textContent = await DIBUJO.entregar((a4 ? DIBUJO.pdfA4 : DIBUJO.pdfPapel)(M, doc => dibujar(st.espejo ? espejoDoc(doc, M.w) : doc, M), titulo(M)), `${nombre(M)}${a4 ? '-hojas-A4' : ''}${st.espejo ? '-espejo' : ''}.pdf`);
    };
    $('pdf').onclick = () => hacer(false); $('pdf-a4').onclick = () => hacer(true);
    // 3.42 · La misma plantilla en la pantalla, a tamaño real (mesa de luz), y una hoja A4 para practicar antes de la buena
    $('pdf').parentElement.insertAdjacentHTML('beforeend', `<button id="pdf-pr">✏️ ${tx('Hoja de práctica (A4)', 'Practice sheet (A4)')}</button>`);
    // 5.7 · La mesa de luz con «Solo las líneas finales» y paso a paso (en la hoja: cada paso en todas las piezas)
    const hojaQ = () => que === 'mosaico' || que === 'numerada' || que === 'contraluz';
    const finalesM = (d, M) => { if (hojaQ()) { const T = mosaicoPapel(pat, M, M.R); if (conLazo()) lazoAlDoc(d, pat, M, 0, 0.45); else T.tinta.forEach(([a, b]) => d.linea(a.x, a.y, b.x, b.y, 0, 0.45)); (T.marco || []).forEach(([a, b, c, e]) => d.linea(a, b, c, e, 0, 0.4)); } else pat.pasos.forEach(p => (p.tinta || []).forEach(e => DIBUJO.poner(d, e, q => M.cx + q.x * M.R, q => M.cy - q.y * M.R, M.R, 0, 0.45))); };
    const luz = () => { const M = medidas(pat); if (!hojaQ() && !M.cabe) { $('pdf-msg').textContent = tx('La pieza no cabe en este papel.', 'The piece does not fit on this paper.'); return tx('La pieza no cabe en este papel.', 'The piece does not fit on this paper.'); } if (!M.ok) return; const fin = d => finalesM(d, M); TERMINAR.mesaLuz({ id: idMesa(M), titulo: titulo(M), w: M.w, h: M.h, dibujar: d => dibujar(d, M), finales: que === 'modulo' ? null : fin, pasos: que === 'modulo' ? null : pasosMesa(pat, M, hojaQ(), fin) || pasosRed(M, fin), zonas: zonasMesa(M), alCerrar: () => H.refrescar && H.refrescar(), alTerminar: () => H.comprobar && H.comprobar() }); };
    // 6.4 · Zonas de n × n piezas alrededor de la pieza del centro (en el mosaico que llena la hoja, sin girar)
    const zonasMesa = M => { if (!hojaQ() || M.obra || M.t.modo === 'mos' || giroDe(pat)) return null; const r = red(pat), sx = r.sx * M.R, sy = r.sy * M.R, Z = [];
      for (const n of [1, 3, 5]) { const w = n * sx, h = n * sy; if (w > M.w - 2 * M.m + 0.01 || h > M.h - 2 * M.m + 0.01) break; Z.push({ nombre: n === 1 ? tx('Una pieza', 'One piece') : tx(`Un bloque de ${n} × ${n} piezas`, `A block of ${n} × ${n} pieces`), caja: { x0: M.cx - w / 2, y0: M.cy - h / 2, x1: M.cx + w / 2, y1: M.cy + h / 2 } }); }
      return Z.length ? Z : null; };
    // Sin pasos con compás (los alicatados, que se trazan con los del libro en Trazar): primero la red de las piezas y luego las líneas finales
    // 6.4 · Y entre medias, las rectas de una dirección cada vez (con la regla, sin girarla), si el dibujo las tiene
    // 8.2.1: con «Lazo» en un alicatado de cinta doble, esas rectas son los dos bordes de la cinta
    const rectasHoja = (M, T) => conLazo() ? lineasLazo(pat, M).map(([a, b, c, d]) => [GEO.P(a, b), GEO.P(c, d)]) : T.tinta;
    const pasosRed = (M, fin) => { if (!hojaQ()) return null; const T = mosaicoPapel(pat, M, M.R), FD = familiasDir(rectasHoja(M, T)) || [];
      const titulos = [tx('Paso 1: la red de las piezas (sus bordes), a lápiz y muy suave', 'Step 1: the grid of pieces (their edges), in light pencil'), ...FD.map((f, i) => tx(`Paso ${i + 2}: ${nombreDir(f.ang)}${f.ang === null ? '' : ', con la regla sin girarla'}`, `Step ${i + 2}: ${nombreDir(f.ang)}${f.ang === null ? '' : ', with the ruler without turning it'}`)), tx('Las líneas finales', 'The final lines')];
      return { titulos, dibujar: (d, k, est) => {
        if (k === 0) { T.bordes.forEach(([a, b]) => d.linea(a.x, a.y, b.x, b.y, 0, 0.3)); return; }
        if (d.estilo) d.estilo({ grueso: 1, negro: false }); T.bordes.forEach(([a, b]) => d.linea(a.x, a.y, b.x, b.y, 0.62, 0.2));
        if (k > FD.length) { if (d.estilo) d.estilo(est); fin(d); return; }
        for (let j = 0; j < k - 1; j++) FD[j].s.forEach(([a, b]) => d.linea(a.x, a.y, b.x, b.y, 0.62, 0.2));
        if (d.estilo) d.estilo(est); FD[k - 1].s.forEach(([a, b]) => d.linea(a.x, a.y, b.x, b.y, 0, 0.45)); } }; };
    $('pdf-luz').onclick = luz;
    H.luz = luz;
    const bajar = async v => { ponerPrincipal(v); const M = medidas(pat); if (!M.ok) return tx('El margen es demasiado grande para este papel.', 'The margin is too large for this paper.'); return DIBUJO.entregar(DIBUJO.pdfPapel(M, doc => dibujar(st.espejo ? espejoDoc(doc, M.w) : doc, M), titulo(M)), `${nombre(M)}${st.espejo ? '-espejo' : ''}.pdf`); };
    // 6.4 · Elegir el método pone su plantilla; lo que lleva calcado la mesa de luz; la caja de lo dibujado (medidas de control)
    H.elegir = v => { if (v === 'calcar' && principal() === 'calcar') return; if (v === 'contraluz' && que === 'contraluz') return; ponerPrincipal(v); };
    const idMesa = M => `${pat.id}-${que}${conLazo() ? '-lazo' : ''}-${M.P.p}`;
    H.progreso = () => { const M = medidas(pat); return M.ok ? TERMINAR.progreso(idMesa(M)) : null; };
    H.caja = () => { const M = medidas(pat); if (!M.ok) return null; const d = TERMINAR.docSVG(M.w, M.h); finalesM(d, M); return d.caja(); };
    $('pq-esp').checked = !!st.espejo; $('pq-esp').onchange = e => { st.espejo = e.target.checked; guardar(); };
    H.contraluz = () => bajar('contraluz'); H.calcar = () => bajar('calcar');
    H.svg = () => $('svg-rot').click();
    $('pdf-pr').onclick = async () => { $('pdf-msg').textContent = await DIBUJO.entregar(hojaPractica(pat), `practica-${pat.id}.pdf`); };
    // Rotulador para Cricut (3.8): el mosaico de la plantilla, solo líneas, en mm y con el tamaño del papel
    $('svg-rot').onclick = async () => {
      const M = medidas(pat); if (!M.ok) { $('pdf-msg').textContent = 'El margen es demasiado grande para este papel.'; return; }
      $('pdf-msg').textContent = await DIBUJO.entregar(new Blob([svgRotulador(pat, M, !!st.rotEje)], { type: 'image/svg+xml' }), `rotulador-${pat.id}-${M.P.p}.svg`);
    };
    // 3.14 · Lámina y corte láser (como en Mosaicos)
    const lamPintar = () => $('lam-l').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === (st.lamLinea || '')));
    $('lam-l').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; st.lamLinea = b.dataset.v || undefined; guardar(); lamPintar(); pintar(); };
    $('lam-lista').checked = !!st.lamLista; $('lam-lista').onchange = e => { st.lamLista = e.target.checked; guardar(); };
    lamPintar();
    for (const [id, modo] of [['svg-las', 'piezas'], ['svg-cel', 'celosia']]) $(id).onclick = async () => {
      const M = medidas(pat); if (!M.ok) { $('pdf-msg').textContent = 'El margen es demasiado grande para este papel.'; return; }
      $('pdf-msg').textContent = await DIBUJO.entregar(new Blob([svgLaser(pat, M, modo)], { type: 'image/svg+xml' }), `laser-${modo}-${pat.id}-${M.P.p}.svg`);
    };
    if ($('rot-eje')) { $('rot-eje').checked = !!st.rotEje; $('rot-eje').onchange = e => { st.rotEje = e.target.checked; guardar(); }; }
    // Marcapáginas (3.10)
    if ($('marca-tarj')) {
      const mpA = () => +(st.mpa || 1), mpC = () => +(st.mpc || 1.5);
      const pintarMarca = () => {
        for (const [id, v] of [['mp-a', mpA()], ['mp-c', mpC()]]) $(id).querySelectorAll('button').forEach(b => { const on = +b.dataset.v === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
        const R = svgMarca(pat, mpA(), mpC(), true); $('mp-vista').innerHTML = R.svg;
        $('mp-info').textContent = (R.n < 20 ? '⚠️ Con este tamaño las piezas salen demasiado pequeñas para cortarlas: elige «Grande». ' : '') + `4,5 × 15 cm · ${R.n} huecos para cortar · cinta de ${String(+(mpC() / 10).toFixed(2)).replace('.', ',')} cm. Los huecos demasiado pequeños o estrechos para la cuchilla no se cortan.`;
      };
      $('mp-a').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; st.mpa = b.dataset.v; guardar(); pintarMarca(); };
      $('mp-c').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; st.mpc = b.dataset.v; guardar(); pintarMarca(); };
      $('mp-svg').onclick = async () => { $('mp-msg').textContent = await DIBUJO.entregar(new Blob([svgMarca(pat, mpA(), mpC(), false).svg], { type: 'image/svg+xml' }), `marcapaginas-${pat.id}.svg`); };
      pintarMarca();
    }
    pintar();
    if (H.refrescar) H.refrescar(); if (H.control) H.control();
    // 3.14 · Compara tu dibujo (en Calcar): la foto del papel contra las líneas del mosaico de la plantilla
    if (modo !== 'proyecto' && typeof COMPARAR !== 'undefined') { const pn = $('etapa').querySelector('.panel') || $('etapa'); pn.insertAdjacentHTML('beforeend', COMPARAR.tarjeta());
      COMPARAR.enlazar({ get w() { return medidas(pat).w; }, get h() { return medidas(pat).h; }, segs: () => { const M = medidas(pat); return rectasHoja(M, mosaicoPapel(pat, M, M.R)); } }); }
  }
  // ---- 4.0 · Paquete para vender (Etsy): un ZIP con la lámina en A4 y Carta, la numerada (si hay colores), los SVG para Cricut y
  // corte láser, el marcapáginas, dos imágenes para el anuncio (2000 px) y un LEEME con instrucciones y licencia en castellano e inglés.
  // Usa el tamaño de pieza elegido en Calcar; con el plan de obra, la hoja de la obra (un solo papel).
  const ETSY_FIRMA = 'Estudio Otto · Almería';
  const ETSY_PAPELES = [['A4', 'A4', 21, 29.7], ['Carta', 'US Letter', 21.59, 27.94]];
  const etsyFirma = () => (String(EST.etsyFirma == null ? ETSY_FIRMA : EST.etsyFirma).trim() || ETSY_FIRMA).slice(0, 60);
  function tarjetaEtsy(pat) {
    const lic = EST.etsyLic === 'comercial' ? 'comercial' : 'personal';
    return `<section class="tarj" id="etsy-tarj"><h2 style="margin-top:0">${tx('Paquete para vender (Etsy)', 'Pack to sell (Etsy)')}</h2>
            <p class="muted" style="margin:0">${tx('Un archivo ZIP listo para venderlo como descarga digital: la lámina para pintar en A4 y en Carta (EE. UU.), la numerada si ya has elegido colores, los SVG para Cricut y corte láser, el marcapáginas, dos imágenes de 2000 px para el anuncio y un LEEME con las instrucciones y la licencia, en castellano e inglés. Lleva la pieza del tamaño elegido arriba.', 'A ZIP file ready to sell as a digital download: the colouring sheet in A4 and US Letter, the paint-by-number sheet if you have chosen colours, the SVG files for Cricut and laser cutting, the bookmark, two 2000 px images for the listing and a README with instructions and licence, in Spanish and English. It uses the piece size chosen above.')}</p>
            <label class="campo mt"><span>${tx('Firma (va en las láminas y en el LEEME)', 'Signature (on the sheets and the README)')}</span><input type="text" id="etsy-firma" maxlength="60" autocomplete="off" value="${esc(etsyFirma())}"></label>
            <p style="margin:12px 0 4px" id="etsy-lic-l">${tx('Licencia para el comprador', 'Licence for the buyer')}</p>
            <div class="ops" role="group" aria-labelledby="etsy-lic-l" id="etsy-lic"><button data-v="personal" aria-pressed="${lic === 'personal'}">${tx('Solo uso personal', 'Personal use only')}</button><button data-v="comercial" aria-pressed="${lic === 'comercial'}">${tx('Personal y venta de objetos hechos a mano', 'Personal and sale of handmade items')}</button></div>
            <p class="muted" style="margin:10px 0 0">⚖️ ${tx('Antes de ponerlo a la venta, comprueba que puedes vender este diseño. Origen:', 'Before you list it, check that you may sell this design. Source:')} <span translate="no">${esc(COL.credito(pat))}</span>.</p>
            <div class="ops mt"><button class="prim" id="etsy-zip">${tx('Descargar el paquete (ZIP)', 'Download the pack (ZIP)')}</button></div>
            <p class="muted" id="etsy-msg" role="status" style="margin:6px 0 0"></p></section>`;
  }
  // El papel del paquete: la pieza del tamaño elegido, en una hoja de w × h cm con 1,5 cm de margen y el mosaico repetido llenándola
  function etsyMedidas(pat, M0, w, h) {
    if (suelto(pat)) { const m = 1.5, R = (Math.min(w, h) - 2 * m) / 2 / 1.1; return { w, h, m, R, Rmax: R, t: { modo: 'radio', v: R }, cabe: true, cols: 0, filas: 0, ok: true, cx: w / 2, cy: h / 2, P: { p: 'medida', o: 'v', w, h, m } }; }   // 8.2.3: una estrella suelta, lo más grande que cabe
    const m = 1.5, uw = w - 2 * m, uh = h - 2 * m, { sx, sy } = red(pat);
    return medidasCon(pat, { modo: 'radio', v: M0.R }, w, h, m, uw, uh, Math.min(uw, uh) / 2 / pat.vista, { p: 'medida', o: 'v', w, h, m }, sx, sy);
  }
  // 8.2.3 · Las líneas finales de la hoja o de la obra, en cm, sin el marco: con «Lazo», los dos bordes de la cinta. También en las estrellas sueltas
  function lineasFinales(pat, M) {
    if (conLazoPapel(pat, true)) return lineasLazo(pat, M);
    if (!suelto(pat)) return mosaicoPapel(pat, M, M.R).tinta.map(([a, b]) => [a.x, a.y, b.x, b.y]);
    const d = docLineas(); pat.pasos.forEach(p => (p.tinta || []).forEach(e => DIBUJO.poner(d, e, q => M.cx + q.x * M.R, q => M.cy - q.y * M.R, M.R, 0, 0.3)));
    return d.L.concat(d.C.flatMap(([x, y, r]) => Array.from({ length: 144 }, (_, i) => [i, i + 1].flatMap(k => [x + r * Math.cos(k * Math.PI / 72), y + r * Math.sin(k * Math.PI / 72)]))));
  }
  const marcoFinal = (pat, M) => M.obra ? obraMarco(pat, M.obra).lineas : [];
  // La celosía de una estrella suelta: cada pieza encogida 1 mm y un aro alrededor
  const svgCelosiaSuelta = (pat, M) => { const mm = v => (v * 10).toFixed(2), a = v => 'M' + v.map(([x, y]) => mm(x) + ',' + mm(y)).join('L') + 'Z', en = (v, k = 1) => { const q = v.map(p => [M.cx + p.x * M.R * k, M.cy - p.y * M.R * k]); return areaPol(q) < 0 ? q.reverse() : q; }, { caras } = CARAS.calcular(pat);
    const pts = caras.flatMap(c => c.v), rm = Math.max(...pts.map(p => Math.hypot(p.x, p.y))), fuera = pat.marco === 'hexagono' && pat.cintaTrazado ? geoCinta(pat).borde.v : Array.from({ length: 144 }, (_, i) => GEO.P(rm * Math.cos(i * Math.PI / 72), rm * Math.sin(i * Math.PI / 72)));
    return SVG_PIE(M, pat, mm, [a(en(fuera, 1 + 0.2 / M.R)), ...caras.flatMap(c => encogerPartes(en(c.v), 0.1)).filter(q => q.length > 2 && Math.abs(areaPol(q)) >= 0.01).map(a)], 'Corte láser · celosía · ', EST_LAS); };
  // La lámina para pintar: solo las líneas finales del mosaico, en gris, con su marco (como la plantilla «Mosaico repetido» sin guías)
  const etsyLamina = (pat, M, titulo) => DIBUJO.pdfPapel(M, doc => { [...lineasFinales(pat, M), ...marcoFinal(pat, M)].forEach(([a, b, c, d]) => doc.linea(a, b, c, d, 0.35, 0.3)); }, titulo);
  // La numerada para pintar: líneas en gris claro, el número del color en cada pieza y la leyenda abajo
  const etsyNumerada = (pat, M, titulo) => DIBUJO.pdfPapel(M, doc => {
    const lz = conLazoPapel(pat, true), N = numerosPapel(pat, M, lz, true); rellenosPDF(doc, N);
    if (lz || !juntaPDF(doc, N)) lineasFinales(pat, M).forEach(([a, b, c, d]) => doc.linea(a, b, c, d, EST.numGris ? 0.1 : 0.55, 0.2));
    N.nums.forEach(q => doc.texto(q.x - 0.0098 * q.pt * String(q.n).length, q.y + 0.0123 * q.pt, String(q.n), q.pt, numG(q)));
    marcoFinal(pat, M).forEach(([a, b, c, d]) => doc.linea(a, b, c, d, 0.35, 0.3)); leyendaPDF(doc, M, N.ley);
  }, titulo);
  // Las imágenes del anuncio: la lámina con tus colores (o solo las líneas, si aún no hay colores), entera y en un cuadrado del centro
  function etsyImagenes(pat, M) {
    const st = PP(pat.id), hay = leyenda(st.colores).length > 0, [x0, x1, y0, y1] = zonaCorte(M);
    const lado = Math.min(x1 - x0, y1 - y0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, lz = conLazoPapel(pat, true);
    // 8.2.3 · Con «Lazo» y colores: la obra, como en Terminar; una hoja, las piezas con la cinta encima, de su color
    if (lz && hay) {
      const G = M.obra, R = M.R, S = G && obraSVG(pat, G, true, { suf: 'et' }), C = !G && !suelto(pat) && cortePapel(pat, true, M), k = C && C.caja, h = k && Math.max(...k.map(Math.abs)), Z = !G && zonaLazo(pat, M);
      const H = !G && !suelto(pat) && !cintaDoble(pat) && cintaHoja(pat, M), ox = suelto(pat) ? M.cx : k ? M.w / 2 - (k[0] + k[1]) / 2 * R : 0, oy = suelto(pat) ? M.cy : k ? M.h / 2 + (k[2] + k[3]) / 2 * R : 0;
      const dib = G ? '' : suelto(pat) ? svgSuelto(pat, st.colores, st.lineas, -1) : gGiro(C.g, svgColor(pat, st.colores, st.lineas, -1, h, null, true)) + (H ? cintaPintada(pat, H.geo, H.ancho) : '');
      const cuerpo = G ? S.cuerpo : `<defs><clipPath id="etsy-c">${Z.map(P => `<polygon points="${P.map(p => f(p.x) + ',' + f(p.y)).join(' ')}"/>`).join('')}</clipPath></defs><g clip-path="url(#etsy-c)"><g transform="translate(${ox.toFixed(4)} ${oy.toFixed(4)}) scale(${R.toFixed(5)})">${dib}</g></g>`;
      const vb = (a, b, w, v) => G ? [S.x0 + a / R, S.y0 + b / R, w / R, v / R].map(q => q.toFixed(4)).join(' ') : [a, b, w, v].map(q => q.toFixed(4)).join(' '), op = { trazo: G ? S.trazo : 0.045 / R };
      return { hay, entera: DIBUJO.imagen(cuerpo, vb(0, 0, M.w, M.h), op), cuadrada: DIBUJO.imagen(cuerpo, vb(cx - lado / 2, cy - lado / 2, lado, lado), op) };
    }
    let pz = '';
    if (hay) { const N = numerosPapel(pat, M.obra ? M : Object.assign({}, M, { m: -4 * M.R })); pz = N.nums.filter(q => q.poli).map(q => `<path d="M${q.poli.map(p => f(p.x) + ' ' + f(p.y)).join('L')}Z" fill="${q.h}" stroke="${q.h}" stroke-width="0.02"/>`).join(''); }
    const ln = [...lineasFinales(pat, M), ...marcoFinal(pat, M)].map(([a, b, c, d]) => `M${f(a)} ${f(b)}L${f(c)} ${f(d)}`).join('');
    const cuerpo = `<defs><clipPath id="etsy-c"><rect x="${f(x0)}" y="${f(y0)}" width="${f(x1 - x0)}" height="${f(y1 - y0)}"/></clipPath></defs><g clip-path="url(#etsy-c)">${pz}</g><path d="${ln}" fill="none" stroke="#1f1d1a" stroke-width="${hay ? 0.045 : 0.035}" stroke-linecap="round" stroke-linejoin="round"/>`;
    return { hay, entera: DIBUJO.imagen(cuerpo, `0 0 ${f(M.w)} ${f(M.h)}`), cuadrada: DIBUJO.imagen(cuerpo, `${f(cx - lado / 2)} ${f(cy - lado / 2)} ${f(lado)} ${f(lado)}`) };
  }
  function etsyLeeme(pat, M, arch, o) {
    const pieza = tamTxt(pat, M.R), lic = o.lic === 'comercial', año = new Date().getFullYear();
    return [`${pat.nombre} — ${COL.nombre}`, o.firma, '',
      'CONTENIDO', ...arch.map(a => `- ${a[0]}: ${a[1]}`), '',
      'CONTENTS', ...arch.map(a => `- ${a[0]}: ${a[2]}`), '',
      `CÓMO IMPRIMIR: imprime los PDF al 100 % («Tamaño real»), sin «Ajustar a la página». Comprueba la medida con la raya de 5 cm del pie. La lámina lleva el mosaico a tamaño real (${pieza}). Para acuarela, imprime en papel de 200 g o más si tu impresora lo admite, o calca la lámina.`,
      `HOW TO PRINT: print the PDF files at 100% ("Actual size"), not "Fit to page". Check the scale with the 5 cm ruler at the bottom. The sheet shows the pattern at full size (${pieza.replace('radio de la pieza', 'piece radius').replace('pieza de', 'piece').replace('de lado', 'side')}). For watercolour, print on 200 gsm paper or heavier if your printer allows it, or trace the sheet.`, '',
      'CRICUT: en Design Space, Subir › Subir imagen › elige el SVG. Para dibujar con rotulador, pon las capas en «Dibujar». Para cortar, usa el SVG de corte. Los SVG ya están a tamaño real (en mm): no cambies su tamaño.',
      'CRICUT: in Design Space, Upload › Upload image › choose the SVG. To draw with a pen, set the layers to "Draw". To cut, use the cutting SVG. The SVG files are already at full size (in mm): do not resize them.', '',
      'CORTE LÁSER: el SVG de corte va en rojo, con línea de 0,1 mm, en milímetros. Prueba antes en un trozo del material.',
      'LASER CUTTING: the cutting SVG is in red, with a 0.1 mm line, in millimetres. Test on a scrap of the material first.', '',
      'LICENCIA', lic
        ? 'Puedes usar estos archivos para ti y vender los objetos que hagas a mano con ellos (impresos, pintados, cortados o grabados). No puedes revender, compartir ni distribuir los archivos, ni completos ni modificados, en digital.'
        : 'Solo para uso personal. No puedes revender, compartir ni distribuir los archivos, ni completos ni modificados, ni vender lo que hagas con ellos.',
      'LICENCE', lic
        ? 'You may use these files for yourself and sell the items you make by hand with them (printed, painted, cut or engraved). You may not resell, share or distribute the files, whole or modified, in digital form.'
        : 'Personal use only. You may not resell, share or distribute the files, whole or modified, or sell what you make with them.', '',
      `Origen del diseño / Design source: ${COL.credito(pat)}.`,
      `© ${año} ${o.firma}.`, ''].join('\r\n');
  }
  async function paqueteEtsy(pat) {
    const M0 = medidas(pat); if (!M0.ok) throw new Error(tx('El margen es demasiado grande para este papel.', 'The margin is too large for this paper.'));
    const o = { firma: etsyFirma(), lic: EST.etsyLic === 'comercial' ? 'comercial' : 'personal' }, st = PP(pat.id), hay = leyenda(st.colores).length > 0;
    const titulo = `${pat.nombre} · ${o.firma}`, out = [], arch = [], poner = (nombre, datos, es, en) => { out.push({ nombre, datos }); arch.push([nombre, es, en]); };
    const papeles = M0.obra ? [['obra', 'tu obra', 'your artwork', M0]] : ETSY_PAPELES.map(([k, es, w, h]) => [k, es, k === 'A4' ? 'A4' : 'US Letter', etsyMedidas(pat, M0, w, h)]);
    for (const [k, es, en, M] of papeles) poner(`lamina-${k}.pdf`, etsyLamina(pat, M, titulo), `lámina para pintar, ${es}`, `colouring sheet, ${en}`);
    if (hay) for (const [k, es, en, M] of papeles) poner(`numerada-${k}.pdf`, etsyNumerada(pat, M, titulo), `numerada para pintar con su leyenda de colores, ${es}`, `paint-by-number sheet with its colour key, ${en}`);
    const M = papeles[0][3];
    poner(`cricut-rotulador-${papeles[0][0]}.svg`, suelto(pat) ? (mm => SVG_PIE(M, pat, mm, [...lineasFinales(pat, M), ...marcoFinal(pat, M)].map(([a, b, c, d]) => `M${mm(a)},${mm(b)}L${mm(c)},${mm(d)}`), '', EST_ROT))(v => (v * 10).toFixed(2)) : svgRotulador(pat, M, false), 'líneas para dibujar con rotulador (Cricut), a tamaño real', 'lines to draw with a pen (Cricut), full size');
    poner(`corte-laser-celosia-${papeles[0][0]}.svg`, suelto(pat) ? svgCelosiaSuelta(pat, M) : svgLaser(pat, M, 'celosia'), 'celosía para corte láser o Cricut, a tamaño real', 'lattice for laser or Cricut cutting, full size');
    if (pat.rep) poner('marcapaginas.svg', svgMarca(pat, 1, 1.5, false).svg, 'marcapáginas calado de 4,5 × 15 cm (Cricut)', 'cut-out bookmark, 4.5 × 15 cm (Cricut)');
    const I = etsyImagenes(pat, M);
    poner('anuncio-entera.png', await I.entera, `imagen de la lámina para el anuncio (2000 px)${I.hay ? ', con los colores' : ''}`, `listing image of the sheet (2000 px)${I.hay ? ', in colour' : ''}`);
    poner('anuncio-cuadrada.png', await I.cuadrada, 'imagen cuadrada para la miniatura del anuncio (2000 × 2000 px)', 'square image for the listing thumbnail (2000 × 2000 px)');
    out.unshift({ nombre: 'LEEME-README.txt', datos: etsyLeeme(pat, M, arch, o) });
    return { blob: await ZIP.crear(out), n: out.length };
  }
  function enlazarEtsy(pat) {
    if (!$('etsy-tarj')) return;
    $('etsy-firma').onchange = e => { EST.etsyFirma = e.target.value; guardar(); };
    $('etsy-lic').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; EST.etsyLic = b.dataset.v; guardar(); $('etsy-lic').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
    $('etsy-zip').onclick = async () => {
      const b = $('etsy-zip'), msg = $('etsy-msg'); EST.etsyFirma = $('etsy-firma').value; guardar();
      b.disabled = true; msg.textContent = tx('Preparando el paquete…', 'Preparing the pack…');
      try { const R = await paqueteEtsy(pat); msg.textContent = await DIBUJO.entregar(R.blob, `etsy-${pat.id}.zip`); }
      catch (e) { msg.textContent = (e && e.message && /margen|margin/.test(e.message)) ? e.message : tx('No se ha podido preparar el paquete.', 'The pack could not be prepared.'); }
      finally { b.disabled = false; }
    };
  }
  // ---- 4.8 · Tres exportaciones nuevas en Calcar › Exportar: certificado de autenticidad (PDF A5), plantillas de estarcido
  // por colores (un SVG por color, en un ZIP) y vídeo vertical de cómo se dibuja (paso a paso, grabado en el navegador).
  const hoyISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const fechaTxt = iso => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return m ? `${+m[3]}-${+m[2]}-${m[1]}` : ''; };
  const slugN = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'color';
  const conVideo = pat => !COL.deMosaicos && Array.isArray(pat.pasos) && pat.pasos.some(p => (p.cons || []).length || (p.tinta || []).length);
  function tarjetasNuevas(pat) {
    const c = PP(pat.id).cert || {}, pu = String(EST.estP || '1.5');
    return `<section class="tarj" id="cert-tarj"><h2 style="margin-top:0">${tx('Certificado de autenticidad', 'Certificate of authenticity')}</h2>
            <p class="muted" style="margin:0">${tx('Un PDF en A5 para acompañar la obra original: la miniatura con tus colores, el título, el número, la técnica, las medidas del papel, la fecha y el origen del diseño. Lleva un círculo de 4,1 cm para el sello en seco y una línea para tu firma.', 'An A5 PDF to go with the original artwork: the thumbnail in your colours, the title, the number, the medium, the paper size, the date and the design source. It has a 4.1 cm circle for the embossed seal and a line for your signature.')}</p>
            <label class="campo mt"><span>${tx('Título de la obra', 'Title of the artwork')}</span><input type="text" id="cert-tit" maxlength="70" autocomplete="off" value="${esc(c.tit || pat.nombre)}"></label>
            <div class="ob-dos"><label class="campo"><span>${tx('Número', 'Number')}</span><input type="number" id="cert-n" min="1" max="9999" inputmode="numeric" value="${esc(c.n || '')}"></label>
            <label class="campo"><span>${tx('De (tirada, opcional)', 'Of (edition, optional)')}</span><input type="number" id="cert-de" min="1" max="9999" inputmode="numeric" value="${esc(c.de || '')}"></label></div>
            <label class="campo"><span>${tx('Técnica', 'Medium')}</span><input type="text" id="cert-tec" maxlength="60" autocomplete="off" value="${esc(c.tec || tx('Acuarela y tinta sobre papel', 'Watercolour and ink on paper'))}"></label>
            <label class="campo"><span>${tx('Fecha', 'Date')}</span><input type="date" id="cert-f" value="${esc(c.f || hoyISO())}"></label>
            <p class="muted" style="margin:8px 0 0">${tx('Firma: la del paquete para Etsy', 'Signature: the one in the Etsy pack')} (<span id="cert-firma" translate="no">${esc(etsyFirma())}</span>).</p>
            <div class="ops mt"><button class="prim" id="cert-pdf">${tx('Descargar el certificado (PDF)', 'Download the certificate (PDF)')}</button></div>
            <p class="muted" id="cert-msg" role="status" style="margin:6px 0 0"></p></section>
          <section class="tarj" id="est-tarj"><h2 style="margin-top:0">${tx('Plantillas de estarcido por colores', 'Stencils by colour')}</h2>
            <p class="muted" style="margin:0">${tx('Una plantilla por color, a tamaño real, para cortarla con la Cricut en acetato, vinilo o cartulina y pintar con esponja o brocha de estarcir en una pared, una caja o una tela. Cada pieza se encoge un poco para dejar un puente que sujeta la plantilla. Las cuatro marcas redondas de las esquinas son iguales en todas: sirven para colocarlas en el mismo sitio.', 'One stencil per colour, at full size, to cut with a Cricut in acetate, vinyl or card and paint with a sponge or stencil brush on a wall, a box or fabric. Each piece shrinks a little to leave a bridge that holds the stencil together. The four round marks in the corners are the same on every stencil: use them to line them up.')}</p>
            <p style="margin:12px 0 4px" id="est-p-l">${tx('Ancho del puente', 'Bridge width')}</p>
            <div class="ops" role="group" aria-labelledby="est-p-l" id="est-p">${['1', '1.5', '2'].map(v => `<button data-v="${v}" aria-pressed="${v === pu}">${v.replace('.', ',')} mm</button>`).join('')}</div>
            <p class="muted" id="est-info" style="margin:8px 0 0"></p>
            <div class="ops mt"><button class="prim" id="est-zip">${tx('Descargar las plantillas (ZIP)', 'Download the stencils (ZIP)')}</button></div>
            <p class="muted" id="est-msg" role="status" style="margin:6px 0 0"></p></section>
          ${conVideo(pat) ? `<section class="tarj" id="vid-tarj"><h2 style="margin-top:0">${tx('Vídeo de cómo se dibuja', 'Video of how it is drawn')}</h2>
            <p class="muted" style="margin:0">${tx('Un vídeo vertical (1080 × 1920) de unos 20 segundos: el dibujo se traza solo, paso a paso, primero a lápiz y luego a tinta, se pinta con tus colores y termina con tu firma. Para Instagram, TikTok o la ficha de Etsy. Se graba en el momento: deja la app abierta hasta que termine.', 'A vertical video (1080 × 1920) of about 20 seconds: the drawing draws itself, step by step, first in pencil and then in ink, is painted in your colours and ends with your signature. For Instagram, TikTok or the Etsy listing. It is recorded live: keep the app open until it finishes.')}</p>
            <div class="ops mt"><button class="prim" id="vid-grabar">${tx('Grabar el vídeo', 'Record the video')}</button></div>
            <p class="muted" id="vid-msg" role="status" style="margin:6px 0 0"></p></section>` : ''}`;
  }
  // La hoja del papel elegido, en pequeño, dentro de la caja (bx, by, lado) de otra página: los colores y las líneas finales
  function miniaturaPDF(doc, pat, M, bx, by, lado) {
    const s = Math.min(lado / M.w, lado / M.h), ox = bx + (lado - M.w * s) / 2, oy = by + (lado - M.h * s) / 2, P = q => ({ x: ox + q.x * s, y: oy + q.y * s });
    const [x0, x1, y0, y1] = zonaCorte(M), lz = conLazoPapel(pat, true), N = numerosPapel(pat, M, lz, lz);
    doc.linea(ox, oy, ox + M.w * s, oy, 0.75, 0.15); doc.linea(ox + M.w * s, oy, ox + M.w * s, oy + M.h * s, 0.75, 0.15); doc.linea(ox + M.w * s, oy + M.h * s, ox, oy + M.h * s, 0.75, 0.15); doc.linea(ox, oy + M.h * s, ox, oy, 0.75, 0.15);
    const caja = [P({ x: x0, y: y0 }), P({ x: x1, y: y0 }), P({ x: x1, y: y1 }), P({ x: x0, y: y1 })];
    doc.conRecorte(caja, () => {
      const cc = lz && N.nums.length ? colorCinta(pat) : ''; if (cc) zonaLazo(pat, M).forEach(v => doc.rellenoColor(v.map(P), cc));
      N.nums.forEach(q => q.poli && doc.rellenoColor(q.poli.map(P), q.h));
      if (lz) { [...lineasLazo(pat, M), ...(suelto(pat) ? [] : marcoFinal(pat, M))].forEach(([a, b, c, d]) => { const A = P({ x: a, y: b }), B = P({ x: c, y: d }); doc.linea(A.x, A.y, B.x, B.y, 0.12, 0.05); }); }
      else if (suelto(pat)) { const X = p => ox + (M.cx + p.x * M.R) * s, Y = p => oy + (M.cy - p.y * M.R) * s; pat.pasos.forEach(p => (p.tinta || []).forEach(e => DIBUJO.poner(doc, e, X, Y, M.R * s, 0.12, 0.15))); }
      else { const T = mosaicoPapel(pat, M, M.R); T.tinta.forEach(([a, b]) => { const A = P(a), B = P(b); doc.linea(A.x, A.y, B.x, B.y, 0.12, 0.15); }); (T.marco || []).forEach(([a, b, c, d]) => { const A = P({ x: a, y: b }), B = P({ x: c, y: d }); doc.linea(A.x, A.y, B.x, B.y, 0.12, 0.15); }); }
    });
  }
  function certificadoPDF(pat, o) {
    const M = medidas(pat); if (!M.ok) throw new Error(tx('El margen es demasiado grande para este papel.', 'The margin is too large for this paper.'));
    const W = 14.8, H = 21, doc = PDFS.pagina(W, H), ancho = (t, pt) => String(t).length * pt * 0.52 / 28.35, centro = (t, y, pt, g) => doc.texto((W - ancho(t, pt)) / 2, y, t, pt, g, true);
    const rect = (x, y, w, h, g, ww) => { doc.linea(x, y, x + w, y, g, ww); doc.linea(x + w, y, x + w, y + h, g, ww); doc.linea(x + w, y + h, x, y + h, g, ww); doc.linea(x, y + h, x, y, g, ww); };
    rect(0.7, 0.7, W - 1.4, H - 1.4, 0.2, 0.5); rect(0.9, 0.9, W - 1.8, H - 1.8, 0.45, 0.15);
    centro('CERTIFICADO DE AUTENTICIDAD', 2.0, 14, 0.1); centro('Certificate of authenticity', 2.55, 9, 0.4);
    miniaturaPDF(doc, pat, M, (W - 5.4) / 2, 3.1, 5.4);
    const num = o.n ? (o.de ? `nº ${o.n} de ${o.de} · no. ${o.n} of ${o.de}` : `nº ${o.n} · no. ${o.n}`) : 'Obra única · One of a kind';
    const filas = [['Obra · Artwork', o.tit], ['Número · Number', num], ['Técnica · Medium', o.tec], ['Medidas del papel · Paper size', `${String(+M.w.toFixed(1)).replace('.', ',')} × ${String(+M.h.toFixed(1)).replace('.', ',')} cm`],
      ['Diseño basado en · Design after', COL.credito(pat)], ['Fecha · Date', fechaTxt(o.f)], ['Autor · Artist', o.firma]];
    let y = 8.95; const corta = (t, n) => t.length > n ? t.slice(0, n - 1) + '…' : t;
    for (const [k, v] of filas) { doc.texto(1.8, y, k, 7, 0.45, true); doc.texto(1.8, y + 0.42, corta(String(v || '—'), 62), 10, 0.1, true); y += 0.86; }
    doc.circulo(3.9, 17.55, 2.05, 0.55, 0.2, [1, 1]); doc.texto(3.9 - ancho('Sello en seco', 7) / 2, 17.5, 'Sello en seco', 7, 0.55, true); doc.texto(3.9 - ancho('Embossed seal', 7) / 2, 17.85, 'Embossed seal', 7, 0.55, true);
    doc.linea(7.4, 18.3, 13.2, 18.3, 0.3, 0.25); doc.texto(7.4, 18.75, 'Firma · Signature', 7, 0.45, true);
    centro('Acompaña a la obra original descrita arriba. · It accompanies the original artwork above.', 19.9, 6, 0.5);
    return doc.blob();
  }
  // Plantillas de estarcido: las piezas de cada color, ya en el papel, encogidas medio puente y recortadas a la zona del dibujo
  function plantillasEstarcido(pat, puenteMm) {
    const M = medidas(pat); if (!M.ok) throw new Error(tx('El margen es demasiado grande para este papel.', 'The margin is too large for this paper.'));
    // 8.2.3 · Con «Lazo», el hueco de cada pieza es lo que deja ver la cinta, y la cinta hace de puente (se encoge más solo si es más estrecha que el puente)
    const lz = conLazoPapel(pat, true), an = lz ? anchoLazoCm(pat, M) : 0;
    const N = numerosPapel(pat, M, lz, lz), C = zonaCorte(M), [x0, x1, y0, y1] = C, Fm = C.forma, mm = v => (v * 10).toFixed(2), d = Math.max(0, (puenteMm / 10 - an) / 2), grupos = new Map();
    for (const q of N.nums) { if (!q.poli) continue; const k = q.h.toLowerCase(); if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push(q.poli.map(p => [p.x, p.y])); }
    const r = Math.min(0.15, Math.max(0.08, M.m / 4)), mk = Math.max(r + 0.1, Math.min(M.m / 2, 0.6)), marcas = [[mk, mk], [M.w - mk, mk], [M.w - mk, M.h - mk], [mk, M.h - mk]]
      .map(([x, y]) => `M${mm(x + r)},${mm(y)}A${mm(r)},${mm(r)} 0 1 0 ${mm(x - r)},${mm(y)}A${mm(r)},${mm(r)} 0 1 0 ${mm(x + r)},${mm(y)}Z`).join('');
    const out = [];
    for (const L of N.ley) {
      const polis = grupos.get(L.h.toLowerCase()) || [], d0 = [];
      for (const P of polis) { for (const I of lz ? (d > 1e-6 ? encogerPartes(areaPol(P) < 0 ? P.slice().reverse() : P, d) : [P]) : [encogerPol(P, d)]) { if (!I) continue; const Q0 = recortarPol(I, x0, y0, x1, y1); if (Q0.length < 3) continue;
        for (const Q of Fm ? OBRAF.cortarTodos(Q0.map(([x, y]) => ({ x, y })), Fm).map(v => v.map(p => [p.x, p.y])) : [Q0]) if (Q.length > 2 && Math.abs(areaPol(Q)) > 0.0004) d0.push('M' + Q.map(([x, y]) => mm(x) + ',' + mm(y)).join('L') + 'Z'); } }
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${mm(M.w)}mm" height="${mm(M.h)}mm" viewBox="0 0 ${mm(M.w)} ${mm(M.h)}"><title>${esc(`${L.n} · ${L.nombre} · ${pat.nombre} · Mosaicos`)}</title><path d="M0,0H${mm(M.w)}V${mm(M.h)}H0Z${marcas}${d0.join('')}" fill="none" stroke="#000000" stroke-width="0.1" stroke-linejoin="round"/></svg>`;
      out.push({ L, n: d0.length, nombre: `estarcido-${L.n}-${slugN(L.nombre.replace(/^≈ /, ''))}.svg`, svg });
    }
    return { M, out, lazo: lz };
  }
  function leemeEstarcido(pat, R, puenteMm) {
    const pz = `${String(+R.M.w.toFixed(1)).replace('.', ',')} × ${String(+R.M.h.toFixed(1)).replace('.', ',')} cm`;
    const cinta = R.lazo ? ['LA CINTA: las plantillas dejan sin pintar la cinta entrelazada. Queda del color del fondo; sus bordes, con los cruces, se repasan a mano con la lámina delante.', 'THE STRAP: the stencils leave the woven strap unpainted. It stays the colour of the background; go over its edges and crossings by hand with the sheet in front of you.', ''] : [];
    return [`${pat.nombre} — ${COL.nombre}`, etsyFirma(), '', 'PLANTILLAS (de claro a oscuro: pinta en este orden)', ...R.out.map(e => `- ${e.nombre}: color ${e.L.n}, ${e.L.nombre} (${e.n} huecos)`), '',
      'STENCILS (light to dark: paint in this order)', ...R.out.map(e => `- ${e.nombre}: colour ${e.L.n} (${e.n} openings)`), '', ...cinta,
      `CÓMO CORTARLAS: en Cricut Design Space, Subir › Subir imagen › elige el SVG, sin cambiar su tamaño (ya va en mm, hoja de ${pz}). Corta en acetato para plantillas, vinilo o cartulina de 200 g. Puente de ${String(puenteMm).replace('.', ',')} mm entre piezas del mismo color.`,
      `HOW TO CUT: in Cricut Design Space, Upload › Upload image › choose the SVG, without resizing it (it is already in mm, sheet ${pz.replace(',', '.')}). Cut in stencil acetate, vinyl or 200 gsm card. ${puenteMm} mm bridge between pieces of the same colour.`, '',
      'CÓMO PINTAR: fija la primera plantilla con cinta de pintor y marca con lápiz los cuatro círculos de las esquinas. Pinta con esponja o brocha de estarcir casi seca, a toques. Deja secar y coloca la siguiente sobre las mismas marcas. Los huecos que dejan los puentes se repasan a pincel al final o se dejan como junta, como en el alicatado.',
      'HOW TO PAINT: fix the first stencil with painter\'s tape and mark the four corner circles in pencil. Dab with a sponge or an almost dry stencil brush. Let it dry and place the next one on the same marks. Touch up the bridge gaps with a brush at the end, or leave them as grout lines, as in tilework.', '',
      `Origen del diseño / Design source: ${COL.credito(pat)}.`, ''].join('\r\n');
  }
  // Vídeo: el dibujo se traza solo en un lienzo de 1080 × 1920, que se graba con MediaRecorder (MP4 si el navegador lo sabe hacer; si no, WebM)
  function tipoVideo() {
    if (typeof MediaRecorder === 'undefined' || !HTMLCanvasElement.prototype.captureStream) return null;
    return ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(t => { try { return MediaRecorder.isTypeSupported(t); } catch (e) { return false; } }) || null;
  }
  function grabarVideo(pat, avance, durTotal) {
    const tipo = tipoVideo(); if (!tipo) return Promise.reject(new Error('sin'));
    const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
    const st = PP(pat.id), ps = pat.pasos.filter(p => (p.cons || []).length || (p.tinta || []).length), caras = CARAS.calcular(pat).caras, hay = caras.some((c, i) => st.colores && st.colores[i]);
    // La caja del dibujo, en unidades del patrón
    let bx0 = Infinity, bx1 = -Infinity, by0 = Infinity, by1 = -Infinity; const ver = p => { bx0 = Math.min(bx0, p.x); bx1 = Math.max(bx1, p.x); by0 = Math.min(by0, p.y); by1 = Math.max(by1, p.y); };
    ps.forEach(p => [...(p.cons || []), ...(p.tinta || [])].forEach(e => { if (e.t === 'l') { ver(e.a); ver(e.b); } else if (e.t === 'c' || e.t === 'k') { ver(GEO.P(e.c.x - e.r, e.c.y - e.r)); ver(GEO.P(e.c.x + e.r, e.c.y + e.r)); } else if (e.v) e.v.forEach(ver); }));
    if (!isFinite(bx0)) { bx0 = by0 = -1; bx1 = by1 = 1; }
    const S = Math.min(940 / (bx1 - bx0), 1040 / (by1 - by0)), cx = (bx0 + bx1) / 2, cy = (by0 + by1) / 2, X = p => W / 2 + (p.x - cx) * S, Y = p => 960 - (p.y - cy) * S;
    const fuente = (getComputedStyle(document.body).fontFamily || 'serif');
    // Un elemento, dibujado hasta la fracción t (0 a 1)
    const trazar = (e, t) => {
      if (t <= 0 || e.t === 'x') return; t = Math.min(1, t); g.beginPath();
      if (e.t === 'l') { g.moveTo(X(e.a), Y(e.a)); g.lineTo(X(e.a) + (X(e.b) - X(e.a)) * t, Y(e.a) + (Y(e.b) - Y(e.a)) * t); }
      else if (e.t === 'c') g.arc(X(e.c), Y(e.c), e.r * S, 0, -2 * Math.PI * t, true);
      else if (e.t === 'k') { const n = Math.max(2, Math.ceil(48 * t)); for (let i = 0; i <= n; i++) { const a = e.a1 + (e.a2 - e.a1) * t * i / n, q = GEO.add(e.c, GEO.pol(e.r, a)); i ? g.lineTo(X(q), Y(q)) : g.moveTo(X(q), Y(q)); } }
      else if (e.v) { const v = e.z ? [...e.v, e.v[0]] : e.v, L = v.length - 1, k = t * L; g.moveTo(X(v[0]), Y(v[0])); for (let i = 1; i <= Math.ceil(k); i++) { const a = v[i - 1], b = v[i], u = Math.min(1, k - (i - 1)); g.lineTo(X(a) + (X(b) - X(a)) * u, Y(a) + (Y(b) - Y(a)) * u); } }
      g.stroke();
    };
    const total = durTotal || 20, fin = 3.2, lz = conLazoPapel(pat, true) && !cintaDoble(pat), pintura = hay || lz ? 2.2 : 0, porPaso = Math.max(0.35, (total - fin - pintura - 1) / Math.max(1, ps.length)), tDib = 1 + ps.length * porPaso, tPin = tDib + pintura, tFin = tPin + fin;
    const firma = etsyFirma(), titulo = pat.nombre;
    const texto = (t, x, y, px, col, alin = 'center', peso = '') => { g.fillStyle = col; g.font = `${peso} ${px}px ${fuente}`; g.textAlign = alin; g.fillText(t, x, y); };
    const cuadro = s => {
      g.fillStyle = '#f7f3ea'; g.fillRect(0, 0, W, H); g.lineCap = 'round'; g.lineJoin = 'round';
      texto(titulo.length > 34 ? titulo.slice(0, 33) + '…' : titulo, W / 2, 250, 64, '#1f1d1a', 'center', '600'); texto(COL.credito(pat).slice(0, 60), W / 2, 320, 32, '#6b655c');
      const i = Math.min(ps.length, Math.floor(Math.max(0, s - 1) / porPaso));
      // Color: las caras se van llenando al final
      g.save(); g.beginPath(); g.rect(X(GEO.P(bx0, 0)), Y(GEO.P(0, by1)), (bx1 - bx0) * S, (by1 - by0) * S); g.clip();
      // 8.2.3 · En las piezas que se repiten, las de alrededor también, recortadas por la pieza (antes asomaban trozos por un lado y faltaban por el otro)
      const vecinas = suelto(pat) || !pat.rep ? [GEO.P(0, 0)] : CARAS.desplazamientos(pat, 3), recV = !suelto(pat) && pat.rep && pat.borde && pat.borde.v;
      if (hay && s > tDib) { g.save(); if (recV) { g.beginPath(); recV.forEach((q, j) => j ? g.lineTo(X(q), Y(q)) : g.moveTo(X(q), Y(q))); g.closePath(); g.clip(); } g.globalAlpha = Math.min(1, (s - tDib) / Math.max(0.1, pintura * 0.8)); caras.forEach((c, k) => { const h = st.colores[k]; if (!h) return; g.fillStyle = h; g.beginPath(); for (const w of vecinas) { c.v.forEach((q, j) => { const p = GEO.add(q, w); j ? g.lineTo(X(p), Y(p)) : g.moveTo(X(p), Y(p)); }); g.closePath(); } g.fill(); }); g.globalAlpha = 1; g.restore(); }
      ps.forEach((p, k) => {
        const t0 = 1 + k * porPaso, u = (s - t0) / porPaso; if (u <= 0) return;
        const cons = p.cons || [], tin = p.tinta || [], todos = cons.length + tin.length;
        // Las líneas de lápiz se borran poco a poco al pintar; la tinta queda
        const fadeL = s > tDib ? Math.max(0.15, 1 - (s - tDib) / 1.5) : 1;
        g.strokeStyle = `rgba(120,113,103,${0.55 * fadeL})`; g.lineWidth = 2.2; cons.forEach((e, j) => trazar(e, (u - j / todos * 0.7) / Math.max(0.3, 1 / todos)));
        g.strokeStyle = '#1f1d1a'; g.lineWidth = 5.5; tin.forEach((e, j) => trazar(e, (u - (cons.length + j) / todos * 0.7) / Math.max(0.3, 1 / todos)));
      });
      // 8.2.3 · Con «Lazo», al final las líneas pasan a ser la cinta entrelazada
      if (lz && s > tDib) {
        const geo = geoCinta(pat), an = suelto(pat) ? cintaSuelta(pat, {}).ancho : Math.max(.045, (st.anchoCinta ?? ANCHO_CINTA.inicial) / 100) * escalaCinta(pat), v = suelto(pat) ? geo.borde.v : pat.borde.v;
        g.save(); g.beginPath(); v.forEach((q, j) => j ? g.lineTo(X(q), Y(q)) : g.moveTo(X(q), Y(q))); g.closePath(); g.clip(); g.globalAlpha = Math.min(1, (s - tDib) / Math.max(0.1, pintura * 0.8)); g.lineCap = 'butt'; g.lineJoin = 'miter';
        g.strokeStyle = colorCinta(pat) || '#ffffff'; g.lineWidth = Math.max(8, an * S * .8); g.beginPath(); geo.cintas.forEach(c => { const E = ejeDe(c, an); E.forEach((q, j) => j ? g.lineTo(X(q), Y(q)) : g.moveTo(X(q), Y(q))); if (c.cerrada) g.closePath(); }); g.stroke();
        g.strokeStyle = '#1f1d1a'; g.lineCap = 'round'; g.lineWidth = 4; g.beginPath(); bordesCinta(geo, an).forEach(([a, b, c, d]) => { g.moveTo(X({ x: a }), Y({ y: b })); g.lineTo(X({ x: c }), Y({ y: d })); }); g.stroke(); g.restore();
      }
      g.restore();
      if (s < tDib) texto(s < 1 ? '' : tx(`Paso ${Math.min(ps.length, i + 1)} de ${ps.length}`, `Step ${Math.min(ps.length, i + 1)} of ${ps.length}`), W / 2, 1640, 40, '#6b655c');
      if (s > tPin) { const a = Math.min(1, (s - tPin) / 0.6); g.globalAlpha = a; texto(firma, W / 2, 1650, 54, '#1f1d1a', 'center', '600'); texto(tx('Dibujado con regla y compás', 'Drawn with ruler and compass'), W / 2, 1720, 34, '#6b655c'); g.globalAlpha = 1; }
    };
    return new Promise((ok, mal) => {
      const flujo = cv.captureStream(30), rec = new MediaRecorder(flujo, { mimeType: tipo, videoBitsPerSecond: 6e6 }), trozos = [];
      rec.ondataavailable = e => { if (e.data && e.data.size) trozos.push(e.data); };
      rec.onstop = () => ok({ blob: new Blob(trozos, { type: tipo.split(';')[0] }), ext: /mp4/.test(tipo) ? 'mp4' : 'webm' });
      rec.onerror = e => mal(e.error || new Error('rec'));
      cuadro(0); rec.start(500); const t0 = performance.now();
      const paso = () => { const s = (performance.now() - t0) / 1000; cuadro(Math.min(s, tFin)); avance(Math.min(1, s / tFin)); if (s < tFin) setTimeout(paso, 1000 / 30); else setTimeout(() => rec.stop(), 150); };
      paso();
    });
  }
  function enlazarNuevas(pat) {
    if (!$('cert-tarj')) return;
    const st = PP(pat.id), leer = () => ({ tit: $('cert-tit').value.trim() || pat.nombre, n: $('cert-n').value.trim(), de: $('cert-de').value.trim(), tec: $('cert-tec').value.trim(), f: $('cert-f').value || hoyISO() });
    ['cert-tit', 'cert-n', 'cert-de', 'cert-tec', 'cert-f'].forEach(id => $(id).onchange = () => { st.cert = leer(); guardar(); });
    $('cert-pdf').onclick = async () => {
      const o = leer(); st.cert = o; guardar(); o.firma = etsyFirma(); $('cert-firma').textContent = o.firma;
      try { $('cert-msg').textContent = await DIBUJO.entregar(certificadoPDF(pat, o), `certificado-${pat.id}${o.n ? '-' + o.n : ''}.pdf`); }
      catch (e) { $('cert-msg').textContent = e && e.message && /margen|margin/.test(e.message) ? e.message : tx('No se ha podido crear el certificado.', 'The certificate could not be made.'); }
    };
    const puente = () => +(EST.estP || 1.5);
    const infoEst = () => { const L = leyenda(st.colores); $('est-zip').disabled = !L.length;
      $('est-info').textContent = L.length ? tx(`${L.length} ${L.length === 1 ? 'plantilla' : 'plantillas'}, una por color, del tamaño de tu papel en «Empezar». Se pintan de claro a oscuro: ${L.map(e => `${e.n} · ${e.nombre}`).join('; ')}.`, `${L.length} ${L.length === 1 ? 'stencil' : 'stencils'}, one per colour, the size of your paper in "Your paper". Paint them light to dark: ${L.map(e => `${e.n} · ${e.nombre}`).join('; ')}.`) : tx('Aún no has pintado el dibujo: elige los colores en «Pintar» y aquí saldrá una plantilla por color.', 'You have not painted the drawing yet: choose the colours in «Paint» and you will get one stencil per colour here.'); };
    $('est-p').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; EST.estP = b.dataset.v; guardar(); $('est-p').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
    $('est-zip').onclick = async () => {
      const b = $('est-zip'), msg = $('est-msg'); b.disabled = true; msg.textContent = tx('Preparando las plantillas…', 'Preparing the stencils…');
      try { const R = plantillasEstarcido(pat, puente()); if (!R.out.length) throw new Error(tx('Aún no has pintado el dibujo.', 'You have not painted the drawing yet.'));
        const blob = await ZIP.crear([{ nombre: 'LEEME-README.txt', datos: leemeEstarcido(pat, R, puente()) }, ...R.out.map(e => ({ nombre: e.nombre, datos: e.svg }))]);
        msg.textContent = await DIBUJO.entregar(blob, `estarcido-${pat.id}.zip`); }
      catch (e) { msg.textContent = e && e.message && /margen|margin|pintado|painted/.test(e.message) ? e.message : tx('No se han podido preparar las plantillas.', 'The stencils could not be prepared.'); }
      finally { infoEst(); }
    };
    infoEst();
    if ($('vid-grabar')) {
      if (!tipoVideo()) { $('vid-grabar').disabled = true; $('vid-msg').textContent = tx('Este navegador no sabe grabar vídeo. Prueba con Safari en el iPhone o con Chrome.', 'This browser cannot record video. Try Safari on iPhone or Chrome.'); return; }
      $('vid-grabar').onclick = async () => {
        const b = $('vid-grabar'), msg = $('vid-msg'); b.disabled = true; let ult = -1;
        try { const R = await grabarVideo(pat, p => { const k = Math.floor(p * 10); if (k !== ult) { ult = k; msg.textContent = tx(`Grabando el vídeo… ${k * 10} %`, `Recording the video… ${k * 10}%`); } }, window.MOSAICOS_VIDEO_S);
          msg.textContent = await DIBUJO.entregar(R.blob, `video-${pat.id}.${R.ext}`); }
        catch (e) { msg.textContent = tx('No se ha podido grabar el vídeo.', 'The video could not be recorded.'); }
        finally { b.disabled = false; }
      };
    }
  }
  // ---- 3.10: polígonos para Cricut (rotulador con los dos bordes de la cinta y marcapáginas calado), como en Mosaicos ----
  const areaPol = P => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
  function recortarPol(P, x0, y0, x1, y1) { // Sutherland–Hodgman contra un rectángulo
    const lados = [[p => p[0] >= x0, (a, b) => [x0, a[1] + (x0 - a[0]) / (b[0] - a[0]) * (b[1] - a[1])]], [p => p[0] <= x1, (a, b) => [x1, a[1] + (x1 - a[0]) / (b[0] - a[0]) * (b[1] - a[1])]],
      [p => p[1] >= y0, (a, b) => [a[0] + (y0 - a[1]) / (b[1] - a[1]) * (b[0] - a[0]), y0]], [p => p[1] <= y1, (a, b) => [a[0] + (y1 - a[1]) / (b[1] - a[1]) * (b[0] - a[0]), y1]]];
    let out = P;
    for (const [dentro, corte] of lados) { const inp = out; out = []; if (!inp.length) break;
      for (let i = 0; i < inp.length; i++) { const cur = inp[i], prev = inp[(i + inp.length - 1) % inp.length];
        if (dentro(cur)) { if (!dentro(prev)) out.push(corte(prev, cur)); out.push(cur); } else if (dentro(prev)) out.push(corte(prev, cur)); } }
    return out;
  }
  function encogerPol(P0, d) { // cada lado, d hacia dentro; null si la pieza desaparece o se da la vuelta
    const P = P0.filter((p, i) => { const q = P0[(i + 1) % P0.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]) > 1e-9; });
    const sg = Math.sign(areaPol(P)), n = P.length, L = [];
    for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); L.push([[a[0] - dy / l * sg * d, a[1] + dx / l * sg * d], [dx, dy]]); }
    const Q = [];
    for (let i = 0; i < n; i++) { const [p1, v1] = L[(i + n - 1) % n], [p2, v2] = L[i], cr = v1[0] * v2[1] - v1[1] * v2[0];
      if (Math.abs(cr) < 1e-9 * Math.hypot(...v1) * Math.hypot(...v2)) { Q.push(p2); continue; }
      const t = ((p2[0] - p1[0]) * v2[1] - (p2[1] - p1[1]) * v2[0]) / cr; Q.push([p1[0] + v1[0] * t, p1[1] + v1[1] * t]); }
    if (Math.sign(areaPol(Q)) !== sg) return null;
    for (let i = 0; i < n; i++) { const a = Q[i], b = Q[(i + 1) % n], v = L[i][1]; if ((b[0] - a[0]) * v[0] + (b[1] - a[1]) * v[1] <= 0) return null; }
    return Q;
  }
  // 7.0.1 · Una pieza encogida puede cruzarse consigo misma: si tiene un cuello más estrecho que la cinta (Patio de Felipe: dos dobleces
  // punta con punta, a 1,2 cintas), al encogerla el cuello se da la vuelta y sus bordes se atraviesan (un nudo de líneas donde las
  // dos cintas se tocan). Se parte por donde se cruza y se quedan los trozos que siguen del derecho: el cuello se cierra y la pieza
  // queda en dos, como al recortar la cinta de verdad.
  function partesPol(Q, sg) {
    const out = [], pila = [Q], cruce = (a, b, c, d) => { const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], den = r[0] * s[1] - r[1] * s[0]; if (Math.abs(den) < 1e-14) return null;
      const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den; return t > 1e-9 && t < 1 - 1e-9 && u > 1e-9 && u < 1 - 1e-9 ? [a[0] + r[0] * t, a[1] + r[1] * t] : null; };
    let vueltas = 0;
    while (pila.length && vueltas++ < 50) { const P = pila.pop(), n = P.length; let hecho = false;
      for (let i = 0; i < n && !hecho; i++) for (let j = i + 2; j < n && !hecho; j++) { if (i === 0 && j === n - 1) continue;
        const X = cruce(P[i], P[(i + 1) % n], P[j], P[(j + 1) % n]); if (!X) continue;
        pila.push([X, ...P.slice(i + 1, j + 1)], [X, ...P.slice(j + 1), ...P.slice(0, i + 1)]); hecho = true; }
      if (!hecho && n >= 3 && Math.sign(areaPol(P)) === sg && Math.abs(areaPol(P)) > 1e-10) out.push(P); }
    return out;
  }
  function encogerPartes(P, d) { const I = encogerPol(P, d); if (!I) return []; return partesPol(I, Math.sign(areaPol(P))); }
  // Las piezas para colorear del mosaico, ya en el papel: aMm lleva un punto del patrón al papel; ok dice qué copias entran
  function piezasEn(pat, aMm, alcance, ok) {
    const { caras } = CARAS.calcular(pat), out = [];
    for (const dd of CARAS.desplazamientos(pat, alcance)) for (const c of caras) { const ce = c.v.reduce((a, q) => GEO.add(a, q), GEO.P(0, 0)), cc = GEO.P(ce.x / c.v.length + dd.x, ce.y / c.v.length + dd.y);
      if (ok && !ok(cc)) continue; out.push(c.v.map(q => aMm(GEO.add(q, dd)))); }
    return out;
  }
  const cintaDoble = pat => !!(pat.cinta && pat.cinta.w > 0 && pat.tipoLibro && pat.tipoLibro !== 'mosaico');
  // El SVG para rotulador: cada tramo una sola vez (los repetidos entre piezas vecinas se quitan), recortado al margen, y el marco.
  // 3.10: en los alicatados de cinta, los dos bordes de la cinta (cada pieza encogida media cinta), como en Mosaicos
  // 3.23 · Dónde se dibuja o se corta: el margen del papel o, con la obra, el rectángulo del mosaico y las líneas de su marco
  const zonaCorte = M => M.obra ? M.corte : [M.m, M.w - M.m, M.m, M.h - M.m];
  const marcoSVG = (M, pat, mm) => M.obra
    ? obraMarco(pat, M.obra).lineas.map(([a, b, c, d]) => `M${mm(a)},${mm(b)}L${mm(c)},${mm(d)}`)
    : [`M${mm(M.m)},${mm(M.m)}H${mm(M.w - M.m)}V${mm(M.h - M.m)}H${mm(M.m)}Z`];
  // El papel con la obra sin girar y el punto elegido en el centro de la hoja (como mosaicoPapel); y hasta dónde hay que repetir
  const aCmObra = (M, Rm) => { const G = M.obra; return q => [G.cx + (q.x - G.c0.x) * Rm, G.cy - (q.y - G.c0.y) * Rm]; };
  const alcanceObra = (M, Rm) => Math.hypot(M.obra.hw, M.obra.hh) / Rm + Math.hypot(M.obra.c0.x, M.obra.c0.y) + 2;
  const SVG_PIE = (M, pat, mm, d, txt, estilo) => `<svg xmlns="http://www.w3.org/2000/svg" width="${mm(M.w)}mm" height="${mm(M.h)}mm" viewBox="0 0 ${mm(M.w)} ${mm(M.h)}"><title>${txt}${pat.nombre} · ${COL.nombre} · Mosaicos</title><path d="${d.join('')}" fill="none" ${estilo}/></svg>`;
  const EST_ROT = 'stroke="#222222" stroke-width="0.3" stroke-linecap="round" stroke-linejoin="round"', EST_LAS = 'stroke="#ff0000" stroke-width="0.1" stroke-linejoin="round"';
  // El SVG para rotulador: cada tramo una sola vez (los repetidos entre piezas vecinas se quitan), recortado al margen (o al corte de la obra), y el marco.
  // 3.10: en los alicatados de cinta, los dos bordes de la cinta (cada pieza encogida media cinta), como en Mosaicos
  function svgRotulador(pat, M, eje) {
    if (!eje && (cintaDoble(pat) || conLazoPapel(pat))) return svgRotuladorCinta(pat, M);
    const T = mosaicoPapel(pat, M, M.R), mm = v => (v * 10).toFixed(2), [x0, x1, y0, y1] = zonaCorte(M), vistos = new Set(), d = [];
    const C = zonaCorte(M), recorta = (a, b) => recortarEn(a, b, C);
    for (const [a0, b0] of T.tinta) for (const [a, b] of recorta(a0, b0)) { const ka = mm(a.x) + ',' + mm(a.y), kb = mm(b.x) + ',' + mm(b.y); if (ka === kb) continue;
      const k = ka < kb ? ka + ' ' + kb : kb + ' ' + ka; if (vistos.has(k)) continue; vistos.add(k); d.push(`M${ka}L${kb}`); }
    d.push(...marcoSVG(M, pat, mm));
    return SVG_PIE(M, pat, mm, d, '', EST_ROT);
  }
  function svgRotuladorCinta(pat, M) {
    const mm = v => (v * 10).toFixed(2), d = (conLazoPapel(pat) ? lineasLazo(pat, M) : lineasCinta(pat, M)).map(([a, b, c, e]) => `M${mm(a)},${mm(b)}L${mm(c)},${mm(e)}`);
    d.push(...marcoSVG(M, pat, mm));
    return SVG_PIE(M, pat, mm, d, '', EST_ROT);
  }
  // 3.86 · Los dos bordes de cada cinta (cada pieza encogida media cinta), en cm del papel y sin el marco: para el rotulador y la obra terminada
  // 3.91 · entrelazar: además, en cada cruce, los dos bordes de la cinta que va por encima (como en la vista). Sin ellos, el cruce
  // quedaba abierto y en el PDF de la obra terminada no se veía qué cinta pasa por encima (Damas 37).
  // 6.5.1 · El bloque de n × n piezas de la plantilla, en cm del papel: un polígono por pieza (las mismas que dibuja mosaicoPapel).
  // Las cintas se recortan a estas piezas: antes se cogían enteras las figuras con el centro dentro y las que cruzan el borde
  // de la pieza (estrellas de las esquinas, alfardones) salían por fuera o faltaban, y la vista de Cricut parecía otro dibujo (Damas 37).
  function bloqueCm(pat, n, aCm) {
    const { lista } = piezasMosaico(pat, n, filasRap(pat, n)), B = CARAS.bordes(pat);
    return lista.map(t => { let v = B[t.k].v.map(q => aCm(GEO.add(q, t.d))); if (areaPol(v) < 0) v = v.slice().reverse(); return v; });
  }
  // Recorta un polígono a otro convexo (Sutherland–Hodgman); los dos en [x, y] y el convexo en sentido antihorario
  function recortarConvexo(P, K) {
    let out = P;
    for (let i = 0; i < K.length && out.length; i++) {
      const a = K[i], b = K[(i + 1) % K.length], lado = p => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
      const corte = (p, q) => { const s = lado(p), t = lado(q), u = s / (s - t); return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; };
      const inp = out; out = [];
      for (let j = 0; j < inp.length; j++) { const cur = inp[j], prev = inp[(j + inp.length - 1) % inp.length], dc = lado(cur) >= -1e-9, dp = lado(prev) >= -1e-9;
        if (dc) { if (!dp) out.push(corte(prev, cur)); out.push(cur); } else if (dp) out.push(corte(prev, cur)); }
    }
    return out;
  }
  // ¿Está el tramo a-b sobre un lado del polígono? (el corte con el borde de la pieza no se dibuja)
  const sobreLado = (a, b, K) => K.some((p, i) => { const q = K[(i + 1) % K.length], vx = q[0] - p[0], vy = q[1] - p[1], l = Math.hypot(vx, vy) || 1, d = r => Math.abs((r[0] - p[0]) * vy - (r[1] - p[1]) * vx) / l; return d(a) < 1e-6 && d(b) < 1e-6; });
  // Un tramo recortado a varias piezas convexas (las partes de dentro de cada una)
  function tramoEnPiezas(a, b, Ks) {
    const out = [];
    for (const K of Ks) {
      let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
      for (let i = 0; i < K.length && t0 <= t1; i++) { const p = K[i], q = K[(i + 1) % K.length], nx = -(q[1] - p[1]), ny = q[0] - p[0], num = nx * (a[0] - p[0]) + ny * (a[1] - p[1]), den = nx * dx + ny * dy;
        if (Math.abs(den) < 1e-12) { if (num < 0) t1 = -1; continue; } const t = -num / den; if (den > 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t); }
      if (t1 - t0 > 1e-9) out.push([a[0] + dx * t0, a[1] + dy * t0, a[0] + dx * t1, a[1] + dy * t1]);
    }
    return out;
  }
  const esConvexo = K => { let sg = 0; for (let i = 0; i < K.length; i++) { const a = K[i], b = K[(i + 1) % K.length], c = K[(i + 2) % K.length], z = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]); if (Math.abs(z) < 1e-12) continue; if (sg && Math.sign(z) !== sg) return false; sg = Math.sign(z); } return true; };
  function lineasCinta(pat, M, entrelazar) {
    const [x0, x1, y0, y1] = zonaCorte(M), e = 1e-6, d = [], Rm = M.R, Fm = zonaCorte(M).forma, encogidas = [];
    const g = giroDe(pat), cx = M.w / 2, cy = M.h / 2;
    let aCm = q => { q = girar(q, g); return [cx + q.x * Rm, cy - q.y * Rm]; }, ok = null, alc = Math.hypot(M.w, M.h) / 2 / Rm + 2, Ks = null;
    if (M.obra) { aCm = aCmObra(M, Rm); alc = alcanceObra(M, Rm); }
    else if (M.t.modo === 'mos') { // solo las n × n piezas, centradas en el papel, como la plantilla
      const n = nDe(M.t), Bq = bloqueNxN(pat, n), [a0, a1, b0, b1] = Bq.caja, mx = (a0 + a1) / 2, my = (b0 + b1) / 2;
      aCm = q => { q = girar(q, g); return [cx + (q.x - mx) * Rm, cy - (q.y - my) * Rm]; };
      Ks = bloqueCm(pat, n, aCm); if (!Ks.every(esConvexo)) Ks = null;   // 6.5.1: cada cinta, recortada a las piezas de la plantilla
      alc = Math.hypot(a1 - a0, b1 - b0) / 2 + Math.hypot(mx, my) + 2;
      const dentro = (v, c) => { let s2 = false; for (let i = 0, j = v.length - 1; i < v.length; j = i++) if ((v[i][1] > c[1]) !== (v[j][1] > c[1]) && c[0] < (v[j][0] - v[i][0]) * (c[1] - v[i][1]) / (v[j][1] - v[i][1]) + v[i][0]) s2 = !s2; return s2; };
      const B = bloqueCm(pat, n, aCm);
      if (!Ks) ok = c => { const q = aCm(c); return B.some(v => dentro(v, q)); };
    }
    const media = (pat.cinta.w + 2 * (pat.cinta.o || 0)) / 2 * Rm;
    const pon = (a, b) => { if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-4) d.push([a[0], a[1], b[0], b[1]]); };
    for (const P of piezasEn(pat, aCm, alc, ok)) for (const I of encogerPartes(P, media)) {
      encogidas.push(I);
      if (Ks) {   // 6.5.1: dentro de cada pieza del bloque; los cortes con su borde no se dibujan
        for (const K of Ks) { const Q = recortarPol(recortarConvexo(I, K), x0, y0, x1, y1); if (Q.length < 3 || Math.abs(areaPol(Q)) < 1e-8) continue;
          for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length], enBorde = sobreLado(a, b, K) || (Math.abs(a[0] - b[0]) < e && (Math.abs(a[0] - x0) < e || Math.abs(a[0] - x1) < e)) || (Math.abs(a[1] - b[1]) < e && (Math.abs(a[1] - y0) < e || Math.abs(a[1] - y1) < e)); if (!enBorde) pon(a, b); } }
        continue;
      }
      const Q0 = recortarPol(I, x0, y0, x1, y1); if (Q0.length < 3) continue;
      for (const Q of Fm ? OBRAF.cortarTodos(Q0.map(([x, y]) => ({ x, y })), Fm).map(v => v.map(p => [p.x, p.y])) : [Q0]) {   // 3.26: con entrantes, varios trozos
      for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length];
        const enBorde = (Fm && OBRAF.enLado({ x: a[0], y: a[1] }, { x: b[0], y: b[1] }, Fm)) || (Math.abs(a[0] - b[0]) < e && (Math.abs(a[0] - x0) < e || Math.abs(a[0] - x1) < e)) || (Math.abs(a[1] - b[1]) < e && (Math.abs(a[1] - y0) < e || Math.abs(a[1] - y1) < e));
        if (!enBorde) pon(a, b); } } }
    if (entrelazar && pat.cruces && pat.cruces.length) {
      const P2 = puentesCintaPapel(pat, aCm, alc, encogidas, 2 * media, zonaCorte(M));
            if (Ks) for (const [a, b, c, f] of P2) d.push(...tramoEnPiezas([a, b], [c, f], Ks)); else d.push(...P2);
      const oc = sinSolapes(ocultarDebajo(pat, aCm, alc, d, 2 * media)); d.length = 0; d.push(...oc);   // 7.0.1
    }
    return d;
  }
  // Los bordes de la cinta de encima en cada cruce, en cm del papel: cada borde va de una pieza encogida a la del otro lado
  // de la cinta de abajo, por la recta del borde.
  // 7.0.1 · El puente acaba donde la recta del borde toca de verdad una pieza encogida, por lejos que esté. Antes se buscaba solo una
  // esquina a menos de la anchura de la cinta de abajo: en Damas 36, en las esquinas de la pieza, las cintas se cruzan justo donde
  // la otra dobla, el hueco es más largo, y el borde de la cinta de encima se quedaba a medias (bordes sueltos, cintas cortadas).
  // 7.0.1 · Los cruces de la cinta, listos para el papel: { p, d (la de encima), v (la de abajo), sn }. La de abajo es la otra línea
  // del dibujo que pasa por el cruce. Y si tres cintas se cruzan casi en el mismo sitio y cada una va por encima de la siguiente en
  // círculo (Damas 36, en las cuatro esquinas de la pieza), eso no se puede dibujar: las tres zonas de cruce se pisan y quedaba un
  // agujero sin bordes. Se da la vuelta al cruce más recto del círculo, y las tres cintas quedan una encima de otra.
  const crucesCache = new WeakMap();
  function crucesCinta(pat) {
    if (crucesCache.has(pat)) return crucesCache.get(pat);
    const T = (pat.pasos[0] && pat.pasos[0].tinta || []).flatMap(e => CARAS.segsDe(e).map(([a, b]) => [a, b, e.ct])), { v1, v2 } = pat.rep, W = pat.cinta ? pat.cinta.w + 2 * (pat.cinta.o || 0) : 0;
    const desp = (i, j) => GEO.add(GEO.mul(v1, i), GEO.mul(v2, j));
    const C = pat.cruces.map(c => { let mejor = null, propia = null;
      for (const [a0, b0, ct] of T) for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) {
        const dd = desp(i, j), a = GEO.add(a0, dd), u = GEO.sub(GEO.add(b0, dd), a), L = GEO.len(u); if (!(L > 1e-9)) continue;
        const r = GEO.sub(c.p, a), t = GEO.dot(r, u) / (L * L); if (Math.abs(GEO.crs(u, r)) / L > 1e-4 || t < -1e-4 || t > 1 + 1e-4) continue;
        const v = GEO.mul(u, 1 / L), sv = Math.abs(GEO.crs(v, c.d)); if (sv < 0.01) propia = { ct }; if (sv > 0.05 && (!mejor || sv > mejor.s)) mejor = { v, s: sv, ct };
      }
      return { p: c.p, d: c.d, v: mejor && mejor.v, sn: c.sn, c: propia ? propia.ct : c.c, cv: mejor && mejor.ct };   // c, cv: el color de la de encima y el de la de abajo. 7.2.1: el de su propia línea (el que venía con el cruce, c.c, era a veces el de la otra: en Pintar, la cinta azul se volvía verde al pasar por encima)
    });
    if (W > 0) {
      // la recta de una cinta, como clave: su ángulo (entre 0 y π) y su distancia al origen
      const R = [], recta = (q, u) => { let a = Math.atan2(u.y, u.x); if (a < 0) a += Math.PI; if (a > Math.PI - 1e-6) a -= Math.PI; const o = q.y * Math.cos(a) - q.x * Math.sin(a);
        const n = R.findIndex(r => Math.abs(r[0] - a) < 1e-4 && Math.abs(r[1] - o) < 1e-5); if (n >= 0) return n; R.push([a, o]); return R.length - 1; };
      const I = []; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) C.forEach((c, k) => { if (c.v) I.push({ k, p: GEO.add(c.p, desp(i, j)) }); });
      const visto = new Array(I.length).fill(false);
      for (let s = 0; s < I.length; s++) { if (visto[s]) continue; const g = [s]; visto[s] = true;
        for (let m = 0; m < g.length; m++) for (let t = 0; t < I.length; t++) if (!visto[t] && GEO.dist(I[g[m]].p, I[t].p) < 1.5 * W) { visto[t] = true; g.push(t); }
        if (g.length < 3) continue;
        // tres cruces a menos de 1,5 anchos uno de otro, entre tres cintas, y cada una por encima de la siguiente
        for (let vuelta = 0, cambio = true; cambio && vuelta < 10; vuelta++) { cambio = false;
          for (let x = 0; x < g.length && !cambio; x++) for (let y = x + 1; y < g.length && !cambio; y++) for (let z = y + 1; z < g.length && !cambio; z++) {
            const t = [g[x], g[y], g[z]]; if (GEO.dist(I[t[0]].p, I[t[1]].p) >= 1.5 * W || GEO.dist(I[t[0]].p, I[t[2]].p) >= 1.5 * W || GEO.dist(I[t[1]].p, I[t[2]].p) >= 1.5 * W) continue;
            const e = t.map(n => { const c = C[I[n].k]; return { k: I[n].k, a: recta(I[n].p, c.d), b: recta(I[n].p, c.v) }; });
            if (new Set(e.flatMap(q => [q.a, q.b])).size !== 3) continue;
            const sig = new Map(e.map(q => [q.a, q.b])); if (sig.size !== 3) continue;   // cada cinta va por encima de una distinta: un círculo
            const m = e.reduce((m, q) => (C[q.k].sn > C[m.k].sn + 1e-9 || (Math.abs(C[q.k].sn - C[m.k].sn) <= 1e-9 && q.k < m.k)) ? q : m);
            const c = C[m.k]; C[m.k] = { ...c, d: c.v, v: c.d, c: c.cv, cv: c.c }; cambio = true;
          }
        }
      }
    }
    crucesCache.set(pat, C); return C;
  }
  // 7.2.1 · Lo que se pinta en cada cruce (svgColor: Pintar, la obra y sus imágenes), en las unidades del patrón: la zona justa donde se pisan
  // las dos cintas y los dos bordes de la de encima, sin lo que tapa otro cruce que pase por encima de ella. Así sale igual que la hoja aunque
  // las cintas se tapen en círculo (el molinillo de las esquinas de Damas 36), que por capas no se puede pintar.
  const zonasCache = new WeakMap();
  function zonasCruce(pat) {
    if (zonasCache.has(pat)) return zonasCache.get(pat);
    const C = crucesCinta(pat), { v1, v2 } = pat.rep, o = pat.cinta.o || 0, w = pat.cinta.w, W = w + 2 * o, P = GEO.P, sum = GEO.add, por = GEO.mul;
    const pol = (c, h0, h1, mas) => { const v = c.v || P(-c.d.y, c.d.x), sn = GEO.crs(c.d, v), S = (W / 2 + mas) / Math.abs(sn), q = (s, h) => sum(c.p, sum(por(c.d, s * S), por(v, h / sn))); return [q(-1, h0), q(1, h0), q(1, h1), q(-1, h1)]; };
    // Un polígono convexo menos otro convexo: los trozos convexos que quedan
    const menos = (A, K) => { let ar = 0; K.forEach((p, i) => { ar += GEO.crs(p, K[(i + 1) % K.length]); }); const k = ar < 0 ? [...K].reverse() : K, out = []; let R = A;
      const parte = (Q, a, b, sg) => { const O = [], h = q => sg * GEO.crs(GEO.sub(b, a), GEO.sub(q, a)); Q.forEach((p, i) => { const q = Q[(i + 1) % Q.length], x = h(p), y = h(q); if (x >= 0) O.push(p); if ((x > 0 && y < 0) || (x < 0 && y > 0)) O.push(sum(p, por(GEO.sub(q, p), x / (x - y)))); }); return O; };
      const area = Q => Math.abs(Q.reduce((s, p, i) => s + GEO.crs(p, Q[(i + 1) % Q.length]), 0)) / 2;
      for (let i = 0; i < k.length && R.length > 2; i++) { const a = k[i], b = k[(i + 1) % k.length], F = parte(R, a, b, -1); if (F.length > 2 && area(F) > 1e-9) out.push(F); R = parte(R, a, b, 1); }
      return R.length > 2 && area(R) > 1e-9 ? out : [A]; };
    const L = [-1, 0, 1].flatMap(i => [-1, 0, 1].flatMap(j => C.filter(c => c.v).map(c => ({ ...c, p: sum(c.p, sum(por(v1, i), por(v2, j))) }))));
    const Z = C.map(c => {
      // los cruces donde otra cinta pasa por encima de la que aquí va encima
      const enc = L.filter(x => GEO.dist(x.p, c.p) < 6 * W && GEO.dist(x.p, c.p) > 1e-6 && Math.abs(GEO.crs(x.v, c.d)) < 1e-4 && Math.abs(GEO.crs(c.d, GEO.sub(x.p, c.p))) < 1e-4);
      const quita = (Q, mas) => enc.reduce((T, x) => T.flatMap(q => menos(q, pol(x, -W / 2 - mas, W / 2 + mas, mas))), [Q]), e = W * 0.006;
      return { p: c.p, c: c.c, zona: quita(pol(c, -W / 2, W / 2, e), -e), bordes: o ? [pol(c, -W / 2, -w / 2, e), pol(c, w / 2, W / 2, e)].flatMap(b => quita(b, 0)) : [] };
    });
    zonasCache.set(pat, Z); return Z;
  }
  // 7.0.1 · Los tramos que se pisan sobre la misma recta se juntan en uno (dos puentes seguidos cuando dos cruces se tocan: la Cricut
  // pasaba dos veces por el mismo sitio). Los que solo se tocan por un extremo se dejan como están.
  function sinSolapes(d) {
    const grupos = new Map(), out = [];
    for (const s of d) { const dx = s[2] - s[0], dy = s[3] - s[1], L = Math.hypot(dx, dy); if (!(L > 0)) continue;
      let a = Math.atan2(dy, dx); if (a < 0) a += Math.PI; if (a > Math.PI - 1e-7) a -= Math.PI;
      const ux = Math.cos(a), uy = Math.sin(a), o = s[1] * ux - s[0] * uy, k = a.toFixed(4) + '|' + o.toFixed(4);
      if (!grupos.has(k)) grupos.set(k, { ux, uy, o, I: [] });
      const t1 = s[0] * ux + s[1] * uy, t2 = s[2] * ux + s[3] * uy; grupos.get(k).I.push([Math.min(t1, t2), Math.max(t1, t2), s]); }
    for (const { ux, uy, I } of grupos.values()) {
      I.sort((p, q) => p[0] - q[0]); let cur = null;
      const sale = c => out.push(c.n === 1 ? c.s : [c.p0[0], c.p0[1], c.p0[0] + ux * (c.b - c.a), c.p0[1] + uy * (c.b - c.a)]);
      for (const [a, b, s] of I) {
        if (cur && a < cur.b - 1e-6) { if (b > cur.b) cur.b = b; cur.n++; continue; }
        if (cur) sale(cur);
        const p0 = (s[0] * ux + s[1] * uy) <= (s[2] * ux + s[3] * uy) ? [s[0], s[1]] : [s[2], s[3]];
        cur = { a, b, s, n: 1, p0 };
      }
      if (cur) sale(cur);
    }
    return out;
  }
  // 7.0.1 · En cada cruce, los bordes de la cinta de abajo no se ven dentro de la cinta de encima. Con los cruces separados ya salía así;
  // hace falta cuando dos cruces se tocan (Damas 36, en las esquinas de la pieza: tres cintas casi por el mismo sitio), donde el puente
  // de un cruce se metía por debajo de la cinta del cruce de al lado.
  function ocultarDebajo(pat, aCm, alc, d, W) {
    const CC = crucesCinta(pat), celda = W * 3, rej = new Map(), k = (i, j) => i + ',' + j;
    d.forEach((s, n) => { const x0 = Math.min(s[0], s[2]), x1 = Math.max(s[0], s[2]), y0 = Math.min(s[1], s[3]), y1 = Math.max(s[1], s[3]);
      for (let i = Math.floor(x0 / celda); i <= Math.floor(x1 / celda); i++) for (let j = Math.floor(y0 / celda); j <= Math.floor(y1 / celda); j++) { const kk = k(i, j); if (!rej.has(kk)) rej.set(kk, []); rej.get(kk).push(n); } });
    const cortes = new Map();   // n → intervalos [a, b] (en el parámetro del tramo) que se quitan
    for (const dd of CARAS.desplazamientos(pat, alc)) CC.forEach(c => { if (!c.v) return;
      const q = GEO.add(c.p, dd), [px, py] = aCm(q), un = v => { const [a, b] = aCm(GEO.add(q, v)), l = Math.hypot(a - px, b - py); return [(a - px) / l, (b - py) / l]; };
      const u = un(c.d), v = un(c.v), nu = [-u[1], u[0]], nv = [-v[1], v[0]], i0 = Math.floor(px / celda), j0 = Math.floor(py / celda), vistos = new Set();
      for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (const n of rej.get(k(i0 + a, j0 + b)) || []) { if (vistos.has(n)) continue; vistos.add(n);
        const s = d[n], dx = s[2] - s[0], dy = s[3] - s[1], L = Math.hypot(dx, dy); if (!(L > 0)) continue;
        if (Math.abs(dx * v[1] - dy * v[0]) / L > 1e-3) continue;   // un borde de la cinta de abajo va paralelo a ella…
        const h = (s[0] - px) * nv[0] + (s[1] - py) * nv[1]; if (Math.abs(Math.abs(h) - W / 2) > 1e-4) continue;   // …a media cinta de su eje
        const h0 = (s[0] - px) * nu[0] + (s[1] - py) * nu[1], dh = dx * nu[0] + dy * nu[1]; if (Math.abs(dh) < 1e-12) continue;
        const t1 = (-W / 2 - h0) / dh, t2 = (W / 2 - h0) / dh, lo = Math.max(0, Math.min(t1, t2)), hi = Math.min(1, Math.max(t1, t2));
        if (hi - lo > 1e-9) { if (!cortes.has(n)) cortes.set(n, []); cortes.get(n).push([lo, hi]); } }
    });
    const out = [];
    d.forEach((s, n) => { const C = cortes.get(n); if (!C) return out.push(s);
      let partes = [[0, 1]]; for (const [lo, hi] of C) partes = partes.flatMap(([a, b]) => hi <= a || lo >= b ? [[a, b]] : [[a, lo], [hi, b]].filter(([x, y]) => y - x > 1e-9));
      const dx = s[2] - s[0], dy = s[3] - s[1]; for (const [a, b] of partes) if (Math.hypot(dx, dy) * (b - a) > 1e-4) out.push([s[0] + dx * a, s[1] + dy * a, s[0] + dx * b, s[1] + dy * b]); });
    return out;
  }
  function puentesCintaPapel(pat, aCm, alc, encogidas, W, C) {
    const celda = W * 4, rej = new Map(), clave = (i, j) => i + ',' + j, out = [];
    encogidas.forEach((Q, n) => { let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const [x, y] of Q) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      for (let i = Math.floor(x0 / celda); i <= Math.floor(x1 / celda); i++) for (let j = Math.floor(y0 / celda); j <= Math.floor(y1 / celda); j++) { const k = clave(i, j); if (!rej.has(k)) rej.set(k, []); rej.get(k).push(n); } });
    const cerca = (x, y, r) => { const n = Math.ceil(r / celda), i0 = Math.floor(x / celda), j0 = Math.floor(y / celda), s = new Set(); for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) for (const k of rej.get(clave(i0 + a, j0 + b)) || []) s.add(k); return [...s].map(k => encogidas[k]); };
    // Dónde toca la recta o + t·u a las piezas: el primer t > 0 y el último t < 0 (null si no toca ninguna hasta tmax)
    const toques = (ox, oy, ux, uy, Ps, tmax) => { let tn = null, tp = null; const nx = -uy, ny = ux, E = 1e-4;
      const anota = t => { if (Math.abs(t) > tmax || Math.abs(t) < 1e-6) return; if (t > 0 && (tp == null || t < tp)) tp = t; if (t < 0 && (tn == null || t > tn)) tn = t; };
      for (const Q of Ps) for (let i = 0; i < Q.length; i++) { const p = Q[i], q = Q[(i + 1) % Q.length], hp = (p[0] - ox) * nx + (p[1] - oy) * ny, hq = (q[0] - ox) * nx + (q[1] - oy) * ny;
        if (Math.abs(hp) < 1e-4 && Math.abs(hq) < 1e-4) { anota((p[0] - ox) * ux + (p[1] - oy) * uy); anota((q[0] - ox) * ux + (q[1] - oy) * uy); continue; }
        if ((hp > E && hq > E) || (hp < -E && hq < -E)) continue;
        const f = hp / (hp - hq), x = p[0] + (q[0] - p[0]) * f, y = p[1] + (q[1] - p[1]) * f; anota((x - ox) * ux + (y - oy) * uy); }
      return { tn, tp }; };
    for (const dd of CARAS.desplazamientos(pat, alc)) for (const c of crucesCinta(pat)) {
      const q = GEO.add(c.p, dd), [px, py] = aCm(q), [qx, qy] = aCm(GEO.add(q, c.d)), l0 = Math.hypot(qx - px, qy - py); if (!(l0 > 0)) continue;
      const ux = (qx - px) / l0, uy = (qy - py) / l0, nx = -uy, ny = ux, sn = Math.max(0.05, Math.abs(c.sn || 1)), Lm = W * (1 + Math.sqrt(Math.max(0, 1 - sn * sn))) / (2 * sn) * 1.02;
      const tmax = Math.max(3 * W, 2 * Lm), Ps = cerca(px, py, tmax + W); if (!Ps.length) continue;
      for (const s of [-1, 1]) {
        const ox = px + nx * s * W / 2, oy = py + ny * s * W / 2; let { tn, tp } = toques(ox, oy, ux, uy, Ps, tmax);
        if (tn == null && tp == null) continue;   // ninguna pieza toca este cruce: queda fuera del dibujo
        if (tn == null) tn = -Lm; if (tp == null) tp = Lm;
        for (const r of recortarEn(GEO.P(ox + ux * tn, oy + uy * tn), GEO.P(ox + ux * tp, oy + uy * tp), C)) if (Math.hypot(r[1].x - r[0].x, r[1].y - r[0].y) > 1e-4) out.push([r[0].x, r[0].y, r[1].x, r[1].y]);
      }
    }
    return out;
  }
  // 3.14 · Corte láser, como en Mosaicos: «piezas» (cada línea del mosaico una vez, más el marco) o «celosía» (el marco y los huecos
  // de las piezas encogidas media cinta: queda la cinta de una pieza). En rojo y línea fina, lo que suelen pedir las cortadoras.
  // 3.23: con la obra, el corte es el rectángulo del mosaico y el marco el elegido en «Empezar».
  function svgLaser(pat, M, modo) {
    const rojo = t => t.replace(/stroke="#222222" stroke-width="0\.3"/, 'stroke="#ff0000" stroke-width="0.1"');
    if (modo === 'piezas') return rojo(svgRotulador(pat, M, true)).replace('<title>', '<title>Corte láser · piezas · ');
    const mm = v => (v * 10).toFixed(2), [x0, x1, y0, y1] = zonaCorte(M), Rm = M.R, g = giroDe(pat), cx = M.w / 2, cy = M.h / 2;
    let aCm = q => { q = girar(q, g); return [cx + q.x * Rm, cy - q.y * Rm]; }, ok = null, alc = Math.hypot(M.w, M.h) / 2 / Rm + 2, Ks = null;
    if (M.obra) { aCm = aCmObra(M, Rm); alc = alcanceObra(M, Rm); }
    else if (M.t.modo === 'mos') {
      const n = nDe(M.t), Bq = bloqueNxN(pat, n), [a0, a1, b0, b1] = Bq.caja, mx = (a0 + a1) / 2, my = (b0 + b1) / 2, { lista } = piezasMosaico(pat, n, filasRap(pat, n)), B = CARAS.bordes(pat);
      aCm = q => { q = girar(q, g); return [cx + (q.x - mx) * Rm, cy - (q.y - my) * Rm]; };
      Ks = bloqueCm(pat, n, aCm); if (!Ks.every(esConvexo)) Ks = null; else alc = Math.hypot(a1 - a0, b1 - b0) / 2 + Math.hypot(mx, my) + 2;   // 6.5.1
      const polis = lista.map(t => B[t.k].v.map(q => GEO.add(q, t.d)));
      if (!Ks) ok = c => polis.some(v => dentroPoli(c, v));
    }
    const media = pat.cinta && pat.cinta.w ? (pat.cinta.w + 2 * (pat.cinta.o || 0)) / 2 * Rm : 0.1, d = [...marcoSVG(M, pat, mm)], Fl = zonaCorte(M).forma && OBRAF.crecer(zonaCorte(M).forma, -media);
    for (const P of piezasEn(pat, aCm, alc, ok)) for (const I of encogerPartes(P, media)) {   // 7.0.1: en trozos si se cruza
      if (Ks) { for (const K of Ks) { const Q = recortarPol(recortarConvexo(I, K), x0 + media, y0 + media, x1 - media, y1 - media); if (Q.length >= 3 && Math.abs(areaPol(Q)) >= 0.01) d.push('M' + Q.map(p => mm(p[0]) + ',' + mm(p[1])).join('L') + 'Z'); } continue; }
      const Q0 = recortarPol(I, x0 + media, y0 + media, x1 - media, y1 - media); if (Q0.length < 3) continue;
      for (const Q of Fl ? OBRAF.cortarTodos(Q0.map(([x, y]) => ({ x, y })), Fl).map(v => v.map(p => [p.x, p.y])) : [Q0]) {   // 3.26: con entrantes, varios huecos
        if (Q.length < 3 || Math.abs(areaPol(Q)) < 0.01) continue;
        d.push('M' + Q.map(p => mm(p[0]) + ',' + mm(p[1])).join('L') + 'Z');
      }
    }
    return SVG_PIE(M, pat, mm, d, 'Corte láser · celosía · ', EST_LAS);
  }
  // Marcapáginas calado para Cricut (3.10, como el de Mosaicos 2.23): 4,5 × 15 cm, marco, cabecera maciza con agujero para la borla
  // y el mosaico calado: cada hueco es una pieza encogida media cinta, así que el papel que queda es la cinta, unida al marco.
  // El centro de la pieza (el punto de más simetría) va en el centro de la zona calada.
  const MP = { W: 45, H: 150, marco: 3.5, cab: 20, radio: 3, borla: 2.5, minArea: 4, minAncho: 0.8 };
  function huecosMarca(pat, a, cinta) {
    const x0 = MP.marco, x1 = MP.W - MP.marco, y0 = MP.cab, y1 = MP.H - MP.marco, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const U = Math.abs(pat.rep.v1.x) > 1e-9 ? Math.abs(pat.rep.v1.x) : GEO.len(pat.rep.v1), u = (x1 - x0) / (U * a);
    const out = [];
    for (const P of piezasEn(pat, q => [cx + q.x * u, cy - q.y * u], Math.hypot(x1 - x0, y1 - y0) / 2 / u + 2)) {
      if (P.every(p => p[0] <= x0) || P.every(p => p[0] >= x1) || P.every(p => p[1] <= y0) || P.every(p => p[1] >= y1)) continue;
      for (const I of encogerPartes(P, cinta / 2)) {   // 7.0.1: en trozos si se cruza
      const Q = recortarPol(I, x0, y0, x1, y1); if (Q.length < 3) continue;
      const A = Math.abs(areaPol(Q)); let per = 0; for (let k = 0; k < Q.length; k++) { const p = Q[k], q = Q[(k + 1) % Q.length]; per += Math.hypot(q[0] - p[0], q[1] - p[1]); }
      if (A < MP.minArea || A / (per / 2) < MP.minAncho) continue; // huecos que la cuchilla no corta bien
      out.push(Q); }
    }
    return out;
  }
  function svgMarca(pat, a, cinta, vista) {
    const H = huecosMarca(pat, a, cinta), { W, radio: r } = MP, L = MP.H, cx = W / 2, cy = MP.cab / 2, b = MP.borla, f = v => (+v).toFixed(3).replace(/\.?0+$/, '');
    let d = `M${r},0H${W - r}A${r},${r} 0 0 1 ${W},${r}V${L - r}A${r},${r} 0 0 1 ${W - r},${L}H${r}A${r},${r} 0 0 1 0,${L - r}V${r}A${r},${r} 0 0 1 ${r},0Z`;
    d += `M${cx - b},${cy}A${b},${b} 0 1 0 ${cx + b},${cy}A${b},${b} 0 1 0 ${cx - b},${cy}Z`;
    for (const Q of H) d += 'M' + Q.map(p => f(p[0]) + ',' + f(p[1])).join('L') + 'Z';
    const tam = vista ? 'class="marca-vista" role="img" aria-label="Vista del marcapáginas"' : `width="${W}mm" height="${L}mm"`;
    return { n: H.length, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${L}" ${tam}><title>${pat.nombre} · marcapáginas · Mosaicos</title><path d="${d}" fill="${vista ? 'currentColor' : '#1f3a5f'}" fill-rule="evenodd"/></svg>` };
  }
  function capasPapel(pat, que) {
    const ps = pat.pasos, ch = s => s.replace(/class="t0"/g, 'class="t0" style="stroke-width:1.2"');
    if (que === 'modulo') { const F = MODULOS.formacion(pat); return el(pat.borde, 'ts-fina') + el(GEO.poli(F.v, true), 'borde') + ch(F.tinta.map(([a, b]) => el(GEO.seg(a, b), 't0')).join('')); }
    if (que === 'inicio') return (ps[0].cons || []).map(e => el(e, 'c0')).join('');
    if (que === 'lapiz') return ps.flatMap(p => (p.cons || []).filter(e => e.t !== 'x').map(e => el(e, 'c0'))).join('');
    return (ps[0].cons || []).map(e => el(e, 'c0')).join('') + (suelto(pat) ? '' : el(pat.borde, 'borde')) + ch(tintaFinal(pat));
  }
  // ===== 6.5 · Cricut: un módulo propio en Calcar (pestaña «Cricut») =====
  // Parte del motor (va detrás de motor-4-papel.js, dentro de la misma función): no se puede leer suelto.
  // Sale del «análisis de Cricut (6.4)». Antes, lo de Cricut estaba repartido (Método, «Más plantillas › Con máquina», marcapáginas
  // y Exportar) y el SVG salía del tamaño del papel elegido (A5 como poco), que no cabe en una Cricut Joy (11,4 cm de ancho).
  // Ahora: tu máquina, sus bases y tus herramientas (se guardan una vez para todas las colecciones); un formato real (postal,
  // tarjeta, marcapáginas o a medida); qué hace la máquina (rotulador, foil y, si se quiere, cortar el contorno); la vista sobre la
  // base al grosor de la punta; y el SVG con las rectas enteras, los trazos en orden y las capas con nombre.
  const CRI_CLAVE = 'mosaicos-cricut-v1';
  // Máquinas: ancho máximo (cm) y sus bases [clave, ancho, largo, nombre]
  const CRI_MAQ = {
    joy: { n: 'Cricut Joy', ancho: 11.4, bases: [['std', 11.4, 16.5, ['Base de 11,4 × 16,5 cm', '11.4 × 16.5 cm mat']], ['larga', 11.4, 30.5, ['Base larga de 11,4 × 30,5 cm', 'Long 11.4 × 30.5 cm mat']], ['tarjetas', 11.4, 15.9, ['Base para tarjetas (11,4 × 15,9 cm)', 'Card mat (11.4 × 15.9 cm)']]] },
    xtra: { n: 'Cricut Joy Xtra', ancho: 21.6, bases: [['std', 21.6, 30.5, ['Base de 21,6 × 30,5 cm', '21.6 × 30.5 cm mat']], ['tarjetas', 21.6, 30.5, ['Base para tarjetas', 'Card mat']]] },
    grande: { n: 'Cricut Explore o Maker', ancho: 29, bases: [['std', 30.5, 30.5, ['Base de 30,5 × 30,5 cm', '30.5 × 30.5 cm mat']], ['larga', 30.5, 61, ['Base de 30,5 × 61 cm', '30.5 × 61 cm mat']]] }
  };
  // Herramientas: [clave, punta (mm), nombre, capa]
  const CRI_HERR = [
    ['r04', 0.4, ['Rotulador fino 0,4 mm', 'Fine pen 0.4 mm'], 'rotulador'],
    ['r10', 1.0, ['Rotulador metalizado 1,0 mm (oro, plata, cobre)', 'Metallic marker 1.0 mm (gold, silver, copper)'], 'rotulador'],
    ['foil', 0.5, ['Foil (herramienta de foil de la Joy)', 'Foil (Cricut Joy foil transfer tool)'], 'foil']];
  // Formatos: [clave, ancho, alto, margen, base que hace falta, nombre, papel oscuro]
  // 6.5.2 · «Tu papel de Empezar»: la misma hoja, el mismo tamaño de pieza y el mismo dibujo que la plantilla de Calcar.
  // Antes, la pestaña partía de una postal con 2 × 2 piezas y la vista no se parecía a la plantilla de la izquierda.
  const CRI_FMT = [
    ['papel', 0, 0, 0, '', ['Tu papel de Empezar', 'Your paper from Start'], false],
    ['postal', 10.5, 14.8, 0.8, 'std', ['Postal 10,5 × 14,8 cm', 'Postcard 10.5 × 14.8 cm'], true],
    ['tarjeta', 10.8, 13.9, 0.8, 'tarjetas', ['Tarjeta con inserto 10,8 × 13,9 cm', 'Insert card 10.8 × 13.9 cm'], false],
    ['marca', 6, 20, 0.5, 'larga', ['Marcapáginas 6 × 20 cm', 'Bookmark 6 × 20 cm'], false],
    ['medida', 0, 0, 0.6, '', ['A medida', 'Custom size'], false]];
  // Qué va en el papel: el mosaico entero o unas pocas piezas
  const CRI_TAM = [['mos', 1, ['Una pieza', 'One piece']], ['mos', 2, ['2 × 2', '2 × 2']], ['mos', 3, ['3 × 3', '3 × 3']], ['columnas', 2, ['Llenar: 2 a lo ancho', 'Fill: 2 across']], ['columnas', 3, ['Llenar: 3 a lo ancho', 'Fill: 3 across']], ['columnas', 4, ['Llenar: 4 a lo ancho', 'Fill: 4 across']], ['columnas', 6, ['Llenar: 6 a lo ancho', 'Fill: 6 across']]];
  const CRI_CORTE = [['', ['Sin cortar', 'No cut']], ['rect', ['Rectángulo de esquinas redondas', 'Rounded rectangle']], ['circulo', ['Círculo', 'Circle']], ['octogono', ['Octógono', 'Octagon']]];
  function criLeer() {
    let o = {}; try { o = JSON.parse(localStorage.getItem(CRI_CLAVE) || '{}') || {}; } catch (e) { }
    return Object.assign({ maq: 'joy', bases: { std: 1 }, herr: { r04: 1 }, h: 'r04', f: 'postal', tam: 'mos|2', marco: 1, hoja: 1, corte: '', mw: 8, mh: 8, lazo: 1 }, o);
  }
  const criGuardar = o => { try { localStorage.setItem(CRI_CLAVE, JSON.stringify(o)); } catch (e) { } };
  const n1 = v => String(+(+v).toFixed(1)).replace('.', tx(',', '.'));
  const cmTxt = (w, h) => `${n1(w)} × ${n1(h)} cm`;
  // El formato elegido, con su tamaño (los «a medida», con lo que haya escrito)
  // 6.6 · Solo tu papel de «Empezar»: los formatos de la Cricut (postal, tarjeta, marcapáginas) se eligen allí, como un papel más
  function criFormato(o, pat) {
    if (pat) { const M = medidas(pat), tarj = Math.abs(M.w - 10.8) < 1e-6 && Math.abs(M.h - 13.9) < 1e-6; return { k: 'papel', w: M.w, h: M.h, m: M.m, base: tarj ? 'tarjetas' : '', nombre: tx(`Tu papel de Empezar ${cmTxt(M.w, M.h)}`, `Your paper from Start ${cmTxt(M.w, M.h)}`), oscuro: !!o.oscuro, M }; }
    if (o.f === 'papel' && pat) { const M = medidas(pat); return { k: 'papel', w: M.w, h: M.h, m: M.m, base: '', nombre: tx(`Tu papel de Empezar ${cmTxt(M.w, M.h)}`, `Your paper from Start ${cmTxt(M.w, M.h)}`), oscuro: false, M }; }
    const F = CRI_FMT.find(f => f[0] === o.f) || CRI_FMT[1];
    const w = F[0] === 'medida' ? Math.min(60, Math.max(2, +o.mw || 8)) : F[1], h = F[0] === 'medida' ? Math.min(120, Math.max(2, +o.mh || 8)) : F[2];
    return { k: F[0], w, h, m: F[3], base: F[4], nombre: tx(...F[5]), oscuro: F[6] };
  }
  // ¿En qué base cabe? La más pequeña de las que tiene la máquina (y si la tienes)
  function criBase(o, Fm) {
    const Q = CRI_MAQ[o.maq] || CRI_MAQ.joy, ok = ([, bw, bl]) => Fm.w <= bw + 1e-6 && Fm.h <= bl + 1e-6;
    if (Fm.w > Q.ancho + 1e-6) return { cabe: false, ancho: Q.ancho };
    const pref = Q.bases.find(b => b[0] === Fm.base && ok(b)), L = pref ? [pref] : Q.bases.filter(b => b[0] !== 'tarjetas' && ok(b)).sort((a, b) => a[2] - b[2]);
    if (!L.length) return { cabe: true, sinBase: true, ancho: Q.ancho };
    const b = L[0]; return { cabe: true, b, tienes: !!(o.bases || {})[b[0]] };
  }
  // Las medidas de la plantilla para el formato: como las de «Tu papel», con la hoja del formato y el tamaño elegido
  function criMedidas(pat, o) {
    const Fm = criFormato(o, pat);
    if (Fm.M) return { M: Fm.M, Fm };   // 6.5.2: exactamente las medidas de la plantilla (también la obra)
    const w = Fm.w, h = Fm.h, m = Fm.m, uw = Math.max(0, w - 2 * m), uh = Math.max(0, h - 2 * m), P = { p: 'medida', o: 'v', w, h, m };
    if (suelto(pat)) { const R = Math.max(0, Math.min(uw, uh) / 2 / 1.1); return { M: { w, h, m, R, Rmax: R, t: { modo: 'radio', v: R }, cabe: true, ok: R > 0.3, cx: w / 2, cy: h / 2, P }, Fm }; }
    const [modo, v] = String(o.tam || 'mos|2').split('|'), { sx, sy } = red(pat), Rmax = Math.min(uw, uh) / 2 / pat.vista;
    return { M: medidasCon(pat, { modo, v: +v || 1 }, w, h, m, uw, uh, Rmax, P, sx, sy), Fm };
  }
  // Un «documento» que solo apunta las líneas y las circunferencias (para la tinta de las estrellas sueltas y la cinta)
  function docLineas() {
    const L = [], C = [];
    return { L, C, w: 0, h: 0, nuevaPagina() { }, recortar() { }, finRecorte() { }, texto() { }, relleno() { }, rellenoColor() { },
      linea(x1, y1, x2, y2) { L.push([x1, y1, x2, y2]); }, circulo(cx, cy, r) { C.push([cx, cy, r]); },
      trazo(pts) { for (let i = 0; i + 1 < pts.length; i++) L.push([pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y]); }, conRecorte(p, f) { f(); } };
  }
  // Las líneas que dibuja la máquina, en cm del papel: [x1, y1, x2, y2] y circunferencias [cx, cy, r]
  function criLineas(pat, M, o) {
    if (conLazoPapel(pat, true)) return { L: lineasLazo(pat, M), C: [] };   // 6.5: con los cruces entrelazados. 8.2.2: también en Rosetas, las losetas y las estrellas sueltas
    if (suelto(pat)) {
      const d = docLineas();
      pat.pasos.forEach(p => (p.tinta || []).forEach(e => DIBUJO.poner(d, e, q => M.cx + q.x * M.R, q => M.cy - q.y * M.R, M.R, 0, 0.3)));
      return { L: d.L, C: d.C };
    }
    const T = mosaicoPapel(pat, M, M.R), L = T.tinta.map(([a, b]) => [a.x, a.y, b.x, b.y]);
    return { L, C: [] };
  }
  // ---- Rectas enteras y trazos en orden ----
  // 1) Las rectas partidas en tramos se juntan (y los tramos repetidos desaparecen): la máquina baja el rotulador una vez por recta.
  // 2) Los tramos que se tocan se encadenan en un solo trazo. 3) Los trazos se ordenan por cercanía, empezando arriba a la izquierda.
  function criEncadenar(L) {
    const G = new Map(), out = [];
    for (const [x1, y1, x2, y2] of L) {
      let dx = x2 - x1, dy = y2 - y1; const l = Math.hypot(dx, dy); if (!(l > 2e-4)) continue; dx /= l; dy /= l;
      if (dx < -1e-9 || (Math.abs(dx) < 1e-9 && dy < 0)) { dx = -dx; dy = -dy; }
      const ka = Math.round(Math.atan2(dy, dx) * 2000), kd = Math.round((-x1 * dy + y1 * dx) * 400), k = ka + '|' + kd;
      if (!G.has(k)) G.set(k, { dx, dy, ox: x1 - dx * (x1 * dx + y1 * dy), oy: y1 - dy * (x1 * dx + y1 * dy), I: [] });
      const g = G.get(k), t1 = x1 * g.dx + y1 * g.dy, t2 = x2 * g.dx + y2 * g.dy; g.I.push([Math.min(t1, t2), Math.max(t1, t2)]);
    }
    for (const g of G.values()) {
      g.I.sort((a, b) => a[0] - b[0]); let a = null;
      for (const I of g.I) { if (a && I[0] <= a[1] + 0.002) a[1] = Math.max(a[1], I[1]); else { if (a) out.push(a.map(t => [g.ox + g.dx * t, g.oy + g.dy * t])); a = I.slice(); } }
      if (a) out.push(a.map(t => [g.ox + g.dx * t, g.oy + g.dy * t]));
    }
    // Encadenar: un grafo con los extremos (a 0,05 mm) y caminos que empiezan por los extremos sueltos
    const key = p => Math.round(p[0] * 200) + ',' + Math.round(p[1] * 200), N = new Map(), usado = new Array(out.length).fill(false);
    out.forEach((s, i) => s.forEach(p => { const q = key(p); if (!N.has(q)) N.set(q, []); N.get(q).push(i); }));
    const trazos = [], libres = n => (N.get(n) || []).filter(i => !usado[i]);
    const caminar = n0 => {
      const pts = []; let n = n0;
      for (;;) { const L2 = libres(n); if (!L2.length) break; const i = L2[0]; usado[i] = true; const s = out[i], ini = key(s[0]) === n;
        if (!pts.length) pts.push(ini ? s[0] : s[1]); pts.push(ini ? s[1] : s[0]); n = key(ini ? s[1] : s[0]); }
      if (pts.length > 1) trazos.push(pts);
    };
    for (const [n, L2] of N) if (L2.length % 2) caminar(n);
    for (const [n] of N) while (libres(n).length) caminar(n);
    return trazos;
  }
  function criOrdenar(trazos, C) {
    const items = trazos.map(p => ({ p })).concat(C.map(c => ({ c }))), hecho = new Array(items.length).fill(false), orden = [];
    let x = 0, y = 0, viaje = 0;
    for (let n = 0; n < items.length; n++) {
      let mj = -1, md = Infinity, rev = false;
      for (let j = 0; j < items.length; j++) { if (hecho[j]) continue; const it = items[j];
        if (it.c) { const d = Math.hypot(it.c[0] + it.c[2] - x, it.c[1] - y); if (d < md) { md = d; mj = j; rev = false; } continue; }
        const a = it.p[0], b = it.p[it.p.length - 1], da = Math.hypot(a[0] - x, a[1] - y), db = Math.hypot(b[0] - x, b[1] - y);
        if (da < md) { md = da; mj = j; rev = false; } if (db < md) { md = db; mj = j; rev = true; } }
      hecho[mj] = true; if (n) viaje += md; const it = items[mj];
      if (it.c) { orden.push({ c: it.c }); x = it.c[0] + it.c[2]; y = it.c[1]; }
      else { const p = rev ? it.p.slice().reverse() : it.p; orden.push({ p }); [x, y] = p[p.length - 1]; }
    }
    return { orden, viaje };
  }
  // ¿Dónde se juntan dos líneas con esta punta? Dos rectas casi paralelas, sin tocarse, a menos de una punta y media
  function criJuntas(segs, puntaCm) {
    const lim = puntaCm * 1.5, celda = 0.5, R = new Map(), sitios = [];
    segs.forEach((s, i) => { const [a, b] = s, x0 = Math.floor(Math.min(a[0], b[0]) / celda), x1 = Math.floor(Math.max(a[0], b[0]) / celda), y0 = Math.floor(Math.min(a[1], b[1]) / celda), y1 = Math.floor(Math.max(a[1], b[1]) / celda);
      for (let gx = x0; gx <= x1; gx++) for (let gy = y0; gy <= y1; gy++) { const k = gx + ',' + gy; if (!R.has(k)) R.set(k, []); R.get(k).push(i); } });
    const visto = new Set(), dPS = (p, a, b) => { const vx = b[0] - a[0], vy = b[1] - a[1], l2 = vx * vx + vy * vy, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / l2)); return Math.hypot(a[0] + vx * t - p[0], a[1] + vy * t - p[1]); };
    for (const L of R.values()) for (let u = 0; u < L.length; u++) for (let v = u + 1; v < L.length; v++) {
      const i = Math.min(L[u], L[v]), j = Math.max(L[u], L[v]), k = i + ',' + j; if (visto.has(k)) continue; visto.add(k);
      const [a, b] = segs[i], [c, d] = segs[j], u1 = [b[0] - a[0], b[1] - a[1]], u2 = [d[0] - c[0], d[1] - c[1]], l1 = Math.hypot(...u1), l2 = Math.hypot(...u2);
      if (l1 < lim || l2 < lim) continue;
      if (Math.abs(u1[0] * u2[1] - u1[1] * u2[0]) / (l1 * l2) > 0.17) continue;   // más de 10°: se cruzan, no se juntan
      const dist = Math.min(dPS(c, a, b), dPS(d, a, b), dPS(a, c, d), dPS(b, c, d)); if (dist < 1e-4 || dist >= lim) continue;
      // solo si van uno junto al otro un buen trecho (no si solo se acercan por una punta)
      const ux = u1[0] / l1, uy = u1[1] / l1, t = q => (q[0] - a[0]) * ux + (q[1] - a[1]) * uy, s0 = Math.max(0, Math.min(t(c), t(d))), s1 = Math.min(l1, Math.max(t(c), t(d)));
      if (s1 - s0 < Math.max(0.2, lim)) continue;
      sitios.push([(a[0] + b[0] + c[0] + d[0]) / 4, (a[1] + b[1] + c[1] + d[1]) / 4, dist]);
    }
    return sitios;
  }
  // El contorno para cortar (en cm del papel)
  function criContorno(Fm, corte) {
    const w = Fm.w, h = Fm.h, f = v => (v * 10).toFixed(2);
    if (corte === 'circulo') { const r = Math.min(w, h) / 2, cx = w / 2, cy = h / 2; return `M${f(cx + r)},${f(cy)}A${f(r)},${f(r)} 0 1 1 ${f(cx - r)},${f(cy)}A${f(r)},${f(r)} 0 1 1 ${f(cx + r)},${f(cy)}Z`; }
    if (corte === 'octogono') { const r = Math.min(w, h) / 2 / Math.cos(Math.PI / 8), cx = w / 2, cy = h / 2; return 'M' + [...Array(8)].map((_, i) => { const a = Math.PI / 8 + i * Math.PI / 4; return f(cx + r * Math.cos(a)) + ',' + f(cy + r * Math.sin(a)); }).join('L') + 'Z'; }
    if (corte === 'rect') { const r = Math.min(0.5, w / 6, h / 6); return `M${f(r)},0H${f(w - r)}A${f(r)},${f(r)} 0 0 1 ${f(w)},${f(r)}V${f(h - r)}A${f(r)},${f(r)} 0 0 1 ${f(w - r)},${f(h)}H${f(r)}A${f(r)},${f(r)} 0 0 1 0,${f(h - r)}V${f(r)}A${f(r)},${f(r)} 0 0 1 ${f(r)},0Z`; }
    return '';
  }
  // Todo lo que hace falta para la vista y el archivo
  function criCalcular(pat, o) {
    const { M, Fm } = criMedidas(pat, o), herr = CRI_HERR.find(x => x[0] === o.h) || CRI_HERR[0], puntaCm = herr[1] / 10;
    if (!M.ok) return { M, Fm, herr, ok: false };
    const { L, C } = criLineas(pat, M, o), crudo = L.length + C.length;
    if (o.f !== 'papel' && o.marco && !suelto(pat) && M.t.modo !== 'mos') { const x0 = M.m, x1 = M.w - M.m, y0 = M.m, y1 = M.h - M.m; L.push([x0, y0, x1, y0], [x1, y0, x1, y1], [x1, y1, x0, y1], [x0, y1, x0, y0]); }
    const trazos = criEncadenar(L), { orden, viaje } = criOrdenar(trazos, C), segs = trazos.flatMap(p => p.slice(1).map((q, i) => [p[i], q]));
    let tinta = 0; segs.forEach(([a, b]) => { tinta += Math.hypot(b[0] - a[0], b[1] - a[1]); }); C.forEach(c => { tinta += 2 * Math.PI * c[2]; });
    const rectas = new Set(segs.map(([a, b]) => { let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy); dx /= l; dy /= l; if (dx < 0) { dx = -dx; dy = -dy; } return Math.round(Math.atan2(dy, dx) * 2000) + '|' + Math.round((-a[0] * dy + a[1] * dx) * 400); })).size;
    const caja = segs.length || C.length ? (() => { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; segs.forEach(s => s.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); })); C.forEach(([x, y, r]) => { x0 = Math.min(x0, x - r); y0 = Math.min(y0, y - r); x1 = Math.max(x1, x + r); y1 = Math.max(y1, y + r); }); return [x0, y0, x1, y1]; })() : null;
    return { M, Fm, herr, ok: true, L, orden, viaje, tinta, crudo, trazos: orden.length, rectas, juntas: criJuntas(segs, puntaCm), caja, base: criBase(o, Fm) };
  }
  const criD = (it, f) => it.c ? (([cx, cy, r]) => `M${f(cx + r)},${f(cy)}A${f(r)},${f(r)} 0 1 1 ${f(cx - r)},${f(cy)}A${f(r)},${f(r)} 0 1 1 ${f(cx + r)},${f(cy)}`)(it.c) : 'M' + it.p.map(([x, y]) => f(x) + ',' + f(y)).join('L');
  // El SVG para Design Space: en milímetros, una capa por operación, con nombre
  function criSVG(pat, o, K) {
    const f = v => (v * 10).toFixed(2), W = f(K.Fm.w), H = f(K.Fm.h), cap = K.herr[3], pmm = K.herr[1];
    const capas = [];
    if (o.hoja) capas.push(`<g id="0-hoja-no-se-dibuja"><title>0 · ${tx('Borde de la hoja: solo para colocarla, no se dibuja', 'Sheet edge: only to position it, not drawn')}</title><path d="M0,0H${W}V${H}H0Z" fill="none" stroke="#b8b8b8" stroke-width="0.2" stroke-linejoin="round"/></g>`);
    capas.push(`<g id="1-${cap === 'foil' ? 'foil' : 'dibujar-rotulador'}"><title>1 · ${cap === 'foil' ? tx('Foil', 'Foil') : tx('Dibujar con rotulador', 'Draw with a pen')}</title><path d="${K.orden.map(it => criD(it, f)).join('')}" fill="none" stroke="${cap === 'foil' ? '#b08d2e' : '#1f3a5f'}" stroke-width="${pmm}" stroke-linecap="round" stroke-linejoin="round"/></g>`);
    const ct = criContorno(K.Fm, o.corte); if (ct) capas.push(`<g id="2-cortar"><title>2 · ${tx('Cortar', 'Cut')}</title><path d="${ct}" fill="none" stroke="#000000" stroke-width="0.2" stroke-linejoin="round"/></g>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}"><title>${esc(`${pat.nombre} · ${COL.nombre} · Mosaicos · ${cmTxt(K.Fm.w, K.Fm.h)} · ${(CRI_MAQ[o.maq] || CRI_MAQ.joy).n}`)}</title>${capas.join('')}</svg>`;
  }
  // La vista: la base de la máquina, la hoja encima (arriba a la izquierda) y las líneas al grosor de la punta
  function criVista(K, o, hasta) {
    const b = K.base && K.base.b, BW = b ? b[1] : Math.max(K.Fm.w + 0.6, 11.4), BL = b ? b[2] : K.Fm.h + 1, pad = 0.4, s = 10;
    const oscuro = K.Fm.oscuro, linea = oscuro ? '#e7c766' : '#1f2a44', papel = oscuro ? '#141414' : '#ffffff', f = v => (v * s).toFixed(2), ox = pad, oy = pad;
    const n = hasta == null ? K.orden.length : hasta, rej = [];
    for (let x = 1; x < BW; x++) rej.push(`M${f(x)},0V${f(BL)}`); for (let y = 1; y < BL; y++) rej.push(`M0,${f(y)}H${f(BW)}`);
    const d = K.orden.slice(0, n).map(it => criD(it, v => (v * s).toFixed(2))).join('');
    const juntas = (K.juntas || []).slice(0, 60).map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.25)}" fill="none" stroke="${oscuro ? '#ffffff' : '#000000'}" stroke-width="1.2" stroke-dasharray="2 2"/>`).join('');
    const ct = criContorno(K.Fm, o.corte).replace(/-?\d+(\.\d+)?/g, m => (+m * s / 10).toFixed(2));
    return `<svg viewBox="${-ox * s} ${-oy * s} ${(BW + 2 * pad) * s} ${(BL + 2 * pad) * s}" role="img" aria-label="${esc(tx(`Vista de la base: la hoja de ${cmTxt(K.Fm.w, K.Fm.h)} arriba a la izquierda y ${K.trazos} trazos`, `Mat view: the ${cmTxt(K.Fm.w, K.Fm.h)} sheet at the top left and ${K.trazos} strokes`))}" class="cri-svg">
      <rect x="0" y="0" width="${f(BW)}" height="${f(BL)}" rx="6" fill="var(--suave, #eef2ee)" stroke="var(--line, #888)" stroke-width="1.5"/>
      <path d="${rej.join('')}" stroke="var(--line, #999)" stroke-width="0.5" opacity=".5"/>
      <rect x="0" y="0" width="${f(K.Fm.w)}" height="${f(K.Fm.h)}" fill="${papel}" stroke="var(--texto, #222)" stroke-width="1"/>
      ${ct ? `<path d="${ct}" fill="none" stroke="${oscuro ? '#ffffff' : '#000000'}" stroke-width="1" stroke-dasharray="5 3"/>` : ''}
      <path d="${d}" fill="none" stroke="${linea}" stroke-width="${(K.herr[1] / 10 * s).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>${juntas}</svg>`;
  }
  // Los pasos en Design Space, según la herramienta y si hay corte
  function criPasos(K, o) {
    const foil = K.herr[3] === 'foil', b = K.base && K.base.b, med = cmTxt(K.Fm.w, K.Fm.h);
    const P = [
      ['sub', tx('Design Space › Nuevo proyecto › Subir › Subir imagen › elige el SVG › Subir. Luego insértalo en el lienzo.', 'Design Space › New project › Upload › Upload image › choose the SVG › Upload. Then insert it on the canvas.')],
      ['med', tx(`Comprueba que mide ${med} (con «Mostrar las medidas» o en Tamaño). Si no, cierra el candado y escribe el ancho: ${n1(K.Fm.w)} cm.`, `Check it measures ${med} (Size). If not, lock the ratio and type the width: ${n1(K.Fm.w)} cm.`)],
      ['op', foil ? tx('Desagrupa y elige la capa «1 · Foil»: Operación › Foil › Fino. El foil se hace desde Design Space en el ordenador.', 'Ungroup and pick the “1 · Foil” layer: Operation › Foil › Fine. Foil is done from Design Space on a computer.')
        : tx('Desagrupa y elige la capa «1 · Dibujar con rotulador»: Operación › Rotulador (Dibujar) y el color de tu rotulador. Si no lo cambias, la máquina CORTA la hoja por todas las líneas.', 'Ungroup and pick the “1 · Draw with a pen” layer: Operation › Pen (Draw) and your pen colour. If you do not change it, the machine CUTS the sheet along every line.')],
      ...(o.hoja ? [['hoja', tx('Capa «0 · Borde de la hoja»: Operación › Rotulador, en otro color. Cuando la máquina pida ese color, quita el rotulador y pulsa Ir: lo recorre en el aire y sirve para colocar la hoja.', 'The “0 · Sheet edge” layer: Operation › Pen, in another colour. When the machine asks for that colour, take the pen out and press Go: it traces it in the air and helps place the sheet.')]] : []),
      ...(o.corte ? [['cor', tx('La capa «2 · Cortar» se queda en Corte básico.', 'The “2 · Cut” layer stays as Basic cut.')]] : []),
      ['adj', tx('Selecciona todo › Adjuntar: así nada se mueve de su sitio.', 'Select all › Attach: so nothing moves.')],
      ['base', b ? tx(`Hacer › En base › ${tx(...b[3])}. En la vista de la base, arrastra el dibujo a la esquina de arriba a la izquierda y pon la hoja en esa misma esquina de la base.`, `Make › On Mat › ${tx(...b[3])}. In the mat preview, drag the design to the top left corner and put the sheet in that same corner of the mat.`) : tx('Hacer › Sin base (material Smart) o en la base que te pida.', 'Make › Without mat (Smart material) or on the mat it asks for.')],
      ...(foil ? [['hoj', tx('Pega la hoja de foil (la cara de color hacia arriba) sobre el papel con cinta por los cuatro lados, sin tapar el dibujo. Material: el de tu papel (cartulina gruesa para 300 g o más).', 'Tape the foil sheet (colour side up) over the paper on all four sides, without covering the design. Material: your paper (heavy cardstock for 300 gsm or more).')]] : [['mat', tx('Material: cartulina gruesa (papel de acuarela de 300 g o más). Solo cuenta si hay corte.', 'Material: heavy cardstock (300 gsm watercolour paper or more). It only matters if there is a cut.')]]),
      ['prb', tx('La primera vez, haz una prueba en papel normal.', 'The first time, do a test on plain paper.')]];
    return P;
  }
  // La pestaña «Cricut»
  function txtCricut(pat) {
    const o = criLeer(), Q = CRI_MAQ[o.maq] || CRI_MAQ.joy;
    const fmt = CRI_FMT.map(([k, , , , , n]) => `<button data-v="${k}">${tx(...n)}</button>`).join('');
    const tam0 = suelto(pat) ? '' : `<p style="margin:12px 0 4px" id="cri-tam-l">${tx('Cuánto mosaico', 'How much pattern')}</p><div class="ops" role="group" aria-labelledby="cri-tam-l" id="cri-tam">${CRI_TAM.map(([m, v, n]) => `<button data-v="${m}|${v}">${tx(...n)}</button>`).join('')}</div>
      <label class="fila mt"><input type="checkbox" id="cri-marco"> ${tx('Con marco por el margen (al llenar la hoja)', 'With a frame along the margin (when filling the sheet)')}</label>`;
    const lazo0 = !suelto(pat) && cintaDoble(pat) ? `<label class="fila mt"><input type="checkbox" id="cri-lazo"> ${tx('Lazo: los dos bordes de la cinta, entrelazados', 'Interlace: both edges of the band, woven')}</label>` : '';
    return `<section class="tarj" data-m="calcar" id="cri-tarj"><h2 style="margin-top:0">${tx('Con tu Cricut', 'With your Cricut')}</h2>
        <div class="aviso cri-nocabe" id="cri-nocabe" role="status" hidden></div>
        <p class="muted" id="cri-que" style="margin:0">${tx('La máquina dibuja el mosaico con rotulador o con foil en una postal, una tarjeta o un marcapáginas, del tamaño justo para tu base; luego lo pintas a mano. El archivo lleva las rectas enteras, los trazos en orden y una capa por operación.', 'The machine draws the pattern with a pen or foil on a postcard, a card or a bookmark, sized for your mat; then you paint it by hand. The file has whole straight lines, strokes in order and one layer per operation.')}</p>
        <details class="plegable mt" id="cri-mia"><summary><h3 style="margin:0">${tx('Tu Cricut', 'Your Cricut')}: <span id="cri-mia-r"></span></h3></summary>
          <p style="margin:10px 0 4px" id="cri-maq-l">${tx('Máquina', 'Machine')}</p><div class="ops" role="group" aria-labelledby="cri-maq-l" id="cri-maq">${Object.entries(CRI_MAQ).map(([k, q]) => `<button data-v="${k}">${q.n}</button>`).join('')}</div>
          <p style="margin:10px 0 4px">${tx('Bases que tienes', 'Mats you have')}</p><div id="cri-bases"></div>
          <p style="margin:10px 0 4px">${tx('Herramientas que tienes', 'Tools you have')}</p><div id="cri-herrs">${CRI_HERR.map(([k, , n]) => `<label class="fila"><input type="checkbox" data-h="${k}"> ${tx(...n)}</label>`).join('')}</div>
          <p class="muted" style="margin:6px 0 0">${tx('Se guarda para todos los patrones.', 'Saved for every pattern.')}</p></details>
        <ul class="medidas mt" id="cri-tu"><li><span>${tx('Tu papel', 'Your paper')}</span><b id="cri-papel"></b></li><li id="cri-lazo-f"><span>${tx('Acabado', 'Finish')}</span><b id="cri-lazo-t"></b></li></ul>
        <p class="muted" style="margin:6px 0 0">${tx('El papel, el tamaño de la pieza, el giro y si va con lazo se deciden en «Empezar»: aquí sale el mismo dibujo.', 'The paper, the tile size, the rotation and the interlace are chosen in «Start»: the same drawing shows here.')} <a href="#e/${pat.id}/proyecto">${tx('Cambiarlo en «Empezar»', 'Change it in «Start»')}</a></p>
        <label class="fila mt"><input type="checkbox" id="cri-osc"> ${tx('Papel negro u oscuro', 'Black or dark paper')}</label>
        <p style="margin:12px 0 4px" id="cri-h-l">${tx('Con qué', 'With what')}</p><div class="ops" role="group" aria-labelledby="cri-h-l" id="cri-h">${CRI_HERR.map(([k, , n]) => `<button data-v="${k}">${tx(...n)}</button>`).join('')}</div>
        <p style="margin:12px 0 4px" id="cri-c-l">${tx('Cortar el contorno', 'Cut the outline')}</p><div class="ops" role="group" aria-labelledby="cri-c-l" id="cri-c">${CRI_CORTE.map(([k, n]) => `<button data-v="${k}">${tx(...n)}</button>`).join('')}</div>
        <label class="fila mt"><input type="checkbox" id="cri-hoja"> ${tx('Con el borde de la hoja, para colocarla (no se dibuja)', 'With the sheet edge, to place it (not drawn)')}</label>
        <p class="muted" id="cri-izq-t" style="margin:10px 0 0">${tx('El dibujo de la izquierda es lo que hace la máquina: tu hoja sobre la base, al grosor de la punta.', 'The drawing on the left is what the machine does: your sheet on the mat, at the width of the tip.')}</p>
        <p class="cri-medida" id="cri-medida" role="status"></p>
        <ul class="medidas" id="cri-datos"></ul>
        <p class="aviso" id="cri-aviso" role="status" hidden></p>
        <div class="ops mt"><button class="prim" id="cri-svg">${tx('Descargar el SVG para Design Space', 'Download the SVG for Design Space')}</button><button id="cri-orden">${tx('Ver el orden de los trazos', 'Show the stroke order')}</button><button id="cri-prueba">${tx('Prueba de escala (5 cm)', 'Scale test (5 cm)')}</button></div>
        <p class="muted" id="cri-msg" role="status" style="margin:6px 0 0"></p>
        <details class="aj-d mt" id="cri-pasos-d"><summary id="cri-pasos-h"><span>${tx('Los pasos en Design Space', 'The steps in Design Space')} <small id="cri-pasos-n"></small></span></summary><ol class="cri-pasos" id="cri-pasos"></ol></details>
      </section>`;
  }
  const CRI_PRUEBA = `<svg xmlns="http://www.w3.org/2000/svg" width="50mm" height="50mm" viewBox="0 0 50 50"><title>Mosaicos · prueba de escala para Cricut · el cuadrado mide 5 × 5 cm</title><g id="0-contorno-5cm"><path d="M0,0H50V50H0Z" fill="none" stroke="#000000" stroke-width="0.2"/></g><g id="1-dibujo"><path d="M5,5L45,5M5,9L9,9M9,9L13,9M13,9L17,9M17,9L21,9M21,9L25,9M25,9L29,9M29,9L33,9M33,9L37,9M37,9L41,9M41,9L45,9M6,15L6,23M6.5,15L6.5,23M14,15L14,23M14.75,15L14.75,23M22,15L22,23M23,15L23,23M30,15L30,23M31.5,15L31.5,23M38,15L38,23M40,15L40,23M34,37L25,46L16,37L25,28ZM31.36,43.36L18.64,43.36L18.64,30.64L31.36,30.64Z" fill="none" stroke="#1f3a5f" stroke-width="0.4" stroke-linecap="round"/></g></svg>`;
  // 6.6 · Un solo dibujo: en la pestaña Cricut, el dibujo grande de la izquierda es el de la máquina (antes salía pequeño, abajo,
  // y a la izquierda seguía la plantilla de Calcar). Se cambia al abrir y al cerrar la pestaña (evento «mosaicos-pestana»).
  function criLienzo() {
    const v = $('vista'); if (!v) return;
    let c = $('cri-vista'); if (!c) { v.insertAdjacentHTML('afterend', '<div class="cri-vista cri-izq" id="cri-vista" hidden></div>'); c = $('cri-vista'); }
    const p = $('pp-cricut'), on = !!$('cri-tarj') && (p ? !p.hidden : false) && !!$('et-cricut') && $('et-cricut').getAttribute('aria-selected') === 'true';   // 7.0: en su etapa
    c.hidden = !on; v.hidden = on;
    { const n = $('cri-nocabe'); if (n) n.hidden = !(on && n.dataset.no); }   // 7.1: va encima del dibujo, fuera de la pestaña
  }
  document.addEventListener('mosaicos-pestana', criLienzo);
  function enlazarCricut(pat) {
    if (!$('cri-tarj')) return;
    const o = criLeer(), st = PP(pat.id);
    o.f = 'papel';   // 6.6: siempre tu papel de «Empezar»
    { const cz = $('etapa').querySelector('.cz'); if (cz) cz.before($('cri-nocabe')); }   // 7.1: el aviso, antes del dibujo (en el iPhone quedaba a más de una pantalla)
    ajustarCricut();
    criLienzo();
    const marcar = (id, v) => $(id) && $(id).querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
    let K = null, anim = 0;
    const pasosHechos = () => (st.criPasos = st.criPasos || {});
    function pintar() {
      clearInterval(anim); anim = 0;
      const Q = CRI_MAQ[o.maq] || CRI_MAQ.joy;
      marcar('cri-maq', o.maq); marcar('cri-h', o.h); marcar('cri-c', o.corte);
      $('cri-bases').innerHTML = Q.bases.map(([k, , , n]) => `<label class="fila"><input type="checkbox" data-b="${k}"${(o.bases || {})[k] ? ' checked' : ''}> ${tx(...n)}</label>`).join('');
      $('cri-herrs').querySelectorAll('[data-h]').forEach(x => { x.checked = !!(o.herr || {})[x.dataset.h]; });
      $('cri-mia-r').textContent = `${Q.n} · ${CRI_HERR.filter(h => (o.herr || {})[h[0]]).map(h => tx(...h[2]).split(' (')[0]).join(', ') || tx('sin herramientas marcadas', 'no tools ticked')}`;
      $('cri-hoja').checked = !!o.hoja; $('cri-osc').checked = !!o.oscuro;
      { const M0 = medidas(pat), conLazo = !!pat.cintaTrazado || (!suelto(pat) && cintaDoble(pat)); $('cri-papel').textContent = `${nombrePapel(M0)} · ${tamTxt(pat, M0.R, tx('radio de la pieza ', 'tile radius '))}`.replace(/^papel de /, ''); $('cri-lazo-f').hidden = !conLazo; if (conLazo) $('cri-lazo-t').textContent = st.acabado === 'lazo' ? tx('Lazo: los dos bordes de la cinta, entrelazados', 'Interlace: both edges of the strap, woven') : tx('Alicatado: el eje de la cinta', 'Tilework: the axis of the strap'); }
      { o.oscuro = papelDe(pat) === 'negro' ? 1 : 0;   // 7.0: el papel, de Empezar (la herramienta se cambia allí al elegir línea dorada o blanca)
        const f = $('cri-osc') && $('cri-osc').closest('label'); if (f) f.hidden = true; }
      K = criCalcular(pat, o);
      const avisos = [];
      if (!K.ok) { $('cri-vista').innerHTML = ''; criLienzo(); $('cri-medida').textContent = tx('El margen es demasiado grande para esta hoja.', 'The margin is too large for this sheet.'); $('cri-datos').innerHTML = ''; $('cri-svg').disabled = true; $('cri-aviso').hidden = true; return; }
      $('cri-svg').disabled = false;
      window.MOSAICOS_CRI = { L: K.L, orden: K.orden, w: K.Fm.w, h: K.Fm.h };   // para las pruebas: las líneas antes y después de juntarlas
      $('cri-vista').innerHTML = criVista(K, o); criLienzo();
      $('cri-medida').innerHTML = `${tx('En Design Space debe medir', 'In Design Space it must measure')} <b>${cmTxt(K.Fm.w, K.Fm.h)}</b>`;
      const pieza = suelto(pat) ? tx(`Radio de la estrella: ${n1(K.M.R)} cm`, `Star radius: ${n1(K.M.R)} cm`) : COL.sinRadio ? tx(`Lado de la pieza: ${n1(K.M.R * ladosPieza(pat)[0])} cm`, `Tile side: ${n1(K.M.R * ladosPieza(pat)[0])} cm`) : tx(`Radio de la pieza: ${n1(K.M.R)} cm`, `Tile radius: ${n1(K.M.R)} cm`);
      $('cri-datos').innerHTML = [[tx('Hoja', 'Sheet'), `${K.Fm.nombre.replace(/ \d.*$/, '')} · ${cmTxt(K.Fm.w, K.Fm.h)}`], [tx('Pieza', 'Tile'), pieza],
        [tx('Trazos (veces que baja la punta)', 'Strokes (times the tip goes down)'), `${K.trazos}${K.crudo > K.trazos ? tx(` (sin juntar serían ${K.crudo})`, ` (${K.crudo} without joining)`) : ''}`],
        [tx('Línea dibujada', 'Line drawn'), `${n1(K.tinta / 100)} m`], [tx('Base', 'Mat'), K.base.cabe ? K.base.b ? tx(...K.base.b[3]) : tx('Sin base (material Smart)', 'No mat (Smart material)') : '—']]
        .map(([a, b]) => `<li><span>${a}</span><b>${b}</b></li>`).join('');
      // 6.7 · Si tu papel no cabe, el aviso va arriba, con los papeles de la Cricut; sin «Debe medir», datos ni pasos (que daban por bueno
      // un A4 en la Joy) y la descarga queda como «Descargar de todos modos»
      const noCabe = !K.base.cabe;
      $('cri-nocabe').dataset.no = noCabe ? '1' : ''; criLienzo();
      $('cri-nocabe').innerHTML = noCabe ? `<span>${esc(tx(`Tu papel de «Empezar» (${cmTxt(K.Fm.w, K.Fm.h)}) no cabe en tu Cricut: dibuja como mucho ${n1(K.base.ancho)} cm de ancho. Elige un papel:`, `Your paper from «Start» (${cmTxt(K.Fm.w, K.Fm.h)}) does not fit your Cricut: it draws at most ${n1(K.base.ancho)} cm wide. Choose a paper:`))}</span><span class="ops mt" id="cri-pp" role="group" aria-label="${tx('Papeles para la Cricut', 'Papers for the Cricut')}">${PAPELES_CRI.map(([k, , , , n]) => `<button type="button" data-cri="${k}">${tx(...n).replace(/ (?=\d)/, '<br>').replace(/ × /, '&nbsp;×&nbsp;')}</button>`).join('')}</span>` : '';
      ['cri-medida', 'cri-datos', 'cri-pasos-d'].forEach(id => { const e = $(id); if (e) e.hidden = noCabe; });
      $('cri-svg').classList.toggle('prim', !noCabe); $('cri-svg').textContent = noCabe ? tx('Descargar de todos modos', 'Download anyway') : tx('Descargar el SVG para Design Space', 'Download the SVG for Design Space');
      if (!noCabe && K.base.b && !K.base.tienes) avisos.push(tx(`Para esto hace falta la ${tx(...K.base.b[3]).replace(/^Base/, 'base')}, que no tienes marcada en «Tu Cricut».`, `This needs the ${tx(...K.base.b[3])}, which is not ticked in “Your Cricut”.`));
      if (!(o.herr || {})[K.herr[0]]) avisos.push(tx('Esa herramienta no la tienes marcada en «Tu Cricut».', 'That tool is not ticked in “Your Cricut”.'));
      if (K.herr[3] === 'foil' && K.caja && (K.caja[2] - K.caja[0] > 9.1 || K.caja[3] - K.caja[1] > 14.2)) avisos.push(tx('El dibujo pasa de 9 × 14 cm: no cabe bajo una hoja de foil de 10,1 × 15,2 cm con su cinta. En «Empezar», elige un margen mayor o una hoja más pequeña.', 'The design is over 9 × 14 cm: it does not fit under a 10.1 × 15.2 cm foil sheet with its tape. In «Start», choose a wider margin or a smaller sheet.'));
      if (K.Fm.oscuro && K.herr[0] === 'r04') avisos.push(tx('En papel negro, un rotulador fino negro, marrón o gris no se ve: usa foil o un rotulador metalizado.', 'On black paper a fine black, brown or grey pen does not show: use foil or a metallic marker.'));
      if (K.juntas.length) avisos.push(tx(`En ${K.juntas.length} ${K.juntas.length === 1 ? 'sitio' : 'sitios'} (con un círculo a trazos en la vista) dos líneas quedan a menos de una punta y media (${n1(K.herr[1] * 1.5)} mm): se juntarán. En «Empezar», haz las piezas más grandes.`, `In ${K.juntas.length} ${K.juntas.length === 1 ? 'place' : 'places'} (dashed circle in the view) two lines are closer than one and a half tips (${n1(K.herr[1] * 1.5)} mm): they will merge. Use fewer, larger tiles.`));
      $('cri-aviso').hidden = !avisos.length; $('cri-aviso').innerHTML = avisos.map(a => `<span>${esc(a)}</span>`).join('<br>') + '';
      if ($('cri-pp')) $('cri-pp').onclick = e => { const b = e.target.closest('[data-cri]'); if (b) { ponerPapelCricut(b.dataset.cri); history.replaceState(null, '', '#e/' + pat.id + '/cricut'); verEstrella(pat, 'cricut'); const t = $('cri-svg'); if (t) t.focus(); } };
      const H = pasosHechos();
      $('cri-pasos').innerHTML = criPasos(K, o).map(([k, t]) => `<li><label class="fila"><input type="checkbox" data-p="${k}"${H[k] ? ' checked' : ''}> ${esc(t)}</label></li>`).join(''); cuentaPasos();
      { const r = $('aj-cri-r'); if (r) r.textContent = [Q.n, tx(...CRI_CORTE.find(x => x[0] === o.corte)?.[1] || ['', '']), o.hoja ? tx('con el borde de la hoja', 'with the sheet edge') : ''].filter(Boolean).join(' · '); }
    }
    const cambio = () => { criGuardar(o); pintar(); };
    const cuentaPasos = () => { const X = [...$('cri-pasos').querySelectorAll('input')]; $('cri-pasos-n').textContent = X.length ? tx(`${X.filter(x => x.checked).length} de ${X.length} hechos`, `${X.filter(x => x.checked).length} of ${X.length} done`) : ''; };
    $('cri-maq').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { o.maq = b.dataset.v; cambio(); } };
    $('cri-bases').onchange = e => { const x = e.target.closest('[data-b]'); if (x) { o.bases = Object.assign({}, o.bases, { [x.dataset.b]: x.checked ? 1 : 0 }); cambio(); } };
    $('cri-herrs').onchange = e => { const x = e.target.closest('[data-h]'); if (x) { o.herr = Object.assign({}, o.herr, { [x.dataset.h]: x.checked ? 1 : 0 }); cambio(); } };
    $('cri-osc').onchange = e => { o.oscuro = e.target.checked ? 1 : 0; if (o.oscuro && o.h === 'r04' && (o.herr || {}).foil) o.h = 'foil'; cambio(); };
    $('cri-h').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { o.h = b.dataset.v; cambio(); } };
    $('cri-c').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { o.corte = b.dataset.v; cambio(); } };
    $('cri-hoja').onchange = e => { o.hoja = e.target.checked ? 1 : 0; cambio(); };
    $('cri-pasos').onchange = e => { const x = e.target.closest('[data-p]'); if (x) { pasosHechos()[x.dataset.p] = x.checked ? 1 : 0; guardar(); cuentaPasos(); } };
    $('cri-svg').onclick = async () => {
      if (!K || !K.ok) return;
      const nombre = `cricut-${o.maq}-${K.herr[3] === 'foil' ? 'foil' : 'rotulador'}-${pat.id}-${K.Fm.k === 'medida' || K.Fm.k === 'papel' ? `${n1(K.Fm.w).replace(',', '.')}x${n1(K.Fm.h).replace(',', '.')}` : K.Fm.k}.svg`;
      $('cri-msg').textContent = await DIBUJO.entregar(new Blob([criSVG(pat, o, K)], { type: 'image/svg+xml' }), nombre);
    };
    $('cri-prueba').onclick = async () => { $('cri-msg').textContent = await DIBUJO.entregar(new Blob([CRI_PRUEBA], { type: 'image/svg+xml' }), 'cricut-prueba-de-escala-5cm.svg'); };
    $('cri-orden').onclick = () => {
      if (!K || !K.ok) return; clearInterval(anim);
      if (REDUCIR.matches) { anunciar(tx(`${K.trazos} trazos, de arriba a la izquierda hacia el final.`, `${K.trazos} strokes, from the top left to the end.`)); return; }
      let n = 0; const paso = Math.max(1, Math.ceil(K.orden.length / 120));
      anim = setInterval(() => { n += paso; if (!$('cri-vista')) { clearInterval(anim); return; } $('cri-vista').innerHTML = criVista(K, o, Math.min(n, K.orden.length)); if (n >= K.orden.length) { clearInterval(anim); anim = 0; } }, 50);
    };
    pintar();
  }
  // ---- Fuera de Calcar: un acceso visible en la ficha de cada patrón (#e/<id>/cricut abre Calcar en su pestaña) ----
  const enlaceCricut = pat => `<a class="btn-pill cri-pill" href="#e/${pat.id}/cricut"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="7" width="18" height="10" rx="2"/><path d="M12 7v6l-2 3M7 17v3M17 17v3"/></svg><span class="cri-t">${tx('Cricut', 'Cricut')}</span></a>`;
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
/* ===== Motor común · parte 5 de 5: 6 · Obra, cartela, acabado y exportar (4.0) =====
   El motor es una sola función (de la parte 1 a la 5): este archivo no se puede leer suelto. herramientas/construir.js
   junta las cinco partes, en orden, en comun/motor.js. Antes estaba todo en src/patrones/app.js (364 KB). */
  // ---------- 6 · Obra (3.21): componer la obra para exponerla, su cartela y el acabado ----------
  // El patrón se corta por un rectángulo centrado en una pieza (o entre dos). Con «Por los centros», el rectángulo mide justo
  // medias repeticiones, así que cada borde pasa por centros de piezas y los bordes opuestos quedan iguales. Alrededor va un
  // marco (filete, cinta, cenefa ajedrezada o dientes de sierra) y el aire hasta el borde de la hoja, que en parte tapará el paspartú.
  const OBRA_TAM = [['A4', 21, 29.7, 'A4'], ['A3', 29.7, 42, 'A3'], ['h3141', 31, 41, 'Hoja 31 × 41'], ['h3651', 36, 51, 'Hoja 36 × 51'], ['m4050', 40, 50, 'Marco 40 × 50'], ['m5070', 50, 70, 'Marco 50 × 70'], ['h5676', 56, 76, 'Pliego 56 × 76'], ['medida', 0, 0, 'A medida']];
  const OBRA_MARCO = { nada: ['Sin marco', 0], filete: ['Filete', 0], cinta: ['Cinta', 0.6], doble: ['Cinta y filete', 1], ajedrez: ['Cenefa ajedrezada', 1], sierra: ['Dientes de sierra', 1], lazo: ['Cinta entrelazada', 1] };
  // 3.24 · La forma del corte, la composición (panel o zócalo con almenillas), la banda para rotular y las obras de varias hojas
  // 3.27: los polígonos juntos y los tres arcos juntos; «Arco» pasa a «Arco de medio punto»
  const OBRA_FORMA = { rect: 'Rectángulo', cuadrado: 'Cuadrado', rombo: 'Rombo', triangulo: 'Triángulo', hexagono: 'Hexágono', octogono: 'Octógono', dodecagono: 'Dodecágono', tondo: 'Tondo', estrella8: 'Estrella de ocho', arco: 'Arco de medio punto', apuntado: 'Arco apuntado', herradura: 'Arco de herradura' };
  const ROT_SEP = 0.5, MOLDURA = 2, SEP_HOJAS = 6;
  // 3.37 · Marcos de IKEA (fichas de ikea.com/es comprobadas el 5-12-2026). La medida del nombre es la lámina sin paspartú, es decir, el
  // hueco del marco por dentro; por fuera mide de 1 a 7 cm más según la serie. v: la ventana del paspartú que trae (ancho × alto, en
  // vertical), igual en todas las series de ese tamaño; null si no lo trae (FISKBO, HÄCKHAGTORN e YLLEVAD no traen paspartú, y los de
  // varias fotos traen uno de varias ventanas). Los de 10 × 15 y 13 × 18 no van: su ventana (9 × 14 cm) no da para un mosaico.
  const MARCOS_IKEA = [
    ['20x25', 20, 25, [12, 17]], ['21x30', 21, 30, [12, 17]], ['30x40', 30, 40, [20, 29]], ['40x50', 40, 50, [29, 39]], ['50x70', 50, 70, [39, 49]],
    ['61x91', 61, 91, [49, 69]], ['70x100', 70, 100, [49, 69]],
    ['25x25', 25, 25, [12, 12]], ['32x32', 32, 32, [19, 19]], ['35x35', 35, 35, [24, 24]], ['50x50', 50, 50, [29, 29]],
    ['55x28', 55, 28, null], ['46x61', 46, 61, null]];
  // Los marcos de tienda que se proponen con un paspartú a medida: los de IKEA de una sola lámina, del menor al mayor
  const MARCOS_TIENDA = MARCOS_IKEA.filter(m => m[1] <= m[2] && m[0] !== '46x61').map(m => [m[1], m[2]]).sort((a, b) => a[0] * a[1] - b[0] * b[1]);
  const MK_SOLAPE = 3, MK_BLANCO = 1.5;   // la hoja entra 3 cm por debajo del paspartú de IKEA, y por la ventana se ven 1,5 cm de papel blanco
  // De lo elegido ({ t, o, pas, w, h }) salen el marco en su orientación (w × h por dentro, v la ventana), la hoja W × H y el aire
  function mkDatos(mk) {
    if (!mk || !mk.t) return null;
    let w, h, v = null;
    if (mk.t === 'otro') { w = +mk.w; h = +mk.h; if (!(w >= 17 && h >= 17 && w <= 205 && h <= 205)) return null; }
    else {
      const m = MARCOS_IKEA.find(x => x[0] === mk.t); if (!m) return null; [w, h] = [m[1], m[2]]; v = m[3] ? [...m[3]] : null;
      if ((mk.o === 'h' && w < h) || (mk.o === 'v' && w > h)) { [w, h] = [h, w]; if (v) v.reverse(); }
    }
    const pas = mk.pas === 'ikea' && v ? 'ikea' : mk.pas === 'propio' ? 'propio' : 'sin';
    let W, H, aire;
    if (pas === 'ikea') { W = v[0] + 2 * MK_SOLAPE; H = v[1] + 2 * MK_SOLAPE; aire = MK_BLANCO + MK_SOLAPE; }
    else if (pas === 'propio') { W = w - 5; H = h - 5; aire = 5; }   // como «Ya tengo el marco»: paspartú de 6 cm y 5 cm de aire
    else { W = w; H = h; aire = Math.max(2.5, Math.round(Math.min(w, h) * 0.1 * 2) / 2); }   // sin paspartú, el papel blanco hace de paspartú
    return { t: mk.t, o: w > h ? 'h' : 'v', w, h, v, pas, W, H, aire, cuadrado: w === h, mk: { t: mk.t, o: mk.o, pas, w: mk.w, h: mk.h } };
  }
  // El marco elegido vale para esta obra si la hoja y el aire siguen siendo los que salieron de él (si luego se cambian a mano, ya no)
  const mkDe = G => { const K = G && G.o && mkDatos(G.o.mk); return K && G.hojas === 1 && Math.abs(K.W - G.W) < 0.06 && Math.abs(K.H - G.H) < 0.06 && Math.abs(K.aire - G.aire) < 0.06 ? K : null; };
  const mkNombre = K => K.t === 'otro' ? tx(`tu marco de ${nCm(K.w)} × ${nCm(K.h)} cm`, `your ${nCm(K.w)} × ${nCm(K.h)} cm frame`) : tx(`marco IKEA de ${K.w} × ${K.h} cm`, `IKEA ${K.w} × ${K.h} cm frame`);
  const enObra = () => typeof INGLES !== 'undefined' && !!INGLES, tx = (es, en) => renumEt(enObra() ? en : es);
  // 5.8.2 · Los rosetones sueltos no tienen Teselar: sus pestañas son 3 · Calcar, 4 · Pintar y 5 · Obra. Los textos de Obra
  // nombran las etapas con el número de las losetas («5 · Pintar»); renumEt los corrige para el patrón abierto.
  let obraSl = false;
  function renumEt(s) { return obraSl && typeof s === 'string' ? s.replace(/(^|«|“|>)([4-6]) · (Calcar|Pintar|Obra|Trace|Transfer|Paint|Artwork)\b/g, (m, a, n, w) => a + (n - 1) + ' · ' + w) : s; }
  const enT = s => enObra() && INGLES.t ? INGLES.t(s) : s;   // 3.24: un nombre suelto (un color, un tamaño de hoja) dentro de una frase ya en inglés
  const nCm = v => { const s = String(+(+v).toFixed(1)); return enObra() ? s : s.replace('.', ','); };   // 3.24: en inglés, con punto
  const nCm2 = v => { const s = String(+(+v).toFixed(2)); return enObra() ? s : s.replace('.', ','); };   // 5.8.2: medidas pequeñas en cm (antes, en mm)
  const OBRA_DEF = { p: 'A3', o: 'v', w: 40, h: 50, aire: 5, marco: 'cinta', centro: 'pieza', corte: 'simetrico', n: 0, forma: 'rect', comp: 'panel', rot: 'no', rotH: 3, pauta: 'inglesa', hojas: 1, hoja: 0 };
  const obraSt = pat => { const st = PP(pat.id), o = st.obra || (st.obra = {}); for (const k in OBRA_DEF) if (o[k] == null) o[k] = OBRA_DEF[k]; return o; };
  // Las traslaciones más cortas en horizontal (Tx) y en vertical (Ty), en unidades del patrón; 0 si la red no tiene
  const PER = {};
  function periodos(pat) {
    if (PER[pat.id]) return PER[pat.id];
    let Tx = 0, Ty = 0;
    if (!suelto(pat)) for (const d of CARAS.desplazamientos(pat, 8 * Math.max(GEO.len(pat.rep.v1), GEO.len(pat.rep.v2 || pat.rep.v1)) + 4)) {
      if (Math.abs(d.y) < 1e-6 && d.x > 1e-6 && (!Tx || d.x < Tx)) Tx = d.x;
      if (Math.abs(d.x) < 1e-6 && d.y > 1e-6 && (!Ty || d.y < Ty)) Ty = d.y;
    }
    return (PER[pat.id] = { Tx, Ty });
  }
  // 3.23 · «Ya tengo el marco»: de lo que mide el marco por dentro sale la hoja (con paspartú de 6 cm y 5 cm de aire, como en obraPaspartu),
  // y se ordenan los patrones de la colección por lo bien que llenan el hueco con el corte por los centros y la pieza a una medida cómoda
  const MARCO_AIRE = 5, MARCO_PASPARTU = 6;
  const hojaDeMarco = (ew, eh) => [ew - 5, eh - 5];   // obraPaspartu: marco por dentro = hoja + 5 (aire 5, cinta 0,6)
  function ajustesMarco(W, H, aire) {
    if (aire == null) aire = MARCO_AIRE;
    const banda = OBRA_MARCO.cinta[1], aw = W - 2 * aire - 2 * banda, ah = H - 2 * aire - 2 * banda, out = [];
    if (aw < 2 || ah < 2) return out;
    for (const p of PATS) {
      if (suelto(p)) continue;
      const { Tx, Ty } = periodos(p); if (!Tx || !Ty) continue;
      const u = COL.sinRadio ? ladosPieza(p)[0] : 1; let mejor = null;
      for (let n = 1; n <= 40; n++) {
        const v0 = aw / (n * Tx) * u; if (v0 < 3 || v0 > 7.5) continue;   // la pieza, entre 3 y 7,5 cm
        const v = v0 >= 2.5 ? Math.floor(v0 * 2 + 1e-6) / 2 : Math.floor(v0 * 10 + 1e-6) / 10, r = v / u, ux = Tx * r / 2, uy = Ty * r / 2;
        const usW = 2 * ux * Math.floor(aw / 2 / ux + 1e-6), usH = 2 * uy * Math.floor(ah / 2 / uy + 1e-6); if (usW < 1 || usH < 1) continue;
        const c = { pat: p, n, lado: v, sobra: +((aw - usW) + (ah - usH)).toFixed(1) }; c.nota = c.sobra + 0.5 * Math.abs(v - 4.5);   // lo que sobra, y una pieza cómoda (cerca de 4,5 cm)
        if (!mejor || c.nota < mejor.nota - 1e-6) mejor = c;
      }
      if (mejor) out.push(mejor);
    }
    return out.sort((a, b) => a.nota - b.nota || a.pat.nombre.localeCompare(b.pat.nombre)).slice(0, 8);
  }
  // 3.24 · extra: otros ajustes solo para este cálculo (comparar dos hojas). La forma del corte (G.tipo; G.forma es su polígono si no es
  // un rectángulo), el zócalo (almenillas sobre el marco), la banda para rotular (encima o debajo) y la hoja que se hace de un díptico o tríptico.
  const OBRA_GEO = (pat, extra) => obraGeo(pat, extra);
  function obraGeo(pat, extra) {
    const o = extra ? Object.assign({}, obraSt(pat), extra) : obraSt(pat), T = OBRA_TAM.find(t => t[0] === o.p) || OBRA_TAM[1];
    const lo = o.emp ? 2 : 10;   // 6.6: con tu papel de «Empezar» (Terminar con una pieza), también los papeles pequeños de la Cricut
    let [W, H] = o.p === 'medida' ? [Math.max(lo, Math.min(200, +o.w || 40)), Math.max(lo, Math.min(200, +o.h || 50))] : [T[1], T[2]];
    if (o.p !== 'medida' && o.o === 'h') [W, H] = [H, W];
    const sl = suelto(pat), tipo = !sl && OBRA_FORMA[o.forma] ? o.forma : 'rect', recta = tipo === 'rect' || tipo === 'cuadrado';
    const aire = Math.max(0, Math.min(+o.aire || 0, Math.min(W, H) / 2 - 2)), pedido = OBRA_MARCO[o.marco] ? o.marco : 'cinta';
    const marco = !recta && /^(ajedrez|sierra|lazo)$/.test(pedido) ? 'cinta' : pedido, banda = OBRA_MARCO[marco][1];   // las cenefas, solo en los formatos rectos
    const zoc = recta && !sl && o.comp === 'zocalo', rot = recta && (o.rot === 'abajo' || o.rot === 'arriba') ? o.rot : 'no';
    const rotH = rot === 'no' ? 0 : Math.max(1.5, Math.min(12, +o.rotH || 3)), rotE = rotH ? rotH + ROT_SEP : 0;
    const hojas = recta && !sl ? Math.max(1, Math.min(3, Math.round(+o.hojas || 1))) : 1, hoja = Math.max(0, Math.min(hojas - 1, Math.round(+o.hoja || 0)));
    const aw = W - 2 * aire - 2 * banda, ah = H - 2 * aire - 2 * banda - rotE - (zoc ? 1.8 : 0);
    const G = { W, H, aire, marco, pedido, banda, cx: W / 2, cy: H / 2, o, tipo, recta, zoc, rot, rotH, hojas, hoja, alm: 0, forma: null, ok: aw >= 2 && ah >= 2 };
    if (!G.ok) return G;
    // De arriba abajo: la banda para rotular (si va encima), las almenillas, el marco con el mosaico y la banda (si va debajo); todo centrado en la hoja
    const colocar = (hw, hh) => { G.alm = zoc ? OBRAF.altoAlmenas(2 * hw + 2 * banda) : 0; G.cy = (H - (G.alm + 2 * hh + 2 * banda + rotE)) / 2 + (rot === 'arriba' ? rotE : 0) + G.alm + banda + hh; };
    if (sl) { let R = Math.min(aw, ah) / 2 / 1.17; if (o.medio && R >= 2.5) R = Math.floor(R * 2 + 1e-6) / 2;   /* 3.22: a medio centímetro */ colocar(1.17 * R, 1.17 * R); return Object.assign(G, { R, hw: 1.17 * R, hh: 1.17 * R, c0: GEO.P(0, 0), sim: true, area: 5.4756 * R * R }); }
    const { Tx, Ty } = periodos(pat), n = Math.max(0, Math.min(40, Math.round(+o.n || 0)));
    let R = n && Tx ? aw / (n * Tx) : !Tx && +o.r > 0 ? +o.r / (COL.sinRadio ? ladosPieza(pat)[0] : 1) : medidasPieza(pat).R;
    // 3.22 · A una medida cómoda: el radio (o el lado corto) baja al medio centímetro, o al milímetro si la pieza es pequeña; lo que sobra va al aire
    if (n && Tx && o.medio) { const u = COL.sinRadio ? ladosPieza(pat)[0] : 1, v = R * u, r = (v >= 2.5 ? Math.floor(v * 2 + 1e-6) / 2 : Math.floor(v * 10 + 1e-6) / 10) / u; if (r * u >= 0.3) R = r; }
    const sx = Tx * R / 2, sy = Ty * R / 2, quiere = o.corte === 'simetrico' && Tx && Ty;
    let hw = aw / 2, hh = ah / 2, sim = false, falta = false, c0y = 0;
    if (tipo === 'rect') {
      if (quiere) { const nx = Math.floor(hw / sx + 1e-6), ny = Math.floor(hh / sy + 1e-6); if (nx >= 1 && ny >= 1) { hw = nx * sx; hh = ny * sy; sim = true; } else falta = true; }
    } else if (tipo === 'arco') {
      // Media circunferencia sobre un rectángulo: al menos medio radio de pared bajo el arranque; el centro de una pieza, en el centro del arco
      if (hw > ah / 1.5) hw = ah / 1.5;
      let bajo = ah - hw;
      if (quiere) { const nx = Math.floor(hw / sx + 1e-6), m = nx >= 1 ? Math.floor((ah - nx * sx) / sy + 1e-6) : 0; if (nx >= 1 && m >= 1) { hw = nx * sx; bajo = m * sy; sim = true; } else falta = true; }
      hh = (hw + bajo) / 2; c0y = (hw - hh) / R;
    } else if (tipo === 'apuntado') {
      // 3.26 · Arco apuntado equilátero (flecha = ancho · √3 / 2) sobre su parte recta; el centro de una pieza, en el centro del arranque
      const k3 = Math.sqrt(3);
      if (hw > ah / (k3 + 0.5)) hw = ah / (k3 + 0.5);
      let bajo = ah - hw * k3;
      if (quiere) { const nx = Math.floor(hw / sx + 1e-6), m = nx >= 1 ? Math.floor((ah - nx * sx * k3) / sy + 1e-6) : 0; if (nx >= 1 && m >= 1) { hw = nx * sx; bajo = m * sy; sim = true; } else falta = true; }
      hh = (hw * k3 + bajo) / 2; c0y = (hw * k3 - hh) / R;
    } else if (tipo === 'herradura') {
      // 3.26 · Herradura: la circunferencia baja medio radio por debajo de su centro (donde se pincha el compás, en el centro de una pieza)
      // y siguen las jambas; al menos un radio de su centro hasta abajo
      if (hw > ah / 2) hw = ah / 2;
      let bajo = ah - hw;
      if (quiere) { const nx = Math.floor(hw / sx + 1e-6), m = nx >= 1 ? Math.floor((ah - nx * sx) / sy + 1e-6) : 0; if (nx >= 1 && m * sy >= nx * sx * 0.75) { hw = nx * sx; bajo = m * sy; sim = true; } else falta = true; }
      hh = (hw + bajo) / 2; c0y = (hw - hh) / R;
    } else if (tipo === 'hexagono') {
      // 3.26 · Con la punta arriba: de punta a punta, 2 / √3 veces el ancho. Con el corte por los centros, los lados verticales pasan por centros
      hw = Math.min(hw, hh * Math.sqrt(3) / 2);
      if (quiere) { const nx = Math.floor(hw / sx + 1e-6); if (nx >= 1) { hw = nx * sx; sim = true; } else falta = true; }
      hh = hw * 2 / Math.sqrt(3);
    } else if (tipo === 'rombo') {
      // 3.25 · Los cuatro vértices, en el centro de cada lado de la caja; con el corte por los centros, los cuatro caen en centros de piezas
      if (quiere) { const nx = Math.floor(hw / sx + 1e-6), ny = Math.floor(hh / sy + 1e-6); if (nx >= 1 && ny >= 1) { hw = nx * sx; hh = ny * sy; sim = true; } else falta = true; }
    } else if (tipo === 'triangulo') {
      // 3.25 · Equilátero, con la punta arriba; el centro del triángulo (a un tercio de la altura) cae en el centro de una pieza.
      // Con el corte por los centros, el lado mide un número entero de repeticiones medias
      hw = Math.min(hw, ah / Math.sqrt(3));
      if (quiere) { const nx = Math.floor(hw / sx + 1e-6); if (nx >= 1) { hw = nx * sx; sim = true; } else falta = true; }
      hh = hw * Math.sqrt(3) / 2; c0y = hh / 3 / R;
    } else {
      hw = hh = Math.min(aw, ah) / 2;
      if (quiere) { const nx = Math.floor(hw / sx + 1e-6); if (nx >= 1) { hw = hh = nx * sx; sim = true; } else falta = true; }
    }
    colocar(hw, hh);
    const forma = tipo === 'tondo' ? OBRAF.circulo(G.cx, G.cy, hw) : tipo === 'octogono' ? OBRAF.octogono(G.cx, G.cy, hw) : tipo === 'arco' ? OBRAF.arco(G.cx, G.cy, hw, hh) : tipo === 'rombo' ? OBRAF.rombo(G.cx, G.cy, hw, hh) : tipo === 'triangulo' ? OBRAF.triangulo(G.cx, G.cy, hw, hh) : tipo === 'hexagono' ? OBRAF.hexagono(G.cx, G.cy, hh) : tipo === 'dodecagono' ? OBRAF.dodecagono(G.cx, G.cy, hw) : tipo === 'estrella8' ? OBRAF.estrella8(G.cx, G.cy, hw) : tipo === 'apuntado' ? OBRAF.apuntado(G.cx, G.cy, hw, hh) : tipo === 'herradura' ? OBRAF.herradura(G.cx, G.cy, hw, hh) : null;
    const base = o.centro === 'entre' && Tx ? GEO.P(Tx / 2, 0) : GEO.P(0, 0), dx = hoja * 2 * hw / R, c0 = GEO.P(base.x + (Tx ? dx - Math.round(dx / Tx) * Tx : dx), base.y + c0y);   // cada hoja sigue donde acaba la anterior (quitando repeticiones enteras, que no cambian nada)
    return Object.assign(G, { R, hw, hh, c0, sim, falta, sinRed: !(Tx && Ty), cols: Tx ? 2 * hw / (Tx * R) : 0, filas: Ty ? 2 * hh / (Ty * R) : 0, forma, area: forma ? OBRAF.area(forma) : 4 * hw * hh,
      simV: !sy || Math.abs(hh / sy - Math.round(hh / sy)) < 1e-6 });
  }
  // El marco, en cm de la hoja: líneas [x1, y1, x2, y2], rellenos {v: [[x, y]…], c} y el rectángulo de fuera
  function obraMarcoBase(pat, G) {
    const st = PP(pat.id), L = LINEAS[st.lineas] || LINEAS.tinta, x0 = G.cx - G.hw, x1 = G.cx + G.hw, y0 = G.cy - G.hh, y1 = G.cy + G.hh;
    const rect = (a, b, c, d) => [[a, b, c, b], [c, b, c, d], [c, d, a, d], [a, d, a, b]];
    const usados = Object.values(st.colores || {}).filter(h => /^#[0-9a-f]{6}$/i.test(h || ''));
    const oscuro = usados.length ? usados.reduce((m, h) => ACUARELA.claridad(h) < ACUARELA.claridad(m) ? h : m) : L[1];
    const claro = pat.cinta ? cintaColores(pat, st.colores || {}, L).rib : '#fffdf8';
    const r = { lineas: [], rellenos: [], fuera: [x0, y0, x1, y1], tinta: L[1], oscuro, claro };
    if (G.marco === 'nada') return r;
    if (G.forma) {
      // 3.24 · Tondo, octógono y arco: el filete, la cinta o la cinta y el filete siguen la forma
      const lin = F => F.map((p, i) => { const q = F[(i + 1) % F.length]; return [p.x, p.y, q.x, q.y]; }), xy = F => F.map(p => [p.x, p.y]);
      r.lineas.push(...lin(G.forma));
      if (G.marco === 'cinta' || G.marco === 'doble') {
        const E = OBRAF.crecer(G.forma, 0.6), a = xy(E), b = xy(G.forma), U = G.marco === 'doble' ? OBRAF.crecer(G.forma, 1) : E;
        r.rellenos.push({ v: [...a, a[0], ...b, b[0]], c: claro, par: true }); r.lineas.push(...lin(E)); if (U !== E) r.lineas.push(...lin(U));
        const K = OBRAF.caja(U); r.fuera = [K[0], K[1], K[2], K[3]];
      }
      return r;
    }
    r.lineas.push(...rect(x0, y0, x1, y1));
    if (G.marco === 'cinta' || G.marco === 'doble') {
      const b = 0.6; r.rellenos.push({ v: [[x0 - b, y0 - b], [x1 + b, y0 - b], [x1 + b, y1 + b], [x0 - b, y1 + b], [x0 - b, y0 - b], [x0, y0], [x0, y1], [x1, y1], [x1, y0], [x0, y0]], c: claro, par: true });
      r.lineas.push(...rect(x0 - b, y0 - b, x1 + b, y1 + b)); r.fuera = [x0 - b, y0 - b, x1 + b, y1 + b];
      if (G.marco === 'doble') { const d = 1; r.lineas.push(...rect(x0 - d, y0 - d, x1 + d, y1 + d)); r.fuera = [x0 - d, y0 - d, x1 + d, y1 + d]; }
    } else if (G.marco === 'ajedrez') {
      // Dos filas de cuadros alrededor; un número impar de cuadros por lado, para que las cuatro esquinas sean iguales
      const s = 0.5, lado = l => { let k = Math.max(1, Math.round(l / s)); if ((k + 4) % 2 === 0) k += l / s > k ? 1 : -1; k = Math.max(1, k); return { k, d: l / k }; };
      const X = lado(x1 - x0), Y = lado(y1 - y0), ox = x0 - 2 * X.d, oy = y0 - 2 * Y.d, nx = X.k + 4, ny = Y.k + 4;
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
        if (!(i < 2 || i >= nx - 2 || j < 2 || j >= ny - 2)) continue;
        const a = ox + i * X.d, b = oy + j * Y.d; r.rellenos.push({ v: [[a, b], [a + X.d, b], [a + X.d, b + Y.d], [a, b + Y.d]], c: (i + j) % 2 ? claro : oscuro });
      }
      const ex = ox + nx * X.d, ey = oy + ny * Y.d;
      r.lineas.push(...rect(ox, oy, ex, ey), ...rect(ox + X.d, oy + Y.d, ex - X.d, ey - Y.d));
      for (let i = 1; i < nx; i++) { const a = ox + i * X.d; r.lineas.push([a, oy, a, oy + 2 * Y.d], [a, ey - 2 * Y.d, a, ey]); }
      for (let j = 1; j < ny; j++) { const b = oy + j * Y.d; r.lineas.push([ox, b, ox + 2 * X.d, b], [ex - 2 * X.d, b, ex, b]); }
      r.fuera = [ox, oy, ex, ey];
    } else if (G.marco === 'sierra') {
      // 3.23 · Dientes de sierra: una banda de 1 cm con triángulos oscuros que miran al mosaico (base fuera, punta en el corte); entre ellos queda el papel.
      // Un número par de dientes por lado, para que las cuatro esquinas sean iguales
      const d = 1, lado = l => { let k = Math.max(2, Math.round(l / d)); if (k % 2) k += l / d > k ? 1 : -1; k = Math.max(2, k); return { k, w: l / k }; };
      const X = lado(x1 - x0), Y = lado(y1 - y0), ox = x0 - d, oy = y0 - d, ex = x1 + d, ey = y1 + d, L = r.lineas, T = r.rellenos;
      L.push(...rect(ox, oy, ex, ey), [x0, oy, x0, y0], [x1, oy, x1, y0], [x0, y1, x0, ey], [x1, y1, x1, ey], [ox, y0, x0, y0], [x1, y0, ex, y0], [ox, y1, x0, y1], [x1, y1, ex, y1]);
      const diente = (a, b, c, e, f, g) => { T.push({ v: [[a, b], [c, e], [f, g]], c: oscuro }); L.push([a, b, f, g], [f, g, c, e]); };
      for (let i = 0; i < X.k; i++) { const a = x0 + i * X.w, c = a + X.w, m = (a + c) / 2; diente(a, oy, c, oy, m, y0); diente(a, ey, c, ey, m, y1); }
      for (let j = 0; j < Y.k; j++) { const b = y0 + j * Y.w, e = b + Y.w, m = (b + e) / 2; diente(ox, b, ox, e, x0, m); diente(ex, b, ex, e, x1, m); }
      r.fuera = [ox, oy, ex, ey];
    } else if (G.marco === 'lazo') {
      // 3.24 · Cinta entrelazada: dos cintas del color de la cinta (o del papel) que se cruzan sobre el color más oscuro del dibujo
      const Z = OBRAF.lazo(x0, y0, x1, y1, 1); r.lineas.length = 0; r.lineas.push(...Z.lineas);
      r.rellenos.push(...Z.rellenos.map(q => ({ v: q.v, c: q.c === 'o' ? oscuro : claro }))); r.fuera = Z.fuera;
    }
    return r;
  }
  // 3.24 · Sobre el marco, el remate de almenillas (zócalo); encima o debajo, la caja de la banda para rotular con sus renglones (pauta)
  function obraMarco(pat, G) {
    const r = obraMarcoBase(pat, G); if (!G.recta) return r;
    if (G.zoc) { const [a, b, c, d] = r.fuera, A = OBRAF.almenas(a, c, b); r.rellenos.push(...A.rellenos.map(q => ({ v: q.v, c: r.oscuro }))); r.lineas.push(...A.lineas); r.almenas = A; r.fuera = [a, b - A.alto, c, d]; }
    if (G.rot !== 'no') {
      const [a, b, c, d] = r.fuera, y0 = G.rot === 'abajo' ? d + ROT_SEP : b - ROT_SEP - G.rotH, y1 = y0 + G.rotH;
      r.caja = [a, y0, c, y1]; r.lineas.push([a, y0, c, y0], [c, y0, c, y1], [c, y1, a, y1], [a, y1, a, y0]);
      r.pauta = OBRAF.pauta(a, y0, c, y1, G.o.pauta); r.fuera = [a, Math.min(b, y0), c, Math.max(d, y1)];
    }
    return r;
  }
  // Las líneas del marco y, más finos y en gris, los renglones de la banda, a un PDF
  function marcoAlPDF(doc, pat, G, g, w) {
    const F = obraMarco(pat, G); F.lineas.forEach(([a, b, c, d]) => doc.linea(a, b, c, d, g, w));
    if (F.pauta) F.pauta.lineas.forEach(([a, b, c, d]) => doc.linea(a, b, c, d, 0.6, 0.12));
  }
  // Paspartú: la ventana deja 1,5 cm de papel blanco alrededor del marco (menos si hay poco aire; la cinta de carrocero tapa unos 2 cm)
  // 3.37 · Con un marco de IKEA elegido: con su paspartú, la ventana es la del paspartú de IKEA, centrada en la hoja; sin paspartú, se ve
  // toda la hoja menos el medio centímetro que tapa el marco por cada lado
  function obraPaspartu(G, F) {
    const [a, b, c, d] = F.fuera, K = mkDe(G);
    if (K && K.pas === 'ikea') {
      const [vw, vh] = K.v, vx = (G.W - vw) / 2, vy = (G.H - vh) / 2, e = Math.max(0, Math.min(a - vx, b - vy, vx + vw - c, vy + vh - d));
      return { e, vw, vh, vx, vy, ew: K.w, eh: K.h, tienda: [K.w, K.h], K, corto: false, redonda: false };
    }
    if (K && K.pas === 'sin') return { e: G.aire - 0.5, vw: G.W - 1, vh: G.H - 1, vx: 0.5, vy: 0.5, ew: K.w, eh: K.h, tienda: [K.w, K.h], K, corto: false, redonda: false };
    const e = Math.max(0.3, Math.min(1.5, G.aire - 2)), vw = c - a + 2 * e, vh = d - b + 2 * e, pw = 6;
    const ew = vw + 2 * pw, eh = vh + 2 * pw, m = K ? [K.w, K.h] : MARCOS_TIENDA.map(([p, q]) => G.W > G.H ? [q, p] : [p, q]).find(([p, q]) => p >= ew - 0.5 && q >= eh - 0.5);
    return { e, vw, vh, ew, eh, tienda: m, K, corto: G.aire < 2.5, redonda: G.tipo === 'tondo' };
  }
  // op.limpio (3.85): sin el rectángulo de la hoja (para la obra terminada en PDF)
  // op.suf: sufijo del id del recorte (para poner varias vistas en la misma página)
  // op.acabado (7.1.2): lo elegido en «¿Cómo la quieres terminar?» (Empezar): alicatado, las líneas que se trazan; lazo, la cinta entrelazada
  function obraSVG(pat, G, img, op) {
    op = op || {};
    const st = PP(pat.id), R = G.R, X0 = G.c0.x - G.cx / R, Y0 = -G.c0.y - G.cy / R, k = v => (+v).toFixed(4);
    const hv = Math.max(G.hw, G.hh) / R + Math.hypot(G.c0.x, G.c0.y) + 0.8;
    const sinCinta = op.acabado && !suelto(pat) && cintaDoble(pat) && st.acabado !== 'lazo';
    const cont = suelto(pat) ? svgSuelto(pat, st.colores || {}, st.lineas, -1) : svgColor(sinCinta ? Object.assign({}, pat, { cinta: null }) : pat, st.colores || {}, st.lineas, -1, hv, null, true) + lazoObra(pat, G);   // 8.2.3: también en Terminar y en la imagen que se guarda
    const F = obraMarco(pat, G), id = (img ? 'obra-ci' : 'obra-cv') + (op.suf || ''), P = obraPaspartu(G, F);
    const poli = q => `<path d="M${q.v.map(([x, y]) => k(x) + ' ' + k(y)).join('L')}Z" fill="${q.c}"${q.par ? ' fill-rule="evenodd"' : ''}/>`;
    const lin = ([a, b, c, d]) => `<line x1="${k(a)}" y1="${k(b)}" x2="${k(c)}" y2="${k(d)}"/>`;
    const [a, b, c, d] = F.fuera, vx = P.vx != null ? P.vx : (a + c) / 2 - P.vw / 2, vy = P.vy != null ? P.vy : (b + d) / 2 - P.vh / 2, raya = 'fill="none" stroke="#7a756b" stroke-width="0.05" stroke-dasharray="0.4 0.3"';
    let extra = '';
    if (!img) {
      extra = (P.redonda ? `<circle cx="${k((a + c) / 2)}" cy="${k((b + d) / 2)}" r="${k(P.vw / 2)}" ${raya}/>` : `<rect x="${k(vx)}" y="${k(vy)}" width="${k(P.vw)}" height="${k(P.vh)}" ${raya}/>`)
        + `<text x="${k(P.redonda ? (a + c) / 2 : vx + P.vw - 0.3)}" y="${k(d + Math.min(P.e, 1.2) * 0.75 + 0.2)}" font-size="0.55" text-anchor="${P.redonda ? 'middle' : 'end'}" fill="#7a756b" font-style="italic">${esc(tx('firma', 'signature'))}</text>`;
      if (F.pauta) extra += `<g stroke="#8d877b" stroke-width="0.03">${F.pauta.lineas.map(lin).join('')}</g>`;
    }
    // El rótulo escrito (si lo hay), sobre el renglón de base, a un tamaño que quepa en la banda
    const rotulo = F.pauta && G.o.rotTxt ? (() => { const tam = Math.min(F.pauta.altoOjo * 2.2, (F.caja[2] - F.caja[0] - 1) / Math.max(1, String(G.o.rotTxt).length) * 2.1); return `<text x="${k((F.caja[0] + F.caja[2]) / 2)}" y="${k(F.pauta.base)}" font-size="${k(tam)}" text-anchor="middle" font-style="italic" font-family="Georgia, 'Times New Roman', serif" fill="${F.tinta}" translate="no">${esc(G.o.rotTxt)}</text>`; })() : '';
    const corte = G.forma ? `<polygon points="${G.forma.map(p => k(X0 + p.x / R) + ',' + k(Y0 + p.y / R)).join(' ')}"/>` : `<rect x="${k(G.c0.x - G.hw / R)}" y="${k(-G.c0.y - G.hh / R)}" width="${k(2 * G.hw / R)}" height="${k(2 * G.hh / R)}"/>`;
    return { vb: `${k(X0)} ${k(Y0)} ${k(G.W / R)} ${k(G.H / R)}`, trazo: 0.06 / R, P, F, R, x0: X0, y0: Y0, vent: [vx, vy, P.vw, P.vh],
      cuerpo: (op.limpio ? '' : `<g transform="translate(${k(X0)} ${k(Y0)}) scale(${k(1 / R)})"><rect width="${k(G.W)}" height="${k(G.H)}" fill="#fffdf8" stroke="#9a958a" stroke-width="0.06"/></g>`)
        + `<defs><clipPath id="${id}">${corte}</clipPath></defs>`
        + `<g clip-path="url(#${id})">${cont}</g>`
        + `<g transform="translate(${k(X0)} ${k(Y0)}) scale(${k(1 / R)})">${F.rellenos.map(poli).join('')}<g stroke="${F.tinta}" stroke-width="0.05" stroke-linecap="square">${F.lineas.map(lin).join('')}</g>${rotulo}${extra}</g>` };
  }
  // 7.1.2 · La obra terminada como lazo en los mosaicos que se repiten y no llevan cinta en el libro (Rosetas y losetas): la misma cinta que
  // enseña Empezar con una pieza (motor-4, lazoEnPapel), calculada sobre las piezas de dentro del corte. '' si no toca.
  function lazoObra(pat, G) {
    if (PP(pat.id).acabado !== 'lazo' || !pat.rep || !pat.cintaTrazado || pat.cinta) return '';
    const R = G.R, geo = cintaEnCaja(pat, 0, G.c0.x - G.hw / R, G.c0.x + G.hw / R, G.c0.y - G.hh / R, G.c0.y + G.hh / R);
    return `<g class="lazo-obra">${cintaPintada(pat, geo, Math.max(.045, (PP(pat.id).anchoCinta ?? ANCHO_CINTA.inicial) / 100) * escalaCinta(pat))}</g>`;
  }
  // La plantilla a tamaño real (cm de la hoja): las líneas del patrón cortadas por el rectángulo, y el marco
  function obraDibujar(pat, G, doc, gl = 0.35, wl = 0.3) {
    const R = G.R, C = Object.assign([G.cx - G.hw, G.cx + G.hw, G.cy - G.hh, G.cy + G.hh], { forma: G.forma });
    // 8.2.3 · Con «Lazo», los dos bordes de la cinta
    if (conLazoPapel(pat, true)) lazoAlDoc(doc, pat, { obra: G, R, w: G.W, h: G.H, m: G.aire, t: { modo: 'obra', v: R }, cx: G.cx - G.c0.x * R, cy: G.cy + G.c0.y * R, corte: C }, gl, wl);
    else if (suelto(pat)) { const X = p => G.cx + p.x * R, Y = p => G.cy - p.y * R; pat.pasos.forEach(p => (p.tinta || []).forEach(e => DIBUJO.poner(doc, e, X, Y, R, gl, wl))); }
    else {
      const aCm = q => GEO.P(G.cx + (q.x - G.c0.x) * R, G.cy - (q.y - G.c0.y) * R), base = CARAS.motivo(pat);
      for (const d of CARAS.desplazamientos(pat, Math.hypot(G.hw, G.hh) / R + Math.hypot(G.c0.x, G.c0.y) + 2))
        for (const [a, b] of base) for (const r of recortarEn(aCm(GEO.add(a, d)), aCm(GEO.add(b, d)), C)) doc.linea(r[0].x, r[0].y, r[1].x, r[1].y, gl, wl);
    }
    marcoAlPDF(doc, pat, G, gl, wl);
  }
  const medObra = G => `${nCm(G.H)} × ${nCm(G.W)} cm`;   // alto × ancho, como en las cartelas
  function obraFilas(pat, G) {
    const F = obraMarco(pat, G), P = obraPaspartu(G, F), [a, b, c, d] = F.fuera, sl = suelto(pat), ys = G.cy - G.hh + G.hw;
    const filas = [['Hoja (ancho × alto)', `${nCm(G.W)} × ${nCm(G.H)} cm`],
      ['El mosaico (ancho × alto)', `${nCm(2 * G.hw)} × ${nCm(2 * G.hh)} cm`]];
    // 3.24 · Lo que hace falta para dibujar cada forma
    if (G.tipo === 'tondo') filas.push([tx('Tondo: dónde pinchar el compás y su radio', 'Tondo: where to place the compass, and its radius'), tx(`a ${nCm(G.cx)} cm del borde izquierdo y ${nCm(G.cy)} cm del de arriba · radio de ${nCm(G.hw)} cm`, `${nCm(G.cx)} cm from the left edge and ${nCm(G.cy)} cm from the top · radius ${nCm(G.hw)} cm`)]);
    else if (G.tipo === 'octogono') filas.push([tx('Octógono: su centro y su lado', 'Octagon: its centre and its side'), tx(`centro a ${nCm(G.cx)} cm del borde izquierdo y ${nCm(G.cy)} cm del de arriba · lado de ${nCm(2 * G.hw * Math.tan(Math.PI / 8))} cm · de lado a lado, ${nCm(2 * G.hw)} cm`, `centre ${nCm(G.cx)} cm from the left edge and ${nCm(G.cy)} cm from the top · side ${nCm(2 * G.hw * Math.tan(Math.PI / 8))} cm · ${nCm(2 * G.hw)} cm across flats`)]);
    else if (G.tipo === 'arco') filas.push([tx('Arco: dónde pinchar el compás y su radio', 'Arch: where to place the compass, and its radius'), tx(`a ${nCm(G.cx)} cm del borde izquierdo y ${nCm(ys)} cm del de arriba · radio de ${nCm(G.hw)} cm · bajo el arranque, ${nCm(2 * G.hh - G.hw)} cm de alto`, `${nCm(G.cx)} cm from the left edge and ${nCm(ys)} cm from the top · radius ${nCm(G.hw)} cm · ${nCm(2 * G.hh - G.hw)} cm high below the springing line`)]);
    else if (G.tipo === 'hexagono') filas.push([tx('Hexágono: dónde pinchar el compás y su radio', 'Hexagon: where to place the compass, and its radius'), tx(`a ${nCm(G.cx)} cm del borde izquierdo y ${nCm(G.cy)} cm del de arriba · radio de ${nCm(G.hh)} cm, que es también su lado: con el compás abierto así, se marcan las seis puntas sobre la circunferencia empezando por la de arriba · de lado a lado, ${nCm(2 * G.hw)} cm`, `${nCm(G.cx)} cm from the left edge and ${nCm(G.cy)} cm from the top · radius ${nCm(G.hh)} cm, which is also its side: with the compass at that opening, step the six corners round the circle starting at the top · ${nCm(2 * G.hw)} cm across flats`)]);
    else if (G.tipo === 'dodecagono') filas.push([tx('Dodecágono: su centro y su lado', 'Dodecagon: its centre and its side'), tx(`centro a ${nCm(G.cx)} cm del borde izquierdo y ${nCm(G.cy)} cm del de arriba · lado de ${nCm(2 * G.hw * Math.tan(Math.PI / 12))} cm · de lado a lado, ${nCm(2 * G.hw)} cm · circunferencia que pasa por los vértices, de radio ${nCm(G.hw / Math.cos(Math.PI / 12))} cm`, `centre ${nCm(G.cx)} cm from the left edge and ${nCm(G.cy)} cm from the top · side ${nCm(2 * G.hw * Math.tan(Math.PI / 12))} cm · ${nCm(2 * G.hw)} cm across flats · circle through the corners, radius ${nCm(G.hw / Math.cos(Math.PI / 12))} cm`)]);
    else if (G.tipo === 'estrella8') filas.push([tx('Estrella de ocho: su centro y sus dos cuadrados', 'Eight-pointed star: its centre and its two squares'), tx(`centro a ${nCm(G.cx)} cm del borde izquierdo y ${nCm(G.cy)} cm del de arriba · circunferencia de radio ${nCm(G.hw)} cm; en ella, dos cuadrados de ${nCm(G.hw * Math.SQRT2)} cm de lado, uno con las puntas arriba, abajo y a los lados y el otro girado 45°`, `centre ${nCm(G.cx)} cm from the left edge and ${nCm(G.cy)} cm from the top · circle of radius ${nCm(G.hw)} cm; in it, two squares of side ${nCm(G.hw * Math.SQRT2)} cm, one with its points up, down and to the sides and the other turned 45°`)]);
    else if (G.tipo === 'apuntado') { const ya = G.cy - G.hh + G.hw * Math.sqrt(3); filas.push([tx('Arco apuntado: dónde pinchar el compás y su radio', 'Pointed arch: where to place the compass, and its radius'), tx(`en los dos arranques, a ${nCm(G.cx - G.hw)} y ${nCm(G.cx + G.hw)} cm del borde izquierdo y ${nCm(ya)} cm del de arriba · radio de ${nCm(2 * G.hw)} cm (el ancho del arco): cada arco va de un arranque a la clave · bajo el arranque, ${nCm(2 * G.hh - G.hw * Math.sqrt(3))} cm de alto`, `at the two springing points, ${nCm(G.cx - G.hw)} and ${nCm(G.cx + G.hw)} cm from the left edge and ${nCm(ya)} cm from the top · radius ${nCm(2 * G.hw)} cm (the width of the arch): each arc runs from one springing point to the apex · ${nCm(2 * G.hh - G.hw * Math.sqrt(3))} cm high below the springing line`)]); }
    else if (G.tipo === 'herradura') { const yc = G.cy - G.hh + G.hw; filas.push([tx('Arco de herradura: dónde pinchar el compás y su radio', 'Horseshoe arch: where to place the compass, and its radius'), tx(`a ${nCm(G.cx)} cm del borde izquierdo y ${nCm(yc)} cm del de arriba · radio de ${nCm(G.hw)} cm · el arco baja ${nCm(G.hw / 2)} cm por debajo del centro, donde empiezan las jambas, separadas ${nCm(2 * G.hw * Math.cos(OBRAF.HERR))} cm · de ahí hasta abajo, ${nCm(2 * G.hh - 1.5 * G.hw)} cm`, `${nCm(G.cx)} cm from the left edge and ${nCm(yc)} cm from the top · radius ${nCm(G.hw)} cm · the arc runs ${nCm(G.hw / 2)} cm below the centre, where the jambs start, ${nCm(2 * G.hw * Math.cos(OBRAF.HERR))} cm apart · from there to the bottom, ${nCm(2 * G.hh - 1.5 * G.hw)} cm`)]); }
    else if (G.tipo === 'rombo') filas.push([tx('Rombo: sus cuatro vértices', 'Rhombus: its four corners'), tx(`arriba y abajo, a ${nCm(G.cx)} cm del borde izquierdo y a ${nCm(G.cy - G.hh)} y ${nCm(G.cy + G.hh)} cm del de arriba · a los lados, a ${nCm(G.cy)} cm del de arriba y a ${nCm(G.cx - G.hw)} y ${nCm(G.cx + G.hw)} cm del izquierdo · lado de ${nCm(Math.hypot(G.hw, G.hh))} cm`, `top and bottom, ${nCm(G.cx)} cm from the left edge and ${nCm(G.cy - G.hh)} and ${nCm(G.cy + G.hh)} cm from the top · at the sides, ${nCm(G.cy)} cm from the top and ${nCm(G.cx - G.hw)} and ${nCm(G.cx + G.hw)} cm from the left · side ${nCm(Math.hypot(G.hw, G.hh))} cm`)]);
    else if (G.tipo === 'triangulo') filas.push([tx('Triángulo: su base y su punta', 'Triangle: its base and its apex'), tx(`base a ${nCm(G.cy + G.hh)} cm del borde de arriba, de ${nCm(G.cx - G.hw)} a ${nCm(G.cx + G.hw)} cm del izquierdo · lado de ${nCm(2 * G.hw)} cm · punta a ${nCm(G.cx)} cm del izquierdo y ${nCm(G.cy - G.hh)} cm del de arriba · su centro, a ${nCm(G.cy + G.hh / 3)} cm del de arriba`, `base ${nCm(G.cy + G.hh)} cm from the top edge, from ${nCm(G.cx - G.hw)} to ${nCm(G.cx + G.hw)} cm from the left · side ${nCm(2 * G.hw)} cm · apex ${nCm(G.cx)} cm from the left and ${nCm(G.cy - G.hh)} cm from the top · its centre, ${nCm(G.cy + G.hh / 3)} cm from the top`)]);
    else filas.push(['Esquina de arriba a la izquierda del mosaico', `${nCm(G.cx - G.hw)} cm del borde izquierdo · ${nCm(G.cy - G.hh)} cm del de arriba`]);
    if (!sl) filas.push(['En el centro de la hoja', G.o.centro === 'entre' ? 'el punto entre dos piezas' : 'el centro de una pieza'], ...(G.sinRed ? [] : [['Repeticiones (a lo ancho × a lo alto)', `${nCm(G.cols)} × ${nCm(G.filas)}`]]), ['Tamaño de la pieza', tamTxt(pat, G.R, 'radio ')]);
    if (G.hojas > 1) filas.push([tx('Obra en varias hojas', 'Work on several sheets'), tx(`hoja ${G.hoja + 1} de ${G.hojas}`, `sheet ${G.hoja + 1} of ${G.hojas}`)]);
    if (G.marco !== 'nada' && G.marco !== 'filete') filas.push(['Marco por fuera (ancho × alto)', `${nCm(c - a)} × ${nCm(d - b)} cm`]);
    if (F.almenas) filas.push([tx('Remate de almenillas', 'Stepped-merlon cresting'), tx(`${F.almenas.k} almenas de ${nCm(6 * F.almenas.s)} cm de ancho y ${nCm(F.almenas.alto)} cm de alto · escalones de ${nCm2(F.almenas.s)} cm`, `${F.almenas.k} merlons ${nCm(6 * F.almenas.s)} cm wide and ${nCm(F.almenas.alto)} cm high · steps of ${nCm2(F.almenas.s)} cm`)]);
    if (F.caja) filas.push([tx('Banda para rotular (ancho × alto)', 'Lettering band (width × height)'), tx(`${nCm(F.caja[2] - F.caja[0])} × ${nCm(G.rotH)} cm · empieza a ${nCm(F.caja[1])} cm del borde de arriba`, `${nCm(F.caja[2] - F.caja[0])} × ${nCm(G.rotH)} cm · starts ${nCm(F.caja[1])} cm from the top edge`)],
      [tx('Renglones, desde arriba de la banda', 'Guidelines, from the top of the band'), tx(`ascendentes ${nCm2((F.pauta.asc - F.caja[1]))} cm · ojo ${nCm2((F.pauta.ojo - F.caja[1]))} cm · base ${nCm2((F.pauta.base - F.caja[1]))} cm · descendentes ${nCm2((F.pauta.des - F.caja[1]))} cm`, `ascenders ${nCm2((F.pauta.asc - F.caja[1]))} cm · waist ${nCm2((F.pauta.ojo - F.caja[1]))} cm · baseline ${nCm2((F.pauta.base - F.caja[1]))} cm · descenders ${nCm2((F.pauta.des - F.caja[1]))} cm`)]);
    filas.push(['Aire hasta el borde de la hoja', Math.abs(b - (G.H - d)) < 0.05 ? `${nCm(a)} cm a los lados · ${nCm(b)} cm arriba y abajo` : tx(`${nCm(a)} cm a los lados · ${nCm(b)} cm arriba · ${nCm(G.H - d)} cm abajo`, `${nCm(a)} cm at the sides · ${nCm(b)} cm at the top · ${nCm(G.H - d)} cm at the bottom`)]);
    return { filas, P };
  }
  // 3.24 · Medidas de control: los ejes de centros desde la esquina del mosaico y las distancias entre los centros más alejados
  function obraControl(pat, G) {
    const { Tx, Ty } = suelto(pat) ? { Tx: 0, Ty: 0 } : periodos(pat), x0 = G.cx - G.hw, y0 = G.cy - G.hh, x1 = G.cx + G.hw, y1 = G.cy + G.hh, ox = G.cx - G.c0.x * G.R, oy = G.cy + G.c0.y * G.R, px = Tx * G.R, py = Ty * G.R;
    // Los ejes, cada media repetición (ahí hay centros de piezas: por eso el corte «por los centros» va por ellos)
    const K = OBRAF.control([x0, y0, x1, y1], ox, oy, px / 2, py / 2), curva = /^(tondo|octogono|rombo|triangulo|hexagono|dodecagono|estrella8|herradura)$/.test(G.tipo);
    // Las cruces A-D, en centros iguales al del origen; en el arco, en su parte recta; en el tondo y el octógono no hay esquinas donde ponerlas
    const Q = curva ? { puntos: null } : OBRAF.control([x0, G.tipo === 'arco' ? y0 + G.hw : G.tipo === 'apuntado' ? y0 + G.hw * Math.sqrt(3) : y0, x1, y1], ox, oy, px, py);
    Object.assign(K, { puntos: Q.puntos, AB: Q.AB, AD: Q.AD, AC: Q.AC, centro: curva });
    if (curva) { const lado = (v, h) => [...new Set(v.map(c => +Math.abs(c - h).toFixed(3)))].sort((a, b) => a - b); K.cols = lado(K.cols, G.hw); K.filas = lado(K.filas, G.tipo === 'triangulo' ? 4 * G.hh / 3 : G.tipo === 'herradura' ? G.hw : G.hh); }   // en el triángulo, desde su centro (a un tercio de la altura)
    return K;
  }
  // 7.1.2 · Las cruces A-D, con sus distancias, en un dibujo propio dentro de «Medidas de control» (antes salían en la vista de la obra,
  // también al elegir el marco, y no se entendía para qué eran). El mosaico va flojo, de fondo.
  function controlDibujo(pat, G, K) {
    const S = obraSVG(pat, G, true, { suf: 'co', acabado: true }), k = v => (+v).toFixed(3), [a, b, c, d] = S.F.fuera, t = Math.max(c - a, d - b) * 0.048, m = t * 1.2, w = c - a + 2 * m, h = d - b + 2 * m;
    const { A, B, C, D } = K.puntos, ln = (p, q, r) => `<line x1="${k(p[0])}" y1="${k(p[1])}" x2="${k(q[0])}" y2="${k(q[1])}" stroke="#8a5c1c" stroke-width="${k(t * 0.09)}"${r ? ` stroke-dasharray="${k(t * 0.5)} ${k(t * 0.3)}"` : ''}/>`;
    const tx1 = (x, y, s, g) => `<text x="${k(x)}" y="${k(y)}" font-size="${k(t)}" font-weight="700" text-anchor="middle" dominant-baseline="central" fill="#5c3b0c" stroke="#fffdf8" stroke-width="${k(t * 0.35)}" stroke-linejoin="round" paint-order="stroke"${g ? ` transform="rotate(${g} ${k(x)} ${k(y)})"` : ''}>${esc(s)}</text>`;
    const cruz = ([x, y]) => `<path d="M${k(x - t * 0.5)} ${k(y)}h${k(t)}M${k(x)} ${k(y - t * 0.5)}v${k(t)}" stroke="#5c3b0c" stroke-width="${k(t * 0.16)}" fill="none"/>`;
    const med = (p, q, f) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f], di = med(A, C, 0.5);
    return `<svg class="co-dib" viewBox="${k(a - m)} ${k(b - m)} ${k(w)} ${k(h)}" role="img" aria-label="${esc(tx(`Dónde medir: los centros A, B, C y D de las cuatro esquinas. De A a B, ${nCm(K.AB)} cm; de A a D, ${nCm(K.AD)} cm; en diagonal, ${nCm(K.AC)} cm.`, `Where to measure: the centres A, B, C and D at the four corners. From A to B, ${nCm(K.AB)} cm; from A to D, ${nCm(K.AD)} cm; diagonally, ${nCm(K.AC)} cm.`))}">
              <image x="${k(S.vent[0])}" y="${k(S.vent[1])}" width="${k(S.vent[2])}" height="${k(S.vent[3])}" opacity=".35" preserveAspectRatio="none" href="${obraDato(S)}"/>
              ${ln(A, B)}${ln(A, D)}${ln(B, C)}${ln(D, C)}${ln(A, C, true)}${ln(B, D, true)}${[A, B, C, D].map(cruz).join('')}
              ${[['A', A, -1, -1], ['B', B, 1, -1], ['C', C, 1, 1], ['D', D, -1, 1]].map(([n, p, i, j]) => tx1(p[0] + i * t * 0.75, p[1] + j * t * 0.75, n)).join('')}
              ${tx1((A[0] + B[0]) / 2, A[1], `${nCm(K.AB)} cm`)}${tx1(A[0], (A[1] + D[1]) / 2, `${nCm(K.AD)} cm`, -90)}${tx1(di[0], di[1], `${nCm(K.AC)} cm`)}</svg>`;
  }
  function controlHTML(pat, G) {
    const K = obraControl(pat, G), n2 = v => String(+(+v).toFixed(2)).replace('.', ','), L = [], tol = K.tolerancia * 10;
    const serie = v => v.length <= 14 ? v.map(nCm).join(' · ') + ' cm' : tx(`${nCm(v[0])} · ${nCm(v[1])} · ${nCm(v[2])} … ${nCm(v[v.length - 1])} cm (${v.length} ejes, cada ${n2(v[1] - v[0])} cm)`, `${nCm(v[0])} · ${nCm(v[1])} · ${nCm(v[2])} … ${nCm(v[v.length - 1])} cm (${v.length} axes, every ${n2(v[1] - v[0])} cm)`);
    if (G.tipo === 'tondo') L.push([tx('Diámetro, medido en cuatro direcciones', 'Diameter, measured in four directions'), `${nCm(2 * G.hw)} cm`]);
    else if (G.tipo === 'octogono') L.push([tx('De lado a lado opuesto (las cuatro medidas)', 'Across opposite sides (all four)'), `${nCm(2 * G.hw)} cm`], [tx('De vértice a vértice opuesto', 'Across opposite corners'), `${nCm(2 * G.hw / Math.cos(Math.PI / 8))} cm`]);
    else if (G.tipo === 'arco') L.push([tx('Ancho, abajo y en el arranque del arco', 'Width, at the bottom and at the springing line'), `${nCm(2 * G.hw)} cm`], [tx('Las dos diagonales de la parte recta', 'The two diagonals of the straight part'), `${nCm(Math.hypot(2 * G.hw, 2 * G.hh - G.hw))} cm`], [tx('Alto total, por el centro', 'Total height, through the centre'), `${nCm(2 * G.hh)} cm`]);
    else if (G.tipo === 'hexagono') L.push([tx('De lado a lado opuesto (las tres medidas)', 'Across opposite sides (all three)'), `${nCm(2 * G.hw)} cm`], [tx('De punta a punta opuesta (las tres medidas)', 'Across opposite corners (all three)'), `${nCm(2 * G.hh)} cm`]);
    else if (G.tipo === 'dodecagono') L.push([tx('De lado a lado opuesto (las seis medidas)', 'Across opposite sides (all six)'), `${nCm(2 * G.hw)} cm`], [tx('De vértice a vértice opuesto', 'Across opposite corners'), `${nCm(2 * G.hw / Math.cos(Math.PI / 12))} cm`]);
    else if (G.tipo === 'estrella8') L.push([tx('De punta a punta opuesta (las cuatro medidas)', 'Across opposite points (all four)'), `${nCm(2 * G.hw)} cm`], [tx('Lado de cada cuadrado', 'Side of each square'), `${nCm(G.hw * Math.SQRT2)} cm`]);
    else if (G.tipo === 'apuntado') L.push([tx('Ancho, abajo y en el arranque del arco', 'Width, at the bottom and at the springing line'), `${nCm(2 * G.hw)} cm`], [tx('De cada arranque a la clave', 'From each springing point to the apex'), `${nCm(2 * G.hw)} cm`], [tx('Alto total, por el centro', 'Total height, through the centre'), `${nCm(2 * G.hh)} cm`]);
    else if (G.tipo === 'herradura') L.push([tx('Diámetro del arco (lo más ancho)', 'Diameter of the arch (widest point)'), `${nCm(2 * G.hw)} cm`], [tx('Entre las jambas', 'Between the jambs'), `${nCm(2 * G.hw * Math.cos(OBRAF.HERR))} cm`], [tx('Alto total, por el centro', 'Total height, through the centre'), `${nCm(2 * G.hh)} cm`]);
    else if (G.tipo === 'rombo') L.push([tx('Los cuatro lados', 'The four sides'), tx(`${nCm(Math.hypot(G.hw, G.hh))} cm cada uno`, `${nCm(Math.hypot(G.hw, G.hh))} cm each`)], [tx('Diagonales: la horizontal y la vertical', 'Diagonals: horizontal and vertical'), `${nCm(2 * G.hw)} cm · ${nCm(2 * G.hh)} cm`]);
    else if (G.tipo === 'triangulo') L.push([tx('Los tres lados', 'The three sides'), tx(`${nCm(2 * G.hw)} cm cada uno`, `${nCm(2 * G.hw)} cm each`)], [tx('Alto, de la base a la punta', 'Height, from the base to the apex'), `${nCm(2 * G.hh)} cm`]);
    else L.push([tx('Las dos diagonales del mosaico', 'The two diagonals of the mosaic'), tx(`${nCm(K.diagonal)} cm cada una`, `${nCm(K.diagonal)} cm each`)]);
    if (K.cols.length >= 2) L.push([K.centro ? tx('Ejes verticales de centros, a cada lado del centro', 'Vertical axes of centres, on each side of the centre') : tx('Ejes verticales de centros, desde el borde izquierdo del mosaico', 'Vertical axes of centres, from the left edge of the mosaic'), serie(K.cols)]);
    if (K.filas.length >= 2) L.push([K.centro ? tx('Ejes horizontales de centros, por encima y por debajo del centro', 'Horizontal axes of centres, above and below the centre') : tx('Ejes horizontales de centros, desde el borde de arriba del mosaico', 'Horizontal axes of centres, from the top edge of the mosaic'), serie(K.filas)]);
    if (K.puntos) L.push([tx('Entre los centros más alejados (las cruces de este dibujo)', 'Between the farthest centres (the crosses in this drawing)'), tx(`A–B ${nCm(K.AB)} cm · A–D ${nCm(K.AD)} cm · A–C y B–D ${nCm(K.AC)} cm`, `A–B ${nCm(K.AB)} cm · A–D ${nCm(K.AD)} cm · A–C and B–D ${nCm(K.AC)} cm`)]);
    return { K, html: (K.puntos ? controlDibujo(pat, G, K) : '') + `<ul class="medidas">${L.map(([p, q]) => `<li><span>${esc(p)}</span><b class="largo">${esc(q)}</b></li>`).join('')}</ul>
            <ul class="ob-lista mt"><li>${esc(tx('Marca todos los ejes desde el mismo borde, con la regla apoyada una sola vez: si mides de pieza en pieza, el error se va sumando.', 'Mark every axis from the same edge, laying the ruler down once: if you measure from piece to piece, the error adds up.'))}</li>
            <li>${esc(K.centro ? tx(`Antes de entintar, mide de borde a borde en varias direcciones: ha de salir lo mismo, con ${nCm2(tol / 10)} cm de margen como mucho.`, `Before inking, measure from edge to edge in several directions: it must come out the same, within ${nCm2(tol / 10)} cm at most.`) : tx(`Antes de entintar, mide las diagonales${K.puntos ? ' y A–C y B–D' : ''}: han de salir iguales, con ${nCm2(tol / 10)} cm de margen como mucho.`, `Before inking, measure the diagonals${K.puntos ? ' and A–C and B–D' : ''}: they must come out equal, within ${nCm2(tol / 10)} cm at most.`))}</li>
            <li>${esc(tx(`Si no cierra por menos de ${nCm2(tol / 10)} cm, reparte la diferencia entre varias piezas. Si es más, no la arrastres: busca el eje que se ha ido, bórralo y vuelve a marcarlo desde el borde.`, `If it is off by less than ${nCm2(tol / 10)} cm, spread the difference over several pieces. If it is more, do not carry it along: find the axis that has drifted, rub it out and mark it again from the edge.`))}</li></ul>` };
  }
  // 3.24 · Verla colgada: la obra con su paspartú y su marco en una pared a escala (techo a 250 cm), sobre un sofá de 190 cm y junto a una
  // persona de 170 cm. El centro del cuadro, a 150 cm del suelo; sobre el sofá, el borde de abajo a 20 cm del respaldo. L: una o dos obras [G, …]
  // La obra como imagen suelta (un SVG en una dirección data:), recortada a la ventana del paspartú y, si se pide, en grises.
  // Las vistas pequeñas (la pared y la prueba de valores) van así, para no llenar la página de miles de piezas.
  // 3.38 · Para las vistas pequeñas: coordenadas con dos decimales y, si aun así pesa mucho, sin el relleno de las piezas (en 100 píxeles no se ve)
  function aligerar(svg) {
    const redondea = (n, sinRepetir) => { svg = svg.replace(/ d="([^"]*)"/g, (m, d) => { d = d.replace(n, '$1'); return ' d="' + (sinRepetir ? [...new Set(d.split('M'))].join('M') : d) + '"'; }); };
    redondea(/(-?\d+\.\d\d)\d*/g, false);
    if (svg.length > 2500000) redondea(/(-?\d+\.\d)\d*/g, true);   // una sola cifra decimal y sin trazos repetidos
    if (svg.length > 1200000) svg = svg.replace(/<path class="cara"[^>]*\/>/g, '');
    if (svg.length > 1200000 && (svg.match(/<g class="cinta-g"/g) || []).length > 1) svg = svg.replace(/<g class="cinta-g"[^>]*>.*?<\/g>/, '');   // el contorno de la cinta, que repite su trazado
    return svg;
  }
  function obraDato(S, gris, mini) {
    const [vx, vy, vw, vh] = S.vent, vb = [S.x0 + vx / S.R, S.y0 + vy / S.R, vw / S.R, vh / S.R].map(v => v.toFixed(4)).join(' ');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"><style>.t0{fill:none;stroke:var(--d-tinta,#1f1d1a);stroke-width:${(S.trazo * 0.8).toFixed(5)};stroke-linejoin:round;stroke-linecap:round}.cinta-g .t0{stroke-width:var(--cw);stroke-linecap:var(--cap,round);stroke-linejoin:var(--jun,round);stroke-miterlimit:12}.cara{stroke:none}</style>${S.cuerpo}</svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(mini ? aligerar(gris ? enGris(svg) : svg) : gris ? enGris(svg) : svg);
  }
  const pasTxt = (P, es) => !P.K || P.K.pas === 'propio' ? (es ? `con paspartú de ${MARCO_PASPARTU} cm` : `with a ${MARCO_PASPARTU} cm mat`) : P.K.pas === 'ikea' ? (es ? 'con el paspartú del marco IKEA' : 'with the IKEA frame’s mat') : (es ? 'sin paspartú' : 'without a mat');
  function paredSVG(pat, L) {
    const SUELO = 250, ALTO = 262, k = v => (+v).toFixed(2), grupos = L.map((G, gi) => {
      const S = obraSVG(pat, G, true, { suf: 'p' + gi, acabado: true }), P = S.P, w = P.ew + 2 * MOLDURA, h = P.eh + 2 * MOLDURA, tot = G.hojas * w + (G.hojas - 1) * SEP_HOJAS;
      return { G, S, P, w, h, tot, ancho: Math.max(300, tot + 120) };
    });
    let x = 0, cuerpo = '';
    grupos.forEach((g, gi) => {
      const cx = x + g.ancho / 2; let top = SUELO - 150 - g.h / 2; if (top + g.h > SUELO - 105) top = SUELO - 105 - g.h; if (top < 6) top = 6;
      const sx = cx - 95, sy = SUELO - 85;
      // el sofá (190 × 85) y la persona (170 cm), en gris
      cuerpo += `<g fill="#b9b2a4" stroke="#8d877b" stroke-width="0.8"><rect x="${k(sx)}" y="${k(sy)}" width="190" height="45" rx="8"/><rect x="${k(sx - 8)}" y="${k(sy + 22)}" width="22" height="55" rx="8"/><rect x="${k(sx + 176)}" y="${k(sy + 22)}" width="22" height="55" rx="8"/><rect x="${k(sx + 10)}" y="${k(sy + 40)}" width="170" height="34" rx="8"/><rect x="${k(sx + 12)}" y="${k(SUELO - 11)}" width="8" height="11"/><rect x="${k(sx + 170)}" y="${k(SUELO - 11)}" width="8" height="11"/></g>`;
      const px = cx + Math.max(g.tot / 2, 103) + 30;
      cuerpo += `<g fill="#8d877b"><circle cx="${k(px)}" cy="${k(SUELO - 159)}" r="11"/><path d="M${k(px - 19)} ${k(SUELO - 144)}q19 -8 38 0l4 62h-9l-3 -30v112h-10v-70h-2v70h-10v-112l-3 30h-9z"/></g>`;
      const [, , vw, vh] = g.S.vent, wy = top + MOLDURA + (g.P.eh - vh) / 2, igual = g.G.hojas === 1 || g.G.sim;   // con el corte por los centros, todas las hojas son la misma
      for (let i = 0; i < g.G.hojas; i++) {
        const fx = cx - g.tot / 2 + i * (g.w + SEP_HOJAS), wx = fx + MOLDURA + (g.P.ew - vw) / 2, cid = 'pared-c' + gi + '-' + i;
        const S = igual || i === g.G.hoja ? g.S : obraSVG(pat, obraGeo(pat, Object.assign({}, g.G.o, { hoja: i })), true, { suf: 'p' + gi + 'h' + i, acabado: true });
        // 4.1 · El cuadro, más real: sombra difusa en la pared, canto claro y labio oscuro en la moldura y bisel blanco en la ventana del paspartú
        cuerpo += (i ? '' : `<g id="pared-g${gi}">`) + `<rect x="${k(fx + 1)}" y="${k(top + 2.4)}" width="${k(g.w)}" height="${k(g.h)}" fill="#000" opacity="0.3" filter="url(#pared-som)"/><rect x="${k(fx)}" y="${k(top)}" width="${k(g.w)}" height="${k(g.h)}" fill="#33302b"/><path d="M${k(fx + 0.15)} ${k(top + g.h - 0.15)}V${k(top + 0.15)}H${k(fx + g.w - 0.15)}" fill="none" stroke="#7a746a" stroke-width="0.3"/><rect x="${k(fx + MOLDURA)}" y="${k(top + MOLDURA)}" width="${k(g.P.ew)}" height="${k(g.P.eh)}" fill="#f4f0e6"/><rect x="${k(fx + MOLDURA - 0.2)}" y="${k(top + MOLDURA - 0.2)}" width="${k(g.P.ew + 0.4)}" height="${k(g.P.eh + 0.4)}" fill="none" stroke="#1b1917" stroke-width="0.4"/><path d="M${k(fx + MOLDURA)} ${k(top + MOLDURA + g.P.eh)}V${k(top + MOLDURA)}H${k(fx + MOLDURA + g.P.ew)}" fill="none" stroke="#000" stroke-width="0.5" opacity="0.1"/>`
          + (g.P.redonda ? `<defs><clipPath id="${cid}"><circle cx="${k(wx + vw / 2)}" cy="${k(wy + vh / 2)}" r="${k(vw / 2)}"/></clipPath></defs>` : '')
          + (igual && i ? `<use href="#pared-i${gi}" x="${k(i * (g.w + SEP_HOJAS))}"${g.P.redonda ? ` clip-path="url(#${cid})"` : ''}/>` : `<image class="ob-cuadro"${igual ? ` id="pared-i${gi}"` : ''} x="${k(wx)}" y="${k(wy)}" width="${k(vw)}" height="${k(vh)}" preserveAspectRatio="none" href="${obraDato(S)}"${g.P.redonda ? ` clip-path="url(#${cid})"` : ''}/>`)
          + (g.P.redonda ? `<circle cx="${k(wx + vw / 2)}" cy="${k(wy + vh / 2)}" r="${k(vw / 2)}" fill="none" stroke="#b9b2a4" stroke-width="0.3"/>` : `<rect class="ob-ventana" x="${k(wx)}" y="${k(wy)}" width="${k(vw)}" height="${k(vh)}" fill="none" stroke="#b9b2a4" stroke-width="0.3"/>`)
          + (g.P.ew - vw < 0.8 ? '' : g.P.redonda ? `<circle cx="${k(wx + vw / 2)}" cy="${k(wy + vh / 2)}" r="${k(vw / 2 + 0.22)}" fill="none" stroke="#fffdf8" stroke-width="0.3"/>` : `<rect x="${k(wx - 0.22)}" y="${k(wy - 0.22)}" width="${k(vw + 0.44)}" height="${k(vh + 0.44)}" fill="none" stroke="#fffdf8" stroke-width="0.3"/><path d="M${k(wx + 0.1)} ${k(wy + vh)}V${k(wy + 0.1)}H${k(wx + vw)}" fill="none" stroke="#000" stroke-width="0.2" opacity="0.2"/>`);
      }
      cuerpo += '</g>'; g.cx = cx;
      if (gi) cuerpo += `<line x1="${k(x)}" y1="0" x2="${k(x)}" y2="${ALTO}" stroke="#8d877b" stroke-width="0.8" stroke-dasharray="5 4"/>`;
      g.top = top; x += g.ancho;
    });
    // 4.1 · «De cerca»: el mismo cuadro de la pared (con <use>, sin repetir la imagen), ampliado
    const g0 = grupos[0], mg = Math.max(5, 0.1 * Math.max(g0.tot, g0.h)), cerca = `<figure class="ob-cerca"><svg viewBox="${k(g0.cx - g0.tot / 2 - mg)} ${k(g0.top - mg)} ${k(g0.tot + 2 * mg)} ${k(g0.h + 2 * mg + 2)}" role="img" aria-label="${esc(tx('El cuadro enmarcado, de cerca', 'The framed work, up close'))}"><rect x="-999" y="-999" width="9999" height="9999" fill="#ebe6da"/><use href="#pared-g0"/></svg><figcaption>${esc(tx('De cerca: la moldura, el paspartú y la obra.', 'Up close: the moulding, the mat and the work.'))}</figcaption></figure>`;
    return { grupos, cerca, svg: `<svg class="ob-pared" viewBox="0 0 ${k(x)} ${ALTO}" role="img" aria-label="${esc(tx(`La obra colgada en una pared, sobre un sofá de 190 cm y junto a una persona de 170 cm${L.length > 1 ? '; a la derecha, la otra hoja' : ''}`, `The work hung on a wall, above a 190 cm sofa and next to a 170 cm tall person${L.length > 1 ? '; on the right, the other sheet' : ''}`))}"><defs><filter id="pared-som" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur stdDeviation="1.8"/></filter></defs><rect width="${k(x)}" height="${SUELO}" fill="#ebe6da"/><rect y="${SUELO}" width="${k(x)}" height="${ALTO - SUELO}" fill="#c9bfab"/><rect y="${SUELO - 9}" width="${k(x)}" height="9" fill="#f7f4ec" stroke="#b9b2a4" stroke-width="0.4"/>${cuerpo}</svg>` };
  }
  // 3.24 · Prueba de valores: la obra en sus colores y en grises (cada color, el gris de su claridad), la escala de claro a oscuro
  // y las piezas vecinas que se confunden por tener casi la misma claridad
  const VALOR_MIN = 12;
  const enGris = s => s.replace(/#[0-9a-f]{6}\b/gi, h => OBRAF.gris(ACUARELA.claridad(h)));
  function valoresObra(pat) {
    const st = PP(pat.id), cols = st.colores || {}, { caras } = CARAS.calcular(pat), PV = caras.every(c => c.vec) ? caras.map(c => c.vec) : VECINAS.deLados(caras), PAPEL = '#fffdf8';
    const de = i => (/^#[0-9a-f]{6}$/i.test(cols[i] || '') ? cols[i] : PAPEL).toLowerCase(), pares = new Map();
    caras.forEach((_, i) => (PV[i] || []).forEach(j => { if (j <= i) return; const a = de(i), b = de(j); if (a === b) return; const d = Math.abs(ACUARELA.claridad(a) - ACUARELA.claridad(b)); if (d < VALOR_MIN) pares.set([a, b].sort().join(), { a, b, d }); }));
    const nombre = h => h === PAPEL ? tx('el blanco del papel', 'the white of the paper') : enT(nombreColor(h));
    const escala = [...new Set([PAPEL, ...caras.map((_, i) => de(i))])].map(h => ({ h, L: ACUARELA.claridad(h), nombre: nombre(h) })).sort((a, b) => b.L - a.L);
    return { pintado: Object.keys(cols).length > 0, escala, pares: [...pares.values()].sort((a, b) => a.d - b.d).map(p => ({ ...p, na: nombre(p.a), nb: nombre(p.b) })), rango: escala.length ? escala[0].L - escala[escala.length - 1].L : 0 };
  }
  function valoresHTML(pat, G) {
    const V = valoresObra(pat);
    if (!V.pintado) return `<p class="muted" style="margin:0">${esc(tx('Aún no has elegido colores. Elígelos en «Pintar» y vuelve: aquí verás la obra entera en grises, para comprobar que el dibujo se sostiene por el claro y el oscuro.', 'You have not chosen colours yet. Choose them in “Paint” and come back: here you will see the whole work in greys, to check that the design holds through light and dark.'))}</p>`;
    const S = obraSVG(pat, G, true, { suf: 'v' }), una = (gris, lab) => `<figure><img class="ob-mini" alt="${esc(lab)}" src="${obraDato(S, gris)}"><figcaption>${esc(lab)}</figcaption></figure>`;
    const cab = `<div class="ob-valores">${una(false, tx('La obra con tus colores', 'The work in your colours'))}${una(true, tx('La obra en grises', 'The work in greys'))}</div>`;
    const esc2 = `<ol class="ob-escala" aria-label="${esc(tx('Escala de valores, del más claro al más oscuro', 'Value scale, from lightest to darkest'))}">${V.escala.map(e => `<li><span class="ob-muestra" style="background:${e.h}"></span><span class="ob-muestra" style="background:${OBRAF.gris(e.L)}"></span><span>${esc(e.nombre)}</span><b>${Math.round(e.L)}</b></li>`).join('')}</ol>`;
    const avisos = V.pares.length
      ? `<p style="margin:10px 0 4px"><b>${esc(tx('⚠️ Piezas vecinas con casi la misma claridad:', '⚠️ Neighbouring pieces with almost the same lightness:'))}</b></p><ul class="ob-lista" id="ob-val-pares">${V.pares.slice(0, 6).map(p => `<li>${esc(tx(`«${p.na}» y «${p.nb}» (diferencia de ${Math.round(p.d)})`, `“${p.na}” and “${p.nb}” (difference of ${Math.round(p.d)})`))}</li>`).join('')}</ul><p class="muted" style="margin:6px 0 0">${esc(tx('De lejos, o en una foto en blanco y negro, se verán como una sola mancha. Aclara una u oscurece la otra en «Pintar».', 'From a distance, or in a black-and-white photo, they will read as a single patch. Lighten one or darken the other in “Paint”.'))}</p>`
      : `<p style="margin:10px 0 0" id="ob-val-bien">${esc(tx(`✓ Todas las piezas vecinas se distinguen por su claridad (al menos ${VALOR_MIN} puntos de diferencia).`, `✓ All neighbouring pieces can be told apart by lightness (at least ${VALOR_MIN} points of difference).`))}</p>`;
    const rango = `<p class="muted" style="margin:6px 0 0">${esc(tx(`Los números son la claridad de cada color, de 0 (negro) a 100 (blanco). Del más claro al más oscuro hay ${Math.round(V.rango)} puntos${V.rango < 40 ? ': es poco contraste, de lejos la obra quedará plana' : ''}.`, `The numbers are the lightness of each colour, from 0 (black) to 100 (white). From the lightest to the darkest there are ${Math.round(V.rango)} points${V.rango < 40 ? ': that is little contrast, from a distance the work will look flat' : ''}.`))}</p>`;
    return cab + esc2 + avisos + rango;
  }
  // 3.22 · «1 · Empezar» empieza preguntando qué se va a hacer: una pieza para aprender (el papel y el tamaño de la pieza, como hasta ahora)
  // o una obra para colgar (la hoja, el corte y el marco: de ahí sale el tamaño de la pieza para todas las etapas)
  function ponerPlan(pat, v) {
    const st = PP(pat.id);
    if (v === 'obra') {
      const o = obraSt(pat);
      // La primera vez: las repeticiones que dan la pieza más parecida a la que había, y la pieza a una medida cómoda
      if (o.medio == null) o.medio = true;
      if (!o.n && !suelto(pat)) { const { Tx } = periodos(pat), G = obraGeo(pat); if (Tx && G.ok) o.n = Math.max(1, Math.min(40, Math.round((G.W - 2 * G.aire - 2 * G.banda) / (Tx * medidasPieza(pat).R)))); }
      st.plan = 'obra';
    } else delete st.plan;
    guardar();
  }
  function abrirPlanObra(pat, pest = 'diseno') {
    if (!planObra(pat)) ponerPlan(pat, 'obra');
    EST.pestProyectoObra = pest;
    history.replaceState(null, '', '#e/' + pat.id + '/proyecto');
    verEstrella(pat, 'proyecto');
    $('pp-t-' + pest).focus();
  }
  function proyecto(pat) {
    const ob = planObra(pat);
    if (ob) obra(pat, 'proyecto'); else papel(pat, 'proyecto');
    ($('etapa').querySelector('.panel') || $('etapa')).insertAdjacentHTML('afterbegin', `<section class="tarj" id="plan-tarj"><h2 style="margin-top:0" id="plan-h">${tx('¿De qué tamaño?', 'What size?')}</h2>
            <div class="ops" role="group" aria-labelledby="plan-h" id="plan"><button data-v="pieza" aria-pressed="${!ob}">${tx('En un papel', 'On a sheet')}</button><button data-v="obra" aria-pressed="${ob}">${tx('En un marco', 'In a frame')}</button></div>
            ${ob ? '<p id="ob-res" style="margin:8px 0 0"></p>' : ''}</section>`);
    $('plan').onclick = e => {
      const b = e.target.closest('button');
      if (!b || (b.dataset.v === 'obra') === ob) return;
      ponerPlan(pat, b.dataset.v);
      if (ob) EST.pestProyecto = 'papel';
      else EST.pestProyectoObra = 'diseno';
      verEstrella(pat, 'proyecto');
      document.querySelector('#plan [aria-pressed="true"]').focus();
    };
    if (ob) resumenObra(obraGeo(pat));
    tarjetaCero(pat, ob);
  }
  // 3.43 · «Empezar de cero» (al final de «1 · Empezar»): deja este dibujo como la primera vez (el papel, la obra, el trazado,
  // los colores, los trazos a mano, el paso de Trazar y el «Paso a paso»). Pide un segundo toque y se puede deshacer.
  // No toca los demás dibujos, las fotos guardadas ni la escala de la mesa de luz.
  // 3.54 · Tras volver a pintar la etapa, si lo que debe recibir el foco está en una pestaña que no se ve, se abre esa pestaña
  const verPestanaDe = el => { const pn = el && el.closest('.pp-panel[hidden]'), bt = pn && document.querySelector('[data-pp="' + pn.id.slice(3) + '"]'); if (bt) bt.click(); };
  // 3.79 · Si «Empezar de cero» se tocó en Trazar (index.html), lo anterior viene guardado en esta sesión: aquí sale «Deshacer»
  let ultimoCero = (() => { try { const u = JSON.parse(sessionStorage.getItem('mosaicos-cero-previo') || 'null'); sessionStorage.removeItem('mosaicos-cero-previo'); return u && u.id ? { id: u.id, previo: { p: u.p, ls: u.ls || {} }, etapa: 'trazar' } : null; } catch (e) { return null; } })(); // { id, previo, etapa }: lo que había antes, para «Deshacer"
  function clavesCero(id) {
    const ls = ['laceria-estado-v2', 'laceria-practica-v1', 'mosaicos-hecho-v1', 'mosaicos-papel-trazar'];
    if (COL.deMosaicos) { ls.push(id === 'lazo8' ? 'laceria-paso' : 'laceria-paso-' + id, 'laceria-paso-' + id + '-B'); if (id === 'lazo8') ls.push('laceria-estado-v1'); }
    return ls;
  }
  function borrarDibujo(pat) {
    const id = pat.id, previo = { p: EST.p[id] ? JSON.stringify(EST.p[id]) : null, ls: {} };
    for (const k of clavesCero(id)) { try { previo.ls[k] = localStorage.getItem(k); } catch (e) { previo.ls[k] = null; } }
    const quitar = (k, fn) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); if (v && typeof v === 'object') { fn(v); localStorage.setItem(k, JSON.stringify(v)); } } catch (e) { } };
    quitar('mosaicos-papel-trazar', v => { delete v[id]; });
    if (COL.deMosaicos) {
      // Los alicatados guardan también en Trazar (index.html): sus colores, los trazos a mano, el paso y «ya lo he trazado»
      quitar('laceria-estado-v2', v => { if (v.p) delete v.p[id]; });
      quitar('laceria-practica-v1', v => { delete v[id]; delete v[id + '-B']; });
      quitar('mosaicos-hecho-v1', v => { delete v[id]; });
      clavesCero(id).filter(k => /^laceria-(paso|estado-v1)/.test(k)).forEach(k => { try { localStorage.removeItem(k); } catch (e) { } });
    }
    delete EST.p[id]; guardar();
    return previo;
  }
  function recuperarDibujo(pat, previo) {
    for (const [k, v] of Object.entries(previo.ls)) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } }
    if (previo.p) EST.p[pat.id] = JSON.parse(previo.p); else delete EST.p[pat.id];
    guardar();
  }
  function tarjetaCero(pat, ob) {
    const hecho = ultimoCero && ultimoCero.id === pat.id, btxt = '↺ ' + (ob ? tx('Empezar esta obra de cero', 'Start this work from scratch') : tx('Empezar este dibujo de cero', 'Start this drawing from scratch'));
    ($('etapa').querySelector('.panel') || $('etapa')).insertAdjacentHTML('beforeend', `<section class="tarj" id="cero-tarj"><h2 style="margin-top:0">${tx('Empezar de cero', 'Start from scratch')}</h2>
            <p class="muted" style="margin:0 0 8px">${ob ? tx('Deja esta obra como la primera vez: el papel, la obra, el trazado, los colores, los trazos a mano y el «Paso a paso». No toca los demás dibujos, tus fotos ni el ajuste de la mesa de luz.', 'Puts this work back to how it was the first time: the paper, the artwork, the drawing, the colours, the hand strokes and the «Step by step». It does not touch your other drawings, your photos or the light box setting.') : tx('Deja este dibujo como la primera vez: el papel, la obra, el trazado, los colores, los trazos a mano y el «Paso a paso». No toca los demás dibujos, tus fotos ni el ajuste de la mesa de luz.', 'Puts this drawing back to how it was the first time: the paper, the artwork, the drawing, the colours, the hand strokes and the «Step by step». It does not touch your other drawings, your photos or the light box setting.')}</p>
            <div class="ops"><button type="button" id="cero">${btxt}</button>${hecho ? `<button type="button" id="cero-des">↶ ${tx('Deshacer', 'Undo')}</button>` : ''}</div>
            <p class="muted" id="cero-msg" role="status" style="margin:8px 0 0">${hecho ? tx('Hecho: está como la primera vez. Si te has equivocado, toca «Deshacer».', 'Done: it is back to how it was the first time. If that was a mistake, tap «Undo».') : ''}</p></section>`);
    const b = $('cero'); let armado = 0, reloj = null;
    const desarmar = () => { armado = 0; b.classList.remove('peligro'); b.textContent = btxt; };
    b.onclick = () => {
      if (Date.now() - armado > 4000) {
        armado = Date.now(); b.classList.add('peligro'); b.textContent = tx('¿Borrarlo todo? Toca otra vez', 'Clear everything? Tap again');
        anunciar(tx('¿Borrarlo todo? Toca otra vez para empezar de cero.', 'Clear everything? Tap again to start from scratch.')); clearTimeout(reloj); reloj = setTimeout(desarmar, 4000); return;
      }
      clearTimeout(reloj); ultimoCero = { id: pat.id, previo: borrarDibujo(pat) };
      verEstrella(pat, 'proyecto');
      const d = $('cero-des'); if (d) { verPestanaDe(d); d.focus(); anunciar($('cero-msg').textContent); }
    };
    const d = $('cero-des');
    if (d) d.onclick = () => {
      const u = ultimoCero; ultimoCero = null; if (!u || u.id !== pat.id) return;
      recuperarDibujo(pat, u.previo); verEstrella(pat, 'proyecto');
      const m = $('cero-msg'); if (m) { m.textContent = tx('Recuperado: está como antes.', 'Restored: it is as it was before.'); anunciar(m.textContent); }
      const c = $('cero'); if (c) { verPestanaDe(c); c.focus(); }
    };
  }
  // 3.79 · «Empezar de cero» siempre a la vista: un botón bajo las etapas, en todas las etapas (antes solo estaba en «Empezar › Más»).
  // Hace lo mismo que la ficha de «Empezar» (dos toques y «Deshacer») y vuelve a «Empezar» como la primera vez; «Deshacer» vuelve a la etapa donde estabas.
  function filaCero(pat, etapa) {
    const barra = main.querySelector('.etapas'); if (!barra) return;
    const hecho = ultimoCero && ultimoCero.id === pat.id, txt = '↺ ' + tx('Empezar de cero', 'Start from scratch');
    barra.insertAdjacentHTML('afterend', `<div class="cero-fila" id="cero-fila"><button type="button" id="cero-ya" class="cero-ya">${txt}</button>${hecho ? `<button type="button" id="cero-des-ya">↶ ${tx('Deshacer', 'Undo')}</button><span class="muted" id="cero-msg-ya" role="status">${tx('Hecho: está como la primera vez.', 'Done: it is back to how it was the first time.')}</span>` : '<span class="sr-only" id="cero-msg-ya" role="status"></span>'}</div>`);
    const b = $('cero-ya'); let armado = 0, reloj = null;
    const desarmar = () => { armado = 0; b.classList.remove('peligro'); b.textContent = txt; };
    b.onclick = () => {
      if (Date.now() - armado > 4000) {
        armado = Date.now(); b.classList.add('peligro'); b.textContent = tx('¿Borrarlo todo? Toca otra vez', 'Clear everything? Tap again');
        anunciar(tx('¿Borrarlo todo? Toca otra vez para empezar de cero.', 'Clear everything? Tap again to start from scratch.')); clearTimeout(reloj); reloj = setTimeout(desarmar, 4000); return;
      }
      clearTimeout(reloj); ultimoCero = { id: pat.id, previo: borrarDibujo(pat), etapa };
      history.replaceState(null, '', '#e/' + pat.id + '/proyecto'); verEstrella(pat, 'proyecto');
      const d = $('cero-des-ya'); if (d) { d.focus(); anunciar($('cero-msg-ya').textContent); }
    };
    const d = $('cero-des-ya');
    if (d) d.onclick = () => {
      const u = ultimoCero; ultimoCero = null; if (!u || u.id !== pat.id) return;
      recuperarDibujo(pat, u.previo);
      const et = u.etapa || 'proyecto';
      history.replaceState(null, '', '#e/' + pat.id + '/' + et); verEstrella(pat, et);
      const m = $('cero-msg-ya'); if (m) { m.textContent = tx('Recuperado: está como antes.', 'Restored: it is as it was before.'); anunciar(m.textContent); }
      const c = $('cero-ya'); if (c) c.focus();
    };
  }
  // Las piezas de la obra: cuántas quedan enteras dentro del corte y cuántas las corta el borde
  function obraPiezas(pat, G) {
    const R = G.R, e = 1e-4, x0 = G.cx - G.hw, x1 = G.cx + G.hw, y0 = G.cy - G.hh, y1 = G.cy + G.hh, B = CARAS.bordes(pat), cen = GEO.P(G.cx, G.cy);
    const aCm = q => GEO.P(G.cx + (q.x - G.c0.x) * R, G.cy - (q.y - G.c0.y) * R);
    let enteras = 0, cortadas = 0;
    for (const d of CARAS.desplazamientos(pat, Math.hypot(G.hw, G.hh) / R + Math.hypot(G.c0.x, G.c0.y) + 2)) for (const b of B) {
      const v = b.v.map(q => aCm(GEO.add(q, d)));
      // 3.24 · Con tondo, octógono o arco: por lo que queda de la pieza dentro de la forma
      if (G.forma) { if (!v.some(p => p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1) && !dentroPoli(cen, v)) continue; const A = areaCm(v), q = OBRAF.cortarTodos(v, G.forma).reduce((s, w) => s + areaCm(w), 0); if (q > A - 1e-6) enteras++; else if (q > 1e-4) cortadas++; continue; }
      if (v.every(p => p.x >= x0 - e && p.x <= x1 + e && p.y >= y0 - e && p.y <= y1 + e)) { enteras++; continue; }
      if (v.some((a, i) => { const r = recortar(a, v[(i + 1) % v.length], x0 + e, x1 - e, y0 + e, y1 - e); return r && GEO.dist(r[0], r[1]) > 1e-3; }) || dentroPoli(cen, v)) cortadas++;
    }
    return { enteras, cortadas };
  }
  const piezasTxt = N => `${N.enteras === 1 ? '1 pieza entera' : N.enteras + ' piezas enteras'} y ${N.cortadas === 1 ? '1 cortada' : N.cortadas + ' cortadas'} por el borde`;
  // En Teselar, si se empieza por la obra: cuántas piezas lleva y un botón para verlas
  function obraEnTeselar(pat) {
    const G = obraGeo(pat), panel = $('etapa').querySelector('.panel'); if (!G.ok || !panel || suelto(pat)) return;
    const N = obraPiezas(pat, G), { sx, sy } = red(pat), nn = v => Math.max(1, Math.min(10, Math.ceil(v - 1e-6))), c = nn(2 * G.hw / (sx * G.R)), fl = nn(2 * G.hh / (sy * G.R));
    panel.insertAdjacentHTML('afterbegin', `<section class="tarj" id="ts-obra"><h2 style="margin-top:0">Para tu obra</h2>
            <p style="margin:0">Tu obra lleva ${piezasTxt(N)}.</p>
            <p class="muted" style="margin:6px 0 0">Tesela desde el centro de la hoja hacia fuera. Las piezas del borde se trazan enteras en el papel vegetal y se cortan al calcar.</p>
            <div class="ops mt"><button id="ts-obra-b">Ver un mosaico de ${c} × ${fl} piezas</button></div></section>`);
    $('ts-obra-b').onclick = () => { const st = PP(pat.id); st.tsC = c; st.tsF = fl; st.tsObra = false; guardar(); verEstrella(pat, 'teselar'); const x = $('ts-obra-b'); if (x) x.focus(); };
  }
  // 3.24 · En Pintar, si se empieza por la obra: la prueba de valores de la obra entera (se rehace al tocar el botón, con los colores de ese momento)
  function obraEnPintar(pat) {
    const G = obraGeo(pat), panel = $('etapa').querySelector('.panel') || $('etapa'); if (!G.ok || !panel) return;
    const html = `<section class="tarj" id="va-tarj"><h2 style="margin-top:0">${planObra(pat) ? tx('Prueba de valores de tu obra', 'Value check of your work') : tx('Prueba de valores', 'Value check')}</h2>
            <p class="muted" style="margin:0 0 8px">${tx('Antes de pintar la hoja buena, mira la obra entera en grises: si el dibujo se entiende así, se entenderá de lejos.', 'Before painting the good sheet, look at the whole work in greys: if the design reads like this, it will read from a distance.')}</p>
            <div class="ops"><button id="va-ver">${tx('Ver la prueba de valores', 'See the value check')}</button></div><div id="va-cuerpo" class="mt" role="status"></div></section>`;
    // 3.34 · Justo después de las paletas, donde se eligen los colores (antes iba al final de la página)
    const p0 = panel.querySelector(':scope > section.tarj'); if (p0) p0.insertAdjacentHTML('afterend', html); else panel.insertAdjacentHTML('afterbegin', html);
    $('va-ver').onclick = () => { $('va-cuerpo').innerHTML = valoresHTML(pat, obraGeo(pat)); };
  }
  const tamBi = (pat, R) => !enObra() ? tamTxt(pat, R, 'pieza de radio ') : !COL.sinRadio ? 'piece radius ' + nCm(R) + ' cm' : (() => { const L = ladosPieza(pat); return 'piece of ' + (L.length > 1 ? `${nCm(L[0] * R)} × ${nCm(L[L.length - 1] * R)} cm` : nCm(L[0] * R) + ' cm side'); })();
  // 3.37 · Las propuestas para un marco: varias formas (con y sin título debajo); en cada una, las repeticiones que dejan la pieza
  // a una medida cómoda (cerca de 4,5 cm) llenando lo más posible
  function propuestasMarco(pat, K) {
    const sl = suelto(pat), rotH = Math.max(2, Math.min(6, Math.round(Math.min(K.W, K.H) * 0.09 * 2) / 2));
    const base = { p: 'medida', o: 'v', w: K.W, h: K.H, aire: K.aire, marco: 'cinta', corte: 'simetrico', centro: 'pieza', medio: true, hojas: 1, hoja: 0, comp: 'panel', rot: 'no', rotH, mk: K.mk };
    const tit = tx('con el título debajo', 'with the title below');
    const L = sl ? [['rect', 'no', tx('La estrella sola', 'The star on its own')], ['rect', 'abajo', tx('La estrella ' + tit, 'The star ' + tit)]]
      : K.cuadrado ? [['cuadrado', 'no', tx('Cuadrado: llena el marco', 'Square: fills the frame')], ['rect', 'abajo', tx('Rectángulo ' + tit, 'Rectangle ' + tit)], ['tondo', 'no', tx('Círculo (tondo)', 'Circle (tondo)')], ['octogono', 'no', tx('Octógono', 'Octagon')], ['estrella8', 'no', tx('Estrella de ocho', 'Eight-pointed star')]]
      : [['rect', 'no', K.o === 'h' ? tx('Horizontal: llena el marco', 'Landscape: fills the frame') : tx('Vertical: llena el marco', 'Portrait: fills the frame')], ['rect', 'abajo', (K.o === 'h' ? tx('Horizontal ', 'Landscape ') : tx('Vertical ', 'Portrait ')) + tit], ['cuadrado', 'no', tx('Un cuadrado centrado', 'A centred square')], ['cuadrado', 'abajo', tx('Cuadrado ' + tit, 'Square ' + tit)], ['herradura', 'no', tx('Arco de herradura', 'Horseshoe arch')], ['tondo', 'no', tx('Círculo (tondo)', 'Circle (tondo)')]];
    const pieza = R => COL.sinRadio ? ladosPieza(pat)[0] * R : R, out = [];
    for (const [forma, rot, nombre] of L) {
      const ex = Object.assign({}, base, { forma, rot });
      if (sl || !periodos(pat).Tx) { const G = obraGeo(pat, Object.assign(ex, { n: sl ? 0 : 1 })); if (G.ok) out.push({ nombre, ex, G }); continue; }
      const C = [];
      for (let n = 1; n <= 40; n++) {
        const G = obraGeo(pat, Object.assign({}, ex, { n })); if (!G.ok) continue; const v = pieza(G.R); if (v < 1.5) break; if (v > 9 || G.falta) continue;
        C.push({ n, G, v, area: 4 * G.hw * G.hh });
      }
      if (!C.length) continue;
      const amax = Math.max(...C.map(c => c.area));
      C.forEach(c => { c.nota = 0.5 * Math.abs(c.v - 4.5) + (c.v < 3 || c.v > 7.5 ? 3 : 0) + 10 * (1 - c.area / amax); });
      const m = C.sort((a, b) => a.nota - b.nota)[0]; out.push({ nombre, ex: Object.assign(ex, { n: m.n }), G: m.G });
    }
    return out;
  }
  // Pone un valor en un campo; en un menú que no lo tiene, lo añade
  function ponerCampo(id, v) { const i = $(id); if (!i) return; if (i.tagName === 'SELECT' && ![...i.options].some(x => x.value === String(v))) i.add(new Option(String(v).replace('.', ','), String(v)), [...i.options].find(x => +x.value > +v) || null); i.value = String(v); }
  let verPropuestas = null, soltarMarco = null;
  function marcoIkea(pat, modo, o) {
    const sl = suelto(pat), sel = o.mkSel || (o.mkSel = o.mk ? Object.assign({}, o.mk) : {}), GR = ['mk-t', 'mk-t2', 'mk-t3'];
    const num = id => parseFloat(String($(id).value).replace(',', '.'));
    if (sel.t === 'otro') { $('mr-w').value = sel.w || ''; $('mr-h').value = sel.h || ''; }
    let K = null, P = [];
    // 7.2.1 · En Empezar solo se marca el marco que de verdad da la hoja. Quedaba marcado uno elegido antes de la 7.2 (sin tocar «Usar esta») o
    // seguido de otra hoja en «Ajustar»: 20 × 25 marcado y la hoja, un A3
    const soltarMk = () => { const q = mkDatos(sel), G = obraGeo(pat); if (modo !== 'proyecto' || !q || (Math.abs(q.W - G.W) < 0.06 && Math.abs(q.H - G.H) < 0.06)) return false; for (const k of Object.keys(sel)) delete sel[k]; guardar(); return true; };
    soltarMk(); soltarMarco = () => { if (soltarMk()) pintarMk(); };
    const pintarMk = previo => {   // previo: después viene «aplicar», que lo vuelve a pintar
      GR.forEach(g => $(g).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === sel.t))));
      const m = MARCOS_IKEA.find(x => x[0] === sel.t), conPas = !!(m && m[3]);
      if (sel.t && !sel.pas) sel.pas = conPas ? 'ikea' : 'sin';
      if (sel.pas === 'ikea' && !conPas) sel.pas = 'sin';
      $('mk-otro').hidden = sel.t !== 'otro';
      K = mkDatos(sel); $('mk-op').hidden = !K; $('mk-otras').hidden = !K;
      if ($('mr-ver')) $('mr-ver').closest('.ops').hidden = !K && sel.t !== 'otro';
      if (!K) { $('mk-props').innerHTML = ''; return; }
      $('mk-or').hidden = K.cuadrado || sel.t === 'otro';
      $('mk-o').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === K.o)));
      $('mk-pas').querySelectorAll('button').forEach(b => { b.hidden = b.dataset.v === 'ikea' && !conPas; b.setAttribute('aria-pressed', String(b.dataset.v === K.pas)); });
      $('mk-txt').textContent = K.pas === 'ikea' ? tx(`Hoja de acuarela de ${nCm(K.W)} × ${nCm(K.H)} cm: se ve por la ventana del paspartú de IKEA (${K.v[0]} × ${K.v[1]} cm) y entra ${MK_SOLAPE} cm por debajo para sujetarla. Es lo más fácil: el paspartú viene con el marco.`, `A ${nCm(K.W)} × ${nCm(K.H)} cm watercolour sheet: it shows through the IKEA mat’s window (${K.v[0]} × ${K.v[1]} cm) and goes ${MK_SOLAPE} cm under it to hold it. The easiest way: the mat comes with the frame.`)
        : K.pas === 'sin' ? tx(`Hoja de ${nCm(K.W)} × ${nCm(K.H)} cm, lo que mide el marco por dentro. El borde blanco del papel (${nCm(K.aire)} cm) hace de paspartú.`, `A ${nCm(K.W)} × ${nCm(K.H)} cm sheet, the size of the frame inside. The white edge of the paper (${nCm(K.aire)} cm) acts as the mat.`)
        : tx(`Hoja de ${nCm(K.W)} × ${nCm(K.H)} cm, con un paspartú de 6 cm que hay que cortar o encargar (de ${nCm(K.w)} × ${nCm(K.h)} cm por fuera).`, `A ${nCm(K.W)} × ${nCm(K.H)} cm sheet, with a 6 cm mat to cut or order (${nCm(K.w)} × ${nCm(K.h)} cm outside).`);
      P = propuestasMarco(pat, K);
      // 7.2 · Los dibujos de las otras obras se hacen al abrir «Ajustar» (con muchas piezas tardan)
      if (modo === 'proyecto') { const aj = $('aj-obra'); if (previo || !(aj && aj.open)) { $('mk-props').innerHTML = ''; return; } }
      const actual = o.mk && mkDatos(o.mk);
      $('mk-props').innerHTML = P.length ? P.map((q, i) => {
        const S = obraSVG(pat, q.G, true, { suf: 'mk' + i }), G = q.G, rep = !sl && G.sim ? tx(` · ${nCm(G.cols)} × ${nCm(G.filas)} repeticiones`, ` · ${nCm(G.cols)} × ${nCm(G.filas)} repeats`) : '';
        const usada = actual && actual.t === K.t && actual.pas === K.pas && actual.o === K.o && o.forma === q.ex.forma && o.rot === q.ex.rot && +o.n === +q.ex.n && Math.abs(+o.w - K.W) < 0.06 && Math.abs(+o.h - K.H) < 0.06;
        return `<li><img class="ob-mini" alt="${esc(q.nombre)}" src="${obraDato(S, false, true)}"><div><b>${esc(q.nombre)}</b><span>${esc(tamBi(pat, G.R) + rep)}</span><button data-i="${i}"${usada ? ' aria-pressed="true"' : ''}>${esc(usada ? tx('Es la que tienes', 'It’s the one you have') : tx('Usar esta', 'Use this one'))}</button></div></li>`;
      }).join('') : `<li>${esc(tx('Con este marco no sale ninguna obra: elige uno mayor o quita el paspartú.', 'No work fits this frame: choose a bigger one or drop the mat.'))}</li>`;
    };
    // 7.2 · En Empezar, el marco vale en cuanto se elige (antes, solo al tocar «Usar esta»): la hoja y el aire salen de él y se conservan la
    // forma, la cenefa y, si las has elegido tú, las repeticiones
    const aplicar = () => {
      if (modo !== 'proyecto' || !K) return; const q = P.find(x => x.ex.forma === o.forma && x.ex.rot === o.rot) || P[0]; if (!q) return;
      Object.assign(o, { p: 'medida', o: 'v', w: K.W, h: K.H, aire: K.aire, mk: K.mk, medio: true }); delete o.r;
      if (!sl) { const G = o.nMano && obraGeo(pat); if (!G || !G.ok || G.falta) o.n = q.ex.n; }
      guardar(); for (const [id, k] of [['ob-w', 'w'], ['ob-h', 'h'], ['ob-aire', 'aire'], ['ob-n', 'n']]) ponerCampo(id, o[k]);
      if (repintarEmpezar) repintarEmpezar(); pintarMk();
    };
    verPropuestas = modo === 'proyecto' ? () => pintarMk() : null;
    const elegir = (k, v) => { sel[k] = v; if (k === 't') { delete sel.pas; if (v !== 'otro') delete sel.o; } guardar(); pintarMk(true); aplicar(); };
    GR.forEach(g => { $(g).onclick = e => { const b = e.target.closest('button'); if (b) elegir('t', b.dataset.v); }; });
    $('mk-o').onclick = e => { const b = e.target.closest('button'); if (b) elegir('o', b.dataset.v); };
    $('mk-pas').onclick = e => { const b = e.target.closest('button'); if (b) elegir('pas', b.dataset.v); };
    ['mr-w', 'mr-h'].forEach(id => { $(id).oninput = () => { sel.w = num('mr-w'); sel.h = num('mr-h'); guardar(); pintarMk(true); aplicar(); }; });
    // Usar una propuesta (o un patrón de la lista): la obra toma la hoja, el aire, la forma y las repeticiones, y se vuelve a pintar la página
    const usar = (pid, ex) => {
      const q = PP(pid); q.obra = Object.assign({}, OBRA_DEF, q.obra || {}, ex, { mkSel: Object.assign({}, sel) }); delete q.obra.r; q.plan = 'obra'; guardar();
      if (pid !== pat.id) { location.hash = '#e/' + pid + '/proyecto'; return; }
      if (modo === 'proyecto') verEstrella(pat, 'proyecto'); else { obra(pat, modo); if (modo === 'obra') { pestanas(modo, pat); plegar(modo); } }   // 3.41: la obra se vuelve a pintar entera: sus pestañas también
      const v = $('ob-vista'); if (v && v.scrollIntoView) v.scrollIntoView({ block: 'nearest' });
      if ($('mk-msg')) $('mk-msg').textContent = tx('Hecho: la obra ya tiene esas medidas.', 'Done: the work now has those measurements.');
    };
    $('mk-props').onclick = e => { const b = e.target.closest('button[data-i]'); if (b && P[+b.dataset.i]) usar(pat.id, P[+b.dataset.i].ex); };
    if ($('mr-ver')) $('mr-ver').onclick = () => {
      const t = $('mr-txt'), ul = $('mr-lista'); ul.innerHTML = ''; t.hidden = false;
      if (sel.t === 'otro') { sel.w = num('mr-w'); sel.h = num('mr-h'); pintarMk(); }
      if (!K) { t.textContent = sel.t === 'otro' ? 'Escribe el ancho y el alto del marco por dentro, en centímetros (de 17 a 205).' : tx('Elige primero el marco.', 'Choose the frame first.'); return; }
      const L = ajustesMarco(K.W, K.H, K.aire);
      if (!L.length) { t.textContent = tx(`Con una hoja de ${nCm(K.W)} × ${nCm(K.H)} cm no sale ningún patrón con la pieza entre 3 y 7,5 cm.`, `With a ${nCm(K.W)} × ${nCm(K.H)} cm sheet no pattern comes out with a piece between 3 and 7.5 cm.`); return; }
      t.textContent = tx(`La hoja ha de medir ${nCm(K.W)} × ${nCm(K.H)} cm. De los que mejor llenan el hueco a los que menos:`, `The sheet should measure ${nCm(K.W)} × ${nCm(K.H)} cm. From the best fit to the worst:`);
      ul.innerHTML = L.map((c, i) => `<li><b>${esc(c.pat.nombre)}</b> <span>${esc(tx(`${COL.sinRadio ? 'lado corto de la pieza' : 'pieza de radio'} ${nCm(c.lado)} cm, ${c.n} repeticiones${c.sobra < 0.05 ? ', sin sobrante' : `, sobran ${nCm(c.sobra)} cm de aire`}`, `${COL.sinRadio ? 'short side of the piece' : 'piece radius'} ${nCm(c.lado)} cm, ${c.n} repetitions${c.sobra < 0.05 ? ', nothing left over' : `, ${nCm(c.sobra)} cm of extra margin`}`))}</span> <button data-i="${i}">${esc(tx('Usar este patrón', 'Use this pattern'))}</button></li>`).join('');
      ul.onclick = e => { const b = e.target.closest('button[data-i]'); if (!b) return; const c = L[+b.dataset.i];
        usar(c.pat.id, { p: 'medida', w: K.W, h: K.H, aire: K.aire, marco: 'cinta', corte: 'simetrico', centro: 'pieza', n: c.n, medio: true, forma: 'rect', rot: 'no', hojas: 1, hoja: 0, mk: K.mk }); };
    };
    pintarMk();
  }
  // 3.42 · Hoja de práctica: la pieza terminada en pequeño (cabe en 8 cm) y, al lado, el mismo hueco con el centro y el borde
  function hojaPractica(pat) {
    const R = 3.8 / (pat.vista || 1), ps = pat.pasos || [];
    const en = (cx, cy) => [p => cx + p.x * R, p => cy - p.y * R];
    return TERMINAR.practica({ titulo: `${pat.nombre} · ${COL.credito(pat)}`, medida: tamTxt(pat, R),
      modelo: (doc, cx, cy) => { const [X, Y] = en(cx, cy); ps.forEach(p => (p.tinta || []).forEach(e => DIBUJO.poner(doc, e, X, Y, R, 0.1, 0.3))); },
      guia: (doc, cx, cy) => { const [X, Y] = en(cx, cy); if (pat.borde) CARAS.segsDe(pat.borde).forEach(([a, b]) => doc.linea(X(a), Y(a), X(b), Y(b), 0.75, 0.15, [1.5, 1.5])); } });
  }
  function practicaCinta(pat, cinta, ancho) {
    const R = 3.8;
    const medida = medidaCinta(ancho, R);
    return TERMINAR.practica({
      titulo: `${pat.nombre} · Cinta entrelazada`,
      instrucciones: tx(`A la izquierda, el modelo. A la derecha, repasa las guías grises y deja un hueco donde pasa la cinta de abajo. Ancho en esta hoja: ${medida}.`,
        `On the left, the model. On the right, trace the grey guides and leave a gap where the band passes underneath. Width on this sheet: ${medida}.`),
      modelo: (doc, cx, cy) => cintaEnPapel(doc, cinta, ancho, { cx, cy, R }),
      guia: (doc, cx, cy) => cintaEnPapel(doc, cinta, ancho, { cx, cy, R }, false)
    });
  }
  // 3.42 · «Mi obra, paso a paso»: los doce pasos de una obra terminada, con lo que suele tardar cada uno en esta obra
  const CAMINO = [
    ['marco', 'Elige el marco y la obra', 'Choose the frame and the work', SENC ? 'En «Empezar»: el marco, la hoja y el corte.' : 'En «Empezar › Decidir»: el marco, la hoja y el corte.', SENC ? 'In «Start»: the frame, the sheet and the cut.' : 'In «Start › Decide»: the frame, the sheet and the cut.', ['proyecto', 'diseno']],
    ['compra', 'Compra lo que necesitas', 'Buy what you need', 'La lista está debajo; compártela.', 'The list is below; share it.', null],
    ['practica', 'Practica en papel barato', 'Practise on cheap paper', SENC ? '«Hoja de práctica», en «Pasar al papel», «Más» › «Plantilla»: tres intentos pequeños.' : '«Hoja de práctica» en «Calcar › Plantilla»: tres intentos pequeños.', SENC ? '«Practice sheet», in «Move to paper», «More» › «Template»: three small tries.' : '«Practice sheet» in «Trace › Template»: three small tries.', ['papel', 'plantilla']],
    ['trazar', 'Traza a lápiz en la hoja buena', 'Draw in pencil on the good sheet', SENC ? 'Con regla y compás («Trazar») o calcando la plantilla («Pasar al papel»).' : 'Con regla y compás («Trazar») o calcando la plantilla («Calcar»).', SENC ? 'With ruler and compass («Draw») or tracing the template («Move to paper»).' : 'With ruler and compass («Draw») or tracing the template («Trace»).', ['trazar']],
    ['control', 'Comprueba que el dibujo cierra', 'Check that the drawing closes', SENC ? '«Medidas de control», en «Empezar», «Más» › «Medidas», antes de entintar.' : '«Medidas de control», en «Empezar › Medidas», antes de entintar.', SENC ? '«Control measurements», in «Start», «More» › «Measurements», before inking.' : '«Control measurements», in «Start › Measurements», before inking.', ['proyecto', 'medidas']],
    ['tinta', 'Entinta y deja secar', 'Ink it and let it dry', 'Rotulador pigmentado o plumilla; una hora de secado.', 'Pigment pen or dip pen; one hour to dry.', null],
    ['limpiar', 'Quita el lápiz', 'Remove the pencil', 'Goma moldeable, a toques y sin frotar.', 'Kneaded eraser, dabbing, without rubbing.', null],
    ['pintar', 'Pinta por tandas, de claro a oscuro', 'Paint in rounds, light to dark', SENC ? 'Las tandas están en «Pintar», «Más» › «Acuarela».' : 'Las tandas están en «Pintar › Acuarela».', SENC ? 'The rounds are in «Paint», «More» › «Watercolour».' : 'The rounds are in «Paint › Watercolour».', ['colorear', 'plan']],
    ['aplanar', 'Aplana y deja secar un día', 'Flatten it and let it dry for a day', 'Bajo peso, entre papeles secantes.', 'Under weight, between blotting papers.', null],
    ['firmar', 'Firma y pon tu sello', 'Sign it and add your seal', 'A lápiz, abajo a la derecha dentro de la ventana del paspartú; el sello en seco, si lo usas, en la esquina.', 'In pencil, bottom right inside the mat window; the embossed seal, if you use one, in the corner.', null],
    ['cartela', 'Imprime la cartela', 'Print the label', SENC ? '«Cartela de la obra», en «Más» › «Exportar».' : '«Cartela de la obra», en «Exportar».', SENC ? '«Label for the work», in «More» › «Export».' : '«Label for the work», in «Export».', ['obra', 'exportar']],
    ['enmarcar', 'Enmarca, cuelga y hazle una foto', 'Frame it, hang it and take a photo', 'Bisagras de papel japonés, nunca celo; la foto, en «Tu dibujo en fotos».', 'Japanese paper hinges, never sticky tape; the photo, in «Your drawing in photos».', ['obra', 'exponer']]
  ];
  // 8.1 · En inglés, los nombres de las acuarelas de la lista de material («≈ Siena tostada, con poca agua») también se traducen
  const nomEn = n => { const m = /^(≈ )?(.*)$/.exec(String(n)); return (m[1] || '') + (typeof INGLES !== 'undefined' && INGLES ? INGLES.t(m[2]) : m[2]); };
  const durTxt = m => { m = m > 180 ? Math.round(m / 30) * 30 : Math.max(5, Math.round(m / 5) * 5); const h = Math.floor(m / 60), r = m % 60; return '≈ ' + (h ? `${h} h` + (r ? ` ${r} min` : '') : `${r} min`); };
  function irA(pat, et, pest) {
    const CL = { colorear: 'pestPintar', papel: 'pestPapel', obra: 'pestObra' };
    if (pest && CL[et]) { EST[CL[et]] = pest; guardar(); }
    if (et === 'obra' && pest) { const b = $('pp-t-' + pest); if (b) { b.click(); b.focus(); return; } }
    location.replace('#e/' + pat.id + '/' + et);
  }
  function caminoObra(pat, G) {
    if (!$('cm-lista')) { if ($('mt-cuerpo')) materialesObra(pat, G); return; }   // 6.0
    const st = PP(pat.id), hecho = st.camino = st.camino || {}, sl = suelto(pat);
    // Cuánto trabajo es: piezas de la obra (las cortadas, media) × huecos de cada pieza
    let piezas = 1; if (!sl) { try { const N = obraPiezas(pat, G); piezas = Math.max(1, N.enteras + N.cortadas / 2); } catch (e) { } }
    let huecos = 8; try { huecos = Math.max(1, CARAS.calcular(pat).caras.length); } catch (e) { }
    const F = piezas * huecos * (G.hojas || 1);
    const MIN = { marco: 10, compra: 0, practica: 45, trazar: 20 + piezas * 4 * (G.hojas || 1), control: 10, tinta: 15 + F * 0.35, limpiar: 10, pintar: 20 + F * 0.6, aplanar: 0, firmar: 5, cartela: 10, enmarcar: 20 };
    const n = CAMINO.filter(c => hecho[c[0]]).length;
    $('cm-prog').textContent = n === CAMINO.length ? tx('¡Obra terminada! Los doce pasos hechos.', 'Work finished! All twelve steps done.') : tx(`${n} de ${CAMINO.length} pasos hechos · el trabajo de mesa de esta obra: ${durTxt(Object.values(MIN).reduce((a, b) => a + b, 0))}, en varias sesiones`, `${n} of ${CAMINO.length} steps done · the hands-on work for this work: ${durTxt(Object.values(MIN).reduce((a, b) => a + b, 0))}, over several sessions`);
    $('cm-barra').max = CAMINO.length; $('cm-barra').value = n;
    const sig = CAMINO.findIndex(c => !hecho[c[0]]);
    const fases = { marco: tx('Preparación', 'Preparation'), trazar: tx('Dibujo y color', 'Drawing and colour'), aplanar: tx('Acabado y montaje', 'Finishing and framing') };
    $('cm-lista').innerHTML = CAMINO.map(([k, es, en, des, desEn, ir], i) => { const si = !!hecho[k], m = MIN[k], extra = k === 'aplanar' ? tx('1 día', '1 day') : k === 'tinta' ? durTxt(m) + tx(' + 1 h de secado', ' + 1 h to dry') : m ? durTxt(m) : '';
      const texto = tx(des, desEn);
      return `<li class="cm-paso${si ? ' hecho' : ''}${i === sig ? ' ahora' : ''}">${fases[k] ? `<span class="cm-fase">${fases[k]}</span>` : ''}<label class="fila"><input type="checkbox" data-cm="${k}"${si ? ' checked' : ''}> <span><b>${esc(tx(es, en))}</b>${i === sig ? ` <span class="cm-ahora">${tx('· ahora', '· now')}</span>` : ''}${si ? `<span class="sr-only"> (${tx('hecho', 'done')})</span>` : ''}<span class="muted cm-desc">${esc(texto)}</span>${extra ? `<span class="cm-tiempo">${esc(extra)}</span>` : ''}</span></label>${ir ? `<button type="button" class="cm-ir" data-ir="${i}" aria-label="${esc(tx('Ir a: ', 'Go to: ') + tx(es, en))}">${tx('Ir', 'Go')} ›</button>` : ''}</li>`; }).join('');
    // 5.5 · Abierto solo el paso que toca; los demás, en una línea (los hechos con ✓). «Ver todos los pasos con detalle» los abre todos
    { const b = $('cm-todo'), todo = !!EST.cmTodo; $('cm-lista').classList.toggle('todo', todo); b.setAttribute('aria-pressed', todo); b.textContent = todo ? tx('Ver solo el paso que toca', 'Show only the current step') : tx('Ver todos los pasos con detalle', 'Show every step in full');
      b.onclick = () => { EST.cmTodo = !EST.cmTodo; guardar(); caminoObra(pat, G); $('cm-todo').focus(); }; }
    $('cm-lista').onchange = e => { const c = e.target.closest('[data-cm]'); if (!c) return; if (c.checked) hecho[c.dataset.cm] = new Date().toISOString().slice(0, 10); else delete hecho[c.dataset.cm]; guardar(); caminoObra(pat, G); const v = $('cm-lista').querySelector(`[data-cm="${c.dataset.cm}"]`); if (v) v.focus(); };
    $('cm-lista').onclick = e => {
      const b = e.target.closest('[data-ir]');
      if (!b) return;
      const [k, , , , , ir] = CAMINO[+b.dataset.ir];
      if (ir[0] === 'proyecto') abrirPlanObra(pat, ir[1]);
      else irA(pat, ir[0], ir[1]);
    };
    materialesObra(pat, G);
  }
  // 3.42 · Lo que hay que comprar para esta obra, en grupos; también como texto para compartir
  function materialesObra(pat, G) {
    const st = PP(pat.id), { P } = obraFilas(pat, G), K = P && P.K, lado = Math.max(G.W, G.H);
    const hoja = G.o && G.o.p !== 'medida' ? (OBRA_TAM.find(q => q[0] === G.o.p) || [])[3] : '';
    const compra = OBRA_TAM.filter(q => q[1] && ((q[1] >= G.W - 0.01 && q[2] >= G.H - 0.01) || (q[2] >= G.W - 0.01 && q[1] >= G.H - 0.01))).sort((a, b) => a[1] * a[2] - b[1] * b[2])[0];
    const ley = leyenda(st.colores || {}), mez = (() => { try { return mezclaDe(pat, st); } catch (e) { return null; } })(), pint = DIBUJO.pinturasDe(st, EST);
    const radioGrande = G.R * (pat.vista || 1) > 12;
    const grupos = [
      [tx('Papel y marco', 'Paper and frame'), [
        tx(`Papel de acuarela de 300 g/m², 100 % algodón y grano fino: una hoja de ${nCm(G.W)} × ${nCm(G.H)} cm${hoja ? ` (${hoja})` : compra ? ` (córtala de una «${compra[3]}»)` : ' (de un pliego mayor)'}${G.hojas > 1 ? `, ${G.hojas} hojas` : ''}, y algo más para probar colores.`, `Watercolour paper, 300 gsm, 100 % cotton, hot-pressed: a ${nCm(G.W)} × ${nCm(G.H)} cm sheet${hoja ? ` (${hoja})` : compra ? ` (cut from a «${compra[3]}»)` : ' (from a larger sheet)'}${G.hojas > 1 ? `, ${G.hojas} sheets` : ''}, plus some to test colours.`),
        K ? tx(`El marco: ${mkNombre(K)}${G.hojas > 1 ? ` (${G.hojas})` : ''}.`, `The frame: ${mkNombre(K)}${G.hojas > 1 ? ` (${G.hojas})` : ''}.`) : P && P.tienda ? tx(`Un marco de ${P.tienda[0]} × ${P.tienda[1]} cm y un paspartú con ventana de ${nCm(P.vw)} × ${nCm(P.vh)} cm.`, `A ${P.tienda[0]} × ${P.tienda[1]} cm frame and a mat with a ${nCm(P.vw)} × ${nCm(P.vh)} cm window.`) : tx('Un marco a medida (las medidas, en «Exponer › Presentarla»).', 'A made-to-measure frame (sizes in «Display › Present it»).'),
        tx('Papel para la hoja de práctica (vale el de impresora).', 'Paper for the practice sheet (printer paper will do).')]],
      [tx('Para trazar', 'To draw'), [
        tx('Lápices 2H (construcción) y HB, y sacapuntas.', '2H (construction) and HB pencils, and a sharpener.'),
        radioGrande ? tx('Compás con alargadera o compás de barra: hay circunferencias de más de 12 cm de radio.', 'Compass with an extension bar or a beam compass: some circles are over 12 cm in radius.') : tx('Compás con bigotera (que no se abra solo).', 'A screw-adjust compass (so it does not slip open).'),
        lado > 30 ? tx(`Regla de 60 cm y escuadra y cartabón (la hoja mide ${nCm(lado)} cm de lado).`, `A 60 cm ruler and set squares (the sheet is ${nCm(lado)} cm on its long side).`) : tx('Regla de 30 cm y escuadra y cartabón.', 'A 30 cm ruler and set squares.'),
        tx('Cinta de carrocero (para sujetar la hoja y la plantilla) y goma moldeable.', 'Masking tape (to hold the sheet and the template) and a kneaded eraser.')]],
      [tx('Para entintar', 'To ink'), [
        G.R < 2.5 ? tx('Rotulador de tinta pigmentada resistente al agua de 0,1 y 0,3 mm (piezas pequeñas).', 'Waterproof pigment pens, 0.1 and 0.3 mm (small pieces).') : tx('Rotulador de tinta pigmentada resistente al agua de 0,3 y 0,5 mm, o plumilla y tinta china.', 'Waterproof pigment pens, 0.3 and 0.5 mm, or a dip pen and Indian ink.')]],
      [tx('Para pintar', 'To paint'), [
        pint ? tx(`Pinturas: ${pint}.`, `Paints: ${pint}.`) : ley.length ? tx(`Acuarelas de estos colores: ${ley.map(e => e.nombre).join(', ')}.`, `Watercolours in these colours: ${ley.map(e => nomEn(e.nombre)).join(', ')}.`) : tx('Acuarelas: elige antes los colores en «Pintar» y aquí saldrán.', 'Watercolours: choose the colours in «Paint» first and they will show here.'),
        mez && mez.length ? tx(`Mezcla que preparar: ${mez.map(e => `${e.nombre} ${ml(e.cm2 * 0.02 * 1.3)}`).join('; ')}.`, `Mix to prepare: ${mez.map(e => `${nomEn(e.nombre)} ${ml(e.cm2 * 0.02 * 1.3).replace(',', '.')}`).join('; ')}.`) : '',
        tx('Pinceles redondos n.º 2 y n.º 6, dos vasos de agua, paleta y papel de cocina.', 'Round brushes no. 2 and no. 6, two water jars, a palette and kitchen paper.')].filter(Boolean)],
      [tx('Para acabar', 'To finish'), [
        tx('Papel japonés o cinta de conservación para las bisagras (nunca celo).', 'Japanese paper or conservation tape for the hinges (never sticky tape).'),
        tx('Papel secante o de cocina y algo plano y pesado para aplanar.', 'Blotting or kitchen paper and something flat and heavy to flatten it.'),
        tx('Cartulina o papel de 200 g para la cartela.', '200 gsm card or paper for the label.')]]
    ];
    $('mt-cuerpo').innerHTML = grupos.map(([h, L]) => `<h3 class="mt-h">${esc(h)}</h3><ul class="ob-lista">${L.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('');
    const texto = `${tx('Para la obra', 'For the work')} «${pat.nombre}» (${nCm(G.W)} × ${nCm(G.H)} cm)\n\n` + grupos.map(([h, L]) => `${h}:\n` + L.map(x => '• ' + x).join('\n')).join('\n\n');
    $('mt-comp').onclick = async () => { $('mt-msg').textContent = await DIBUJO.compartirTexto(tx('Lo que necesitas', 'What you need'), texto); };
  }
  function resumenObra(G) {
    const res = $('ob-res');
    if (!res) return;
    const hoja = `${nCm(G.W)} × ${nCm(G.H)} cm`, mosaico = `${nCm(2 * G.hw)} × ${nCm(2 * G.hh)} cm`;
    res.textContent = G.ok ? tx(`Hoja de ${hoja} · mosaico de ${mosaico} · ${OBRA_MARCO[G.marco][0].toLowerCase()}`, `Sheet: ${hoja} · mosaic: ${mosaico} · ${enT(OBRA_MARCO[G.marco][0]).toLowerCase()}`) : '';
  }
  // 6.6 · Terminar con una pieza: la hoja es tu papel de «Empezar» (antes, la de la obra de partida: A3), sin cortar ni marco
  const geoEmpezar = pat => { const M = medidasPieza(pat); return { p: 'medida', o: 'v', w: M.w, h: M.h, aire: M.m, n: 0, corte: 'llenar', marco: 'nada', forma: 'rect', comp: 'panel', hojas: 1, hoja: 0, rot: 'no', medio: false, emp: 1 }; };
  function obra(pat, modo) {
    repintarEmpezar = modo === 'proyecto' ? () => pintar() : null;   // 7.1.2: la vista de la obra también cambia al elegir alicatado o lazo (antes, los botones no hacían nada)
    const st = PP(pat.id), o = obraSt(pat), sl = suelto(pat), pro = modo === 'proyecto', po = planObra(pat), cfg = pro || !po;
    const obraGeo = (p, extra) => !po && !pro ? OBRA_GEO(p, Object.assign(geoEmpezar(p), extra || {})) : OBRA_GEO(p, extra);
    obraSl = sl;
    const btn = (id, L, lab) => `<div class="ops" role="group" aria-label="${lab}" id="${id}">${L.map(([v, t]) => `<button data-v="${v}">${t}</button>`).join('')}</div>`;
    // 3.37 · «Tu marco»: se elige el marco de IKEA (o se escribe otro) y el paspartú, y la app calcula la hoja y propone varias obras
    const mkB = L => L.map(m => [m[0], m[0].replace('x', ' × ')]);
    const MK = `          <section class="tarj" id="mr-tarj"><h2 style="margin-top:0">🖼 ${tx('Tu marco', 'Your frame')}</h2>
            <p class="muted" style="margin:0 0 8px">${tx('La medida del nombre del marco de IKEA, en cm: lo que cabe por dentro sin paspartú. La app calcula la hoja.', 'The size in the IKEA frame’s name, in cm: what fits inside without the mat. The app works out the sheet.')}</p>
            <p style="margin:0 0 4px">${tx('Rectangulares', 'Rectangular')}</p>${btn('mk-t', mkB(MARCOS_IKEA.slice(0, 7)), tx('Marcos rectangulares', 'Rectangular frames'))}
            <p style="margin:12px 0 4px">${tx('Cuadrados', 'Square')}</p>${btn('mk-t2', mkB(MARCOS_IKEA.slice(7, 11)), tx('Marcos cuadrados', 'Square frames'))}
            <p style="margin:12px 0 4px">${tx('De varias fotos (sin su paspartú) u otro', 'Multi-photo (without their mat) or another')}</p>${btn('mk-t3', [...mkB(MARCOS_IKEA.slice(11)), ['otro', tx('Otro marco', 'Another frame')]], tx('Otros marcos', 'Other frames'))}
            <div class="ob-dos mt" id="mk-otro" hidden><label class="campo"><span>${tx('Marco por dentro: ancho (cm)', 'Frame inside: width (cm)')}</span><input type="number" id="mr-w" inputmode="decimal" min="17" max="205" step="0.5"></label><label class="campo"><span>${tx('Marco por dentro: alto (cm)', 'Frame inside: height (cm)')}</span><input type="number" id="mr-h" inputmode="decimal" min="17" max="205" step="0.5"></label></div>
            <div id="mk-op" hidden>
              <div id="mk-or"><p style="margin:12px 0 4px">${tx('Cómo lo cuelgas', 'How you hang it')}</p>${btn('mk-o', [['v', tx('Vertical', 'Portrait')], ['h', tx('Horizontal', 'Landscape')]], tx('Cómo lo cuelgas', 'How you hang it'))}</div>
              <p style="margin:12px 0 4px">${tx('Paspartú', 'Mat')}</p>${btn('mk-pas', [['ikea', tx('El que trae el marco', 'The one it comes with')], ['sin', tx('Sin paspartú', 'No mat')], ['propio', tx('Uno a medida de 6 cm', 'A custom 6 cm one')]], tx('Paspartú', 'Mat'))}
              <p id="mk-txt" style="margin:8px 0 0"></p>
            </div>
            <div id="mk-otras" hidden><h3 style="margin:14px 0 6px;font-size:1rem">${pro ? tx('Otras obras para este marco', 'Other works for this frame') : tx('Elige tu obra', 'Choose your work')}</h3>
              <ul class="mk-props" id="mk-props"></ul>
              <p class="muted" id="mk-msg" role="status" style="margin:6px 0 0"></p>
            </div>
            ${sl ? '' : `<div class="ops mt"><button id="mr-ver">${tx('Ver qué patrones de la colección llenan mejor este marco', 'See which patterns in the collection fill this frame best')}</button></div>
            <p id="mr-txt" role="status" style="margin:8px 0 0" hidden></p><ol class="ob-lista" id="mr-lista"></ol>`}
          </section>
`;
    const CFG = `          <section class="tarj"><h2 style="margin-top:0">${pro ? tx('Hoja de la obra', 'Artwork sheet') : tx('Hoja de la propuesta', 'Proposed sheet')}</h2>
            <p class="muted" style="margin:0 0 8px">Para colgarla, el patrón no se corta donde acaba el papel: se decide dónde se corta, se cierra con un marco y se deja aire alrededor. Los tamaños «Hoja» y «Pliego» son de blocs y pliegos de acuarela; los de «Marco», de marcos de tienda.</p>
            ${btn('ob-p', OBRA_TAM.map(t => [t[0], t[3]]), 'Tamaño de la hoja')}
            <div class="mt" id="ob-or">${btn('ob-o', [['v', 'Vertical'], ['h', 'Horizontal']], 'Orientación')}</div>
            <div class="ob-dos mt" id="ob-med" hidden><label class="campo"><span>Ancho (cm)</span><input type="number" id="ob-w" inputmode="decimal" min="10" max="200" step="0.5"></label><label class="campo"><span>Alto (cm)</span><input type="number" id="ob-h" inputmode="decimal" min="10" max="200" step="0.5"></label></div>
            <label class="campo mt"><span>Aire hasta el borde de la hoja</span><select id="ob-aire">${[...Array(41).keys()].map(k => k / 2).map(v => `<option value="${v}">${String(v).replace('.', ',')} cm</option>`).join('')}</select></label>
            <p class="muted" style="margin:6px 0 0">Deja al menos 2,5 cm: la cinta de carrocero tapa unos 2 cm y el paspartú tiene que montar sobre el papel.</p>
          </section>
          ${sl ? '' : `<section class="tarj" id="fo-tarj"><h2 style="margin-top:0">${tx('Formato y composición', 'Format and composition')}</h2>
            <p class="muted" style="margin:0 0 8px">${tx('El mosaico puede cortarse en rectángulo, en cuadrado, en círculo (tondo), en octógono, en rombo, en triángulo, en hexágono, en dodecágono, en estrella de ocho o en arco (de medio punto, apuntado o de herradura). Con esas formas, el marco sigue la forma.', 'The mosaic can be cut as a rectangle, a square, a circle (tondo), an octagon, a rhombus, a triangle, a hexagon, a dodecagon, an eight-pointed star or an arch (round, pointed or horseshoe). With those shapes, the frame follows the shape.')}</p>
            ${btn('ob-forma', Object.entries(OBRA_FORMA).map(([v, n]) => [v, tx(n, { rect: 'Rectangle', cuadrado: 'Square', tondo: 'Tondo', octogono: 'Octagon', arco: 'Round arch', rombo: 'Rhombus', triangulo: 'Triangle', hexagono: 'Hexagon', dodecagono: 'Dodecagon', estrella8: 'Eight-pointed star', apuntado: 'Pointed arch', herradura: 'Horseshoe arch' }[v])]), tx('Forma del corte', 'Shape of the cut'))}
            <div id="fo-recta"><p style="margin:12px 0 4px">${tx('Composición', 'Composition')}</p>${btn('ob-comp', [['panel', tx('Panel', 'Panel')], ['zocalo', tx('Zócalo con almenillas', 'Dado with stepped merlons')]], tx('Composición', 'Composition'))}
            <p style="margin:12px 0 4px">${tx('Hojas', 'Sheets')}</p>${btn('ob-hojas', [['1', tx('Una', 'One')], ['2', tx('Díptico', 'Diptych')], ['3', tx('Tríptico', 'Triptych')]], tx('Hojas', 'Sheets'))}
            <div id="fo-hoja" hidden><p style="margin:12px 0 4px">${tx('La hoja que estás haciendo', 'The sheet you are making')}</p>${btn('ob-hoja', [['0', '1'], ['1', '2'], ['2', '3']], tx('La hoja que estás haciendo', 'The sheet you are making'))}</div></div>
            <p id="fo-txt" style="margin:8px 0 0"></p>
          </section>
          <section class="tarj"><h2 style="margin-top:0">Dónde se corta el patrón</h2>
            <p class="muted" style="margin:0 0 8px">En los zócalos, el alicatado no se corta al azar: se corta por un eje de simetría, de modo que los bordes opuestos quedan iguales, y se cierra con una cinta o una cenefa.</p>
            <p style="margin:0 0 4px" id="ob-c-l">El corte</p>${btn('ob-corte', [['simetrico', 'Por los centros (bordes iguales)'], ['llenar', 'Llenar el hueco']], 'El corte')}
            <p style="margin:12px 0 4px">En el centro de la hoja</p>${btn('ob-centro', [['pieza', 'Una pieza'], ['entre', 'Entre dos piezas']], 'En el centro de la hoja')}
            <label class="campo mt"><span>Repeticiones a lo ancho</span><select id="ob-n">${[...Array(po ? 40 : 41).keys()].map(k => po ? k + 1 : k).map(k => `<option value="${k}">${k === 0 ? '0 · la pieza de «Empezar»' : k}</option>`).join('')}</select></label>
            <label class="fila mt"><input type="checkbox" id="ob-medio"> Ajustar la pieza a una medida cómoda (medios centímetros)</label>
            <label class="campo mt" id="ob-r-f" hidden><span>${COL.sinRadio ? 'Lado corto de la pieza (cm)' : 'Radio de la pieza (cm)'}</span><input type="number" id="ob-r" inputmode="decimal" min="0.5" max="60" step="0.1"></label>
            <p id="ob-txt" style="margin:8px 0 0"></p>
          </section>`}
          <section class="tarj"><h2 style="margin-top:0">El marco</h2>
            ${btn('ob-marco', Object.entries(OBRA_MARCO).map(([v, [t]]) => [v, t]), 'El marco')}
            <p class="muted" id="ob-marco-txt" style="margin:8px 0 0"></p>
          </section>
          <section class="tarj" id="ro-tarj"><h2 style="margin-top:0">${tx('Banda para rotular', 'Lettering band')}</h2>
            <p class="muted" style="margin:0 0 8px">${tx('Un espacio reservado, del ancho del marco, para un título o un lema escrito a plumilla. La plantilla lleva los renglones; en la obra se trazan a lápiz muy suave y se borran al acabar.', 'A reserved space, as wide as the frame, for a title or a motto written with a dip pen. The template carries the guidelines; on the work they are drawn very lightly in pencil and rubbed out at the end.')}</p>
            ${btn('ob-rot', [['no', tx('Sin banda', 'No band')], ['abajo', tx('Debajo', 'Below')], ['arriba', tx('Encima', 'Above')]], tx('Banda para rotular', 'Lettering band'))}
            <div id="ro-op" hidden>
              <label class="campo mt"><span>${tx('Alto de la banda (cm)', 'Height of the band (cm)')}</span><input type="number" id="ob-roth" inputmode="decimal" min="1.5" max="12" step="0.5"></label>
              <p style="margin:12px 0 4px">${tx('Renglones', 'Guidelines')}</p>${btn('ob-pauta', [['inglesa', tx('Inglesa (55°)', 'Copperplate (55°)')], ['recta', tx('Recta', 'Upright')]], tx('Renglones', 'Guidelines'))}
              <label class="campo mt"><span>${tx('Texto (para verlo en la vista)', 'Text (to see it in the view)')}</span><input type="text" id="ob-rottxt" autocomplete="off" maxlength="80"></label>
              <p class="muted" id="ro-txt" style="margin:8px 0 0"></p>
            </div>
            <p class="muted" id="ro-no" style="margin:8px 0 0" hidden>${tx('La banda para rotular va con el rectángulo y el cuadrado.', 'The lettering band goes with the rectangle and the square.')}</p>
          </section>`;
    // 3.24 · Para decidir antes de empezar y no equivocarse al dibujar: la obra colgada, las medidas de control y la prueba de valores
    const VER = `          <section class="tarj" id="pa-tarj"><h2 style="margin-top:0">${tx('Verla colgada', 'See it hung')}</h2>
            <div id="pa-vista"></div>
            <ul class="ob-lista mt" id="pa-txt"></ul>
            <p style="margin:12px 0 4px">${tx('Comparar con otra hoja', 'Compare with another sheet')}</p>${btn('ob-cmp', [['', tx('No comparar', 'Do not compare')], ...OBRA_TAM.filter(t => t[0] !== 'medida').map(t => [t[0], t[3]])], tx('Comparar con otra hoja', 'Compare with another sheet'))}
          </section>
          <section class="tarj" id="co-tarj"><h2 style="margin-top:0">${tx('Medidas de control', 'Control measurements')}</h2>
            <p class="muted" style="margin:0 0 8px">${tx('En una hoja grande, el error de cada pieza se suma a la siguiente. Con estas medidas se comprueba, antes de entintar, que el dibujo cierra.', 'On a large sheet, the error of each piece adds to the next. These measurements let you check, before inking, that the drawing closes.')}</p>
            <div id="co-cuerpo"></div>
          </section>`;
    const VAL = `          <section class="tarj" id="va-tarj"><h2 style="margin-top:0">${tx('Prueba de valores', 'Value check')}</h2>
            <p class="muted" style="margin:0 0 8px">${tx('Si el dibujo se entiende en grises, se entenderá de lejos y con cualquier luz: el claro y el oscuro mandan más que el color.', 'If the design reads in greys, it will read from a distance and in any light: light and dark matter more than hue.')}</p>
            <div id="va-cuerpo"></div>
          </section>`;
    const RES = `          <section class="tarj"><h2 style="margin-top:0">Tu obra</h2><p id="ob-res" style="margin:0"></p>
            <div class="ops mt"><button id="ob-editar">${tx('Diseño: marco, hoja y corte ›', 'Design: frame, sheet and cut ›')}</button><button id="ob-medidas">${tx('Medidas ›', 'Measurements ›')}</button></div>
            <p class="muted" style="margin:6px 0 0">${tx('Se cambian en «Empezar».', 'You change them in «Start».')}</p></section>`;
    const PUENTE = `          <section class="tarj" id="ob-propuesta" aria-label="${tx('Propuesta de cuadro', 'Artwork proposal')}">
            <p style="margin:0 0 8px"><strong>${tx('Propuesta de cuadro', 'Artwork proposal')}</strong><br>${tx('Esta vista tiene su propia hoja. Tu papel de práctica conserva sus medidas.', 'This preview has its own sheet. Your practice paper keeps its measurements.')}</p>
            <div class="ops"><button class="prim" id="ob-plan">${tx('Planificar el cuadro en «Empezar»', 'Plan the artwork in «Start»')}</button></div></section>`;
    const PASOS = `          <section class="tarj"><h2 style="margin-top:0">Cómo se hace esta obra</h2><ul class="ob-lista" id="ob-pasos"></ul>
            <div class="ops mt"><button class="prim" id="ob-sig">Siguiente: trazar ›</button></div></section>
          <section class="tarj" id="fin-tarj"><h2 style="margin-top:0">${tx('Imprimirla directamente', 'Print it directly')}</h2>
            <p class="muted" style="margin:0 0 8px">${tx('Si no la vas a dibujar a mano: las líneas de la obra a tamaño real, listas para pintar a la acuarela, sin título, sin regla y sin pie. Imprímela al 100 % en una hoja de su medida. Si quieres que la línea casi desaparezca bajo la acuarela, elige «Gris suave».', 'If you are not drawing it by hand: the lines of the work at full size, ready to paint in watercolour, with no title, ruler or footer. Print it at 100 % on a sheet of its size. If you want the line to almost vanish under the watercolour, choose «Soft grey».')}</p>
            <div class="ops"><button id="ob-fin">🖼 ${tx('Obra terminada (PDF)', 'Finished work (PDF)')}</button></div>
            <p class="mt" style="margin-bottom:4px" id="ob-tono-l">${tx('Tono de la línea en «Obra terminada»', 'Line tone in “Finished work”')}</p><div class="ops" role="group" aria-labelledby="ob-tono-l" id="ob-tono"><button data-v="">${tx('Gris', 'Grey')}</button><button data-v="negra">${tx('Negra', 'Black')}</button><button data-v="suave">${tx('Gris suave', 'Soft grey')}</button></div>
            <p class="muted" id="ob-msg" role="status" style="margin:6px 0 0"></p></section>`;
    const FIN = `          <section class="tarj"><h2 style="margin-top:0">Plantilla e imagen de la obra</h2>
            <p class="muted" style="margin:0 0 8px">La plantilla es un PDF a tamaño real con el patrón ya cortado y el marco: imprímelo al 100 % y cálcalo a la hoja buena, como en «${SENC ? 'Pasar al papel' : 'Calcar'}». La imagen lleva tus colores de «Pintar».</p>
            <p class="muted" style="margin:0 0 8px">${tx('«Obra terminada» son solo las líneas de la obra, a tamaño real, para pintarla a la acuarela: sin título, sin regla y sin pie. Imprímela al 100 % en una hoja de su medida Elige debajo el tono de la línea; «Gris suave» casi desaparece bajo la acuarela.', '«Finished work» is just the lines of the work, at full size, to paint in watercolour: no title, no ruler and no footer. Print it at 100 % on a sheet of its size Choose the line tone below; «Soft grey» almost vanishes under the watercolour.')}</p>
            <div class="ops"><button id="ob-pdf">📄 Plantilla de la obra (PDF)</button><button id="ob-a4" hidden>📄 En hojas A4</button><button id="ob-fin">🖼 ${tx('Obra terminada (PDF)', 'Finished work (PDF)')}</button><button id="ob-img">🖼 Guardar la imagen</button><button id="ob-luz">💡 ${tx('Calcar en la pantalla', 'Trace on the screen')}</button></div>
            <p class="mt" style="margin-bottom:4px" id="ob-tono-l">${tx('Tono de la línea en «Obra terminada»', 'Line tone in “Finished work”')}</p><div class="ops" role="group" aria-labelledby="ob-tono-l" id="ob-tono"><button data-v="">${tx('Gris', 'Grey')}</button><button data-v="negra">${tx('Negra', 'Black')}</button><button data-v="suave">${tx('Gris suave', 'Soft grey')}</button></div>
            ${DIBUJO.imgOpcionesHTML('ob-imgop')}
            <p class="muted" id="ob-msg" role="status" style="margin:6px 0 0"></p>
          </section>
          <section class="tarj"><h2 style="margin-top:0">Presentarla</h2><ul class="medidas" id="ob-pres"></ul>
            <p class="muted" id="ob-pres-txt" style="margin:8px 0 0"></p></section>
          <section class="tarj"><h2 style="margin-top:0">🏷 Cartela de la obra</h2>
            <p class="muted" style="margin:0 0 8px">La etiqueta que va en la pared junto al cuadro. Se imprime en un A4 al 100 % y se recorta por las marcas.</p>
            <label class="campo"><span>Título</span><input type="text" id="ct-titulo" autocomplete="off"></label>
            <label class="campo mt"><span>Autor o autora</span><input type="text" id="ct-autor" autocomplete="name"></label>
            <div class="ob-dos mt"><label class="campo"><span>Año</span><input type="text" id="ct-anio" inputmode="numeric"></label><label class="campo"><span>Medidas (alto × ancho)</span><input type="text" id="ct-med"></label></div>
            <label class="campo mt"><span>Técnica</span><input type="text" id="ct-tec"></label>
            <label class="campo mt"><span>Pinturas</span><textarea id="ct-pint" rows="2" aria-describedby="ct-pint-n"></textarea></label>
            <p class="muted" id="ct-pint-n" style="margin:4px 0 0">Las pinturas con las que has pintado el dibujo (las pone la app si elegiste una carta de acuarela en «Pintar»). Salen en la cartela y en la ficha; si lo dejas vacío, no salen.</p>
            <label class="campo mt"><span>Sobre el patrón (para la ficha)</span><textarea id="ct-texto" rows="4"></textarea></label>
            <div class="ops mt"><button id="ct-pdf">🏷 Cartela (10 × 6,5 cm)</button><button id="ct-ficha">📄 Ficha A5 con la construcción</button><button id="ct-rehacer">Volver a los textos de la app</button></div>
            <p class="muted" id="ct-msg" role="status" style="margin:6px 0 0"></p>
          </section>
          <section class="tarj"><h2 style="margin-top:0">Acabar y exponer</h2>
            <ul class="ob-lista">
              <li><b>Las líneas:</b> repásalas con rotulador de tinta pigmentada resistente al agua y a la luz (0,1 a 0,3 mm), o con plumilla y tinta china, y deja secar antes de la acuarela.</li>
              <li><b>El oro:</b> en pintura, al final; en pan de oro, antes que los colores de alrededor, porque la mixtión se pega a la pintura.</li>
              <li><b>Limpiar:</b> con todo seco, quita el grafito que sobre con goma moldeable, a toques y sin frotar.</li>
              <li><b>Aplanar:</b> si la hoja se ha ondulado, humedece un poco el revés y déjala un día bajo peso, entre papeles secantes.</li>
              <li><b>Firmar:</b> a lápiz, en el aire de abajo a la derecha, fuera del marco y dentro de la ventana del paspartú. Detrás, el título, el año, la técnica y el papel.</li>
              <li><b>Enmarcar:</b> paspartú y cartón de conservación (sin ácido), la hoja sujeta con bisagras de papel japonés, nunca con celo, y cristal con filtro UV que no toque el papel.</li>
              <li><b>La luz:</b> la acuarela se aclara con el sol. Elige pinturas de solidez alta (ASTM I o II; +++ en Van Gogh; AA o A en Winsor &amp; Newton) y cuélgala lejos del sol directo.</li>
            </ul>
            <p style="margin:8px 0 0"><a href="index.html#saber">Más en «Saber más › Acabar, enmarcar y exponer»</a></p>
          </section>`;
    // 3.42 · Mi obra, paso a paso (con lo que suele tardar) y lo que hay que comprar
    // 6.0 · Los doce pasos ya no van en una lista aquí: salen arriba, en cada etapa los suyos (motor-6, pasosObraArriba)
    const CAM = pro ? '' : `          <section class="tarj" id="mt-tarj"><h2 style="margin-top:0">${tx('Lo que necesitas', 'What you need')}</h2>
            <p class="muted" style="margin:0 0 8px">${tx('Sale de tu obra: el tamaño de la hoja, el marco, la pieza y los colores de «Pintar». Compártela para llevarla a la tienda o pedirla.', 'It comes from your work: the sheet size, the frame, the piece and the colours from «Paint». Share it to take to the shop or to order it.')}</p>
            <div id="mt-cuerpo"></div>
            <div class="ops mt"><button id="mt-comp">${tx('Compartir la lista', 'Share the list')}</button></div><p class="muted" id="mt-msg" role="status" style="margin:6px 0 0"></p>
          </section>
`;
    $('etapa').innerHTML = renumEt(`
      <div class="cz">
        <div class="panel" style="order:2">
${po ? '' : PUENTE}${CAM}${cfg ? MK + CFG : RES}
          <section class="tarj"${po && !pro ? ' hidden' : ''}><h2 style="margin-top:0">Medidas para dibujarla</h2><ul class="medidas" id="ob-lista"></ul></section>
${VER}${pro && !Object.keys(st.colores || {}).length ? '' : VAL}
${pro ? PASOS : FIN}
        </div>
        <div class="lienzo fijo" style="order:1"><button type="button" class="redondo ob-ampliar" id="ob-ampliar" aria-pressed="false" aria-label="${tx('Ver la obra más grande', 'Show the artwork larger')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-6.5 6.5M4 20l6.5-6.5"/></svg></button><div class="papel-vista" id="ob-vista"></div><p class="muted ob-ley" id="ob-ley"></p></div>
      </div>`);
    { const bA = $('ob-ampliar'); if (bA) bA.onclick = () => { const lz = bA.parentElement, v = !lz.classList.contains('ob-grande'); lz.classList.toggle('ob-grande', v); bA.setAttribute('aria-pressed', String(v)); bA.setAttribute('aria-label', v ? tx('Volver al tamaño normal', 'Back to normal size') : tx('Ver la obra más grande', 'Show the artwork larger')); if (v && lz.scrollIntoView) lz.scrollIntoView({ block: 'start' }); }; }
    const marcar = (id, v) => $(id) && $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === String(v))));
    const MARCO_TXT = { nada: 'El patrón llega hasta el corte, sin nada alrededor.', filete: 'Una línea de tinta por el corte: lo mínimo para que el borde no quede deshilachado.', cinta: 'Una cinta de 0,6 cm alrededor, del color de la cinta del lazo (o del papel): como si el lazo cerrara el panel.', doble: 'La cinta y, a 0,4 cm, un filete fino: un marco más rico, como en los zócalos.', ajedrez: 'Dos filas de cuadros de unos 0,5 cm, el oscuro del color más oscuro de tu dibujo. Las cuatro esquinas quedan iguales.', sierra: 'Una banda de 1 cm con triángulos del color más oscuro de tu dibujo, de punta hacia el mosaico, de unos 1 cm de ancho. Las cuatro esquinas quedan iguales.', lazo: tx('Una banda de 1 cm con dos cintas que se cruzan, una vez por encima y otra por debajo, sobre el color más oscuro de tu dibujo. En cada esquina, un cuadro con un rombo.', 'A 1 cm band with two ribbons that cross, once over and once under, on the darkest colour of your drawing. In each corner, a square with a lozenge.') };
    function pintar() {
      const G = obraGeo(pat);
      marcar('ob-p', o.p); marcar('ob-o', o.o); marcar('ob-corte', o.corte); marcar('ob-centro', o.centro); marcar('ob-marco', G.marco);
      marcar('ob-forma', G.tipo); marcar('ob-comp', G.zoc ? 'zocalo' : 'panel'); marcar('ob-hojas', G.hojas); marcar('ob-hoja', G.hoja); marcar('ob-rot', G.rot); marcar('ob-pauta', o.pauta === 'recta' ? 'recta' : 'inglesa'); marcar('ob-cmp', o.cmp || '');
      if ($('ob-or')) { $('ob-or').hidden = o.p === 'medida'; $('ob-med').hidden = o.p !== 'medida'; $('ob-marco-txt').textContent = MARCO_TXT[G.marco] + (G.marco !== G.pedido ? ' ' + tx('Con esta forma no se puede llevar una cenefa alrededor: se pone la cinta.', 'With this shape a patterned border cannot go around: the ribbon is used.') : ''); }
      if ($('fo-recta')) { $('fo-recta').hidden = !G.recta; $('fo-hoja').hidden = G.hojas < 2; $('ob-hoja').querySelectorAll('button').forEach(b => b.hidden = +b.dataset.v >= G.hojas); }
      if ($('ro-op')) { $('ro-op').hidden = G.rot === 'no'; $('ro-no').hidden = G.recta; $('ob-rot').hidden = !G.recta; }
      for (const i of ['pa-tarj', 'co-tarj', 'va-tarj']) if ($(i)) $(i).hidden = !G.ok || (i === 'pa-tarj' && po && !pro);   // 3.34: «Verla colgada» se decide en «1 · Empezar»
      const BOT = ['ob-pdf', 'ob-a4', 'ob-fin', 'ob-img', 'ct-pdf', 'ct-ficha', 'ob-sig'].map(i => $(i)).filter(Boolean);
      if (!G.ok) { $('ob-vista').innerHTML = ''; $('ob-lista').innerHTML = '<li>Con tanto aire no queda sitio para el mosaico: baja el aire o elige una hoja mayor.</li>'; if ($('ob-pres')) { $('ob-pres').innerHTML = ''; $('ob-pres-txt').textContent = ''; } $('ob-ley').textContent = ''; if ($('ob-pasos')) $('ob-pasos').innerHTML = ''; if ($('ob-res')) $('ob-res').textContent = ''; BOT.forEach(b => b.disabled = true); return; }
      BOT.forEach(b => b.disabled = false);
      if ($('ob-luz')) $('ob-luz').disabled = false;
      const S = obraSVG(pat, G, false, { acabado: pro });
      const tituloVista = po ? tx('Vista de la obra', 'Artwork preview') : tx('Propuesta de cuadro', 'Artwork proposal');
      const hoja = `${nCm(G.W)} × ${nCm(G.H)} cm`;
      const vbN = String(S.vb).trim().split(/[\s,]+/).map(Number), asp = vbN[2] > 0 && vbN[3] > 0 ? `${vbN[2].toFixed(3)} / ${vbN[3].toFixed(3)}` : '1'; // 5.2: con la forma de la hoja (antes, cuadrada: la hoja salía pequeña)
      if (!po && !pro) {
        // 6.2 · Terminar con una pieza (sin obra): la vista es tu dibujo pintado, no una propuesta de cuadro
        // 6.6: tu papel de «Empezar», como en Pintar (antes, un trozo del mosaico sin papel)
        const Hp = pat.vistaRep || 1.17, COp = !sl && corteObra(pat), cuerpoP = sl ? svgSuelto(pat, st.colores || {}, st.lineas, -1) : svgColor(pat, st.colores || {}, st.lineas, -1, Hp, null, !COp);
        $('ob-vista').innerHTML = `<svg class="dib ob-dib ob-pieza" viewBox="${sl ? VB : COp ? vbCaja([COp.caja[0] - 0.05, COp.caja[1] + 0.05, COp.caja[2] - 0.05, COp.caja[3] + 0.05]) : vb(Hp)}" role="img" aria-label="${esc(tx('Tu dibujo', 'Your drawing') + ': ' + pat.nombre)}">${cuerpoP}</svg>`;
        $('ob-ley').textContent = Object.keys(st.colores || {}).length ? tx('Tu dibujo, con los colores de Pintar.', 'Your drawing, with the colours from Paint.') : tx('Aún no has pintado: el dibujo saldrá con tus colores de «Pintar».', 'Not painted yet: the drawing will show your colours from «Paint».')   /* 8.1: sin número (decía «5 · Pintar») */;
      } else {
      $('ob-vista').innerHTML = `<svg class="dib ob-dib" style="aspect-ratio:${asp}" viewBox="${S.vb}" role="img" aria-label="${esc(`${tituloVista}: ${pat.nombre} · ${hoja}`)}">${S.cuerpo}</svg>`;
      $('ob-ley').textContent = (po ? '' : `${tituloVista} · ${hoja}. `) + (Object.keys(st.colores || {}).length ? '' : 'Aún no has pintado: la vista saldrá con tus colores de «Pintar». ') + 'A rayas, la ventana del paspartú; en cursiva, dónde firmar.' + (pro && !sl && cintaDoble(pat) && st.acabado !== 'lazo' ? ' ' + tx('Con «Alicatado» se ven las líneas que vas a trazar; en Pintar, cada cinta lleva su ancho y su color.', 'With «Tilework» you see the lines you will draw; in Paint, each strap has its width and colour.') : '');
      }
      if ($('ob-r-f')) $('ob-r-f').hidden = !(po && G.sinRed);
      if ($('ob-medio')) $('ob-medio').closest('label').hidden = !!G.sinRed || !(+o.n > 0);
      if (!sl && $('ob-txt')) $('ob-txt').textContent = G.sinRed ? 'La red de este patrón no tiene repeticiones en horizontal y en vertical: se llena el hueco.' : G.falta ? 'Con esta pieza no cabe ni media repetición: sube las repeticiones a lo ancho o elige una hoja mayor. Mientras, se llena el hueco.' : G.sim ? `Cada borde pasa por centros de piezas: ${nCm(G.cols)} repeticiones a lo ancho y ${nCm(G.filas)} a lo alto. Lo que sobra va al aire.` : 'El patrón llena todo el hueco y se corta donde caiga: los bordes pueden quedar distintos.';
      const { filas, P } = obraFilas(pat, G);
      $('ob-lista').innerHTML = filas.map(([a, b]) => `<li><span>${esc(a)}</span><b class="largo">${esc(b || '')}</b></li>`).join('');
      if ($('ob-pres')) {
        const K = P.K, li = L => L.map(([a, b]) => `<li><span>${esc(a)}</span><b>${esc(b)}</b></li>`).join('');
        if (K && K.pas === 'ikea') {
          $('ob-pres').innerHTML = li([[tx('Marco', 'Frame'), mkNombre(K)], [tx('Paspartú', 'Mat'), tx(`el que trae el marco: ventana de ${K.v[0]} × ${K.v[1]} cm`, `the one that comes with it: ${K.v[0]} × ${K.v[1]} cm window`)], [tx('Hoja de acuarela', 'Watercolour sheet'), `${nCm(G.W)} × ${nCm(G.H)} cm`]]);
          $('ob-pres-txt').textContent = tx(`La hoja entra ${MK_SOLAPE} cm por debajo del paspartú: sujétala por detrás con dos bisagras de papel japonés (o cinta de conservación) arriba, nunca con celo, y por la ventana se ven ${nCm(P.e)} cm de papel blanco alrededor del marco. Comprueba en la ficha de IKEA que tu modelo trae paspartú: FISKBO, HÄCKHAGTORN e YLLEVAD no lo traen.`, `The sheet goes ${MK_SOLAPE} cm under the mat: hinge it at the back along the top with Japanese paper (or conservation tape), never with sticky tape; the window shows ${nCm(P.e)} cm of white paper around the border. Check on the IKEA page that your model comes with a mat: FISKBO, HÄCKHAGTORN and YLLEVAD don’t.`);
        } else if (K && K.pas === 'sin') {
          $('ob-pres').innerHTML = li([[tx('Marco', 'Frame'), mkNombre(K)], [tx('Paspartú', 'Mat'), tx('ninguno: el borde blanco del papel hace de paspartú', 'none: the white edge of the paper acts as the mat')], [tx('Hoja de acuarela', 'Watercolour sheet'), `${nCm(G.W)} × ${nCm(G.H)} cm`]]);
          $('ob-pres-txt').textContent = tx(`La hoja ocupa todo el marco por dentro; el marco tapa unos 0,5 cm por cada lado, así que se ven ${nCm(P.e)} cm de papel blanco alrededor. Si el marco trae paspartú, guárdalo: aquí no se usa.`, `The sheet fills the whole frame; the frame covers about 0.5 cm on each side, so ${nCm(P.e)} cm of white paper shows around it. If the frame comes with a mat, keep it aside: it is not used here.`);
        } else {
          $('ob-pres').innerHTML = [['Ventana del paspartú (ancho × alto)', `${nCm(P.vw)} × ${nCm(P.vh)} cm`], ['Con un paspartú de 6 cm, el marco por dentro', `${nCm(P.ew)} × ${nCm(P.eh)} cm`], [K ? tx('Marco', 'Frame') : tx('Marco de IKEA que vale', 'IKEA frame that fits'), K ? mkNombre(K) : P.tienda ? `${P.tienda[0]} × ${P.tienda[1]} cm` : tx('a medida', 'made to measure')]].map(([a, b]) => `<li><span>${a}</span><b>${b}</b></li>`).join('');
          $('ob-pres-txt').textContent = (P.redonda ? tx('Para el tondo, pide el paspartú con la ventana redonda, de ese diámetro. ', 'For the tondo, ask for a mat with a round window of that diameter. ') : '') + (P.corto ? '⚠️ Con menos de 2,5 cm de aire, el paspartú tapará el borde del marco o las marcas de la cinta de carrocero. ' : '') + tx(`La ventana deja ${nCm(P.e)} cm de papel blanco alrededor del marco. El paspartú de 6 cm se corta o se encarga a medida: el que traen los marcos de IKEA tiene otra ventana. Si el marco es mayor, ensancha el paspartú: mejor un poco más ancho abajo que arriba.`, `The window leaves ${nCm(P.e)} cm of white paper around the border. The 6 cm mat is cut or ordered to measure: the one IKEA frames come with has a different window. If the frame is bigger, widen the mat: better a little wider at the bottom than at the top.`);
        }
      }
      const M = { w: G.W, h: G.H, m: Math.max(1, Math.min(G.aire, 2)) }; if ($('ob-a4')) $('ob-a4').hidden = DIBUJO.cabeEnA4(M);
      if ($('ct-med') && !$('ct-med').dataset.mano) $('ct-med').value = medObra(G);
      resumenObra(G); if (pro) pintarRep(pat);
      if (po) enviarTrazar(pat, medidas(pat));
      // 3.24 · La forma y la composición, la banda, la obra colgada, las medidas de control y la prueba de valores
      if ($('fo-txt')) $('fo-txt').textContent = [
        G.tipo === 'cuadrado' && G.sim && !G.simV ? tx('En este patrón, las repeticiones a lo alto no miden lo mismo que a lo ancho: los bordes de los lados pasan por centros de piezas; los de arriba y abajo, no.', 'In this pattern the vertical repeats do not measure the same as the horizontal ones: the side edges pass through piece centres; the top and bottom edges do not.') : '',
        G.tipo === 'tondo' ? tx('El círculo pasa por centros de piezas en la horizontal. Para el paspartú, pide una ventana redonda.', 'The circle passes through piece centres on the horizontal. For the mat, ask for a round window.') : '',
        G.tipo === 'octogono' ? tx('Los lados de la izquierda y la derecha pasan por centros de piezas; los ocho lados miden lo mismo.', 'The left and right sides pass through piece centres; all eight sides measure the same.') : '',
        G.tipo === 'rombo' ? tx('Los vértices van en el centro de cada lado de la caja; en una hoja cuadrada, el rombo es un cuadrado de pie sobre una punta.', 'The corners sit at the middle of each side of the box; on a square sheet the rhombus is a square standing on one corner.') + (G.sim ? ' ' + tx('Los cuatro vértices caen en centros de piezas.', 'All four corners fall on piece centres.') : '') : '',
        G.tipo === 'hexagono' ? tx('Hexágono con la punta arriba: su centro, en el centro de una pieza. Va muy bien con los patrones de seis y de doce.', 'Hexagon, point up: its centre on a piece centre. It suits six- and twelve-fold patterns.') + (G.sim ? ' ' + tx('Los lados de la izquierda y la derecha pasan por centros de piezas.', 'The left and right sides pass through piece centres.') : '') : '',
        G.tipo === 'dodecagono' ? tx('Los doce lados miden lo mismo; su centro, en el centro de una pieza. Va muy bien con las ruedas de doce.', 'All twelve sides measure the same; its centre on a piece centre. It suits twelve-fold wheels.') : '',
        G.tipo === 'estrella8' ? tx('Dos cuadrados cruzados, con una punta arriba: el sello de ocho de la lacería. Su centro, en el centro de una pieza.', 'Two crossed squares, one point up: the eight-pointed seal of strapwork. Its centre on a piece centre.') : '',
        G.tipo === 'apuntado' ? tx('Arco apuntado equilátero: cada arco tiene de radio el ancho del arco y se traza desde el arranque contrario. El centro de una pieza cae en el centro del arranque.', 'Equilateral pointed arch: each arc has the width of the arch as its radius and is drawn from the opposite springing point. A piece centre falls on the middle of the springing line.') : '',
        G.tipo === 'herradura' ? tx('Arco de herradura, como los de Córdoba y del Alcázar: la circunferencia sigue medio radio por debajo de su centro y las jambas quedan más juntas que lo ancho del arco. El centro de una pieza cae donde se pincha el compás.', 'Horseshoe arch, as in Córdoba and the Alcázar: the circle carries on half a radius below its centre and the jambs stand closer than the arch is wide. A piece centre falls where the compass is placed.') : '',
        G.tipo === 'triangulo' ? tx('Triángulo equilátero con la punta arriba. El centro de una pieza cae en el centro del triángulo, a un tercio de su altura.', 'Equilateral triangle, apex up. A piece centre falls on the centre of the triangle, a third of the way up.') : '',
        G.tipo === 'arco' ? tx('El centro de una pieza cae en el centro del arco, donde se pincha el compás; debajo queda la parte recta.', 'A piece centre falls on the centre of the arch, where the compass is placed; the straight part stays below.') : '',
        G.zoc ? tx('Como en los zócalos del Alcázar y la Alhambra: el paño de alicatado, la cinta que lo cierra y, encima, el remate de almenillas escalonadas, una oscura y otra del color del papel.', 'As in the dados of the Alcázar and the Alhambra: the tile panel, the ribbon that closes it and, on top, the cresting of stepped merlons, one dark and one in the colour of the paper.') : '',
        G.hojas > 1 ? (G.sim ? tx(`Con el corte por los centros, las ${G.hojas} hojas salen iguales y el patrón sigue de una a otra sin saltos: se dibuja ${G.hojas} veces con las mismas medidas.`, `With the cut through the centres, the ${G.hojas} sheets come out the same and the pattern runs from one to the next without a break: it is drawn ${G.hojas} times with the same measurements.`) : tx(`El patrón sigue de una hoja a la siguiente. Elige la hoja que estás haciendo: las medidas y las plantillas son las de esa hoja.`, `The pattern runs from one sheet to the next. Choose the sheet you are making: the measurements and templates are those of that sheet.`)) : ''].filter(Boolean).join(' ');
      if ($('ro-txt') && G.rot !== 'no') { const F = obraMarco(pat, G); $('ro-txt').textContent = o.pauta === 'recta' ? tx(`Tres renglones iguales, sin inclinación. El ojo de la letra mide ${nCm2(F.pauta.altoOjo)} cm.`, `Three equal guideline bands, upright. The x-height is ${nCm2(F.pauta.altoOjo)} cm.`) : tx(`Renglones de letra inglesa: ascendentes, ojo y descendentes en proporción 3 : 2 : 3, con líneas de inclinación de 55° cada centímetro. El ojo de la letra mide ${nCm2(F.pauta.altoOjo)} cm.`, `Copperplate guidelines: ascenders, x-height and descenders in the ratio 3 : 2 : 3, with 55° slant lines every centimetre. The x-height is ${nCm2(F.pauta.altoOjo)} cm.`); }
      const CT = controlHTML(pat, G); if ($('co-cuerpo')) $('co-cuerpo').innerHTML = CT.html;
      if ($('pa-vista')) {
        const G2 = o.cmp && o.cmp !== o.p ? obraGeo(pat, { p: o.cmp }) : null, PR = paredSVG(pat, G2 && G2.ok ? [G, G2] : [G]);
        $('pa-vista').innerHTML = PR.svg + PR.cerca;
        const linea = (g, i) => { const T = OBRA_TAM.find(q => q[0] === g.G.o.p), nom = !planObra(pat) && g.G.o.p === 'medida' ? tx('Tu dibujo', 'Your drawing') : g.G.o.p === 'medida' ? tx('hoja a medida', 'custom sheet') : enT(T[3]); return `<li><b>${esc(PR.grupos.length > 1 ? (i ? tx('A la derecha', 'On the right') : tx('A la izquierda', 'On the left')) + ' · ' + nom : nom)}:</b> <span>${esc(tx(`colgada mide ${nCm(g.tot)} × ${nCm(g.h)} cm${g.G.hojas > 1 ? ` (${g.G.hojas} cuadros de ${nCm(g.w)} cm, con ${SEP_HOJAS} cm entre ellos)` : ''}, ${pasTxt(g.P, true)} y moldura de ${MOLDURA} cm; ${tamBi(pat, g.G.R)}.`, `hung it measures ${nCm(g.tot)} × ${nCm(g.h)} cm${g.G.hojas > 1 ? ` (${g.G.hojas} frames of ${nCm(g.w)} cm, ${SEP_HOJAS} cm apart)` : ''}, ${pasTxt(g.P, false)} and a ${MOLDURA} cm moulding; ${tamBi(pat, g.G.R)}.`))}</span></li>`; };
        $('pa-txt').innerHTML = PR.grupos.map(linea).join('') + `<li>${esc(tx('La pared mide 250 cm de alto; el sofá, 190 cm de ancho; la persona, 170 cm. El centro del cuadro va a unos 150 cm del suelo, la altura de los ojos; sobre un sofá, el borde de abajo a unos 20 cm del respaldo.', 'The wall is 250 cm high; the sofa, 190 cm wide; the person, 170 cm tall. The centre of the picture goes about 150 cm from the floor, at eye level; above a sofa, the bottom edge about 20 cm above the back.'))}</li>`;
        $('ob-cmp').querySelectorAll('button').forEach(b => b.hidden = b.dataset.v === o.p);
      }
      if ($('va-cuerpo')) $('va-cuerpo').innerHTML = valoresHTML(pat, G);
      if ($('cm-lista') || $('mt-cuerpo')) caminoObra(pat, G);
      // Cómo se hace esta obra: lo que sale de ella para cada etapa
      if ($('ob-pasos')) {
        const Mo = medidasObra(pat), L = [];
        L.push(['Trazar', `Se traza con una ${tamTxt(pat, G.R, 'pieza de radio ')}.`, sl ? `El centro va a ${cm(Mo.cx)} del borde izquierdo y ${cm(Mo.cy)} del de arriba.` : `El centro de la primera pieza va a ${cm(Mo.cx)} del borde izquierdo y ${cm(Mo.cy)} del de arriba.`]);
        if (!sl) { const rd = red(pat); L.push(['Repetir la pieza', `Tu obra lleva ${piezasTxt(obraPiezas(pat, G))}.`, `De una pieza a la siguiente hay ${cm(rd.sx * G.R)} a lo ancho y ${cm(rd.sy * G.R)} a lo alto.`]); }
        L.push(['Calcar', sl ? 'Las plantillas llevan la circunferencia en su sitio en tu hoja, a tamaño real.' : 'La plantilla «Mosaico repetido» trae la obra a tamaño real, con el corte y el marco.', DIBUJO.cabeEnA4(M) ? '' : 'Como la hoja no cabe en un A4, sale en hojas A4 para pegar.']);
        L.push(['Pintar', sl ? '«Cuánta mezcla preparar» y la plantilla numerada cuentan tu obra.' : `El mosaico mide ${Math.round(G.area * G.hojas)} cm².`, sl ? '' : '«Cuánta mezcla preparar» y la plantilla numerada cuentan la obra entera.']);
        L.push(['Obra', 'El paspartú, el marco de tienda y la cartela.', '']);
        $('ob-pasos').innerHTML = renumEt(L.map(([a, b, c]) => `<li><b>${a}:</b> <span>${esc(b)}</span>${c ? ` <span>${esc(c)}</span>` : ''}</li>`).join(''));
      }
    }
    const cambiar = (k, v) => { if (k === 'n' && po && !(v >= 1)) { v = 1; if ($('ob-n')) $('ob-n').value = '1'; } if (k === 'hojas' || k === 'hoja') v = +v; if (k === 'hojas') o.hoja = 0; o[k] = v; guardar(); pintar(); if (soltarMarco && ['p', 'o', 'w', 'h'].includes(k)) soltarMarco(); };
    if ($('ob-medio')) { $('ob-medio').checked = !!o.medio; $('ob-medio').onchange = e => cambiar('medio', e.target.checked); }
    if ($('ob-r')) { $('ob-r').value = o.r > 0 ? String(o.r) : ''; $('ob-r').onchange = e => { const v = parseFloat(String(e.target.value).replace(',', '.')); if (v > 0) cambiar('r', Math.min(60, v)); }; }
    if ($('ob-plan')) $('ob-plan').onclick = () => abrirPlanObra(pat);
    if ($('ob-editar')) $('ob-editar').onclick = e => { e.preventDefault(); abrirPlanObra(pat); };
    if ($('ob-medidas')) $('ob-medidas').onclick = () => abrirPlanObra(pat, 'medidas');
    [['ob-p', 'p'], ['ob-o', 'o'], ['ob-corte', 'corte'], ['ob-centro', 'centro'], ['ob-marco', 'marco'], ['ob-forma', 'forma'], ['ob-comp', 'comp'], ['ob-rot', 'rot'], ['ob-pauta', 'pauta'], ['ob-cmp', 'cmp'], ['ob-hojas', 'hojas'], ['ob-hoja', 'hoja']].forEach(([id, k]) => { if ($(id)) $(id).onclick = e => { const b = e.target.closest('button'); if (b) cambiar(k, b.dataset.v); }; });
    if ($('ob-rottxt')) { $('ob-rottxt').value = o.rotTxt || ''; $('ob-rottxt').oninput = e => cambiar('rotTxt', e.target.value.slice(0, 80)); }
    [['ob-w', 'w'], ['ob-h', 'h'], ['ob-aire', 'aire'], ['ob-n', 'n'], ['ob-roth', 'rotH']].forEach(([id, k]) => { const i = $(id); if (!i) return; if (i.tagName === 'SELECT' && ![...i.options].some(op => op.value === String(o[k]))) { const op = new Option(id === 'ob-aire' ? String(o[k]).replace('.', ',') + ' cm' : String(o[k]), String(o[k])); const sig = [...i.options].find(x => +x.value > +o[k]); i.add(op, sig || null); }  /* 3.28: un valor guardado que no está en el menú se añade en su sitio */ i.value = String(o[k]); i.onchange = () => { const v = parseFloat(String(i.value).replace(',', '.')); if (isFinite(v) && v >= 0) cambiar(k, v); else i.value = String(o[k]); }; });
    soltarMarco = null; if ($('mr-tarj')) marcoIkea(pat, modo, o);
    // 3.86 · La obra terminada en PDF, para pintarla a la acuarela: solo las líneas finales de la obra (vectoriales), cortadas y con su marco,
    // en una página del tamaño de la hoja y sin nada más (ni título, ni regla, ni pie, ni borde de la hoja). El tono de la línea, el de la
    // lámina para pintar de «4 · Calcar» (gris por defecto, negra o suave). Está en «6 · Obra» y en «1 · Empezar» (plan de obra).
    // 3.87 · El tono de la línea, junto al botón (el mismo st.lamLinea que la lámina de Calcar)
    if ($('ob-tono')) {
      const marcaTono = () => $('ob-tono').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === (PP(pat.id).lamLinea || ''))));
      marcaTono(); $('ob-tono').onclick = e => { const b = e.target.closest('button'); if (!b) return; const s = PP(pat.id); if (b.dataset.v) s.lamLinea = b.dataset.v; else delete s.lamLinea; guardar(); marcaTono(); };
    }
    if ($('ob-fin')) $('ob-fin').onclick = async () => {
      const G = obraGeo(pat); if (!G.ok) return;
      const st = PP(pat.id), gl = st.lamLinea === 'negra' ? 0 : st.lamLinea === 'suave' ? 0.7 : 0.35, wl = st.lamLinea === 'suave' ? 0.2 : 0.35;
      const doc = PDFS.pagina(G.W, G.H);
      if (cintaDoble(pat)) { lineasCinta(pat, po ? medidasObra(pat) : medidasPieza(pat), true).forEach(([a, b, c, d]) => doc.linea(a, b, c, d, gl, wl)); marcoAlPDF(doc, pat, G, gl, wl); }   // alicatado de cinta: los dos bordes de la cinta
      else obraDibujar(pat, G, doc, gl, wl);
      $('ob-msg').textContent = await DIBUJO.entregar(doc.blob(), `obra-terminada-${pat.id}-${nCm(G.W).replace(',', '.')}x${nCm(G.H).replace(',', '.')}.pdf`);
    };
    if (pro) { $('ob-sig').onclick = () => location.replace('#e/' + pat.id + '/trazar'); pintar(); return; }
    const archivo = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').toLowerCase();
    const pdf = async a4 => {
      const G = obraGeo(pat); if (!G.ok) return; const M = { w: G.W, h: G.H, m: Math.max(1, Math.min(G.aire, 2)) };
      const tit = `${pat.nombre} · obra de ${nCm(G.W)} × ${nCm(G.H)} cm · ${COL.credito(pat)}`;
      $('ob-msg').textContent = await DIBUJO.entregar((a4 ? DIBUJO.pdfA4 : DIBUJO.pdfPapel)(M, doc => obraDibujar(pat, G, doc), tit), `obra-${pat.id}-${nCm(G.W).replace(',', '.')}x${nCm(G.H).replace(',', '.')}${a4 ? '-hojas-A4' : ''}.pdf`);
    };
    $('ob-pdf').onclick = () => pdf(false); $('ob-a4').onclick = () => pdf(true);
    $('ob-luz').onclick = () => { const G = obraGeo(pat); if (!G.ok) return; TERMINAR.mesaLuz({ id: `${pat.id}-obra`, titulo: `${pat.nombre} · ${tx('obra de', 'work of')} ${nCm(G.W)} × ${nCm(G.H)} cm`, w: G.W, h: G.H, dibujar: d => obraDibujar(pat, G, d) }); };
    const obImgOp = DIBUJO.imgOpciones('ob-imgop');
    $('ob-img').onclick = async () => {
      const G = obraGeo(pat); if (!G.ok) return;
      try { const fm = obImgOp(), S = obraSVG(pat, G, true), b = await DIBUJO.imagen(S.cuerpo, S.vb, { trazo: S.trazo, jpg: fm.jpg, transparente: fm.transparente }); $('ob-msg').textContent = await DIBUJO.entregar(b, `obra-${pat.id}.${fm.ext}`); } catch (e) { $('ob-msg').textContent = 'No se ha podido crear la imagen.'; }
    };
    // ---- Cartela: lo de la app por defecto; lo escrito a mano se guarda (el autor, para todas las obras)
    const cred = String(COL.credito(pat)), fuente = (cred.match(/\((.*)\)$/) || [, cred])[1];
    const fam = sl ? null : FAMILIAS.de(pat);
    const textoApp = () => tx(`Patrón de ${pat.lugar} (${pat.ciudad})${COL.fechaObra ? ', ' + COL.fechaObra(pat) : ''}.${fam ? ' ' + fam.titulo + '.' : ''} Trazado a mano con regla y compás y pintado a la acuarela. Fuente: ${fuente}.`,
      `Pattern from ${pat.lugar} (${pat.ciudad})${COL.fechaObra ? ', ' + COL.fechaObra(pat) : ''}. Drawn by hand with ruler and compass and painted in watercolour. Source: ${fuente}.`);
    const C = st.cartela = Object.assign({}, st.cartela || {});
    const valores = () => ({ titulo: C.titulo || pat.nombre, autor: EST.autorObra || '', anio: C.anio || String(new Date().getFullYear()), med: C.med || '', tec: C.tec || tx('Acuarela y tinta sobre papel de 300 g', 'Watercolour and ink on 300 gsm paper'), pint: C.pint != null ? C.pint : DIBUJO.pinturasDe(st, EST), texto: C.texto || textoApp() });
    const llenar = () => { const v = valores(); $('ct-titulo').value = v.titulo; $('ct-autor').value = v.autor; $('ct-anio').value = v.anio; $('ct-tec').value = v.tec; $('ct-pint').value = v.pint; $('ct-texto').value = v.texto; if (v.med) { $('ct-med').value = v.med; $('ct-med').dataset.mano = '1'; } else delete $('ct-med').dataset.mano; };
    [['ct-titulo', 'titulo'], ['ct-anio', 'anio'], ['ct-tec', 'tec'], ['ct-texto', 'texto'], ['ct-med', 'med']].forEach(([id, k]) => { $(id).onchange = () => { C[k] = $(id).value.trim(); if (k === 'med') { if (C.med) $(id).dataset.mano = '1'; else delete $(id).dataset.mano; } st.cartela = C; guardar(); if (k === 'med' && !C.med) pintar(); }; });
    $('ct-pint').onchange = () => { C.pint = $('ct-pint').value.trim(); st.cartela = C; guardar(); };   // 3.36: vacío a propósito = sin pinturas en la cartela
    $('ct-autor').onchange = () => { EST.autorObra = $('ct-autor').value.trim(); guardar(); };
    $('ct-rehacer').onclick = () => { for (const k of ['titulo', 'anio', 'tec', 'texto', 'med', 'pint']) delete C[k]; st.cartela = C; guardar(); llenar(); pintar(); $('ct-msg').textContent = 'Textos de la app puestos de nuevo (el autor se queda).'; };
    const leer = () => ({ titulo: $('ct-titulo').value.trim() || pat.nombre, autor: $('ct-autor').value.trim(), anio: $('ct-anio').value.trim(), med: $('ct-med').value.trim(), tec: $('ct-tec').value.trim(), pint: $('ct-pint').value.trim(), texto: $('ct-texto').value.trim() });
    $('ct-pdf').onclick = async () => { const G = obraGeo(pat); $('ct-msg').textContent = await DIBUJO.entregar(cartelaPDF(pat, G, leer(), false), `cartela-${pat.id}.pdf`); };
    $('ct-ficha').onclick = async () => { const G = obraGeo(pat); $('ct-msg').textContent = await DIBUJO.entregar(cartelaPDF(pat, G, leer(), true), `ficha-${pat.id}.pdf`); };
    // 5.7 · Lo que se hace con la obra terminada (antes, en Calcar › Exportar): paquete para Etsy, certificado, estarcido y vídeo
    if (!pro) { ($('etapa').querySelector('.panel') || $('etapa')).insertAdjacentHTML('beforeend', tarjetaEtsy(pat) + tarjetasNuevas(pat)); enlazarEtsy(pat); enlazarNuevas(pat); }
    llenar(); pintar();
  }
  // Texto en líneas de hasta w cm (Helvetica: unas 0,5 veces el cuerpo por letra)
  function partir(t, w, pt) {
    const max = Math.max(8, Math.floor(w / (pt * 0.5 / 28.35))), o = [];
    for (const par of String(t || '').split(/\n+/)) { let l = ''; for (const p of par.split(/\s+/).filter(Boolean)) { if (l && (l + ' ' + p).length > max) { o.push(l); l = p; } else l = l ? l + ' ' + p : p; } if (l) o.push(l); }
    return o;
  }
  // La cartela (10 × 6,5 cm) o la ficha A5, centrada en un A4 con marcas de corte
  function cartelaPDF(pat, G, c, ficha) {
    const doc = PDFS.pagina(21, 29.7), w = ficha ? 14.8 : 10, h = ficha ? 21 : 6.5, x0 = (21 - w) / 2, y0 = ficha ? 4.35 : 3, m = ficha ? 1.2 : 0.7, ww = w - 2 * m;
    for (const [x, y, dx, dy] of [[x0, y0, -1, -1], [x0 + w, y0, 1, -1], [x0, y0 + h, -1, 1], [x0 + w, y0 + h, 1, 1]]) { doc.linea(x + dx * 0.2, y, x + dx * 1, y, 0, 0.15); doc.linea(x, y + dy * 0.2, x, y + dy * 1, 0, 0.15); }
    doc.texto(x0, y0 - 1.4, ficha ? 'Ficha A5: imprime al 100 % y recorta por las marcas.' : 'Cartela: imprime al 100 % y recorta por las marcas.', 7, 0.5);
    let y = y0 + m + 0.45;
    for (const l of partir(c.titulo, ww, ficha ? 16 : 12)) { doc.texto(x0 + m, y, l, ficha ? 16 : 12, 0, true); y += ficha ? 0.7 : 0.5; }
    y += 0.1;
    const lin = (t, pt, g) => { for (const l of partir(t, ww, pt)) { doc.texto(x0 + m, y, l, pt, g, true); y += pt * 0.045; } };   // lo escrito en la cartela va tal cual (kit 1.9)
    if (c.autor || c.anio) lin([c.autor, c.anio].filter(Boolean).join(', '), ficha ? 11 : 9, 0.1);
    if (c.tec) lin(c.tec, ficha ? 10 : 8, 0.3);
    if (c.med) lin(c.med, ficha ? 10 : 8, 0.3);
    // 3.36: las pinturas; en la cartela, tres líneas como mucho
    if (c.pint) { const pt = ficha ? 9 : 7, P = partir(tx('Pinturas: ', 'Paints: ') + c.pint, ww, pt), n = ficha ? P.length : Math.min(3, P.length); P.slice(0, n).forEach((l, i) => { doc.texto(x0 + m, y, i === n - 1 && n < P.length ? l.replace(/[ ,.;:]*\S*$/, '…') : l, pt, 0.3, true); y += pt * 0.045; }); }
    if (!ficha) { if (c.texto) { y += 0.15; lin(partir(c.texto, 999, 7).join(' ').split('. ')[0].replace(/\.?$/, '.'), 7, 0.4); } return doc.blob(); }
    y += 0.4; doc.linea(x0 + m, y, x0 + w - m, y, 0.6, 0.15); y += 0.6;
    if (c.texto) { lin(c.texto, 9, 0.2); y += 0.3; }
    // La construcción: la pieza con sus líneas de compás (gris) y el dibujo final (negro), lo más grande que quepa
    const sitio = y0 + h - m - 0.5 - y; if (sitio < 3) return doc.blob();
    // Se recorta a la caja de la pieza (o del rosetón), para que no asomen trozos de las vecinas
    const ps = pat.pasos || [], bv = !suelto(pat) && pat.borde && pat.borde.v, K = bv ? cajaPts(bv) : [-1.17, 1.17, -1.17, 1.17];
    const Rc = Math.min(ww / (K[1] - K[0]), sitio / (K[3] - K[2])), cx = x0 + w / 2 - (K[0] + K[1]) / 2 * Rc, cy = y + sitio / 2 + (K[2] + K[3]) / 2 * Rc;
    const X = p => cx + p.x * Rc, Y = p => cy - p.y * Rc, poner = (e, g, wl) => DIBUJO.poner(doc, e, X, Y, Rc, g, wl);
    doc.recortar(cx + K[0] * Rc - 0.05, cy - K[3] * Rc - 0.05, (K[1] - K[0]) * Rc + 0.1, (K[3] - K[2]) * Rc + 0.1, 0, 0);
    if (ps.length && !COL.deMosaicos) { ps.forEach(p => (p.cons || []).forEach(e => poner(e, 0.75, 0.12))); ps.forEach(p => (p.tinta || []).forEach(e => poner(e, 0, 0.3))); }
    else CARAS.motivo(pat).forEach(([a, b]) => doc.linea(X(a), Y(a), X(b), Y(b), 0, 0.3));
    doc.finRecorte();
    if (bv) CARAS.segsDe(pat.borde).forEach(([a, b]) => doc.linea(X(a), Y(a), X(b), Y(b), 0.55, 0.15, [1, 1]));
    doc.texto(x0 + m, y0 + h - m, ps.length && !COL.deMosaicos ? 'La construcción: en gris, las líneas de compás; en negro, el dibujo; a puntos, la pieza que se repite.' : 'El dibujo de la pieza que se repite (a puntos, su borde).', 7, 0.45);
    return doc.blob();
  }

  window[COL.global].ocupado = () => false;
  window[COL.global].ruta = ruta;
  ruta.antes = false; ruta();
})();
