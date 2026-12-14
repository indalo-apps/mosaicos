/* ===== Explorar el ángulo de las estrellas: el método de Hankin (3.10) · © 2026 Carlos Moreno Otto =====
   E. H. Hankin (1925): sobre una red de polígonos, del punto medio de cada lado salen dos líneas que forman con el lado
   el mismo ángulo (el «ángulo de contacto»), una hacia cada esquina; cada línea se corta con la del lado vecino.
   Con ángulos pequeños salen estrellas abiertas; con grandes, puntas afiladas. La red va fina y a rayas; el dibujo, grueso. */
const HANKIN = (function () {
  // 3.20: en español o en inglés (EN, de la página); antes, en inglés solo lo traducía ingles.js en Estrellas y Rosetas
  const EN_ = typeof EN !== 'undefined' && !!EN, T = (es, en) => EN_ ? en : es, nom = R => EN_ ? R.en : R.n;
  const R3 = Math.sqrt(3), S2 = Math.SQRT2, AP10 = 1 / (2 * Math.tan(Math.PI / 10));   // AP10: apotema del decágono de lado 1
  const reg = (n, cx, cy, R, a0) => Array.from({ length: n }, (_, k) => { const a = (a0 + 360 * k / n) * Math.PI / 180; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; });
  // Redes: celda que se repite (v1, v2) y sus polígonos regulares (lado 1, en sentido antihorario)
  const REDES = {
    cuad: { n: 'Cuadrados', en: 'Squares', v1: [1, 0], v2: [0, 1], pol: () => [reg(4, 0.5, 0.5, 1 / S2, 45)], def: 45, sis: 'cuatro' },
    hex: { n: 'Hexágonos', en: 'Hexagons', v1: [R3, 0], v2: [R3 / 2, 1.5], pol: () => [reg(6, 0, 0, 1, 30)], def: 60, sis: 'reg' },
    tri: { n: 'Triángulos', en: 'Triangles', v1: [1, 0], v2: [0.5, R3 / 2], pol: () => [[[0, 0], [1, 0], [0.5, R3 / 2]], [[1, 0], [1.5, R3 / 2], [0.5, R3 / 2]]], def: 60, sis: 'reg' },
    oct: { n: 'Octógonos y cuadrados', en: 'Octagons and squares', v1: [1 + S2, 0], v2: [0, 1 + S2], pol: () => [reg(8, 0, 0, 1 / (2 * Math.sin(Math.PI / 8)), 22.5), reg(4, (1 + S2) / 2, (1 + S2) / 2, 1 / S2, 0)], def: 45, sis: 'cuatro' },
    trihex: { n: 'Hexágonos y triángulos', en: 'Hexagons and triangles', v1: [2, 0], v2: [1, R3], pol: () => [reg(6, 0, 0, 1, 0), [[1, 0], [1.5, R3 / 2], [0.5, R3 / 2]], [[-0.5, R3 / 2], [0.5, R3 / 2], [0, R3]]], def: 60, sis: 'reg' },
    // 3.19 · Más redes del «sistema de polígonos regulares» de Jay Bonner (triángulos, cuadrados, hexágonos y dodecágonos)
    t12: { n: 'Dodecágonos y triángulos', en: 'Dodecagons and triangles', v1: [2 + R3, 0], v2: [(2 + R3) / 2, (2 + R3) * R3 / 2], pol: () => { const d = 2 + R3, k = 1 / R3;
      const c = [d / 2, d * R3 / 6], e = [d, d * R3 / 3]; return [reg(12, 0, 0, 1 / (2 * Math.sin(Math.PI / 12)), 15), reg(3, c[0], c[1], k, 30), reg(3, e[0], e[1], k, 90)]; }, def: 60, sis: 'reg' },
    d12: { n: 'Dodecágonos, hexágonos y cuadrados', en: 'Dodecagons, hexagons and squares', v1: [3 + R3, 0], v2: [(3 + R3) / 2, (3 + R3) * R3 / 2], pol: () => { const d = 3 + R3, h = d / R3;
      const sq = a => reg(4, d / 2 * Math.cos(a * Math.PI / 180), d / 2 * Math.sin(a * Math.PI / 180), 1 / S2, a + 45);
      return [reg(12, 0, 0, 1 / (2 * Math.sin(Math.PI / 12)), 15), sq(0), sq(60), sq(120), reg(6, h * Math.cos(Math.PI / 6), h * Math.sin(Math.PI / 6), 1, 0), reg(6, h * Math.cos(Math.PI / 2), h * Math.sin(Math.PI / 2), 1, 0)]; }, def: 60, sis: 'reg' },
    r3464: { n: 'Hexágonos, cuadrados y triángulos', en: 'Hexagons, squares and triangles', v1: [1 + R3, 0], v2: [(1 + R3) / 2, (1 + R3) * R3 / 2], pol: () => { const d = 1 + R3, h = d / R3;
      const sq = a => reg(4, d / 2 * Math.cos(a * Math.PI / 180), d / 2 * Math.sin(a * Math.PI / 180), 1 / S2, a + 45);
      return [reg(6, 0, 0, 1, 30), sq(0), sq(60), sq(120), reg(3, h * Math.cos(Math.PI / 6), h * Math.sin(Math.PI / 6), 1 / R3, 90), reg(3, h * Math.cos(Math.PI / 2), h * Math.sin(Math.PI / 2), 1 / R3, 30)]; }, def: 60, sis: 'reg' },
    e33344: { n: 'Cuadrados y triángulos en hileras', en: 'Squares and triangles in rows', v1: [1, 0], v2: [0.5, 1 + R3 / 2], pol: () => [[[0, 0], [1, 0], [1, 1], [0, 1]], [[0, 1], [1, 1], [0.5, 1 + R3 / 2]], [[1, 1], [1.5, 1 + R3 / 2], [0.5, 1 + R3 / 2]]], def: 60, sis: 'reg' },
    // 4.7 · Red de diez (girih): decágonos que comparten lados, en una red de 72°, y entre ellos hexágonos alargados (dos de las
    // cinco teselas girih). Con 54° (abertura de 72°) salen las estrellas de diez clásicas de las teselas girih.
    dec: { n: 'Decágonos y hexágonos (girih)', en: 'Decagons and hexagons (girih)', v1: [2 * AP10, 0], v2: [2 * AP10 * Math.cos(Math.PI * 2 / 5), 2 * AP10 * Math.sin(Math.PI * 2 / 5)], pol: () => {
      const Rd = 1 / (2 * Math.sin(Math.PI / 10)), v = (c, g) => [c[0] + Rd * Math.cos(g * Math.PI / 180), c[1] + Rd * Math.sin(g * Math.PI / 180)];
      const O = [0, 0], B = [2 * AP10, 0], C = [2 * AP10 * Math.cos(Math.PI * 2 / 5), 2 * AP10 * Math.sin(Math.PI * 2 / 5)], D = [B[0] + C[0], B[1] + C[1]];
      return [reg(10, 0, 0, Rd, 18), [v(O, 18), v(B, 126), v(B, 90), v(D, 198), v(C, 306), v(O, 54)]]; }, def: 54, sis: 'diez' },
    // 3.14 · Crea tu estrella: un polígono de n lados (5 a 16) con las líneas de Hankin; no se repite
    tu: { n: 'Tu estrella', en: 'Your star', suelta: true, pol: n => [reg(n, 0, 0, 2.7, 90)], def: 60 }
  };
  // 3.19 · Las tres familias de Jay Bonner (Islamic Geometric Patterns, 2017, cap. 2): por la abertura de las dos líneas que se
  // cruzan en el centro de cada lado. Abertura = 180° − 2 × ángulo de contacto. En el sistema de polígonos regulares, 60°, 90° y 120°;
  // en los sistemas de cuatro, 45°, 90° y 135°. (La cuarta familia, «de dos puntos», no sale con este método: va explicada en Saber más.)
  const FAM = { reg: { aguda: 60, media: 45, obtusa: 30 }, cuatro: { aguda: 67.5, media: 45, obtusa: 22.5 }, diez: { aguda: 72, media: 54, obtusa: 36 } };   // 4.7: diez, aberturas de 36°, 72° y 108°
  const FAMN = EN_ ? { aguda: 'Acute', media: 'Median', obtusa: 'Obtuse' } : { aguda: 'Aguda', media: 'Mediana', obtusa: 'Obtusa' };
  const num = v => { const t = (Math.round(v * 10) / 10).toString(); return EN_ ? t : t.replace('.', ','); };
  const area = P => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
  // Las líneas de Hankin de un polígono con ángulo de contacto th (grados)
  function lineas(P, th) {
    if (area(P) < 0) P = P.slice().reverse();
    const n = P.length, t = th * Math.PI / 180, c = P.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n], [0, 0]), out = [];
    const lado = i => { const A = P[i], B = P[(i + 1) % n], L = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], nr = [-u[1], u[0]];
      return { M: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], haciaB: [u[0] * Math.cos(t) + nr[0] * Math.sin(t), u[1] * Math.cos(t) + nr[1] * Math.sin(t)], haciaA: [-u[0] * Math.cos(t) + nr[0] * Math.sin(t), -u[1] * Math.cos(t) + nr[1] * Math.sin(t)] }; };
    for (let i = 0; i < n; i++) {
      const a = lado(i), b = lado((i + 1) % n), d1 = a.haciaB, d2 = b.haciaA, cr = d1[0] * d2[1] - d1[1] * d2[0];
      if (Math.abs(cr) < 1e-9) continue;
      const w = [b.M[0] - a.M[0], b.M[1] - a.M[1]], s = (w[0] * d2[1] - w[1] * d2[0]) / cr;
      let X = [a.M[0] + d1[0] * s, a.M[1] + d1[1] * s];
      // si las líneas se cortan más allá del centro (ángulos muy grandes), se paran en el centro
      const V = P[(i + 1) % n], hacia = [V[0] - c[0], V[1] - c[1]], k = ((X[0] - c[0]) * hacia[0] + (X[1] - c[1]) * hacia[1]) / (hacia[0] ** 2 + hacia[1] ** 2);
      if (s < 0 || k < 0) X = c;
      out.push([a.M, X], [X, b.M]);
    }
    return out;
  }
  function svg(red, th, verRed) {
    const R = REDES[red], W = 8, H = 6, polis = [], f = v => v.toFixed(3);
    const base = R.pol(st.n);
    if (R.suelta) polis.push(...base);
    else for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) {
      const dx = i * R.v1[0] + j * R.v2[0], dy = i * R.v1[1] + j * R.v2[1];
      for (const P of base) { const Q = P.map(p => [p[0] + dx, p[1] + dy]); if (Q.some(p => p[0] > -W / 2 - 1 && p[0] < W / 2 + 1 && p[1] > -H / 2 - 1 && p[1] < H / 2 + 1)) polis.push(Q); }
    }
    const Y = y => -y;
    let rd = '', dib = '';
    if (verRed) for (const P of polis) rd += 'M' + P.map(p => f(p[0]) + ',' + f(Y(p[1]))).join('L') + 'Z';
    for (const P of polis) for (const [a, b] of lineas(P, th)) dib += `M${f(a[0])},${f(Y(a[1]))}L${f(b[0])},${f(Y(b[1]))}`;
    return `<svg class="hk-svg" viewBox="${-W / 2} ${-H / 2} ${W} ${H}" role="img" aria-label="${R.suelta ? T(`Tu estrella de ${st.n} puntas`, `Your star with ${st.n} points`) : nom(R)}${T(' con un ángulo de contacto de ', ' with a contact angle of ')}${num(th)}°" preserveAspectRatio="xMidYMid slice">`
      + (verRed ? `<path d="${rd}" fill="none" stroke="currentColor" stroke-opacity=".45" stroke-width="1" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/>` : '')
      + `<path d="${dib}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
  }
  let st = { red: 'hex', th: 60, ver: true, n: 10 };
  try { st = Object.assign(st, JSON.parse(localStorage.getItem('mosaicos-hankin') || '{}')); } catch (e) { }
  const guardar = () => { try { localStorage.setItem('mosaicos-hankin', JSON.stringify(st)); } catch (e) { } };
  let repintar = null;
  function crear() {
    if (document.getElementById('dlg-hankin')) return;
    const d = document.createElement('div'); d.className = 'dlg'; d.id = 'dlg-hankin'; d.hidden = true;
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'hk-tit');
    d.innerHTML = `<div class="hoja hoja-ancha"><button class="x" id="hk-x" aria-label="${T('Cerrar', 'Close')}">✕</button>
      <h2 id="hk-tit">${T('El ángulo de las estrellas · crea tu estrella', 'The angle of stars · create your star')}</h2>
      <p class="muted" style="margin:0 0 10px">${T('Método de Hankin (1925): sobre una red de polígonos, del centro de cada lado salen dos líneas con el mismo ángulo, una hacia cada esquina, hasta cortarse con las del lado de al lado. Cambia el ángulo y mira cómo las estrellas se abren o se afilan. Fino y a rayas, la red; grueso, el dibujo.', 'Hankin’s method (1925): on a grid of polygons, two lines leave the midpoint of each side at the same angle, one towards each corner, until they meet the lines from the next side. Change the angle and watch the stars open up or sharpen. Thin and dashed: the grid; thick: the drawing.')}</p>
      <div class="ops" id="hk-red" role="group" aria-label="${T('Red de polígonos', 'Polygon grid')}">${Object.entries(REDES).map(([k, r]) => `<button data-r="${k}">${nom(r)}</button>`).join('')}</div>
      <label class="hk-fila" for="hk-th"><span>${T('Ángulo de contacto', 'Contact angle')}</span><b id="hk-v"></b></label>
      <input type="range" id="hk-th" min="10" max="85" step="0.5">
      <div id="hk-famcaja"><div class="ops" id="hk-fam" role="group" aria-label="${T('Familia de Jay Bonner', 'Jay Bonner’s family')}">${Object.entries(FAMN).map(([k, n]) => `<button data-f="${k}">${n}</button>`).join('')}</div>
        <p class="muted" id="hk-fnota" style="margin:4px 0 0"></p></div>
      <div id="hk-tu" hidden><div class="ex-rep"><div><span id="hk-nl">${T('Puntas', 'Points')}</span><div class="paso"><button data-n="-1" aria-label="${T('Una punta menos', 'One point fewer')}">−</button><output id="hk-n" aria-labelledby="hk-nl" aria-live="polite"></output><button data-n="1" aria-label="${T('Una punta más', 'One point more')}">+</button></div></div></div>
        <div class="ops mt"><button id="hk-svg">⬇️ ${T('Descargar tu estrella (SVG, 10 cm)', 'Download your star (SVG, 10 cm)')}</button></div>
        <p class="muted" id="hk-como" style="margin:6px 0 0"></p></div>
      <div class="ops" style="margin-top:6px"><button id="hk-def">${T('Ángulo clásico de esta red', 'Classic angle for this grid')}</button><label class="fila"><input type="checkbox" id="hk-ver"> ${T('Ver la red de polígonos', 'Show the polygon grid')}</label></div>
      <div class="hk-caja" id="hk-dib"></div>
      <p class="muted" id="hk-nota" style="margin:8px 0 0"></p>
      <button class="listo" id="hk-cerrar">${T('Listo', 'Done')}</button></div>`;
    document.body.appendChild(d);
    const $ = id => document.getElementById(id);
    const pintar = repintar = () => {
      const R = REDES[st.red];
      $('hk-red').querySelectorAll('button').forEach(b => { const on = b.dataset.r === st.red; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      $('hk-th').value = st.th; $('hk-v').textContent = num(st.th) + '°'; $('hk-th').setAttribute('aria-valuetext', num(st.th) + T(' grados', ' degrees'));
      const F = FAM[R.sis]; $('hk-famcaja').hidden = !F;
      if (F) {
        let cual = null; $('hk-fam').querySelectorAll('button').forEach(b => { const on = Math.abs(F[b.dataset.f] - st.th) < 0.01; if (on) cual = b.dataset.f; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
        $('hk-fnota').innerHTML = EN_ ? `<span>Jay Bonner’s families: at the midpoint of each side the two lines open ${num(180 - 2 * F.aguda)}° (acute), ${num(180 - 2 * F.media)}° (median) or ${num(180 - 2 * F.obtusa)}° (obtuse).</span> <span>${cual ? `Now they open ${num(180 - 2 * st.th)}°: ${FAMN[cual].toLowerCase()} family.` : `Now they open ${num(180 - 2 * st.th)}°.`}</span>`
          : `<span>Familias de Jay Bonner: en el centro de cada lado las dos líneas se abren ${num(180 - 2 * F.aguda)}° (aguda), ${num(180 - 2 * F.media)}° (mediana) o ${num(180 - 2 * F.obtusa)}° (obtusa).</span> <span>${cual ? `Ahora se abren ${num(180 - 2 * st.th)}°: familia ${FAMN[cual].toLowerCase()}.` : `Ahora se abren ${num(180 - 2 * st.th)}°.`}</span>`;
      } $('hk-ver').checked = st.ver;
      $('hk-dib').innerHTML = svg(st.red, st.th, st.ver);
      $('hk-tu').hidden = !R.suelta; $('hk-n').textContent = st.n;
      if (R.suelta) $('hk-como').textContent = EN_ ? `On paper: draw a regular polygon with ${st.n} sides (divide the circle into ${st.n} parts), mark the midpoint of each side and, from each midpoint, draw two lines at ${num(st.th)}° to the side, inwards, until they cross the lines from the next side.${[7, 9, 11, 13, 14].includes(st.n) ? ` Careful: ${st.n} parts cannot be made exactly with compasses and straightedge; use a protractor or spread the error.` : ''}`
        : `En el papel: dibuja un polígono regular de ${st.n} lados (divide la circunferencia en ${st.n} partes), marca el centro de cada lado y, desde cada centro, traza dos líneas que formen ${num(st.th)}° con el lado, hacia dentro, hasta que se crucen con las del lado de al lado.${[7, 9, 11, 13, 14].includes(st.n) ? ` Ojo: ${st.n} partes no salen exactas con compás y regla; usa transportador o reparte el error.` : ''}`;
      $('hk-nota').textContent = st.th < 35 ? T('Ángulo pequeño: las líneas apenas se separan del lado y salen figuras anchas, casi la propia red.', 'Small angle: the lines barely leave the side and the shapes come out wide, almost the grid itself.')
        : st.th > 70 ? T('Ángulo grande: las líneas se cruzan cerca del centro de cada polígono y las puntas salen muy afiladas.', 'Large angle: the lines cross near the centre of each polygon and the points come out very sharp.')
          : Math.abs(st.th - R.def) < 0.01 ? T(`${num(st.th)}° es el ángulo más usado con ${R.n.toLowerCase()}: compáralo con uno más pequeño y con uno más grande.`, `${num(st.th)}° is the most used angle with ${R.en.toLowerCase()}: compare it with a smaller and a larger one.`) : T('Prueba a dibujarlo: en el papel basta con marcar el centro de cada lado y trazar las dos líneas con el transportador o la escuadra.', 'Try drawing it: on paper you only need to mark the midpoint of each side and draw the two lines with a protractor or set square.');
      guardar();
    };
    $('hk-red').onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; st.red = b.dataset.r; st.th = REDES[st.red].def; pintar(); };
    $('hk-th').oninput = e => { st.th = +e.target.value; pintar(); };
    $('hk-fam').onclick = e => { const b = e.target.closest('[data-f]'); const F = FAM[REDES[st.red].sis]; if (!b || !F) return; st.th = F[b.dataset.f]; pintar(); };
    $('hk-def').onclick = () => { st.th = REDES[st.red].def; pintar(); };
    $('hk-ver').onchange = e => { st.ver = e.target.checked; pintar(); };
    $('hk-tu').querySelector('.paso').onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; st.n = Math.max(5, Math.min(16, st.n + +b.dataset.n)); pintar(); };
    $('hk-svg').onclick = () => {
      const t = svg('tu', st.th, false).replace(/<svg class="hk-svg" viewBox="[^"]*"[^>]*>/, `<svg xmlns="http://www.w3.org/2000/svg" width="100mm" height="100mm" viewBox="-2.8 -2.8 5.6 5.6"><title>${T(`Estrella de ${st.n} puntas`, `${st.n}-pointed star`)}, ${st.th}° · Mosaicos</title>`).replace(/currentColor/g, '#1f1d1a').replace(/ vector-effect="non-scaling-stroke"/g, '').replace('stroke-width="2.6"', 'stroke-width="0.02"');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'image/svg+xml' })); a.download = EN_ ? `star-${st.n}-points-${st.th}.svg` : `estrella-${st.n}-puntas-${st.th}.svg`; document.body.appendChild(a); a.click(); a.remove();
    };
    const cerrar = () => window.cerrarDlg ? window.cerrarDlg('dlg-hankin') : (d.hidden = true);
    $('hk-x').onclick = cerrar; $('hk-cerrar').onclick = cerrar;
    d.addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });
    pintar();
  }
  function abrir(red) { if (red && REDES[red]) { st.red = red; st.th = st.th || REDES[red].def; } crear(); if (repintar) repintar(); if (window.abrirDlg) window.abrirDlg('dlg-hankin'); else { document.getElementById('dlg-hankin').hidden = false; document.getElementById('hk-x').focus(); } }
  return { abrir, lineas, svg, REDES, FAM };
})();
if (typeof module !== 'undefined') module.exports = HANKIN;
