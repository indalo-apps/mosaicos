/* ===== 3.35 · Copia de seguridad (Ajustes de la portada) =====
   Todo lo tuyo vive solo en el navegador de este dispositivo: dibujos, colores, papeles, obras y ajustes (localStorage) y las
   fotos de tu papel (IndexedDB «mosaicos-fotos»). COPIA.guardar() lo junta en un archivo «mosaicos-copia-AAAA-MM-DD.json»
   (en el móvil, por «Compartir», para guardarlo en Archivos); COPIA.leer(file) lo comprueba y COPIA.poner(copia) lo recupera,
   sustituyendo lo de este dispositivo. No se guardan las miniaturas ni las bandas de portada (mosaicos-mini-…, mosaicos-banda-…), que se vuelven a dibujar solas. */
const COPIA = (function () {
  const SI = /^(laceria-|mosaicos-|alicatados-|estrellas-|rosetas-)/, NO = /^mosaicos-(mini|banda|copia|nube)-/;   // 7.1.1: tampoco «nube» (el acceso a la sincronización es de cada aparato)
  const claves = () => { const o = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (SI.test(k) && !NO.test(k)) o.push(k); } return o.sort(); };
  const aTexto = b => new Promise((ok, mal) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => mal(r.error); r.readAsDataURL(b); });
  const aBlob = u => { const m = /^data:([^;,]+)[^,]*,(.*)$/.exec(u); if (!m) throw new Error('foto'); const s = atob(m[2]), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], { type: m[1] }); };
  async function hacer() {
    const datos = {}; for (const k of claves()) datos[k] = localStorage.getItem(k);
    const fotos = [];
    for (const x of await FOTOS.lista(null, true)) { const m = Object.assign({}, x); delete m.blob; m.img = await aTexto(x.blob); fotos.push(m); }
    const v = document.querySelector('meta[name="app-version"]');
    return { app: 'mosaicos', copia: 1, version: v ? v.content : '', fecha: new Date().toISOString(), datos, fotos };
  }
  // 3.42 · La fecha de la última copia (para el aviso de la portada) y cuánto hay guardado
  const FECHA = 'mosaicos-copia-fecha', NOAHORA = 'mosaicos-copia-noahora';
  const apuntar = c => { try { localStorage.setItem(FECHA, c.fecha); localStorage.removeItem(NOAHORA); } catch (e) { } };
  const ultima = () => { try { return localStorage.getItem(FECHA) || ''; } catch (e) { return ''; } };
  const peso = () => claves().reduce((a, k) => a + (localStorage.getItem(k) || '').length, 0);
  async function guardar() {
    const c = await hacer(), nombre = 'mosaicos-copia-' + c.fecha.slice(0, 10) + '.json';
    const f = new File([JSON.stringify(c)], nombre, { type: 'application/json' });
    const movil = matchMedia('(pointer:coarse)').matches;
    if (movil && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); apuntar(c); return c; } catch (e) { if (e && e.name === 'AbortError') return null; } }
    const u = URL.createObjectURL(f), a = document.createElement('a'); a.href = u; a.download = nombre; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
    apuntar(c); return c;
  }
  async function leer(file) {
    const c = JSON.parse(await file.text());
    if (!c || c.app !== 'mosaicos' || !c.datos || typeof c.datos !== 'object' || Array.isArray(c.datos)) throw new Error('no es una copia de Mosaicos');
    delete c.datos['mosaicos-nube-v1'];   // las copias de la 4.6 a la 7.1 lo llevaban
    for (const k of Object.keys(c.datos)) if (!SI.test(k) || NO.test(k) || typeof c.datos[k] !== 'string') throw new Error('datos inválidos');
    if (!Array.isArray(c.fotos) || c.fotos.some(x => !x || typeof x.k !== 'string' || typeof x.img !== 'string' || !/^data:image\/[^;,]+;base64,/.test(x.img) || typeof x.pag !== 'string' || typeof x.id !== 'string' || typeof x.etapa !== 'string' || !Number.isFinite(x.t))) throw new Error('fotos inválidas');
    if (c.fotos.some(x => !['index.html', 'alicatados.html', 'estrellas.html', 'rosetas.html'].includes(x.pag) || !/^[\w-]+$/.test(x.id) || !Object.hasOwn(FOTOS.ETQ, x.etapa) || typeof x.nombre !== 'string')) throw new Error('datos de foto inválidos');
    if (new Set(c.fotos.map(x => x.k)).size !== c.fotos.length) throw new Error('fotos duplicadas');
    return c;
  }
  async function poner(c) {
    // Preparar todas las imágenes antes de tocar los datos y guardar las claves actuales para deshacer un fallo.
    const fotos = c.fotos.map(x => { const m = Object.assign({}, x); delete m.img; m.blob = aBlob(x.img); return m; });
    const anterior = {}; for (const k of claves()) anterior[k] = localStorage.getItem(k);
    try {
      for (const k of claves()) localStorage.removeItem(k);
      for (const k of Object.keys(c.datos)) localStorage.setItem(k, c.datos[k]);
      if (typeof NUBE !== 'undefined') NUBE.recuperada();
      await FOTOS.sustituir(fotos); // IndexedDB aplica el borrado y la escritura en una sola transacción.
    } catch (e) {
      for (const k of claves()) localStorage.removeItem(k);
      for (const k of Object.keys(anterior)) localStorage.setItem(k, anterior[k]);
      if (typeof NUBE !== 'undefined') NUBE.recuperada();
      throw e;
    }
    return fotos.length;
  }
  // ¿Toca avisar? Hay algo tuyo (más de 2 KB guardados) y nunca se ha hecho copia o la última tiene más de 30 días;
  // «Ahora no» lo calla 14 días
  // 6.3 · Y no el primer día: hace falta alguna etapa hecha (o una entrada del diario) o una semana desde que se empezó a usar
  const PRIMER = 'mosaicos-primer-uso';
  function avanzado() {
    try {
      const h = JSON.parse(localStorage.getItem('mosaicos-hecho-v1') || '{}') || {}; if (Object.values(h).some(x => x && (x.t || x.p))) return true;
      const d = localStorage.getItem('mosaicos-diario-v1'); if (d && d.length > 2) return true;
      return claves().some(k => /"hechoEt":\{"\w/.test(localStorage.getItem(k) || ''));
    } catch (e) { return false; }
  }
  function toca() {
    if (peso() < 2048) return false;
    const DIA = 864e5, ahora = Date.now(), u = Date.parse(ultima()) || 0; let n = 0, p = 0; try { n = +localStorage.getItem(NOAHORA) || 0; p = +localStorage.getItem(PRIMER) || 0; if (!p) localStorage.setItem(PRIMER, String(p = ahora)); } catch (e) { }
    return ahora - u > 30 * DIA && ahora > n && (avanzado() || ahora - p > 7 * DIA);
  }
  const noAhora = () => { try { localStorage.setItem(NOAHORA, String(Date.now() + 14 * 864e5)); } catch (e) { } };
  // Que el navegador no borre los datos por falta de espacio o por no abrir la app en un tiempo (Safari), si lo permite
  function proteger() { try { if (navigator.storage && navigator.storage.persist && peso() > 0) navigator.storage.persisted().then(p => p || navigator.storage.persist()).catch(() => { }); } catch (e) { } }
  return { hacer, guardar, leer, poner, claves, ultima, toca, noAhora, proteger };
})();
// 3.42 · Aviso en la portada para hacer copia, y la fecha de la última en Ajustes
(function () {
  const $ = id => document.getElementById(id); COPIA.proteger();
  const fecha = iso => { try { return new Date(iso).toLocaleDateString(EN ? 'en-GB' : 'es-ES', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } };
  const ult = () => { const el = $('aj-copia-ult'); if (el) el.textContent = COPIA.ultima() ? tr(`Última copia: ${fecha(COPIA.ultima())}.`, `Last backup: ${fecha(COPIA.ultima())}.`) : tr('Aún no has hecho ninguna copia.', 'You have not made a backup yet.'); };
  ult(); window.addEventListener('mosaicos-copia', ult);
  const av = $('aviso-copia'); if (!av) return;
  const ver = () => { av.hidden = !(COPIA.toca() && !location.hash.replace(/^#(inicio)?$/, '')); };
  ver(); addEventListener('hashchange', ver);
  $('aviso-copia-si').onclick = async () => {
    $('aviso-copia-msg').textContent = tr('Preparando la copia…', 'Preparing the backup…');
    try { const c = await COPIA.guardar(); if (c) { $('aviso-copia-msg').textContent = ''; av.hidden = true; ult(); const s = $('seguir'); (s && !s.hidden ? s : $('titulo')).focus(); } else $('aviso-copia-msg').textContent = ''; }
    catch (e) { $('aviso-copia-msg').textContent = tr('No se ha podido hacer la copia.', 'The backup could not be made.'); }
  };
  $('aviso-copia-no').onclick = () => { COPIA.noAhora(); av.hidden = true; $('titulo').focus(); };
  // Desde Ajustes de Estrellas, Rosetas y los alicatados («./?copia»): se abre Ajustes en la copia de seguridad
  if (/[?&]copia\b/.test(location.search)) { try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { } setTimeout(() => { const b = $('btn-ajustes'); if (b) b.click(); const g = $('aj-copia'); if (g) { const dt = g.closest('details'); if (dt) dt.open = true; g.scrollIntoView({ block: 'center' }); g.focus(); } }, 300); }
})();
(function () {
  const $ = id => document.getElementById(id), msg = $('aj-copia-msg'); if (!msg) return;
  let pend = null;
  const fecha = iso => { try { return new Date(iso).toLocaleDateString(EN ? 'en-GB' : 'es-ES', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } };
  const fin = () => { pend = null; $('aj-copia-conf').hidden = true; $('aj-copia-in').value = ''; };
  $('aj-copia').onclick = async () => {
    fin(); msg.textContent = tr('Preparando la copia…', 'Preparing the backup…');
    try { const c = await COPIA.guardar(); if (c) window.dispatchEvent(new Event('mosaicos-copia')); msg.textContent = c ? tr(`Copia hecha (${c.fotos.length} ${c.fotos.length === 1 ? 'foto' : 'fotos'}). Guárdala en Archivos, en iCloud o en tu correo.`, `Backup made (${c.fotos.length} ${c.fotos.length === 1 ? 'photo' : 'photos'}). Keep it in Files, iCloud or your email.`) : ''; }
    catch (e) { msg.textContent = tr('No se ha podido hacer la copia.', 'The backup could not be made.'); }
  };
  $('aj-recuperar').onclick = () => $('aj-copia-in').click();
  $('aj-copia-in').onchange = async () => {
    const f = $('aj-copia-in').files[0]; if (!f) return;
    try { pend = await COPIA.leer(f); msg.textContent = tr(`Copia del ${fecha(pend.fecha)} (versión ${pend.version || '?'}), con ${pend.fotos.length} ${pend.fotos.length === 1 ? 'foto' : 'fotos'}. Al recuperarla se sustituye todo lo que hay ahora en este dispositivo.`, `Backup from ${fecha(pend.fecha)} (version ${pend.version || '?'}), with ${pend.fotos.length} ${pend.fotos.length === 1 ? 'photo' : 'photos'}. Restoring it replaces everything now on this device.`); $('aj-copia-conf').hidden = false; $('aj-copia-si').focus(); }
    catch (e) { fin(); msg.textContent = tr('Ese archivo no es una copia de Mosaicos.', 'That file is not a Mosaicos backup.'); }
  };
  $('aj-copia-no').onclick = () => { fin(); msg.textContent = ''; $('aj-recuperar').focus(); };
  $('aj-copia-si').onclick = async () => {
    if (!pend) return; const c = pend; fin(); msg.textContent = tr('Recuperando…', 'Restoring…');
    try { await COPIA.poner(c); msg.textContent = tr('Copia recuperada. La app se abre de nuevo…', 'Backup restored. The app is reopening…'); setTimeout(() => location.reload(), 900); }
    catch (e) { msg.textContent = tr('No se ha podido recuperar la copia.', 'The backup could not be restored.'); }
  };
})();
