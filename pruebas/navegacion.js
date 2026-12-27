// 3.16 · Navegación entre index.html y alicatados.html, papel común y pantallas de la auditoría de usabilidad.
// Uso: node pruebas/con-servidor.js pruebas/navegacion.js
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const URL0 = (process.env.BASE_L || 'http://localhost:8765/');
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const ctx = await b.newContext({ ...devices['iPhone 13'], locale: 'es-ES' });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const ir = async (u, ms = 1800) => { await p.goto(URL0 + u); await p.waitForTimeout(ms); };

  // El recorrido conserva su contexto y las etapas de las colecciones admiten flechas.
  await ir('index.html#recorrido'); await p.locator('.reco-a').first().click(); await p.waitForTimeout(500);
  ok(/#recorrido$/.test(await p.locator('#volver').getAttribute('href') || '') || /Recorrido/.test(await p.locator('#volver').getAttribute('aria-label') || ''), 'desde el recorrido, volver regresa al recorrido');   // 5.0: el alicatado se abre en alicatados.html
  await p.click('[data-et="proyecto"]'); await p.waitForTimeout(1000);
  ok((await p.locator('#volver').getAttribute('aria-label')).includes('Recorrido'), 'el origen se conserva al cambiar de página y etapa');
  await p.locator('[data-et="proyecto"]').focus(); await p.keyboard.press('ArrowRight');
  ok(await p.locator('[data-et="trazar"]').evaluate(el => el === document.activeElement), 'las flechas mueven el foco entre etapas');

  // 1 · 3.51: un alicatado se abre siempre por Trazar, también la primera vez (antes, por «1 · Tu papel»)
  // 5.0: el Zaguán ya se traza en el motor común (alicatados.html#e/zaguan/trazar)
  const enTrazar = async () => /alicatados\.html#e\/zaguan\/trazar$/.test(p.url()) && await p.isVisible('#steph');
  await ir('index.html#a/zaguan');
  ok(/alicatados\.html#e\/zaguan\/proyecto$/.test(p.url()), 'primera vez: entra por «Empezar» (6.0; ' + p.url().split('/').pop() + ')');
  await ir('alicatados.html#e/zaguan/proyecto');
  const pieza = await p.evaluate(() => document.getElementById('pt-txt').textContent);
  await ir('index.html#a/zaguan');
  ok(await enTrazar(), 'después de «Empezar», por Trazar');

  // 2 · Trazar usa el papel y el tamaño de Tu papel (el módulo mide lo mismo que la pieza)
  const m0 = await p.evaluate(() => document.getElementById('med-paso').innerText);
  ok(/A4 vertical · pieza de 6 × 12 cm/.test(m0) && /6,0 cm · lado largo 12,0 cm/.test(pieza), 'Trazar resume Tu papel: ' + m0.split('\n')[0].slice(0, 60));
  ok(!(await p.$('#mpr-papel')), 'Trazar ya no repite la elección de papel');
  await p.click('#sig'); await p.waitForTimeout(300);
  ok(/De un centro al siguiente: 6 cm a los lados y 12 cm arriba y abajo/.test(await p.evaluate(() => document.getElementById('med-paso').innerText)), 'el módulo de Trazar mide como la pieza de Tu papel');
  ok(await p.evaluate(() => !!document.getElementById('dots-tit') && document.getElementById('dots').getAttribute('aria-labelledby') === 'dots-tit'), 'los pasos llevan su rótulo (no se confunden con las etapas)');

  // 3 · Cabecera de alicatados.html: vuelve a la colección de Mosaicos, con Inicio y Glosario
  await ir('alicatados.html#e/zaguan/teselar');
  const cab = await p.evaluate(() => ({ t: document.getElementById('volver-t').textContent, casa: !document.getElementById('btn-casa').hidden, glo: !!document.getElementById('btn-glo') }));
  ok(cab.t === 'Alcázar' && cab.casa && cab.glo, 'cabecera de alicatados: «‹ Alcázar», Inicio y Glosario');
  await p.click('#volver'); await p.waitForTimeout(1500);
  ok(/index\.html#alicatados$/.test(p.url()), 'la flecha lleva a la colección del Alcázar en Mosaicos');
  await ir('alicatados.html#e/damas36/teselar');
  ok(await p.evaluate(() => document.getElementById('volver-t').textContent) === 'Alhambra', 'en la Alhambra, «‹ Alhambra»');

  // 4 · Pintar: cuatro paletas a la vista y el resto plegado
  await ir('alicatados.html#e/zaguan/colorear');
  const pal = await p.evaluate(() => ({ vistas: [...document.querySelectorAll('#paletas button[data-p]')].filter(x => x.checkVisibility()).length, plegado: !!document.querySelector('#mas-pal:not([open])') }));
  ok(pal.vistas <= 4 && pal.plegado, `Pintar: ${pal.vistas} paletas a la vista y las demás plegadas`);

  // 5 · Por familias: sin desplazamiento lateral y con miniatura propia de cada patrón
  await ir('index.html#familias', 2500);
  const fam = await p.evaluate(() => ({ ancho: document.documentElement.scrollWidth, imgs: [...document.querySelectorAll('#lista-familias img')].map(i => i.getAttribute('src')) }));
  ok(fam.ancho <= 390, 'Por familias no se sale de la pantalla (' + fam.ancho + ' px)');
  ok(fam.imgs.length > 20 && new Set(fam.imgs).size === fam.imgs.length, `Por familias: ${fam.imgs.length} miniaturas, todas distintas`);
  ok(fam.imgs.every(s => fs.existsSync(path.join(__dirname, '..', s))), 'todas las miniaturas existen');

  // 6 · 3.51: cambiar de etapa no llena el historial; «Atrás» vuelve a la lista de la colección
  await ir('index.html#alicatados'); await p.click('[data-pat="zaguan"]'); await p.waitForTimeout(2000);
  for (const t of ['Empezar', 'Calcar', 'Trazar', 'Pintar', 'Terminar'])   // 7.0: Teselar va dentro de Trazar { await p.click(`[role=tab]:has-text("${t}")`); await p.waitForLoadState('load'); await p.waitForTimeout(900); }
  await p.goBack(); await p.waitForTimeout(1500);
  ok(/index\.html#alicatados$/.test(p.url()), 'tras cinco etapas, «Atrás» vuelve a la colección (' + p.url().split('/').pop() + ')');
  ok(!errs.length, 'sin errores en la consola' + (errs.length ? ': ' + errs[0] : ''));
  await b.close(); console.log(mal ? `navegacion: ${mal} mal` : 'navegacion: todo bien'); process.exit(mal ? 1 : 0);
})();
