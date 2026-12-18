/* ===== 3.14 · Compara tu dibujo: una foto de tu papel con las líneas que tocan encima =====
   Tocas las cuatro esquinas del papel en la foto; la app endereza la foto (homografía), pone encima las líneas
   de la plantilla y mira, cada 3 mm de línea, si en tu papel hay trazo oscuro a menos de 1,5 mm.
   Lo que encuentra sale con un punto y lo que no, con una cruz; abajo, el resumen en texto.
   6.4 · Las esquinas se buscan solas (y se pueden volver a marcar a mano); el resultado va por zonas (3 × 3, del dibujo);
   también salen las líneas de más (trazo oscuro lejos de toda línea de la plantilla, con un cuadrado); y la plantilla se
   puede ver encima de la foto, semitransparente, con un deslizador (sirve también con el dibujo a lápiz).
   COMPARAR.tarjeta() → html; COMPARAR.enlazar({ segs: () => [[{x,y},{x,y}]…] en cm del papel, w, h }) */
const COMPARAR = (function () {
  const EN = () => document.documentElement.lang === 'en', t = (es, en) => (EN() ? en : es);
  // Homografía de 4 puntos (cm del papel → píxeles de la foto)
  function homografia(src, dst) {
    const A = [], b = [];
    for (let i = 0; i < 4; i++) { const [x, y] = src[i], [u, v] = dst[i];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u); A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v); }
    const n = 8; for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]]; if (Math.abs(A[c][c]) < 1e-12) return null;
      for (let r = 0; r < n; r++) if (r !== c) { const k = A[r][c] / A[c][c]; for (let j = c; j < n; j++) A[r][j] -= k * A[c][j]; b[r] -= k * b[c]; } }
    const h = b.map((v, i) => v / A[i][i]);
    return (x, y) => { const d = h[6] * x + h[7] * y + 1; return [(h[0] * x + h[1] * y + h[2]) / d, (h[3] * x + h[4] * y + h[5]) / d]; };
  }
  // Las esquinas del papel en la foto: la mancha clara más grande (umbral de Otsu, en pequeño) y sus cuatro puntos extremos
  function esquinas(img, W, H) {
    const k = Math.min(1, 240 / Math.max(W, H)), w = Math.max(8, Math.round(W * k)), h = Math.max(8, Math.round(H * k));
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(img, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, L = new Uint8Array(w * h), hist = new Array(256).fill(0);
    for (let i = 0; i < w * h; i++) { L[i] = Math.round(0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]); hist[L[i]]++; }
    let sum = 0; for (let i = 0; i < 256; i++) sum += i * hist[i];
    let sB = 0, wB = 0, mejor = 0, um = 128; for (let i = 0; i < 256; i++) { wB += hist[i]; if (!wB) continue; const wF = w * h - wB; if (!wF) break; sB += i * hist[i]; const mB = sB / wB, mF = (sum - sB) / wF, v = wB * wF * (mB - mF) * (mB - mF); if (v > mejor) { mejor = v; um = i; } }
    const vis = new Int32Array(w * h).fill(-1); let grande = null;
    for (let s = 0; s < w * h; s++) { if (L[s] <= um || vis[s] >= 0) continue;
      const pila = [s], pts = []; vis[s] = s;
      while (pila.length) { const q = pila.pop(); pts.push(q); const qx = q % w, qy = (q - qx) / w;
        for (const [nx, ny] of [[qx + 1, qy], [qx - 1, qy], [qx, qy + 1], [qx, qy - 1]]) { if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue; const n = ny * w + nx; if (vis[n] < 0 && L[n] > um) { vis[n] = s; pila.push(n); } } }
      if (!grande || pts.length > grande.length) grande = pts; }
    if (!grande || grande.length < w * h * 0.12) return null;
    let tl = null, tr = null, br = null, bl = null;
    for (const q of grande) { const px = q % w, py = (q - px) / w;
      if (!tl || px + py < tl[0] + tl[1]) tl = [px, py]; if (!br || px + py > br[0] + br[1]) br = [px, py];
      if (!tr || px - py > tr[0] - tr[1]) tr = [px, py]; if (!bl || px - py < bl[0] - bl[1]) bl = [px, py]; }
    const P = [tl, tr, br, bl].map(([a, b]) => [(a + 0.5) / k, (b + 0.5) / k]);
    // Que sea un cuadrilátero de verdad: los cuatro lados de más de una décima de la foto
    for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < Math.max(W, H) * 0.1) return null; }
    return P;
  }
  // Distancia de un punto a un segmento (cm)
  const dSeg = (px, py, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy; let u = l2 ? ((px - a.x) * dx + (py - a.y) * dy) / l2 : 0; u = Math.max(0, Math.min(1, u)); return Math.hypot(px - a.x - u * dx, py - a.y - u * dy); };
  const ZN = [[['arriba a la izquierda', 'top left'], ['arriba, en el centro', 'top centre'], ['arriba a la derecha', 'top right']], [['en el centro, a la izquierda', 'centre left'], ['en el centro', 'centre'], ['en el centro, a la derecha', 'centre right']], [['abajo a la izquierda', 'bottom left'], ['abajo, en el centro', 'bottom centre'], ['abajo a la derecha', 'bottom right']]];
  const tarjeta = () => `<section class="tarj" id="cmp-tarj"><h2 style="margin-top:0">🔍 ${t('Compara tu dibujo', 'Compare your drawing')}</h2>
    <p class="muted" style="margin-top:0">${t('Haz una foto de tu papel desde arriba, con buena luz y entero en la foto. La app busca sus cuatro esquinas (o las tocas tú), pone encima las líneas de la plantilla y te dice, por zonas, dónde coincide tu trazo (un punto), dónde se ha separado más de 0,15 cm (una cruz) y dónde hay trazo de más (un cuadrado). Con el dibujo a lápiz, mejor «Plantilla encima».', 'Take a photo of your paper from above, in good light and with all of it in the picture. The app finds its four corners (or you tap them), lays the template lines on top and tells you, area by area, where your line matches (a dot), where it is more than 0.15 cm off (a cross) and where there is an extra line (a square). With a pencil drawing, “Template on top” works better.')}</p>
    <label class="btn-foto"><input type="file" accept="image/*" capture="environment" id="cmp-in"> <span>📷 ${t('Elegir la foto de tu papel', 'Choose the photo of your paper')}</span></label>
    <p id="cmp-paso" role="status" aria-live="polite" style="margin:8px 0 0"></p>
    <div class="cmp-caja" id="cmp-caja" hidden><canvas id="cmp-cv"></canvas></div>
    <div class="ops mt" id="cmp-ops" hidden><button id="cmp-otra">${t('Marcar las esquinas a mano', 'Mark the corners by hand')}</button><button id="cmp-auto">${t('Buscar las esquinas solas', 'Find the corners automatically')}</button></div>
    <div id="cmp-ver" hidden><div class="ops mt" role="group" aria-label="${t('Qué ver', 'What to see')}" id="cmp-modo"><button data-v="cmp" aria-pressed="true">${t('Comparación', 'Comparison')}</button><button data-v="enc" aria-pressed="false">${t('Plantilla encima', 'Template on top')}</button></div>
      <label class="campo mt" id="cmp-op-f" hidden><span id="cmp-op-l">${t('Plantilla: más o menos transparente', 'Template: more or less transparent')}</span><input type="range" id="cmp-op" min="10" max="100" step="5" value="60" aria-labelledby="cmp-op-l"></label></div>
    <p class="muted" id="cmp-res" style="margin:6px 0 0"></p>
    <table class="cmp-zon" id="cmp-zon" hidden><caption>${t('Por zonas del dibujo: coincide · trazo de más', 'By area of the drawing: matches · extra lines')}</caption><tbody></tbody></table></section>`;
  const ESQ = [['arriba a la izquierda', 'top left'], ['arriba a la derecha', 'top right'], ['abajo a la derecha', 'bottom right'], ['abajo a la izquierda', 'bottom left']];
  function enlazar(o) {
    const $ = id => document.getElementById(id), cv = $('cmp-cv'); if (!cv) return;
    api.ultimo = o;
    let img = null, pts = [], ctx = cv.getContext('2d', { willReadFrequently: true }), datos = null, R = null, modo = 'cmp';
    const pintarBase = () => { ctx.drawImage(img, 0, 0, cv.width, cv.height); pts.forEach((p, i) => { ctx.fillStyle = '#b3261e'; ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(6, cv.width / 120), 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = `${Math.max(12, cv.width / 60)}px sans-serif`; ctx.fillText(String(i + 1), p[0] - 4, p[1] + 5); }); };
    const pedir = () => { $('cmp-paso').textContent = img && pts.length < 4 ? t(`Toca la esquina del papel ${ESQ[pts.length][0]} (${pts.length + 1} de 4).`, `Tap the ${ESQ[pts.length][1]} corner of the paper (${pts.length + 1} of 4).`) : ''; };
    const empezar = () => { pts = []; R = null; $('cmp-res').textContent = ''; $('cmp-zon').hidden = true; $('cmp-ver').hidden = true; pintarBase(); pedir(); };
    const buscar = () => { const E = esquinas(img, cv.width, cv.height); if (!E) { empezar(); $('cmp-paso').textContent = t('No he encontrado el papel en la foto: toca tú sus esquinas. ', 'I could not find the paper in the photo: tap its corners. ') + $('cmp-paso').textContent; return; } pts = E; pintarBase(); pedir(); analizar(); };
    $('cmp-in').onchange = () => { const f = $('cmp-in').files && $('cmp-in').files[0]; if (!f) return; const u = URL.createObjectURL(f), im = new Image();
      im.onload = () => { const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)); cv.width = Math.round(im.naturalWidth * k); cv.height = Math.round(im.naturalHeight * k); img = im; pts = [];
        $('cmp-caja').hidden = false; $('cmp-ops').hidden = false; ctx.drawImage(img, 0, 0, cv.width, cv.height); datos = ctx.getImageData(0, 0, cv.width, cv.height); buscar(); };
      im.src = u; };
    $('cmp-otra').onclick = () => { if (img) empezar(); };
    $('cmp-auto').onclick = () => { if (img) buscar(); };
    cv.onclick = e => { if (!img || pts.length >= 4) return; const r = cv.getBoundingClientRect(); pts.push([(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]); pintarBase(); pedir(); if (pts.length === 4) analizar(); };
    $('cmp-modo').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; modo = b.dataset.v; $('cmp-modo').querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); $('cmp-op-f').hidden = modo !== 'enc'; dibujar(); };
    $('cmp-op').oninput = () => dibujar();
    function lum(x, y) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= cv.width || y >= cv.height) return 255; const i = (y * cv.width + x) * 4, d = datos.data; return 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; }
    function analizar() {
      const H = homografia([[0, 0], [o.w, 0], [o.w, o.h], [0, o.h]], pts); if (!H) { $('cmp-res').textContent = t('No se ha podido enderezar la foto: vuelve a marcar las esquinas.', 'The photo could not be straightened: mark the corners again.'); return; }
      // Claridad del papel: la mediana de una rejilla dentro del papel
      const mu = []; for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) { const [x, y] = H(o.w * i / 12, o.h * j / 12); mu.push(lum(x, y)); } mu.sort((a, b) => a - b);
      const papel = mu[Math.floor(mu.length * 0.6)], umbral = papel * 0.72, S = o.segs().filter(([a, b]) => Math.hypot(b.x - a.x, b.y - a.y) >= 0.05);
      // La caja del dibujo (para las zonas) y las líneas por casillas de 1 cm (para buscar las de más)
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const [a, b] of S) { x0 = Math.min(x0, a.x, b.x); y0 = Math.min(y0, a.y, b.y); x1 = Math.max(x1, a.x, b.x); y1 = Math.max(y1, a.y, b.y); }
      if (!S.length) { $('cmp-res').textContent = t('No hay líneas dentro del papel para comparar.', 'There are no lines on the paper to compare.'); return; }
      const zona = (px, py) => [Math.min(2, Math.max(0, Math.floor((py - y0) / ((y1 - y0) / 3 || 1)))), Math.min(2, Math.max(0, Math.floor((px - x0) / ((x1 - x0) / 3 || 1))))];
      const Z = [0, 1, 2].map(() => [0, 1, 2].map(() => ({ b: 0, n: 0, m: 0 }))), marcas = [], mas = [];
      for (const [a, b] of S) {
        const L = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.round(L / 0.3)), nx = -(b.y - a.y) / L, ny = (b.x - a.x) / L;
        for (let k = 0; k <= n; k++) { const tt = (k + 0.5) / (n + 1), px = a.x + (b.x - a.x) * tt, py = a.y + (b.y - a.y) * tt; if (px < 0.3 || py < 0.3 || px > o.w - 0.3 || py > o.h - 0.3) continue;
          let ok = false; for (let d = -0.15; d <= 0.1501 && !ok; d += 0.025) { const [x, y] = H(px + nx * d, py + ny * d); if (lum(x, y) < umbral) ok = true; }
          const [zi, zj] = zona(px, py); Z[zi][zj].n++; if (ok) Z[zi][zj].b++; marcas.push([H(px, py), ok]); }
      }
      // Líneas de más: trazo oscuro, cada 2 mm, a más de 0,3 cm de toda línea de la plantilla (dentro del dibujo)
      const C = new Map(), clave = (i, j) => i + ',' + j;
      for (const s of S) { const [a, b] = s; for (let i = Math.floor(Math.min(a.x, b.x) - 0.4); i <= Math.floor(Math.max(a.x, b.x) + 0.4); i++) for (let j = Math.floor(Math.min(a.y, b.y) - 0.4); j <= Math.floor(Math.max(a.y, b.y) + 0.4); j++) { const k = clave(i, j); if (!C.has(k)) C.set(k, []); C.get(k).push(s); } }
      for (let px = Math.max(0.4, x0); px <= Math.min(o.w - 0.4, x1); px += 0.2) for (let py = Math.max(0.4, y0); py <= Math.min(o.h - 0.4, y1); py += 0.2) {
        const [x, y] = H(px, py); if (lum(x, y) >= umbral * 0.9) continue;
        const L = C.get(clave(Math.floor(px), Math.floor(py))) || []; if (L.some(([a, b]) => dSeg(px, py, a, b) < 0.3)) continue;
        const [zi, zj] = zona(px, py); Z[zi][zj].m++; mas.push([x, y]);
      }
      R = { H, marcas, mas, S, Z }; $('cmp-ver').hidden = false; dibujar();
      const tot = marcas.length, bien = marcas.filter(m => m[1]).length, pc = tot ? Math.round(100 * bien / tot) : 0;
      // La peor zona (con puntos suficientes) y dónde hay trazo de más
      let peor = null; Z.forEach((f, i) => f.forEach((z, j) => { if (z.n >= 8) { const p = z.b / z.n; if (!peor || p < peor.p) peor = { p, i, j }; } }));
      const masZ = []; Z.forEach((f, i) => f.forEach((z, j) => { if (z.m >= 3) masZ.push(t(...ZN[i][j])); }));
      $('cmp-res').textContent = (tot ? t(`El ${pc} % de los puntos de las líneas tiene tu trazo a menos de 0,15 cm. `, `${pc} % of the points on the lines have your line within 0.15 cm. `) : '') +
        (pc >= 85 ? t('Muy bien: tu dibujo coincide con la plantilla. ', 'Very good: your drawing matches the template. ') : pc >= 60 ? t('Bastante bien. ', 'Quite good. ') : t('Se separa bastante: comprueba que las esquinas están bien marcadas y que el papel y el tamaño de pieza son los de «Empezar». ', 'It is quite far off: check the corners are well marked and the paper and piece size are those in “Start”. ')) +
        (peor && peor.p < 0.85 ? t(`Donde más se separa: ${ZN[peor.i][peor.j][0]} (${Math.round(peor.p * 100)} %). `, `Most off: ${ZN[peor.i][peor.j][1]} (${Math.round(peor.p * 100)} %). `) : '') +
        (masZ.length ? t(`Trazo de más (cuadrados): ${masZ.join(', ')}. Si son líneas de construcción, bórralas antes de pintar.`, `Extra lines (squares): ${masZ.join(', ')}. If they are construction lines, rub them out before painting.`) : t('Sin trazo de más.', 'No extra lines.'));
      $('cmp-zon').querySelector('tbody').innerHTML = Z.map((f, i) => `<tr>${f.map((z, j) => { const p = z.n ? Math.round(100 * z.b / z.n) : null, w = peor && peor.i === i && peor.j === j && peor.p < 0.85; return `<td${w ? ' class="peor"' : ''}><span class="sr-only">${t(...ZN[i][j])}: </span>${p === null ? '—' : p + ' %'}${z.m >= 3 ? ` · ▢ ${z.m}` : ''}</td>`; }).join('')}</tr>`).join('');
      $('cmp-zon').hidden = false;
    }
    function dibujar() {
      if (!R) return; pintarBase();
      const r = Math.max(2.5, cv.width / 380);
      if (modo === 'enc') {
        // La plantilla encima, semitransparente: negro con un borde blanco, para que se vea sobre el papel y sobre el trazo
        const a = (+$('cmp-op').value || 60) / 100, lw = Math.max(1.5, cv.width / 500);
        for (const [col, w] of [['#fff', lw * 2.6], ['#000', lw]]) { ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath();
          for (const [p, q] of R.S) { const [ax, ay] = R.H(p.x, p.y), [bx, by] = R.H(q.x, q.y); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); } ctx.stroke(); }
        ctx.globalAlpha = 1; return;
      }
      for (const [[x, y], ok] of R.marcas) { ctx.beginPath(); if (ok) { ctx.fillStyle = 'rgba(31,140,80,.85)'; ctx.arc(x, y, r, 0, 7); ctx.fill(); } else { ctx.strokeStyle = '#d0271d'; ctx.lineWidth = r * 0.9; ctx.moveTo(x - r * 1.6, y - r * 1.6); ctx.lineTo(x + r * 1.6, y + r * 1.6); ctx.moveTo(x + r * 1.6, y - r * 1.6); ctx.lineTo(x - r * 1.6, y + r * 1.6); ctx.stroke(); } }
      ctx.strokeStyle = '#1a3d8f'; ctx.lineWidth = Math.max(1.5, r * 0.6);
      for (const [x, y] of R.mas) { ctx.strokeRect(x - r * 1.3, y - r * 1.3, r * 2.6, r * 2.6); }
    }
    pedir();
  }
  const api = { tarjeta, enlazar, homografia, esquinas, ultimo: null };
  return api;
})();
if (typeof module !== 'undefined') module.exports = COMPARAR;
