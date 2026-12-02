// Prueba de la app unificada (3.0): las tres páginas (Alcázar y Alhambra, Estrellas, Rosetas) son una sola app.
// - misma versión en las tres páginas y en la caché del service worker
// - todo lo que piden las páginas (letras, iconos) está en la caché de instalación
// - la portada lleva a Estrellas y a Rosetas, y desde ellas «‹ Mosaicos» vuelve a la portada
// - sin conexión, cada página sale con su propio contenido (una no pisa a otra en la caché)
// Uso: node pruebas/con-servidor.js pruebas/colecciones.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const RAIZ = path.join(__dirname, '..'), URL0 = 'http://localhost:8765/';
const PAGINAS = { 'index.html': 'Mosaicos', 'estrellas.html': 'Estrellas', 'rosetas.html': 'Rosetas', 'alicatados.html': 'Alicatados' };
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
async function axe0(p, donde) { await p.addScriptTag({ content: AXE }); const r = await p.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] }).then(r => r.violations.map(v => v.id + ': ' + v.nodes.slice(0, 2).map(n => n.target.join(' ')).join(', ')))); comprobar(!r.length, `axe en ${donde}: ${r.join(' | ')}`); }
let ok = 0, mal = 0; const fallo = m => { mal++; console.log('✗ ' + m); }, comprobar = (c, m) => c ? ok++ : fallo(m);
const leer = f => fs.readFileSync(path.join(RAIZ, f), 'utf8');

// Sin navegador: versión, caché y archivos
const sw = leer('sw.js'), cache = (sw.match(/const CACHE = "mosaicos-([^"]+)"/) || [])[1];
comprobar(cache, 'sw.js sin CACHE');
const precache = eval('[' + sw.match(/const PAGINAS = \[([^\]]*)\]/)[1] + ']').concat(eval('[' + sw.match(/const PRECACHE = \["\.\/", \.\.\.PAGINAS, ([^\]]*)\]/)[1] + ']'));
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
  await p.goto(URL0 + 'rosetas.html#e/malaga/colorear'); await p.waitForTimeout(400);
  await p.evaluate(() => document.querySelector('#dib path.cara').dispatchEvent(new MouseEvent('click', { bubbles: true }))); await p.waitForTimeout(100);
  await p.goto(URL0 + '#inicio'); await p.waitForTimeout(400);
  const sg = await p.evaluate(() => { const a = document.getElementById('seguir'); return { v: !a.hidden, h: a.getAttribute('href'), t: a.textContent }; });
  comprobar(sg.v && sg.h === 'rosetas.html#e/malaga/colorear' && /Seis de la Alcazaba de Málaga/.test(sg.t) && /Rosetas/.test(sg.t), `Portada: «Seguir donde lo dejaste» no lleva a Rosetas (${JSON.stringify(sg)})`);
  await p.goto(URL0 + '#mis'); await p.waitForTimeout(300);
  const ms = await p.evaluate(() => [...document.querySelectorAll('#lista-mis a')].map(a => a.getAttribute('href')));
  comprobar(ms.includes('rosetas.html#e/malaga/colorear'), `Mis dibujos no enseña lo coloreado en Rosetas (${ms})`);
  await axe0(p, 'Mis dibujos con Rosetas');
  // Al abrir después un alicatado, la portada vuelve a seguir con él
  await p.goto(URL0 + '#a/lazo8/colorear'); await p.waitForTimeout(400); await p.goto(URL0 + '#inicio'); await p.waitForTimeout(300);
  comprobar(/^#a\//.test(await p.getAttribute('#seguir', 'href')), 'Portada: después de un alicatado, «Seguir» no vuelve a él');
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
    const lista = await p.evaluate(() => NOV.lista(false).length);
    comprobar(lista > 50, 'Novedades: la lista común está incompleta');
    // Una sola lista y «Contacto» siempre a Mosaicos
    for (const f of ['src/js/ajustes.js', 'src/estrellas/js/ajustes.js', 'src/rosetas/js/ajustes.js', 'src/alicatados/js/ajustes.js']) {
      const t = leer(f);
      comprobar(!/\["\d+\.\d+",\[/.test(t), `${f}: lleva su propia lista de novedades`);
      comprobar(!/store\.(get|set)\('[a-z]+-version'/.test(t), `${f}: apunta la versión vista con su propia clave`);
      comprobar(!/indalo-apps\/(estrellas|rosetas)\/issues/.test(t), `${f}: «Contacto» no lleva a Mosaicos`);
    }
    // Los alicatados del motor común también en «Mis dibujos» y en «Seguir donde lo dejaste»
    await p.evaluate(() => localStorage.clear());
    await p.goto(URL0 + 'alicatados.html#e/zaguan/colorear'); await p.waitForTimeout(500);
    await p.evaluate(() => document.querySelector('#dib path.cara').dispatchEvent(new MouseEvent('click', { bubbles: true }))); await p.waitForTimeout(100);
    await p.goto(URL0 + '#inicio'); await p.waitForTimeout(400);
    const sa = await p.evaluate(() => { const a = document.getElementById('seguir'); return { v: !a.hidden, h: a.getAttribute('href'), i: (a.querySelector('img') || {}).src || '' }; });
    comprobar(sa.v && sa.h === 'alicatados.html#e/zaguan/colorear' && /icon\.svg$/.test(sa.i), `Portada: «Seguir» no lleva a los alicatados nuevos (${JSON.stringify(sa)})`);
    await p.goto(URL0 + '#mis'); await p.waitForTimeout(300);
    const ma = await p.evaluate(() => [...document.querySelectorAll('#lista-mis a')].map(a => a.getAttribute('href') + ' ' + a.textContent));
    comprobar(ma.some(x => x.startsWith('alicatados.html#e/zaguan/colorear') && /Alicatados/.test(x)), `Mis dibujos no enseña lo coloreado en los alicatados nuevos (${ma})`);
    await p.evaluate(() => localStorage.clear());
  }
  // 3.5 · Auditoría: claro y oscuro, consejo de color, centros de cada pieza, tamaño por defecto, repaso y porqué
  await p.goto(URL0 + '#a/felipe/colorear'); await p.waitForTimeout(600);
  comprobar((await p.$$('#consejo-color li')).length >= 2 && /claridad/.test(await p.textContent('#consejo-color')), 'Mosaicos: falta el consejo de color');
  await p.evaluate(() => { const r = document.getElementById('ribbon'), t = document.getElementById('t0'); t.value = r.value; t.dispatchEvent(new Event('input', { bubbles: true })); t.dispatchEvent(new Event('change', { bubbles: true })); }); await p.waitForTimeout(200);
  comprobar(/Se confunden con/.test(await p.textContent('#consejo-color')), 'Mosaicos: una pieza del color de la cinta no avisa');
  await p.check('#gris'); comprobar(await p.$eval('#svg', e => getComputedStyle(e).filter) === 'grayscale(1)', 'Mosaicos: «Ver en claro y oscuro» no pone el dibujo en grises');
  await axe0(p, 'Mosaicos, Colorear con consejo');
  // 3.10: orden del trabajo en papel; en Mosaicos, Calcar va antes que Pintar
  comprobar(await p.$$eval('#barra-etapas [role=tab]', x => x.map(b => b.textContent.replace(/^\d/, '')).join(',')) === 'Trazar,Teselar,Calcar,Pintar', 'Mosaicos: las etapas no van en el orden Trazar, Teselar, Calcar, Pintar');
  await p.evaluate(() => localStorage.clear());
  await p.goto(URL0 + '#a/zaguan/trazado'); await p.waitForTimeout(500);
  await p.goto(URL0 + 'estrellas.html#e/ben-yusuf/proyecto'); await p.waitForTimeout(600);
  const def = await p.textContent('#pt-txt'); comprobar(/caben unas 2 columnas/.test(def) && /Radio \d+,[05] cm/.test(def), `Estrellas: el tamaño por defecto no llena la hoja con 2 columnas y radio redondo (${def.slice(0, 90)})`);
  await p.click('#pn [data-n="2"]'); await p.waitForTimeout(300);
  const cen = await p.$$eval('#lista li', x => x.map(l => l.textContent).filter(t => /del borde de arriba/.test(t) && /del borde izquierdo/.test(t)));
  comprobar(cen.length === 2 && cen.every(t => (t.match(/·/g) || []).length === 1), `Estrellas: faltan los centros de las 4 piezas del mosaico de 2 × 2 (${cen})`);
  await p.goto(URL0 + 'estrellas.html#e/ben-yusuf/colorear'); await p.waitForTimeout(500); await p.check('#grises');
  comprobar(await p.$eval('#dib', e => getComputedStyle(e).filter) === 'grayscale(1)', 'Estrellas: «Ver en claro y oscuro» no pone el dibujo en grises');
  await p.goto(URL0 + 'rosetas.html#e/malaga/trazar'); await p.waitForTimeout(500);
  comprobar(await p.isHidden('#porque'), 'Rosetas: el objetivo enseña «¿Por qué?»');
  await p.click('#sig'); await p.waitForTimeout(100);
  comprobar(await p.isVisible('#porque') && (await p.textContent('#porque-txt')).length > 40, 'Rosetas: Málaga no explica el porqué del paso 1');
  await axe0(p, 'Rosetas, Trazar con porqué y repaso');
  const rep = await p.$$eval('.repaso a', x => x.map(a => a.getAttribute('href')));
  comprobar(rep.join() === 'index.html#c/tri-hex,index.html#c/estrellas,index.html#glosario', `Rosetas: enlaces de repaso ${rep}`);
  for (const h of rep.slice(0, 2)) { await p.goto(URL0 + h); await p.waitForTimeout(400); comprobar(/^(Triángulo|Polígonos)/.test(await p.textContent('#titulo')), `El enlace ${h} no abre la construcción`); }
  await p.goto(URL0 + 'index.html#glosario'); await p.waitForTimeout(400); comprobar(await p.isVisible('#dlg-glosario'), '#glosario no abre el glosario');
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
    await p.click('#ts-rap [data-n="4"]'); await p.check('[name="ts-mod"][value="doble"]'); await p.waitForTimeout(80);
    const cu = await p.textContent('#ts-cuenta'), np = await p.$$eval('#dib .ts-pieza', x => x.length);
    comprobar(new RegExp('^[1-9]\\d* ' + forma + ' enteros').test(cu) && np === 1, `${id}: forma de dos piezas: «${cu}», ${np} resaltadas`);
    await p.check('[name="ts-mod"][value="pieza"]');
  }
  // 3.8: el lazo de 8 por el adaptador, con entrelazado, y el SVG para rotulador
  await p.goto(URL0 + 'alicatados.html#e/lazo8/colorear'); await p.waitForTimeout(600);
  comprobar(await p.$$eval('#dib .puente', x => x.length) > 50, 'Lazo de 8: Colorear sin entrelazado');
  await p.goto(URL0 + 'alicatados.html#e/zaguan/colorear'); await p.waitForTimeout(500);
  comprobar(await p.$$eval('#dib .puente', x => x.length) === 0, 'Zaguán (juntas): sale con entrelazado');
  await p.goto(URL0 + 'alicatados.html#e/lazo8/papel'); await p.waitForTimeout(500);
  { const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#svg-rot')]), f = require('path').join(require('os').tmpdir(), 'rot-prueba.svg'); await dl.saveAs(f);
    const t = fs.readFileSync(f, 'utf8'), tr = t.match(/M[\d.,]+L[\d.,]+/g) || [];
    comprobar(/width="210.00mm" height="297.00mm"/.test(t) && tr.length > 100 && new Set(tr).size === tr.length, `SVG de rotulador: ${tr.length} trazos, ${new Set(tr).size} distintos`); }
  await p.goto(URL0 + 'index.html#a/lazo8/teselar'); await p.waitForTimeout(600);
  comprobar(await p.evaluate(() => { const a = document.getElementById('ts-nuevo'); return !!a && !a.hidden && a.getAttribute('href') === 'alicatados.html#e/lazo8/teselar'; }), 'Mosaicos › Teselar del lazo de 8: falta el enlace al motor común');
  // 3.10: las etapas en el orden del trabajo en papel; «Tu papel» y «Calcar» se reparten las tarjetas; Pintar sin «Siguiente: en papel»
  for (const [pg, id, ets] of [['estrellas.html', 'kairuan', 'Tu papel,Trazar,Teselar,Calcar,Pintar'], ['estrellas.html', 'fez', 'Tu papel,Trazar,Calcar,Pintar'], ['rosetas.html', 'malaga', 'Tu papel,Trazar,Teselar,Calcar,Pintar'], ['alicatados.html', 'zaguan', 'Tu papel,Trazar,Teselar,Calcar,Pintar']]) {
    await p.goto(URL0 + pg + '#e/' + id + '/proyecto'); await p.waitForTimeout(400);
    const et = await p.$$eval('.etapas [data-et]', x => x.map(b => b.textContent.replace(/^\d/, '')).join(','));
    comprobar(et === ets, `${pg} ${id}: etapas «${et}»`);
    const vis = () => p.evaluate(() => ['pp', 'pt', 'lista', 'pq', 'pp-sig', 'cc-sig'].filter(i => { const e = document.getElementById(i); return e && e.offsetParent !== null; }).join(','));
    const v1 = await vis(); comprobar(v1 === (id === 'fez' ? 'pp,pp-sig' : 'pp,pt,pp-sig'), `${pg} ${id}: en «Tu papel» se ve ${v1}`);
    await p.goto(URL0 + pg + '#e/' + id + '/papel'); await p.waitForTimeout(400);
    const v2 = await vis(); comprobar(v2 === 'lista,pq,cc-sig', `${pg} ${id}: en «Calcar» se ve ${v2}`);
    comprobar(/margen/.test(await p.textContent('#cc-res')), `${pg} ${id}: falta el resumen del papel en «Calcar»`);
    await p.goto(URL0 + pg + '#e/' + id + '/colorear'); await p.waitForTimeout(400);
    comprobar(await p.isHidden('#a-papel') && await p.isVisible('#tarj-pintar'), `${pg} ${id}: Pintar sigue con «Siguiente: en papel» o sin consejos de acuarela`);
    if (id === 'kairuan') { await p.goto(URL0 + pg + '#e/' + id + '/teselar'); await p.waitForTimeout(400); comprobar(/papel cebolla/.test(await p.textContent('#etapa')), 'Teselar sin «con papel cebolla»'); }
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
    await p.click('#pq [data-v="numerada"]'); await p.waitForTimeout(200);
    const nl = await p.$$eval('#pnum-ley li', x => x.length), nv = await p.$$eval('#vista text', x => x.length);
    comprobar(nl >= 2 && nv > 2, `${id}: la plantilla numerada no tiene leyenda o números (${nl} colores, ${nv} números)`);
    const tam = await p.evaluate(() => new Promise(ok => { const o = URL.createObjectURL; URL.createObjectURL = b => { b.text().then(t => ok([b.size, (t.match(/\) Tj/g) || []).length])); URL.createObjectURL = o; return o.call(URL, b); }; document.getElementById('pdf').click(); }));
    comprobar(tam[0] > 500 && tam[1] > nv, `${id}: el PDF numerado (${tam})`);
    await axe0(p, `${id}, Calcar numerada`);
  }
  // Un dibujo sin empezar se abre en «Tu papel»; uno empezado, en Trazar
  await p.evaluate(() => localStorage.clear()); await p.goto(URL0 + 'rosetas.html#inicio'); await p.waitForTimeout(400);
  comprobar(/\/proyecto$/.test(await p.getAttribute('.galeria a.tarjeta', 'href')), 'Un dibujo sin empezar no se abre en «Tu papel»');
  // 3.8: un solo aspecto. Las etapas caben enteras y miden lo mismo en las cuatro páginas; las miniaturas se rellenan;
  // el borde de la loseta no se repite; el aviso de instalar no sale encima de un dibujo
  const altoEt = [];
  for (const u of ['#a/zaguan/trazado', 'estrellas.html#e/cordoba/trazar', 'rosetas.html#e/malaga/trazar', 'alicatados.html#e/zaguan/teselar']) {
    await p.goto(URL0 + u); await p.waitForTimeout(500);
    const e = await p.evaluate(() => { const t = document.querySelector('.etapas'), bs = [...t.querySelectorAll('button')].map(b => b.getBoundingClientRect()); return { cabe: t.scrollWidth <= t.clientWidth + 1 && bs.every(r => r.left >= 0 && r.right <= innerWidth + 1), alto: Math.round(bs[0].height), radio: getComputedStyle(t.querySelector('button')).borderRadius, aviso: !!document.getElementById('ik-banner') }; });
    comprobar(e.cabe, `${u}: las etapas no caben enteras`); comprobar(!e.aviso, `${u}: el aviso de instalar sale encima del dibujo`); altoEt.push(e.alto + '/' + e.radio);
  }
  comprobar(new Set(altoEt).size === 1, 'Las etapas no son iguales en las cuatro páginas: ' + altoEt.join(', '));
  for (const pag of ['estrellas.html', 'rosetas.html', 'alicatados.html']) {
    await p.goto(URL0 + pag + '#inicio'); await p.waitForFunction(() => !document.querySelector('.tarjeta svg[data-mini]'), null, { timeout: 20000 }).catch(() => { });
    const m = await p.evaluate(() => ({ pend: document.querySelectorAll('.tarjeta svg[data-mini]').length, vacias: [...document.querySelectorAll('.tarjeta svg')].filter(s => !s.querySelector('path[class^="mf"],path[fill]')).length, n: document.querySelectorAll('.tarjeta').length }));
    comprobar(m.n > 0 && !m.pend && !m.vacias, `${pag}: ${m.vacias} de ${m.n} miniaturas sin rellenar (${m.pend} pendientes)`);
  }
  await p.goto(URL0 + 'estrellas.html#e/cordoba/trazar'); await p.waitForTimeout(400);
  const lados = await p.$$eval('#dib .borde', L => { const k = L.map(l => ['x1', 'y1', 'x2', 'y2'].map(a => (+l.getAttribute(a)).toFixed(3)).join()); return { n: k.length, distintos: new Set(k).size }; });
  comprobar(lados.n > 0 && lados.n === lados.distintos, `Córdoba: ${lados.n} lados de loseta dibujados y solo ${lados.distintos} distintos (se pisan)`);
  {
    const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
    const c2 = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'es-ES', userAgent: UA, serviceWorkers: 'block' }), q = await c2.newPage();
    const aviso = async u => { await q.goto(URL0 + u); await q.waitForTimeout(900); await q.evaluate(() => document.querySelectorAll('.dlg:not([hidden]) .listo').forEach(x => x.click())); await q.waitForTimeout(700); return q.evaluate(() => !!document.getElementById('ik-banner')); };
    for (const [port, dib] of [['#inicio', '#a/zaguan/trazado'], ['estrellas.html#inicio', 'estrellas.html#e/cordoba/trazar']]) {
      comprobar(await aviso(port), `${port}: en un iPhone sin instalar no sale el aviso de instalar en la portada`);
      comprobar(!(await aviso(dib)), `${dib}: el aviso de instalar sale encima del dibujo`);
    }
    await c2.close();
  }
  const errsEnLinea = errs.slice();
  await ctx.setOffline(true);
  for (const [pag, nombre] of Object.entries(PAGINAS)) {
    try { await p.goto(URL0 + (pag === 'index.html' ? '' : pag)); await p.waitForTimeout(500);
      comprobar((await p.title()).startsWith(nombre), `Sin conexión, ${pag} sale como «${await p.title()}»`);
    } catch (e) { fallo(`Sin conexión, ${pag} no abre: ${e.message.split('\n')[0]}`); }
  }
  await ctx.setOffline(false);
  comprobar(!errsEnLinea.length, 'Errores en la consola: ' + errsEnLinea.slice(0, 3).join(' | '));
  await b.close();
  console.log(`Colecciones: ${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
})();
