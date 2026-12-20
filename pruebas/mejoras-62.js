// 6.2 · Mejoras del análisis de la 6.1: etapas que caben en el iPhone, pie con el nombre de la etapa, «Descargar el PDF» junto a
// las plantillas, Terminar con tu dibujo y las fotos abiertas, mezcla y pincel en una lista, tamaño de pieza plegado, Teselar
// centrado y con su grupo de simetría, cruces rasantes, cronómetro y diario de obras (también en «Mis dibujos») y voz en el taller.
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) mal++; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
  const c = await b.newContext({ viewport: { width: 375, height: 812 }, locale: 'es-ES' }); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  // 1 · Etapas: el texto cabe en su botón (4 px de aire a cada lado)
  await p.goto(BASE + 'alicatados.html#e/toledanos/proyecto'); await p.waitForTimeout(1200);
  const et = await p.evaluate(() => [...document.querySelectorAll('.etapas button')].filter(e => e.offsetParent).map(e => { const r = document.createRange(); r.selectNodeContents(e); return [e.textContent.trim(), e.clientWidth - r.getBoundingClientRect().width]; }));
  ok(et.length === 6 && et.every(([, a]) => a >= 5), `las seis etapas caben en su botón a 375 px (${et.map(x => x[0] + ' ' + Math.round(x[1])).join(', ')})`);
  ok(await p.isHidden('#pt') && /Otras formas/.test(await p.textContent('#pt-otras summary')), 'Tamaño de la pieza: «Elegir por» plegado en «Otras formas de elegirlo»');
  // 7 · Pie: en el móvil se ve el nombre de la etapa
  await p.goto(BASE + 'alicatados.html#e/toledanos/teselar'); await p.waitForTimeout(1200);
  ok(await p.evaluate(() => { const a = document.getElementById('pie-ant'), s = document.getElementById('pie-sig'), oc = e => getComputedStyle(e.querySelector('.pie-pal')).position === 'absolute'; return /Empezar/.test(a.querySelector('.pie-nom').textContent) && oc(a) && /Calcar/.test(s.querySelector('.pie-nom').textContent) && oc(s) && /Anterior: Empezar/.test(a.textContent); }), '7.0 (Repetir la pieza es parte de Trazar): pie: en el móvil se ve «‹ Trazar» y «Calcar ›» (el lector dice «Anterior: Trazar»)');
  ok(await p.evaluate(() => document.getElementById('lz').classList.contains('lz-centro')), 'Teselar: el dibujo centrado');
  ok(/Grupo de simetría: p6m/.test(await p.textContent('#ts-grupo')), 'Teselar: grupo de simetría de «Hexágonos y triángulos» (p6m)');
  const G = await p.evaluate(() => ['zaguan2', 'octogonos', 'toledanos', 'arrayanes'].map(id => grupoPlano(COLECCION.patrones.find(x => x.id === id)).g));
  ok(G.join() === 'p4m,p4m,p6m,p6m', `grupos de cuatro alicatados (${G})`);
  ok(await p.isVisible('#crono-b'), 'cronómetro a la vista en Teselar');
  await p.click('#crono-b'); ok(await p.getAttribute('#crono-b', 'aria-pressed') === 'true', 'el reloj cuenta'); await p.click('#crono-b');
  ok(await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('alicatados-v1') || '{}'); return !!(s.p && s.p.toledanos && s.p.toledanos.tiempo && s.p.toledanos.tiempo.ses === 1); }), 'el tiempo se guarda por dibujo (una sesión)');
  // 2 · Calcar: el PDF justo debajo de las plantillas principales
  await p.goto(BASE + 'alicatados.html#e/toledanos/papel'); await p.waitForTimeout(1200);
  ok(await p.evaluate(() => { const m = document.getElementById('pq-m'), d = document.getElementById('pdf'), mas = document.getElementById('pq-mas'); return !!(m.compareDocumentPosition(d) & 4) && !!(d.compareDocumentPosition(mas) & 4) && !mas.contains(d); }), 'Calcar: «Descargar el PDF» después de las plantillas principales y sus opciones, y antes de «Más plantillas» (6.4)');
  // 9 · Acuarela: el pincel dentro de cada color de la mezcla
  await p.goto(BASE + 'alicatados.html#e/toledanos/colorear'); await p.waitForTimeout(1200);
  ok(await p.evaluate(() => document.querySelectorAll('#mezcla li .pincel-en').length >= 3 && document.getElementById('tarj-pincel').hidden), 'Acuarela: mezcla y pincel en una sola lista');
  // 4 y 15 · Terminar: tu dibujo, las fotos abiertas y el diario
  await p.goto(BASE + 'alicatados.html#e/toledanos/obra'); await p.waitForTimeout(1500);
  ok(await p.evaluate(() => !!document.querySelector('#ob-vista svg.ob-pieza') && !/Propuesta de cuadro/.test(document.getElementById('ob-ley').textContent)), 'Terminar (pieza): la vista es el dibujo, no una propuesta de cuadro');
  ok(await p.evaluate(() => { const d = document.querySelector('#fotos-tarj details'); return !d || d.open; }), 'Terminar: «Tu dibujo en fotos» abierto');
  await p.fill('#diario-nota', 'Prueba'); await p.click('#diario-g'); await p.waitForTimeout(200);
  ok(/Guardado en el diario/.test(await p.textContent('#diario-msg')), 'Terminar: se guarda en el diario');
  await p.goto(BASE + 'index.html#mis'); await p.waitForTimeout(1500);
  ok(await p.isVisible('#diario-mis') && /Hexágonos y triángulos/.test(await p.textContent('#lista-diario')) && /Prueba/.test(await p.textContent('#lista-diario')), '«Mis dibujos»: el diario de obras');
  ok(await p.isVisible('#seguir-mis'), '«Mis dibujos»: «Seguir donde lo dejaste»');
  // 17 · Cruces rasantes: la función devuelve el peor ángulo (o nada)
  await p.goto(BASE + 'estrellas.html#e/cordoba/trazar'); await p.waitForTimeout(1200);
  ok(await p.evaluate(() => typeof rasantesDe === 'function' && COLECCION.patrones.every(x => (x.pasos || []).every((_, i) => { const r = rasantesDe(x, i); return r === null || (r.n > 0 && r.peor < 20); }))), 'cruces rasantes: se calculan sin errores en todos los pasos');
  // 16 · Taller: «Leer en voz alta»
  await p.evaluate(() => TALLER_TZ.abrir(true)); await p.waitForTimeout(300);
  ok(await p.isVisible('.taller-tz .tt-voz'), 'modo taller: botón «Leer en voz alta»');
  ok(!errs.length, 'sin errores de JavaScript' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await b.close(); console.log(mal ? `${mal} fallos` : 'mejoras-62: todo bien'); process.exit(mal ? 1 : 0);
})();
