// 3.24 · La obra compuesta: verla colgada, prueba de valores, medidas de control, zócalo con almenillas, cinta entrelazada,
// otros formatos (cuadrado, tondo, octógono, arco, díptico y tríptico) y banda para rotular, en las tres colecciones y en los dos idiomas.
// Uso: node pruebas/con-servidor.js pruebas/obra-compuesta.js   (FOTOS=/carpeta guarda capturas)
const { chromium } = require('playwright'); require('./abrir-pestanas-nuevas')(chromium);   // 3.54: Tu papel en pestañas
let ok = 0, mal = 0; const comp = (c, m) => c ? ok++ : (mal++, console.log('✗ ' + m));
const num = s => +String(s).replace(',', '.');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const U = (process.env.BASE || 'http://127.0.0.1:8765/'), FOTOS = process.env.FOTOS;
  for (const idioma of ['es', 'en']) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, locale: idioma === 'en' ? 'en-US' : 'es-ES', acceptDownloads: true });
    // 3.34 · En «1 · Tu papel» lo avanzado va plegado: las pruebas lo abren para poder tocarlo
    await p.addInitScript(() => { const abrir = () => { if (/\/proyecto$/.test(location.hash)) document.querySelectorAll('#etapa details.plegable:not([open])').forEach(d => { d.open = true; }); }; document.addEventListener('DOMContentLoaded', () => new MutationObserver(abrir).observe(document.body, { childList: true, subtree: true })); });
    const errores = []; p.on('pageerror', e => errores.push(e.message));
    await p.addInitScript(i => { if (!sessionStorage.getItem('ini')) { localStorage.clear(); localStorage.setItem('laceria-pref-v1', JSON.stringify({ idioma: i })); sessionStorage.setItem('ini', '1'); localStorage.setItem('mosaicos-obra-todo', '1'); /* 6.3: los cuatro pasos de la obra, juntos */ } }, idioma);
    const es = idioma === 'es';
    for (const [pg, id] of [['alicatados.html', 'felipe'], ['estrellas.html', 'kairuan'], ['rosetas.html', 'malaga']]) {
      const T = `${pg} ${id} (${idioma})`, foto = async n => { if (FOTOS && es) await p.screenshot({ path: `${FOTOS}/${pg.replace('.html', '')}-${n}.png`, fullPage: true }); };
      const fila = async re => p.evaluate(s => { const r = new RegExp(s, 'i'), l = [...document.querySelectorAll('#ob-lista li, #co-cuerpo .medidas li')].find(x => r.test(x.firstElementChild.textContent)); return l ? l.lastElementChild.textContent : null; }, re);
      const clic = async s => { await p.click(s); await p.waitForTimeout(250); };
      await p.goto(U + pg + '#e/' + id + '/proyecto'); await p.waitForTimeout(500);
      await clic('#plan [data-v="obra"]'); await p.waitForSelector('#fo-tarj', { timeout: 8000 }).catch(() => {});
      const suelto = !(await p.$('#fo-tarj'));
      comp(!!(await p.$('#pa-tarj')) && !!(await p.$('#co-tarj')) && !!(await p.$('#ro-tarj')), `${T}: faltan las tarjetas nuevas`);
      // ---- 1 · Verla colgada: una pared con el cuadro; al comparar, dos
      comp(await p.$$eval('#pa-vista .ob-ventana', l => l.length) === 1 && await p.$$eval('#pa-vista image.ob-cuadro', l => l.length && l.every(i => /^data:image\/svg/.test(i.getAttribute('href'))))  && await p.$$eval('#pa-txt li', l => l.length) === 2, `${T}: la pared no lleva un cuadro y su texto`);
      const colg = (await p.textContent('#pa-txt li')).match(/[\d.,]+ × [\d.,]+/)[0].split(' × ').map(num);
      comp(colg[0] > 25 && colg[0] < 80 && colg[1] > 30 && colg[1] < 90, `${T}: medidas de la obra colgada (${colg})`);
      await clic('#ob-cmp [data-v="m5070"]');
      comp(await p.$$eval('#pa-vista .ob-ventana', l => l.length) === 2 && await p.$$eval('#pa-txt li', l => l.length) === 3, `${T}: al comparar no salen dos cuadros`);
      const col2 = (await p.$$eval('#pa-txt li', l => l[1].textContent)).match(/[\d.,]+ × [\d.,]+/)[0].split(' × ').map(num);
      comp(col2[0] > colg[0] && col2[1] > colg[1], `${T}: la hoja mayor no sale mayor en la pared`);
      await foto('pared'); await clic('#ob-cmp [data-v=""]');
      // ---- 5 · Medidas de control: las diagonales son las del mosaico; con red, ejes de centros y A-C
      const mos = (await fila('^(El mosaico|The mosaic)')).match(/[\d.,]+/g).map(num), dg = num((await fila('diagonal')).match(/[\d.,]+/)[0]);
      comp(Math.abs(dg - Math.hypot(mos[0], mos[1])) < 0.11, `${T}: la diagonal de control (${dg}) no es la del mosaico (${mos})`);
      if (!suelto) {
        const ejes = (await fila('^(Ejes verticales|Vertical axes)')), ac = await fila('(alejados|farthest)');
        comp(ejes && /^0 · /.test(ejes) && ac && /A–B/.test(ac), `${T}: sin ejes de centros o sin distancias entre centros (${ejes} | ${ac})`);
        comp(await p.$$eval('#co-cuerpo svg text', l => l.filter(t => /^[ABCD]$/.test(t.textContent)).length) === 4, `${T}: «Medidas de control» no lleva las cruces A, B, C y D`);
        comp(await p.$$eval('#ob-vista svg text', l => l.filter(t => /^[ABCD]$/.test(t.textContent)).length) === 0, `${T}: 7.1.2: las cruces siguen en la vista de la obra`);
        const m = ac.match(/[\d.,]+/g).map(num); comp(Math.abs(Math.hypot(m[0], m[1]) - m[2]) < 0.11, `${T}: A–C no es la diagonal de A–B y A–D (${m})`);
      }
      // ---- 7 · Cinta entrelazada y zócalo con almenillas
      await clic('#ob-marco [data-v="lazo"]');
      comp(await p.$eval('#ob-marco [data-v="lazo"]', x => x.getAttribute('aria-pressed')) === 'true' && await p.$$eval('#ob-vista svg line', l => l.length) > 200, `${T}: la cinta entrelazada no se dibuja`);
      await foto('lazo');
      if (!suelto) {
        const antes = mos[1]; await clic('#ob-comp [data-v="zocalo"]');
        const alm = await fila('(almenillas|merlon)');
        comp(alm && /\d+ (almenas|merlons)/.test(alm) && await p.$$eval('#ob-vista svg path', l => l.filter(x => (x.getAttribute('d').match(/L/g) || []).length === 11).length) >= 2, `${T}: el zócalo no da sus almenillas (${alm})`);
        const tras = (await fila('^(El mosaico|The mosaic)')).match(/[\d.,]+/g).map(num)[1]; comp(tras <= antes + 1e-6, `${T}: con el zócalo el mosaico no cede sitio (${antes} → ${tras})`);
        await foto('zocalo'); await clic('#ob-comp [data-v="panel"]');
      }
      await clic('#ob-marco [data-v="cinta"]');
      // ---- 9 · Banda para rotular
      await clic('#ob-rot [data-v="abajo"]'); await p.fill('#ob-rottxt', 'Real Alcázar'); await p.waitForTimeout(250);
      const ban = await fila('^(Banda para rotular|Lettering band)'), ren = await fila('^(Renglones|Guidelines)');
      comp(ban && /× 3 cm/.test(ban) && ren && (ren.match(/ cm/g) || []).length === 4, `${T}: la banda no da sus medidas (${ban} | ${ren})`);
      comp(await p.$$eval('#ob-vista svg text', l => l.some(t => t.textContent === 'Real Alcázar')) && /55/.test(await p.textContent('#ro-txt')), `${T}: el rótulo o la pauta no salen`);
      await clic('#ob-pauta [data-v="recta"]'); comp(!/55/.test(await p.textContent('#ro-txt')), `${T}: la pauta recta no se explica`);
      await foto('rotulo'); await clic('#ob-pauta [data-v="inglesa"]'); await clic('#ob-rot [data-v="no"]');
      comp(await p.isHidden('#ro-op') && !(await fila('^(Banda para rotular|Lettering band)')), `${T}: al quitar la banda siguen sus medidas`);
      if (!suelto) {
        // ---- 8 · Otros formatos
        for (const f of ['cuadrado', 'tondo', 'octogono', 'arco', 'rombo', 'triangulo', 'hexagono', 'dodecagono', 'estrella8', 'apuntado', 'herradura']) {
          await clic(`#ob-forma [data-v="${f}"]`);
          const m = (await fila('^(El mosaico|The mosaic)')).match(/[\d.,]+/g).map(num), n = await p.$$eval('#ob-vista svg clipPath > *', l => l[0].tagName + ':' + (l[0].getAttribute('points') || '').split(' ').length);
          if (f === 'triangulo') comp(Math.abs(m[1] / m[0] - Math.sqrt(3) / 2) < 0.01, `${T} triángulo: no es equilátero (${m})`);
          else if (f === 'hexagono') comp(Math.abs(m[1] / m[0] - 2 / Math.sqrt(3)) < 0.01, `${T} hexágono: no es regular (${m})`);
          else if (f === 'apuntado' || f === 'herradura') comp(m[1] > m[0], `${T} ${f}: más ancho que alto (${m})`);
          else if (f === 'rombo') comp(m[0] > 2 && m[1] > 2, `${T} rombo: sin medidas (${m})`);
          else if (f !== 'arco') comp(Math.abs(m[0] - m[1]) < 0.11, `${T} ${f}: el mosaico no es tan ancho como alto (${m})`); else comp(m[1] > m[0] * 0.74, `${T} arco: demasiado bajo (${m})`);
          comp(f === 'cuadrado' ? /^rect/.test(n) : f === 'tondo' ? n === 'polygon:96' : f === 'octogono' ? n === 'polygon:8' : f === 'rombo' ? n === 'polygon:4' : f === 'triangulo' ? n === 'polygon:3' : f === 'hexagono' ? n === 'polygon:6' : f === 'dodecagono' ? n === 'polygon:12' : f === 'estrella8' ? n === 'polygon:16' : f === 'apuntado' ? n === 'polygon:51' : f === 'herradura' ? n === 'polygon:99' : n === 'polygon:51', `${T} ${f}: el recorte no tiene su forma (${n})`);
          if (!/^(cuadrado|arco|apuntado)$/.test(f)) comp(await p.$$eval('#co-cuerpo svg text', l => l.filter(t => /^[ABCD]$/.test(t.textContent)).length) === 0 && /(cada lado|each side)/.test(await p.textContent('#co-cuerpo')), `${T} ${f}: las medidas de control no son las de una forma sin esquinas`);
          if (f !== 'cuadrado') { comp(await fila(f === 'tondo' ? '^Tondo' : f === 'octogono' ? '^(Octógono|Octagon)' : f === 'rombo' ? '^(Rombo|Rhombus)' : f === 'triangulo' ? '^(Triángulo|Triangle)' : f === 'hexagono' ? '^(Hexágono|Hexagon)' : f === 'dodecagono' ? '^(Dodecágono|Dodecagon)' : f === 'estrella8' ? '^(Estrella de ocho|Eight-pointed star)' : f === 'apuntado' ? '^(Arco apuntado|Pointed arch)' : f === 'herradura' ? '^(Arco de herradura|Horseshoe arch)' : '^(Arco|Arch)'), `${T} ${f}: faltan sus medidas`); comp(await p.isHidden('#fo-recta') && await p.isHidden('#ob-rot'), `${T} ${f}: siguen el zócalo o la banda`); }
          comp((await p.textContent('#ob-pasos')).length > 50 && await p.isVisible('.ob-pared'), `${T} ${f}: sin pasos o sin pared`);
          await foto(f);
        }
        // con una cenefa pedida, las formas curvas ponen la cinta y lo dicen
        await clic('#ob-marco [data-v="sierra"]');
        comp(await p.$eval('#ob-marco [data-v="cinta"]', x => x.getAttribute('aria-pressed')) === 'true' && (await p.textContent('#ob-marco-txt')).length > 90, `${T}: el arco con cenefa no pasa a la cinta`);
        await clic('#ob-marco [data-v="cinta"]');
        // Calcar con el arco: la plantilla y los SVG de corte salen sin errores y con el borde curvo
        await p.goto(U + pg + '#e/' + id + '/papel'); await p.waitForTimeout(700);
        comp(await p.isVisible('#vista svg, #vista canvas, #vista'), `${T}: Calcar no abre con el arco`);
        const svg = await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /SVG/.test(x.textContent) && /(rotulador|pen|Cricut)/i.test(x.textContent)); return b ? b.textContent : null; });
        comp(!errores.length, `${T}: errores en Calcar con el arco: ${errores.slice(0, 2).join(' | ')}`);
        await p.goto(U + pg + '#e/' + id + '/proyecto'); await p.waitForTimeout(500);
        // díptico y tríptico
        await clic('#ob-forma [data-v="rect"]'); await clic('#ob-hojas [data-v="3"]');
        comp(await p.isVisible('#fo-hoja') && await p.$$eval('#pa-vista .ob-ventana', l => l.length) === 3 && /3/.test(await fila('^(Obra en varias|Work on several)')), `${T}: el tríptico no sale con tres cuadros`);
        await foto('triptico');
        await clic('#ob-corte [data-v="llenar"]'); const v1 = await p.$eval('#ob-vista svg', s => s.getAttribute('viewBox')); await clic('#ob-hoja [data-v="1"]'); const v2 = await p.$eval('#ob-vista svg', s => s.getAttribute('viewBox'));
        comp(v1 !== v2 && await p.$$eval('#pa-vista image.ob-cuadro', l => new Set(l.map(i => i.getAttribute('href'))).size) === 3 && /2/.test(await fila('^(Obra en varias|Work on several)')), `${T}: la segunda hoja no sigue donde acaba la primera (${v1} | ${v2})`);
        await clic('#ob-corte [data-v="simetrico"]'); await clic('#ob-hojas [data-v="1"]');
        comp(await p.isHidden('#fo-hoja') && !(await fila('^(Obra en varias|Work on several)')), `${T}: no se vuelve a una sola hoja`);
      }
      // ---- 2 · Prueba de valores: sin colores, el aviso (en Obra); con colores, las dos vistas, la escala y el veredicto
      await p.goto(U + pg + '#e/' + id + '/obra'); await p.waitForTimeout(600); await p.click('[data-pp="ver"]').catch(() => {});   // 3.41: en la pestaña «Verla»
      comp(!(await p.isVisible('#va-tarj')), `${T}: 6.3 · la prueba de valores ya no está en Terminar › Verla`);
      await p.goto(U + pg + '#e/' + id + '/colorear'); await p.waitForTimeout(900); await p.click('[data-pp="mas"]').catch(() => {});
      comp(await p.isVisible('#va-ver'), `${T}: Pintar › Más no ofrece la prueba de valores`);
      await clic('#va-ver');
      const V = await p.evaluate(() => { const im = [...document.querySelectorAll('.ob-valores img')], tx = im.map(i => decodeURIComponent(i.src)), hex = s => s.match(/#[0-9a-f]{6}\b/gi) || [], gr = c => c.slice(1, 3) === c.slice(3, 5) && c.slice(3, 5) === c.slice(5, 7);
        return { vistas: im.length, carga: im.every(i => i.complete && i.naturalWidth > 0), esc: [...document.querySelectorAll('.ob-escala li b')].map(x => +x.textContent), fin: !!document.querySelector('#ob-val-pares, #ob-val-bien'), gris: tx.length === 2 && hex(tx[1]).length > 5 && hex(tx[1]).every(gr) && !hex(tx[0]).every(gr), nodos: document.querySelectorAll('*').length }; });
      comp(V.vistas === 2 && V.carga && V.nodos < 30000 && V.esc.length >= 2 && V.esc.every((v, i) => !i || v <= V.esc[i - 1]) && V.fin && V.gris, `${T}: la prueba de valores no sale completa (${JSON.stringify(V)})`);
      await foto('valores');
      if (!es) { const f = await p.evaluate(() => INGLES ? [...INGLES.faltan] : ['sin INGLES']); comp(!f.filter(x => !/El Partal/.test(x)).length, `${T}: textos sin traducir: ${f.slice(0, 6).join(' | ')}`); }
      comp(!errores.length, `${T}: errores en la página: ${errores.slice(0, 3).join(' | ')}`);
    }
    await p.close();
  }
  // ---- El tondo en Calcar y en Obra: los SVG de corte, la numerada y la plantilla siguen el círculo (ningún punto fuera de él ni de su marco)
  {
    const fs = require('fs'), p = await b.newPage({ viewport: { width: 390, height: 844 }, locale: 'es-ES', acceptDownloads: true });
    const errores = []; p.on('pageerror', e => errores.push(e.message));
    await p.addInitScript(() => { if (!sessionStorage.getItem('ini')) { localStorage.clear(); localStorage.setItem('laceria-pref-v1', JSON.stringify({ idioma: 'es' })); sessionStorage.setItem('ini', '1'); localStorage.setItem('mosaicos-obra-todo', '1'); /* 6.3: los cuatro pasos de la obra, juntos */ } });
    await p.addInitScript(() => { const abrir = () => { if (/\/proyecto$/.test(location.hash)) document.querySelectorAll('#etapa details.plegable:not([open])').forEach(d => { d.open = true; }); }; document.addEventListener('DOMContentLoaded', () => new MutationObserver(abrir).observe(document.body, { childList: true, subtree: true })); });
    const bajar = async sel => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 10000 }).catch(() => null), p.click(sel)]); return d ? fs.readFileSync(await d.path(), 'utf8') : null; };
    const puntos = svg => [...svg.matchAll(/ d="([^"]+)"/g)].flatMap(m => [...m[1].matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map(q => [+q[1] / 10, +q[2] / 10]));
    const O = require('../src/patrones/obra-formas.js');
    for (const [pg, id, forma] of [['alicatados.html', 'felipe', 'tondo'], ['estrellas.html', 'kairuan', 'tondo'], ['alicatados.html', 'felipe', 'estrella8'], ['alicatados.html', 'lazo8', 'herradura']]) {
      const T = `${pg} ${id} · ${forma}`, ir = async et => { await p.goto(U + pg + '#e/' + id + '/' + et); await p.waitForTimeout(500); };
      await ir('proyecto'); await p.click('#plan [data-v="obra"]'); await p.waitForSelector('#fo-tarj', { timeout: 8000 }).catch(() => {});
      await p.click(`#ob-forma [data-v="${forma}"]`); await p.waitForTimeout(250);
      const L = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#ob-lista li')].map(l => [l.firstElementChild.textContent, l.lastElementChild.textContent])));
      const [hw, hh] = L['Hoja (ancho × alto)'].match(/[\d.,]+/g).map(num), [mw, mh] = L['El mosaico (ancho × alto)'].match(/[\d.,]+/g).map(num), r = mw / 2, piezas = await p.textContent('#ob-pasos');
      // 3.26 · Con otras formas: el polígono de la forma (el mosaico, centrado en la hoja: sin marcos que lo muevan) y, para ver si algo se sale, el mismo 0,65 cm más grande
      const Fo = forma === 'estrella8' ? O.estrella8(hw / 2, hh / 2, r) : forma === 'herradura' ? O.herradura(hw / 2, hh / 2, r, mh / 2) : null, Fg = Fo && O.crecer(Fo, 0.65), fueraDe = (x, y) => Fo ? !O.dentro(O.P(x, y), Fg) : Math.hypot(x - hw / 2, y - hh / 2) > r + 0.65;
      comp(/\d+ piezas? enteras? y \d+ cortadas?/.test(piezas), `${T}: no cuenta las piezas enteras y las cortadas`);
      await ir('papel'); await p.evaluate(() => { document.querySelectorAll('details.plegable').forEach(d => d.open = true); document.querySelectorAll('.pp-panel').forEach(d => { d.hidden = false; }); });   // 3.41: y todas las pestañas
      await p.evaluate(() => { const d = document.getElementById('pq-mas'); if (d) d.open = true; }).catch(() => {}); await p.click('#pq [data-v="mosaico"]'); await p.waitForTimeout(200);
      for (const [sel, nom, mas] of [['#svg-rot', 'rotulador', 0.65], ['#svg-las', 'láser · piezas', 0.65], ['#svg-cel', 'láser · celosía', 0.65]]) {
        const svg = await bajar(sel); comp(!!svg, `${T}: ${nom}: no se descarga`); if (!svg) continue;
        const P = puntos(svg), fuera = P.filter(([x, y]) => fueraDe(x, y)).length;
        comp(P.length > 20 && !fuera, `${T}: ${nom}: ${fuera} puntos fuera de la forma (radio ${r})`);
        if (!Fo) { const d = P.map(([x, y]) => Math.hypot(x - hw / 2, y - hh / 2)); comp(d.some(v => v > r - 0.6), `${T}: ${nom}: no llega al borde del tondo`);
          comp(P.filter(([x, y]) => Math.abs(x - hw / 2) > r * 0.8 && Math.abs(y - hh / 2) > r * 0.8).length === 0, `${T}: ${nom}: hay dibujo en las esquinas, fuera del círculo`); }
        else comp(P.some(([x, y]) => O.dentro(O.P(x, y), Fo) && !O.dentro(O.P(x, y), O.crecer(Fo, -0.6))), `${T}: ${nom}: no llega al borde de la forma`);
      }
      await ir('colorear'); await p.waitForTimeout(700); await ir('papel'); await p.evaluate(() => { document.querySelectorAll('details.plegable').forEach(d => d.open = true); document.querySelectorAll('.pp-panel').forEach(d => { d.hidden = false; }); });   // 3.41: y todas las pestañas
      await p.evaluate(() => { const d = document.getElementById('pq-mas'); if (d) d.open = true; }).catch(() => {}); await p.click('#pq [data-v="numerada"]'); await p.waitForTimeout(400);
      const N = await p.evaluate(() => { const sv = document.querySelector('#vista svg'), vb = sv.viewBox.baseVal; return { vw: vb.width, vh: vb.height, t: [...sv.querySelectorAll('text')].filter(t => /^\d+$/.test(t.textContent)).map(t => [+t.getAttribute('x'), +t.getAttribute('y')]) }; });
      const sc = (N.vw - 8) / hw, fn = N.t.filter(([x, y]) => Fo ? !O.dentro(O.P(x / sc, y / sc), Fo, 0.05) : Math.hypot(x / sc - hw / 2, y / sc - hh / 2) > r + 0.05).length;   // la vista lleva 4 de margen a cada lado
      comp(N.t.length > 3 && !fn, `${T}: la numerada lleva ${fn} números fuera del tondo (de ${N.t.length})`);
      await ir('obra'); await p.evaluate(() => document.querySelectorAll('.pp-panel').forEach(d => { d.hidden = false; })); const [d] = await Promise.all([p.waitForEvent('download', { timeout: 10000 }).catch(() => null), p.click('#ob-pdf')]);
      comp(d && /\.pdf$/.test(d.suggestedFilename()) && fs.statSync(await d.path()).size > 2000, `${T}: la plantilla de la obra no se descarga`);
      if (forma === 'tondo') comp(/redonda/.test(await p.textContent('#ob-pres-txt')), `${T}: no avisa de la ventana redonda del paspartú`);
      comp(!errores.length, `${T}: errores en la página: ${errores.slice(0, 3).join(' | ')}`);
    }
    await p.close();
  }
  // ---- Accesibilidad de las tarjetas nuevas: axe en claro y oscuro, 320 px sin desbordar y botones de 44 px
  {
    const fs = require('fs'), AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
    const p = await b.newPage({ viewport: { width: 320, height: 640 }, locale: 'es-ES' });
    // 3.34 · En «1 · Tu papel» lo avanzado va plegado: las pruebas lo abren para poder tocarlo
    await p.addInitScript(() => { const abrir = () => { if (/\/proyecto$/.test(location.hash)) document.querySelectorAll('#etapa details.plegable:not([open])').forEach(d => { d.open = true; }); }; document.addEventListener('DOMContentLoaded', () => new MutationObserver(abrir).observe(document.body, { childList: true, subtree: true })); });
    await p.addInitScript(() => { if (!sessionStorage.getItem('ini')) { localStorage.clear(); localStorage.setItem('laceria-pref-v1', JSON.stringify({ idioma: 'es' })); sessionStorage.setItem('ini', '1'); localStorage.setItem('mosaicos-obra-todo', '1'); /* 6.3: los cuatro pasos de la obra, juntos */ } });
    const axe = async donde => { await p.addScriptTag({ content: AXE }); for (const tema of ['claro', 'oscuro']) { await p.evaluate(t => { document.documentElement.dataset.tema = t; }, tema); await p.waitForTimeout(150);
      const r = await p.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] }).then(r => r.violations.map(v => v.id + ': ' + v.nodes.slice(0, 2).map(n => n.target.join(' ')).join(', ')))); comp(!r.length, `axe en ${donde} (${tema}): ${r.join(' | ')}`); } };
    const medir = async donde => { const m = await p.evaluate(() => ({ w: document.documentElement.scrollWidth, cortos: [...document.querySelectorAll('#fo-tarj button, #ro-tarj button, #pa-tarj button, #va-tarj button')].filter(b => b.checkVisibility() && (b.getBoundingClientRect().height < 43.5 || b.getBoundingClientRect().width < 43.5)).map(b => b.textContent) }));
      comp(m.w <= 320, `${donde}: a 320 px la página mide ${m.w} px`); comp(!m.cortos.length, `${donde}: botones de menos de 44 px: ${m.cortos.join(', ')}`); };
    const U2 = U + 'alicatados.html#e/felipe/';
    await p.goto(U2 + 'colorear'); await p.waitForTimeout(900);
    await p.goto(U2 + 'proyecto'); await p.waitForTimeout(500); await p.click('#plan [data-v="obra"]'); await p.waitForSelector('#fo-tarj');
    for (const s of ['#ob-marco [data-v="lazo"]', '#ob-comp [data-v="zocalo"]', '#ob-rot [data-v="abajo"]', '#ob-hojas [data-v="2"]', '#ob-cmp [data-v="A4"]']) { await p.click(s); await p.waitForTimeout(200); }
    await p.fill('#ob-rottxt', 'Sevilla'); await p.waitForTimeout(200);
    comp(await p.isVisible('.ob-valores') && await p.isVisible('.ob-escala'), 'Tu papel con colores: no sale la prueba de valores');
    { const n = await p.evaluate(() => document.querySelectorAll('*').length); comp(n < 30000, `Tu papel con la obra compuesta: la página tiene ${n} nodos (las vistas pequeñas han de ir como imágenes)`); }
    await medir('Tu papel con la obra compuesta'); await axe('Tu papel con la obra compuesta');
    await p.goto(U2 + 'colorear'); await p.waitForTimeout(900); await p.click('[data-pp="mas"]').catch(() => {}); await p.click('#va-ver'); await p.waitForTimeout(300); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300);   /* 6.7: al deslizar, el dibujo se encoge y las etapas pueden quedar a medias bajo la cabecera pegada (axe lo cuenta como solape) */ await medir('Pintar con la prueba de valores'); await axe('Pintar con la prueba de valores');
    await p.goto(U2 + 'obra'); await p.waitForTimeout(700); await medir('Obra'); await axe('6 · Obra');
    await p.close();
  }
  await b.close();
  console.log(`Obra compuesta: ${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
})();
