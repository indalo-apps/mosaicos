// 6.6.1 · «¿Cómo la quieres terminar?» en Empezar cambia el dibujo de Empezar. Antes, al pulsar «Lazo» la hoja seguía con
// las líneas del alicatado: el botón no repintaba la vista, y en los mosaicos que se repiten (Rosetas, losetas) la hoja no
// tenía versión de lazo. Ahora, con «Lazo», la hoja enseña la cinta entrelazada (con el mismo papel, margen y piezas), y
// con «Alicatado» vuelven las líneas; también en los alicatados de cinta doble (Damas 37) y en la estrella suelta.
// Uso: node pruebas/con-servidor.js pruebas/lazo-empezar-661.js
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
  const acabado = async v => { await p.click(`#acabado-ops [data-acabado="${v}"]`); await p.waitForTimeout(500); };
  const vista = () => p.evaluate(() => { const s = document.querySelector('#vista svg'); return { lazo: !!s.querySelector('.lazo-papel'), cruces: s.querySelectorAll('.cinta-cruces line, .cinta-cruces path').length, aria: s.getAttribute('aria-label') || '' }; });
  const papel10 = async () => {
    await p.getByRole('button', { name: 'A medida', exact: true }).first().click(); await p.waitForTimeout(200);
    for (const n of ['Ancho (cm)', 'Alto (cm)']) { const i = p.getByLabel(n).filter({ visible: true }).first(); await i.fill('10'); await i.press('Tab'); }
    await p.waitForTimeout(400);
  };

  // Rosetas · Ocho de Lisboa a Rabat (el caso de Carlos): papel a medida, una pieza para aprender
  await ir('rosetas.html'); await p.evaluate(() => localStorage.clear());
  await ir('rosetas.html#e/lisboa-rabat/proyecto');
  await papel10();
  ok(await p.isVisible('#acabado-emp'), 'Rosetas: Empezar pregunta «¿Cómo la quieres terminar?»');
  let v = await vista();
  ok(!v.lazo, 'Con «Alicatado», la hoja enseña las líneas');
  const t0 = Date.now(); await acabado('lazo'); v = await vista();
  ok(v.lazo && v.cruces > 0, `Con «Lazo», la hoja enseña la cinta entrelazada sin recargar (${v.cruces} cruces, ${Date.now() - t0} ms)`);
  ok(/lazo/.test(v.aria), 'La vista dice que va terminada como lazo (lector de pantalla)');
  ok(await p.getAttribute('#acabado-ops [data-acabado="lazo"]', 'aria-pressed') === 'true', '«Lazo» queda marcado');
  ok((await axe('#etapa')).length === 0, 'axe sin avisos en Empezar con el lazo');
  await ir('rosetas.html#e/lisboa-rabat/proyecto'); v = await vista();
  ok(v.lazo, 'Al volver a Empezar sigue el lazo');
  await acabado('alicatado'); v = await vista();
  ok(!v.lazo, 'Con «Alicatado» vuelven las líneas, sin recargar');

  // Hoja grande (A3) con «Lazo»: se calcula en un tiempo razonable
  await acabado('lazo');
  await p.getByRole('button', { name: 'A3', exact: true }).first().click(); await p.waitForTimeout(300);
  const t1 = Date.now(); await p.evaluate(() => new Promise(r => requestAnimationFrame(() => r()))); v = await vista();
  ok(v.lazo, `A3 con lazo: la cinta llena la hoja (${v.cruces} cruces)`);
  const ms = await p.evaluate(() => { const t = performance.now(); document.querySelector('#acabado-ops [data-acabado="alicatado"]').click(); document.querySelector('#acabado-ops [data-acabado="lazo"]').click(); return performance.now() - t; });
  ok(ms < 4000, `A3: cambiar a lazo tarda ${Math.round(ms)} ms`);

  // Alicatados de cinta doble (Damas 37): el lazo de la Cricut también en Empezar
  await ir('alicatados.html'); await p.evaluate(() => localStorage.clear());
  await ir('alicatados.html#e/damas37/proyecto'); await papel10();
  ok(!(await vista()).lazo, 'Damas 37 con «Alicatado»: las líneas');
  await acabado('lazo');
  ok((await vista()).lazo, 'Damas 37 con «Lazo»: los dos bordes de la cinta, entrelazados');

  ok(!errs.length, 'Sin errores de JavaScript' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await b.close();
  console.log(mal ? `\n${mal} fallo(s)` : '\nTodo bien'); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
