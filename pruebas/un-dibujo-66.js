// 6.6 · Un solo dibujo («repaso de qué obedece a Empezar (6.5.2)»): lo que se decide en «Empezar» (papel, tamaño de la pieza,
// n × n, giro, alicatado o lazo) vale en todas las etapas. Teselar, Pintar y Terminar enseñan el papel de Empezar (antes: un 3 × 3,
// un recorte grande y una hoja A3); el giro solo está en Empezar; el campo del tamaño de la pieza se pone al día al cambiar el papel.
// Uso: node pruebas/con-servidor.js pruebas/un-dibujo-66.js
const { chromium } = require('playwright'), fs = require('fs');
require('./abrir-ajustar')(chromium);   // 7.1: lo plegado en «Ajustar», a la vista
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 1024, height: 1366 }, locale: 'es-ES' });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  const ir = async (u, ms = 1300) => { await p.goto(U + u); await p.waitForTimeout(ms); };
  const axe = async sel => p.evaluate(async ([a, s]) => { if (!window.axe) eval(a); const r = await axe.run(document.querySelector(s), { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }); return r.violations.map(v => v.id + ': ' + v.nodes.length); }, [AXE, sel]);
  await ir('alicatados.html'); await p.evaluate(() => localStorage.clear());

  // Empezar: papel a medida de 10 × 10 (el caso de Carlos, Damas 37)
  await ir('alicatados.html#e/damas37/proyecto');
  await p.getByRole('button', { name: 'A medida', exact: true }).first().click(); await p.waitForTimeout(200);
  for (const n of ['Ancho (cm)', 'Alto (cm)']) { const i = p.getByLabel(n).filter({ visible: true }).first(); await i.fill('10'); await i.press('Tab'); }
  await p.waitForTimeout(400);
  ok(await p.inputValue('#pv') === '3', `El tamaño de la pieza se pone al día al cambiar el papel (${await p.inputValue('#pv')} cm; antes seguía en 8)`);
  ok(await p.isVisible('#pt-giro'), 'El giro del mosaico está en Empezar');
  ok(await p.isVisible('#acabado-emp'), 'Damas 37 (cinta doble): Empezar pregunta «¿Cómo la quieres terminar?»');
  ok(await p.isVisible('#pp-cri'), 'Empezar: los papeles «Para la Cricut»');
  ok((await axe('#pp-papel')).length === 0, 'axe sin avisos en Empezar › Decidir');

  // Teselar: el mosaico de tu papel, sin columnas, filas ni giro
  await ir('alicatados.html#e/damas37/teselar');
  ok(await p.isHidden('#ts-piezas') && !(await p.$('#ts-giro')), 'Teselar: sin columnas, filas ni giro propios');
  ok(/Tu papel lleva 1 pieza entera y 8 cortadas/.test(await p.textContent('#ts-cuenta')), `Teselar: las piezas de tu papel (${await p.textContent('#ts-cuenta')})`);
  ok(await p.isVisible('#ts-obra-txt a[href$="/proyecto"]'), 'Teselar: «Cambiarlo en Empezar»');

  // Pintar: la zona de dibujo de tu papel (6 × 6 cm de 10 × 10 con 2 de margen: el recorte es un cuadrado)
  await ir('alicatados.html#e/damas37/colorear');
  const vb = (await p.getAttribute('.lienzo svg.dib', 'viewBox')).split(/[\s,]+/).map(Number);
  ok(Math.abs(vb[2] - vb[3]) < 1e-6 && await p.$('.lienzo svg.dib clipPath polygon'), `Pintar: el cuadrado de tu papel, recortado (viewBox ${vb.map(v => v.toFixed(2)).join(' ')})`);

  // Terminar: «Verla colgada» y la cartela con tu papel, no con un A3
  await ir('alicatados.html#e/damas37/obra'); await p.click('[data-pp="ver"]'); await p.waitForTimeout(400);
  const pa = await p.textContent('#pa-txt');
  ok(!/A3/.test(pa) && /hoja a medida/.test(pa), `Terminar › Verla: tu papel, no un A3 (${pa.slice(0, 70)}…)`);
  await p.click('[data-pp="exportar"]'); await p.waitForTimeout(300);
  ok(/^10 × 10/.test(await p.inputValue('#ct-med')), `Cartela: medidas de tu papel (${await p.inputValue('#ct-med')})`);
  ok(!!(await p.$('#ob-vista svg clipPath polygon')), 'Terminar: tu dibujo con el recorte de tu papel');

  // n × n y giro: Teselar y Pintar siguen a Empezar
  await ir('alicatados.html#e/zaguan/proyecto');
  await p.evaluate(() => { document.getElementById('pt-otras').open = true; }); await p.click('#pn [data-n="2"]'); await p.waitForTimeout(300);
  await p.click('#pt-giro [data-g="90"]'); await p.waitForTimeout(300);
  await ir('alicatados.html#e/zaguan/teselar');
  ok(/Tu papel lleva 4 piezas enteras\.$/.test(await p.textContent('#ts-cuenta')), `Zaguán 2 × 2: Teselar enseña las 4 piezas (${await p.textContent('#ts-cuenta')})`);
  ok(/girado/.test(await p.getAttribute('#dib', 'aria-label')), 'Teselar: con el giro de Empezar');
  await ir('alicatados.html#e/zaguan/colorear');
  ok((await p.$$('.lienzo svg.dib clipPath polygon')).length === 4 && !!(await p.$('.lienzo svg.dib g[transform^="rotate"]')), 'Pintar: las 4 piezas de Empezar, giradas');
  await ir('alicatados.html#e/zaguan/papel'); await p.click('[data-pp="plantilla"]'); await p.waitForTimeout(300);
  ok(!(await p.isVisible('#pt-giro')), 'Calcar › Plantilla: ya no tiene su propio giro');

  // Estrellas y Rosetas: Pintar sigue funcionando con su papel
  for (const u of ['estrellas.html#e/kairuan/colorear', 'rosetas.html#e/malaga/colorear']) {
    await ir(u);
    const n = await p.$$eval('.lienzo svg.dib path.cara', x => x.length).catch(() => 0);
    ok(n > 0, `${u.split('.')[0]}: Pintar tiene piezas (${n})`);
  }
  ok(errs.length === 0, 'Sin errores de JavaScript' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();
  process.exit(mal ? 1 : 0);
})();
