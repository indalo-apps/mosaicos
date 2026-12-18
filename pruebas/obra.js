// 3.21 · «6 · Obra» (componer la obra, plantilla, imagen y cartela), los nombres de color en Pintar y «Acabar, enmarcar y exponer».
// Uso: node pruebas/con-servidor.js pruebas/obra.js
const { chromium } = require('playwright'); require('./abrir-plegables')(chromium);
const { ACUARELA } = require('../src/dibujo/acuarela.js');
let ok = 0, mal = 0; const comp = (c, m) => c ? ok++ : (mal++, console.log('✗ ' + m));
// Nombres de color: nunca solo «color» (salía en Orden para pintar, Tandas y Cuánta mezcla con colores sin paleta)
for (const h of ['#1abc9c', '#2e86c1', '#000000', '#ffffff', '#8e44ad', '#b9770e', '#7b241c', '#808080'])
  comp(ACUARELA.nombreLibre(h, [['Verde', '#2f7d5b']]) !== 'color' && ACUARELA.nombreLibre(h, []).length > 2, `nombre de ${h}: «${ACUARELA.nombreLibre(h, [])}»`);
comp(ACUARELA.nombreLibre('#2f7d5c', [['Verde', '#2f7d5b']]) === '≈ Verde', 'un color casi igual no toma el nombre de la paleta');
comp(ACUARELA.nombreLibre('#2F7D5B', [['Verde', '#2f7d5b']]) === 'Verde', 'mayúsculas: no encuentra el nombre exacto');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const U = (process.env.BASE || 'http://127.0.0.1:8765/');
  for (const idioma of ['es', 'en']) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, locale: idioma === 'en' ? 'en-US' : 'es-ES', acceptDownloads: true });
    const errores = []; p.on('pageerror', e => errores.push(e.message));
    await p.addInitScript(i => { if (!sessionStorage.getItem('ini')) { localStorage.clear(); localStorage.setItem('laceria-pref-v1', JSON.stringify({ idioma: i })); sessionStorage.setItem('ini', '1'); localStorage.setItem('mosaicos-obra-todo', '1'); /* 6.3: los cuatro pasos de la obra, juntos */ } }, idioma);
    for (const [pg, id] of [['alicatados.html', 'felipe'], ['estrellas.html', 'kairuan'], ['estrellas.html', 'fez'], ['rosetas.html', 'malaga']]) {
      await p.goto(U + pg + '#e/' + id + '/obra'); await p.waitForSelector('.ob-dib', { timeout: 8000 }).catch(() => {});
      comp(await p.isVisible('.ob-dib'), `${pg} ${id}: no se ve la obra`);
      const et = await p.evaluate(() => { const t = document.querySelector('.etapas'); return { cabe: t.scrollWidth <= t.clientWidth + 1, ancho: document.documentElement.scrollWidth, ult: t.lastElementChild.textContent }; });
      comp(et.cabe && et.ancho <= 390, `${pg} ${id}: las seis etapas no caben (${JSON.stringify(et)})`);
      comp(/Terminar|Finish|Enmarcar|Frame/.test(et.ult), `${pg} ${id}: la última etapa no es Terminar ni Enmarcar`);
      // 3.93 · El diseño y las medidas de la obra se cambian en «1 · Tu papel» (con el plan de obra); Obra ya no los repite
      await p.goto(U + pg + '#e/' + id + '/proyecto'); await p.waitForTimeout(500);
      if (await p.$('#plan [data-v="obra"][aria-pressed="false"]')) { await p.click('#plan [data-v="obra"]'); await p.waitForTimeout(500); }
      const abrir = () => p.evaluate(() => { document.querySelectorAll('details.plegable').forEach(d => d.open = true); document.querySelectorAll('.pp-panel').forEach(d => { d.hidden = false; }); });
      await abrir();
      if (idioma === 'es' && id !== 'fez') {
        // Por los centros: el mosaico mide medias repeticiones exactas, centrado en la hoja
        const g = await p.evaluate(() => { const t = document.getElementById('ob-txt').textContent, l = document.getElementById('ob-lista').innerText; return { t, l }; });
        comp(/Cada borde pasa por centros de piezas/.test(g.t), `${id}: el corte por los centros no sale (${g.t})`);
        const n = await p.evaluate(() => (document.getElementById('ob-lista').innerText.match(/Repeticiones[^\n]*\n([\d,]+) × ([\d,]+)/) || []).slice(1).map(x => +x.replace(',', '.')));
        comp(n.length === 2 && n.every(x => x > 0 && Math.abs(x * 2 - Math.round(x * 2)) < 1e-6), `${id}: las repeticiones no son medias exactas (${n})`);
        await p.selectOption('#ob-n', '4'); await p.waitForTimeout(150);
        const n4 = await p.evaluate(() => (document.getElementById('ob-lista').innerText.match(/Repeticiones[^\n]*\n([\d,]+) ×/) || [])[1]);
        comp(n4 === '4', `${id}: con 4 repeticiones a lo ancho salen ${n4}`);
        await p.click('#ob-corte [data-v="llenar"]'); await p.waitForTimeout(150);
        comp(/llena todo el hueco/.test(await p.textContent('#ob-txt')), `${id}: «Llenar el hueco» no cambia el texto`);
      }
      for (const m of ['nada', 'filete', 'cinta', 'doble', 'ajedrez', 'sierra']) { await p.click(`#ob-marco [data-v="${m}"]`); await p.waitForTimeout(60); }
      await p.click('#ob-p [data-v="h5676"]'); await p.waitForTimeout(150);
      await p.goto(U + pg + '#e/' + id + '/obra'); await p.waitForSelector('.ob-dib', { timeout: 8000 }).catch(() => {});
      await abrir();   // 3.41: y todas las pestañas
      comp(await p.isVisible('#ob-a4'), `${id}: con un pliego no sale «En hojas A4»`);
      for (const [sel, re] of [['#ob-pdf', /^obra-.*\.pdf$/], ['#ob-a4', /hojas-A4\.pdf$/], ['#ob-img', /^obra-.*\.png$/], ['#ct-pdf', /^cartela-.*\.pdf$/], ['#ct-ficha', /^ficha-.*\.pdf$/]]) {
        const [d] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }).catch(() => null), p.click(sel)]);
        comp(d && re.test(d.suggestedFilename()), `${id} ${idioma}: ${sel} no descarga (${d && d.suggestedFilename()})`);
        if (d && /cartela|ficha/.test(sel)) { const t = require('fs').readFileSync(await d.path(), 'latin1'); comp(idioma === 'en' ? /Watercolour and ink/.test(t) : /Acuarela y tinta/.test(t), `${id} ${idioma}: la cartela no lleva la técnica`); }
      }
      if (idioma === 'en') { const f = await p.evaluate(() => INGLES ? [...INGLES.faltan] : ['sin INGLES']); comp(!f.filter(x => !/El Partal/.test(x)).length, `${pg} ${id}: textos sin traducir: ${f.slice(0, 4).join(' | ')}`); }
      await p.goto(U + pg + '#e/' + id + '/proyecto'); await p.waitForTimeout(200);
    }
    // Mosaicos: la etapa Obra lleva al motor común
    await p.goto(U + 'index.html#a/toledanos/obra'); await p.waitForTimeout(1200);   // 5.0: Trazar ya no está en index.html
    comp(/alicatados\.html#e\/toledanos\/obra$/.test(p.url()), 'Mosaicos: «Obra» no lleva al motor común: ' + p.url());
    // Saber más: el apartado nuevo
    await p.goto(U + 'index.html#saber'); await p.waitForTimeout(600);
    comp(await p.evaluate(e => [...document.querySelectorAll('.sab2-t')].some(h => (e ? /Finishing, framing/ : /Acabar, enmarcar y exponer/).test(h.textContent)), idioma === 'en'), `Saber más (${idioma}): falta «Acabar, enmarcar y exponer»`);
    comp(!errores.length, `errores en la página (${idioma}): ${errores.slice(0, 3).join(' | ')}`);
    await p.close();
  }
  // Pintar: con un color que no está en ninguna paleta, «Orden para pintar» y «Tandas» llevan nombre (antes, solo «color»)
  const p = await b.newPage({ viewport: { width: 1200, height: 900 } });
  await p.goto(U + 'alicatados.html#e/felipe/colorear'); await p.waitForTimeout(900);
  await p.evaluate(() => { const k = 'alicatados-v1', e = JSON.parse(localStorage.getItem(k) || '{}'), s = e.p.felipe; Object.keys(s.colores).forEach((i, n) => s.colores[i] = n % 2 ? '#13a39b' : '#0d0d0d'); localStorage.setItem(k, JSON.stringify(e)); });
  await p.reload(); await p.waitForTimeout(900);
  const t = await p.evaluate(() => [document.getElementById('orden'), document.getElementById('tandas')].map(e => e ? e.innerText : '').join('\n'));
  comp(t.length > 20 && !/(^|\n|· |\d\. )color( ·| \(|$)/m.test(t), 'Pintar: sigue saliendo «color» sin nombre:\n' + t.slice(0, 300));
  await b.close();
  console.log(`Obra: ${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
})();
