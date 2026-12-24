// 7.1.2 · «Una obra para colgar»: al pulsar «Alicatado» o «Lazo» cambia la vista de la obra (antes, los botones no hacían nada: caso de
// Carlos en Cintas verdes y azules, Damas 36), también en Rosetas y en las estrellas sueltas; y las cruces A-D de las medidas de control
// ya no salen en esa vista, sino en su propio dibujo, con las distancias.
// Uso: node pruebas/con-servidor.js pruebas/obra-acabado-712.js   (FOTOS=/carpeta guarda capturas)
const { chromium } = require('playwright'), fs = require('fs');
require('./abrir-ajustar')(chromium);
const U = process.env.BASE || 'http://127.0.0.1:8765/', FOTOS = process.env.FOTOS;
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, locale: 'es-ES' })).newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  const casos = [['alicatados.html', 'damas36'], ['alicatados.html', 'damas37'], ['rosetas.html', 'malaga'], ['rosetas.html', 'lisboa-rabat'], ['estrellas.html', 'fez']];
  const vista = () => p.evaluate(() => { const s = document.querySelector('#ob-vista svg'); return { h: s.innerHTML.replace(/cinta-limite-\d+/g, ''), cinta: !!s.querySelector('.puente, .lazo-obra .cinta-cruces *, .lazo-pintado .cinta-cruces *'), letras: [...s.querySelectorAll('text')].filter(t => /^[ABCD]$/.test(t.textContent)).length, nan: /NaN|undefined/.test(s.innerHTML) }; });
  const pulsa = async v => { const t = Date.now(); await p.click(`#acabado-ops [data-acabado="${v}"]`); await p.evaluate(() => new Promise(r => requestAnimationFrame(() => r()))); return Date.now() - t; };
  for (const [pg, id] of casos) {
    await p.goto(U + pg); await p.evaluate(() => localStorage.clear());
    await p.goto('about:blank'); await p.goto(U + pg + '#e/' + id + '/proyecto'); await p.waitForTimeout(900);
    await p.click('#plan [data-v="obra"]'); await p.waitForSelector('#ob-vista svg'); await p.waitForTimeout(300);
    const foto = async n => { if (FOTOS) await p.locator('#ob-vista').screenshot({ path: `${FOTOS}/${id}-${n}.png` }); };
    await pulsa('alicatado'); const a = await vista(); await foto('alicatado');
    const ms = await pulsa('lazo'), l = await vista(); await foto('lazo');
    ok(!a.cinta && l.cinta && a.h !== l.h, `${id}: «Lazo» enseña la cinta entrelazada y «Alicatado» no (${ms} ms)`);
    ok(!a.nan && !l.nan, `${id}: sin medidas rotas`);
    await pulsa('alicatado'); ok((await vista()).h === a.h, `${id}: al volver a «Alicatado», vuelve la misma vista`);
    ok(a.letras === 0 && l.letras === 0, `${id}: la vista no lleva las cruces A-D`);
    ok(ms < 5000, `${id}: cambia en un tiempo razonable`);
    if (id === 'fez') continue;
    const c = await p.evaluate(() => { const s = document.querySelector('#co-cuerpo svg.co-dib'); return s && { t: [...s.querySelectorAll('text')].map(x => x.textContent), aria: s.getAttribute('aria-label') }; });
    ok(c && 'ABCD'.split('').every(x => c.t.includes(x)) && c.t.filter(x => / cm$/.test(x)).length === 3 && /De A a B/.test(c.aria), `${id}: «Medidas de control» lleva las cruces con sus distancias (${c && c.t.slice(4).join(' · ')})`);
    if (id === 'damas36') {
      await p.getByRole('tab', { name: 'Medidas' }).click(); await p.locator('#etapa summary, #etapa h2 button').filter({ hasText: 'Medidas de control' }).first().click(); await p.waitForTimeout(300);
      ok(await p.isVisible('#co-cuerpo svg.co-dib'), 'El dibujo de las medidas se ve en la pestaña «Medidas»');
      if (FOTOS) await p.locator('#co-tarj').screenshot({ path: `${FOTOS}/medidas.png` });
      const v = await p.evaluate(async x => { eval(x); const r = await axe.run('#etapa', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }); return r.violations.map(q => q.id); }, AXE);
      ok(!v.length, 'axe sin avisos en «Medidas» ' + v.join(', '));
    }
  }
  ok(!errs.length, 'Sin errores de JavaScript ' + errs.join(' | '));
  await b.close(); console.log(mal ? `\n${mal} fallo(s)` : '\nTodo bien'); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
