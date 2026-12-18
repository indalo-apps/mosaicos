// 3.42 · Para terminar la obra: «Mi obra, paso a paso», «Lo que necesitas», la mesa de luz, la hoja de práctica, las paletas
// de época y el aviso de copia de seguridad (no debe volver atrás).
// Uso: node pruebas/con-servidor.js pruebas/terminar-obra.js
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
  const axe = async sel => p.evaluate(async ([a, s]) => { if (!window.axe) eval(a); const r = await axe.run(document.querySelector(s), { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }); return r.violations.map(x => x.id + ' (' + x.nodes.length + ')'); }, [AXE, sel]);

  // «Mi primera obra» en la portada lleva a la obra, en «Paso a paso»
  await ir('index.html'); await p.evaluate(() => localStorage.clear()); await ir('index.html');
  const href = await p.getAttribute('#primera-obra', 'href');
  ok(/alicatados\.html\?camino#e\/toledanos\/obra/.test(href || ''), 'Portada: «Mi primera obra» lleva a la obra de los Toledanos');
  await ir(href);
  ok(!/camino/.test(p.url().split('#')[0]), 'La dirección queda limpia (sin ?camino)');
  ok(await p.getAttribute('[data-pp="camino"]', 'aria-selected') === 'true', 'La obra se abre en «Enmarcar», en su primera pestaña (Material)');

  // 6.0 · Los doce pasos de la obra salen arriba, en cada etapa los suyos; «Lo que necesitas» sigue en Enmarcar › Material
  for (const u of ['alicatados.html#e/zaguan', 'estrellas.html#e/fez', 'rosetas.html#e/malaga']) {
    const n = u.split('.')[0];
    await ir(u + '/proyecto'); await p.click('#plan [data-v="obra"]'); await p.waitForTimeout(900);
    const t0 = await p.textContent('#prog .ob-arriba-t');
    ok(/^Tu obra: 0 de 12 pasos hechos · ahora: Elige el marco/.test(t0), `${n} · Arriba: los doce pasos de la obra («${t0.slice(0, 70)}…»)`);
    ok(await p.$$eval('#prog [data-cm]', x => x.map(c => c.dataset.cm).join()) === 'marco,compra', `${n} · En Empezar, sus pasos: elegir el marco y comprar`);
    await p.evaluate(() => { const d = document.querySelector('#prog details'); if (d && !d.open) d.querySelector('summary').click(); });   // 6.3: plegada
    await p.click('#prog input[data-cm="marco"]'); await p.waitForTimeout(150);
    ok(/^Tu obra: 1 de 12/.test(await p.textContent('#prog .ob-arriba-t')) && await p.isChecked('#prog input[data-cm="marco"]'), `${n} · Al marcar un paso: 1 de 12`);
    ok(await p.evaluate(() => document.activeElement && document.activeElement.dataset.cm === 'marco'), `${n} · El foco sigue en la casilla marcada`);
    await ir(u + '/papel');
    ok(await p.$$eval('#prog [data-cm]', x => x.map(c => c.dataset.cm).join()) === 'practica,tinta,limpiar' && /^Tu obra: 1 de 12/.test(await p.textContent('#prog .ob-arriba-t')), `${n} · En Calcar, los suyos (practicar, entintar y quitar el lápiz), y el progreso se recuerda`);
    await ir(u + '/obra');
    ok(await p.$$eval('#prog [data-cm]', x => x.map(c => c.dataset.cm).join()) === 'firmar,cartela,enmarcar' && !(await p.$('#cm-lista')), `${n} · En Enmarcar, firmar, cartela y colgar; sin la lista vieja con «Ir ›»`);
    const mt = await p.textContent('#mt-cuerpo');
    ok(/Papel de acuarela de 300 g/.test(mt) && /Para trazar/.test(mt) && /Para entintar/.test(mt) && /Para pintar/.test(mt) && /Para acabar/.test(mt), `${n} · Lo que necesitas: papel y los cinco grupos`);
    ok(await p.isVisible('#mt-comp'), `${n} · Lo que necesitas: botón para compartir la lista`);
    if (n === 'estrellas') { const v = await axe('#prog'); ok(!v.length, 'axe sin avisos en los pasos de arriba' + (v.length ? ': ' + v.join(', ') : '')); }
    await ir(u + '/papel');
    // Calcar: la mesa de luz y la hoja de práctica
    ok(await p.isVisible('#pdf-luz') && await p.$('#pdf-pr') !== null, `${n} · Calcar: «Calcar en la pantalla» (en Método) y «Hoja de práctica» (en Plantilla)`);
    await p.evaluate(() => localStorage.removeItem('mosaicos-mesa-v1'));
    await p.click('[data-pp="calcar"]'); await p.click('#cm-m [data-v="pantalla"]'); await p.click('#pdf-luz'); await p.waitForTimeout(400);
    ok(await p.isVisible('.ml') && await p.isVisible('#ml-calp'), `${n} · Mesa de luz: la primera vez, ajustar la escala`);
    await p.click('#ml-p10'); await p.click('#ml-ok'); await p.waitForTimeout(200);
    const k = await p.evaluate(() => JSON.parse(localStorage.getItem('mosaicos-mesa-v1') || '{}').pxcm);
    ok(k > 0, `Mesa de luz: la escala se guarda (${k} px/cm)`);
    const lin = await p.$$eval('#ml-hoja line, #ml-hoja circle', x => x.length);
    ok(lin > 5, `${n} · Mesa de luz: la plantilla a tamaño real (${lin} líneas)`);
    const w = await p.$eval('#ml-hoja svg', s => +s.getAttribute('width'));
    const M = await p.evaluate(() => { const h = document.querySelector('#ml-hoja svg').getAttribute('viewBox').split(' ').map(Number); return h[2]; });
    ok(Math.abs(w / M - k) < 0.6, `${n} · Mesa de luz: 1 cm del papel = ${k} px de la pantalla`);
    await p.click('#ml-bloq'); await p.waitForTimeout(100);
    ok(await p.isVisible('#ml-tapa') && !(await p.isVisible('#ml-x')), `${n} · Mesa de luz: al bloquear, una tapa recoge los toques y la barra se esconde`);
    await p.focus('#ml-des'); await p.keyboard.press('Enter'); await p.waitForTimeout(100);
    ok(await p.isHidden('#ml-tapa'), `${n} · Mesa de luz: se desbloquea (con teclado, sin esperar)`);
    if (n === 'estrellas') { const v = await axe('.ml'); ok(!v.length, 'axe sin avisos en la mesa de luz' + (v.length ? ': ' + v.join(', ') : '')); }
    await p.keyboard.press('Escape'); await p.waitForTimeout(100);
    ok(!(await p.$('.ml')) && await p.evaluate(() => document.activeElement && document.activeElement.id === 'pdf-luz'), `${n} · Mesa de luz: Escape la cierra y el foco vuelve al botón`);
    const [d] = await Promise.all([p.waitForEvent('download', { timeout: 6000 }).catch(() => null), p.click('[data-pp="plantilla"]').then(() => p.click('#pdf-pr'))]);
    let pdf = ''; if (d) pdf = fs.readFileSync(await d.path(), 'latin1');
    ok(d && /practica-/.test(d.suggestedFilename()) && /^%PDF/.test(pdf) && /Intento 3/.test(pdf), `${n} · Hoja de práctica: PDF A4 con el modelo y tres intentos`);
  }

  // Obra: «Calcar en la pantalla» con la plantilla de la obra
  await ir('alicatados.html#e/zaguan/obra'); await p.click('[data-pp="exportar"]'); await p.waitForTimeout(150);
  await p.click('#ob-luz'); await p.waitForTimeout(400);
  ok(await p.isVisible('.ml') && (await p.$$eval('#ml-hoja line', x => x.length)) > 20, 'Obra: «Calcar en la pantalla» abre la plantilla de la obra');
  await p.keyboard.press('Escape');

  // Paletas de época (kit 1.11)
  await ir('alicatados.html#e/zaguan/colorear');
  const pal = await p.evaluate(() => PALETAS.filter(x => x.g === 'epoca').map(x => x.n + ':' + x.c.length));
  ok(pal.length === 6 && pal.every(x => +x.split(':')[1] <= 5), `Paletas de época: seis, de 2 a 5 tintas (${pal.join(', ')})`);
  ok(await p.evaluate(() => PALETAS.filter(x => x.g === 'epoca').every(x => /Fuente: /.test(x.d))), 'Paletas de época: cada una dice su fuente');
  const L = await p.evaluate(() => PALETAS.filter(x => x.g === 'epoca').map(x => x.c.map(c => ACUARELA.claridad(c[1]))));
  ok(L.every(v => v.every((x, i) => !i || Math.abs(x - v[i - 1]) >= 15)), 'Paletas de época: de claro a oscuro, con al menos 15 de claridad entre una tinta y la siguiente');

  // Copia de seguridad: aviso en la portada, «Ahora no» y la fecha de la última en Ajustes
  await ir('index.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('alicatados-v1', JSON.stringify({ p: { zaguan: { colores: Object.fromEntries([...Array(200).keys()].map(i => [i, '#2c6a4c'])) } } })); });
  await ir('index.html');
  ok(await p.isHidden('#aviso-copia'), '6.3 · El primer día, solo con colores, todavía no sale el aviso de copia');
  await p.evaluate(() => localStorage.setItem('alicatados-v1', JSON.stringify({ p: { zaguan: { hechoEt: { colorear: 1 }, colores: Object.fromEntries([...Array(200).keys()].map(i => [i, '#2c6a4c'])) } } })));
  await ir('index.html');
  ok(await p.isVisible('#aviso-copia'), 'Portada: con una etapa hecha y sin copia, sale el aviso de copia de seguridad');
  ok(await p.evaluate(() => document.getElementById('aviso-copia').getBoundingClientRect().height) < 110, '6.3 · El aviso de copia ocupa una línea (menos de 110 px)');
  await p.click('#aviso-copia-no'); await p.waitForTimeout(100);
  ok(await p.isHidden('#aviso-copia') && +(await p.evaluate(() => localStorage.getItem('mosaicos-copia-noahora'))) > Date.now(), '«Ahora no» lo calla unos días');
  await ir('index.html'); ok(await p.isHidden('#aviso-copia'), 'Y no vuelve a salir al abrir la portada');
  await p.evaluate(() => { localStorage.removeItem('mosaicos-copia-noahora'); localStorage.setItem('mosaicos-copia-fecha', new Date().toISOString()); });
  await ir('index.html'); ok(await p.isHidden('#aviso-copia'), 'Con una copia reciente no hay aviso');
  ok(/Última copia:/.test(await p.textContent('#aj-copia-ult')), 'Ajustes dice la fecha de la última copia');
  ok(!(await p.evaluate(() => COPIA.claves().some(k => /^mosaicos-copia-/.test(k)))), 'La fecha de la copia no entra en la copia');
  // Desde Ajustes de una colección
  await ir('rosetas.html'); await p.click('#btn-ajustes'); await p.waitForTimeout(200);
  ok(await p.getAttribute('#dlg-ajustes a[href="./?copia"]', 'href') === './?copia', 'Rosetas › Ajustes: enlace a la copia de seguridad');
  await ir('index.html?copia', 1200);
  ok(await p.isVisible('#dlg-ajustes') && await p.evaluate(() => document.activeElement && document.activeElement.id === 'aj-copia'), '«./?copia» abre Ajustes en la copia de seguridad');

  ok(!errs.length, 'Sin errores de JavaScript' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); process.exit(mal ? 1 : 0);
})();
