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
    const tr = (g, wmm, rayas) => `stroke="${negro ? '#000' : gris(g)}" stroke-width="${n2(Math.max(0.01, (wmm || 0.25) / 10 * grueso))}"${rayas ? ` stroke-dasharray="${rayas.map(v => n2(v / 10)).join(' ')}"` : ''}`;
    return {
      w, h,
      nuevaPagina() { }, recortar(x, y, ww, hh, dx, dy) { ox = dx; oy = dy; }, finRecorte() { ox = 0; oy = 0; },
      linea(x1, y1, x2, y2, g = 0, wmm = 0.25, rayas) { P.push(`<line x1="${n2(x1 + ox)}" y1="${n2(y1 + oy)}" x2="${n2(x2 + ox)}" y2="${n2(y2 + oy)}" ${tr(g, wmm, rayas)}/>`); },
      trazo(pts, g, wmm) {
        P.push(`<polyline points="${pts.map(p => n2(p.x + ox) + ',' + n2(p.y + oy)).join(' ')}" fill="none" stroke="${gris(g)}" stroke-width="${n2(wmm / 10)}" stroke-linejoin="round"/>`);
      },
      conRecorte(pts, dibujar) {
        const id = 'papel-recorte-' + ++recorteSVG;
        P.push(`<defs><clipPath id="${id}"><polygon points="${pts.map(p => n2(p.x + ox) + ',' + n2(p.y + oy)).join(' ')}"/></clipPath></defs><g clip-path="url(#${id})">`);
        dibujar();
        P.push('</g>');
      },
      circulo(cx, cy, r, g = 0, wmm = 0.25, rayas) { P.push(`<circle cx="${n2(cx + ox)}" cy="${n2(cy + oy)}" r="${n2(r)}" fill="none" ${tr(g, wmm, rayas)}/>`); },
      relleno(pts, g) { if (pts && pts.length > 2) P.push(`<path d="M${pts.map(q => n2(q.x + ox) + ' ' + n2(q.y + oy)).join('L')}Z" fill="${gris(g)}" stroke="none"/>`); },
      texto(x, y, s, pt = 9, g = 0.25) { P.push(`<text x="${n2(x + ox)}" y="${n2(y + oy)}" font-size="${n2(pt * 2.54 / 72)}" fill="${gris(g)}" font-family="'Alegreya Sans', system-ui, sans-serif">${escX(s)}</text>`); },
      blob() { return null; },
      // Para la mesa de luz: líneas más gruesas y en negro, que se vean bien a través del papel
      estilo(o) { grueso = o.grueso || 1; negro = !!o.negro; },
      cuerpo() { return P.join(''); },
      svg() { return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n2(w)} ${n2(h)}" width="${n2(w)}cm" height="${n2(h)}cm">${P.join('')}</svg>`; }
    };
  }

  // ---------- Escala de la pantalla: píxeles por centímetro, ajustados con una regla ----------
  const CLAVE = 'mosaicos-mesa-v1';
  const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE) || '{}') || {}; } catch (e) { return {}; } };
  const guardarM = o => { try { localStorage.setItem(CLAVE, JSON.stringify(Object.assign(leer(), o))); } catch (e) { } };
  // Sin ajustar: una estimación por el tipo de pantalla (los navegadores dicen 96 px por pulgada aunque no sea verdad)
  function estimar() {
    const tactil = matchMedia('(pointer: coarse)').matches, corto = Math.min(screen.width, screen.height);
    if (tactil && corto >= 700) return 52;   // iPad: 132 px CSS por pulgada
    if (tactil) return 64;                   // iPhone y la mayoría de móviles: 163 px CSS por pulgada
    return 96 / 2.54;
  }
  const pxcm = () => +leer().pxcm || estimar();

  // ---------- Pantalla encendida ----------
  let candado = null;
  async function encender(si) {
    try { if (si && 'wakeLock' in navigator && !candado) { candado = await navigator.wakeLock.request('screen'); candado.addEventListener('release', () => { candado = null; }); } else if (!si && candado) { await candado.release(); candado = null; } } catch (e) { candado = null; }
  }

  // ---------- Mesa de luz ----------
  // o: { titulo, w, h (cm del papel), dibujar(doc) }
  function mesaLuz(o) {
    const ant = document.activeElement, st = leer();
    let grueso = st.grueso !== false, bloq = false, cal = !st.pxcm;
    const cap = document.createElement('div');
    cap.className = 'ml'; cap.setAttribute('role', 'dialog'); cap.setAttribute('aria-modal', 'true'); cap.setAttribute('aria-label', t('Mesa de luz', 'Light table'));
    cap.innerHTML = `
      <div class="ml-barra">
        <button type="button" class="ml-b" id="ml-x">✕ ${t('Cerrar', 'Close')}</button>
        <button type="button" class="ml-b" id="ml-bloq" aria-pressed="false">🔒 ${t('Bloquear', 'Lock')}</button>
        <button type="button" class="ml-b" id="ml-gr" aria-pressed="${grueso}">${t('Líneas gruesas', 'Thick lines')}</button>
        <button type="button" class="ml-b" id="ml-cal">📏 ${t('Ajustar la escala', 'Set the scale')}</button>
        <span class="ml-pos" id="ml-pos" aria-live="polite"></span>
      </div>
      <div class="ml-zona" id="ml-zona" tabindex="0" aria-label="${escX(t('Plantilla a tamaño real', 'Full-size template'))}"><div class="ml-hoja" id="ml-hoja"></div></div>
      <div class="ml-mover" id="ml-mover">
        <button type="button" class="ml-b" data-m="izq" aria-label="${t('Mover a la izquierda', 'Move left')}">◀</button>
        <button type="button" class="ml-b" data-m="arr" aria-label="${t('Mover arriba', 'Move up')}">▲</button>
        <button type="button" class="ml-b" data-m="aba" aria-label="${t('Mover abajo', 'Move down')}">▼</button>
        <button type="button" class="ml-b" data-m="der" aria-label="${t('Mover a la derecha', 'Move right')}">▶</button>
      </div>
      <div class="ml-tapa" id="ml-tapa" hidden><button type="button" class="ml-b ml-des" id="ml-des">🔓 ${t('Mantén pulsado para desbloquear', 'Press and hold to unlock')}</button></div>
      <div class="ml-cal" id="ml-calp" hidden>
        <div class="ml-cal-in">
          <h2>${t('Ajusta la escala', 'Set the scale')}</h2>
          <p>${t('Pon una regla sobre la pantalla y toca − y + hasta que la barra negra mida justo 5 cm. Se guarda para la próxima vez.', 'Lay a ruler on the screen and tap − and + until the black bar is exactly 5 cm long. It is kept for next time.')}</p>
          <div class="ml-regla"><div class="ml-barra5" id="ml-b5"></div></div>
          <div class="ml-cal-b"><button type="button" class="ml-b" id="ml-m10" aria-label="${t('Mucho más corta', 'Much shorter')}">−−</button><button type="button" class="ml-b" id="ml-m1" aria-label="${t('Más corta', 'Shorter')}">−</button><span id="ml-v" aria-live="polite"></span><button type="button" class="ml-b" id="ml-p1" aria-label="${t('Más larga', 'Longer')}">+</button><button type="button" class="ml-b" id="ml-p10" aria-label="${t('Mucho más larga', 'Much longer')}">++</button></div>
          <p class="ml-nota">${t('Sube el brillo de la pantalla al máximo. En un iPad se calca mejor: cabe mucho más dibujo.', 'Turn the screen brightness all the way up. An iPad works best: much more of the drawing fits.')}</p>
          <button type="button" class="ml-b ml-prim" id="ml-ok">${t('Listo', 'Done')}</button>
        </div>
      </div>`;
    document.body.appendChild(cap); document.documentElement.classList.add('ml-abierta');
    const $ = id => cap.querySelector('#' + id), zona = $('ml-zona'), hoja = $('ml-hoja');
    let k = pxcm();
    // El dibujo, con una cruz de registro cada 5 cm (para volver a casar el papel al mover la vista)
    const pintar = () => {
      const d = docSVG(o.w, o.h); d.estilo({ grueso: grueso ? 2.2 : 1, negro: grueso }); o.dibujar(d);
      let reg = `<rect x="0" y="0" width="${n2(o.w)}" height="${n2(o.h)}" fill="none" stroke="#999" stroke-width="0.03"/>`;
      for (let x = 5; x < o.w; x += 5) for (let y = 5; y < o.h; y += 5) reg += `<path d="M${x - 0.25} ${y}h0.5M${x} ${y - 0.25}v0.5" stroke="#b3261e" stroke-width="0.025"/>`;
      hoja.innerHTML = `<svg viewBox="-1 -1 ${n2(o.w + 2)} ${n2(o.h + 2)}" width="${Math.round((o.w + 2) * k)}" height="${Math.round((o.h + 2) * k)}" role="img" aria-label="${escX(o.titulo)}">${reg}${d.cuerpo()}</svg>`;
      posicion();
    };
    const posicion = () => {
      const vw = zona.clientWidth / k, vh = zona.clientHeight / k, nx = Math.max(1, Math.ceil((o.w + 2) / Math.max(1, vw - 1))), ny = Math.max(1, Math.ceil((o.h + 2) / Math.max(1, vh - 1)));
      const cx = Math.min(nx, Math.floor(zona.scrollLeft / k / Math.max(1, vw - 1) + 0.5) + 1), cy = Math.min(ny, Math.floor(zona.scrollTop / k / Math.max(1, vh - 1) + 0.5) + 1);
      $('ml-pos').textContent = nx * ny > 1 ? t(`Parte ${cy}.${cx} de ${ny} × ${nx} · ${String(Math.round(vw * 10) / 10).replace('.', ',')} × ${String(Math.round(vh * 10) / 10).replace('.', ',')} cm a la vista`, `Part ${cy}.${cx} of ${ny} × ${nx} · ${Math.round(vw * 10) / 10} × ${Math.round(vh * 10) / 10} cm in view`) : t('El dibujo entero cabe en la pantalla', 'The whole drawing fits on the screen');
      $('ml-mover').hidden = nx * ny <= 1;
    };
    // Se mueve una pantalla menos 1 cm: ese centímetro repetido sirve para casar el papel
    cap.querySelector('#ml-mover').onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; const dx = zona.clientWidth - k, dy = zona.clientHeight - k, m = b.dataset.m; zona.scrollBy({ left: m === 'izq' ? -dx : m === 'der' ? dx : 0, top: m === 'arr' ? -dy : m === 'aba' ? dy : 0 }); };
    zona.addEventListener('scroll', () => posicion(), { passive: true });
    // Bloquear: una tapa transparente recoge los toques (la mano y el lápiz no mueven nada); se quita manteniendo pulsado
    const bloquear = si => { bloq = si; $('ml-tapa').hidden = !si; $('ml-bloq').setAttribute('aria-pressed', String(si)); cap.classList.toggle('ml-bloq', si); if (si) $('ml-des').focus(); else $('ml-bloq').focus(); };
    $('ml-bloq').onclick = () => bloquear(true);
    let tm = null; const soltar = () => { clearTimeout(tm); tm = null; };
    $('ml-des').addEventListener('pointerdown', e => { e.preventDefault(); soltar(); tm = setTimeout(() => bloquear(false), 900); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => $('ml-des').addEventListener(ev, soltar));
    $('ml-des').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bloquear(false); } });   // con teclado, sin esperar
    $('ml-tapa').addEventListener('touchmove', e => e.preventDefault(), { passive: false });
    $('ml-gr').onclick = () => { grueso = !grueso; guardarM({ grueso }); $('ml-gr').setAttribute('aria-pressed', String(grueso)); pintar(); };
    // Ajustar la escala
    const verCal = () => { $('ml-b5').style.width = Math.round(5 * k) + 'px'; $('ml-v').textContent = `${String(Math.round(k * 10) / 10).replace('.', ',')} px/cm`; };
    const abrirCal = si => { cal = si; $('ml-calp').hidden = !si; if (si) { verCal(); $('ml-ok').focus(); } else { guardarM({ pxcm: +k.toFixed(2) }); pintar(); $('ml-cal').focus(); } };
    [['ml-m10', -1], ['ml-m1', -0.1], ['ml-p1', 0.1], ['ml-p10', 1]].forEach(([id, d]) => { $(id).onclick = () => { k = Math.max(15, Math.min(200, k + d)); verCal(); }; });
    $('ml-cal').onclick = () => abrirCal(true); $('ml-ok').onclick = () => abrirCal(false);
    const cerrar = () => { encender(false); document.removeEventListener('keydown', tecla, true); document.removeEventListener('visibilitychange', vis); removeEventListener('resize', posicion); cap.remove(); document.documentElement.classList.remove('ml-abierta'); if (ant && ant.focus) ant.focus(); };
    const tecla = e => {
      if (e.key === 'Escape') { e.preventDefault(); if (cal) abrirCal(false); else if (bloq) bloquear(false); else cerrar(); return; }
      if (e.key === 'Tab') { const F = [...cap.querySelectorAll('button:not([hidden]), [tabindex="0"]')].filter(x => x.offsetParent !== null && !x.closest('[hidden]')); if (!F.length) return; const i = F.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); F[F.length - 1].focus(); } else if (!e.shiftKey && i === F.length - 1) { e.preventDefault(); F[0].focus(); } }
    };
    const vis = () => { if (document.visibilityState === 'visible') encender(true); };
    $('ml-x').onclick = cerrar;
    document.addEventListener('keydown', tecla, true); document.addEventListener('visibilitychange', vis); addEventListener('resize', posicion);
    encender(true); pintar();
    if (cal) abrirCal(true); else $('ml-x').focus();
    return { cerrar };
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

  return { docSVG, mesaLuz, practica, pxcm, estimar };
})();
