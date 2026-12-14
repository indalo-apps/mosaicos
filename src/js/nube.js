/* ===== 4.6 · Sincronizar entre dispositivos (servidor propio en Cloudflare, como Biblioteca 2.4) · © 2026 Carlos Moreno Otto =====
   Lo tuyo (dibujos, colores, papeles, obras, «Quiero dibujar»… de las cuatro páginas) se guarda en el servidor «mosaicos-nube»
   y se fusiona dato a dato: gana el cambio más reciente. No se sincronizan las fotos de los papeles (van en la copia de
   seguridad), ni lo que es de cada aparato (letra, tema, idioma, versión vista, aviso de copia).
   Va en las cuatro páginas; los mandos, en Ajustes de la portada («Sincronizar entre dispositivos»).
   Nunca toca nada con un dibujo abierto (#e/…, #a/…, #c/…): espera a que se salga, para no pisar lo que se está haciendo. */
const NUBE = (function () {
  const SI = /^(laceria-|mosaicos-|alicatados-|estrellas-|rosetas-)/, NO = /^(mosaicos-(mini|banda|copia|nube|version)|[a-z]+-pref-|[a-z]+-version$)/;
  const META = 'mosaicos-nube-v1', DEF = 'https://mosaicos-nube.carlos-bd9.workers.dev', DIAS_BORR = 180 * 864e5;
  const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }, del(k) { try { localStorage.removeItem(k); } catch (e) { } } };
  const leerMeta = () => { try { return Object.assign({ url: DEF, tk: '', v: 0, h: {}, t: {}, b: {}, ult: 0 }, JSON.parse(ls.get(META) || '{}')); } catch (e) { return { url: DEF, tk: '', v: 0, h: {}, t: {}, b: {}, ult: 0 }; } };
  let M = leerMeta();
  const guardarMeta = () => ls.set(META, JSON.stringify(M));
  const claves = () => { const o = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (SI.test(k) && !NO.test(k)) o.push(k); } } catch (e) { } return o; };
  const huella = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36) + ':' + s.length; };
  const enDibujo = () => /^#(a|c|e)\//.test(location.hash);
  const conectado = () => !!(M.tk && M.url);
  // Apunta qué ha cambiado aquí desde la última vez (con la hora del cambio, o 0 al conectar: entonces gana lo del servidor)
  function marcar(t) {
    const ahora = t == null ? Date.now() : t, vistas = new Set();
    for (const k of claves()) { vistas.add(k); const h = huella(ls.get(k) || ''); if (M.h[k] !== h) { M.h[k] = h; M.t[k] = ahora; delete M.b[k]; } }
    for (const k of Object.keys(M.h)) if (!vistas.has(k)) { delete M.h[k]; delete M.t[k]; M.b[k] = ahora; }
  }
  async function pedir(ruta, op = {}) {
    const r = await fetch(M.url.replace(/\/+$/, '') + ruta, Object.assign({ cache: 'no-store' }, op, { headers: Object.assign({ Authorization: 'Bearer ' + M.tk }, op.headers || {}) }));
    if (r.status === 401 || r.status === 429) { let j = {}; try { j = await r.json(); } catch (e) { } const e = new Error(j.texto || 'clave'); e.codigo = j.error || 'clave'; throw e; }
    return r;
  }
  // Fusión dato a dato: valor o borrado, gana el más reciente; a igualdad, lo del servidor
  function fusionar(R) {
    const out = { app: 'mosaicos', datos: {}, borr: {} }, aplicar = [], ahora = Date.now();
    const todas = new Set([...claves(), ...Object.keys(M.b), ...Object.keys(R.datos || {}), ...Object.keys(R.borr || {})]);
    for (const k of todas) {
      if (!SI.test(k) || NO.test(k)) continue;
      const lv = ls.get(k), lt = lv != null ? (M.t[k] || 0) : -1, lb = M.b[k] != null ? M.b[k] : -1;
      const rd = (R.datos || {})[k], rt = rd ? rd[1] : -1, rb = (R.borr || {})[k] != null ? R.borr[k] : -1;
      const tv = Math.max(lt, rt), tb = Math.max(lb, rb);
      if (tv >= 0 && tv >= tb) {
        const val = rt >= lt && rd ? rd[0] : lv, t = Math.max(lt, rt); out.datos[k] = [val, t];
        if (val !== lv) aplicar.push([k, val]);
        M.h[k] = huella(val); M.t[k] = t; delete M.b[k];
      } else if (tb >= 0) {
        if (ahora - tb < DIAS_BORR) out.borr[k] = tb;
        if (lv != null) aplicar.push([k, null]);
        delete M.h[k]; delete M.t[k]; if (ahora - tb < DIAS_BORR) M.b[k] = tb; else delete M.b[k];
      }
    }
    return { out, aplicar };
  }
  let enCurso = null, pendiente = false, timer = null;
  const avisar = (estado, texto) => window.dispatchEvent(new CustomEvent('mosaicos-nube', { detail: { estado, texto } }));
  async function sincronizar(intento = 0) {
    if (!conectado()) return { estado: 'apagado' };
    if (enDibujo()) { pendiente = true; return { estado: 'espera' }; }
    if (!navigator.onLine) return { estado: 'sin-red' };
    if (enCurso) return enCurso;
    enCurso = (async () => {
      try {
        M = leerMeta(); marcar();
        const g = await pedir('/estado'), rv = +(g.headers.get('X-Version') || 0);
        let R = { datos: {}, borr: {} }; if (g.status === 200) R = await g.json(); else if (g.status !== 204) throw new Error('servidor');
        if (enDibujo()) { pendiente = true; guardarMeta(); return { estado: 'espera' }; }
        const { out, aplicar } = fusionar(R);
        for (const [k, v] of aplicar) v == null ? ls.del(k) : ls.set(k, v);
        const igual = JSON.stringify(out.datos) === JSON.stringify(R.datos || {}) && JSON.stringify(out.borr) === JSON.stringify(R.borr || {});
        let v = rv;
        if (!igual || rv === 0) {
          const p = await pedir('/estado?v=' + rv, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(out) });
          if (p.status === 409) { guardarMeta(); enCurso = null; if (intento < 3) return sincronizar(intento + 1); throw new Error('choque'); }
          if (p.status === 413) { const e = new Error('grande'); e.codigo = 'grande'; throw e; }
          if (!p.ok) throw new Error('servidor');
          v = (await p.json()).v;
        }
        M.v = v; M.ult = Date.now(); guardarMeta(); pendiente = false;
        avisar('bien', '');
        // Lo que llegó de otro dispositivo se ve al volver a abrir la página (fuera de un dibujo)
        if (aplicar.length && !enDibujo() && !document.querySelector('.dlg:not([hidden]), dialog[open]')) { try { sessionStorage.setItem('mosaicos-nube-llego', String(aplicar.length)); } catch (e) { } location.reload(); }
        return { estado: 'bien', llegan: aplicar.length };
      } catch (e) {
        guardarMeta(); avisar('mal', e.codigo || e.message);
        return { estado: 'mal', codigo: e.codigo || e.message, texto: e.message };
      } finally { enCurso = null; }
    })();
    return enCurso;
  }
  function programar(ms = 15000) { if (!conectado()) return; clearTimeout(timer); timer = setTimeout(() => sincronizar(), ms); }
  // Al guardar algo tuyo, se sincroniza a los 15 s
  try {
    const set0 = Storage.prototype.setItem, del0 = Storage.prototype.removeItem;
    Storage.prototype.setItem = function (k, v) { set0.call(this, k, v); if (this === window.localStorage && SI.test(k) && !NO.test(k)) programar(); };
    Storage.prototype.removeItem = function (k) { del0.call(this, k); if (this === window.localStorage && SI.test(k) && !NO.test(k)) programar(); };
  } catch (e) { }
  async function sha(t) { const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join(''); }
  // Conectar este dispositivo: lo que ya hay aquí entra con hora 0, así que si el servidor ya tiene datos, ganan los suyos
  async function conectar(clave, url) {
    const u = (url || DEF).trim().replace(/\/+$/, '');
    if (!/^https:\/\/[\w.-]+(:\d+)?(\/[\w./-]*)?$/.test(u) && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(u)) { const e = new Error('Dirección no válida'); e.codigo = 'url'; throw e; }
    const tk = await sha('mosaicos·' + clave);
    const r = await fetch(u + '/info', { cache: 'no-store', headers: { Authorization: 'Bearer ' + tk, 'X-Nueva': '1' } });
    if (!r.ok) { let j = {}; try { j = await r.json(); } catch (e) { } const e = new Error(j.texto || 'servidor'); e.codigo = j.error || 'servidor'; throw e; }
    M = { url: u, tk, v: 0, h: {}, t: {}, b: {}, ult: 0 }; marcar(0); guardarMeta();
    return sincronizar();
  }
  function desconectar() { M = { url: M.url || DEF, tk: '', v: 0, h: {}, t: {}, b: {}, ult: 0 }; guardarMeta(); clearTimeout(timer); avisar('apagado', ''); }
  // Cuándo: al abrir, al volver a la app, al recuperar la conexión, al salir de un dibujo y cada 3 minutos a la vista
  if (conectado()) setTimeout(() => sincronizar(), 2000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') programar(800); else if (conectado()) sincronizar(); });
  addEventListener('online', () => programar(800));
  addEventListener('hashchange', () => { if (pendiente && !enDibujo()) programar(500); });
  setInterval(() => { if (document.visibilityState === 'visible') sincronizar(); }, 180000);
  return { sincronizar, conectar, desconectar, estado: () => ({ conectado: conectado(), url: M.url, ult: M.ult, v: M.v }), _fusionar: fusionar, _marcar: marcar, DEF };
})();
// Mandos en Ajustes (solo la portada tiene el hueco #aj-nube)
(function () {
  const caja = document.getElementById('aj-nube'); if (!caja) return;
  const fecha = t => { try { return new Date(t).toLocaleString(EN ? 'en-GB' : 'es-ES', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };
  const TXT = { clave: tr('La clave no es correcta.', 'The key is not correct.'), 'sin-clave': tr('Este servidor aún no tiene clave.', 'This server has no key yet.'), demasiados: tr('Demasiados intentos con una clave equivocada: espera unos minutos.', 'Too many attempts with a wrong key: wait a few minutes.'), grande: tr('Hay demasiados datos para sincronizar: haz una copia de seguridad.', 'There is too much data to sync: make a backup.'), url: tr('La dirección del servidor no es válida.', 'The server address is not valid.') };
  function pintar(msg) {
    const e = NUBE.estado();
    caja.innerHTML = `<h3 id="aj-nube-t">${tr('Sincronizar entre dispositivos', 'Sync between devices')}</h3>
      <p class="muted">${tr('Tus dibujos, colores, papeles y obras pasan solos del iPhone al iPad y al ordenador, con tu servidor propio. Las fotos de tus papeles no: siguen en la copia de seguridad.', 'Your drawings, colours, papers and artworks move on their own between iPhone, iPad and computer, through your own server. Photos of your papers do not: they stay in the backup.')}</p>
      ${e.conectado ? `<p><b>${tr('Este dispositivo está conectado.', 'This device is connected.')}</b> ${e.ult ? tr(`Última vez: ${fecha(e.ult)}.`, `Last time: ${fecha(e.ult)}.`) : ''}</p>
        <div class="ops"><button id="nube-ya">${tr('Sincronizar ahora', 'Sync now')}</button><button id="nube-fuera">${tr('Desconectar este dispositivo', 'Disconnect this device')}</button></div>`
      : `<label class="campo" for="nube-clave">${tr('Clave (la misma en todos tus dispositivos, de 8 letras o más)', 'Key (the same on all your devices, 8 characters or more)')}</label>
        <input id="nube-clave" type="password" autocomplete="off" minlength="8" spellcheck="false">
        <details class="mt"><summary>${tr('Dirección del servidor', 'Server address')}</summary><input id="nube-url" type="url" value="${NUBE.DEF}" spellcheck="false" aria-label="${tr('Dirección del servidor', 'Server address')}"></details>
        <div class="ops mt"><button id="nube-con" class="prim">${tr('Conectar', 'Connect')}</button></div>`}
      <p class="muted" id="nube-msg" role="status" aria-live="polite">${msg || ''}</p>`;
    const m = t => { caja.querySelector('#nube-msg').textContent = t; };
    const res = r => r.estado === 'bien' ? tr('Sincronizado.', 'Synced.') : r.estado === 'espera' ? tr('Se sincronizará al salir del dibujo.', 'It will sync when you leave the drawing.') : r.estado === 'sin-red' ? tr('Sin conexión: se sincronizará al volver.', 'Offline: it will sync when you are back online.') : (TXT[r.codigo] || tr('No se ha podido sincronizar ahora; se volverá a intentar.', 'Could not sync now; it will try again.'));
    const con = caja.querySelector('#nube-con');
    if (con) con.onclick = async () => {
      const c = caja.querySelector('#nube-clave').value; if (c.length < 8) { m(tr('La clave tiene que tener 8 letras o más.', 'The key must have 8 characters or more.')); return; }
      m(tr('Conectando…', 'Connecting…')); con.disabled = true;
      try { const r = await NUBE.conectar(c, caja.querySelector('#nube-url').value); pintar(res(r)); }
      catch (e) { con.disabled = false; m(TXT[e.codigo] || tr('No se ha podido conectar con el servidor.', 'Could not connect to the server.')); }
    };
    const ya = caja.querySelector('#nube-ya'); if (ya) ya.onclick = async () => { m(tr('Sincronizando…', 'Syncing…')); pintar(res(await NUBE.sincronizar())); };
    const fu = caja.querySelector('#nube-fuera'); if (fu) fu.onclick = () => { NUBE.desconectar(); pintar(tr('Desconectado. Lo de este dispositivo se queda aquí.', 'Disconnected. What is on this device stays here.')); };
  }
  pintar(); window.addEventListener('mosaicos-nube', () => { if (!caja.contains(document.activeElement)) pintar(); });
  let llego = null; try { llego = sessionStorage.getItem('mosaicos-nube-llego'); sessionStorage.removeItem('mosaicos-nube-llego'); } catch (e) { }
  if (llego) { const t = document.createElement('div'); t.className = 'nube-aviso'; t.setAttribute('role', 'status'); t.textContent = tr('Cambios traídos de otro dispositivo.', 'Changes brought from another device.'); document.body.appendChild(t); setTimeout(() => t.remove(), 4000); }
})();
// Privacidad (las cuatro páginas): con la sincronización, los datos van también al servidor propio
(function () {
  const t = document.getElementById('priv-tit'); if (!t || document.getElementById('priv-nube')) return;
  const p = document.createElement('p'); p.id = 'priv-nube';
  p.textContent = tr('Si activas «Sincronizar entre dispositivos» (Ajustes de la portada), tus dibujos, colores, papeles y obras se guardan también en tu servidor propio (Cloudflare), protegidos con tu clave, para pasarlos a tus otros dispositivos. Las fotos de tus papeles no se envían.', 'If you turn on “Sync between devices” (Settings on the home page), your drawings, colours, papers and artworks are also kept on your own server (Cloudflare), protected by your key, so they reach your other devices. Photos of your papers are not sent.');
  t.parentNode.appendChild(p);
})();
