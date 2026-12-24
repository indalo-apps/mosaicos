// Prueba de la app unificada (3.0): las tres páginas (Alcázar y Alhambra, Estrellas, Rosetas) son una sola app.
// - misma versión en las tres páginas y en la caché del service worker
// - todo lo que piden las páginas (letras, iconos) está en la caché de instalación
// - la portada lleva a Estrellas y a Rosetas, y desde ellas «‹ Mosaicos» vuelve a la portada
// - sin conexión, cada página sale con su propio contenido (una no pisa a otra en la caché)
// Uso: node pruebas/con-servidor.js pruebas/colecciones.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'); require('./abrir-plegables')(chromium);
require('./abrir-ajustar')(chromium);   // 7.1: lo plegado en «Ajustar», a la vista
const RAIZ = path.join(__dirname, '..'), URL0 = (process.env.BASE_L || 'http://localhost:8765/');
const PAGINAS = { 'index.html': 'Mosaicos', 'estrellas.html': 'Estrellas', 'rosetas.html': 'Rosetas', 'alicatados.html': 'Alicatados' };
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
async function axe0(p, donde) { await p.addScriptTag({ content: AXE }); const r = await p.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] }).then(r => r.violations.map(v => v.id + ': ' + v.nodes.slice(0, 2).map(n => n.target.join(' ')).join(', ')))); comprobar(!r.length, `axe en ${donde}: ${r.join(' | ')}`); }
let ok = 0, mal = 0; const fallo = m => { mal++; console.log('✗ ' + m); }, comprobar = (c, m) => c ? ok++ : fallo(m);
const leer = f => fs.readFileSync(path.join(RAIZ, f), 'utf8');

// Sin navegador: versión, caché y archivos
const sw = leer('sw.js'), cache = (sw.match(/const CACHE = "mosaicos-([^"]+)"/) || [])[1];
comprobar(cache, 'sw.js sin CACHE');
const precache = eval('[' + sw.match(/const PAGINAS = \[([^\]]*)\]/)[1] + ']').concat(eval('[' + sw.match(/const PRECACHE = \["\.\/", \.\.\.PAGINAS, (?:\.\.\.COMUN, )?([^\]]*)\]/)[1] + ']')).concat(eval('[' + ((sw.match(/const FIJOS = \[([^\]]*)\]/) || [])[1] || '') + ']'));   // 3.42: …COMUN, el código común (lo mira pruebas/cabeceras.js); 4.0: y la caché fija (letras, miniaturas, iconos)
for (const pag of Object.keys(PAGINAS)) {
  const h = leer(pag), v = (h.match(/<meta name="app-version" content="([^"]+)">/) || [])[1];
  comprobar(v === cache, `${pag}: versión ${v} y caché ${cache} distintas`);
  comprobar(/<link rel="manifest" href="manifest\.webmanifest">/.test(h), `${pag}: no enlaza el manifiesto de Mosaicos`);
  comprobar(/<meta name="apple-mobile-web-app-title" content="Mosaicos">/.test(h), `${pag}: el nombre en la pantalla de inicio no es Mosaicos`);
  comprobar(precache.includes(pag), `${pag} no está en la caché de instalación`);
  for (const f of new Set((h.match(/fonts\/[\w.-]+\.woff2/g) || []))) {
    comprobar(fs.existsSync(path.join(RAIZ, f)), `${pag}: falta ${f}`);
    comprobar(precache.includes(f), `${pag}: ${f} no está en la caché de instalación`);
  }
  for (const f of new Set((h.match(/url\(([\w-]+\.svg)\)/g) || []).map(x => x.slice(4, -1)))) {
    comprobar(fs.existsSync(path.join(RAIZ, f)) && precache.includes(f), `${pag}: ${f} falta o no está en la caché`);
  }
}
for (const f of precache.filter(f => f !== './')) comprobar(fs.existsSync(path.join(RAIZ, f)), `La caché pide ${f}, que no existe`);

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'es-ES' });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  // Portada → Estrellas → ‹ Mosaicos → Rosetas → ‹ Mosaicos
  for (const [pag, nombre] of [['estrellas.html', 'Estrellas'], ['rosetas.html', 'Rosetas']]) {
    await p.goto(URL0 + '#inicio'); await p.waitForTimeout(400);
    const enl = p.locator(`#v-inicio a.monu[href="${pag}"]`);
    comprobar(await enl.count() === 1 && await enl.isVisible(), `La portada no lleva a ${nombre}`);
    await enl.click(); await p.waitForURL('**/' + pag + '**'); await p.waitForTimeout(400);
    comprobar((await p.title()).startsWith(nombre), `${pag}: título ${await p.title()}`);
    const col = p.locator('#a-col');
    comprobar(await col.isVisible(), `${pag}: no se ve «‹ Mosaicos» en el inicio`);
    const alto = await col.evaluate(e => e.getBoundingClientRect().height);
    comprobar(alto >= 43.5, `${pag}: «‹ Mosaicos» mide ${alto} px de alto`);
    // Dentro de un patrón se ve «‹ Inicio» de la colección y no «‹ Mosaicos»
    const id = await p.evaluate(() => PATRONES[0].id);
    await p.goto(URL0 + pag + `#e/${id}/trazar`); await p.waitForTimeout(300);
    comprobar(!(await col.isVisible()) && await p.locator('#volver').isVisible(), `${pag}: dentro de un patrón sale «‹ Mosaicos» o falta «‹ Inicio»`);
    await p.goto(URL0 + pag + '#inicio'); await p.waitForTimeout(300);
    await col.click(); await p.waitForTimeout(500);
    comprobar(new URL(p.url()).pathname === '/' && await p.locator('#v-inicio').isVisible(), `${pag}: «‹ Mosaicos» no vuelve a la portada (${p.url()})`);
  }
  // 3.1 · Estrellas con el motor común: los colores guardados de una loseta (piezas partidas por el borde de la loseta)
  // pasan a las figuras enteras, y lo viejo se guarda aparte; columnas × filas de Teselar también
  await p.goto(URL0 + 'estrellas.html#inicio'); await p.waitForTimeout(300);
  const nV = await p.evaluate(() => CARAS1.calcular(PATS.find(x => x.id === 'kairuan').viejo).caras.length);
  await p.goto(URL0 + '#inicio'); await p.waitForTimeout(200);   // otra página: Estrellas no está abierta y no pisa lo guardado
  await p.evaluate(n => { const col = {}; for (let i = 0; i < n; i++) col[i] = i % 2 ? '#123456' : '#abcdef'; localStorage.setItem('estrellas-v1', JSON.stringify({ p: { kairuan: { paso: 0, colores: col, lineas: 'tinta', tes: { c: 4, r: 2 } } } })); }, nV);
  await p.goto(URL0 + 'estrellas.html#e/kairuan/colorear'); await p.waitForTimeout(500);
  const mig = await p.evaluate(() => { const st = JSON.parse(localStorage.getItem('estrellas-v1')).p.kairuan, f = [...document.querySelectorAll('#dib path.cara')].map(x => x.getAttribute('fill')); return { v2: st.carasV2, viejos: Object.keys(st.coloresV1 || {}).length, nuevos: Object.keys(st.colores).length, n: CARAS.calcular(PATS.find(x => x.id === 'kairuan')).caras.length, pint: f.filter(x => x === '#123456' || x === '#abcdef').length, c: st.tsC, r: st.tsF }; });
  comprobar(mig.v2 && mig.viejos > 0 && mig.nuevos === mig.n && mig.pint > 0 && mig.c === 4 && mig.r === 2, `Estrellas: los colores viejos de la loseta no pasan a las figuras (${JSON.stringify(mig)})`);
  await p.evaluate(() => localStorage.removeItem('estrellas-v1'));
  // 3.2 · Un solo «Seguir donde lo dejaste» y «Mis dibujos»: lo último de Estrellas o Rosetas sale en la portada de Mosaicos
  await p.evaluate(() => localStorage.clear());
  await p.goto(URL0 + 'rosetas.html#e/malaga/colorear'); await p.waitForSelector('#dib path.cara', { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(400);   // 3.42: el código común va aparte (en la prueba, sin caché)
  await p.evaluate(() => { const c = document.querySelector('#dib path.cara'); c.dispatchEvent(new MouseEvent('click', { bubbles: true })); const f = (c.getAttribute('fill') || '').toLowerCase(), o = [...document.querySelectorAll('#bandeja-c [data-c]')].find(x => x.dataset.c.toLowerCase() !== f); if (o) o.click(); }); await p.waitForTimeout(100);   /* 6.3: el toque abre la bandeja y se elige el color */
  await p.goto(URL0 + '#inicio'); await p.waitForTimeout(400);
  const sg = await p.evaluate(() => { const a = document.getElementById('seguir'); return { v: !a.hidden, h: a.getAttribute('href'), t: a.textContent }; });
  comprobar(sg.v && sg.h === 'rosetas.html#e/malaga/colorear' && /Seis de la Alcazaba de Málaga/.test(sg.t) && /Rosetas/.test(sg.t), `Portada: «Seguir donde lo dejaste» no lleva a Rosetas (${JSON.stringify(sg)})`);
  await p.goto(URL0 + '#mis'); await p.waitForTimeout(300);
  const ms = await p.evaluate(() => [...document.querySelectorAll('#lista-mis a')].map(a => a.getAttribute('href')));
  comprobar(/rosetas\.html#e\/malaga\//.test(ms), `Mis dibujos no enseña lo coloreado en Rosetas (${ms})`);
  await axe0(p, 'Mis dibujos con Rosetas');
  // Al abrir después un alicatado, la portada vuelve a seguir con él
  await p.goto(URL0 + '#a/lazo8/trazado'); await p.waitForTimeout(1500); await p.goto(URL0 + '#inicio'); await p.waitForTimeout(300);
  comprobar(/^(#a\/|alicatados\.html#e\/)/.test(await p.getAttribute('#seguir', 'href')), 'Portada: después de un alicatado, «Seguir» no vuelve a él');
  await p.evaluate(() => localStorage.clear());
  // 3.13 · El aviso de novedades sale una sola vez por versión en toda la app (antes salía en cada página)
  {
    const nov = () => p.evaluate(() => !document.getElementById('dlg-novedades').hidden);
    await p.goto(URL0 + '#inicio'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('laceria-version', '"3.0"'); localStorage.setItem('estrellas-version', '"2.5"'); });
    await p.reload(); await p.waitForTimeout(1100);
    comprobar(await nov(), 'Novedades: no salen en la portada al llegar una versión nueva');
    for (const pag of ['estrellas.html', 'rosetas.html', 'alicatados.html']) {
      await p.goto(URL0 + pag); await p.waitForTimeout(1100);
      comprobar(!(await nov()), `Novedades: vuelven a salir al entrar en ${pag}`);
    }
    await p.evaluate(() => { localStorage.clear(); localStorage.setItem('rosetas-version', '"3.0"'); });
    await p.goto(URL0 + 'rosetas.html'); await p.waitForTimeout(1100);
    comprobar(await nov(), 'Novedades: no salen si la versión vista era la de Rosetas');
    await p.goto(URL0 + '#inicio'); await p.waitForTimeout(1100);
    comprobar(!(await nov()), 'Novedades: vuelven a salir en la portada después de Rosetas');
    const lista = await p.evaluate(() => NOV.cargar().then(() => NOV.lista(false).length));
    comprobar(lista > 50, 'Novedades: la lista común está incompleta');
    // Una sola lista y «Contacto» siempre a Mosaicos
    for (const f of ['src/js/ajustes.js', 'src/patrones/ajustes.js']) {
      const t = leer(f);
      comprobar(!/\["\d+\.\d+",\[/.test(t), `${f}: lleva su propia lista de novedades`);
      comprobar(!/store\.(get|set)\('[a-z]+-version'/.test(t), `${f}: apunta la versión vista con su propia clave`);
      comprobar(!/indalo-apps\/(estrellas|rosetas)\/issues/.test(t), `${f}: «Contacto» no lleva a Mosaicos`);
    }
    // Los alicatados del motor común también en «Mis dibujos» y en «Seguir donde lo dejaste»
    await p.evaluate(() => localStorage.clear());
    await p.goto(URL0 + 'alicatados.html#e/zaguan/colorear'); await p.waitForSelector('#dib path.cara', { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(500);
    await p.evaluate(() => { const c = document.querySelector('#dib path.cara'); c.dispatchEvent(new MouseEvent('click', { bubbles: true })); const f = (c.getAttribute('fill') || '').toLowerCase(), o = [...document.querySelectorAll('#bandeja-c [data-c]')].find(x => x.dataset.c.toLowerCase() !== f); if (o) o.click(); }); await p.waitForTimeout(100);   /* 6.3: el toque abre la bandeja y se elige el color */
    await p.goto(URL0 + '#inicio'); await p.waitForTimeout(400);
    const sa = await p.evaluate(() => { const a = document.getElementById('seguir'); return { v: !a.hidden, h: a.getAttribute('href'), i: (a.querySelector('img') || {}).src || '' }; });
    comprobar(sa.v && sa.h === 'alicatados.html#e/zaguan/colorear' && /icon\.svg$/.test(sa.i), `Portada: «Seguir» no lleva a los alicatados nuevos (${JSON.stringify(sa)})`);
    await p.goto(URL0 + '#mis'); await p.waitForTimeout(300);
    const ma = await p.evaluate(() => [...document.querySelectorAll('#lista-mis a')].map(a => a.getAttribute('href') + ' ' + a.textContent));
    comprobar(ma.some(x => x.startsWith('alicatados.html#e/zaguan/') && /Alicatados/.test(x)), `Mis dibujos no enseña lo coloreado en los alicatados nuevos (${ma})`);
    await p.evaluate(() => localStorage.clear());
  }
  // 3.14 · Colores de Mosaicos en los alicatados nuevos, color de la cinta, cintas de varios colores, grises en la numerada, láser y lámina
  {
    await p.goto(URL0 + '#inicio');
    await p.evaluate(() => { localStorage.clear(); localStorage.setItem('laceria-estado-v2', JSON.stringify({ p: { zaguan: { cols: ['#112233', '#445566', '#778899', '#aabbcc', '#ddeeff', '#010203', '#040506'], ribbon: '#ff0000', outline: '#00ff00' } } })); });
    await p.goto(URL0 + 'alicatados.html#e/zaguan/colorear'); await p.waitForTimeout(800);
    const z = await p.evaluate(() => { const st = JSON.parse(localStorage.getItem('alicatados-v1')).p.zaguan; return { n: Object.keys(st.colores).length, rib: (document.getElementById('cc-rib') || {}).value, g: [...document.querySelectorAll('#dib .cinta-g')].map(x => x.getAttribute('style')).join('|') }; });
    comprobar(z.n > 10 && z.rib === '#ff0000' && /#ff0000/.test(z.g), `Alicatados: no toman los colores guardados en Mosaicos (${JSON.stringify(z)})`);
    await p.goto(URL0 + 'alicatados.html#e/damas36/colorear'); await p.waitForTimeout(1000);
    await p.evaluate(() => { const b = [...document.querySelectorAll('[data-p]')].find(x => /^\s*Como en la Alhambra/.test(x.textContent)); if (b) b.click(); }); await p.waitForTimeout(400);
    const d = await p.evaluate(() => ({ t: [...document.querySelectorAll('#cinta-col input')].map(i => i.value), g: [...document.querySelectorAll('#dib .cinta-g')].length }));
    comprobar(d.t.length === 4 && d.t[2] !== d.t[3] && d.g >= 3, `Damas 36: las dos cintas no salen de colores distintos (${JSON.stringify(d)})`);
    await p.evaluate(() => { const i = document.getElementById('cc-rib'); i.value = '#123456'; i.dispatchEvent(new Event('input', { bubbles: true })); }); await p.waitForTimeout(300);
    comprobar(await p.evaluate(() => [...document.querySelectorAll('#dib .cinta-g')].some(x => /#123456/.test(x.getAttribute('style')))), 'Pintar: «Color de la cinta» no cambia la cinta');
    await p.goto(URL0 + 'alicatados.html#e/damas36/papel'); await p.waitForTimeout(1000); await p.evaluate(() => { const m = document.getElementById('maq'); if (m) m.open = true; });   // 3.34: «Con máquina» va plegado
    for (const id of ['svg-las', 'svg-cel']) {
      const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }).catch(() => null), p.click('#' + id)]);
      const t = dl ? fs.readFileSync(await dl.path(), 'utf8') : '';
      comprobar(/stroke="#ff0000"/.test(t) && (t.match(/M/g) || []).length > 50, `Calcar: el SVG de corte láser (${id}) no sale bien`);
    }
    comprobar(/pieza de [\d,]+ cm de lado/.test(await p.getAttribute('#vista svg', 'aria-label') || ''), 'Calcar: en un alicatado se habla de radio');
    await p.evaluate(() => { const d = document.getElementById('pq-mas'); if (d) d.open = true; }).catch(() => {}); await p.click('#pq [data-v="numerada"]'); await p.waitForTimeout(300); await p.check('#pnum-gris'); await p.waitForTimeout(400);
    comprobar(await p.evaluate(() => document.querySelectorAll('#vista path[fill^="rgb"]').length > 20), 'Numerada «En grises»: las piezas no salen rellenas de gris');
    const pdf = await p.evaluate(() => new Promise(ok => { const o = URL.createObjectURL; URL.createObjectURL = b => { b.text().then(t => ok(t)); URL.createObjectURL = o; return o.call(URL, b); }; document.getElementById('pdf').click(); }));
    comprobar(/ g [\d. -]+ m [\d. -]+ l .* h f/.test(pdf) || / h f/.test(pdf), 'Numerada «En grises»: el PDF no lleva los rellenos');
    await p.evaluate(() => localStorage.clear());
  }
  // 3.14 · Ver la red, ¿por qué así?, juego de simetrías, división exacta, formas recortadas, familias y mapa
  {
    await p.goto(URL0 + 'rosetas.html#e/malaga/teselar'); await p.waitForTimeout(900);
    comprobar(/Estrellas de 6 y 12/.test(await p.textContent('#tarj-porque')), 'Teselar: falta «¿Por qué así?» con la familia');
    await p.evaluate(() => { const d = document.getElementById('ts-mas'); if (d) d.open = true; });   /* 6.3: las casillas, en «Más opciones» */ await p.check('#ts-red'); await p.waitForTimeout(300);
    comprobar(await p.evaluate(() => document.querySelectorAll('#dib .ts-redl').length > 20 && document.querySelectorAll('#dib .ts-nudo').length > 3), 'Teselar: «Ver la red» no dibuja la red');
    await p.click('#ts-juego'); await p.waitForTimeout(300);
    // tocar justo en un centro de giro: el de la roseta del centro
    await p.evaluate(() => { const d = document.getElementById("dib"); if (d) d.scrollIntoView(); }); await p.waitForTimeout(700);   // 6.7: al deslizar el dibujo se encoge; se toca cuando ya se ha quedado quieto
    const hit = await p.evaluate(() => { const S = MODULOS.simetrias(PATS.find(x => x.id === 'malaga'), [-1, 1, -1, 1]), c = S.centros.sort((a, b) => b.n - a.n)[0], d = document.getElementById('dib');
      d.scrollIntoView(); const g = d.querySelector(':scope > g[transform^="rotate"]') || d, M = g.getScreenCTM(), pt = d.createSVGPoint(); pt.x = c.p.x; pt.y = -c.p.y; const r = pt.matrixTransform(M); return [r.x, r.y]; });
    await p.mouse.click(hit[0], hit[1]); await p.waitForTimeout(400);
    comprobar(/¡Sí! centro de giro/.test(await p.textContent('#ts-juego-msg')), 'Juego: tocar un centro de giro no lo encuentra: ' + await p.textContent('#ts-juego-msg'));
    await p.click('#ts-juego-ver'); await p.waitForTimeout(300);
    comprobar(await p.evaluate(() => document.querySelectorAll('#dib .ts-juego .ts-falta').length > 0), 'Juego: «Ver lo que me falta» no enseña nada');
    await p.click('#ts-juego'); await p.waitForTimeout(200);
    for (const fo of ['cenefa', 'medallon', 'hexagono']) {
      await p.check(`[name="ts-forma"][value="${fo}"]`); await p.waitForTimeout(400);
      comprobar(/rosetas? y \d+ figuras/.test(await p.textContent('#ts-cuenta')), `Teselar: la forma ${fo} no sale`);
    }
    await p.goto(URL0 + 'rosetas.html#e/malaga/colorear'); await p.waitForTimeout(700);
    comprobar(/hexágono/i.test(await p.getAttribute('#dib', 'aria-label')), 'Colorear: no sale recortado en hexágono');
    await p.goto(URL0 + 'rosetas.html#e/thatta/teselar'); await p.waitForTimeout(700);
    comprobar(!(await p.$('[name="ts-forma"][value="hexagono"]')) && /Estrellas de 5 y 10/.test(await p.textContent('#tarj-porque')), 'Teselar: Thatta (estrellas de 10) no debe tener hexágono');
    await p.goto(URL0 + 'estrellas.html#e/fez/trazar'); await p.waitForTimeout(600);
    comprobar(/exacta/.test(await p.evaluate(() => (document.querySelector('.div-exacta') || {}).textContent || '')), 'Trazar: falta «¿Se divide de forma exacta?»');
    await p.goto(URL0 + '#familias'); await p.waitForTimeout(500);
    const fam = await p.evaluate(() => ({ h: document.querySelectorAll('.fam h2').length, a: [...document.querySelectorAll('#lista-familias a')].map(a => a.getAttribute('href')) }));
    comprobar(fam.h >= 3 && fam.a.some(h => h.startsWith('estrellas.html')) && fam.a.some(h => h.startsWith('rosetas.html')) && fam.a.some(h => h.startsWith('#a/')), `Por familias: faltan colecciones (${fam.h})`);
    await axe0(p, 'Por familias');
    await p.goto(URL0 + '#lugares'); await p.waitForTimeout(500);
    await p.click('#lug-lista [data-c="Sevilla"]'); await p.waitForTimeout(300);
    comprobar(/Real Alcázar/.test(await p.textContent('#lug-ficha')) && await p.locator('#lug-lista button').count() === 25, 'Mapa de lugares: Sevilla no enseña sus patrones');
    await axe0(p, 'Mapa de lugares');
    await p.locator('#lug-ficha a').filter({ hasText: 'Estrella de doce del Alcázar' }).click();
    await p.waitForURL(/estrellas\.html.*#e\/alcazar/);
    await p.goBack();
    await p.locator('#lug-ficha h2').waitFor();
    comprobar(/ciudad=sevilla/.test(p.url()), 'Mapa de lugares: no recupera Sevilla al volver del patrón');
    await p.click('#lug-zona [data-z="oriente"]');
    comprobar(!await p.locator('#lug-ficha h2').count() && !await p.locator('#lug-lista [data-c="Sevilla"]').count(), 'Mapa de lugares: la ficha y la lista no cambian de zona');
    await p.click('#lug-zona [data-z="todo"]');
    await p.fill('#lug-buscar', 'Chellah');
    comprobar((await p.locator('#lug-lista button b').allTextContents()).join() === 'Rabat', 'Mapa de lugares: la búsqueda de Chellah no devuelve solo Rabat');
    await p.click('#lug-lista [data-c="Rabat"]');
    comprobar(/Ocho de Lisboa a Rabat/.test(await p.textContent('#lug-ficha')), 'Mapa de lugares: el patrón compartido no figura en Rabat');
    const idx = require('../src/js/indice.js');
    comprobar(idx.length >= 50 && idx.filter(x => !x.ll).length <= 1, 'Índice: faltan patrones o lugares');
    // 3.70 · Cada patrón del Alcázar y de la Alhambra va en su sala (nombre «Monumento · sala»), no en el monumento entero
    const sinSala = idx.filter(x => x.col === 'Alcázar' || x.col === 'Alhambra' || x.id === 'alhambra' || x.id === 'alcazar' || x.id === 'alhambra-barca').filter(x => !x.lugares.every(l => l.sitio && / · /.test(l.sitio.n) && / · /.test(l.sitio.en))).map(x => x.id);
    comprobar(!sinSala.length, 'Mapa de lugares: patrones del Alcázar o la Alhambra sin su sala: ' + sinSala.join(', '));
    // 3.66 · Cada edificio con su ficha en la web (Museo Sin Fronteras, Archnet o Wikipedia) y piezas del museo
    const sinWeb = idx.flatMap(x => x.lugares).filter(l => l.sitio && !(l.sitio.w && (l.sitio.w.mwnf || l.sitio.w.archnet || l.sitio.w.wiki))).map(l => l.sitio.n);
    comprobar(!sinWeb.length, 'Mapa de lugares: edificios sin ficha en la web: ' + [...new Set(sinWeb)].join(', '));
    await p.fill('#lug-buscar', ''); await p.click('#lug-lista [data-c="Fez"]');
    const fez = await p.evaluate(() => [...document.querySelectorAll('#lug-ficha a[target="_blank"]')].map(a => a.href));
    comprobar(fez.some(h => /museumwnf\.org.*monument;ISL;ma;Mon01;1;es$/.test(h)) && !fez.some(h => /Mus01_C/.test(h)), 'Mapa de lugares: Fez sin su ficha del Museo Sin Fronteras, o con alizares del Museo Batha (3.70: la ficha es solo de la mezquita Qarawiyyin)');
    await axe0(p, 'Mapa de lugares (Fez, con enlaces)');
  }
  // 3.14 · Crea tu estrella, fotos por etapas, cuánta mezcla preparar y compara tu dibujo
  {
    await p.goto(URL0 + 'estrellas.html#inicio'); await p.waitForTimeout(600);
    await p.click('#btn-tu-estrella'); await p.waitForTimeout(400);
    const tu = await p.evaluate(() => ({ v: !document.getElementById('hk-tu').hidden, a: document.querySelector('#hk-dib svg').getAttribute('aria-label') }));
    comprobar(tu.v && /Tu estrella de \d+ puntas/.test(tu.a), `Crea tu estrella: no sale (${JSON.stringify(tu)})`);
    await p.click('#hk-tu [data-n="1"]'); await p.waitForTimeout(200);
    comprobar(/de 11 puntas/.test(await p.getAttribute('#hk-dib svg', 'aria-label')) && /no salen exactas/.test(await p.textContent('#hk-como')), 'Crea tu estrella: «+» no añade una punta o no avisa de las 11 partes');
    await p.keyboard.press('Escape');
    await p.goto(URL0 + 'rosetas.html#e/malaga/colorear'); await p.waitForTimeout(800);
    await p.evaluate(() => { const b = [...document.querySelectorAll('[data-p]')][0]; b.click(); }); await p.waitForTimeout(400);
    const mz = await p.evaluate(() => ({ v: !document.getElementById('tarj-mezcla').hidden, t: document.getElementById('mezcla').textContent }));
    comprobar(mz.v && /cm² · prepara/.test(mz.t), `Pintar: falta «Cuánta mezcla preparar» (${mz.t.slice(0, 80)})`);
    // Foto de una etapa: se guarda y sale en «Mis dibujos»
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFklEQVR42mP8z8Dwn4GBgYGJAQoAADkAAvsHqbYAAAAASUVORK5CYII=', 'base64');
    await p.goto(URL0 + 'rosetas.html#e/malaga/obra'); await p.waitForTimeout(800);   // 7.3: las fotos, solo en Terminar
    await p.setInputFiles('#foto-in', { name: 'p.png', mimeType: 'image/png', buffer: png }); await p.waitForTimeout(800);
    comprobar(await p.evaluate(() => document.querySelectorAll('#fotos-lista img').length === 1), 'Fotos: la foto no se guarda en el dibujo');
    await p.goto(URL0 + '#mis'); await p.waitForTimeout(800);
    comprobar(await p.evaluate(() => document.querySelectorAll('#lista-mis .fotos-mis img').length === 1), 'Mis dibujos: no salen las fotos');
    await p.evaluate(() => new Promise(ok => { const r = indexedDB.deleteDatabase('mosaicos-fotos'); r.onsuccess = r.onerror = r.onblocked = () => ok(); }));
    // Compara tu dibujo: una foto sintética con las líneas de la plantilla da el 100 %
    await p.goto(URL0 + 'rosetas.html#e/malaga/papel'); await p.waitForTimeout(1000);
    await p.evaluate(() => document.querySelectorAll('details.plegable').forEach(d => { d.open = true; })); // 3.17: tarjetas plegadas
    const url = await p.evaluate(() => { const s = 20, o = COMPARAR.ultimo, c = document.createElement('canvas'); c.width = o.w * s + 80; c.height = o.h * s + 80; const x = c.getContext('2d');
      x.fillStyle = '#556'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#fbfaf3'; x.fillRect(40, 40, o.w * s, o.h * s); x.strokeStyle = '#222'; x.lineWidth = 3;
      o.segs().forEach(([a, b]) => { x.beginPath(); x.moveTo(40 + a.x * s, 40 + a.y * s); x.lineTo(40 + b.x * s, 40 + b.y * s); x.stroke(); }); return [c.toDataURL('image/png'), o.w * s, o.h * s]; });
    await p.evaluate(() => { document.querySelectorAll('.lienzo.fijo').forEach(l => { l.style.position = 'static'; }); document.documentElement.style.scrollPaddingTop = '0px'; });   // 3.41: los clics van por coordenadas: nada pegado arriba que tape la foto
    await p.setInputFiles('#cmp-in', { name: 'f.png', mimeType: 'image/png', buffer: Buffer.from(url[0].split(',')[1], 'base64') }); await p.waitForTimeout(800);
    for (const [cx, cy] of [[40, 40], [40 + url[1], 40], [40 + url[1], 40 + url[2]], [40, 40 + url[2]]]) { const bb = await p.$eval('#cmp-cv', c => { c.scrollIntoView({ block: 'center' }); const r = c.getBoundingClientRect(); return [r.x, r.y, r.width / c.width]; }); await p.mouse.click(bb[0] + cx * bb[2], bb[1] + cy * bb[2]); await p.waitForTimeout(100); }
    await p.waitForTimeout(500);
    comprobar(/El (9\d|100) %/.test(await p.textContent('#cmp-res')), 'Compara tu dibujo: la plantilla exacta no sale bien: ' + await p.textContent('#cmp-res'));
    await p.evaluate(() => localStorage.clear());
  }
  // 3.15 · Mosaicos lleva a las etapas del motor común (Tu papel, Teselar, Calcar, Pintar), y el inglés en Estrellas, Rosetas y alicatados
  {
    await p.goto(URL0 + '#a/toledanos/teselar'); await p.waitForTimeout(1200);   // 5.0: Trazar ya tampoco está en index.html
    comprobar(/alicatados\.html#e\/toledanos\/teselar$/.test(p.url()), 'Mosaicos: Teselar no lleva al motor común: ' + p.url());
    await p.goto(URL0 + '#a/toledanos/colorear'); await p.waitForTimeout(800);
    comprobar(/alicatados\.html#e\/toledanos\/colorear$/.test(p.url()), 'Mosaicos: #a/…/colorear no lleva a Pintar del motor común: ' + p.url());
    await p.goto(URL0 + '#a/toledanos/proyecto'); await p.waitForTimeout(1200);
    comprobar(/alicatados\.html#e\/toledanos\/proyecto$/.test(p.url()), 'Mosaicos: «Tu papel» no lleva al motor común');
    // Inglés: el mismo ajuste que en la portada
    await p.evaluate(() => localStorage.setItem('laceria-pref-v1', JSON.stringify({ idioma: 'en' })));
    for (const [pag, h, txt] of [['estrellas.html', '#e/bagdad/trazar', /The goal/], ['rosetas.html', '#e/malaga/teselar', /Repeating with tracing paper/], ['alicatados.html', '#e/damas36/colorear', /Palettes/], ['estrellas.html', '#e/cordoba/papel', /Actual-size template|Transfer to watercolour paper/]]) {
      await p.goto(URL0 + pag + h); await p.waitForTimeout(900);
      const r = await p.evaluate(() => ({ t: document.body.innerText, f: INGLES ? [...INGLES.faltan] : ['sin INGLES'], lang: document.documentElement.lang }));
      comprobar(r.lang === 'en' && txt.test(r.t), `Inglés: ${pag}${h} no sale en inglés`);
      comprobar(!r.f.filter(x => !/El Partal/.test(x)).length, `Inglés: ${pag}${h}, textos sin traducir: ${r.f.slice(0, 3).join(' | ')}`);
    }
    await p.evaluate(() => localStorage.clear());
  }
  // 3.5 · Auditoría: claro y oscuro, consejo de color, centros de cada pieza, tamaño por defecto, repaso y porqué
  await p.goto(URL0 + '#a/toledanos/trazado'); await p.waitForTimeout(1500);   // 5.0: lleva a alicatados.html#e/toledanos/trazar
  // 3.10: orden del trabajo en papel; en Mosaicos, Calcar va antes que Pintar
  comprobar(await p.$$eval('#barra-etapas [role=tab], .etapas [role=tab]', x => x.map(b => b.textContent.replace(/^([\d✓]|o(?=Cricut))/, '').replace(/ \((hecha|done)\)$/, '')).join(',')) === 'Empezar,Trazar,Calcar,Cricut,Pintar,Terminar', 'Mosaicos: las etapas no van en el orden Empezar, Trazar, Calcar, Cricut, Pintar, Terminar (7.0) — antes: Empezar, Trazar, Teselar, Calcar, Pintar, Terminar (6.0)');
  await p.evaluate(() => localStorage.clear());
  await p.goto(URL0 + '#a/toledanos/trazado'); await p.waitForTimeout(500);
  await p.goto(URL0 + 'estrellas.html#e/ben-yusuf/proyecto'); await p.waitForTimeout(600);
  const def = await p.textContent('#pt-txt'); comprobar(/caben unas 2 columnas/.test(def) && /Radio \d+,[05] cm/.test(def), `Estrellas: el tamaño por defecto no llena la hoja con 2 columnas y radio redondo (${def.slice(0, 90)})`);
  await p.evaluate(() => { const d = document.getElementById('pt-otras'); if (d) d.open = true; }); await p.click('#pn [data-n="2"]'); await p.waitForTimeout(300);
  const cen = await p.$$eval('#lista li', x => x.map(l => l.textContent).filter(t => /del borde de arriba/.test(t) && /del borde izquierdo/.test(t)));
  comprobar(cen.length === 2 && cen.every(t => (t.match(/·/g) || []).length === 1), `Estrellas: faltan los centros de las 4 piezas del mosaico de 2 × 2 (${cen})`);
  await p.goto(URL0 + 'estrellas.html#e/ben-yusuf/colorear'); await p.waitForTimeout(500); await p.check('#grises');
  comprobar(await p.$eval('#dib', e => getComputedStyle(e).filter) === 'grayscale(1)', 'Estrellas: «Ver en claro y oscuro» no pone el dibujo en grises');
  await p.goto(URL0 + 'rosetas.html#e/malaga/trazar'); await p.waitForTimeout(500);
  comprobar(await p.isHidden('#porque'), 'Rosetas: el objetivo enseña «¿Por qué?»');
  await p.click('#sig'); await p.waitForTimeout(100);
  comprobar(await p.isVisible('#porque') && (await p.textContent('#porque-txt')).length > 40, 'Rosetas: Málaga no explica el porqué del paso 1');
  await p.waitForTimeout(900); await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(250);   // 7.0: en el móvil, el paso se desplaza bajo el dibujo; se mira la pantalla entera desde arriba
  await axe0(p, 'Rosetas, Trazar con porqué y repaso');
  const rep = await p.$$eval('.repaso a', x => x.map(a => a.getAttribute('href')));
  comprobar(rep.join() === 'index.html#c/tri-hex,index.html#c/estrellas,index.html#glosario', `Rosetas: enlaces de repaso ${rep}`);
  for (const h of rep.slice(0, 2)) { await p.goto(URL0 + h); await p.waitForTimeout(400); comprobar(/^(Triángulo|Polígonos)/.test(await p.textContent('#titulo')), `El enlace ${h} no abre la construcción`); }
  await p.goto(URL0 + 'index.html#glosario'); await p.waitForSelector('#dlg-glosario', { state: 'visible', timeout: 4000 }).catch(() => { }); comprobar(await p.isVisible('#dlg-glosario'), '#glosario no abre el glosario');
  await p.evaluate(() => localStorage.clear());
  // Sin conexión: el service worker guarda cada página con su nombre
  await p.goto(URL0); await p.waitForTimeout(300);
  await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await p.waitForTimeout(300);
  for (const pag of ['estrellas.html', 'rosetas.html', '']) { await p.goto(URL0 + pag); await p.waitForTimeout(500); }
  // 3.7: «Comprueba antes de seguir» y el porqué en todos los pasos de trazo, y la forma de dos piezas en Teselar
  for (const [pag, id, giro, forma] of [['estrellas.html', 'kairuan', 'un cuarto de vuelta', 'cuadrados en punta'], ['estrellas.html', 'ibn-tulun', 'un sexto de vuelta', 'rectángulos'], ['rosetas.html', 'malaga', null, 'rectángulos']]) {
    await p.goto(URL0 + pag + `#e/${id}/trazar`); await p.waitForTimeout(400);
    const n = await p.evaluate(i => PATS.find(x => x.id === i).pasos.length, id); let ck = 0, pq = 0, gira = false;
    for (let i = 1; i <= n; i++) { await p.click('#sig'); await p.waitForTimeout(40); if (await p.isVisible('#comprueba')) { ck++; if (giro && (await p.textContent('#comprueba')).includes(giro)) gira = true; } if (await p.isVisible('#porque')) pq++; }
    comprobar(ck >= n - 4 && pq >= n - 1, `${id}: «Comprueba» en ${ck} y porqué en ${pq} de ${n} pasos`);
    if (giro) comprobar(gira, `${id}: «Comprueba» no dice que gire el papel ${giro}`);
    await p.goto(URL0 + pag + `#e/${id}/teselar`); await p.waitForTimeout(400);
    await p.check('[name="ts-mod"][value="doble"]'); await p.waitForTimeout(80);
    const cu = await p.textContent('#ts-cuenta'), np = await p.$$eval('#dib .ts-pieza', x => x.length);
    comprobar(new RegExp('^[1-9]\\d* ' + forma + ' enteros').test(cu) && np === 1, `${id}: forma de dos piezas: «${cu}», ${np} resaltadas`);
    await p.check('[name="ts-mod"][value="pieza"]');
  }
  // 3.8: el lazo de 8 por el adaptador, con entrelazado, y el SVG para rotulador
  await p.goto(URL0 + 'alicatados.html#e/lazo8/colorear'); await p.waitForTimeout(600);
  comprobar(await p.$$eval('#dib .puente', x => x.reduce((n, e) => n + (e.getAttribute('d') || '').split('M').length - 1, 0)) > 50, 'Lazo de 8: Colorear sin entrelazado');
  await p.goto(URL0 + 'alicatados.html#e/zaguan/colorear'); await p.waitForSelector('#dib path.cara', { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(500);
  comprobar(await p.$$eval('#dib .puente', x => x.length) === 0, 'Zaguán (juntas): sale con entrelazado');
  await p.goto(URL0 + 'alicatados.html#e/lazo8/papel'); await p.waitForTimeout(500); await p.evaluate(() => { const m = document.getElementById('maq'); if (m) m.open = true; });
  { const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#svg-rot')]), f = require('path').join(require('os').tmpdir(), 'rot-prueba.svg'); await dl.saveAs(f);
    const t = fs.readFileSync(f, 'utf8'), tr = t.match(/M[\d.,]+L[\d.,]+/g) || [];
    comprobar(/width="210.00mm" height="297.00mm"/.test(t) && tr.length > 100 && new Set(tr).size === tr.length, `SVG de rotulador: ${tr.length} trazos, ${new Set(tr).size} distintos`); }
  await p.goto(URL0 + 'index.html#a/lazo8/teselar'); await p.waitForTimeout(600);
  comprobar(/alicatados\.html#e\/lazo8\/teselar$/.test(p.url()), 'Mosaicos › Teselar del lazo de 8: no lleva al motor común (3.15)');
  // 3.10: las etapas en el orden del trabajo en papel; «Tu papel» y «Calcar» se reparten las tarjetas; Pintar sin «Siguiente: en papel»
  for (const [pg, id, ets] of [['estrellas.html', 'kairuan', 'Empezar,Trazar,Calcar,Cricut,Pintar,Terminar'], ['estrellas.html', 'fez', 'Empezar,Trazar,Calcar,Cricut,Pintar,Terminar'], ['rosetas.html', 'malaga', 'Empezar,Trazar,Calcar,Cricut,Pintar,Terminar'], ['alicatados.html', 'zaguan', 'Empezar,Trazar,Calcar,Cricut,Pintar,Terminar']]) {
    await p.goto(URL0 + pg + '#e/' + id + '/proyecto'); await p.waitForTimeout(400);
    const et = await p.$$eval('.etapas [data-et]', x => x.map(b => b.textContent.replace(/^([\d✓]|o(?=Cricut))/, '').replace(/ \((hecha|done)\)$/, '')).join(','));
    comprobar(et === ets, `${pg} ${id}: etapas «${et}»`);
    const vis = () => p.evaluate(() => ['pp', 'pt', 'lista', 'pq-m', 'pie-sig'].filter(i => { const e = document.getElementById(i); return e && e.offsetParent !== null; }).join(','));
    const v1 = await vis(); comprobar(v1 === (id === 'fez' ? 'pp,lista,pie-sig' : 'pp,pt,lista,pie-sig'), `${pg} ${id}: en «Empezar» se ve ${v1}`); // 3.17: las medidas también en Tu papel
    await p.goto(URL0 + pg + '#e/' + id + '/papel'); await p.waitForTimeout(400);
    const v2 = await vis(); comprobar(/pie-sig/.test(v2) && !/lista/.test(v2), `${pg} ${id}: en «Calcar» se ve ${v2} (6.4: «Medidas para dibujarla» solo en Empezar)`);
    comprobar(/margen/.test(await p.textContent('#cc-res')), `${pg} ${id}: falta el resumen del papel en «Calcar»`);
    await p.goto(URL0 + pg + '#e/' + id + '/colorear'); await p.waitForTimeout(400);
    comprobar(await p.isHidden('#a-papel') && await p.isVisible('#tarj-pintar'), `${pg} ${id}: Pintar sigue con «Siguiente: en papel» o sin consejos de acuarela`);
    if (id === 'kairuan') { await p.goto(URL0 + pg + '#e/' + id + '/teselar'); await p.waitForTimeout(400); comprobar(/papel vegetal/.test(await p.textContent('#etapa')), 'Teselar sin «con papel cebolla»'); }
  }
  // 3.11: tandas de pintura en Pintar y plantilla numerada en Calcar (rosetón suelto y mosaico)
  for (const [pg, id] of [['rosetas.html', 'malaga'], ['estrellas.html', 'fez']]) {
    await p.goto(URL0 + pg + '#e/' + id + '/colorear'); await p.waitForTimeout(400);
    await p.click('#paletas button'); await p.waitForTimeout(200);
    const nt = await p.$$eval('#tandas button', x => x.length);
    comprobar(nt >= 2 && await p.isVisible('#tarj-tandas'), `${id}: sin tandas de pintura (${nt})`);
    await p.click('#tandas [data-t="0"]'); await p.waitForTimeout(100);
    const fu = await p.$$eval('#dib .cara.fuera-tanda', x => x.length), to = await p.$$eval('#dib .cara[data-i]', x => x.length);
    comprobar(fu > 0 && fu < to && /tanda 1/.test(await p.textContent('#tanda-msg')), `${id}: la tanda 1 no se ve sola en el dibujo (${fu} de ${to} apagadas)`);
    // Dentro de una tanda no hay dos piezas vecinas
    const mal = await p.evaluate(i => { const pat = PATS.find(x => x.id === i), { caras } = CARAS.calcular(pat), pv = caras.every(c => c.vec) ? caras.map(c => c.vec) : VECINAS.deLados(caras);
      const T = [...new Set([...document.querySelectorAll('#dib .cara[data-i]:not(.fuera-tanda)')].map(x => +x.dataset.i))]; return T.filter(a => T.some(b => b !== a && (pv[a] || []).includes(b))).length; }, id);
    comprobar(mal === 0, `${id}: tandas con piezas vecinas`);
    await p.goto(URL0 + pg + '#e/' + id + '/papel'); await p.waitForTimeout(400);
    await p.evaluate(() => { const d = document.getElementById('pq-mas'); if (d) d.open = true; }).catch(() => {}); await p.click('#pq [data-v="numerada"]'); await p.waitForTimeout(200);
    const nl = await p.$$eval('#pnum-ley li', x => x.length), nv = await p.$$eval('#vista text', x => x.length);
    comprobar(nl >= 2 && nv > 2, `${id}: la plantilla numerada no tiene leyenda o números (${nl} colores, ${nv} números)`);
    const tam = await p.evaluate(() => new Promise(ok => { const o = URL.createObjectURL; URL.createObjectURL = b => { b.text().then(t => ok([b.size, (t.match(/\) Tj/g) || []).length])); URL.createObjectURL = o; return o.call(URL, b); }; document.getElementById('pdf').click(); }));
    comprobar(tam[0] > 500 && tam[1] > nv, `${id}: el PDF numerado (${tam})`);
    await axe0(p, `${id}, Calcar numerada`);
  }
  // 6.0 · Un dibujo sin empezar se abre por «1 · Empezar», donde se decide todo (3.51-5.8: por Trazar)
  await p.evaluate(() => localStorage.clear()); await p.goto(URL0 + 'rosetas.html#inicio'); await p.waitForTimeout(400);
  comprobar(/\/proyecto$/.test(await p.getAttribute('.galeria a.tarjeta', 'href')), 'Un dibujo sin empezar no se abre en Empezar');
  // 3.8: un solo aspecto. Las etapas caben enteras y miden lo mismo en las cuatro páginas; las miniaturas se rellenan;
  // el borde de la loseta no se repite; el aviso de instalar no sale encima de un dibujo
  const altoEt = [];
  for (const u of ['alicatados.html#e/toledanos/trazar', 'estrellas.html#e/cordoba/trazar', 'rosetas.html#e/malaga/trazar', 'alicatados.html#e/zaguan/teselar']) {
    await p.goto(URL0 + u); await p.waitForTimeout(500);
    const e = await p.evaluate(() => { const t = document.querySelector('.etapas'), bs = [...t.querySelectorAll('button')].map(b => b.getBoundingClientRect()); return { cabe: t.scrollWidth <= t.clientWidth + 1 && bs.every(r => r.left >= 0 && r.right <= innerWidth + 1), alto: Math.round(bs[0].height), radio: getComputedStyle(t.querySelector('button')).borderRadius, aviso: !!document.getElementById('ik-banner') }; });
    comprobar(e.cabe, `${u}: las etapas no caben enteras`); comprobar(!e.aviso, `${u}: el aviso de instalar sale encima del dibujo`); altoEt.push(e.alto + '/' + e.radio);
  }
  comprobar(new Set(altoEt).size === 1, 'Las etapas no son iguales en las cuatro páginas: ' + altoEt.join(', '));
  for (const pag of ['estrellas.html', 'rosetas.html']) {   // 6.7: alicatados.html#inicio lleva a la lista de la portada (index.html#alicatados)
    await p.goto(URL0 + pag + '#inicio'); await p.waitForFunction(() => !document.querySelector('.tarjeta svg[data-mini]'), null, { timeout: 20000 }).catch(() => { });
    const m = await p.evaluate(() => ({ pend: document.querySelectorAll('.tarjeta svg[data-mini]').length, vacias: [...document.querySelectorAll('.tarjeta>svg')].filter(s => !s.querySelector('path[class^="mf"],path[fill]')).length, n: document.querySelectorAll('.tarjeta').length }));
    // 4.4: las cuatro colecciones con la miniatura pintada, como el Alcázar (en la 3.53 Estrellas y Rosetas iban a tinta)
    comprobar(m.n > 0 && !m.pend && !m.vacias, `${pag}: ${m.vacias} de ${m.n} miniaturas sin rellenar (${m.pend} pendientes)`);
  }
  await p.goto(URL0 + 'estrellas.html#e/cordoba/trazar'); await p.waitForTimeout(400);
  const lados = await p.$$eval('#dib .borde', L => { const k = L.map(l => ['x1', 'y1', 'x2', 'y2'].map(a => (+l.getAttribute(a)).toFixed(3)).join()); return { n: k.length, distintos: new Set(k).size }; });
  comprobar(lados.n > 0 && lados.n === lados.distintos, `Córdoba: ${lados.n} lados de loseta dibujados y solo ${lados.distintos} distintos (se pisan)`);
  {
    const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
    const c2 = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'es-ES', userAgent: UA, serviceWorkers: 'block' }), q = await c2.newPage();
    const aviso = async u => { await q.goto(URL0 + u); await q.waitForTimeout(900); await q.evaluate(() => document.querySelectorAll('.dlg:not([hidden]) .listo').forEach(x => x.click())); await q.waitForTimeout(700); return q.evaluate(() => !!document.getElementById('ik-banner')); };
    for (const [port, dib] of [['#inicio', '#c/tri-lado'], ['estrellas.html#inicio', 'estrellas.html#e/cordoba/trazar']]) {
      comprobar(await aviso(port), `${port}: en un iPhone sin instalar no sale el aviso de instalar en la portada`);
      comprobar(!(await aviso(dib)), `${dib}: el aviso de instalar sale encima del dibujo`);
    }
    await c2.close();
  }
  const errsEnLinea = errs.slice();
  await ctx.setOffline(true);
  for (const [pag, nombre] of Object.entries(PAGINAS)) {
    try { await p.goto(URL0 + (pag === 'index.html' ? '' : pag)); await p.waitForTimeout(500);
      comprobar((await p.title()).startsWith(nombre) || (pag === 'alicatados.html' && /^Real Alcázar de Sevilla/.test(await p.title())), `Sin conexión, ${pag} sale como «${await p.title()}»`);   // 6.7: alicatados.html sin dibujo lleva a la lista del Alcázar
    } catch (e) { fallo(`Sin conexión, ${pag} no abre: ${e.message.split('\n')[0]}`); }
  }
  await ctx.setOffline(false);
  comprobar(!errsEnLinea.length, 'Errores en la consola: ' + errsEnLinea.slice(0, 3).join(' | '));
  await b.close();
  console.log(`Colecciones: ${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
})();
