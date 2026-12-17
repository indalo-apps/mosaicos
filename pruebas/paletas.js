// 3.36 · Paletas: una sola pintura, «Como el original» y variantes, color de la cinta, dominante y acento, comparar dos
// paletas, «Mis pinturas», mezclas y las pinturas en la cartela (no debe volver atrás).
// Uso: node pruebas/con-servidor.js pruebas/paletas.js
const { chromium } = require('playwright'), path = require('path');
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
// ---- Sin navegador: las aguadas y las recetas del kit ----
const { ACUARELA, CARTAS } = require(path.join(__dirname, '../src/dibujo/acuarela.js')), { PALETAS, JUNTAS_PAL } = require(path.join(__dirname, '../src/dibujo/paletas.js'));
const UNA = PALETAS.filter(p => p.una);
ok(UNA.length === 6 && UNA.every(p => p.c.length === 4 && p.c[0][1] === ACUARELA.PAPEL), 'seis paletas de una sola pintura: el blanco del papel y tres aguadas');
const separadas = c => c.every((x, i) => !i || ACUARELA.claridad(c[i - 1][1]) - ACUARELA.claridad(x[1]) >= 15);
ok(UNA.every(p => separadas(p.c)), 'las aguadas de cada pintura se distinguen por la claridad (15 o más de L* entre una y la siguiente)');
ok(Object.keys(CARTAS).every(k => UNA.every(p => { const c = ACUARELA.oscura(k, p.una); return separadas(ACUARELA.aguadas(ACUARELA.nombre(c), c[3])); })), 'también con la pintura oscura de cada carta');
ok(ACUARELA.aguada(UNA[0].c[1][1]).agua === 'con mucha agua' && ACUARELA.aguada('#123456') === null && ACUARELA.receta('vg', ACUARELA.PAPEL).t === 'papel', 'se sabe qué color es una aguada y cuál el blanco del papel');
{ const c = CARTAS.wn.colores[14], r = ACUARELA.receta('wn', c[3]);
  ok(r.t === 'una' && r.a === c && r.d < 1 && r.agua === 'con poca agua', 'receta de un color que es una pintura de la carta: esa pintura sola');
  const mias = new Set(CARTAS.wn.colores.filter(x => /^(Ultramar|Tono Amarillo de Cadmio|Tono de Carmesí Alizarina)$/.test(x[1])).map(x => x[3].toLowerCase())), m = ACUARELA.receta('wn', '#2e6e4e', mias);
  ok(mias.size === 3 && m.t === 'mezcla' && [m.a, m.b].every(x => mias.has(x[3].toLowerCase())) && /Ultramar/.test(ACUARELA.recetaTxt(m)) && /Amarillo/.test(ACUARELA.recetaTxt(m)), `un verde con solo azul, amarillo y carmesí sale de azul y amarillo (${ACUARELA.recetaTxt(m)})`); }
ok(Object.keys(JUNTAS_PAL).every(n => PALETAS.some(p => p.n === n && p.c.some(c => c[1] === JUNTAS_PAL[n]))), 'el color de cinta de cada paleta es uno de sus colores');

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-ES', hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  const ir = async (u, ms = 800) => { await p.goto(U + u); await p.waitForTimeout(ms); };
  const pal = async n => { await p.evaluate(n => { const d = document.getElementById('mas-pal'); if (d) d.open = true; [...document.querySelectorAll('#paletas button[data-p]')].find(x => x.querySelector('.pal-n').textContent === n).click(); }, n); await p.waitForTimeout(250); };
  const E = id => p.evaluate(id => { const e = JSON.parse(localStorage.getItem('alicatados-v1')); return Object.assign({ mias: (JSON.parse(localStorage.getItem('mosaicos-pinturas-v1') || '{}') || {}).mias || {} }, e.p[id]); }, id);
  const lista = () => p.evaluate(() => ({ g: [...document.querySelectorAll('#paletas .grupo-pal')].map(x => x.textContent), n: [...document.querySelectorAll('#paletas button[data-p]')].map(x => x.querySelector('.pal-n').textContent), e: [...document.querySelectorAll('#paletas button[data-p]')].map(x => x.textContent) }));

  // 1 · «Como el original» aparte de las variantes; las del kit que se llaman igual que una variante no se repiten
  await ir('alicatados.html#e/zaguan/colorear');
  let L = await lista();
  ok(L.g[0] === 'Como el original' && L.g[1] === 'Variantes de este alicatado' && L.n[0] === 'Como en el Alcázar', 'Zaguán: primero «Como el original» y luego sus variantes');
  ok(new Set(L.n).size === L.n.length && L.n.filter(n => n === 'Terracota').length === 1, 'ninguna paleta sale dos veces (Terracota y Azul y blanco, solo las del alicatado)');
  ok(L.g.includes('De una sola pintura') && ['Añil', 'Sepia'].every(n => L.n.includes(n)), 'grupo «De una sola pintura»');
  await ir('alicatados.html#e/damas36/colorear');
  ok((await lista()).n[0] === 'Como en la Alhambra', 'Damas 36: «Como en la Alhambra»');

  // 2 · El color de la cinta de la paleta: no va a las piezas y la cinta lo lleva
  await pal('Añil y oro');
  let s = await E('damas36');
  ok(s.junta === '#d5ad56' && !Object.values(s.colores).includes('#d5ad56') && s.palN === 'Añil y oro', 'Añil y oro en un lazo: el oro es de la cinta y no de las piezas');
  ok(await p.evaluate(() => [...document.querySelectorAll('#dib .cinta-g')].some(g => /#d5ad56/i.test(g.getAttribute('style')))), 'la cinta se dibuja dorada');
  await pal('Como en la Alhambra'); s = await E('damas36');
  ok(!s.junta, 'con la paleta del alicatado manda su propia cinta');

  // 3 · Una sola pintura
  await ir('alicatados.html#e/zaguan/colorear'); await pal('Sepia'); s = await E('zaguan');
  const usados = [...new Set(Object.values(s.colores))];
  ok(usados.length >= 2 && usados.every(h => ACUARELA.aguada(h)) && /Sepia, con (mucha|poca) agua/.test(await p.textContent('#orden')), `Sepia: todo el dibujo con aguadas de una pintura (${usados.length})`);

  // 4 · Dominante y acento
  await pal('Nazarí (siglo XIV)');
  ok(await p.evaluate(() => !document.getElementById('dya').hidden), 'con una paleta del kit sale «Color dominante y acento»');
  await p.click('[data-pp="mas"]').catch(() => {}); await p.evaluate(() => { document.getElementById('dya').open = true; }); await p.selectOption('#dya-d', { label: 'Azul cobalto' }); await p.selectOption('#dya-a', { label: 'Melado' }); await p.click('#dya-ok'); await p.waitForTimeout(250);
  const dm = await p.textContent('#dya-msg'), pd = +(dm.match(/Azul cobalto, (\d+) %/) || [])[1], pa = +(dm.match(/Melado, (\d+) %/) || [])[1];
  const partes = await p.evaluate(() => [...document.querySelectorAll('#orden li')].map(l => +(l.textContent.match(/(\d+) % del dibujo/) || [])[1]));
  ok(pd >= Math.max(...partes) && pa <= Math.min(...partes) && pa < pd, `el dominante lleva la mayor parte (${pd} %) y el acento la menor (${pa} %)`);
  ok(await p.evaluate(() => { document.getElementById('ver-choques').click(); return /No hay piezas vecinas/.test(document.getElementById('vec-msg').textContent); }), 'sin dos piezas vecinas del mismo color');
  await pal('Como en el Alcázar');
  ok(await p.evaluate(() => document.getElementById('dya').hidden), 'con los colores del alicatado no sale (cada pieza lleva el suyo)');

  // 5 · Comparar dos paletas
  await p.evaluate(() => { document.getElementById('cmp2').open = true; }); await p.waitForTimeout(400);
  let c2 = await p.evaluate(() => ({ lados: document.querySelectorAll('#cmp2-caja .cmp2-l').length, svg: document.querySelectorAll('#cmp2-caja svg .cara').length, barras: [...document.querySelectorAll('#cmp2-caja .prop-barra')].map(x => x.getAttribute('aria-label')), pct: [...document.querySelectorAll('#cmp2-caja .prop-l')].map(u => [...u.querySelectorAll('li')].reduce((t, l) => t + +(l.textContent.match(/(\d+) %/) || [])[1], 0)), sel: [...document.querySelectorAll('#cmp2-caja select')].map(x => x.selectedOptions[0].textContent) }));
  ok(c2.lados === 2 && c2.svg > 20 && c2.sel[0] === 'Como en el Alcázar' && c2.sel[1] !== c2.sel[0], `comparar: dos dibujos, el de la paleta puesta y otro (${c2.sel.join(' y ')})`);
  ok(c2.barras.every(a => /^Parte del dibujo de cada color: .+ \d+ %/.test(a)) && c2.pct.every(t => t >= 97 && t <= 104), `la parte de cada color, con su nombre y su tanto por ciento (suman ${c2.pct.join(' y ')})`);
  await p.selectOption('#cmp2-caja select[data-k="1"]', { label: 'Tierra' }); await p.waitForTimeout(300);
  await p.click('#cmp2-caja .cmp2-l:nth-child(2) button[data-q]'); await p.waitForTimeout(300);
  ok((await E('zaguan')).palN === 'Tierra' && /Tierra/.test(await p.textContent('#cmp2-msg')), '«Quedarme con la B» pinta el dibujo con esa paleta');

  // 6 · Mis pinturas
  await p.evaluate(() => { [...document.querySelectorAll('#cartas button')].find(x => x.dataset.cv === 'wn').click(); }); await p.waitForTimeout(300);
  ok(await p.evaluate(() => !document.getElementById('mias-d').hidden && /de Cotman/.test(document.getElementById('mias-r').textContent) && document.getElementById('fila-mias').hidden), 'con una carta sale el resumen de «Mis pinturas» (3.90: se marcan en Ajustes)');
  await pal('Nazarí (siglo XIV)'); await p.evaluate(() => document.getElementById('mias-dib').click()); await p.waitForTimeout(300);
  s = await E('zaguan'); const nM = (s.mias.wn || []).length;
  L = await lista();
  ok(nM >= 3 && /✓ la tienes/.test(await p.textContent('#lista-pint')) && !/te falta/.test(await p.textContent('#lista-pint')), `«Marcar las de este dibujo» marca sus ${nM} pinturas`);
  ok(L.e.find(t => t.startsWith('Nazarí')).includes('Sale con tus pinturas') && L.e.some(t => /Te faltan? \d+ pinturas?/.test(t)) && L.n.indexOf('Nazarí') < L.n.indexOf('Otomana'), 'cada paleta dice si sale con tus pinturas; en cada grupo, las que salen van primero');
  await p.evaluate(() => document.getElementById('mias-solo').click()); await p.waitForTimeout(300);
  L = await lista();
  ok(L.n.length >= 1 && L.e.every(t => t.includes('Sale con tus pinturas')), `«Solo las que salen con mis pinturas» deja ${L.n.length}`);
  await p.evaluate(() => document.getElementById('mias-solo').click());
  // la lista de la compra, solo con lo que falta
  await p.evaluate(() => { const k = CAJA.carta(), M = [...CAJA.mias(k)]; M.shift(); CAJA.poner({ mias: { [k]: M } }); }); await p.waitForTimeout(300);
  const compra = await p.evaluate(async () => { let t = ''; navigator.share = undefined; Object.defineProperty(navigator, 'clipboard', { value: { writeText: async x => { t = x; } }, configurable: true }); document.getElementById('compra').click(); await new Promise(r => setTimeout(r, 300)); return t; });
  ok(/· 1 tubo\n/.test(compra) && (compra.match(/☐/g) || []).length === 1 && /Ya tienes: /.test(compra), 'la lista de la compra lleva solo la que falta y dice las que ya tienes');

  // 7 · Mezclas: con qué pinturas se hace cada color
  const mz = await p.evaluate(() => ({ como: document.getElementById('mezcla-como').textContent, li: [...document.querySelectorAll('#mezcla li .receta')].map(x => x.textContent) }));
  ok(/tus pinturas de Cotman/.test(mz.como) && mz.li.length >= 3 && mz.li.every(t => /^(Mezcla: |Sin mezclar: |No se pinta)/.test(t)), `«Cuánta mezcla preparar» dice cómo sacar cada color (${mz.li.length})`);
  // una sola pintura con carta: las aguadas son de una pintura de la carta
  L = await lista(); const unaN = await p.evaluate(() => [...document.querySelectorAll('#paletas .grupo-pal')].find(x => x.textContent === 'De una sola pintura').nextElementSibling.querySelector('.pal-n').textContent);
  await pal(unaN); s = await E('zaguan');
  ok(s.pinturas && s.pinturas.carta === 'wn' && s.pinturas.l.length === 1 && s.pinturas.l[0].includes(unaN), `con la carta, «${unaN}»: una sola pintura en la lista (${s.pinturas && s.pinturas.l})`);

  // 8 · La cartela lleva las pinturas
  await ir('alicatados.html#e/zaguan/obra');
  const cp = await p.evaluate(() => document.getElementById('ct-pint').value);
  ok(cp === 'Cotman: ' + s.pinturas.l.join(', '), `la cartela propone las pinturas (${cp})`);
  await p.evaluate(() => { const x = document.getElementById('ct-pint'); x.value = ''; x.dispatchEvent(new Event('change')); }); await p.reload(); await p.waitForTimeout(800);
  ok(await p.evaluate(() => document.getElementById('ct-pint').value === ''), 'si se borra, se queda vacío (no salen)');

  // 9 · Un dibujo guardado antes de la 3.36 con una paleta del alicatado sigue con ella (las paletas nuevas van delante)
  await ir('estrellas.html');   // desde otra página: al salir, la de los alicatados guarda su estado y pisaría el cambio
  await p.evaluate(() => { const e = JSON.parse(localStorage.getItem('alicatados-v1')); const z = e.p.zaguan; z.paleta = 24; delete z.palN; localStorage.setItem('alicatados-v1', JSON.stringify(e)); });
  await ir('alicatados.html#e/zaguan/colorear');
  const vieja = await p.evaluate(() => (document.querySelector('#paletas button[aria-pressed=true] .pal-n') || {}).textContent || '');
  ok(vieja === 'Azul y blanco', `la paleta guardada con el número viejo sigue siendo la misma (${vieja})`);
  // 9b · 3.81: una paleta retirada (Noche, Alhambra (Mosaicos)…) deja su sitio a la que queda, sin tocar los colores del dibujo
  for (const [vieja, nueva] of [['Noche', 'Añil y oro'], ['Alhambra (Mosaicos)', 'Alhambra'], ['Nazarí', 'Nazarí (siglo XIV)'], [null, 'Nazarí (siglo XIV)']]) {
    await ir('estrellas.html');
    const antes = await p.evaluate(vieja => { const e = JSON.parse(localStorage.getItem('alicatados-v1')), z = e.p.zaguan; z.paleta = vieja ? 3 : 0; if (vieja) z.palN = vieja; else delete z.palN; localStorage.setItem('alicatados-v1', JSON.stringify(e)); return JSON.stringify(z.colores); }, vieja);
    await ir('alicatados.html#e/zaguan/colorear');
    const r = await p.evaluate(() => ({ n: (document.querySelector('#paletas button[aria-pressed=true] .pal-n') || {}).textContent || '', oc: [...document.querySelectorAll('#paletas .pal-n')].some(x => ['Noche', 'Nazarí', 'Alhambra (Mosaicos)'].includes(x.textContent)) }));
    await ir('estrellas.html'); const c = await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('alicatados-v1')).p.zaguan.colores));
    ok(r.n === nueva && !r.oc && c === antes, `paleta retirada «${vieja || 'la primera, sin nombre guardado'}»: pasa a «${nueva}» y el dibujo no cambia (${r.n})`);
  }
  // 10 · En Estrellas y Rosetas también; y en inglés no quedan textos sin traducir
  // 3.90: la marca es de la caja, para toda la app; sin marca, las paletas de una sola pintura se llaman como siempre
  await p.evaluate(() => CAJA.poner({ carta: '' }));
  for (const [u, k] of [['estrellas.html#e/bagdad/colorear', 'estrellas'], ['rosetas.html#e/malaga/colorear', 'rosetas']]) {
    await ir(u); await pal('Añil');
    const r = await p.evaluate(() => { document.getElementById('cmp2').open = true; document.getElementById('cmp2').dispatchEvent(new Event('toggle')); return { lados: document.querySelectorAll('#cmp2-caja .cmp2-l').length, orden: document.getElementById('orden').textContent }; });
    ok(r.lados === 2 && /Añil, con/.test(r.orden), `${k}: una sola pintura y comparar`);
  }
  await ir('alicatados.html#e/zaguan/colorear');
  await p.evaluate(() => { CAJA.poner({ carta: 'wn' }); localStorage.setItem('laceria-pref-v1', JSON.stringify({ idioma: 'en' })); });
  await p.reload(); await p.waitForTimeout(900); await pal('Nasrid (14th century)');
  await p.evaluate(() => { for (const d of document.querySelectorAll('#etapa details')) d.open = true; for (const d of document.querySelectorAll('.pp-panel')) d.hidden = false; document.getElementById('cmp2').dispatchEvent(new Event('toggle')); document.getElementById('dya-ok').click(); }); await p.waitForTimeout(600);
  const en = await p.evaluate(() => ({ t: document.getElementById('etapa').innerText, f: INGLES ? [...INGLES.faltan] : ['sin INGLES'] }));
  ok(/Dominant colour and accent/.test(en.t) && /Compare two palettes/.test(en.t) && /My paints/.test(en.t) && /One paint only/.test(en.t), 'en inglés: las tarjetas nuevas salen traducidas');
  ok(!en.f.length, 'en inglés no quedan textos sin traducir' + (en.f.length ? ': ' + en.f.slice(0, 8).join(' | ') : ''));
  ok(!errs.length, 'sin errores de JavaScript' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await b.close();
  console.log(mal ? `${mal} con fallos` : 'Todo bien'); process.exit(mal ? 1 : 0);
})();
