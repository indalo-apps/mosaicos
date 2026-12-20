// Prueba de la 3.12 (aspecto y técnica de la app unificada):
// - iconos dibujados en las cuatro páginas: ningún emoji a la vista en botones, títulos y listas
// - cabecera fija también en Mosaicos (se queda arriba al bajar)
// - zoom con dos dedos y botones + / − en Trazar y Colorear de las cuatro páginas
// - miniaturas grandes en «Aprender a trazar» y «Recorrido»
// - versión nueva: fuera de un dibujo recarga sola; dentro de un dibujo avisa, y con «Más tarde» se actualiza al salir
// Uso: node pruebas/con-servidor.js pruebas/aspecto.js
const { chromium } = require('playwright'); require('./abrir-plegables')(chromium);
const URL0 = (process.env.BASE_L || 'http://localhost:8765/');
let ok = 0, mal = 0; const comprobar = (c, m) => c ? ok++ : (mal++, console.log('✗ ' + m));
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{25A0}-\u{25FF}]/u;

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'es-ES', serviceWorkers: 'block' });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  const id0 = async pag => { await p.goto(URL0 + pag + '#inicio'); await p.waitForTimeout(300); return p.evaluate(() => PATRONES[0].id); };

  // Iconos: ningún emoji a la vista en botones, títulos y listas
  const ids = { 'estrellas.html': await id0('estrellas.html'), 'rosetas.html': await id0('rosetas.html'), 'alicatados.html': 'zaguan' };
  const rutas = [['index.html', ['#inicio', '#aprender', '#recorrido', '#c/tri-lado', '#a/zaguan/colorear', '#a/zaguan/imprimir']]]
    .concat(Object.entries(ids).map(([pag, id]) => [pag, ['#inicio', `#e/${id}/trazar`, `#e/${id}/colorear`, `#e/${id}/papel`]]));
  for (const [pag, rs] of rutas) for (const r of rs) {
    await p.goto(URL0 + pag + r); await p.waitForTimeout(500);
    const l = await p.evaluate(src => { const RE = new RegExp(src, 'u'), out = [];
      for (const e of document.querySelectorAll('button,h2,h3,summary,a.btn,label.btn,legend,li,.pal-est')) {
        if (!e.offsetParent || e.closest('[aria-hidden=true]')) continue;
        const t = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.nodeValue).join('').trim();
        if (RE.test(t.slice(0, 3))) out.push(t.slice(0, 30)); }
      return out; }, EMOJI.source);
    comprobar(!l.length, `${pag}${r}: emojis a la vista: ${l.slice(0, 3).join(' | ')}`);
  }

  // Cabecera fija en Mosaicos: al bajar sigue arriba, y la ficha y el título suben
  await p.goto(URL0 + '#c/tri-lado'); await p.waitForTimeout(500);
  await p.evaluate(() => scrollTo(0, 600)); await p.waitForTimeout(300);
  const cab = await p.evaluate(() => { const r = document.getElementById('cab').getBoundingClientRect(), h = document.getElementById('titulo').getBoundingClientRect();
    return { top: r.top, alto: r.height, titulo: h.bottom, volver: !document.getElementById('volver').hidden }; });
  comprobar(Math.abs(cab.top) < 2 && cab.alto > 40 && cab.alto < 80, `Mosaicos: la cabecera no se queda arriba al bajar (${JSON.stringify(cab)})`);
  comprobar(cab.volver && cab.titulo < 0, 'Mosaicos: «‹ Volver» no está en la cabecera fija o el título no sube con la página');
  const fijo = await p.evaluate(() => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--alto-tabs')));
  comprobar(Math.abs(fijo - cab.alto) < 2, `Mosaicos (móvil): lo fijo arriba mide ${fijo} y la cabecera ${cab.alto}`);

  // Zoom en Trazar y Colorear de las cuatro páginas
  for (const [pag, r] of [['index.html', '#c/tri-lado'], ['index.html', '#a/zaguan/colorear']].concat(Object.entries(ids).flatMap(([pag, id]) => [[pag, `#e/${id}/trazar`], [pag, `#e/${id}/colorear`]]))) {
    await p.goto(URL0 + pag + r); await p.waitForTimeout(600);
    const mas = p.locator('.zoom-ui [data-z=mas]:visible').first();
    const hay = await mas.count();
    comprobar(hay, `${pag}${r}: no hay botón de ampliar el dibujo`);
    if (hay) { await mas.click(); await p.waitForTimeout(200);
      comprobar(await p.evaluate(() => !!document.querySelector('.ampliado')), `${pag}${r}: «+» no amplía el dibujo`); }
  }

  // Miniaturas de las listas
  await p.goto(URL0 + '#aprender'); await p.waitForTimeout(400);
  const ma = await p.$eval('#lista-cons .lista-c a>svg', s => s.getBoundingClientRect().width);
  comprobar(ma >= 70, `Aprender a trazar: miniatura de ${ma} px`);
  await p.goto(URL0 + '#recorrido'); await p.waitForTimeout(400);
  const mr = await p.$eval('.reco-a>svg', s => s.getBoundingClientRect().width);
  comprobar(mr >= 80, `Recorrido: miniatura de ${mr} px`);
  await p.goto(URL0 + '#mis'); await p.waitForTimeout(300);
  comprobar(await p.locator('#lista-mis .vacio a[href="#recorrido"]').isVisible(), 'Mis dibujos vacío: falta el enlace al recorrido');

  // 16 · Explorar el ángulo de las estrellas (Hankin): en Estrellas y Rosetas, cambia con el ángulo y con la red
  for (const pag of ['estrellas.html', 'rosetas.html']) {
    await p.goto(URL0 + pag + '#inicio'); await p.waitForTimeout(400);
    comprobar(await p.locator('#btn-hankin').isVisible(), `${pag}: falta «Explorar el ángulo»`);
    await p.click('#btn-hankin'); await p.waitForTimeout(300);
    await p.fill('#hk-th', '70'); await p.dispatchEvent('#hk-th', 'input'); await p.waitForTimeout(100);
    const d1 = await p.$eval('#hk-dib path:last-child', e => e.getAttribute('d'));
    await p.fill('#hk-th', '30'); await p.dispatchEvent('#hk-th', 'input'); await p.waitForTimeout(100);
    const d2 = await p.$eval('#hk-dib path:last-child', e => e.getAttribute('d'));
    comprobar(d1.length > 100 && d1 !== d2, `${pag}: el dibujo de Hankin no cambia con el ángulo`);
    comprobar(/30°/.test(await p.$eval('#hk-dib svg', e => e.getAttribute('aria-label'))), `${pag}: el dibujo de Hankin no dice su ángulo`);
    await p.click('#hk-cerrar'); await p.waitForTimeout(200);
    comprobar(await p.evaluate(() => document.getElementById('dlg-hankin').hidden), `${pag}: «Listo» no cierra la ventana de Hankin`);
  }
  // 14 · Estrellas: cada paso con su porqué (salvo «terminado»)
  await p.goto(URL0 + 'estrellas.html#inicio'); await p.waitForTimeout(300);
  const sinPorque = await p.evaluate(() => COLECCION.patrones.flatMap(q => q.pasos.map((s, i) => !s.rep && !/terminad/.test(s.txt) && !s.porque ? q.id + ' ' + (i + 1) : null)).filter(Boolean));
  comprobar(!sinPorque.length, 'Estrellas: pasos sin porqué propio: ' + sinPorque.slice(0, 4).join(', '));
  // 10 · Alicatados: la geometría viene ya calculada (no se cargan el motor ni los patrones de Mosaicos)
  await p.goto(URL0 + 'alicatados.html#e/zaguan/proyecto'); await p.waitForTimeout(600);   // 6.7: alicatados.html#inicio lleva a la portada;
  comprobar(await p.evaluate(() => typeof ALICATADOS_PRE !== 'undefined' && typeof MOTOR === 'undefined' && COLECCION.patrones.length === 20), 'Alicatados: la geometría no viene precalculada');
  // 9 · Marcapáginas calado y rotulador con los dos bordes de la cinta
  for (const id of ['felipe', 'zaguan']) {
    await p.goto(URL0 + `alicatados.html#e/${id}/papel`); await p.waitForTimeout(900);
    const n = await p.$eval('#mp-vista path', e => (e.getAttribute('d').match(/M/g) || []).length);
    comprobar(n > 22, `${id}: el marcapáginas sale con ${n - 2} huecos`);
    comprobar((await p.locator('#rot-eje').count()) === (id === 'felipe' ? 1 : 0), `${id}: la opción «Solo el eje de la cinta» ${id === 'felipe' ? 'falta' : 'sobra'}`);
  }
  // Versión nueva
  await ctx.route(/\?v=\d+/, r => r.fulfill({ status: 200, contentType: 'text/html', body: '<meta name="app-version" content="99.0">' }));
  const espera = ms => p.waitForTimeout(ms);
  // dentro de un dibujo: aviso, sin recargar
  for (const [pag, r] of [['index.html', '#c/tri-lado'], ['estrellas.html', `#e/${ids['estrellas.html']}/trazar`]]) {
    await p.goto(URL0 + pag + r); await p.evaluate(() => window.__marca = 1); await espera(3800);
    const a = await p.evaluate(() => ({ aviso: !!document.getElementById('ik-nueva'), marca: window.__marca, barra: !document.getElementById('barra-act').hidden }));
    comprobar(a.aviso && a.marca === 1 && !a.barra, `${pag}${r}: con versión nueva dentro de un dibujo no sale el aviso o se recarga (${JSON.stringify(a)})`);
    const bt = await p.$$eval('#ik-nueva button', L => L.map(x => x.getBoundingClientRect().height));
    comprobar(bt.length === 2 && bt.every(h => h >= 44), `${pag}: botones del aviso de ${bt.join(', ')} px`);
  }
  // «Más tarde»: se quita, y al salir del dibujo se actualiza
  await p.click('#ik-nueva [data-a=no]'); await espera(300);
  comprobar(!(await p.$('#ik-nueva')), '«Más tarde» no quita el aviso');
  await p.evaluate(() => { location.hash = '#inicio'; }); await espera(300);
  comprobar(await p.evaluate(() => !document.getElementById('barra-act').hidden), 'Con «Más tarde», al salir del dibujo no se actualiza');
  // fuera de un dibujo: recarga sola
  await p.goto(URL0 + 'rosetas.html#inicio'); await p.evaluate(() => window.__marca = 1); await espera(3500);
  comprobar(await p.evaluate(() => !document.getElementById('barra-act').hidden || window.__marca !== 1), 'En la portada no se actualiza sola');
  // «Actualizar» recarga
  await p.goto(URL0 + 'alicatados.html#e/zaguan/colorear'); await espera(3800);
  if (await p.$('#ik-nueva')) { await p.click('#ik-nueva [data-a=si]'); await espera(100);
    comprobar(await p.evaluate(() => !document.getElementById('barra-act').hidden), '«Actualizar» no actualiza'); }
  else comprobar(false, 'alicatados: no sale el aviso dentro de Colorear');
  await ctx.unroute(/\?v=\d+/);

  comprobar(!errs.length, 'Errores en la consola: ' + errs.slice(0, 3).join(' | '));
  await b.close();
  console.log(`Aspecto 3.12: ${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
})();
