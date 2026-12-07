// 3.43 · «Empezar de cero» al final de «1 · Tu papel»: deja ese dibujo como la primera vez, con dos toques y Deshacer,
// sin tocar los demás dibujos, las fotos ni la mesa de luz.
// Uso: node pruebas/con-servidor.js pruebas/empezar-de-cero.js
const { chromium } = require('playwright'), fs = require('fs'); require('./abrir-pestanas-nuevas')(chromium);   // 3.54: Tu papel en pestañas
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

  for (const [pag, clave, id, otro] of [['alicatados.html', 'alicatados-v1', 'zaguan', 'toledanos'], ['estrellas.html', 'estrellas-v1', 'fez', null], ['rosetas.html', 'rosetas-v1', 'malaga', null]]) {
    const n = pag.split('.')[0];
    // Algo guardado en este dibujo (obra, colores, paso a paso) y en otro dibujo, más la mesa de luz
    await p.evaluate(([clave, id, otro, ali]) => {
      const e = JSON.parse(localStorage.getItem(clave) || '{}'); e.p = e.p || {};
      e.p[id] = { paso: 3, colores: { 0: '#123456', 1: '#abcdef' }, lineas: 'tinta', carasV2: true, deMosaicos: true, plan: 'obra', obra: { n: 4 }, camino: { marco: 1 } };
      if (otro) e.p[otro] = { paso: 2, colores: { 0: '#654321' }, lineas: 'tinta', carasV2: true, deMosaicos: true };
      localStorage.setItem(clave, JSON.stringify(e));
      localStorage.setItem('mosaicos-mesa-v1', JSON.stringify({ pxcm: 40 }));
      if (ali) {
        localStorage.setItem('laceria-estado-v2', JSON.stringify({ pat: id, p: { [id]: { cols: ['#111111'] }, [otro]: { cols: ['#222222'] } } }));
        localStorage.setItem('laceria-practica-v1', JSON.stringify({ [id]: [[1, 2, 3, 4]], [otro]: [[5, 6]] }));
        localStorage.setItem('mosaicos-hecho-v1', JSON.stringify({ [id]: { t: 1, p: 1 }, [otro]: { t: 1 } }));
        localStorage.setItem('laceria-paso-' + id, '5');
      }
    }, [clave, id, otro, pag === 'alicatados.html']);
    await ir(`${pag}#e/${id}/proyecto`);
    await p.click('[data-pp="mas"]').catch(() => { });   // 3.54: «Empezar de cero» está en la pestaña «Más»
    { const sm = await p.$('#cero-tarj details.plegable:not([open]) > summary'); if (sm) { await sm.click(); await p.waitForTimeout(150); } } // 3.50: plegada
    ok(await p.isVisible('#cero-tarj'), `${n} · «Empezar de cero» al final de «Tu papel»`);
    ok(/Empezar esta obra de cero/.test(await p.textContent('#cero')), `${n} · Con obra, el botón dice «esta obra»`);
    ok(await p.$eval('#cero', x => x.getBoundingClientRect().height >= 44), `${n} · El botón mide 44 px o más`);
    // Primer toque: solo pide confirmación
    await p.click('#cero'); await p.waitForTimeout(150);
    ok(/Toca otra vez/.test(await p.textContent('#cero')) && await p.$eval('#cero', x => x.classList.contains('peligro')), `${n} · Primer toque: «¿Borrarlo todo? Toca otra vez» (texto y borde grueso)`);
    ok(((await ls(clave)).p[id] || {}).plan === 'obra', `${n} · Con un toque no se borra nada`);
    // Segundo toque: borra
    await p.click('#cero'); await p.waitForTimeout(800);
    const e = (await ls(clave)).p, s = e[id] || {};
    ok(!s.plan && !s.obra && !s.camino && !Object.keys(s.colores || {}).length && !s.paso, `${n} · Segundo toque: el dibujo queda como la primera vez`);
    ok(/Empezar este dibujo de cero/.test(await p.textContent('#cero')) && await p.getAttribute('#plan [data-v="pieza"]', 'aria-pressed') === 'true', `${n} · Vuelve a «Una pieza para aprender»`);
    if (otro) ok((e[otro] || {}).paso === 2 && (e[otro].colores || {})[0] === '#654321', `${n} · El otro dibujo (${otro}) no se toca`);
    ok((await ls('mosaicos-mesa-v1') || {}).pxcm === 40, `${n} · La escala de la mesa de luz se conserva`);
    if (pag === 'alicatados.html') {
      const est = await ls('laceria-estado-v2'), pr = await ls('laceria-practica-v1'), he = await ls('mosaicos-hecho-v1');
      ok(!est.p[id] && !!est.p[otro], `${n} · Trazar: borrados los colores de ${id}, no los de ${otro}`);
      ok(!pr[id] && !!pr[otro], `${n} · Trazar: borrados los trazos a mano de ${id}, no los de ${otro}`);
      ok(!he[id] && !!he[otro], `${n} · Trazar: borrado «ya lo he trazado» de ${id}`);
      ok(await p.evaluate(id => localStorage.getItem('laceria-paso-' + id), id) === null, `${n} · Trazar: borrado el paso de ${id}`);
    }
    ok(await p.isVisible('#cero-des') && await p.evaluate(() => document.activeElement && document.activeElement.id === 'cero-des'), `${n} · Sale «Deshacer» y el foco va a él`);
    ok(/Hecho/.test(await p.textContent('#cero-msg')), `${n} · Mensaje «Hecho: está como la primera vez»`);
    const v = await axe('#cero-tarj'); ok(!v.length, `${n} · axe sin avisos en la tarjeta (${v.join(', ')})`);
    // Deshacer
    await p.click('#cero-des'); await p.waitForTimeout(800);
    const s2 = (await ls(clave)).p[id] || {};
    ok(s2.plan === 'obra' && s2.paso === 3 && (s2.colores || {})[0] === '#123456' && (s2.camino || {}).marco === 1, `${n} · Deshacer recupera la obra, el paso, los colores y el «Paso a paso»`);
    if (pag === 'alicatados.html') ok(!!(await ls('laceria-estado-v2')).p[id] && !!(await ls('laceria-practica-v1'))[id] && await p.evaluate(id => localStorage.getItem('laceria-paso-' + id), id) === '5', `${n} · Deshacer recupera también lo de Trazar`);
    ok(!(await p.isVisible('#cero-des')) && /Recuperado/.test(await p.textContent('#cero-msg')), `${n} · Tras deshacer: «Recuperado» y sin botón Deshacer`);
    // Al recargar sigue como antes
    await ir(`${pag}#e/${id}/proyecto`);
    ok(/Empezar esta obra de cero/.test(await p.textContent('#cero')), `${n} · Al recargar sigue la obra recuperada`);
  }

  // En inglés
  const ctxEn = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'en-GB' });
  const q = await ctxEn.newPage(); q.on('pageerror', e => errs.push(e.message));
  await q.goto(U + 'estrellas.html'); await q.evaluate(() => localStorage.setItem('laceria-pref-v1', JSON.stringify({ idioma: 'en' })));
  await q.goto(U + 'estrellas.html#e/fez/proyecto'); await q.waitForTimeout(1300);
  const tx = await q.textContent('#cero-tarj').catch(() => '');
  ok(/Start from scratch/.test(tx) && /from scratch/.test(await q.textContent('#cero')), 'Inglés: la tarjeta y el botón traducidos');

  ok(!errs.length, 'Sin errores de JavaScript' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();
  console.log(mal ? `\n${mal} mal` : '\nTodo bien'); process.exit(mal ? 1 : 0);
})();
