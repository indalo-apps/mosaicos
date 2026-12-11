// 3.98 · Buscador de todos los patrones (portada › «Buscar un patrón»), filtros por estado y «Quiero dibujar».
// Comprueba: la entrada en la portada, que salen los 55 patrones, la búsqueda sin tildes y por varias palabras, los filtros con su cuenta,
// el marcapáginas (se guarda, sale en «Mis dibujos» y entra en la copia de seguridad), el estado «A medias» y «Terminado» con texto
// (no solo color), botones de 44 px, nada se sale a 320 px, inglés y axe en claro y oscuro.
// Uso: node pruebas/con-servidor.js pruebas/buscador.js
const { chromium, devices } = require('playwright'), fs = require('fs');
const AX = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const URL0 = (process.env.BASE_L || 'http://localhost:8765/'), CAP = process.env.CAPTURAS;
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const ctx = await b.newContext({ ...devices['iPhone SE'], locale: 'es-ES' });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const ir = async (u, ms = 900) => { await p.goto(URL0 + u); await p.waitForTimeout(ms); };
  const n = () => p.locator('#lista-buscar > li').count();
  const escribir = async t => { await p.fill('#bus-q', t); await p.waitForTimeout(80); };
  // 1 · Portada: la entrada al buscador, en la primera pantalla y de 44 px
  await ir('index.html');
  const acc = await p.evaluate(() => { const r = document.getElementById('bus-acc').getBoundingClientRect(); return { h: r.height, y: r.bottom, vh: innerHeight, t: document.getElementById('bus-acc').textContent.trim() }; });
  ok(acc.t === 'Buscar un patrón' && acc.h >= 44 && acc.y <= acc.vh, `portada: «Buscar un patrón» en la primera pantalla (${Math.round(acc.h)} px de alto)`);
  await p.click('#bus-acc'); await p.waitForTimeout(400);
  const total = await p.evaluate(() => INDICE.length);
  ok(await p.evaluate(() => location.hash === '#buscar' && !document.getElementById('v-buscar').hidden) && await n() === total && total >= 55, `#buscar: salen los ${total} patrones`);
  ok(await p.evaluate(() => !document.getElementById('barra-inf').hidden && document.querySelector('#barra-inf [aria-current="page"]').dataset.ap === 'inicio'), 'la barra de abajo sigue y marca «Colecciones»');
  ok(/55 patrones|\d+ patrones/.test(await p.textContent('#bus-n')), 'dice cuántos patrones hay');
  // 2 · Búsqueda: sin tildes, mayúsculas ni orden; por ciudad, lugar y colección
  await escribir('cordoba'); ok(await n() >= 1 && /Córdoba/.test(await p.textContent('#lista-buscar')), '«cordoba» (sin tilde) encuentra Córdoba');
  await escribir('FEZ doce'); ok(await n() === 1 && /Estrella de doce de Fez/.test(await p.textContent('#lista-buscar')), '«FEZ doce» deja solo la Estrella de doce de Fez');
  await escribir('munecas'); ok(await n() >= 3, '«munecas» encuentra los alicatados del Patio de las Muñecas');
  await escribir('rosetas'); ok(await n() === await p.evaluate(() => INDICE.filter(x => x.col === 'Rosetas').length), '«rosetas» da toda la colección');
  await escribir('zzzz'); ok(await n() === 0 && await p.isVisible('#bus-vacio') && /No hay ningún patrón/.test(await p.textContent('#bus-vacio')), 'sin resultados: lo dice y ofrece «Ver todos»');
  await p.click('#bus-limpiar'); ok(await n() === total && await p.inputValue('#bus-q') === '', '«Ver todos» limpia la búsqueda');
  // 3 · Quiero dibujar: se marca, cambia de forma (relleno y texto), se guarda y se puede filtrar
  await escribir('fez doce');
  const marca = p.locator('#lista-buscar .bus-marca').first();
  ok(await marca.getAttribute('aria-pressed') === 'false' && /^Quiero dibujar: Estrella de doce de Fez/.test(await marca.getAttribute('aria-label')), 'el marcapáginas tiene nombre y empieza sin marcar');
  await marca.click(); await p.waitForTimeout(80);
  const tras = await p.evaluate(() => { const b = document.querySelector('#lista-buscar .bus-marca'), r = b.getBoundingClientRect(); return { on: b.getAttribute('aria-pressed'), fill: getComputedStyle(b.querySelector('svg')).fill, txt: b.closest('li').textContent, foco: document.activeElement === b, w: r.width, h: r.height, g: localStorage.getItem('mosaicos-quiero-v1') }; });
  ok(tras.on === 'true' && tras.fill !== 'none' && /Quiero dibujarlo/.test(tras.txt), 'marcado: icono relleno y el texto «Quiero dibujarlo» (no solo color)');
  ok(tras.foco, 'el foco sigue en el marcapáginas'); ok(tras.w >= 44 && tras.h >= 44 && tras.h <= 60, `el marcapáginas mide ${Math.round(tras.w)} × ${Math.round(tras.h)} px`);
  ok(tras.g === '["estrellas.html#e/fez"]', 'se guarda en «mosaicos-quiero-v1»');
  await escribir(''); await p.click('#bus-filtros [data-f="quiero"]'); await p.waitForTimeout(80);
  ok(await n() === 1 && await p.getAttribute('#bus-filtros [data-f="quiero"]', 'aria-pressed') === 'true' && /1\s*$/.test((await p.textContent('#bus-filtros [data-f="quiero"]')).trim()), 'filtro «Quiero dibujar»: 1 patrón, y el botón lleva la cuenta');
  ok(await p.evaluate(() => !!document.querySelector('#bus-filtros [aria-pressed="true"] svg')), 'el filtro elegido lleva una marca ✓, no solo color');
  // 4 · Estados: uno a medias (Estrellas), uno terminado (Rosetas) y un alicatado terminado
  await p.evaluate(() => { localStorage.setItem('mosaicos-colecciones-v1', JSON.stringify({ dib: { 'estrellas.html': [{ id: 'bagdad', nombre: 'Estrella de diez de Bagdad', traz: true }], 'rosetas.html': [{ id: 'malaga', nombre: 'Seis de la Alcazaba de Málaga', col: true, pap: true }] } })); localStorage.setItem('mosaicos-hecho-v1', JSON.stringify({ lazo8: { t: 1, p: 1 }, zaguan: { t: 1 } })); });
  await ir('index.html#buscar'); await p.reload(); await p.waitForTimeout(900);
  const cu = async f => { await p.click(`#bus-filtros [data-f="${f}"]`); await p.waitForTimeout(80); return { n: await n(), t: await p.textContent('#lista-buscar') }; };
  const me = await cu('medias'), he = await cu('hechos'), si = await cu('sin');
  ok(me.n === 2 && /Bagdad/.test(me.t) && /Cuadrados y cintas/.test(me.t) && /A medias/.test(me.t), '«A medias»: Bagdad y el Zaguán, con su texto');
  ok(he.n === 2 && /Málaga/.test(he.t) && /Lazo de 8/.test(he.t) && /Terminado/.test(he.t), '«Terminados»: Málaga y el Lazo de 8, con su texto');
  ok(si.n === total - 4, `«Sin empezar»: los otros ${total - 4}`);
  // 5 · Mis dibujos: el apartado «Quiero dibujar», y se puede quitar desde allí
  await ir('index.html#mis');
  ok(await p.isVisible('#quiero-mis') && /Quiero dibujar/.test(await p.textContent('#quiero-mis-t')) && await p.locator('#lista-quiero > li').count() === 1, 'Mis dibujos: apartado «Quiero dibujar» con la estrella de Fez');
  ok(await p.getAttribute('#lista-quiero a', 'href') === 'estrellas.html#e/fez', 'y lleva al patrón');
  await p.click('#lista-quiero .bus-marca'); await p.waitForTimeout(80);
  ok(await p.isHidden('#quiero-mis') && await p.evaluate(() => localStorage.getItem('mosaicos-quiero-v1')) === '[]', 'al quitar la marca, el apartado desaparece');
  // 6 · Copia de seguridad: la lista entra en la copia
  ok(await p.evaluate(() => /^(laceria-|mosaicos-|alicatados-|estrellas-|rosetas-)/.test('mosaicos-quiero-v1') && !/^mosaicos-(mini|banda|copia)-/.test('mosaicos-quiero-v1')), '«mosaicos-quiero-v1» entra en la copia de seguridad');
  // 7 · 320 px, axe en claro y oscuro, y capturas
  await ir('index.html#buscar'); await p.click('#bus-filtros [data-f="todos"]'); await p.click('#lista-buscar .bus-marca');
  ok(await p.evaluate(() => document.documentElement.scrollWidth) <= 320, 'a 320 px no se sale de la pantalla');
  const chicos = await p.evaluate(() => [...document.querySelectorAll('#bus-filtros button, .bus-marca, #bus-q')].filter(e => { const r = e.getBoundingClientRect(); return r.height < 44 || r.width < 44; }).length);
  ok(chicos === 0, 'filtros, campo y marcapáginas, de 44 px como mínimo');
  for (const tema of ['light', 'dark']) { await p.emulateMedia({ colorScheme: tema }); await p.waitForTimeout(300); await p.evaluate(AX);
    const v = await p.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'best-practice'] })).violations.map(v => v.id + '(' + v.nodes.length + '): ' + v.nodes[0].target));
    ok(!v.length, `axe sin avisos en ${tema === 'light' ? 'claro' : 'oscuro'}` + (v.length ? ' · ' + v.join('; ') : ''));
    if (CAP) await p.screenshot({ path: `${CAP}/buscador-${tema}.png` }); }
  await p.emulateMedia({ colorScheme: 'light' });
  if (CAP) { await ir('index.html'); await p.screenshot({ path: `${CAP}/buscador-portada.png` }); }
  // 8 · Inglés
  const cen = await b.newContext({ ...devices['iPhone SE'], locale: 'en-GB' }), q = await cen.newPage(); q.on('pageerror', e => errs.push(e.message));
  await q.goto(URL0 + 'index.html'); await q.waitForTimeout(900);
  ok((await q.textContent('#bus-acc')).trim() === 'Find a pattern', 'inglés: «Find a pattern» en la portada');
  await q.goto(URL0 + 'index.html#buscar'); await q.waitForTimeout(600);
  ok(/Name, place or city/.test(await q.textContent('#bus-etq')) && /Want to draw/.test(await q.textContent('#bus-filtros')) && /patterns/.test(await q.textContent('#bus-n')), 'inglés: campo, filtros y cuenta traducidos');
  ok(!errs.length, 'sin errores de página' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); console.log(mal ? `\n${mal} fallo(s)` : '\nTodo bien'); process.exit(mal ? 1 : 0);
})();
