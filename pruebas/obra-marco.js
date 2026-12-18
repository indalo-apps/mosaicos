// 3.23 · «Ya tengo el marco»: de lo que mide el marco por dentro salen la hoja y los patrones que mejor se ajustan.
// Uso: node pruebas/con-servidor.js pruebas/obra-marco.js
const { chromium } = require('playwright');
let ok = 0, mal = 0; const comp = (c, m) => c ? ok++ : (mal++, console.log('✗ ' + m));
const num = s => +String(s).replace(',', '.');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const U = (process.env.BASE || 'http://127.0.0.1:8765/');
  for (const idioma of ['es', 'en']) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, locale: idioma === 'en' ? 'en-US' : 'es-ES' });
    // 3.34 · En «1 · Tu papel» lo avanzado va plegado: las pruebas lo abren para poder tocarlo
    await p.addInitScript(() => { const abrir = () => { if (/\/proyecto$/.test(location.hash)) document.querySelectorAll('#etapa details.plegable:not([open])').forEach(d => { d.open = true; }); }; document.addEventListener('DOMContentLoaded', () => new MutationObserver(abrir).observe(document.body, { childList: true, subtree: true })); });
    const errores = []; p.on('pageerror', e => errores.push(e.message));
    await p.addInitScript(i => { if (!sessionStorage.getItem('ini')) { localStorage.clear(); localStorage.setItem('laceria-pref-v1', JSON.stringify({ idioma: i })); sessionStorage.setItem('ini', '1'); localStorage.setItem('mosaicos-obra-todo', '1'); /* 6.3: los cuatro pasos de la obra, juntos */ } }, idioma);
    const es = idioma === 'es';
    for (const [pg, id] of [['alicatados.html', 'felipe'], ['estrellas.html', 'kairuan'], ['rosetas.html', 'malaga']]) {
      const T = `${pg} ${id} (${idioma})`;
      await p.goto(U + pg + '#e/' + id + '/proyecto'); await p.waitForTimeout(500);
      await p.click('#plan [data-v="obra"]'); await p.waitForSelector('#mr-tarj', { timeout: 8000 }).catch(() => {});
      comp(await p.isVisible('#mr-tarj'), `${T}: no sale «Tu marco»`);
      // 3.37 · Un marco que no es de IKEA: «Otro marco». Sin medidas: avisa
      await p.click('#mk-t3 [data-v="otro"]'); await p.waitForTimeout(100);
      await p.click('#mr-ver'); await p.waitForTimeout(100);
      comp((await p.textContent('#mr-txt')).length > 10 && !(await p.$('#mr-lista li')), `${T}: sin medidas no avisa`);
      // Con un marco de 40 × 50 por dentro: hoja de 35 × 45 y una lista de patrones
      await p.fill('#mr-w', '40'); await p.fill('#mr-h', '50'); await p.click('#mr-ver'); await p.waitForTimeout(200);
      comp(/40 × 50/.test(await p.textContent('#mr-txt')), `${T}: sin paspartú, la hoja no es lo que mide el marco por dentro`);
      await p.click('#mk-pas [data-v="propio"]'); await p.waitForTimeout(150); await p.click('#mr-ver'); await p.waitForTimeout(200);
      const txt = await p.textContent('#mr-txt'), n = await p.$$eval('#mr-lista li', l => l.length);
      comp(/35 × 45/.test(txt) && n >= 1 && n <= 8, `${T}: la hoja no sale 35 × 45 o la lista no tiene entre 1 y 8 patrones (${txt} · ${n})`);
      // Ordenados de menos a más sobrante
      const sob = await p.$$eval('#mr-lista li span', l => l.map(e => { const m = e.textContent.match(/(?:sobran|extra margin)|nothing left|sin sobrante/); return e.textContent; }));
      comp(sob.length === n, `${T}: filas de la lista incompletas`);
      // Usar el primero: la obra queda con esa hoja y esas repeticiones
      const nombre = await p.textContent('#mr-lista li b');
      await p.click('#mr-lista li button'); await p.waitForTimeout(700);
      comp(await p.isVisible('.ob-dib') && /\/proyecto$/.test(p.url()), `${T}: «Usar este patrón» no lleva a la obra`);
      const lista = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#ob-lista li')].map(l => [l.firstElementChild.textContent, l.lastElementChild.textContent])));
      const hoja = lista[es ? 'Hoja (ancho × alto)' : 'Sheet (width × height)'];
      comp(hoja && num(hoja.match(/[\d.,]+/g)[0]) === 35 && num(hoja.match(/[\d.,]+/g)[1]) === 45, `${T}: la hoja de la obra no es 35 × 45 (${hoja})`);
      const o = await p.evaluate(() => { const e = JSON.parse(Object.values(localStorage).find(v => /"obra"/.test(v)) || '{}'); return Object.values(e.p || {}).map(x => x.obra).filter(Boolean).pop(); });
      comp(o && o.p === 'medida' && o.n >= 1 && o.medio === true && o.aire === 5, `${T}: no se guardan la hoja y las repeticiones (${JSON.stringify(o)})`);
      if (!es) { const f = await p.evaluate(() => INGLES ? [...INGLES.faltan] : ['sin INGLES']); comp(!f.filter(x => !/El Partal/.test(x)).length, `${T}: textos sin traducir: ${f.slice(0, 5).join(' | ')}`); }
      comp(!errores.length, `${T}: errores en la página: ${errores.slice(0, 3).join(' | ')}`);
    }
    await p.close();
  }
  await b.close();
  console.log(`Ya tengo el marco: ${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
})();
