// 3.22 · «Empezar por la obra»: en «1 · Tu papel» se elige «Una obra para colgar» y de la obra salen las medidas de todas las etapas.
// Uso: node pruebas/con-servidor.js pruebas/obra-proyecto.js
const { chromium } = require('playwright'); require('./abrir-plegables')(chromium);
let ok = 0, mal = 0; const comp = (c, m) => c ? ok++ : (mal++, console.log('✗ ' + m));
const num = s => +String(s).replace(',', '.');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const U = (process.env.BASE || 'http://127.0.0.1:8765/');
  for (const idioma of ['es', 'en']) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, locale: idioma === 'en' ? 'en-US' : 'es-ES', acceptDownloads: true });
    const errores = []; p.on('pageerror', e => errores.push(e.message));
    await p.addInitScript(i => { if (!sessionStorage.getItem('ini')) { localStorage.clear(); localStorage.setItem('laceria-pref-v1', JSON.stringify({ idioma: i })); sessionStorage.setItem('ini', '1'); localStorage.setItem('mosaicos-obra-todo', '1'); /* 6.3: los cuatro pasos de la obra, juntos */ } }, idioma);
    const es = idioma === 'es';
    for (const [pg, id, tipo] of [['alicatados.html', 'felipe', 'alic'], ['estrellas.html', 'kairuan', 'loseta'], ['estrellas.html', 'fez', 'suelto'], ['rosetas.html', 'malaga', 'loseta']]) {
      const ir = async et => { await p.goto(U + pg + '#e/' + id + '/' + et); await p.waitForTimeout(500); };
      const T = `${pg} ${id} (${idioma})`;
      await ir('proyecto');
      comp(await p.isVisible('#plan') && await p.getAttribute('#plan [data-v="pieza"]', 'aria-pressed') === 'true' && await p.isVisible('#pp'), `${T}: «Tu papel» no empieza con «Una pieza para aprender»`);
      await p.click('#plan [data-v="obra"]'); await p.waitForSelector('.ob-dib', { timeout: 8000 }).catch(() => {});
      comp(await p.isVisible('.ob-dib') && await p.getAttribute('#plan [data-v="obra"]', 'aria-pressed') === 'true' && !(await p.$('#pp')), `${T}: al elegir la obra no sale la obra`);
      comp(await p.isVisible('#ob-res') && /\d+.*×.*cm/.test(await p.textContent('#ob-res')), `${T}: falta el resumen de medidas en Tu papel`);
      comp(await p.evaluate(() => document.activeElement && document.activeElement.dataset.v === 'obra'), `${T}: el foco no se queda en «Una obra para colgar»`);
      const pasos = await p.evaluate(() => [...document.querySelectorAll('#ob-pasos li')].map(l => l.textContent));
      comp(pasos.length === (tipo === 'suelto' ? 4 : 5), `${T}: «Cómo se hace esta obra» lleva ${pasos.length} pasos`);
      comp(await p.evaluate(() => document.documentElement.scrollWidth) <= 390, `${T}: la pantalla de la obra se sale a lo ancho`);
      const medObra = await p.evaluate(() => [...document.querySelectorAll('#ob-lista li')].map(l => [l.firstElementChild.textContent, l.lastElementChild.textContent]));
      if (tipo !== 'suelto') {
        // La pieza, a una medida cómoda; sin el ajuste, las repeticiones pedidas justas
        await p.selectOption('#ob-n', '3'); await p.waitForTimeout(150);
        const R = await p.evaluate(k => { const e = JSON.parse(localStorage.getItem(k)); return Object.values(e.p).find(x => x.plan === 'obra').obra; }, { 'alicatados.html': 'alicatados-v1', 'estrellas.html': 'estrellas-v1', 'rosetas.html': 'rosetas-v1' }[pg]).catch(() => null);
        comp(R && R.n === 3 && R.medio === true, `${T}: no se guardan las repeticiones y el ajuste (${JSON.stringify(R)})`);
        if (es && tipo === 'loseta') {
          const r = num((await p.textContent('#ob-lista')).match(/radio ([\d,]+)/)[1]);
          comp(Math.abs(r * 2 - Math.round(r * 2)) < 1e-6 || (r < 2.5 && Math.abs(r * 10 - Math.round(r * 10)) < 1e-6), `${T}: el radio no queda a una medida cómoda (${r})`);
          await p.uncheck('#ob-medio'); await p.waitForTimeout(150);
          const n = (await p.evaluate(() => document.getElementById('ob-lista').innerText)).match(/Repeticiones[^\n]*\n([\d,]+) ×/);
          comp(n && n[1] === '3', `${T}: sin el ajuste no salen 3 repeticiones (${n && n[1]})`);
          await p.check('#ob-medio'); await p.waitForTimeout(150);
        }
        comp(!(await p.$('#ob-n option[value="0"]')) && await p.$eval('#ob-n', e => e.tagName) === 'SELECT', `${T}: empezando por la obra el menú no ofrece 0 repeticiones`);
        await p.selectOption('#ob-n', '2'); await p.waitForTimeout(150);
      }
      const lista = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#ob-lista li')].map(l => [l.firstElementChild.textContent, l.lastElementChild.textContent])));
      const mosaico = lista[es ? 'El mosaico (ancho × alto)' : 'The mosaic (width × height)'];
      comp(!!mosaico && medObra.length >= 4, `${T}: faltan las medidas de la obra`);
      // Trazar: el objetivo es la obra (los alicatados se trazan en Mosaicos, con la escala de la obra)
      if (tipo === 'alic') {
        const X = await p.evaluate(i => (JSON.parse(localStorage.getItem('mosaicos-papel-trazar') || '{}'))[i], id);
        comp(X && X.k > 0 && X.cx > 0 && X.cy > 0 && X.p === 'medida', `${T}: la escala de la obra no llega a Trazar de Mosaicos (${JSON.stringify(X)})`);
      } else {
        await ir('trazar');
        comp(/Así quedará tu obra|This is how your artwork will look/.test(await p.textContent('#paso-txt')), `${T}: el objetivo de Trazar no es la obra`);
        comp(await p.evaluate(() => !!document.querySelector('#dib clipPath')), `${T}: en el objetivo no se dibuja la obra`);
        await p.click('#sig'); await p.waitForTimeout(300);
        comp(await p.evaluate(() => !document.querySelector('#dib clipPath')), `${T}: al empezar a trazar sigue la obra en el dibujo`);
      }
      // Teselar: las piezas de la obra
      if (tipo !== 'suelto') {
        await ir('teselar');
        comp(await p.isVisible('#ts-obra') && /\d+ (piezas? enteras?|whole pieces?)/.test(await p.textContent('#ts-obra')), `${T}: Teselar no dice las piezas de la obra`);
        await p.click('#ts-obra-b'); await p.waitForTimeout(400);
        comp(await p.isVisible('#ts-obra') && !errores.length, `${T}: «Ver un mosaico de…» falla`);
      }
      // Calcar: el mismo mosaico que en la obra, con su marco, y las plantillas
      await ir('papel');
      await p.evaluate(() => { document.querySelectorAll('details.plegable').forEach(d => d.open = true); document.querySelectorAll('.pp-panel').forEach(d => { d.hidden = false; }); });   // 3.41: y todas las pestañas
      if (tipo !== 'suelto') {
        const lc = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#lista li')].map(l => [l.firstElementChild.textContent, l.lastElementChild.textContent])));
        comp(lc[es ? 'El mosaico (ancho × alto)' : 'The mosaic (width × height)'] === mosaico, `${T}: el mosaico de Calcar (${lc[es ? 'El mosaico (ancho × alto)' : 'The mosaic (width × height)']}) no es el de la obra (${mosaico})`);
        comp(await p.evaluate(() => document.getElementById('pt-giro').hidden), `${T}: en Calcar se puede girar el mosaico de la obra`);
        for (const q of ['mosaico', 'numerada']) {
          await p.evaluate(() => { const d = document.getElementById('pq-mas'); if (d) d.open = true; }).catch(() => {}); await p.click(`#pq [data-v="${q}"]`); await p.waitForTimeout(200);
          const [d] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }).catch(() => null), p.click('#pdf')]);
          comp(d && /\.pdf$/.test(d.suggestedFilename()), `${T}: la plantilla «${q}» de la obra no se descarga`);
        }
      } else {
        const [d] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }).catch(() => null), p.click('#pdf')]);
        comp(d && /\.pdf$/.test(d.suggestedFilename()), `${T}: la plantilla de la obra no se descarga`);
      }
      // Pintar: la mezcla cuenta el mosaico de la obra
      await ir('colorear'); await p.waitForTimeout(500);
      if (tipo !== 'suelto') {
        const [w, h] = mosaico.match(/[\d.,]+/g).map(num), cm2 = await p.evaluate(() => [...document.querySelectorAll('#mezcla li')].map(l => +(l.textContent.match(/: (\d+) cm²/) || [0, 0])[1]).reduce((a, x) => a + x, 0));
        comp(cm2 > 0 && cm2 <= w * h * 1.03 + 3, `${T}: la mezcla (${cm2} cm²) no sale del mosaico de la obra (${Math.round(w * h)} cm²)`);
      }
      // Obra: ya compuesta; aquí, la plantilla, el paspartú y la cartela
      await ir('obra'); await p.evaluate(() => document.querySelectorAll('.pp-panel').forEach(d => { d.hidden = false; }));
      comp(await p.isVisible('#ob-res') && !(await p.$('#ob-p')) && !(await p.$('#ob-plan')) && await p.isVisible('.ob-dib'), `${T}: «6 · Obra» vuelve a pedir la hoja`);
      await p.click('#ob-editar');   // 6.0: sin la lista de pasos con «Ir ›»; «Tu obra › Diseño» lleva a Empezar › Decidir
      comp(/\/proyecto$/.test(p.url()) && await p.getAttribute('#pp-t-diseno', 'aria-selected') === 'true', `${T}: «Diseño» de Enmarcar no lleva a Empezar › Decidir`);
      await ir('obra');
      await p.evaluate(() => { document.querySelectorAll('details.plegable').forEach(d => d.open = true); document.querySelectorAll('.pp-panel').forEach(d => { d.hidden = false; }); });   // 3.41: y todas las pestañas
      const [d2] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }).catch(() => null), p.click('#ob-pdf')]);
      comp(d2 && /^obra-.*\.pdf$/.test(d2.suggestedFilename()), `${T}: la plantilla de «6 · Obra» no se descarga`);
      if (!es) { const f = await p.evaluate(() => INGLES ? [...INGLES.faltan] : ['sin INGLES']); comp(!f.filter(x => !/El Partal/.test(x)).length, `${T}: textos sin traducir: ${f.slice(0, 5).join(' | ')}`); }
      // Vuelta a «Una pieza para aprender», y el puente desde «6 · Obra»
      await ir('proyecto'); await p.click('#plan [data-v="pieza"]'); await p.waitForTimeout(400);
      comp(await p.isVisible('#pp') && !(await p.$('.ob-dib')), `${T}: no se vuelve a «Una pieza para aprender»`);
      await ir('obra');
      comp(await p.isVisible('#ob-plan') && /Terminar|Finish/.test(await p.textContent('#et-obra')) && (await p.textContent('#ob-propuesta')).includes(es ? 'Una obra para colgar' : 'An artwork to hang'), `${T}: con una pieza, «Terminar» ofrece pasar a una obra para colgar (6.0)`);
      comp(!(await p.isVisible('#ob-p')) && !(await p.$('#pp-t-diseno')), `${T}: sin el plan de obra, «6 · Obra» repite el diseño (3.93: solo en Tu papel)`);
      await p.click('#ob-plan'); await p.waitForTimeout(600);
      comp(/\/proyecto$/.test(p.url()) && await p.getAttribute('#plan [data-v="obra"]', 'aria-pressed') === 'true' && await p.getAttribute('#pp-t-diseno', 'aria-selected') === 'true', `${T}: «Planificar el cuadro» no abre el diseño en Tu papel`);
    }
    // Mosaicos (index.html): Trazar enseña dónde va la primera pieza de la obra
    await p.goto(U + 'index.html#a/felipe/trazado'); await p.waitForTimeout(900);
    comp(!errores.length, `errores en la página (${idioma}): ${errores.slice(0, 3).join(' | ')}`);
    await p.close();
  }
  await b.close();
  console.log(`Obra como proyecto: ${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
})();
