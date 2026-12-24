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
    tarj: Object.fromEntries([...document.querySelectorAll('.pp-panel')].map(d => [d.id.slice(3), [...d.querySelectorAll(':scope > section.tarj')].map(s => (s.querySelector('h2,h3,strong') || s).textContent.trim().replace(/^[^\p{L}]+/u, ''))])),
    sueltas: [...document.querySelectorAll('#etapa .panel > section.tarj')].filter(s => s.offsetParent && s.querySelector('h2,h3')).length,
    alto: document.documentElement.scrollHeight
  }));
  const tiene = (L, t) => L.some(x => x.startsWith(t));

  for (const u of ['alicatados.html#e/zaguan', 'estrellas.html#e/fez', 'rosetas.html#e/malaga']) {
    const n = u.split('.')[0];
    await p.evaluate(() => localStorage.clear()).catch(() => {});
    // Calcar
    await ir(u + '/papel'); let e = await estado();
    ok(e.tabs.join() === 'Método,Plantilla,Comprobar' && e.vis.join() === 'calcar', `${n} · Calcar: Método, Plantilla y Comprobar (7.0: la Cricut es una etapa), empieza en Método`);
    ok(e.sueltas === 0, `${n} · Calcar: ninguna tarjeta con título fuera de las pestañas`);
    ok(tiene(e.tarj.plantilla, 'Plantilla a tamaño real') && tiene(e.tarj.calcar, 'Cómo vas a calcar') && tiene(e.tarj.calcar, 'Orden para calcar') && tiene(e.tarj.comprobar, 'Compara tu dibujo') && tiene(e.tarj.comprobar, 'Medidas de control') && !tiene(e.tarj.comprobar, 'Medidas para dibujarla') && !tiene(e.tarj.plantilla, 'Paquete para vender'), `${n} · Calcar: la plantilla, cómo calcar y comprobar (5.7; el paquete de Etsy, en Obra)`);
    ok(await p.isVisible('#pie-sig') && await p.isVisible('#pdf-luz'), `${n} · Calcar: «Siguiente: Pintar» (pie común, 6.0) y «Calcar en la pantalla» a la vista desde la primera pestaña`);
    ok(await p.evaluate(() => { const r = document.getElementById('cc-res'), pn = document.getElementById('pp-calcar'); return !!r && pn.contains(r) && pn.firstElementChild.contains(r) && r.getBoundingClientRect().height > 0; }), `${n} · Calcar: el resumen del papel, el primero de Método (3.92: las pestañas, pegadas al dibujo)`);
    ok(e.alto < 3000, `${n} · Calcar mide ${e.alto} px en Plantilla`);
    // 6.0 · La última etapa, con una pieza, es «Terminar»: Fotos, Verla y Exportar; el marco, la hoja y la cartela de pared no salen
    await ir(u + '/obra'); e = await estado();
    ok(e.tabs.join() === 'Fotos,Verla,Exportar' && e.vis.join() === 'fotos', `${n} · Terminar (pieza): Fotos, Verla y Exportar, empieza en Fotos (${e.tabs.join()})`);
    ok(e.sueltas === 0, `${n} · Terminar: ninguna tarjeta con título fuera de las pestañas`);
    ok(await p.evaluate(() => { const o = document.querySelector('.pp-oculto'); return !!o && o.hidden && !!o.querySelector('#mr-tarj') && !!o.querySelector('#co-tarj'); }), `${n} · Terminar: el marco, la hoja y las medidas de la obra no salen con una pieza`);
    ok(!!(await p.$('#pp-fotos #ob-plan')) && tiene(e.tarj.fotos, 'Tu dibujo en fotos'), `${n} · Terminar: las fotos y un botón para pasar a una obra para colgar`);
    ok(tiene(e.tarj.exportar, 'Plantilla e imagen') && tiene(e.tarj.exportar, 'Exportar desde otras etapas'), `${n} · Terminar: plantilla e imagen en Exportar`);
    ok(tiene(e.tarj.ver, 'Verla colgada'), `${n} · Terminar: verla colgada en Verla`);
    const altos = [];
    for (const k of ['fotos', 'ver', 'exportar']) { await p.click(`[data-pp="${k}"]`); await p.waitForTimeout(150); altos.push((await estado()).alto); }
    ok(Math.max(...altos) < 3400, `${n} · Terminar: cada pestaña mide menos de 3.400 px (4.5: letra de lectura a 15 px, antes 14; límite 3.200) (${altos.join(', ')}; antes, más de 4.100 con casi todo plegado)`);
  }

  // Cada etapa recuerda su pestaña
  await p.evaluate(() => localStorage.clear()); await ir('alicatados.html#e/zaguan/papel');
  await p.click('[data-pp="calcar"]'); await ir('alicatados.html#e/zaguan/obra'); await p.click('[data-pp="ver"]');
  await ir('alicatados.html#e/zaguan/papel'); const a = (await estado()).vis.join();
  await ir('alicatados.html#e/zaguan/obra'); const c = (await estado()).vis.join();
  ok(a === 'calcar' && c === 'ver', `Cada etapa recuerda su pestaña (Calcar: ${a}; Obra: ${c})`);

  // 3.88 · «Exportar desde otras etapas»: de Calcar a Pintar y de Pintar a Obra, cada una abierta en su pestaña Exportar
  await ir('alicatados.html#e/zaguan/obra'); await p.click('[data-pp="exportar"]'); await p.waitForTimeout(150);
  ok((await p.$$eval('#exp-mapa [data-exp]', x => x.map(b => b.dataset.exp).join())) === 'papel,cricut,colorear', 'Obra › Exportar: accesos a Calcar, Cricut y Pintar');
  ok(await p.isVisible('#etsy-tarj') && await p.isVisible('#cert-tarj'), 'Obra › Exportar: el paquete para Etsy y el certificado (5.7)');
  await p.click('#exp-mapa [data-exp="papel"]'); await p.waitForTimeout(900);
  ok(/\/papel$/.test(p.url()) && await p.getAttribute('[data-pp="plantilla"]', 'aria-selected') === 'true' && await p.isVisible('#pdf'), 'Desde Obra: Calcar, en Plantilla');
  await ir('alicatados.html#e/zaguan/obra'); await p.click('[data-pp="exportar"]'); await p.waitForTimeout(150);
  await p.click('#exp-mapa [data-exp="colorear"]'); await p.waitForTimeout(900);
  ok(/\/colorear$/.test(p.url()) && await p.getAttribute('[data-pp="mas"]', 'aria-selected') === 'true' && await p.isVisible('#bajar') && !(await p.$('[data-pp="exportar"]')), 'Desde Terminar: Pintar, en «Más», con «Guardar imagen» (6.0: Pintar ya no tiene Exportar)');
  await ir('alicatados.html#e/zaguan/obra'); await p.click('[data-pp="ver"]');

  // 6.0 · Desde Terminar, «Hacer una obra para colgar» abre Empezar › Decidir; allí «Usar esta» vuelve a pintar y siguen las pestañas
  await p.click('[data-pp="fotos"]'); await p.click('#ob-plan'); await p.waitForTimeout(900);
  ok(/\/proyecto$/.test(p.url()) && await p.getAttribute('#pp-t-diseno', 'aria-selected') === 'true', 'Desde Terminar, «Hacer una obra para colgar» abre Empezar › Decidir');
  await p.click('#mk-t [data-v="50x70"]').catch(() => {}); await p.waitForTimeout(400);
  await p.evaluate(() => { document.getElementById('aj-obra').open = true; }); await p.waitForTimeout(600);   // 7.2: las otras obras del marco, en «Ajustar»
  if (await p.$('#mk-props li button')) {
    await p.click('#mk-props li:nth-child(1) button'); await p.waitForTimeout(900);
    const e = await estado();
    ok(e.tabs.join() === 'Decidir,Medidas,Verla,Imprimir y versiones' && e.sueltas === 0, 'Tras «Usar esta», Empezar se vuelve a pintar y sigue en pestañas');
  } else ok(false, 'Tu marco no tiene propuestas');
  await ir('alicatados.html#e/zaguan/obra');
  { const e = await estado(); ok(e.tabs.join() === 'Material,Verla,Exponer,Exportar' && await p.evaluate(() => document.getElementById('et-obra').textContent.includes('Enmarcar')), `Con una obra, la última etapa es «Enmarcar»: Material, Verla, Exponer y Exportar (${e.tabs.join()})`);
    await p.evaluate(() => { const d = document.querySelector('#prog details'); if (d && !d.open) d.querySelector('summary').click(); }); await p.waitForTimeout(100);   // 6.3: «Tu obra» va plegada en una línea
    ok(tiene(e.tarj.camino, 'Lo que necesitas') && !(await p.$('#cm-lista')) && await p.isVisible('#prog .ob-arriba-l [data-cm="firmar"]'), 'Enmarcar: la lista de material; los doce pasos, arriba y por etapas (aquí, firmar)'); }
  ok(!!(await p.$('#ob-res')) && !!(await p.$('#ob-editar')) && !!(await p.$('#ob-medidas')), 'Con el plan de obra, «Tu obra» en Obra lleva al diseño y a las medidas');
  await p.click('#ob-medidas'); await p.waitForTimeout(900);
  ok(/\/proyecto$/.test(p.url()) && await p.getAttribute('#pp-t-medidas', 'aria-selected') === 'true', '«Medidas ›» abre Tu papel › Medidas');
  await ir('alicatados.html#e/zaguan/obra');

  // Teclado
  await p.click('[data-pp="camino"]'); await p.focus('[data-pp="camino"]'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(150);
  ok((await estado()).vis.join() === 'exportar' && await p.evaluate(() => document.activeElement.dataset.pp === 'exportar'), 'Flecha izquierda en la primera: a la última, con el foco');

  // axe en claro y en oscuro, en cada pestaña de Calcar y de Obra
  for (const tema of ['light', 'dark']) {
    await p.emulateMedia({ colorScheme: tema });
    for (const [et, L] of [['papel', ['plantilla', 'calcar', 'comprobar']], ['obra', ['fotos', 'ver', 'exportar']]]) {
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
  ok(en === 'Photos,See it,Export' && en2 === 'Method,Template,Check', `En inglés: ${en} · ${en2}`);

  ok(!errs.length, 'Sin errores en la página' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); process.exit(mal ? 1 : 0);
})();
