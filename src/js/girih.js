/* ===== 4.7 · Componer con las teselas girih (Saber más) · © 2026 Carlos Moreno Otto =====
   Se empieza con un decágono. Se elige una pieza (decágono, pentágono, hexágono alargado, pajarita o rombo) y se toca un lado
   libre: la pieza se pega por ese lado. Si no cabe, se prueba con sus otros lados; «Girar la pieza» cambia el lado que se pega.
   Cada pieza lleva sus líneas de lazo a 54° (método de Hankin), así que al juntarlas sale el patrón de estrellas de diez. */
const GIRIH = (function () {
  const R = Math.PI / 180, f = v => v.toFixed(3);
  const poli = angs => { let x = 0, y = 0, a = 0; const P = [[0, 0]]; angs.slice(0, -1).forEach(g => { x += Math.cos(a * R); y += Math.sin(a * R); P.push([x, y]); a += 180 - g; }); return P; };
  const FORMAS = { dec: poli(Array(10).fill(144)), pen: poli(Array(5).fill(108)), hex: poli([72, 144, 144, 72, 144, 144]), paj: poli([72, 72, 216, 72, 72, 216]), rom: poli([72, 108, 72, 108]) };
  const NOM = () => [['dec', tr('Decágono', 'Decagon')], ['pen', tr('Pentágono', 'Pentagon')], ['hex', tr('Hexágono', 'Hexagon')], ['paj', tr('Pajarita', 'Bowtie')], ['rom', tr('Rombo', 'Rhombus')]];
  const st = { piezas: [], elegida: 'pen', giro: 0, verPiezas: true };
  const inicio = () => { st.piezas = [{ k: 'dec', P: FORMAS.dec.map(p => [p[0], p[1]]) }]; };
  // ---- Geometría ----
  const lados = P => P.map((p, i) => [p, P[(i + 1) % P.length]]);
  const clave = (a, b) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; return Math.round(m[0] * 1000) + ',' + Math.round(m[1] * 1000); };
  function libres() {
    const cuenta = {}; st.piezas.forEach(t => lados(t.P).forEach(([a, b]) => { const k = clave(a, b); cuenta[k] = (cuenta[k] || 0) + 1; }));
    const L = []; st.piezas.forEach(t => lados(t.P).forEach(([a, b]) => { if (cuenta[clave(a, b)] === 1) L.push([a, b]); })); return L;
  }
  const dentro = (pt, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > pt[1]) !== (b[1] > pt[1]) && pt[0] < (b[0] - a[0]) * (pt[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  // Puntos justo por dentro de cada lado (sirven también en la pajarita, que no es convexa)
  const interiores = P => lados(P).map(([a, b]) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = [-(b[1] - a[1]), b[0] - a[0]]; return [m[0] + n[0] * 0.02, m[1] + n[1] * 0.02]; });
  const cruzan = ([a, b], [c, d]) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); const e = 1e-6;
    const d1 = o(a, b, c), d2 = o(a, b, d), d3 = o(c, d, a), d4 = o(c, d, b); return ((d1 > e && d2 < -e) || (d1 < -e && d2 > e)) && ((d3 > e && d4 < -e) || (d3 < -e && d4 > e)); };
  const solapan = (A, B) => interiores(A).some(p => dentro(p, B)) || interiores(B).some(p => dentro(p, A)) || lados(A).some(s => lados(B).some(t => cruzan(s, t)));
  // La pieza k pegada al lado a→b por su lado e (la pieza nueva lo recorre de b a a, por fuera)
  function pegar(k, a, b, e) {
    const Q = FORMAS[k], q0 = Q[e], q1 = Q[(e + 1) % Q.length];
    const ang = Math.atan2(a[1] - b[1], a[0] - b[0]) - Math.atan2(q1[1] - q0[1], q1[0] - q0[0]), c = Math.cos(ang), s = Math.sin(ang);
    return Q.map(p => { const x = p[0] - q0[0], y = p[1] - q0[1]; return [b[0] + x * c - y * s, b[1] + x * s + y * c]; });
  }
  function poner(i) {
    const [a, b] = libres()[i], n = FORMAS[st.elegida].length;
    for (let t = 0; t < n; t++) { const P = pegar(st.elegida, a, b, (st.giro + t) % n); if (!st.piezas.some(x => solapan(P, x.P))) { st.piezas.push({ k: st.elegida, P }); return true; } }
    return false;
  }
  // ---- Dibujo ----
  function svg() {
    const todos = st.piezas.flatMap(t => t.P), xs = todos.map(p => p[0]), ys = todos.map(p => -p[1]), m = 0.8;
    const x0 = Math.min(...xs) - m, y0 = Math.min(...ys) - m, w = Math.max(Math.max(...xs) - x0 + m, 5), h = Math.max(Math.max(...ys) - y0 + m, 4);
    const camino = P => 'M' + P.map(p => f(p[0]) + ' ' + f(-p[1])).join('L') + 'Z';
    let o = `<svg viewBox="${f(x0)} ${f(y0)} ${f(w)} ${f(h)}" class="gc-svg" role="group" aria-label="${tr('Tu composición', 'Your composition')}"><defs>`;
    st.piezas.forEach((t, i) => { o += `<clipPath id="gc-c${i}"><path d="${camino(t.P)}"/></clipPath>`; });
    o += '</defs>';
    st.piezas.forEach((t, i) => {
      o += `<path d="${camino(t.P)}" class="gc-p${st.verPiezas ? '' : ' gc-oculta'}"/>`;
      const L = HANKIN.lineas(t.P, 54);
      o += `<path clip-path="url(#gc-c${i})" class="gc-l" d="${L.map(([a, b]) => `M${f(a[0])} ${f(-a[1])}L${f(b[0])} ${f(-b[1])}`).join('')}"/>`;
    });
    libres().forEach(([a, b], i) => {
      const d = `M${f(a[0])} ${f(-a[1])}L${f(b[0])} ${f(-b[1])}`;
      o += `<g class="gc-lado" data-i="${i}" tabindex="0" role="button" aria-label="${tr('Pegar en el lado ', 'Attach to side ')}${i + 1}"><path d="${d}" class="gc-toque"/><path d="${d}" class="gc-marca"/></g>`;
    });
    return o + '</svg>';
  }
  let raiz = null;
  function pintar(el) {
    if (el) raiz = el; if (!raiz) return; if (!st.piezas.length) inicio();
    raiz.innerHTML = `<h3 class="gc-t">${tr('Componer con las teselas', 'Compose with the tiles')}</h3>
      <p class="muted">${tr('Elige una pieza y toca un lado libre (marcado con rayas) para pegarla. Las líneas de lazo siguen de una pieza a otra.', 'Choose a tile and tap a free side (dashed) to attach it. The strapwork lines continue from one tile to the next.')}</p>
      <div class="ops gc-piezas" role="group" aria-label="${tr('Pieza', 'Tile')}">${NOM().map(([k, n]) => `<button data-k="${k}" aria-pressed="${k === st.elegida}">${n}</button>`).join('')}</div>
      <div class="gc-marco">${svg()}</div>
      <p class="gc-msg muted" role="status" aria-live="polite">${tr(`${st.piezas.length} ${st.piezas.length === 1 ? 'pieza' : 'piezas'}`, `${st.piezas.length} ${st.piezas.length === 1 ? 'tile' : 'tiles'}`)}</p>
      <div class="ops"><button data-acc="girar">${tr('Girar la pieza', 'Turn the tile')}</button><button data-acc="deshacer"${st.piezas.length > 1 ? '' : ' disabled'}>${tr('Deshacer', 'Undo')}</button><button data-acc="nuevo">${tr('Empezar de nuevo', 'Start again')}</button>
      <label class="fila"><input type="checkbox" data-acc="ver"${st.verPiezas ? ' checked' : ''}> ${tr('Ver las piezas', 'Show the tiles')}</label></div>`;
    raiz.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { st.elegida = b.dataset.k; st.giro = 0; pintar(); raiz.querySelector(`[data-k="${st.elegida}"]`).focus(); });
    const msg = t => { raiz.querySelector('.gc-msg').textContent = t; };
    const tocar = g => { const ok = poner(+g.dataset.i); pintar(); if (!ok) msg(tr('Esa pieza no cabe ahí: prueba con otra o en otro lado.', 'That tile does not fit there: try another one or another side.')); };
    raiz.querySelectorAll('.gc-lado').forEach(g => { g.onclick = () => tocar(g); g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tocar(g); } }; });
    raiz.querySelector('[data-acc="girar"]').onclick = () => { st.giro = (st.giro + 1) % FORMAS[st.elegida].length; msg(tr(`Se pegará por el lado ${st.giro + 1} de la pieza.`, `It will attach by side ${st.giro + 1} of the tile.`)); };
    raiz.querySelector('[data-acc="deshacer"]').onclick = () => { if (st.piezas.length > 1) st.piezas.pop(); pintar(); };
    raiz.querySelector('[data-acc="nuevo"]').onclick = () => { inicio(); pintar(); };
    raiz.querySelector('[data-acc="ver"]').onchange = e => { st.verPiezas = e.target.checked; pintar(); };
  }
  return { pintar, FORMAS, pegar, solapan, estado: st };
})();
