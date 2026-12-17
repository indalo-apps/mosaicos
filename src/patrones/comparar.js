/* ===== 3.14 · Compara tu dibujo: una foto de tu papel con las líneas que tocan encima =====
   Tocas las cuatro esquinas del papel en la foto; la app endereza la foto (homografía), pone encima las líneas
   de la plantilla y mira, cada 3 mm de línea, si en tu papel hay trazo oscuro a menos de 1,5 mm.
   Lo que no encuentra sale en rojo (con rayas) y lo que sí, en verde; abajo, el resumen en texto.
   COMPARAR.tarjeta() → html; COMPARAR.enlazar({ segs: () => [[{x,y},{x,y}]…] en cm del papel, w, h }) */
const COMPARAR = (function () {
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
  const tarjeta = () => `<section class="tarj" id="cmp-tarj"><h2 style="margin-top:0">🔍 Compara tu dibujo</h2>
    <p class="muted" style="margin-top:0">Haz una foto de tu papel desde arriba, con buena luz y entero en la foto. Tocas sus cuatro esquinas y la app pone encima las líneas de la plantilla del mosaico: en <b>verde</b> lo que coincide con tu trazo y en <b>rojo a rayas</b> lo que se ha separado más de 0,15 cm. Va mejor con el dibujo ya repasado con rotulador.</p>
    <label class="btn-foto"><input type="file" accept="image/*" capture="environment" id="cmp-in"> <span>📷 Elegir la foto de tu papel</span></label>
    <p id="cmp-paso" role="status" aria-live="polite" style="margin:8px 0 0"></p>
    <div class="cmp-caja" id="cmp-caja" hidden><canvas id="cmp-cv"></canvas></div>
    <div class="ops mt" id="cmp-ops" hidden><button id="cmp-otra">Volver a marcar las esquinas</button></div>
    <p class="muted" id="cmp-res" style="margin:6px 0 0"></p></section>`;
  const ESQ = ['arriba a la izquierda', 'arriba a la derecha', 'abajo a la derecha', 'abajo a la izquierda'];
  function enlazar(o) {
    const $ = id => document.getElementById(id), cv = $('cmp-cv'); if (!cv) return;
    api.ultimo = o;
    let img = null, pts = [], ctx = cv.getContext('2d', { willReadFrequently: true }), datos = null;
    const pintarBase = () => { ctx.drawImage(img, 0, 0, cv.width, cv.height); pts.forEach((p, i) => { ctx.fillStyle = '#b3261e'; ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(6, cv.width / 120), 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = `${Math.max(12, cv.width / 60)}px sans-serif`; ctx.fillText(String(i + 1), p[0] - 4, p[1] + 5); }); };
    const pedir = () => { $('cmp-paso').textContent = pts.length < 4 ? `Toca la esquina del papel ${ESQ[pts.length]} (${pts.length + 1} de 4).` : ''; };
    $('cmp-in').onchange = () => { const f = $('cmp-in').files && $('cmp-in').files[0]; if (!f) return; const u = URL.createObjectURL(f), im = new Image();
      im.onload = () => { const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)); cv.width = Math.round(im.naturalWidth * k); cv.height = Math.round(im.naturalHeight * k); img = im; pts = [];
        $('cmp-caja').hidden = false; $('cmp-ops').hidden = false; $('cmp-res').textContent = ''; ctx.drawImage(img, 0, 0, cv.width, cv.height); datos = ctx.getImageData(0, 0, cv.width, cv.height); pintarBase(); pedir(); };
      im.src = u; };
    $('cmp-otra').onclick = () => { if (!img) return; pts = []; $('cmp-res').textContent = ''; pintarBase(); pedir(); };
    cv.onclick = e => { if (!img || pts.length >= 4) return; const r = cv.getBoundingClientRect(); pts.push([(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]); pintarBase(); pedir(); if (pts.length === 4) analizar(); };
    function lum(x, y) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= cv.width || y >= cv.height) return 255; const i = (y * cv.width + x) * 4, d = datos.data; return 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; }
    function analizar() {
      const H = homografia([[0, 0], [o.w, 0], [o.w, o.h], [0, o.h]], pts); if (!H) { $('cmp-res').textContent = 'No se ha podido enderezar la foto: vuelve a marcar las esquinas.'; return; }
      // Claridad del papel: la mediana de una rejilla dentro del papel
      const mu = []; for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) { const [x, y] = H(o.w * i / 12, o.h * j / 12); mu.push(lum(x, y)); } mu.sort((a, b) => a - b);
      const papel = mu[Math.floor(mu.length * 0.6)], umbral = papel * 0.72;
      let bien = 0, total = 0; const marcas = [];
      for (const [a, b] of o.segs()) {
        const L = Math.hypot(b.x - a.x, b.y - a.y); if (L < 0.05) continue; const n = Math.max(1, Math.round(L / 0.3)), nx = -(b.y - a.y) / L, ny = (b.x - a.x) / L;
        for (let k = 0; k <= n; k++) { const t = (k + 0.5) / (n + 1), px = a.x + (b.x - a.x) * t, py = a.y + (b.y - a.y) * t; if (px < 0.3 || py < 0.3 || px > o.w - 0.3 || py > o.h - 0.3) continue;
          let ok = false; for (let d = -0.15; d <= 0.1501 && !ok; d += 0.025) { const [x, y] = H(px + nx * d, py + ny * d); if (lum(x, y) < umbral) ok = true; }
          total++; if (ok) bien++; marcas.push([H(px, py), ok]); }
      }
      pintarBase();
      const r = Math.max(2.5, cv.width / 380);
      for (const [[x, y], ok] of marcas) { ctx.beginPath(); if (ok) { ctx.fillStyle = 'rgba(31,140,80,.85)'; ctx.arc(x, y, r, 0, 7); ctx.fill(); } else { ctx.strokeStyle = '#d0271d'; ctx.lineWidth = r * 0.9; ctx.moveTo(x - r * 1.6, y - r * 1.6); ctx.lineTo(x + r * 1.6, y + r * 1.6); ctx.moveTo(x + r * 1.6, y - r * 1.6); ctx.lineTo(x - r * 1.6, y + r * 1.6); ctx.stroke(); } }
      const pc = total ? Math.round(100 * bien / total) : 0;
      $('cmp-res').textContent = total ? `El ${pc} % de los puntos de las líneas tiene tu trazo a menos de 0,15 cm (puntos verdes); el resto sale con una cruz roja. ${pc >= 85 ? 'Muy bien: tu dibujo coincide con la plantilla.' : pc >= 60 ? 'Bastante bien: mira dónde se juntan las cruces rojas, suele ser donde se acumula el error.' : 'Se separa bastante: comprueba que las esquinas están bien marcadas y que el papel y el tamaño de pieza son los de «Tu papel».'}` : 'No hay líneas dentro del papel para comparar.';
    }
    pedir();
  }
  const api = { tarjeta, enlazar, homografia, ultimo: null };
  return api;
})();
if (typeof module !== 'undefined') module.exports = COMPARAR;
