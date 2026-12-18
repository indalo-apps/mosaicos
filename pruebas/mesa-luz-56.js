// 5.6 · La mesa de luz pensada para el iPad: solo la zona del dibujo, partes elegidas por la app (girando el dibujo si salen
// menos), mapa de partes con las hechas, franja para casar la hoja, escala por modelo, luz apagada para ver el calco, teclado.
// Uso: node pruebas/con-servidor.js pruebas/mesa-luz-56.js
const { chromium } = require('playwright'), fs = require('fs');
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [];
  // iPad de 10,9 en vertical: 820 × 1180, a 52 px/cm
  const ctx = await b.newContext({ viewport: { width: 820, height: 1180 }, screen: { width: 820, height: 1180 }, locale: 'es-ES', hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  const abrir = async u => {
    await p.goto(U + u); await p.waitForTimeout(1500);
    await p.click('[data-pp="calcar"]'); await p.waitForTimeout(200);   // 6.4: «Calcar en la pantalla», en la pestaña Método
    await p.click('#pdf-luz'); await p.waitForTimeout(500);
  };
  await p.goto(U + 'alicatados.html'); await p.evaluate(() => localStorage.clear());
  await abrir('alicatados.html#e/toledanos/papel');
  ok(await p.isVisible('#ml-calp'), 'La primera vez sale «Antes de calcar» (escala y consejos)');
  ok(/Acceso guiado/.test(await p.textContent('#ml-calp')), 'En el iPad, los consejos hablan del Acceso guiado');
  ok(await p.getAttribute('[data-mod="ipad"]', 'aria-pressed') === 'true', 'Sin ajustar, la escala es la del iPad (52 px/cm)');
  await p.click('[data-mod="mini"]');
  ok(/64,2 px\/cm/.test(await p.textContent('#ml-v')), 'iPad mini: 64,2 px/cm');
  await p.click('[data-mod="ipad"]'); await p.click('#ml-ok'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem('mosaicos-mesa-v1')).pxcm) === 51.97, 'La escala elegida se guarda');
  // Partes: un A4 en un iPad de 10,9 ya no va en 4 o 6, sino en 2
  const pos = await p.textContent('#ml-pos');
  ok(/de 2 \(/.test(pos), `A4 en el iPad en vertical: 2 partes (${pos})`);
  // La zona: sin el margen del papel
  const vb = (await p.getAttribute('#ml-hoja', 'data-zona')).split('x').map(Number);
  ok(vb[0] < 21 && vb[1] < 29.7, `Solo la zona del dibujo, sin el margen (${vb[0].toFixed(1)} × ${vb[1].toFixed(1)} cm)`);
  ok(await p.getAttribute('#ml-rot', 'aria-pressed') === 'true', 'La app gira el dibujo 90° porque así salen menos partes');
  // Parte hecha: ✓ y pasa a la siguiente; franja para casar la hoja
  await p.click('#ml-hecha'); await p.waitForTimeout(200);
  ok(/1 de 2 hechas/.test(await p.textContent('#ml-pos')) && /Parte 1\.2/.test(await p.textContent('#ml-pos')), 'Parte hecha: se marca y pasa a la siguiente');
  ok(await p.$$eval('#ml-hoja rect[fill="url(#ml-rayas)"]', x => x.length) === 1 && /franja a rayas/.test(await p.textContent('#ml-pos')), 'En la parte siguiente, la franja a rayas para casar la hoja (6.4: el aviso, en la línea de estado)');
  ok(await p.$$eval('#ml-hoja path[stroke-width="0.12"]', x => x.length) === 1, 'Marcas de las esquinas del dibujo');
  // Mapa de partes
  await p.click('#ml-mapa'); await p.waitForTimeout(150);
  const rej = await p.$$eval('#ml-rej button', x => x.map(b => b.textContent.trim()));
  ok(rej.length === 2 && /✓/.test(rej[0]) && /●/.test(rej[1]), `Mapa: las partes, con ✓ la hecha y ● la de ahora (${rej.join(' · ')})`);
  ok(/cm del borde izquierdo/.test(await p.textContent('#ml-esq')), 'Mapa: dónde va la esquina del dibujo en la hoja');
  const v1 = await p.evaluate(async a => { if (!window.axe) eval(a); const r = await axe.run(document.querySelector('.ml'), { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }); return r.violations.map(v => v.id); }, AXE);
  ok(!v1.length, 'axe sin avisos en el mapa de partes' + (v1.length ? ': ' + v1.join(', ') : ''));
  await p.click('#ml-rej button[data-i="0"]'); await p.waitForTimeout(150);
  ok(await p.isHidden('#ml-mapap') && /Parte 1\.1/.test(await p.textContent('#ml-pos')), 'Tocar una parte del mapa lleva a ella');
  // Teclado: flechas
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(100);
  ok(/Parte 1\.2/.test(await p.textContent('#ml-pos')), 'Teclado: la flecha lleva a la parte de al lado');
  // Luz: apagar y encender (botón, también con la pantalla bloqueada, y tecla L)
  await p.click('#ml-luz');
  ok(await p.isVisible('#ml-osc') && await p.getAttribute('#ml-luz', 'aria-pressed') === 'true', '«Ver tu calco» apaga la luz');
  await p.click('#ml-luz'); ok(await p.isHidden('#ml-osc'), 'Otro toque la vuelve a encender');
  await p.click('#ml-bloq'); await p.waitForTimeout(100);
  ok(await p.isVisible('#ml-luz2'), 'Con la pantalla bloqueada también se puede apagar la luz');
  await p.click('#ml-luz2'); ok(await p.isVisible('#ml-osc'), 'Y se apaga');
  await p.click('#ml-luz2'); await p.focus('#ml-des'); await p.keyboard.press('Enter'); await p.waitForTimeout(100);
  await p.keyboard.press('l'); ok(await p.isVisible('#ml-osc'), 'Tecla L: la luz'); await p.keyboard.press('l');
  // Tocar el dibujo esconde los botones, sin cambiar las partes
  await p.tap('#ml-zona', { position: { x: 400, y: 700 } }); await p.waitForTimeout(150);
  ok(await p.isHidden('#ml-barra') && /de 2 \(/.test(await p.textContent('#ml-pos')), 'Tocar el dibujo esconde los botones y las partes siguen igual');
  await p.tap('#ml-zona', { position: { x: 400, y: 700 } }); await p.waitForTimeout(150);
  ok(await p.isVisible('#ml-barra'), 'Otro toque los enseña');
  // Al volver a abrir: la misma parte y las hechas
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  await p.click('#pdf-luz'); await p.waitForTimeout(400);
  ok(await p.isHidden('#ml-calp') && /Parte 1\.2/.test(await p.textContent('#ml-pos')) && /1 de 2 hechas/.test(await p.textContent('#ml-pos')), 'Al volver a abrir: la última parte y las hechas');
  await p.keyboard.press('Escape');
  // Girar el iPad (horizontal): también 2 partes, sin girar el dibujo
  await p.setViewportSize({ width: 1180, height: 820 }); await p.waitForTimeout(200);
  await p.click('#pdf-luz'); await p.waitForTimeout(400);
  ok(/de 2 \(/.test(await p.textContent('#ml-pos')), `En horizontal: 2 partes (${await p.textContent('#ml-pos')})`);
  await p.keyboard.press('Escape');
  // Cortes por las rectas del dibujo (un alicatado de piezas rectangulares: Zaguán)
  await abrir('alicatados.html#e/zaguan/papel');
  const corte = await p.evaluate(() => { const c = document.querySelector('#ml-hoja svg path[stroke-dasharray="0.5 0.3"]'); return c ? c.getAttribute('d') : ''; });
  ok(!!corte, 'Al final de la parte, una raya a trazos dice hasta dónde llega');
  await p.keyboard.press('Escape');

  // iPhone: los consejos sin Acceso guiado; un móvil de 3x estima 60,4 px/cm
  const c2 = await b.newContext({ viewport: { width: 390, height: 844 }, screen: { width: 390, height: 844 }, deviceScaleFactor: 3, locale: 'es-ES', hasTouch: true, isMobile: true });
  const q = await c2.newPage(); q.on('pageerror', e => errs.push(e.message));
  await q.goto(U + 'estrellas.html#e/fez/papel'); await q.waitForTimeout(1500);
  await q.click('[data-pp="calcar"]'); await q.waitForTimeout(150); await q.click('#pdf-luz'); await q.waitForTimeout(400);
  ok(await q.getAttribute('[data-mod="iphone"]', 'aria-pressed') === 'true', 'iPhone de 3x: 60,4 px/cm sin ajustar');
  ok(!/Acceso guiado/.test(await q.textContent('#ml-calp')), 'En el móvil, consejos de móvil');
  ok(!errs.length, 'Sin errores de JavaScript' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); process.exit(mal ? 1 : 0);
})();
