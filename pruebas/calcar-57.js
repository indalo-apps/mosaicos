// 5.7 · Calcar más claro: tres pestañas (Plantilla, Calcar, Comprobar), «Siguiente: pintar» siempre a la vista, cómo vas a
// calcar (cada método con su plantilla), plantillas principales y «Más plantillas», «Para contraluz», la plantilla en grande,
// el orden para calcar con casillas, hojas A4 con página de montaje, y la mesa de luz con tarjeta, solo el centro, solo las
// líneas finales y paso a paso. El paquete de Etsy, el certificado, el estarcido y el vídeo, en Obra › Exportar.
// Uso: node pruebas/con-servidor.js pruebas/calcar-57.js
const { chromium } = require('playwright'), fs = require('fs');
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-ES', hasTouch: true, isMobile: true, acceptDownloads: true });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  const ir = async (u, ms = 1300) => { await p.goto(U + u); await p.waitForTimeout(ms); };
  const bajar = async sel => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 15000 }).catch(() => null), p.click(sel)]); return d; };
  const axe = async sel => p.evaluate(async ([a, s]) => { if (!window.axe) eval(a); const r = await axe.run(document.querySelector(s), { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }); return r.violations.map(v => v.id); }, [AXE, sel]);
  await ir('alicatados.html'); await p.evaluate(() => localStorage.clear());

  for (const [u, n] of [['alicatados.html#e/zaguan', 'alicatados'], ['estrellas.html#e/fez', 'estrellas'], ['rosetas.html#e/malaga', 'rosetas']]) {
    // Tu papel ya no enseña el paquete de Etsy, el certificado ni el estarcido
    await ir(u + '/proyecto');
    ok(!(await p.isVisible('#etsy-tarj')) && !(await p.isVisible('#cert-tarj')) && !(await p.isVisible('#est-tarj')), `${n} · Tu papel: sin Etsy, certificado ni estarcido`);
    // Calcar
    await ir(u + '/papel');
    ok(await p.isVisible('#pdf-luz') && await p.isVisible('#cm-m') && await p.isVisible('#pie-sig'), `${n} · Calcar › Método (6.4): los métodos, «Calcar en la pantalla» y «Siguiente: pintar»`);
    await p.click('[data-pp="plantilla"]'); await p.waitForTimeout(100);
    ok(await p.isVisible('#pq-m') && await p.isHidden('#pdf-luz'), `${n} · Plantilla: las plantillas principales (la mesa de luz, solo en Método)`);
    ok(await p.isHidden('#pq'), `${n} · Las demás plantillas, plegadas en «Más plantillas» (la de partida es «Para calcar»)`);
    for (const k of ['calcar', 'comprobar']) { await p.click(`[data-pp="${k}"]`); await p.waitForTimeout(100); ok(await p.isVisible('#pie-sig'), `${n} · «Siguiente» (pie común, 6.0) también en ${k}`); }
    await p.click('[data-pp="calcar"]');
    // Cómo vas a calcar: el método cambia el texto y el botón
    const met = await p.$$eval('#cm-m [data-v]', x => x.map(b => b.dataset.v).join());
    ok(met === (n === 'estrellas' ? 'pantalla,ventana,grafito,transferencia,oscuro' : 'pantalla,ventana,grafito,transferencia,oscuro,cricut'), `${n} · Métodos: ${met}`);
    await p.click('#cm-m [data-v="ventana"]');
    ok(/contraluz/i.test(await p.textContent('#cm-ir')) && await p.getAttribute('#cm-m [data-v="ventana"]', 'aria-pressed') === 'true', `${n} · A contraluz: su botón descarga la plantilla para contraluz`);
    const d = await bajar('#cm-ir');
    ok(!!d && /contraluz/.test(d.suggestedFilename()), `${n} · Descarga ${d ? d.suggestedFilename() : '(nada)'}`);
    // El orden para calcar se recuerda
    await p.check('#ord-l [data-o="o1"]'); await p.click('#ord-mapa [data-o="z0"]'); await p.waitForTimeout(100);
    ok(/2 de 9/.test(await p.textContent('#ord-n')), `${n} · Orden para calcar: cuenta lo hecho`);
    await ir(u + '/papel'); await p.click('[data-pp="calcar"]');
    ok(await p.getAttribute('#ord-mapa [data-o="z0"]', 'aria-pressed') === 'true' && await p.isChecked('#ord-l [data-o="o1"]'), `${n} · Orden para calcar: se recuerda (la zona del centro, en el mapa de tu hoja)`);
    if (n === 'alicatados') { const v = await axe('#etapa'); ok(!v.length, 'axe sin avisos en Calcar' + (v.length ? ': ' + v.join(', ') : '')); }
    // Plantilla: la elegida es «Para contraluz» (por el método) y la vista va en negro grueso
    await p.click('[data-pp="plantilla"]');
    ok(await p.getAttribute('#pq-m [data-v="contraluz"]', 'aria-pressed') === 'true', `${n} · La plantilla elegida pasa a «Para contraluz»`);
    // La plantilla en grande
    await p.click('#vz-abrir'); await p.waitForTimeout(150);
    ok(await p.isVisible('.vz svg'), `${n} · «Ver la plantilla en grande» abre la vista`);
    await p.click('#vz-p'); ok(/× 2/.test(await p.textContent('#vz-v')), `${n} · …y se amplía`);
    await p.keyboard.press('Escape'); ok(!(await p.$('.vz')), `${n} · Escape la cierra`);
    // Obra › Exportar: lo que salió de Calcar
    await ir(u + '/obra'); await p.click('[data-pp="exportar"]'); await p.waitForTimeout(150);
    ok(await p.isVisible('#etsy-tarj') && await p.isVisible('#cert-tarj') && await p.isVisible('#est-tarj'), `${n} · Obra › Exportar: Etsy, certificado y estarcido`);
  }

  // Lámina final: sin guías y con sus opciones
  await ir('estrellas.html#e/kairuan/papel'); await p.click('[data-pp="plantilla"]'); await p.click('#pq-m [data-v="lamina"]'); await p.waitForTimeout(150);
  ok(await p.isVisible('#lam-l') && await p.isHidden('#pt-guias'), 'Lámina final: gris suave o negra, sin las marcas para calcar');
  await p.click('#pq-m [data-v="calcar"]'); await p.waitForTimeout(150);
  ok(await p.isHidden('#lam-l') && await p.isVisible('#pt-guias'), 'Para calcar: con las marcas para calcar');

  // Hojas A4 con página de montaje (papel A3)
  await ir('estrellas.html#e/kairuan/proyecto'); await p.click('#pp button[data-v="A3"]'); await p.waitForTimeout(200);
  await ir('estrellas.html#e/kairuan/papel'); await p.click('[data-pp="plantilla"]');
  { const d = await bajar('#pdf-a4'), t = d ? fs.readFileSync(await d.path(), 'latin1') : '';
    ok(/montar las hojas/.test(t) && /Hoja A1/.test(t) && /Hoja A2/.test(t) && /cruces/.test(t), 'Hojas A4: página de montaje, hojas A1, A2… y cruces en el solape'); }

  // Mesa de luz en el iPad: tarjeta, paso a paso, solo las líneas finales y solo el centro
  await p.setViewportSize({ width: 820, height: 1180 });
  await p.evaluate(() => localStorage.removeItem('mosaicos-mesa-v1'));
  await ir('estrellas.html#e/cordoba/papel'); await p.click('[data-pp="calcar"]'); await p.click('#cm-m [data-v="pantalla"]'); await p.click('#pdf-luz'); await p.waitForTimeout(400);
  await p.click('#ml-con [data-c="tarjeta"]');
  ok(await p.isVisible('#ml-tj') && await p.isHidden('#ml-b5'), 'Escala con una tarjeta: rectángulo de 8,56 × 5,4 cm');
  const w = await p.$eval('#ml-tj', e => e.getBoundingClientRect().width), k = await p.evaluate(() => parseFloat(document.getElementById('ml-v').textContent.replace(',', '.')));
  ok(Math.abs(w - 8.56 * k) < 3, `El rectángulo mide 8,56 cm (${Math.round(w)} px a ${k} px/cm)`);
  await p.click('#ml-ok'); await p.waitForTimeout(200);
  await p.evaluate(() => document.getElementById('ml-pas').click()); await p.waitForTimeout(300);
  ok(await p.isVisible('#ml-pasos') && /^1 de \d+ · Paso 1/.test(await p.textContent('#ml-pt')), `Paso a paso: «${(await p.textContent('#ml-pt')).slice(0, 40)}…»`);
  const n1 = await p.$$eval('#ml-hoja line, #ml-hoja circle', x => x.length);
  await p.click('#ml-ps'); await p.waitForTimeout(300);
  const n2 = await p.$$eval('#ml-hoja line, #ml-hoja circle', x => x.length);
  ok(/^2 de/.test(await p.textContent('#ml-pt')) && n2 > n1, `El paso 2 añade líneas (${n1} → ${n2}) y deja las de antes en gris`);
  await p.keyboard.press(']'); ok(/^3 de/.test(await p.textContent('#ml-pt')), 'Teclado: ] pasa de paso');
  await p.evaluate(() => document.getElementById('ml-pas').click()); await p.waitForTimeout(300);
  ok(await p.getAttribute('#ml-fin', 'aria-pressed') === 'true' && (await p.$$eval('#ml-hoja circle', x => x.length)) === 0, 'Solo las líneas finales (6.4: de partida): sin las guías (círculos)');
  await p.click('#ml-mapa'); await p.click('#ml-zon [data-z="centro"]'); await p.click('#ml-mapa-ok'); await p.waitForTimeout(200);
  ok(/Solo el centro/.test(await p.textContent('#ml-pos')) && await p.isHidden('#ml-hecha'), 'Solo el centro: una pantalla, para practicar');
  { const v = await axe('.ml'); ok(!v.length, 'axe sin avisos en la mesa de luz' + (v.length ? ': ' + v.join(', ') : '')); }
  await p.keyboard.press('Escape');
  // Alicatados: paso a paso con la red de las piezas y luego las líneas finales
  await ir('alicatados.html#e/toledanos/papel'); await p.click('[data-pp="calcar"]'); await p.click('#cm-m [data-v="pantalla"]'); await p.click('#pdf-luz'); await p.waitForTimeout(400); await p.evaluate(() => document.getElementById('ml-pas').click()); await p.waitForTimeout(300);
  ok(/^1 de \d+ · Paso 1: la red de las piezas/.test(await p.textContent('#ml-pt')), 'Alicatados: primero la red de las piezas');
  await p.click('#ml-ps'); await p.waitForTimeout(200);
  ok(/^2 de \d+ · Paso 2: las rectas/.test(await p.textContent('#ml-pt')), `6.4 · Alicatados: luego las rectas de una dirección (${await p.textContent('#ml-pt')})`);
  await p.keyboard.press('Escape');

  ok(!errs.length, 'Sin errores de JavaScript' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); process.exit(mal ? 1 : 0);
})();
