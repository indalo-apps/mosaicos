// 3.54 · Tu papel (6.0: Empezar), Trazar y Teselar también en pestañas, como Pintar, Calcar y Obra (no debe volver atrás).
// Uso: node pruebas/con-servidor.js pruebas/pestanas-etapas.js
const { chromium } = require('playwright');
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-ES', hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  const ir = async (u, ms = 1100) => { await p.goto(U + u); await p.waitForTimeout(ms); };
  const est = () => p.evaluate(() => ({
    tabs: [...document.querySelectorAll('.pp-pest [role=tab]')].map(x => x.textContent),
    vis: [...document.querySelectorAll('.pp-panel')].filter(d => !d.hidden).map(d => d.id.slice(3)),
    tarj: Object.fromEntries([...document.querySelectorAll('.pp-panel')].map(d => [d.id.slice(3), [...d.querySelectorAll(':scope > section.tarj')].map(s => ((s.querySelector('h2,h3') || {}).textContent || s.id).trim().replace(/^[^\p{L}]+/u, ''))])),
    sueltas: [...document.querySelectorAll('#etapa .panel > section.tarj')].filter(s => s.offsetParent && s.querySelector('h2,h3')).length,
    paso: (document.getElementById('paso-t') || {}).textContent
  }));
  const tiene = (L, t) => (L || []).some(x => x.startsWith(t));
  for (const u of ['estrellas.html#e/fez', 'rosetas.html#e/malaga', 'alicatados.html#e/zaguan']) {
    const n = u.split('.')[0];
    await p.evaluate(() => localStorage.clear()).catch(() => {});
    // Tu papel · una pieza
    await ir(u + '/proyecto'); let e = await est();
    ok(e.tabs.join() === 'Decidir,Medidas,Versiones' && e.vis.join() === 'papel', `${n} · Empezar (7.3): Decidir, Medidas y Versiones, empieza en Decidir`);
    ok(tiene(e.tarj.papel, 'De qué tamaño?') && tiene(e.tarj.papel, 'Tu papel') && (n === 'estrellas' || tiene(e.tarj.papel, 'Cuántas repeticiones?')) && tiene(e.tarj.medidas, 'Medidas para dibujarla') && tiene(e.tarj.mas, 'Empezar de cero') && !tiene(e.tarj.mas, 'Tu dibujo en fotos'), `${n} · Tu papel: cada tarjeta en su pestaña (7.3: las fotos, solo en Terminar)`);
    ok(e.sueltas === 0, `${n} · Tu papel: ninguna tarjeta con título fuera de las pestañas`);
    // Tu papel · una obra
    await p.click('#plan [data-v="obra"]'); await p.waitForTimeout(1000); e = await est();
    ok(e.tabs.join() === 'Decidir,Medidas,Verla,Imprimir y versiones' && e.sueltas === 0, `${n} · Empezar (obra, 7.3): Decidir, Medidas, Verla e Imprimir y versiones, sin Exportar (${e.tabs.join()})`);
    ok(tiene(e.tarj.diseno, 'De qué tamaño?') && tiene(e.tarj.diseno, 'Tu marco') && tiene(e.tarj.medidas, 'Medidas para dibujarla') && tiene(e.tarj.ver, 'Verla colgada') && tiene(e.tarj.mas, 'Imprimirla directamente'), `${n} · Empezar (obra): tarjetas en su sitio (Imprimirla directamente, en Más)`);
    await p.click('#plan [data-v="pieza"]'); await p.waitForTimeout(800);
    // Trazar
    await ir(u + '/trazar'); e = await est();
    if (n !== 'alicatados') {
      ok(e.tabs.join() === 'Paso a paso,Cómo leerlo' && e.vis.join() === 'paso', `${n} · Trazar (7.3): Paso a paso y Cómo leerlo`);
      ok(await p.evaluate(() => !!document.querySelector('#pp-paso #sig') && !!document.querySelector('#pp-leer #ley-t')), `${n} · Trazar: los botones del paso en la primera pestaña y la leyenda en la segunda`);
      await p.click('#pp-paso #sig'); await p.waitForTimeout(300); const a = (await est()).paso;
      await p.click('[data-pp="leer"]'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(200);
      ok((await est()).paso === a && (await est()).vis.join() === 'paso', `${n} · Trazar: las flechas de la barra cambian de pestaña y no de paso`);
      await ir(u + '/proyecto'); await ir(u + '/trazar'); ok((await est()).vis.join() === 'paso', `${n} · Trazar: se vuelve a empezar en Paso a paso`);
    }
    // Teselar
    if (n !== 'estrellas') {
      await ir(u + '/teselar'); e = await est();
      ok(e.tabs.join() === 'Mosaico,Por qué así,Papel vegetal' && e.vis.join() === 'mosaico' && e.sueltas === 0, `${n} · Teselar: tres pestañas (6.0: Mosaico, Por qué así, Papel vegetal), empieza en Mosaico`);
      ok(tiene(e.tarj.porque, 'Por qué así?') && tiene(e.tarj.cebolla, 'Repetir con papel vegetal') && !tiene(e.tarj.cebolla, 'Tu dibujo en fotos'), `${n} · Teselar: por qué así y papel cebolla en la suya`);
      await p.click('[data-pp="porque"]'); await ir(u + '/proyecto'); await ir(u + '/teselar'); ok((await est()).vis.join() === 'porque', `${n} · Teselar: recuerda la pestaña`);
    }
  }
  // «Empezar de cero» vuelve a pintar Tu papel en otra pestaña: «Deshacer» (en Más) tiene que verse con el foco
  await p.evaluate(() => localStorage.clear()); await ir('rosetas.html#e/malaga/proyecto');
  await p.click('#plan [data-v="obra"]'); await p.waitForTimeout(800); await p.click('[data-pp="mas"]');
  { const sm = await p.$('#cero-tarj details.plegable:not([open]) > summary'); if (sm) await sm.click(); }
  await p.click('#cero'); await p.click('#cero'); await p.waitForTimeout(900);
  ok(await p.isVisible('#cero-des') && await p.evaluate(() => document.activeElement && document.activeElement.id === 'cero-des'), 'Tras «Empezar de cero», «Deshacer» se ve y tiene el foco');
  ok(errs.length === 0, 'sin errores de página' + (errs.length ? ': ' + errs[0] : ''));
  await b.close(); if (mal) { console.log(mal + ' fallos'); process.exit(1); }
})();
