/* ===== 4.6 · Sincronizar entre dispositivos (servidor propio en Cloudflare, como Biblioteca 2.4) · © 2026 Carlos Moreno Otto =====
   Lo tuyo (dibujos, colores, papeles, obras, «Quiero dibujar»… de las cuatro páginas) se guarda en el servidor «mosaicos-nube»
   y se fusiona dibujo a dibujo (7.1.1; antes, colección entera): gana el cambio más reciente. No se sincronizan las fotos de los papeles (van en la copia de
   seguridad), ni lo que es de cada aparato (letra, tema, idioma, versión vista, aviso de copia).
   Va en las cuatro páginas; los mandos, en Ajustes de la portada («Sincronizar entre dispositivos»).
   Nunca toca nada con un dibujo abierto (#e/…, #a/…, #c/…): espera a que se salga, para no pisar lo que se está haciendo. */
const NUBE = (function () {
  const SI = /^(laceria-|mosaicos-|alicatados-|estrellas-|rosetas-)/, NO = /^(mosaicos-(mini|banda|copia|nube|version)|[a-z]+-pref-|[a-z]+-version$)/;
  const META = 'mosaicos-nube-v1', DEF = 'https://mosaicos-nube.carlos-bd9.workers.dev', DIAS_BORR = 180 * 864e5;
  const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }, del(k) { try { localStorage.removeItem(k); } catch (e) { } } };
  // h, t, b: huella, hora y borrado de cada dato; ph, pt, pb (7.1.1): lo mismo de cada parte (cada dibujo, cada entrada del diario…)
  const vacia = url => ({ url: url || DEF, tk: '', v: 0, h: {}, t: {}, b: {}, ph: {}, pt: {}, pb: {}, ult: 0 });
  const leerMeta = () => { try { return Object.assign(vacia(), JSON.parse(ls.get(META) || '{}')); } catch (e) { return vacia(); } };
  let M = leerMeta();
  const guardarMeta = () => ls.set(META, JSON.stringify(M));
  const claves = () => { const o = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (SI.test(k) && !NO.test(k)) o.push(k); } } catch (e) { } return o; };
  const huella = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36) + ':' + s.length; };
  const enDibujo = () => /^#(a|c|e)\//.test(location.hash);
  const conectado = () => !!(M.tk && M.url);
  // ---- 7.1.1 · Datos que se fusionan por partes ----
  // Los dibujos de una colección van juntos en un solo dato: si se fusionara entero, pintar Fez en el iPhone y Konya en el iPad
  // borraría uno de los dos. Cada dibujo, cada entrada del diario y cada patrón de «Quiero dibujar» lleva su propia hora.
  const TIPOS = { 'estrellas-v1': 'col', 'rosetas-v1': 'col', 'alicatados-v1': 'col', 'laceria-estado-v2': 'col', 'mosaicos-hecho-v1': 'mapa', 'laceria-practica-v1': 'mapa',
    'mosaicos-papel-trazar': 'mapa', 'mosaicos-colecciones-v1': 'resumen', 'mosaicos-diario-v1': 'diario', 'mosaicos-quiero-v1': 'lista' };
  const esObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  // { parte: valor } o null si el dato no se puede partir (entonces se fusiona entero, como antes)
  function partir(k, s) {
    const T = TIPOS[k]; if (!T || s == null) return null;
    let v; try { v = JSON.parse(s); } catch (e) { return null; }
    const P = {};
    if (T === 'diario') { if (!Array.isArray(v) || v.some(x => !esObj(x))) return null; for (const x of v) P['e/' + x.t + '|' + x.pag + '|' + x.id] = x; return P; }
    if (T === 'lista') { if (!Array.isArray(v) || v.some(x => typeof x !== 'string')) return null; for (const x of v) P['q/' + x] = 1; return P; }
    if (!esObj(v)) return null;
    if (T === 'mapa') { for (const c of Object.keys(v)) P['m/' + c] = v[c]; return P; }
    const c = T === 'col' ? 'p' : 'dib', D = v[c]; if (D !== undefined && !esObj(D)) return null;
    const resto = Object.assign({}, v); delete resto[c]; if (Object.keys(resto).length) P.x = resto;
    if (T === 'col') for (const id of Object.keys(D || {})) P['p/' + id] = D[id];
    else for (const pag of Object.keys(D || {})) { if (!Array.isArray(D[pag])) return null; for (const x of D[pag]) { if (!esObj(x)) return null; P['d/' + pag + '/' + x.id] = x; } }
    return P;
  }
  function juntar(k, P, hora) {
    const T = TIPOS[k], C = Object.keys(P).sort();
    if (T === 'diario') return JSON.stringify(C.map(c => P[c]).sort((a, b) => b.t - a.t).slice(0, 300));
    if (T === 'lista') return JSON.stringify(C.sort((a, b) => (hora[a] || 0) - (hora[b] || 0)).map(c => c.slice(2)));
    if (T === 'mapa') { const o = {}; for (const c of C) o[c.slice(2)] = P[c]; return JSON.stringify(o); }
    const o = Object.assign({}, P.x), D = {}; o[T === 'col' ? 'p' : 'dib'] = D;
    for (const c of C) {
      if (c.startsWith('p/')) D[c.slice(2)] = P[c];
      else if (c.startsWith('d/')) { const pag = c.slice(2, c.indexOf('/', 2)); (D[pag] = D[pag] || []).push(P[c]); }
    }
    return JSON.stringify(o);
  }
  const huellas = P => { const o = {}; for (const c of Object.keys(P)) o[c] = huella(JSON.stringify(P[c])); return o; };
  const iguales = (A, B) => { const a = Object.keys(A); return a.length === Object.keys(B).length && a.every(c => A[c] === B[c]); };
  const horas = (P, t) => { const o = {}; for (const c of Object.keys(P)) o[c] = t; return o; };
  // Apunta qué ha cambiado aquí desde la última vez (con la hora del cambio, o 0 al conectar: entonces gana lo del servidor)
  function marcar(t) {
    const ahora = t == null ? Date.now() : t, vistas = new Set();
    for (const k of claves()) {
      vistas.add(k); const s = ls.get(k) || '', h = huella(s), cambia = M.h[k] !== h;
      if (cambia || (TIPOS[k] && !M.ph[k])) {
        const P = partir(k, s);
        if (P) {
          const H = huellas(P), H0 = M.ph[k], T = M.pt[k] || {}, B = M.pb[k] || {};
          // la primera vez (al actualizar desde la 7.1) no se sabe qué parte cambió: todas llevan la hora del dato
          if (!H0) { M.pt[k] = horas(P, cambia ? ahora : M.t[k] || 0); for (const c of Object.keys(P)) delete B[c]; }
          else {
            for (const c of Object.keys(H)) if (H0[c] !== H[c]) { T[c] = ahora; delete B[c]; }
            for (const c of Object.keys(H0)) if (!(c in H)) { delete T[c]; B[c] = ahora; }
            M.pt[k] = T;
          }
          M.ph[k] = H; M.pb[k] = B;
        } else { delete M.ph[k]; delete M.pt[k]; }
      }
      if (cambia) { M.h[k] = h; M.t[k] = ahora; delete M.b[k]; }
    }
    for (const k of Object.keys(M.h)) if (!vistas.has(k)) {
      delete M.h[k]; delete M.t[k]; M.b[k] = ahora;
      if (M.ph[k]) { M.pb[k] = Object.assign(M.pb[k] || {}, horas(M.ph[k], ahora)); delete M.ph[k]; delete M.pt[k]; }
    }
  }
  async function pedir(ruta, op = {}) {
    const r = await fetch(M.url.replace(/\/+$/, '') + ruta, Object.assign({ cache: 'no-store' }, op, { headers: Object.assign({ Authorization: 'Bearer ' + M.tk }, op.headers || {}) }));
    if (r.status === 401 || r.status === 429) { let j = {}; try { j = await r.json(); } catch (e) { } const e = new Error(j.texto || 'clave'); e.codigo = j.error || 'clave'; throw e; }
    return r;
  }
  // Fusión por partes de un dato: null si alguno de los dos lados no se puede partir
  function fusionarPartes(k, lv, rd, rt, tb, R) {
    if (!TIPOS[k]) return null;
    const L = lv != null ? partir(k, lv) : {}, D = rd ? partir(k, rd[0]) : {}; if (!L || !D) return null;
    const HL = huellas(L), HD = huellas(D), rp = (R.partes || {})[k] || {}, RT = rp.t || {}, RB = rp.b || {}, LT = M.pt[k] || {}, LB = M.pb[k] || {};
    const P = {}, H = {}, t = {}, b = {}, ahora = Date.now();
    for (const c of [...new Set([...Object.keys(L), ...Object.keys(D), ...Object.keys(LB), ...Object.keys(RB)])].sort()) {
      const tl = c in L ? LT[c] || 0 : -1, td = c in D ? (RT[c] != null ? RT[c] : rt) : -1, bb = Math.max(LB[c] != null ? LB[c] : -1, RB[c] != null ? RB[c] : -1, tb);
      const tv = Math.max(tl, td);
      if (tv >= 0 && tv >= bb) { const r = td >= tl; P[c] = r ? D[c] : L[c]; H[c] = r ? HD[c] : HL[c]; t[c] = tv; }
      else if (bb >= 0 && ahora - bb < DIAS_BORR) b[c] = bb;
    }
    // Si no cambia nada, se deja el mismo texto (aunque el orden sea otro): así no se reescribe ni se recarga sin motivo
    const val = rd && iguales(H, HD) ? rd[0] : lv != null && iguales(H, HL) ? lv : juntar(k, P, t);
    return { val, H, t, b, aqui: lv != null && iguales(H, HL) ? lv : val };
  }
  // Fusión: valor o borrado, gana el más reciente; a igualdad, lo del servidor
  function fusionar(R) {
    const out = { app: 'mosaicos', datos: {}, borr: {}, partes: {} }, aplicar = [], ahora = Date.now();
    const todas = [...new Set([...claves(), ...Object.keys(M.b), ...Object.keys(R.datos || {}), ...Object.keys(R.borr || {})])].sort();
    for (const k of todas) {
      if (!SI.test(k) || NO.test(k)) continue;
      const lv = ls.get(k), lt = lv != null ? (M.t[k] || 0) : -1, lb = M.b[k] != null ? M.b[k] : -1;
      const rd = (R.datos || {})[k], rt = rd ? rd[1] : -1, rb = (R.borr || {})[k] != null ? R.borr[k] : -1;
      const tv = Math.max(lt, rt), tb = Math.max(lb, rb);
      if (tv >= 0 && tv >= tb) {
        const t = Math.max(lt, rt), F = fusionarPartes(k, lv, rd, rt, tb, R), val = F ? F.val : rt >= lt && rd ? rd[0] : lv, aqui = F ? F.aqui : val;
        out.datos[k] = [val, t];
        if (aqui !== lv) aplicar.push([k, aqui]);
        M.h[k] = huella(aqui); M.t[k] = t; delete M.b[k];
        if (F) { M.ph[k] = F.H; M.pt[k] = F.t; M.pb[k] = F.b; out.partes[k] = { t: F.t, b: F.b }; }
        else { const P = partir(k, aqui); if (P) { M.ph[k] = huellas(P); M.pt[k] = horas(P, t); } else { delete M.ph[k]; delete M.pt[k]; } }
      } else if (tb >= 0) {
        if (ahora - tb < DIAS_BORR) out.borr[k] = tb;
        if (lv != null) aplicar.push([k, null]);
        delete M.h[k]; delete M.t[k]; delete M.ph[k]; delete M.pt[k]; if (ahora - tb < DIAS_BORR) M.b[k] = tb; else delete M.b[k];
      }
    }
    return { out, aplicar };
  }
  // El mismo contenido sin mirar el orden de los datos: así no se sube una versión nueva (el servidor guarda 30) por nada
  const orden = v => Array.isArray(v) ? v.map(orden) : esObj(v) ? Object.keys(v).sort().reduce((o, k) => (o[k] = orden(v[k]), o), {}) : v;
  const mismo = (a, b) => JSON.stringify(orden(a || {})) === JSON.stringify(orden(b || {}));
  let enCurso = null, pendiente = false, timer = null, vuelta = 0;   // vuelta: cambia al recuperar una copia (lo que estuviera a medias no vale)
  const avisar = (estado, texto) => window.dispatchEvent(new CustomEvent('mosaicos-nube', { detail: { estado, texto } }));
  async function sincronizar(intento = 0) {
    if (!conectado()) return { estado: 'apagado' };
    if (enDibujo()) { pendiente = true; return { estado: 'espera' }; }
    if (!navigator.onLine) return { estado: 'sin-red' };
    if (enCurso) return enCurso;
    enCurso = (async () => {
      try {
        M = leerMeta(); marcar(); const mia = vuelta;
        const g = await pedir('/estado'), rv = +(g.headers.get('X-Version') || 0);
        let R = { datos: {}, borr: {} }; if (g.status === 200) R = await g.json(); else if (g.status !== 204) throw new Error('servidor');
        if (vuelta !== mia) return { estado: 'espera' };
        if (enDibujo()) { pendiente = true; guardarMeta(); return { estado: 'espera' }; }
        marcar();   // lo que se haya tocado mientras contestaba el servidor
        const { out, aplicar } = fusionar(R);
        for (const [k, v] of aplicar) v == null ? ls.del(k) : ls.set(k, v);
        const igual = mismo(out.datos, R.datos) && mismo(out.borr, R.borr) && mismo(out.partes, R.partes);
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
        if (M.tk) guardarMeta(); avisar('mal', e.codigo || e.message);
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
    M = Object.assign(vacia(u), { tk }); marcar(0); guardarMeta();
    return sincronizar();
  }
  function desconectar() { M = vacia(M.url); guardarMeta(); clearTimeout(timer); avisar('apagado', ''); }
  // 7.1.1 · Al recuperar una copia de seguridad, lo recuperado cuenta como lo más reciente: si no, el servidor lo desharía al momento
  function recuperada() {
    vuelta++; M = leerMeta(); if (!conectado()) return;
    const ahora = Date.now(); marcar(ahora);
    for (const k of Object.keys(M.h)) { M.t[k] = ahora; if (M.ph[k]) M.pt[k] = horas(M.ph[k], ahora); }
    guardarMeta();
  }
  // Cuándo: al abrir, al volver a la app, al recuperar la conexión, al salir de un dibujo y cada 3 minutos a la vista
  if (conectado()) setTimeout(() => sincronizar(), 2000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') programar(800); else if (conectado()) sincronizar(); });
  addEventListener('online', () => programar(800));
  addEventListener('hashchange', () => { if (pendiente && !enDibujo()) programar(500); });
  setInterval(() => { if (document.visibilityState === 'visible') sincronizar(); }, 180000);
  return { sincronizar, conectar, desconectar, recuperada, estado: () => ({ conectado: conectado(), url: M.url, ult: M.ult, v: M.v }), _fusionar: fusionar, _marcar: marcar, DEF };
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
