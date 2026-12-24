// 3.37 · «Tu marco»: se elige un marco de IKEA y la app calcula la hoja y propone obras (con su paspartú, sin él o con uno de 6 cm).
// Medidas de las fichas de ikea.com/es (5-12-2026): el 50 × 70 trae un paspartú con ventana de 39 × 49 cm; el 50 × 50, de 29 × 29.
// Uso: node pruebas/con-servidor.js pruebas/obra-ikea.js
const { chromium } = require('playwright');
let ok = 0, mal = 0; const comp = (c, m) => c ? ok++ : (mal++, console.log('✗ ' + m));
const num = s => +String(s).replace(',', '.');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const U = (process.env.BASE || 'http://127.0.0.1:8765/');
  for (const idioma of ['es', 'en']) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, locale: idioma === 'en' ? 'en-US' : 'es-ES' });
    const errores = []; p.on('pageerror', e => errores.push(e.message));
    await p.addInitScript(i => { if (!sessionStorage.getItem('ini')) { localStorage.clear(); localStorage.setItem('laceria-pref-v1', JSON.stringify({ idioma: i })); sessionStorage.setItem('ini', '1'); localStorage.setItem('mosaicos-obra-todo', '1'); /* 6.3: los cuatro pasos de la obra, juntos */ } }, idioma);
    const es = idioma === 'es';
    for (const [pg, id] of [['alicatados.html', 'felipe'], ['estrellas.html', 'kairuan'], ['rosetas.html', 'malaga'], ['estrellas.html', 'fez']]) {
      const T = `${pg} ${id} (${idioma})`;
      await p.goto(U + pg + '#e/' + id + '/proyecto'); await p.waitForTimeout(500);
      if (await p.$('#plan [data-v="obra"]')) await p.click('#plan [data-v="obra"]');
      await p.waitForSelector('#mr-tarj', { timeout: 8000 }).catch(() => {});
      comp(await p.isVisible('#mr-tarj'), `${T}: no sale «Tu marco»`); if (!(await p.isVisible('#mr-tarj'))) continue;
      comp(await p.$eval('#mr-tarj', e => !e.closest('details:not([open])')), `${T}: «Tu marco» está plegado`);
      // 50 × 70 con su paspartú: hoja de 45 × 55 (la ventana 39 × 49 más 3 cm por cada lado)
      await p.click('#mk-t [data-v="50x70"]'); await p.waitForTimeout(300);
      comp(await p.getAttribute('#mk-pas [data-v="ikea"]', 'aria-pressed') === 'true', `${T}: el 50 × 70 no empieza con su paspartú`);
      comp(/45 × 55/.test(await p.textContent('#mk-txt')) && /39 × 49/.test(await p.textContent('#mk-txt')), `${T}: la hoja del 50 × 70 con paspartú no es 45 × 55`);
      const n = await p.$$eval('#mk-props li button', l => l.length);
      comp(n >= 2, `${T}: menos de dos propuestas (${n})`);
      const imgs = await p.$$eval('#mk-props img', l => l.filter(i => i.naturalWidth > 0 || i.complete).length);
      comp(imgs === n, `${T}: falta la vista de alguna propuesta`);
      // En horizontal: 55 × 45
      await p.click('#mk-o [data-v="h"]'); await p.waitForTimeout(300);
      comp(/55 × 45/.test(await p.textContent('#mk-txt')), `${T}: en horizontal la hoja no es 55 × 45`);
      await p.click('#mk-o [data-v="v"]'); await p.waitForTimeout(300);
      // Usar la segunda (con el título debajo): la obra queda con esa hoja, el aire de 4,5 cm y la banda
      await p.click('#mk-props li:nth-child(2) button'); await p.waitForTimeout(800);
      // (7.2: el marco vale al elegirlo, así que cada patrón guarda el suyo: se mira el de este)
      const o = await p.evaluate(([k, id]) => ((JSON.parse(localStorage.getItem(k) || '{}').p || {})[id] || {}).obra, [pg.replace('.html', '-v1'), id]);
      comp(o && o.p === 'medida' && o.w === 45 && o.h === 55 && o.aire === 4.5 && o.rot === 'abajo' && o.mk && o.mk.t === '50x70' && o.mk.pas === 'ikea', `${T}: no se guarda la obra del marco (${JSON.stringify(o && { w: o.w, h: o.h, aire: o.aire, rot: o.rot, mk: o.mk })})`);
      comp(await p.isVisible('.ob-dib'), `${T}: no se ve la obra`);
      comp(await p.$eval('#mk-props li:nth-child(2) button', e => e.getAttribute('aria-pressed')) === 'true', `${T}: la propuesta usada no se marca`);
      const lista = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#ob-lista li')].map(l => [l.firstElementChild.textContent, l.lastElementChild.textContent])));
      const hoja = lista[es ? 'Hoja (ancho × alto)' : 'Sheet (width × height)'];
      comp(hoja && num(hoja.match(/[\d.,]+/g)[0]) === 45 && num(hoja.match(/[\d.,]+/g)[1]) === 55, `${T}: la hoja de la obra no es 45 × 55 (${hoja})`);
      // La ventana dibujada es la del paspartú de IKEA, centrada en la hoja
      const ven = await p.$eval('.ob-dib', s => { const r = s.querySelector('rect[stroke-dasharray]'); return r && [+r.getAttribute('width'), +r.getAttribute('height')]; });
      comp(ven && Math.abs(ven[0] - 39) < 0.01 && Math.abs(ven[1] - 49) < 0.01, `${T}: la ventana no es la de 39 × 49 (${ven})`);
      // En «6 · Obra», «Presentarla» habla del marco de IKEA y su paspartú
      await p.goto(U + pg + '#e/' + id + '/obra'); await p.waitForTimeout(700);
      const pres = await p.textContent('#ob-pres').catch(() => '');
      comp(/50 × 70/.test(pres) && /39 × 49/.test(pres), `${T}: «Presentarla» no habla del marco de IKEA (${pres.slice(0, 120)})`);
      // Cuadrado de 50 × 50: con paspartú, hoja de 35 × 35; sin él, de 50 × 50
      await p.goto(U + pg + '#e/' + id + '/proyecto'); await p.waitForTimeout(600);
      await p.click('#mk-t2 [data-v="50x50"]'); await p.waitForTimeout(300);
      comp(/35 × 35/.test(await p.textContent('#mk-txt')) && await p.isHidden('#mk-or'), `${T}: el 50 × 50 no da una hoja de 35 × 35 o pregunta la orientación`);
      await p.click('#mk-pas [data-v="sin"]'); await p.waitForTimeout(300);
      comp(/50 × 50/.test(await p.textContent('#mk-txt')), `${T}: sin paspartú, la hoja del 50 × 50 no es 50 × 50`);
      // Los de varias fotos no ofrecen su paspartú
      await p.click('#mk-t3 [data-v="46x61"]'); await p.waitForTimeout(300);
      comp(await p.isHidden('#mk-pas [data-v="ikea"]'), `${T}: el de varias fotos ofrece su paspartú`);
      if (!es) { const f = await p.evaluate(() => typeof INGLES !== 'undefined' && INGLES ? [...(INGLES.faltan || [])] : []); comp(!f.filter(x => !/El Partal/.test(x)).length, `${T}: textos sin traducir: ${f.slice(0, 5).join(' | ')}`); }
    }
    comp(!errores.length, `errores (${idioma}): ${errores.slice(0, 3).join(' | ')}`);
    await p.close();
  }
  await b.close();
  console.log(`obra-ikea: ${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
})();
