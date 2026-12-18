// 3.17 · Lo que encontró la auditoría de la 3.16 (no debe volver a pasar).
// Uso: node pruebas/con-servidor.js pruebas/auditoria.js
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const URL0 = (process.env.BASE_L || 'http://localhost:8765/');
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [];
  // Nombres viejos de las etapas en el texto de las páginas
  const html = ['index.html', 'estrellas.html', 'rosetas.html', 'alicatados.html'].map(f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8')).join('\n');
  ok(!/pestaña Colorear|y «En papel» te da|vale también para Colorear/.test(html), 'sin «pestaña Colorear» ni «En papel» como nombres de etapa');

  // 1 · A 320 px, Calcar no se sale de la pantalla
  const c320 = await b.newContext({ ...devices['iPhone SE'], viewport: { width: 320, height: 568 }, locale: 'es-ES' });
  for (const u of ['alicatados.html#e/zaguan/papel', 'rosetas.html#e/malaga/papel', 'estrellas.html#e/fez/papel']) {
    const p = await c320.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(URL0 + u); await p.waitForTimeout(1500);
    const w = await p.evaluate(() => document.documentElement.scrollWidth); ok(w <= 320, `a 320 px, ${u.split('#')[0]} Calcar mide ${w} px`); await p.close();
  }
  await c320.close();

  const ctx = await b.newContext({ ...devices['iPhone 13'], locale: 'es-ES' });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  const ir = async (u, ms = 1600) => { await p.goto(URL0 + u); await p.waitForTimeout(ms); };

  // 6 y 8 · Tu papel: dónde va la pieza en la hoja, y sin marcapáginas (va en Calcar)
  await ir('alicatados.html#e/zaguan/proyecto'); await p.click('[data-pp="medidas"]');   // 3.54: las medidas, en su pestaña
  const tp = await p.evaluate(() => ({ lista: document.getElementById('lista').checkVisibility() ? document.getElementById('lista').innerText : '', marca: document.getElementById('mp-a').checkVisibility(), bordes: document.querySelectorAll('#vista .borde-pieza').length }));
  ok(/La pieza del centro, en el centro del papel[\s\S]*10,5 cm del borde izquierdo/.test(tp.lista), 'Tu papel dice dónde va la pieza del centro');
  ok(!tp.marca, 'el marcapáginas no sale en Tu papel');
  ok(tp.bordes > 0, `la vista de Tu papel marca el borde de las piezas a rayas gruesas (${tp.bordes})`);

  // 5 y 6 · Trazar de los alicatados: con el papel elegido, dónde va la pieza; 2 · los pasos no quedan bajo el dibujo
  await ir('index.html#a/zaguan');   // 5.0: el Zaguán se traza ya en el motor común (alicatados.html)
  ok(/La pieza del centro, en el centro de tu hoja: 10,5 cm del borde izquierdo · 14,8 cm del de arriba/.test(await p.evaluate(() => document.getElementById('med-paso').innerText)), 'Trazar (paso 0) dice dónde va la pieza, como Tu papel');
  ok(await p.evaluate(() => document.getElementById('sig').classList.contains('prim')), 'Trazar de los alicatados con el botón principal de las demás páginas');
  await p.click('#sig'); await p.waitForTimeout(500);
  const d = await p.evaluate(() => { const st = document.getElementById('lz').getBoundingClientRect(), r = document.getElementById('dots').getBoundingClientRect(); return { st: st.bottom, top: r.top, bot: r.bottom, h: innerHeight }; });
  ok(d.top >= d.st - 1 && d.bot <= d.h, `tras «Siguiente», los pasos se ven debajo del dibujo (dibujo hasta ${Math.round(d.st)}, pasos desde ${Math.round(d.top)})`);
  const p2 = await ctx.newPage(); await p2.goto(URL0 + 'index.html#a/arrayanes/trazado'); await p2.waitForTimeout(1500);
  ok(/aún sin elegir/.test(await p2.evaluate(() => document.querySelector('#stepm, #med-paso').innerText)) && !/Cada módulo/.test(await p2.evaluate(() => document.querySelector('#stepm, #med-paso').innerText)), 'sin papel elegido, Trazar no da medidas que no coinciden con Tu papel'); await p2.close();

  // 4 y 11 · Teselar de un alicatado sin estrellas: textos propios y mosaico no tan estrecho
  await ir('alicatados.html#e/zaguan/teselar');
  const ts = await p.evaluate(() => ({ red: document.querySelector('label:has(#ts-red)').innerText, por: document.getElementById('tarj-porque').innerText, svg: (s => s ? s.getBoundingClientRect() : null)(document.querySelector('#etapa .lienzo svg')) }));
  ok(!/rosetas|Estrellas de 4/.test(ts.red + ts.por), 'Teselar del Zaguán no habla de rosetas ni de estrellas de 4, 8 y 16');
  ok(ts.svg && ts.svg.width / ts.svg.height > 0.7, `el mosaico de Teselar no es una tira estrecha (${ts.svg && (ts.svg.width / ts.svg.height).toFixed(2)})`);

  // 12, 13 y 14 · Pintar empieza con color; botón «En grises»; la cinta no se cuenta por piezas
  await ir('alicatados.html#e/zaguan/colorear'); const msg0 = await p.textContent('#col-msg');   // 6.2: el consejo de la primera paleta se lee en Colores (al cambiar de pestaña se quita)
  await p.click('[data-pp="plan"]').catch(() => {});   // 3.81: las tandas están en la pestaña «En papel»
  const pi = await p.evaluate(m => ({ msg: m, orden: [...document.querySelectorAll('#tandas li')].map(l => l.textContent).join('\n'), gris: !!document.getElementById('ver-gris') }), msg0);
  ok(/Empieza con los colores de «Como en el Alcázar»/.test(pi.msg), 'Pintar empieza con los colores del original');
  ok(pi.orden.length > 0 && !/cinta[^\n]*piezas distintas/i.test(pi.orden), 'en las tandas (3.81: la única lista para pintar), la cinta no se cuenta por piezas');
  await p.click('#ver-gris'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => document.getElementById('grises').checked && document.getElementById('ver-gris').getAttribute('aria-pressed') === 'true'), 'el botón «En grises» junto al dibujo');
  await ir('alicatados.html#e/zaguan/colorear');
  ok(await p.evaluate(() => document.getElementById('grises').checked), '«En grises» se recuerda');

  // 15 · Calcar con tarjetas plegadas
  await ir('alicatados.html#e/zaguan/papel');
  const pl = await p.evaluate(() => [...document.querySelectorAll('#etapa details.plegable')].map(x => x.querySelector('summary').textContent.trim() + (x.open ? ' (abierta)' : '')));
  ok(pl.length >= 3 && pl.some(t => /Marcapáginas/.test(t)), 'Calcar: tarjetas plegadas: ' + pl.join(' · '));

  // 9 · Pantalla encendida mientras se traza, de entrada
  await ir('estrellas.html#e/fez/trazar', 1200);
  ok(await p.evaluate(() => { const e = document.getElementById('encendida'); return !e || e.checked; }), '«Mantener la pantalla encendida» viene marcada');

  ok(!errs.length, 'sin errores en la consola' + (errs.length ? ': ' + errs[0] : ''));
  await b.close(); console.log(mal ? `auditoria: ${mal} mal` : 'auditoria: todo bien'); process.exit(mal ? 1 : 0);
})();
