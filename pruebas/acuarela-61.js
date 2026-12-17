// 6.1 · La acuarela, como la pinta un acuarelista: pigmentos de cada pintura (10), pincel por tamaño de pieza (11),
// hoja de muestras (12), aspecto de zellige (13), junta entre piezas (14), las líneas bajo la acuarela (15),
// aviso de los pigmentos que manchan (16), el oro (17) y tensar el papel (18).
// Uso: node pruebas/con-servidor.js pruebas/acuarela-61.js
const { chromium } = require('playwright'), path = require('path');
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
const { ACUARELA, CARTAS } = require(path.join(__dirname, '../src/dibujo/acuarela.js'));
const de = (k, n) => CARTAS[k].colores.find(c => c[2] === n);

// 10 · Los pigmentos, sacados del nombre de la pintura
{
  const P = (k, n) => ACUARELA.pigmento(de(k, n));
  ok(P('vg', 'Ultramarine deep').cod === 'PB29' && P('vg', 'Ultramarine deep').g === 2 && P('vg', 'Ultramarine deep').m === 0, 'ultramar: PB29, granula y se levanta');
  ok(P('vg', 'Phthalo blue').m === 2 && P('vg', 'Phthalo blue').g === 0 && P('vg', 'Cerulean blue (phthalo)').cod === 'PB15', 'ftalo: mancha y no granula (también el «cerúleo» de ftalo)');
  ok(P('wn', 'Lemon Yellow Hue').v && P('vg', 'Indigo').v && P('ds', 'Moonglow').v && P('ds', 'Moonglow').g === 2, 'las imitaciones («Hue») y las mezclas llevan varios pigmentos');
  ok(P('ds', 'Quinacridone Pink').cod === 'PV19' && !P('ds', 'Quinacridone Pink').v && P('ds', 'Potters Pink').g === 2, 'quinacridona rosa no es una mezcla; el rosa de alfarero granula');
  ok(P('ds', 'Mayan Blue Genuine').cod === 'mineral' && P('ds', 'Sleeping Beauty Turq. Gen.').cod === 'mineral', 'los minerales naturales («Genuine», «Gen.»)');
  ok(/PB29 · transparente · granula mucho · se levanta/.test(ACUARELA.pigmentoTxt(de('vg', 'Ultramarine deep'))) && /granulates strongly/.test(ACUARELA.pigmentoTxt(de('vg', 'Ultramarine deep'), true)), 'el pigmento en palabras, en español y en inglés');
  const sin = Object.values(CARTAS).flatMap(K => K.colores).filter(c => !ACUARELA.pigmentoTxt(c)).length, tot = Object.values(CARTAS).reduce((a, K) => a + K.colores.length, 0);
  ok(sin / tot < 0.15, `casi todas las pinturas tienen algún dato (${tot - sin} de ${tot})`);
  ok(ACUARELA.granulan('vg').some(c => c[2] === 'Ultramarine deep') && !ACUARELA.granulan('vg').some(c => c[2] === 'Phthalo blue'), 'las que granulan de una marca');
  // Las recetas prefieren pinturas de un solo pigmento: ninguna mezcla de dos pinturas que lleven varios
  let dos = 0; for (const h of ['#5a7a4a', '#3b6e8f', '#8a3b2e', '#c9a227', '#6b4f7a', '#2f5d50', '#d98b5f', '#455a64']) for (const k of ['vg', 'ds', 'wn']) { const r = ACUARELA.receta(k, h); if (r && r.t === 'mezcla' && ACUARELA.pigmento(r.a).v && ACUARELA.pigmento(r.b).v) dos++; }
  ok(dos === 0, `las mezclas no juntan dos pinturas de varios pigmentos (${dos})`);
}

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [];
  const p = await (await b.newContext({ viewport: { width: 1024, height: 1366 }, locale: 'es-ES' })).newPage(); p.on('pageerror', e => errs.push(e.message));
  const ir = async (u, ms = 1100) => { await p.goto(U + u); await p.waitForTimeout(ms); };
  const pdfDe = async id => p.evaluate(async id => { let r = null; DIBUJO.entregar = async (bl, n) => { r = { n, t: await bl.text() }; return 'ok'; }; document.getElementById(id).click(); await new Promise(x => setTimeout(x, 1200)); return r; }, id);
  await ir('estrellas.html', 300); await p.evaluate(() => localStorage.clear());

  // 15 · Calcar: las líneas bajo la acuarela, recordadas
  await ir('estrellas.html#e/fez/papel');
  await p.click('#pp-t-calcar'); await p.waitForTimeout(150);
  ok(await p.isVisible('#lin-acu') && (await p.$$('#lin-acu-m [data-v]')).length === 3, 'Calcar › Cómo calcar: «Las líneas bajo la acuarela» con tres opciones');
  await p.click('#lin-acu-m [data-v="tinta"]');
  ok(await p.getAttribute('#lin-acu-m [data-v="tinta"]', 'aria-pressed') === 'true' && /rotulador calibrado/.test(await p.textContent('#lin-acu-t')), 'al elegir «tinta», se marca y explica cómo');

  // 14 · La junta en la numerada (vista y PDF)
  await ir('estrellas.html#e/fez/colorear'); await p.click('#paletas button'); await p.waitForTimeout(300);
  await ir('estrellas.html#e/fez/papel'); await p.click('#pp-t-plantilla');
  await p.evaluate(() => { const d = document.getElementById('pq-mas'); if (d) d.open = true; }); await p.click('#pq [data-v="numerada"]'); await p.waitForTimeout(300);
  ok(await p.isVisible('#pnum-j'), 'con «Numerada para pintar», sale «Junta entre piezas»');
  const sinJ = await pdfDe('pdf');
  await p.click('#pnum-junta [data-j="1"]'); await p.waitForTimeout(300);
  const conJ = await pdfDe('pdf');
  ok(await p.getAttribute('#pnum-junta [data-j="1"]', 'aria-pressed') === 'true' && sinJ && conJ && conJ.t !== sinJ.t, 'con junta de 1 mm, la plantilla cambia');
  await p.click('#pnum-junta [data-j="0"]'); await p.waitForTimeout(200);
  ok((await pdfDe('pdf')).t === sinJ.t, 'sin junta, vuelve a ser la de antes');

  // 18 · Tensar el papel, en «Tu hoja de acuarela»
  await ir('estrellas.html#e/fez/proyecto');
  ok(/cinta engomada/.test(await p.evaluate(() => document.body.textContent)), 'Empezar › «Tu hoja de acuarela»: cómo tensar el papel');

  // 10, 11, 13, 16, 17 · Pintar › Acuarela
  await ir('estrellas.html#e/fez/colorear'); await p.click('#pp-t-plan'); await p.click('#cartas [data-cv="vg"]'); await p.waitForTimeout(400);
  await p.evaluate(() => document.querySelectorAll('details.plegable').forEach(d => d.open = true));
  const T = await p.evaluate(() => Object.fromEntries(['lista-pint', 'mezcla', 'pincel-l', 'tandas', 'tandas-mancha', 'zl-gran', 'tarj-oro', 'tarj-pintar'].map(id => [id, document.getElementById(id).textContent])));
  ok(/PB15|PG7|PB29|PW6|varios pigmentos/.test(T['lista-pint']) && /se levanta|mancha/.test(T['mezcla']), 'el pigmento de cada pintura en «Con qué pintar» y en las mezclas');
  ok(/cm de ancho → (pincel )?nº/.test(T['pincel-l']), '«Pincel para cada color» con el ancho de las piezas y el número');
  ok(/mancha: acierta a la primera/.test(T['tandas']) && /mancha el papel/.test(T['tandas-mancha']), 'las tandas avisan de los colores que manchan (ftalo)');
  ok(/Granulan en Van Gogh/.test(T['zl-gran']) && /Ultramar/i.test(T['zl-gran']), '«Aspecto de zellige» con las pinturas de la marca que granulan');
  ok(/Pan de oro con mixtión/.test(T['tarj-oro']) && /Gouache/.test(T['tarj-oro']), '«El oro»: tres maneras');
  ok(/Tus líneas: Pasarlas a tinta impermeable/.test(T['tarj-pintar']), 'Pintar recuerda las líneas elegidas en Calcar');
  ok(await p.evaluate(() => ['tarj-pincel', 'tarj-zellige', 'tarj-oro'].every(id => document.getElementById(id).closest('#pp-plan'))), 'las tarjetas nuevas van en la pestaña Acuarela');
  // 13 · La vista zellige varía la claridad de las piezas y se deshace
  const fills = () => p.evaluate(() => [...document.querySelectorAll('#dib .cara')].map(x => x.getAttribute('fill')).join());
  const f0 = await fills(); await p.check('#zl-ver'); await p.waitForTimeout(150); const f1 = await fills();
  await p.uncheck('#zl-ver'); await p.waitForTimeout(150); const f2 = await fills();
  ok(f1 !== f0 && f2 === f0, 'la vista zellige cambia el tono de las piezas y, al quitarla, vuelve como estaba');

  // 12 · Hoja de muestras
  const h = await pdfDe('hoja-pr');
  ok(h && /^hoja-de-muestras-/.test(h.n) && /Hoja de muestras/.test(h.t) && /junto a su vecina/.test(h.t) && /Receta que funcion/.test(h.t), 'hoja de muestras: casilla junto a la vecina y renglón para la receta');

  // En inglés, nada nuevo sin traducir
  await p.evaluate(() => localStorage.setItem('laceria-pref-v1', JSON.stringify({ idioma: 'en' }))); await p.goto('about:blank');
  await ir('estrellas.html#e/fez/colorear'); await p.click('#pp-t-plan'); await p.evaluate(() => document.querySelectorAll('details').forEach(d => d.open = true)); await p.waitForTimeout(200);
  let F = await p.evaluate(() => [...INGLES.faltan]);
  await ir('estrellas.html#e/fez/papel'); await p.click('#pp-t-calcar'); await p.waitForTimeout(150); F = F.concat(await p.evaluate(() => [...INGLES.faltan]));
  await ir('estrellas.html#e/fez/proyecto'); await p.evaluate(() => document.querySelectorAll('details').forEach(d => d.open = true)); await p.waitForTimeout(150); F = F.concat(await p.evaluate(() => [...INGLES.faltan]));
  ok(!F.length, `en inglés, sin textos por traducir (${F.slice(0, 3).join(' | ')})`);
  ok(/Brush for each colour/.test(await p.evaluate(async () => { location.hash = '#e/fez/colorear'; await new Promise(x => setTimeout(x, 900)); return document.body.textContent; })), 'en inglés, «Brush for each colour»');

  ok(!errs.length, 'sin errores de JavaScript' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();
  console.log(mal ? `\n${mal} con fallos` : '\nTodo bien'); process.exit(mal ? 1 : 0);
})();
