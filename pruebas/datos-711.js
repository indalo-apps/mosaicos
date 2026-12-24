// 7.1.1 · No perder trabajo: la sincronización fusiona dibujo a dibujo; la copia de seguridad no lleva el acceso a la sincronización
// y, al recuperarla, el servidor no la deshace; y dos ventanas de la misma colección no se pisan.
// Uso: node pruebas/con-servidor.js pruebas/datos-711.js
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] }), errs = [];
  let doc = null, v = 0, puts = 0;
  const nube = r => {
    const q = r.request(), u = new URL(q.url()), h = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'access-control-expose-headers': 'X-Version', 'X-Version': String(v) };
    if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: h });
    if (u.pathname === '/info') return r.fulfill({ status: 200, headers: h, body: JSON.stringify({ v }) });
    if (q.method() === 'GET') return doc ? r.fulfill({ status: 200, headers: h, body: doc }) : r.fulfill({ status: 204, headers: h });
    if (+u.searchParams.get('v') !== v) return r.fulfill({ status: 409, headers: h, body: '{}' });
    doc = q.postData(); v++; puts++; return r.fulfill({ status: 200, headers: h, body: JSON.stringify({ v }) });
  };
  const disp = async () => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-ES', serviceWorkers: 'block' }); await c.route(/workers\.dev/, nube); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(BASE + 'index.html'); await p.waitForTimeout(500); return p; };
  const calma = async p => { await p.waitForTimeout(700); await p.waitForLoadState('load').catch(() => { }); };
  // si la página se recarga a medias (había llegado algo), se repite hasta que termine bien
  const sinc = async p => { for (let i = 0; i < 5; i++) { const r = await p.evaluate(() => NUBE.sincronizar()).catch(() => null); await calma(p); if (r && r.estado === 'bien' && !r.llegan) break; } };
  const conecta = async p => { await p.evaluate(() => NUBE.conectar('clave-de-prueba')).catch(() => { }); await calma(p); };
  const lee = (p, k) => p.evaluate(k => JSON.parse(localStorage.getItem(k) || 'null'), k);
  const pon = (p, k, x) => p.evaluate(([k, x]) => localStorage.setItem(k, JSON.stringify(x)), [k, x]);
  const pinta = async (p, id, c, k = 'estrellas-v1') => { const E = await lee(p, k) || { p: {} }; E.p[id] = Object.assign(E.p[id] || {}, { colores: { 0: c } }); await pon(p, k, E); };
  const color = async (p, id, k = 'estrellas-v1') => { const E = await lee(p, k); return E && E.p[id] ? E.p[id].colores[0] : null; };

  // 1 · Dos dispositivos, dibujos distintos sin sincronizar entre medias
  const A = await disp(), B = await disp();
  await pinta(A, 'bagdad', '#111111'); await pinta(A, 'damasco', '#222222'); await conecta(A); await conecta(B);
  ok(await color(B, 'bagdad') === '#111111', 'B recibe lo de A al conectar');
  for (const k of ['estrellas-v1', 'rosetas-v1', 'alicatados-v1', 'laceria-estado-v2']) { await pinta(A, 'uno', '#aa0000', k); await pinta(B, 'dos', '#00aa00', k); }
  await pon(A, 'mosaicos-diario-v1', [{ t: 5, pag: 'estrellas.html', id: 'fez', nombre: 'Fez' }]); await pon(B, 'mosaicos-diario-v1', [{ t: 9, pag: 'estrellas.html', id: 'konya', nombre: 'Konya' }]);
  await pon(A, 'mosaicos-hecho-v1', { zaguan: { t: 1 } }); await pon(B, 'mosaicos-hecho-v1', { cubos: { p: 1 } });
  await pon(A, 'mosaicos-quiero-v1', ['a/x']); await B.waitForTimeout(30); await pon(B, 'mosaicos-quiero-v1', ['b/y']);
  await sinc(A); await sinc(B); await sinc(A);
  for (const [p, n] of [[A, 'A'], [B, 'B']]) {
    for (const k of ['estrellas-v1', 'rosetas-v1', 'alicatados-v1', 'laceria-estado-v2']) ok(await color(p, 'uno', k) === '#aa0000' && await color(p, 'dos', k) === '#00aa00', `${n} · ${k}: están los dos dibujos`);
    ok((await lee(p, 'mosaicos-diario-v1')).map(x => x.id).join() === 'konya,fez', `${n}: el diario tiene las dos entradas, la más nueva primero`);
    const H = await lee(p, 'mosaicos-hecho-v1'); ok(H.zaguan && H.cubos, `${n}: lo hecho en los dos`);
    ok((await lee(p, 'mosaicos-quiero-v1')).sort().join() === 'a/x,b/y', `${n}: «Quiero dibujar» de los dos`);
  }
  // El mismo dibujo en los dos: gana el último; los demás no se tocan
  await pinta(A, 'bagdad', '#333333'); await sinc(A); await B.waitForTimeout(20); await pinta(B, 'bagdad', '#444444'); await sinc(B); await sinc(A);
  ok(await color(A, 'bagdad') === '#444444' && await color(A, 'damasco') === '#222222', 'El mismo dibujo en los dos: gana el último cambio');
  // Borrar un dibujo viaja, aunque el otro haya cambiado otro distinto
  { const E = await lee(A, 'estrellas-v1'); delete E.p.damasco; await pon(A, 'estrellas-v1', E); } await pinta(B, 'fez', '#555555'); await sinc(A); await sinc(B); await sinc(A);
  ok(await color(B, 'damasco') === null && await color(A, 'damasco') === null && await color(A, 'fez') === '#555555', '«Empezar de cero» de un dibujo llega al otro sin borrar lo nuevo');
  // Sin cambios no se sube nada
  const n0 = puts; await sinc(A); await sinc(B); await sinc(A); ok(puts === n0, `Sin cambios no se sube una versión nueva (${puts - n0})`);
  // Un dispositivo con la 7.1 escribe sin las horas de cada parte: no se pierde lo de aquí
  { const D = JSON.parse(doc); delete D.partes; const E = JSON.parse(D.datos['estrellas-v1'][0]); delete E.p.fez; E.p.konya = { colores: { 0: '#666666' } }; D.datos['estrellas-v1'] = [JSON.stringify(E), Date.now()]; doc = JSON.stringify(D); v++; }
  await sinc(A); ok(await color(A, 'konya') === '#666666' && await color(A, 'fez') === '#555555', 'Con otro dispositivo aún en la 7.1 no se pierde ningún dibujo');

  // 2 y 3 · Copia de seguridad con la sincronización activada
  const copia = await A.evaluate(() => COPIA.hacer());
  ok(!Object.keys(copia.datos).some(k => /nube/.test(k)) && !/"tk"/.test(JSON.stringify(copia)), 'La copia no lleva el acceso a la sincronización');
  await pinta(A, 'bagdad', '#ffffff'); await pinta(A, 'sobra', '#777777'); await sinc(A); await sinc(B); ok(await color(B, 'bagdad') === '#ffffff', '(el cambio que se quiere deshacer llega al servidor)');
  const vieja = JSON.parse(JSON.stringify(copia)); vieja.datos['mosaicos-nube-v1'] = '{"url":"https://otro.example","tk":"x"}';   // como las de la 4.6 a la 7.1
  await A.evaluate(async c => { await COPIA.poner(await COPIA.leer(new File([JSON.stringify(c)], 'c.json'))); }, vieja); await A.reload(); await calma(A);
  const est = await A.evaluate(() => NUBE.estado()); ok(est.conectado && !/otro\.example/.test(est.url), 'Una copia antigua no cambia ni quita la conexión de este dispositivo');
  await sinc(A); await sinc(B); await sinc(A);
  for (const [p, n] of [[A, 'A'], [B, 'B']]) ok(await color(p, 'bagdad') === '#444444' && await color(p, 'sobra') === null, `${n}: lo recuperado se queda y llega al otro dispositivo`);

  // 4 · Dos ventanas de la misma colección
  const c = await b.newContext({ viewport: { width: 1000, height: 800 }, locale: 'es-ES', serviceWorkers: 'block' }), W1 = await c.newPage(), W2 = await c.newPage();
  for (const w of [W1, W2]) w.on('pageerror', e => errs.push(e.message));
  const hecho = (w, id) => w.evaluate(id => { const E = JSON.parse(localStorage.getItem('estrellas-v1')); return !!((E.p[id] || {}).hechoEt || {}).trazar; }, id);
  await W1.goto(BASE + 'estrellas.html#e/bagdad/trazar'); await W2.goto(BASE + 'estrellas.html#e/konya/trazar'); await W2.waitForTimeout(700);
  await W1.click('#pie-hecho'); await W1.waitForTimeout(150); await W2.click('#pie-hecho'); await W2.waitForTimeout(150);
  ok(await hecho(W2, 'bagdad') && await hecho(W2, 'konya'), 'Dos ventanas: quedan los dos dibujos');
  await W1.click('#pie-hecho'); await W1.waitForTimeout(150); ok(!await hecho(W1, 'bagdad') && await hecho(W1, 'konya'), '…también al seguir en la primera');
  // El mismo dibujo en las dos: al volver a la otra ventana se ve lo último
  await W2.goto(BASE + 'estrellas.html#e/bagdad/trazar'); await W2.waitForTimeout(700); await W2.click('#pie-hecho'); await W2.waitForTimeout(150);
  await W1.evaluate(() => dispatchEvent(new Event('focus'))).catch(() => { }); await calma(W1); await W1.waitForTimeout(400);
  ok(await W1.isChecked('#pie-hecho'), 'El mismo dibujo en dos ventanas: al volver, se abre con lo último');
  let cargas = 0; W1.on('load', () => cargas++); await W1.evaluate(() => { for (let i = 0; i < 3; i++) dispatchEvent(new Event('focus')); }); await W1.waitForTimeout(600); ok(!cargas, '…y no se recarga sin motivo');
  ok(!errs.length, 'Sin errores de JavaScript' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await b.close(); process.exit(mal ? 1 : 0);
})();
