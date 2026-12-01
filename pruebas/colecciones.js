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
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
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
  // Sin conexión: el service worker guarda cada página con su nombre
  await p.goto(URL0); await p.waitForTimeout(300);
  await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await p.waitForTimeout(300);
  for (const pag of ['estrellas.html', 'rosetas.html', '']) { await p.goto(URL0 + pag); await p.waitForTimeout(500); }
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
