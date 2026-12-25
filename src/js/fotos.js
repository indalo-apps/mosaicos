/* ===== 3.14 · Fotos de tu papel por etapas (se guardan solo en este dispositivo, en IndexedDB) =====
   FOTOS.guardar(file, { pag, id, nombre, etapa }) → Promise   (la foto se reduce a 1280 px de lado, JPEG)
   FOTOS.lista({ pag, id }) → Promise<[{ k, pag, id, nombre, etapa, t, blob }]>   (sin filtro: todas)
   FOTOS.borrar(k) → Promise
   FOTOS.tarjeta(o) → html de la tarjeta «Tu dibujo en fotos»; FOTOS.enlazar(o, el) le pone los botones */
const FOTOS = (function () {
  const BD = 'mosaicos-fotos', TABLA = 'fotos';
  let bd = null;
  const abrir = () => bd || (bd = new Promise((ok, mal) => {
    try { const r = indexedDB.open(BD, 1); r.onupgradeneeded = () => r.result.createObjectStore(TABLA, { keyPath: 'k' }); r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); } catch (e) { mal(e); }
  }));
  const tx = (modo, f) => abrir().then(db => new Promise((ok, mal) => { const t = db.transaction(TABLA, modo), s = t.objectStore(TABLA), r = f(s); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => mal(t.error || new Error('Transacción cancelada')); }));
  function reducir(file) {
    return new Promise((ok, mal) => {
      const u = URL.createObjectURL(file), im = new Image();
      im.onload = () => { const k = Math.min(1, 1280 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(b => b ? ok(b) : mal(new Error('sin imagen')), 'image/jpeg', 0.82); };
      im.onerror = () => { URL.revokeObjectURL(u); mal(new Error('no es una imagen')); }; im.src = u;
    });
  }
  async function guardar(file, m) { const blob = await reducir(file), t = Date.now(); const reg = Object.assign({ k: m.pag + '|' + m.id + '|' + t, t, blob }, m); await tx('readwrite', s => s.put(reg)); return reg; }
  const lista = (f, estricta = false) => { const p = tx('readonly', s => s.getAll()).then(L => (L || []).filter(x => (!f || ((!f.pag || x.pag === f.pag) && (!f.id || x.id === f.id)))).sort((a, b) => a.t - b.t)); return estricta ? p : p.catch(() => []); };
  const borrar = k => tx('readwrite', s => s.delete(k));
  const sustituir = fotos => tx('readwrite', s => { s.clear(); fotos.forEach(x => s.put(x)); });
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const ETQ = { proyecto: 'Empezar', trazar: 'Trazar', trazado: 'Trazar', teselar: 'Trazar', papel: 'Calcar', imprimir: 'Calcar', colorear: 'Pintar', obra: 'Terminar' };
  const fecha = t => new Date(t).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
  const V8 = () => document.documentElement.classList.contains('v8');   // 8.1 · con las pantallas sencillas son «pasos» y el tercero es «Pasar al papel»
  const tarjeta = o => `<section class="tarj fotos-tarj" id="fotos-tarj"><h2 style="margin-top:0">📷 Tu dibujo en fotos</h2>
    <p class="muted" style="margin-top:0">Haz una foto de tu papel al acabar cada ${V8() ? 'paso' : 'etapa'} y verás cómo avanza. Se guardan solo en este dispositivo; las ves también en «Mis dibujos».</p>
    <label class="fila foto-et-f" for="foto-et"><span>${V8() ? '¿De qué paso es la foto?' : '¿De qué etapa es la foto?'}</span> <select id="foto-et">${[['trazar', 'Trazar'], ['papel', V8() ? 'Pasar al papel' : 'Calcar'], ['colorear', 'Pintar'], ['obra', V8() ? 'Terminado' : 'Terminar']].map(([k, n]) => `<option value="${k}"${k === 'obra' ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
    <label class="btn-foto"><input type="file" accept="image/*" id="foto-in"> <span>📷 Añadir una foto</span></label>
    <p class="muted" id="foto-msg" role="status" aria-live="polite" style="margin:6px 0 0"></p>
    <ul class="fotos" id="fotos-lista"></ul></section>`;
  async function pintar(o, ul, msg) {
    const L = await lista({ pag: o.pag, id: o.id });
    ul.querySelectorAll('img').forEach(i => URL.revokeObjectURL(i.src));
    ul.innerHTML = L.map(x => `<li><figure><img src="${URL.createObjectURL(x.blob)}" alt="Foto de ${esc(ETQ[x.etapa] || x.etapa)}, ${esc(fecha(x.t))}"><figcaption>${esc(ETQ[x.etapa] || x.etapa)} · ${esc(fecha(x.t))}</figcaption></figure><button data-k="${esc(x.k)}" aria-label="Borrar la foto de ${esc(ETQ[x.etapa] || x.etapa)}, ${esc(fecha(x.t))}">Borrar</button></li>`).join('');
    ul.hidden = !L.length; if (msg && !msg.textContent) msg.textContent = L.length ? `${L.length} ${L.length === 1 ? 'foto' : 'fotos'} de este dibujo.` : '';
  }
  function enlazar(o, raiz) {
    const inp = raiz.querySelector('#foto-in'), ul = raiz.querySelector('#fotos-lista'), msg = raiz.querySelector('#foto-msg'); if (!inp) return;
    if (typeof indexedDB === 'undefined') { raiz.querySelector('#fotos-tarj').hidden = true; return; }
    inp.onchange = async () => { const f = inp.files && inp.files[0]; if (!f) return; msg.textContent = 'Guardando…';
      const se = raiz.querySelector('#foto-et'); try { await guardar(f, { pag: o.pag, id: o.id, nombre: o.nombre, etapa: se ? se.value : o.etapa }); msg.textContent = 'Foto guardada.'; } catch (e) { msg.textContent = 'No se ha podido guardar la foto.'; }
      inp.value = ''; pintar(o, ul, null); };
    ul.onclick = async e => { const b = e.target.closest('[data-k]'); if (!b || !confirm(tr('¿Borrar esta foto? No se puede deshacer.', 'Delete this photo? This cannot be undone.'))) return; try { await borrar(b.dataset.k); msg.textContent = tr('Foto borrada.', 'Photo deleted.'); pintar(o, ul, null); } catch (e) { msg.textContent = tr('No se ha podido borrar la foto.', 'The photo could not be deleted.'); } };
    pintar(o, ul, msg);
  }
  return { guardar, lista, borrar, sustituir, restaurar: reg => tx('readwrite', s => s.put(reg)), tarjeta, enlazar, ETQ, fecha };
})();
