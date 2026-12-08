// 3.79 · «Empezar de cero» siempre a la vista, bajo las etapas: en todas las etapas de los tres dibujos y en Trazar (index.html).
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

  await ir('index.html'); await p.evaluate(() => localStorage.clear());
  const guardar = (clave, id) => p.evaluate(([clave, id]) => {
    const e = JSON.parse(localStorage.getItem(clave) || '{}'); e.p = e.p || {};
    e.p[id] = { paso: 3, colores: { 0: '#123456' }, lineas: 'tinta', carasV2: true, deMosaicos: true, plan: 'obra', obra: { n: 4 } };
    localStorage.setItem(clave, JSON.stringify(e));
  }, [clave, id]);

  // ---- Etapas del motor común (Alicatados, Estrellas y Rosetas)
  for (const [pag, clave, id, etapas] of [['alicatados.html', 'alicatados-v1', 'zaguan', ['proyecto', 'teselar', 'papel', 'colorear', 'obra']], ['estrellas.html', 'estrellas-v1', 'fez', ['proyecto', 'trazar', 'teselar', 'papel', 'colorear', 'obra']], ['rosetas.html', 'rosetas-v1', 'malaga', ['proyecto', 'trazar', 'teselar', 'papel', 'colorear', 'obra']]]) {
    const n = pag.split('.')[0];
    for (const et of etapas) {
      await guardar(clave, id); await ir(`${pag}#e/${id}/${et}`, 900);
      const r = await p.$eval('#cero-ya', x => { const q = x.getBoundingClientRect(); return { h: q.height, top: q.top, vis: !!x.offsetParent }; }).catch(() => null);
      ok(!!r && r.vis, `${n} · ${et}: el botón «Empezar de cero» está a la vista`);
      ok(!!r && r.h >= 44 && r.top < 330, `${n} · ${et}: mide 44 px o más y sale sin desplazar la pantalla (arriba: ${r && Math.round(r.top)} px)`);
    }
    // Desde Pintar: dos toques, vuelve a «Tu papel» como la primera vez, y «Deshacer» devuelve a Pintar
    await guardar(clave, id); await ir(`${pag}#e/${id}/colorear`, 900);
    await p.click('#cero-ya'); await p.waitForTimeout(150);
    ok(/Toca otra vez/.test(await p.textContent('#cero-ya')) && await p.$eval('#cero-ya', x => x.classList.contains('peligro')), `${n} · Primer toque pide confirmar (texto y borde grueso)`);
    ok(((await ls(clave)).p[id] || {}).plan === 'obra', `${n} · Con un toque no se borra nada`);
    await p.click('#cero-ya'); await p.waitForTimeout(800);
    const s = (await ls(clave)).p[id] || {};
    ok(!s.plan && !s.obra && !Object.keys(s.colores || {}).length && !s.paso, `${n} · Segundo toque: el dibujo queda como la primera vez`);
    ok(/\/proyecto$/.test(await p.evaluate(() => location.hash)), `${n} · Vuelve a «Tu papel»`);
    ok(await p.isVisible('#cero-des-ya') && await p.evaluate(() => document.activeElement && document.activeElement.id === 'cero-des-ya'), `${n} · Sale «Deshacer» y el foco va a él`);
    ok((await axe('#cero-fila')).length === 0, `${n} · axe sin avisos en la fila`);
    await p.click('#cero-des-ya'); await p.waitForTimeout(800);
    ok(((await ls(clave)).p[id] || {}).plan === 'obra' && /\/colorear$/.test(await p.evaluate(() => location.hash)), `${n} · Deshacer recupera lo borrado y vuelve a «Pintar»`);
    ok(!(await p.$('#cero-des-ya')), `${n} · Tras deshacer ya no sale «Deshacer»`);
  }

  // ---- Trazar (index.html)
  await p.evaluate(() => localStorage.clear());
  await p.evaluate(() => {
    localStorage.setItem('alicatados-v1', JSON.stringify({ p: { zaguan: { paso: 3, colores: { 0: '#123456' }, lineas: 'tinta', carasV2: true, deMosaicos: true, plan: 'obra', obra: { n: 4 } }, toledanos: { paso: 2, colores: { 0: '#654321' } } } }));
    localStorage.setItem('mosaicos-hecho-v1', JSON.stringify({ zaguan: { t: 1, p: 1 }, toledanos: { t: 1 } }));
    localStorage.setItem('laceria-practica-v1', JSON.stringify({ zaguan: [[1, 2, 3, 4]], toledanos: [[5, 6]] }));
    localStorage.setItem('laceria-paso-zaguan', '5');
  });
  await ir('index.html#a/zaguan/trazado', 1500);
  const r = await p.$eval('#cero-ya', x => { const q = x.getBoundingClientRect(); return { h: q.height, vis: !!x.offsetParent, t: x.textContent }; }).catch(() => null);
  ok(!!r && r.vis && r.h >= 44, 'Trazar · el botón «Empezar de cero» está a la vista y mide 44 px o más');
  ok(/Empezar de cero/.test((r || {}).t || ''), 'Trazar · dice «Empezar de cero»');
  await p.click('#cero-ya'); await p.waitForTimeout(150);
  ok(/Toca otra vez/.test(await p.textContent('#cero-ya')), 'Trazar · primer toque pide confirmar');
  ok(((await ls('alicatados-v1')).p.zaguan || {}).plan === 'obra', 'Trazar · con un toque no se borra nada');
  await p.click('#cero-ya'); await p.waitForTimeout(1800);
  ok(/alicatados\.html#e\/zaguan\/proyecto$/.test(p.url()), 'Trazar · tras el segundo toque lleva a «Tu papel»');
  const e = await ls('alicatados-v1'), he = await ls('mosaicos-hecho-v1'), pr = await ls('laceria-practica-v1');
  ok(!(e.p.zaguan || {}).plan && !(e.p.zaguan || {}).paso && !he.zaguan && !pr.zaguan && await p.evaluate(() => localStorage.getItem('laceria-paso-zaguan')) === null, 'Trazar · zaguan queda como la primera vez');
  ok((e.p.toledanos || {}).paso === 2 && !!he.toledanos && !!pr.toledanos, 'Trazar · el otro dibujo (toledanos) no se toca');
  ok(await p.isVisible('#cero-des-ya'), 'Trazar · en «Tu papel» sale «Deshacer»');
  await p.click('#cero-des-ya'); await p.waitForTimeout(2000);
  ok(/index\.html#a\/zaguan\/trazado$/.test(p.url()), 'Trazar · Deshacer vuelve a Trazar');
  const e2 = await ls('alicatados-v1');
  ok((e2.p.zaguan || {}).plan === 'obra' && !!(await ls('mosaicos-hecho-v1')).zaguan && !!(await ls('laceria-practica-v1')).zaguan, 'Trazar · Deshacer recupera la obra, lo trazado y los trazos a mano');

  // ---- Inglés
  const ctxEn = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'en-GB' });
  const q = await ctxEn.newPage(); q.on('pageerror', e => errs.push(e.message));
  await q.goto(U + 'estrellas.html'); await q.evaluate(() => localStorage.setItem('laceria-pref-v1', JSON.stringify({ idioma: 'en' })));
  await q.goto(U + 'estrellas.html#e/fez/colorear'); await q.waitForTimeout(1300);
  ok(/Start from scratch/.test(await q.textContent('#cero-ya').catch(() => '')), 'Inglés: el botón dice «Start from scratch» (etapas)');
  await q.goto(U + 'index.html#a/zaguan/trazado'); await q.waitForTimeout(1500);
  ok(/Start from scratch/.test(await q.textContent('#cero-ya').catch(() => '')), 'Inglés: el botón dice «Start from scratch» (Trazar)');
  ok(errs.length === 0, 'Sin errores de JavaScript' + (errs.length ? ': ' + errs[0] : ''));
  await b.close(); console.log(mal ? `\n${mal} mal` : '\nTodo bien'); process.exit(mal ? 1 : 0);
})();
