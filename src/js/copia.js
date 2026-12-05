/* ===== 3.35 · Copia de seguridad (Ajustes de la portada) =====
   Todo lo tuyo vive solo en el navegador de este dispositivo: dibujos, colores, papeles, obras y ajustes (localStorage) y las
   fotos de tu papel (IndexedDB «mosaicos-fotos»). COPIA.guardar() lo junta en un archivo «mosaicos-copia-AAAA-MM-DD.json»
   (en el móvil, por «Compartir», para guardarlo en Archivos); COPIA.leer(file) lo comprueba y COPIA.poner(copia) lo recupera,
   sustituyendo lo de este dispositivo. No se guardan las miniaturas ni las bandas de portada (mosaicos-mini-…, mosaicos-banda-…), que se vuelven a dibujar solas. */
const COPIA = (function () {
  const SI = /^(laceria-|mosaicos-|alicatados-|estrellas-|rosetas-)/, NO = /^mosaicos-(mini|banda)-/;
  const claves = () => { const o = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (SI.test(k) && !NO.test(k)) o.push(k); } return o.sort(); };
  const aTexto = b => new Promise((ok, mal) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => mal(r.error); r.readAsDataURL(b); });
  const aBlob = u => { const m = /^data:([^;,]+)[^,]*,(.*)$/.exec(u); if (!m) throw new Error('foto'); const s = atob(m[2]), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], { type: m[1] }); };
  async function hacer() {
    const datos = {}; for (const k of claves()) datos[k] = localStorage.getItem(k);
    const fotos = [];
    try { for (const x of await FOTOS.lista()) { const m = Object.assign({}, x); delete m.blob; m.img = await aTexto(x.blob); fotos.push(m); } } catch (e) { }
    const v = document.querySelector('meta[name="app-version"]');
    return { app: 'mosaicos', copia: 1, version: v ? v.content : '', fecha: new Date().toISOString(), datos, fotos };
  }
  async function guardar() {
    const c = await hacer(), nombre = 'mosaicos-copia-' + c.fecha.slice(0, 10) + '.json';
    const f = new File([JSON.stringify(c)], nombre, { type: 'application/json' });
    const movil = matchMedia('(pointer:coarse)').matches;
    if (movil && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return c; } catch (e) { if (e && e.name === 'AbortError') return null; } }
    const u = URL.createObjectURL(f), a = document.createElement('a'); a.href = u; a.download = nombre; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
    return c;
  }
  async function leer(file) {
    const c = JSON.parse(await file.text());
    if (!c || c.app !== 'mosaicos' || !c.datos || typeof c.datos !== 'object') throw new Error('no es una copia de Mosaicos');
    for (const k of Object.keys(c.datos)) if (!SI.test(k) || typeof c.datos[k] !== 'string') delete c.datos[k];
    c.fotos = Array.isArray(c.fotos) ? c.fotos.filter(x => x && typeof x.k === 'string' && typeof x.img === 'string' && /^data:image\//.test(x.img)) : [];
    return c;
  }
  async function poner(c) {
    for (const k of claves()) localStorage.removeItem(k);
    for (const k of Object.keys(c.datos)) localStorage.setItem(k, c.datos[k]);
    let n = 0;
    for (const x of c.fotos) { try { const m = Object.assign({}, x); delete m.img; m.blob = aBlob(x.img); await FOTOS.restaurar(m); n++; } catch (e) { } }
    return n;
  }
  return { hacer, guardar, leer, poner, claves };
})();
(function () {
  const $ = id => document.getElementById(id), msg = $('aj-copia-msg'); if (!msg) return;
  let pend = null;
  const fecha = iso => { try { return new Date(iso).toLocaleDateString(EN ? 'en-GB' : 'es-ES', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } };
  const fin = () => { pend = null; $('aj-copia-conf').hidden = true; $('aj-copia-in').value = ''; };
  $('aj-copia').onclick = async () => {
    fin(); msg.textContent = tr('Preparando la copia…', 'Preparing the backup…');
    try { const c = await COPIA.guardar(); msg.textContent = c ? tr(`Copia hecha (${c.fotos.length} ${c.fotos.length === 1 ? 'foto' : 'fotos'}). Guárdala en Archivos, en iCloud o en tu correo.`, `Backup made (${c.fotos.length} ${c.fotos.length === 1 ? 'photo' : 'photos'}). Keep it in Files, iCloud or your email.`) : ''; }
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
