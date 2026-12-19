// 6.5 · Cricut («análisis de Cricut (6.4)»): acceso «Cricut» en la ficha de cada patrón y en Herramientas; la pestaña «Cricut»
// de Calcar (también en las estrellas sueltas); el SVG cabe en la base de la Joy, va en mm, con capas con nombre, las rectas
// enteras (muchos menos trazos que tramos) y sin perder líneas; foil, papel negro, contorno de corte y avisos.
// Uso: node pruebas/con-servidor.js pruebas/cricut-65.js
const { chromium } = require('playwright'), fs = require('fs');
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
// Del SVG: tamaño, capas y los tramos de la capa de dibujo
function leer(s) {
  const [, w, h] = /width="([\d.]+)mm" height="([\d.]+)mm"/.exec(s) || [];
  const capas = [...s.matchAll(/<g id="([^"]+)"/g)].map(m => m[1]);
  const d = (/<g id="1-[^"]+">.*?<path d="([^"]*)"/s.exec(s) || [])[1] || '';
  const trazos = d.split('M').filter(Boolean), segs = [];
  for (const t of trazos) { if (/A/.test(t)) continue; const P = t.split('L').map(q => q.split(',').map(Number)); for (let i = 0; i + 1 < P.length; i++) segs.push([P[i], P[i + 1]]); }
  return { w: +w, h: +h, capas, trazos: trazos.length, segs };
}

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-ES', hasTouch: true, isMobile: true, acceptDownloads: true });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  const ir = async (u, ms = 1300) => { await p.goto(U + u); await p.waitForTimeout(ms); };
  const bajar = async sel => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 15000 }).catch(() => null), p.click(sel)]); return d ? { nombre: d.suggestedFilename(), txt: fs.readFileSync(await d.path(), 'utf8') } : null; };
  const axe = async sel => p.evaluate(async ([a, s]) => { if (!window.axe) eval(a); const r = await axe.run(document.querySelector(s), { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }); return r.violations.map(v => v.id + ': ' + v.nodes.length); }, [AXE, sel]);
  await ir('alicatados.html'); await p.evaluate(() => localStorage.clear());

  // El acceso, a la vista en la ficha del patrón (en cualquier etapa)
  await ir('alicatados.html#e/toledanos/trazar');
  ok(await p.isVisible('.ficha .cri-pill'), 'Ficha del patrón: el acceso «Cricut» se ve (también en Trazar)');
  await p.click('.ficha .cri-pill'); await p.waitForTimeout(1300);
  ok(/#e\/toledanos\/papel$/.test(p.url()) && await p.getAttribute('[data-pp="cricut"]', 'aria-selected') === 'true' && await p.isVisible('#cri-tarj'), '«Cricut» abre Calcar en su pestaña');
  ok((await p.$$eval('.pp-pest [role=tab]', x => x.map(e => e.textContent))).join() === 'Método,Plantilla,Cricut,Comprobar', 'Calcar: Método, Plantilla, Cricut y Comprobar');
  ok(!!(await p.$('#pp-cricut #marca-tarj')), 'El marcapáginas calado, también en la pestaña Cricut');
  ok(/10,5 × 14,8 cm/.test(await p.textContent('#cri-medida')), 'De partida, la postal de 10,5 × 14,8 cm, con su medida en grande');

  // El SVG de la postal: cabe en la Joy, en mm, capas con nombre y rectas enteras
  let f = await bajar('#cri-svg'), S = leer(f.txt);
  ok(/^cricut-joy-rotulador-toledanos-postal\.svg$/.test(f.nombre), `Nombre del archivo con la máquina, la herramienta y la hoja (${f.nombre})`);
  ok(S.w === 105 && S.h === 148 && S.w <= 114, `Mide 105 × 148 mm: cabe en la Joy (${S.w} × ${S.h})`);
  ok(S.capas.join() === '0-hoja-no-se-dibuja,1-dibujar-rotulador', `Capas con nombre: ${S.capas.join(', ')}`);
  const nTramos = +(/sin juntar serían ([\d.]+)/.exec(await p.textContent('#cri-datos')) || [])[1]?.replace('.', '');
  ok(S.trazos > 0 && nTramos > 5 * S.trazos, `Rectas enteras y trazos encadenados: ${S.trazos} trazos (sin juntar, ${nTramos})`);
  // «Llenar»: ninguna línea se pierde al juntarlas (cada tramo del SVG del papel entero de la misma hoja está sobre una del nuevo)
  await p.click('#cri-tam [data-v="columnas|3"]'); await p.waitForTimeout(300);
  f = await bajar('#cri-svg'); S = leer(f.txt);
  ok(/sin juntar/.test(await p.textContent('#cri-datos')) && S.trazos < 120, `Llenar con 3 a lo ancho: ${S.trazos} trazos`);
  // Ninguna línea se pierde al juntarlas: cada tramo de antes (sus extremos y su punto medio) cae en un trazo de después
  for (const [u, nom] of [['alicatados.html#e/toledanos/cricut', 'Toledanos'], ['alicatados.html#e/felipe/cricut', 'Felipe II (lazo)'], ['estrellas.html#e/kairuan/cricut', 'Kairuán']]) {
    if (nom !== 'Toledanos') await ir(u);
    const r = await p.evaluate(() => { const { L, orden } = window.MOSAICOS_CRI, S = orden.filter(x => x.p).flatMap(x => x.p.slice(1).map((q, i) => [x.p[i], q]));
      const sobre = (p) => S.some(([a, b]) => { const vx = b[0] - a[0], vy = b[1] - a[1], l2 = vx * vx + vy * vy || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / l2)); return Math.hypot(a[0] + vx * t - p[0], a[1] + vy * t - p[1]) < 0.003; });
      let perdidos = 0; for (const [x1, y1, x2, y2] of L) if (Math.hypot(x2 - x1, y2 - y1) > 0.001 && ![[x1, y1], [x2, y2], [(x1 + x2) / 2, (y1 + y2) / 2]].every(sobre)) perdidos++;
      return { n: L.length, perdidos, trazos: orden.length }; });
    ok(r.n > 50 && r.perdidos === 0, `${nom}: ${r.n} tramos en ${r.trazos} trazos, ninguno perdido (${r.perdidos})`);
  }
  await ir('alicatados.html#e/toledanos/cricut');
  ok(!(await p.isHidden('#cri-marco')), 'Al llenar la hoja, sale «Con marco por el margen»');

  // Papel negro con rotulador fino: aviso; con foil, sin aviso y capa «1-foil»
  ok(/papel negro/.test(await p.textContent('#cri-aviso')), 'Postal negra con rotulador fino: avisa de que no se ve');
  await p.click('#cri-h [data-v="foil"]'); await p.waitForTimeout(300);
  f = await bajar('#cri-svg'); S = leer(f.txt);
  ok(S.capas.includes('1-foil') && /foil/.test(f.nombre), 'Foil: capa «1-foil» y el nombre lo dice');
  ok(/Operación › Foil/.test(await p.textContent('#cri-pasos')) && /hoja de foil/.test(await p.textContent('#cri-pasos')), 'Foil: los pasos de Design Space hablan del foil y de pegar la hoja');
  ok(/no la tienes marcada/.test(await p.textContent('#cri-aviso')), 'Foil sin marcar en «Tu Cricut»: lo avisa');
  await p.evaluate(() => document.getElementById('cri-mia').open = true);
  await p.check('#cri-herrs [data-h="foil"]'); await p.waitForTimeout(200);
  ok(!/no la tienes marcada/.test(await p.textContent('#cri-aviso') || ''), 'Al marcarla, el aviso se va');
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem('mosaicos-cricut-v1')).herr.foil === 1), '«Tu Cricut» se guarda para todas las colecciones');

  // Marcapáginas de 6 × 20: pide la base larga
  await p.click('#cri-f [data-v="marca"]'); await p.waitForTimeout(300);
  ok(/30,5/.test(await p.textContent('#cri-datos')) && /no tienes marcada/.test(await p.textContent('#cri-aviso')), 'Marcapáginas de 6 × 20: pide la base larga de 11,4 × 30,5, que no está marcada');
  // A medida, más ancho que la Joy: no cabe
  await p.click('#cri-f [data-v="medida"]'); await p.fill('#cri-mw', '15'); await p.dispatchEvent('#cri-mw', 'change'); await p.waitForTimeout(300);
  ok(/No cabe/.test(await p.textContent('#cri-aviso')), 'A medida de 15 cm de ancho: «No cabe» en la Joy');
  // Contorno de corte: capa «2-cortar»
  await p.fill('#cri-mw', '9'); await p.dispatchEvent('#cri-mw', 'change'); await p.click('#cri-c [data-v="circulo"]'); await p.waitForTimeout(300);
  f = await bajar('#cri-svg'); S = leer(f.txt);
  ok(S.capas.includes('2-cortar') && S.w === 90, `Con contorno: capa «2-cortar» (${S.capas.join(', ')})`);
  ok(/Corte básico/.test(await p.textContent('#cri-pasos')), 'Con contorno: el paso de la capa de corte');
  // La prueba de escala
  f = await bajar('#cri-prueba');
  ok(f && f.nombre === 'cricut-prueba-de-escala-5cm.svg' && /width="50mm"/.test(f.txt), 'Prueba de escala de 5 cm');
  // Lazo entrelazado en un alicatado de cinta
  await ir('alicatados.html#e/felipe/cricut');
  ok(await p.isVisible('#cri-lazo') && await p.isChecked('#cri-lazo'), 'Felipe II: «Lazo» con los dos bordes de la cinta, entrelazados');
  await p.click('#cri-h [data-v="r04"]'); await p.waitForTimeout(300);
  ok(/CORTA la hoja/.test(await p.textContent('#cri-pasos')), 'Rotulador: avisa de que, sin cambiar la operación, la máquina corta');
  // 6.5.1 · Con «Lazo», la cinta ocupa lo mismo que el dibujo de líneas (Damas 37: antes salían piezas por fuera del cuadro
  // y la vista parecía otro dibujo). Una pieza y 2 × 2: la caja de las cintas, dentro de la de las líneas y casi igual.
  for (const tam of ['mos|1', 'mos|2']) {
    await ir('alicatados.html#e/damas37/cricut');
    await p.click(`#cri-tam [data-v="${tam}"]`); await p.waitForTimeout(400);
    const caja = L => L.reduce((c, [a, b, x, y]) => [Math.min(c[0], a, x), Math.max(c[1], a, x), Math.min(c[2], b, y), Math.max(c[3], b, y)], [1e9, -1e9, 1e9, -1e9]);
    if (!(await p.isChecked('#cri-lazo'))) { await p.click('#cri-lazo'); await p.waitForTimeout(300); }
    const Cz = caja(await p.evaluate(() => window.MOSAICOS_CRI.L));
    await p.click('#cri-lazo'); await p.waitForTimeout(300);
    const Cl = caja(await p.evaluate(() => window.MOSAICOS_CRI.L));
    await p.click('#cri-lazo'); await p.waitForTimeout(200);
    const dentro = Cz[0] >= Cl[0] - 0.01 && Cz[1] <= Cl[1] + 0.01 && Cz[2] >= Cl[2] - 0.01 && Cz[3] <= Cl[3] + 0.01, casi = Math.abs((Cz[1] - Cz[0]) - (Cl[1] - Cl[0])) < 0.3 && Math.abs((Cz[3] - Cz[2]) - (Cl[3] - Cl[2])) < 0.3;
    ok(dentro && casi, `Damas 37 (${tam}): la cinta entrelazada ocupa lo mismo que las líneas (${Cz.map(v => v.toFixed(2))} · ${Cl.map(v => v.toFixed(2))})`);
  }
  // 6.5.2 · Si tu papel de Empezar cabe en la máquina, la pestaña parte de él: la misma hoja y el mismo dibujo que la plantilla
  await ir('alicatados.html#e/damas37/proyecto');
  await p.getByRole('button', { name: 'A medida', exact: true }).first().click(); await p.waitForTimeout(200);
  for (const n of ['Ancho (cm)', 'Alto (cm)']) { const i = p.getByLabel(n).filter({ visible: true }).first(); await i.fill('10'); await i.press('Tab'); }
  await ir('alicatados.html#e/damas37/cricut');
  ok(await p.$eval('#cri-f [aria-pressed=true]', e => e.dataset.v) === 'papel' && /10 × 10 cm/.test(await p.textContent('#cri-medida')) && await p.isHidden('#cri-tam'),
    'Damas 37 en 10 × 10 cm: la pestaña Cricut parte de «Tu papel de Empezar» (10 × 10 cm, sin «Cuánto mosaico»)');
  await p.click('#cri-f [data-v="postal"]'); await p.waitForTimeout(200); await ir('alicatados.html#e/damas37/cricut');
  ok(await p.$eval('#cri-f [aria-pressed=true]', e => e.dataset.v) === 'postal', 'Lo que eliges en la pestaña se guarda para ese patrón');
  // Estrella suelta (Fez): ahora también
  await ir('estrellas.html#e/fez/cricut');
  ok(await p.isVisible('#cri-tarj') && !(await p.$('#cri-tam')), 'Fez (suelta): pestaña Cricut, sin «Cuánto mosaico»');
  f = await bajar('#cri-svg'); S = leer(f.txt);
  ok(S.segs.length > 30 && S.w <= 114, `Fez: SVG con ${S.segs.length} tramos, ${S.w} mm de ancho`);
  ok((await p.$$eval('#cm-m [data-v]', x => x.map(e => e.dataset.v))).includes('cricut'), 'Fez: el método «Con Cricut» sale también');
  // Accesibilidad de la pestaña
  ok((await axe('#cri-tarj')).length === 0, 'axe sin avisos en la pestaña Cricut');
  // Portada (Mosaicos): Herramientas › Cricut lleva a la pestaña de un patrón
  await ir('index.html#herramientas', 900);
  ok(await p.isVisible('a.acceso[href="#cricut"]'), 'Herramientas: acceso «Cricut»');
  await p.click('a.acceso[href="#cricut"]'); await p.waitForTimeout(500);
  const enl = await p.$$eval('#v-cricut a', x => x.map(e => e.getAttribute('href')));
  ok(enl.length > 40 && enl.includes('alicatados.html#e/zaguan/cricut') && enl.some(h => /^estrellas\.html#e\/fez\/cricut$/.test(h)), `Herramientas › Cricut: ${enl.length} patrones, cada uno a su pestaña Cricut`);
  ok(errs.length === 0, 'Sin errores de JavaScript' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();
  process.exit(mal ? 1 : 0);
})();
