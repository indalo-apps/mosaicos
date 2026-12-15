// 3.92 · «Empezar de cero» ya no va bajo las etapas (ocupaba el mejor sitio, encima del dibujo): está solo en «1 · Tu papel › Más»,
// con dos toques y «Deshacer». Antes (3.79) esta prueba comprobaba el botón siempre a la vista; ahora comprueba que no está y que «Más» funciona.
// Uso: node pruebas/con-servidor.js pruebas/empezar-de-cero-visible.js
const { chromium } = require('playwright'), fs = require('fs'); require('./abrir-pestanas-nuevas')(chromium);
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-ES', hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  const ir = async (u, ms = 1300) => { await p.goto(U + u); await p.waitForTimeout(ms); };
  const ls = k => p.evaluate(k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }, k);
  const axe = async sel => p.evaluate(async ([a, s]) => { if (!window.axe) eval(a); const r = await axe.run(document.querySelector(s), { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }); return r.violations.map(v => v.id); }, [AXE, sel]);
  const abrirMas = async () => { await p.click('#pp-t-mas'); await p.waitForTimeout(150); await p.evaluate(() => { const d = document.querySelector('#cero-tarj details'); if (d) d.open = true; }); };

  await ir('index.html'); await p.evaluate(() => localStorage.clear());
  const guardar = (clave, id) => p.evaluate(([clave, id]) => {
    const e = JSON.parse(localStorage.getItem(clave) || '{}'); e.p = e.p || {};
    e.p[id] = { paso: 3, colores: { 0: '#123456' }, lineas: 'tinta', carasV2: true, deMosaicos: true, plan: 'obra', obra: { n: 4 } };
    localStorage.setItem(clave, JSON.stringify(e));
  }, [clave, id]);

  for (const [pag, clave, id, etapas] of [['alicatados.html', 'alicatados-v1', 'zaguan', ['proyecto', 'teselar', 'papel', 'colorear', 'obra']], ['estrellas.html', 'estrellas-v1', 'fez', ['proyecto', 'trazar', 'colorear']], ['rosetas.html', 'rosetas-v1', 'malaga', ['proyecto', 'colorear']]]) {
    const n = pag.split('.')[0];
    for (const et of etapas) {
      await guardar(clave, id); await ir(`${pag}#e/${id}/${et}`, 900);
      ok(!(await p.$('#cero-ya')) && !(await p.$('#cero-fila')), `${n} · ${et}: ya no hay botón «Empezar de cero» bajo las etapas`);
    }
    // En «Tu papel › Más» (con el plan de obra): dos toques, «Deshacer» y vuelta
    await guardar(clave, id); await ir(`${pag}#e/${id}/proyecto`, 900);
    await abrirMas();
    ok(await p.isVisible('#cero'), `${n} · «Tu papel › Más» tiene «Empezar esta obra de cero»`);
    await p.click('#cero'); await p.waitForTimeout(150);
    ok(/Toca otra vez/.test(await p.textContent('#cero')) && ((await ls(clave)).p[id] || {}).plan === 'obra', `${n} · Primer toque pide confirmar y no borra nada`);
    await p.click('#cero'); await p.waitForTimeout(800);
    const s = (await ls(clave)).p[id] || {};
    ok(!s.plan && !s.obra && !Object.keys(s.colores || {}).length && !s.paso, `${n} · Segundo toque: el dibujo queda como la primera vez`);
    ok(await p.isVisible('#cero-des') && await p.evaluate(() => document.activeElement && document.activeElement.id === 'cero-des'), `${n} · Sale «Deshacer» y el foco va a él`);
    ok((await axe('#cero-tarj')).length === 0, `${n} · axe sin avisos en la tarjeta`);
    await p.click('#cero-des'); await p.waitForTimeout(800);
    ok(((await ls(clave)).p[id] || {}).plan === 'obra', `${n} · Deshacer recupera lo borrado`);
  }

  // Trazar (index.html): tampoco hay botón bajo las etapas
  await ir('index.html#a/toledanos/trazado', 1500);
  ok(!(await p.$('#cero-ya')), 'Trazar · ya no hay botón «Empezar de cero» bajo las etapas');

  // Inglés
  const ctxEn = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'en-GB' });
  const q = await ctxEn.newPage(); q.on('pageerror', e => errs.push(e.message));
  await q.goto(U + 'estrellas.html'); await q.evaluate(() => localStorage.setItem('laceria-pref-v1', JSON.stringify({ idioma: 'en' })));
  await q.goto(U + 'estrellas.html#e/fez/proyecto'); await q.waitForTimeout(1300);
  await q.click('#pp-t-mas').catch(() => {}); await q.waitForTimeout(150);
  ok(/Start from scratch/.test(await q.textContent('#cero-tarj').catch(() => '')), 'Inglés: la tarjeta dice «Start from scratch»');
  ok(errs.length === 0, 'Sin errores de JavaScript' + (errs.length ? ': ' + errs[0] : ''));
  await b.close(); console.log(mal ? `\n${mal} mal` : '\nTodo bien'); process.exit(mal ? 1 : 0);
})();
