// 3.41 · Calcar y Obra en pestañas, como Pintar (3.40) (no debe volver atrás).
// Uso: node pruebas/con-servidor.js pruebas/pestanas.js     (sin «abrir-plegables»: aquí se prueban las pestañas de verdad)
const { chromium } = require('playwright'), fs = require('fs');
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-ES', hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  const ir = async (u, ms = 1200) => { await p.goto(U + u); await p.waitForTimeout(ms); };
  const estado = () => p.evaluate(() => ({
    tabs: [...document.querySelectorAll('.pp-pest [role=tab]')].map(x => x.textContent),
    vis: [...document.querySelectorAll('.pp-panel')].filter(d => !d.hidden).map(d => d.id.slice(3)),
    tarj: Object.fromEntries([...document.querySelectorAll('.pp-panel')].map(d => [d.id.slice(3), [...d.querySelectorAll(':scope > section.tarj')].map(s => (s.querySelector('h2,h3') || {}).textContent.trim().replace(/^[^\p{L}]+/u, ''))])),
    sueltas: [...document.querySelectorAll('#etapa .panel > section.tarj')].filter(s => s.offsetParent && s.querySelector('h2,h3')).length,
    alto: document.documentElement.scrollHeight
  }));
  const tiene = (L, t) => L.some(x => x.startsWith(t));

  for (const u of ['alicatados.html#e/zaguan', 'estrellas.html#e/fez', 'rosetas.html#e/malaga']) {
    const n = u.split('.')[0];
    await p.evaluate(() => localStorage.clear()).catch(() => {});
    // Calcar
    await ir(u + '/papel'); let e = await estado();
    ok(e.tabs.join() === 'Medidas,Al papel,Exportar' && e.vis.join() === 'medidas', `${n} · Calcar: Medidas, Al papel y Exportar (3.88), empieza en Medidas`);
    ok(e.sueltas === 0, `${n} · Calcar: ninguna tarjeta con título fuera de las pestañas`);
    ok(tiene(e.tarj.medidas, 'Medidas para dibujarla') && e.tarj.exportar[0].startsWith('Plantilla a tamaño real') && tiene(e.tarj.exportar, 'Exportar desde otras etapas') && tiene(e.tarj.acuarela, 'Pasar al papel de acuarela') && tiene(e.tarj.acuarela, 'Compara tu dibujo'), `${n} · Calcar: medidas, pasar al papel y Exportar (la plantilla primero)`);
    ok(await p.evaluate(() => { const r = document.getElementById('cc-res'), t = document.querySelector('.pp-pest'); return !!r && !!(r.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING) && r.getBoundingClientRect().height > 0; }), `${n} · Calcar: el resumen del papel, encima de las pestañas`);
    ok(e.alto < 2500, `${n} · Calcar mide ${e.alto} px en Medidas`);
    // Obra
    await ir(u + '/obra'); e = await estado();
    ok(e.tabs.join() === 'Paso a paso,Diseño,Medidas,Verla,Exponer,Exportar' && e.vis.join() === 'camino', `${n} · Obra: seis pestañas (3.42: «Paso a paso» delante; 3.88: Exportar al final), empieza en Paso a paso`);
    ok(tiene(e.tarj.camino, 'Mi obra, paso a paso') && tiene(e.tarj.camino, 'Lo que necesitas'), `${n} · Obra: el camino y la lista de materiales en Paso a paso`);
    ok(e.sueltas === 0, `${n} · Obra: ninguna tarjeta con título fuera de las pestañas`);
    ok(tiene(e.tarj.diseno, 'Tu marco') && tiene(e.tarj.diseno, 'Hoja de la propuesta') && tiene(e.tarj.diseno, 'El marco'), `${n} · Obra: el marco y la hoja de la propuesta se ajustan en Diseño`);
    ok(tiene(e.tarj.medidas, 'Medidas para dibujarla') && tiene(e.tarj.medidas, 'Medidas de control') && !tiene(e.tarj.medidas, 'Plantilla e imagen') && tiene(e.tarj.exportar, 'Plantilla e imagen') && tiene(e.tarj.exportar, 'Cartela') && tiene(e.tarj.exportar, 'Exportar desde otras etapas'), `${n} · Obra: medidas y control en Medidas; plantilla, imagen y cartela en Exportar`);
    ok(tiene(e.tarj.ver, 'Verla colgada') && tiene(e.tarj.ver, 'Prueba de valores'), `${n} · Obra: verla colgada y prueba de valores en Verla`);
    ok(tiene(e.tarj.exponer, 'Presentarla') && !tiene(e.tarj.exponer, 'Cartela') && tiene(e.tarj.exponer, 'Acabar y exponer') && /Tu dibujo en fotos/.test(e.tarj.exponer.slice(-1)[0]), `${n} · Obra: presentarla, acabar y fotos en Exponer`);
    const altos = [];
    for (const k of ['camino', 'diseno', 'medidas', 'ver', 'exponer', 'exportar']) { await p.click(`[data-pp="${k}"]`); await p.waitForTimeout(150); altos.push((await estado()).alto); }
    ok(Math.max(...altos) < 3200, `${n} · Obra: cada pestaña mide menos de 3.200 px (${altos.join(', ')}; antes, más de 4.100 con casi todo plegado)`);
  }

  // Cada etapa recuerda su pestaña
  await p.evaluate(() => localStorage.clear()); await ir('alicatados.html#e/zaguan/papel');
  await p.click('[data-pp="acuarela"]'); await ir('alicatados.html#e/zaguan/obra'); await p.click('[data-pp="ver"]');
  await ir('alicatados.html#e/zaguan/papel'); const a = (await estado()).vis.join();
  await ir('alicatados.html#e/zaguan/obra'); const c = (await estado()).vis.join();
  ok(a === 'acuarela' && c === 'ver', `Cada etapa recuerda su pestaña (Calcar: ${a}; Obra: ${c})`);

  // 3.88 · «Exportar desde otras etapas»: de Calcar a Pintar y de Pintar a Obra, cada una abierta en su pestaña Exportar
  await ir('alicatados.html#e/zaguan/papel'); await p.click('[data-pp="exportar"]'); await p.waitForTimeout(150);
  ok((await p.$$eval('#exp-mapa [data-exp]', x => x.map(b => b.dataset.exp).join())) === 'colorear,obra', 'Calcar › Exportar: accesos a Pintar y a Obra');
  await p.click('#exp-mapa [data-exp="colorear"]'); await p.waitForTimeout(900);
  ok(/\/colorear$/.test(p.url()) && await p.getAttribute('[data-pp="exportar"]', 'aria-selected') === 'true' && await p.isVisible('#bajar') && await p.evaluate(() => document.activeElement && document.activeElement.id === 'pp-t-exportar'), 'Desde Calcar: Pintar, en Exportar, con «Guardar imagen» a la vista y el foco en la pestaña');
  await p.click('#exp-mapa [data-exp="obra"]'); await p.waitForTimeout(900);
  ok(/\/obra$/.test(p.url()) && await p.getAttribute('[data-pp="exportar"]', 'aria-selected') === 'true' && await p.isVisible('#ob-pdf') && !!(await p.$('#pp-exportar #ct-pdf')), 'Desde Pintar: Obra, en Exportar, con la plantilla y la cartela (plegada)');
  await ir('alicatados.html#e/zaguan/obra'); await p.click('[data-pp="ver"]');

  // «Usar esta» en Tu marco vuelve a pintar la obra: siguen las pestañas
  await p.click('[data-pp="diseno"]'); await p.click('#mk-t [data-v="50x70"]').catch(() => {}); await p.waitForTimeout(400);
  if (await p.$('#mk-props li button')) {
    await p.click('#mk-props li:nth-child(1) button'); await p.waitForTimeout(900);
    const e = await estado();
    ok(e.tabs.length === 6 && e.sueltas === 0 && !!(await p.$('#ob-res')), 'Tras «Usar esta», la obra se vuelve a pintar y sigue en pestañas');
  } else ok(false, 'Tu marco no tiene propuestas');

  // Teclado
  await p.click('[data-pp="camino"]'); await p.focus('[data-pp="camino"]'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(150);
  ok((await estado()).vis.join() === 'exportar' && await p.evaluate(() => document.activeElement.dataset.pp === 'exportar'), 'Flecha izquierda en la primera: a la última, con el foco');

  // axe en claro y en oscuro, en cada pestaña de Calcar y de Obra
  for (const tema of ['light', 'dark']) {
    await p.emulateMedia({ colorScheme: tema });
    for (const [et, L] of [['papel', ['medidas', 'acuarela', 'exportar']], ['obra', ['camino', 'diseno', 'medidas', 'ver', 'exponer', 'exportar']]]) {
      await ir('estrellas.html#e/fez/' + et, 900);
      for (const k of L) {
        await p.click(`[data-pp="${k}"]`); await p.waitForTimeout(150); await p.evaluate(() => scrollTo(0, 0));
        const v = await p.evaluate(async a => { if (!window.axe) eval(a); const r = await axe.run(document.getElementById('etapa'), { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }); return r.violations.map(x => x.id + ' (' + x.nodes.length + ')'); }, AXE);
        ok(!v.length, `axe sin avisos en ${et} › ${k} (${tema === 'dark' ? 'oscuro' : 'claro'})${v.length ? ': ' + v.join(', ') : ''}`);
      }
    }
  }

  // En inglés
  const c2 = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'en-GB', hasTouch: true, isMobile: true }), q = await c2.newPage();
  await q.goto(U + 'rosetas.html#e/malaga/obra'); await q.waitForTimeout(1500);
  const en = await q.evaluate(() => [...document.querySelectorAll('.pp-pest [role=tab]')].map(x => x.textContent).join());
  await q.goto(U + 'rosetas.html#e/malaga/papel'); await q.waitForTimeout(1500);
  const en2 = await q.evaluate(() => [...document.querySelectorAll('.pp-pest [role=tab]')].map(x => x.textContent).join());
  ok(en === 'Step by step,Design,Measurements,See it,Display,Export' && en2 === 'Measurements,To paper,Export', `En inglés: ${en} · ${en2}`);

  ok(!errs.length, 'Sin errores en la página' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); process.exit(mal ? 1 : 0);
})();
