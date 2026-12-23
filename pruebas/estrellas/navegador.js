// Prueba en el navegador (Playwright + axe-core): todas las pantallas en claro y oscuro, móvil y ordenador,
// sin errores ni avisos de accesibilidad; recorre los pasos, pinta una pieza y prepara la plantilla en PDF.
// Uso: node pruebas/con-servidor.js pruebas/estrellas/navegador.js
// Desde la 3.1 Estrellas va con el motor común: aquí queda lo propio de Estrellas (libros, estrellas sueltas, mapa, dividir…);
// Teselar, Colorear el mosaico y En papel de las losetas se prueban con pruebas/estrellas/motor.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'); require('../abrir-plegables')(chromium);
require('../abrir-ajustar')(chromium);   // 7.1: lo plegado en «Ajustar», a la vista
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const URL0 = (process.env.BASE || 'http://127.0.0.1:8765/') + 'estrellas.html';
global.GEO = require('../../src/dibujo/geometria.js'); global.TRAZOS = require('../../src/estrellas/js/trazos.js');
global.TRAZOS2 = require('../../src/estrellas/js/trazos2.js');
const TODOS_N = require('../../src/estrellas/js/patrones.js').concat(require('../../src/estrellas/js/losetas.js'));
const IDS = TODOS_N.map(p => p.id), LOS_IDS = TODOS_N.filter(p => p.libro === 2 && p.marco !== 'circulo').map(p => p.id);
const PATRONES_LUGAR = Object.fromEntries(TODOS_N.map(p => [p.id, p.lugar]));
let ok = 0, mal = 0; const fallo = m => { mal++; console.log('✗ ' + m); };
async function axe(p, donde) {
  await p.evaluate(() => scrollTo(0, 0));   // 3.40: target-size depende de qué tapa lo pegado arriba; se mira siempre desde arriba
  await p.addScriptTag({ content: AXE });
  const r = await p.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }).then(r => r.violations.map(v => v.id + ' (' + v.nodes.length + '): ' + v.nodes.slice(0, 2).map(n => n.target.join(' ')).join(', '))));
  if (r.length) fallo(`axe en ${donde}: ${r.join(' | ')}`); else ok++;
}
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  for (const [w, h, nombre] of [[390, 844, 'móvil'], [1280, 800, 'ordenador']]) for (const tema of ['light', 'dark']) {
    const ctx = await b.newContext({ locale: 'es-ES', viewport: { width: w, height: h }, colorScheme: tema, hasTouch: w < 700, isMobile: w < 700 });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(URL0 + '#inicio'); await p.waitForTimeout(300);
    await axe(p, `inicio (${nombre}, ${tema})`);
    // 2.1.1: todas las letras de nombres y lugares (ş, ğ, ʿ…) las tienen la Cormorant y la Inter de la app (antes la ş y la ğ salían con otra letra)
    if (tema === 'light' && w < 700) {
      const r = await p.evaluate(async () => {
        const texto = [...new Set(PATS.map(x => [x.nombre, x.lugar, x.ciudad].join('')).join(''))].join(''), mal = [];
        for (const fam of ['600 32px "Alegreya"', '500 16px "Alegreya Sans"']) { await document.fonts.load(fam, texto); if (!document.fonts.check(fam, texto)) mal.push(fam); }
        const faces = [...document.fonts].filter(f => f.status === 'loaded' && /latin-ext|0?100-/i.test(f.unicodeRange)).length;
        return { mal, faces };
      });
      if (r.mal.length || r.faces < 2) fallo(`faltan letras en los tipos de la app: ${r.mal.join(', ')} (${r.faces} tipos latin-ext cargados)`); else ok++;
    }
    // Selector de libro: el segundo libro enseña sus doce patrones; se recuerda
    await p.click('[data-libro="2"]'); await p.waitForTimeout(150);
    const nl = await p.evaluate(() => document.querySelectorAll('.galeria .tarjeta').length);
    if (nl !== TODOS_N.filter(p => p.libro === 2).length) fallo(`inicio: el segundo libro enseña ${nl} patrones`); else ok++;
    await axe(p, `inicio, segundo libro (${nombre}, ${tema})`);
    await p.click('[data-libro="1"]'); await p.waitForTimeout(100);
    if (await p.evaluate(() => document.querySelectorAll('.galeria .tarjeta').length) !== 7) fallo('inicio: el primer libro no enseña las siete estrellas'); else ok++;
    await p.click('#btn-ajustes'); await p.waitForTimeout(250); await axe(p, `ajustes (${nombre}, ${tema})`); await p.keyboard.press('Escape');
    for (const id of IDS) for (const et of LOS_IDS.includes(id) ? ['proyecto', 'trazar', 'teselar'] : ['proyecto', 'trazar', 'colorear', 'papel']) {
      await p.goto(URL0 + `#e/${id}/${et}`); await p.waitForTimeout(150);
      if (tema === 'light' || id === 'fez') await axe(p, `${id}/${et} (${nombre}, ${tema})`);
      if (et === 'trazar' && tema === 'light') {
        const los = LOS_IDS.includes(id);
        if (los) {
          // Objetivo: el mosaico (la loseta repetida con el borde de cada pieza a rayas)
          const nb = await p.$$eval('#dib .borde', x => x.length);
          if (nb < 4) fallo(`${id}: el objetivo no enseña el mosaico (${nb} piezas)`); else ok++;
        }
        await p.click('#sig');
        const nd = await p.evaluate(i => (PATS.find(x => x.id === i).division || []).length, id);
        if (nd) {
          const dv = await p.evaluate(i => PATS.find(x => x.id === i).div, id), bt = await p.textContent('#como-div');
          if (!bt.includes({ 8: 'ocho', 10: 'diez', 12: 'doce' }[dv] + ' partes')) fallo(`${id}: el botón de dividir no dice en cuántas partes (${bt.trim()})`); else ok++;   // 2.4: las de ocho partes decían «diez»
          await p.click('#como-div'); await p.waitForTimeout(900); await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(250);   // 7.0: que acabe el desplazamiento suave al paso y se mire desde arriba
          await axe(p, `${id}/dividir (${nombre})`);
          for (let k = 0; k < nd; k++) await p.click('#sig');
          if (!/^Paso 1$/.test((await p.textContent('#paso-t')).trim())) fallo(`${id}: al acabar «Cómo dividir» no vuelve al paso 1`); else ok++;
        } else if (!(await p.isHidden('#como-div'))) fallo(`${id}: sale «Cómo dividir» sin división`); else ok++;
        await p.click('#ant');
        const n = await p.evaluate(i => PATS.find(x => x.id === i).pasos.length, id);
        for (let k = 0; k < n; k++) await p.click('#sig');
        const t = await p.textContent('#paso-t'), s = await p.textContent('#sig');
        if (!/Terminado/.test(t) || !(LOS_IDS.includes(id) ? /repetir la pieza/ : /calcar/).test(s)) fallo(`${id}: al final de Trazar no sale «Terminado» y el siguiente destino (${s})`); else ok++;
        // 3.69 · «¿Cómo la quieres terminar?» en El objetivo: con lazo, dos pasos más (dar ancho y entrelazar)
        if (await p.evaluate(i => !!PATS.find(q => q.id === i).cintaTrazado, id) && tema === 'light') {
          for (let k = 0; k < n; k++) await p.click('#ant');
          // 6.0 · Se elige en «1 · Empezar»; en El objetivo solo se recuerda (y se dice dónde cambiarlo)
          if (!(await p.isHidden('#acabado-sel')) || !/Se cambia en «1 · Empezar»/.test(await p.textContent('#acabado-nota'))) fallo(`${id}: El objetivo no recuerda el acabado ni dice que se cambia en Empezar`); else ok++;
          await p.goto(URL0 + `#e/${id}/proyecto`); await p.waitForTimeout(300); await p.click('#acabado-ops [data-acabado="lazo"]'); await p.goto(URL0 + `#e/${id}/trazar`); await p.waitForTimeout(300);
          const lazo = await p.locator('#dib .cinta-cruces line').count();
          if ((await p.textContent('#paso-n')).trim() !== `${n + 2} pasos` || !lazo || (id === 'fez' && lazo !== 192)) fallo(`${id}: con lazo, El objetivo no enseña la cinta o no suma dos pasos`); else ok++;
          for (let k = 0; k <= n; k++) await p.click('#sig');
          if (!/Dar ancho/.test(await p.textContent('#paso-t')) || await p.isHidden('#ancho-cinta') || await p.locator('#dib .cinta-cruces polyline').count() < 1) fallo(`${id}: falta el paso «Dar ancho»`); else ok++;
          if (id === 'fez' && await p.locator('#dib .cinta-cruces polyline').count() !== 18) fallo('Fez: faltan los ejes de las cintas'); else ok++;
          await p.locator('#ancho-cinta-r').press('End');
          await p.click('#sig');
          const t2 = await p.textContent('#paso-t'), s2 = await p.textContent('#sig');
          if (!/Terminado/.test(t2) || !(LOS_IDS.includes(id) ? /repetir la pieza/ : /calcar/).test(s2) || await p.locator('#dib .cinta-cruces line').count() !== lazo) fallo(`${id}: el paso de entrelazar no termina el dibujo (${t2})`); else ok++;
          if (await p.locator('#dib .cinta-ejes g').first().getAttribute('stroke-width') !== (0.04 * await p.evaluate(i => { const q = PATS.find(x => x.id === i); return q.rep ? q.vistaRep / 1.17 : 1; }, id)).toFixed(4)) fallo(`${id}: el ancho no pasa de los ejes al entrelazado`); else ok++;
          if (id === 'fez') await axe(p, `Fez/entrelazado (${nombre})`);
          // 3.71 · Pintar con lazo: piezas de colores y, encima, la cinta entrelazada con su color y su contorno
          await p.goto(URL0 + `#e/${id}/colorear`); await p.waitForTimeout(150);
          if (await p.locator('#dib .lazo-pintado .cinta-cruces line').count() !== lazo || await p.locator('#cc-rib').count() !== 1 || await p.locator('#cc-out').count() !== 1 || !await p.locator('#dib path.cara').count()) fallo(`${id}: Pintar con lazo no enseña piezas, cinta y colores de la cinta`); else ok++;
          await p.locator('#cc-rib').evaluate(e => { e.value = '#c0392b'; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); });
          await p.waitForTimeout(80);
          if (!(await p.locator('#dib .lazo-pintado').getAttribute('style') || '').includes('#c0392b')) fallo(`${id}: el color de la cinta no cambia en Pintar`); else ok++;
          if (id === 'fez') await axe(p, `Fez/Pintar con lazo (${nombre})`);
          await p.goto(URL0 + `#e/${id}/proyecto`); await p.waitForTimeout(150);
          await p.click('#acabado-ops [data-acabado="alicatado"]');
          await p.goto(URL0 + `#e/${id}/trazar`); await p.waitForTimeout(150);
          for (let k = 0; k < n + 2 && await p.isEnabled('#ant'); k++) await p.click('#ant');   // con alicatado, el trazado vuelve a tener n pasos
          if ((await p.textContent('#paso-n')).trim() !== `${n} pasos`) fallo(`${id}: al volver a alicatado no quita los pasos del lazo`); else ok++;
        }
      }
      if (et === 'trazar' && tema === 'light') {
        const h = await p.getAttribute('.ficha a.mapa', 'href');
        if (!h || !h.startsWith('https://www.google.com/maps/search/?api=1&query=') || !decodeURIComponent(h).includes(PATRONES_LUGAR[id])) fallo(`${id}: falta el enlace a Google Maps del lugar (${h})`); else ok++;
      }
      // 2.5 · Kit de dibujo: zoom en Trazar, Teselar y Colorear (botones +, − y «Tamaño normal»)
      if (tema === 'light' && (id === IDS[0] || id === LOS_IDS[0]) && et !== 'papel' && et !== 'proyecto') {
        await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(300); await p.evaluate(() => { const e = document.querySelector('.lienzo.encogido .enc-b'); if (e) e.click(); }); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('#lz [data-z="mas"]').click());   /* 7.0: el dibujo sin encoger, con su botón; el toque, sin desplazar la página */ await p.waitForTimeout(50);   // 6.7: con el dibujo sin encoger await p.waitForTimeout(50);
        const z1 = await p.evaluate(() => ({ a: document.getElementById('lz').classList.contains('ampliado'), t: getComputedStyle(document.getElementById('dib')).transform, n: !document.querySelector('#lz [data-z="normal"]').hidden }));
        await p.click('#lz [data-z="normal"]'); await p.waitForTimeout(50);
        const z2 = await p.evaluate(() => ({ a: document.getElementById('lz').classList.contains('ampliado'), t: getComputedStyle(document.getElementById('dib')).transform }));
        if (!(z1.a && z1.n && z1.t !== 'none' && !z2.a && z2.t === 'none')) fallo(`${id}/${et}: el zoom no amplía o no vuelve al tamaño normal (${JSON.stringify([z1, z2])})`); else ok++;
        if (et === 'trazar' && (await p.$$('#fila-enc')).length !== 1) fallo(`${id}: falta «Mantener la pantalla encendida»`); else if (et === 'trazar') ok++;
      }
      if (et === 'colorear' && tema === 'light') {
        await p.click('#borrar'); await p.waitForTimeout(50); /* 3.17: Pintar empieza con colores; se borran para ver que el toque pinta */
        const antes = await p.getAttribute('#dib path.cara', 'fill');
        await p.evaluate(() => { const c = document.querySelector('#dib path.cara'); c.dispatchEvent(new MouseEvent('click', { bubbles: true })); const f = (c.getAttribute('fill') || '').toLowerCase(), o = [...document.querySelectorAll('#bandeja-c [data-c]')].find(x => x.dataset.c.toLowerCase() !== f); if (o) o.click(); });   // 6.3: el toque abre la bandeja y se elige el color
        const despues = await p.getAttribute('#dib path.cara', 'fill');
        if (antes === despues) fallo(`${id}: al tocar una pieza no se pinta`); else ok++;
        await p.evaluate(() => { const e = document.querySelector('.lienzo.encogido .enc-b'); if (e) e.click(); }); await p.waitForTimeout(300); /* 7.0: el dibujo encogido esconde sus botones; «Agrandar el dibujo» los devuelve */ await p.click('#desh'); if (await p.getAttribute('#dib path.cara', 'fill') !== antes) fallo(`${id}: Deshacer no devuelve el color`); else ok++;
        // 1.3: tocar una paleta pinta toda la estrella; con una carta, todo pasa a sus pinturas
        await p.evaluate(() => { const d = document.getElementById('mas-pal'); if (d) d.open = true; }); await p.click('#paletas button[data-p="1"]');
        const r = await p.evaluate(() => { const f = [...document.querySelectorAll('#dib path.cara')].map(x => x.getAttribute('fill')); return { sin: f.filter(x => x === '#fffdf8').length, n: new Set(f).size }; });
        if (r.sin || r.n < 2) fallo(`${id}: la paleta no pinta toda la estrella (${r.sin} sin pintar, ${r.n} colores)`); else ok++;
        // 2.1: volver a tocar la paleta (o «Cambiar los colores de sitio») cambia de sitio los mismos colores
        {
          const fills = () => p.evaluate(() => [...document.querySelectorAll('#dib path.cara')].map(x => x.getAttribute('fill')).join());
          const f0 = await fills(); await p.click('#paletas button[data-p="1"]'); const f1 = await fills();
          await p.click('#girar'); const f2 = await fills();
          const fuera = await p.evaluate(() => { const P = new Set(['#f7f5ef', '#1f3f95', '#2a9da0', '#b8322a', '#2f7a4a']); return [...document.querySelectorAll('#dib path.cara')].filter(x => !P.has(x.getAttribute('fill'))).length; });
          const grupos = await p.evaluate(id => CARAS.calcular(PATS.find(x => x.id === id)).ngrupos, id);
          if (grupos > 1 && (f0 === f1 || f1 === f2 || fuera)) fallo(`${id}: volver a tocar la paleta no cambia los colores de sitio (${fuera} fuera de la paleta)`); else ok++;
        }
        await p.click('#cartas button[data-cv="vg"]');
        const c = await p.evaluate(() => { const V = new Set(CARTAS.vg.colores.map(x => x[3])), f = [...document.querySelectorAll('#dib path.cara')].map(x => x.getAttribute('fill')); return { fuera: f.filter(x => !V.has(x)).length, lista: document.querySelectorAll('#lista-pint li b').length, pincel: document.querySelectorAll('#muestras button').length }; });
        if (c.fuera || !c.lista || c.pincel !== 60) fallo(`${id}: la carta Van Gogh no se aplica (${c.fuera} colores fuera, ${c.lista} en la lista, ${c.pincel} en el pincel)`); else ok++;
        if (id === IDS[0]) await axe(p, `${id}/colorear con la carta (${nombre})`);
        // 2.5 · Kit de dibujo: paletas en tres grupos, «Lista de la compra» y sin «Otro color» (descartado en Estrellas)
        const kd = await p.evaluate(() => ({ g: new Set([...document.querySelectorAll('#paletas .grupo-pal')].map(x => x.textContent)).size, t: [...document.querySelectorAll('#paletas button')].every(b => b.querySelectorAll('.pal-tira i').length >= (/(blanco y negro|Almohade|Pedro I|Kashan|Meriní)/.test(b.textContent) ? 2 : 4)), compra: !!document.getElementById('compra') && !document.getElementById('compra').disabled, otro: !!document.getElementById('otro') }));
        if (kd.g !== 5 ||   /* 3.36: cuatro grupos, con «De una sola pintura»; 3.42: cinco, con «De época» */ !kd.t || !kd.compra || kd.otro) fallo(`${id}: colorear del kit (${JSON.stringify(kd)})`); else ok++;
        await p.click('#cartas button[data-cv=""]');
        await p.click('#borrar');
      }
      if (et === 'papel' && tema === 'light' && nombre === 'ordenador' && id === 'fez') {
        // En A3 sale la plantilla en hojas A4, con varias páginas; en A4, no
        await p.goto(URL0 + `#e/${id}/proyecto`); await p.waitForTimeout(100); await p.click('#pp button[data-v="A3"]'); await p.goto(URL0 + `#e/${id}/papel`); await p.waitForTimeout(100); await p.evaluate(() => { const d = document.getElementById('pq-mas'); if (d) d.open = true; }).catch(() => {}); await p.click('#pq button[data-v="lapiz"]');
        if (await p.isHidden('#pdf-a4')) fallo('fez: en A3 no sale «En hojas A4»'); else ok++;
        const pags = await p.evaluate(() => new Promise(ok => { const o = URL.createObjectURL; URL.createObjectURL = b => { b.text().then(t => ok((t.match(/\/Type \/Page /g) || []).length)); URL.createObjectURL = o; return o.call(URL, b); }; document.getElementById('pdf-a4').click(); }));
        if (pags < 2) fallo(`fez: la plantilla en hojas A4 tiene ${pags} páginas`); else ok++;
        await p.goto(URL0 + `#e/${id}/proyecto`); await p.waitForTimeout(100); await p.click('#pp button[data-v="A4"]'); await p.goto(URL0 + `#e/${id}/papel`); await p.waitForTimeout(100); 
        if (!(await p.isHidden('#pdf-a4'))) fallo('fez: en A4 sale «En hojas A4»'); else ok++;
        const r = await p.textContent('#lista');
        if (!/Radio de la circunferencia de partida/.test(r) || !/Paso \d+: abertura del compás/.test(r)) fallo(`fez: faltan medidas en «En papel» (${r.slice(0, 80)})`); else ok++;
        await p.evaluate(() => { const d = document.getElementById('pq-mas'); if (d) d.open = true; }).catch(() => {}); await p.click('#pq [data-v="cinta"]');
        if (await p.locator('#ancho-cinta-r').inputValue() !== '4' || await p.locator('#vista .cinta-cruces line').count() !== 192) fallo('Fez: Calcar no recupera el ancho y la vista de cinta'); else ok++;
        for (const [boton, nombre, esperado] of [['pdf', 'estrella-fez-cinta-A4.pdf', /3,09 mm/], ['pdf-pr', 'practica-fez-cinta.pdf', /Intento 3/]]) {
          const [descarga] = await Promise.all([p.waitForEvent('download'), p.click('#' + boton)]);
          const pdf = fs.readFileSync(await descarga.path(), 'latin1');
          if (descarga.suggestedFilename() !== nombre || !esperado.test(pdf) || !/ h W n/.test(pdf)) fallo(`Fez: ${boton} no descarga la cinta elegida`); else ok++;
        }
      }
      if (et === 'papel' && tema === 'light' && nombre === 'ordenador') {
        const tam = await p.evaluate(() => new Promise(ok => { const o = URL.createObjectURL; URL.createObjectURL = b => { ok(b.size); URL.createObjectURL = o; return o.call(URL, b); }; document.getElementById('pdf').click(); }));
        if (!(tam > 500)) fallo(`${id}: la plantilla en PDF sale vacía`); else ok++;
      }
    }
    if (errs.length) fallo(`errores en la consola (${nombre}, ${tema}): ${errs.slice(0, 3).join(' | ')}`); else ok++;
    await ctx.close();
  }
  await b.close();
  console.log(`Navegador: ${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
})();
