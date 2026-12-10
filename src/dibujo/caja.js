/* ===== Kit de dibujo · Mi caja de pinturas (kit 1.18, Mosaicos 3.90 · © 2026 Carlos Moreno Otto) =====
   La marca de acuarela y las pinturas que tienes son tuyas, no de un dibujo: se guardan una sola vez para toda la app
   (mosaicos-pinturas-v1: { carta, mias: { carta: [colores] } }) y se cambian en Ajustes › Mi caja de pinturas.
   Antes (kit 1.10 a 1.17) iban en el estado de cada colección (estrellas-v1, rosetas-v1, alicatados-v1: carta y mias);
   la primera vez se juntan aquí.
   CAJA.carta(), CAJA.mias(carta) (Set), CAJA.poner({ carta, mias }) y CAJA.enlazar(EST): EST.carta y EST.mias pasan
   a leer y escribir la caja (no se guardan ya en la colección). CAJA.montar(caja) pone el apartado de Ajustes.
   Al cambiar, avisa con el evento «mosaicos-caja» (detalle: { antes, carta }). Necesita CARTAS y ACUARELA (acuarela.js). */
const CAJA = (function () {
  const CLAVE = 'mosaicos-pinturas-v1', VIEJAS = ['alicatados-v1', 'estrellas-v1', 'rosetas-v1'];
  const leer = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  let C = null;
  function cargar() {
    if (C) return C;
    C = leer(CLAVE);
    if (!C || typeof C !== 'object') {
      // Primera vez: se juntan la marca y las pinturas que hubiera en cada colección
      C = { carta: '', mias: {} };
      for (const k of VIEJAS) {
        const e = leer(k); if (!e || typeof e !== 'object') continue;
        if (!C.carta && typeof CARTAS !== 'undefined' && CARTAS[e.carta]) C.carta = e.carta;
        for (const [c, L] of Object.entries(e.mias || {})) if (Array.isArray(L)) C.mias[c] = [...new Set((C.mias[c] || []).concat(L.map(h => String(h).toLowerCase())))];
      }
      guardar();
    }
    C.mias = C.mias && typeof C.mias === 'object' ? C.mias : {};
    return C;
  }
  function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(C)); } catch (e) { } }
  const carta = () => { const k = cargar().carta; return typeof CARTAS !== 'undefined' && CARTAS[k] ? k : ''; };
  const mias = k => new Set(((cargar().mias || {})[k == null ? carta() : k] || []).map(h => String(h).toLowerCase()));
  function poner(o) {
    cargar(); const antes = carta();
    if (o.carta != null) C.carta = typeof CARTAS !== 'undefined' && CARTAS[o.carta] ? o.carta : '';
    if (o.mias) C.mias = Object.assign({}, o.mias);
    guardar();
    try { window.dispatchEvent(new CustomEvent('mosaicos-caja', { detail: { antes, carta: carta() } })); } catch (e) { }
  }
  // Otra pestaña o la portada cambian la caja: se vuelve a leer
  try { window.addEventListener('storage', e => { if (e.key === CLAVE) { C = null; const k = carta(); window.dispatchEvent(new CustomEvent('mosaicos-caja', { detail: { antes: k, carta: k } })); } }); } catch (e) { }
  // EST.carta y EST.mias de una colección pasan a ser los de la caja (sin guardarse en la colección)
  function enlazar(EST) {
    if (!EST || typeof EST !== 'object') return EST;
    cargar(); delete EST.carta; delete EST.mias;
    Object.defineProperty(EST, 'carta', { get: carta, set: v => poner({ carta: v }), enumerable: false, configurable: true });
    Object.defineProperty(EST, 'mias', { get: () => cargar().mias, set: v => poner({ mias: v || {} }), enumerable: false, configurable: true });
    return EST;
  }

  // ---- Ajustes › Mi caja de pinturas ----
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // Bilingüe con tr(es, en) de la página (en las colecciones, INGLES no toca lo que ya está en inglés)
  const L = (es, en) => typeof tr === 'function' ? tr(es, en) : es;
  function montar(caja) {
    if (!caja || typeof CARTAS === 'undefined') return;
    caja.innerHTML = `<p class="muted" style="margin:0 0 6px">${L('La marca de acuarela con la que pintas y las pinturas que tienes. Valen para todos los dibujos: en Pintar, la paleta «Con mis pinturas», el pincel, las mezclas y la lista de la compra usan las tuyas.', 'The watercolour brand you paint with and the paints you own. They apply to every drawing: in Paint, the «With my paints» palette, the brush, the mixes and the shopping list use yours.')}</p>
      <p style="margin:0 0 4px" id="caja-h">${L('Marca', 'Brand')}</p>
      <div class="ops" role="group" aria-labelledby="caja-h" id="caja-cartas"><button data-cv="">${L('Ninguna', 'None')}</button>${Object.entries(CARTAS).map(([k, v]) => `<button data-cv="${k}">${esc(v.nombre)}${k === 'wn' ? ' (W&amp;N)' : ''}</button>`).join('')}</div>
      <div id="caja-pint" hidden>
        <p class="mt" style="margin-bottom:4px" id="caja-n"></p>
        <label class="kit-campo caja-buscar"><span>${L('Buscar una pintura', 'Find a paint')}</span><input type="search" id="caja-q" autocomplete="off" enterkeyhint="search"></label>
        <label class="fila"><input type="checkbox" id="caja-solo"> ${L('Ver solo las que tengo', 'Show only the ones I own')}</label>
        <p class="muted" style="margin:0 0 4px">${L('De claro a oscuro. El número es la claridad: 1, muy clara; 9, muy oscura.', 'From light to dark. The number is the lightness: 1, very light; 9, very dark.')}</p>
        <div class="caja-l" id="caja-l" role="group" aria-labelledby="caja-n"></div>
        <p class="muted" id="caja-vacia" hidden></p>
        <div class="ops mt"><button id="caja-nada">${L('Quitar todas', 'Untick all')}</button></div>
      </div>
      <p class="muted" id="caja-msg" role="status" aria-live="polite" style="margin:4px 0 0"></p>`;
    const $ = id => caja.querySelector('#' + id);
    let hecha = null;
    function pintar() {
      const k = carta(), M = mias(k);
      $('caja-cartas').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.cv === k));
      $('caja-pint').hidden = !k; if (!k) return;
      const K = CARTAS[k], n = K.colores.length;
      $('caja-n').textContent = M.size ? L(`Tus pinturas de ${K.nombre}: ${M.size} de ${n}`, `Your ${K.nombre} paints: ${M.size} of ${n}`) : L(`Marca las pinturas de ${K.nombre} que tienes (${n})`, `Tick the ${K.nombre} paints you own (${n})`);
      if (hecha !== k) {
        hecha = k;
        $('caja-l').innerHTML = ACUARELA.ordenada(k).map(c => { const nm = ACUARELA.nombre(c), h = c[3].toLowerCase(), v = ACUARELA.n9(h);
          return `<label class="fila" data-q="${esc(nm.toLowerCase())}"><input type="checkbox" data-h="${h}" aria-label="${esc(nm)}, ${L('claridad', 'lightness')} ${v}"><i style="background:${h}" aria-hidden="true"></i><span translate="no">${esc(nm)}</span><b class="cl" aria-hidden="true">${v}</b></label>`; }).join('');
      }
      $('caja-l').querySelectorAll('input').forEach(x => { x.checked = M.has(x.dataset.h); });
      $('caja-nada').disabled = !M.size; filtrar();
    }
    function filtrar() {
      const q = $('caja-q').value.trim().toLowerCase(), solo = $('caja-solo').checked; let n = 0;
      $('caja-l').querySelectorAll('label').forEach(l => { const v = (!q || l.dataset.q.includes(q)) && (!solo || l.querySelector('input').checked); l.hidden = !v; if (v) n++; });
      $('caja-vacia').hidden = n > 0; $('caja-vacia').textContent = solo && !q ? L('Aún no has marcado ninguna pintura.', 'You have not ticked any paint yet.') : L('Ninguna pintura con ese nombre.', 'No paint with that name.');
    }
    const decir = t => { $('caja-msg').textContent = t; };
    $('caja-cartas').onclick = e => { const b = e.target.closest('button'); if (!b) return; poner({ carta: b.dataset.cv }); pintar(); decir(b.dataset.cv ? L(`Marca elegida: ${CARTAS[b.dataset.cv].nombre}.`, `Brand chosen: ${CARTAS[b.dataset.cv].nombre}.`) : L('Sin marca de acuarela.', 'No watercolour brand.')); };
    $('caja-l').onchange = e => { const x = e.target; if (!x.dataset || !x.dataset.h) return; const k = carta(), M = mias(k); if (x.checked) M.add(x.dataset.h); else M.delete(x.dataset.h);
      poner({ mias: Object.assign({}, cargar().mias, { [k]: [...M] }) }); pintar(); decir(M.size === 1 ? L('1 pintura marcada.', '1 paint ticked.') : L(`${M.size} pinturas marcadas.`, `${M.size} paints ticked.`)); };
    $('caja-nada').onclick = () => { const k = carta(); poner({ mias: Object.assign({}, cargar().mias, { [k]: [] }) }); pintar(); decir(L('Ninguna pintura marcada.', 'No paint ticked.')); };
    $('caja-q').oninput = filtrar; $('caja-solo').onchange = filtrar;
    window.addEventListener('mosaicos-caja', () => pintar());
    pintar();
  }
  return { carta, mias, poner, enlazar, montar, CLAVE };
})();
if (typeof module !== 'undefined') module.exports = { CAJA };
