// 3.90 · Mi caja de pinturas (Ajustes, para toda la app), la paleta «Con mis pinturas», el pincel con tus pinturas y el número
// de claridad, y la hoja de pruebas en PDF (no debe volver atrás).
// Uso: node pruebas/con-servidor.js pruebas/caja-pinturas.js
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const { ACUARELA, CARTAS } = require(path.join(__dirname, '../src/dibujo/acuarela.js'));
ok(ACUARELA.n9('#ffffff') === 1 && ACUARELA.n9('#000000') === 9 && ACUARELA.n9('#777777') >= 4 && ACUARELA.n9('#777777') <= 6, 'claridad de 1 (blanco) a 9 (negro)');

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-ES', hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  const ir = async (u, ms = 900) => { await p.goto(U + u); await p.waitForTimeout(ms); };
  const caja = () => p.evaluate(() => JSON.parse(localStorage.getItem('mosaicos-pinturas-v1') || 'null'));
  const pestana = async k => { await p.evaluate(k => { const t = document.querySelector(`[role=tab][data-k="${k}"], [role=tab][id$="${k}"]`); if (t) t.click(); }, k); await p.waitForTimeout(200); };
  const verTodo = () => p.evaluate(() => { for (const x of document.querySelectorAll('.pp-panel')) x.hidden = false; });
  const WN = CARTAS.wn.colores, azul = WN.find(c => c[1] === 'Ultramar')[3], amar = WN.find(c => c[1] === 'Tono Amarillo de Cadmio')[3], siena = WN.find(c => c[1] === 'Tierra de Siena Tostada')[3], verde = WN.find(c => c[1] === 'Verde Vejiga')[3];

  // 1 · Lo que había en una colección (marca y pinturas) pasa a la caja, una sola vez
  await ir('estrellas.html', 300);
  await p.evaluate(([a, c]) => { localStorage.clear(); localStorage.setItem('alicatados-v1', JSON.stringify({ p: {}, carta: 'wn', mias: { wn: [a, c] } })); localStorage.setItem('rosetas-v1', JSON.stringify({ p: {}, mias: { vg: ['#342c86'] } })); }, [azul, amar]);
  await ir('alicatados.html#e/zaguan/colorear');
  let C = await caja();
  ok(C && C.carta === 'wn' && C.mias.wn.length === 2 && C.mias.vg.length === 1, 'la marca y las pinturas de las colecciones pasan a la caja');
  await ir('estrellas.html', 500);
  ok(await p.evaluate(() => { const e = JSON.parse(localStorage.getItem('alicatados-v1')); return !('carta' in e) && !('mias' in e); }), 'la colección ya no guarda la marca ni las pinturas');

  // 2 · Ajustes › Mi caja de pinturas: la marca, la lista de claro a oscuro con su claridad, buscar y marcar
  await p.evaluate(() => document.getElementById('btn-ajustes').click()); await p.waitForTimeout(300);
  let A = await p.evaluate(() => ({ t: document.getElementById('aj-caja-t').textContent, sel: (document.querySelector('#caja-cartas [aria-pressed=true]') || {}).textContent, n: document.querySelectorAll('#caja-l input').length, m: document.querySelectorAll('#caja-l input:checked').length, cl: [...document.querySelectorAll('#caja-l .cl')].map(x => +x.textContent), lab: document.querySelector('#caja-l input').getAttribute('aria-label') }));
  ok(A.t === 'Mi caja de pinturas' && /Cotman/.test(A.sel) && A.n === 40 && A.m === 2, `Ajustes de Estrellas: «Mi caja de pinturas» con Cotman, 40 pinturas y 2 marcadas`);
  ok(A.cl.every((v, i) => !i || v >= A.cl[i - 1]) && A.cl[0] >= 1 && A.cl.at(-1) <= 9 && /, claridad \d$/.test(A.lab), 'de claro a oscuro, cada una con su claridad (1 a 9), también para el lector de pantalla');
  await p.evaluate(() => document.querySelectorAll('details.aj-pleg').forEach(d => d.open = true));   // 6.7: Ajustes plegado
  await p.fill('#caja-q', 'siena'); await p.waitForTimeout(100);
  ok(await p.evaluate(() => [...document.querySelectorAll('#caja-l label')].filter(l => !l.hidden).length === 2), 'buscar «siena» deja las dos sienas');
  await p.fill('#caja-q', '');
  await p.evaluate(([s, v]) => { for (const h of [s, v]) document.querySelector(`#caja-l input[data-h="${h}"]`).click(); }, [siena, verde]); await p.waitForTimeout(150);
  C = await caja();
  ok(C.mias.wn.length === 4 && /4 de 40/.test(await p.textContent('#caja-n')), 'marcar en Ajustes las guarda en la caja');
  // axe en Ajustes con la caja, en claro y oscuro
  for (const tema of ['claro', 'oscuro']) {
    await p.evaluate(t => document.querySelector(`[data-op="tema"] [data-val="${t}"]`).click(), tema); await p.waitForTimeout(150);
    await p.evaluate(AXE);
    const v = await p.evaluate(async () => (await axe.run(document.getElementById('dlg-ajustes'), { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map(x => x.id + ' ' + x.nodes.length));
    ok(!v.length, `axe en Ajustes con la caja (${tema})` + (v.length ? ': ' + v.join(', ') : ''));
  }
  await p.evaluate(() => document.querySelector('[data-op="tema"] [data-val="auto"]').click());

  // 3 · La portada (index.html) tiene la misma caja
  await ir('', 900);
  await p.evaluate(() => document.getElementById('btn-ajustes').click()); await p.waitForTimeout(300);
  ok(await p.evaluate(() => /Cotman/.test((document.querySelector('#caja-cartas [aria-pressed=true]') || {}).textContent || '') && document.querySelectorAll('#caja-l input:checked').length === 4), 'la portada enseña la misma caja (Cotman, 4 pinturas)');

  // 4 · Pintar: «Con mis pinturas» la primera, solo con tus pinturas y el blanco del papel; «Otras de mis pinturas»
  await ir('alicatados.html#e/zaguan/colorear');
  const prim = await p.evaluate(() => document.querySelector('#paletas .grupo-pal').textContent + ' | ' + document.querySelector('#paletas .pal-n').textContent);
  ok(prim === 'De tu caja de pinturas | Con mis pinturas', `la paleta «Con mis pinturas» sale la primera (${prim})`);
  await p.evaluate(() => [...document.querySelectorAll('#paletas button[data-p]')].find(x => x.querySelector('.pal-n').textContent === 'Con mis pinturas').click()); await p.waitForTimeout(300);
  const tuyas = new Set([azul, amar, siena, verde].map(h => h.toLowerCase()).concat(ACUARELA.PAPEL));
  let cols = await p.evaluate(() => [...new Set(Object.values(JSON.parse(localStorage.getItem('alicatados-v1')).p.zaguan.colores))]);
  ok(cols.length >= 2 && cols.every(h => tuyas.has(h.toLowerCase())), `el dibujo queda pintado solo con tus pinturas y el blanco del papel (${cols.length} colores)`);
  ok(await p.evaluate(() => !document.getElementById('otras-mias').hidden), '«Otras de mis pinturas» sale con esa paleta');
  await p.evaluate(() => document.getElementById('otras-mias').click()); await p.waitForTimeout(300);
  ok(/^Con mis pinturas: /.test(await p.textContent('#col-msg')), '«Otras de mis pinturas» dice cuáles usa');
  // 5 · Retocar: el pincel con tus pinturas y la claridad de cada color
  await verTodo();
  let pin = await p.evaluate(() => ({ n: [...document.querySelectorAll('#muestras button')].map(b => b.dataset.c), cl: [...document.querySelectorAll('#muestras .cl')].length, lab: document.querySelector('#muestras button').textContent.replace(/\s+/g, ' ').trim(), vis: !document.getElementById('fila-pmias').hidden }));
  ok(pin.vis && pin.n.length === 5 && pin.n.every(h => tuyas.has(h)) && pin.cl === 5 && /^Blanco del papel, claridad 1$/.test(pin.lab), `«Solo mis pinturas»: el pincel lleva el blanco del papel y tus 4, con su claridad (${pin.lab})`);
  await p.evaluate(() => document.getElementById('pincel-mias').click()); await p.waitForTimeout(150);
  ok(await p.evaluate(() => document.querySelectorAll('#muestras button').length === 40), 'sin «Solo mis pinturas», toda la carta');
  await p.evaluate(() => document.getElementById('pincel-mias').click());
  // 6 · En papel: el resumen de la caja y el botón que lleva a Ajustes
  ok(/4 de 40 de Cotman/.test(await p.textContent('#mias-r')) && /Mis pinturas/.test(await p.textContent('#mias-s')), 'En papel: el resumen de tu caja');
  await p.evaluate(() => document.getElementById('caja-ir').click()); await p.waitForTimeout(400);
  ok(await p.evaluate(() => !document.getElementById('dlg-ajustes').hidden && document.activeElement && document.activeElement.closest('#aj-caja') != null), '«Cambiar mi caja de pinturas» abre Ajustes en la caja');
  // Cambiar la marca en Ajustes con el dibujo abierto: los colores pasan a la marca nueva
  await p.evaluate(() => document.querySelector('#caja-cartas [data-cv="vg"]').click()); await p.waitForTimeout(300);
  await p.evaluate(() => window.cerrarDlg('dlg-ajustes'));
  const vg = new Set(CARTAS.vg.colores.map(c => c[3].toLowerCase()).concat(ACUARELA.PAPEL));
  cols = await p.evaluate(() => [...new Set(Object.values(JSON.parse(localStorage.getItem('alicatados-v1')).p.zaguan.colores))]);
  ok((await caja()).carta === 'vg' && cols.every(h => vg.has(h.toLowerCase())) && await p.evaluate(() => document.querySelector('#cartas [aria-pressed=true]').dataset.cv === 'vg'), 'cambiar la marca en Ajustes pasa los colores del dibujo a Van Gogh');
  await p.evaluate(() => document.querySelector('#cartas [data-cv="wn"]').click()); await p.waitForTimeout(300);
  ok((await caja()).carta === 'wn', 'y la marca elegida en Pintar es la de la caja');

  // 7 · Hoja de pruebas en PDF
  const pdf = await p.evaluate(async () => { let r = null; DIBUJO.entregar = async (bl, n) => { r = { n, t: await bl.text() }; return 'Descargado: ' + n; }; document.getElementById('hoja-pr').click(); await new Promise(x => setTimeout(x, 500)); return r; });
  ok(pdf && /^hoja-de-muestras-.+\.pdf$/.test(pdf.n) && /^%PDF/.test(pdf.t) && /Hoja de muestras/.test(pdf.t) && /Receta que funcion/.test(pdf.t) && /Tus pinturas \\\(4\\\)/.test(pdf.t) && / rg /.test(pdf.t), `hoja de pruebas: un PDF con los colores del dibujo y tus 4 pinturas (${pdf && pdf.n})`);

  // 8 · Estrellas usa la misma caja
  await ir('estrellas.html#e/bagdad/colorear');
  ok(await p.evaluate(() => document.querySelector('#cartas [aria-pressed=true]').dataset.cv === 'wn' && document.querySelector('#paletas .pal-n').textContent === 'Con mis pinturas'), 'Estrellas: la misma marca y «Con mis pinturas»');

  // 9 · En inglés no queda nada sin traducir
  await p.evaluate(() => localStorage.setItem('laceria-pref-v1', JSON.stringify({ idioma: 'en' })));
  await ir('alicatados.html#e/zaguan/colorear', 1000);
  await p.evaluate(() => { for (const x of document.querySelectorAll('.pp-panel')) x.hidden = false; for (const d of document.querySelectorAll('#etapa details')) d.open = true; document.getElementById('btn-ajustes').click(); }); await p.waitForTimeout(500);
  const en = await p.evaluate(() => ({ t: document.body.innerText, f: INGLES ? [...INGLES.faltan] : ['sin INGLES'] }));
  ok(/My paint box/.test(en.t) && /With my paints/.test(en.t) && /Swatch sheet \(PDF\)/.test(en.t), 'en inglés: la caja, la paleta y la hoja de muestras');
  ok(!en.f.length, 'en inglés no quedan textos sin traducir' + (en.f.length ? ': ' + en.f.slice(0, 8).join(' | ') : ''));
  ok(!errs.length, 'sin errores de JavaScript' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await b.close();
  console.log(mal ? `${mal} con fallos` : 'Todo bien'); process.exit(mal ? 1 : 0);
})();
