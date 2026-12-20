// 4.6 · Sincronizar entre dispositivos: dos «dispositivos» (dos navegadores) contra un servidor de prueba con las mismas
// reglas que servidor/ (clave, versión y 409). El servidor de verdad se prueba aparte: servidor/pruebas.mjs.
// Uso: node pruebas/con-servidor.js pruebas/nube.js
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const AXE = fs.readFileSync(path.join(__dirname, '..', 'node_modules', 'axe-core', 'axe.min.js'), 'utf8');
let ok = 0, mal = 0; const comp = (c, m) => c ? ok++ : (mal++, console.log('✗ ' + m));
// Servidor de prueba en memoria
let clave = null, est = null, v = 0, puts = 0;
const srv = http.createServer((q, r) => {
  const cors = { 'Access-Control-Allow-Origin': q.headers.origin || '*', 'Access-Control-Allow-Headers': 'Authorization, Content-Type, X-Nueva', 'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS', 'Access-Control-Expose-Headers': 'X-Version' };
  if (q.method === 'OPTIONS') { r.writeHead(204, cors); return r.end(); }
  const t = (q.headers.authorization || '').replace('Bearer ', ''), u = new URL(q.url, 'http://x');
  if (!clave && q.headers['x-nueva'] === '1') clave = t;
  if (!clave || t !== clave) { r.writeHead(401, { ...cors, 'Content-Type': 'application/json' }); return r.end(JSON.stringify({ error: clave ? 'clave' : 'sin-clave' })); }
  if (u.pathname === '/info') { r.writeHead(200, { ...cors, 'Content-Type': 'application/json' }); return r.end(JSON.stringify({ v })); }
  if (u.pathname === '/estado' && q.method === 'GET') { if (!est) { r.writeHead(204, { ...cors, 'X-Version': '0' }); return r.end(); } r.writeHead(200, { ...cors, 'X-Version': String(v), 'Content-Type': 'application/json' }); return r.end(est); }
  if (u.pathname === '/estado' && q.method === 'PUT') { let b = ''; q.on('data', d => b += d); q.on('end', () => {
    if (+u.searchParams.get('v') !== v) { r.writeHead(409, { ...cors, 'Content-Type': 'application/json' }); return r.end(JSON.stringify({ error: 'version', v })); }
    est = b; v++; puts++; r.writeHead(200, { ...cors, 'Content-Type': 'application/json' }); r.end(JSON.stringify({ v })); }); return; }
  r.writeHead(404, cors); r.end();
});
(async () => {
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const NUBE_URL = 'http://127.0.0.1:' + srv.address().port;
  const BASE = process.env.BASE || 'http://127.0.0.1:8765/', b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] }), errores = [];
  const disp = async (loc = 'es-ES', esq = 'light') => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: loc, colorScheme: esq, serviceWorkers: 'block' }); const p = await c.newPage(); p.on('pageerror', e => errores.push(e.message)); await p.goto(BASE + 'index.html#inicio'); await p.waitForTimeout(500); return p; };
  const A = await disp(), B = await disp();
  const pon = (p, k, val) => p.evaluate(([k, val]) => localStorage.setItem(k, val), [k, val]);
  const lee = (p, k) => p.evaluate(k => localStorage.getItem(k), k);
  const sinc = async p => { const r = await p.evaluate(() => NUBE.sincronizar()).catch(() => ({ estado: 'recarga' })); await p.waitForLoadState('load').catch(() => { }); await p.waitForTimeout(400); return r; };
  // A tiene datos y se conecta primero
  await pon(A, 'mosaicos-quiero-v1', '["fez"]'); await pon(A, 'laceria-estado-v2', '{"a":1}'); await pon(A, 'laceria-pref-v1', '{"tema":"oscuro"}');
  let r = await A.evaluate(u => NUBE.conectar('clave-de-prueba', u), NUBE_URL); comp(r.estado === 'bien', 'A: no se conecta (' + JSON.stringify(r) + ')');
  const d0 = JSON.parse(est || '{}').datos || {};
  comp(d0['mosaicos-quiero-v1'] && d0['mosaicos-quiero-v1'][0] === '["fez"]', 'A: sus datos no llegan al servidor');
  comp(!d0['laceria-pref-v1'] && !d0['mosaicos-nube-v1'], 'las preferencias del aparato o la clave de la nube no deberían subir');
  // B tiene otro dato y el mismo con otro valor: al conectarse, gana lo del servidor y sube lo suyo
  await pon(B, 'laceria-estado-v2', '{"b":2}'); await pon(B, 'estrellas-v1', '{"p":{}}');
  r = await B.evaluate(u => NUBE.conectar('mala-clave-123', u), NUBE_URL).catch(e => ({ estado: 'error' })); 
  comp(r.estado !== 'bien', 'B: entra con una clave equivocada');
  await B.evaluate(u => NUBE.conectar('clave-de-prueba', u), NUBE_URL).catch(() => { }); await B.waitForLoadState('load'); await B.waitForTimeout(600);
  comp(await lee(B, 'laceria-estado-v2') === '{"a":1}', 'B: al conectar no gana lo del servidor');
  comp(await lee(B, 'mosaicos-quiero-v1') === '["fez"]', 'B: no recibe «Quiero dibujar» de A');
  comp(await lee(B, 'laceria-pref-v1') === null, 'B: recibe las preferencias de A (no deberían)');
  // A recibe lo de B
  await sinc(A); comp(await lee(A, 'estrellas-v1') === '{"p":{}}', 'A: no recibe lo de B');
  // Cambio más reciente gana; un borrado también viaja
  await pon(A, 'mosaicos-quiero-v1', '["fez","bagdad"]'); await sinc(A); await sinc(B);
  comp(await lee(B, 'mosaicos-quiero-v1') === '["fez","bagdad"]', 'B: no recibe el cambio de A');
  await B.evaluate(() => localStorage.removeItem('estrellas-v1')); await sinc(B); await sinc(A);
  comp(await lee(A, 'estrellas-v1') === null, 'A: el borrado de B no llega');
  // Choque: los dos cambian a la vez; gana el último en cambiar
  await pon(A, 'rosetas-v1', '"A"'); await A.waitForTimeout(30); await pon(B, 'rosetas-v1', '"B"'); await sinc(A); await sinc(B); await sinc(A);
  comp(await lee(A, 'rosetas-v1') === '"B"' && await lee(B, 'rosetas-v1') === '"B"', 'choque: no gana el cambio más reciente');
  // Con un dibujo abierto no se toca nada
  await A.goto(BASE + 'estrellas.html#e/bagdad/trazar'); await A.waitForTimeout(500);
  await pon(B, 'mosaicos-quiero-v1', '["konya"]'); await sinc(B);
  const espera = await A.evaluate(() => NUBE.sincronizar());
  comp(espera.estado === 'espera' && await lee(A, 'mosaicos-quiero-v1') === '["fez","bagdad"]', 'A: con un dibujo abierto se ha sincronizado');
  await A.goto(BASE + 'estrellas.html#inicio'); await A.waitForTimeout(400); await sinc(A);
  comp(await lee(A, 'mosaicos-quiero-v1') === '["konya"]', 'A: al salir del dibujo no se sincroniza');
  // Mandos en Ajustes, en claro y oscuro e inglés; axe
  for (const [loc, esq] of [['es-ES', 'light'], ['en-US', 'dark']]) {
    const p = await disp(loc, esq); if (loc.startsWith('en')) { await p.evaluate(() => localStorage.setItem('laceria-pref-v1', JSON.stringify({ idioma: 'en' }))); await p.reload(); await p.waitForTimeout(500); }
    await p.click('#btn-ajustes'); await p.waitForTimeout(300);
    if (await p.locator('details.aj-pleg:has(#aj-nube):not([open]) > summary').count()) { await p.click('details.aj-pleg:has(#aj-nube) > summary'); await p.waitForTimeout(200); }   // 7.0: Ajustes plegado
    comp(await p.isVisible('#aj-nube #nube-con') && await p.isVisible('#aj-nube #nube-clave'), `${loc}: faltan los mandos de sincronizar en Ajustes`);
    const t = await p.textContent('#aj-nube'); comp(loc.startsWith('en') ? /Sync between devices/.test(t) && !/Sincronizar/.test(t) : /Sincronizar entre dispositivos/.test(t), `${loc}: el texto de Ajustes no está en su idioma`);
    await p.fill('#nube-clave', 'corta'); await p.click('#nube-con'); comp(/8/.test(await p.textContent('#nube-msg')), `${loc}: una clave corta no avisa`);
    const bajos = await p.$$eval('#aj-nube button, #aj-nube summary, #aj-nube input', L => L.filter(x => x.getBoundingClientRect().height < 44).length); comp(!bajos, `${loc}: ${bajos} mandos de menos de 44 px`);
    await p.addScriptTag({ content: AXE });
    const ax = await p.evaluate(() => axe.run(document.getElementById('aj-nube'), { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }).then(r => r.violations.map(v => v.id)));
    comp(!ax.length, `${loc}: axe: ${ax.join(', ')}`);
  }
  comp(!errores.length, 'errores de JavaScript: ' + errores.join(' | '));
  await b.close(); srv.close();
  console.log(`${mal ? '✗' : '✓'} nube: ${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
})();
