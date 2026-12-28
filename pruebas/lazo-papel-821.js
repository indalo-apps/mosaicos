// 8.2.1 · «Por qué cuando paso del 1 al 3 se cambia?» (Carlos, Cintas verdes y azules, Damas 36): con «Lazo» en Empezar, «Pasar al papel»
// dibujaba el eje de cada cinta y el borde de las piezas a trazos. Tiene que ser el mismo dibujo que Empezar, en la vista, el PDF y la
// mesa de luz, en todos los patrones que se repiten y ofrecen el lazo; y con «Alicatado», las líneas de siempre.
// Uso: node pruebas/con-servidor.js pruebas/lazo-papel-821.js
const { chromium } = require('playwright'), fs = require('fs'); require('./abrir-ajustar')(chromium);
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] }), errs = [];
  const p = await (await b.newContext({ viewport: { width: 1024, height: 1366 }, serviceWorkers: 'block', locale: 'es-ES', acceptDownloads: true })).newPage(); p.on('pageerror', e => errs.push(e.message));
  const ir = async u => { await p.goto('about:blank'); await p.goto(U + u); await p.waitForTimeout(700); };
  // El lazo de la vista, sin los números de los recortes (cambian en cada pintado)
  const lazo = () => p.evaluate(() => { const g = document.querySelector('#vista .lazo-papel'); return g ? g.outerHTML.replace(/cinta-limite-\d+|lazo-papel-\d+/g, '') : ''; });
  const bordes = () => p.evaluate(() => document.querySelectorAll('#vista .borde-pieza').length);
  const pdf = async () => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 20000 }).catch(() => null), p.evaluate(() => document.querySelector('#pdf').click())]); return d ? { n: d.suggestedFilename(), t: fs.readFileSync(await d.path(), 'latin1') } : null; };
  let n = 0;
  for (const [pag, uno1] of [['alicatados', 'damas36'], ['rosetas', 'malaga'], ['estrellas', 'fez']]) {
    await ir(`${pag}.html#e/${uno1}/proyecto`);
    const ids = await p.evaluate(() => window.COLECCION.patrones.map(x => x.id));
    for (const id of ids) {
      await ir(`${pag}.html#e/${id}/proyecto`);
      if (!await p.$('#acabado-ops')) continue;
      await p.$eval('#acabado-ops [data-acabado="lazo"]', x => x.click()); await p.waitForTimeout(350);
      const uno = await lazo(); if (!uno) continue;   // las estrellas sueltas tienen su plantilla «Cinta entrelazada»
      n++; await ir(`${pag}.html#e/${id}/papel`); const tres = await lazo(), bo = await bordes();
      ok(tres === uno && bo === 0, `${pag} · ${id}: «Pasar al papel» enseña el mismo lazo que Empezar${tres === uno ? '' : ' (NO)'}${bo ? `, con ${bo} bordes de pieza` : ''}`);
    }
  }
  ok(n >= 15, `Probados ${n} patrones con lazo`);
  // El PDF y la mesa de luz: Damas 36 (cinta doble) y Lisboa-Rabat (Rosetas)
  for (const u of ['alicatados.html#e/damas36', 'rosetas.html#e/lisboa-rabat']) {
    await ir(u + '/proyecto'); await p.$eval('#acabado-ops [data-acabado="lazo"]', x => x.click()); await ir(u + '/papel'); const con = await pdf();
    ok(con && /^lazo/.test(con.n), `${u}: el PDF es el del lazo (${con && con.n})`);
    await p.evaluate(() => document.querySelector('#pdf-luz').click()); await p.waitForTimeout(700);
    const mesa = await p.evaluate(() => Math.max(0, ...[...document.querySelectorAll('svg')].filter(s => !s.closest('#vista')).map(s => s.querySelectorAll('line,polyline').length)));
    await ir(u + '/proyecto'); await p.$eval('#acabado-ops [data-acabado="alicatado"]', x => x.click()); await ir(u + '/papel');
    const sin = await pdf(); ok(!(await lazo()) && await bordes() > 0 && sin && /^mosaico/.test(sin.n) && sin.t.length !== con.t.length, `${u}: con «Alicatado», las líneas de siempre`);
    await p.evaluate(() => document.querySelector('#pdf-luz').click()); await p.waitForTimeout(700);
    const mesa2 = await p.evaluate(() => Math.max(0, ...[...document.querySelectorAll('svg')].filter(s => !s.closest('#vista')).map(s => s.querySelectorAll('line,polyline').length)));
    ok(mesa > 0 && mesa !== mesa2, `${u}: calcar en la pantalla lleva el lazo (${mesa} líneas; alicatado, ${mesa2})`);
  }
  ok(!errs.length, 'Sin errores de JavaScript' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); console.log(mal ? `\n${mal} fallo(s)` : '\nTodo bien'); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
