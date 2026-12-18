// 3.29 · Si se empieza por la obra, Teselar y Pintar enseñan el mosaico con la forma del corte elegida en «Tu papel».
// Uso: node pruebas/con-servidor.js pruebas/obra-forma-etapas.js
const { chromium } = require('playwright');
let ok = 0, mal = 0; const comp = (c, m) => c ? ok++ : (mal++, console.log('✗ ' + m));
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const U = (process.env.BASE || 'http://127.0.0.1:8765/');
  for (const idioma of ['es', 'en']) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, locale: idioma === 'en' ? 'en-US' : 'es-ES' });
    // 3.34 · En «1 · Tu papel» lo avanzado va plegado: las pruebas lo abren para poder tocarlo
    await p.addInitScript(() => { const abrir = () => { if (/\/proyecto$/.test(location.hash)) document.querySelectorAll('#etapa details.plegable:not([open])').forEach(d => { d.open = true; }); }; document.addEventListener('DOMContentLoaded', () => new MutationObserver(abrir).observe(document.body, { childList: true, subtree: true })); });
    const errores = []; p.on('pageerror', e => errores.push(e.message));
    await p.addInitScript(i => { if (!sessionStorage.getItem('ini')) { localStorage.clear(); localStorage.setItem('laceria-pref-v1', JSON.stringify({ idioma: i })); sessionStorage.setItem('ini', '1'); localStorage.setItem('mosaicos-obra-todo', '1'); /* 6.3: los cuatro pasos de la obra, juntos */ } }, idioma);
    for (const [pg, id, forma] of [['rosetas.html', 'malaga', 'tondo'], ['estrellas.html', 'kairuan', 'triangulo'], ['alicatados.html', 'felipe', 'octogono']]) {
      const T = `${pg} ${id} ${forma} (${idioma})`;
      const ir = async et => { await p.goto(U + pg + '#e/' + id + '/' + et); await p.waitForTimeout(600); };
      await ir('proyecto');
      await p.click('#plan [data-v="obra"]'); await p.waitForSelector('.ob-dib', { timeout: 8000 }).catch(() => {});
      await p.click(`#ob-forma [data-v="${forma}"]`); await p.waitForTimeout(300);
      // Teselar: de entrada, con la forma de la obra
      await ir('teselar');
      comp(await p.isChecked('[name="ts-forma"][value="obra"]'), `${T}: Teselar no empieza con la forma de la obra`);
      const nv = await p.evaluate(() => { const c = document.querySelector('#dib clipPath polygon'); return c ? c.getAttribute('points').trim().split(/\s+/).length : 0; });
      comp(forma === 'triangulo' ? nv === 3 : nv >= 8, `${T}: Teselar no recorta con la forma (${nv} vértices)`);
      comp(await p.evaluate(() => !!document.querySelector('#dib .obra-corte')), `${T}: Teselar no dibuja el borde de la obra`);
      comp(/\d/.test(await p.textContent('#ts-cuenta')), `${T}: Teselar no cuenta las piezas de la obra`);
      // Volver a filas y columnas, y otra vez a la obra
      await p.check('[name="ts-forma"][value="piezas"]'); await p.waitForTimeout(300);
      comp(await p.evaluate(() => !document.querySelector('#dib .obra-corte')), `${T}: con filas y columnas sigue el corte de la obra`);
      await p.check('[name="ts-forma"][value="obra"]'); await p.waitForTimeout(300);
      // Pintar: con la forma de la obra, y se puede pintar
      await ir('colorear');
      comp(await p.evaluate(() => !!document.querySelector('#dib .obra-corte') && !!document.querySelector('#dib clipPath polygon')), `${T}: Pintar no tiene la forma de la obra`);
      const pintada = await p.evaluate(() => { const c = [...document.querySelectorAll('#dib .cara')]; return c.length; });
      comp(pintada > 0, `${T}: Pintar no tiene piezas`);
      comp(await p.evaluate(() => document.documentElement.scrollWidth) <= 390, `${T}: la pantalla se sale a lo ancho`);
    }
    comp(!errores.length, `errores (${idioma}): ${errores.join(' | ')}`);
    if (idioma === 'en') { const f = await p.evaluate(() => typeof INGLES !== 'undefined' && INGLES ? [...INGLES.faltan].filter(x => /obra|Mosaico para|tu obra/i.test(x)) : []); comp(!f.length, 'sin traducir: ' + f.join(' | ')); }
    await p.close();
  }
  await b.close();
  console.log(`Obra con su forma en Teselar y Pintar: ${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
})();
