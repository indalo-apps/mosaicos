// 3.23 · El corte de la obra llega a los SVG de Cricut y láser, al marco de las estrellas sueltas y a los números de las piezas cortadas.
// Uso: node pruebas/con-servidor.js pruebas/obra-corte.js
const { chromium } = require('playwright');
const fs = require('fs');
let ok = 0, mal = 0; const comp = (c, m) => c ? ok++ : (mal++, console.log('✗ ' + m));
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const U = (process.env.BASE || 'http://127.0.0.1:8765/');
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, locale: 'es-ES', acceptDownloads: true });
  const errores = []; p.on('pageerror', e => errores.push(e.message));
  await p.addInitScript(() => { if (!sessionStorage.getItem('ini')) { localStorage.clear(); localStorage.setItem('laceria-pref-v1', JSON.stringify({ idioma: 'es' })); sessionStorage.setItem('ini', '1'); localStorage.setItem('mosaicos-obra-todo', '1'); /* 6.3: los cuatro pasos de la obra, juntos */ } });
  const bajar = async sel => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 10000 }).catch(() => null), p.click(sel)]); return d ? fs.readFileSync(await d.path(), 'utf8') : null; };
  // Los puntos del SVG, en cm (el SVG va en mm)
  const puntos = svg => [...svg.matchAll(/ d="([^"]+)"/g)].flatMap(m => [...m[1].matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map(q => [+q[1] / 10, +q[2] / 10]));
  const tam = svg => { const m = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/); return [+m[1] / 10, +m[2] / 10]; };
  for (const [pg, id, tipo] of [['alicatados.html', 'felipe', 'alic'], ['estrellas.html', 'kairuan', 'loseta'], ['rosetas.html', 'malaga', 'loseta'], ['estrellas.html', 'fez', 'suelto']]) {
    const T = `${pg} ${id}`, ir = async et => { await p.goto(U + pg + '#e/' + id + '/' + et); await p.waitForTimeout(500); };
    await ir('proyecto'); await p.click('#plan [data-v="obra"]'); await p.waitForSelector('.ob-dib', { timeout: 8000 }).catch(() => {});
    if (tipo !== 'suelto') { await p.selectOption('#ob-n', '2'); await p.waitForTimeout(150); }
    const lista = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#ob-lista li')].map(l => [l.firstElementChild.textContent, l.lastElementChild.textContent])));
    const num = s => +String(s).replace(',', '.');
    const [mw, mh] = lista['El mosaico (ancho × alto)'].match(/[\d.,]+/g).map(num), [hw, hh] = lista['Hoja (ancho × alto)'].match(/[\d.,]+/g).map(num);
    await ir('papel'); await p.evaluate(() => { document.querySelectorAll('details.plegable').forEach(d => d.open = true); document.querySelectorAll('.pp-panel').forEach(d => { d.hidden = false; }); });   // 3.41: todas las pestañas de Calcar a la vista
    if (tipo !== 'suelto') {
      await p.evaluate(() => { const d = document.getElementById('pq-mas'); if (d) d.open = true; }).catch(() => {}); await p.click('#pq [data-v="mosaico"]'); await p.waitForTimeout(200);
      for (const [sel, nom] of [['#svg-rot', 'rotulador'], ['#svg-las', 'láser · piezas'], ['#svg-cel', 'láser · celosía']]) {
        const svg = await bajar(sel);
        comp(!!svg, `${T}: ${nom}: no se descarga`); if (!svg) continue;
        const [w, h] = tam(svg), P = puntos(svg), x0 = (w - mw) / 2, x1 = x0 + mw, y0 = (h - mh) / 2, y1 = y0 + mh;
        comp(Math.abs(w - hw) < 0.05, `${T}: ${nom}: el SVG no mide lo que la hoja (${w} y ${hw})`);
        const fuera = P.filter(([x, y]) => x < x0 - 0.7 || x > x1 + 0.7 || y < y0 - 0.7 || y > y1 + 0.7);
        comp(P.length > 8 && !fuera.length, `${T}: ${nom}: ${fuera.length} puntos fuera del corte de la obra (${mw} × ${mh})`);
        // Y llega a los bordes del corte: no se queda corto
        comp(P.some(([x]) => Math.abs(x - x0) < 0.05) && P.some(([x]) => Math.abs(x - x1) < 0.05) && P.some(([, y]) => Math.abs(y - y0) < 0.05) && P.some(([, y]) => Math.abs(y - y1) < 0.05), `${T}: ${nom}: no llega a los cuatro bordes del corte`);
      }
      // Numerada: las piezas cortadas por el borde también llevan número, y ninguno cae fuera del corte
      await ir('colorear'); await p.waitForTimeout(400); await p.evaluate(() => { const d = document.getElementById('mas-pal'); if (d) d.open = true; });   // 3.81: en un alicatado, las de los libros van antes y esta queda en «Ver más paletas»
      await p.getByRole('button', { name: /Cobalto y turquesa/ }).first().click(); await p.waitForTimeout(400);
      await ir('papel'); await p.evaluate(() => { document.querySelectorAll('details.plegable').forEach(d => d.open = true); document.querySelectorAll('.pp-panel').forEach(d => { d.hidden = false; }); });   // 3.41: todas las pestañas de Calcar a la vista
      await p.evaluate(() => { const d = document.getElementById('pq-mas'); if (d) d.open = true; }).catch(() => {}); await p.click('#pq [data-v="numerada"]'); await p.waitForTimeout(400);
      const N = await p.evaluate(() => { const sv = document.querySelector('#vista svg'), vb = sv.viewBox.baseVal; return { vw: vb.width, t: [...sv.querySelectorAll('text')].filter(t => /^\d+$/.test(t.textContent)).map(t => [+t.getAttribute('x'), +t.getAttribute('y')]) }; });
      const sc = N.vw / hw, nx0 = (hw - mw) / 2, ny0 = (hh - mh) / 2;
      comp(N.t.length > 0, `${T}: la numerada de la obra no lleva números`);
      const fn = N.t.filter(([x, y]) => x / sc < nx0 - 0.05 || x / sc > nx0 + mw + 0.05 || y / sc < ny0 - 0.05 || y / sc > ny0 + mh + 0.05);
      comp(!fn.length, `${T}: ${fn.length} números fuera del corte de la obra`);
      // Con piezas cortadas por el borde: números pegados al borde (a menos de 1 cm), que antes no salían
      comp(N.t.some(([x, y]) => x / sc < nx0 + 1 || x / sc > nx0 + mw - 1 || y / sc < ny0 + 1 || y / sc > ny0 + mh - 1), `${T}: ningún número en las piezas cortadas por el borde`);
    } else {
      // Estrella suelta: la plantilla de Calcar lleva el marco de la obra
      const vista = await p.evaluate(() => document.getElementById('vista').innerHTML);
      comp(/<(?:line|path) [^>]*stroke="#1f1d1a" stroke-width="1"/.test(vista), `${T}: la vista de Calcar no dibuja el marco de la obra`);
      const [d] = await Promise.all([p.waitForEvent('download', { timeout: 10000 }).catch(() => null), p.click('#pdf')]);
      comp(d && /\.pdf$/.test(d.suggestedFilename()), `${T}: la plantilla de la estrella suelta no se descarga`);
    }
    comp(!errores.length, `${T}: errores en la página: ${errores.slice(0, 3).join(' | ')}`);
  }
  // Cenefa de dientes de sierra: la banda de 1 cm sale en el SVG, dentro de la hoja, y con las cuatro esquinas iguales
  {
    const T = 'estrellas.html kairuan · dientes de sierra';
    await p.goto(U + 'estrellas.html#e/kairuan/proyecto'); await p.waitForTimeout(500);
    await p.click('#plan [data-v="obra"]'); await p.waitForSelector('.ob-dib', { timeout: 8000 }).catch(() => {});
    await p.click('#ob-marco [data-v="sierra"]'); await p.waitForTimeout(300);
    const lista = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#ob-lista li')].map(l => [l.firstElementChild.textContent, l.lastElementChild.textContent])));
    const [mw, mh] = lista['El mosaico (ancho × alto)'].match(/[\d.,]+/g).map(x => +x.replace(',', '.')), [hw, hh] = lista['Hoja (ancho × alto)'].match(/[\d.,]+/g).map(x => +x.replace(',', '.'));
    comp(await p.evaluate(() => document.querySelectorAll('.ob-dib polygon, .ob-dib path').length) > 20, `${T}: no se dibujan los dientes en la vista`);
    await p.screenshot({ path: process.env.CAPTURAS ? process.env.CAPTURAS + '/sierra.png' : '/tmp/sierra.png' });
    await p.goto(U + 'estrellas.html#e/kairuan/papel'); await p.waitForTimeout(500); await p.evaluate(() => { document.querySelectorAll('details.plegable').forEach(d => d.open = true); document.querySelectorAll('.pp-panel').forEach(d => { d.hidden = false; }); });
    await p.evaluate(() => { const d = document.getElementById('pq-mas'); if (d) d.open = true; }).catch(() => {}); await p.click('#pq [data-v="mosaico"]'); await p.waitForTimeout(200);
    const svg = await bajar('#svg-rot'), [w, h] = tam(svg), P = puntos(svg), x0 = (w - mw) / 2, x1 = x0 + mw, y0 = (h - mh) / 2, y1 = y0 + mh;
    comp(P.some(([x]) => Math.abs(x - (x0 - 1)) < 0.05) && P.some(([x]) => Math.abs(x - (x1 + 1)) < 0.05) && P.some(([, y]) => Math.abs(y - (y0 - 1)) < 0.05) && P.some(([, y]) => Math.abs(y - (y1 + 1)) < 0.05), `${T}: la banda no llega a 1 cm por fuera del corte`);
    comp(P.every(([x, y]) => x >= -0.01 && x <= w + 0.01 && y >= -0.01 && y <= h + 0.01) && Math.abs(w - hw) < 0.05, `${T}: algo se sale de la hoja`);
    // Simetría: tantos puntos a la izquierda como a la derecha y arriba como abajo del centro de la hoja
    const izq = P.filter(([x]) => x < w / 2).length, der = P.filter(([x]) => x > w / 2).length, arr = P.filter(([, y]) => y < h / 2).length, aba = P.filter(([, y]) => y > h / 2).length;
    comp(Math.abs(izq - der) <= Math.max(2, 0.02 * P.length) && Math.abs(arr - aba) <= Math.max(2, 0.02 * P.length), `${T}: las esquinas no son iguales (${izq}/${der}, ${arr}/${aba})`);
  }
  // Patrones sin repeticiones en horizontal y vertical (como periodos() de la app): hoy no hay ninguno en las tres colecciones
  for (const pg of ['alicatados.html', 'estrellas.html', 'rosetas.html']) {
    await p.goto(U + pg + (pg === 'alicatados.html' ? '#e/zaguan/trazar' : '')); await p.waitForTimeout(600);   // 6.7: la lista de alicatados.html está en la portada
    const r = await p.evaluate(() => { const sin = [], lista = Array.isArray(PATS) ? PATS : Object.values(PATS); let n = 0;
      for (const pat of lista) { if (!pat.rep) continue; n++; let Tx = 0, Ty = 0;
        for (const d of CARAS.desplazamientos(pat, 8 * Math.max(GEO.len(pat.rep.v1), GEO.len(pat.rep.v2 || pat.rep.v1)) + 4)) {
          if (Math.abs(d.y) < 1e-6 && d.x > 1e-6 && (!Tx || d.x < Tx)) Tx = d.x;
          if (Math.abs(d.x) < 1e-6 && d.y > 1e-6 && (!Ty || d.y < Ty)) Ty = d.y; }
        if (!Tx || !Ty) sin.push(pat.id); }
      return { n, sin }; });
    comp(r.n > 5 && !r.sin.length, `${pg}: patrones sin repetición horizontal o vertical (${r.sin.join(', ') || 'no se han podido contar'}; ${r.n} comprobados)`);
  }
  await b.close();
  console.log(`Corte de la obra: ${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
})();
