// 8.0 · Pantallas sencillas (lo que ve quien abre la app): cuatro pasos, sin pestañas a la vista y un solo «Más».
// Carlos (25-12-2026): «veo todo muy desordenado y caótico». No se quita ninguna función: cambia dónde está. Esta prueba mira que
//  · arriba hay cuatro pasos (Empezar · Trazar · Pasar al papel · Pintar) y en la cabecera solo «Volver» y «Más»
//  · en cada etapa se ve una sola parte, sin barra de pestañas, y el pie («Anterior · Siguiente») está a la vista sin bajar
//  · a TODAS las pestañas de TODAS las etapas (también Cricut, Terminar y «Repetir la pieza») se llega desde «Más», y se vuelve
//  · «Más» abre además Descargas, el reloj, el Glosario, los Ajustes y el inicio
//  · «Pasar al papel» pregunta cómo (ya está, lo calco, con la Cricut), lo recuerda y «Ya está» deja el paso hecho
//  · «Terminado» marca Pintar, «Mis dibujos» dice «4 de 4 · Terminado» y lo guardado con la 7.3 se abre sin perder nada
//  · en Ajustes se vuelve a las pantallas completas (las de la 7.3) y a las sencillas
//  · inglés sin textos sin traducir, axe sin avisos (claro y oscuro), 44 px, nada cortado a 320 px, sin errores de JavaScript
// Las demás pruebas se pasan con las pantallas completas (pruebas/vista-completa.js): esta, no (lleva «sencilla» en el nombre).
// Uso: node pruebas/con-servidor.js pruebas/sencilla-80.js
const { chromium } = require('playwright'), fs = require('fs');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const URL0 = (process.env.BASE || 'http://127.0.0.1:8080/'); let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] }), errs = [];
  const pagina = async (w, h, mas = {}) => { const c = await b.newContext(Object.assign({ viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: true, serviceWorkers: 'block', locale: 'es-ES' }, mas)), p = await c.newPage();
    p.on('pageerror', e => errs.push(e.message)); p.ir = async (u, t = 1200) => { await p.goto('about:blank'); await p.goto(URL0 + u); await p.waitForTimeout(t); }; return p; };
  const axe = async (p, donde) => { await p.addScriptTag({ content: AXE }); const r = await p.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] }).then(r => r.violations.map(v => v.id + ': ' + v.nodes.slice(0, 2).map(n => n.target.join(' ')).join(', ')))); ok(!r.length, `axe en ${donde}${r.length ? ': ' + r.join(' | ') : ''}`); };
  const pasos = p => p.$$eval('.etapas [role="tab"]', L => L.map(e => [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim()));   // el nombre, sin el número ni «(hecha)»
  const visibles = (p, sel) => p.$$eval(sel, L => L.filter(e => e.checkVisibility({ checkVisibilityCSS: true }) && e.getBoundingClientRect().width > 0).map(e => e.id || e.textContent.trim()));
  const masFilas = p => p.$$eval('#dlg-mas [data-mas]', L => L.map(e => e.firstElementChild.textContent.trim()));
  const abrirMas = async p => { await p.click('#v8-mas'); await p.waitForSelector('#dlg-mas'); };
  const tocarMas = async (p, texto) => { await abrirMas(p); const n = await p.$$eval('#dlg-mas [data-mas]', (L, t) => L.findIndex(e => e.firstElementChild.textContent.trim().startsWith(t)), texto); if (n < 0) return false; await p.click(`#dlg-mas [data-mas="${n}"]`); await p.waitForTimeout(500); return true; };
  const hash = p => p.evaluate(() => location.hash);

  // ---------- iPad apaisado, que es donde lo usa Carlos ----------
  const p = await pagina(1180, 820);
  const A = 'alicatados.html#e/damas36';
  await p.ir(A + '/proyecto');
  ok((await pasos(p)).join(' · ') === 'Empezar · Trazar · Pasar al papel · Pintar', 'Arriba, cuatro pasos: Empezar · Trazar · Pasar al papel · Pintar · ' + (await pasos(p)).join(' · '));
  ok(!(await p.$('#et-cricut')) && !(await p.$('#et-obra')), 'Cricut y Terminar no están entre los pasos');
  { const v = await visibles(p, '#cab button, #cab a'); ok(v.join() === 'volver,v8-mas', 'En la cabecera, solo «Volver» y «Más»: ' + v.join()); }
  ok((await p.innerText('#v8-mas')).trim() === 'Más', '«Más» lleva su nombre escrito');

  // Cada etapa: una sola parte a la vista, sin pestañas, y el pie sin bajar
  const ETAPAS = ['proyecto', 'trazar', 'teselar', 'papel', 'cricut', 'colorear', 'obra'], TABS = {};
  for (const et of ETAPAS) {
    await p.ir(A + '/' + et);
    const r = await p.evaluate(() => { const vis = e => e.checkVisibility({ checkVisibilityCSS: true });
      const pie = document.getElementById('pie-etapa').getBoundingClientRect();
      return { barra: [...document.querySelectorAll('.pp-pest, .sub-trazar')].some(vis), paneles: [...document.querySelectorAll('.pp-panel')].filter(vis).map(e => e.id),
        tabs: [...document.querySelectorAll('.panel > .pp-pest [data-pp]')].map(e => [e.dataset.pp, e.textContent.trim(), e.getAttribute('aria-selected') === 'true']),
        pie: pie.top >= 0 && pie.bottom <= innerHeight + 1, ancho: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    TABS[et] = r.tabs;
    ok(!r.barra, `${et}: sin barra de pestañas a la vista`);
    ok(r.paneles.length === 1 && r.paneles[0] === 'pp-' + r.tabs[0][0], `${et}: se ve solo su primera parte (${r.paneles.join()})`);
    ok(r.pie, `${et}: el pie («Anterior · Siguiente») está a la vista sin bajar`);
    ok(r.ancho, `${et}: nada se sale por la derecha`);
  }
  // Inventario: a cada pestaña de cada etapa se llega desde «Más» y se vuelve con «‹»
  let total = 0;
  for (const et of ETAPAS) {
    for (const [k, nombre] of TABS[et].slice(1)) {
      await p.ir(A + '/' + et);
      const fue = await tocarMas(p, nombre);
      const r = fue && await p.evaluate(k => { const d = document.getElementById('pp-' + k), f = document.getElementById('v8-fuera'); return { ve: d && !d.hidden && d.checkVisibility(), otras: [...document.querySelectorAll('.pp-panel')].filter(e => e.checkVisibility()).length, tit: f ? f.querySelector('h2').textContent : '', foco: document.activeElement && document.activeElement.id }; }, k);
      ok(fue && r.ve && r.otras === 1 && r.tit.includes(nombre), `${et} › ${nombre}: se abre desde «Más», sola y con su nombre arriba (${r && r.tit})`);
      await p.click('#v8-volver'); await p.waitForTimeout(400);
      const prim = await p.evaluate(() => [...document.querySelectorAll('.pp-panel')].filter(e => e.checkVisibility()).map(e => e.id).join());
      ok(et === 'obra' || et === 'teselar' ? true : prim === 'pp-' + TABS[et][0][0], `${et} › ${nombre}: «‹» vuelve a lo principal (${prim})`);
      total++;
    }
  }
  ok(total >= 12, `Las ${total} pestañas que no son la primera de su etapa se alcanzan desde «Más»`);
  // Terminar entera (sus tres pestañas) desde cualquier paso, y vuelta al paso del que se venía
  await p.ir(A + '/trazar');
  { await abrirMas(p); const F = await masFilas(p);
    ok(['Cómo leerlo', 'Repetir la pieza', 'Fotos y diario de obras', 'Verla colgada', 'Exportar', 'Descargas', 'Contar el tiempo', 'Glosario', 'Ajustes', 'Ir al inicio'].every(t => F.some(f => f.startsWith(t))), '«Más» en Trazar: ' + F.join(' · '));
    await p.keyboard.press('Escape'); ok(!(await p.$('#dlg-mas')) && await p.evaluate(() => document.activeElement.id === 'v8-mas'), '«Más» se cierra con Escape y el foco vuelve a su botón'); }
  for (const [fila, panel] of [['Fotos y diario', 'pp-fotos'], ['Verla colgada', 'pp-ver'], ['Exportar', 'pp-exportar']]) {
    await p.ir(A + '/trazar'); await tocarMas(p, fila);
    ok(/\/obra$/.test(await hash(p)) && (await visibles(p, '.pp-panel')).join() === panel && /^Terminar · /.test(await p.innerText('#v8-fuera-t')), `Terminar › ${fila}: desde «Más» (${await p.innerText('#v8-fuera-t')})`);
    await p.click('#v8-volver'); await p.waitForTimeout(500); ok(/\/trazar$/.test(await hash(p)), `Terminar › ${fila}: «‹ Trazar» vuelve al paso del que se venía`);
  }
  await p.ir(A + '/trazar'); await tocarMas(p, 'Repetir la pieza');
  ok(/\/teselar$/.test(await hash(p)) && /Repetir la pieza/.test(await p.innerText('#v8-fuera-t')) && await p.getAttribute('#et-trazar', 'aria-selected') === 'true', '«Repetir la pieza» se abre desde «Más» de Trazar, con Trazar marcado arriba');
  await p.click('#v8-volver'); await p.waitForTimeout(500); ok(/\/trazar$/.test(await hash(p)), '…y «‹ Trazar» vuelve');
  // Lo demás de «Más»
  await p.ir(A + '/trazar'); await tocarMas(p, 'Descargas'); ok(await p.isVisible('#dlg-desc'), '«Más» › Descargas abre la lista de archivos'); await p.click('#desc-x');
  ok(await p.evaluate(() => document.activeElement.id === 'v8-mas'), 'Al cerrar Descargas, el foco vuelve a «Más»');
  await tocarMas(p, 'Ajustes'); ok(await p.isVisible('#dlg-ajustes') && await p.isVisible('#v8-op'), '«Más» › Ajustes abre los Ajustes, con «Pantallas de los patrones»'); await p.click('#aj-x');
  await tocarMas(p, 'Contar el tiempo'); ok(await p.isVisible('#crono-b') && await p.getAttribute('#crono-b', 'aria-pressed') === 'true', '«Más» › Contar el tiempo pone el reloj, que entonces se ve arriba');
  { await abrirMas(p); const F = await masFilas(p); ok(F.some(f => f.startsWith('Parar el reloj')), 'Con el reloj en marcha, «Más» ofrece pararlo'); await tocarMas2(); }
  async function tocarMas2() { const n = await p.$$eval('#dlg-mas [data-mas]', L => L.findIndex(e => e.textContent.includes('Parar el reloj'))); await p.click(`#dlg-mas [data-mas="${n}"]`); await p.waitForTimeout(300); }
  ok(!(await p.isVisible('#crono-b')), 'Parado, el reloj deja de verse en la cabecera');
  await tocarMas(p, 'Glosario'); await p.waitForTimeout(900); ok(/index\.html#glosario|#glosario/.test(p.url()), '«Más» › Glosario lleva al glosario: ' + p.url().split('/').pop());

  // ---------- Pasar al papel ----------
  await p.ir(A + '/trazar'); await p.evaluate(() => localStorage.clear()); await p.ir(A + '/trazar');
  ok(/Pasar al papel/.test(await p.innerText('#pie-sig')), 'El pie de Trazar dice «Siguiente: Pasar al papel»');
  await p.click('#pie-sig'); await p.waitForTimeout(600);
  ok(/\/papel$/.test(await hash(p)) && await p.isVisible('#v8-como') && await p.getAttribute('[data-como="calco"]', 'aria-pressed') === 'true' && await p.isVisible('#cm-metodo'), 'Pasar al papel: la pregunta, con «Lo calco» elegido y Calcar debajo');
  ok(!(await p.isVisible('#cm-m [data-v="cricut"]')) && (await visibles(p, '#cm-m button')).length === 5, 'En Calcar ya no sale el método «Con Cricut» (es una respuesta de la pregunta)');
  ok(!(await p.$('#que-haces')), 'La pregunta sustituye a la frase de la etapa');
  await p.click('[data-como="cricut"]'); await p.waitForTimeout(700);
  ok(/\/cricut$/.test(await hash(p)) && await p.isVisible('#cri-tarj') && await p.getAttribute('#et-papel', 'aria-selected') === 'true' && await p.getAttribute('[data-como="cricut"]', 'aria-pressed') === 'true', '«Con la Cricut»: lo de la Cricut, con «Pasar al papel» marcado arriba');
  await p.click('#et-trazar'); await p.waitForTimeout(500); await p.click('#et-papel'); await p.waitForTimeout(600);
  ok(/\/cricut$/.test(await hash(p)), 'Al volver a «Pasar al papel» se recuerda la Cricut');
  await p.click('#pie-ant'); await p.waitForTimeout(500); await p.click('#pie-sig'); await p.waitForTimeout(600);
  ok(/\/cricut$/.test(await hash(p)), '…también llegando con «Siguiente»');
  await p.click('[data-como="hecho"]'); await p.waitForTimeout(700);
  { const r = await p.evaluate(() => ({ h: location.hash, hecho: document.getElementById('pie-hecho').checked, paneles: [...document.querySelectorAll('.pp-panel')].filter(e => e.checkVisibility()).length, txt: !!document.getElementById('v8-ya-t'), marca: document.querySelector('#et-papel .n').textContent, g: JSON.parse(localStorage.getItem(COLECCION.clave)).p.damas36 }));
    ok(/\/papel$/.test(r.h) && r.hecho && !r.paneles && r.txt && r.marca === '✓' && r.g.paso3 === 'hecho' && r.g.enPapel === true, '«Ya está en la hoja buena»: el paso queda hecho (✓) y no enseña nada más'); }
  await p.click('[data-como="calco"]'); await p.waitForTimeout(700);
  ok(await p.isVisible('#cm-metodo') && await p.evaluate(() => document.getElementById('pie-hecho').checked), '«Lo calco» vuelve a enseñar Calcar (y no desmarca el paso)');

  // ---------- Pintar y «Terminado» ----------
  await p.click('#pie-sig'); await p.waitForTimeout(700);
  ok(/\/colorear$/.test(await hash(p)) && await p.isVisible('#pie-fin') && !(await p.$('#pie-sig')) && (await p.innerText('#pie-fin')).trim() === 'Terminado', 'Pintar es el último paso: su botón es «Terminado»');
  await p.click('#pie-fin'); await p.waitForTimeout(400);
  { const r = await p.evaluate(() => ({ pr: document.getElementById('pie-fin').getAttribute('aria-pressed'), aviso: !!document.getElementById('v8-fin'), marca: document.querySelector('#et-colorear .n').textContent, g: JSON.parse(localStorage.getItem(COLECCION.clave)).p.damas36.hechoEt }));
    ok(r.pr === 'true' && r.aviso && r.marca === '✓' && r.g.colorear === 1, '«Terminado» marca Pintar (✓) y dice dónde están la foto, el diario y exportar'); }
  await p.click('#v8-fin-foto'); await p.waitForTimeout(700);
  ok(/\/obra$/.test(await hash(p)) && await p.isVisible('#fotos-tarj') && /Pintar/.test(await p.innerText('#v8-volver')), '«Hacerle una foto» abre Terminar › Fotos, con «‹ Pintar» para volver');
  await p.click('#v8-volver'); await p.waitForTimeout(600); await p.click('#pie-fin'); await p.waitForTimeout(300);
  ok(await p.getAttribute('#pie-fin', 'aria-pressed') === 'false' && !(await p.$('#v8-fin')), '«Terminado» se puede desmarcar'); await p.click('#pie-fin');
  // Mis dibujos: cuatro de cuatro
  await p.evaluate(() => { const k = COLECCION.clave, E = JSON.parse(localStorage.getItem(k)); E.p.damas36.hechoEt = Object.assign(E.p.damas36.hechoEt || {}, { proyecto: 1, trazar: 1 }); localStorage.setItem(k, JSON.stringify(E)); });
  await p.ir(A + '/colorear'); await p.ir('index.html#mis', 1500);
  { const t = await p.evaluate(() => { const li = [...document.querySelectorAll('#principal li, main li')].find(x => /Cintas verdes/.test(x.textContent)); return li ? li.innerText.replace(/\s+/g, ' ') : ''; });
    ok(/4 de 4/.test(t) && /Terminado/.test(t), '«Mis dibujos»: «4 de 4 · Terminado» con los cuatro pasos hechos · ' + t.slice(0, 90)); }
  // Un resumen guardado con la 7.3 (cinco etapas, falta Terminar) se lee igual
  await p.evaluate(() => { const K = 'mosaicos-colecciones-v1', R = JSON.parse(localStorage.getItem(K) || '{}'); R.dib = R.dib || {};
    R.dib['estrellas.html'] = [{ id: 'fez', nombre: 'Prueba Fez', col: true, traz: true, pap: true, et: ['proyecto', 'trazar', 'papel', 'colorear'], n: 5, sig: 'obra' }];
    R.dib['rosetas.html'] = [{ id: 'malaga', nombre: 'Prueba Málaga', traz: true, et: ['proyecto', 'trazar', 'cricut'], n: 6, sig: 'colorear' }, { id: 'estambul', nombre: 'Prueba Estambul', traz: true, et: ['proyecto', 'trazar'], n: 5, sig: 'papel' }];
    localStorage.setItem(K, JSON.stringify(R)); });
  await p.ir('index.html#mis', 1500);
  { const de = n => p.evaluate(n => { const li = [...document.querySelectorAll('main li')].find(x => x.textContent.includes(n)); return li ? li.innerText.replace(/\s+/g, ' ') : ''; }, n);
    const a = await de('Prueba Fez'), c = await de('Prueba Málaga'), d = await de('Prueba Estambul');
    ok(/4 de 4/.test(a) && /Terminado/.test(a), 'Un resumen de la 7.3 «4 de 5 · Sigue: Terminar» se lee «4 de 4 · Terminado» · ' + a.slice(0, 70));
    ok(/3 de 4/.test(c) && /Sigue: Pintar/.test(c), '…hecho con la Cricut, cuenta como el tercer paso · ' + c.slice(0, 70));
    ok(/2 de 4/.test(d) && /Sigue: Pasar al papel/.test(d), '…y el tercero se llama «Pasar al papel» · ' + d.slice(0, 70)); }

  // ---------- Lo guardado con la 7.3 se abre igual ----------
  await p.ir(A + '/proyecto');
  await p.evaluate(() => { const k = COLECCION.clave; localStorage.clear(); localStorage.setItem(k, JSON.stringify({ p: { damas36: { tam: 'A4', empezado: 1, hechoEt: { proyecto: 1, trazar: 1, cricut: 1 }, trazada: true, colores: { 0: '#123456' } } }, pestPintar: 'mas', pestPapel: 'plantilla', pestProyecto: 'medidas', pestTerminar: 'exportar' })); });
  await p.ir(A + '/colorear');
  ok((await visibles(p, '.pp-panel')).join() === 'pp-paletas' && !(await p.$('#v8-fuera')), 'Con «Afinar» guardada como última pestaña (7.3), Pintar se abre por Colores');
  ok(await p.evaluate(() => ['proyecto', 'trazar', 'papel'].every(k => document.querySelector(`#et-${k} .n`).textContent === '✓')), 'Lo hecho con la 7.3 sigue hecho; con la Cricut, «Pasar al papel» lleva ✓');
  ok(await p.evaluate(() => { const g = JSON.parse(localStorage.getItem(COLECCION.clave)).p.damas36; return g.tam === 'A4' && g.trazada === true && g.colores[0] === '#123456' && g.hechoEt.cricut === 1; }), 'Abrirlo no cambia lo guardado (papel, trazado, colores)');

  // ---------- Una obra para enmarcar: los mismos cuatro pasos, y Enmarcar entero en «Más» ----------
  await p.ir('alicatados.html#e/zaguan/proyecto'); await p.click('#plan [data-v="obra"]'); await p.waitForTimeout(1000);
  ok((await pasos(p)).join(' · ') === 'Empezar · Trazar · Pasar al papel · Pintar', 'Con marco: los mismos cuatro pasos');
  { await abrirMas(p); const F = await masFilas(p); await p.keyboard.press('Escape');
    ok(['Medidas', 'Prueba de valores', 'Imprimir y versiones', 'Material', 'Verla colgada', 'Exponer', 'Exportar'].every(x => F.some(f => f === x)),   /* 8.1: «Verla» de Empezar se llama aquí «Prueba de valores» (se confundía con «Verla colgada») */ 'Con marco, «Más» lleva las pestañas de Empezar y las cuatro de Enmarcar · ' + F.join(' · ')); }
  for (const [fila, panel] of [['Material', 'pp-camino'], ['Exponer', 'pp-exponer'], ['Exportar', 'pp-exportar']]) {
    await p.ir('alicatados.html#e/zaguan/trazar'); await tocarMas(p, fila);
    ok(/\/obra$/.test(await hash(p)) && (await visibles(p, '.pp-panel')).join() === panel && (await p.innerText('#v8-fuera-t')) === 'Enmarcar · ' + fila, `Enmarcar › ${fila}: desde «Más»`);
  }
  await p.click('#v8-volver'); await p.waitForTimeout(500); await p.click('#et-papel'); await p.waitForTimeout(600);
  ok(/\/papel$/.test(await hash(p)) && await p.isVisible('#v8-como') && !(await p.$('.volver-obra')), 'Con marco, «Pasar al papel» es igual, sin un «Volver a Enmarcar» suelto');

  // ---------- Ajustes: pantallas completas y vuelta ----------
  await tocarMas(p, 'Ajustes'); await p.click('#v8-op [data-vista="completa"]'); await p.waitForTimeout(1500);
  { const r = await p.evaluate(() => ({ n: document.querySelectorAll('.etapas [role="tab"]').length, barra: !!document.querySelector('.pp-pest') && document.querySelector('.pp-pest').checkVisibility(), glo: document.getElementById('btn-glo').checkVisibility(), mas: !!document.getElementById('v8-mas'), k: localStorage.getItem('mosaicos-vista') }));
    ok(r.n === 6 && r.barra && r.glo && !r.mas && r.k === 'completa', 'Ajustes › Completas: las seis etapas, las pestañas y los iconos de la cabecera, como en la 7.3'); }
  await p.click('#btn-ajustes'); await p.click('#v8-op [data-vista="sencilla"]'); await p.waitForTimeout(1500);
  ok((await pasos(p)).length === 4 && await p.evaluate(() => localStorage.getItem('mosaicos-vista') === null), 'Ajustes › Sencillas: vuelven los cuatro pasos');

  // ---------- Accesibilidad ----------
  for (const tema of ['claro', 'oscuro']) {
    const q = await pagina(1180, 820, { colorScheme: tema === 'oscuro' ? 'dark' : 'light' });
    for (const et of ['proyecto', 'trazar', 'papel', 'cricut', 'colorear', 'obra']) { await q.ir(A + '/' + et); await axe(q, `${et}, ${tema}`); }
    await q.ir(A + '/proyecto'); await tocarMas(q, 'Medidas'); await axe(q, `Empezar › Medidas (con «‹»), ${tema}`);
    await q.ir(A + '/trazar'); await abrirMas(q); await q.waitForTimeout(600); await axe(q, `«Más» abierto, ${tema}`);   // la ventana entra con un fundido: axe mide el contraste al acabar
    await q.context().close();
  }
  // Lo que se toca mide 44 px
  await p.ir(A + '/papel'); await tocarMas(p, 'Plantilla');
  { const r = await p.evaluate(() => [...document.querySelectorAll('#v8-mas, #v8-volver, #v8-como button, .etapas button, #pie-etapa button')].filter(e => e.checkVisibility()).map(e => [e.id || e.textContent.trim().slice(0, 14), Math.round(e.getBoundingClientRect().height)]).filter(x => x[1] < 44));
    ok(!r.length, 'Botones nuevos y pasos: 44 px o más' + (r.length ? ' · ' + JSON.stringify(r) : '')); }
  await abrirMas(p); ok(await p.evaluate(() => [...document.querySelectorAll('#dlg-mas button')].every(e => e.getBoundingClientRect().height >= 44)), 'Las filas de «Más» miden 44 px o más');
  await p.context().close();

  // ---------- iPhone, iPad vertical y 320 px: nada cortado ----------
  for (const [w, h] of [[320, 568], [390, 844], [820, 1180]]) {
    const q = await pagina(w, h);
    for (const et of ['proyecto', 'trazar', 'papel', 'cricut', 'colorear']) {
      await q.ir(A + '/' + et);
      const r = await q.evaluate(() => { const B = [...document.querySelectorAll('.etapas button, #pie-etapa button, #v8-mas, #v8-como button')].filter(e => e.checkVisibility());
        return { ancho: document.documentElement.scrollWidth <= innerWidth + 1, cortados: B.filter(e => e.scrollWidth > e.clientWidth + 2 || e.getBoundingClientRect().right > innerWidth + 1).map(e => e.id || e.textContent.trim().slice(0, 16)), pie: (() => { const q = document.getElementById('pie-etapa').getBoundingClientRect(); return q.bottom <= innerHeight + 1 && q.top >= 0; })() }; });
      ok(r.ancho && !r.cortados.length, `${w} px · ${et}: nada se sale ni se corta` + (r.cortados.length ? ' · ' + r.cortados.join() : ''));
      ok(r.pie, `${w} px · ${et}: el pie está a la vista`);
    }
    await q.ir(A + '/colorear'); await abrirMas(q);
    ok(await q.evaluate(() => { const h = document.querySelector('#dlg-mas .hoja').getBoundingClientRect(); return h.left >= 0 && h.right <= innerWidth + 1 && [...document.querySelectorAll('#dlg-mas [data-mas]')].every(e => e.scrollWidth <= e.clientWidth + 2); }), `${w} px: «Más» cabe`);
    await q.context().close();
  }

  // ---------- Estrellas y Rosetas: lo mismo ----------
  { const q = await pagina(1180, 820);
    for (const u of ['estrellas.html#e/fez', 'rosetas.html#e/malaga']) {
      await q.ir(u + '/proyecto');
      ok((await pasos(q)).join(' · ') === 'Empezar · Trazar · Pasar al papel · Pintar' && (await visibles(q, '#cab button, #cab a')).join() === 'volver,v8-mas', `${u.split('.')[0]}: cuatro pasos y «Más»`);
      for (const et of ['trazar', 'papel', 'colorear', 'obra']) { await q.ir(u + '/' + et); ok(!(await visibles(q, '.pp-pest')).length && (await visibles(q, '.pp-panel')).length <= 1, `${u.split('.')[0]} · ${et}: una sola parte a la vista`); }
      await q.ir(u + '/colorear'); await axe(q, u.split('.')[0] + ', Pintar');
      await q.ir(u + '/trazar'); await abrirMas(q); const F = await masFilas(q); ok(F.length >= 7, `${u.split('.')[0]}: «Más» en Trazar · ${F.join(' · ')}`);
    }
    // La lista de la colección no cambia: sin «Más» y con sus botones de siempre
    await q.ir('estrellas.html#inicio'); ok(!(await q.isVisible('#v8-mas')) && await q.isVisible('#btn-ajustes'), 'Fuera de un patrón (lista de Estrellas) la cabecera es la de siempre');
    await q.context().close(); }

  // ---------- Inglés ----------
  { const q = await pagina(1180, 820, { locale: 'en-US' });
    const E = 'estrellas.html#e/fez';
    await q.ir(E + '/proyecto'); await q.evaluate(() => localStorage.setItem('laceria-pref-v1', JSON.stringify({ idioma: 'en' })));
    let F = [];
    for (const et of ['proyecto', 'trazar', 'papel', 'cricut', 'colorear', 'obra']) { await q.ir(E + '/' + et, 1600); F = F.concat(await q.evaluate(() => typeof INGLES !== 'undefined' ? [...INGLES.faltan] : [])); }
    await q.ir(E + '/colorear', 1600); await q.click('#pie-fin'); await q.waitForTimeout(500); await abrirMas(q); await q.waitForTimeout(500);
    F = F.concat(await q.evaluate(() => typeof INGLES !== 'undefined' ? [...INGLES.faltan] : []));
    const filas = await masFilas(q);
    ok((await pasos(q)).join(' · ') === 'Start · Draw · Move to paper · Paint' && filas.some(f => /Photos and work log/.test(f)) && filas.some(f => f === 'Settings'), 'En inglés: Start · Draw · Move to paper · Paint, y «More» traducido · ' + (await pasos(q)).join(' · '));
    F = [...new Set(F)]; ok(!F.length, 'En inglés no queda nada sin traducir en las pantallas sencillas' + (F.length ? ': ' + F.slice(0, 8).join(' | ') : ''));
    await q.context().close(); }

  ok(!errs.length, 'Sin errores de JavaScript' + (errs.length ? ': ' + [...new Set(errs)].slice(0, 4).join(' | ') : ''));
  await b.close();
  console.log(mal ? `\n${mal} fallos` : '\nTodo bien'); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
