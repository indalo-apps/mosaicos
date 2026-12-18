// 6.4 · Calcar (los 24 puntos del «análisis de Calcar (6.3)»): el método elige la plantilla; «Para calcar» con cruces de
// registro, líneas negras y sin marcas de partida; la mesa de luz abre en las líneas finales, con «Opciones», grosor en tres
// niveles, escala marcada por aparato, zonas de n × n piezas, rectas por direcciones en los alicatados y «Calcado entero»;
// pestañas Método · Plantilla · Comprobar; orden según el método (mapa de zonas o partes de la mesa); «Hecho · Comprobar»;
// papel oscuro; corrector de la impresora; espejo; medidas de control; «Compara tu dibujo» con esquinas solas, por zonas,
// con líneas de más y con la plantilla encima.
// Uso: node pruebas/con-servidor.js pruebas/calcar-64.js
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
  const axe = async sel => p.evaluate(async ([a, s]) => { if (!window.axe) eval(a); const r = await axe.run(document.querySelector(s), { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }); return r.violations.map(v => v.id + ' [' + v.nodes.map(n => n.target.join(' ')).slice(0, 4).join(' | ') + ']'); }, [AXE, sel]);
  await ir('alicatados.html'); await p.evaluate(() => localStorage.clear());

  // 8 y 9 · Empieza en «Método», con la frase nueva
  await ir('alicatados.html#e/toledanos/papel');
  ok(await p.getAttribute('[data-pp="calcar"]', 'aria-selected') === 'true' && /elige cómo calcarlo/.test(await p.textContent('#que-haces')), 'Calcar empieza en «Método», con la frase nueva');
  ok(await p.isVisible('#pdf-luz') && await p.isHidden('#cm-ir'), 'En la pantalla: un solo botón, «Calcar en la pantalla»');
  ok(/sobre la pantalla/.test(await p.textContent('#cm-txt')), 'El texto de «En la pantalla» ya no habla solo del iPad');
  // 11 · El orden según el método
  ok(/de 5 hechos/.test(await p.textContent('#ord-n')) && !(await p.$('#ord-mapa')), 'En la pantalla: su orden (sin mapa de zonas)');
  // 13 · Papel oscuro
  await p.click('#cm-m [data-v="oscuro"]'); await p.waitForTimeout(150);
  ok(/tiza o pastel blanco/.test(await p.textContent('#cm-txt')) && await p.isVisible('#ord-mapa'), 'Papel oscuro: tiza blanca por detrás y el mapa de zonas de la hoja');
  // 1 · El método pone su plantilla
  await p.click('#cm-m [data-v="ventana"]'); await p.waitForTimeout(150);
  await p.click('[data-pp="plantilla"]'); await p.waitForTimeout(150);
  ok(await p.getAttribute('#pq-m [data-v="contraluz"]', 'aria-pressed') === 'true', 'A contraluz: la plantilla pasa sola a «Para contraluz»');
  await p.click('[data-pp="calcar"]'); await p.click('#cm-m [data-v="grafito"]'); await p.waitForTimeout(150); await p.click('[data-pp="plantilla"]');
  ok(await p.getAttribute('#pq-m [data-v="calcar"]', 'aria-pressed') === 'true', 'Grafito por detrás: la plantilla vuelve a «Para calcar»');
  // 3 · Sin marcas de partida; 7 · las opciones de la plantilla antes de «Más plantillas», que va al final
  ok(!(await p.isChecked('#pt-guias')) && (await p.$$eval('#vista .guias', x => x.length)) === 0, '«Para calcar»: de partida, sin las marcas para el compás');
  ok(await p.evaluate(() => { const d = document.getElementById('pq-mas'), g = document.getElementById('pt-guias'), pdf = document.getElementById('pdf'); return !!(g.compareDocumentPosition(d) & 4) && !!(pdf.compareDocumentPosition(d) & 4); }), '«Más plantillas», al final de la tarjeta (detrás de las opciones y del PDF)');
  ok(await p.isHidden('#pdf-luz'), '«Calcar en la pantalla» ya no se repite en Plantilla');
  // 2 y 3 · El PDF: cruces de registro, líneas negras con su grosor (15 · tres niveles)
  await p.click('#gr-l [data-v="gruesa"]');
  ok(await p.getAttribute('#gr-l [data-v="gruesa"]', 'aria-pressed') === 'true', 'Grosor de la línea del PDF: gruesa (0,8 mm)');
  { const d = await bajar('#pdf'); ok(!!d && /\.pdf$/.test(d.suggestedFilename()), `PDF para calcar descargado (${d ? d.suggestedFilename() : 'nada'})`); }
  // 16 · En espejo
  await p.check('#pq-esp'); { const d = await bajar('#pdf'); ok(!!d && /-espejo\.pdf$/.test(d.suggestedFilename()), `En espejo: ${d ? d.suggestedFilename() : 'nada'}`); } await p.uncheck('#pq-esp');
  // 14 · El corrector de la impresora
  await p.fill('#imp-v', '48'); await p.dispatchEvent('#imp-v', 'change');
  ok(/104,2 %/.test(await p.textContent('#imp-t')), 'Raya impresa de 48 mm: imprime al 104,2 %');
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(150);   // el dibujo pegado arriba no tapa nada al medir los toques
  { const v = await axe('#etapa'); ok(!v.length, 'axe sin avisos en Plantilla' + (v.length ? ': ' + v.join(', ') : '')); }
  // 10 · Las líneas bajo la acuarela, en una línea al elegirlas
  await p.click('[data-pp="calcar"]'); await p.click('#lin-acu-m [data-v="borrar"]'); await p.waitForTimeout(100);
  ok(await p.isVisible('#lin-acu-res') && await p.isHidden('#lin-acu-m'), 'Las líneas bajo la acuarela: elegidas, en una línea con «Cambiar»');
  await p.click('#lin-acu-c'); ok(await p.isVisible('#lin-acu-m'), '«Cambiar» vuelve a enseñar las tres');
  await p.click('#lin-acu-m [data-v="borrar"]');
  // 11 y 12 · El mapa de zonas y, al acabar el orden, «Hecho · Comprobar ›»
  for (const k of ['o1', 'o2', 'o3', 'o4']) await p.check(`#ord-l [data-o="${k}"], #ord-c [data-o="${k}"]`);
  for (const k of ['z0', 'z1', 'z2', 'z3', 'z4']) { await p.click(`#ord-mapa [data-o="${k}"]`); await p.waitForTimeout(60); }
  ok(/9 de 9/.test(await p.textContent('#ord-n')) && await p.isVisible('#ord-fin'), 'Orden completo: sale «Has terminado de calcar»');
  { const v = await axe('#etapa'); ok(!v.length, 'axe sin avisos en Método' + (v.length ? ': ' + v.join(', ') : '')); }
  await p.click('#ord-ok'); await p.waitForTimeout(200);
  ok(await p.isChecked('#pie-hecho') && await p.getAttribute('[data-pp="comprobar"]', 'aria-selected') === 'true', '«Hecho · Comprobar ›» marca la etapa y pasa a Comprobar');
  // 24 · Medidas de control (no «Medidas para dibujarla»)
  ok(await p.isVisible('#ctl-tarj') && /Ancho del dibujo: \d/.test(await p.textContent('#ctl-l')) && !(await p.isVisible('#lista')), 'Comprobar: medidas de control con casillas, sin las de Trazar');
  // 6, 22 y 23 · Compara tu dibujo: nada que tocar antes de la foto; esquinas solas; zonas; plantilla encima
  await p.evaluate(() => document.querySelectorAll('#etapa details').forEach(d => { d.open = true; }));
  ok((await p.textContent('#cmp-paso')).trim() === '' && !/rojo a rayas/.test(await p.textContent('#cmp-tarj')), 'Compara tu dibujo: no pide esquinas antes de la foto y dice «cruz»');
  const url = await p.evaluate(() => { const s = 20, o = COMPARAR.ultimo, c = document.createElement('canvas'); c.width = o.w * s + 80; c.height = o.h * s + 80; const x = c.getContext('2d');
    x.fillStyle = '#445'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#fbfaf3'; x.fillRect(40, 40, o.w * s, o.h * s); x.strokeStyle = '#222'; x.lineWidth = 3;
    o.segs().forEach(([a, b]) => { x.beginPath(); x.moveTo(40 + a.x * s, 40 + a.y * s); x.lineTo(40 + b.x * s, 40 + b.y * s); x.stroke(); });
    x.beginPath(); x.arc(40 + o.w * s / 2 + 3, 40 + o.h * s / 2 + 3, 25, 0, 7); x.lineWidth = 4; x.stroke(); return c.toDataURL('image/png'); });
  await p.setInputFiles('#cmp-in', { name: 'f.png', mimeType: 'image/png', buffer: Buffer.from(url.split(',')[1], 'base64') }); await p.waitForTimeout(1500);
  const res = await p.textContent('#cmp-res');
  ok(/El (9\d|100) %/.test(res), 'Esquinas solas: la plantilla exacta coincide (' + res.slice(0, 60) + '…)');
  ok(await p.isVisible('#cmp-zon') && (await p.$$eval('#cmp-zon td', x => x.length)) === 9, 'Resultado por zonas (3 × 3)');
  ok(/Trazo de más/.test(res), 'Líneas de más: el círculo añadido sale como trazo de más');
  await p.click('#cmp-modo [data-v="enc"]'); ok(await p.isVisible('#cmp-op'), '«Plantilla encima», con su deslizador');

  // Mesa de luz (iPad): 4, 5, 15, 17, 19, 20, 21
  await p.setViewportSize({ width: 820, height: 1180 });
  await p.evaluate(() => localStorage.removeItem('mosaicos-mesa-v1'));
  await ir('alicatados.html#e/toledanos/papel'); await p.click('[data-pp="calcar"]'); await p.click('#cm-m [data-v="pantalla"]'); await p.click('#pdf-luz'); await p.waitForTimeout(500);
  await p.click('[data-mod="mini"]');
  ok(await p.getAttribute('[data-mod="mini"]', 'aria-pressed') === 'true' && await p.getAttribute('[data-mod="iphone2"]', 'aria-pressed') === 'false', 'Escala: iPad mini marcado solo (el iPhone SE vale lo mismo y no se marca)');
  await p.click('[data-mod="ipad"]'); await p.click('#ml-ok'); await p.waitForTimeout(300);
  ok(await p.isHidden('#ml-pas') && await p.isVisible('#ml-op'), 'Barra corta: lo demás, en «Opciones»');
  await p.click('#ml-op'); ok(await p.isVisible('#ml-pas') && await p.getAttribute('#ml-op', 'aria-expanded') === 'true', '«Opciones» enseña el resto');
  ok(await p.getAttribute('#ml-fin', 'aria-pressed') === 'true', 'Abre en «Solo las líneas finales»');
  ok(/Línea media · 0,8 mm/.test(await p.textContent('#ml-gr')), 'Grosor de la línea: medio, 0,8 mm');
  await p.click('#ml-gr'); ok(/gruesa · 1,2 mm/.test(await p.textContent('#ml-gr')), '…y pasa a grueso, 1,2 mm');
  ok(await p.$$eval('#ml-hoja text', x => x.length) === 0, 'Sin texto girado sobre el dibujo');
  await p.click('#ml-mapa'); ok(await p.$('#ml-zon [data-z="0"]') !== null && /Solo una pieza/.test(await p.textContent('#ml-zon')), 'Partes: «Solo una pieza, para practicar»');
  await p.click('#ml-zon [data-z="0"]'); await p.click('#ml-mapa-ok'); await p.waitForTimeout(200);
  ok(/Una pieza, para practicar/.test(await p.textContent('#ml-pos')), 'Solo una pieza: la mesa enseña esa zona');
  await p.click('#ml-mapa'); await p.click('#ml-zon [data-z="todo"]'); await p.click('#ml-mapa-ok'); await p.waitForTimeout(200);
  for (let i = 0; i < 12 && !(await p.isVisible('#ml-acab')); i++) { await p.click('#ml-hecha'); await p.waitForTimeout(80); }
  ok(await p.isVisible('#ml-acab'), 'Al marcar la última parte: «Calcado entero»');
  { const v = await axe('.ml'); ok(!v.length, 'axe sin avisos en la mesa de luz' + (v.length ? ': ' + v.join(', ') : '')); }
  await p.click('#ml-acab-ok'); await p.waitForTimeout(300);
  ok(!(await p.$('.ml')) && await p.getAttribute('[data-pp="comprobar"]', 'aria-selected') === 'true', '«Comprobar ›» cierra la mesa y abre Comprobar');
  await p.click('[data-pp="calcar"]');
  ok(/Partes calcadas en la pantalla: (\d+) de \1/.test(await p.textContent('#ord-c')), 'El orden cuenta las partes calcadas en la pantalla');

  ok(!errs.length, 'Sin errores de JavaScript' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); process.exit(mal ? 1 : 0);
})();
