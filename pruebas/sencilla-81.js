// 8.1 · Los arreglos de la auditoría de la 8.0 (pantallas sencillas, lo que ve quien abre la app). Esta prueba mira que
//  · el pie fijo no tapa nada: en el iPad apaisado, al tocar una pieza en Pintar los colores (la bandeja) y el «+» quedan por
//    encima del pie; al abrir cada paso el dibujo cabe entre su sitio y el pie; con el teclado, ningún foco queda detrás
//  · «Terminado» deja hechos los cuatro pasos («Mis dibujos»: «4 de 4 · Terminado») y al desmarcarlo solo se desmarca Pintar
//  · Trazar: el botón verde es «Ver el paso 1 ›» (no «Empezar», que es el paso 1), el pie sigue abajo con un paso abierto,
//    el último paso lleva a «Pasar al papel» y ofrece «Repetir la pieza» a quien dibujó una sola
//  · «Mi primera obra» abre Empezar con el marco puesto; con marco, lo de la obra son «tareas» y va en la columna de los mandos
//  · ningún texto manda a un sitio que ya no se ve («el reloj de arriba», «la pestaña Cricut», «en Calcar», «otras etapas»)
//  · portada: «Seguir donde lo dejaste» con los nombres de ahora, «Pantallas de los patrones» en sus Ajustes y el glosario
//    abierto desde un dibujo vuelve a él
//  · «Lo calco» es más corta (dos tarjetas plegadas), el iPhone apaisado no lleva el pie fijo y en inglés no queda nada sin traducir
// Uso: node pruebas/con-servidor.js pruebas/sencilla-81.js   (lleva «sencilla» en el nombre: no carga pruebas/vista-completa.js)
const { chromium } = require('playwright'), fs = require('fs');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const URL0 = (process.env.BASE || 'http://127.0.0.1:8080/'); let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] }), errs = [];
  const pagina = async (w, h, mas = {}) => { const c = await b.newContext(Object.assign({ viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: true, serviceWorkers: 'block', locale: 'es-ES' }, mas)), p = await c.newPage();
    p.on('pageerror', e => errs.push(e.message)); p.ir = async (u, t = 1000) => { await p.goto('about:blank'); await p.goto(URL0 + u); await p.waitForTimeout(t); }; return p; };
  const axe = async (p, donde) => { await p.addScriptTag({ content: AXE }); const r = await p.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] }).then(r => r.violations.map(v => v.id + ': ' + v.nodes.slice(0, 2).map(n => n.target.join(' ')).join(', ')))); ok(!r.length, `axe en ${donde}${r.length ? ': ' + r.join(' | ') : ''}`); };
  const hash = p => p.evaluate(() => location.hash);
  const mas = async (p, texto) => { await p.click('#v8-mas'); await p.waitForSelector('#dlg-mas'); const n = await p.$$eval('#dlg-mas [data-mas]', (L, t) => L.findIndex(e => e.firstElementChild.textContent.trim().startsWith(t)), texto); if (n < 0) return false; await p.click(`#dlg-mas [data-mas="${n}"]`); await p.waitForTimeout(600); return true; };
  const A = 'alicatados.html#e/damas36';

  // ---------- 1 · Pintar: al tocar una pieza, los colores y el «+» quedan por encima del pie ----------
  for (const [w, h, u] of [[1180, 820, 'alicatados.html#e/toledanos'], [1024, 768, 'estrellas.html#e/fez'], [1366, 1024, 'rosetas.html#e/malaga'], [820, 1180, A], [390, 844, A]]) {
    const p = await pagina(w, h); await p.ir(u + '/colorear', 1300);
    const pt = await p.evaluate(() => { const C = [...document.querySelectorAll('#dib .cara[data-i]')].filter(e => { const r = e.getBoundingClientRect(); return r.top > 240 && r.bottom < innerHeight - 140 && r.width > 4 && (document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) || document.body).matches('.cara[data-i]'); /* las piezas cortadas por el papel tienen el centro fuera */ }); const r = C[Math.floor(C.length / 3)].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(1300);
    const r = await p.evaluate(() => { const bj = document.getElementById('bandeja'), pie = document.getElementById('pie-etapa').getBoundingClientRect(), B = [...bj.querySelectorAll('button')].map(x => x.getBoundingClientRect().bottom), Z = [...document.querySelectorAll('main .lienzo button')].filter(x => x.checkVisibility()).map(x => x.getBoundingClientRect().bottom); return { ve: !bj.hidden, col: Math.round(Math.max(...B)), zoom: Math.round(Math.max(...Z)), pie: Math.round(pie.top), n: B.length }; });
    ok(r.ve && r.n >= 2 && r.col <= r.pie && r.zoom <= r.pie, `${w} × ${h} · ${u.split('#')[0]}: tocas una pieza y los ${r.n - 1} colores y el «+» se ven por encima del pie (colores hasta ${r.col}, botones hasta ${r.zoom}, pie en ${r.pie})`);
    await p.context().close();
  }

  // ---------- 2 · En dos columnas, el dibujo cabe entre su sitio y el pie al abrir cada paso ----------
  const p = await pagina(1180, 820);
  for (const [u, marco] of [[A, 0], ['estrellas.html#e/fez', 0], ['alicatados.html#e/zaguan', 1]]) {
    if (marco) { await p.ir(u + '/proyecto'); await p.click('#plan [data-v="obra"]'); await p.waitForTimeout(1000); }
    const M = [];
    for (const et of ['proyecto', 'trazar', 'teselar', 'papel', 'cricut', 'colorear', 'obra']) { await p.ir(u + '/' + et, 900);
      const r = await p.evaluate(() => { const lz = document.querySelector('main .cz > .lienzo').getBoundingClientRect(), pie = document.getElementById('pie-etapa').getBoundingClientRect(), s = [...document.querySelectorAll('main .cz > .lienzo svg')].map(x => x.getBoundingClientRect().height).sort((a, b) => b - a)[0]; return { sobra: Math.round(lz.bottom - pie.top), alto: Math.round(s) }; });
      if (r.sobra > 1 || r.alto < 300) M.push(`${et}: sobran ${r.sobra} px, dibujo de ${r.alto}`); }
    ok(!M.length, `${u.split('/').pop()}${marco ? ' con marco' : ''}: en las siete pantallas el dibujo acaba por encima del pie y mide 300 px o más` + (M.length ? ' · ' + M.join(' | ') : ''));
  }
  await p.ir('alicatados.html#e/zaguan/trazar'); ok(await p.evaluate(() => !!document.querySelector('.panel > #prog.ob-arriba') && /de 12 tareas hechas/.test(document.getElementById('ob-arriba-t').textContent)), 'Con marco: «Tu obra: n de 12 tareas hechas» (no «pasos»), en la columna de los mandos');
  { await p.click('#v8-mas'); await p.waitForSelector('#dlg-mas'); const F = await p.$$eval('#dlg-mas [data-mas]', L => L.map(e => e.firstElementChild.textContent.trim())); await p.keyboard.press('Escape'); ok(F.filter(f => /^Verla/.test(f)).length === 1, 'Con marco, «Más» lleva un solo «Verla…» (el de Empezar se llama «Prueba de valores»)'); }
  await p.evaluate(() => localStorage.clear());

  // ---------- 3 · Teclado: ningún foco detrás del pie, ni casillas invisibles ----------
  { const q = await pagina(1180, 820, { hasTouch: false });
    for (const et of ['proyecto', 'papel', 'colorear']) { await q.ir(A + '/' + et); await q.evaluate(() => document.querySelector('.etapas [aria-selected="true"]').focus());
      const T = []; for (let i = 0; i < 45; i++) { await q.keyboard.press('Tab'); const r = await q.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return null; const pie = document.getElementById('pie-etapa').getBoundingClientRect(), r = a.getBoundingClientRect(); return { n: a.id || a.textContent.trim().slice(0, 18), tap: !a.closest('#pie-etapa, #cab') && r.bottom > pie.top + 2 && r.top < pie.bottom, nada: r.width < 3 || r.height < 3 }; }); if (r) T.push(r); }
      ok(T.length > 15 && !T.some(x => x.tap) && !T.some(x => x.nada), `${et}: con Tab, ningún foco queda detrás del pie ni en algo invisible` + (T.some(x => x.tap || x.nada) ? ' · ' + T.filter(x => x.tap || x.nada).map(x => x.n).join() : '')); }
    await q.context().close(); }

  // ---------- 4 · «Terminado» deja hechos los cuatro pasos ----------
  await p.ir(A + '/proyecto'); await p.click('#pie-sig'); await p.waitForTimeout(700);
  ok(/\/trazar$/.test(await hash(p)) && (await p.innerText('#sig')).trim() === 'Ver el paso 1 ›' && /Pulsa «Ver el paso 1»/.test(await p.innerText('#stept')), 'Trazar: el botón verde es «Ver el paso 1 ›» y el texto lo llama igual');
  await p.click('#sig'); await p.waitForTimeout(500);
  ok(await p.evaluate(() => { const e = document.getElementById('pie-etapa'), r = e.getBoundingClientRect(); return getComputedStyle(e).position === 'sticky' && r.top >= 0 && r.bottom <= innerHeight + 1; }), 'Trazar con un paso abierto (iPad): el pie sigue abajo, a la vista');
  for (let i = 0; i < 20 && !/Pasar al papel/.test(await p.innerText('#sig')); i++) { await p.click('#sig'); await p.waitForTimeout(150); }
  ok((await p.innerText('#sig')).trim() === 'Siguiente: Pasar al papel ›' && await p.isVisible('#v8-rep-b'), 'El último paso dice «Siguiente: Pasar al papel ›» y ofrece «Repetir la pieza»');
  await p.click('#v8-rep-b'); await p.waitForTimeout(700); ok(/\/teselar$/.test(await hash(p)) && /Trazar/.test(await p.innerText('#v8-volver')), '…que abre «Repetir la pieza», con «‹ Trazar» para volver');
  await p.click('#v8-volver'); await p.waitForTimeout(600); await p.click('#pie-sig'); await p.waitForTimeout(900);
  ok(/\/papel$/.test(await hash(p)), 'El último paso de Trazar lleva a «Pasar al papel»');
  await p.click('#pie-sig'); await p.waitForTimeout(800); await p.click('#pie-fin'); await p.waitForTimeout(500);
  ok(await p.evaluate(() => [...document.querySelectorAll('.etapas .n')].map(e => e.textContent).join('') === '✓✓✓✓' && ['proyecto', 'trazar', 'papel', 'colorear'].every(k => JSON.parse(localStorage.getItem(COLECCION.clave)).p.damas36.hechoEt[k] === 1)), '«Terminado» deja hechos los cuatro pasos (✓✓✓✓)');
  await p.ir('index.html#mis', 1500);
  { const t = await p.evaluate(() => { const li = [...document.querySelectorAll('main li')].find(x => /Cintas verdes/.test(x.textContent)); return li ? li.innerText.replace(/\s+/g, ' ') : ''; }); ok(/4 de 4/.test(t) && /Terminado/.test(t), '«Mis dibujos», tras avanzar solo con los botones grandes: «4 de 4 · Terminado» · ' + t.slice(0, 80)); }
  await p.ir(A + '/colorear'); await p.click('#pie-fin'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => { const h = JSON.parse(localStorage.getItem(COLECCION.clave)).p.damas36.hechoEt; return !h.colorear && h.proyecto === 1 && h.trazar === 1 && h.papel === 1; }), 'Al desmarcar «Terminado» solo se desmarca Pintar');
  // Estrella suelta: sin «Repetir la pieza»
  await p.ir('estrellas.html#e/fez/trazar'); ok((await p.innerText('#sig')).trim() === 'Ver el paso 1 ›' && /pulsa «Ver el paso 1»/.test(await p.innerText('#paso-txt')), 'Estrellas: «Ver el paso 1 ›»');
  for (let i = 0; i < 40 && !/Pasar al papel/.test(await p.innerText('#sig')); i++) { await p.click('#sig'); await p.waitForTimeout(120); }
  ok(!(await p.$('#v8-rep')), 'Una estrella suelta no ofrece «Repetir la pieza»'); await p.click('#pie-sig'); await p.waitForTimeout(900); ok(/\/papel$/.test(await hash(p)), '…y su último paso lleva a «Pasar al papel»');

  // ---------- 5 · «Mi primera obra» ----------
  await p.evaluate(() => localStorage.clear()); await p.ir('alicatados.html?camino#e/toledanos/obra', 1500);
  ok(/\/proyecto$/.test(await hash(p)) && await p.getAttribute('#et-proyecto', 'aria-selected') === 'true' && await p.getAttribute('#plan [data-v="obra"]', 'aria-pressed') === 'true' && !(await p.$('#v8-fuera')), '«Mi primera obra» abre Empezar, con «En un marco» puesto');
  await p.evaluate(() => localStorage.clear());

  // ---------- 6 · Ningún texto manda a un sitio que ya no se ve ----------
  { const MAL = /reloj de arriba|pestaña «Cricut»|en «Calcar»|como en «Calcar»|\(«Calcar»\)|otras etapas|¿De qué etapa|cada etapa y verás|esta etapa pasará|[0-9] · Pintar/; const V = [];
    const mira = async donde => { const t = await p.evaluate(() => { document.querySelectorAll('main details').forEach(d => d.open = true); return document.querySelector('main').innerText; }); const m = t.match(MAL); if (m) V.push(donde + ': «' + m[0] + '»'); };
    for (const [et, filas] of [['papel', ['Plantilla', 'Comprobar']], ['trazar', ['Repetir la pieza', 'Fotos y diario', 'Verla colgada', 'Exportar']], ['colorear', ['Acuarela']]]) { await p.ir(A + '/' + et); await mira(et); for (const f of filas) { await p.ir(A + '/' + et, 700); await mas(p, f); await mira(et + ' › ' + f); } }
    await p.ir('alicatados.html#e/zaguan/proyecto'); await p.click('#plan [data-v="obra"]'); await p.waitForTimeout(1000); for (const et of ['proyecto', 'trazar', 'papel', 'colorear', 'obra']) { await p.ir('alicatados.html#e/zaguan/' + et, 800); await mira('con marco, ' + et); }
    ok(!V.length, 'Ningún texto manda al «reloj de arriba», a «la pestaña Cricut», a «Calcar» ni a «otras etapas»' + (V.length ? ' · ' + V.join(' | ') : ''));
    await p.ir(A + '/trazar'); await mas(p, 'Exportar'); const E = await p.$$eval('[data-exp] b', L => L.map(e => e.textContent.trim()));
    ok(E.join(' | ') === 'Pasar al papel · Plantilla › | Pasar al papel · Con la Cricut › | Pintar · Afinar ›', '«Exportar desde otros pasos», con los nombres de ahora · ' + E.join(' | '));
    await p.evaluate(() => localStorage.clear()); }

  // ---------- 7 · «Más» y «‹ Volver» llaman al paso «Pasar al papel» ----------
  await p.ir(A + '/papel'); await p.click('#v8-mas'); await p.waitForSelector('#dlg-mas');
  ok(/Pasar al papel/.test(await p.$eval('#dlg-mas h3', e => e.textContent)), '«Más», en el tercer paso: «De este paso · Pasar al papel»'); await p.keyboard.press('Escape');
  await mas(p, 'Plantilla'); ok(/Pasar al papel/.test(await p.innerText('#v8-volver')), '…y se vuelve con «‹ Pasar al papel»');
  ok(await p.evaluate(() => /Pasar al papel/.test(document.querySelector('.pie-hecho').textContent)), '«Hecho: Pasar al papel» para el lector de pantalla');

  // ---------- 8 · «Lo calco», más corta ----------
  await p.ir(A + '/papel');
  { const r = await p.evaluate(() => ({ pl: [...document.querySelectorAll('#pp-calcar details.plegable')].filter(d => !d.open).map(d => d.querySelector('summary').textContent.trim()), largo: document.documentElement.scrollHeight / innerHeight, mandos: [...document.querySelectorAll('button, a[href], input, select, textarea, summary')].filter(e => e.checkVisibility() && e.getBoundingClientRect().width > 0).length }));
    ok(r.pl.join(' | ') === 'Las líneas bajo la acuarela | Orden para calcar' && r.largo < 2.2 && r.mandos <= 27, `«Lo calco»: «Las líneas bajo la acuarela» y «Orden para calcar», plegadas; ${r.largo.toFixed(1)} pantallas y ${r.mandos} mandos (antes 2,8 y 32)`); }
  await p.evaluate(() => document.querySelectorAll('#pp-calcar details.plegable summary')[1].click()); await p.waitForTimeout(300); await p.click('#pp-calcar details.plegable[open] input[type=checkbox]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => { const d = document.querySelector('#ord-tarj details.plegable'); return !!d && d.open && /1 de 5/.test(d.textContent); }), '«Orden para calcar» sigue abierta y cuenta al marcar una casilla');
  await p.evaluate(() => localStorage.clear());

  // ---------- 9 · Portada: «Seguir donde lo dejaste», Ajustes y el glosario ----------
  for (const [u, et, dice] of [[A, 'papel', 'Pasar al papel'], ['estrellas.html#e/fez', 'cricut', 'Pasar al papel'], ['rosetas.html#e/malaga', 'teselar', 'Repetir la pieza']]) { await p.ir(u + '/' + et); await p.ir('index.html', 1300);
    const t = await p.evaluate(() => { const a = [...document.querySelectorAll('main a')].find(a => /Seguir donde/.test(a.textContent)); return a ? a.innerText.replace(/\s+/g, ' ') : ''; }); ok(t.endsWith('· ' + dice), `«Seguir donde lo dejaste», tras ${et}: «… · ${dice}» · ${t.slice(-50)}`); }
  await p.click('#btn-ajustes'); await p.waitForTimeout(400);
  ok(await p.isVisible('#v8-op') && await p.getAttribute('#v8-op [data-vista="sencilla"]', 'aria-pressed') === 'true', 'Los Ajustes de la portada llevan «Pantallas de los patrones», con «Sencillas» marcado');
  await axe(p, 'los Ajustes de la portada');
  await p.click('#v8-op [data-vista="completa"]'); await p.waitForTimeout(1500); ok(await p.evaluate(() => localStorage.getItem('mosaicos-vista') === 'completa'), '…y «Completas» se guarda desde la portada');
  await p.click('#btn-ajustes'); await p.click('#v8-op [data-vista="sencilla"]'); await p.waitForTimeout(1500); ok(await p.evaluate(() => localStorage.getItem('mosaicos-vista') === null), '…y «Sencillas» lo deshace');
  await p.ir('estrellas.html#e/fez/trazar'); await mas(p, 'Glosario'); await p.waitForTimeout(1200);
  ok(/#glosario/.test(p.url()) && /Volver a Estrella de doce de Fez/.test(await p.innerText('#glo-cerrar')), 'El glosario, abierto desde un dibujo, ofrece «‹ Volver a Estrella de doce de Fez»');
  await p.click('#glo-cerrar'); await p.waitForTimeout(1500); ok(/estrellas\.html#e\/fez\/trazar$/.test(p.url()), '…y vuelve al dibujo');
  await p.ir('index.html'); await p.click('#btn-glosario'); await p.waitForTimeout(400); ok((await p.innerText('#glo-cerrar')).trim() === 'Listo', 'Abierto desde la portada, el glosario se cierra con «Listo», como siempre'); await p.click('#glo-cerrar'); ok(/index\.html$/.test(p.url()), '…y se queda en la portada');
  await p.context().close();

  // ---------- 10 · iPhone: apaisado sin pie fijo; vertical, igual que antes ----------
  { const q = await pagina(844, 390, { isMobile: true }); await q.ir(A + '/colorear');
    ok(await q.evaluate(() => getComputedStyle(document.getElementById('pie-etapa')).position === 'static'), 'iPhone apaisado: el pie no se queda fijo (quitaba 66 px de 390)'); await q.context().close();
    const v = await pagina(390, 844);
    for (const et of ['proyecto', 'trazar', 'papel', 'colorear']) { await v.ir(A + '/' + et); ok(await v.evaluate(() => { const r = document.getElementById('pie-etapa').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth + 1; }), `iPhone vertical · ${et}: el pie a la vista y nada se sale`); }
    await v.ir(A + '/trazar'); await v.click('#sig'); await v.waitForTimeout(500); for (let i = 0; i < 20 && !/Pasar al papel/.test(await v.innerText('#sig')); i++) { await v.click('#sig'); await v.waitForTimeout(150); }
    ok(await v.evaluate(() => { const b = document.getElementById('sig'); return b.scrollWidth <= b.clientWidth + 2 && b.getBoundingClientRect().right <= innerWidth; }), 'iPhone: «Siguiente: Pasar al papel ›» cabe en la barra de los pasos');
    await axe(v, 'el último paso de Trazar, iPhone'); await v.ir(A + '/papel'); await axe(v, 'Pasar al papel, iPhone');
    await v.context().close();
    const o = await pagina(1180, 820, { colorScheme: 'dark' }); await o.ir(A + '/trazar'); await o.click('#sig'); for (let i = 0; i < 20 && !/Pasar al papel/.test(await o.innerText('#sig')); i++) { await o.click('#sig'); await o.waitForTimeout(150); } await axe(o, 'el último paso de Trazar, oscuro'); await o.ir(A + '/papel'); await axe(o, 'Pasar al papel, oscuro'); await o.context().close(); }

  // ---------- 11 · Inglés ----------
  { const q = await pagina(1180, 820, { locale: 'en-US' }); await q.ir(A + '/proyecto'); await q.evaluate(() => localStorage.setItem('laceria-pref-v1', JSON.stringify({ idioma: 'en' })));
    let F = [];
    for (const u of ['alicatados.html#e/cubos/colorear', 'alicatados.html#e/alargadas/obra', 'alicatados.html#e/jambas31/obra', A + '/obra', A + '/papel', 'rosetas.html#e/malaga/teselar', 'estrellas.html#e/fez/obra']) { await q.ir(u, 1600); F = F.concat(await q.evaluate(u => [...INGLES.faltan].map(f => u.split('#e/')[1] + ': ' + f.slice(0, 70)), u)); }
    await q.ir('estrellas.html#e/fez/trazar', 1600);
    ok((await q.innerText('#sig')).trim() === 'See step 1 ›' && /press “See step 1”/.test(await q.innerText('#paso-txt')), 'En inglés: «See step 1 ›» y su texto');
    for (let i = 0; i < 40 && !/Move to paper/.test(await q.innerText('#sig')); i++) { await q.click('#sig'); await q.waitForTimeout(120); } await q.waitForTimeout(400); F = F.concat(await q.evaluate(() => [...INGLES.faltan]));
    ok(/Next: Move to paper ›/.test(await q.innerText('#sig')), 'En inglés: «Next: Move to paper ›»');
    ok(!F.length, 'En inglés no queda nada sin traducir (Cubos, las acuarelas de Terminar, Pasar al papel…)' + (F.length ? ': ' + F.slice(0, 6).join(' | ') : ''));
    await q.ir('index.html', 1500); await q.click('#btn-ajustes'); ok((await q.innerText('#v8-op-l')).trim() === 'Pattern screens', 'En inglés, la portada: «Pattern screens»');
    await q.context().close(); }

  ok(!errs.length, 'Sin errores de JavaScript' + (errs.length ? ': ' + [...new Set(errs)].slice(0, 4).join(' | ') : ''));
  await b.close();
  console.log(mal ? `\n${mal} fallos` : '\nTodo bien'); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
